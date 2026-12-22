// ==UserScript==
// @name         WorldAces – exporter la preview d'un match
// @namespace    peariforme.worldaces
// @version      1.1.0.202612221259
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-preview-copy.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-preview-copy.user.js
// @description  Sur la page preview d'un match à venir, enregistre dans un fichier .json (ou copie) ce que la page a déjà chargé : les deux équipes, leurs matchs récents et nos réglages. Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @grant        GM_setClipboard
// ==/UserScript==

// Usage : ouvrir la preview du match, attendre que le bouton annonce « Preview (… Ko) », puis
// « ⬇ » (fichier, recommandé : un long texte collé est tronqué) ou « Copier ». Si le bouton reste
// incomplet, recharger la page.
// Format lu par le skill worldaces-matchup : { source: 'worldaces-preview', responses: [{ path, data }] }
//  - /match/preview/<id>        : les deux équipes, forme, face-à-face ;
//  - /match/preview/<id>/recent : les derniers matchs de chaque équipe ;
//  - /team/manage               : notre équipe et ses tactiques, si elle joue ce match.
// Vérifié le 22/12/2026 sur une preview WNL (SOL – DRO) : cette page ne charge que l'équipe de
// ligue. L'équipe nationale n'arrive que sur la page de sa lineup (/wnl/manage/lineup/…) : v1.1
// garde donc la dernière réponse /team/manage de chacune de nos équipes, sans clés sensibles, dans
// le stockage local du navigateur (`savedAt` = date de lecture), et la reprend sur la preview.
// `seen` liste les chemins vus (sans leur contenu).
(function () {
  'use strict';
  const API = /^https:\/\/api\.worldaces\.site(\/[^?#]*)/;
  const FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  // Mêmes clés masquées que worldaces-match-copy, plus l'e-mail.
  const SENSITIVE_KEY = /token|password|passwd|secret|authorization|cookie|session|apikey|api_key|bearer|jwt|refresh|email/i;
  const PREVIEW = /^(.*\/preview\/([^/]+))(\/recent)?$/;

  const byPath = {};   // chemin → réponse nettoyée (la dernière)
  const manage = {};   // id d'équipe → { savedAt, data } (réponse /team/manage)
  const STORE = 'wa-preview-manage:';
  const seen = new Set();
  let here = { page: '', id: '' }; // page où une preview a été reçue, si son adresse ne le dit pas

  function redact(v) {
    if (Array.isArray(v)) return v.map(redact);
    if (v && typeof v === 'object') {
      const out = {};
      for (const k of Object.keys(v)) {
        if (/^(avatar|appearance)$/.test(k)) continue; // dessin du joueur, inutile ici
        out[k] = SENSITIVE_KEY.test(k) ? '[redacted]' : redact(v[k]);
      }
      return out;
    }
    return v;
  }

  function remember(teamId, data) {
    manage[teamId] = { savedAt: new Date().toISOString(), data };
    try { localStorage.setItem(STORE + teamId, JSON.stringify(manage[teamId])); } catch (e) {}
  }
  /** Nos équipes : celles lues sur cette page, sinon la dernière lecture gardée. */
  function stored() {
    try {
      for (const k of Object.keys(localStorage)) {
        const id = k.startsWith(STORE) && k.slice(STORE.length);
        if (id && !manage[id]) manage[id] = JSON.parse(localStorage.getItem(k));
      }
    } catch (e) {}
    return manage;
  }

  /** Id du match affiché : dans l'adresse, sinon celui de la preview reçue sur cette page. */
  function pageId() {
    const m = /\/preview\/([^/]+)/.exec(location.pathname);
    return m ? m[1] : here.page === location.pathname ? here.id : '';
  }
  function onPage() { return /preview/i.test(location.pathname) || here.page === location.pathname; }

  function grab(url, get) {
    const a = API.exec(url || '');
    if (!a || FORBIDDEN.test(a[1])) return;
    const path = a[1];
    seen.add(path);
    const id = pageId();
    const isManage = path === '/team/manage';
    if (!isManage && !/preview/i.test(path) && !(onPage() && id && path.includes(id))) return;
    try {
      const body = get();
      if (!body || typeof body !== 'object') return;
      if (isManage) { if (body.team && body.team.id) remember(body.team.id, redact(body)); }
      else {
        byPath[path] = redact(body);
        const m = PREVIEW.exec(path);
        if (m) here = { page: location.pathname, id: m[2] };
      }
      refresh();
    } catch (e) {}
  }

  // Le jeu garde sa propre référence à fetch : on écoute la lecture de la réponse.
  const RP = Response.prototype;
  const oJson = RP.json;
  const oText = RP.text;
  RP.json = function () {
    const url = this.url;
    return oJson.call(this).then(function (d) { grab(url, () => d); return d; });
  };
  RP.text = function () {
    const url = this.url;
    return oText.call(this).then(function (t) { grab(url, () => JSON.parse(t)); return t; });
  };

  /** Ce qui concerne le match affiché (on peut avoir ouvert plusieurs previews sans recharger). */
  function current() {
    const id = pageId();
    const paths = Object.keys(byPath).filter((p) => !id || p.includes(id));
    const main = paths.find((p) => { const m = PREVIEW.exec(p); return m && !m[3]; });
    const recent = paths.find((p) => { const m = PREVIEW.exec(p); return m && m[3]; });
    const preview = main ? byPath[main] : null;
    const sides = preview ? [preview.homeTeam, preview.awayTeam].filter(Boolean) : [];
    const mine = Object.keys(stored()).filter((t) => sides.some((x) => x.id === t));
    return { paths, preview, recent: !!recent, mine, national: sides.some((x) => x.isNational) };
  }

  function payload(c) {
    return JSON.stringify({
      source: 'worldaces-preview',
      page: location.pathname,
      capturedAt: new Date().toISOString(),
      responses: c.paths.map((p) => ({ path: p, data: byPath[p] }))
        .concat(c.mine.map((t) => ({ path: '/team/manage', savedAt: manage[t].savedAt, data: manage[t].data }))),
      seen: [...seen],
    });
  }
  function fileName(c) {
    const n = (t) => (t && (t.shortName || t.name)) || '';
    const a = c.preview && n(c.preview.homeTeam), b = c.preview && n(c.preview.awayTeam);
    return 'preview-' + (a && b ? a + '-' + b : pageId().slice(0, 8) || 'match').replace(/[^\w-]+/g, '_') + '.json';
  }
  function download(c) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([payload(c)], { type: 'application/json' }));
    a.download = fileName(c);
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  function copy(t) {
    try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(t, 'text'); return Promise.resolve(); } } catch (e) {}
    return navigator.clipboard.writeText(t);
  }

  let box, hint, bFile, bCopy;
  function button(label, bg, onclick) {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText = 'padding:10px 14px;border:0;border-radius:8px;color:#fff;font:bold 14px sans-serif;background:' + bg;
    b.onclick = onclick;
    return b;
  }
  function refresh() {
    if (!document.body) return;
    if (!box) {
      box = document.createElement('div');
      // Au-dessus du bouton de worldaces-match-copy, visible lui aussi sur les pages /match/….
      box.style.cssText = 'position:fixed;right:10px;bottom:135px;z-index:2147483647;display:none;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100vw - 20px)';
      hint = document.createElement('div');
      hint.style.cssText = 'flex-basis:100%;text-align:right;color:#fff;font:13px sans-serif;text-shadow:0 0 4px #000,0 0 4px #000';
      bFile = button('', '#1d4ed8', function () {
        try { download(current()); flash(bFile, '✓ Fichier'); } catch (e) { flash(bFile, '✗ Échec'); }
      });
      bCopy = button('Copier', '#475569', function () {
        copy(payload(current())).then(() => flash(bCopy, '✓ Copié'), () => flash(bCopy, '✗ Échec'));
      });
      box.append(hint, bFile, bCopy);
      document.body.appendChild(box);
    }
    box.style.display = onPage() ? 'flex' : 'none';
    if (!onPage()) return;
    const c = current();
    // Même incomplet, on peut exporter : `seen` dit alors ce que la page a chargé à la place.
    const missing = [!c.preview && 'équipes', !c.recent && 'matchs récents', !c.mine.length && 'notre tactique'].filter(Boolean);
    bFile.style.background = missing.length ? '#b45309' : '#1d4ed8';
    bFile.textContent = '⬇ Preview (' + Math.round(payload(c).length / 1024) + ' Ko)'
      + (missing.length ? ' · manque : ' + missing.join(', ') : '');
    // Sans la tactique, le fichier reste utilisable : on dit seulement où la page la charge.
    hint.style.display = c.preview && !c.mine.length ? 'block' : 'none';
    hint.textContent = 'Si on joue ce match : ouvre la page lineup ' + (c.national ? 'WNL' : 'de l’équipe') + ', puis reviens ici.';
    bCopy.textContent = 'Copier';
  }
  function flash(b, msg) { b.textContent = msg; setTimeout(refresh, 1500); }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
