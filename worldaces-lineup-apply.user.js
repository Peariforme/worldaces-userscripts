// ==UserScript==
// @name         WorldAces – appliquer une lineup
// @namespace    peariforme.worldaces
// @version      1.15.0.202612271958
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-apply.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-apply.user.js
// @description  Charge un plan de lineup complet (généré par src/lineup-plan) dans l'écran de formation : la page affiche le plan comme s'il était enregistré, tu vérifies, puis tu enregistres toi-même. Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @sandbox      raw
// @grant        none
// ==/UserScript==

// Navigateurs : Violentmonkey lit @inject-into page, Tampermonkey (Chrome) lit @sandbox raw ;
// les deux font tourner le script DANS la page (nécessaire : Response, JSON et React de la page).
// Contextes (v1.8) : event ({config}), ligue (/team/manage → team.tactics + preset actif), WNL
// (/team/manage de l'équipe nationale + /events) ; cf. injectTargets.

// Plan : JSON produit par `src/lineup-plan/cli.ts` (job summary de l'analyse), joueurs par
// noms. Champs : lineup {"0" libéro, "1"-"6" zones}, bench, secondLibero, liberoReplacements,
// liberoSub {band}, rotationSystem, designatedSetters, emergencySetterOrder, substitutionBand,
// designatedSubs [{starter, bench, band, waitForServeTurn, subBackWaitForServeTurn}],
// inheritSubs, injuryReplacements [{starter, replacement, backfill?}],
// liberoInjury {preMatchReplacement, secondLiberoBackfill?},
// offensivePreferences [{rotation, priorities {nom: niveau}, tempos {nom: 'FAST'}, secondBallAttack?}]
// (high = absent ; secondBallAttack = deuxième main du passeur, v1.9, absent = défaut du jeu),
// receive {rot: {zone: bool}}, receiveByPlayer {rot: {nom: bool}},
// blocking {phase: {rot: {zone: bool}}}, blockingPreferences [{rotation, noBlock {phase: [noms]}, commit {nom: poste adverse}}]
// (contre engagé, v1.14 : porté par le plan ou ajouté dans le panneau, section « Contre engagé »),
// serveTendency {nom: 0 float … 100 topspin, null = Override décoché} (service, v1.15, calculé par le
// tout-en-un ; un joueur que le plan ne cite pas garde son réglage du jeu),
// positions {coords, attackContact, liberoCoords} (placements par phase → rotation → zone).
//
// Fonctionnement : armé, le script recharge la page et place le plan dans la config que la
// page LIT : toute config de formation de la même équipe dans les réponses des 20 s qui suivent
// la première trouvée (event {config}, ligue team.tactics + preset actif, WNL…), jamais un preset
// inactif ni l'autre contexte (cf. injectTargets). L'écran affiche donc le plan comme déjà
// enregistré : le bouton Enregistrer reste grisé. On fait une petite retouche (n'importe quel réglage), on
// enregistre, et le script remet le plan dans l'envoi ({tactics: …}) : la retouche est annulée.
// Comme l'écran affiche déjà le plan, l'envoi reste cohérent (pas d'erreur d'héritage).
//
// Presets Base et Entraînement (v1.13) : la partie « calcul » du tout-en-un envoie les deux plans
// (événement `wa-update-presets`) ; ils sont mis dans les presets du jeu qui portent ces noms (slotOf),
// actifs ou non, à chaque lecture de /team/manage, jusqu'à leur enregistrement (30 min au plus). Le
// plan collé ou ouvert (« prochain match ») va toujours dans le preset actif, comme avant.
//
// Enregistrer actif sans retouche (v1.1) : la page est en React. Après le rechargement, le script
// cherche dans l'arbre React l'état (useState / useReducer) qui contient la config. Constat
// (12/11/2026) : écrire dedans ne change pas l'affichage mais active Enregistrer ; c'est donc la
// référence « enregistrée ». S'il n'y en a qu'un, le script y remet l'ancienne config du serveur :
// l'écran (le plan) diffère de la référence et Enregistrer s'active. Sinon : petite retouche.

(function () {
  'use strict';
  const API = 'https://api.worldaces.site';
  const PAGE = /^\/(events\/lineup|team\/manage\/formation|wnl\/manage\/lineup\/formation)/;
  const FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  const ARM_MS = 3 * 60 * 1000;   // l'injection reste armée 3 min (le temps du rechargement)
  const FIX_MS = 30 * 60 * 1000;  // l'envoi est corrigé pendant 30 min après l'injection
  const STORE_NAMES = 'wa-apply-names';
  const STORE_PLAN = 'wa-apply-plan';
  const STORE_ARMED = 'wa-apply-armed';
  const STORE_STATUS = 'wa-apply-status';

  const oStringify = JSON.stringify;
  function load(key, def) { try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? def : v; } catch (e) { return def; } }
  function save(key, val) { try { localStorage.setItem(key, oStringify(val)); } catch (e) {} }

  const names = new Map(Object.entries(load(STORE_NAMES, {}))); // id → "Prénom Nom"
  let planText = load(STORE_PLAN, null);
  let resolved = null;
  let problems = [];
  let status = load(STORE_STATUS, '');
  const isArmed = () => load(STORE_ARMED, 0) > Date.now();
  function setStatus(s) { status = s; save(STORE_STATUS, s); refresh(); if (dock && s) dock.toast(s); }

  // ---- 1. Apprendre les ids des joueurs dans les réponses que la page charge déjà ------
  function indexPlayers(v, depth) {
    if (depth > 8 || !v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach((x) => indexPlayers(x, depth + 1)); return; }
    if (typeof v.id === 'string' && v.name && typeof v.name.first === 'string') names.set(v.id, v.name.first + ' ' + v.name.last);
    for (const k of Object.keys(v)) indexPlayers(v[k], depth + 1);
  }
  let saveTimer = null;
  function learned() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      const obj = {};
      [...names.entries()].slice(-600).forEach(([k, v]) => { obj[k] = v; });
      save(STORE_NAMES, obj);
      resolvePlan(); refresh();
    }, 300);
  }

  // ---- 2. Plan (noms) → ids ------------------------------------------------------------
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function findId(label) {
    if (UUID.test(String(label))) return String(label);
    const q = norm(label);
    const all = [...names.entries()];
    let hits = all.filter(([, n]) => norm(n) === q);
    if (!hits.length) hits = all.filter(([, n]) => norm(n).endsWith(' ' + q));
    const ids = [...new Set(hits.map(([id]) => id))];
    if (ids.length === 1) return ids[0];
    problems.push(label + (ids.length ? ' (ambigu)' : ' (introuvable)'));
    return null;
  }
  function resolvePlan() {
    resolved = null; problems = [];
    if (!planText) return;
    let p;
    try { p = JSON.parse(planText); } catch (e) { problems.push('plan illisible (JSON)'); return; }
    const r = { slots: {}, raw: p };
    for (const k of ['0', '1', '2', '3', '4', '5', '6']) {
      if (!p.lineup || !p.lineup[k]) { problems.push('emplacement ' + k + ' vide'); continue; }
      r.slots[k] = findId(p.lineup[k]);
    }
    r.bench = (p.bench || []).map(findId);
    if (p.secondLibero) r.secondLibero = findId(p.secondLibero);
    if (p.liberoReplacements) r.liberoReplacements = p.liberoReplacements.map(findId);
    if (p.designatedSetters) r.designatedSetters = p.designatedSetters.map(findId);
    if (p.emergencySetterOrder) r.emergencySetterOrder = p.emergencySetterOrder.map(findId);
    if (p.designatedSubs) {
      r.designatedSubs = p.designatedSubs.map((d) => ({
        starter: findId(d.starter), bench: findId(d.bench), band: d.band || 'TIRED', backBand: d.subBackBand === null ? null : (d.subBackBand || d.band || 'TIRED'),
        wait: d.waitForServeTurn !== false, waitBack: !!d.subBackWaitForServeTurn,
      }));
    }
    if (p.injuryReplacements) {
      r.injuryReplacements = p.injuryReplacements.map((x) => {
        const o = { starterId: findId(x.starter), replacementId: findId(x.replacement) };
        if (x.backfill) o.benchBackfillId = findId(x.backfill);
        return o;
      });
    }
    if (p.liberoInjury) {
      r.liberoInjury = { preMatchReplacementId: findId(p.liberoInjury.preMatchReplacement) };
      if (p.liberoInjury.secondLiberoBackfill) r.liberoInjury.secondLiberoBackfillId = findId(p.liberoInjury.secondLiberoBackfill);
    }
    const byId = (m) => Object.fromEntries(Object.entries(m || {}).map(([n, v]) => [findId(n), v]));
    if (p.offensivePreferences) {
      r.offensivePreferences = p.offensivePreferences.map((o) => {
        const x = { rotation: o.rotation, priorities: byId(o.priorities) };
        if (o.tempos) x.tempos = byId(o.tempos);
        if (typeof o.secondBallAttack === 'boolean') x.secondBallAttack = o.secondBallAttack;
        return x;
      });
    }
    if (p.serveTendency) r.serveTendency = byId(p.serveTendency);
    if (p.receiveByPlayer) r.receiveByPlayer = Object.fromEntries(Object.entries(p.receiveByPlayer).map(([rot, m]) => [rot, byId(m)]));
    if (p.blockingPreferences) {
      r.blockingPreferences = p.blockingPreferences.map((b) => ({
        rotation: b.rotation,
        noBlock: Object.fromEntries(Object.entries(b.noBlock || {}).map(([ph, ns]) => [ph, ns.map(findId)])),
        commit: byId(b.commit),
      }));
    }
    const used = [...Object.values(r.slots), ...r.bench, r.secondLibero].filter(Boolean);
    const dup = used.filter((id, i) => used.indexOf(id) !== i);
    if (dup.length) problems.push('en double : ' + [...new Set(dup)].map((id) => names.get(id)).join(', '));
    if (!problems.length) resolved = r;
  }

  // ---- 3. Injecter le plan dans la config que la page LIT (avant affichage) -------------
  function applyPlan(c, r) {
    c.lineup = Object.assign({}, c.lineup, r.slots, { bench: r.bench });
    const court = new Set(Object.values(r.slots));
    const squad = new Set([...court, ...r.bench, r.secondLibero].filter(Boolean));
    if (r.secondLibero) c.secondLibero = r.secondLibero;
    if (r.liberoReplacements) c.liberoReplacements = r.liberoReplacements;
    if (r.raw.rotationSystem) c.rotationSystem = r.raw.rotationSystem;
    // « Démarrer un cran en arrière en réception » ; l'ordre de `lineup` fixe le premier serveur.
    if (typeof r.raw.receiveRotationOffset === 'boolean') c.receiveRotationOffset = r.raw.receiveRotationOffset;
    if (r.designatedSetters) c.designatedSetters = r.designatedSetters;
    if (r.raw.substitutionBand) c.substitutionBand = r.raw.substitutionBand;
    if (r.designatedSubs) {
      c.designatedSubs = r.designatedSubs.map((d) => ({
        pairs: [{ starterId: d.starter, benchId: d.bench }],
        conditions: [{ type: 'FATIGUE', band: d.band }],
        conditionLogic: 'ALL', pinchServer: false,
        waitForServeTurn: d.wait, subBackWaitForServeTurn: d.waitBack,
        // backBand null : « Faire revenir le titulaire quand » vide (le remplaçant reste).
        subBackConditions: d.backBand ? [{ type: 'FATIGUE', band: d.backBand }] : [],
      }));
    }
    if (r.raw.liberoSub) c.liberoSub = Object.assign({}, c.liberoSub, { conditions: [{ type: 'FATIGUE', band: r.raw.liberoSub.band }] });
    // Placements, réception, contre (basePositions) : héritage des remplaçants désignés, puis
    // les réglages du plan, rotation par rotation (les zones non citées gardent leur valeur).
    const bp = Object.assign({}, c.basePositions || {});
    const subsIn = new Set((c.designatedSubs || []).flatMap((d) => (d.pairs || []).map((x) => x.benchId)));
    bp.inheritSlot = Object.fromEntries([...subsIn].map((id) => [id, !!r.raw.inheritSubs]));
    if (r.raw.receive) {
      bp.receive = Object.assign({}, bp.receive);
      for (const [rot, m] of Object.entries(r.raw.receive)) bp.receive[rot] = Object.assign({}, bp.receive[rot], m);
    }
    if (r.receiveByPlayer) bp.receiveByPlayer = r.receiveByPlayer;
    else if (bp.receiveByPlayer) {
      bp.receiveByPlayer = Object.fromEntries(Object.entries(bp.receiveByPlayer).map(([rot, m]) =>
        [rot, Object.fromEntries(Object.entries(m || {}).filter(([id]) => subsIn.has(id)))]));
    }
    if (r.raw.positions) {
      const pos = r.raw.positions;
      if (pos.coords) bp.coords = Object.assign({}, bp.coords, pos.coords);
      if (pos.attackContact) bp.attackContact = pos.attackContact;
      if (pos.liberoCoords) bp.liberoCoords = pos.liberoCoords;
    }
    if (r.raw.blocking) {
      bp.blocking = Object.assign({}, bp.blocking);
      for (const [ph, byRot] of Object.entries(r.raw.blocking)) {
        bp.blocking[ph] = Object.assign({}, bp.blocking[ph]);
        for (const [rot, m] of Object.entries(byRot)) bp.blocking[ph][rot] = Object.assign({}, bp.blocking[ph][rot], m);
      }
    }
    // Service (onglet Tactics, « Override ») : joueur absent = tendance naturelle.
    if (r.serveTendency) bp.serveTendency = Object.fromEntries(Object.entries(Object.assign({}, bp.serveTendency, r.serveTendency)).filter(([, v]) => v !== null));
    c.basePositions = bp;
    if (r.blockingPreferences) c.blockingPreferences = r.blockingPreferences;
    // Priorités : celles du plan, sinon remise à zéro (celles de l'ancienne lineup n'ont plus de sens).
    c.offensivePreferences = r.offensivePreferences || [];
    // Entrées sans champ d'héritage : « Inherit behaviour » reste activé (réserve sans réglages).
    if (r.injuryReplacements) c.injuryReplacements = r.injuryReplacements;
    else if (Array.isArray(c.injuryReplacements)) c.injuryReplacements = c.injuryReplacements.filter((x) => court.has(x.starterId) && squad.has(x.replacementId) && (!x.benchBackfillId || squad.has(x.benchBackfillId)));
    if (r.liberoInjury) c.liberoInjury = Object.assign({}, c.liberoInjury, r.liberoInjury);
    const eso = Array.isArray(c.emergencySetterOrder) ? c.emergencySetterOrder.filter((id) => squad.has(id)) : [];
    c.emergencySetterOrder = [...new Set([...(r.emergencySetterOrder || []), ...eso])];
    c.liberoReplacementInherits = {};
    return c;
  }

  let fixUntil = 0;
  let injectUntil = 0;   // après la 1re injection, les autres réponses du chargement sont aussi traitées
  const injected = [];   // où le plan a été mis (affiché dans le statut)
  const INJECT_MS = 20 * 1000;
  /**
   * Configs à remplacer dans une réponse : toute config de formation (lineup "0"-"6" + réglages),
   * où qu'elle soit (`config` d'event / de preset, `team.tactics`, liste de presets…), sauf :
   * - un preset marqué inactif (`isActive: false`) ;
   * - une config d'une autre équipe : moins de 3 joueurs en commun avec le plan ;
   * - un autre contexte : rien de `/team/manage` sur les pages d'event, rien de /events hors des
   *   pages d'event et WNL, rien de /wnl hors des pages WNL.
   */
  // La WNL charge sa propre équipe par /team/manage (2e appel, à côté de celui de la ligue : même
  // route, c'est le cache ["wnl","manage"]) et passe aussi par /events : routes permises en WNL ;
  // la ligue est écartée là par les joueurs (< 3 en commun avec le plan).
  const CONTEXTS = [[/^\/(team|wnl)\//, /^\/team\/manage\b/], [/^\/(events|wnl)\//, /^\/events\//], [/^\/wnl\//, /^\/wnl\//]];
  function injectTargets(data, path) {
    if (!data || typeof data !== 'object' || !resolved) return [];
    if (CONTEXTS.some(([pg, api]) => !pg.test(location.pathname) && api.test(path))) return [];
    const plan = new Set([...Object.values(resolved.slots), ...resolved.bench, resolved.secondLibero].filter(Boolean));
    const out = [];
    (function walk(v, where, depth, parent) {
      if (!v || typeof v !== 'object' || depth > 6 || out.length > 10) return;
      if (Array.isArray(v)) { if (v.length <= 300) v.forEach((x, i) => walk(x, where + '[' + i + ']', depth + 1, v)); return; }
      if (isCfg(v)) {
        if (parent && parent.isActive === false) return;
        const l = v.lineup;
        const ids = [...['0', '1', '2', '3', '4', '5', '6'].map((k) => l[k]), ...(Array.isArray(l.bench) ? l.bench : []), v.secondLibero];
        if (ids.filter((id) => plan.has(id)).length >= 3) out.push({ cfg: v, where: where || '(racine)' });
        return;
      }
      for (const k of Object.keys(v)) {
        if (/^(roster|players|boxScores|generalStats|stats|progress|playerProgress|academy)$/.test(k)) continue;
        walk(v[k], where ? where + '.' + k : k, depth + 1, v);
      }
    })(data, '', 0, null);
    return out;
  }
  function maybeInject(data, path) {
    if (!resolved || !PAGE.test(location.pathname)) return null;
    const first = isArmed();
    if (!first && Date.now() > injectUntil) return null;
    const targets = injectTargets(data, path);
    if (!targets.length) return null;
    const original = JSON.parse(oStringify(targets[targets.length - 1].cfg)); // avant le plan
    targets.forEach((t) => { applyPlan(t.cfg, resolved); injected.push(path + ' → ' + t.where); });
    fixUntil = Date.now() + FIX_MS;
    if (first) {
      save(STORE_ARMED, 0);
      injectUntil = Date.now() + INJECT_MS;
      setStatus('✓ Plan chargé dans : ' + injected.join(' ; '));
      unlockSave(original, Date.now() + 15000);
    } else setStatus('✓ Plan chargé dans : ' + injected.join(' ; '));
    return data;
  }
  // ---- 3 bis. Presets « Base » et « Entraînement » --------------------------------------
  const STORE_PENDING = 'wa-apply-pending'; // {équipe: {until, plans: {base?, training?: texte du plan}}}
  const SLOT_NAMES = { base: 'Base', training: 'Entraînement' };
  const pending = load(STORE_PENDING, {});
  let cands = [];          // configs vues au dernier chargement : [{slot|null, cfg}], pour reconnaître un envoi
  const lastSent = {};     // slot → {plan, until} : le jeu envoie parfois deux fois le même enregistrement
  function pendingOf(id) {
    const p = pending[id];
    if (p && p.until > Date.now() && Object.keys(p.plans).length) return p;
    if (p) { delete pending[id]; save(STORE_PENDING, pending); }
    return null;
  }
  /** Preset du jeu d'un plan, d'après son nom ; « auto » sert de Base s'il n'y a pas de preset Base. */
  function slotOf(list, slot) {
    const find = (re) => list.find((p) => p && typeof p.name === 'string' && re.test(norm(p.name)));
    return slot === 'training' ? find(/entrain|training|amical|friendl/) : find(/^bas(e|ique|ic)\b/) || find(/^auto$/);
  }
  function resolveText(text) {
    const keep = [planText, resolved, problems];
    planText = text;
    resolvePlan();
    const out = { plan: resolved, problems };
    [planText, resolved, problems] = keep;
    return out;
  }
  /** Met les plans en attente dans les presets de la réponse /team/manage. */
  function injectPending(data, path) {
    const tm = data && data.team, list = data && data.lineupPresets;
    if (path !== '/team/manage' || !tm || !Array.isArray(list) || !PAGE.test(location.pathname)) return null;
    const p = pendingOf(tm.id);
    if (!p) return null;
    const lines = [], put = [];
    let original = null;
    const seen = list.filter((x) => x && isCfg(x.config)).map((x) => ({ preset: x, slot: null, cfg: JSON.parse(oStringify(x.config)) }));
    for (const slot of Object.keys(p.plans)) {
      const label = '« ' + SLOT_NAMES[slot] + ' »';
      const preset = slotOf(list, slot);
      const res = resolveText(p.plans[slot]);
      if (!preset || !isCfg(preset.config)) { lines.push('⚠ Pas de preset ' + label + ' dans le jeu : crée-le, puis recharge la page (le plan attend).'); continue; }
      if (!res.plan) { lines.push('⚠ ' + label + ' : plan incomplet, ' + res.problems.slice(0, 4).join(' ; ')); continue; }
      seen.forEach((x) => { if (x.preset === preset) x.slot = slot; });
      if (preset.isActive) original = JSON.parse(oStringify(preset.config));
      applyPlan(preset.config, res.plan);
      if (preset.isActive && isCfg(tm.tactics)) applyPlan(tm.tactics, res.plan);
      seen.push({ slot, cfg: JSON.parse(oStringify(preset.config)) });
      put.push('« ' + preset.name + ' »' + (preset.isActive ? ' (actif)' : ''));
    }
    cands = seen.map((x) => ({ slot: x.slot, cfg: x.cfg, team: tm.id }));
    if (put.length) lines.unshift('✓ Plans mis dans ' + put.join(' et ') + '. Rien n\'est encore enregistré : ouvre chacun de ces presets, vérifie et ENREGISTRE (petite retouche si le bouton est grisé, le script l\'annule).');
    setStatus(lines.join('\n'));
    if (original) unlockSave(original, Date.now() + 15000, true);
    return put.length ? data : null;
  }
  /** Part des réglages identiques entre deux configs (0 à 1). */
  function likeness(a, b) {
    const flat = (v, p, m) => { if (v && typeof v === 'object') Object.keys(v).forEach((k) => flat(v[k], p + '/' + k, m)); else m.set(p, v); return m; };
    const x = flat(a, '', new Map()), y = flat(b, '', new Map());
    let same = 0;
    x.forEach((v, k) => { if (y.has(k) && y.get(k) === v) same++; });
    return same / Math.max(1, x.size, y.size);
  }
  /** Preset en attente que la page enregistre (celui dont la config ressemble le plus à l'envoi), ou null. */
  function pendingSlotOf(cfg) {
    let best = null, top = 0, tie = false;
    for (const c of cands) {
      const l = likeness(cfg, c.cfg);
      if (l > top) { top = l; best = c; tie = false; } else if (l === top && best && c.slot !== best.slot) tie = true;
    }
    return best && best.slot && !tie ? best : null;
  }
  /** Remet le plan dans l'envoi d'un preset en attente ; null = envoi laissé tel quel. */
  function fixPending(body, key) {
    const c = cands.length ? pendingSlotOf(body[key]) : null;
    if (!c) return null;
    const p = pendingOf(c.team);
    let plan = p && p.plans[c.slot] ? resolveText(p.plans[c.slot]).plan : null;
    if (plan) {
      lastSent[c.slot] = { plan, until: Date.now() + 10000 };
      delete p.plans[c.slot];
      save(STORE_PENDING, pending);
    } else if (lastSent[c.slot] && lastSent[c.slot].until > Date.now()) plan = lastSent[c.slot].plan;
    if (!plan) return null;
    applyPlan(body[key], plan);
    const rest = p ? Object.keys(p.plans).map((k) => '« ' + SLOT_NAMES[k] + ' »') : [];
    setStatus('✓ « ' + SLOT_NAMES[c.slot] + ' » : enregistrement envoyé avec le plan.' + (rest.length ? ' Reste à enregistrer : ' + rest.join(', ') + '.' : ' Tout est envoyé, recharge la page pour vérifier.'));
    return body;
  }

  /** Remet l'ancienne config dans la référence « enregistrée » de React → Enregistrer s'active. */
  function unlockSave(original, until, quiet) {
    let cands = [];
    try { cands = findConfigStates().filter((c) => c.dispatch); } catch (e) { /* page pas prête */ }
    if (!cands.length && Date.now() < until) { setTimeout(() => unlockSave(original, until, quiet), 500); return; }
    const retouche = 'fais une petite retouche (ex. un interrupteur de réception) pour activer Enregistrer, puis ENREGISTRE : le script remet le plan dans l\'envoi.';
    const where = ' [' + injected.join(' ; ') + ']';
    if (cands.length !== 1 && quiet) return;
    if (cands.length !== 1) {
      setStatus('✓ Plan chargé' + where + ' (' + cands.length + ' états trouvés, activation auto impossible). Vérifie les onglets, ' + retouche);
      return;
    }
    const c = cands[0];
    try {
      c.dispatch(c.key ? Object.assign({}, c.state, { [c.key]: original }) : original);
      if (!quiet) setStatus('✓ Plan chargé' + where + ', Enregistrer devrait être actif (' + c.label + '). Vérifie les onglets puis ENREGISTRE. Si le bouton reste grisé, ' + retouche);
    } catch (e) { if (!quiet) setStatus('✓ Plan chargé' + where + '. ' + retouche); }
  }
  // Envoi de la sauvegarde ({tactics: config}) : on y remet le plan, ce qui annule la retouche.
  JSON.stringify = function (v) {
    // Corps d'enregistrement : {tactics: config} (event, équipe) ; sur les pages de ligue, aussi
    // {config: …, name…} (preset : objet court, pour ne pas confondre avec une réponse mise en cache).
    const team = /^\/team\//.test(location.pathname);
    const key = (fixUntil || cands.length) && v && typeof v === 'object' && !Array.isArray(v) && PAGE.test(location.pathname)
      ? (isCfg(v.tactics) ? 'tactics' : team && isCfg(v.config) && Object.keys(v).length <= 6 ? 'config' : null) : null;
    if (key) {
      if (Date.now() > fixUntil) fixUntil = 0;
      if (!fixUntil) {
        try {
          const fixed = fixPending(JSON.parse(oStringify.apply(this, arguments)), key);
          if (fixed) return oStringify(fixed);
        } catch (e) { setStatus('Erreur à l\'enregistrement : ' + e.message); }
      } else {
        try {
          const body = JSON.parse(oStringify.apply(this, arguments));
          applyPlan(body[key], resolved);
          fixUntil = 0;
          setStatus('✓ Enregistrement envoyé avec le plan (retouche annulée). Recharge la page pour vérifier.');
          return oStringify(body);
        } catch (e) { setStatus('Erreur à l\'enregistrement : ' + e.message); }
      }
    }
    return oStringify.apply(this, arguments);
  };

  function onResponse(url, data) {
    if (typeof url !== 'string' || url.indexOf(API) !== 0 || FORBIDDEN.test(url.slice(API.length))) return null;
    try { const before = names.size; indexPlayers(data, 0); if (names.size !== before) learned(); } catch (e) {}
    try {
      const m = isArmed() || Date.now() < injectUntil ? null : injectPending(data, url.slice(API.length).split('?')[0]);
      if (m) return m;
    } catch (e) { setStatus('Erreur : ' + e.message); }
    try { return maybeInject(data, url.slice(API.length).split('?')[0]); } catch (e) { setStatus('Erreur : ' + e.message); return null; }
  }
  const RP = Response.prototype;
  const oJson = RP.json;
  const oText = RP.text;
  RP.json = function () {
    const url = this.url;
    return oJson.call(this).then(function (d) { const m = onResponse(url, d); return m || d; });
  };
  RP.text = function () {
    const url = this.url;
    return oText.call(this).then(function (t) {
      let d;
      try { d = JSON.parse(t); } catch (e) { return t; }
      const m = onResponse(url, d);
      return m ? oStringify(m) : t;
    });
  };

  // Diagnostic (v1.6) : la config a-t-elle été chargée AVANT le script (injection trop tardive,
  // fréquent avec Tampermonkey sur Chrome) ? Lecture de l'historique réseau local du navigateur,
  // aucune requête. Puis, armé depuis 10 s sans injection : on le dit au lieu de rester muet.
  if (isArmed() && PAGE.test(location.pathname)) {
    try {
      const early = performance.getEntriesByType('resource').some((e) => e.name.indexOf(API) === 0 &&
        /\/(lineup|team\/manage)(\/|\?|$)/.test(e.name.slice(API.length)));
      if (early) setStatus('⚠ Script chargé APRÈS la config : rien n\'a pu être injecté. Tampermonkey → Paramètres (mode Avancé) → « Mode d\'injection » : Instantané, puis réessaie.');
    } catch (e) {}
    setTimeout(function () {
      if (isArmed() && PAGE.test(location.pathname)) {
        setStatus('⚠ Rien injecté après 10 s : config pas reconnue sur cette page, ou script chargé trop tard (Tampermonkey : mode d\'injection Instantané). Copie le diagnostic avec worldaces-lineup-diag et envoie-le.');
      }
    }, 10000);
  }

  // ---- 3 ter. Contre engagé (copie de src/lineup-plan/commit.js : npm run build:dock) ----------
  // <wa-commit>
  const COMMIT_TARGETS = { OPPOSITE_HITTER: 'opposite', OUTSIDE_HITTER: 'OH', MIDDLE_BLOCKER: 'central', SETTER: 'passeur' };
  const commitNorm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  /** Rotations (zone du passeur) où un joueur du plan est à l'avant ; un remplaçant suit son titulaire. */
  function commitRotations(plan, name) {
    const slot = (n) => ['1', '2', '3', '4', '5', '6'].find((k) => plan.lineup[k] === n);
    const sub = (plan.designatedSubs || []).find((d) => d.bench === name);
    const k = slot(name) || (sub && slot(sub.starter));
    const setter = slot((plan.designatedSetters || [])[0]);
    if (!k || !setter) return [];
    return [1, 2, 3, 4, 5, 6].filter((r) => [2, 3, 4].includes((((Number(k) - Number(setter) + r - 1) % 6) + 6) % 6 + 1));
  }

  /**
   * Engage un joueur (`target` : code de poste adverse, null = retour en lecture) dans `rotations`
   * (défaut : toutes celles où il est à l'avant), et son remplaçant désigné sauf `alone`. Modifie `plan`.
   */
  function setCommit(plan, { player, target, rotations, alone }) {
    if (target !== null && !Object.hasOwn(COMMIT_TARGETS, target)) throw new Error('poste adverse inconnu : ' + target);
    const front = commitRotations(plan, player);
    if (!front.length) throw new Error(player + ' n\'est ni titulaire de terrain ni remplaçant désigné');
    const rots = rotations && rotations.length ? rotations : front;
    const back = rots.filter((r) => !front.includes(r));
    if (back.length) throw new Error(player + ' n\'est pas à l\'avant en ' + back.map((r) => 'R' + r).join(', ') + ' (seulement ' + front.map((r) => 'R' + r).join(', ') + ')');
    const sub = alone ? null : (plan.designatedSubs || []).find((d) => d.starter === player);
    if (!plan.blockingPreferences) plan.blockingPreferences = [];
    for (const r of rots) {
      let b = plan.blockingPreferences.find((x) => x.rotation === r);
      if (!b) { b = { rotation: r, noBlock: {}, commit: {} }; plan.blockingPreferences.push(b); }
      b.commit = Object.assign({}, b.commit);
      for (const n of [player, ...(sub ? [sub.bench] : [])]) {
        if (target === null) delete b.commit[n]; else b.commit[n] = target;
      }
    }
    return plan;
  }

  /** Commits d'un plan, regroupés : [{player, target, rotations}]. */
  function listCommits(plan) {
    const out = [];
    for (const b of plan.blockingPreferences || []) {
      for (const [player, target] of Object.entries(b.commit || {})) {
        const row = out.find((x) => x.player === player && x.target === target);
        if (row) row.rotations.push(b.rotation); else out.push({ player, target, rotations: [b.rotation] });
      }
    }
    return out;
  }

  function commitText(c) {
    return c.player + ' engagé sur ' + (COMMIT_TARGETS[c.target] || c.target) + ' en ' + c.rotations.map((r) => 'R' + r).join(', ');
  }
  // </wa-commit>

  // ---- 4. Interface ---------------------------------------------------------------------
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
  let dock, box, info, bPaste, bArm, bDrop, commitBox;
  function mkBtn(label, color, onclick) {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText = 'padding:9px 12px;border:0;border-radius:8px;background:' + color + ';color:#fff;font:bold 13px sans-serif';
    b.onclick = onclick;
    return b;
  }
  /**
   * Texte d'un fichier plan : .json/.txt tel quel, ou l'artifact GitHub (.zip) dont on extrait le
   * premier .json (répertoire central du zip ; méthode 0 = stocké, 8 = deflate via
   * DecompressionStream). Rien n'est envoyé nulle part.
   */
  function readPlanFile(f) {
    return f.arrayBuffer().then(function (buf) {
      const u8 = new Uint8Array(buf);
      if (!(u8[0] === 0x50 && u8[1] === 0x4b && u8[2] === 0x03 && u8[3] === 0x04)) return new TextDecoder().decode(u8);
      const dv = new DataView(buf);
      let eocd = -1;
      for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      if (eocd < 0) throw new Error('zip sans répertoire central');
      let p = dv.getUint32(eocd + 16, true);
      const n = dv.getUint16(eocd + 10, true);
      for (let k = 0; k < n; k++) {
        if (dv.getUint32(p, true) !== 0x02014b50) break;
        const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
        const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
        const local = dv.getUint32(p + 42, true);
        const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
        p += 46 + nlen + elen + clen;
        if (!/\.json$/i.test(name)) continue;
        const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
        const data = u8.subarray(start, start + csize);
        if (method === 0) return new TextDecoder().decode(data);
        if (method !== 8) throw new Error('compression zip non gérée (' + method + ')');
        const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Response(ds).text();
      }
      throw new Error('aucun .json dans le zip');
    });
  }
  /** Nettoie un plan collé : BOM, texte autour (bloc ```json, phrase), garde de { à }. */
  // Le plan peut arriver en plusieurs morceaux (« [partie i/n] ») et coupé en lignes : on retire
  // les repères, les blocs ``` et tous les retours à la ligne (le JSON du plan n'en contient pas).
  function cleanPlan(t) {
    t = String(t || '').replace(/^\uFEFF/, '')
      .replace(/\[partie \d+\/\d+\]/gi, '').replace(/```(json)?/gi, '').replace(/[\r\n]+/g, '').trim();
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    return a >= 0 && b > a ? t.slice(a, b + 1) : t;
  }
  // Zone de saisie à nous : prompt() de Firefox coupe le texte à 5000 caractères.
  function openEditor() {
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000c;display:flex;flex-direction:column;gap:8px;padding:12px;font:13px sans-serif;color:#fff';
    const label = document.createElement('div');
    label.textContent = 'Colle le plan de lineup (JSON). En plusieurs morceaux : colle le 1er, puis « Coller à la suite » pour chaque morceau suivant.';
    const ta = document.createElement('textarea');
    ta.value = planText || '';
    ta.spellcheck = false;
    ta.setAttribute('autocomplete', 'off');
    ta.style.cssText = 'flex:1;width:100%;box-sizing:border-box;font:12px monospace;background:#fff;color:#000;border-radius:6px;padding:6px';
    ['keydown', 'keyup', 'keypress', 'input', 'paste'].forEach((ev) => ta.addEventListener(ev, (e) => e.stopPropagation()));
    const err = document.createElement('div');
    err.style.cssText = 'color:#ff9b9b;white-space:pre-wrap';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    const close = () => ov.remove();
    const bOk = mkBtn('Valider', '#2a9d55', function () {
      const t = cleanPlan(ta.value);
      if (t) {
        try { JSON.parse(t); } catch (e) { err.textContent = 'JSON illisible (' + t.length + ' caractères) : ' + e.message; return; }
      }
      planText = t || null;
      save(STORE_PLAN, planText);
      save(STORE_ARMED, 0);
      resolvePlan(); setStatus(planText ? 'Plan enregistré (' + planText.length + ' caractères).' : '');
      close();
    });
    const bClear = mkBtn('Vider', '#555', function () { ta.value = ''; err.textContent = ''; ta.focus(); });
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = '.json,.zip,.txt,.md,application/json,application/zip,text/plain';
    file.style.display = 'none';
    file.onchange = function () {
      const f = file.files && file.files[0];
      if (!f) return;
      readPlanFile(f).then(function (t) { ta.value = cleanPlan(t); err.textContent = 'Fichier lu : ' + f.name + ' (' + ta.value.length + ' caractères).'; },
        function (e) { err.textContent = 'Fichier illisible : ' + e.message; });
    };
    const bFile = mkBtn('Ouvrir un fichier', '#2d6cdf', function () { file.click(); });
    // Ajoute le presse-papier à la fin (plan copié en plusieurs morceaux).
    const bAppend = mkBtn('Coller à la suite', '#8e44ad', function () {
      const done = (t) => { ta.value += '\n' + t; ta.scrollTop = ta.scrollHeight; err.textContent = 'Morceau ajouté (' + cleanPlan(ta.value).length + ' caractères en tout).'; };
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(done, function () { err.textContent = 'Lecture du presse-papier refusée : colle le morceau à la main à la fin du texte.'; });
      } else err.textContent = 'Colle le morceau à la main à la fin du texte.';
    });
    const bCancel = mkBtn('Annuler', '#c0392b', close);
    row.append(bOk, bAppend, bFile, bClear, bCancel);
    ov.append(label, ta, err, row, file);
    document.body.appendChild(ov);
    ta.focus();
  }
  // ---- 5. États React qui contiennent la config de l'écran ---------------------------------
  const isCfg = (s) => !!s && typeof s === 'object' && !Array.isArray(s) && !!s.lineup && typeof s.lineup === 'object' &&
    '6' in s.lineup && ('designatedSubs' in s || 'basePositions' in s || 'offensivePreferences' in s);
  function reactRootFiber() {
    const el = document.getElementById('root');
    if (!el) return null;
    const k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
    let f = k ? el[k] : null;
    if (f && f.stateNode && f.stateNode.current) f = f.stateNode.current;
    return f;
  }
  /** États React contenant une config de formation : [{label, dispatch, state, key}] (key = sous-champ). */
  function findConfigStates() {
    const out = [];
    const root = reactRootFiber();
    if (!root) return out;
    const stack = [[root, 0]];
    let n = 0;
    while (stack.length && n < 100000) {
      const [f, depth] = stack.pop(); n++;
      if (!f) continue;
      if (f.type && (typeof f.type === 'function' || typeof f.type === 'object')) {
        const t = f.type;
        const name = t.displayName || t.name || (t.render && (t.render.displayName || t.render.name)) || (t.type && (t.type.displayName || t.type.name)) || '?';
        let h = f.memoizedState, i = 0;
        while (h && typeof h === 'object' && 'next' in h && i < 300) {
          const s = h.memoizedState;
          const dispatch = h.queue && typeof h.queue.dispatch === 'function' ? h.queue.dispatch : null;
          let key = null;
          if (!isCfg(s) && s && typeof s === 'object' && !Array.isArray(s)) key = Object.keys(s).find((k) => { try { return isCfg(s[k]); } catch (e) { return false; } }) || null;
          if (isCfg(s) || key) {
            const kind = dispatch ? 'état' : (s && 'current' in s ? 'ref' : 'autre');
            out.push({ label: name + '#' + i + (key ? '.' + key : '') + ' (' + kind + ')', dispatch, state: s, key, depth, hook: i });
          }
          h = h.next; i++;
        }
      }
      if (f.sibling) stack.push([f.sibling, depth]);
      if (f.child) stack.push([f.child, depth + 1]);
    }
    // Ordre d'essai : le plus profond (l'écran d'édition) puis le dernier hook (la copie de travail
    // est souvent déclarée après la référence enregistrée).
    return out.sort((a, b) => b.depth - a.depth || b.hook - a.hook);
  }
  // Contre engagé : ajouté au plan chargé ici (jamais aux plans Base / Entraînement). On choisit le
  // contreur et le poste adverse, les rotations où il est à l'avant sont cochées ; puis « Charger le plan ».
  let commitOpen = false, commitDrawn = null;
  function changePlan(edit) {
    try {
      const p = JSON.parse(planText);
      edit(p);
      planText = oStringify(p);
      save(STORE_PLAN, planText);
      save(STORE_ARMED, 0);
      resolvePlan();
      setStatus('Contre engagé modifié : « Charger le plan dans l\'écran » pour le mettre dans la page.');
    } catch (e) { setStatus('✗ ' + e.message); }
  }
  function drawCommit() {
    commitBox.style.display = resolved ? 'flex' : 'none';
    const key = resolved ? commitOpen + planText : '';
    if (key === commitDrawn) return; // ne pas effacer un choix en cours
    commitDrawn = key;
    commitBox.replaceChildren();
    if (!resolved) return;
    const plan = resolved.raw, rows = listCommits(plan);
    commitBox.append(mkBtn('Contre engagé (commit)' + (rows.length ? ' : ' + rows.length : '') + (commitOpen ? ' ▴' : ' ▾'), '#555', () => { commitOpen = !commitOpen; drawCommit(); }));
    for (const c of rows) {
      const line = document.createElement('div');
      line.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px';
      const x = mkBtn('✕', '#c0392b', () => changePlan((p) => setCommit(p, { player: c.player, target: null, rotations: c.rotations, alone: true })));
      x.setAttribute('aria-label', 'Retirer : ' + commitText(c));
      line.append(commitText(c), x);
      commitBox.append(line);
    }
    if (!commitOpen) return;
    const css = 'padding:8px;border:1px solid #666;border-radius:8px;background:#fff;color:#000;font:14px sans-serif';
    const pick = (label, options) => {
      const s = document.createElement('select');
      s.setAttribute('aria-label', label);
      s.style.cssText = css;
      options.forEach(([v, t]) => s.add(new Option(t, v)));
      return s;
    };
    const check = (text, on) => {
      const l = document.createElement('label'), i = document.createElement('input');
      l.style.cssText = 'display:flex;align-items:center;gap:4px;min-height:32px';
      i.type = 'checkbox'; i.checked = on;
      l.append(i, text);
      return [l, i];
    };
    const court = ['1', '2', '3', '4', '5', '6'].map((k) => plan.lineup[k]);
    const who = pick('Contreur', court.map((n) => [n, n]));
    const on = pick('Attaquant adverse visé', Object.entries(COMMIT_TARGETS).map(([v, t]) => [v, 'sur ' + t + ' adverse']));
    const rots = document.createElement('div');
    rots.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap';
    let boxes = [];
    who.onchange = () => {
      boxes = commitRotations(plan, who.value).map((r) => [r, ...check('R' + r, true)]);
      rots.replaceChildren(...boxes.map((b) => b[1]));
    };
    who.onchange();
    const [subLabel, sub] = check('son remplaçant aussi', true);
    const add = mkBtn('Ajouter au plan', '#7a3fd0', () => {
      const rotations = boxes.filter((b) => b[2].checked).map((b) => b[0]);
      if (!rotations.length) { setStatus('✗ Coche au moins une rotation.'); return; }
      changePlan((p) => setCommit(p, { player: who.value, target: on.value, rotations, alone: !sub.checked }));
    });
    commitBox.append(who, on, rots, subLabel, add);
  }
  function refresh() {
    if (!box && document.body) {
      box = document.createElement('div');
      box.style.cssText = 'display:flex;flex-direction:column;gap:6px';
      info = document.createElement('div');
      info.style.cssText = 'white-space:pre-wrap';
      bPaste = mkBtn('Coller un plan', '#555', openEditor);
      bArm = mkBtn('', '#2a9d55', function () {
        if (!resolved) return;
        if (isArmed()) { save(STORE_ARMED, 0); setStatus('Annulé.'); return; }
        save(STORE_ARMED, Date.now() + ARM_MS);
        setStatus('Rechargement…');
        setTimeout(function () { location.reload(); }, 300);
      });
      bDrop = mkBtn('Ne plus mettre Base / Entraînement', '#555', function () {
        for (const k of Object.keys(pending)) delete pending[k];
        save(STORE_PENDING, pending);
        cands = [];
        setStatus('Mise à jour annulée : recharge la page pour revoir les presets enregistrés.');
      });
      commitBox = document.createElement('div');
      commitBox.style.cssText = 'display:flex;flex-direction:column;gap:6px';
      box.append(info, bPaste, commitBox, bArm, bDrop);
      dock = waDock('lineup-apply', 'Lineup : charger un plan', 11);
      dock.body.append(box);
    }
    if (!dock) return;
    dock.show(PAGE.test(location.pathname));
    let txt = names.size + ' joueurs connus · ';
    if (!planText) txt += 'aucun plan';
    else if (resolved) {
      txt += 'plan prêt : ' + ['0', '1', '2', '3', '4', '5', '6'].map((k) => k + ' ' + (names.get(resolved.slots[k]) || '?').split(' ').slice(-1)[0]).join(', ') +
        ' · banc ' + resolved.bench.length + (resolved.injuryReplacements ? ' · blessures ' + resolved.injuryReplacements.length + (resolved.liberoInjury ? '+L' : '') : '') +
        (resolved.offensivePreferences ? ' · priorités R1-R' + resolved.offensivePreferences.length : '') +
        (resolved.raw.receive ? ' · réception' : '') + (resolved.blockingPreferences ? ' · contre' : '') + (resolved.serveTendency ? ' · service' : '');
    } else txt += 'plan incomplet : ' + problems.slice(0, 4).join(' ; ');
    if (status) txt += '\n' + status;
    info.textContent = txt;
    bDrop.style.display = Object.keys(pending).some(pendingOf) ? 'block' : 'none';
    drawCommit();
    bArm.style.display = resolved ? 'block' : 'none';
    bArm.textContent = isArmed() ? 'Annuler' : 'Charger le plan dans l\'écran';
    bArm.style.background = isArmed() ? '#c0392b' : '#2a9d55';
  }

  // Plan calculé dans la page par la partie « calcul » du userscript tout-en-un
  // (worldaces-lineup-auto, v1.11) : même traitement qu'un plan collé.
  window.addEventListener('wa-apply-plan', function (ev) {
    const t = ev && typeof ev.detail === 'string' ? cleanPlan(ev.detail) : '';
    if (!t) return;
    try { JSON.parse(t); } catch (e) { setStatus('Plan calculé illisible : ' + e.message); return; }
    planText = t;
    save(STORE_PLAN, planText);
    save(STORE_ARMED, 0);
    resolvePlan();
    setStatus(resolved ? 'Plan calculé reçu (' + planText.length + ' caractères) : « Charger le plan dans l\'écran » pour le mettre dans la page.' : 'Plan calculé reçu, mais incomplet (voir ci-dessus).');
  });

  // Plans « Base » et « Entraînement » calculés par le tout-en-un : {teamId, plans: {base, training}}.
  window.addEventListener('wa-update-presets', function (ev) {
    const d = ev && ev.detail;
    if (!d || !d.teamId || !d.plans) return;
    pending[d.teamId] = { until: Date.now() + FIX_MS, plans: d.plans };
    save(STORE_PENDING, pending);
    save(STORE_ARMED, 0);
    setStatus('Rechargement…');
    setTimeout(function () { location.reload(); }, 300);
  });

  resolvePlan();
  let last = '';
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; refresh(); } }, 500);
  document.addEventListener('DOMContentLoaded', refresh);
})();
