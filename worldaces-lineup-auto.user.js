// ==UserScript==
// @name         WorldAces – lineup tout-en-un
// @namespace    peariforme.worldaces
// @version      1.12.0.202701021951
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-auto.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-auto.user.js
// @description  Sur l'écran de formation : calcule la lineup idéale (moteur public + nos params) et le plan complet à partir de l'effectif déjà chargé par la page, puis le charge dans l'écran ; tu vérifies et tu enregistres toi-même. Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @sandbox      raw
// @grant        none
// ==/UserScript==

// FICHIER GÉNÉRÉ par src/lineup-plan/build-userscript.mjs (npm run build:lineup) — ne pas modifier à la main.
// Contient le moteur public (Worldaces-community/Worldaces-tools : lecture de l'effectif, lineup 5-1, chimie),
// notre params.json, le modèle de placements, les surcouches d'event (params.boss-battle.json, params.epic-ball.json)
// et worldaces-lineup-apply 1.15.0 (à désactiver s'il est aussi installé seul).

// ---- Partie « calcul » (src/lineup-plan/page.ts + moteur public) ----
function waLineupBundle() {
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  var require_heap = __commonJS({
    "../../../tmp/engine/tools/roster_analyst/node_modules/heap/lib/heap.js"(exports, module) {
      (function() {
        var Heap2, defaultCmp, floor, heapify, heappop, heappush, heappushpop, heapreplace, insort, min, nlargest, nsmallest, updateItem, _siftdown, _siftup;
        floor = Math.floor, min = Math.min;
        defaultCmp = function(x, y) {
          if (x < y) {
            return -1;
          }
          if (x > y) {
            return 1;
          }
          return 0;
        };
        insort = function(a, x, lo, hi, cmp) {
          var mid;
          if (lo == null) {
            lo = 0;
          }
          if (cmp == null) {
            cmp = defaultCmp;
          }
          if (lo < 0) {
            throw new Error("lo must be non-negative");
          }
          if (hi == null) {
            hi = a.length;
          }
          while (lo < hi) {
            mid = floor((lo + hi) / 2);
            if (cmp(x, a[mid]) < 0) {
              hi = mid;
            } else {
              lo = mid + 1;
            }
          }
          return [].splice.apply(a, [lo, lo - lo].concat(x)), x;
        };
        heappush = function(array, item, cmp) {
          if (cmp == null) {
            cmp = defaultCmp;
          }
          array.push(item);
          return _siftdown(array, 0, array.length - 1, cmp);
        };
        heappop = function(array, cmp) {
          var lastelt, returnitem;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          lastelt = array.pop();
          if (array.length) {
            returnitem = array[0];
            array[0] = lastelt;
            _siftup(array, 0, cmp);
          } else {
            returnitem = lastelt;
          }
          return returnitem;
        };
        heapreplace = function(array, item, cmp) {
          var returnitem;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          returnitem = array[0];
          array[0] = item;
          _siftup(array, 0, cmp);
          return returnitem;
        };
        heappushpop = function(array, item, cmp) {
          var _ref;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          if (array.length && cmp(array[0], item) < 0) {
            _ref = [array[0], item], item = _ref[0], array[0] = _ref[1];
            _siftup(array, 0, cmp);
          }
          return item;
        };
        heapify = function(array, cmp) {
          var i, _i, _j, _len, _ref, _ref1, _results, _results1;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          _ref1 = (function() {
            _results1 = [];
            for (var _j2 = 0, _ref2 = floor(array.length / 2); 0 <= _ref2 ? _j2 < _ref2 : _j2 > _ref2; 0 <= _ref2 ? _j2++ : _j2--) {
              _results1.push(_j2);
            }
            return _results1;
          }).apply(this).reverse();
          _results = [];
          for (_i = 0, _len = _ref1.length; _i < _len; _i++) {
            i = _ref1[_i];
            _results.push(_siftup(array, i, cmp));
          }
          return _results;
        };
        updateItem = function(array, item, cmp) {
          var pos;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          pos = array.indexOf(item);
          if (pos === -1) {
            return;
          }
          _siftdown(array, 0, pos, cmp);
          return _siftup(array, pos, cmp);
        };
        nlargest = function(array, n, cmp) {
          var elem, result, _i, _len, _ref;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          result = array.slice(0, n);
          if (!result.length) {
            return result;
          }
          heapify(result, cmp);
          _ref = array.slice(n);
          for (_i = 0, _len = _ref.length; _i < _len; _i++) {
            elem = _ref[_i];
            heappushpop(result, elem, cmp);
          }
          return result.sort(cmp).reverse();
        };
        nsmallest = function(array, n, cmp) {
          var elem, i, los, result, _i, _j, _len, _ref, _ref1, _results;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          if (n * 10 <= array.length) {
            result = array.slice(0, n).sort(cmp);
            if (!result.length) {
              return result;
            }
            los = result[result.length - 1];
            _ref = array.slice(n);
            for (_i = 0, _len = _ref.length; _i < _len; _i++) {
              elem = _ref[_i];
              if (cmp(elem, los) < 0) {
                insort(result, elem, 0, null, cmp);
                result.pop();
                los = result[result.length - 1];
              }
            }
            return result;
          }
          heapify(array, cmp);
          _results = [];
          for (i = _j = 0, _ref1 = min(n, array.length); 0 <= _ref1 ? _j < _ref1 : _j > _ref1; i = 0 <= _ref1 ? ++_j : --_j) {
            _results.push(heappop(array, cmp));
          }
          return _results;
        };
        _siftdown = function(array, startpos, pos, cmp) {
          var newitem, parent, parentpos;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          newitem = array[pos];
          while (pos > startpos) {
            parentpos = pos - 1 >> 1;
            parent = array[parentpos];
            if (cmp(newitem, parent) < 0) {
              array[pos] = parent;
              pos = parentpos;
              continue;
            }
            break;
          }
          return array[pos] = newitem;
        };
        _siftup = function(array, pos, cmp) {
          var childpos, endpos, newitem, rightpos, startpos;
          if (cmp == null) {
            cmp = defaultCmp;
          }
          endpos = array.length;
          startpos = pos;
          newitem = array[pos];
          childpos = 2 * pos + 1;
          while (childpos < endpos) {
            rightpos = childpos + 1;
            if (rightpos < endpos && !(cmp(array[childpos], array[rightpos]) < 0)) {
              childpos = rightpos;
            }
            array[pos] = array[childpos];
            pos = childpos;
            childpos = 2 * pos + 1;
          }
          array[pos] = newitem;
          return _siftdown(array, startpos, pos, cmp);
        };
        Heap2 = (function() {
          Heap3.push = heappush;
          Heap3.pop = heappop;
          Heap3.replace = heapreplace;
          Heap3.pushpop = heappushpop;
          Heap3.heapify = heapify;
          Heap3.updateItem = updateItem;
          Heap3.nlargest = nlargest;
          Heap3.nsmallest = nsmallest;
          function Heap3(cmp) {
            this.cmp = cmp != null ? cmp : defaultCmp;
            this.nodes = [];
          }
          Heap3.prototype.push = function(x) {
            return heappush(this.nodes, x, this.cmp);
          };
          Heap3.prototype.pop = function() {
            return heappop(this.nodes, this.cmp);
          };
          Heap3.prototype.peek = function() {
            return this.nodes[0];
          };
          Heap3.prototype.contains = function(x) {
            return this.nodes.indexOf(x) !== -1;
          };
          Heap3.prototype.replace = function(x) {
            return heapreplace(this.nodes, x, this.cmp);
          };
          Heap3.prototype.pushpop = function(x) {
            return heappushpop(this.nodes, x, this.cmp);
          };
          Heap3.prototype.heapify = function() {
            return heapify(this.nodes, this.cmp);
          };
          Heap3.prototype.updateItem = function(x) {
            return updateItem(this.nodes, x, this.cmp);
          };
          Heap3.prototype.clear = function() {
            return this.nodes = [];
          };
          Heap3.prototype.empty = function() {
            return this.nodes.length === 0;
          };
          Heap3.prototype.size = function() {
            return this.nodes.length;
          };
          Heap3.prototype.clone = function() {
            var heap;
            heap = new Heap3();
            heap.nodes = this.nodes.slice(0);
            return heap;
          };
          Heap3.prototype.toArray = function() {
            return this.nodes.slice(0);
          };
          Heap3.prototype.insert = Heap3.prototype.push;
          Heap3.prototype.top = Heap3.prototype.peek;
          Heap3.prototype.front = Heap3.prototype.peek;
          Heap3.prototype.has = Heap3.prototype.contains;
          Heap3.prototype.copy = Heap3.prototype.clone;
          return Heap3;
        })();
        (function(root, factory) {
          if (typeof define === "function" && define.amd) {
            return define([], factory);
          } else if (typeof exports === "object") {
            return module.exports = factory();
          } else {
            return root.Heap = factory();
          }
        })(this, function() {
          return Heap2;
        });
      }).call(exports);
    }
  });

  var require_heap2 = __commonJS({
    "../../../tmp/engine/tools/roster_analyst/node_modules/heap/index.js"(exports, module) {
      module.exports = require_heap();
    }
  });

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
    Object.entries(SIGN_ALIASES).map(([fr2, en]) => [en, fr2])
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

  var HEADER_ALIASES = {
    "Pr\xE9nom": "First name",
    "Nom": "Last name",
    "\xC2ge": "Age",
    "Raret\xE9": "Rarity",
    "R\xF4les": "Roles",
    "Progression": "Progress",
    "Signe": "Sign",
    // Composite stats (UPPERCASE)
    "ATTAQUE": "ATTACK",
    "PASSE": "SETTING",
    "R\xC9CEPTION": "RECEPTION",
    "SERVICE": "SERVE",
    "CONTRE": "BLOCK",
    "ENDURANCE": "STAMINA",
    // Sub-stats (lowercase)
    "passe": "setting",
    "service": "serve",
    "smash": "spike",
    "rapide": "quick",
    "puissance": "power",
    "conscience du jeu": "awareness",
    "attaque": "attack",
    "attaque arri\xE8re": "back attack",
    "r\xE9ception": "reception",
    "touche haute": "overhand",
    "manchette": "bump",
    "contre": "block",
    "lecture du contre": "read block",
    "engagement au contre": "commit block",
    "concentration": "focus",
    "d\xE9fense": "defense",
    "endurance": "stamina",
    "r\xE9flexe": "reflex"
    // "Position" and "Traits" are identical in FR/EN.
  };
  var ROLE_ALIASES = {
    "Passeur": "Setter",
    "Lib\xE9ro": "Libero",
    "R\xE9ceptionneur-attaquant": "Outside Hitter",
    "Pointu": "Opposite Hitter",
    "Central": "Middle Blocker"
  };
  var TRAIT_ALIASES = {
    "Strat\xE8ge": "Master Mind",
    "Mur mouvant": "Moving Wall",
    "Attaque surprise": "Surprise Attack",
    "Franc-tireur": "Marksman",
    "Service m\xE9t\xE9ore": "Meteor Serve",
    "Vigoureux": "Vigorous",
    "Gardien": "Guardian",
    "Service flottant": "Float Serve",
    "Sp\xE9cialiste d\xE9fensif": "Defensive Specialist",
    // New wave of traits — FR names to be confirmed in game. An unrecognized
    // FR name triggers the "unknown trait" warning below rather
    // than silently ignoring the bonus.
    "Apprenti Rapide": "Quick Learner",
    "Accro \xE0 l'\xC9lan": "Momentum Addict",
    "Grande Gueule": "Loudmouth",
    "Vrai Leader": "True Leader",
    "Battant": "Overachiever",
    "Rus\xE9": "Crafty",
    "Tenace": "Tenacious",
    "Chasseur": "Hunter",
    "Dernier Recours": "Last Resort",
    // Event traits (e.g. Epic Ball): see config/events.ts.
    ...EVENT_TRAIT_ALIASES
  };
  var RARITY_ALIASES = {
    "Commun": "Common",
    "Rare": "Rare",
    "L\xE9gendaire": "Legendary",
    "Mythique": "Mythic",
    "Sp\xE9cial": "Special",
    "\xC9v\xE9nement": "Event"
  };
  var POSITION_ALIASES = {
    "R\xE9serve": "Reserve",
    "Lib\xE9ro": "Libero"
  };
  var warnedUnknownProgress = /* @__PURE__ */ new Set();
  function parseProgress(raw) {
    const v = (raw ?? "").trim();
    const l = v.toLowerCase();
    if (!v || l.startsWith("improv") || l.startsWith("progress") || l.startsWith("en progr")) {
      return "Improving";
    }
    if (l.includes("retire") || l.includes("retraite")) return "Considering retirement";
    if (l.includes("declin") || l.includes("d\xE9clin")) return "Starting to decline";
    if (!warnedUnknownProgress.has(v)) {
      warnedUnknownProgress.add(v);
      console.warn(
        `\u26A0\uFE0F  Unknown progress value "${v}" in the CSV: treated as "Starting to decline" (missing alias in playerParser.ts?).`
      );
    }
    return "Starting to decline";
  }
  var KNOWN_SIGNS = new Set(ALL_SIGNS);
  var warnedUnknownSigns = /* @__PURE__ */ new Set();
  function parseSign(raw) {
    const v = (raw ?? "").trim();
    if (!v) return null;
    const canon = SIGN_ALIASES[v] ?? v;
    if (KNOWN_SIGNS.has(canon)) return canon;
    if (!warnedUnknownSigns.has(v)) {
      warnedUnknownSigns.add(v);
      console.warn(`\u26A0\uFE0F  Unknown sign "${v}" in the CSV: ignored (missing alias in signs.ts?).`);
    }
    return null;
  }
  var tr = (map, v) => map[v] ?? v;
  var KNOWN_TRAITS = /* @__PURE__ */ new Set([...ALL_TRAITS, ...EVENT_TRAITS]);
  var warnedUnknownTraits = /* @__PURE__ */ new Set();
  function warnIfUnknownTrait(trait) {
    if (KNOWN_TRAITS.has(trait) || warnedUnknownTraits.has(trait)) return;
    warnedUnknownTraits.add(trait);
    console.warn(
      `\u26A0\uFE0F  Unknown trait "${trait}" in the CSV: no bonus will be applied (missing French alias in playerParser.ts?).`
    );
  }
  function parseCSVText(text) {
    const raw = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    const lines = raw.trim().split("\n").filter((l) => l.trim() !== "");
    if (lines.length === 0) throw new Error("empty CSV.");
    const header = lines[0].split(",").map((h) => {
      const trimmed = h.trim();
      return HEADER_ALIASES[trimmed] ?? trimmed;
    });
    const missing = ["First name", "Last name", "Roles"].filter((c) => !header.includes(c));
    if (missing.length) {
      throw new Error(
        `CSV: missing column(s): ${missing.join(", ")} (expected the in-game roster export, English or French headers).`
      );
    }
    return lines.slice(1).map((line) => {
      const values = [];
      let current = "";
      let inQuotes = false;
      for (const char of line) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          values.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      const row = {};
      header.forEach((h, i) => row[h] = values[i] ?? "");
      const roles = (row["Roles"] || "").split(";").map((r) => tr(ROLE_ALIASES, r.trim())).filter(Boolean);
      const traits = (row["Traits"] || "").split(";").map((t) => tr(TRAIT_ALIASES, t.trim())).filter(Boolean);
      traits.forEach(warnIfUnknownTrait);
      const n = (key2) => parseInt(row[key2] ?? "0", 10) || 0;
      return {
        firstName: row["First name"],
        lastName: row["Last name"],
        fullName: `${row["First name"]} ${row["Last name"]}`,
        age: n("Age"),
        rarity: tr(RARITY_ALIASES, row["Rarity"]),
        // Academy: any "Acad…" variant (Académie, Academie, Academy…) — the
        // exact FR label has not been seen in an export yet.
        position: /^acad/i.test((row["Position"] ?? "").trim()) ? "Academy" : tr(POSITION_ALIASES, row["Position"]),
        progress: parseProgress(row["Progress"]),
        roles,
        traits,
        sign: parseSign(row["Sign"]),
        ATTACK: n("ATTACK"),
        SETTING: n("SETTING"),
        RECEPTION: n("RECEPTION"),
        SERVE: n("SERVE"),
        BLOCK: n("BLOCK"),
        STAMINA: n("STAMINA"),
        setting: n("setting"),
        serve: n("serve"),
        spike: n("spike"),
        quick: n("quick"),
        power: n("power"),
        awareness: n("awareness"),
        attack: n("attack"),
        "back attack": n("back attack"),
        reception: n("reception"),
        overhand: n("overhand"),
        bump: n("bump"),
        block: n("block"),
        "read block": n("read block"),
        "commit block": n("commit block"),
        focus: n("focus"),
        defense: n("defense"),
        stamina: n("stamina"),
        reflex: n("reflex")
      };
    });
  }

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

  function hasRole(player, role) {
    const gameNames = ROLE_GAME_NAMES[role];
    return player.roles.some((r) => gameNames.some((g) => r.includes(g)));
  }
  function getRoleFilter(role) {
    return (p) => hasRole(p, role);
  }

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
  function rankForRole(players, config, role) {
    return players.filter(getRoleFilter(role)).map((p) => scorePlayer(p, config)).sort((a, b) => b.score - a.score);
  }

  var import_heap = __toESM(require_heap2(), 1);
  var index = (tableau, row, col) => tableau.matrix[Math.imul(row, tableau.width) + col];
  var update = (tableau, row, col, value) => {
    tableau.matrix[Math.imul(row, tableau.width) + col] = value;
  };
  var convertToIterable = (seq) => Symbol.iterator in seq && typeof seq[Symbol.iterator] === "function" ? seq : (
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    Object.entries(seq)
  );
  var convertToSet = (set) => set === true ? true : set === false ? /* @__PURE__ */ new Set() : set instanceof Set ? set : new Set(set);
  var tableauModel = (model) => {
    const { direction, objective, integers, binaries } = model;
    const sign = direction === "minimize" ? -1 : 1;
    const constraintsIter = convertToIterable(model.constraints);
    const variablesIter = convertToIterable(model.variables);
    const variables = Array.isArray(variablesIter) ? variablesIter : Array.from(variablesIter);
    const binaryConstraintCol = [];
    const ints = [];
    if (integers != null || binaries != null) {
      const binaryVariables = convertToSet(binaries);
      const integerVariables = binaryVariables === true ? true : convertToSet(integers);
      for (let i = 1; i <= variables.length; i++) {
        const [key2] = variables[i - 1];
        if (binaryVariables === true || binaryVariables.has(key2)) {
          binaryConstraintCol.push(i);
          ints.push(i);
        } else if (integerVariables === true || integerVariables.has(key2)) {
          ints.push(i);
        }
      }
    }
    const constraints = /* @__PURE__ */ new Map();
    for (const [key2, constraint] of constraintsIter) {
      const bounds = constraints.get(key2) ?? { row: NaN, lower: -Infinity, upper: Infinity };
      bounds.lower = Math.max(bounds.lower, constraint.equal ?? constraint.min ?? -Infinity);
      bounds.upper = Math.min(bounds.upper, constraint.equal ?? constraint.max ?? Infinity);
      if (!constraints.has(key2)) constraints.set(key2, bounds);
    }
    let numConstraints = 1;
    for (const constraint of constraints.values()) {
      constraint.row = numConstraints;
      numConstraints += (Number.isFinite(constraint.lower) ? 1 : 0) + (Number.isFinite(constraint.upper) ? 1 : 0);
    }
    const width = variables.length + 1;
    const height = numConstraints + binaryConstraintCol.length;
    const numVars = width + height;
    const matrix = new Float64Array(width * height);
    const positionOfVariable = new Int32Array(numVars);
    const variableAtPosition = new Int32Array(numVars);
    const tableau = { matrix, width, height, positionOfVariable, variableAtPosition };
    for (let i = 0; i < numVars; i++) {
      positionOfVariable[i] = i;
      variableAtPosition[i] = i;
    }
    for (let c = 1; c < width; c++) {
      for (const [constraint, coef] of convertToIterable(variables[c - 1][1])) {
        if (constraint === objective) {
          update(tableau, 0, c, sign * coef);
        }
        const bounds = constraints.get(constraint);
        if (bounds != null) {
          if (Number.isFinite(bounds.upper)) {
            update(tableau, bounds.row, c, coef);
            if (Number.isFinite(bounds.lower)) {
              update(tableau, bounds.row + 1, c, -coef);
            }
          } else if (Number.isFinite(bounds.lower)) {
            update(tableau, bounds.row, c, -coef);
          }
        }
      }
    }
    for (const bounds of constraints.values()) {
      if (Number.isFinite(bounds.upper)) {
        update(tableau, bounds.row, 0, bounds.upper);
        if (Number.isFinite(bounds.lower)) {
          update(tableau, bounds.row + 1, 0, -bounds.lower);
        }
      } else if (Number.isFinite(bounds.lower)) {
        update(tableau, bounds.row, 0, -bounds.lower);
      }
    }
    for (let b = 0; b < binaryConstraintCol.length; b++) {
      const row = numConstraints + b;
      update(tableau, row, 0, 1);
      update(tableau, row, binaryConstraintCol[b], 1);
    }
    return { tableau, sign, variables, integers: ints };
  };
  var roundToPrecision = (num, precision) => {
    const rounding = Math.round(1 / precision);
    return Math.round((num + Number.EPSILON) * rounding) / rounding;
  };
  var pivot = (tableau, row, col) => {
    const quotient = index(tableau, row, col);
    const leaving = tableau.variableAtPosition[tableau.width + row];
    const entering = tableau.variableAtPosition[col];
    tableau.variableAtPosition[tableau.width + row] = entering;
    tableau.variableAtPosition[col] = leaving;
    tableau.positionOfVariable[leaving] = col;
    tableau.positionOfVariable[entering] = tableau.width + row;
    const nonZeroColumns = [];
    for (let c = 0; c < tableau.width; c++) {
      const value = index(tableau, row, c);
      if (Math.abs(value) > 1e-16) {
        update(tableau, row, c, value / quotient);
        nonZeroColumns.push(c);
      } else {
        update(tableau, row, c, 0);
      }
    }
    update(tableau, row, col, 1 / quotient);
    for (let r = 0; r < tableau.height; r++) {
      if (r === row) continue;
      const coef = index(tableau, r, col);
      if (Math.abs(coef) > 1e-16) {
        for (let i = 0; i < nonZeroColumns.length; i++) {
          const c = nonZeroColumns[i];
          update(tableau, r, c, index(tableau, r, c) - coef * index(tableau, row, c));
        }
        update(tableau, r, col, -coef / quotient);
      }
    }
  };
  var hasCycle = (history, tableau, row, col) => {
    history.push([tableau.variableAtPosition[tableau.width + row], tableau.variableAtPosition[col]]);
    for (let length = 6; length <= Math.trunc(history.length / 2); length++) {
      let cycle = true;
      for (let i = 0; i < length; i++) {
        const item = history.length - 1 - i;
        const [row1, col1] = history[item];
        const [row2, col2] = history[item - length];
        if (row1 !== row2 || col1 !== col2) {
          cycle = false;
          break;
        }
      }
      if (cycle) return true;
    }
    return false;
  };
  var phase2 = (tableau, options) => {
    const pivotHistory = [];
    const { precision, maxPivots, checkCycles } = options;
    for (let iter = 0; iter < maxPivots; iter++) {
      let col = 0;
      let value = precision;
      for (let c = 1; c < tableau.width; c++) {
        const reducedCost = index(tableau, 0, c);
        if (reducedCost > value) {
          value = reducedCost;
          col = c;
        }
      }
      if (col === 0) return ["optimal", roundToPrecision(index(tableau, 0, 0), precision)];
      let row = 0;
      let minRatio = Infinity;
      for (let r = 1; r < tableau.height; r++) {
        const value2 = index(tableau, r, col);
        if (value2 <= precision) continue;
        const rhs = index(tableau, r, 0);
        const ratio = rhs / value2;
        if (ratio < minRatio) {
          row = r;
          minRatio = ratio;
          if (ratio <= precision) break;
        }
      }
      if (row === 0) return ["unbounded", col];
      if (checkCycles && hasCycle(pivotHistory, tableau, row, col)) return ["cycled", NaN];
      pivot(tableau, row, col);
    }
    return ["cycled", NaN];
  };
  var phase1 = (tableau, options) => {
    const pivotHistory = [];
    const { precision, maxPivots, checkCycles } = options;
    for (let iter = 0; iter < maxPivots; iter++) {
      let row = 0;
      let rhs = -precision;
      for (let r = 1; r < tableau.height; r++) {
        const value = index(tableau, r, 0);
        if (value < rhs) {
          rhs = value;
          row = r;
        }
      }
      if (row === 0) return phase2(tableau, options);
      let col = 0;
      let maxRatio = -Infinity;
      for (let c = 1; c < tableau.width; c++) {
        const coefficient = index(tableau, row, c);
        if (coefficient < -precision) {
          const ratio = -index(tableau, 0, c) / coefficient;
          if (ratio > maxRatio) {
            maxRatio = ratio;
            col = c;
          }
        }
      }
      if (col === 0) return ["infeasible", NaN];
      if (checkCycles && hasCycle(pivotHistory, tableau, row, col)) return ["cycled", NaN];
      pivot(tableau, row, col);
    }
    return ["cycled", NaN];
  };
  var buffer = (matrixLength, posVarLength) => ({
    matrix: new Float64Array(matrixLength),
    positionOfVariable: new Int32Array(posVarLength),
    variableAtPosition: new Int32Array(posVarLength)
  });
  var applyCuts = (tableau, { matrix, positionOfVariable, variableAtPosition }, cuts) => {
    const { width, height } = tableau;
    matrix.set(tableau.matrix);
    for (let i = 0; i < cuts.length; i++) {
      const [sign, variable, value] = cuts[i];
      const r = (height + i) * width;
      const pos = tableau.positionOfVariable[variable];
      if (pos < width) {
        matrix[r] = sign * value;
        matrix.fill(0, r + 1, r + width);
        matrix[r + pos] = sign;
      } else {
        const row = (pos - width) * width;
        matrix[r] = sign * (value - matrix[row]);
        for (let c = 1; c < width; c++) {
          matrix[r + c] = -sign * matrix[row + c];
        }
      }
    }
    positionOfVariable.set(tableau.positionOfVariable);
    variableAtPosition.set(tableau.variableAtPosition);
    const length = width + height + cuts.length;
    for (let i = width + height; i < length; i++) {
      positionOfVariable[i] = i;
      variableAtPosition[i] = i;
    }
    return {
      matrix: matrix.subarray(0, tableau.matrix.length + width * cuts.length),
      width,
      height: height + cuts.length,
      positionOfVariable: positionOfVariable.subarray(0, length),
      variableAtPosition: variableAtPosition.subarray(0, length)
    };
  };
  var mostFractionalVar = (tableau, intVars) => {
    let highestFrac = 0;
    let variable = 0;
    let value = 0;
    for (let i = 0; i < intVars.length; i++) {
      const intVar = intVars[i];
      const row = tableau.positionOfVariable[intVar] - tableau.width;
      if (row < 0) continue;
      const val = index(tableau, row, 0);
      const frac = Math.abs(val - Math.round(val));
      if (frac > highestFrac) {
        highestFrac = frac;
        variable = intVar;
        value = val;
      }
    }
    return [variable, value, highestFrac];
  };
  var branchAndCut = (tabmod, initResult, options) => {
    const { tableau, sign, integers } = tabmod;
    const { precision, maxIterations, tolerance, timeout } = options;
    const [initVariable, initValue, initFrac] = mostFractionalVar(tableau, integers);
    if (initFrac <= precision) return [tabmod, "optimal", initResult];
    const branches = new import_heap.default((x, y) => x[0] - y[0]);
    branches.push([initResult, [[-1, initVariable, Math.ceil(initValue)]]]);
    branches.push([initResult, [[1, initVariable, Math.floor(initValue)]]]);
    const maxExtraRows = integers.length * 2;
    const matrixLength = tableau.matrix.length + maxExtraRows * tableau.width;
    const posVarLength = tableau.positionOfVariable.length + maxExtraRows;
    let candidateBuffer = buffer(matrixLength, posVarLength);
    let solutionBuffer = buffer(matrixLength, posVarLength);
    const optimalThreshold = initResult * (1 - sign * tolerance);
    const stopTime = timeout + Date.now();
    let timedout = Date.now() >= stopTime;
    let solutionFound = false;
    let bestEval = Infinity;
    let bestTableau = tableau;
    let iter = 0;
    while (iter < maxIterations && !branches.empty() && bestEval >= optimalThreshold && !timedout) {
      const [relaxedEval, cuts] = branches.pop();
      if (relaxedEval > bestEval) break;
      const currentTableau = applyCuts(tableau, candidateBuffer, cuts);
      const [status2, result] = phase1(currentTableau, options);
      if (status2 === "optimal" && result < bestEval) {
        const [variable, value, frac] = mostFractionalVar(currentTableau, integers);
        if (frac <= precision) {
          solutionFound = true;
          bestEval = result;
          bestTableau = currentTableau;
          const temp = solutionBuffer;
          solutionBuffer = candidateBuffer;
          candidateBuffer = temp;
        } else {
          const cutsUpper = [];
          const cutsLower = [];
          for (let i = 0; i < cuts.length; i++) {
            const cut = cuts[i];
            const [dir, v] = cut;
            if (v === variable) {
              if (dir < 0) {
                cutsLower.push(cut);
              } else {
                cutsUpper.push(cut);
              }
            } else {
              cutsUpper.push(cut);
              cutsLower.push(cut);
            }
          }
          cutsLower.push([1, variable, Math.floor(value)]);
          cutsUpper.push([-1, variable, Math.ceil(value)]);
          branches.push([result, cutsUpper]);
          branches.push([result, cutsLower]);
        }
      }
      timedout = Date.now() >= stopTime;
      iter++;
    }
    const unfinished = (timedout || iter >= maxIterations) && !branches.empty() && bestEval >= optimalThreshold;
    const status = unfinished ? "timedout" : !solutionFound ? "infeasible" : "optimal";
    return [{ ...tabmod, tableau: bestTableau }, status, solutionFound ? bestEval : NaN];
  };
  var solution = ({ tableau, sign, variables: vars }, status, result, { precision, includeZeroVariables }) => {
    if (status === "optimal" || status === "timedout" && !Number.isNaN(result)) {
      const variables = [];
      for (let i = 0; i < vars.length; i++) {
        const [variable] = vars[i];
        const row = tableau.positionOfVariable[i + 1] - tableau.width;
        const value = row >= 0 ? index(tableau, row, 0) : 0;
        if (value > precision) {
          variables.push([variable, roundToPrecision(value, precision)]);
        } else if (includeZeroVariables) {
          variables.push([variable, 0]);
        }
      }
      return {
        status,
        result: -sign * result,
        variables
      };
    } else if (status === "unbounded") {
      const variable = tableau.variableAtPosition[result] - 1;
      return {
        status: "unbounded",
        result: sign * Infinity,
        // prettier-ignore
        variables: 0 <= variable && variable < vars.length ? [[vars[variable][0], Infinity]] : []
      };
    } else {
      return {
        status,
        result: NaN,
        variables: []
      };
    }
  };
  var defaultOptionValues = {
    precision: 1e-8,
    checkCycles: false,
    maxPivots: 8192,
    tolerance: 0,
    timeout: Infinity,
    maxIterations: 32768,
    includeZeroVariables: false
  };
  var defaultOptions = { ...defaultOptionValues };
  var solve = (model, options) => {
    const tabmod = tableauModel(model);
    const opt = { ...defaultOptionValues, ...options };
    const [status, result] = phase1(tabmod.tableau, opt);
    if (tabmod.integers.length === 0 || status !== "optimal") {
      return solution(tabmod, status, result, opt);
    } else {
      const [intTabmod, intStatus, intResult] = branchAndCut(tabmod, result, opt);
      return solution(intTabmod, intStatus, intResult, opt);
    }
  };

  function courtRoleOf(role) {
    if (role === "setter") return "setter";
    if (role === "libero") return "libero";
    return "hitter";
  }
  var FIVE_ONE_COURT = [
    "Setter",
    "Front Outside Hitter",
    "Back Outside Hitter",
    "Opposite",
    "Front Middle Blocker",
    "Back Middle Blocker",
    "Libero"
  ];
  var FIVE_ONE_SLOT_ROLES = {
    "Setter": "setter",
    "Libero": "libero",
    "Front Outside Hitter": "outsideHitter",
    "Back Outside Hitter": "outsideHitter",
    "Front Middle Blocker": "middleBlocker",
    "Back Middle Blocker": "middleBlocker",
    "Opposite": "oppositeHitter"
  };
  function evaluateCourt(members) {
    const chem = /* @__PURE__ */ new Map();
    for (const m of members) {
      chem.set(m.key, chemistryOf(m.sign, members.filter((o) => o !== m).map((o) => o.sign)));
    }
    const active = /* @__PURE__ */ new Map();
    const connected = /* @__PURE__ */ new Map();
    const setter = members.find((m) => m.role === "setter");
    for (const m of members) {
      if (m.role === "setter") continue;
      const on = !!m.sign && chem.get(m.key) >= SIGN_ACTIVATION_THRESHOLD;
      active.set(m.key, on);
      if (m.role === "hitter") {
        const ok = !!setter?.sign && !!m.sign && chem.get(setter.key) + chem.get(m.key) >= SETTER_SYNERGY_THRESHOLD;
        connected.set(m.key, ok);
      }
    }
    return { chem, active, connected };
  }
  function courtMembers(lineup) {
    return FIVE_ONE_COURT.filter((slot) => lineup[slot]).map((slot) => ({
      key: slot,
      role: courtRoleOf(FIVE_ONE_SLOT_ROLES[slot]),
      sign: lineup[slot].player.sign
    }));
  }
  function evaluateLineup(lineup) {
    return evaluateCourt(courtMembers(lineup));
  }
  function lostSignScore(lineup, ev, slot) {
    const sp = lineup[slot];
    return sp && ev.active.get(slot) === false ? sp.signScore : 0;
  }
  function connectionValue(lineup) {
    return lineup["Setter"]?.connectionScore ?? 0;
  }
  function lineupChemValue(lineup, ev = evaluateLineup(lineup)) {
    let connected = 0;
    for (const ok of ev.connected.values()) if (ok) connected++;
    const lost = FIVE_ONE_COURT.reduce((s, slot) => s + lostSignScore(lineup, ev, slot), 0);
    return connected * connectionValue(lineup) - lost;
  }

  function maxAssignment(value, nPlayers, required) {
    const n = value.length;
    if (n === 0) return { total: 0, colOf: [] };
    const m = nPlayers + n;
    const BIG = 1e9;
    const cost = new Float64Array(n * m).fill(BIG);
    for (let i = 0; i < n; i++) {
      const row = value[i];
      for (let j = 0; j < nPlayers; j++) {
        const v2 = row[j];
        if (v2 !== null) cost[i * m + j] = -v2;
      }
      cost[i * m + nPlayers + i] = required?.[i] ? BIG : 0;
    }
    const u = new Float64Array(n + 1);
    const v = new Float64Array(m + 1);
    const p = new Int32Array(m + 1);
    const way = new Int32Array(m + 1);
    const minv = new Float64Array(m + 1);
    const usedCol = new Uint8Array(m + 1);
    for (let i = 1; i <= n; i++) {
      p[0] = i;
      let j0 = 0;
      minv.fill(Infinity);
      usedCol.fill(0);
      do {
        usedCol[j0] = 1;
        const i0 = p[j0];
        const base = (i0 - 1) * m - 1;
        const ui0 = u[i0];
        let delta = Infinity;
        let j1 = 0;
        for (let j = 1; j <= m; j++) {
          if (usedCol[j]) continue;
          const cur = cost[base + j] - ui0 - v[j];
          if (cur < minv[j]) {
            minv[j] = cur;
            way[j] = j0;
          }
          if (minv[j] < delta) {
            delta = minv[j];
            j1 = j;
          }
        }
        for (let j = 0; j <= m; j++) {
          if (usedCol[j]) {
            u[p[j]] += delta;
            v[j] -= delta;
          } else minv[j] -= delta;
        }
        j0 = j1;
      } while (p[j0] !== 0);
      do {
        const j1 = way[j0];
        p[j0] = p[j1];
        j0 = j1;
      } while (j0);
    }
    const colOf = new Array(n).fill(-1);
    let total = 0;
    for (let j = 1; j <= nPlayers; j++) {
      if (!p[j]) continue;
      const v2 = value[p[j] - 1][j - 1];
      if (v2 === null) return { total: -Infinity, colOf };
      colOf[p[j] - 1] = j - 1;
      total += v2;
    }
    if (required?.some((r, i) => r && colOf[i] < 0)) return { total: -Infinity, colOf };
    return { total, colOf };
  }

  var _LineupBuilder = class _LineupBuilder {
    constructor(allRankings) {
      // ─── Core: single-pass MILP (starters + substitutes + reserves) ──────────
      this._lastSubs = null;
      this._lastReserves = null;
      this.allRankings = allRankings;
      this.used = /* @__PURE__ */ new Set();
    }
    /**
     * Nominal weight of substitutes in the single-MILP objective (0 < λ < 1).
     * < 1 guarantees that the best players start; > 0 pushes
     * to field the strongest possible bench under the domination constraint.
     */
    static get subObjectiveWeight() {
      return SETTINGS.lineup.subObjectiveWeight;
    }
    static set subObjectiveWeight(v) {
      SETTINGS.lineup.subObjectiveWeight = v;
      _LineupBuilder.cache.clear();
    }
    /**
     * Weight of reserves (injuries) in the objective (0 < λᵣ < λ).
     * < λ guarantees the bench is filled before the reserve; > 0 pushes to
     * field the best possible reserve under the double domination
     * starter >= substitute >= reserve.
     */
    /** Weight of a starter's score in the objective (default 1). */
    static starterWeightOf(role) {
      return SETTINGS.lineup.starterRoleWeights[role] ?? 1;
    }
    /** Weight of a substitute's score in the objective: λ × the role's multiplier (default 1). */
    static subWeightOf(role) {
      return SETTINGS.lineup.subObjectiveWeight * (SETTINGS.lineup.subRoleWeights[role] ?? 1);
    }
    static get reserveObjectiveWeight() {
      return SETTINGS.lineup.reserveObjectiveWeight;
    }
    static set reserveObjectiveWeight(v) {
      SETTINGS.lineup.reserveObjectiveWeight = v;
      _LineupBuilder.cache.clear();
    }
    /** Enables sign synergy optimization (if the CSV has signs). */
    static get signSynergy() {
      return SETTINGS.lineup.signSynergy;
    }
    static set signSynergy(v) {
      SETTINGS.lineup.signSynergy = v;
    }
    /**
     * Safety limit of the synergy branch & bound (ms). Beyond it, the best
     * lineup found is kept with a warning (optimality not proven).
     */
    static get synergyTimeLimitMs() {
      return SETTINGS.lineup.synergyTimeLimitSec * 1e3;
    }
    /** Order in which the starters are replaced during a set (see signChemistry.ts). */
    static get substitutionOrder() {
      return SETTINGS.lineup.substitutionOrder;
    }
    /** Clears the lineup cache (call when scores or settings change). */
    static clearCache() {
      _LineupBuilder.cache.clear();
    }
    buildFiveOneLineup() {
      const starterDefs = _LineupBuilder.FIVE_ONE_STARTERS;
      const orderConstraints = [
        { higher: "Front Outside Hitter", lower: "Back Outside Hitter" },
        { higher: "Back Middle Blocker", lower: "Front Middle Blocker" }
      ];
      return this.buildOptimalLineup(
        starterDefs,
        _LineupBuilder.getFiveOneSubSlots(),
        orderConstraints
      );
    }
    getSubstitutes(lineup, subSlotDefs) {
      if (this._lastSubs) {
        const map = this._lastSubs;
        const resMap = this._lastReserves ?? {};
        this._lastSubs = null;
        this._lastReserves = null;
        return subSlotDefs.map(({ label, replacesSlot }) => {
          const sub = map[replacesSlot] ?? null;
          const reserve = resMap[replacesSlot] ?? null;
          const starter = lineup[replacesSlot] ?? null;
          const delta = sub && starter ? sub.score - starter.score : 0;
          const reserveDelta = reserve && sub ? reserve.score - sub.score : 0;
          return {
            label,
            sub,
            replaces: starter?.player.fullName ?? "\u2014",
            delta,
            reserve,
            reserveDelta
          };
        });
      }
      return this._greedySubs(lineup, subSlotDefs);
    }
    /** Optimizes the 5-1 of `allRankings` (or reads it from cache) and serializes it. */
    static solveFiveOne(allRankings) {
      new _LineupBuilder(allRankings).buildFiveOneLineup();
      const { key: key2 } = _LineupBuilder.cacheEntryOf(
        allRankings,
        _LineupBuilder.FIVE_ONE_STARTERS,
        _LineupBuilder.getFiveOneSubSlots()
      );
      const { best, synergyValue } = _LineupBuilder.cache.get(key2);
      const nm = (sp) => sp?.player.fullName ?? null;
      return {
        starters: best.starters.map(nm),
        subs: best.subs.map(nm),
        reserves: best.reserves.map(nm),
        objective: best.objective,
        synergyValue
      };
    }
    /**
     * Caches a 5-1 computed elsewhere (`solveFiveOne` in a worker):
     * the next `buildFiveOneLineup` on the same rankings reads it back.
     */
    static importFiveOne(allRankings, s) {
      const subSlotDefs = _LineupBuilder.getFiveOneSubSlots();
      const { key: key2, pools } = _LineupBuilder.cacheEntryOf(allRankings, _LineupBuilder.FIVE_ONE_STARTERS, subSlotDefs);
      const find = (role, name) => name === null ? null : pools[role].find((sp) => sp.player.fullName === name) ?? null;
      _LineupBuilder.cache.set(key2, {
        best: {
          starters: _LineupBuilder.FIVE_ONE_STARTERS.map((d, i) => find(d.role, s.starters[i])),
          subs: subSlotDefs.map((d, j) => find(d.role, s.subs[j])),
          reserves: subSlotDefs.map((d, j) => find(d.role, s.reserves[j])),
          objective: s.objective
        },
        synergyValue: s.synergyValue
      });
    }
    /** Pools sorted by score desc and cache key of a lineup problem. */
    static cacheEntryOf(allRankings, starterDefs, subSlotDefs) {
      var _a;
      const pools = {};
      for (const def of [...starterDefs, ...subSlotDefs]) {
        pools[_a = def.role] ?? (pools[_a] = [...allRankings[def.role] ?? []].sort(
          (a, b) => b.score - a.score
        ));
      }
      const key2 = JSON.stringify([
        starterDefs,
        subSlotDefs,
        _LineupBuilder.signSynergy,
        _LineupBuilder.substitutionOrder,
        _LineupBuilder.subObjectiveWeight,
        _LineupBuilder.reserveObjectiveWeight,
        subSlotDefs.map((d) => _LineupBuilder.subWeightOf(d.role)),
        starterDefs.map((d) => _LineupBuilder.starterWeightOf(d.role)),
        Object.entries(pools).map(([r, pool]) => [r, pool.map((sp) => [sp.player.fullName, sp.score, sp.signScore, sp.player.sign])])
      ]);
      return { key: key2, pools };
    }
    // ─── Static helpers ───────────────────────────────────────────────────────
    // Display order = position on the court (serving order):
    // 1 Setter · 2 Front OH · 3 Front MB · 4 Opposite · 5 Back OH · 6 Back MB,
    // then the Libero as 7. Sub-slots follow the same order so that
    // starters, bench and reserves line up visually.
    /** Starter slots in the order of `SerializedLineup.starters`. */
    static getFiveOneStarterDefs() {
      return _LineupBuilder.FIVE_ONE_STARTERS.map((d) => ({ ...d }));
    }
    static getFiveOneSubSlots() {
      return [
        { label: "Sub Setter", role: "setter", replacesSlot: "Setter" },
        { label: "Sub Front OH", role: "outsideHitter", replacesSlot: "Front Outside Hitter" },
        { label: "Sub Front MB", role: "middleBlocker", replacesSlot: "Front Middle Blocker" },
        { label: "Sub OP", role: "oppositeHitter", replacesSlot: "Opposite" },
        { label: "Sub Back OH", role: "outsideHitter", replacesSlot: "Back Outside Hitter" },
        { label: "Sub Back MB", role: "middleBlocker", replacesSlot: "Back Middle Blocker" },
        { label: "Sub Libero", role: "libero", replacesSlot: "Libero" }
      ];
    }
    static getFiveOneOrder() {
      return [
        "Setter",
        "Front Outside Hitter",
        "Front Middle Blocker",
        "Opposite",
        "Back Outside Hitter",
        "Back Middle Blocker",
        "Libero"
      ];
    }
    /**
     * Single-pass MILP starters + substitutes + reserves on the score WITHOUT
     * the sign bonus (chemistry ignored ⇒ sign effects assumed inactive).
     */
    solveModel(starterDefs, subSlotDefs, pools) {
      const nS = starterDefs.length;
      const starterPools = starterDefs.map((d) => pools[d.role] ?? []);
      const nB = subSlotDefs.length;
      const lambdaR = _LineupBuilder.reserveObjectiveWeight;
      const base = (sp) => sp.score - sp.signScore;
      const vars = {};
      const cons = {};
      const seenPlayer = /* @__PURE__ */ new Set();
      const addPlayerCons = (nm) => {
        if (!seenPlayer.has(nm)) {
          cons[`pl_${nm}`] = { max: 1 };
          seenPlayer.add(nm);
        }
      };
      for (let i = 0; i < nS; i++) cons[`sl_${i}`] = { max: 1 };
      for (let j = 0; j < nB; j++) cons[`su_${j}`] = { max: 1 };
      for (let j = 0; j < nB; j++) cons[`re_${j}`] = { max: 1 };
      for (let i = 0; i < nS; i++) {
        for (const sp of starterPools[i]) {
          const nm = sp.player.fullName;
          addPlayerCons(nm);
          vars[`xs_${nm}_${i}`] = {
            obj: _LineupBuilder.starterWeightOf(starterDefs[i].role) * base(sp),
            [`sl_${i}`]: 1,
            [`pl_${nm}`]: 1
          };
        }
      }
      for (let j = 0; j < nB; j++) {
        for (const sp of pools[subSlotDefs[j].role] ?? []) {
          const nm = sp.player.fullName;
          addPlayerCons(nm);
          vars[`xb_${nm}_${j}`] = {
            obj: _LineupBuilder.subWeightOf(subSlotDefs[j].role) * base(sp),
            [`su_${j}`]: 1,
            [`pl_${nm}`]: 1
          };
        }
      }
      for (let j = 0; j < nB; j++) {
        for (const sp of pools[subSlotDefs[j].role] ?? []) {
          const nm = sp.player.fullName;
          addPlayerCons(nm);
          vars[`xr_${nm}_${j}`] = {
            obj: lambdaR * base(sp),
            [`re_${j}`]: 1,
            [`pl_${nm}`]: 1
          };
        }
      }
      for (let i = 0; i < nS; i++) {
        for (let j = 0; j < nB; j++) {
          if (starterDefs[i].role !== subSlotDefs[j].role) continue;
          const cname = `dom_${i}_${j}`;
          cons[cname] = { min: 0 };
          for (const sp of starterPools[i]) {
            const v = vars[`xs_${sp.player.fullName}_${i}`];
            if (v) v[cname] = (v[cname] ?? 0) + base(sp);
          }
          for (const sp of pools[subSlotDefs[j].role] ?? []) {
            const v = vars[`xb_${sp.player.fullName}_${j}`];
            if (v) v[cname] = (v[cname] ?? 0) - base(sp);
          }
        }
      }
      for (let j = 0; j < nB; j++) {
        for (let k = 0; k < nB; k++) {
          if (subSlotDefs[j].role !== subSlotDefs[k].role) continue;
          const cname = `domr_${j}_${k}`;
          cons[cname] = { min: 0 };
          for (const sp of pools[subSlotDefs[j].role] ?? []) {
            const vb = vars[`xb_${sp.player.fullName}_${j}`];
            if (vb) vb[cname] = (vb[cname] ?? 0) + base(sp);
            const vr = vars[`xr_${sp.player.fullName}_${k}`];
            if (vr) vr[cname] = (vr[cname] ?? 0) - base(sp);
          }
        }
      }
      const sol = solve({
        direction: "maximize",
        objective: "obj",
        constraints: cons,
        variables: vars,
        binaries: true
      });
      const starters = new Array(nS).fill(null);
      const subs = new Array(nB).fill(null);
      const reserves = new Array(nB).fill(null);
      if (sol.status === "optimal") {
        const sel = new Map(sol.variables);
        for (let i = 0; i < nS; i++) {
          for (const sp of starterPools[i]) {
            if ((sel.get(`xs_${sp.player.fullName}_${i}`) ?? 0) > 0.5) {
              starters[i] = sp;
              break;
            }
          }
        }
        for (let j = 0; j < nB; j++) {
          for (const sp of pools[subSlotDefs[j].role] ?? []) {
            if ((sel.get(`xb_${sp.player.fullName}_${j}`) ?? 0) > 0.5) {
              subs[j] = sp;
              break;
            }
          }
        }
        for (let j = 0; j < nB; j++) {
          for (const sp of pools[subSlotDefs[j].role] ?? []) {
            if ((sel.get(`xr_${sp.player.fullName}_${j}`) ?? 0) > 0.5) {
              reserves[j] = sp;
              break;
            }
          }
        }
      }
      return {
        starters,
        subs,
        reserves,
        objective: sol.status === "optimal" ? sol.result : -Infinity
      };
    }
    buildOptimalLineup(starterDefs, subSlotDefs, orderConstraints = []) {
      const nS = starterDefs.length;
      const nB = subSlotDefs.length;
      const { key: cacheKey, pools } = _LineupBuilder.cacheEntryOf(this.allRankings, starterDefs, subSlotDefs);
      let cached = _LineupBuilder.cache.get(cacheKey);
      if (!cached) {
        let best = this.solveModel(starterDefs, subSlotDefs, pools);
        let synergyValue = 0;
        if (_LineupBuilder.signSynergy) {
          ({ best, synergyValue } = this.optimizeSignSynergy(starterDefs, subSlotDefs, pools, best, orderConstraints));
        }
        cached = { best, synergyValue };
        _LineupBuilder.cache.set(cacheKey, cached);
      }
      const starters = [...cached.best.starters];
      const subs = [...cached.best.subs];
      const reserves = [...cached.best.reserves];
      const used = /* @__PURE__ */ new Set();
      for (const sp of [...starters, ...subs, ...reserves]) {
        if (sp) used.add(sp.player.fullName);
      }
      for (const { higher, lower } of orderConstraints) {
        const hiIdx = starterDefs.findIndex((d) => d.slot === higher);
        const loIdx = starterDefs.findIndex((d) => d.slot === lower);
        if (hiIdx === -1 || loIdx === -1) continue;
        const hiPlayer = starters[hiIdx];
        const loPlayer = starters[loIdx];
        if (!hiPlayer || !loPlayer) continue;
        if (hiPlayer.score < loPlayer.score) {
          starters[hiIdx] = loPlayer;
          starters[loIdx] = hiPlayer;
          const hiJ = subSlotDefs.findIndex((d) => d.replacesSlot === higher);
          const loJ = subSlotDefs.findIndex((d) => d.replacesSlot === lower);
          if (hiJ !== -1 && loJ !== -1) {
            [subs[hiJ], subs[loJ]] = [subs[loJ], subs[hiJ]];
            [reserves[hiJ], reserves[loJ]] = [reserves[loJ], reserves[hiJ]];
          }
        }
      }
      const lineup = {};
      for (let i = 0; i < nS; i++) {
        lineup[starterDefs[i].slot] = starters[i];
      }
      const subsMap = {};
      const reservesMap = {};
      for (let j = 0; j < nB; j++) {
        subsMap[subSlotDefs[j].replacesSlot] = subs[j];
        reservesMap[subSlotDefs[j].replacesSlot] = reserves[j];
      }
      this.used = used;
      this._lastSubs = subsMap;
      this._lastReserves = reservesMap;
      return { lineup, usedPlayers: new Set(used), synergyValue: lineupChemValue(lineup) };
    }
    // ─── Sign synergy: branch & bound ─────────────────────────────────────────
    //
    // Objective:
    //   F(S, B) = Σ w_role · starters' scores + C(S) + λ·Σ substitutes' scores
    //             + λᵣ·Σ reserves' scores + λ · mean_k [C(S_k) − C(S)]
    //   C(·)  = K·(connected attackers) − Σ sign bonus (signScore) of the
    //           non-setter players whose sign effect is inactive (the score
    //           assumes it active); K = setter's connectionScore
    //   S_k   = court after the k first slots of
    //           `settings.lineup.substitutionOrder` (each starter replaced by
    //           their own substitute, substitutions accumulate, no return;
    //           a slot without substitute leaves the court unchanged).
    //   w_role = `settings.lineup.starterRoleWeights` (default 1), also on the lost
    //           sign bonus in C(·).
    // The starting 7 keeps a fixed weight of 1; the accumulated substitutions
    // add their AVERAGE chemistry gain / loss once, weighted by λ like the
    // substitutes' scores (all 7 players count, so a substitute that breaks
    // the others' effects or links is penalised).
    //
    // Starters: branch & bound, valid upper bounds = optimal assignment
    // without domination (remaining starters + bench + reserves, scores only)
    // + chemistry bound (1 − λ)·Ĉ + λ·mean_k Ĉ_k, where Ĉ is the bound of
    // C(S) (best sign still available per relation) and Ĉ_k the same bound
    // with the k first slots of the order also open to every still-available
    // player (≥ C(S_k)). Bench at each leaf: exact score-only optimum
    // (assignment, then threshold branch & bound if the substitute ≥
    // reserve domination is violated), then local search over the
    // substitutes (see improveBench) with optimal reserves for each
    // candidate bench. The bench part is
    // thus a local optimum (checked against an exhaustive enumeration on
    // small rosters, see tools/verifyLineup.ts).
    optimizeSignSynergy(starterDefs, subSlotDefs, pools, base, orderConstraints) {
      const anySign = Object.values(pools).some((pool) => pool.some((sp) => sp.player.sign));
      if (!anySign || base.objective === -Infinity) return { best: base, synergyValue: 0 };
      const t0 = Date.now();
      const nS = starterDefs.length;
      const lambda = _LineupBuilder.subObjectiveWeight;
      const lambdaR = _LineupBuilder.reserveObjectiveWeight;
      const slotIdx = new Map(starterDefs.map((d, i) => [d.slot, i]));
      const court = FIVE_ONE_COURT.map((slot) => slotIdx.get(slot)).filter((i) => i !== void 0);
      const crole = starterDefs.map((d) => courtRoleOf(d.role));
      const subOf = subSlotDefs.map((d) => slotIdx.get(d.replacesSlot) ?? -1);
      const subSlotOf = /* @__PURE__ */ new Map();
      subOf.forEach((i, j) => {
        if (i >= 0) subSlotOf.set(i, j);
      });
      const subOrder = _LineupBuilder.substitutionOrder.map((slot) => slotIdx.get(slot)).filter((i) => i !== void 0 && court.includes(i));
      const prefixOpen = subOrder.map((_, k) => starterDefs.map((_2, i) => subOrder.slice(0, k + 1).includes(i) && subSlotOf.has(i)));
      const connPts = (pools["setter"] ?? [])[0]?.connectionScore ?? 0;
      const names = [];
      const nameIdx = /* @__PURE__ */ new Map();
      for (const pool of Object.values(pools)) {
        for (const sp of pool) {
          if (nameIdx.has(sp.player.fullName)) continue;
          nameIdx.set(sp.player.fullName, names.length);
          names.push(sp.player.fullName);
        }
      }
      const nP = names.length;
      const idxOf = (sp) => nameIdx.get(sp.player.fullName);
      const roleScore = /* @__PURE__ */ new Map();
      for (const [role, pool] of Object.entries(pools)) {
        roleScore.set(role, new Map(pool.map((sp) => [idxOf(sp), sp])));
      }
      const wS = starterDefs.map((d) => _LineupBuilder.starterWeightOf(d.role));
      const starterPts = new Float64Array(nS * 13);
      starterDefs.forEach((d, i) => {
        if (courtRoleOf(d.role) === "setter") return;
        for (const sp of pools[d.role] ?? []) starterPts[i * 13 + signIndex(sp.player.sign)] = wS[i] * sp.signScore;
      });
      const chemBuf = new Int32Array(nS);
      const chemOfSigs = (sig) => {
        let value = 0;
        for (const m of court) {
          if (sig[m] < 0) continue;
          let c = 0;
          const row = sig[m] * 13;
          for (const o of court) if (o !== m && sig[o] >= 0) c += AFFINITY[row + sig[o]];
          chemBuf[m] = c;
        }
        let setter = -1;
        for (const m of court) if (crole[m] === "setter" && sig[m] >= 0) setter = m;
        for (const m of court) {
          if (sig[m] < 0 || sig[m] === NO_SIGN || crole[m] === "setter") continue;
          if (chemBuf[m] < SIGN_ACTIVATION_THRESHOLD) value -= starterPts[m * 13 + sig[m]];
          if (crole[m] === "hitter" && setter >= 0 && sig[setter] !== NO_SIGN && chemBuf[setter] + chemBuf[m] >= SETTER_SYNERGY_THRESHOLD) value += connPts;
        }
        return value;
      };
      const sigOf = (S2) => S2.map((sp) => sp ? signIndex(sp.player.sign) : -1);
      const starterChem = (S2) => chemOfSigs(sigOf(S2));
      const benchChem = (S2, B) => {
        const sig = sigOf(S2);
        const c0 = chemOfSigs(sig);
        let sum = 0;
        for (const i of subOrder) {
          const j = subSlotOf.get(i);
          const sub = j === void 0 ? null : B[j];
          if (S2[i] && sub) sig[i] = signIndex(sub.player.sign);
          sum += chemOfSigs(sig);
        }
        return subOrder.length ? lambda * (sum / subOrder.length - c0) : 0;
      };
      const assign2 = (used2, starterSlots) => {
        const cols = [];
        for (let p = 0; p < nP; p++) if (!used2.has(p)) cols.push(p);
        const rows = [
          ...starterSlots.map((i) => ({ kind: "s", idx: i, role: starterDefs[i].role })),
          ...subSlotDefs.map((d, j) => ({ kind: "b", idx: j, role: d.role })),
          ...subSlotDefs.map((d, j) => ({ kind: "r", idx: j, role: d.role }))
        ];
        const value = rows.map((row) => cols.map((p) => {
          const sp = roleScore.get(row.role)?.get(p);
          if (!sp) return null;
          return (row.kind === "s" ? wS[row.idx] : row.kind === "b" ? _LineupBuilder.subWeightOf(row.role) : lambdaR) * sp.score;
        }));
        const { total, colOf } = maxAssignment(value, cols.length);
        const at = (kind, j) => {
          const r = rows.findIndex((row) => row.kind === kind && row.idx === j);
          const c = colOf[r];
          return c >= 0 ? roleScore.get(subSlotDefs[j].role).get(cols[c]) : null;
        };
        return { total, at };
      };
      const reservesFor = (inUse, B) => {
        const thr = /* @__PURE__ */ new Map();
        subSlotDefs.forEach((d, j) => thr.set(d.role, Math.min(thr.get(d.role) ?? Infinity, B[j]?.score ?? 0)));
        const cols = [];
        for (let p = 0; p < nP; p++) if (!inUse.has(p)) cols.push(p);
        const value = subSlotDefs.map((d) => cols.map((p) => {
          const sp = roleScore.get(d.role)?.get(p);
          return sp && sp.score <= thr.get(d.role) ? lambdaR * sp.score : null;
        }));
        const { total, colOf } = maxAssignment(value, cols.length);
        const reserves = subSlotDefs.map((d, j) => colOf[j] >= 0 ? roleScore.get(d.role).get(cols[colOf[j]]) : null);
        return { total, reserves };
      };
      const slotsPerRole = /* @__PURE__ */ new Map();
      for (const d of subSlotDefs) slotsPerRole.set(d.role, (slotsPerRole.get(d.role) ?? 0) + 1);
      const benchValue = (S2, usedS, B, floor = -Infinity) => {
        const inUse = new Set(usedS);
        let subs = 0;
        const thr = /* @__PURE__ */ new Map();
        B.forEach((sp, j) => {
          const role = subSlotDefs[j].role;
          thr.set(role, Math.min(thr.get(role) ?? Infinity, sp?.score ?? 0));
          if (sp) {
            inUse.add(idxOf(sp));
            subs += _LineupBuilder.subWeightOf(subSlotDefs[j].role) * sp.score;
          }
        });
        const partial = subs + benchChem(S2, B);
        if (floor > -Infinity) {
          let ub = partial;
          for (const [role, n] of slotsPerRole) {
            const t = thr.get(role);
            let left = n;
            for (const sp of pools[role] ?? []) {
              if (left === 0) break;
              if (sp.score > t || inUse.has(idxOf(sp))) continue;
              ub += lambdaR * sp.score;
              left--;
            }
          }
          if (ub <= floor) return { value: ub, reserves: null };
        }
        const r = reservesFor(inUse, B);
        return { value: partial + r.total, reserves: r.reserves };
      };
      const improveBench = (S2, usedS, B0) => {
        const nB = subSlotDefs.length;
        const eligible = (j, sp) => roleScore.get(subSlotDefs[j].role)?.get(idxOf(sp));
        const freeFor = (j, inB) => (pools[subSlotDefs[j].role] ?? []).filter((sp) => !usedS.has(idxOf(sp)) && !inB.has(idxOf(sp)));
        const maximal = (C) => {
          if (C.every(Boolean)) return true;
          const inC = new Set(C.filter(Boolean).map((sp) => idxOf(sp)));
          return C.every((sp, j) => sp || freeFor(j, inC).length === 0);
        };
        let B = [...B0];
        let cur = benchValue(S2, usedS, B);
        for (; ; ) {
          let bestB = null;
          let bestV = cur.value + 1e-9;
          let bestR = cur;
          const inB = new Set(B.filter(Boolean).map((sp) => idxOf(sp)));
          const tryB = (C) => {
            if (!maximal(C)) return;
            const v = benchValue(S2, usedS, C, bestV);
            if (v.reserves && v.value > bestV) {
              bestV = v.value;
              bestB = C;
              bestR = v;
            }
          };
          for (let j = 0; j < nB; j++) {
            for (const sp of freeFor(j, inB)) {
              const C = [...B];
              C[j] = sp;
              tryB(C);
            }
          }
          for (let j = 0; j < nB; j++) {
            for (let k = 0; k < nB; k++) {
              if (j === k || !B[k]) continue;
              const toJ = eligible(j, B[k]);
              if (!toJ) continue;
              if (j < k || !B[j]) {
                const toK = B[j] ? eligible(k, B[j]) : null;
                if (!B[j] || toK) {
                  const C = [...B];
                  C[j] = toJ;
                  C[k] = toK ?? null;
                  tryB(C);
                }
              }
              if (subSlotDefs[j].role === subSlotDefs[k].role) continue;
              const inC = new Set(inB);
              if (B[j]) inC.delete(idxOf(B[j]));
              for (const sp of freeFor(k, inC)) {
                const C = [...B];
                C[j] = toJ;
                C[k] = eligible(k, sp);
                tryB(C);
              }
            }
          }
          if (!bestB) break;
          B = bestB;
          cur = bestR;
        }
        return { subs: B, reserves: cur.reserves, value: cur.value };
      };
      const cand = starterDefs.map((d) => pools[d.role] ?? []);
      const candIdx = cand.map((pool) => pool.map((sp) => ({ p: idxOf(sp), k: signIndex(sp.player.sign) })));
      const availSigns = (used2) => candIdx.map((pool) => {
        const seen = [];
        for (const { p, k } of pool) if (!used2.has(p) && !seen.includes(k)) seen.push(k);
        return seen;
      });
      const maxAff = new Int8Array(nS * 13);
      const T = new Int32Array(nS);
      const chemBound = (S2, fixed2, avail, open) => {
        const isFixed = (i) => fixed2[i] && !open?.[i];
        const sets = starterDefs.map((_, i) => {
          const own = S2[i] ? signIndex(S2[i].player.sign) : -1;
          if (isFixed(i)) return own >= 0 ? [own] : [];
          if (fixed2[i] && own >= 0 && !avail[i].includes(own)) return [own, ...avail[i]];
          return avail[i];
        });
        const free = starterDefs.map((_, i) => i).filter((i) => !isFixed(i) && sets[i].length > 0);
        if (free.length <= 2) {
          let bestU = -Infinity;
          for (let i = 0; i < nS; i++) T[i] = S2[i] ? signIndex(S2[i].player.sign) : -1;
          const rec = (k) => {
            if (k === free.length) {
              bestU = Math.max(bestU, chemOfSigs(T));
              return;
            }
            for (const sign of sets[free[k]]) {
              T[free[k]] = sign;
              rec(k + 1);
            }
            T[free[k]] = -1;
            rec(k + 1);
          };
          rec(0);
          return bestU;
        }
        const present = court.filter((i) => sets[i].length > 0);
        for (const o of present) {
          for (let k = 0; k < 13; k++) {
            let mx = -128;
            for (const l of sets[o]) {
              const v = AFFINITY[k * 13 + l];
              if (v > mx) mx = v;
            }
            maxAff[o * 13 + k] = mx;
          }
        }
        let value = 0;
        let setter = -1;
        for (const i of present) if (crole[i] === "setter") setter = i;
        const chemUbOf = (m) => {
          let bestC = -Infinity;
          let act = isFixed(m) ? -Infinity : 0;
          for (const k of sets[m]) {
            if (k === NO_SIGN) {
              act = Math.max(act, 0);
              continue;
            }
            let c = 0;
            for (const o of present) if (o !== m) c += maxAff[o * 13 + k];
            if (c > bestC) bestC = c;
            const pts = starterPts[m * 13 + k];
            act = Math.max(act, c >= SIGN_ACTIVATION_THRESHOLD ? Math.max(0, -pts) : -pts);
          }
          return [bestC, act];
        };
        const setterUb = setter >= 0 ? chemUbOf(setter)[0] : -Infinity;
        for (const m of present) {
          if (crole[m] === "setter") continue;
          const [c, act] = chemUbOf(m);
          value += act;
          if (crole[m] === "hitter" && setter >= 0 && setterUb + c >= SETTER_SYNERGY_THRESHOLD) value += connPts;
        }
        return value;
      };
      const statesBound = (S2, fixed2, avail) => prefixOpen.reduce((s, open) => s + chemBound(S2, fixed2, avail, open), 0) / prefixOpen.length;
      const chemTermBound = (S2, fixed2, used2) => {
        const avail = availSigns(used2);
        const b0 = chemBound(S2, fixed2, avail);
        return subOrder.length ? (1 - lambda) * b0 + lambda * statesBound(S2, fixed2, avail) : b0;
      };
      const canon = (S0) => {
        const S2 = [...S0];
        for (const { higher, lower } of orderConstraints) {
          const hi = slotIdx.get(higher), lo = slotIdx.get(lower);
          if (hi === void 0 || lo === void 0 || !S2[hi] || !S2[lo]) continue;
          if (S2[hi].score < S2[lo].score) [S2[hi], S2[lo]] = [S2[lo], S2[hi]];
        }
        return S2;
      };
      let best = base;
      let bestTotal = -Infinity;
      let bestS = base.starters;
      const scoreSum = (S2) => S2.reduce((s, sp, i) => s + wS[i] * (sp?.score ?? 0), 0);
      const usedOf = (S2) => new Set(S2.filter(Boolean).map((sp) => idxOf(sp)));
      const allFixed = new Array(nS).fill(true);
      const consider = (S0) => {
        const S2 = canon(S0);
        const usedS = usedOf(S2);
        const c0 = starterChem(S2);
        const starterPart = scoreSum(S2) + c0;
        const a = assign2(usedS, []);
        const chemUb = subOrder.length ? lambda * (statesBound(S2, allFixed, availSigns(usedS)) - c0) : 0;
        if (starterPart + a.total + chemUb <= bestTotal + 1e-9) return;
        let subs = subSlotDefs.map((_, j) => a.at("b", j));
        const reserves = subSlotDefs.map((_, j) => a.at("r", j));
        const dominated = subSlotDefs.every((dj, j) => subSlotDefs.every((dk, k) => dj.role !== dk.role || (subs[j]?.score ?? 0) >= (reserves[k]?.score ?? 0)));
        if (!dominated) subs = this.solveBench(subSlotDefs, pools, S2, () => 0).subs;
        const sol = improveBench(S2, usedS, subs);
        const total = starterPart + sol.value;
        if (total > bestTotal + 1e-9) {
          bestTotal = total;
          bestS = S2;
          best = {
            starters: S2,
            subs: sol.subs,
            reserves: sol.reserves,
            objective: scoreSum(S2) + sol.value
          };
        }
      };
      consider(base.starters);
      for (const S2 of this.localSearch(
        starterDefs,
        pools,
        base.starters,
        (S3) => scoreSum(S3) + starterChem(S3)
      )) {
        consider(S2);
      }
      const prevSameRole = starterDefs.map((d, i) => starterDefs.findIndex((e, k) => k < i && e.role === d.role));
      const S = new Array(nS).fill(null);
      const fixed = new Array(nS).fill(false);
      const pick = new Array(nS).fill(-1);
      const used = /* @__PURE__ */ new Set();
      const assignBound = (fromSlot) => assign2(used, Array.from({ length: nS - fromSlot }, (_, k) => fromSlot + k)).total;
      let timedOut = false;
      let nodes = 0;
      const dfs = (i, partial) => {
        if (timedOut) return;
        if ((++nodes & 255) === 0 && Date.now() - t0 > _LineupBuilder.synergyTimeLimitMs) {
          timedOut = true;
          return;
        }
        if (i === nS) {
          consider(S);
          return;
        }
        const start2 = prevSameRole[i] >= 0 ? pick[prevSameRole[i]] + 1 : 0;
        const restAssign = assignBound(i + 1);
        const rest = restAssign + chemTermBound(S, fixed, used);
        let any = false;
        for (let c = start2; c < cand[i].length; c++) {
          const sp = cand[i][c];
          const p = idxOf(sp);
          if (used.has(p)) continue;
          any = true;
          const pts = wS[i] * sp.score;
          if (partial + pts + rest <= bestTotal + 1e-9) break;
          used.add(p);
          S[i] = sp;
          pick[i] = c;
          fixed[i] = true;
          const syn = chemTermBound(S, fixed, used);
          if (partial + pts + restAssign + syn > bestTotal + 1e-9 && partial + pts + assignBound(i + 1) + syn > bestTotal + 1e-9) {
            dfs(i + 1, partial + pts);
          }
          used.delete(p);
          S[i] = null;
          pick[i] = -1;
          fixed[i] = false;
        }
        if (!any) {
          pick[i] = cand[i].length;
          fixed[i] = true;
          dfs(i + 1, partial);
          pick[i] = -1;
          fixed[i] = false;
        }
      };
      dfs(0, 0);
      if (timedOut) {
        console.warn(
          `\u26A0\uFE0F  Sign chemistry: ${_LineupBuilder.synergyTimeLimitMs / 1e3} s time limit reached, lineup = best found so far (optimality not proven).`
        );
      }
      return { best, synergyValue: starterChem(bestS) };
    }
    /**
     * Local search (single and double replacements): provides good
     * starting starter sets to the branch & bound (faster pruning).
     */
    localSearch(starterDefs, pools, start2, value) {
      const nS = starterDefs.length;
      const candidates = (S, i) => {
        const inS = new Set(S.filter(Boolean).map((sp) => sp.player.fullName));
        return (pools[starterDefs[i].role] ?? []).filter((sp) => !inS.has(sp.player.fullName));
      };
      const path = [];
      let cur = [...start2];
      let curVal = value(cur);
      for (let improved = true; improved; ) {
        improved = false;
        let bestS = null;
        let bestVal = curVal + 1e-9;
        const tryS = (S) => {
          const v = value(S);
          if (v > bestVal) {
            bestVal = v;
            bestS = [...S];
          }
        };
        for (let i = 0; i < nS; i++) {
          for (const ci of candidates(cur, i)) {
            const Si = [...cur];
            Si[i] = ci;
            tryS(Si);
            for (let k = i + 1; k < nS; k++) {
              for (const ck of candidates(Si, k)) {
                const Sk = [...Si];
                Sk[k] = ck;
                tryS(Sk);
              }
            }
          }
        }
        if (bestS) {
          cur = bestS;
          curVal = bestVal;
          improved = true;
          path.push(cur);
        }
      }
      return path.reverse();
    }
    /**
     * EXACT bench + reserve optimum with FIXED starters. Objective: λ·score +
     * per-slot bonus (substitutes; 0 here: score-only starting bench of the
     * chemistry local search) + λᵣ·score (reserves);
     * substitute ≥ reserve domination per role (empty substitute slot ⇒ no
     * reserve). No starter ≥ substitute domination: the
     * starters are chosen by the global objective (chemistry included), a
     * player left out for chemistry can go to the bench (Δ > 0).
     *
     * The domination of a role r is equivalent to a threshold t_r: substitutes ≥ t_r ≥
     * reserves. Branch & bound over threshold intervals [lo, hi]:
     * relaxation = assignment (Hungarian) with substitutes ≥ lo (and filled if
     * lo > 0) and reserves ≤ hi; on violation (min substitute s <
     * max reserve v), split at m = (s + v) / 2: t ≤ m (reserves ≤ m)
     * or t ≥ m (substitutes ≥ m), both excluding the current solution.
     * (The equivalent yalps MILP could take several minutes per call
     * when scores are close.)
     */
    solveBench(subSlotDefs, pools, starters, bonus) {
      const lambdaR = _LineupBuilder.reserveObjectiveWeight;
      const nB = subSlotDefs.length;
      const inS = new Set(starters.filter(Boolean).map((sp) => sp.player.fullName));
      const colIdx = /* @__PURE__ */ new Map();
      const free = subSlotDefs.map((d) => (pools[d.role] ?? []).filter((sp) => !inS.has(sp.player.fullName)));
      for (const list of free) for (const sp of list) {
        if (!colIdx.has(sp.player.fullName)) colIdx.set(sp.player.fullName, colIdx.size);
      }
      const nC = colIdx.size;
      const at = free.map((list) => {
        const row = new Array(nC).fill(null);
        for (const sp of list) row[colIdx.get(sp.player.fullName)] = sp;
        return row;
      });
      const subVal = at.map((row, j) => row.map((sp) => sp ? _LineupBuilder.subWeightOf(subSlotDefs[j].role) * sp.score + bonus(sp, j) : 0));
      const roles = [...new Set(subSlotDefs.map((d) => d.role))];
      const roleOf = subSlotDefs.map((d) => roles.indexOf(d.role));
      let best = {
        subs: subSlotDefs.map(() => null),
        reserves: subSlotDefs.map(() => null),
        objective: -Infinity
      };
      const node = (lo, hi) => {
        const value = [];
        const required = [];
        for (let j = 0; j < nB; j++) {
          const l = lo[roleOf[j]];
          value.push(at[j].map((sp, c) => sp && sp.score >= l ? subVal[j][c] : null));
          required.push(l > 0);
        }
        for (let k = 0; k < nB; k++) {
          const h = hi[roleOf[k]];
          value.push(at[k].map((sp) => sp && sp.score <= h ? lambdaR * sp.score : null));
          required.push(false);
        }
        const { total, colOf } = maxAssignment(value, nC, required);
        if (total <= best.objective + 1e-9) return;
        const subs = subSlotDefs.map((_, j) => colOf[j] >= 0 ? at[j][colOf[j]] : null);
        const reserves = subSlotDefs.map((_, k) => colOf[nB + k] >= 0 ? at[k][colOf[nB + k]] : null);
        let worst = -1, cut = 0, gap = 1e-9;
        roles.forEach((_, r) => {
          let sMin = Infinity, vMax = -Infinity;
          for (let j = 0; j < nB; j++) {
            if (roleOf[j] !== r) continue;
            sMin = Math.min(sMin, subs[j]?.score ?? 0);
            if (reserves[j]) vMax = Math.max(vMax, reserves[j].score);
          }
          if (vMax - sMin > gap) {
            gap = vMax - sMin;
            worst = r;
            cut = (sMin + vMax) / 2;
          }
        });
        if (worst < 0) {
          best = { subs, reserves, objective: total };
          return;
        }
        node(lo, hi.map((h, r) => r === worst ? Math.min(h, cut) : h));
        node(lo.map((l, r) => r === worst ? Math.max(l, cut) : l), hi);
      };
      node(roles.map(() => -Infinity), roles.map(() => Infinity));
      return best;
    }
    // ─── Greedy fallback (backward compatibility of standalone getSubstitutes) ─
    _greedySubs(lineup, subSlotDefs) {
      const usedForSubs = new Set(this.used);
      const substitutes = [];
      for (const { label, role, replacesSlot } of subSlotDefs) {
        const ranked = this.allRankings[role] ?? [];
        const sub = ranked.find((s) => !usedForSubs.has(s.player.fullName)) ?? null;
        const starter = lineup[replacesSlot] ?? null;
        if (sub) usedForSubs.add(sub.player.fullName);
        const delta = sub && starter ? sub.score - starter.score : 0;
        substitutes.push({
          label,
          sub,
          replaces: starter?.player.fullName ?? "\u2014",
          delta,
          reserve: null,
          reserveDelta: 0
        });
      }
      substitutes.forEach((entry, j) => {
        if (!entry.sub) return;
        const ranked = this.allRankings[subSlotDefs[j].role] ?? [];
        const reserve = ranked.find((s) => !usedForSubs.has(s.player.fullName)) ?? null;
        if (reserve) {
          usedForSubs.add(reserve.player.fullName);
          entry.reserve = reserve;
          entry.reserveDelta = reserve.score - entry.sub.score;
        }
      });
      return substitutes;
    }
  };
  /** Already optimized results, keyed by pool contents (see buildOptimalLineup). */
  _LineupBuilder.cache = /* @__PURE__ */ new Map();
  // ─── Public API (signatures unchanged) ────────────────────────────────────
  _LineupBuilder.FIVE_ONE_STARTERS = [
    { slot: "Setter", role: "setter" },
    { slot: "Libero", role: "libero" },
    { slot: "Front Outside Hitter", role: "outsideHitter" },
    { slot: "Back Outside Hitter", role: "outsideHitter" },
    { slot: "Front Middle Blocker", role: "middleBlocker" },
    { slot: "Back Middle Blocker", role: "middleBlocker" },
    { slot: "Opposite", role: "oppositeHitter" }
  ];
  var LineupBuilder = _LineupBuilder;
  onSettingsChange.push(() => LineupBuilder.clearCache());

  function rankAll(players, params) {
    const out = {};
    for (const role of Object.keys(params.roles)) {
      out[role] = rankForRole(players, params.roles[role], role);
    }
    return out;
  }
  function starterTotal(players, params) {
    const res = new LineupBuilder(rankAll(players, params)).buildFiveOneLineup();
    return Object.values(res.lineup).reduce((s, sp) => s + (sp?.score ?? 0), 0) + res.synergyValue;
  }
  var isAcademy = (p) => p.position === ACADEMY_POSITION;
  function splitActive(players) {
    const active = players.filter((p) => !isAcademy(p));
    return {
      academy: players.filter(isAcademy),
      improving: active.filter((p) => p.progress === "Improving"),
      retiring: active.filter((p) => p.progress === "Considering retirement"),
      decliners: active.filter((p) => p.progress === "Starting to decline")
    };
  }
  function analyzeAvailability(players, params) {
    const { academy, improving, retiring, decliners } = splitActive(players);
    const base = improving.length > 0 ? starterTotal(improving, params) : 0;
    const declining = decliners.map((player) => {
      const gain = starterTotal([...improving, player], params) - base;
      return { player, gain, kept: gain >= SETTINGS.availability.declineExceptionalMinGain };
    }).sort((a, b) => b.gain - a.gain);
    const pool = [...improving, ...declining.filter((d) => d.kept).map((d) => d.player)];
    return { pool, academy, declining, retiring };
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

  var positions_5_1_default = { _source: "Placements 5-1 : ceux de la ligue (Pearys, preset actif) corrig\xE9s \xE0 la main dans l'\xE9cran de l'event (\xC2ge des Mythologies, 12/11/2026). Ordre S-OH-MB-OP-OH-MB, passeur emplacement 1 (le plan). Cl\xE9s : phase \u2192 rotation (= zone du passeur) \u2192 zone ; d = distance au filet, r = lat\xE9ral. R1 sans permutation (OH attaque \xE0 droite, OP \xE0 gauche). R1 service : OH (zone 2) et OP (zone 4) invers\xE9s (permutation oubli\xE9e, 13/11/2026). ; DEF_M en V sur les 6 rotations (OH arri\xE8re au fond au centre 7,9 m, lib\xE9ro \xE0 gauche et l\u2019autre arri\xE8re \xE0 droite \xE0 5,6 m), 18/11/2026 ; triple contre (27/11/2026) : DEF_L / DEF_M / DEF_R, les 3 avants au filet c\xF4t\xE9 attaque ; arri\xE8res de DEF_L / DEF_R remis \xE0 ceux du 12/11 (\u2248 6 / 6,1 / 7,3 m, 15/12/2026 : l'arri\xE8re remont\xE9 \xE0 4,5 m du 27/11 faisait monter le kill adverse sur les c\xF4t\xE9s ; DRO, triple contre avec ces arri\xE8res, d\xE9fend bien)", coords: { DEF_L: { "1": { "1": { d: 6.1, r: 2.85 }, "2": { d: 0.4, r: -2 }, "3": { d: 0.4, r: -3.7 }, "4": { d: 0.4, r: -2.9 }, "5": { d: 6, r: -3.4 }, "6": { d: 7.3, r: 0.2 } }, "2": { "1": { d: 6.55, r: -3.15 }, "2": { d: 0.4, r: -2 }, "3": { d: 0.4, r: -3.7 }, "4": { d: 0.4, r: -2.9 }, "5": { d: 6.3, r: 2.9 }, "6": { d: 7.6, r: -0.2 } }, "3": { "1": { d: 7.45, r: 0.05 }, "2": { d: 0.4, r: -2.9 }, "3": { d: 0.4, r: -2 }, "4": { d: 0.4, r: -3.7 }, "5": { d: 6.15, r: -3.25 }, "6": { d: 6.15, r: 3.15 } }, "4": { "1": { d: 6.2, r: 2.9 }, "2": { d: 0.4, r: -3.7 }, "3": { d: 0.4, r: -2.9 }, "4": { d: 0.4, r: -2 }, "5": { d: 7.35, r: 0.05 }, "6": { d: 7.05, r: -2.9 } }, "5": { "1": { d: 6.5, r: -3.25 }, "2": { d: 0.4, r: -2 }, "3": { d: 0.4, r: -3.7 }, "4": { d: 0.4, r: -2.9 }, "5": { d: 6.25, r: 2.95 }, "6": { d: 7.5, r: -0.1 } }, "6": { "1": { d: 7.65, r: 0.05 }, "2": { d: 0.4, r: -2.9 }, "3": { d: 0.4, r: -2 }, "4": { d: 0.4, r: -3.7 }, "5": { d: 6.8, r: -3.25 }, "6": { d: 6.2, r: 2.75 } } }, DEF_M: { "1": { "1": { d: 5.6, r: 3.5 }, "2": { d: 0.4, r: -0.8 }, "3": { d: 0.4, r: 0 }, "4": { d: 0.4, r: 0.8 }, "5": { d: 7.9, r: 0.3 }, "6": { d: 5.6, r: -3.2 } }, "2": { "1": { d: 5.6, r: -3.2 }, "2": { d: 0.4, r: 0.8 }, "3": { d: 0.4, r: -0.8 }, "4": { d: 0.4, r: 0 }, "5": { d: 5.6, r: 3.5 }, "6": { d: 7.9, r: 0.3 } }, "3": { "1": { d: 7.9, r: 0.3 }, "2": { d: 0.4, r: 0 }, "3": { d: 0.4, r: 0.8 }, "4": { d: 0.4, r: -0.8 }, "5": { d: 5.6, r: -3.2 }, "6": { d: 5.6, r: 3.5 } }, "4": { "1": { d: 5.6, r: 3.5 }, "2": { d: 0.4, r: -0.8 }, "3": { d: 0.4, r: 0 }, "4": { d: 0.4, r: 0.8 }, "5": { d: 7.9, r: 0.3 }, "6": { d: 5.6, r: -3.2 } }, "5": { "1": { d: 5.6, r: -3.2 }, "2": { d: 0.4, r: 0.8 }, "3": { d: 0.4, r: -0.8 }, "4": { d: 0.4, r: 0 }, "5": { d: 5.6, r: 3.5 }, "6": { d: 7.9, r: 0.3 } }, "6": { "1": { d: 7.9, r: 0.3 }, "2": { d: 0.4, r: 0 }, "3": { d: 0.4, r: 0.8 }, "4": { d: 0.4, r: -0.8 }, "5": { d: 5.6, r: -3.2 }, "6": { d: 5.6, r: 3.5 } } }, DEF_R: { "1": { "1": { d: 6.7, r: 3.35 }, "2": { d: 0.4, r: 2.9 }, "3": { d: 0.4, r: 3.7 }, "4": { d: 0.4, r: 2 }, "5": { d: 7.7, r: 0.4 }, "6": { d: 6.3, r: -2.65 } }, "2": { "1": { d: 6.15, r: -2.65 }, "2": { d: 0.4, r: 3.7 }, "3": { d: 0.4, r: 2 }, "4": { d: 0.4, r: 2.9 }, "5": { d: 7.15, r: 3.3 }, "6": { d: 7.8, r: 0.1 } }, "3": { "1": { d: 7.7, r: -0.1 }, "2": { d: 0.4, r: 2.9 }, "3": { d: 0.4, r: 3.7 }, "4": { d: 0.4, r: 2 }, "5": { d: 5.8, r: -2.75 }, "6": { d: 6.65, r: 3.4 } }, "4": { "1": { d: 7, r: 3.25 }, "2": { d: 0.4, r: 2 }, "3": { d: 0.4, r: 2.9 }, "4": { d: 0.4, r: 3.7 }, "5": { d: 7.55, r: -0.55 }, "6": { d: 5.35, r: -2.95 } }, "5": { "1": { d: 5.9, r: -2.95 }, "2": { d: 0.4, r: 3.7 }, "3": { d: 0.4, r: 2 }, "4": { d: 0.4, r: 2.9 }, "5": { d: 6.95, r: 3.25 }, "6": { d: 7.7, r: -0.4 } }, "6": { "1": { d: 7.75, r: -0.25 }, "2": { d: 0.4, r: 2.9 }, "3": { d: 0.4, r: 3.7 }, "4": { d: 0.4, r: 2 }, "5": { d: 5.7, r: -2.75 }, "6": { d: 6.8, r: 3.35 } } }, SERVE: { "1": { "1": { d: 10.05, r: 2.6 }, "2": { d: 0.6, r: 2.75 }, "3": { d: 0.5, r: 0 }, "4": { d: 0.5, r: -2.5 }, "5": { d: 6.65, r: 0.1 }, "6": { d: 4.7, r: -2 } }, "2": { "1": { d: 9.6, r: -3.2 }, "2": { d: 0.6, r: 2.35 }, "3": { d: 0.6, r: -2.55 }, "4": { d: 0.5, r: -0.2 }, "5": { d: 5, r: 3.25 }, "6": { d: 7.4, r: 0.15 } }, "3": { "1": { d: 10.1, r: -0.3 }, "2": { d: 0.55, r: -0.05 }, "3": { d: 0.6, r: 2.45 }, "4": { d: 0.6, r: -2.7 }, "5": { d: 5.3, r: -2.75 }, "6": { d: 5.3, r: 2.7 } }, "4": { "1": { d: 9.6, r: 2.45 }, "2": { d: 0.5, r: -2.5 }, "3": { d: 0.5, r: 0 }, "4": { d: 0.5, r: 2.4 }, "5": { d: 6.5, r: 0 }, "6": { d: 5, r: -2.5 } }, "5": { "1": { d: 10, r: -2.5 }, "2": { d: 0.65, r: 2.8 }, "3": { d: 0.8, r: -2.85 }, "4": { d: 0.6, r: 0.05 }, "5": { d: 4.75, r: 2.85 }, "6": { d: 6.95, r: 0 } }, "6": { "1": { d: 10, r: 0 }, "2": { d: 0.45, r: 0.05 }, "3": { d: 0.5, r: 2.45 }, "4": { d: 0.45, r: -2.8 }, "5": { d: 4.6, r: -2.65 }, "6": { d: 4.7, r: 2.6 } } }, ATK_Z1: { "1": { "1": { d: 0.5, r: 1.5 }, "2": { d: 3.75, r: -5 }, "3": { d: 3, r: 0.25 }, "4": { d: 3.75, r: 5 }, "5": { d: 6.5, r: 0 }, "6": { d: 4.5, r: -2.5 } }, "2": { "1": { d: 5.1, r: -2 }, "2": { d: 1.5, r: 2.3 }, "3": { d: 2.95, r: -2.75 }, "4": { d: 4.25, r: 2 }, "5": { d: 6.4, r: 5.05 }, "6": { d: 4.85, r: 0.15 } }, "3": { "1": { d: 6.5, r: -0.15 }, "2": { d: 3, r: 0.35 }, "3": { d: 1.75, r: 2.4 }, "4": { d: 1.2, r: -2.3 }, "5": { d: 3.7, r: -2.5 }, "6": { d: 5.4, r: 5.2 } }, "4": { "1": { d: 6.5, r: 4.9 }, "2": { d: 3.25, r: 0.35 }, "3": { d: 3, r: 0.25 }, "4": { d: 0.95, r: 1.75 }, "5": { d: 5.15, r: 3.1 }, "6": { d: 5.7, r: 3.05 } }, "5": { "1": { d: 4.65, r: -2.35 }, "2": { d: 3.65, r: 4.8 }, "3": { d: 1.6, r: -1.8 }, "4": { d: 3.05, r: 0.4 }, "5": { d: 2.35, r: 2.35 }, "6": { d: 5.7, r: -2.55 } }, "6": { "1": { d: 6.2, r: -0.4 }, "2": { d: 3, r: 0.2 }, "3": { d: 3.65, r: 5.2 }, "4": { d: 5.7, r: 0.45 }, "5": { d: 3.5, r: -3 }, "6": { d: 2.7, r: 2.05 } } }, ATK_Z2: { "1": { "1": { d: 2.05, r: 1.65 }, "2": { d: 0.5, r: -4 }, "3": { d: 1, r: -2.5 }, "4": { d: 3.5, r: 0.75 }, "5": { d: 4.45, r: 0.05 }, "6": { d: 4.45, r: 3.15 } }, "2": { "1": { d: 4.65, r: -0.8 }, "2": { d: 0.75, r: 1.75 }, "3": { d: 1.85, r: -1.75 }, "4": { d: 1.7, r: 2.2 }, "5": { d: 2.15, r: 4.25 }, "6": { d: 6.25, r: 2 } }, "3": { "1": { d: 4.5, r: 1.5 }, "2": { d: 0.9, r: 0.3 }, "3": { d: 1.85, r: 2.5 }, "4": { d: 1.7, r: -1.95 }, "5": { d: 2.95, r: -1.75 }, "6": { d: 2.25, r: 3.2 } }, "4": { "1": { d: 3.5, r: 0.75 }, "2": { d: 0.5, r: -4 }, "3": { d: 1, r: -2.5 }, "4": { d: 2.55, r: 1.4 }, "5": { d: 3.4, r: -0.05 }, "6": { d: 3.8, r: -3.45 } }, "5": { "1": { d: 4.3, r: 3.15 }, "2": { d: 0.9, r: 3.7 }, "3": { d: 2.4, r: -2.2 }, "4": { d: 2, r: 2.35 }, "5": { d: 1.5, r: 2.2 }, "6": { d: 4.6, r: 3.4 } }, "6": { "1": { d: 2.9, r: 1.2 }, "2": { d: 0.8, r: 0.35 }, "3": { d: 2.4, r: 3 }, "4": { d: 5.8, r: 0.05 }, "5": { d: 2.9, r: -2.65 }, "6": { d: 2.35, r: 2.25 } } }, ATK_Z3: { "1": { "1": { d: 2.1, r: 2.2 }, "2": { d: 3.65, r: -1.7 }, "3": { d: 0.75, r: 0.5 }, "4": { d: 2.25, r: 2.6 }, "5": { d: 5.2, r: 0.05 }, "6": { d: 2.65, r: -1.95 } }, "2": { "1": { d: 3.5, r: -3.45 }, "2": { d: 1.95, r: 2.1 }, "3": { d: 0.9, r: -4.15 }, "4": { d: 1.8, r: -2.5 }, "5": { d: 3.4, r: 0.5 }, "6": { d: 4.95, r: 0.45 } }, "3": { "1": { d: 5.1, r: 3.15 }, "2": { d: 1.85, r: 2.6 }, "3": { d: 0.8, r: 1.75 }, "4": { d: 2.15, r: -1.7 }, "5": { d: 4.9, r: -1.25 }, "6": { d: 1.9, r: 4.15 } }, "4": { "1": { d: 2.25, r: 2.6 }, "2": { d: 2.5, r: -2.45 }, "3": { d: 0.75, r: 0.5 }, "4": { d: 1.95, r: 2.15 }, "5": { d: 3.1, r: 1.3 }, "6": { d: 3.85, r: -2.3 } }, "5": { "1": { d: 3.6, r: -3.25 }, "2": { d: 3.55, r: 0.75 }, "3": { d: 1, r: -4.1 }, "4": { d: 2.05, r: -2.65 }, "5": { d: 1.35, r: 1.7 }, "6": { d: 4, r: -0.65 } }, "6": { "1": { d: 3.75, r: 3.45 }, "2": { d: 1.05, r: -0.1 }, "3": { d: 0.8, r: 4 }, "4": { d: 4.3, r: 3.25 }, "5": { d: 4.45, r: 2.95 }, "6": { d: 1.9, r: 1.5 } } }, ATK_Z4: { "1": { "1": { d: 1.15, r: 1.6 }, "2": { d: 3.8, r: 0.5 }, "3": { d: 1, r: 0.3 }, "4": { d: 0.5, r: 4 }, "5": { d: 4.45, r: 3.35 }, "6": { d: 3.85, r: -3 } }, "2": { "1": { d: 2.85, r: -2.15 }, "2": { d: 2.1, r: 2.25 }, "3": { d: 2.05, r: -2.75 }, "4": { d: 0.9, r: 0.05 }, "5": { d: 2.75, r: 3.05 }, "6": { d: 5.55, r: 0.55 } }, "3": { "1": { d: 4.25, r: 0.3 }, "2": { d: 2.1, r: -2.45 }, "3": { d: 2.1, r: 1.75 }, "4": { d: 0.8, r: -3.95 }, "5": { d: 3.6, r: -3.05 }, "6": { d: 3.6, r: 1.45 } }, "4": { "1": { d: 2.25, r: 4 }, "2": { d: 2.25, r: -1.75 }, "3": { d: 0.75, r: 1.5 }, "4": { d: 1.5, r: 2.25 }, "5": { d: 6, r: 2.25 }, "6": { d: 5, r: -0.75 } }, "5": { "1": { d: 3.4, r: -2.5 }, "2": { d: 2.25, r: 2.85 }, "3": { d: 1.9, r: -2.45 }, "4": { d: 0.8, r: 0.35 }, "5": { d: 1.55, r: 2.1 }, "6": { d: 4.5, r: 2.05 } }, "6": { "1": { d: 3.3, r: -0.45 }, "2": { d: 1, r: -1.4 }, "3": { d: 3.45, r: 0.9 }, "4": { d: 0.7, r: -3.9 }, "5": { d: 4.15, r: -3.25 }, "6": { d: 2.05, r: 1.9 } } }, ATK_Z5: { "1": { "1": { d: 2.1, r: 2.15 }, "2": { d: 3.15, r: -0.2 }, "3": { d: 1, r: -0.05 }, "4": { d: 3.75, r: 5 }, "5": { d: 6.5, r: 0 }, "6": { d: 3.8, r: -2.6 } }, "2": { "1": { d: 4.9, r: 1.5 }, "2": { d: 1.1, r: 2.05 }, "3": { d: 2.8, r: -2.65 }, "4": { d: 1.1, r: 0.2 }, "5": { d: 6.4, r: 5.05 }, "6": { d: 5.85, r: 3.15 } }, "3": { "1": { d: 4.2, r: -2.4 }, "2": { d: 3, r: 0.35 }, "3": { d: 2.8, r: 2.05 }, "4": { d: 2.4, r: -5.15 }, "5": { d: 4.6, r: -2.55 }, "6": { d: 5.4, r: 5.2 } }, "4": { "1": { d: 6.5, r: 4.9 }, "2": { d: 3.1, r: -2.95 }, "3": { d: 3, r: 0.25 }, "4": { d: 2.5, r: 2 }, "5": { d: 6.5, r: 0 }, "6": { d: 5.35, r: -1.35 } }, "5": { "1": { d: 4.65, r: -2.35 }, "2": { d: 3.65, r: 4.8 }, "3": { d: 2.9, r: -5.15 }, "4": { d: 3.05, r: 0.4 }, "5": { d: 0.75, r: 1.7 }, "6": { d: 6.4, r: -0.05 } }, "6": { "1": { d: 6.2, r: -0.4 }, "2": { d: 3, r: 0.2 }, "3": { d: 3.65, r: 5.2 }, "4": { d: 4.75, r: -3.55 }, "5": { d: 4.5, r: -2.45 }, "6": { d: 2.2, r: 1.3 } } }, ATK_Z6: { "1": { "1": { d: 2.8, r: 2.3 }, "2": { d: 3.75, r: -5 }, "3": { d: 3, r: 0.25 }, "4": { d: 3.75, r: 5 }, "5": { d: 4.85, r: -2 }, "6": { d: 4.5, r: -2.5 } }, "2": { "1": { d: 4, r: -2.35 }, "2": { d: 1.9, r: 2.15 }, "3": { d: 4.3, r: -3.05 }, "4": { d: 1.05, r: 0.45 }, "5": { d: 6.4, r: 5.05 }, "6": { d: 6.55, r: -0.6 } }, "3": { "1": { d: 5.4, r: 3.35 }, "2": { d: 3, r: 0.35 }, "3": { d: 1, r: 1.9 }, "4": { d: 2.45, r: -1.95 }, "5": { d: 4.65, r: 1.85 }, "6": { d: 5.4, r: 5.2 } }, "4": { "1": { d: 6.5, r: 4.9 }, "2": { d: 5.5, r: -3.5 }, "3": { d: 3, r: 0.25 }, "4": { d: 2.5, r: 1.1 }, "5": { d: 6.5, r: 0 }, "6": { d: 4.5, r: -2.5 } }, "5": { "1": { d: 4.65, r: -2.35 }, "2": { d: 3.65, r: 4.8 }, "3": { d: 4.05, r: -2.55 }, "4": { d: 3.05, r: 0.4 }, "5": { d: 3, r: 2.05 }, "6": { d: 6.4, r: -0.05 } }, "6": { "1": { d: 6.2, r: -0.4 }, "2": { d: 3, r: 0.2 }, "3": { d: 3.65, r: 5.2 }, "4": { d: 3.55, r: -5.2 }, "5": { d: 4.5, r: -2.45 }, "6": { d: 0.65, r: 1.3 } } }, ATTACK: { "1": { "1": { d: 0.6, r: 2.55 }, "2": { d: 2.44, r: 5.24 }, "3": { d: 2.8, r: 0.4 }, "4": { d: 2.7, r: -4.7 }, "5": { d: 5.55, r: -0.3 }, "6": { d: 4.65, r: -2.4 } }, "2": { "1": { d: 5.1, r: -2.25 }, "2": { d: 0.8, r: 2.1 }, "3": { d: 2.6, r: -4.98 }, "4": { d: 2.7, r: 0.25 }, "5": { d: 4.72, r: 4.7 }, "6": { d: 5.95, r: 0.03 } }, "3": { "1": { d: 5.5, r: 0 }, "2": { d: 2.85, r: 0.55 }, "3": { d: 0.7, r: 2.45 }, "4": { d: 2.73, r: -4.91 }, "5": { d: 4.35, r: -2.1 }, "6": { d: 4.57, r: 4.58 } }, "4": { "1": { d: 4.47, r: 4.52 }, "2": { d: 3.64, r: -5.15 }, "3": { d: 2.75, r: 0.2 }, "4": { d: 0.85, r: 2.3 }, "5": { d: 4.9, r: -0.4 }, "6": { d: 4.9, r: -2.1 } }, "5": { "1": { d: 5.25, r: -2.05 }, "2": { d: 2.69, r: 4.75 }, "3": { d: 3.65, r: -3.9 }, "4": { d: 2.85, r: 0.2 }, "5": { d: 0.75, r: 2.05 }, "6": { d: 4.9, r: -0.4 } }, "6": { "1": { d: 4.85, r: -0.12 }, "2": { d: 2.72, r: 0.75 }, "3": { d: 2.59, r: 4.67 }, "4": { d: 3.62, r: -5.15 }, "5": { d: 4.9, r: -2.45 }, "6": { d: 0.9, r: 2.4 } } }, DEFENCE: { "1": { "1": { d: 5, r: 3 }, "2": { d: 0.5, r: 3.3 }, "3": { d: 0.5, r: 0 }, "4": { d: 0.5, r: -2.9 }, "5": { d: 6.8, r: 0.2 }, "6": { d: 5.1, r: -1.95 } }, "2": { "1": { d: 4.85, r: -2.1 }, "2": { d: 0.6, r: 2.65 }, "3": { d: 0.65, r: -3 }, "4": { d: 0.65, r: -0.1 }, "5": { d: 5, r: 3.05 }, "6": { d: 7.25, r: 0.4 } }, "3": { "1": { d: 7.65, r: 0.2 }, "2": { d: 0.5, r: 0.2 }, "3": { d: 0.6, r: 2.65 }, "4": { d: 0.5, r: -2.7 }, "5": { d: 5, r: -2.1 }, "6": { d: 4.85, r: 2.6 } }, "4": { "1": { d: 5, r: 3 }, "2": { d: 0.5, r: -2.5 }, "3": { d: 0.5, r: 0 }, "4": { d: 0.5, r: 2.5 }, "5": { d: 7.55, r: -0.05 }, "6": { d: 5.2, r: -2.2 } }, "5": { "1": { d: 5.3, r: -2 }, "2": { d: 0.6, r: 2.5 }, "3": { d: 0.65, r: -2.85 }, "4": { d: 0.65, r: -0.15 }, "5": { d: 5, r: 2.75 }, "6": { d: 7.15, r: 0.15 } }, "6": { "1": { d: 6.85, r: 0.1 }, "2": { d: 0.45, r: -0.4 }, "3": { d: 0.55, r: 2.45 }, "4": { d: 0.55, r: -3 }, "5": { d: 5.05, r: -2.1 }, "6": { d: 4.8, r: 2.25 } } }, RECEIVE: { "1": { "1": { d: 6.5, r: 3.5 }, "2": { d: 5.85, r: 3 }, "3": { d: 0.4, r: 0.95 }, "4": { d: 1.75, r: -3.95 }, "5": { d: 5.85, r: -3.05 }, "6": { d: 7.2, r: -0.1 } }, "2": { "1": { d: 5.8, r: 3.05 }, "2": { d: 0.75, r: 1.65 }, "3": { d: 5.8, r: -3 }, "4": { d: 2.6, r: -3.95 }, "5": { d: 8.55, r: -1.45 }, "6": { d: 7.15, r: -0.1 } }, "3": { "1": { d: 5.9, r: 3 }, "2": { d: 1.3, r: 1.8 }, "3": { d: 0.6, r: 1.2 }, "4": { d: 5.8, r: -3.05 }, "5": { d: 7.25, r: -0.05 }, "6": { d: 8.45, r: 1.85 } }, "4": { "1": { d: 8.5, r: 4 }, "2": { d: 5.85, r: -3.05 }, "3": { d: 2.05, r: -3.35 }, "4": { d: 1.15, r: -3.65 }, "5": { d: 7.2, r: -0.05 }, "6": { d: 5.85, r: 3.1 } }, "5": { "1": { d: 5.85, r: 3.1 }, "2": { d: 2.4, r: 3.8 }, "3": { d: 5.8, r: -3.05 }, "4": { d: 0.75, r: -3.25 }, "5": { d: 1.7, r: -0.45 }, "6": { d: 7.15, r: 0 } }, "6": { "1": { d: 5.85, r: 3 }, "2": { d: 1.9, r: 3.25 }, "3": { d: 0.55, r: 2.75 }, "4": { d: 5.8, r: -3.05 }, "5": { d: 7.25, r: 0.05 }, "6": { d: 1.1, r: 0.5 } } } }, attackContact: { "1": { "1": { d: 1.8, r: 1.5 }, "2": { d: 0.5, r: 4.2 }, "3": { d: 0.6, r: 0.3 }, "4": { d: 0.55, r: -4.25 }, "5": { d: 2.35, r: -0.35 }, "6": { d: 2.55, r: -0.3 } }, "2": { "1": { d: 2.55, r: -2.35 }, "2": { d: 0.5, r: 1.55 }, "3": { d: 0.6, r: -4.05 }, "4": { d: 0.5, r: 0.2 }, "5": { d: 2.6, r: 4.1 }, "6": { d: 2.75, r: -0.05 } }, "3": { "1": { d: 2.3, r: 0.05 }, "2": { d: 0.65, r: 0.55 }, "3": { d: 0.5, r: 1.6 }, "4": { d: 0.65, r: -4.2 }, "5": { d: 2.4, r: -0.3 }, "6": { d: 2.4, r: 4.2 } }, "4": { "1": { d: 2.35, r: 3.95 }, "2": { d: 0.65, r: -4 }, "3": { d: 0.55, r: 0.2 }, "4": { d: 0.5, r: 1.5 }, "5": { d: 2.7, r: -0.4 }, "6": { d: 2.65, r: -3.8 } }, "5": { "1": { d: 2.5, r: -3.95 }, "2": { d: 0.55, r: 4.25 }, "3": { d: 0.45, r: -3.9 }, "4": { d: 0.65, r: 0.15 }, "5": { d: 1.8, r: 1.7 }, "6": { d: 2.7, r: -0.4 } }, "6": { "1": { d: 2.65, r: -0.15 }, "2": { d: 0.55, r: 0.4 }, "3": { d: 0.55, r: 3.85 }, "4": { d: 0.6, r: -4.1 }, "5": { d: 2.2, r: -3.85 }, "6": { d: 1.8, r: 1.3 } } }, liberoCoords: { DEF_L: { "3": { "5": { d: 6.3, r: -3.1 } }, "5": { "1": { d: 6.4, r: -3.15 } } }, DEF_M: { "1": { "6": { d: 5.6, r: -3.2 } }, "2": { "1": { d: 5.6, r: -3.2 } }, "3": { "5": { d: 5.6, r: -3.2 } }, "4": { "6": { d: 5.6, r: -3.2 } }, "5": { "1": { d: 5.6, r: -3.2 } }, "6": { "5": { d: 5.6, r: -3.2 } } }, DEF_R: { "5": { "1": { d: 5.85, r: -2.85 } } }, SERVE: { "1": { "6": { d: 4.65, r: -2.3 } } }, ATK_Z1: { "3": { "5": { d: 3.65, r: -2.35 } }, "4": { "6": { d: 5.35, r: 3.15 } } }, ATK_Z2: { "1": { "6": { d: 4.45, r: 3.1 } }, "3": { "5": { d: 2.8, r: -2 } }, "5": { "1": { d: 4.55, r: 3.05 } }, "6": { "5": { d: 2.95, r: -2.55 } } }, ATK_Z3: { "1": { "6": { d: 2.85, r: -2.3 } }, "2": { "1": { d: 3.75, r: -3.15 } }, "4": { "6": { d: 4.05, r: -2.25 } }, "5": { "1": { d: 3.75, r: -2.9 } }, "6": { "5": { d: 4.45, r: 3.05 } } }, ATK_Z4: { "1": { "6": { d: 4.05, r: -2.95 } }, "2": { "1": { d: 3.05, r: -2 } }, "5": { "1": { d: 4.05, r: -2.1 } }, "6": { "5": { d: 3.8, r: -3.25 } } }, ATK_Z5: { "1": { "6": { d: 3.95, r: -2.7 } }, "2": { "1": { d: 4.65, r: 1.65 } }, "4": { "6": { d: 5.5, r: -0.9 } } }, ATK_Z6: { "2": { "1": { d: 3.75, r: -2.45 } }, "3": { "5": { d: 4.5, r: 1.8 } }, "5": { "1": { d: 5, r: -1.95 } } }, ATTACK: { "1": { "6": { d: 4.55, r: -2.3 } }, "2": { "1": { d: 5, r: -2.15 } }, "3": { "5": { d: 4.5, r: -2.45 } }, "4": { "6": { d: 4.75, r: -2.2 } }, "5": { "1": { d: 5.2, r: -2.05 } }, "6": { "5": { d: 4.95, r: -2.5 } } }, RECEIVE: { "1": { "6": { d: 7.1, r: -0.15 } }, "2": { "1": { d: 5.9, r: 3 } }, "3": { "5": { d: 7.3, r: -0.1 } }, "4": { "6": { d: 5.85, r: 3 } }, "5": { "1": { d: 5.85, r: 3 } }, "6": { "5": { d: 7.15, r: -0.05 } } } } };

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
      const update2 = () => {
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
          update2();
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
        update2();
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
        update2();
        for (const m of muts) if (m.attributeName === "data-toast") showToast((m.target.getAttribute("data-toast") || "").replace(/^\d+\|/, ""));
        update2();
      }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "data-peek", "data-badge", "data-toast"] });
      new MutationObserver(update2).observe(h, { attributes: true, attributeFilter: ["data-open"] });
      place();
      update2();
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

  var FN_BY_OFFSET = ["S", "OH", "MB", "OP", "OH", "MB"];
  var ROLE_FN = { SETTER: "S", OUTSIDE_HITTER: "OH", MIDDLE_BLOCKER: "MB", OPPOSITE_HITTER: "OP", LIBERO: "L" };
  var FRONT = /* @__PURE__ */ new Set([2, 3, 4]);
  function lineupAt(t) {
    const lineup = t.lineup ?? {};
    const setter = t.designatedSetters?.[0];
    const sSlot = [1, 2, 3, 4, 5, 6].find((k) => lineup[k] === setter);
    if (!sSlot) return null;
    const byZone = /* @__PURE__ */ new Map();
    for (let r = 1; r <= 6; r++) for (let k = 1; k <= 6; k++) byZone.set(`${r}|${((r - 1 + (k - sSlot)) % 6 + 6) % 6 + 1}`, lineup[k]);
    return (r, z) => byZone.get(`${r}|${z}`);
  }
  function checkPreset(t, roster) {
    const out = [];
    const name = (id) => id ? roster.names.get(id) ?? id.slice(0, 8) : "?";
    const at = lineupAt(t);
    const prefs = new Map((t.offensivePreferences ?? []).map((o) => [o.rotation, o]));
    const starterFn = /* @__PURE__ */ new Map();
    if (at) for (let z = 1; z <= 6; z++) {
      const id = at(1, z);
      if (id) starterFn.set(id, FN_BY_OFFSET[z - 1]);
    }
    for (const d of t.designatedSubs ?? []) for (const p of d.pairs ?? []) {
      const fnS = starterFn.get(p.starterId);
      const rolesB = (roster.roles.get(p.benchId) ?? []).map((r) => ROLE_FN[r]);
      if (fnS === "S") out.push({ level: "alerte", check: "remplacement du passeur", message: `${name(p.starterId)} (passeur) est remplac\xE9 par ${name(p.benchId)} quand il est ${d.conditions?.map((c) => c.band).join("/")}.` });
      if (fnS && rolesB.length && !rolesB.includes(fnS)) out.push({ level: "alerte", check: "poste du rempla\xE7ant", message: `${name(p.benchId)} (${rolesB.join("/")}) remplace ${name(p.starterId)} qui joue ${fnS}.` });
      const inherit = t.basePositions?.inheritSlot?.[p.benchId];
      if (inherit === false) {
        const diffs = [];
        for (const [r, o] of prefs) {
          const a = o.priorities?.[p.starterId] ?? "NONE";
          const b = o.priorities?.[p.benchId] ?? "NONE";
          if (a !== b) diffs.push(`R${r} priorit\xE9 ${a}\u2192${b}`);
        }
        const rbp = t.basePositions?.receiveByPlayer ?? {};
        for (let r = 1; r <= 6; r++) {
          const zone = at ? [1, 2, 3, 4, 5, 6].find((z) => at(r, z) === p.starterId) : void 0;
          const starterRecv = zone ? t.basePositions?.receive?.[r]?.[zone] : void 0;
          const benchRecv = rbp[r]?.[p.benchId];
          if (starterRecv !== void 0 && benchRecv !== void 0 && starterRecv !== benchRecv) diffs.push(`R${r} r\xE9ception ${starterRecv ? "oui" : "non"}\u2192${benchRecv ? "oui" : "non"}`);
        }
        if (diffs.length) out.push({ level: "info", check: "rempla\xE7ant sans h\xE9ritage", message: `${name(p.benchId)} (pour ${name(p.starterId)}, inherit = non) : ${diffs.join(", ")}.` });
      }
    }
    const fastBack = /* @__PURE__ */ new Map();
    if (at) for (let r = 1; r <= 6; r++) {
      const o = prefs.get(r);
      for (let z = 1; z <= 6; z++) {
        const id = at(r, z);
        if (!id || id === t.designatedSetters?.[0]) continue;
        if (FRONT.has(z) && (o?.priorities?.[id] ?? "NONE") === "NONE") out.push({ level: "alerte", check: "attaquant avant sans priorit\xE9", message: `R${r} : ${name(id)} en zone ${z} a la priorit\xE9 NONE.` });
        if (!FRONT.has(z) && o?.tempos?.[id] === "FAST") fastBack.set(id, [...fastBack.get(id) ?? [], r]);
      }
    }
    for (const [id, rots] of fastBack) out.push({ level: "info", check: "tempo FAST en rang\xE9e arri\xE8re", message: `${name(id)} : R${rots.join(", R")}.` });
    if (at) for (const ph of ["DEF_L", "DEF_M", "DEF_R"]) {
      const per = /* @__PURE__ */ new Map();
      for (let r = 1; r <= 6; r++) for (const z of [2, 3, 4]) {
        const id = at(r, z);
        if (!id) continue;
        const cfg = t.basePositions?.blocking?.[ph]?.[r]?.[z];
        const noBlock = (t.blockingPreferences ?? []).find((b) => b.rotation === r)?.noBlock?.[ph] ?? [];
        const blocks = cfg !== false && !noBlock.includes(id);
        const e = per.get(id) ?? { yes: [], no: [] };
        per.set(id, e);
        (blocks ? e.yes : e.no).push(r);
      }
      for (const [id, e] of per) if (e.yes.length && e.no.length) {
        out.push({ level: "info", check: "contre variable selon la rotation", message: `${ph} : ${name(id)} contre en R${e.yes.join(", R")} mais pas en R${e.no.join(", R")}.` });
      }
    }
    if (at) for (const b of t.blockingPreferences ?? []) for (const [ph, ids] of Object.entries(b.noBlock ?? {})) for (const id of ids) {
      const front = [2, 3, 4].some((z) => at(b.rotation, z) === id);
      const starter = [1, 2, 3, 4, 5, 6].some((z) => at(b.rotation, z) === id);
      if (starter && !front) out.push({ level: "info", check: "noBlock sans effet", message: `R${b.rotation} ${ph} : ${name(id)} est \xE0 l'arri\xE8re dans cette rotation.` });
    }
    return out;
  }

  var ENGINE_SLOTS = [
    "Setter",
    "Front Outside Hitter",
    "Front Middle Blocker",
    "Opposite",
    "Back Outside Hitter",
    "Back Middle Blocker",
    "Libero"
  ];
  var GAME_SLOT = {
    "Libero": "0",
    "Setter": "1",
    "Front Outside Hitter": "2",
    "Front Middle Blocker": "3",
    "Opposite": "4",
    "Back Outside Hitter": "5",
    "Back Middle Blocker": "6"
  };
  var SLOT_FN = {
    "Setter": "S",
    "Front Outside Hitter": "OH",
    "Front Middle Blocker": "MB",
    "Opposite": "OP",
    "Back Outside Hitter": "OH",
    "Back Middle Blocker": "MB",
    "Libero": "L"
  };
  var FRONT2 = /* @__PURE__ */ new Set([2, 3, 4]);
  var COURT_SLOTS = ENGINE_SLOTS.filter((s) => s !== "Libero");
  var PHASES = ["DEF_L", "DEF_M", "DEF_R"];
  var SERVE_TRAITS = ["Marksman", "Hunter", "Meteor Serve", "Float Serve"];
  function dumpValue(p, opt) {
    const a = p.attackSkill ?? p.attack;
    const f = p.focus ?? a;
    return (a + f) / 2 + (p.traits.includes("Surprise Attack") ? opt.dumpSurpriseBonus : 0);
  }
  function secondBallAt(mode, setterFront, allowed = true) {
    if (mode === "game") return void 0;
    if (mode === "always") return true;
    if (mode === "never") return false;
    if (!setterFront) return void 0;
    return mode === "front" ? true : allowed;
  }
  var DEFAULT_OPTIONS = {
    bench: 6,
    band: "TIRED",
    defaultBand: "NEVER",
    warnSwapBelow: -5,
    opLevel: "HIGH",
    opBackRowScale: true,
    mbLevel: "LOW",
    mbScaleMax: "MID",
    ohHigh: 96,
    ohMid: 84,
    backRowPenalty: 8,
    attackTraitBonus: { "Marksman": 16, "Momentum Addict": 3.5, "Surprise Attack": 2 },
    tempoQuick: "FAST",
    setterQuickMin: 70,
    quickMargin: 4,
    liberoSettingMin: 70,
    serveTraitBonus: 3,
    approachFast: 2.2,
    approachHigh: 3.2,
    serveDepth: 10,
    serveLateral: 0,
    receiveMinDepth: 6.5,
    coverMaxDepth: 2.75,
    secondBall: "auto",
    dumpMin: 84,
    dumpSurpriseBonus: 10,
    setterWeight: 2,
    setterMaxR: 3
  };
  function withApproach(tpl, approach) {
    const out = JSON.parse(JSON.stringify({ coords: tpl.coords, attackContact: tpl.attackContact, liberoCoords: tpl.liberoCoords }));
    const round = (x) => Math.round(x * 100) / 100;
    for (const [rk, zones] of Object.entries(approach)) {
      for (const [zk, len] of Object.entries(zones)) {
        const c = out.attackContact[rk]?.[zk];
        const a = out.coords.ATTACK?.[rk]?.[zk];
        if (!c || !a) continue;
        out.coords.ATTACK[rk][zk] = { d: round(c.d + len), r: round(c.r) };
      }
    }
    return out;
  }
  function withServeSpot(tpl, depth, lateral) {
    const out = JSON.parse(JSON.stringify(tpl));
    for (const rk of Object.keys(out.coords.SERVE ?? {})) out.coords.SERVE[rk]["1"] = { d: depth, r: lateral };
    return out;
  }
  var BASE_FN = ["S", "OH", "MB", "OP", "OH", "MB"];
  function baseFnAt(rotation, zone) {
    return BASE_FN[((zone - rotation) % 6 + 6) % 6];
  }
  function mapPoint(out, phase, rk, zk, f) {
    const p = out.coords[phase]?.[rk]?.[zk];
    if (p) out.coords[phase][rk][zk] = f(p);
    const fn = baseFnAt(Number(rk), Number(zk));
    const l = out.liberoCoords?.[phase]?.[rk]?.[zk];
    if (l && fn === "MB" && !FRONT2.has(Number(zk))) out.liberoCoords[phase][rk][zk] = f(l);
  }
  function withReceiveDepth(tpl, minDepth, overlapMargin = 0.1) {
    const out = JSON.parse(JSON.stringify(tpl));
    for (const [rk, zones] of Object.entries(out.coords.RECEIVE ?? {})) {
      for (const zk of Object.keys(zones)) {
        if (!receives(baseFnAt(Number(rk), Number(zk)), FRONT2.has(Number(zk)))) continue;
        mapPoint(out, "RECEIVE", rk, zk, (p) => p.d < minDepth ? { d: minDepth, r: p.r } : p);
      }
      for (const [front, back] of [[2, 1], [3, 6], [4, 5]]) {
        const f = pointAt(out, "RECEIVE", rk, String(front));
        if (!f) continue;
        const min = Math.round((f.d + overlapMargin) * 100) / 100;
        mapPoint(out, "RECEIVE", rk, String(back), (p) => p.d < min ? { d: min, r: p.r } : p);
      }
    }
    return out;
  }
  function pointAt(pos, phase, rk, zk) {
    const fn = baseFnAt(Number(rk), Number(zk));
    const l = fn === "MB" && !FRONT2.has(Number(zk)) ? pos.liberoCoords?.[phase]?.[rk]?.[zk] : void 0;
    return l ?? pos.coords[phase]?.[rk]?.[zk];
  }
  var SYMMETRIC = {
    /** Points de frappe : attaque avant côté (±r), au centre ; attaque arrière côté (±r), pipe. */
    frontSide: { d: 0.6, r: 4 },
    frontMiddle: { d: 0.6, r: 0 },
    backSide: { d: 2.5, r: 4 },
    pipe: { d: 2.5, r: 0 },
    /** Passeur : point de passe (ATTACK) et deuxième main (avant / arrière). */
    setter: { d: 0.7, r: 2 },
    setterDumpFrontD: 0.6,
    setterDumpBackD: 1.8,
    /**
     * Libéro en ATTACK : au centre, près de la ligne des 3 m, pour couvrir à droite comme à gauche
     * (constat utilisateur : il arrivait en retard sur la couverture à droite, il partait à gauche).
     */
    liberoBase: { d: 3.3, r: 0 },
    /**
     * Couverture : près du point de frappe (le ballon contré revient souvent là où l'attaquant a
     * frappé), en décalage vers l'intérieur du terrain (s = +1 vers le centre). Libéro ≈ 1,8 m
     * derrière la frappe, passeur près du filet côté intérieur. Profondeurs ≤ `coverMaxDepth`.
     */
    cover: {
      frontSide: { libero: { dd: 1.6, dr: 0.9 }, setter: { dd: 0.6, dr: 2 } },
      frontMiddle: { libero: { dd: 1.6, dr: 0 }, setter: { dd: 0.6, dr: 1.4 } },
      setterDump: { libero: { dd: 1.6, dr: 0 } },
      pipe: { libero: { d: 1.6, r: -1.2 }, setter: { d: 1.2, r: 1.2 } },
      backSide: { libero: { dd: -0.5, dr: 1.3 }, setter: { dd: -1.3, dr: 0.5 } }
    },
    /** Défense de base (DEFENCE) et joueurs autres que le serveur au service (SERVE). */
    netFront: { d: 0.5, r: 3 },
    baseBack: { side: { d: 5, r: 3 }, center: { d: 7.3, r: 0 } },
    /** DEF_M : arrières de côté (miroir) et arrière du fond au centre. */
    defMiddleBack: { side: { d: 5.6, r: 3.3 }, center: { d: 7.9, r: 0 } },
    /** Réceptionneurs (2 OH, libéro) : côtés et centre (la profondeur passe ensuite par `withReceiveDepth`). */
    receive: { side: { d: 6.5, r: 3 }, center: { d: 7.2, r: 0 } }
  };
  var r2 = (x) => Math.round(x * 100) / 100;
  var P = (d, r) => ({ d: r2(d), r: r2(Math.abs(r) < 5e-3 ? 0 : r) });
  var CLAMP_R = 4.3;
  function setPoint(out, phase, rk, zk, p) {
    var _a, _b, _c, _d;
    ((_b = (_a = out.coords)[phase] ?? (_a[phase] = {}))[rk] ?? (_b[rk] = {}))[zk] = p;
    if (baseFnAt(Number(rk), Number(zk)) === "MB" && !FRONT2.has(Number(zk))) {
      ((_d = (_c = out.liberoCoords)[phase] ?? (_c[phase] = {}))[rk] ?? (_d[rk] = {}))[zk] = p;
    }
  }
  function assign(pts, spots) {
    let best = [], bestCost = Infinity;
    const rec = (i, used, acc, cost) => {
      if (cost >= bestCost) return;
      if (i === pts.length) {
        bestCost = cost;
        best = [...acc];
        return;
      }
      spots.forEach((s, j) => {
        if (used[j]) return;
        used[j] = true;
        acc.push(s);
        rec(i + 1, used, acc, cost + (pts[i].d - s.d) ** 2 + (pts[i].r - s.r) ** 2);
        acc.pop();
        used[j] = false;
      });
    };
    rec(0, spots.map(() => false), [], 0);
    return best;
  }
  function contactKind(rotation, zone, c) {
    const fn = baseFnAt(rotation, zone);
    if (fn === "S") return "setter";
    const front = FRONT2.has(zone);
    if (fn === "MB" && !front) return "libero";
    if (front) return Math.abs(c.r) >= 2 ? "frontSide" : "frontMiddle";
    return Math.abs(c.r) >= 2 ? "backSide" : "pipe";
  }
  var SETTER_LEVEL_WEIGHT = { HIGH: 3, MID: 2, LOW: 1 };
  function setterLateral(pts, maxR, fallback) {
    const sw = pts.reduce((a, p) => a + p.w, 0);
    if (!(sw > 0)) return fallback;
    const r = pts.reduce((a, p) => a + p.w * p.r, 0) / sw;
    return Math.max(-maxR, Math.min(maxR, r));
  }
  function withSymmetricPlacements(tpl, setterSpot) {
    const out = JSON.parse(JSON.stringify(tpl));
    out.liberoCoords ?? (out.liberoCoords = {});
    const S = SYMMETRIC;
    for (let rot = 1; rot <= 6; rot++) {
      const rk = String(rot);
      const tplContact = tpl.attackContact[rk] ?? {};
      const contact = {};
      const kind = {};
      for (const [zk, c] of Object.entries(tplContact)) {
        const k = contactKind(rot, Number(zk), c);
        kind[zk] = k;
        if (k === "setter") continue;
        const sg = c.r < 0 ? -1 : 1;
        const p = k === "frontSide" ? P(S.frontSide.d, sg * S.frontSide.r) : k === "frontMiddle" ? P(S.frontMiddle.d, S.frontMiddle.r) : k === "backSide" ? P(S.backSide.d, sg * S.backSide.r) : k === "pipe" ? P(S.pipe.d, S.pipe.r) : c;
        contact[zk] = p;
        out.attackContact[rk][zk] = p;
      }
      const weights = setterSpot?.weights[rk];
      const setterR = weights ? setterLateral(
        Object.entries(weights).filter(([zk]) => contact[zk]).map(([zk, w]) => ({ r: contact[zk].r, w })),
        setterSpot.maxR,
        S.setter.r
      ) : S.setter.r;
      for (const zk of Object.keys(kind)) {
        if (kind[zk] !== "setter") continue;
        const p = P(FRONT2.has(Number(zk)) ? S.setterDumpFrontD : S.setterDumpBackD, setterR);
        contact[zk] = p;
        out.attackContact[rk][zk] = p;
      }
      const base = {};
      for (const [zk, k] of Object.entries(kind)) {
        const c = contact[zk];
        let p;
        if (k === "setter") p = P(S.setter.d, setterR);
        else if (k === "libero") p = P(S.liberoBase.d, S.liberoBase.r);
        else {
          p = P(c.d + 2.7, c.r);
        }
        base[zk] = p;
        if (out.coords.ATTACK?.[rk]?.[zk]) setPoint(out, "ATTACK", rk, zk, p);
      }
      const zSetter = Object.keys(kind).find((z) => kind[z] === "setter");
      const zLibero = Object.keys(kind).find((z) => kind[z] === "libero");
      for (const [az, ak] of Object.entries(kind)) {
        if (ak === "libero") continue;
        const phase = `ATK_Z${az}`;
        if (!out.coords[phase]?.[rk]) continue;
        const c = contact[az];
        const s = c.r === 0 ? 1 : -Math.sign(c.r);
        const clampR = (r) => Math.max(-CLAMP_R, Math.min(CLAMP_R, r));
        let lib, set;
        if (ak === "frontSide" || ak === "frontMiddle") {
          const cv = S.cover[ak];
          lib = P(c.d + cv.libero.dd, clampR(c.r + s * cv.libero.dr));
          set = P(c.d + cv.setter.dd, clampR(c.r + s * cv.setter.dr));
        } else if (ak === "setter") {
          lib = P(c.d + S.cover.setterDump.libero.dd, c.r);
        } else if (ak === "pipe") {
          lib = P(S.cover.pipe.libero.d, S.cover.pipe.libero.r);
          set = P(S.cover.pipe.setter.d, S.cover.pipe.setter.r);
        } else {
          const cv = S.cover.backSide;
          lib = P(c.d + cv.libero.dd, clampR(c.r + s * cv.libero.dr));
          set = P(c.d + cv.setter.dd, clampR(c.r + s * cv.setter.dr));
        }
        for (const zk of Object.keys(kind)) {
          if (zk === zLibero) {
            if (lib) setPoint(out, phase, rk, zk, lib);
          } else if (zk === zSetter && ak !== "setter") {
            if (set) setPoint(out, phase, rk, zk, set);
          } else setPoint(out, phase, rk, zk, contact[zk]);
        }
      }
      const fronts = [P(S.netFront.d, -S.netFront.r), P(S.netFront.d, 0), P(S.netFront.d, S.netFront.r)];
      const backs = [P(S.baseBack.side.d, -S.baseBack.side.r), P(S.baseBack.center.d, S.baseBack.center.r), P(S.baseBack.side.d, S.baseBack.side.r)];
      const defMBacks = [P(S.defMiddleBack.side.d, -S.defMiddleBack.side.r), P(S.defMiddleBack.center.d, S.defMiddleBack.center.r), P(S.defMiddleBack.side.d, S.defMiddleBack.side.r)];
      for (const [phase, frontSpots, backSpots] of [["DEFENCE", fronts, backs], ["SERVE", fronts, backs], ["DEF_M", null, defMBacks]]) {
        const zones = out.coords[phase]?.[rk];
        if (!zones) continue;
        const fz = Object.keys(zones).filter((z) => FRONT2.has(Number(z)));
        const bz = Object.keys(zones).filter((z) => !FRONT2.has(Number(z)) && !(phase === "SERVE" && z === "1"));
        if (frontSpots && fz.length === 3) {
          const sorted = [...fz].sort((a, b) => pointAt(out, phase, rk, a).r - pointAt(out, phase, rk, b).r);
          sorted.forEach((z, i) => setPoint(out, phase, rk, z, frontSpots[i]));
        }
        const got = assign(bz.map((z) => pointAt(out, phase, rk, z)), [...backSpots]);
        bz.forEach((z, i) => setPoint(out, phase, rk, z, got[i]));
      }
      const rz = Object.keys(out.coords.RECEIVE?.[rk] ?? {}).filter((z) => receives(baseFnAt(rot, Number(z)), FRONT2.has(Number(z))));
      if (rz.length) {
        const R = S.receive;
        const got = assign(rz.map((z) => pointAt(out, "RECEIVE", rk, z)), [P(R.side.d, -R.side.r), P(R.center.d, R.center.r), P(R.side.d, R.side.r)]);
        rz.forEach((z, i) => setPoint(out, "RECEIVE", rk, z, got[i]));
      }
    }
    return out;
  }
  function withCoverDepth(tpl, maxDepth) {
    const out = JSON.parse(JSON.stringify(tpl));
    for (let z = 1; z <= 6; z++) {
      const phase = `ATK_Z${z}`;
      for (const [rk, zones] of Object.entries(out.coords[phase] ?? {})) {
        for (const zk of Object.keys(zones)) {
          const zone = Number(zk);
          if (zone === z || FRONT2.has(zone) || baseFnAt(Number(rk), zone) === "S") continue;
          mapPoint(out, phase, rk, zk, (p) => p.d > maxDepth ? { d: maxDepth, r: p.r } : p);
        }
      }
    }
    return out;
  }
  function zoneAt(slot, rotation) {
    return ((rotation - 1 + slot - 1) % 6 + 6) % 6 + 1;
  }
  function attackValue(p, front, opt) {
    const base = front ? p.attack : (p.attack + p.backAttack) / 2 - opt.backRowPenalty;
    return base + p.traits.reduce((a, t) => a + (opt.attackTraitBonus[t] ?? 0), 0);
  }
  function attackTraitSum(p, opt) {
    return p.traits.reduce((a, t) => a + (opt.attackTraitBonus[t] ?? 0), 0);
  }
  function attackLevel(fn, value, opt, traitSum = 0, front = true) {
    const scale = value >= opt.ohHigh ? "HIGH" : value >= opt.ohMid ? "MID" : "LOW";
    if (fn === "OP") return !front && opt.opBackRowScale ? scale : opt.opLevel;
    if (fn === "MB") {
      if (opt.mbMidTraitMin !== void 0 && traitSum >= opt.mbMidTraitMin && opt.mbLevel === "LOW") return "MID";
      if (opt.mbScaleMax) return scale === "HIGH" && opt.mbScaleMax !== "HIGH" ? opt.mbScaleMax : scale === "LOW" ? opt.mbLevel : scale;
      return opt.mbLevel;
    }
    return scale;
  }
  function serveNote(p, bonus = DEFAULT_OPTIONS.serveTraitBonus) {
    return p.serve + bonus * p.traits.filter((t) => SERVE_TRAITS.includes(t)).length;
  }
  function receives(fn, front) {
    return fn === "OH" || fn === "MB" && !front || fn === "L";
  }
  function blockPhases(fn) {
    return fn === "L" ? [] : [...PHASES];
  }
  var BENCH_ORDER = [
    "Back Outside Hitter",
    "Front Outside Hitter",
    "Front Middle Blocker",
    "Back Middle Blocker",
    "Opposite",
    "Setter"
  ];
  function buildPlan(rawInput, opt = DEFAULT_OPTIONS) {
    const input = {
      ...rawInput,
      starters: { ...rawInput.starters },
      subs: { ...rawInput.subs },
      reserves: { ...rawInput.reserves },
      connected: { ...rawInput.connected }
    };
    const COURT = ENGINE_SLOTS.filter((s) => s !== "Libero");
    let best = "Setter";
    for (const s of COURT) {
      const p = input.starters[s];
      const b = input.starters[best];
      if (!p || !b) continue;
      const ns = serveNote(p, opt.serveTraitBonus), nb = serveNote(b, opt.serveTraitBonus);
      if (ns > nb || ns === nb && best === "Setter" && s !== "Setter") best = s;
    }
    const swap = (a, b) => {
      for (const m of [input.starters, input.subs, input.reserves, input.connected]) {
        const t = m[a];
        m[a] = m[b];
        m[b] = t;
      }
    };
    if (best === "Back Outside Hitter") {
      swap("Front Outside Hitter", "Back Outside Hitter");
      best = "Front Outside Hitter";
    }
    if (best === "Back Middle Blocker") {
      swap("Front Middle Blocker", "Back Middle Blocker");
      best = "Front Middle Blocker";
    }
    const shift = Number(GAME_SLOT[best]) - 1;
    const gameSlot = (base) => String(((base - 1 - shift) % 6 + 6) % 6 + 1);
    const starter = (s) => input.starters[s] ?? null;
    const setter = starter("Setter");
    if (!setter) throw new Error("pas de passeur titulaire : plan impossible en 5-1.");
    const lineup = {};
    for (const s of ENGINE_SLOTS) {
      const p = starter(s);
      if (!p) throw new Error(`emplacement ${s} vide : compl\xE8te l'effectif avant de g\xE9n\xE9rer le plan.`);
      lineup[GAME_SLOT[s]] = p.name;
    }
    const bench = [];
    const add = (p) => {
      if (p && bench.length < opt.bench && !bench.includes(p.name)) bench.push(p.name);
    };
    for (const s of BENCH_ORDER) add(input.subs[s]);
    const subOrder = COURT.map((s) => input.subs[s]?.name).filter((n) => !!n && bench.includes(n));
    bench.splice(0, bench.length, ...subOrder);
    const secondLibero = input.subs["Libero"]?.name;
    for (const s of BENCH_ORDER) add(input.reserves[s]);
    for (const p of input.others) add(p);
    const onBench = new Set(bench);
    const subOf = (s) => {
      const sub = input.subs[s];
      return sub && onBench.has(sub.name) ? sub : null;
    };
    const serveNotes = {};
    const note = (p) => serveNotes[p.name] = serveNote(p, opt.serveTraitBonus);
    const designatedSubs = [];
    const costlySubs = [];
    for (const s of COURT_SLOTS) {
      const sub = subOf(s);
      const st = starter(s);
      if (!sub) continue;
      if (sub.swapValue < opt.warnSwapBelow) costlySubs.push({ slot: s, starter: st.name, sub: sub.name, swapValue: sub.swapValue });
      const starterBetter = note(st) >= note(sub);
      const band = opt.band;
      const subBackBand = opt.subBack === false ? null : opt.band;
      designatedSubs.push({
        starter: st.name,
        bench: sub.name,
        band,
        subBackBand,
        waitForServeTurn: starterBetter,
        subBackWaitForServeTurn: subBackBand !== null && !starterBetter
      });
    }
    const injuryReplacements = [];
    for (const s of COURT_SLOTS) {
      const sub = subOf(s);
      if (!sub) continue;
      const res = input.reserves[s];
      const entry = { starter: starter(s).name, replacement: sub.name };
      if (res && !onBench.has(res.name) && res.name !== secondLibero) entry.backfill = res.name;
      injuryReplacements.push(entry);
    }
    const isQuick = (p) => p.quick >= p.power - opt.quickMargin && setter.quick >= opt.setterQuickMin;
    const approach = {};
    const setterWeights = {};
    const offensivePreferences = [];
    const dump = { setter: setter.name, value: Math.round(dumpValue(setter, opt) * 10) / 10, allowed: dumpValue(setter, opt) >= opt.dumpMin };
    const dumpOk = dump.allowed;
    const priorityDetail = [];
    const receive = {};
    const receiveByPlayer = {};
    const blocking = { DEF_L: {}, DEF_M: {}, DEF_R: {} };
    const blockingPreferences = [];
    for (let r = 1; r <= 6; r++) {
      const rows = [];
      const rk = String(r);
      receive[rk] = {};
      receiveByPlayer[rk] = {};
      for (const ph of PHASES) blocking[ph][rk] = {};
      const noBlock = { DEF_L: [], DEF_M: [], DEF_R: [] };
      const none = [];
      const subLevels = {};
      const tempos = {};
      for (const s of COURT_SLOTS) {
        const fn = SLOT_FN[s];
        const p = starter(s);
        const sub = subOf(s);
        const zone = zoneAt(Number(GAME_SLOT[s]), r);
        const front = FRONT2.has(zone);
        const zk = String(zone);
        receive[rk][zk] = receives(fn, front);
        if (sub) receiveByPlayer[rk][sub.name] = receives(fn, front);
        if (front) {
          const ok = blockPhases(fn);
          const okSub = sub ? blockPhases(fn) : [];
          for (const ph of PHASES) {
            blocking[ph][rk][zk] = ok.includes(ph);
            if (!ok.includes(ph)) noBlock[ph].push(p.name);
            if (sub && !okSub.includes(ph)) noBlock[ph].push(sub.name);
          }
        }
        if (fn !== "S") {
          if (isQuick(p)) tempos[p.name] = opt.tempoQuick;
          if (sub && isQuick(sub)) tempos[sub.name] = opt.tempoQuick;
        }
        if (!front && fn === "MB") {
          none.push(p.name);
          if (sub) none.push(sub.name);
        }
        if (fn === "S" || !front && fn === "MB") continue;
        (approach[rk] ?? (approach[rk] = {}))[zk] = isQuick(p) ? opt.approachFast : opt.approachHigh;
        const value = attackValue(p, front, opt);
        rows.push({ name: p.name, zone, value: Math.round(value * 10) / 10, level: attackLevel(fn, value, opt, attackTraitSum(p, opt), front), tempo: isQuick(p) ? "quick" : "high" });
        if (sub) subLevels[sub.name] = attackLevel(fn, attackValue(sub, front, opt), opt, attackTraitSum(sub, opt), front);
      }
      rows.sort((a, b) => b.value - a.value);
      if (opt.setterWeight != null) {
        setterWeights[rk] = Object.fromEntries(rows.map((x) => [String(x.zone), SETTER_LEVEL_WEIGHT[x.level] ** opt.setterWeight]));
      }
      const priorities = { ...subLevels, ...Object.fromEntries(rows.map((x) => [x.name, x.level])) };
      for (const n of none) priorities[n] = "NONE";
      const setterFront = FRONT2.has(zoneAt(Number(GAME_SLOT.Setter), r));
      const subS = subOf("Setter");
      if (subS) {
        priorities[subS.name] = attackLevel("OH", attackValue(subS, setterFront, opt), opt);
        if (isQuick(subS)) tempos[subS.name] = opt.tempoQuick;
      }
      const sb = secondBallAt(opt.secondBall, setterFront, dumpOk);
      offensivePreferences.push({ rotation: r, priorities, tempos, ...sb === void 0 ? {} : { secondBallAttack: sb } });
      priorityDetail.push({ rotation: r, rows });
      blockingPreferences.push({ rotation: r, noBlock, commit: {} });
    }
    const positions = input.positions ? withCoverDepth(withReceiveDepth(
      withServeSpot(withApproach(opt.symmetricPlacements === false ? input.positions : withSymmetricPlacements(input.positions, opt.setterWeight != null ? { weights: setterWeights, maxR: opt.setterMaxR } : void 0), approach), opt.serveDepth, opt.serveLateral),
      opt.receiveMinDepth
    ), opt.coverMaxDepth) : void 0;
    const resLibero = input.reserves["Libero"];
    const liberoInjury = secondLibero ? { preMatchReplacement: secondLibero, ...resLibero && !onBench.has(resLibero.name) && resLibero.name !== secondLibero ? { secondLiberoBackfill: resLibero.name } : {} } : void 0;
    const gameLineup = { "0": lineup["0"] };
    const slotBase = { "0": 0 };
    for (let b = 1; b <= 6; b++) {
      gameLineup[gameSlot(b)] = lineup[String(b)];
      slotBase[gameSlot(b)] = b;
    }
    const bestBase = Number(GAME_SLOT[best]);
    const rotWhere = (zone) => [1, 2, 3, 4, 5, 6].find((r) => zoneAt(bestBase, r) === zone);
    const start2 = { server: starter(best).name, serveRotation: rotWhere(1), receiveRotation: rotWhere(2) };
    function emergencyOrder() {
      const sheet = /* @__PURE__ */ new Map();
      for (const p of [...COURT.map(starter), starter("Libero"), ...ENGINE_SLOTS.map((s) => input.subs[s]), ...Object.values(input.reserves), ...input.others]) {
        if (p && (bench.includes(p.name) || Object.values(lineup).includes(p.name) || p.name === secondLibero) && p.name !== setter.name) sheet.set(p.name, p);
      }
      const bySetting = (a, b) => b.setting - a.setting;
      const all = [...sheet.values()];
      const subS = subOf("Setter");
      const setters = all.filter((p) => p === subS);
      const libNames = new Set([starter("Libero")?.name, secondLibero].filter(Boolean));
      const liberos = all.filter((p) => libNames.has(p.name) && p.setting >= opt.liberoSettingMin).sort(bySetting);
      const rest = all.filter((p) => !setters.includes(p) && !liberos.includes(p)).sort(bySetting);
      return [...setters, ...liberos, ...rest].map((p) => p.name);
    }
    function liberoBand() {
      const keep = opt.liberoKeepTraits ?? [];
      const l1 = starter("Libero"), l2 = input.subs["Libero"];
      const has2 = (p) => !!p && p.traits.some((t) => keep.includes(t));
      if (opt.liberoKeepBand && has2(l1) && !has2(l2)) return opt.liberoKeepBand;
      return opt.liberoBand ?? opt.band;
    }
    const plan = {
      lineup: gameLineup,
      bench,
      ...secondLibero ? { secondLibero, liberoSub: { band: liberoBand() } } : {},
      // Les 2 MB titulaires et leurs remplaçants du banc (le jeu les y met aussi, vu dans l'onglet KO
      // d'Epic Ball le 10/12/2026) : un MB qui entre (fatigue, blessure, KO) est remplacé par le
      // libéro à l'arrière comme le titulaire.
      liberoReplacements: [.../* @__PURE__ */ new Set([
        starter("Front Middle Blocker").name,
        starter("Back Middle Blocker").name,
        ...["Front Middle Blocker", "Back Middle Blocker"].map((s) => subOf(s)?.name).filter((n) => !!n)
      ])],
      rotationSystem: "5-1",
      designatedSetters: [setter.name],
      emergencySetterOrder: emergencyOrder(),
      substitutionBand: opt.defaultBand,
      designatedSubs,
      inheritSubs: false,
      injuryReplacements,
      ...liberoInjury ? { liberoInjury } : {},
      offensivePreferences,
      receive,
      receiveByPlayer,
      blocking,
      blockingPreferences,
      receiveRotationOffset: true,
      ...positions ? { positions } : {}
    };
    const roles = /* @__PURE__ */ new Map();
    for (const p of [...ENGINE_SLOTS.map(starter), ...Object.values(input.subs), ...Object.values(input.reserves), ...input.others]) {
      if (p) roles.set(p.name, p.roles);
    }
    const findings = checkPreset({
      lineup: { ...lineup, bench },
      designatedSetters: plan.designatedSetters,
      designatedSubs: designatedSubs.map((d) => ({ pairs: [{ starterId: d.starter, benchId: d.bench }], conditions: [{ type: "FATIGUE", band: d.band }] })),
      offensivePreferences,
      blockingPreferences,
      basePositions: { inheritSlot: Object.fromEntries(designatedSubs.map((d) => [d.bench, false])), receive, receiveByPlayer, blocking }
    }, { names: new Map([...roles.keys()].map((n) => [n, n])), roles }).filter((f) => f.check !== "remplacement du passeur");
    const setterWeight = opt.symmetricPlacements === false ? null : opt.setterWeight;
    return { plan, costlySubs, dump, priorityDetail, serveNotes, slotBase, start: start2, findings, setterWeight, ...opt.event ? { event: opt.event } : {} };
  }
  function planMarkdown(res, title2 = "Plan de lineup") {
    const { plan } = res;
    const ROLE_OF_BASE = ["Lib\xE9ro", "passeur", "OH", "central", "opposite", "OH", "central"];
    const slotLabel = (k) => k === "0" ? "Lib\xE9ro" : `Position ${k} \xB7 ${ROLE_OF_BASE[res.slotBase[k]]}`;
    const baseZone = (k, r) => zoneAt(res.slotBase[k], r);
    const subOf = new Map(plan.designatedSubs.map((d) => [d.starter, d]));
    const injOf = new Map(plan.injuryReplacements.map((i) => [i.starter, i]));
    const sn = (n) => res.serveNotes[n] !== void 0 ? ` (${res.serveNotes[n]})` : "";
    const out = [
      `## ${title2}`,
      "",
      ...res.event && res.event !== "Epic Ball" ? [`> **Event ${res.event}** : surcouche de params active.`, ""] : [],
      ...res.event === "Epic Ball" ? [`> **Event ${res.event}** : surcouche de params active (traits de l'event not\xE9s, cf. params.epic-ball.json) ; remplacements d\xE9sign\xE9s \xE0 ${plan.designatedSubs[0]?.band ?? "\u2013"} (un joueur \xE0 0 d'\xE9nergie est perdu, le banc r\xE9cup\xE8re)${plan.designatedSubs[0] && plan.designatedSubs[0].subBackBand === null ? ", sans retour du titulaire (il revient par un remplacement de KO)" : ""}, 2\u1D49 lib\xE9ro \xE0 ${plan.liberoSub?.band ?? "\u2013"} (gratuit : hors des 6 remplacements).`, ""] : [],
      `| Emplacement | Titulaire (service) | Rempla\xE7ant fatigue (service) \xB7 attente | ${res.event === "Epic Ball" ? "KO / blessure" : "Blessure"} : entre / monte au banc |`,
      "|---|---|---|---|"
    ];
    for (const k of ["1", "2", "3", "4", "5", "6", "0"]) {
      const n = plan.lineup[k];
      const inj = injOf.get(n);
      let injCell = inj ? `${inj.replacement}${inj.backfill ? " / " + inj.backfill : ""}` : "\u2013";
      const d = subOf.get(n);
      const wait = d ? d.waitForServeTurn ? "entre apr\xE8s le service du titulaire" : "sort apr\xE8s son service" : "";
      const bands = d && (d.band !== plan.substitutionBand || d.subBackBand !== plan.substitutionBand) ? ` \xB7 entre \xE0 ${d.band}, ${d.subBackBand ? `ressort \xE0 ${d.subBackBand}` : "reste jusqu'\xE0 la fin"}` : "";
      const subCell = k === "0" ? `${plan.secondLibero ?? "\u2013"} (2\u1D49 lib\xE9ro, ${plan.liberoSub?.band ?? "\u2013"})` : d ? `${d.bench}${sn(d.bench)} \xB7 ${wait}${bands}` : "\u2013";
      const li = plan.liberoInjury;
      if (k === "0" && li) injCell = `${li.preMatchReplacement}${li.secondLiberoBackfill ? " / " + li.secondLiberoBackfill : ""}`;
      out.push(`| ${slotLabel(k)} | ${n}${sn(n)} | ${subCell} | ${injCell} |`);
    }
    out.push("", `**D\xE9part** : ${res.start.server} sert en premier (R${res.start.serveRotation}) ; \xAB un cran en arri\xE8re \xBB coch\xE9 : si on re\xE7oit d'abord, premi\xE8re r\xE9ception en R${res.start.receiveRotation}${[1, 5, 6].includes(res.start.receiveRotation) ? " (passeur arri\xE8re, 3 attaquants devant)" : " (passeur devant)"}.`);
    out.push("", `**Banc (${plan.bench.length})** : ${plan.bench.join(", ")}`);
    const designatedBand = plan.designatedSubs[0]?.band ?? plan.liberoSub?.band ?? "\u2013";
    out.push(`**Syst\xE8me** : ${plan.rotationSystem}, passeur ${plan.designatedSetters[0]} \xB7 **remplacements d\xE9sign\xE9s** : ${designatedBand} \xB7 **seuil par d\xE9faut** : ${plan.substitutionBand} (seuls les remplacements d\xE9sign\xE9s) \xB7 **le lib\xE9ro remplace** : ${plan.liberoReplacements.join(", ")}`);
    out.push("", "**Contre** : triple contre en lecture dans les 3 phases et les 6 rotations (passeur compris).");
    for (const s of res.costlySubs) {
      out.push(`- \u26A0\uFE0F L'entr\xE9e de ${s.sub} pour ${s.starter} co\xFBte ${s.swapValue.toFixed(1)} pts (chimie) : remplacement gard\xE9.`);
    }
    const sb = plan.offensivePreferences.map((o) => o.secondBallAttack);
    out.push("", sb.every((v) => v === void 0) ? "**Deuxi\xE8me main du passeur** : r\xE9glage du jeu (non \xE9crit)." : `**Deuxi\xE8me main du passeur** : autoris\xE9e en ${sb.map((v, i) => v ? `R${i + 1}` : null).filter(Boolean).join(", ") || "aucune rotation"}${sb.some((v) => v === false) ? `, interdite en ${sb.map((v, i) => v === false ? `R${i + 1}` : null).filter(Boolean).join(", ")}` : ""}${sb.some((v) => v === void 0) ? ` (non \xE9crit en ${sb.map((v, i) => v === void 0 ? `R${i + 1}` : null).filter(Boolean).join(", ")})` : ""}. ${res.dump.setter} : valeur de deuxi\xE8me main ${res.dump.value} (moyenne attack / focus + Surprise Attack), seuil ${DEFAULT_OPTIONS.dumpMin}.`);
    out.push("", "**Attaque par rotation** (rotation = zone du passeur ; priorit\xE9 \xB7 tempo)", "", "| Rotation | HIGH | MID | LOW |", "|---|---|---|---|");
    for (const d of res.priorityDetail) {
      const cell2 = (l) => d.rows.filter((x) => x.level === l).map((x) => `${x.name} (z${x.zone}, ${x.tempo})`).join(", ") || "\u2013";
      out.push(`| R${d.rotation} | ${cell2("HIGH")} | ${cell2("MID")} | ${cell2("LOW")} |`);
    }
    out.push("", "**R\xE9ception et contre par rotation**", "", "| Rotation | R\xE9ceptionnent | Ne contre pas \xE0 gauche | au centre | \xE0 droite |", "|---|---|---|---|---|");
    for (let r = 1; r <= 6; r++) {
      const rk = String(r);
      const who = Object.entries(plan.receive[rk]).filter(([, v]) => v).map(([z]) => {
        const name = Object.entries(plan.lineup).find(([k]) => k !== "0" && baseZone(k, r) === Number(z))?.[1] ?? "?";
        return plan.liberoReplacements.includes(name) ? `lib\xE9ro (z${z})` : `${name} (z${z})`;
      }).join(", ");
      const nb = plan.blockingPreferences[r - 1].noBlock;
      const starters = new Set(Object.values(plan.lineup));
      const cell2 = (ph) => nb[ph].filter((n) => starters.has(n)).join(", ") || "\u2013";
      out.push(`| R${r} | ${who} | ${cell2("DEF_L")} | ${cell2("DEF_M")} | ${cell2("DEF_R")} |`);
    }
    out.push("", plan.positions ? `**Placements** : mod\xE8le 5-1 rendu sym\xE9trique (lib\xE9ro au centre \xE0 ${SYMMETRIC.liberoBase.d} m en attaque, couverture du passeur et du lib\xE9ro pr\xE8s du point de frappe), approche d'attaque ${DEFAULT_OPTIONS.approachFast} m en quick et ${DEFAULT_OPTIONS.approachHigh} m en high (la zone suit le titulaire) ; serveur \xE0 ${DEFAULT_OPTIONS.serveDepth} m${DEFAULT_OPTIONS.serveLateral === 0 ? ", au centre" : `, r ${DEFAULT_OPTIONS.serveLateral}`} ; point de passe le long du filet (r, m) : ${[1, 2, 3, 4, 5, 6].map((r) => {
      const p = plan.positions.coords.ATTACK?.[String(r)]?.[String(r)];
      return p ? `R${r} ${p.r > 0 ? "+" : ""}${p.r}` : null;
    }).filter(Boolean).join(", ")}${res.setterWeight != null ? ` (barycentre des points de frappe, poids HIGH 3 / MID 2 / LOW 1 \xE0 la puissance ${res.setterWeight})` : " (fixe)"}.` : "**Placements** : non g\xE9r\xE9s (pas de mod\xE8le), ceux de l'\xE9cran sont gard\xE9s.");
    if (res.findings.length) {
      out.push("", "**Contr\xF4les**", "");
      for (const f of res.findings) out.push(`- ${f.level === "alerte" ? "\u26A0\uFE0F" : "\u2139\uFE0F"} ${f.check} : ${f.message}`);
    }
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
  function detectOverlay(traits, overlays2, rarities = []) {
    const seen = new Set([...traits].map((t) => t.trim().toLowerCase()));
    return overlays2.find((o) => [...o.detectTraits, ...Object.keys(o.aliases ?? {})].some((t) => seen.has(t.toLowerCase()))) ?? overlays2.find((o) => matchesRarities(o, rarities)) ?? null;
  }
  function canonicalTrait(trait, overlay) {
    const t = trait.trim().toLowerCase();
    for (const [k, v] of Object.entries(overlay?.aliases ?? {})) if (k.toLowerCase() === t) return v;
    return trait;
  }

  var IMPOSED_ROLES = {
    // PEA, 27/12/2026 : libéro ou OH à égalité pour le moteur (870,6 contre 869,3), OH en match.
    "Basilia Catarsi": "outsideHitter"
  };
  function imposeRoles(rankings, imposed = IMPOSED_ROLES) {
    const applied = Object.keys(imposed).filter((name) => rankings[imposed[name]]?.some((s) => s.player.fullName === name));
    if (!applied.length) return { rankings, applied };
    const out = {};
    for (const role of Object.keys(rankings)) {
      out[role] = rankings[role].filter((s) => !applied.includes(s.player.fullName) || imposed[s.player.fullName] === role);
    }
    return { rankings: out, applied };
  }

  var gameCode = (s) => String(s).trim().toUpperCase().replace(/[\s'-]+/g, "_");
  var WISHLIST_EXCLUDED_TRAITS = ["Meteor Serve", "Float Serve", "Hunter", "True Leader", "Tenacious", "Overachiever", "Crafty"];
  var EXCLUDED_CODES = new Set(WISHLIST_EXCLUDED_TRAITS.map((t) => gameCode(t)));

  var ROLE = {
    SETTER: "Setter",
    OUTSIDE_HITTER: "Outside Hitter",
    MIDDLE_BLOCKER: "Middle Blocker",
    OPPOSITE_HITTER: "Opposite Hitter",
    OPPOSITE: "Opposite Hitter",
    LIBERO: "Libero"
  };
  var SUB_STATS = [
    ["setting", "setting"],
    ["serve", "serve"],
    ["spike", "spike"],
    ["quick", "quick"],
    ["power", "power"],
    ["awareness", "awareness"],
    ["attack", "attack"],
    ["back attack", "backAttack"],
    ["reception", "reception"],
    ["overhand", "overhand"],
    ["bump", "bump"],
    ["block", "block"],
    ["read block", "read"],
    ["commit block", "commit"],
    ["focus", "focus"],
    ["defense", "defense"],
    ["stamina", "stamina"],
    ["reflex", "reflex"]
  ];
  var SUB_ALT = {
    backAttack: ["back_attack", "back attack"],
    read: ["readBlock", "read_block", "read block"],
    commit: ["commitBlock", "commit_block", "commit block"]
  };
  var GENERAL = [
    ["ATTACK", "ATTACK"],
    ["SETTING", "SET"],
    ["RECEPTION", "RECEIVE"],
    ["SERVE", "SERVE"],
    ["BLOCK", "BLOCK"],
    ["STAMINA", "STAMINA"]
  ];
  var COMPOSITE = {
    ATTACK: (s) => 0.52 * s("spike") + 0.2 * Math.max(s("quick"), s("power")) + 0.04 * s("attack") + 0.09 * s("backAttack") + 0.06 * s("focus") + 0.08 * s("awareness") - 0.4,
    SET: (s) => 0.73 * s("setting") + 0.07 * s("quick") + 0.05 * s("attack") + 0.08 * s("overhand") + 0.07 * s("bump"),
    RECEIVE: (s) => 0.3 * s("reception") + 0.05 * s("overhand") + 0.1 * s("bump") + 0.05 * s("focus") + 0.05 * s("defense") + 0.45 * s("reflex") - 0.35,
    SERVE: (s) => 0.75 * s("serve") + 0.1 * s("awareness") + 0.05 * s("attack") + 0.1 * s("focus") - 0.2,
    BLOCK: (s) => 0.62 * s("block") + 0.24 * Math.max(s("read"), s("commit")) + 0.02 * s("focus") + 0.03 * s("defense") + 0.1 * s("reflex") - 0.4,
    STAMINA: (s) => s("stamina")
  };
  var HEADER = [
    "First name",
    "Last name",
    "Age",
    "Rarity",
    "Position",
    "Roles",
    "Traits",
    "Sign",
    "Fitness",
    "Progress",
    ...GENERAL.map(([h]) => h),
    ...SUB_STATS.map(([h]) => h)
  ];
  var key = (s) => String(s ?? "").trim().toUpperCase().replace(/[\s'-]+/g, "_");
  var title = (s) => key(s).split("_").filter(Boolean).map((w) => w[0] + w.slice(1).toLowerCase()).join(" ");
  var fullName = (p) => typeof p.name === "string" ? p.name : [p.name?.first, p.name?.last].filter(Boolean).join(" ");
  function traitName(code, known = []) {
    const k = key(code);
    return known.find((t) => key(t) === k) ?? title(code);
  }
  function progressOf(status) {
    const s = key(status);
    if (s.includes("RETIR")) return "Considering retirement";
    if (s.includes("DECLIN")) return "Declining";
    return "Improving";
  }
  function isInjured(p, now) {
    const until = p.injuryStatus?.injuredUntil ? Date.parse(p.injuryStatus.injuredUntil) : NaN;
    return Number.isFinite(until) && until > now;
  }
  function isRosterPlayer(v) {
    const p = v;
    return !!p && typeof p === "object" && Array.isArray(p.roles) && !!p.name && !!p.stats && typeof p.stats === "object" && typeof p.stats.reception === "number" && typeof p.stats.setting === "number";
  }
  var cell = (v) => '"' + String(v ?? "").replace(/["\r\n]/g, " ").trim() + '"';
  function rosterToCsv(roster, academy = [], opts = {}) {
    const now = opts.now ?? Date.now();
    const injured = [];
    const rows = [HEADER.join(",")];
    const seen = /* @__PURE__ */ new Set();
    const add = (p, position) => {
      if (p.id) {
        if (seen.has(p.id)) return;
        seen.add(p.id);
      }
      if (!opts.keepInjured && isInjured(p, now)) {
        injured.push({ name: fullName(p), until: p.injuryStatus.injuredUntil });
        return;
      }
      const first = typeof p.name === "string" ? p.name : p.name?.first ?? "";
      const last = typeof p.name === "string" ? "" : p.name?.last ?? "";
      const st = p.stats ?? {};
      const sub = (k) => {
        for (const x of [k, ...SUB_ALT[k] ?? []]) if (typeof st[x] === "number") return st[x];
        return 0;
      };
      const gen = new Map((p.generalStats ?? []).map((g) => [key(g.name), g.value]));
      rows.push([
        first,
        last,
        p.age ?? "",
        p.rarity ? title(p.rarity) : "",
        position,
        (p.roles ?? []).map((r) => ROLE[key(r)] ?? title(r)).join("; "),
        (p.traits ?? []).map((t) => traitName(t, opts.knownTraits)).join("; "),
        p.sign ? title(p.sign) : "",
        isInjured(p, now) ? "Injured" : "Healthy",
        progressOf(p.declineStatus),
        ...GENERAL.map(([, g]) => gen.get(g) ?? Math.round(COMPOSITE[g](sub))),
        ...SUB_STATS.map(([, s]) => sub(s))
      ].map(cell).join(","));
    };
    for (const p of roster) add(p, "");
    for (const p of academy) add(p, "Academy");
    return { csv: rows.join("\n") + "\n", count: rows.length - 1, injured };
  }

  var ASSUMPTIONS = {
    /** Durée d'une saison (un an d'âge) : millésime des recrues 24 le 25/11, 28 le 22/12. */
    seasonDays: 7,
    /** Pièces par recrue (Richard, 26/12/2026). La revente des recrues renvoyées n'est pas comptée. */
    pullCost: 100,
    /** Points de sous-stats gagnés par saison par un joueur qui joue (PEA, CHO : 14 à 25). */
    growthPerSeason: 20,
    /** Somme des 18 sous-stats que 95 % des joueurs de la rareté ne dépassent pas (Special : maximum vu). */
    ceiling: { COMMON: 900, RARE: 1100, LEGENDARY: 1300, MYTHIC: 1462, SPECIAL: 1745 },
    /** Âge à partir duquel on ne compte plus sur un joueur (déclin vu dès 27 ans, presque tous à 34). */
    lastAge: 32,
    /** Total investi pour chaque rareté de membre du staff, lu dans les captures. */
    staff: { coach: { MYTHIC: 105e3, SPECIAL: 305e3 }, scout: { MYTHIC: 58e3, SPECIAL: 138e3 } }
  };

  var TRAINING_GAIN_WEIGHT = 3;
  var KEEP_AGES = { min: 21, max: 26 };
  var KEEP_BONUS = 60;
  var TRAINING_ASSUMPTIONS = { ...ASSUMPTIONS, ceiling: { ...ASSUMPTIONS.ceiling, MYTHIC: 1546 } };
  var DONE_MALUS = 60;
  var SUB = [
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
  var FOCUS_STATS = {
    SET: ["setting", "overhand", "bump", "quick", "attack"],
    RECEIVE: ["reception", "bump", "overhand", "defense", "reflex", "focus"],
    ATTACK: ["spike", "quick", "power", "awareness", "attack", "back attack", "focus"],
    BLOCK: ["block", "commit block", "read block", "focus", "reflex", "defense"],
    STAMINA: ["stamina"]
  };
  var trained = (focus) => FOCUS_STATS[focus ?? ""] ?? SUB;
  var gapOf = (p, k) => Number(p[k]) > 0 ? Math.max(0, 99 - Number(p[k])) : 0;
  function trainingRoom(p, a = TRAINING_ASSUMPTIONS) {
    if (p.progress && p.progress !== "Improving") return 0;
    const seasons = a.lastAge - (Number(p.age) || 0);
    if (seasons <= 0) return 0;
    const total = SUB.reduce((s, k) => s + (Number(p[k]) || 0), 0);
    const ceiling = a.ceiling[String(p.rarity ?? "").toUpperCase()] ?? total;
    return Math.max(0, Math.min(ceiling - total, seasons * a.growthPerSeason, SUB.reduce((s, k) => s + gapOf(p, k), 0)));
  }
  function atPotential(p, focus) {
    const out = Object.assign(Object.create(Object.getPrototypeOf(p)), p);
    const stats = trained(focus);
    for (let left = trainingRoom(p); left > 1e-9; left--) {
      const open = SUB.filter((k) => gapOf(out, k) > 1e-9);
      if (!open.length) break;
      const point = Math.min(1, left), add = /* @__PURE__ */ new Map();
      const give = (k, v) => add.set(k, (add.get(k) ?? 0) + v);
      for (const k of stats) {
        if (gapOf(out, k) > 1e-9) give(k, point / stats.length);
        else for (const o of open) give(o, point / stats.length / open.length);
      }
      for (const [k, v] of add) out[k] = Math.min(99, Number(out[k]) + v);
    }
    return out;
  }
  function usefulGains(rankAll2, pool, prm, focus) {
    const best = (r) => {
      const m = /* @__PURE__ */ new Map();
      for (const list of Object.values(r)) for (const s of list) m.set(s.player.fullName, Math.max(m.get(s.player.fullName) ?? -Infinity, s.score));
      return m;
    };
    const today = best(rankAll2(pool, prm)), later = best(rankAll2(pool.map((p) => atPotential(p, focus)), prm));
    return new Map([...today].map(([n, v]) => [n, Math.max(0, (later.get(n) ?? v) - v)]));
  }
  var KEEP_MIN_GAIN = 1;
  var keepsStarting = (p, gain) => Number(p.age) >= KEEP_AGES.min && Number(p.age) <= KEEP_AGES.max && gain >= KEEP_MIN_GAIN;
  function trainingRankings(today, gains, keep = /* @__PURE__ */ new Map()) {
    const out = {};
    for (const role of Object.keys(today)) {
      out[role] = today[role].map((s) => {
        const gain = gains.get(s.player.fullName) ?? 0;
        return { ...s, score: s.score + (gain > 0 ? TRAINING_GAIN_WEIGHT * gain : -DONE_MALUS) + (keep.get(s.player.fullName) === role ? KEEP_BONUS : 0) };
      }).sort((a, b) => b.score - a.score);
    }
    return out;
  }
  var fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  function leaveOut(players, names) {
    const out = /* @__PURE__ */ new Set();
    const unknown = [];
    for (const q of names.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean)) {
      const hits = players.filter((p) => {
        const n = fold(p.fullName);
        return n === fold(q) || n.endsWith(" " + fold(q));
      });
      if (!hits.length) unknown.push(q);
      for (const p of hits) out.add(p.fullName);
    }
    return { kept: players.filter((p) => !out.has(p.fullName)), out: [...out], unknown };
  }

  var ROLE_TO_GAME = {
    "Setter": "SETTER",
    "Outside Hitter": "OUTSIDE_HITTER",
    "Middle Blocker": "MIDDLE_BLOCKER",
    "Opposite Hitter": "OPPOSITE_HITTER",
    "Libero": "LIBERO"
  };
  var ROLE_LABEL = { setter: "passeur", outsideHitter: "OH", middleBlocker: "central", oppositeHitter: "opposite", libero: "lib\xE9ro" };
  var SUB_PAIRS = [["Front Outside Hitter", "Back Outside Hitter"], ["Front Middle Blocker", "Back Middle Blocker"]];
  var VIGOROUS_STAMINA = 10;
  function endurance(p) {
    return (Number(p.STAMINA) || 0) + ((p.traits ?? []).some((t) => /^vigorous$/i.test(t)) ? VIGOROUS_STAMINA : 0);
  }
  function shouldSwapSubs(a, b) {
    if (a.endurance === b.endurance) return false;
    const [weak, strong] = a.endurance < b.endurance ? [a, b] : [b, a];
    return (strong.subScore ?? -Infinity) > (weak.subScore ?? -Infinity);
  }
  function toPlanPlayer(sp) {
    const p = sp.player;
    return {
      name: p.fullName,
      roles: p.roles.map((r) => ROLE_TO_GAME[r] ?? r.toUpperCase().replace(/ /g, "_")),
      traits: [...p.traits ?? []],
      attack: Number(p.ATTACK) || 0,
      serve: Number(p.SERVE) || 0,
      setting: Number(p.SETTING) || 0,
      ...typeof sp.score === "number" ? { score: Math.round(sp.score * 10) / 10 } : {},
      block: Number(p.BLOCK) || 0,
      backAttack: Number(p["back attack"]) || 0,
      quick: Number(p.quick) || 0,
      power: Number(p.power) || 0,
      ...p.attack !== void 0 && p.attack !== "" ? { attackSkill: Number(p.attack) || 0 } : {},
      ...p.focus !== void 0 && p.focus !== "" ? { focus: Number(p.focus) || 0 } : {}
    };
  }
  function computePlan(e, players, paramsJson, overlay, options = {}, positions, mode = "best", focus) {
    const notes = [];
    const merged = overlay ? mergeEventParams(paramsJson, overlay) : structuredClone(paramsJson);
    const comp = overlay?.plan?.compositionTraitBonuses ?? {};
    for (const [role, bonuses] of Object.entries(comp)) {
      const r = merged.roles?.[role];
      if (r) r.traitBonuses = { ...r.traitBonuses ?? {}, ...bonuses };
    }
    if (Object.keys(comp).length) notes.push(`bonus de traits propres \xE0 la composition : ${JSON.stringify(comp)}.`);
    const prm = e.parseParams(JSON.stringify(merged));
    if (overlay) notes.push(`event ${overlay.event} : surcouche de params appliqu\xE9e.`);
    if (overlay?.aliases) for (const p of players) p.traits = (p.traits ?? []).map((t) => canonicalTrait(t, overlay));
    const eventOpt = overlay ? {
      ...overlay.plan,
      attackTraitBonus: { ...DEFAULT_OPTIONS.attackTraitBonus, ...overlay.plan?.attackTraitBonus ?? {} },
      event: overlay.event
    } : {};
    const training = mode === "training";
    const pool = training ? players.filter((p) => p.position !== "Academy") : e.analyzeAvailability(players, prm).pool;
    const today = e.rankAll(pool, prm);
    const imposed = training || overlay ? { rankings: today, applied: [] } : imposeRoles(today);
    for (const name of imposed.applied) notes.push(`poste impos\xE9 : ${name} (${ROLE_LABEL[IMPOSED_ROLES[name]] ?? IMPOSED_ROLES[name]}).`);
    const keep = /* @__PURE__ */ new Map();
    const gains = training ? usefulGains(e.rankAll, pool, prm, focus) : /* @__PURE__ */ new Map();
    if (training) {
      const basePool = e.analyzeAvailability(players, prm).pool.filter((p) => p.position !== "Academy");
      const base2 = new e.LineupBuilder(imposeRoles(e.rankAll(basePool, prm)).rankings).buildFiveOneLineup().lineup;
      for (const d of e.LineupBuilder.getFiveOneSubSlots()) {
        const p = base2[d.replacesSlot]?.player;
        if (p && keepsStarting(p, gains.get(p.fullName) ?? 0)) keep.set(p.fullName, d.role);
      }
    }
    const lb = new e.LineupBuilder(training ? trainingRankings(today, gains, keep) : imposed.rankings);
    const { lineup } = lb.buildFiveOneLineup();
    const subSlots = e.LineupBuilder.getFiveOneSubSlots();
    const subs = lb.getSubstitutes(lineup, subSlots);
    if (training) {
      const real = (sp, role) => sp ? today[role].find((x) => x.player.fullName === sp.player.fullName) ?? sp : sp;
      for (const [j, d] of subSlots.entries()) {
        lineup[d.replacesSlot] = real(lineup[d.replacesSlot], d.role);
        subs[j] = { ...subs[j], sub: real(subs[j].sub, d.role), reserve: real(subs[j].reserve, d.role) };
      }
      notes.push("entra\xEEnement : titulaires choisis pour leur marge de progression (points de stats encore \xE0 gagner, estim\xE9s) : " + ENGINE_SLOTS.filter((s) => lineup[s]).map((s) => `${lineup[s].player.fullName} ${Math.round(trainingRoom(lineup[s].player))}`).join(", ") + ".");
      notes.push(focus && FOCUS_STATS[focus] ? `entra\xEEnement : gains compt\xE9s sur les stats du focus du coach (${focus} : ${FOCUS_STATS[focus].join(", ")} ; au hasard ailleurs quand l'une est \xE0 99).` : `entra\xEEnement : focus du coach ${focus ? focus + " jamais mesur\xE9" : "inconnu"}, marge compt\xE9e sur toutes les stats.`);
      if (keep.size) notes.push("entra\xEEnement : titulaires de Base de 21 \xE0 26 ans qui progressent encore, gard\xE9s : " + [...keep.keys()].join(", ") + ".");
    }
    for (const [a, b] of SUB_PAIRS) {
      const ia = subSlots.findIndex((sl) => sl.replacesSlot === a);
      const ib = subSlots.findIndex((sl) => sl.replacesSlot === b);
      const sa = lineup[a], sb = lineup[b];
      if (ia < 0 || ib < 0 || !sa || !sb) continue;
      if (shouldSwapSubs(
        { endurance: endurance(sa.player), subScore: subs[ia].sub?.score ?? null },
        { endurance: endurance(sb.player), subScore: subs[ib].sub?.score ?? null }
      )) {
        [subs[ia], subs[ib]] = [{ ...subs[ia], sub: subs[ib].sub }, { ...subs[ib], sub: subs[ia].sub }];
        notes.push(`rempla\xE7ants \xE9chang\xE9s entre ${sa.player.fullName} et ${sb.player.fullName} : le meilleur va \xE0 celui qui fatigue le plus vite.`);
      }
    }
    const ev = e.evaluateLineup(lineup);
    const base = e.lineupChemValue(lineup);
    const input = { starters: {}, subs: {}, reserves: {}, connected: {}, others: [] };
    const used = /* @__PURE__ */ new Set();
    for (const s of ENGINE_SLOTS) {
      const st = lineup[s];
      input.starters[s] = st ? toPlanPlayer(st) : null;
      input.connected[s] = ev.connected.get(s) ?? null;
      if (st) used.add(st.player.fullName);
    }
    for (const [j, x] of subs.entries()) {
      const slot = subSlots[j].replacesSlot;
      const st = lineup[slot];
      if (x.sub) {
        used.add(x.sub.player.fullName);
        const swapped = { ...lineup, [slot]: x.sub };
        const swapValue = st ? x.sub.score - st.score + (e.lineupChemValue(swapped) - base) : 0;
        input.subs[slot] = { ...toPlanPlayer(x.sub), swapValue: Math.round(swapValue * 10) / 10 };
      } else input.subs[slot] = null;
      if (x.reserve) used.add(x.reserve.player.fullName);
      input.reserves[slot] = x.reserve ? toPlanPlayer(x.reserve) : null;
    }
    for (const p of pool) {
      if (!used.has(p.fullName)) input.others.push(toPlanPlayer({ player: p }));
    }
    if (positions) input.positions = positions;
    const res = buildPlan(input, { ...DEFAULT_OPTIONS, ...eventOpt, ...options });
    return { res, notes };
  }

  var CANDIDATES_PATH = "/team/manage/academy/candidates";
  function withCandidates(st, data) {
    const ids = data?.playerIds;
    if (!Array.isArray(ids) || !ids.every((x) => typeof x === "string") || !st.club?.room) return st;
    return { ...st, pending: { team: st.club.id, closed: st.club.young.filter((id) => !ids.includes(id)), open: st.club.young.filter((id) => ids.includes(id)) } };
  }
  function withClub(st, club) {
    if (st.pending?.team !== club.id) return { club, closed: st.closed, open: st.open };
    const { closed, open } = st.pending;
    return {
      club,
      closed: [.../* @__PURE__ */ new Set([...st.closed.filter((id) => !open.includes(id)), ...closed])],
      open: [.../* @__PURE__ */ new Set([...st.open.filter((id) => !closed.includes(id)), ...open])]
    };
  }

  function servePlayers(plan) {
    return [.../* @__PURE__ */ new Set([...["1", "2", "3", "4", "5", "6"].map((k) => plan.lineup[k]), ...plan.bench || []])].filter((n) => n && n !== plan.lineup["0"] && n !== plan.secondLibero);
  }

  var SERVE_RULE = { base: 7.848, serve: 0.049, power: 0.0696, minGain: 0.5 };
  var serveValue = (o) => o[3];
  var has = (p, name) => p.traits.some((t) => t.toLowerCase().replace(/_/g, " ") === name);
  function chooseServe(p) {
    const r = SERVE_RULE;
    const edge = p.est ? serveValue(p.est.float) - serveValue(p.est.topspin) : r.base - r.serve * p.serve - r.power * p.power;
    const float = ["float serve", "hunter"].filter((t) => has(p, t)), meteor = has(p, "meteor serve") ? ["meteor serve"] : [];
    const min = meteor.length ? 1 : 0, max = float.length ? 99 : 100;
    const target = edge > 0 ? min : max;
    const kept = (v) => v === 1 ? meteor : v === 99 ? float : [];
    const gain = Math.abs(edge) * Math.abs(target - p.natural) / 100;
    if (gain >= r.minGain) return { value: target, edge, gain, kept: kept(target) };
    const safe = Math.min(max, Math.max(min, p.natural));
    return { value: safe === p.natural ? null : safe, edge, gain: 0, kept: safe === p.natural ? [] : kept(safe) };
  }
  function planServe(plan, players, natural, estimates = {}) {
    const rows = [];
    for (const name of servePlayers(plan)) {
      const p = players.find((x) => x.fullName === name), [serve, power] = ["serve", "power"].map((k) => Number(p?.[k]));
      if (!p || !serve || !power || typeof natural[name] !== "number") continue;
      const est = estimates[name];
      const c = chooseServe({ serve, power, traits: p.traits ?? [], natural: natural[name], est });
      (plan.serveTendency ?? (plan.serveTendency = {}))[name] = c.value;
      rows.push({ name, serve: Number(p.SERVE) || serve, natural: natural[name], ...est ? { est } : {}, ...c });
    }
    return rows;
  }
  var fr = (n) => n.toFixed(1).replace(".", ",");
  function serveTable(rows) {
    if (!rows.length) return "";
    const setting = (r) => r.value === null ? "naturel (pas d'Override)" : (r.value <= 50 ? `Override Float ${100 - r.value} %` : `Override Topspin ${r.value} %`) + (r.kept.length ? ` (garde ${r.kept.map((t) => t.replace(/\b\w/g, (c) => c.toUpperCase())).join(", ")})` : "");
    const odds = (o) => o ? o.map(fr).join(" / ") : "-";
    return `
## Service

Choix d'apr\xE8s le xRW du jeu (\xE9changes gagn\xE9s pour 100 services) pour les joueurs dont la fiche a \xE9t\xE9 ouverte dans Tactics ; pour les autres, estimation \xE0 partir des stats serve et power. Override seulement s'il rapporte au moins ${fr(SERVE_RULE.minGain)} point pour 100 services, ou pour ne pas \xE9teindre un trait de service (toujours 1 % de son type de ballon).

| Joueur | SERVE | Naturel (0 float, 100 topspin) | Float : xA / xOoS / xO / xRW / MxRW | Topspin : xA / xOoS / xO / xRW / MxRW | R\xE9glage | Gain / 100 services |
|---|---|---|---|---|---|---|
` + rows.map((r) => `| ${r.name} | ${r.serve} | ${r.natural} | ${odds(r.est?.float)} | ${odds(r.est?.topspin)} | ${setting(r)} | ${!r.gain ? "-" : "+" + fr(r.gain)} |`).join("\n") + "\n";
  }

  var coherent = ([ace, , out, rw, mrw]) => ace + out < 100 && Math.abs(100 * (rw - ace) / (100 - ace - out) - mrw) < 0.3;
  function parseServeCard(text) {
    const t = text.replace(/\(\s*\d+\s*%\s*\)/g, " ");
    const n = [...t.matchAll(/(\d{1,3}(?:[.,]\d+)?)\s*%/g)].map((m) => Number(m[1].replace(",", ".")));
    if (n.length !== 10 || !/xOoS/.test(t)) return null;
    const pick = (...i) => i.map((k) => n[k]);
    const pair = [[pick(0, 1, 2, 3, 4), pick(5, 6, 7, 8, 9)], [pick(0, 1, 2, 6, 7), pick(3, 4, 5, 8, 9)]].find((x) => x.every(coherent));
    if (!pair) return null;
    const f = t.search(/float/i), s = t.search(/topspin/i);
    return f >= 0 && s >= 0 && s < f ? { float: pair[1], topspin: pair[0] } : { float: pair[0], topspin: pair[1] };
  }
  function playerInText(text, players) {
    const found = players.filter((p) => {
      const last = typeof p.name === "string" ? p.name : p.name?.last ?? "";
      return last && new RegExp("(?<!\\p{L})" + last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?!\\p{L})", "iu").test(text);
    });
    return found.length === 1 ? found[0] : found.length ? null : void 0;
  }
  function playerOfReact(el) {
    const k = Object.keys(el).find((x) => x.startsWith("__reactFiber$"));
    let f = k ? el[k] : null;
    for (let i = 0; f && i < 40; i++, f = f.return) {
      const props = f.memoizedProps;
      if (props && typeof props === "object") {
        for (const v of Object.values(props)) if (isRosterPlayer(v) && v.id) return v.id;
      }
    }
    return void 0;
  }
  function readServeCard(doc, players) {
    const node = doc.evaluate("//text()[normalize-space()='xOoS']", doc, null, 9, null).singleNodeValue;
    const label = node?.parentElement;
    if (!label) return null;
    let el = label, est = null;
    for (; el && el !== doc.body; el = el.parentElement) if (est = parseServeCard(el.textContent ?? "")) break;
    if (!el || !est) return null;
    est = parseServeCard(el.parentElement?.textContent ?? "") ?? est;
    const id = playerOfReact(label);
    let player = id ? players.find((p) => p.id === id) : void 0;
    for (; !player && el && el !== doc.body; el = el.parentElement) {
      const p = playerInText(el.textContent ?? "", players);
      if (p === null) return null;
      player = p;
    }
    return player ? { player, est } : null;
  }
  var STALE_SERVE = 3;
  function estimatesByName(store, players) {
    return Object.fromEntries(players.flatMap((p) => {
      const e = store[p.id ?? ""];
      return e?.float?.length === 5 && Math.abs((p.stats?.serve ?? 0) - e.serve) < STALE_SERVE ? [[fullName(p), { float: e.float, topspin: e.topspin }]] : [];
    }));
  }

  var API = "https://api.worldaces.site";
  var PAGE = /^\/(events\/lineup|team\/manage\/formation|wnl\/manage\/lineup\/formation)/;
  var CARDS = /^\/(team\/manage|wnl\/manage|events\/lineup)(\/|$)/;
  var FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  function findSquads(data, path) {
    const out = [];
    const at = Date.now();
    const academy = data?.academy?.players?.filter?.(isRosterPlayer) ?? [];
    const event = /^\/events\//.test(path);
    (function walk(v, depth, inTeam) {
      if (!v || typeof v !== "object" || depth > 6 || out.length > 5) return;
      if (Array.isArray(v)) {
        const players = v.filter(isRosterPlayer);
        if (event && !inTeam && players.length >= 7 && players.length >= v.length / 2) {
          const ids = players.map((p) => p.id ?? fullName(p)).sort();
          out.push({ key: "event:" + ids.slice(0, 3).join(","), label: "event (" + path.split("/").slice(0, 3).join("/") + ")", roster: players, academy: [], at });
          return;
        }
        if (v.length <= 300) v.forEach((x) => walk(x, depth + 1, false));
        return;
      }
      if (Array.isArray(v.roster) && v.tactics && typeof v.tactics === "object") {
        const roster = v.roster.filter(isRosterPlayer);
        const configs = JSON.stringify([v.tactics, ...(data?.lineupPresets ?? []).map((p) => p?.config)]);
        if (roster.length >= 7) out.push({
          key: "team:" + (v.id ?? v.name),
          label: String(v.name ?? "\xE9quipe"),
          roster,
          academy,
          at,
          ...typeof v.id === "string" ? { team: {
            id: v.id,
            club: !!data?.scout,
            ...typeof data?.coach?.trainingFocus === "string" ? { focus: data.coach.trainingFocus } : {},
            academyRoom: academy.length < Number(data?.academy?.capacity ?? 0),
            // Cité n'importe où dans une config, réserve de blessure comprise : ça suffit à fermer l'Academy
            // (CHO, 27/12/2026 : Harto, seulement réserve dans Base, n'est plus dans la liste des éligibles).
            used: new Set(roster.map((p) => p.id ?? "").filter((id) => id && configs.includes(id)))
          } } : {}
        });
        return;
      }
      for (const k of Object.keys(v)) {
        if (/^(boxScores|generalStats|stats|progress|playerProgress|academy|lineupPresets|tactics|config)$/.test(k)) continue;
        walk(v[k], depth + 1, false);
      }
    })(data, 0, false);
    return out;
  }
  function runPlanJob(e, job, params, overlays2, positions) {
    try {
      const { kept: players, out, unknown } = leaveOut(e.parseCSVText(job.csv), job.out ?? "");
      const overlay = detectOverlay(
        players.flatMap((p2) => p2.traits ?? []).concat(job.traits),
        overlays2,
        job.event ? raritiesOf(players.map((p2) => p2.rarity)) : []
      );
      const { res, notes, kept, aligned } = computeForAcademy(job.young ?? [], job.mode ?? "best", (without, mode) => computePlan(e, players.filter((p2) => !without.has(p2.fullName)), withPageTimeLimit(params), overlay, {}, positions, mode, job.focus));
      if (out.length) notes.push("laiss\xE9s de c\xF4t\xE9 : " + out.join(", ") + ".");
      if (unknown.length) notes.push("\u26A0\uFE0F joueurs \xE0 laisser de c\xF4t\xE9 introuvables : " + unknown.join(", ") + ".");
      const p = res.plan;
      const serves = job.serve ? planServe(p, players, job.serve, job.serveEst) : [];
      return {
        planText: JSON.stringify(res.plan),
        markdown: planMarkdown(res, (job.mode === "training" ? "Plan d'entra\xEEnement \u2014 " : "Plan de lineup \u2014 ") + job.label) + serveTable(serves),
        notes,
        lineup: p.lineup,
        squad: [...Object.values(p.lineup), ...p.bench, ...p.secondLibero ? [p.secondLibero] : []],
        kept,
        aligned,
        ...overlay ? { event: overlay.event } : {}
      };
    } catch (err) {
      return { error: err instanceof Error ? err.message : String(err) };
    }
  }
  var ACADEMY_MAX_AGE = 20;
  function youngCandidates(s, { closed, open } = { closed: [], open: [] }) {
    return s.team?.club ? s.roster.filter((p) => (p.age ?? 99) <= ACADEMY_MAX_AGE && (open.includes(p.id ?? "") || !s.team?.used.has(p.id ?? "") && !closed.includes(p.id ?? ""))) : [];
  }
  function closedNotes(s, st, planText) {
    if (!s.team?.club) return [];
    const free = new Set(youngCandidates(s, st));
    const inPlan = s.roster.filter((p) => (p.age ?? 99) <= ACADEMY_MAX_AGE && !free.has(p) && planText.includes(JSON.stringify(fullName(p))));
    return inPlan.length ? ["\u{1F512} Jeunes du plan non prot\xE9g\xE9s, Academy d\xE9j\xE0 ferm\xE9e : " + inPlan.map((p) => `${fullName(p)} (${st.closed.includes(p.id ?? "") ? "absent de la liste du jeu" : "d\xE9j\xE0 cit\xE9 dans un preset"})`).join(", ") + "."] : [];
  }
  function mainPlayers(plan) {
    return /* @__PURE__ */ new Set([...Object.values(plan.lineup), ...plan.designatedSubs.filter((d) => !plan.designatedSetters.includes(d.starter)).map((d) => d.bench)]);
  }
  function computeForAcademy(young, mode, compute) {
    const without = /* @__PURE__ */ new Set();
    const settle = (m) => {
      for (; ; ) {
        const r3 = compute(without, m);
        const main = mainPlayers(r3.res.plan);
        const text = JSON.stringify(r3.res.plan);
        const inPlan = young.filter((n) => !without.has(n) && text.includes(JSON.stringify(n)));
        const bad = inPlan.filter((n) => !main.has(n));
        if (!bad.length) return { ...r3, aligned: inPlan };
        for (const n of bad) without.add(n);
      }
    };
    if (mode === "training" && young.length) {
      const good = new Set(settle("best").aligned);
      for (const n of young) if (!good.has(n)) without.add(n);
    }
    const r = settle(mode);
    return { ...r, kept: young.filter((n) => !r.aligned.includes(n)) };
  }
  function youngNotes(kept, aligned) {
    return [
      ...aligned.length ? ["\u26A0\uFE0F Jeunes align\xE9s (titulaires ou rempla\xE7ants) : " + aligned.join(", ") + ". Enregistrer ce plan leur ferme l'Academy."] : [],
      ...kept.length ? ["\u{1F393} Hors du plan, gard\xE9s pour l'Academy : " + kept.join(", ") + " (s'ils sont encore \xE9ligibles : liste relue chaque fois que tu ouvres la page Academy du jeu, puis reviens ici)."] : []
    ];
  }
  function workerMain(e, params, overlays2 = [], positions) {
    const g = globalThis;
    g.onmessage = (ev) => g.postMessage(runPlanJob(e, ev.data, params, overlays2, positions));
  }
  var PAGE_SYNERGY_LIMIT_SEC = 15;
  function withPageTimeLimit(params) {
    var _a;
    const p = structuredClone(params ?? {});
    const lineup = (_a = p.settings ?? (p.settings = {})).lineup ?? (_a.lineup = {});
    lineup.synergyTimeLimitSec = Math.min(Number(lineup.synergyTimeLimitSec) || PAGE_SYNERGY_LIMIT_SEC, PAGE_SYNERGY_LIMIT_SEC);
    return p;
  }
  function start(e, params, overlays2 = [], positions, makeWorker, version = "?") {
    const squads = /* @__PURE__ */ new Map();
    let status = "";
    let report = "";
    let csv = "";
    let open = false;
    const OUT = "wa-training-out";
    let outs = {};
    const KEEP = "wa-lineup-report";
    try {
      ({ status, report, csv } = { status, report, csv, ...JSON.parse(sessionStorage.getItem(KEEP) ?? "{}") });
    } catch {
    }
    const EST = "wa-serve-estimates";
    let estimates = {};
    try {
      estimates = JSON.parse(localStorage.getItem(EST) ?? "{}") ?? {};
    } catch {
    }
    try {
      outs = JSON.parse(localStorage.getItem(OUT) ?? "{}") ?? {};
    } catch {
    }
    const ACADEMY = "wa-academy-state";
    let academyState = { closed: [], open: [] };
    try {
      const a = JSON.parse(localStorage.getItem(ACADEMY) ?? "null");
      if (Array.isArray(a?.closed)) academyState = { ...a, open: a.open ?? [], ...a.pending ? { pending: { open: [], ...a.pending } } : {} };
    } catch {
    }
    function setAcademy(st) {
      academyState = st;
      try {
        localStorage.setItem(ACADEMY, JSON.stringify(st));
      } catch {
      }
    }
    function onResponse(url, get) {
      if (typeof url !== "string" || url.indexOf(API) !== 0) return;
      const path = url.slice(API.length).split("?")[0];
      if (FORBIDDEN.test(path)) return;
      try {
        const data = get();
        if (path === CANDIDATES_PATH) {
          setAcademy(withCandidates(academyState, data));
          return;
        }
        const found = findSquads(data, path);
        for (const s of found) {
          squads.set(s.key, s);
          if (s.team?.club) setAcademy(withClub(academyState, {
            id: s.team.id,
            room: !!s.team.academyRoom,
            young: s.roster.filter((p) => p.id && (p.age ?? 99) <= ACADEMY_MAX_AGE).map((p) => p.id)
          }));
        }
        if (found.length) refresh();
      } catch {
      }
    }
    const RP = Response.prototype;
    const oJson = RP.json;
    const oText = RP.text;
    RP.json = function() {
      const url = this.url;
      return oJson.call(this).then((d) => {
        onResponse(url, () => d);
        return d;
      });
    };
    RP.text = function() {
      const url = this.url;
      return oText.call(this).then((t) => {
        onResponse(url, () => JSON.parse(t));
        return t;
      });
    };
    const everyone = (s) => [...s.roster, ...s.academy];
    function readCard() {
      const event = /^\/events\//.test(location.pathname);
      const shown = [...squads.values()].filter((s) => !s.team === event);
      const card = shown.length ? readServeCard(document, shown.flatMap(everyone).filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i)) : null;
      if (!card?.player.id) return;
      const { id } = card.player, old = estimates[id], serve = card.player.stats?.serve ?? 0;
      if (old && old.serve === serve && String([old.float, old.topspin]) === String([card.est.float, card.est.topspin])) return;
      estimates[id] = { ...card.est, serve, at: Date.now() };
      try {
        localStorage.setItem(EST, JSON.stringify(estimates));
      } catch {
      }
    }
    function run(s, mode) {
      const t0 = Date.now();
      const training = mode === "training";
      const known = [...e.ALL_TRAITS, ...overlays2.flatMap((o) => o.detectTraits ?? [])];
      const r = rosterToCsv(s.roster, s.academy, { knownTraits: known });
      const job = {
        csv: r.csv,
        traits: [...s.roster, ...s.academy].flatMap((p) => p.traits ?? []),
        label: s.label,
        event: s.key.startsWith("event:"),
        mode,
        out: training ? outs[s.key] ?? "" : "",
        focus: s.team?.focus,
        young: youngCandidates(s, academyState).map(fullName),
        serve: Object.fromEntries([...s.roster, ...s.academy].flatMap((p) => typeof p.serveTendency === "number" ? [[fullName(p), p.serveTendency]] : [])),
        serveEst: estimatesByName(estimates, everyone(s))
      };
      return new Promise((ok) => {
        const finish = (out, where) => ok({
          out,
          csv: r.csv,
          injured: r.injured.length,
          lines: "error" in out ? [] : [
            `${r.count} joueurs lus (${s.label})` + (r.injured.length ? ` ; bless\xE9s \xE9cart\xE9s : ${r.injured.map((x) => `${x.name} (jusqu'\xE0 ${new Date(x.until).toLocaleString()})`).join(", ")}` : ""),
            ...out.notes,
            ...youngNotes(out.kept, out.aligned),
            ...closedNotes(s, academyState, out.planText),
            `worldaces-lineup-auto ${version}, calcul en ${((Date.now() - t0) / 1e3).toFixed(1)} s ${where} (recherche de la chimie limit\xE9e \xE0 ${PAGE_SYNERGY_LIMIT_SEC} s).`
          ]
        });
        const inPage = () => {
          setTimeout(() => finish(runPlanJob(e, job, params, overlays2, positions), "dans la page"), 30);
        };
        let w = null;
        try {
          w = makeWorker ? makeWorker() : null;
        } catch {
          w = null;
        }
        if (!w) {
          inPage();
          return;
        }
        let done = false;
        w.onmessage = (ev) => {
          done = true;
          w.terminate();
          finish(ev.data, "en arri\xE8re-plan");
        };
        w.onerror = (ev) => {
          ev.preventDefault?.();
          if (done) return;
          done = true;
          w.terminate();
          inPage();
        };
        w.postMessage(job);
      });
    }
    const seven = (l) => ["1", "2", "3", "4", "5", "6", "0"].map((k) => (l[k] ?? "?").split(" ").slice(-1)[0]).join(", ");
    const failed = (err) => {
      status = "\u2717 Calcul impossible : " + (err instanceof Error ? err.message : String(err));
      dock?.toast(status);
      refresh();
    };
    function compute(s) {
      status = "Calcul du plan pour " + s.label + "\u2026 (la page reste utilisable)";
      refresh();
      Promise.resolve().then(() => run(s, "best")).then(({ out, lines, csv: c, injured }) => {
        if ("error" in out) throw new Error(out.error);
        csv = c;
        report = lines.join("\n") + "\n\n" + out.markdown;
        status = "\u2713 Plan calcul\xE9 : " + seven(out.lineup) + (out.event ? " \xB7 event " + out.event : "") + (injured ? " \xB7 " + injured + " bless\xE9(s) \xE9cart\xE9(s)" : "") + ". V\xE9rifie le d\xE9tail, puis \xAB Charger le plan dans l'\xE9cran \xBB." + youngNotes(out.kept, out.aligned).map((n) => "\n" + n).join("");
        window.dispatchEvent(new CustomEvent("wa-apply-plan", { detail: out.planText }));
        refresh();
      }).catch(failed);
    }
    function updatePresets(s) {
      status = "Calcul de \xAB Base \xBB et \xAB Entra\xEEnement \xBB pour " + s.label + "\u2026 (la page reste utilisable, elle se rechargera \xE0 la fin)";
      refresh();
      Promise.resolve().then(() => Promise.all([run(s, "best"), run(s, "training")])).then(([b, t]) => {
        if ("error" in b.out) throw new Error(b.out.error);
        if ("error" in t.out) throw new Error(t.out.error);
        csv = b.csv;
        report = [b, t].map((x) => x.lines.join("\n") + "\n\n" + x.out.markdown).join("\n\n---\n\n");
        status = ["Base : " + seven(b.out.lineup), "Entra\xEEnement : " + seven(t.out.lineup), ...youngNotes(b.out.kept.filter((n) => t.out.kept.includes(n)), [.../* @__PURE__ */ new Set([...b.out.aligned, ...t.out.aligned])])].join("\n");
        try {
          sessionStorage.setItem(KEEP, JSON.stringify({ status, report, csv }));
        } catch {
        }
        refresh();
        window.dispatchEvent(new CustomEvent("wa-update-presets", { detail: { teamId: s.team.id, plans: { base: b.out.planText, training: t.out.planText } } }));
      }).catch(failed);
    }
    function copy(t, b) {
      const done = () => {
        const l = b.textContent;
        b.textContent = "\u2713 Copi\xE9";
        setTimeout(() => {
          b.textContent = l;
        }, 1500);
      };
      try {
        if (typeof GM_setClipboard === "function") {
          GM_setClipboard(t, "text");
          done();
          return;
        }
      } catch {
      }
      navigator.clipboard.writeText(t).then(done, () => {
        b.textContent = "\u2717 \xC9chec";
      });
    }
    const mkBtn = (label, color, onclick) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "padding:8px 11px;border:0;border-radius:8px;background:" + color + ";color:#fff;font:bold 13px sans-serif;text-align:left";
      b.onclick = onclick;
      return b;
    };
    let dock;
    let box;
    let info;
    let btns;
    let panel;
    let pre;
    let bDetail;
    function refresh() {
      if (!box && document.body) {
        box = document.createElement("div");
        box.style.cssText = "display:flex;flex-direction:column;gap:6px";
        info = document.createElement("div");
        info.style.cssText = "white-space:pre-wrap";
        btns = document.createElement("div");
        btns.style.cssText = "display:flex;flex-direction:column;gap:6px";
        bDetail = mkBtn("D\xE9tail du plan", "#555", () => {
          open = !open;
          refresh();
        });
        box.append(info, btns, bDetail);
        panel = document.createElement("div");
        panel.style.cssText = "margin-top:10px";
        pre = document.createElement("pre");
        pre.style.cssText = "margin:0 0 8px;white-space:pre-wrap;font:12px/1.35 monospace";
        const row = document.createElement("div");
        row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
        const bCopy = mkBtn("Copier le d\xE9tail", "#7a3fd0", () => copy(report, bCopy));
        const bCsv = mkBtn("Copier l'effectif (CSV)", "#2d6cdf", () => copy(csv, bCsv));
        const bClose = mkBtn("Fermer", "#c0392b", () => {
          open = false;
          refresh();
        });
        row.append(bCopy, bCsv, bClose);
        panel.append(pre, row);
        dock = waDock("lineup", "Lineup : calculer le plan", 10);
        dock.body.append(box, panel);
      }
      if (!dock || !info || !btns || !panel || !pre || !bDetail) return;
      const onPage = PAGE.test(location.pathname);
      dock.show(onPage);
      const list = [...squads.values()].sort((a, b) => b.at - a.at);
      const wnl = /^\/wnl\//.test(location.pathname);
      const here = list.filter((s) => s.team && !/^\/events\//.test(location.pathname) && s.team.club !== wnl);
      const shown = here.length ? here : list;
      info.textContent = [...list.length ? [] : ["Effectif pas encore charg\xE9 (recharge la page si besoin)."], ...status ? [status] : []].join("\n");
      info.style.display = info.textContent ? "block" : "none";
      const shownKey = shown.map((s) => s.key + s.at).join("|");
      if (shownKey !== btnsKey) {
        btnsKey = shownKey;
        btns.replaceChildren(...shown.flatMap((s) => {
          const size = " (" + s.roster.length + (s.academy.length ? " + " + s.academy.length + " acad\xE9mie" : "") + ")";
          if (!s.team) return [mkBtn("\u2699 Calculer le plan : " + s.label + size, "#7a3fd0", () => compute(s))];
          const field = (store, key2, placeholder, label) => {
            const f = document.createElement("input");
            f.placeholder = placeholder;
            f.setAttribute("aria-label", label);
            f.value = store[s.key] ?? "";
            f.style.cssText = "padding:8px;border:1px solid #666;border-radius:8px;background:#fff;color:#000;font:13px sans-serif";
            for (const ev of ["keydown", "keyup", "keypress", "input", "paste"]) f.addEventListener(ev, (x) => x.stopPropagation());
            f.onchange = () => {
              store[s.key] = f.value;
              try {
                localStorage.setItem(key2, JSON.stringify(store));
              } catch {
              }
            };
            return f;
          };
          const out = field(outs, OUT, "Entra\xEEnement : \xE0 laisser de c\xF4t\xE9 (noms, virgules)", "Joueurs \xE0 laisser de c\xF4t\xE9 \xE0 l'entra\xEEnement");
          return [
            mkBtn("\u27F3 Mettre \xE0 jour Base et Entra\xEEnement : " + s.label, "#2a9d55", () => updatePresets(s)),
            out,
            mkBtn("\u2699 Calculer le plan : " + s.label + size, "#7a3fd0", () => compute(s))
          ];
        }));
      }
      bDetail.style.display = report ? "block" : "none";
      panel.style.display = open && report ? "block" : "none";
      pre.textContent = report;
    }
    let btnsKey = "";
    let last = "";
    setInterval(() => {
      if (location.pathname !== last) {
        last = location.pathname;
        refresh();
      }
    }, 500);
    setInterval(() => {
      if (CARDS.test(location.pathname)) try {
        readCard();
      } catch {
      }
    }, 1e3);
    document.addEventListener("DOMContentLoaded", refresh);
  }

  var engine = {
    parseCSVText,
    parseParams,
    ALL_TRAITS,
    analyzeAvailability,
    rankAll,
    LineupBuilder,
    evaluateLineup,
    lineupChemValue
  };
  var overlays = [params_boss_battle_default, params_epic_ball_default];
  if (typeof document === "undefined") workerMain(engine, params_default, overlays, positions_5_1_default);
  else start(engine, params_default, overlays, positions_5_1_default, () => new Worker(URL.createObjectURL(
    new Blob(["(" + waLineupBundle.toString() + ")();"], { type: "text/javascript" })
  )), "1.12.0");
})();
}
waLineupBundle();

// ---- Partie « application » : worldaces-lineup-apply 1.15.0 ----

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
