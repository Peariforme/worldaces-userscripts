// ==UserScript==
// @name         WorldAces – exporter la preview d'un match
// @namespace    peariforme.worldaces
// @version      1.2.0.202612261459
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
  let dock, box, hint, bFile, bCopy;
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
      box.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
      hint = document.createElement('div');
      hint.style.cssText = 'flex-basis:100%';
      bFile = button('', '#1d4ed8', function () {
        try { download(current()); flash(bFile, '✓ Fichier'); } catch (e) { flash(bFile, '✗ Échec'); }
      });
      bCopy = button('Copier', '#475569', function () {
        copy(payload(current())).then(() => flash(bCopy, '✓ Copié'), () => flash(bCopy, '✗ Échec'));
      });
      box.append(hint, bFile, bCopy);
      dock = waDock('preview', 'Preview du match', 10);
      dock.body.append(box);
    }
    dock.show(onPage());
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
