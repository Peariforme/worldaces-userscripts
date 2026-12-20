// ==UserScript==
// @name         WorldAces – copier le draft
// @namespace    peariforme.worldaces
// @version      1.1.0.202611181441
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-draft-copy.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-draft-copy.user.js
// @description  Copie dans le presse-papier le choix de draft que la page a déjà chargé. Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @grant        GM_setClipboard
// ==/UserScript==

(function () {
  'use strict';
  const DRAFT = /^https:\/\/api\.worldaces\.site\/events\/[^/]+\/draft(\?|$)/;
  const PAGE = /^\/events\/register/;
  let draft = null;

  // Le jeu garde sa propre référence à fetch : on écoute la lecture de la réponse
  // (.json() ou .text() selon la librairie du jeu).
  const RP = Response.prototype;
  const oJson = RP.json;
  const oText = RP.text;
  function grab(url, get) {
    if (!DRAFT.test(url)) return;
    try { draft = slim(get()); refresh(); } catch (e) {}
  }
  RP.json = function () {
    const url = this.url;
    return oJson.call(this).then(function (data) { grab(url, () => data); return data; });
  };
  RP.text = function () {
    const url = this.url;
    return oText.call(this).then(function (t) { grab(url, () => JSON.parse(t)); return t; });
  };

  // On ne garde que ce qui sert au choix.
  function player(p) {
    return {
      name: p.name.first + ' ' + p.name.last, roles: p.roles, traits: p.traits,
      sign: p.sign, age: p.age, rarity: p.rarity, stats: p.stats,
    };
  }
  function slim(d) {
    const pack = d.openPack || {};
    return {
      pick: d.picks, total: d.total, role: pack.role,
      choices: (pack.choices || []).map(player),
      squad: (d.squad || []).map(player),
    };
  }
  function text() {
    const head = JSON.stringify({ pick: draft.pick, total: draft.total, role: draft.role });
    const line = (p) => JSON.stringify(p);
    return [head, 'choices:', ...draft.choices.map(line), 'squad:', ...draft.squad.map(line)].join('\n');
  }

  function copy(t) {
    try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(t, 'text'); return Promise.resolve(); } } catch (e) {}
    return navigator.clipboard.writeText(t);
  }

  let btn;
  function refresh() {
    if (!btn && document.body) {
      btn = document.createElement('button');
      btn.style.cssText = 'position:fixed;right:10px;bottom:80px;z-index:2147483647;padding:10px 14px;border:0;border-radius:8px;background:#e07a2f;color:#fff;font:bold 14px sans-serif';
      btn.onclick = function () {
        if (!draft) return;
        copy(text()).then(() => flash('✓ Copié'), () => flash('✗ Échec'));
      };
      document.body.appendChild(btn);
    }
    if (!btn) return;
    btn.style.display = PAGE.test(location.pathname) ? 'block' : 'none';
    btn.style.opacity = draft ? '1' : '0.5';
    btn.textContent = draft ? 'Copier le draft (' + draft.choices.length + ')' : 'Draft pas encore chargé';
  }
  function flash(msg) {
    btn.textContent = msg;
    setTimeout(refresh, 1500);
  }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
