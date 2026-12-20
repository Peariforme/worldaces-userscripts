// ==UserScript==
// @name         WorldAces – diagnostic recrutement
// @namespace    peariforme.worldaces
// @version      0.6.0.202612171725
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-recruit-diag.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-recruit-diag.user.js
// @description  Sur la page de recrutement, copie un diagnostic : forme des données reçues et envoyées par la page (recrues, wishlist), états de l'écran, éléments de la page. Lecture seule : aucune requête vers le site, aucun clic, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @sandbox      raw
// @grant        none
// ==/UserScript==

// But : préparer l'application de notre wishlist (3 rôles, 3 traits, 3 signes, cf. wiki) depuis
// la page /recruit. Le script ne fait qu'écouter ce que la page charge et envoie déjà :
//  - réponses de l'API lues par la page (Response.prototype.json / text, XHR) : chemin, clés,
//    forme (tableaux réduits à 2 éléments), recrues résumées, chemins des clés « wishlist » ;
//  - ce que la page met en JSON (corps des sauvegardes probables, ex. enregistrer la wishlist) ;
//  - cache React Query et états React qui ressemblent à une wishlist ;
//  - éléments de la page (boutons, listes, cases, dialogues) avec leur texte ;
//  - requêtes vues par le navigateur (chemins seulement), noms des clés de stockage.
// Jamais : requête vers worldaces.site / api.worldaces.site, en-tête, jeton, valeur stockée.
// Mode d'emploi : ouvrir /recruit (recharger la page), ouvrir la wishlist, changer une case et
// enregistrer si possible, puis « Copier le diagnostic » ; « Enregistrer les données » télécharge
// un fichier .json avec les réponses complètes de la page (rien n'est envoyé).

(function () {
  'use strict';
  const API = 'https://api.worldaces.site';
  const PAGE = /^\/(recruit|scout|market|transfer)/i;
  const FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  const SECRET_KEY = /email|token|password|secret|session|auth|cookie|jwt|bearer/i;
  // Ce qui touche au recrutement et à la wishlist (clés d'objets, textes envoyés).
  const WISH_KEY = /wish|prefer|recruit|scout|draft|candidate|prospect|pool|filter/i;
  const SKIP = /^\/(achievements|notifications|trivia|settings|maintenance|auth)/;
  const MAX_CHARS = 18000; // le collage dans Claude coupe vers 20 000 caractères

  const oStringify = JSON.stringify;
  let own = false;          // vrai pendant nos propres JSON.stringify
  const responses = [];     // résumés de toutes les réponses utiles (forme seulement)
  const fulls = [];         // réponses complètes reçues sur la page de recrutement (nettoyées)
  const writes = [];        // objets mis en JSON par la page sur la page de recrutement
  const scriptStart = Math.round(performance.now());
  let wishlist = null;      // dernière réponse de /gacha/wishlist (complète)

  // ---- Outils -------------------------------------------------------------------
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
        if (/^(country|boxScores|generalStats|avatar|appearance)$/.test(k)) { o[k] = '…'; continue; }
        o[k] = shape(v[k], depth + 1);
      }
      return o;
    }
    if (typeof v === 'string' && v.length > 60) return v.slice(0, 60) + '…';
    return v;
  }
  /** Copie sans les clés secrètes (pour « Copier les données »). */
  function clean(v, depth) {
    if (depth > 12) return '…';
    if (Array.isArray(v)) return v.map((x) => clean(x, depth + 1));
    if (v && typeof v === 'object') {
      const o = {};
      for (const k of Object.keys(v)) {
        if (SECRET_KEY.test(k)) continue;
        if (/^(avatar|appearance)$/.test(k)) continue;
        o[k] = clean(v[k], depth + 1);
      }
      return o;
    }
    return v;
  }
  /** Chemins des clés qui ressemblent à la wishlist / au recrutement, avec un aperçu court. */
  function wishPaths(v, p, depth, out) {
    if (!v || typeof v !== 'object' || depth > 8 || out.length > 25) return;
    if (Array.isArray(v)) { if (v.length) wishPaths(v[0], p + '[0]', depth + 1, out); return; }
    for (const k of Object.keys(v)) {
      if (SECRET_KEY.test(k)) continue;
      const q = p ? p + '.' + k : k;
      if (WISH_KEY.test(k)) {
        let prev = '';
        try { prev = oStringify(shape(v[k], 4)); } catch (e) {}
        out.push(q + ' = ' + (prev.length > 300 ? prev.slice(0, 300) + '…' : prev));
      }
      wishPaths(v[k], q, depth + 1, out);
    }
  }
  /** Joueurs (id + name.first) : résumé court pour reconnaître les recrues. */
  function players(v, depth, out) {
    if (depth > 8 || !v || typeof v !== 'object' || out.length > 60) return;
    if (Array.isArray(v)) { v.forEach((x) => players(x, depth + 1, out)); return; }
    if (typeof v.id === 'string' && v.name && typeof v.name.first === 'string') {
      const t = Array.isArray(v.traits) ? v.traits.map((x) => (typeof x === 'string' ? x : x && (x.code || x.name || x.id))).join('/') : '';
      out.push([v.name.first + ' ' + v.name.last, Array.isArray(v.roles) ? v.roles.join('/') : v.role, v.rarity, v.sign || v.zodiac || v.zodiacSign, t, v.age].filter((x) => x !== undefined && x !== '').join(' · '));
      return;
    }
    for (const k of Object.keys(v)) players(v[k], depth + 1, out);
  }
  /** Clés d'un joueur (une seule fois) pour connaître le format exact. */
  let playerKeys = null;
  function firstPlayer(v, depth) {
    if (playerKeys || depth > 8 || !v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach((x) => firstPlayer(x, depth + 1)); return; }
    if (typeof v.id === 'string' && v.name && typeof v.name.first === 'string') { playerKeys = shape(v, 0); return; }
    for (const k of Object.keys(v)) firstPlayer(v[k], depth + 1);
  }

  // ---- Réponses (le jeu garde sa propre référence à fetch) ---------------------
  function seen(url, get, via) {
    if (typeof url !== 'string' || url.indexOf(API) !== 0) return;
    const path = url.slice(API.length).split('?')[0];
    if (FORBIDDEN.test(path) || SKIP.test(path)) return;
    own = true;
    try {
      const d = get();
      const onPage = PAGE.test(location.pathname);
      const wp = []; wishPaths(d, '', 0, wp);
      const pl = []; players(d, 0, pl);
      if (onPage || wp.length || /recruit|wish|scout/i.test(path)) firstPlayer(d, 0);
      const rec = { path, via: via || 'fetch', at: new Date().toISOString().slice(11, 19), page: location.pathname,
        keys: Array.isArray(d) ? 'tableau[' + d.length + ']' : Object.keys(d || {}).filter((k) => !SECRET_KEY.test(k)).slice(0, 15).join(',') };
      if (wp.length) rec.wish = wp;
      if (pl.length) rec.players = pl.length > 12 ? pl.slice(0, 12).concat('…+' + (pl.length - 12)) : pl;
      const sh = shape(d, 0);
      const s = oStringify(sh);
      if (s.length < 4000 || /recruit|wish|scout/i.test(path)) rec.shape = s.length < 8000 ? sh : s.slice(0, 8000) + '…';
      responses.push(rec);
      if (responses.length > 40) responses.shift();
      if (/wishlist/i.test(path)) wishlist = { path, via: rec.via, at: rec.at, data: clean(d, 0) };
      if (onPage || /recruit|wish|scout/i.test(path)) {
        fulls.push({ path, at: rec.at, data: clean(d, 0) });
        if (fulls.length > 12) fulls.shift();
      }
      refresh();
    } catch (e) {} finally { own = false; }
  }
  const RP = Response.prototype;
  const oJson = RP.json;
  const oText = RP.text;
  RP.json = function () {
    const url = this.url;
    return oJson.call(this).then(function (d) { seen(url, () => d); return d; });
  };
  RP.text = function () {
    const url = this.url;
    return oText.call(this).then(function (t) { seen(url, () => JSON.parse(t)); return t; });
  };
  const XP = XMLHttpRequest.prototype;
  const oOpen = XP.open;
  const oSend = XP.send;
  XP.open = function (method, url) { try { this.__waMethod = method; } catch (e) {} return oOpen.apply(this, arguments); };
  XP.send = function () {
    const x = this;
    x.addEventListener('load', function () {
      try {
        const url = x.responseURL;
        const via = 'xhr ' + (x.__waMethod || '?');
        if (x.responseType === 'json') seen(url, () => x.response, via);
        else if (x.responseType === '' || x.responseType === 'text') seen(url, () => JSON.parse(x.responseText), via);
      } catch (e) {}
    });
    return oSend.apply(this, arguments);
  };

  // ---- Ce que la page envoie : elle le passe par JSON.stringify ----------------
  const known = new Set();
  JSON.stringify = function (v) {
    const out = oStringify.apply(this, arguments);
    if (own || !v || typeof v !== 'object' || typeof out !== 'string' || out.length > 200000 || !PAGE.test(location.pathname)) return out;
    if ('seed' in v && 'backgroundType' in v) return out; // avatars
    // Jamais rien qui touche à l'authentification (preuve signée de /auth/refresh, jetons, session).
    if (Object.keys(v).some((k) => SECRET_KEY.test(k) || /^(htm|htu|ath|jti|iat|nonce|user)$/.test(k)) || /\/auth\/|"(access|refresh)_?token"/i.test(out)) return out;
    if (Array.isArray(v) && v.every((x) => typeof x !== 'object')) return out; // clés de cache ["recruit", …]
    const key = out.length + ':' + out.slice(0, 300) + out.slice(-300);
    if (known.has(key)) return out;
    own = true;
    try {
      if (known.size > 300) known.clear();
      known.add(key);
      writes.push({ at: new Date().toISOString().slice(11, 19), keys: Object.keys(v).slice(0, 15), shape: shape(v, 0),
        full: out.length < 3000 ? clean(JSON.parse(out), 0) : undefined });
      if (writes.length > 25) writes.shift();
      refresh();
    } catch (e) {} finally { own = false; }
    return out;
  };

  // ---- Écran (React) et cache de requêtes ------------------------------------------
  let qc = null;
  function rootFiber() {
    const el = document.getElementById('root') || document.querySelector('body > div');
    const k = el && Object.keys(el).find((x) => x.startsWith('__reactContainer'));
    let f = k ? el[k] : null;
    if (f && f.stateNode && f.stateNode.current) f = f.stateNode.current;
    return f;
  }
  const looksWish = (v) => {
    if (!v || typeof v !== 'object') return false;
    if (Array.isArray(v)) return false;
    return Object.keys(v).some((k) => WISH_KEY.test(k) || /^(roles?|traits?|signs?)$/i.test(k));
  };
  function screenStates() {
    const out = [];
    const stack = [rootFiber()];
    let count = 0;
    while (stack.length && count < 100000 && out.length < 25) {
      const x = stack.pop(); count++;
      if (!x) continue;
      if (x.type && (typeof x.type === 'function' || typeof x.type === 'object')) {
        const t = x.type;
        const name = t.displayName || t.name || (t.render && (t.render.displayName || t.render.name)) || (t.type && (t.type.displayName || t.type.name)) || '?';
        let h = x.memoizedState, i = 0;
        while (h && typeof h === 'object' && 'next' in h && i < 300) {
          const st = h.memoizedState;
          if (looksWish(st) && !(st.queryKey || st.queryHash)) {
            let s = ''; try { s = oStringify(clean(st, 6)); if (s.length > 400) s = oStringify(shape(st, 3)); } catch (e) {}
            out.push(name + '#' + i + (h.queue && h.queue.dispatch ? '' : ' (sans dispatch)') + ' : ' + s.slice(0, 400));
          }
          h = h.next; i++;
        }
        const pr = x.memoizedProps;
        if (pr && typeof pr === 'object') {
          if (pr.client && typeof pr.client.getQueryCache === 'function' && !qc) qc = pr.client;
          const wk = Object.keys(pr).filter((k) => WISH_KEY.test(k) && k !== 'children');
          if (wk.length) out.push(name + ' props : ' + wk.join(','));
        }
      }
      if (x.sibling) stack.push(x.sibling);
      if (x.child) stack.push(x.child);
    }
    return out;
  }
  function queries() {
    if (!qc) { try { screenStates(); } catch (e) {} }
    if (!qc) return 'pas de QueryClient trouvé';
    const qs = qc.getQueryCache().getAll().map((q) => {
      let key = ''; try { key = oStringify(q.queryKey).slice(0, 100); } catch (e) {}
      const age = q.state.dataUpdatedAt ? Math.round((Date.now() - q.state.dataUpdatedAt) / 1000) + 's' : '-';
      const wp = []; try { wishPaths(q.state.data, '', 0, wp); } catch (e) {}
      return key + ' · ' + age + (wp.length ? ' : ' + wp.slice(0, 6).join(' | ').slice(0, 600) : '');
    });
    let ms = [];
    try {
      ms = qc.getMutationCache().getAll().map((m) => {
        let key = ''; try { key = oStringify(m.options.mutationKey || null); } catch (e) {}
        let vars = ''; try { vars = oStringify(shape(m.state.variables, 3)).slice(0, 400); } catch (e) {}
        return 'mutation ' + key + ' ' + m.state.status + ' ' + vars;
      });
    } catch (e) {}
    return qs.slice(0, 60).concat(ms.slice(-10));
  }
  function network() {
    return performance.getEntriesByType('resource').filter((e) => e.name.indexOf(API) === 0)
      .map((e) => Math.round(e.startTime) + 'ms ' + e.initiatorType + ' ' + e.name.slice(API.length).split('?')[0]).slice(-50);
  }
  function storage() {
    const out = [];
    for (const [label, st] of [['local', window.localStorage], ['session', window.sessionStorage]]) {
      try {
        for (let i = 0; i < st.length; i++) {
          const k = st.key(i);
          if (SECRET_KEY.test(k)) continue;
          out.push(label + ' ' + k + ' (' + (st.getItem(k) || '').length + ')'); // jamais la valeur
        }
      } catch (e) { out.push(label + ' : ' + e.message); }
    }
    return out;
  }

  // ---- Éléments de la page -----------------------------------------------------------
  function describe(el) {
    const d = { tag: el.tagName.toLowerCase() };
    const t = (el.innerText || el.value || '').trim().replace(/\s+/g, ' ');
    if (t) d.text = t.length > 70 ? t.slice(0, 35) + ' … ' + t.slice(-30) : t;
    if (el.className && typeof el.className === 'string') d.cls = el.className.split(/\s+/).slice(0, 3).join(' ');
    for (const a of el.attributes) {
      if (/^(data-|aria-|role|name|type|title|placeholder|href|disabled|checked)/.test(a.name) && a.value.length < 60) d[a.name] = a.value;
    }
    if (el.tagName === 'SELECT') d.options = [...el.options].slice(0, 15).map((o) => o.text.slice(0, 25));
    return d;
  }
  function dom() {
    const sel = 'h1,h2,h3,h4,button,a[href],[role=button],[role=tab],[role=dialog],[role=combobox],[role=listbox],[role=option],[role=checkbox],[role=switch],[role=menuitem],select,input,textarea,' +
      '[class*=wish],[class*=slot],[class*=recruit],[class*=filter],[class*=modal],[class*=dialog]';
    return [...new Set(document.querySelectorAll(sel))]
      .filter((el) => !el.closest('#wa-recruit-diag'))
      .slice(0, 140).map(describe);
  }
  /** Textes de la page qui parlent de wishlist / souhaits (pour repérer le bon bouton). */
  function wishTexts() {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode()) && out.length < 30) {
      const t = n.nodeValue.trim();
      if (t && /wish|souhait|pr[ée]f[ée]r|recrut|recruit/i.test(t) && !(n.parentElement && n.parentElement.closest('#wa-recruit-diag'))) {
        const p = n.parentElement;
        out.push(t.slice(0, 80) + ' ← ' + (p ? p.tagName.toLowerCase() + (p.className && typeof p.className === 'string' ? '.' + p.className.split(/\s+/).slice(0, 2).join('.') : '') : ''));
      }
    }
    return out;
  }

  /** Formulaire de la wishlist : sous-arbre React du composant qui reçoit la prop `wishlist`
   * (props de chaque élément, valeurs courtes) et éléments DOM porteurs d'une valeur. */
  function wishForm() {
    const out = [];
    const stack = [rootFiber()];
    let form = null, count = 0;
    while (stack.length && count < 200000 && !form) {
      const f = stack.pop(); count++;
      if (!f) continue;
      if (f.memoizedProps && typeof f.memoizedProps === 'object' && 'wishlist' in f.memoizedProps && typeof f.type === 'function') form = f;
      if (f.sibling) stack.push(f.sibling);
      if (f.child) stack.push(f.child);
    }
    if (!form) return ['composant wishlist introuvable'];
    const short = (v) => {
      if (typeof v === 'function') return 'fn';
      if (typeof v === 'string') return v.length > 40 ? v.slice(0, 40) + '…' : v;
      if (Array.isArray(v)) return v.length <= 4 && v.every((x) => typeof x === 'string') ? v.join('|') : '[' + v.length + ']';
      if (v && typeof v === 'object') return '{' + Object.keys(v).slice(0, 5).join(',') + '}';
      return v;
    };
    const walk = (f, depth) => {
      if (!f || out.length > 140 || depth > 60) return;
      const t = f.type;
      const name = typeof t === 'string' ? t : (t && (t.displayName || t.name || (t.render && (t.render.displayName || t.render.name)))) || '?';
      if (/^(WaDrawer|WaToast|table|FontAwesomeIcon|WaTooltip)$/.test(name) || (f.memoizedProps && f.memoizedProps.sections)) return; // panneaux d'aide
      if (!/^(svg|path|g|wa-icon|wa-tooltip|p|h4|li|ul|strong|br)$/.test(name)) {
        const pr = f.memoizedProps && typeof f.memoizedProps === 'object' ? f.memoizedProps : {};
        const parts = [];
        for (const k of Object.keys(pr)) {
          if (k === 'children' || k === 'className' || k === 'style' || k === 'suppressHydrationWarning' || k === 'ref') continue;
          parts.push(k + '=' + short(pr[k]));
        }
        if (typeof pr.children === 'string') parts.push('« ' + pr.children.slice(0, 30) + ' »');
        let line = ' '.repeat(Math.min(depth, 20)) + name + (parts.length ? ' ' + parts.join(' ') : '');
        if (typeof t === 'string' && f.stateNode && 'value' in f.stateNode) { try { line += ' [.value=' + short(f.stateNode.value) + ']'; } catch (e) {} }
        out.push(line.slice(0, 150));
      }
      for (let c = f.child; c; c = c.sibling) walk(c, depth + 1);
    };
    walk(form, 0);
    return out;
  }

  // ---- Textes copiés ---------------------------------------------------------------
  const safe = (f) => { try { return f(); } catch (e) { return 'erreur : ' + e.message; } };
  function diagText() {
    own = true;
    try {
      const out = { page: location.pathname, wishForm: safe(wishForm), at: new Date().toISOString(), scriptStart: scriptStart + 'ms',
        screen: safe(screenStates), queries: safe(queries), network: safe(network), storage: safe(storage),
        wishlist, wishTexts: safe(wishTexts), playerKeys, writes: writes.slice(), responses: responses.slice(), dom: safe(dom) };
      let s = JSON.stringify(out);
      if (s.length > MAX_CHARS) { out.wishTexts = []; out.storage = []; out.network = []; out.writes = []; out.queries = []; out.playerKeys = null; out.responses = out.responses.map((r) => Object.assign({}, r, { shape: undefined })); s = JSON.stringify(out); }
      while (s.length > MAX_CHARS && Array.isArray(out.dom) && out.dom.length > 20) { out.dom.length = Math.floor(out.dom.length * 0.7); s = JSON.stringify(out); }
      while (s.length > MAX_CHARS && out.writes.length > 2) { out.writes.shift(); s = JSON.stringify(out); }
      while (s.length > MAX_CHARS && out.responses.length > 3) { out.responses.shift(); s = JSON.stringify(out); }
      return s.slice(0, MAX_CHARS);
    } finally { own = false; }
  }
  /** Réponses complètes de la page + diagnostic, enregistrées dans un fichier .json (aucun envoi). */
  function saveData() {
    if (!fulls.length) { flash(btn2, '✗ Aucune réponse vue sur cette page : recharge-la'); return; }
    own = true;
    let t;
    try { t = JSON.stringify({ page: location.pathname, at: new Date().toISOString(), wishlist, writes, responses: fulls }, null, 1); } finally { own = false; }
    const url = URL.createObjectURL(new Blob([t], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'worldaces-recruit-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    flash(btn2, '✓ Fichier enregistré (' + Math.round(t.length / 1024) + ' Ko)');
  }

  // ---- Boutons -------------------------------------------------------------------------
  function copy(t) { return navigator.clipboard.writeText(t); }
  let box, btn, btn2;
  function flash(b, msg) { b.textContent = msg; setTimeout(refresh, msg.startsWith('✗') ? 4000 : 1800); }
  function refresh() {
    if (!box && document.body) {
      box = document.createElement('div');
      box.id = 'wa-recruit-diag';
      box.style.cssText = 'position:fixed;right:10px;bottom:140px;z-index:2147483647;display:flex;flex-direction:column;gap:8px;align-items:flex-end';
      const mk = (bg, fn) => {
        const b = document.createElement('button');
        b.style.cssText = 'padding:10px 14px;border:0;border-radius:8px;background:' + bg + ';color:#fff;font:bold 14px sans-serif;cursor:pointer';
        b.onclick = fn;
        box.appendChild(b);
        return b;
      };
      btn2 = mk('#2a9d55', saveData);
      btn = mk('#2f6fe0', function () { copy(diagText()).then(() => flash(btn, '✓ Copié'), () => flash(btn, '✗ Échec de la copie')); });
      document.body.appendChild(box);
    }
    if (!box) return;
    box.style.display = PAGE.test(location.pathname) ? 'flex' : 'none';
    btn.textContent = 'Copier le diagnostic recrutement (' + responses.length + ' rép. · ' + writes.length + ' envois)';
    btn2.textContent = 'Enregistrer les données en fichier (' + fulls.length + ' rép.)';
  }
  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
