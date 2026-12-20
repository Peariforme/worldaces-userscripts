// ==UserScript==
// @name         WorldAces – exporter un match
// @namespace    peariforme.worldaces
// @version      1.1.0.202612201635
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-match-copy.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-match-copy.user.js
// @description  Enregistre dans un fichier .json (ou copie) le détail du match que la page a déjà chargé (effectifs, stats, traits, signes, tactiques jouées, échanges), ou les données d'une Epic Battle d'event (/battle/…). Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @grant        GM_setClipboard
// ==/UserScript==

// Usage : ouvrir le match (/match/{id} ou son play-by-play), attendre que le bouton passe au
// vert, puis « Fichier » (téléchargement, recommandé : le copier-coller mobile tronque les longs
// textes) ou « Copier ». Le fichier se lit avec `src/match-analysis` (format de `/match/{id}/detail`).
// v1.1 : aussi sur `/battle/{id}` (Epic Battle d'event). L'appel API de cet écran n'est pas encore
// connu : on garde toutes les réponses JSON de l'API dont le chemin contient l'id de la battle ou
// « battle », la dernière par chemin, et on les exporte ensemble (`responses`).
(function () {
  'use strict';
  const DETAIL = /^https:\/\/api\.worldaces\.site\/match\/([A-Za-z0-9-]+)\/detail(\?|$)/;
  const PAGE = /^\/(match|battle)\//;
  const API = /^https:\/\/api\.worldaces\.site(\/[^?#]*)/;
  const battle = {}; // chemin → { url, body } (dernière réponse), pour /battle/{id}
  function pageId() { const m = /^\/(?:match|battle)\/([A-Za-z0-9-]+)/.exec(location.pathname); return m ? m[1] : ''; }
  function isBattle() { return /^\/battle\//.test(location.pathname); }
  // Mêmes clés masquées que le serveur de capture (src/match-analysis/capture/sanitize.ts).
  const SENSITIVE_KEY = /token|password|passwd|secret|authorization|cookie|session|apikey|api_key|bearer|jwt|refresh/i;
  let match = null; // { id, body }

  function redact(v) {
    if (Array.isArray(v)) return v.map(redact);
    if (v && typeof v === 'object') {
      const out = {};
      for (const k of Object.keys(v)) out[k] = SENSITIVE_KEY.test(k) ? '[redacted]' : redact(v[k]);
      return out;
    }
    return v;
  }

  // Le jeu garde sa propre référence à fetch : on écoute la lecture de la réponse.
  const RP = Response.prototype;
  const oJson = RP.json;
  const oText = RP.text;
  function grab(url, get) {
    const a = API.exec(url || '');
    if (a && isBattle()) {
      const id = pageId();
      if ((id && a[1].indexOf(id) >= 0) || /battle/i.test(a[1])) {
        try {
          const body = get();
          if (body && typeof body === 'object') { battle[a[1]] = { url: 'https://api.worldaces.site' + a[1], body: redact(body) }; refresh(); }
        } catch (e) {}
      }
    }
    const m = DETAIL.exec(url || '');
    if (!m) return;
    try {
      const body = get();
      if (body && typeof body === 'object') { match = { id: m[1], body: redact(body) }; refresh(); }
    } catch (e) {}
  }
  RP.json = function () {
    const url = this.url;
    return oJson.call(this).then(function (d) { grab(url, () => d); return d; });
  };
  RP.text = function () {
    const url = this.url;
    return oText.call(this).then(function (t) { grab(url, () => JSON.parse(t)); return t; });
  };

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
    const blob = new Blob([payload()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (isBattle() ? 'battle-' + pageId().slice(0, 8) : 'match-' + teams() + '-' + match.id.slice(0, 8)) + '.json';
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
        if (!ok()) return;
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
    const ready = here && (isBattle() ? nb > 0 : match && location.pathname.indexOf(match.id) >= 0);
    box.style.display = here ? 'flex' : 'none';
    box.style.opacity = ready ? '1' : '0.5';
    const what = isBattle() ? 'Battle' : 'Match';
    bFile.textContent = ready ? '⬇ ' + what + (isBattle() ? ' ' + nb + ' rép.' : '') + ' (' + Math.round(payload().length / 1024) + ' Ko)' : what + ' pas encore chargé';
    bCopy.style.display = ready ? 'block' : 'none';
  }
  function ok() { return isBattle() ? Object.keys(battle).length > 0 : !!match; }
  function flash(b, msg) {
    const old = b.textContent;
    b.textContent = msg;
    setTimeout(function () { b.textContent = old; refresh(); }, 1500);
  }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
