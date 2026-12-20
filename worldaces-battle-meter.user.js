// ==UserScript==
// @name         WorldAces – meter des Epic Battles
// @namespace    peariforme.worldaces
// @version      1.0.0.202612201635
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
  const state = { open: false, tab: 'dmg', by: 'player', scope: 'battle', team: 'all', detail: null };
  const COLORS = { home: '#2563eb', away: '#dc2626', none: '#6b7280' };
  let btn, panel;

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
    const head = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:6px');
    head.append(el('b', 'font:bold 14px system-ui', '⚔ Meter Epic Battle'), chip('✕', false, () => { state.open = false; refresh(); }));
    panel.append(head);
    if (!data) { panel.append(el('div', 'margin-top:8px', 'Battle pas encore chargée : ouvre ou recharge la page de la battle.')); return; }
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
    if (!btn) {
      btn = el('button', 'position:fixed;left:10px;bottom:80px;z-index:2147483646;padding:10px 14px;border:0;border-radius:8px;background:#7c3aed;color:#fff;font:bold 14px sans-serif');
      btn.onclick = () => { state.open = !state.open; refresh(); };
      document.body.appendChild(btn);
      panel = el('div', 'box-sizing:border-box;position:fixed;left:2vw;top:8vh;z-index:2147483647;width:min(96vw,480px);max-height:80vh;overflow:auto;padding:10px;'
        + 'border-radius:10px;background:#0f172a;color:#e2e8f0;box-shadow:0 8px 30px rgba(0,0,0,.5);font:13px system-ui');
      document.body.appendChild(panel);
    }
    const here = PAGE.test(location.pathname);
    btn.style.display = here ? 'block' : 'none';
    btn.textContent = current ? '⚔ Meter' : '⚔ Meter (pas chargé)';
    panel.style.display = here && state.open ? 'block' : 'none';
    if (here && state.open) render();
  }

  // Pour les tests (node) : expose le calcul sans toucher à la page.
  if (typeof globalThis !== 'undefined' && globalThis.__WA_METER_TEST__) {
    globalThis.__WA_METER_TEST__.api = { rowsOf: rowsOf, aggregate: aggregate, koDetail: koDetail, ctrlRows: ctrlRows };
  }

  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
