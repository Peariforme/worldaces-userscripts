// ==UserScript==
// @name         WorldAces – exporter la preview d'un match
// @namespace    peariforme.worldaces
// @version      1.0.0.202612221241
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
//  - /team/manage               : notre équipe et ses tactiques. La page peut le charger deux fois
//    (ligue et WNL) : on garde une réponse par équipe et on exporte celle qui joue ce match.
// L'écran de la WNL ou de la coupe n'a pas été vérifié : toute réponse dont le chemin contient
// « preview » ou l'id de la page est gardée, et `seen` liste les chemins vus (sans leur contenu).
(function () {
  'use strict';
  const API = /^https:\/\/api\.worldaces\.site(\/[^?#]*)/;
  const FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  // Mêmes clés masquées que worldaces-match-copy, plus l'e-mail.
  const SENSITIVE_KEY = /token|password|passwd|secret|authorization|cookie|session|apikey|api_key|bearer|jwt|refresh|email/i;
  const PREVIEW = /^(.*\/preview\/([^/]+))(\/recent)?$/;

  const byPath = {};   // chemin → réponse nettoyée (la dernière)
  const manage = {};   // id d'équipe → réponse /team/manage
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
      if (isManage) { if (body.team && body.team.id) manage[body.team.id] = redact(body); }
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
    const playing = preview ? [preview.homeTeam, preview.awayTeam].map((t) => t && t.id) : [];
    const all = Object.keys(manage);
    const mine = all.filter((t) => playing.includes(t));
    return { paths, preview, recent: !!recent, mine: mine.length > 0, teams: mine.length ? mine : all };
  }

  function payload(c) {
    return JSON.stringify({
      source: 'worldaces-preview',
      page: location.pathname,
      capturedAt: new Date().toISOString(),
      responses: c.paths.map((p) => ({ path: p, data: byPath[p] }))
        .concat(c.teams.map((t) => ({ path: '/team/manage', data: manage[t] }))),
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

  let box, bFile, bCopy;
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
      box.style.cssText = 'position:fixed;right:10px;bottom:135px;z-index:2147483647;display:none;gap:6px';
      bFile = button('', '#1d4ed8', function () {
        try { download(current()); flash(bFile, '✓ Fichier'); } catch (e) { flash(bFile, '✗ Échec'); }
      });
      bCopy = button('Copier', '#475569', function () {
        copy(payload(current())).then(() => flash(bCopy, '✓ Copié'), () => flash(bCopy, '✗ Échec'));
      });
      box.append(bFile, bCopy);
      document.body.appendChild(box);
    }
    box.style.display = onPage() ? 'flex' : 'none';
    if (!onPage()) return;
    const c = current();
    // Même incomplet, on peut exporter : `seen` dit alors ce que la page a chargé à la place.
    const missing = [!c.preview && 'équipes', !c.recent && 'matchs récents', !c.mine && 'notre équipe'].filter(Boolean);
    bFile.style.background = missing.length ? '#b45309' : '#1d4ed8';
    bFile.textContent = '⬇ Preview (' + Math.round(payload(c).length / 1024) + ' Ko)'
      + (missing.length ? ' · manque : ' + missing.join(', ') : '');
    bCopy.textContent = 'Copier';
  }
  function flash(b, msg) { b.textContent = msg; setTimeout(refresh, 1500); }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
