// ==UserScript==
// @name         WorldAces – diagnostic lineup
// @namespace    peariforme.worldaces
// @version      0.12.0.202612271943
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-diag.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-diag.user.js
// @description  Sur les pages de lineup, copie un diagnostic ou l'enregistre en fichier : réglages de service, forme des données reçues et envoyées par la page, structure de l'écran. Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @grant        GM_setClipboard
// ==/UserScript==

(function () {
  'use strict';
  const API = 'https://api.worldaces.site';
  // Tous les onglets de l'écran (Formation, System, Tactics, Substitutions) : le contre engagé se règle
  // et s'enregistre dans Tactics (/wnl/manage/lineup/tactics, vu le 27/12/2026).
  const PAGE = /^\/(events\/lineup|team\/manage\/|wnl\/manage\/lineup)/;
  const FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  const SECRET_KEY = /email|token|password|secret|session|auth|cookie/i;
  const LINEUP_KEY = /lineup|formation|position|slot|starter|bench|libero|substitut|rotation|tactic|strateg|preset|priorit|tempo|replacement/i;
  // Réponses sans intérêt pour la lineup (le reste est gardé, même avant d'arriver sur la page).
  const SKIP = /^\/(achievements|notifications|trivia|gacha|settings|maintenance|auth)/;
  const MAX_CHARS = 18000; // le collage dans Claude coupe vers 20 000 caractères

  const responses = []; // réponses API utiles, même chargées avant la page (forme seulement)
  const writes = [];    // objets mis en JSON par la page (corps probables des sauvegardes)
  let own = false;      // vrai pendant nos propres JSON.stringify
  const names = new Map(); // id joueur → « Prénom Nom [rôles] », vu dans les réponses
  let lastTactics = null;  // dernière tactique mise en JSON par la page (sauvegarde)
  let lastConfig = null;   // config complète la plus récente (lue au chargement ou envoyée)
  // Configs lues par contexte : l'event et la WNL renvoient {config}, la ligue renvoie
  // /team/manage → team.tactics (+ lineupPresets[].config, le preset actif est celui joué).
  const bySource = { event: null, team: null };
  const isCfg = (c) => !!c && typeof c === 'object' && !!c.lineup && typeof c.lineup === 'object' && '6' in c.lineup;
  const sourceOfPage = () => (/^\/team\//.test(location.pathname) ? 'team' : 'event');

  // Repère tous les objets « joueur » (id + name.first/last) pour traduire les ids.
  function indexPlayers(v, depth) {
    if (depth > 8 || !v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach((x) => indexPlayers(x, depth + 1)); return; }
    if (typeof v.id === 'string' && v.name && typeof v.name.first === 'string') {
      names.set(v.id, v.name.first + ' ' + v.name.last + (Array.isArray(v.roles) ? ' [' + v.roles.join('/') + ']' : ''));
    }
    for (const k of Object.keys(v)) indexPlayers(v[k], depth + 1);
  }

  // ---- Réglage du service (v0.12) et données complètes en fichier ---------------------
  // Dernières réponses et derniers envois complets des écrans d'équipe, sans clé secrète.
  const fulls = new Map();
  function clean(v, depth) {
    if (depth > 14) return '…';
    if (Array.isArray(v)) return v.map((x) => clean(x, depth + 1));
    if (!v || typeof v !== 'object') return v;
    const o = {};
    for (const k of Object.keys(v)) if (!SECRET_KEY.test(k) && !/^(avatar|appearance)$/.test(k)) o[k] = clean(v[k], depth + 1);
    return o;
  }
  function keepFull(label, d) {
    const key = label + (d && d.team && d.team.id ? ' ' + d.team.id : '');
    fulls.delete(key);
    fulls.set(key, { from: label, at: new Date().toISOString(), data: clean(d, 0) });
    if (fulls.size > 10) fulls.delete(fulls.keys().next().value);
  }
  const SERVE_KEY = /serv|float|spin/i;
  const SERVE_KNOWN = /^(waitForServeTurn|subBackWaitForServeTurn|liberoWaitsForServer|pinchServer|serve)$/; // déjà connus (serve : stat)
  /** Tout ce qui parle de service dans les données gardées : « où → chemin = valeur », ids en noms. */
  function serveLines() {
    const lines = [];
    const n = (k) => (names.get(k) || k).replace(/ \[.*\]$/, '');
    const walk = (v, p, from) => {
      if (!v || typeof v !== 'object' || lines.length >= 600) return;
      if (!Array.isArray(v) && typeof v.id === 'string' && names.has(v.id)) p += '(' + n(v.id) + ')';
      for (const k of Object.keys(v)) {
        if (/^(boxScores|recentChanges|traits)$/.test(k)) continue;
        const q = p + (Array.isArray(v) ? '[' + k + ']' : '.' + n(k));
        if (SERVE_KEY.test(k) && (!SERVE_KNOWN.test(k) || (v[k] && typeof v[k] === 'object'))) {
          const val = oStringify(v[k], (kk, x) => (typeof x === 'string' && names.has(x) ? n(x) : x)) || '';
          lines.push(from + ' → ' + q.replace(/^\./, '') + ' = ' + val.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, n).slice(0, 500));
        } else walk(v[k], q, from);
      }
    };
    for (const f of [...fulls.values()].reverse()) walk(f.data, '', f.from);
    const out = [];
    let size = 0;
    const late = (l) => /roster|players/.test(l.split(' = ')[0]); // configs d'abord, fiches joueurs ensuite
    for (const l of [...lines.filter((x) => !late(x)), ...lines.filter(late)]) { size += l.length; if (size > 6000) { out.push('… (suite dans le fichier)'); break; } out.push(l); }
    return out;
  }
  function saveFile() {
    if (!fulls.size) { btn3.textContent = '✗ Aucune donnée vue : recharge la page'; setTimeout(refresh, 4000); return; }
    const t = oStringify({ page: location.pathname, at: new Date().toISOString(), names: Object.fromEntries(names), data: [...fulls.values()] });
    const url = URL.createObjectURL(new Blob([t], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'worldaces-lineup-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    btn3.textContent = '✓ Fichier enregistré (' + Math.round(t.length / 1024) + ' Ko)';
    setTimeout(refresh, 2500);
  }

  // ---- Réponses (le jeu garde sa propre référence à fetch) ---------------------
  const RP = Response.prototype;
  const oJson = RP.json;
  const oText = RP.text;
  const clone = (x) => JSON.parse(oStringify(x));
  function collectCfgs(v, p, depth, out, parent) {
    if (!v || typeof v !== 'object' || depth > 5 || out.length > 20) return;
    if (Array.isArray(v)) {
      if (v.length > 300) return;
      v.forEach((x, i) => collectCfgs(x, p + '[' + i + ']', depth + 1, out, v));
      return;
    }
    if (isCfg(v)) { out.push({ path: p, cfg: v, preset: /lineupPresets|presets/i.test(p) || !!(parent && 'isActive' in parent), active: parent ? parent.isActive : undefined, name: parent ? parent.name : undefined }); return; }
    for (const k of Object.keys(v)) {
      if (/^(boxScores|generalStats|stats|progress|playerProgress|recentChanges)$/.test(k)) continue;
      const x = v[k];
      if (x && typeof x === 'object') collectCfgs(x, p ? p + '.' + k : k, depth + 1, out, v);
    }
  }
  function seen(url, get, via) {
    if (typeof url !== 'string' || url.indexOf(API) !== 0) return;
    const path = url.slice(API.length).split('?')[0];
    if (FORBIDDEN.test(path) || SKIP.test(path)) return;
    try {
      const d = get();
      indexPlayers(d, 0);
      if (/^\/(team|events|wnl)\//.test(path)) keepFull(path, d);
      // Toute config de formation dans la réponse, où qu'elle soit (preset actif > tactique
      // de l'équipe > autre) ; event/WNL = {config} des routes /events et /wnl.
      const found = [];
      collectCfgs(d, '', 0, found, null);
      found.forEach((f) => noteCommits(path + ' → ' + (f.path || '(racine)'), f.cfg, typeof f.name === 'string' ? f.name : '', f.active));
      const ev = found.find((f) => f.path === 'config' && /^\/(events|wnl)\//.test(path));
      if (ev) { bySource.event = clone(ev.cfg); lastConfig = bySource.event; }
      const team = found.find((f) => f.preset && f.active) || found.find((f) => f.path === 'team.tactics') ||
        (/^\/team\//.test(path) ? found.find((f) => f !== ev) : null);
      if (team) { bySource.team = clone(team.cfg); bySource.teamFrom = path + ' → ' + team.path; lastConfig = bySource.team; }
      // Résumé court (la liste complète doit tenir dans un collage) : clés, configs trouvées avec
      // leur lineup en noms ; la forme détaillée seulement pour les petites réponses.
      const rec = { path, via: via || 'fetch', at: new Date().toISOString().slice(11, 19), page: location.pathname,
        keys: Array.isArray(d) ? 'tableau[' + d.length + ']' : Object.keys(d || {}).slice(0, 12).join(','),
        cfgs: found.map((f) => Object.assign({ where: f.path || '(racine)' }, f.active === undefined ? {} : { active: f.active }, { lineup: summary(f.cfg) })) };
      const sh = shape(d, 0);
      if (oStringify(sh).length < 3000) rec.shape = sh;
      responses.push(rec);
      if (responses.length > 30) responses.shift();
      refresh();
    } catch (e) {}
  }
  RP.json = function () {
    const url = this.url;
    return oJson.call(this).then(function (d) { seen(url, () => d); return d; });
  };
  RP.text = function () {
    const url = this.url;
    return oText.call(this).then(function (t) { seen(url, () => JSON.parse(t)); return t; });
  };
  // Réponses lues par XMLHttpRequest (si une partie du site n'utilise pas fetch).
  const scriptStart = Math.round(performance.now());
  const XP = XMLHttpRequest.prototype;
  const oSend = XP.send;
  XP.send = function () {
    const x = this;
    x.addEventListener('load', function () {
      try {
        const url = x.responseURL;
        if (x.responseType === 'json') seen(url, () => x.response, 'xhr');
        else if (x.responseType === '' || x.responseType === 'text') seen(url, () => JSON.parse(x.responseText), 'xhr');
      } catch (e) {}
    });
    return oSend.apply(this, arguments);
  };
  /** Requêtes vers l'API vues par le navigateur (même avant le démarrage du script), sans paramètres. */
  function network() {
    return performance.getEntriesByType('resource').filter((e) => e.name.indexOf(API) === 0)
      .map((e) => Math.round(e.startTime) + 'ms ' + e.initiatorType + ' ' + e.name.slice(API.length).split('?')[0]).slice(-40);
  }
  /** Stockage du navigateur : noms des clés, taille, configs trouvées (jamais les valeurs). */
  let idbNames = null;
  setTimeout(function () { try { indexedDB.databases().then((l) => { idbNames = l.map((d) => d.name); }, () => {}); } catch (e) {} }, 3000);
  function storage() {
    const out = [];
    for (const [label, st] of [['local', window.localStorage], ['session', window.sessionStorage]]) {
      try {
        for (let i = 0; i < st.length; i++) {
          const k = st.key(i);
          if (SECRET_KEY.test(k) || /^wa-/.test(k)) continue;
          const v = st.getItem(k) || ''; // valeur jamais recopiée : taille + configs trouvées seulement
          const rec = label + ' ' + k + ' (' + v.length + ')';
          let found = [];
          if (/query|cache|lineup|preset|tactic|formation|wnl|event|team/i.test(k) && v.length > 50 && /lineup/.test(v)) { try { collectCfgs(JSON.parse(v), '', 0, found, null); } catch (e) {} }
          out.push(found.length ? rec + ' : ' + found.map((f) => (f.path || '(racine)') + ' = ' + summary(f.cfg)).join(' | ') : rec);
        }
      } catch (e) { out.push(label + ' : ' + e.message); }
    }
    if (idbNames) out.push('indexedDB : ' + idbNames.join(', '));
    return out;
  }

  /** Lineup d'une config en noms courts : « 0 Nom, 1 Nom, … · décalé » (décalé = un cran en arrière). */
  function summary(c) {
    const n = (id) => (id ? (names.get(id) || id.slice(0, 8) + '?').replace(/ \[.*\]$/, '').split(' ').slice(-1)[0] : '-');
    return ['0', '1', '2', '3', '4', '5', '6'].map((k) => k + ' ' + n(c.lineup[k])).join(', ') + (c.receiveRotationOffset ? ' · décalé' : '');
  }
  /** Contres engagés de chaque config lue ou envoyée (v0.11) : [{from, preset?, active?, commits}], valeurs brutes du jeu. */
  const commitSeen = new Map();
  function noteCommits(from, cfg, preset, active) {
    const commits = {};
    for (const b of cfg.blockingPreferences || []) {
      const c = b && b.commit;
      if (c && typeof c === 'object' && Object.keys(c).length) commits['R' + b.rotation] = Object.fromEntries(Object.entries(c).map(([id, v]) => [names.get(id) || id, v]));
    }
    const team = ['1', '2', '3'].map((k) => (names.get(cfg.lineup[k]) || '?').replace(/ \[.*\]$/, '')).join(', ');
    commitSeen.set(from + '|' + team, Object.assign({ from, team }, preset ? { preset } : {}, active === undefined ? {} : { active }, { commits }));
    if (commitSeen.size > 12) commitSeen.delete(commitSeen.keys().next().value);
  }
  /** Configs tenues par l'écran (états React) : ce qui est réellement affiché. */
  function screenStates() {
    const el = document.getElementById('root');
    const k = el && Object.keys(el).find((x) => x.startsWith('__reactContainer'));
    let f = k ? el[k] : null;
    if (f && f.stateNode && f.stateNode.current) f = f.stateNode.current;
    const out = [];
    const stack = [f];
    let count = 0;
    while (stack.length && count < 100000 && out.length < 12) {
      const x = stack.pop(); count++;
      if (!x) continue;
      if (x.type && (typeof x.type === 'function' || typeof x.type === 'object')) {
        const t = x.type;
        const name = t.displayName || t.name || (t.render && (t.render.displayName || t.render.name)) || (t.type && (t.type.displayName || t.type.name)) || '?';
        let h = x.memoizedState, i = 0;
        while (h && typeof h === 'object' && 'next' in h && i < 300) {
          const st = h.memoizedState;
          let c = isCfg(st) || isLineup(st) ? st : null, key = '';
          if (!c && st && typeof st === 'object' && !Array.isArray(st)) {
            for (const kk of Object.keys(st)) { try { if (isCfg(st[kk]) || isLineup(st[kk])) { c = st[kk]; key = '.' + kk; break; } } catch (e) {} }
          }
          if (c) out.push(name + '#' + i + key + (h.queue && h.queue.dispatch ? '' : ' (sans dispatch)') + ' : ' + summary(isCfg(c) ? c : { lineup: c }));
          h = h.next; i++;
        }
      }
      const pr = x.memoizedProps;
      if (pr && pr.client && typeof pr.client.getQueryCache === 'function' && !qc) qc = pr.client;
      if (x.sibling) stack.push(x.sibling);
      if (x.child) stack.push(x.child);
    }
    return out;
  }
  const isLineup = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && ['1', '2', '3', '4', '5', '6'].every((k) => typeof v[k] === 'string');
  let qc = null; // QueryClient de React Query, trouvé dans les props d'un composant
  /** Cache de requêtes de la page : clé, âge des données, configs qu'elles contiennent. */
  function queries() {
    if (!qc) return 'pas de QueryClient trouvé';
    return qc.getQueryCache().getAll().map((q) => {
      const found = [];
      try { collectCfgs(q.state.data, '', 0, found, null); } catch (e) {}
      let key = ''; try { key = oStringify(q.queryKey).slice(0, 80); } catch (e) {}
      const age = q.state.dataUpdatedAt ? Math.round((Date.now() - q.state.dataUpdatedAt) / 1000) + 's' : '-';
      return key + ' · ' + age + (found.length ? ' : ' + found.map((f) => (f.path || '(racine)') + (f.active === undefined ? '' : f.active ? ' [actif]' : ' [inactif]') + ' = ' + summary(f.cfg)).join(' | ') : '');
    }).filter((l) => /lineup|preset|tactic|team|wnl|event|config|formation|:/.test(l)).slice(0, 40);
  }

  // ---- Ce que la page envoie : elle le passe par JSON.stringify ----------------
  // La page re-sérialise souvent le même objet (comparaisons) : on ne garde que les nouveaux.
  const oStringify = JSON.stringify;
  const known = new Set();
  JSON.stringify = function (v) {
    const out = oStringify.apply(this, arguments);
    // Garde-fous de performance : pas de très gros textes (cache de la page), et on ne retient
    // qu'une empreinte courte de chaque texte déjà vu (pas le texte entier).
    if (own || !v || typeof v !== 'object' || typeof out !== 'string' || out.length > 400000 || !PAGE.test(location.pathname)) return out;
    if ('seed' in v && 'backgroundType' in v) return out; // avatars (clé « backgroundRotation »)
    const key = out.length + ':' + out.slice(0, 300) + out.slice(-300);
    if (!(Array.isArray(v) && v.every((x) => typeof x !== 'object')) && // clés de cache du type ["events", id, …]
        LINEUP_KEY.test(out.slice(0, 5000)) && !known.has(key)) {
      own = true;
      try {
        if (known.size > 300) known.clear();
        known.add(key);
        const sent = isCfg(v.tactics) ? v.tactics : isCfg(v.config) ? v.config : null;
        if (sent) keepFull('envoi', JSON.parse(out));
        if (sent) noteCommits('envoi', JSON.parse(oStringify(sent)), typeof v.name === 'string' ? v.name : '');
        if (v.tactics && v.tactics.lineup) { lastTactics = JSON.parse(out).tactics; lastConfig = lastTactics; bySource[sourceOfPage()] = lastTactics; }
        writes.push({ at: new Date().toISOString().slice(11, 19), keys: Object.keys(v).slice(0, 15), shape: shape(v, 0) });
        if (writes.length > 25) writes.shift();
        refresh();
      } catch (e) {} finally { own = false; }
    }
    return out;
  };

  // Forme d'un objet : tableaux réduits à 2 éléments, textes coupés, secrets retirés.
  function shape(v, depth) {
    if (depth > 7) return '…';
    if (Array.isArray(v)) {
      const out = v.slice(0, 2).map((x) => shape(x, depth + 1));
      if (v.length > 2) out.push('…+' + (v.length - 2));
      return out;
    }
    if (v && typeof v === 'object') {
      const o = {};
      for (const k of Object.keys(v)) {
        if (SECRET_KEY.test(k)) continue;
        if (/^(country|boxScores|generalStats|basePositions|attackContact)$/.test(k)) { o[k] = '…'; continue; }
        o[k] = shape(v[k], depth + 1);
      }
      return o;
    }
    if (typeof v === 'string' && v.length > 60) return v.slice(0, 60) + '…';
    return v;
  }

  // ---- Structure de l'écran -----------------------------------------------------
  function describe(el) {
    const d = { tag: el.tagName.toLowerCase() };
    const t = (el.innerText || el.value || '').trim().replace(/\s+/g, ' ');
    if (t) d.text = t.length > 60 ? t.slice(0, 25) + ' … ' + t.slice(-30) : t;
    if (el.className && typeof el.className === 'string') d.cls = el.className.split(/\s+/).slice(0, 3).join(' ');
    for (const a of el.attributes) {
      if (/^(data-|aria-label|role|draggable|name|type|title)/.test(a.name) && a.value.length < 60) d[a.name] = a.value;
    }
    if (el.tagName === 'SELECT') d.options = [...el.options].slice(0, 8).map((o) => o.text.slice(0, 25));
    return d;
  }
  function dom() {
    const sel = 'button,[role=button],[role=tab],select,input,[draggable=true],[data-position],[data-slot],[data-player-id],' +
      '[class*=slot],[class*=position],[class*=court],[class*=drop],[class*=zone],[class*=bench]';
    return [...new Set(document.querySelectorAll(sel))]
      .filter((el) => el !== btn && el !== btn2 && el !== btn3 && !/^WA-OPTION$/.test(el.tagName))
      .slice(0, 100).map(describe);
  }
  // Lineup actuelle traduite en noms (ce qui sert pour écrire l'outil d'application).
  function decoded() {
    if (!lastTactics) return null;
    const t = lastTactics;
    const n = (id) => (id ? names.get(id) || id.slice(0, 8) + '…?' : null);
    const lineup = {};
    for (const k of Object.keys(t.lineup || {})) {
      lineup[k] = Array.isArray(t.lineup[k]) ? t.lineup[k].map(n) : n(t.lineup[k]);
    }
    const other = {};
    for (const k of Object.keys(t)) {
      if (k === 'lineup' || k === 'basePositions') continue;
      const v = t[k];
      if (typeof v === 'string' && names.has(v)) other[k] = n(v);
      else if (Array.isArray(v) && v.length && typeof v[0] === 'string') other[k] = v.map(n);
      else if (k === 'offensivePreferences' && Array.isArray(v)) {
        other[k] = v.map((r) => ({ rotation: r.rotation, priorities: Object.fromEntries(Object.entries(r.priorities || {}).map(([id, p]) => [n(id), p])) }));
      } else other[k] = shape(v, 3);
    }
    return { lineup, other, knownPlayers: names.size };
  }
  // Sonde du framework de la page : où vit l'état de l'écran de formation (pour pouvoir y écrire
  // le plan sans recharger). Seulement des noms de clés et des chemins, jamais de valeurs ; les
  // clés qui ressemblent à de l'authentification sont ignorées.
  const SECRET = /token|auth|password|session|cookie|secret|jwt|bearer/i;
  function findConfig(v, path, depth, hits, seen) {
    if (!v || typeof v !== 'object' || depth > 7 || hits.length > 8 || seen.has(v)) return;
    seen.add(v);
    if (v.lineup && typeof v.lineup === 'object' && '6' in v.lineup) { hits.push(path + ' {' + Object.keys(v).slice(0, 12).join(',') + '}'); return; }
    for (const k of Object.keys(v)) {
      if (SECRET.test(k) || k.startsWith('__') || k === '_p' || k === '_e') continue;
      let x; try { x = v[k]; } catch (e) { continue; }
      findConfig(x, path + '.' + k, depth + 1, hits, seen);
    }
  }
  function probe() {
    const out = { globals: ['__NUXT__', '__NEXT_DATA__', '__VUE__', '__VUE_DEVTOOLS_GLOBAL_HOOK__', 'Vue', 'React', 'ng', '__svelte', '__remixContext'].filter((g) => g in window) };
    const all = [...document.querySelectorAll('body, body > *, body > * > *')];
    const vue3 = all.find((e) => e.__vue_app__);
    const vue2 = all.find((e) => e.__vue__);
    const react = all.find((e) => Object.keys(e).some((k) => k.startsWith('__reactContainer') || k.startsWith('__reactFiber')));
    if (vue3) {
      const app = vue3.__vue_app__;
      out.vue3 = { root: vue3.id || vue3.tagName, version: app.version };
      const pinia = app.config && app.config.globalProperties && app.config.globalProperties.$pinia;
      if (pinia && pinia._s) {
        out.pinia = [...pinia._s.keys()];
        const hits = [];
        for (const [id, st] of pinia._s) findConfig(st.$state, 'pinia.' + id, 0, hits, new WeakSet());
        out.piniaConfig = hits;
      }
      const vuex = app.config && app.config.globalProperties && app.config.globalProperties.$store;
      if (vuex && vuex.state) { const hits = []; findConfig(vuex.state, 'vuex', 0, hits, new WeakSet()); out.vuexConfig = hits; }
    }
    if (vue2) out.vue2 = { root: vue2.id || vue2.tagName, vuex: !!vue2.__vue__.$store };
    if (react) out.react = { root: react.id || react.tagName, keys: Object.keys(react).filter((k) => k.startsWith('__react')).map((k) => k.split('$')[0]) };
    out.angular = !!document.querySelector('[ng-version]');
    return out;
  }
  function diagText() {
    own = true;
    try {
      const out = { page: location.pathname, at: new Date().toISOString(), serve: (() => { try { return serveLines(); } catch (e) { return 'erreur : ' + e.message; } })(), commits: [...commitSeen.values()], framework: (() => { try { return probe(); } catch (e) { return 'erreur : ' + e.message; } })(), screen: (() => { try { return screenStates(); } catch (e) { return 'erreur : ' + e.message; } })(),
        queries: (() => { try { return queries(); } catch (e) { return 'erreur : ' + e.message; } })(),
        network: (() => { try { return network(); } catch (e) { return 'erreur : ' + e.message; } })(), scriptStart: scriptStart + 'ms',
        storage: (() => { try { return storage(); } catch (e) { return 'erreur : ' + e.message; } })(), decoded: decoded(), writes: writes.slice(), responses: responses.slice(), dom: dom() };
      let s = JSON.stringify(out);
      // Trop long : formes détaillées, structure de l'écran, envois, puis les plus vieilles réponses.
      if (s.length > MAX_CHARS) { out.responses = out.responses.map((r) => Object.assign({}, r, { shape: undefined })); s = JSON.stringify(out); }
      while (s.length > MAX_CHARS && out.dom.length > 10) { out.dom.length = Math.floor(out.dom.length * 0.6); s = JSON.stringify(out); }
      while (s.length > MAX_CHARS && out.writes.length > 0) { out.writes.shift(); s = JSON.stringify(out); }
      while (s.length > MAX_CHARS && out.responses.length > 1) { out.responses.shift(); s = JSON.stringify(out); }
      return s.slice(0, MAX_CHARS);
    } finally { own = false; }
  }

  // ---- Config complète (positions, réception, contre, tempos, remplacements…), ids → noms.
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function fullText() {
    const src = sourceOfPage();
    const cfg = bySource[src];
    if (!cfg) return null;
    const n = (id) => (names.get(id) || id).replace(/ \[.*\]$/, '');
    own = true;
    try {
      const rename = (v) => {
        if (Array.isArray(v)) return v.map(rename);
        if (v && typeof v === 'object') {
          const o = {};
          for (const k of Object.keys(v)) o[UUID_RE.test(k) ? n(k) : k] = rename(v[k]);
          return o;
        }
        return typeof v === 'string' && UUID_RE.test(v) ? n(v) : v;
      };
      return JSON.stringify({ page: location.pathname, source: src, from: src === 'team' ? bySource.teamFrom : undefined, config: rename(cfg) });
    } finally { own = false; }
  }
  let parts = [];
  function copyFull() {
    if (!parts.length) {
      const t = fullText();
      if (!t) { flash2('✗ Rien copié : config ' + (sourceOfPage() === 'team' ? 'de ligue' : 'd\'event') + ' pas encore vue, recharge la page'); return; }
      for (let i = 0; i < t.length; i += MAX_CHARS) parts.push(t.slice(i, i + MAX_CHARS));
      if (parts.length > 1) parts = parts.map((p, i) => '[partie ' + (i + 1) + '/' + parts.length + ']\n' + p);
    }
    const p = parts.shift();
    copy(p).then(() => flash2(parts.length ? '✓ Copié, recopie pour la suite' : '✓ Copié'), () => flash2('✗ Échec'));
  }

  // ---- Boutons --------------------------------------
  function copy(t) {
    try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(t, 'text'); return Promise.resolve(); } } catch (e) {}
    return navigator.clipboard.writeText(t);
  }
  // <wa-dock>
  function waDock(id, title, order) {
    const HOST = 'wa-dock', POS = 'wa-dock:pos';
    let host = document.getElementById(HOST);
    if (!host) {
      host = document.createElement('div');
      host.id = HOST;
      host.style.cssText = 'all:initial;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483646';
      const css = document.createElement('style');
      css.textContent = `
        *{box-sizing:border-box} [hidden]{display:none!important}
        button{cursor:pointer}
        .bar{position:fixed;display:flex;align-items:center;gap:4px;transform:translateY(-50%);font:12px/1.3 system-ui,sans-serif;pointer-events:none}
        .bar>*{pointer-events:auto}
        .right{right:0;flex-direction:row-reverse} .left{left:0}
        .tab{position:relative;flex:none;width:26px;height:48px;padding:0;border:1px solid #ffffff40;background:#1b1b22;color:#fff;font:bold 11px system-ui,sans-serif;opacity:.7;touch-action:none;user-select:none;-webkit-user-select:none}
        .tab:hover,.tab:focus-visible,.tab.on{opacity:1}
        .right .tab{border-right:0;border-radius:10px 0 0 10px} .left .tab{border-left:0;border-radius:0 10px 10px 0}
        .badge{position:absolute;top:-7px;left:50%;transform:translateX(-50%);min-width:17px;padding:1px 4px;border-radius:9px;background:#e53935;font:bold 10px/15px system-ui,sans-serif}
        .peek,.toast{border:0;border-radius:8px;background:#1b1b22ee;color:#fff;font:12px/1.35 system-ui,sans-serif;text-align:left}
        .peek{max-width:46vw;padding:5px 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:bold}
        .toast{max-width:min(70vw,340px);max-height:30vh;overflow:hidden;padding:7px 10px;white-space:pre-wrap}
        .sheet{position:fixed;display:flex;flex-direction:column;background:#1b1b22;color:#eee;font:13px/1.4 system-ui,sans-serif;box-shadow:0 2px 16px #000a;border-radius:12px;overflow:hidden;top:8vh;width:min(420px,calc(100vw - 60px));max-height:84vh}
        .sheet.right{right:34px} .sheet.left{left:34px}
        .head{flex:none;display:flex;align-items:center;justify-content:space-between;padding:4px 4px 4px 12px;border-bottom:1px solid #ffffff26;font-weight:bold}
        .close{width:40px;height:36px;border:0;background:none;color:#fff;font:18px system-ui,sans-serif}
        .sections{overflow:auto;overscroll-behavior:contain;padding:4px 12px calc(12px + env(safe-area-inset-bottom))}
        section{padding:8px 0} section+section{border-top:1px solid #ffffff1f}
        h3{margin:0 0 6px;font:bold 12px system-ui,sans-serif;color:#b9b9c6}
        @media (max-width:640px){.tab.on{display:none}.sheet,.sheet.left,.sheet.right{top:auto;left:0;right:0;bottom:0;width:auto;max-height:60vh;border-radius:14px 14px 0 0}}`;
      const mk = (tag, cls, text) => {
        const e = document.createElement(tag);
        e.className = cls;
        if (text) e.textContent = text;
        return e;
      };
      const bar = mk('div', 'bar'), tab = mk('button', 'tab', 'WA'), badge = mk('span', 'badge');
      const peek = mk('button', 'peek'), toast = mk('button', 'toast');
      const sheet = mk('div', 'sheet'), head = mk('div', 'head'), close = mk('button', 'close', '✕');
      const list = mk('div', 'sections');
      tab.title = 'Outils WorldAces (glisser pour déplacer)';
      tab.setAttribute('aria-label', 'Outils WorldAces');
      close.setAttribute('aria-label', 'Fermer');
      toast.hidden = true;
      tab.append(badge);
      bar.append(tab, peek, toast);
      head.append(mk('span', '', 'Outils WorldAces'), close);
      sheet.append(head, list);
      host.attachShadow({ mode: 'open' }).append(css, sheet, bar);

      let pos = { side: 'right', y: 0.42 };
      try {
        const p = JSON.parse(localStorage.getItem(POS) || 'null');
        if (p && (p.side === 'left' || p.side === 'right') && p.y >= 0 && p.y <= 1) pos = { side: p.side, y: p.y };
      } catch (e) { /* position par défaut */ }
      const h = host;
      let toastTimer;
      const isOpen = () => h.hasAttribute('data-open');
      const setOpen = (on) => { if (on) h.setAttribute('data-open', ''); else h.removeAttribute('data-open'); };
      const place = () => {
        bar.className = 'bar ' + pos.side;
        bar.style.top = 100 * pos.y + '%';
        sheet.className = 'sheet ' + pos.side;
      };
      const update = () => {
        const shown = [...list.children].filter((s) => !s.hidden);
        const first = (k) => shown.map((s) => s.getAttribute(k)).find(Boolean) || '';
        const on = isOpen() && shown.length > 0;
        tab.hidden = !shown.length;
        tab.classList.toggle('on', on);
        tab.setAttribute('aria-expanded', String(on));
        sheet.hidden = !on;
        if (on) toast.hidden = true;
        badge.textContent = first('data-badge');
        badge.hidden = !badge.textContent;
        peek.textContent = first('data-peek');
        peek.hidden = on || !toast.hidden || !peek.textContent;
      };
      const showToast = (text) => {
        if (!text || !sheet.hidden) return;
        toast.textContent = text;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.hidden = true; update(); }, 6000);
      };
      // Glisser la languette le long d'un bord ou d'un bord à l'autre ; position gardée.
      let drag = null, moved = false;
      tab.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX, y: e.clientY };
        moved = false;
        try { tab.setPointerCapture(e.pointerId); } catch (err) { /* pointeur déjà relâché */ }
      });
      tab.addEventListener('pointermove', (e) => {
        if (!drag || (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8)) return;
        moved = true;
        pos = { side: e.clientX < innerWidth / 2 ? 'left' : 'right', y: Math.min(0.95, Math.max(0.05, e.clientY / innerHeight)) };
        place();
      });
      const drop = () => {
        if (drag && moved) try { localStorage.setItem(POS, JSON.stringify(pos)); } catch (e) { /* stockage refusé */ }
        drag = null;
      };
      tab.addEventListener('pointerup', drop);
      tab.addEventListener('pointercancel', drop);
      tab.addEventListener('click', () => { if (moved) { moved = false; return; } setOpen(!isOpen()); });
      peek.addEventListener('click', () => setOpen(true));
      toast.addEventListener('click', () => { toast.hidden = true; setOpen(true); update(); });
      close.addEventListener('click', () => setOpen(false));
      // Toucher la page ferme le panneau (les clics simulés par nos scripts ne comptent pas).
      document.addEventListener('click', (e) => { if (e.isTrusted && isOpen() && !e.composedPath().includes(h)) setOpen(false); }, true);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
      let path = location.pathname;
      setInterval(() => { if (location.pathname !== path) { path = location.pathname; setOpen(false); } }, 500);
      new MutationObserver((muts) => {
        update();
        for (const m of muts) if (m.attributeName === 'data-toast') showToast((m.target.getAttribute('data-toast') || '').replace(/^\d+\|/, ''));
        update();
      }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-peek', 'data-badge', 'data-toast'] });
      new MutationObserver(update).observe(h, { attributes: true, attributeFilter: ['data-open'] });
      place();
      update();
      document.body.append(h);
    }
    const root = host, sections = root.shadowRoot.querySelector('.sections');
    const section = document.createElement('section');
    section.hidden = true;
    section.dataset.id = id;
    section.dataset.order = String(order);
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const body = document.createElement('div');
    section.append(h3, body);
    sections.insertBefore(section, [...sections.children].find((s) => Number(s.dataset.order) > order) || null);
    const attr = (k, v) => { if ((section.getAttribute(k) || '') !== v) { if (v) section.setAttribute(k, v); else section.removeAttribute(k); } };
    return {
      body,
      show(on) { if (section.hidden === !!on) section.hidden = !on; },
      /** Texte court visible à côté de la languette, panneau fermé ('' = rien). */
      peek(text) { attr('data-peek', text || ''); },
      /** Petit nombre sur la languette ('' = rien). */
      badge(text) { attr('data-badge', text || ''); },
      /** Message de quelques secondes, seulement si le panneau est fermé. */
      toast(text) { section.setAttribute('data-toast', Date.now() + '|' + text); },
      close() { root.removeAttribute('data-open'); },
    };
  }
  // </wa-dock>
  let dock, btn, btn2, btn3;
  function flash2(msg) {
    btn2.textContent = msg;
    setTimeout(refresh, msg.startsWith("✗") ? 4000 : 1800);
  }
  function refresh() {
    if (!dock && document.body) {
      const css = 'padding:10px 14px;border:0;border-radius:8px;color:#fff;font:bold 14px sans-serif;background:';
      const box = document.createElement('div');
      box.style.cssText = 'display:flex;flex-direction:column;gap:6px;align-items:flex-start';
      btn2 = document.createElement('button');
      btn2.style.cssText = css + '#2a9d55';
      btn2.onclick = copyFull;
      btn = document.createElement('button');
      btn.style.cssText = css + '#2f6fe0';
      btn.onclick = function () {
        copy(diagText()).then(() => flash('✓ Copié'), () => flash('✗ Échec'));
      };
      btn3 = document.createElement('button');
      btn3.style.cssText = css + '#8a4fd0';
      btn3.onclick = saveFile;
      box.append(btn3, btn2, btn);
      dock = waDock('lineup-diag', 'Diagnostic de la lineup', 90);
      dock.body.append(box);
    }
    if (!dock) return;
    dock.show(PAGE.test(location.pathname));
    btn3.textContent = 'Enregistrer tout en fichier (' + fulls.size + ')';
    const src = sourceOfPage();
    btn2.textContent = parts.length ? 'Copier la suite (' + parts.length + ')' :
      'Copier la config ' + (src === 'team' ? 'de ligue' : 'd\'event') + (bySource[src] ? '' : ' (pas encore vue)');
    btn.textContent = 'Copier le diagnostic (' + responses.length + ' rép. · ' + writes.length + ' envois)';
  }
  function flash(msg) {
    btn.textContent = msg;
    setTimeout(refresh, 1500);
  }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
