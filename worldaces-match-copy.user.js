// ==UserScript==
// @name         WorldAces – exporter un match
// @namespace    peariforme.worldaces
// @version      1.4.0.202612222135
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-match-copy.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-match-copy.user.js
// @description  Enregistre dans un fichier .json (ou copie) le détail du match que la page a déjà chargé (effectifs, stats, traits, signes, tactiques jouées, échanges), ou les données d'une Epic Battle d'event (/battle/…). Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @grant        GM_setClipboard
// ==/UserScript==

// Usage : ouvrir le match (/match/{id} ou son play-by-play), attendre que le bouton passe au
// vert (orange = match pas trouvé), puis « Fichier » (téléchargement, recommandé : le copier-coller mobile tronque les longs
// textes) ou « Copier ». Le fichier se lit avec `src/match-analysis` (format de `/match/{id}/detail`).
// v1.1 : aussi sur `/battle/{id}` (Epic Battle d'event). L'appel API de cet écran n'est pas encore
// connu : on garde toutes les réponses JSON de l'API dont le chemin contient l'id de la battle ou
// « battle », la dernière par chemin, et on les exporte ensemble (`responses`).
// v1.2 : le 22/12/2026 le bouton est resté sur « Match pas encore chargé » (adresse ou format de l'API
// changé, cause pas encore connue). Le match est donc reconnu à son contenu (deux équipes, sets avec
// échanges), quel que soit le chemin, lu par fetch ou XMLHttpRequest. S'il n'est toujours pas trouvé, le
// bouton devient « Diagnostic » : un fichier avec les réponses liées au match et la liste des appels
// vus (chemin, mode de lecture, type, clés), sans paramètres d'adresse ni clés sensibles.
// v1.3 : `/match/{id}` rend un résumé de même forme, mais avec des `rallies` vides (constaté le
// 22/12/2026) : il ne compte plus comme le match, il faut au moins un échange. Le bouton le signale.
// v1.4 : les échanges arrivent à part, dans `/match/{id}/rallies` (format compact), chargés par le
// play-by-play : le script les réunit au résumé et exporte la même forme qu'avant.
(function () {
  'use strict';
  const DETAIL = /^https:\/\/api\.worldaces\.site\/match\/([A-Za-z0-9-]+)\/detail(\?|$)/;
  const PAGE = /^\/(match(?!\/preview)|battle)\//;
  const FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  const API = /^https:\/\/api\.worldaces\.site(\/[^?#]*)/;
  const battle = {}; // chemin → { url, body } (dernière réponse), pour /battle/{id}
  function pageId() { const m = /^\/(?:match|battle)\/([A-Za-z0-9-]+)/.exec(location.pathname); return m ? m[1] : ''; }
  function isBattle() { return /^\/battle\//.test(location.pathname); }
  // Mêmes clés masquées que le serveur de capture (src/match-analysis/capture/sanitize.ts).
  const SENSITIVE_KEY = /token|password|passwd|secret|authorization|cookie|session|apikey|api_key|bearer|jwt|refresh|email/i;
  let match = null; // { id, body, path }
  const related = {}; // chemin → réponse liée au match affiché (dernière), pour le diagnostic
  const calls = [];   // appels lus par la page : chemin, mode de lecture, type, clés (jamais les valeurs)
  const channels = []; // Worker / WebSocket ouverts par la page (adresse sans paramètres)
  const scriptStart = Math.round(performance.now());

  function redact(v) {
    if (Array.isArray(v)) return v.map(redact);
    if (v && typeof v === 'object') {
      const out = {};
      for (const k of Object.keys(v)) out[k] = SENSITIVE_KEY.test(k) ? '[redacted]' : redact(v[k]);
      return out;
    }
    return v;
  }

  // <decode-rallies> (même bloc dans worldaces-match-copy et worldaces-capture, comparé par test/match-parts.test.ts)
  // Depuis le 22/12/2026, le jeu envoie le match en deux réponses : `/match/{id}` (résumé, `rallies`
  // vides) et `/match/{id}/rallies` (format compact v1). On recompose l'ancien `/match/{id}/detail` :
  //  - "~n" = players[n] ; s = équipe au service, t = équipe de chaque événement (index dans teams) ;
  //  - h / a = [joueur, position, …] domicile / extérieur, absent si inchangé depuis l'échange précédent
  //    du set ; he / ae = énergies, dans l'ordre du dernier h / a ; x = champs en plus (vide jusqu'ici).
  // Rend null si les deux réponses ne vont pas ensemble ou si le format n'est pas celui-là.
  function mergeMatchParts(summary, compact) {
    if (!summary || !compact || compact.v !== 1 || summary.id !== compact.id) return null;
    if (!Array.isArray(summary.sets) || !Array.isArray(compact.sets) || !Array.isArray(compact.players) || !Array.isArray(compact.teams)) return null;
    const at = (list, i) => { if (list[i] === undefined) throw new Error('index inconnu : ' + i); return list[i]; };
    const expand = (v) => {
      if (typeof v === 'string') return /^~\d+$/.test(v) ? at(compact.players, +v.slice(1)) : v;
      if (Array.isArray(v)) return v.map(expand);
      if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = expand(v[k]); return o; }
      return v;
    };
    const side = (state, pairs, energy) => {
      if (pairs) { state.pos = []; for (let i = 0; i < pairs.length; i += 2) state.pos.push([at(compact.players, pairs[i]), pairs[i + 1]]); }
      if (energy) state.energy = energy;
      if (!state.pos || !state.energy || state.pos.length !== state.energy.length) throw new Error('positions incomplètes');
      return state.pos.map((p, i) => ({ playerId: p[0], position: p[1], energy: state.energy[i] }));
    };
    try {
      const byId = new Map(compact.sets.map((s) => [s.id, s]));
      const sets = summary.sets.map((set) => {
        const c = byId.get(set.id);
        if (!c) { if (set.forfeited) return set; throw new Error('set absent'); }
        const home = {}, away = {};
        return Object.assign({}, set, { rallies: c.rallies.map((r) => {
          if (r.t.length !== r.e.length) throw new Error('équipes des événements');
          return Object.assign({
            id: r.id, order: r.order, servingTeamId: at(compact.teams, r.s),
            events: r.e.map((e, i) => Object.assign(expand(e), { teamId: at(compact.teams, +r.t[i]) })),
            homePlayerPosition: side(home, r.h, r.he), awayPlayerPosition: side(away, r.a, r.ae),
          }, expand(r.x || {}));
        }) });
      });
      return Object.assign({}, summary, { sets, replaySpots: compact.replaySpots, replayAvailable: compact.replayAvailable });
    } catch (e) { return null; }
  }
  // </decode-rallies>
  const PART = /^\/match\/([0-9a-f-]{36})(\/rallies)?$/i;
  const parts = {}; // id → { summary, compact }
  /** Range une des deux réponses du match ; rend le match complet quand les deux sont là. */
  function addPart(path, body) {
    const m = PART.exec(path);
    if (!m) return null;
    const p = parts[m[1]] = parts[m[1]] || {};
    p[m[2] ? 'compact' : 'summary'] = body;
    return mergeMatchParts(p.summary, p.compact);
  }
  const isMatch = (v) => !!v && typeof v === 'object' && !!v.homeTeam && !!v.awayTeam &&
    Array.isArray(v.sets) && v.sets.some((x) => x && Array.isArray(x.rallies) && x.rallies.length > 0);
  /** Le détail du match dans une réponse : à la racine ou sous une ou deux clés (« data », « match »…). */
  function findMatch(v, depth) {
    if (isMatch(v)) return v;
    if (!v || typeof v !== 'object' || Array.isArray(v) || depth >= 2) return null;
    for (const k of Object.keys(v)) { const m = findMatch(v[k], depth + 1); if (m) return m; }
    return null;
  }
  const clean = (url) => { try { const u = new URL(url, location.href); return u.origin + u.pathname; } catch (e) { return ''; } };
  const isSite = (url) => /^https:\/\/([\w-]+\.)*worldaces\.site\//.test(url);

  /** Une réponse lue par la page. `get` rend le JSON, ou lève une erreur si ce n'en est pas. */
  function grab(rawUrl, via, type, get) {
    const url = clean(rawUrl || '');
    if (!isSite(url)) return;
    const path = new URL(url).pathname;
    if (FORBIDDEN.test(path)) return;
    const call = { url, via, type: type || '', page: location.pathname };
    calls.push(call);
    if (calls.length > 80) calls.shift();
    try {
      const body = get();
      if (!body || typeof body !== 'object') { call.keys = typeof body; return; }
      call.keys = Array.isArray(body) ? 'tableau[' + body.length + ']' : Object.keys(body).slice(0, 20).join(',');
      const id = pageId();
      if (isBattle()) {
        const a = API.exec(url);
        if (a && ((id && a[1].indexOf(id) >= 0) || /battle/i.test(a[1]))) battle[a[1]] = { url, body: redact(body) };
        return;
      }
      const merged = addPart(path, body);
      const m = merged || findMatch(body, 0);
      const inPath = DETAIL.exec(url);
      if (m) match = { id: String(m.id || (inPath ? inPath[1] : id)), body: redact(m), path: merged ? '/match/' + merged.id + ' + /rallies' : path };
      else if (PAGE.test(location.pathname) && ((id && path.indexOf(id) >= 0) || /match|replay|rall/i.test(path))) related[url] = { url, page: location.pathname, body: redact(body) };
    } catch (e) { call.error = String(e && e.message).slice(0, 80); } finally { refresh(); }
  }

  // Le jeu garde sa propre référence à fetch : on écoute la lecture de la réponse.
  const RP = Response.prototype;
  const typeOf = (r) => { try { return r.headers.get('content-type') || ''; } catch (e) { return ''; } };
  function hook(name, toJson) {
    const orig = RP[name];
    if (typeof orig !== 'function') return;
    RP[name] = function () {
      const url = this.url, type = this.status + ' ' + typeOf(this);
      return orig.apply(this, arguments).then(function (v) { try { grab(url, name, type, () => toJson(v)); } catch (e) {} return v; });
    };
  }
  const decode = (buf) => {
    try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buf)); } catch (e) { throw new Error('pas du JSON, ' + buf.byteLength + ' octets'); }
  };
  hook('json', (d) => d);
  hook('text', (t) => JSON.parse(t));
  hook('arrayBuffer', decode);
  hook('bytes', decode);
  hook('blob', (b) => { throw new Error('blob, ' + b.size + ' octets'); });
  const XP = XMLHttpRequest.prototype;
  const oSend = XP.send;
  XP.send = function () {
    const x = this;
    x.addEventListener('load', function () {
      try {
        const type = x.status + ' ' + (x.getResponseHeader('content-type') || '');
        grab(x.responseURL, 'xhr ' + x.responseType, type, function () {
          if (x.responseType === 'json') return x.response;
          if (x.responseType === '' || x.responseType === 'text') return JSON.parse(x.responseText);
          if (x.responseType === 'arraybuffer') return decode(x.response);
          throw new Error(x.responseType);
        });
      } catch (e) {}
    });
    return oSend.apply(this, arguments);
  };
  // Un match chargé par un Worker ou un WebSocket ne passerait pas par ici : on note qu'il y en a.
  for (const name of ['Worker', 'SharedWorker', 'WebSocket', 'EventSource']) {
    try {
      if (window[name]) window[name] = new Proxy(window[name], { construct(t, args, nt) { try { channels.push(name + ' ' + clean(String(args[0]))); } catch (e) {} return Reflect.construct(t, args, nt === undefined ? t : nt); } });
    } catch (e) {}
  }

  /** Appels vus par le navigateur (même avant le script), sans leurs paramètres. */
  function network() {
    try {
      return performance.getEntriesByType('resource')
        .filter((e) => /^(fetch|xmlhttprequest|other|beacon)$/.test(e.initiatorType) && isSite(e.name) && !FORBIDDEN.test(clean(e.name)))
        .map((e) => Math.round(e.startTime) + 'ms ' + e.initiatorType + ' ' + (e.responseStatus || '?') + ' ' + clean(e.name)).slice(-80);
    } catch (e) { return ['erreur : ' + e.message]; }
  }
  function diagnostic() {
    return JSON.stringify({
      kind: 'match-diagnostic', version: '1.4.0', pageUrl: location.origin + location.pathname,
      capturedAt: new Date().toISOString(), scriptStart: scriptStart + 'ms',
      lastMatch: match && { id: match.id, path: match.path },
      calls, network: network(), channels,
      responses: relatedHere().map((k) => related[k]),
    });
  }
  /** Le résumé du match affiché est arrivé, mais pas ses échanges. */
  function summaryHere() {
    const id = pageId();
    return !!id && relatedHere().some((k) => { const b = related[k].body; return b && b.id === id && Array.isArray(b.sets); });
  }
  /** Réponses gardées pour la page affichée (on peut avoir ouvert plusieurs matchs). */
  function relatedHere() {
    const id = pageId();
    return Object.keys(related).filter((k) => related[k].page === location.pathname || (id && k.indexOf(id) >= 0));
  }

  function battlePayload() {
    return JSON.stringify({
      kind: 'battle', pageUrl: location.origin + location.pathname,
      capturedAt: new Date().toISOString(),
      responses: Object.keys(battle).map((k) => battle[k]),
    });
  }
  function payload() {
    if (isBattle()) return battlePayload();
    // Même enveloppe que les captures locales (data/raw/match/…), pour réutiliser l'outil.
    return JSON.stringify({
      url: 'https://api.worldaces.site/match/' + match.id + '/detail',
      method: 'GET', status: 200,
      capturedAt: new Date().toISOString(),
      sourcePath: match.path,
      body: match.body,
    });
  }
  function teams() {
    if (isBattle()) return 'battle';
    const b = match.body || {};
    const n = (t) => t && (t.abbreviation || t.shortName || t.tag || t.name);
    const a = n(b.homeTeam || b.home), c = n(b.awayTeam || b.away);
    return a && c ? (a + '-' + c).replace(/[^\w-]+/g, '_') : match.id.slice(0, 8);
  }
  function download() {
    const diag = !ok();
    const blob = new Blob([diag ? diagnostic() : payload()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (diag ? 'diagnostic-match-' + pageId().slice(0, 8) : isBattle() ? 'battle-' + pageId().slice(0, 8) : 'match-' + teams() + '-' + match.id.slice(0, 8)) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  function copy(t) {
    try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(t, 'text'); return Promise.resolve(); } } catch (e) {}
    return navigator.clipboard.writeText(t);
  }

  let box, bFile, bCopy;
  function button(label, bg, onclick) {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText = 'padding:10px 14px;border:0;border-radius:8px;color:#fff;font:bold 14px sans-serif;background:' + bg;
    b.onclick = onclick;
    return b;
  }
  function refresh() {
    if (!box && document.body) {
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;right:10px;bottom:80px;z-index:2147483647;display:flex;gap:6px';
      bFile = button('', '#047857', function () {
        try { download(); flash(bFile, '✓ Fichier'); } catch (e) { flash(bFile, '✗ Échec'); }
      });
      bCopy = button('Copier', '#475569', function () {
        if (!ok()) return;
        copy(payload()).then(() => flash(bCopy, '✓ Copié'), () => flash(bCopy, '✗ Échec'));
      });
      box.append(bFile, bCopy);
      document.body.appendChild(box);
    }
    if (!box) return;
    const here = PAGE.test(location.pathname);
    const nb = Object.keys(battle).length;
    const ready = here && ok();
    box.style.display = here ? 'flex' : 'none';
    bFile.style.background = ready ? '#047857' : '#b45309';
    const what = isBattle() ? 'Battle' : 'Match';
    bFile.textContent = ready ? '⬇ ' + what + (isBattle() ? ' ' + nb + ' rép.' : '') + ' (' + Math.round(payload().length / 1024) + ' Ko)' : (summaryHere() ? 'Résumé sans les échanges : ouvre le play-by-play (⬇ diagnostic)' : what + ' pas trouvé : ⬇ diagnostic');
    bCopy.style.display = ready ? 'block' : 'none';
  }
  function ok() { return isBattle() ? Object.keys(battle).length > 0 : !!match && location.pathname.indexOf(match.id) >= 0; }
  function flash(b, msg) {
    b.textContent = msg;
    setTimeout(function () { bCopy.textContent = 'Copier'; refresh(); }, 1500);
  }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
