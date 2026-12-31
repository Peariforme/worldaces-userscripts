// ==UserScript==
// @name         WorldAces – choix du draft
// @namespace    peariforme.worldaces
// @version      1.4.2.202612310001
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-draft-pick.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-draft-pick.user.js
// @description  Pendant le draft d'un event, affiche le joueur à prendre (score du moteur + chimie attendue, nos params ; surcouches Epic Ball et Boss Battle détectées par les traits ou les raretés). Calcul dans la page : aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @grant        GM_setClipboard
// ==/UserScript==

// FICHIER GÉNÉRÉ par src/event-draft/build-userscript.mjs (npm run build:draft) — ne pas modifier à la main.
// Contient le scorer du moteur public (Worldaces-community/Worldaces-tools), notre params.json et les surcouches d'event (params.boss-battle.json, params.epic-ball.json).

(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  var config_exports = {};
  __export(config_exports, {
    ACADEMY_POSITION: () => ACADEMY_POSITION,
    AFFINITY: () => AFFINITY,
    ALL_SIGNS: () => ALL_SIGNS,
    ALL_STATS: () => ALL_STATS,
    ALL_TRAITS: () => ALL_TRAITS,
    COMPOSITE_STATS: () => COMPOSITE_STATS,
    DEFAULT_SETTINGS: () => DEFAULT_SETTINGS,
    EPIC_BALL: () => EPIC_BALL,
    EVENTS: () => EVENTS,
    EVENT_TRAITS: () => EVENT_TRAITS,
    EVENT_TRAIT_ALIASES: () => EVENT_TRAIT_ALIASES,
    EXCLUSIVE_STAT_PAIRS: () => EXCLUSIVE_STAT_PAIRS,
    LIBERO_SIGN_EFFECT: () => LIBERO_SIGN_EFFECT,
    MAX_TRAITS: () => MAX_TRAITS,
    NO_SIGN: () => NO_SIGN,
    REDUNDANT_TRAIT_GROUPS: () => REDUNDANT_TRAIT_GROUPS,
    ROLE_GAME_NAMES: () => ROLE_GAME_NAMES,
    ROLE_LABELS: () => ROLE_LABELS,
    SETTER_SYNERGY_THRESHOLD: () => SETTER_SYNERGY_THRESHOLD,
    SETTINGS: () => SETTINGS,
    SIGN_ACTIVATION_THRESHOLD: () => SIGN_ACTIVATION_THRESHOLD,
    SIGN_ALIASES: () => SIGN_ALIASES,
    SIGN_LABELS_FR: () => SIGN_LABELS_FR,
    STARTER_SLOTS: () => STARTER_SLOTS,
    TRAIT_STACKS: () => TRAIT_STACKS,
    applySettings: () => applySettings,
    chemistryOf: () => chemistryOf,
    deriveLiberoDefense: () => deriveLiberoDefense,
    deriveLiberoReception: () => deriveLiberoReception,
    detectEvent: () => detectEvent,
    findEvent: () => findEvent,
    idealScore: () => idealScore,
    normalizeParams: () => normalizeParams,
    onSettingsChange: () => onSettingsChange,
    parseParams: () => parseParams,
    resolveEvent: () => resolveEvent,
    resolveSettings: () => resolveSettings,
    signAffinity: () => signAffinity,
    signIndex: () => signIndex,
    stackedTraitSum: () => stackedTraitSum
  });

  var ROLE_LABELS = {
    setter: "Setter",
    outsideHitter: "Outside Hitter (OH)",
    middleBlocker: "Middle Blocker (MB)",
    oppositeHitter: "Opposite Hitter (OP)",
    libero: "Libero"
  };
  var ROLE_GAME_NAMES = {
    setter: ["Setter"],
    outsideHitter: ["Outside Hitter"],
    middleBlocker: ["Middle Blocker"],
    oppositeHitter: ["Opposite Hitter"],
    libero: ["Libero"]
  };
  var ALL_STATS = [
    "setting",
    "serve",
    "spike",
    "quick",
    "power",
    "awareness",
    "attack",
    "back attack",
    "reception",
    "overhand",
    "bump",
    "block",
    "read block",
    "commit block",
    "focus",
    "defense",
    "stamina",
    "reflex"
  ];
  var COMPOSITE_STATS = ["ATTACK", "SETTING", "RECEPTION", "SERVE", "BLOCK", "STAMINA"];
  var ALL_TRAITS = [
    "Master Mind",
    "Moving Wall",
    "Guardian",
    "Vigorous",
    "Surprise Attack",
    "Marksman",
    "Meteor Serve",
    "Defensive Specialist",
    "Float Serve",
    "Quick Learner",
    "Momentum Addict",
    "Loudmouth",
    "True Leader",
    "Overachiever",
    "Crafty",
    "Tenacious",
    "Hunter",
    "Last Resort"
  ];
  var EXCLUSIVE_STAT_PAIRS = [
    ["read block", "commit block"],
    ["power", "quick"]
  ];
  var ACADEMY_POSITION = "Academy";

  var DEFAULT_SETTINGS = {
    balanceExponent: 1,
    lineup: {
      subObjectiveWeight: 0.5,
      starterRoleWeights: {},
      subRoleWeights: {},
      reserveObjectiveWeight: 0.25,
      signSynergy: true,
      synergyTimeLimitSec: 300,
      // Outside hitters tire fastest, then the middle blockers, then the
      // opposite; the setter and the libero are (almost) never replaced.
      substitutionOrder: [
        "Front Outside Hitter",
        "Back Outside Hitter",
        "Front Middle Blocker",
        "Back Middle Blocker",
        "Opposite"
      ]
    },
    availability: {
      declineExceptionalMinGain: 5
    },
    academy: {
      maxAge: 20
    },
    libero: {
      subMinDelta: 3,
      // Traits: Guardian takes a teammate's reception; Defensive
      // Specialist "not serve receive"; Last Resort = rescue dig.
      receptionOnlyTraits: ["Guardian"],
      defenseOnlyTraits: ["Defensive Specialist", "Last Resort"]
    },
    roster: {
      target: 32,
      targetCounts: {
        outsideHitter: 9,
        middleBlocker: 8,
        setter: 5,
        oppositeHitter: 5,
        libero: 5
      }
    },
    recruitment: {
      singletonTraits: [],
      singletonPriorityBonus: 1,
      singletonTraitPositions: {}
    }
  };
  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }
  var SETTINGS = clone(DEFAULT_SETTINGS);
  var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
  function merge(base, override, path, freeKeys) {
    if (!isObj(override)) return;
    for (const [k, v] of Object.entries(override)) {
      const p = path ? `${path}.${k}` : k;
      if (k.startsWith("_")) continue;
      if (REMOVED_SETTINGS.has(p)) continue;
      if (!(k in base)) {
        console.warn(`\u26A0\uFE0F  settings.${p}: unknown setting, ignored.`);
        continue;
      }
      const cur = base[k];
      if (freeKeys.has(p)) {
        if (isObj(v)) base[k] = { ...cur, ...v };
        else console.warn(`\u26A0\uFE0F  settings.${p}: object expected, default kept.`);
      } else if (isObj(cur)) {
        merge(cur, v, p, freeKeys);
      } else if (Array.isArray(cur)) {
        if (Array.isArray(v)) base[k] = v;
        else console.warn(`\u26A0\uFE0F  settings.${p}: list expected, default kept.`);
      } else if (typeof v === typeof cur) {
        base[k] = v;
      } else {
        console.warn(`\u26A0\uFE0F  settings.${p}: ${typeof cur} expected, default kept.`);
      }
    }
  }
  var REMOVED_SETTINGS = /* @__PURE__ */ new Set(["lineup.perfectSynergyWinPct"]);
  var FREE_KEYS = /* @__PURE__ */ new Set(["lineup.starterRoleWeights", "lineup.subRoleWeights", "roster.targetCounts", "recruitment.singletonTraitPositions"]);
  function resolveSettings(override) {
    const s = clone(DEFAULT_SETTINGS);
    merge(s, override, "", FREE_KEYS);
    sanitizeLiberoPhases(s);
    sanitizeSubstitutionOrder(s);
    sanitizeStarterRoleWeights(s);
    sanitizeSubRoleWeights(s);
    if (!(s.lineup.reserveObjectiveWeight < s.lineup.subObjectiveWeight && s.lineup.subObjectiveWeight < 1)) {
      console.warn(
        "\u26A0\uFE0F  settings.lineup: expected 0 < reserveObjectiveWeight < subObjectiveWeight < 1 (otherwise the bench may be preferred over the starters)."
      );
    }
    return s;
  }
  var STARTER_SLOTS = [
    "Setter",
    "Front Outside Hitter",
    "Back Outside Hitter",
    "Opposite",
    "Front Middle Blocker",
    "Back Middle Blocker",
    "Libero"
  ];
  var ROLES = ["setter", "outsideHitter", "middleBlocker", "oppositeHitter", "libero"];
  function sanitizeStarterRoleWeights(s) {
    const out = {};
    for (const [role, w] of Object.entries(s.lineup.starterRoleWeights)) {
      if (!ROLES.includes(role) || typeof w !== "number" || !(w > 0 && w <= 3)) {
        console.warn(`\u26A0\uFE0F  settings.lineup.starterRoleWeights.${role}: known role and number above 0 (at most 3) expected, ignored.`);
        continue;
      }
      out[role] = w;
      if (w <= s.lineup.subObjectiveWeight * (s.lineup.subRoleWeights[role] ?? 1)) {
        console.warn(`\u26A0\uFE0F  settings.lineup.starterRoleWeights.${role}: a starter weighs no more than their substitute.`);
      }
    }
    s.lineup.starterRoleWeights = out;
  }
  function sanitizeSubRoleWeights(s) {
    const out = {};
    for (const [role, w] of Object.entries(s.lineup.subRoleWeights)) {
      if (!ROLES.includes(role) || typeof w !== "number" || !(w >= 0 && w <= 1)) {
        console.warn(`\u26A0\uFE0F  settings.lineup.subRoleWeights.${role}: known role and number between 0 and 1 expected, ignored.`);
        continue;
      }
      out[role] = w;
      if (w * s.lineup.subObjectiveWeight <= s.lineup.reserveObjectiveWeight) {
        console.warn(`\u26A0\uFE0F  settings.lineup.subRoleWeights.${role}: the substitute weighs no more than an injury reserve.`);
      }
    }
    s.lineup.subRoleWeights = out;
  }
  function sanitizeSubstitutionOrder(s) {
    const out = [];
    for (const slot of s.lineup.substitutionOrder) {
      if (!STARTER_SLOTS.includes(slot)) {
        console.warn(`\u26A0\uFE0F  settings.lineup.substitutionOrder: unknown slot "${slot}", ignored (expected one of ${STARTER_SLOTS.join(", ")}).`);
      } else if (out.includes(slot)) {
        console.warn(`\u26A0\uFE0F  settings.lineup.substitutionOrder: "${slot}" listed twice, kept once.`);
      } else out.push(slot);
    }
    s.lineup.substitutionOrder = out;
  }
  function sanitizeLiberoPhases(s) {
    const l = s.libero;
    const clean = (key2) => {
      for (const x of l[key2]) {
        if (!ALL_TRAITS.includes(x)) console.warn(`\u26A0\uFE0F  settings.libero.${key2}: unknown trait "${x}", ignored.`);
      }
      return ALL_TRAITS.filter((x) => l[key2].includes(x));
    };
    const rec = clean("receptionOnlyTraits");
    const def = clean("defenseOnlyTraits");
    const both = rec.filter((x) => def.includes(x));
    for (const x of both) {
      console.warn(`\u26A0\uFE0F  settings.libero: "${x}" listed in receptionOnlyTraits and defenseOnlyTraits \u2014 counted in both phases.`);
    }
    l.receptionOnlyTraits = rec.filter((x) => !both.includes(x));
    l.defenseOnlyTraits = def.filter((x) => !both.includes(x));
  }
  function applySettings(s) {
    Object.assign(SETTINGS, clone(s));
    for (const fn of onSettingsChange) fn();
  }
  var onSettingsChange = [];

  var OFFENSIVE_HELP = "Offensive effect (attacks and serves, on a chance): hits the first opponent who touches the ball. A ball carries a single effect.";
  var EPIC_BALL_OFFENSIVE = ["Hex", "Doom", "Blind", "Thunder", "Poison", "Drain", "Silence", "Ice", "Burn", "Blast"];
  var EPIC_BALL = {
    id: "epicBall",
    name: "Epic Ball",
    traits: ["Heal", "Cleanse", "Revenge", "Martyr", "Empower", "Spread", "Reflect", ...EPIC_BALL_OFFENSIVE],
    frenchTraits: {
      "Soin": "Heal",
      "Purification": "Cleanse",
      "Vengeance": "Revenge",
      "Renforcement": "Empower",
      "Propagation": "Spread",
      "Reflet": "Reflect",
      "Mal\xE9fice": "Hex",
      "Fatalit\xE9": "Doom",
      "Aveuglement": "Blind",
      "Tonnerre": "Thunder",
      "Drainage": "Drain",
      "Glace": "Ice",
      "Br\xFBlure": "Burn",
      "Explosion": "Blast"
      // Poison, Silence and Martyr have the same name in French.
    },
    offensiveTraits: EPIC_BALL_OFFENSIVE,
    // Short summaries of the in-game texts (support traits whose exact effect is not
    // documented here only name their family).
    help: {
      Heal: "Support: on a good reception, the whole team (bench included) recovers energy. Energy is the players' life in Epic Ball.",
      Cleanse: "Support trait of the Epic Ball event.",
      Revenge: "Support trait of the Epic Ball event.",
      Martyr: "Support trait of the Epic Ball event: it triggers when its carrier is knocked out.",
      Empower: "The balls the player touches can carry two effects instead of one. Only one carrier on court adds an effect.",
      Spread: "The effects also reach the neighbours of the opponent who touches the ball.",
      Reflect: "Defensive trait of the Epic Ball event.",
      Hex: OFFENSIVE_HELP,
      Doom: OFFENSIVE_HELP,
      Blind: OFFENSIVE_HELP,
      Thunder: OFFENSIVE_HELP,
      Poison: OFFENSIVE_HELP,
      Drain: OFFENSIVE_HELP,
      Silence: OFFENSIVE_HELP,
      Ice: OFFENSIVE_HELP,
      Burn: OFFENSIVE_HELP,
      Blast: "Offensive effect of the Epic Ball event, tied to kills."
    }
  };
  var EVENTS = [EPIC_BALL];
  var EVENT_TRAITS = EVENTS.flatMap((e) => e.traits);
  var EVENT_TRAIT_ALIASES = Object.assign({}, ...EVENTS.map((e) => e.frenchTraits));
  function findEvent(id) {
    return EVENTS.find((e) => e.id === id);
  }
  function detectEvent(players) {
    return EVENTS.find((e) => players.some((p) => p.traits.some((t) => e.traits.includes(t)))) ?? null;
  }

  function maskLiberoConfig(libero, dropTraits) {
    return {
      statsWeights: { ...libero.statsWeights },
      traitBonuses: Object.fromEntries(
        Object.entries(libero.traitBonuses).filter(([t]) => !dropTraits.includes(t))
      ),
      signBonuses: { ...libero.signBonuses ?? {} }
    };
  }
  function deriveLiberoReception(libero) {
    return maskLiberoConfig(libero, SETTINGS.libero.defenseOnlyTraits);
  }
  function deriveLiberoDefense(libero) {
    return maskLiberoConfig(libero, SETTINGS.libero.receptionOnlyTraits);
  }
  var ROLE_NAMES = ["setter", "outsideHitter", "middleBlocker", "oppositeHitter", "libero"];
  var isObj2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
  function deepMerge(base, over) {
    if (!isObj2(base) || !isObj2(over)) return over === void 0 ? base : over;
    const out = { ...base };
    for (const [k, v] of Object.entries(over)) out[k] = deepMerge(base[k], v);
    return out;
  }
  function resolveEvent(params, players) {
    const mode = params.eventMode ?? "auto";
    if (mode === "none") return null;
    if (mode === "auto") return players ? detectEvent(players) : null;
    const event = findEvent(mode);
    if (!event) {
      console.warn(`\u26A0\uFE0F  eventMode "${mode}": unknown event (known: auto, none, ${EVENTS.map((e) => e.id).join(", ")}) \u2014 no event values applied.`);
    }
    return event ?? null;
  }
  var TRAIT_STACKS = [];
  function stackedTraitSum(bonuses) {
    let sum = 0;
    const grouped = /* @__PURE__ */ new Set();
    for (const g of TRAIT_STACKS) {
      const vals = bonuses.filter(([t]) => g.traits.includes(t)).map(([t, b]) => {
        grouped.add(t);
        return b;
      }).sort((a, b) => b - a);
      vals.forEach((b, i) => sum += i === 0 ? b : b * g.factor);
    }
    for (const [t, b] of bonuses) if (!grouped.has(t)) sum += b;
    return sum;
  }
  function applyEvent(params, event) {
    if (!event) {
      params.activeEvent = null;
      TRAIT_STACKS.length = 0;
      return;
    }
    const ep = params.events?.[event.id];
    if (!ep) {
      console.warn(`\u26A0\uFE0F  ${event.name} roster: no "events.${event.id}" values in params.json \u2014 the event traits count 0.`);
    }
    const tw = params.traitWeight ?? 1;
    const etw = ep?.traitWeight ?? 1;
    for (const role of ROLE_NAMES) {
      const cfg = params.roles[role];
      for (const t of Object.keys(cfg.traitBonuses)) cfg.traitBonuses[t] = Math.round(cfg.traitBonuses[t] * tw * 100) / 100;
      for (const [t, v] of Object.entries(ep?.roles?.[role]?.traitBonuses ?? {})) {
        if (!event.traits.includes(t)) {
          console.warn(`\u26A0\uFE0F  events.${event.id}.roles.${role}: "${t}" is not a trait of ${event.name} \u2014 ignored.`);
          continue;
        }
        if (typeof v === "number") cfg.traitBonuses[t] = Math.round(v * etw * 100) / 100;
      }
    }
    params.traitWeight = 1;
    if (ep?.settings) params.settings = deepMerge(params.settings ?? {}, ep.settings);
    const f = ep?.offensiveStackFactor ?? 1;
    const factor = typeof f === "number" && f >= 0 && f <= 1 ? f : 1;
    if (factor !== f) console.warn(`\u26A0\uFE0F  events.${event.id}.offensiveStackFactor: expected a number between 0 and 1 \u2014 1 used.`);
    params.activeEvent = { id: event.id, name: event.name, offensiveStackFactor: factor };
    TRAIT_STACKS.length = 0;
    if (factor < 1) TRAIT_STACKS.push({ traits: event.offensiveTraits, factor });
  }
  function normalizeParams(input, players) {
    if (typeof input !== "object" || input === null) {
      throw new Error("invalid params.json: JSON object expected.");
    }
    const params = JSON.parse(JSON.stringify(input));
    if (typeof params.roles !== "object" || params.roles === null) {
      throw new Error('invalid params.json: missing "roles" block.');
    }
    for (const role of ROLE_NAMES) {
      const cfg = params.roles[role];
      if (!cfg) throw new Error(`invalid params.json: role "${role}" missing from "roles".`);
      cfg.statsWeights ?? (cfg.statsWeights = {});
      cfg.traitBonuses ?? (cfg.traitBonuses = {});
      cfg.signBonuses ?? (cfg.signBonuses = {});
    }
    applyEvent(params, resolveEvent(params, players));
    const tw = params.traitWeight ?? 1;
    if (tw !== 1) {
      for (const config of Object.values(params.roles)) {
        for (const t of Object.keys(config.traitBonuses)) {
          config.traitBonuses[t] = Math.round(config.traitBonuses[t] * tw * 100) / 100;
        }
      }
    }
    if (params.equalTraitWeight && !params.activeEvent) equalizeTraits(params);
    if (Object.values(params.roles.setter.signBonuses ?? {}).some((v) => v !== 0)) {
      console.warn("\u26A0\uFE0F  roles.setter.signBonuses: the setter activates no sign effect \u2014 ignored (see connectionBonus).");
    }
    params.roles.setter.signBonuses = {};
    for (const role of ROLE_NAMES) {
      if (role !== "setter" && params.roles[role].connectionBonus) {
        console.warn(`\u26A0\uFE0F  roles.${role}.connectionBonus: setter only \u2014 ignored.`);
      }
      if (role !== "setter") delete params.roles[role].connectionBonus;
    }
    const sw = params.signWeight ?? 1;
    if (sw !== 1) {
      const scale = (v) => Math.round(v * sw * 100) / 100;
      for (const config of Object.values(params.roles)) {
        for (const s of Object.keys(config.signBonuses)) config.signBonuses[s] = scale(config.signBonuses[s]);
        if (config.connectionBonus) config.connectionBonus = scale(config.connectionBonus);
      }
    }
    const settings = resolveSettings(params.settings);
    params.settings = settings;
    applySettings(settings);
    return params;
  }
  function parseParams(text, players) {
    let raw;
    try {
      raw = JSON.parse(text);
    } catch (e) {
      throw new Error(`params.json: invalid JSON (${e.message}).`);
    }
    return normalizeParams(raw, players);
  }
  var MAX_TRAITS = 4;
  var REDUNDANT_TRAIT_GROUPS = [["Meteor Serve", "Float Serve"]];
  function nonRedundantBonuses(traitBonuses) {
    const grouped = /* @__PURE__ */ new Set();
    const out = [];
    for (const group of REDUNDANT_TRAIT_GROUPS) {
      const present = group.filter((t) => t in traitBonuses);
      if (present.length) {
        out.push(Math.max(...present.map((t) => traitBonuses[t] ?? 0)));
        for (const t of group) grouped.add(t);
      }
    }
    for (const g of TRAIT_STACKS) {
      const vals = Object.entries(traitBonuses).filter(([t]) => !grouped.has(t) && g.traits.includes(t)).map(([t, b]) => {
        grouped.add(t);
        return b;
      }).sort((a, b) => b - a);
      vals.forEach((b, i) => out.push(i === 0 ? b : b * g.factor));
    }
    for (const [t, b] of Object.entries(traitBonuses)) if (!grouped.has(t)) out.push(b);
    return out;
  }
  function bestTraitTotal(traitBonuses) {
    return nonRedundantBonuses(traitBonuses).sort((a, b) => b - a).slice(0, MAX_TRAITS).reduce((s, b) => s + b, 0);
  }
  function equalizeTraits(params) {
    const totals = ROLE_NAMES.map((r) => bestTraitTotal(params.roles[r].traitBonuses));
    const rated = totals.filter((t) => t > 0);
    const target = rated.reduce((s, t) => s + t, 0) / (rated.length || 1);
    ROLE_NAMES.forEach((role, i) => {
      if (totals[i] <= 0) return;
      const bonuses = params.roles[role].traitBonuses;
      for (const t of Object.keys(bonuses)) bonuses[t] *= target / totals[i];
    });
  }
  function idealScore(config) {
    const weightSum = Object.values(config.statsWeights).reduce((a, b) => a + b, 0) || 1;
    const statScore = Object.values(config.statsWeights).reduce(
      (sum, w) => sum + 99 * (w / weightSum),
      0
    );
    const traitScore = bestTraitTotal(config.traitBonuses);
    const signScore = Math.max(0, ...Object.values(config.signBonuses ?? {}));
    return statScore + traitScore + signScore;
  }

  var ALL_SIGNS = [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces"
  ];
  var SIGN_ALIASES = {
    "B\xE9lier": "Aries",
    "Taureau": "Taurus",
    "G\xE9meaux": "Gemini",
    "Cancer": "Cancer",
    "Lion": "Leo",
    "Vierge": "Virgo",
    "Balance": "Libra",
    "Scorpion": "Scorpio",
    "Sagittaire": "Sagittarius",
    "Capricorne": "Capricorn",
    "Verseau": "Aquarius",
    "Poissons": "Pisces"
  };
  var SIGN_LABELS_FR = Object.fromEntries(
    Object.entries(SIGN_ALIASES).map(([fr, en]) => [en, fr])
  );
  var MATRIX = [
    /* Aries       */
    [-1, 1, 0, -1, 1, -1, 0, 1, 1, -1, 1, -1],
    /* Taurus      */
    [-1, -1, -1, -1, 1, 1, 0, 0, 1, 1, -1, 1],
    /* Gemini      */
    [-1, 1, 1, -1, 1, 1, -1, -1, 0, 1, 0, -1],
    /* Cancer      */
    [1, 1, -1, -1, 1, 1, -1, -1, 1, 0, 0, -1],
    /* Leo         */
    [1, 0, 1, 1, -1, -1, 1, -1, -1, 1, 0, -1],
    /* Virgo       */
    [1, -1, 1, 0, 1, 1, -1, -1, -1, -1, 1, 0],
    /* Libra       */
    [0, 1, -1, 1, -1, -1, 1, 1, -1, 1, -1, 0],
    /* Scorpio     */
    [1, 0, -1, 1, -1, -1, 1, 1, 1, -1, -1, 0],
    /* Sagittarius */
    [-1, -1, 0, 1, -1, 1, 1, 1, -1, -1, 0, 1],
    /* Capricorn   */
    [-1, -1, 1, 0, -1, -1, 1, 0, 1, -1, 1, 1],
    /* Aquarius    */
    [-1, -1, 1, -1, 0, 1, 1, 1, -1, 1, -1, 0],
    /* Pisces      */
    [1, 1, 1, -1, -1, 0, -1, 1, -1, 0, 1, -1]
  ];
  var IDX = new Map(ALL_SIGNS.map((s, i) => [s, i]));
  var NO_SIGN = 12;
  function signIndex(sign) {
    return sign ? IDX.get(sign) : NO_SIGN;
  }
  var AFFINITY = new Int8Array(13 * 13);
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) AFFINITY[a * 13 + b] = MATRIX[a][b];
  function signAffinity(player, mate) {
    if (!player || !mate) return 0;
    return MATRIX[IDX.get(player)][IDX.get(mate)];
  }
  function chemistryOf(player, mates) {
    return mates.reduce((s, m) => s + signAffinity(player, m), 0);
  }
  var SIGN_ACTIVATION_THRESHOLD = 3;
  var SETTER_SYNERGY_THRESHOLD = 3;
  var LIBERO_SIGN_EFFECT = {
    Taurus: "energy",
    Leo: "energy",
    Scorpio: "energy",
    Aquarius: "energy",
    Gemini: "reflexes",
    Virgo: "reflexes",
    Sagittarius: "reflexes",
    Pisces: "reflexes",
    Aries: "takes the ball",
    Cancer: "takes the ball",
    Libra: "takes the ball",
    Capricorn: "takes the ball"
  };

  var LOWERCASE_STATS = new Set(ALL_STATS);
  var warnedUppercaseWeights = /* @__PURE__ */ new Set();
  function statOf(player, stat) {
    return player[stat] ?? 0;
  }
  function applyExclusivePairs(weights, player) {
    for (const [a, b] of EXCLUSIVE_STAT_PAIRS) {
      if ((weights[a] ?? 0) > 0 && (weights[b] ?? 0) > 0) {
        delete weights[statOf(player, a) >= statOf(player, b) ? b : a];
      }
    }
  }
  function weightedPowerMean(entries, player, p) {
    const weightSum = entries.reduce((a, [, w]) => a + w, 0) || 1;
    if (p === 1) {
      return entries.reduce((a, [s, w]) => a + statOf(player, s) * (w / weightSum), 0);
    }
    const acc = entries.reduce(
      (a, [s, w]) => a + w / weightSum * Math.pow(Math.max(statOf(player, s), 0), p),
      0
    );
    return Math.pow(acc, 1 / p);
  }
  function computeRawScores(player, config) {
    let statScore = 0;
    const lowerEntries = Object.entries(config.statsWeights).filter(
      ([stat]) => LOWERCASE_STATS.has(stat)
    );
    for (const [stat, w] of Object.entries(config.statsWeights)) {
      if (!LOWERCASE_STATS.has(stat) && w > 0 && !warnedUppercaseWeights.has(stat)) {
        warnedUppercaseWeights.add(stat);
        console.warn(
          `\u26A0\uFE0F  statsWeights["${stat}"]=${w} ignored: the score only uses the lowercase sub-stats (the "${stat}" composite is already covered by its sub-stats).`
        );
      }
    }
    const weights = Object.fromEntries(lowerEntries);
    applyExclusivePairs(weights, player);
    const kept = Object.entries(weights);
    statScore = weightedPowerMean(kept, player, SETTINGS.balanceExponent);
    let traitScore = 0;
    const suppressed = /* @__PURE__ */ new Set();
    for (const group of REDUNDANT_TRAIT_GROUPS) {
      const owned = group.filter((t) => player.traits.includes(t));
      if (owned.length > 1) {
        const best = owned.reduce((a, b) => (config.traitBonuses[b] ?? 0) > (config.traitBonuses[a] ?? 0) ? b : a);
        for (const t of owned) if (t !== best) suppressed.add(t);
      }
    }
    traitScore = stackedTraitSum(Object.entries(config.traitBonuses).filter(([trait]) => player.traits.includes(trait) && !suppressed.has(trait)));
    const signScore = player.sign ? config.signBonuses?.[player.sign] ?? 0 : 0;
    return { statScore, traitScore, signScore };
  }
  function scorePlayer(player, config) {
    const { statScore, traitScore, signScore } = computeRawScores(player, config);
    const rawTotal = statScore + traitScore + signScore;
    const ideal = idealScore(config) || 1;
    const normalizedScore = rawTotal / ideal * 99;
    return {
      player,
      score: normalizedScore,
      statScore: statScore / ideal * 99,
      traitScore: traitScore / ideal * 99,
      signScore: signScore / ideal * 99,
      connectionScore: (config.connectionBonus ?? 0) / ideal * 99
    };
  }

  var params_default = {
    _comment: "World Aces roster analyst parameters \u2014 generated by the web editor. statsWeights: 0-10 per sub-stat (normalised, only ratios matter). traitBonuses / signBonuses: points added to the 0-99 stat score (a sign bonus only counts when the sign effect is active). setter.connectionBonus: points per attacker connected with the setter. traitWeight multiplies every traitBonus, signWeight every signBonus and the connectionBonus. settings: thresholds of the analysis.",
    traitWeight: 0.75,
    equalTraitWeight: true,
    signWeight: 0.25,
    settings: {
      balanceExponent: 0.5,
      lineup: {
        subObjectiveWeight: 0.6,
        subRoleWeights: { setter: 0.5, middleBlocker: 0.5, libero: 0.25 },
        starterRoleWeights: { setter: 1.2, outsideHitter: 1.1, middleBlocker: 0.7, oppositeHitter: 1.1, libero: 1.2 },
        reserveObjectiveWeight: 0.1,
        signSynergy: true,
        synergyTimeLimitSec: 300,
        substitutionOrder: [
          "Back Outside Hitter",
          "Front Outside Hitter",
          "Front Middle Blocker",
          "Back Middle Blocker",
          "Opposite"
        ]
      },
      availability: {
        declineExceptionalMinGain: 5
      },
      academy: {
        maxAge: 20
      },
      libero: {
        subMinDelta: 5,
        receptionOnlyTraits: [
          "Guardian"
        ],
        defenseOnlyTraits: [
          "Defensive Specialist",
          "Last Resort"
        ]
      },
      roster: {
        target: 32,
        targetCounts: {
          outsideHitter: 9,
          middleBlocker: 8,
          setter: 5,
          oppositeHitter: 5,
          libero: 5
        }
      },
      recruitment: {
        singletonTraits: [
          "Master Mind",
          "Tenacious",
          "True Leader"
        ],
        singletonPriorityBonus: 1.3,
        singletonTraitPositions: {
          "Master Mind": [
            "libero",
            "setter"
          ]
        }
      }
    },
    roles: {
      setter: {
        statsWeights: {
          setting: 10,
          serve: 7,
          spike: 0,
          quick: 9,
          power: 5,
          awareness: 7,
          attack: 6,
          "back attack": 0,
          reception: 4,
          overhand: 10,
          bump: 6,
          block: 6,
          "read block": 6,
          "commit block": 4,
          focus: 7,
          defense: 7,
          stamina: 6,
          reflex: 5
        },
        traitBonuses: {
          "Master Mind": 14,
          "Moving Wall": 0,
          Guardian: 0,
          Vigorous: 0,
          "Surprise Attack": 6,
          Marksman: 4,
          "Meteor Serve": 4,
          "Defensive Specialist": 4,
          "Float Serve": 5,
          "Quick Learner": 10,
          "Momentum Addict": 0,
          Loudmouth: 0,
          "True Leader": 4,
          Overachiever: 0,
          Crafty: 0,
          Tenacious: 3,
          Hunter: 4,
          "Last Resort": 0
        },
        signBonuses: {},
        connectionBonus: 6
      },
      outsideHitter: {
        statsWeights: {
          setting: 0,
          serve: 7,
          spike: 9,
          quick: 8,
          power: 7,
          awareness: 9,
          attack: 9,
          "back attack": 7,
          reception: 10,
          overhand: 7,
          bump: 10,
          block: 7,
          "read block": 7,
          "commit block": 4,
          focus: 9,
          defense: 8,
          stamina: 8,
          reflex: 9
        },
        traitBonuses: {
          "Master Mind": 7,
          "Moving Wall": 5,
          Guardian: 8,
          Vigorous: 9,
          "Surprise Attack": 5,
          Marksman: 8,
          "Meteor Serve": 5,
          "Defensive Specialist": 8,
          "Float Serve": 5,
          "Quick Learner": 6,
          "Momentum Addict": 3,
          Loudmouth: 4,
          "True Leader": 2,
          Overachiever: 4,
          Crafty: 5,
          Tenacious: 3,
          Hunter: 6,
          "Last Resort": 0
        },
        signBonuses: {
          Aries: 4,
          Taurus: 5,
          Gemini: 5,
          Cancer: 8,
          Leo: 4,
          Virgo: 3,
          Libra: 6.5,
          Scorpio: 2,
          Sagittarius: 8,
          Capricorn: 9,
          Aquarius: 5,
          Pisces: 10
        }
      },
      middleBlocker: {
        statsWeights: {
          setting: 0,
          serve: 5,
          spike: 6,
          quick: 7.5,
          power: 4.5,
          awareness: 6,
          attack: 5.25,
          "back attack": 0,
          reception: 0,
          overhand: 2,
          bump: 2,
          block: 10,
          "read block": 10,
          "commit block": 7,
          focus: 8,
          defense: 6,
          stamina: 8,
          reflex: 7
        },
        traitBonuses: {
          "Master Mind": 0,
          "Moving Wall": 10,
          Guardian: 0,
          Vigorous: 8,
          "Surprise Attack": 7,
          Marksman: 8,
          "Meteor Serve": 4,
          "Defensive Specialist": 9,
          "Float Serve": 3,
          "Quick Learner": 0,
          "Momentum Addict": 4,
          Loudmouth: 7,
          "True Leader": 2,
          Overachiever: 4,
          Crafty: 5,
          Tenacious: 3,
          Hunter: 5,
          "Last Resort": 0
        },
        signBonuses: {
          Aries: 4,
          Taurus: 10,
          Gemini: 8,
          Cancer: 0,
          Leo: 7,
          Virgo: 3,
          Libra: 5,
          Scorpio: 4,
          Sagittarius: 8,
          Capricorn: 8,
          Aquarius: 6,
          Pisces: 10
        }
      },
      oppositeHitter: {
        statsWeights: {
          setting: 3,
          serve: 7,
          spike: 10,
          quick: 10,
          power: 8,
          awareness: 10,
          attack: 10,
          "back attack": 8,
          reception: 3,
          overhand: 3,
          bump: 3,
          block: 8,
          "read block": 8,
          "commit block": 4,
          focus: 8,
          defense: 4,
          stamina: 7,
          reflex: 6
        },
        traitBonuses: {
          "Master Mind": 0,
          "Moving Wall": 4,
          Guardian: 0,
          Vigorous: 10,
          "Surprise Attack": 10,
          Marksman: 10,
          "Meteor Serve": 5,
          "Defensive Specialist": 6,
          "Float Serve": 5,
          "Quick Learner": 0,
          "Momentum Addict": 4,
          Loudmouth: 7,
          "True Leader": 2,
          Overachiever: 4,
          Crafty: 5,
          Tenacious: 3,
          Hunter: 5,
          "Last Resort": 0
        },
        signBonuses: {
          Aries: 8,
          Taurus: 3,
          Gemini: 8,
          Cancer: 2,
          Leo: 4,
          Virgo: 3,
          Libra: 6,
          Scorpio: 4,
          Sagittarius: 9,
          Capricorn: 10,
          Aquarius: 6,
          Pisces: 10
        }
      },
      libero: {
        statsWeights: {
          setting: 8,
          serve: 0,
          spike: 0,
          quick: 0,
          power: 0,
          awareness: 0,
          attack: 0,
          "back attack": 0,
          reception: 10,
          overhand: 5,
          bump: 10,
          block: 0,
          "read block": 0,
          "commit block": 0,
          focus: 9,
          defense: 10,
          stamina: 6,
          reflex: 9
        },
        traitBonuses: {
          "Master Mind": 7,
          "Moving Wall": 0,
          Guardian: 10,
          Vigorous: 0,
          "Surprise Attack": 0,
          Marksman: 0,
          "Meteor Serve": 0,
          "Defensive Specialist": 9,
          "Float Serve": 0,
          "Quick Learner": 9,
          "Momentum Addict": 0,
          Loudmouth: 0,
          "True Leader": 5,
          Overachiever: 4,
          Crafty: 0,
          Tenacious: 3,
          Hunter: 0,
          "Last Resort": 14
        },
        signBonuses: {
          Aries: 6,
          Taurus: 8,
          Gemini: 10,
          Cancer: 6,
          Leo: 8,
          Virgo: 10,
          Libra: 6,
          Scorpio: 8,
          Sagittarius: 10,
          Capricorn: 6,
          Aquarius: 8,
          Pisces: 10
        }
      }
    }
  };

  var params_boss_battle_default = {
    _comment: "Surcouche de params.json pour l'event Boss Battle (12/2026) : tous les matchs contre Perficere (14 joueurs parfaits). Points PAR SET : 5 gagn\xE9, 3 perdu de 2 points ou moins, 2 \xE0 20 points, 1 \xE0 10 points => \xE9quipe r\xE9guli\xE8re plut\xF4t que coups d'\xE9clat. Fusionn\xE9e par src/event-params.ts. L'event n'a pas de trait propre : d\xE9tection par les raret\xE9s (detectRarities). traitBonuses en points EFFECTIFS (traitWeight 1 ; les traits absents d'ici gardent leur valeur effective de params.json). Valeurs NON MESUR\xC9ES, d\xE9duites des descriptions du jeu (cf. CLAUDE.md, section Boss Battle). uniqueTraits : un seul porteur compte parmi les 7 titulaires. draft.packRarities : raret\xE9 des 15 s\xE9lections (1re de chaque poste Mythic, les autres Legendary : constat de Richard, \xE0 confirmer ; pick libre suppos\xE9 Mythic, \xAB 6 decent starters \xBB = 5 + 1). draft.rarityLevels : niveau moyen de note par raret\xE9, relatif (\xE9cart mesur\xE9 sur 3 000 joueurs de nos captures : Mythic 67, Legendary 51), corrig\xE9 par les joueurs vus pendant le draft.",
    event: "Boss Battle",
    detectTraits: [],
    detectRarities: ["MYTHIC", "LEGENDARY"],
    traitWeight: 1,
    uniqueTraits: ["Tenacious", "True Leader"],
    draft: {
      packRarities: [
        "MYTHIC",
        "LEGENDARY",
        "MYTHIC",
        "LEGENDARY",
        "LEGENDARY",
        "LEGENDARY",
        "MYTHIC",
        "LEGENDARY",
        "LEGENDARY",
        "LEGENDARY",
        "MYTHIC",
        "LEGENDARY",
        "MYTHIC",
        "LEGENDARY",
        "MYTHIC"
      ],
      rarityLevels: { MYTHIC: 0, LEGENDARY: -16 }
    },
    roles: {
      setter: {
        traitBonuses: { Overachiever: 2, Tenacious: 6, "True Leader": 5, Marksman: 1.5 }
      },
      outsideHitter: {
        statsWeights: { stamina: 10 },
        traitBonuses: { Overachiever: 7, Tenacious: 6, "True Leader": 4, Marksman: 4, "Momentum Addict": 0, Loudmouth: 2, Crafty: 2 }
      },
      middleBlocker: {
        statsWeights: { spike: 5, quick: 6, power: 4, attack: 4 },
        traitBonuses: { Overachiever: 6, Tenacious: 6, "True Leader": 4, Marksman: 4, "Momentum Addict": 0, Loudmouth: 4, Crafty: 2 }
      },
      oppositeHitter: {
        traitBonuses: { Overachiever: 4, Tenacious: 6, "True Leader": 4, Marksman: 5, "Momentum Addict": 0, Loudmouth: 4, Crafty: 2 }
      },
      libero: {
        statsWeights: { stamina: 8 },
        traitBonuses: { Overachiever: 8, Tenacious: 6, "True Leader": 5, "Last Resort": 12 }
      }
    },
    plan: {
      compositionTraitBonuses: {
        setter: { Tenacious: 2, "True Leader": 3 },
        outsideHitter: { Tenacious: 2, "True Leader": 2 },
        middleBlocker: { Tenacious: 2, "True Leader": 2 },
        oppositeHitter: { Tenacious: 2, "True Leader": 2 },
        libero: { Tenacious: 2, "True Leader": 3 }
      }
    }
  };

  var params_epic_ball_default = {
    _comment: "Surcouche de params.json pour l'event Epic Ball (12/2026), fusionn\xE9e par src/event-params.ts quand un joueur porte un trait de detectTraits ou de aliases (noms fran\xE7ais du jeu, 10/12/2026 ; Poison, Silence et Martyr sont identiques) (draft, plan de lineup). traitBonuses en points EFFECTIFS (traitWeight 1 ; les traits normaux de params.json gardent leur valeur effective). Valeurs NON MESUR\xC9ES (d\xE9duites des descriptions du jeu, cf. CLAUDE.md, section Epic Ball), sauf l'ordre des sorts offensifs revu le 21/12/2026 sur la finale FVC-SSI (Poison, Thunder > Blind, Drain > Hex, Doom > Silence, Ice > Burn, Blast). offensiveTraits : un ballon ne porte qu'un effet (si plusieurs se d\xE9clenchent, un seul est tir\xE9 au sort) => sur un m\xEAme joueur, le meilleur compte en entier, les suivants \xD7 offensiveStackFactor. uniqueTraits : un seul compte parmi les 7 titulaires (Empower : plusieurs porteurs n'ajoutent pas d'effet). plan : r\xE9glages du plan de lineup (src/lineup-plan) pour cet event.",
    event: "Epic Ball",
    detectTraits: ["Cleanse", "Heal", "Revenge", "Empower", "Spread", "Burn", "Poison", "Blind", "Silence", "Ice", "Thunder", "Doom", "Hex", "Blast", "Drain", "Reflect", "Martyr"],
    aliases: {
      Purification: "Cleanse",
      Soin: "Heal",
      Vengeance: "Revenge",
      Renforcement: "Empower",
      Propagation: "Spread",
      Br\u00FBlure: "Burn",
      Aveuglement: "Blind",
      Glace: "Ice",
      Tonnerre: "Thunder",
      Fatalit\u00E9: "Doom",
      Mal\u00E9fice: "Hex",
      Explosion: "Blast",
      Drainage: "Drain",
      Reflet: "Reflect"
    },
    traitWeight: 1,
    offensiveTraits: ["Hex", "Doom", "Blind", "Thunder", "Poison", "Drain", "Silence", "Ice", "Burn", "Blast"],
    offensiveStackFactor: 0.6,
    uniqueTraits: ["Empower"],
    benchTraitBonuses: { outsideHitter: { Martyr: 7 }, libero: { Martyr: 7 } },
    settings: {
      lineup: { subObjectiveWeight: 0.8, subRoleWeights: { setter: 1, middleBlocker: 1, libero: 1 }, starterRoleWeights: { setter: 1, outsideHitter: 1, middleBlocker: 1, oppositeHitter: 1, libero: 1 } }
    },
    roles: {
      setter: {
        traitBonuses: {
          Empower: 12,
          Spread: 10,
          Revenge: 4,
          Martyr: 4,
          Heal: 3,
          Cleanse: 3,
          Reflect: 2,
          Poison: 3,
          Thunder: 3,
          Blind: 3,
          Drain: 2,
          Hex: 2,
          Doom: 2,
          Silence: 2,
          Ice: 2,
          Burn: 1,
          Blast: 1
        }
      },
      outsideHitter: {
        traitBonuses: {
          Heal: 11,
          Cleanse: 6,
          Revenge: 6,
          Martyr: 5,
          Empower: 4,
          Reflect: 3,
          Spread: 1,
          Poison: 8,
          Thunder: 8,
          Blind: 7,
          Drain: 7,
          Hex: 6,
          Doom: 6,
          Silence: 5,
          Ice: 5,
          Burn: 4,
          Blast: 4
        }
      },
      middleBlocker: {
        traitBonuses: {
          Reflect: 7,
          Martyr: 4,
          Revenge: 3,
          Heal: 2,
          Cleanse: 2,
          Empower: 1,
          Spread: 1,
          Poison: 6,
          Thunder: 6,
          Blind: 5,
          Drain: 5,
          Hex: 4,
          Doom: 4,
          Silence: 4,
          Ice: 4,
          Burn: 3,
          Blast: 3
        }
      },
      oppositeHitter: {
        traitBonuses: {
          Reflect: 5,
          Revenge: 5,
          Martyr: 4,
          Heal: 3,
          Cleanse: 3,
          Empower: 1,
          Spread: 1,
          Poison: 9,
          Thunder: 9,
          Blind: 8,
          Drain: 8,
          Hex: 7,
          Doom: 7,
          Silence: 6,
          Ice: 6,
          Burn: 5,
          Blast: 5
        }
      },
      libero: {
        traitBonuses: {
          Heal: 16,
          Cleanse: 9,
          Revenge: 8,
          Martyr: 5,
          Empower: 5,
          Spread: 2,
          Reflect: 0,
          Hex: 1,
          Doom: 1,
          Blind: 1,
          Thunder: 1,
          Poison: 1,
          Drain: 1,
          Silence: 1,
          Ice: 1,
          Burn: 1,
          Blast: 0
        }
      }
    },
    plan: {
      band: "EXHAUSTED",
      liberoBand: "TIRED",
      liberoKeepTraits: ["Heal"],
      liberoKeepBand: "EXHAUSTED",
      attackTraitBonus: { Poison: 6, Thunder: 6, Blind: 5, Drain: 5, Hex: 4, Doom: 4, Silence: 4, Ice: 3, Burn: 3, Blast: 3 },
      mbMidTraitMin: 8,
      subBack: false,
      compositionTraitBonuses: { setter: { Martyr: 0 }, middleBlocker: { Martyr: 0 }, oppositeHitter: { Martyr: 0 } }
    }
  };

  function waDock(id, title2, order) {
    const HOST = "wa-dock", POS = "wa-dock:pos";
    let host = document.getElementById(HOST);
    if (!host) {
      host = document.createElement("div");
      host.id = HOST;
      host.style.cssText = "all:initial;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483646";
      const css = document.createElement("style");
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
      const bar = mk("div", "bar"), tab = mk("button", "tab", "WA"), badge = mk("span", "badge");
      const peek = mk("button", "peek"), toast = mk("button", "toast");
      const sheet = mk("div", "sheet"), head = mk("div", "head"), close = mk("button", "close", "\u2715");
      const list = mk("div", "sections");
      tab.title = "Outils WorldAces (glisser pour d\xE9placer)";
      tab.setAttribute("aria-label", "Outils WorldAces");
      close.setAttribute("aria-label", "Fermer");
      toast.hidden = true;
      tab.append(badge);
      bar.append(tab, peek, toast);
      head.append(mk("span", "", "Outils WorldAces"), close);
      sheet.append(head, list);
      host.attachShadow({ mode: "open" }).append(css, sheet, bar);
      let pos = { side: "right", y: 0.42 };
      try {
        const p = JSON.parse(localStorage.getItem(POS) || "null");
        if (p && (p.side === "left" || p.side === "right") && p.y >= 0 && p.y <= 1) pos = { side: p.side, y: p.y };
      } catch (e) {
      }
      const h = host;
      let toastTimer;
      const isOpen = () => h.hasAttribute("data-open");
      const setOpen = (on) => {
        if (on) h.setAttribute("data-open", "");
        else h.removeAttribute("data-open");
      };
      const place = () => {
        bar.className = "bar " + pos.side;
        bar.style.top = 100 * pos.y + "%";
        sheet.className = "sheet " + pos.side;
      };
      const update = () => {
        const shown = [...list.children].filter((s) => !s.hidden);
        const first = (k) => shown.map((s) => s.getAttribute(k)).find(Boolean) || "";
        const on = isOpen() && shown.length > 0;
        tab.hidden = !shown.length;
        tab.classList.toggle("on", on);
        tab.setAttribute("aria-expanded", String(on));
        sheet.hidden = !on;
        if (on) toast.hidden = true;
        badge.textContent = first("data-badge");
        badge.hidden = !badge.textContent;
        peek.textContent = first("data-peek");
        peek.hidden = on || !toast.hidden || !peek.textContent;
      };
      const showToast = (text) => {
        if (!text || !sheet.hidden) return;
        toast.textContent = text;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.hidden = true;
          update();
        }, 6e3);
      };
      let drag = null, moved = false;
      tab.addEventListener("pointerdown", (e) => {
        drag = { x: e.clientX, y: e.clientY };
        moved = false;
        try {
          tab.setPointerCapture(e.pointerId);
        } catch (err) {
        }
      });
      tab.addEventListener("pointermove", (e) => {
        if (!drag || !moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        moved = true;
        pos = { side: e.clientX < innerWidth / 2 ? "left" : "right", y: Math.min(0.95, Math.max(0.05, e.clientY / innerHeight)) };
        place();
      });
      const drop = () => {
        if (drag && moved) try {
          localStorage.setItem(POS, JSON.stringify(pos));
        } catch (e) {
        }
        drag = null;
      };
      tab.addEventListener("pointerup", drop);
      tab.addEventListener("pointercancel", drop);
      tab.addEventListener("click", () => {
        if (moved) {
          moved = false;
          return;
        }
        setOpen(!isOpen());
      });
      peek.addEventListener("click", () => setOpen(true));
      toast.addEventListener("click", () => {
        toast.hidden = true;
        setOpen(true);
        update();
      });
      close.addEventListener("click", () => setOpen(false));
      document.addEventListener("click", (e) => {
        if (e.isTrusted && isOpen() && !e.composedPath().includes(h)) setOpen(false);
      }, true);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setOpen(false);
      });
      let path = location.pathname;
      setInterval(() => {
        if (location.pathname !== path) {
          path = location.pathname;
          setOpen(false);
        }
      }, 500);
      new MutationObserver((muts) => {
        update();
        for (const m of muts) if (m.attributeName === "data-toast") showToast((m.target.getAttribute("data-toast") || "").replace(/^\d+\|/, ""));
        update();
      }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "data-peek", "data-badge", "data-toast"] });
      new MutationObserver(update).observe(h, { attributes: true, attributeFilter: ["data-open"] });
      place();
      update();
      document.body.append(h);
    }
    const root = host, sections = root.shadowRoot.querySelector(".sections");
    const section = document.createElement("section");
    section.hidden = true;
    section.dataset.id = id;
    section.dataset.order = String(order);
    const h3 = document.createElement("h3");
    h3.textContent = title2;
    const body = document.createElement("div");
    section.append(h3, body);
    sections.insertBefore(section, [...sections.children].find((s) => Number(s.dataset.order) > order) || null);
    const attr = (k, v) => {
      if ((section.getAttribute(k) || "") !== v) {
        if (v) section.setAttribute(k, v);
        else section.removeAttribute(k);
      }
    };
    return {
      body,
      show(on) {
        if (section.hidden === !!on) section.hidden = !on;
      },
      /** Texte court visible à côté de la languette, panneau fermé ('' = rien). */
      peek(text) {
        attr("data-peek", text || "");
      },
      /** Petit nombre sur la languette ('' = rien). */
      badge(text) {
        attr("data-badge", text || "");
      },
      /** Message de quelques secondes, seulement si le panneau est fermé. */
      toast(text) {
        section.setAttribute("data-toast", Date.now() + "|" + text);
      },
      close() {
        root.removeAttribute("data-open");
      }
    };
  }

  var ROLES2 = ["setter", "outsideHitter", "middleBlocker", "oppositeHitter", "libero"];
  var ROLE_SHORT = { setter: "S", outsideHitter: "OH", middleBlocker: "MB", oppositeHitter: "OP", libero: "L" };
  var ROLE_LABEL = {
    setter: "Passeur",
    outsideHitter: "Outside Hitter",
    middleBlocker: "Middle Blocker",
    oppositeHitter: "Opposite",
    libero: "Lib\xE9ro"
  };
  var DRAFT_ORDER = [
    "setter",
    "setter",
    "outsideHitter",
    "outsideHitter",
    "outsideHitter",
    "outsideHitter",
    "middleBlocker",
    "middleBlocker",
    "middleBlocker",
    "middleBlocker",
    "oppositeHitter",
    "oppositeHitter",
    "libero",
    "libero",
    null
  ];
  var SLOT_ROLE = [0, 1, 1, 2, 2, 3, 4];
  var SLOT_LABEL = ["S", "OH", "OH", "MB", "MB", "OP", "L"];
  var NO_SIGN2 = 12;
  var DEFAULT_DECIDE = { rollouts: 400, seed: 20261116, defaultSpread: 4, multiRole: true };
  var GAME_ROLE = {
    SETTER: "setter",
    OUTSIDE_HITTER: "outsideHitter",
    MIDDLE_BLOCKER: "middleBlocker",
    OPPOSITE_HITTER: "oppositeHitter",
    OPPOSITE: "oppositeHitter",
    LIBERO: "libero"
  };
  var STAT_KEY = {
    backAttack: "back attack",
    back_attack: "back attack",
    read: "read block",
    readBlock: "read block",
    read_block: "read block",
    commit: "commit block",
    commitBlock: "commit block",
    commit_block: "commit block"
  };
  var OVERACHIEVER_RARITIES = /* @__PURE__ */ new Set(["COMMON", "RARE", "LEGENDARY", "MYTHIC"]);
  var key = (s) => String(s ?? "").trim().toUpperCase().replace(/[\s-]+/g, "_");
  var title = (s) => key(s).split("_").filter(Boolean).map((w) => w[0] + w.slice(1).toLowerCase()).join(" ");
  var toRole = (s) => GAME_ROLE[key(s)] ?? (ROLES2.includes(s) ? s : null);
  function toPlayer(p) {
    const name = typeof p.name === "string" ? p.name : [p.name?.first, p.name?.last].filter(Boolean).join(" ");
    const stats = {};
    for (const [k, v] of Object.entries(p.stats ?? {})) if (typeof v === "number") stats[STAT_KEY[k] ?? k] = v;
    const rarity = p.rarity ? key(p.rarity) : void 0;
    let traits = (p.traits ?? []).map((t) => title(String(t)));
    if (rarity && !OVERACHIEVER_RARITIES.has(rarity)) traits = traits.filter((t) => t !== "Overachiever");
    return {
      name: name || "?",
      roles: (p.roles ?? []).map(toRole).filter((r) => !!r),
      traits,
      sign: p.sign ? title(String(p.sign)) : null,
      age: p.age,
      rarity,
      stats
    };
  }
  function parseDraft(text) {
    let raw;
    const t = text.replace(/^﻿/, "").trim();
    try {
      raw = JSON.parse(t);
    } catch {
      const lines = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const json = (l) => {
        try {
          return JSON.parse(l);
        } catch {
          throw new Error(`ligne illisible : ${l.slice(0, 60)}\u2026`);
        }
      };
      raw = { choices: [], squad: [] };
      let into = null;
      for (const l of lines) {
        if (/^choices\s*:/i.test(l)) into = "choices";
        else if (/^squad\s*:/i.test(l)) into = "squad";
        else if (!l.startsWith("{")) continue;
        else if (into) raw[into].push(json(l));
        else Object.assign(raw, json(l));
      }
    }
    if (!raw || typeof raw !== "object") throw new Error("JSON du draft attendu.");
    const pack = raw.openPack ?? raw;
    const choices = (pack.choices ?? []).map(toPlayer);
    if (!choices.length) throw new Error("aucun joueur propos\xE9 dans ce JSON (paquet pas encore ouvert ?).");
    return {
      role: toRole(pack.role),
      choices,
      squad: (raw.squad ?? []).map(toPlayer),
      total: typeof raw.total === "number" ? raw.total : DRAFT_ORDER.length
    };
  }
  var chemScratch = new Int32Array(7);
  var signScratch = new Int32Array(7);
  function chemValue(units, pick, ctx, out) {
    const s = signScratch;
    const aff = ctx.aff;
    for (let i = 0; i < 7; i++) s[i] = pick[i] < 0 ? NO_SIGN2 : units[pick[i]].sign;
    for (let i = 0; i < 7; i++) {
      const row = s[i] * 13;
      chemScratch[i] = aff[row + s[0]] + aff[row + s[1]] + aff[row + s[2]] + aff[row + s[3]] + aff[row + s[4]] + aff[row + s[5]] + aff[row + s[6]] - aff[row + s[i]];
    }
    let v = 0;
    for (let i = 1; i < 7; i++) {
      if (pick[i] < 0) continue;
      const active = s[i] !== NO_SIGN2 && chemScratch[i] >= ctx.activation;
      if (!active) v -= units[pick[i]].elig[SLOT_ROLE[i]].signScore;
      const connected = i < 6 && pick[0] >= 0 && s[0] !== NO_SIGN2 && s[i] !== NO_SIGN2 && chemScratch[0] + chemScratch[i] >= ctx.synergy;
      if (connected) v += ctx.conn;
      if (out) {
        out.active[i] = active;
        out.connected[i] = connected;
      }
    }
    if (out) out.chem = Array.from(chemScratch);
    for (let k = 0; k < ctx.nUniq; k++) {
      let sum = 0, max = 0;
      for (let i = 0; i < 7; i++) {
        if (pick[i] < 0) continue;
        const x = units[pick[i]].uniq?.[SLOT_ROLE[i]]?.[k] ?? 0;
        sum += x;
        if (x > max) max = x;
      }
      v -= sum - max;
    }
    return v;
  }
  function evalTeam(units, ctx, multi, detail = false) {
    const lists = ROLES2.map((_, r) => units.map((u, i) => (multi ? u.elig[r] : u.role === r && u.elig[r]) ? i : -1).filter((i) => i >= 0).sort((a2, b) => units[b].elig[r].score - units[a2].elig[r].score));
    const pick = new Array(7).fill(-1);
    let best = -Infinity;
    let bestPick = pick.slice();
    const rec = (slot, mask2, sum) => {
      if (slot === 7) {
        const v = sum + chemValue(units, pick, ctx);
        if (v > best) {
          best = v;
          bestPick = pick.slice();
        }
        return;
      }
      const r = SLOT_ROLE[slot];
      const list = lists[r];
      let start2 = 0;
      if (slot > 0 && SLOT_ROLE[slot - 1] === r) {
        if (pick[slot - 1] < 0) {
          pick[slot] = -1;
          rec(slot + 1, mask2, sum);
          return;
        }
        start2 = list.indexOf(pick[slot - 1]) + 1;
      }
      let any = false;
      for (let i = start2; i < list.length; i++) {
        const u = list[i];
        if (mask2 & 1 << u) continue;
        any = true;
        pick[slot] = u;
        rec(slot + 1, mask2 | 1 << u, sum + units[u].elig[r].score);
      }
      if (!any) {
        pick[slot] = -1;
        rec(slot + 1, mask2, sum);
      }
    };
    rec(0, 0, 0);
    const res = { value: best, starters: bestPick, subs: new Array(7).fill(-1), chem: [], active: [], connected: [] };
    const base = chemValue(units, bestPick, ctx, detail ? res : void 0);
    let mask = 0;
    for (const u of bestPick) if (u >= 0) mask |= 1 << u;
    const swapped = bestPick.slice();
    const options = bestPick.map((st, slot) => {
      if (st < 0) return [];
      const r = SLOT_ROLE[slot];
      const o = lists[r].filter((u) => !(mask & 1 << u)).map((u) => {
        swapped[slot] = u;
        const e = units[u].elig[r];
        return { u, v: ctx.lambda * (e.score + chemValue(units, swapped, ctx) - base) + (e.bench ?? 0) };
      });
      swapped[slot] = st;
      return o.sort((x, y) => y.v - x.v);
    });
    if (!multi) {
      options.forEach((o, slot) => {
        const x = o.find((y) => !(mask & 1 << y.u));
        if (x) {
          mask |= 1 << x.u;
          res.subs[slot] = x.u;
          res.value += x.v;
        }
      });
      return res;
    }
    const memo = /* @__PURE__ */ new Map();
    const assign = (slot, used) => {
      if (slot === 7) return { v: 0, subs: [] };
      const k = slot * 2 ** 20 + used;
      const hit = memo.get(k);
      if (hit) return hit;
      const skip = assign(slot + 1, used);
      let bestA = { v: skip.v, subs: [-1, ...skip.subs] };
      for (const x of options[slot]) {
        if (used & 1 << x.u) continue;
        const rest = assign(slot + 1, used | 1 << x.u);
        if (x.v + rest.v > bestA.v) bestA = { v: x.v + rest.v, subs: [x.u, ...rest.subs] };
      }
      memo.set(k, bestA);
      return bestA;
    };
    const a = assign(0, 0);
    res.subs = a.subs;
    res.value += a.v;
    return res;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var STARTERS = [1, 2, 2, 1, 1];
  var POLICY_AFFINITY = 1;
  var POLICY_SIGN = 0.5;
  var MIN_ROLLOUTS = 40;
  var LEVEL_PRIOR = 4;
  function provisional(team) {
    const out = [];
    for (let r = 0; r < ROLES2.length; r++) {
      const base = (u) => u.elig[r].score - u.elig[r].signScore;
      out.push(...team.filter((u) => u.role === r && u.elig[r]).sort((a, b) => base(b) - base(a)).slice(0, STARTERS[r]));
    }
    return out;
  }
  function policyPick(team, pack, ctx, overStarter = false) {
    const prov = provisional(team);
    let best = pack[0];
    let bv = -Infinity;
    for (const x of pack) {
      const e = x.elig[x.role];
      let v = e.score - (1 - POLICY_SIGN) * e.signScore;
      for (const t of prov) v += POLICY_AFFINITY * (ctx.aff[x.sign * 13 + t.sign] + ctx.aff[t.sign * 13 + x.sign]);
      if (overStarter) {
        const st = prov.filter((t) => t.role === x.role);
        if (st.length >= STARTERS[x.role]) v -= Math.min(...st.map((t) => t.elig[t.role].score - t.elig[t.role].signScore));
      }
      if (v > bv) {
        bv = v;
        best = x;
      }
    }
    return best;
  }
  function context(engine) {
    const aff = new Int8Array(13 * 13);
    engine.signs.forEach((a, i) => engine.signs.forEach((b, j) => {
      aff[i * 13 + j] = engine.affinity(a, b);
    }));
    return {
      aff,
      conn: engine.connectionScore,
      lambda: engine.subWeight,
      activation: engine.activation,
      synergy: engine.synergy,
      nUniq: engine.traitValue ? engine.uniqueTraits?.length ?? 0 : 0
    };
  }
  function uniqOf(p, elig, engine) {
    const u = engine.uniqueTraits ?? [];
    if (!engine.traitValue || !u.some((t) => p.traits.includes(t))) return void 0;
    return ROLES2.map((r, i) => elig[i] ? u.map((t) => p.traits.includes(t) ? engine.traitValue(r, t) : 0) : null);
  }
  function decide(state, engine, options = {}) {
    const opt = { ...DEFAULT_DECIDE, ...options };
    const warnings = [];
    const signIdx = new Map(engine.signs.map((s, i) => [s, i]));
    const ctx = context(engine);
    const aff = ctx.aff;
    const done = state.squad.length;
    const expected = DRAFT_ORDER[done];
    if (done >= DRAFT_ORDER.length) warnings.push(`effectif d\xE9j\xE0 \xE0 ${done} joueurs : ordre du draft inconnu au-del\xE0 de ${DRAFT_ORDER.length}.`);
    else if ((expected ?? null) !== state.role) {
      warnings.push(`s\xE9lection ${done + 1} : poste attendu ${expected ? ROLE_SHORT[expected] : "libre"}, paquet ${state.role ? ROLE_SHORT[state.role] : "libre"} \u2014 on suit le paquet.`);
    }
    const future = DRAFT_ORDER.slice(done + 1);
    const unit = (p, draftRole) => {
      for (const t of p.traits) if (engine.knownTraits && !engine.knownTraits.includes(t)) warnings.push(`trait inconnu du moteur : \xAB ${t} \xBB (${p.name}), compt\xE9 0.`);
      if (p.sign && !signIdx.has(p.sign)) warnings.push(`signe inconnu : \xAB ${p.sign} \xBB (${p.name}).`);
      if (!Object.keys(p.stats).length) warnings.push(`${p.name} : aucune stat dans le JSON.`);
      const roles = p.roles.length ? p.roles : draftRole ? [draftRole] : [];
      if (draftRole && !roles.includes(draftRole)) roles.push(draftRole);
      const elig = ROLES2.map((r) => roles.includes(r) ? engine.score(p, r) : null);
      let role = draftRole ? ROLES2.indexOf(draftRole) : -1;
      if (role < 0) role = elig.reduce((b, e, i) => e && (b < 0 || e.score > elig[b].score) ? i : b, -1);
      return { name: p.name, sign: (p.sign ? signIdx.get(p.sign) : void 0) ?? NO_SIGN2, role, elig, uniq: uniqOf(p, elig, engine) };
    };
    const inOrder = state.squad.every((p, i) => {
      const r = DRAFT_ORDER[i];
      return !r || p.roles.includes(r);
    });
    const squad = state.squad.map((p, i) => unit(p, inOrder ? DRAFT_ORDER[i] ?? null : null));
    const cands = state.choices.map((p) => unit(p, state.role));
    if (cands.some((c) => c.role < 0)) throw new Error("joueur propos\xE9 sans poste reconnu.");
    const levels = engine.packs?.rarityLevels ?? {};
    const seen = [...squad.map((u, i) => ({ u, rarity: state.squad[i].rarity })), ...cands.map((u, i) => ({ u, rarity: state.choices[i].rarity }))].filter(({ u }) => u.role >= 0).map(({ u, rarity }) => ({ rarity, base: u.elig[u.role].score - u.elig[u.role].signScore - (levels[rarity ?? ""] ?? 0) }));
    const bases = seen.map((x) => x.base);
    const mean = bases.reduce((a, b) => a + b, 0) / bases.length;
    const sd = bases.length >= 4 ? Math.max(2, Math.sqrt(bases.reduce((a, b) => a + (b - mean) ** 2, 0) / (bases.length - 1))) : opt.defaultSpread;
    const levelOf = (rarity) => {
      if (!rarity || !(rarity in levels)) return 0;
      const own = seen.filter((x) => x.rarity === rarity);
      return levels[rarity] + own.reduce((a, x) => a + x.base - mean, 0) / (own.length + LEVEL_PRIOR);
    };
    const futureLevels = future.map((_, j) => levelOf(engine.packs?.packRarities[done + 1 + j]));
    let n = future.length ? opt.rollouts : 0;
    let values = cands.map(() => new Float64Array(Math.max(n, 1)));
    if (!n) cands.forEach((c, i) => {
      values[i][0] = evalTeam([...squad, c], ctx, true).value;
    });
    const t0 = Date.now();
    for (let k = 0; k < n; k++) {
      if (opt.maxMs && k >= MIN_ROLLOUTS && Date.now() - t0 > opt.maxMs) {
        n = k;
        values = values.map((v) => v.slice(0, k));
        break;
      }
      const rand = rng(opt.seed + k * 7919);
      const normal = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
      const synth = (r, level) => {
        const sign = Math.floor(rand() * engine.signs.length);
        const signScore = r === 0 ? 0 : engine.signScore(ROLES2[r], engine.signs[sign]);
        const elig = ROLES2.map(() => null);
        elig[r] = { score: mean + level + sd * normal() + signScore, signScore };
        return { name: "", sign, role: r, elig };
      };
      const packs = future.map((role, j) => role ? [0, 1, 2, 3].map(() => synth(ROLES2.indexOf(role), futureLevels[j])) : ROLES2.map((_, r) => synth(r, futureLevels[j])));
      cands.forEach((c, i) => {
        const team2 = [...squad, c];
        packs.forEach((pack, j) => {
          team2.push(policyPick(team2, pack, ctx, !!engine.packs && future[j] === null));
        });
        values[i][k] = evalTeam(team2, ctx, opt.multiRole).value;
      });
    }
    const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const means = values.map(avg);
    const order = cands.map((_, i) => i).sort((a, b) => means[b] - means[a] || a - b);
    const top = order[0];
    const prov = provisional(squad);
    const ranking = order.map((i) => {
      const c = cands[i];
      let se = 0;
      if (n > 1 && i !== top) {
        const d = values[i].map((v, k) => v - values[top][k]);
        const m = avg(d);
        se = Math.sqrt(d.reduce((a, v) => a + (v - m) ** 2, 0) / (n - 1) / n);
      }
      let likes = 0;
      let liked = 0;
      for (const t of prov) {
        likes += aff[c.sign * 13 + t.sign];
        liked += aff[t.sign * 13 + c.sign];
      }
      return {
        player: state.choices[i],
        role: ROLES2[c.role],
        score: c.elig[c.role].score,
        value: means[i],
        delta: means[i] - means[top],
        se,
        likes,
        liked
      };
    });
    const second = ranking[1];
    const close = !!second && (-second.delta < 0.5 || -second.delta < 2 * second.se);
    const team = [...squad, cands[top]];
    const ev = evalTeam(team, ctx, true, true);
    const lineup = [];
    ev.starters.forEach((u, slot) => {
      if (u < 0) return;
      lineup.push({
        slot: SLOT_LABEL[slot],
        name: team[u].name,
        sign: team[u].sign === NO_SIGN2 ? null : engine.signs[team[u].sign],
        score: team[u].elig[SLOT_ROLE[slot]].score,
        chem: ev.chem[slot],
        active: slot === 0 ? null : ev.active[slot],
        connected: slot >= 1 && slot <= 5 ? ev.connected[slot] : null
      });
    });
    const bench = ev.subs.map((u, slot) => u < 0 ? "" : `${SLOT_LABEL[slot]} ${team[u].name}`).filter(Boolean);
    return {
      ...engine.event ? { event: engine.event } : {},
      ...engine.packs ? { mixedRarities: true } : {},
      pickNo: done + 1,
      total: state.total,
      role: state.role,
      ranking,
      close,
      rollouts: n,
      lineup,
      bench,
      warnings: [...new Set(warnings)]
    };
  }
  var f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
  var sg = (x) => x > 0 ? `+${x}` : `${x}`;
  function decisionText(d) {
    const best = d.ranking[0];
    const second = d.ranking[1];
    const out = [];
    out.push(`S\xE9lection ${d.pickNo}/${d.total} \u2014 ${d.role ? ROLE_LABEL[d.role] : "pick libre"}${d.event ? ` \xB7 event ${d.event}` : ""}`);
    out.push(`\u279C PRENDRE : ${best.player.name}${d.role ? "" : ` (${ROLE_SHORT[best.role]})`}`);
    if (second) {
      out.push(d.close ? `  serr\xE9 : ${second.player.name} \xE0 ${f1(second.delta)} (non d\xE9partag\xE9s)` : `  ${f1(-second.delta)} pts devant ${second.player.name}`);
    }
    out.push("");
    d.ranking.forEach((r, i) => {
      const p = r.player;
      const role = d.role ? "" : `${ROLE_SHORT[r.role]} \xB7 `;
      out.push(`${i + 1}. ${p.name} \xB7 ${role}${p.sign ?? "sans signe"} \xB7 note ${f1(r.score)} \xB7 ${i ? f1(r.delta) : "choix"}`);
      const bits = [p.traits.join(", ") || "aucun trait"];
      if (d.mixedRarities && p.rarity) bits.unshift(p.rarity[0] + p.rarity.slice(1).toLowerCase());
      if (d.lineup.length > 1) bits.push(`affinit\xE9s ${sg(r.likes)} / ${sg(r.liked)}`);
      if (typeof p.stats.stamina === "number") bits.push(`stamina ${p.stats.stamina}`);
      out.push(`   ${bits.join(" \xB7 ")}`);
    });
    out.push("");
    out.push("7 provisoire :");
    for (const l of d.lineup) {
      const flags = [l.active === null ? "" : l.active ? "signe \u2713" : "signe \u2717", l.connected === null ? "" : l.connected ? "lien \u2713" : "lien \u2717"].filter(Boolean).join(" ");
      out.push(`  ${l.slot.padEnd(2)} ${l.name} \xB7 ${l.sign ?? "\u2014"} \xB7 ${f1(l.score)} \xB7 chimie ${sg(l.chem)}${flags ? " \xB7 " + flags : ""}`);
    }
    if (d.bench.length) out.push(`Banc : ${d.bench.join(", ")}`);
    out.push("");
    out.push(d.rollouts ? `\xC9carts = valeur finale esp\xE9r\xE9e de l'\xE9quipe (points du moteur, ${d.rollouts} drafts simul\xE9s) ; affinit\xE9s = son avis sur les titulaires / leur avis sur lui.` : "\xC9carts = valeur exacte de l'\xE9quipe finale (points du moteur) ; affinit\xE9s = son avis sur les titulaires / leur avis sur lui.");
    for (const w of d.warnings) out.push(`\u26A0 ${w}`);
    return out.join("\n");
  }

  var isObj3 = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
  function deepMerge2(a, b) {
    if (!isObj3(a) || !isObj3(b)) return b === void 0 ? a : b;
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = deepMerge2(a[k], v);
    return out;
  }
  function mergeEventParams(base, overlay) {
    var _a;
    const out = JSON.parse(JSON.stringify(base));
    const tw = typeof out.traitWeight === "number" ? out.traitWeight : 1;
    const otw = overlay.traitWeight ?? 1;
    out.traitWeight = 1;
    delete out.equalTraitWeight;
    for (const cfg of Object.values(out.roles ?? {})) {
      for (const t of Object.keys(cfg.traitBonuses ?? {})) cfg.traitBonuses[t] = Math.round(cfg.traitBonuses[t] * tw * 100) / 100;
    }
    for (const [role, o] of Object.entries(overlay.roles ?? {})) {
      const cfg = (_a = out.roles)[role] ?? (_a[role] = {});
      if (o.statsWeights) cfg.statsWeights = { ...cfg.statsWeights ?? {}, ...o.statsWeights };
      cfg.traitBonuses ?? (cfg.traitBonuses = {});
      for (const [t, v] of Object.entries(o.traitBonuses ?? {})) cfg.traitBonuses[t] = Math.round(v * otw * 100) / 100;
    }
    if (overlay.settings) out.settings = deepMerge2(out.settings ?? {}, overlay.settings);
    out.event = overlay.event;
    return out;
  }
  var RARITY = {
    COMMON: "COMMON",
    COMMUN: "COMMON",
    RARE: "RARE",
    LEGENDARY: "LEGENDARY",
    LEGENDAIRE: "LEGENDARY",
    MYTHIC: "MYTHIC",
    MYTHIQUE: "MYTHIC",
    SPECIAL: "SPECIAL",
    EVENT: "EVENT"
  };
  function raritiesOf(texts) {
    return [...texts].map((t) => RARITY[(t ?? "").trim().normalize("NFD").replace(/\p{M}/gu, "").toUpperCase()]).filter(Boolean);
  }
  var EVENT_MAX_PLAYERS = 19;
  var FIRST_PACK = 4;
  function matchesRarities(o, rarities) {
    const want = o.detectRarities ?? [];
    if (!want.length || !rarities.length || rarities.length > EVENT_MAX_PLAYERS) return false;
    if (!rarities.every((r) => want.includes(r))) return false;
    return want.every((r) => rarities.includes(r)) || rarities.length <= FIRST_PACK && rarities.every((r) => r === want[0]);
  }
  function detectOverlay(traits, overlays, rarities = []) {
    const seen = new Set([...traits].map((t) => t.trim().toLowerCase()));
    return overlays.find((o) => [...o.detectTraits, ...Object.keys(o.aliases ?? {})].some((t) => seen.has(t.toLowerCase()))) ?? overlays.find((o) => matchesRarities(o, rarities)) ?? null;
  }
  function canonicalTrait(trait, overlay) {
    const t = trait.trim().toLowerCase();
    for (const [k, v] of Object.entries(overlay?.aliases ?? {})) if (k.toLowerCase() === t) return v;
    return trait;
  }
  function offensiveStackPenalty(traits, bonuses, overlay) {
    const off = overlay.offensiveTraits ?? [];
    const f = overlay.offensiveStackFactor ?? 1;
    const vals = traits.filter((t) => off.includes(t)).map((t) => bonuses[t] ?? 0).sort((a, b) => b - a);
    return vals.slice(1).reduce((a, v) => a + v * (1 - f), 0);
  }

  var ENGINE_ROLE_NAME = {
    setter: "Setter",
    outsideHitter: "Outside Hitter",
    middleBlocker: "Middle Blocker",
    oppositeHitter: "Opposite Hitter",
    libero: "Libero"
  };
  function makeEngine(m, paramsJson, overlay) {
    const params = m.normalizeParams(overlay ? mergeEventParams(paramsJson, overlay) : paramsJson);
    const enginePlayer = (p) => ({
      firstName: "",
      lastName: p.name,
      fullName: p.name,
      age: p.age ?? 0,
      rarity: p.rarity ?? "",
      position: "",
      progress: "Improving",
      roles: p.roles.map((r) => ENGINE_ROLE_NAME[r]),
      traits: p.traits.map((t) => canonicalTrait(t, overlay ?? null)),
      sign: p.sign && m.ALL_SIGNS.includes(p.sign) ? p.sign : null,
      ...p.stats
    });
    const blank = (sign) => ({ name: "", roles: [], traits: [], sign, stats: {} });
    const signScores = /* @__PURE__ */ new Map();
    const traitValues = /* @__PURE__ */ new Map();
    const base = (role) => m.scorePlayer(enginePlayer(blank(null)), params.roles[role]).score;
    const traitValue = (role, trait) => {
      const k = role + "|" + trait;
      if (!traitValues.has(k)) traitValues.set(k, m.scorePlayer(enginePlayer({ ...blank(null), traits: [trait] }), params.roles[role]).score - base(role));
      return traitValues.get(k);
    };
    const subWeight = m.SETTINGS.lineup.subObjectiveWeight;
    return {
      score: (p, role) => {
        const s = m.scorePlayer(enginePlayer(p), params.roles[role]);
        let score = s.score;
        if (overlay) {
          const traits = p.traits.map((t) => canonicalTrait(t, overlay));
          const vals = Object.fromEntries(traits.map((t) => [t, traitValue(role, t)]));
          score -= offensiveStackPenalty(traits, vals, overlay);
          const bb = overlay.benchTraitBonuses?.[role];
          let bench = 0;
          if (bb) {
            for (const t of traits) if (t in bb) bench += bb[t] - subWeight * vals[t];
          }
          if (bench) return { score, signScore: s.signScore, bench };
        }
        return { score, signScore: s.signScore };
      },
      signScore: (role, sign) => {
        const k = role + "|" + sign;
        if (!signScores.has(k)) signScores.set(k, m.scorePlayer(enginePlayer(blank(sign)), params.roles[role]).signScore);
        return signScores.get(k);
      },
      connectionScore: m.scorePlayer(enginePlayer(blank(null)), params.roles.setter).connectionScore,
      affinity: (a, b) => m.signAffinity(a, b),
      signs: [...m.ALL_SIGNS],
      subWeight,
      activation: m.SIGN_ACTIVATION_THRESHOLD,
      synergy: m.SETTER_SYNERGY_THRESHOLD,
      knownTraits: [...m.ALL_TRAITS, ...overlay?.detectTraits ?? [], ...Object.keys(overlay?.aliases ?? {})],
      ...overlay ? { event: overlay.event, uniqueTraits: overlay.uniqueTraits ?? [], traitValue, ...overlay.draft ? { packs: overlay.draft } : {} } : {}
    };
  }

  var DRAFT = /^https:\/\/api\.worldaces\.site\/events\/[^/]+\/draft/;
  var PAGE = /^\/events\//;
  var MAX_MS = 6e3;
  function start(mods, params, overlays = []) {
    const engines = /* @__PURE__ */ new Map();
    const engineFor = (state) => {
      const all = [...state.choices, ...state.squad];
      const o = detectOverlay(all.flatMap((p) => p.traits), overlays, raritiesOf(all.map((p) => p.rarity)));
      const k = o?.event ?? "";
      if (!engines.has(k)) engines.set(k, makeEngine(mods, params, o));
      return engines.get(k);
    };
    let decision = null;
    let message = "Draft pas encore charg\xE9";
    let lastBody = "";
    function grab(url, get) {
      if (!DRAFT.test(url)) return;
      let body;
      try {
        const data = get();
        if (!data || typeof data !== "object" || !("openPack" in data || "squad" in data)) return;
        body = JSON.stringify(data);
      } catch {
        return;
      }
      if (body === lastBody) return;
      lastBody = body;
      decision = null;
      message = "Calcul\u2026";
      refresh();
      setTimeout(() => {
        if (body !== lastBody) return;
        try {
          const state = parseDraft(body);
          decision = decide(state, engineFor(state), { maxMs: MAX_MS });
        } catch (e) {
          message = e instanceof Error ? e.message : String(e);
        }
        refresh();
      }, 0);
    }
    const RP = Response.prototype;
    const oJson = RP.json;
    const oText = RP.text;
    RP.json = function() {
      const url = this.url;
      return oJson.call(this).then((data) => {
        grab(url, () => data);
        return data;
      });
    };
    RP.text = function() {
      const url = this.url;
      return oText.call(this).then((t) => {
        grab(url, () => JSON.parse(t));
        return t;
      });
    };
    function copy(t) {
      try {
        if (typeof GM_setClipboard === "function") {
          GM_setClipboard(t, "text");
          return Promise.resolve();
        }
      } catch {
      }
      return navigator.clipboard.writeText(t);
    }
    let dock;
    let copyBtn;
    let pre;
    function refresh() {
      if (!dock && document.body) {
        dock = waDock("draft", "Draft : joueur \xE0 prendre", 10);
        pre = document.createElement("pre");
        pre.style.cssText = "margin:0 0 8px;white-space:pre-wrap;font:12px/1.35 monospace";
        const b = document.createElement("button");
        copyBtn = b;
        b.textContent = "Copier";
        b.style.cssText = "padding:8px 12px;border:0;border-radius:8px;background:#7a3fd0;color:#fff;font:bold 13px sans-serif";
        b.onclick = () => {
          if (!decision) return;
          copy(decisionText(decision)).then(() => {
            b.textContent = "\u2713 Copi\xE9";
          }, () => {
            b.textContent = "\u2717 \xC9chec";
          });
          setTimeout(() => {
            b.textContent = "Copier";
          }, 1500);
        };
        dock.body.append(pre, b);
      }
      if (!dock || !pre || !copyBtn) return;
      dock.show(PAGE.test(location.pathname));
      const best = decision?.ranking[0];
      dock.peek(best ? `\u279C ${best.player.name}${decision.close ? " (serr\xE9)" : ""}` : "");
      pre.textContent = decision ? decisionText(decision) : message;
      copyBtn.style.display = decision ? "block" : "none";
    }
    let last = "";
    setInterval(() => {
      if (location.pathname !== last) {
        last = location.pathname;
        refresh();
      }
    }, 500);
    document.addEventListener("DOMContentLoaded", refresh);
  }

  start({ ...config_exports, scorePlayer }, params_default, [params_boss_battle_default, params_epic_ball_default]);
})();
