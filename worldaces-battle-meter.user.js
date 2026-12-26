// ==UserScript==
// @name         WorldAces – meter des Epic Battles
// @namespace    peariforme.worldaces
// @version      1.1.0.202612261459
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-battle-meter.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-battle-meter.user.js
// @description  Meter façon WoW sur les Epic Battles d'event (/battle/…) : dégâts, soins, dégâts subis, contrôle, déclenchements de traits et KO, par joueur, par trait ou par équipe, sur la battle ou en cumul. Calcul sur la réponse que la page a déjà chargée : aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// ==/UserScript==

// Données utilisées (réponse de GET /battle/{id}) : `battle.rallies[]` avec, par échange,
// `energyChanges` {cause, sourceId?, targetId, amount}, `statuses` {kind SET/EXPIRED/CLEANSED,
// status, sourceId, targetId}, `activations` {trait, playerId, stopped?, amount?} (`stopped` =
// trait adverse bloqué par l'effet `trait` de `playerId`), `knockedOut` ; effectifs dans
// `homeTeam.roster` / `awayTeam.roster`. Points perdus (POINT) et fautes (ERROR) n'ont pas
// d'auteur : ils sont crédités à « Points marqués » de l'équipe adverse, ou comptés comme fautes.
// Cumul : un résumé par battle est gardé dans le localStorage du site (clé `wa-meter:battles`,
// 300 battles au plus) ; « Effacer » le vide.
(function () {
  'use strict';
  const BATTLE = /^https:\/\/api\.worldaces\.site\/battle\/([A-Za-z0-9-]+)(\?|$)/;
  const PAGE = /^\/battle\//;
  const STORE = 'wa-meter:battles';
  const MAX_STORED = 300;

  // ---- Calcul (pur) -----------------------------------------------------------
  /** Lignes plates d'une battle : {k, src, tgt, cause, n}. k ∈ dmg, heal, taken, ctrl, cleanse, block, trait, ko. */
  function rowsOf(body) {
    const players = {};
    const teams = {};
    for (const side of ['homeTeam', 'awayTeam']) {
      const t = body[side] || {};
      const code = t.shortName || t.name || side;
      teams[t.id] = { code: code, side: side === 'homeTeam' ? 'home' : 'away' };
      for (const p of t.roster || []) {
        players[p.id] = {
          id: p.id, team: code, side: teams[t.id].side,
          name: ((p.name && p.name.last) || '?'), first: (p.name && p.name.first) || '',
          roles: p.roles || [], traits: p.traits || [],
        };
      }
    }
    // Homonymes : initiale du prénom.
    const seen = {};
    Object.values(players).forEach((p) => { seen[p.name] = (seen[p.name] || 0) + 1; });
    Object.values(players).forEach((p) => { if (seen[p.name] > 1) p.name = (p.first[0] || '') + '. ' + p.name; });
    const home = Object.values(teams).find((t) => t.side === 'home') || { code: 'DOM' };
    const away = Object.values(teams).find((t) => t.side === 'away') || { code: 'EXT' };
    const other = (code) => (code === home.code ? away.code : home.code);
    const teamOf = (id) => (players[id] ? players[id].team : null);
    const rows = [];
    const rallies = (body.battle && body.battle.rallies) || [];
    rallies.forEach(function (r, ri) {
      for (const e of r.energyChanges || []) {
        const amt = Number(e.amount) || 0;
        const tgtTeam = teamOf(e.targetId);
        if (amt < 0) {
          rows.push({ k: 'taken', src: e.sourceId || null, tgt: e.targetId, cause: e.cause, n: -amt, r: ri });
          if (!e.sourceId) {
            if (e.cause === 'POINT' && tgtTeam) rows.push({ k: 'dmg', src: 'team:' + other(tgtTeam), tgt: e.targetId, cause: 'POINT', n: -amt, r: ri });
          } else if (teamOf(e.sourceId) !== tgtTeam) {
            rows.push({ k: 'dmg', src: e.sourceId, tgt: e.targetId, cause: e.cause, n: -amt, r: ri });
          }
        } else if (amt > 0) {
          rows.push({ k: 'heal', src: e.sourceId || null, tgt: e.targetId, cause: e.cause, n: amt, r: ri });
        }
      }
      for (const s of r.statuses || []) {
        if (s.kind === 'SET') rows.push({ k: 'ctrl', src: s.sourceId, tgt: s.targetId, cause: s.status, n: 1, r: ri });
        else if (s.kind === 'CLEANSED') rows.push({ k: 'cleanse', src: s.sourceId, tgt: s.targetId, cause: s.status, n: 1, r: ri });
      }
      for (const a of r.activations || []) {
        if (a.stopped) rows.push({ k: 'block', src: a.playerId, tgt: null, cause: a.trait + ' → ' + a.stopped, n: 1, r: ri });
        else rows.push({ k: 'trait', src: a.playerId, tgt: null, cause: a.trait, n: 1, r: ri });
      }
      for (const id of r.knockedOut || []) rows.push({ k: 'ko', src: null, tgt: id, cause: 'KO', n: 1, r: ri });
    });
    const b = body.battle || {};
    return {
      id: body.id, date: body.scheduledDate, rallies: rallies.length,
      home: home.code, away: away.code,
      score: (b.homePoints != null ? b.homePoints : '?') + '-' + (b.awayPoints != null ? b.awayPoints : '?'),
      left: (b.homeLeft != null ? b.homeLeft : '?') + '-' + (b.awayLeft != null ? b.awayLeft : '?'),
      winner: b.winnerTeamId && teams[b.winnerTeamId] ? teams[b.winnerTeamId].code : null,
      players: players, rows: rows,
    };
  }

  const LABEL = {
    POINT: 'Points marqués', ERROR: 'Fautes', KO: 'KO',
  };
  /** Nom affiché d'une source / cible. */
  function who(id, players) {
    if (!id) return '—';
    if (id.indexOf('team:') === 0) return 'Points marqués (' + id.slice(5) + ')';
    const p = players[id];
    return p ? p.name + ' (' + p.team + ')' : id.slice(0, 6);
  }
  function teamOfKey(id, players) {
    if (!id) return null;
    if (id.indexOf('team:') === 0) return id.slice(5);
    return players[id] ? players[id].team : null;
  }

  /** Agrège les lignes d'un onglet : {key, label, team, n, count, parts: {label: n}}. */
  function aggregate(rows, players, tab, by) {
    const kinds = TABS[tab].kinds;
    const side = TABS[tab].side; // 'src' ou 'tgt' : de qui parle l'onglet
    const out = {};
    for (const row of rows) {
      if (kinds.indexOf(row.k) < 0) continue;
      const pid = row[side];
      let key, label, team, part;
      if (by === 'player') {
        key = pid || '—'; label = pid ? who(pid, players) : (LABEL[row.cause] || 'Sans auteur');
        team = teamOfKey(pid, players); part = LABEL[row.cause] || row.cause;
      } else if (by === 'trait') {
        key = row.cause; label = LABEL[row.cause] || row.cause; team = null;
        part = pid ? who(pid, players) : '—';
      } else {
        team = teamOfKey(pid, players) || '—'; key = team; label = team;
        part = pid ? who(pid, players) : (LABEL[row.cause] || row.cause);
      }
      if (row.k === 'ko' && by === 'player') part = 'KO';
      const o = out[key] || (out[key] = { key: key, label: label, team: team, n: 0, count: 0, parts: {} });
      o.n += row.n; o.count += 1;
      o.parts[part] = (o.parts[part] || 0) + row.n;
    }
    return Object.values(out).sort((a, b) => b.n - a.n);
  }

  /** Pour l'onglet KO : sources des dégâts subis par chaque joueur KO, jusqu'à son KO. */
  function koDetail(battle) {
    const res = [];
    for (const ko of battle.rows.filter((x) => x.k === 'ko')) {
      const by = {};
      for (const x of battle.rows) {
        if (x.k !== 'taken' || x.tgt !== ko.tgt || x.r > ko.r) continue;
        const k = x.src ? who(x.src, battle.players) + ' · ' + x.cause : (LABEL[x.cause] || x.cause);
        by[k] = (by[k] || 0) + x.n;
      }
      res.push({ rally: ko.r + 1, id: ko.tgt, label: who(ko.tgt, battle.players), team: teamOfKey(ko.tgt, battle.players), parts: by });
    }
    return res;
  }

  const TABS = {
    dmg: { title: 'Dégâts', kinds: ['dmg'], side: 'src', unit: '' },
    heal: { title: 'Soins', kinds: ['heal'], side: 'src', unit: '' },
    taken: { title: 'Subis', kinds: ['taken'], side: 'tgt', unit: '' },
    ctrl: { title: 'Contrôle', kinds: ['ctrl', 'cleanse', 'block'], side: 'src', unit: '×' },
    trait: { title: 'Traits', kinds: ['trait'], side: 'src', unit: '×' },
    ko: { title: 'KO', kinds: ['ko'], side: 'tgt', unit: '×' },
  };

  // Le contrôle mélange trois choses : on préfixe la catégorie dans le détail.
  function ctrlRows(rows) {
    return rows.map(function (x) {
      if (x.k === 'ctrl') return Object.assign({}, x, { cause: 'Pose ' + x.cause });
      if (x.k === 'cleanse') return Object.assign({}, x, { cause: x.cause + ' purifié' });
      if (x.k === 'block') return Object.assign({}, x, { cause: 'Bloque ' + x.cause.split(' → ')[1] + ' (' + x.cause.split(' → ')[0] + ')' });
      return x;
    });
  }

  // ---- Stockage du cumul ---------------------------------------------------------
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; } }
  function saveBattle(b) {
    try {
      const all = loadStore();
      all[b.id] = { id: b.id, date: b.date, home: b.home, away: b.away, score: b.score, left: b.left, winner: b.winner, rallies: b.rallies, players: b.players, rows: b.rows };
      const ids = Object.keys(all).sort((x, y) => String(all[y].date).localeCompare(String(all[x].date)));
      for (const id of ids.slice(MAX_STORED)) delete all[id];
      localStorage.setItem(STORE, JSON.stringify(all));
    } catch (e) {}
  }
  /** Fusion des battles gardées (joueurs : dernière fiche connue). */
  function merged() {
    const all = Object.values(loadStore());
    const players = {}; const rows = [];
    for (const b of all) { Object.assign(players, b.players); for (const r of b.rows) rows.push(r); }
    return { n: all.length, players: players, rows: rows, list: all };
  }

  // ---- Capture de la réponse ---------------------------------------------------------
  let current = null;
  const RP = Response.prototype;
  const oJson = RP.json;
  const oText = RP.text;
  function grab(url, get) {
    if (!BATTLE.test(url || '')) return;
    try {
      const body = get();
      if (!body || !body.battle || !Array.isArray(body.battle.rallies)) return;
      current = rowsOf(body);
      saveBattle(current);
      refresh();
    } catch (e) { console.warn('[wa-meter]', e); }
  }
  RP.json = function () {
    const url = this.url;
    return oJson.call(this).then(function (d) { grab(url, () => d); return d; });
  };
  RP.text = function () {
    const url = this.url;
    return oText.call(this).then(function (t) { grab(url, () => JSON.parse(t)); return t; });
  };

  // ---- Interface -----------------------------------------------------------------------
  const state = { tab: 'dmg', by: 'player', scope: 'battle', team: 'all', detail: null };
  const COLORS = { home: '#2563eb', away: '#dc2626', none: '#6b7280' };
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
  let dock, panel;

  function el(tag, css, text) {
    const e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }
  function chip(label, active, onclick) {
    const b = el('button', 'margin:2px;padding:5px 9px;border:1px solid #475569;border-radius:12px;font:12px system-ui;cursor:pointer;'
      + (active ? 'background:#e2e8f0;color:#0f172a' : 'background:transparent;color:#e2e8f0'), label);
    b.onclick = onclick;
    return b;
  }
  function line(l, v) {
    const r = el('div', 'display:flex;justify-content:space-between;gap:8px');
    r.append(el('span', '', l), el('span', 'white-space:nowrap', v));
    return r;
  }
  function fmt(n) { return n >= 100 ? String(Math.round(n)) : String(Math.round(n * 10) / 10); }

  function source() {
    if (state.scope === 'all') { const m = merged(); return { players: m.players, rows: m.rows, title: m.n + ' battle(s) gardée(s)', list: m.list }; }
    if (!current) return null;
    return {
      players: current.players, rows: current.rows, list: [current],
      title: current.home + ' ' + current.score + ' ' + current.away + ' · restants ' + current.left + (current.winner ? ' · victoire ' + current.winner : ''),
    };
  }
  function sideColor(team, data) {
    if (!team || !data.list.length) return COLORS.none;
    const b = data.list[0];
    if (state.scope === 'battle') return team === b.home ? COLORS.home : team === b.away ? COLORS.away : COLORS.none;
    return COLORS.none;
  }
  function teamsOf(data) {
    const s = {};
    Object.values(data.players).forEach((p) => { s[p.team] = 1; });
    return Object.keys(s).sort();
  }

  function render() {
    if (!panel) return;
    panel.textContent = '';
    const data = source();
    if (!data) { panel.append(el('div', '', 'Battle pas encore chargée : ouvre ou recharge la page de la battle.')); return; }
    panel.append(el('div', 'font:12px system-ui;color:#94a3b8;margin:4px 0', data.title));

    const tabs = el('div');
    Object.keys(TABS).forEach((k) => tabs.append(chip(TABS[k].title, state.tab === k, () => { state.tab = k; state.detail = null; render(); })));
    panel.append(tabs);
    const opts = el('div');
    if (state.tab !== 'ko') {
      [['player', 'Joueur'], ['trait', 'Trait'], ['team', 'Équipe']].forEach(([k, l]) => opts.append(chip(l, state.by === k, () => { state.by = k; state.detail = null; render(); })));
    }
    opts.append(el('span', 'display:inline-block;width:8px'));
    opts.append(chip('Cette battle', state.scope === 'battle', () => { state.scope = 'battle'; state.detail = null; render(); }));
    opts.append(chip('Cumul', state.scope === 'all', () => { state.scope = 'all'; state.detail = null; render(); }));
    panel.append(opts);
    const teams = teamsOf(data);
    if (teams.length > 1 && state.by !== 'team') {
      const tf = el('div');
      tf.append(chip('Toutes', state.team === 'all', () => { state.team = 'all'; render(); }));
      teams.forEach((t) => tf.append(chip(t, state.team === t, () => { state.team = t; render(); })));
      panel.append(tf);
    }

    const list = el('div', 'margin-top:6px');
    panel.append(list);
    if (state.tab === 'ko') { renderKo(list, data); return; }
    const rows = state.tab === 'ctrl' ? ctrlRows(data.rows) : data.rows;
    let items = aggregate(rows, data.players, state.tab, state.by);
    if (state.team !== 'all' && state.by !== 'team') {
      items = state.by === 'trait'
        ? aggregate(rows.filter((r) => teamOfKey(r[TABS[state.tab].side], data.players) === state.team), data.players, state.tab, 'trait')
        : items.filter((i) => i.team === state.team);
    }
    if (!items.length) { list.append(el('div', 'color:#94a3b8', 'Rien dans cette catégorie.')); return; }
    const total = items.reduce((s, i) => s + i.n, 0);
    const max = items[0].n || 1;
    const perBattle = state.scope === 'all' && data.list.length > 1;
    items.forEach(function (it) {
      const row = el('div', 'position:relative;margin:3px 0;padding:5px 8px;border-radius:4px;background:#1e293b;cursor:pointer;overflow:hidden');
      const bar = el('div', 'position:absolute;left:0;top:0;bottom:0;opacity:.55;width:' + (100 * it.n / max) + '%;background:' + sideColor(it.team, data));
      const txt = el('div', 'position:relative;display:flex;justify-content:space-between;gap:8px;font:13px system-ui');
      txt.append(el('span', 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis', it.label));
      txt.append(el('span', 'white-space:nowrap', fmt(it.n) + TABS[state.tab].unit + ' · ' + Math.round(100 * it.n / total) + ' %'
        + (perBattle ? ' · ' + fmt(it.n / data.list.length) + '/battle' : '')));
      row.append(bar, txt);
      row.onclick = () => { state.detail = state.detail === it.key ? null : it.key; render(); };
      list.append(row);
      if (state.detail === it.key) {
        const parts = Object.entries(it.parts).sort((a, b) => b[1] - a[1]);
        const d = el('div', 'margin:0 0 6px 14px;font:12px system-ui;color:#cbd5e1');
        parts.forEach(([l, n]) => d.append(line(l, fmt(n) + TABS[state.tab].unit)));
        list.append(d);
      }
    });
  }
  function renderKo(list, data) {
    const kos = state.scope === 'all'
      ? data.list.flatMap((b) => koDetail(b).map((k) => Object.assign(k, { where: b.home + '-' + b.away })))
      : koDetail(current);
    const shown = state.team === 'all' ? kos : kos.filter((k) => k.team === state.team);
    if (!shown.length) { list.append(el('div', 'color:#94a3b8', 'Aucun KO.')); return; }
    shown.forEach(function (k, i) {
      const row = el('div', 'margin:3px 0;padding:5px 8px;border-radius:4px;background:#1e293b;cursor:pointer;font:13px system-ui;border-left:4px solid ' + sideColor(k.team, data),
        'Échange ' + k.rally + ' · ' + k.label + (k.where ? ' · ' + k.where : ''));
      row.onclick = () => { state.detail = state.detail === i ? null : i; render(); };
      list.append(row);
      if (state.detail === i) {
        const d = el('div', 'margin:0 0 6px 14px;font:12px system-ui;color:#cbd5e1');
        d.append(el('div', 'color:#94a3b8', 'Énergie perdue avant le KO, par origine :'));
        Object.entries(k.parts).sort((a, b) => b[1] - a[1]).forEach(([l, n]) => d.append(line(l, fmt(n))));
        list.append(d);
      }
    });
    if (state.scope === 'all') {
      const c = el('div', 'margin-top:8px');
      c.append(chip('Effacer le cumul', false, () => { try { localStorage.removeItem(STORE); } catch (e) {} if (current) saveBattle(current); render(); }));
      list.append(c);
    }
  }

  function refresh() {
    if (!document.body) return;
    if (!dock) {
      dock = waDock('meter', '⚔ Meter Epic Battle', 10);
      panel = dock.body;
    }
    const here = PAGE.test(location.pathname);
    dock.show(here);
    if (here) render();
  }

  // Pour les tests (node) : expose le calcul sans toucher à la page.
  if (typeof globalThis !== 'undefined' && globalThis.__WA_METER_TEST__) {
    globalThis.__WA_METER_TEST__.api = { rowsOf: rowsOf, aggregate: aggregate, koDetail: koDetail, ctrlRows: ctrlRows };
  }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
