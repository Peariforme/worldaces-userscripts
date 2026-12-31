// ==UserScript==
// @name         WorldAces – wishlist de recrutement
// @namespace    peariforme.worldaces
// @version      1.7.0.202612310001
// @updateURL    https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-recruit-wishlist.user.js
// @downloadURL  https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-recruit-wishlist.user.js
// @description  Sur la page de recrutement : calcule la wishlist conseillée (3 rôles, 3 traits, 3 signes ; moteur public + nos params) à partir de l'effectif déjà chargé par la page, et remplit le formulaire au clic ; tu vérifies et tu cliques toi-même sur Save. Aucune requête vers le site, aucun en-tête lu.
// @match        https://worldaces.site/*
// @run-at       document-start
// @inject-into  page
// @sandbox      raw
// @grant        none
// ==/UserScript==

// FICHIER GÉNÉRÉ par src/recruit-wishlist/build-userscript.mjs (npm run build:wishlist) — ne pas modifier à la main.
// Contient le moteur public (Worldaces-community/Worldaces-tools : lecture de l'effectif, lineup 5-1, recrutement)
// et notre params.json.

function waWishlistBundle() {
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
    let sum2 = 0;
    const grouped = /* @__PURE__ */ new Set();
    for (const g of TRAIT_STACKS) {
      const vals = bonuses.filter(([t]) => g.traits.includes(t)).map(([t, b]) => {
        grouped.add(t);
        return b;
      }).sort((a, b) => b - a);
      vals.forEach((b, i) => sum2 += i === 0 ? b : b * g.factor);
    }
    for (const [t, b] of bonuses) if (!grouped.has(t)) sum2 += b;
    return sum2;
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
      (sum2, w) => sum2 + 99 * (w / weightSum),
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
        let sum2 = 0;
        for (const i of subOrder) {
          const j = subSlotOf.get(i);
          const sub = j === void 0 ? null : B[j];
          if (S2[i] && sub) sig[i] = signIndex(sub.player.sign);
          sum2 += chemOfSigs(sig);
        }
        return subOrder.length ? lambda * (sum2 / subOrder.length - c0) : 0;
      };
      const assign = (used2, starterSlots) => {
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
        const a = assign(usedS, []);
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
      const assignBound = (fromSlot) => assign(used, Array.from({ length: nS - fromSlot }, (_, k) => fromSlot + k)).total;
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

  var ROLE_SIGLES = {
    setter: "SET",
    outsideHitter: "OH",
    middleBlocker: "MB",
    oppositeHitter: "OP",
    libero: "LIB"
  };
  var SLOT_ROLE_MAP = {
    "Setter": "setter",
    "Libero": "libero",
    "Front Outside Hitter": "outsideHitter",
    "Back Outside Hitter": "outsideHitter",
    "Front Middle Blocker": "middleBlocker",
    "Back Middle Blocker": "middleBlocker",
    "Opposite": "oppositeHitter"
  };
  function recruitLevel(lineup) {
    const scores = Object.values(lineup).filter((x) => !!x).map((x) => x.score);
    return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  }
  function selectSigns(lineup, focusRoles, params) {
    if (!Object.values(lineup).some((sp) => sp?.player.sign)) return [];
    const baseChem = lineupChemValue(lineup);
    const targetSlot = /* @__PURE__ */ new Map();
    for (const role of focusRoles) {
      const slots = Object.entries(SLOT_ROLE_MAP).filter(([, r]) => r === role).map(([slot]) => slot);
      slots.sort((a, b) => (lineup[a]?.score ?? -1) - (lineup[b]?.score ?? -1));
      if (slots.length) targetSlot.set(role, slots[0]);
    }
    const out = ALL_SIGNS.map((sign) => {
      let urgency = 0;
      const parts = [];
      for (const role of focusRoles) {
        const slot = targetSlot.get(role);
        if (!slot) continue;
        const config = params.roles[role];
        const bonus = config.signBonuses?.[sign] ?? 0;
        const bonusPts = bonus / (idealScore(config) || 1) * 99;
        const cur = lineup[slot];
        const recruit = {
          player: { ...cur?.player ?? {}, sign, fullName: "__recruit__" },
          score: cur?.score ?? 0,
          statScore: cur?.statScore ?? 0,
          traitScore: cur?.traitScore ?? 0,
          // Own sign bonus counted below (only if active).
          signScore: 0,
          connectionScore: cur?.connectionScore ?? 0
        };
        const next = { ...lineup, [slot]: recruit };
        const ev = evaluateLineup(next);
        const active = ev.active.get(slot) === true;
        const dChem = lineupChemValue(next, ev) - baseChem;
        urgency += (active ? bonusPts : 0) + dChem;
        const bits = [];
        const b = bonus > 0 ? `+${bonus}` : `${bonus}`;
        if (bonus) bits.push(active ? `bonus ${b}` : `bonus ${b} inactive`);
        if (Math.abs(dChem) >= 0.05) bits.push(`chemistry ${dChem > 0 ? "+" : "\u2212"}${Math.abs(dChem).toFixed(1)}`);
        if (bits.length) parts.push(`${ROLE_SIGLES[role]} ${bits.join(", ")}`);
      }
      return {
        sign,
        urgency,
        reason: parts.join(" \xB7 ") || "neutral"
      };
    });
    return out.sort((a, b) => b.urgency - a.urgency).slice(0, 3);
  }
  function selectTraitTrio(starterPlayers, focusRoles, params, starterRoleByName = /* @__PURE__ */ new Map()) {
    const coverFactor = (c) => c === 0 ? 1 : c === 1 ? 0.9 : 0.6;
    const infos = /* @__PURE__ */ new Map();
    for (const trait of ALL_TRAITS) {
      const starterCount = starterPlayers.filter((p) => p.traits.includes(trait)).length;
      const { singletonTraits, singletonTraitPositions, singletonPriorityBonus } = SETTINGS.recruitment;
      const isSingleton = singletonTraits.includes(trait);
      const restrictedPositions = singletonTraitPositions[trait];
      const singletonCount = restrictedPositions ? starterPlayers.filter((p) => {
        if (!p.traits.includes(trait)) return false;
        const assignedRole = starterRoleByName.get(p.fullName);
        return assignedRole !== void 0 && restrictedPositions.includes(assignedRole);
      }).length : starterCount;
      const isBanned = isSingleton && singletonCount >= 1;
      const cf = isBanned ? 0 : coverFactor(starterCount);
      const singletonBoost = isSingleton && singletonCount === 0 ? singletonPriorityBonus : 1;
      let focusBenefit = 0;
      let effective = 0;
      const perRoleEff = {};
      const perRole = [];
      for (const role of focusRoles) {
        const bonus = params.roles[role].traitBonuses[trait] ?? 0;
        focusBenefit += bonus;
        const eff = bonus * cf * singletonBoost;
        perRoleEff[role] = eff;
        effective += eff;
        if (bonus > 0) perRole.push(`${ROLE_SIGLES[role]}+${Math.round(bonus * 10) / 10}`);
      }
      const coverNote = isBanned ? "already in the lineup (single-carrier trait) \u2014 excluded" : starterCount === 0 ? isSingleton ? "missing \u2014 recruitment priority (single-carrier trait)" : "missing from the lineup" : starterCount === 1 ? "only 1 carrier" : "already covered";
      infos.set(trait, {
        trait,
        focusBenefit,
        perRoleEff,
        effective,
        isBanned,
        reason: `${perRole.join(" \xB7 ") || "no bonus"} \u2014 ${coverNote}`
      });
    }
    const vars = {};
    const cons = {
      picks: { equal: 3 }
    };
    for (const trait of ALL_TRAITS) {
      const info = infos.get(trait);
      vars[`x_${trait}`] = { obj: info.effective, picks: 1 };
      if (info.isBanned) {
        cons[`ban_${trait}`] = { max: 0 };
        vars[`x_${trait}`][`ban_${trait}`] = 1;
      }
    }
    for (const group of REDUNDANT_TRAIT_GROUPS) {
      for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) {
          const a = infos.get(group[i]);
          const b = infos.get(group[j]);
          if (!a || !b || a.isBanned || b.isBanned) continue;
          let overlap = 0;
          for (const role of focusRoles) {
            overlap += Math.min(a.perRoleEff[role] ?? 0, b.perRoleEff[role] ?? 0);
          }
          if (overlap <= 0) continue;
          const cname = `red_${i}_${j}_${group[i]}`;
          cons[cname] = { max: 1 };
          vars[`x_${group[i]}`][cname] = 1;
          vars[`x_${group[j]}`][cname] = 1;
          vars[`y_${cname}`] = { obj: -overlap, [cname]: -1 };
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
    let selected;
    if (sol.status === "optimal") {
      selected = ALL_TRAITS.filter(
        (t) => (new Map(sol.variables).get(`x_${t}`) ?? 0) > 0.5
      );
    } else {
      selected = [...infos.values()].filter((t) => !t.isBanned).sort((a, b) => b.effective - a.effective).slice(0, 3).map((t) => t.trait);
    }
    return selected.map((t) => infos.get(t)).filter((t) => t.focusBenefit > 0).sort((a, b) => b.effective - a.effective).map(({ trait, focusBenefit, reason }) => ({ trait, urgency: focusBenefit, reason }));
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

  var CATEGORIES = ["roles", "traits", "signs"];
  var ROLE_CODE = {
    setter: "SETTER",
    outsideHitter: "OUTSIDE_HITTER",
    middleBlocker: "MIDDLE_BLOCKER",
    oppositeHitter: "OPPOSITE_HITTER",
    libero: "LIBERO"
  };
  var gameCode = (s) => String(s).trim().toUpperCase().replace(/[\s'-]+/g, "_");
  var WISHLIST_EXCLUDED_TRAITS = ["Meteor Serve", "Float Serve", "Hunter", "True Leader", "Tenacious", "Overachiever", "Crafty"];
  var EXCLUDED_CODES = new Set(WISHLIST_EXCLUDED_TRAITS.map((t) => gameCode(t)));
  function withoutExcludedTraits(paramsJson, excluded = WISHLIST_EXCLUDED_TRAITS) {
    const out = structuredClone(paramsJson);
    const ex = new Set(excluded.map(gameCode));
    for (const r of Object.values(out?.roles ?? {})) {
      for (const k of Object.keys(r?.traitBonuses ?? {})) if (ex.has(gameCode(k))) r.traitBonuses[k] = 0;
    }
    return out;
  }
  var RECRUIT = "__recruit__";
  function rankRoles(e, rankings, lineup) {
    const level = e.recruitLevel(lineup);
    const base = e.LineupBuilder.solveFiveOne(rankings);
    const defs = e.LineupBuilder.getFiveOneStarterDefs();
    const sevenScore = (rk, names) => names.reduce((sum2, n, i) => sum2 + (n ? (e.LineupBuilder.starterWeightOf?.(defs[i].role) ?? 1) * (rk[defs[i].role].find((s) => s.player.fullName === n)?.score ?? 0) : 0), 0);
    const baseScore = sevenScore(rankings, base.starters);
    const fr = (x) => x.toFixed(1).replace(".", ",");
    return Object.keys(ROLE_CODE).map((role) => {
      const recruit = {
        player: { firstName: "", lastName: RECRUIT, fullName: RECRUIT, roles: [], traits: [], sign: null },
        score: level,
        statScore: level,
        traitScore: 0,
        signScore: 0,
        connectionScore: 0
      };
      const withRecruit = { ...rankings, [role]: [...rankings[role] ?? [], recruit] };
      const next = e.LineupBuilder.solveFiveOne(withRecruit);
      const gain = next.objective - base.objective;
      const starts = next.starters.includes(RECRUIT) && sevenScore(withRecruit, next.starters) > baseScore + 1e-6;
      const reason = `recrue \xE0 ${level.toFixed(0)} ${starts ? "titulaire" : "seulement rempla\xE7ante (compl\xE8te les 3 cases)"}, \xE9quipe ${gain >= 0 ? "+" : "\u2212"}${fr(Math.abs(gain))}`;
      return { role, gain, starts, reason };
    }).sort((a, b) => Number(b.starts) - Number(a.starts) || (a.starts ? 0 : Number(a.role === "libero") - Number(b.role === "libero")) || b.gain - a.gain);
  }
  function adviseWishlist(e, csv, paramsJson) {
    const params = e.parseParams(JSON.stringify(paramsJson));
    const recruitParams = withoutExcludedTraits(params);
    const players = e.parseCSVText(csv);
    const avail = e.analyzeAvailability(players, params);
    const rankings = e.rankAll(avail.pool, params);
    const lb = new e.LineupBuilder(rankings);
    const { lineup } = lb.buildFiveOneLineup();
    const starters = Object.values(lineup).filter(Boolean);
    const roles = rankRoles(e, rankings, lineup).slice(0, 3);
    const focus = roles.map((r) => r.role);
    const roleByName = new Map(e.LineupBuilder.getFiveOneStarterDefs().map((d) => [lineup[d.slot]?.player.fullName, d.role]).filter(([n]) => n));
    const signs = e.selectSigns(lineup, focus, recruitParams);
    const traits = e.selectTraitTrio(starters.map((s) => s.player), focus, recruitParams, roleByName).filter((x) => !EXCLUDED_CODES.has(gameCode(x.trait)));
    return {
      wishlist: {
        roles: roles.map((x) => ROLE_CODE[x.role]),
        traits: traits.map((x) => gameCode(x.trait)),
        signs: signs.map((x) => gameCode(x.sign))
      },
      reasons: {
        roles: roles.map((x) => x.reason),
        traits: traits.map((x) => x.reason),
        signs: signs.map((x) => x.reason)
      },
      starters: starters.map((s) => s.player.fullName)
    };
  }
  function isWishlist(v) {
    const w = v;
    return !!w && typeof w === "object" && !Array.isArray(w) && CATEGORIES.every((c) => Array.isArray(w[c]));
  }
  function mergeWishlist(current, advice) {
    const out = { ...current };
    for (const c of CATEGORIES) {
      const picked = advice[c].slice(0, 3);
      for (const x of current[c] ?? []) if (picked.length < 3 && x && !picked.includes(x) && !(c === "traits" && EXCLUDED_CODES.has(x))) picked.push(x);
      out[c] = picked;
    }
    return out;
  }
  function sameWishlist(a, b) {
    return CATEGORIES.every((c) => {
      const x = (a[c] ?? []).filter(Boolean).slice().sort();
      const y = (b[c] ?? []).filter(Boolean).slice().sort();
      return x.length === y.length && x.every((v, i) => v === y[i]);
    });
  }
  function describeAdvice(a, current) {
    const label = { roles: "R\xF4les", traits: "Traits", signs: "Signes" };
    const lines = [];
    for (const c of CATEGORIES) {
      lines.push(label[c] + (a.wishlist[c].length < 3 ? " (moins de 3 conseils : cases compl\xE9t\xE9es par la wishlist actuelle)" : "") + " :");
      a.wishlist[c].forEach((v, i) => {
        const have = current ? current[c].includes(v) ? "\u2713 " : "+ " : "";
        lines.push("  " + have + v + (a.reasons[c][i] ? " : " + a.reasons[c][i] : ""));
      });
      if (current) {
        const gone = current[c].filter((v) => v && !a.wishlist[c].includes(v));
        if (gone.length) lines.push("  retir\xE9 : " + gone.join(", "));
      }
    }
    return lines.join("\n");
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
  var sum = (p) => Object.values(p.stats ?? {}).reduce((a, b) => a + b, 0);
  function project(p, seasons, a = ASSUMPTIONS) {
    const age = (p.age ?? 0) + seasons;
    if (age > a.lastAge || p.declineStatus && p.declineStatus !== "ACTIVE") return null;
    const keys = Object.keys(p.stats ?? {});
    const room = Math.max(0, (a.ceiling[p.rarity ?? ""] ?? Infinity) - sum(p));
    const each = keys.length ? Math.min(room, seasons * a.growthPerSeason) / keys.length : 0;
    const stats = Object.fromEntries(keys.map((k) => [k, Math.min(99, Math.round(p.stats[k] + each))]));
    return { ...p, age, stats, generalStats: void 0, injuryStatus: null };
  }
  var futureSquad = (all, seasons) => all.map((p) => project(p, seasons)).filter((p) => !!p);

  var API = "https://api.worldaces.site";
  var PAGE = /^\/recruit/;
  var FORBIDDEN = /\/(auth|login|logout|token|session|oauth|password|me)(\/|$)/i;
  function clubSquad(data, path) {
    if (path !== "/team/manage" || !data || typeof data !== "object" || !data.scout || !Array.isArray(data.team?.roster)) return null;
    const roster = data.team.roster.filter(isRosterPlayer);
    if (roster.length < 7) return null;
    return { name: String(data.team.name ?? "club"), roster, academy: (data.academy?.players ?? []).filter(isRosterPlayer) };
  }
  var WISHLIST_SEASONS = 4;
  var WORKER_LIMIT_SEC = 15;
  var IN_PAGE_LIMIT_SEC = 3;
  function wishlistRoster(roster, academy, knownTraits) {
    const all = [...roster, ...academy];
    const later = futureSquad(all, WISHLIST_SEASONS);
    const stay = new Set(later.map(fullName));
    return { csv: rosterToCsv(later, [], { keepInjured: true, knownTraits }).csv, leaving: [...new Set(all.map(fullName).filter((n) => !stay.has(n)))] };
  }
  function runWishlistJob(e, csv, params, limitSec) {
    var _a;
    try {
      const prm = structuredClone(params);
      ((_a = prm.settings ?? (prm.settings = {})).lineup ?? (_a.lineup = {})).synergyTimeLimitSec = limitSec;
      return { advice: adviseWishlist(e, csv, prm) };
    } catch (err) {
      return { error: err instanceof Error ? err.message : String(err) };
    }
  }
  function workerMain(e, params) {
    const g = globalThis;
    g.onmessage = (ev) => g.postMessage(runWishlistJob(e, ev.data, params, WORKER_LIMIT_SEC));
  }
  function findFormStates(root) {
    const out = [];
    const stack = [root];
    let count = 0;
    while (stack.length && count < 2e5 && out.length < 10) {
      const f = stack.pop();
      count++;
      if (!f) continue;
      if (f.type && (typeof f.type === "function" || typeof f.type === "object")) {
        const t = f.type;
        const name = t.displayName || t.name || t.render?.displayName || t.render?.name || t.type?.displayName || t.type?.name || "?";
        let h = f.memoizedState, i = 0;
        while (h && typeof h === "object" && "next" in h && i < 300) {
          const st = h.memoizedState;
          if (isWishlist(st) && !st.queryKey && h.queue && typeof h.queue.dispatch === "function") {
            out.push({ component: name + "#" + i, state: st, dispatch: h.queue.dispatch, withProp: !!f.memoizedProps && "wishlist" in f.memoizedProps });
          }
          h = h.next;
          i++;
        }
      }
      if (f.sibling) stack.push(f.sibling);
      if (f.child) stack.push(f.child);
    }
    return out.sort((a, b) => Number(b.withProp) - Number(a.withProp)).map(({ withProp, ...s }) => s);
  }
  function rootFiber() {
    const el = document.getElementById("root") ?? document.querySelector("body > div");
    const k = el && Object.keys(el).find((x) => x.startsWith("__reactContainer"));
    let f = k ? el[k] : null;
    if (f?.stateNode?.current) f = f.stateNode.current;
    return f;
  }
  function start(e, params, makeWorker) {
    let squad = null;
    let current = null;
    let advice = null;
    let report = "";
    let status = "";
    let open = false;
    let busy = false;
    function onResponse(url, get) {
      if (typeof url !== "string" || url.indexOf(API) !== 0) return;
      const path = url.slice(API.length).split("?")[0];
      if (FORBIDDEN.test(path)) return;
      try {
        if (path === "/gacha/wishlist") {
          const d = get();
          if (isWishlist(d)) {
            current = { roles: [...d.roles], traits: [...d.traits], signs: [...d.signs] };
            refresh();
          }
          return;
        }
        if (path !== "/team/manage") return;
        const s = clubSquad(get(), path);
        if (s) {
          squad = s;
          refresh();
        }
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
    function fromScreen() {
      try {
        const stack = [rootFiber()];
        let n = 0;
        while (stack.length && n++ < 2e5) {
          const f = stack.pop();
          if (!f) continue;
          const pr = f.memoizedProps;
          if (pr && typeof pr === "object" && "wishlist" in pr && pr.manage) {
            if (!squad) squad = clubSquad(pr.manage, "/team/manage");
            if (!current && isWishlist(pr.wishlist)) current = { roles: [...pr.wishlist.roles], traits: [...pr.wishlist.traits], signs: [...pr.wishlist.signs] };
            return;
          }
          if (f.sibling) stack.push(f.sibling);
          if (f.child) stack.push(f.child);
        }
      } catch {
      }
    }
    function run(csv) {
      return new Promise((ok) => {
        const inPage = () => {
          setTimeout(() => ok(runWishlistJob(e, csv, params, IN_PAGE_LIMIT_SEC)), 30);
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
          ok(ev.data);
        };
        w.onerror = (ev) => {
          ev.preventDefault?.();
          if (done) return;
          done = true;
          w.terminate();
          inPage();
        };
        w.postMessage(csv);
      });
    }
    function compute() {
      if (busy) return;
      if (!squad) fromScreen();
      if (!squad) {
        status = "\u2717 Effectif introuvable : recharge la page.";
        refresh();
        return;
      }
      const s = squad;
      busy = true;
      status = "Calcul de la wishlist\u2026 (jusqu'\xE0 une minute ou deux, la page reste utilisable)";
      refresh();
      Promise.resolve().then(async () => {
        const r = wishlistRoster(s.roster, s.academy, e.ALL_TRAITS);
        const out = await run(r.csv);
        if ("error" in out) throw new Error(out.error);
        const a = advice = out.advice;
        report = `${s.name} : ${s.roster.length + s.academy.length} joueurs lus, effectif projet\xE9 dans ${WISHLIST_SEASONS} saisons, bless\xE9s compris` + (r.leaving.length ? `
Partis d'ici l\xE0 (\xE2ge ou d\xE9clin) : ${r.leaving.join(", ")}` : "") + `
Titulaires dans ${WISHLIST_SEASONS} saisons sans recrue : ` + a.starters.join(", ") + "\n\nWishlist conseill\xE9e" + (current ? " (\u2713 d\xE9j\xE0 dans ta wishlist, + nouveau)" : "") + " :\n" + describeAdvice(a, current);
        status = current && sameWishlist(current, a.wishlist) ? "\u2713 Ta wishlist est d\xE9j\xE0 celle conseill\xE9e." : "\u2713 Wishlist calcul\xE9e : v\xE9rifie, puis \xAB Remplir le formulaire \xBB.";
        open = true;
      }).catch((err) => {
        status = "\u2717 Calcul impossible : " + (err instanceof Error ? err.message : String(err));
      }).then(() => {
        busy = false;
        refresh();
      });
    }
    function fill() {
      if (!advice) return;
      const panel2 = document.querySelector('wa-tab-panel[name="wishlist"]');
      const selects = panel2 ? [...panel2.querySelectorAll("wa-select")] : [];
      if (selects.length < 9) {
        status = "\u2717 Listes de la wishlist introuvables (" + selects.length + " sur 9) : ouvre l'onglet \xAB Wishlist \xBB puis r\xE9essaie.";
        refresh();
        return;
      }
      let base = current ?? { roles: [], traits: [], signs: [] };
      try {
        const f = findFormStates(rootFiber())[0];
        if (f) base = f.state;
      } catch {
      }
      const next = mergeWishlist(base, advice.wishlist);
      const values = [...next.roles, ...next.traits, ...next.signs];
      const set = (el, v) => {
        el.value = v;
        el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
        el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      };
      selects.slice(0, 9).forEach((el) => set(el, ""));
      selects.slice(0, 9).forEach((el, i) => set(el, values[i] ?? ""));
      setTimeout(() => {
        let ok = false;
        try {
          const f = findFormStates(rootFiber())[0];
          ok = !!f && sameWishlist(f.state, next);
        } catch {
        }
        const shown = selects.slice(0, 9).map((el) => String(el.value ?? ""));
        const same = shown.every((v, i) => v === (values[i] ?? ""));
        status = ok && same ? "\u2713 Formulaire rempli (9 cases). V\xE9rifie puis clique toi-m\xEAme sur \xAB Save \xBB." : "\u2717 Remplissage incomplet (\xE9tat " + (ok ? "ok" : "pas \xE0 jour") + ", affich\xE9 : " + shown.join(", ") + "). Copie le d\xE9tail.";
        report += "\n\nRemplissage : voulu " + values.join(", ") + "\naffich\xE9 " + shown.join(", ") + "\n\xE9tat React \xE0 jour : " + ok;
        open = false;
        refresh();
        dock?.close();
        dock?.toast(status);
      }, 400);
    }
    function copy(t, b) {
      const l = b.textContent;
      navigator.clipboard.writeText(t).then(() => {
        b.textContent = "\u2713 Copi\xE9";
        setTimeout(() => {
          b.textContent = l;
        }, 1500);
      }, () => {
        b.textContent = "\u2717 \xC9chec";
      });
    }
    const mkBtn = (label, color, onclick) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "padding:8px 11px;border:0;border-radius:8px;background:" + color + ";color:#fff;font:bold 13px sans-serif;text-align:left;cursor:pointer";
      b.onclick = onclick;
      return b;
    };
    let dock;
    let box;
    let info;
    let bCalc;
    let bFill;
    let bDetail;
    let panel;
    let pre;
    function refresh() {
      if (!box && document.body) {
        box = document.createElement("div");
        box.style.cssText = "display:flex;flex-direction:column;gap:6px";
        info = document.createElement("div");
        info.style.cssText = "white-space:pre-wrap";
        bCalc = mkBtn("\u2699 Wishlist conseill\xE9e", "#7a3fd0", compute);
        bFill = mkBtn("\u270E Remplir le formulaire", "#2a9d55", fill);
        bDetail = mkBtn("D\xE9tail", "#555", () => {
          open = !open;
          refresh();
        });
        box.append(info, bCalc, bFill, bDetail);
        panel = document.createElement("div");
        panel.style.cssText = "margin-top:10px";
        pre = document.createElement("pre");
        pre.style.cssText = "margin:0 0 8px;white-space:pre-wrap;font:12px/1.35 monospace";
        const row = document.createElement("div");
        row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
        const bFill2 = mkBtn("\u270E Remplir le formulaire", "#2a9d55", fill);
        const bCopy = mkBtn("Copier le d\xE9tail", "#2d6cdf", () => copy(report, bCopy));
        const bClose = mkBtn("Fermer", "#c0392b", () => {
          open = false;
          refresh();
        });
        row.append(bFill2, bCopy, bClose);
        panel.append(pre, row);
        dock = waDock("wishlist", "Wishlist de recrutement", 20);
        dock.body.append(box, panel);
      }
      if (!dock || !info || !bCalc || !bFill || !bDetail || !panel || !pre) return;
      const onPage = PAGE.test(location.pathname);
      dock.show(onPage);
      info.textContent = status;
      info.style.display = info.textContent ? "block" : "none";
      bCalc.style.display = "block";
      bCalc.disabled = busy;
      bCalc.textContent = "\u2699 Wishlist conseill\xE9e" + (squad ? " : " + squad.name + " (" + squad.roster.length + (squad.academy.length ? " + " + squad.academy.length + " acad\xE9mie" : "") + ")" : "");
      bFill.style.display = advice ? "block" : "none";
      bDetail.style.display = report ? "block" : "none";
      panel.style.display = open && report ? "block" : "none";
      pre.textContent = report;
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

  var engine = {
    parseCSVText,
    parseParams,
    ALL_TRAITS,
    analyzeAvailability,
    rankAll,
    LineupBuilder,
    recruitLevel,
    selectTraitTrio,
    selectSigns
  };
  if (typeof document === "undefined") workerMain(engine, params_default);
  else start(engine, params_default, () => new Worker(URL.createObjectURL(
    new Blob(["(" + waWishlistBundle.toString() + ")();"], { type: "text/javascript" })
  )));
})();
}
waWishlistBundle();
