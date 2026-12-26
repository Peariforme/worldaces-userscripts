// ==UserScript==
// @name         WorldAces – capture locale des matchs
// @namespace    peariforme.worldaces
// @version      0.7.0.202612261459
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-capture.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-capture.user.js
// @description  Copie vers le serveur local (127.0.0.1) les réponses que la page charge déjà. Tournée : ouvre lentement, un par un, les play-by-play pas encore capturés (comme un clic ; le script ne fait lui-même aucune requête au site). Aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @grant        unsafeWindow
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @connect      127.0.0.1
// ==/UserScript==

(function () {
  'use strict';

  // ---- Réglages -------------------------------------------------------------
  const SERVER = 'http://127.0.0.1:8787';
  const API_HOST = 'api.worldaces.site';
  /** Phase de découverte : journalise méthode + chemin de chaque appel API (jamais les en-têtes). */
  const LOG_API_CALLS = true;
  const MAX_QUEUE = 40;

  // Ce qu'on capture. Tout le reste est ignoré.
  const RULES = [
    { kind: 'match', method: /^GET$/, path: /^\/match\/[A-Za-z0-9-]+\/detail$/ },
    // Depuis le 22/12/2026, le match arrive en deux réponses, réunies par emitPart().
    { kind: 'match-part', method: /^GET$/, path: /^\/match\/[0-9a-f-]{36}(\/rallies)?$/i },
    { kind: 'team', method: /^GET$/, path: /^\/team\/manage$/ },
    { kind: 'tactic-read', method: /^GET$/, path: /tactic|preset/i },
    { kind: 'tactic-write', method: /^(POST|PUT|PATCH)$/, path: /^\/team\// },
  ];
  // Ceinture et bretelles : jamais de chemin d'authentification.
  const FORBIDDEN = /\/(auth|login|logout|token|session|oauth|register|signup|password|me)(\/|$)/i;

  const W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const TAG = '[wa-capture]';

  function parse(url) {
    try { return new URL(url, W.location.href); } catch (e) { return null; }
  }

  function match(url, method) {
    const u = parse(url);
    if (!u || u.hostname !== API_HOST) return null;
    if (LOG_API_CALLS) console.debug(TAG, method, u.pathname);
    if (FORBIDDEN.test(u.pathname)) return null;
    const det = /^\/match\/([A-Za-z0-9-]+)\/(?:detail|rallies)$/.exec(u.pathname);
    if (det) detailRequested.add(det[1]);
    for (const r of RULES) if (r.method.test(method) && r.path.test(u.pathname)) return r.kind;
    return null;
  }

  function toJson(text) {
    if (typeof text !== 'string') return text;
    try { return JSON.parse(text); } catch (e) { return text; }
  }

  // ---- Envoi vers le serveur local (+ file d'attente si éteint) --------------
  function post(payload) {
    return new Promise(function (resolve) {
      GM_xmlhttpRequest({
        method: 'POST',
        url: SERVER + '/capture',
        headers: { 'Content-Type': 'application/json' },
        data: JSON.stringify(payload),
        timeout: 15000,
        onload: function (r) { resolve(r.status >= 200 && r.status < 500); },
        onerror: function () { resolve(false); },
        ontimeout: function () { resolve(false); },
      });
    });
  }

  function loadQueue() { try { return GM_getValue('queue', []) || []; } catch (e) { return []; } }
  function saveQueue(q) { GM_setValue('queue', q.slice(-MAX_QUEUE)); }

  let flushing = false;
  async function flush() {
    if (flushing) return;
    flushing = true;
    try {
      let q = loadQueue();
      while (q.length) {
        if (!(await post(q[0]))) break;
        q = loadQueue().slice(1);
        saveQueue(q);
      }
    } finally { flushing = false; }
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
  const parts = new Map(); // id → { summary, compact }, jusqu'à ce que les deux soient là
  function emitPart(url, status, bodyText) {
    const u = parse(url);
    const m = /^\/match\/([^/]+)(\/rallies)?$/.exec(u.pathname);
    if (status >= 400) { if (m[2] || status === 429 || status >= 500) tourSignal(m[1], { error: status }); return; }
    const p = parts.get(m[1]) || {};
    parts.delete(m[1]); parts.set(m[1], p);
    p[m[2] ? 'compact' : 'summary'] = toJson(bodyText);
    if (parts.size > 10) parts.delete(parts.keys().next().value);
    if (!p.summary || !p.compact) return;
    const body = mergeMatchParts(p.summary, p.compact);
    if (!body) { badge('format des échanges inconnu : match non capturé', true); return; }
    parts.delete(m[1]);
    // Même adresse et même forme qu'avant : le serveur local et les analyses ne changent pas.
    emit('match', u.origin + '/match/' + m[1] + '/detail', 'GET', status, body);
  }

  async function emit(kind, url, method, status, bodyText, requestBody) {
    if (kind === 'match-part') { emitPart(url, status, bodyText); return; }
    const u = parse(url);
    const tourId = kind === 'match' && /\/match\/([A-Za-z0-9-]+)\/detail$/.exec(u.pathname);
    if (tourId && status >= 400) { tourSignal(tourId[1], { error: status }); return; }
    // La page a reçu le match : la tournée peut continuer sans attendre l'enregistrement local
    // (s'il échoue, `localDown` arrête la tournée au match suivant ; la capture reste en file).
    if (tourId) tourSignal(tourId[1], { ok: true });
    const payload = {
      url: u.origin + u.pathname, // pas de query string
      method: method,
      status: status,
      capturedAt: new Date().toISOString(),
      pageUrl: W.location.origin + W.location.pathname,
      body: toJson(bodyText),
      requestBody: requestBody === undefined ? undefined : toJson(requestBody),
    };
    if (await post(payload)) {
      badge('capturé : ' + kind);
      const mid = kind === 'match' && /\/match\/([A-Za-z0-9-]+)\/detail$/.exec(u.pathname);
      if (mid) { captured.add(mid[1]); markLinks(true); }
      localDown = false;
      flush();
    } else {
      const q = loadQueue(); q.push(payload); saveQueue(q);
      badge('serveur éteint – ' + kind + ' en attente (' + Math.min(q.length, MAX_QUEUE) + ')', true);
      if (tourId) localDown = true;
    }
  }

  // ---- Marqueurs « déjà capturé » sur les liens de match (Fixtures, etc.) -----
  // Liste fournie par le serveur LOCAL ; on ne fait qu'annoter le DOM déjà affiché.
  const captured = new Set();
  function refreshCaptured() {
    GM_xmlhttpRequest({
      method: 'GET', url: SERVER + '/captured', timeout: 5000,
      onload: function (r) {
        try { (JSON.parse(r.responseText).matches || []).forEach(function (id) { captured.add(id); }); markLinks(true); } catch (e) {}
      },
    });
  }
  const MATCH_LINK = /\/match\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
  const pending = new Set(); // matchs pas encore capturés, vus dans les liens de la page
  function markLinks(force) {
    if (!document.body) return;
    pending.clear();
    document.querySelectorAll('[href*="/match/"]').forEach(function (a) {
      const m = MATCH_LINK.exec(a.getAttribute('href') || '');
      if (!m) return;
      const done = captured.has(m[1]);
      if (!done) pending.add(m[1]);
      let mark = a.querySelector(':scope > .wa-capture-mark');
      if (mark && !force && mark.dataset.done === String(done)) return;
      if (!mark) { mark = document.createElement('span'); mark.className = 'wa-capture-mark'; a.appendChild(mark); }
      mark.dataset.done = String(done);
      mark.textContent = done ? ' ✓' : ' •';
      mark.title = done ? 'WA : match déjà capturé' : 'WA : pas encore capturé (ouvrir le play-by-play)';
      mark.style.cssText = 'font:bold 11px system-ui;margin-left:4px;color:' + (done ? '#059669' : '#9ca3af');
    });
    tourPanel();
  }
  let markTimer = null;
  new MutationObserver(function (muts) {
    // Ignore nos propres ajouts pour ne pas boucler.
    if (muts.every(function (m) { return [].every.call(m.addedNodes, function (n) { return n.classList && n.classList.contains('wa-capture-mark'); }); })) return;
    clearTimeout(markTimer); markTimer = setTimeout(function () { markLinks(false); }, 300);
  }).observe(document, { childList: true, subtree: true });

  // ---- Messages brefs (à côté de la languette commune) ------------------------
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
  let dock = null;
  function getDock() { return dock || (dock = waDock('capture', 'Capture des matchs', 80)); }
  function badge(text, warn) {
    console.info(TAG, text);
    const show = function () { getDock().toast((warn ? '⚠ ' : '') + 'WA · ' + text); };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show, { once: true });
  }

  // ---- Tournée : ouvre un par un les play-by-play pas encore capturés ----------
  // Le script ne fait AUCUNE requête au site : il navigue vers /match/{id}/play-by-play (comme
  // un clic), la page charge elle-même le détail, que la capture ci-dessus copie. Lent exprès
  // (le site plante si on enchaîne trop vite) : une page à la fois, pause aléatoire entre deux,
  // arrêt au premier signe de surcharge (HTTP 429 / 5xx) ou si le serveur local ne répond pas.
  // L'état est gardé dans le stockage du gestionnaire : la tournée reprend après un rechargement.
  const TOUR = {
    max: 100,           // matchs par tournée
    // Pause adaptative entre deux matchs (ms) : départ `pauseStart`, × `faster` après chaque
    // match capturé (jusqu'à `pauseMin`), × `slower` quand une page ne charge pas (jusqu'à
    // `pauseMax`). ±20 % de hasard.
    pauseStart: 1000,
    pauseMin: 1000,
    pauseMax: 30000,
    faster: 0.85,
    slower: 2,
    retries: 2,         // nouvelles tentatives d'un match dont la page n'a pas chargé
    maxFails: 4,        // échecs d'affilée avant d'arrêter la tournée (site saturé)
    wait: 20000,        // attente de la capture d'un match
    spaWait: 10000,     // navigation sans rechargement : si la page n'a rien chargé, on recharge
    skipHours: 12,      // un match ignoré n'est plus proposé pendant ce temps
    // Limite du site (« you opened too many matches in a short time », ou HTTP 429) : pause
    // d'au moins `limitPause`, et la pause ne redescend plus sous `limitFloor` × celle qui a
    // déclenché la limite pendant le reste de la tournée.
    limitPause: 65000,  // le site demande « Wait a minute »
    limitFloor: 1.5,
  };
  const LIMIT_TEXT = /too many matches|opened a lot of matches|opened too many/i;
  const VERSION = '0.7.0';
  let localDown = false;              // dernier enregistrement local en échec
  const detailRequested = new Set(); // ids dont la page a demandé le détail (cf. match())
  const waiters = new Map();
  const results = new Map(); // réponse arrivée avant que la tournée l'attende
  function tourSignal(id, res) { const w = waiters.get(id); if (w) { waiters.delete(id); w(res); } else results.set(id, res); }
  /** Réponse 429 d'un appel API quelconque pendant une tournée : le match en cours est limité. */
  function limitSignal() { const t = getTour(); if (t && t.ids.length) tourSignal(t.ids[0], { error: 429 }); }
  /** La page affiche le message de limite du site. */
  const limitShown = () => !!document.body && LIMIT_TEXT.test(document.body.innerText || '');
  const getTour = () => GM_getValue('tour', null);
  const setTour = (t) => (t ? GM_setValue('tour', t) : GM_deleteValue('tour'));
  const pbp = (id) => '/match/' + id + '/play-by-play';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function skipped() {
    const s = GM_getValue('tourSkip', {}) || {};
    for (const k of Object.keys(s)) if (Date.now() - s[k] > TOUR.skipHours * 3600e3) delete s[k];
    return s;
  }
  function health() {
    return new Promise(function (resolve) {
      GM_xmlhttpRequest({ method: 'GET', url: SERVER + '/health', timeout: 4000,
        onload: function (r) { resolve(r.status === 200); }, onerror: function () { resolve(false); }, ontimeout: function () { resolve(false); } });
    });
  }
  /** Navigation sans rechargement (le routeur de la page suit popstate) : moins de requêtes. */
  function go(path) {
    const st = W.history.state;
    const idx = st && typeof st.idx === 'number' ? st.idx + 1 : 0;
    W.history.pushState({ usr: null, key: Math.random().toString(36).slice(2, 10), idx: idx }, '', path);
    W.dispatchEvent(new PopStateEvent('popstate', { state: W.history.state }));
  }

  let running = false, tourStatus = '';
  function setStatus(s) { tourStatus = s; tourPanel(); }
  async function runTour() {
    if (running) return;
    running = true;
    try {
      for (;;) {
        let t = getTour();
        if (!t) break;
        if (localDown) {
          setTour(null);
          badge('tournée arrêtée : serveur local éteint (captures en attente)', true);
          break;
        }
        if (!t.ids.length) {
          setTour(null);
          badge('tournée finie : ' + t.ok + ' capturé(s), ' + t.skip + ' ignoré(s)');
          if (t.back && W.location.pathname !== t.back) go(t.back);
          break;
        }
        const id = t.ids[0];
        // Nouvelle tentative d'un match déjà ouvert : il faut vraiment recharger la page.
        if (t.reload && W.location.pathname === pbp(id) && !captured.has(id)) {
          t.reload = false; setTour(t);
          W.location.assign(pbp(id));
          return;
        }
        if (W.location.pathname !== pbp(id)) {
          setStatus('ouverture du match ' + (t.ok + t.skip + 1));
          go(pbp(id));
          // On continue dès que la page a demandé le détail (au plus spaWait).
          for (let w = 0; w < TOUR.spaWait && !detailRequested.has(id) && !captured.has(id) && !results.has(id) && !limitShown() && getTour(); w += 250) await sleep(250);
          if (!getTour()) break;
          // La page n'a pas suivi la navigation : vrai chargement (la tournée reprend ensuite).
          if (!detailRequested.has(id) && !captured.has(id) && !results.has(id) && !limitShown()) { W.location.assign(pbp(id)); return; }
        }
        setStatus('capture…');
        const early = results.get(id);
        results.delete(id);
        let res = early || (captured.has(id) ? { ok: true } : limitShown() ? { error: 429 } : await Promise.race([
          new Promise(function (r) { waiters.set(id, r); }),
          sleep(TOUR.wait).then(function () { return { timeout: true }; }),
          // Message de limite affiché par la page (sans appel au détail).
          (async function () { while (waiters.has(id) && !limitShown()) await sleep(500); return limitShown() ? { error: 429 } : new Promise(function () {}); })(),
        ]));
        waiters.delete(id);
        t = getTour();
        if (!t) break; // arrêtée entre-temps
        t.pause = t.pause || TOUR.pauseStart;
        t.tries = t.tries || {};
        // Surcharge : la page a demandé le match sans réponse, ou le site répond 429 / 5xx. Une
        // page qui n'a même pas demandé de détail est un match pas joué : ignoré sans ralentir.
        const overload = (res.timeout && detailRequested.has(id)) || res.error === 429 || res.error >= 500;
        if (res.ok) {
          t.ids.shift(); t.ok++; t.fails = 0;
          t.pause = Math.max(TOUR.pauseMin, t.floor || 0, t.pause * TOUR.faster);
        } else if (overload) {
          // Page pas chargée ou site qui sature : on ralentit et on retente le même match.
          t.fails = (t.fails || 0) + 1;
          if (res.error === 429) {
            // Limite du site : on ne redescend plus sous ce rythme (× limitFloor).
            t.floor = Math.min(TOUR.pauseMax, Math.max(t.floor || 0, t.pause * TOUR.limitFloor));
            t.limitWait = TOUR.limitPause;
          }
          t.pause = Math.min(TOUR.pauseMax, Math.max(t.floor || 0, t.pause * TOUR.slower));
          if (t.fails >= TOUR.maxFails) {
            setTour(null);
            badge('tournée arrêtée : le site ne suit plus (' + (res.timeout ? 'pages qui ne chargent pas' : 'réponse ' + res.error) + ')', true);
            break;
          }
          t.tries[id] = (t.tries[id] || 0) + 1;
          if (t.tries[id] > TOUR.retries) {
            t.ids.shift(); t.skip++;
            const s = skipped(); s[id] = Date.now(); GM_setValue('tourSkip', s);
          } else t.reload = true;
        } else {
          // Autre erreur (404… : match pas joué) : ignoré sans ralentir.
          t.ids.shift(); t.skip++;
          const s = skipped(); s[id] = Date.now(); GM_setValue('tourSkip', s);
        }
        setTour(t);
        if (!t.ids.length) continue;
        // Après une limite du site : longue pause unique avant de retenter.
        const pause = Math.max(t.limitWait || 0, t.pause * (0.8 + Math.random() * 0.4));
        const why = t.limitWait ? 'limite du site · ' : '';
        if (t.limitWait) { t.limitWait = 0; setTour(t); }
        for (let left = pause; left > 0 && getTour(); left -= 250) {
          setStatus(why + 'pause ' + (t.pause / 1000).toFixed(1) + ' s · prochain dans ' + (left / 1000).toFixed(1) + ' s');
          await sleep(Math.min(250, left));
        }
      }
    } finally { running = false; setStatus(''); }
  }
  async function startTour(ids) {
    if (!(await health())) { badge('serveur local éteint : lance npm run capture', true); return; }
    const list = ids.slice(0, TOUR.max);
    setTour({ ids: list, total: list.length, ok: 0, skip: 0, back: W.location.pathname });
    runTour();
  }

  // Section de la languette commune : lancer / suivre / arrêter (dans le shadow DOM, donc
  // invisible pour l'observateur de la page : pas de boucle).
  let panel = null, panelKey = '';
  function tourPanel() {
    if (!document.body) return;
    const t = getTour();
    const sk = t ? {} : skipped();
    const ids = t ? [] : [...pending].filter(function (id) { return !sk[id]; });
    const key = t ? 'run|' + (t.ok + t.skip) + '|' + t.total + '|' + tourStatus : 'idle|' + ids.length + '|' + Object.keys(sk).length;
    if (key === panelKey && panel) return;
    panelKey = key;
    if (!panel) {
      panel = document.createElement('div');
      panel.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:12px system-ui';
      getDock().body.append(panel);
    }
    panel.textContent = '';
    const el = function (tag, text, css, onclick) {
      const e = document.createElement(tag);
      e.textContent = text;
      e.style.cssText = 'padding:4px 10px;border-radius:6px;border:0;color:#fff;' + css;
      if (onclick) e.onclick = onclick;
      panel.appendChild(e);
    };
    if (t) {
      el('span', 'WA v' + VERSION + ' · tournée ' + (t.ok + t.skip) + '/' + t.total + (tourStatus ? ' · ' + tourStatus : ''), 'background:#1d4ed8');
      el('button', '■ Arrêter', 'background:#b91c1c;cursor:pointer', function () { setTour(null); badge('tournée arrêtée'); tourPanel(); });
    } else {
      if (ids.length) el('button', '▶ Capturer ' + Math.min(ids.length, TOUR.max) + ' match(s) non capturé(s)', 'background:#047857;cursor:pointer', function () { startTour(ids); });
      // Matchs de la page sautés lors d'une tournée (pas joués… ou sautés à tort) : les remettre.
      const nSk = [...pending].filter(function (id) { return sk[id]; }).length;
      if (nSk) el('button', '↺ ' + nSk + ' ignoré(s)', 'background:#6b7280;cursor:pointer', function () { GM_deleteValue('tourSkip'); panelKey = ''; tourPanel(); });
    }
    getDock().show(panel.childNodes.length > 0);
    getDock().peek(t ? 'Tournée ' + (t.ok + t.skip) + '/' + t.total : '');
  }

  // ---- Hook fetch ------------------------------------------------------------
  const origFetch = W.fetch;
  W.fetch = function (input, init) {
    let kind = null, url = '', method = 'GET', reqBody;
    try {
      url = typeof input === 'string' ? input : (input && (input.href || input.url)) || '';
      method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      kind = match(url, method);
      if (kind === 'tactic-write') {
        if (init && typeof init.body === 'string') reqBody = Promise.resolve(init.body);
        else if (input && typeof input.clone === 'function') reqBody = input.clone().text().catch(function () { return undefined; });
      }
    } catch (e) { kind = null; }

    const p = origFetch.apply(this, arguments);
    // Limite du site sur n'importe quel appel API pendant une tournée.
    p.then(function (res) { if (res.status === 429 && /api\.worldaces\.site/.test(url)) limitSignal(); }, function () {});
    if (kind) {
      p.then(function (res) {
        return Promise.all([res.clone().text(), reqBody]).then(function (r) {
          emit(kind, url, method, res.status, r[0], r[1]);
        });
      }).catch(function (e) { console.warn(TAG, 'fetch non capturé', e); });
    }
    return p;
  };

  // ---- Hook XMLHttpRequest ---------------------------------------------------
  const XHR = W.XMLHttpRequest && W.XMLHttpRequest.prototype;
  if (XHR) {
    const meta = new WeakMap();
    const origOpen = XHR.open, origSend = XHR.send;
    XHR.open = function (method, url) {
      try { meta.set(this, { method: String(method).toUpperCase(), url: String(url) }); } catch (e) {}
      return origOpen.apply(this, arguments);
    };
    XHR.send = function (body) {
      try {
        const m = meta.get(this);
        const kind = m && match(m.url, m.method);
        if (m && /api\.worldaces\.site/.test(m.url)) {
          const x = this;
          x.addEventListener('load', function () { if (x.status === 429) limitSignal(); });
        }
        if (kind) {
          const reqBody = kind === 'tactic-write' && typeof body === 'string' ? body : undefined;
          const xhr = this;
          xhr.addEventListener('load', function () {
            try {
              const t = xhr.responseType;
              const text = t === '' || t === 'text' ? xhr.responseText : t === 'json' ? xhr.response : undefined;
              if (text !== undefined) emit(kind, m.url, m.method, xhr.status, text, reqBody);
            } catch (e) { console.warn(TAG, 'xhr non capturé', e); }
          });
        }
      } catch (e) {}
      return origSend.apply(this, arguments);
    };
  }

  console.info(TAG, 'hooks installés');
  flush();
  refreshCaptured();
  setInterval(refreshCaptured, 120000);
  // Tournée en cours (après un rechargement) : on la reprend une fois la page prête.
  if (getTour()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runTour, { once: true });
    else runTour();
  }
  setInterval(function () { if (loadQueue().length) flush(); }, 60000);
})();
