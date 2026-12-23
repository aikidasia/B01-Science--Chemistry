(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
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

  // ../tmp/pf-build-phaser-shim-Fx3XeO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Fx3XeO/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/audio.ts
  var SFX_PATHS = {
    pickup: "assets/audio/sfx_pickup.wav",
    bloom: "assets/audio/sfx_bloom.wav",
    spark: "assets/audio/sfx_spark.wav",
    error: "assets/audio/sfx_error.wav",
    audit: "assets/audio/sfx_audit.wav",
    upgrade: "assets/audio/sfx_upgrade.wav",
    victory: "assets/audio/sfx_victory.wav"
  };
  var AudioManager = class {
    ctx = null;
    bgmEl = null;
    buffers = /* @__PURE__ */ new Map();
    loading = false;
    unlocked = false;
    muted = false;
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.unlocked) {
        this.unlocked = true;
        this.preloadSfx();
        this.startBgm();
      } else if (this.bgmEl && this.bgmEl.paused && !this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (this.loading || !this.ctx) return;
      this.loading = true;
      const ctx = this.ctx;
      Object.keys(SFX_PATHS).forEach((key) => {
        fetch(SFX_PATHS[key]).then((r) => r.arrayBuffer()).then((buf) => ctx.decodeAudioData(buf)).then((decoded) => {
          this.buffers.set(key, decoded);
        }).catch(() => {
        });
      });
    }
    startBgm() {
      if (!this.bgmEl) {
        const el = new Audio("assets/audio/bgm_periodic_city.mp3");
        el.loop = true;
        el.volume = 0.28;
        this.bgmEl = el;
      }
      if (!this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    playSfx(key, volume = 0.65) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buffer = this.buffers.get(key);
      if (!buffer) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buffer;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmEl) {
        if (this.muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };

  // src/scenes/CityScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/elements.ts
  var FAMILY_META = {
    alkali: {
      id: "alkali",
      label: "Alkali Metals",
      shortLabel: "Alkali",
      spriteKey: "bldg_alkali",
      spriteBaseWidth: 162,
      spriteBaseBottom: 251,
      tileFill: 16766412,
      tileStroke: 15105646,
      hexColor: "#ff7e6b",
      buildingDesc: "Neon-coral spark towers (Group 1, 1 valence e\u207B)"
    },
    alkaline_earth: {
      id: "alkaline_earth",
      label: "Alkaline Earth Metals",
      shortLabel: "Alk. Earth",
      spriteKey: "bldg_alkaline_earth",
      spriteBaseWidth: 244,
      spriteBaseBottom: 251,
      tileFill: 16770498,
      tileStroke: 14257989,
      hexColor: "#f4a259",
      buildingDesc: "Amber terraced apartments (Group 2, 2 valence e\u207B)"
    },
    transition: {
      id: "transition",
      label: "Transition Metals",
      shortLabel: "Transition",
      spriteKey: "bldg_transition",
      spriteBaseWidth: 246,
      spriteBaseBottom: 250,
      tileFill: 13363942,
      tileStroke: 4954512,
      hexColor: "#4ea89e",
      buildingDesc: "Mint-teal domed lofts (Groups 3\u201312, d-block)"
    },
    nonmetal: {
      id: "nonmetal",
      label: "Nonmetals & Metalloids",
      shortLabel: "Main Block",
      spriteKey: "bldg_nonmetal",
      spriteBaseWidth: 222,
      spriteBaseBottom: 252,
      tileFill: 14801653,
      tileStroke: 8746165,
      hexColor: "#9b89c9",
      buildingDesc: "Lavender & sage townhouses (Groups 13\u201316 & H)"
    },
    halogen: {
      id: "halogen",
      label: "Halogens",
      shortLabel: "Halogens",
      spriteKey: "bldg_halogen",
      spriteBaseWidth: 246,
      spriteBaseBottom: 250,
      tileFill: 14472959,
      tileStroke: 7299030,
      hexColor: "#7b6be0",
      buildingDesc: "Violet reactive labs (Group 17, 7 valence e\u207B)"
    },
    noble: {
      id: "noble",
      label: "Noble Gases",
      shortLabel: "Noble Gas",
      spriteKey: "bldg_noble",
      spriteBaseWidth: 230,
      spriteBaseBottom: 251,
      tileFill: 14282748,
      tileStroke: 6071510,
      hexColor: "#7cbbe8",
      buildingDesc: "Serene ice-blue zen pagodas (Group 18, full shell)"
    }
  };
  var UPGRADES = [
    {
      id: "scanner",
      name: "Valence Scanner",
      cost: 120,
      icon: "\u{1F4E1}",
      description: "Highlights the exact target Group neighborhood column for your selected resident."
    },
    {
      id: "stabilizer",
      name: "Isotope Stabilizer",
      cost: 150,
      icon: "\u{1F6E1}\uFE0F",
      description: "Halves all zoning & Radioactive Inspector penalties and slows audit timers by 35%."
    },
    {
      id: "fast_zoning",
      name: "Fast Zoning Permit",
      cost: 180,
      icon: "\u26A1",
      description: "Earns +50% Chemical Energy Credits on every correct placement and clean audit."
    }
  ];
  function isValidPeriodicCell(group, period) {
    if (group < 1 || group > 18 || period < 1 || period > 7) return false;
    if (period === 1) return group === 1 || group === 18;
    if (period === 2 || period === 3) return group <= 2 || group >= 13;
    return true;
  }
  function getCellFamily(group, period) {
    if (group === 1 && period === 1) return "nonmetal";
    if (group === 1) return "alkali";
    if (group === 2) return "alkaline_earth";
    if (group >= 3 && group <= 12) return "transition";
    if (group === 17) return "halogen";
    if (group === 18) return "noble";
    return "nonmetal";
  }
  var ELEMENTS = [
    // Period 1
    {
      atomicNumber: 1,
      symbol: "H",
      name: "Hydrogen",
      group: 1,
      period: 1,
      family: "nonmetal",
      valence: "1 valence e\u207B",
      waterReactivity: "Flammable gas",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Hydrogen sits atop Group 1 on Period 1 \u2014 lightest resident in town!"
    },
    {
      atomicNumber: 2,
      symbol: "He",
      name: "Helium",
      group: 18,
      period: 1,
      family: "noble",
      valence: "2 e\u207B (full shell)",
      waterReactivity: "Inert / none",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Serene Helium loves the quiet far-right pagoda on Floor 1."
    },
    // Period 2
    {
      atomicNumber: 3,
      symbol: "Li",
      name: "Lithium",
      group: 1,
      period: 2,
      family: "alkali",
      valence: "1 valence e\u207B",
      waterReactivity: "Fizzes vigorously",
      conductivity: "High",
      luster: "Silvery metallic",
      state: "Solid",
      architectNote: "An energetic Alkali Metal on Floor 2 \u2014 keep it on the far left!"
    },
    {
      atomicNumber: 4,
      symbol: "Be",
      name: "Beryllium",
      group: 2,
      period: 2,
      family: "alkaline_earth",
      valence: "2 valence e\u207B",
      waterReactivity: "Very low",
      conductivity: "High",
      luster: "Steel-gray metallic",
      state: "Solid",
      architectNote: "Alkaline Earth resident with 2 valence electrons on Period 2."
    },
    {
      atomicNumber: 6,
      symbol: "C",
      name: "Carbon",
      group: 14,
      period: 2,
      family: "nonmetal",
      valence: "4 valence e\u207B",
      waterReactivity: "Unreactive",
      conductivity: "Graphite conducts",
      luster: "Dull / crystalline",
      state: "Solid",
      architectNote: "Carbon anchors Group 14 with 4 valence electrons!"
    },
    {
      atomicNumber: 7,
      symbol: "N",
      name: "Nitrogen",
      group: 15,
      period: 2,
      family: "nonmetal",
      valence: "5 valence e\u207B",
      waterReactivity: "Unreactive",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "5 valence electrons on Period 2 \u2014 cozy Group 15 townhouse."
    },
    {
      atomicNumber: 8,
      symbol: "O",
      name: "Oxygen",
      group: 16,
      period: 2,
      family: "nonmetal",
      valence: "6 valence e\u207B",
      waterReactivity: "Dissolves slightly",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "6 valence electrons, 2 electron shells \u2014 right in Group 16, Period 2!"
    },
    {
      atomicNumber: 9,
      symbol: "F",
      name: "Fluorine",
      group: 17,
      period: 2,
      family: "halogen",
      valence: "7 valence e\u207B",
      waterReactivity: "Reacts violently",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Most reactive Halogen! Needs a Group 17 lab on Period 2."
    },
    {
      atomicNumber: 10,
      symbol: "Ne",
      name: "Neon",
      group: 18,
      period: 2,
      family: "noble",
      valence: "8 e\u207B (full octet)",
      waterReactivity: "Inert / none",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Calm Noble Gas on Period 2 \u2014 glows peacefully in Group 18."
    },
    // Period 3
    {
      atomicNumber: 11,
      symbol: "Na",
      name: "Sodium",
      group: 1,
      period: 3,
      family: "alkali",
      valence: "1 valence e\u207B",
      waterReactivity: "Sparks & fizzes fast",
      conductivity: "High",
      luster: "Soft silvery",
      state: "Solid",
      architectNote: "Soft Alkali Metal with 3 shells! Pairs famously with Chlorine."
    },
    {
      atomicNumber: 12,
      symbol: "Mg",
      name: "Magnesium",
      group: 2,
      period: 3,
      family: "alkaline_earth",
      valence: "2 valence e\u207B",
      waterReactivity: "Reacts with hot water",
      conductivity: "High",
      luster: "Bright silvery",
      state: "Solid",
      architectNote: "2 valence electrons on Period 3 \u2014 sunny Group 2 apartment!"
    },
    {
      atomicNumber: 13,
      symbol: "Al",
      name: "Aluminum",
      group: 13,
      period: 3,
      family: "nonmetal",
      valence: "3 valence e\u207B",
      waterReactivity: "Oxide-protected",
      conductivity: "Very high",
      luster: "Silvery metallic",
      state: "Solid",
      architectNote: "3 valence electrons on Period 3 \u2014 first house past the gap in Group 13!"
    },
    {
      atomicNumber: 14,
      symbol: "Si",
      name: "Silicon",
      group: 14,
      period: 3,
      family: "nonmetal",
      valence: "4 valence e\u207B",
      waterReactivity: "Unreactive",
      conductivity: "Semiconductor",
      luster: "Blue-gray sheen",
      state: "Solid",
      architectNote: "Classic metalloid semiconductor right below Carbon in Group 14!"
    },
    {
      atomicNumber: 17,
      symbol: "Cl",
      name: "Chlorine",
      group: 17,
      period: 3,
      family: "halogen",
      valence: "7 valence e\u207B",
      waterReactivity: "Forms acidic water",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "7 valence electrons, 3 shells \u2014 Group 17 Halogen lab!"
    },
    {
      atomicNumber: 18,
      symbol: "Ar",
      name: "Argon",
      group: 18,
      period: 3,
      family: "noble",
      valence: "8 e\u207B (full octet)",
      waterReactivity: "Inert / none",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Unreactive Noble Gas on Period 3 \u2014 peaceful Group 18 pagoda!"
    },
    // Period 4
    {
      atomicNumber: 19,
      symbol: "K",
      name: "Potassium",
      group: 1,
      period: 4,
      family: "alkali",
      valence: "1 valence e\u207B",
      waterReactivity: "Ignites lilac flame!",
      conductivity: "High",
      luster: "Soft silvery",
      state: "Solid",
      architectNote: "4 shells, 1 valence electron \u2014 fiery Alkali Metal on Period 4!"
    },
    {
      atomicNumber: 20,
      symbol: "Ca",
      name: "Calcium",
      group: 2,
      period: 4,
      family: "alkaline_earth",
      valence: "2 valence e\u207B",
      waterReactivity: "Bubbles steadily",
      conductivity: "High",
      luster: "Dull silvery",
      state: "Solid",
      architectNote: "Alkaline Earth Metal on Period 4 \u2014 Group 2 terraced loft!"
    },
    {
      atomicNumber: 22,
      symbol: "Ti",
      name: "Titanium",
      group: 4,
      period: 4,
      family: "transition",
      valence: "d-block (2\u20134)",
      waterReactivity: "Corrosion-resistant",
      conductivity: "Moderate-High",
      luster: "Bright metallic",
      state: "Solid",
      architectNote: "Strong early Transition Metal in Group 4, Period 4!"
    },
    {
      atomicNumber: 26,
      symbol: "Fe",
      name: "Iron",
      group: 8,
      period: 4,
      family: "transition",
      valence: "d-block (2, 3)",
      waterReactivity: "Rusts slowly",
      conductivity: "High",
      luster: "Lustrous gray",
      state: "Solid",
      architectNote: "Magnetic industrial icon right in the heart of Transition Metals (Group 8)!"
    },
    {
      atomicNumber: 28,
      symbol: "Ni",
      name: "Nickel",
      group: 10,
      period: 4,
      family: "transition",
      valence: "d-block (2)",
      waterReactivity: "Unreactive",
      conductivity: "High",
      luster: "Silvery-gold shine",
      state: "Solid",
      architectNote: "Sturdy Transition Metal in Group 10, Period 4!"
    },
    {
      atomicNumber: 29,
      symbol: "Cu",
      name: "Copper",
      group: 11,
      period: 4,
      family: "transition",
      valence: "d-block (1, 2)",
      waterReactivity: "Unreactive",
      conductivity: "Superb conductor",
      luster: "Reddish-orange metal",
      state: "Solid",
      architectNote: "Top-tier electrical conductor in the Coinage Group (Group 11, Period 4)!"
    },
    {
      atomicNumber: 30,
      symbol: "Zn",
      name: "Zinc",
      group: 12,
      period: 4,
      family: "transition",
      valence: "d-block (2)",
      waterReactivity: "Reacts with steam",
      conductivity: "High",
      luster: "Bluish-silver",
      state: "Solid",
      architectNote: "Final Transition Metal column on Period 4 \u2014 Group 12!"
    },
    {
      atomicNumber: 31,
      symbol: "Ga",
      name: "Gallium",
      group: 13,
      period: 4,
      family: "nonmetal",
      valence: "3 valence e\u207B",
      waterReactivity: "Unreactive",
      conductivity: "Good metal",
      luster: "Silvery soft",
      state: "Solid",
      architectNote: "Melts in your hand! 3 valence electrons below Aluminum (Group 13, Period 4)."
    },
    {
      atomicNumber: 32,
      symbol: "Ge",
      name: "Germanium",
      group: 14,
      period: 4,
      family: "nonmetal",
      valence: "4 valence e\u207B",
      waterReactivity: "Unreactive",
      conductivity: "Semiconductor",
      luster: "Gray-white metallic",
      state: "Solid",
      architectNote: "Semiconductor metalloid right below Silicon in Group 14, Period 4!"
    },
    {
      atomicNumber: 35,
      symbol: "Br",
      name: "Bromine",
      group: 17,
      period: 4,
      family: "halogen",
      valence: "7 valence e\u207B",
      waterReactivity: "Dissolves / reactive",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Liquid",
      architectNote: "The only liquid nonmetal at room temp! Group 17 Halogen on Period 4."
    },
    {
      atomicNumber: 36,
      symbol: "Kr",
      name: "Krypton",
      group: 18,
      period: 4,
      family: "noble",
      valence: "8 e\u207B (full octet)",
      waterReactivity: "Inert / none",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Calm Period 4 Noble Gas on the far right (Group 18)!"
    },
    // Period 5
    {
      atomicNumber: 37,
      symbol: "Rb",
      name: "Rubidium",
      group: 1,
      period: 5,
      family: "alkali",
      valence: "1 valence e\u207B",
      waterReactivity: "Explosive in water!",
      conductivity: "High",
      luster: "Silvery-white",
      state: "Solid",
      architectNote: "Ultra-reactive 5-shell Alkali Metal in Group 1, Period 5!"
    },
    {
      atomicNumber: 38,
      symbol: "Sr",
      name: "Strontium",
      group: 2,
      period: 5,
      family: "alkaline_earth",
      valence: "2 valence e\u207B",
      waterReactivity: "Reacts briskly",
      conductivity: "High",
      luster: "Silvery-yellow",
      state: "Solid",
      architectNote: "Makes crimson fireworks! Group 2 Alkaline Earth on Period 5."
    },
    {
      atomicNumber: 47,
      symbol: "Ag",
      name: "Silver",
      group: 11,
      period: 5,
      family: "transition",
      valence: "d-block (1)",
      waterReactivity: "Unreactive",
      conductivity: "Highest of all!",
      luster: "Mirror-bright white",
      state: "Solid",
      architectNote: "Best electrical conductor on Earth \u2014 Coinage Group 11, Period 5!"
    },
    {
      atomicNumber: 50,
      symbol: "Sn",
      name: "Tin",
      group: 14,
      period: 5,
      family: "nonmetal",
      valence: "4 valence e\u207B",
      waterReactivity: "Unreactive",
      conductivity: "Good metal",
      luster: "Silvery-white",
      state: "Solid",
      architectNote: "Post-transition metal in Group 14, Period 5."
    },
    {
      atomicNumber: 53,
      symbol: "I",
      name: "Iodine",
      group: 17,
      period: 5,
      family: "halogen",
      valence: "7 valence e\u207B",
      waterReactivity: "Slightly soluble",
      conductivity: "Poor",
      luster: "Violet-black sheen",
      state: "Solid",
      architectNote: "Solid purple-sheen Halogen in Group 17, Period 5!"
    },
    {
      atomicNumber: 54,
      symbol: "Xe",
      name: "Xenon",
      group: 18,
      period: 5,
      family: "noble",
      valence: "8 e\u207B (full octet)",
      waterReactivity: "Inert / none",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Heavy serene Noble Gas in Group 18, Period 5."
    },
    // Period 6
    {
      atomicNumber: 55,
      symbol: "Cs",
      name: "Cesium",
      group: 1,
      period: 6,
      family: "alkali",
      valence: "1 valence e\u207B",
      waterReactivity: "Violent explosion!",
      conductivity: "High",
      luster: "Pale gold metal",
      state: "Solid",
      architectNote: "6 shells, 1 valence electron \u2014 famous atomic-clock Alkali Metal!"
    },
    {
      atomicNumber: 56,
      symbol: "Ba",
      name: "Barium",
      group: 2,
      period: 6,
      family: "alkaline_earth",
      valence: "2 valence e\u207B",
      waterReactivity: "Reacts vigorously",
      conductivity: "High",
      luster: "Silvery-gray",
      state: "Solid",
      architectNote: "Period 6 Alkaline Earth Metal in Group 2!"
    },
    {
      atomicNumber: 79,
      symbol: "Au",
      name: "Gold",
      group: 11,
      period: 6,
      family: "transition",
      valence: "d-block (1, 3)",
      waterReactivity: "Totally unreactive",
      conductivity: "Very high",
      luster: "Warm golden gleam",
      state: "Solid",
      architectNote: "Below Copper and Silver in Coinage Group 11, Period 6!"
    },
    {
      atomicNumber: 80,
      symbol: "Hg",
      name: "Mercury",
      group: 12,
      period: 6,
      family: "transition",
      valence: "d-block (2)",
      waterReactivity: "Unreactive",
      conductivity: "Good metal",
      luster: "Liquid mirror",
      state: "Liquid",
      architectNote: "The only liquid metal at room temp! Group 12, Period 6."
    },
    {
      atomicNumber: 82,
      symbol: "Pb",
      name: "Lead",
      group: 14,
      period: 6,
      family: "nonmetal",
      valence: "4 valence e\u207B",
      waterReactivity: "Unreactive",
      conductivity: "Moderate metal",
      luster: "Bluish-gray",
      state: "Solid",
      architectNote: "Dense metal below Tin in Group 14, Period 6."
    },
    {
      atomicNumber: 86,
      symbol: "Rn",
      name: "Radon",
      group: 18,
      period: 6,
      family: "noble",
      valence: "8 e\u207B (full octet)",
      waterReactivity: "Inert / radioactive",
      conductivity: "Poor",
      luster: "Nonmetallic",
      state: "Gas",
      architectNote: "Radioactive Noble Gas \u2014 keeps calm in Group 18, Period 6!"
    }
  ];
  var ELEMENT_BY_NUMBER = new Map(
    ELEMENTS.map((e) => [e.atomicNumber, e])
  );
  var ELEMENT_BY_COORD = new Map(
    ELEMENTS.map((e) => [`${e.group},${e.period}`, e])
  );
  var LEVELS = [
    {
      id: 1,
      name: "District 1: Main Street",
      subtitle: "Periods 1\u20133 \u2022 Main Groups & Families",
      maxPeriod: 3,
      anchors: [1, 2, 6, 10],
      // H, He, C, Ne
      residents: [3, 4, 8, 9, 11, 12, 13, 14, 17, 18],
      // Li, Be, O, F, Na, Mg, Al, Si, Cl, Ar
      hideAtomicNumber: false,
      auditInterval: 38
    },
    {
      id: 2,
      name: "District 2: Industrial Belt",
      subtitle: "Period 4 \u2022 Transition Metals & Liquid Halogen",
      maxPeriod: 4,
      anchors: [1, 2, 11, 17, 18, 26],
      // H, He, Na, Cl, Ar, Fe
      residents: [19, 20, 22, 28, 29, 30, 31, 32, 35, 36],
      // K, Ca, Ti, Ni, Cu, Zn, Ga, Ge, Br, Kr
      hideAtomicNumber: false,
      auditInterval: 34
    },
    {
      id: 3,
      name: "District 3: Grand Metropolis",
      subtitle: "Periods 1\u20136 \u2022 Full Periodic City Scramble",
      maxPeriod: 6,
      anchors: [1, 2, 11, 17, 18, 29, 36],
      // H, He, Na, Cl, Ar, Cu, Kr
      residents: [37, 38, 47, 50, 53, 54, 55, 56, 79, 80, 82, 86],
      // Rb, Sr, Ag, Sn, I, Xe, Cs, Ba, Au, Hg, Pb, Rn
      hideAtomicNumber: true,
      auditInterval: 30
    }
  ];

  // src/scenes/CityScene.ts
  var TILE_W = 86;
  var TILE_H = 43;
  var TILE_THICKNESS = 11;
  var CityScene = class extends import_phaser.default.Scene {
    eventsBus;
    audio;
    // Game state
    screen = "title";
    levelIndex = 0;
    credits = 150;
    score = 0;
    lives = 3;
    streak = 0;
    auditTimer = 38;
    auditInterval = 38;
    paused = false;
    selectedAtomicNumber = null;
    queue = [];
    placedMap = /* @__PURE__ */ new Map();
    upgrades = {
      scanner: false,
      stabilizer: false,
      fast_zoning: false
    };
    hintActiveFor = null;
    // World display objects
    bgSky;
    gridContainer;
    tileGraphics;
    highlightGraphics;
    fxGraphics;
    buildingsContainer;
    labelsContainer;
    hoverGhost;
    hoverLabel;
    inspectorSprite;
    inspectorBubble;
    buildingVisuals = /* @__PURE__ */ new Map();
    hoveredCell = null;
    // Camera pan/zoom state
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    dragMoved = false;
    cursors;
    wasd;
    elapsedTime = 0;
    auditMarchActive = false;
    resizeHandler;
    constructor() {
      super("CityScene");
    }
    init() {
      this.placedMap.clear();
      this.buildingVisuals.clear();
      this.hoveredCell = null;
      this.isDragging = false;
      this.dragMoved = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.auditMarchActive = false;
    }
    preload() {
      this.load.image("pastel_sky", "assets/backgrounds/pastel_sky.png");
      this.load.image("bldg_alkali", "assets/sprites/bldg_alkali.png");
      this.load.image("bldg_alkaline_earth", "assets/sprites/bldg_alkaline_earth.png");
      this.load.image("bldg_transition", "assets/sprites/bldg_transition.png");
      this.load.image("bldg_nonmetal", "assets/sprites/bldg_nonmetal.png");
      this.load.image("bldg_halogen", "assets/sprites/bldg_halogen.png");
      this.load.image("bldg_noble", "assets/sprites/bldg_noble.png");
      this.load.image("architect", "assets/sprites/architect.png");
      this.load.image("inspector_static", "assets/sprites/inspector.png");
      this.load.spritesheet("inspector_walk", "assets/sprites/inspector_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.bgSky = this.add.image(0, 0, "pastel_sky").setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-100);
      this.layoutBackground();
      this.gridContainer = this.add.container(0, 0).setDepth(0);
      this.tileGraphics = this.add.graphics().setDepth(1);
      this.highlightGraphics = this.add.graphics().setDepth(2);
      this.labelsContainer = this.add.container(0, 0).setDepth(3);
      this.buildingsContainer = this.add.container(0, 0).setDepth(10);
      this.fxGraphics = this.add.graphics().setDepth(50);
      this.hoverGhost = this.add.image(0, 0, "bldg_alkali").setAlpha(0.52).setVisible(false).setDepth(25);
      this.hoverLabel = this.add.text(0, 0, "", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "15px",
        color: "#3c2f42",
        backgroundColor: "#fffaf2",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5, 1).setVisible(false).setDepth(60);
      if (!this.anims.exists("inspector_scurry")) {
        this.anims.create({
          key: "inspector_scurry",
          frames: this.anims.generateFrameNumbers("inspector_walk", { start: 0, end: 15 }),
          frameRate: 11,
          repeat: -1
        });
      }
      this.inspectorSprite = this.add.sprite(-500, -500, "inspector_walk", 0).setScale(0.46).setOrigin(0.5, 0.85).setVisible(false).setDepth(45);
      this.inspectorBubble = this.add.text(-500, -560, "\u2622\uFE0F AUDIT!", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "16px",
        color: "#991b1b",
        backgroundColor: "#fef08a",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 1).setVisible(false).setDepth(46);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlock();
        if (this.screen !== "playing") return;
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing") return;
        if (this.isDragging && pointer.isDown) {
          const dx = pointer.x - this.dragStartX;
          const dy = pointer.y - this.dragStartY;
          if (Math.hypot(dx, dy) > 8) {
            this.dragMoved = true;
          }
          if (this.dragMoved) {
            const z = this.cameras.main.zoom;
            this.cameras.main.scrollX = this.camStartX - dx / z;
            this.cameras.main.scrollY = this.camStartY - dy / z;
          }
        }
        this.updateHover(pointer.worldX, pointer.worldY);
      });
      this.input.on("pointerup", (pointer) => {
        if (this.screen !== "playing") {
          this.isDragging = false;
          return;
        }
        const wasDrag = this.dragMoved;
        this.isDragging = false;
        this.dragMoved = false;
        if (!wasDrag) {
          const cell = this.screenToCell(pointer.worldX, pointer.worldY);
          if (cell) {
            this.handleCellClick(cell.group, cell.period);
          }
        }
      });
      this.input.on(
        "wheel",
        (_pointer, _gos, _dx, dy) => {
          if (this.screen !== "playing") return;
          const factor = dy > 0 ? 0.9 : 1.1;
          this.adjustZoom(factor);
        }
      );
      this.resizeHandler = () => {
        this.layoutBackground();
        this.fitCameraToLevel();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.loadLevel(0, true);
      this.eventsBus.emit("scene:ready");
    }
    layoutBackground() {
      if (!this.bgSky) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const zoom = this.cameras?.main?.zoom ?? 1;
      this.bgSky.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgSky.width;
      const scaleY = h / this.bgSky.height;
      this.bgSky.setScale(Math.max(scaleX, scaleY) / Math.max(0.25, zoom) * 1.06);
    }
    // Isometric math: col = group - 1 (0..17), row = period - 1 (0..6)
    cellToIso(group, period) {
      const c = group - 1;
      const r = period - 1;
      const x = (c - r) * (TILE_W / 2);
      const y = (c + r) * (TILE_H / 2);
      return { x, y };
    }
    screenToCell(worldX, worldY) {
      const halfW = TILE_W / 2;
      const halfH = TILE_H / 2;
      const c = Math.round((worldX / halfW + worldY / halfH) / 2);
      const r = Math.round((worldY / halfH - worldX / halfW) / 2);
      const group = c + 1;
      const period = r + 1;
      if (!isValidPeriodicCell(group, period)) return null;
      if (period > this.getCurrentLevel().maxPeriod) return null;
      return { group, period };
    }
    getCurrentLevel() {
      return LEVELS[Math.min(this.levelIndex, LEVELS.length - 1)];
    }
    startGame() {
      this.audio?.unlock();
      this.screen = "playing";
      this.levelIndex = 0;
      this.credits = 150;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.upgrades = { scanner: false, stabilizer: false, fast_zoning: false };
      this.loadLevel(0, false);
      this.emitState();
    }
    nextLevel() {
      if (this.levelIndex + 1 < LEVELS.length) {
        this.levelIndex += 1;
        this.screen = "playing";
        this.loadLevel(this.levelIndex, false);
        this.emitState();
      } else {
        this.screen = "victory";
        this.audio?.playSfx("victory", 0.8);
        this.emitState();
      }
    }
    restartGame() {
      this.startGame();
    }
    loadLevel(idx, isTitlePreview) {
      this.levelIndex = idx;
      const lvl = this.getCurrentLevel();
      this.placedMap.clear();
      this.clearBuildingVisuals();
      this.hintActiveFor = null;
      this.auditInterval = this.upgrades.stabilizer ? Math.round(lvl.auditInterval * 1.35) : lvl.auditInterval;
      this.auditTimer = this.auditInterval;
      this.drawGrid(lvl.maxPeriod);
      lvl.anchors.forEach((num) => {
        const el = ELEMENT_BY_NUMBER.get(num);
        if (el) {
          this.placeTileInternal(el, el.group, el.period, true, true, false);
        }
      });
      if (isTitlePreview) {
        [3, 4, 9, 11, 17, 18].forEach((num) => {
          const el = ELEMENT_BY_NUMBER.get(num);
          if (el && !this.placedMap.has(`${el.group},${el.period}`)) {
            this.placeTileInternal(el, el.group, el.period, true, true, false);
          }
        });
      }
      this.queue = lvl.residents.map((num) => ELEMENT_BY_NUMBER.get(num)).filter((e) => Boolean(e));
      this.selectedAtomicNumber = this.queue.length > 0 ? this.queue[0].atomicNumber : null;
      this.fitCameraToLevel();
      this.redrawHighlights();
      this.emitState();
      this.eventsBus.emit("queue:updated", {
        queue: this.queue,
        selected: this.selectedAtomicNumber,
        level: lvl
      });
    }
    clearBuildingVisuals() {
      this.buildingVisuals.forEach((vis) => {
        vis.faultyTween?.stop();
        vis.container.destroy(true);
      });
      this.buildingVisuals.clear();
    }
    drawGrid(maxPeriod) {
      this.tileGraphics.clear();
      this.labelsContainer.removeAll(true);
      this.labelsContainer.setDepth(2e3);
      for (let p = 1; p <= maxPeriod; p++) {
        const pos = this.cellToIso(0.15, p);
        const lbl = this.add.text(pos.x - 10, pos.y - 2, `P${p}`, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "16px",
          color: "#5a4663",
          backgroundColor: "rgba(255,250,242,0.92)",
          padding: { x: 6, y: 2 }
        }).setOrigin(1, 0.5);
        this.labelsContainer.add(lbl);
      }
      if (maxPeriod < 4) {
        for (let g = 3; g <= 12; g++) {
          const { x, y } = this.cellToIso(g, maxPeriod);
          this.drawIsoTile(this.tileGraphics, x, y, 15463413, 11979985, 0.55);
        }
        const bridgeMid = this.cellToIso(7.5, maxPeriod);
        const bridgeLbl = this.add.text(bridgeMid.x, bridgeMid.y + 2, "Transition Bridge (Unlocks in District 2)", {
          fontFamily: "Varela Round, sans-serif",
          fontSize: "13px",
          color: "#5c737d",
          backgroundColor: "rgba(255,250,242,0.82)",
          padding: { x: 8, y: 3 }
        }).setOrigin(0.5, 0.5);
        this.labelsContainer.add(bridgeLbl);
      }
      for (let p = 1; p <= maxPeriod; p++) {
        for (let g = 1; g <= 18; g++) {
          if (!isValidPeriodicCell(g, p)) continue;
          const { x, y } = this.cellToIso(g, p);
          const fam = FAMILY_META[getCellFamily(g, p)];
          this.drawIsoTile(this.tileGraphics, x, y, fam.tileFill, fam.tileStroke, 1);
        }
      }
      for (let g = 1; g <= 18; g++) {
        let hasCell = false;
        for (let p = 1; p <= maxPeriod; p++) {
          if (isValidPeriodicCell(g, p)) {
            hasCell = true;
            break;
          }
        }
        if (!hasCell) continue;
        const pos = this.cellToIso(g, maxPeriod + 0.72);
        const fam = FAMILY_META[getCellFamily(g, maxPeriod)];
        const lbl = this.add.text(pos.x, pos.y + 4, `${g}`, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "14px",
          color: "#3c2f42",
          backgroundColor: "rgba(255,250,242,0.94)",
          padding: { x: 5, y: 1 }
        }).setOrigin(0.5, 0.5);
        lbl.setStroke(fam.hexColor, 2);
        this.labelsContainer.add(lbl);
      }
      const signs = [
        { g: 1, p: maxPeriod + 1.45, text: "Alkali", color: "#ff7e6b" },
        { g: 2.3, p: maxPeriod + 1.45, text: "Alk. Earth", color: "#f4a259" },
        { g: 14.5, p: maxPeriod + 1.45, text: "Main Block", color: "#9b89c9" },
        { g: 16.9, p: maxPeriod + 1.45, text: "Halogens", color: "#7b6be0" },
        { g: 18.2, p: maxPeriod + 1.45, text: "Noble Gases", color: "#5ca4d6" }
      ];
      if (maxPeriod >= 4) {
        signs.push({ g: 7.5, p: maxPeriod + 1.45, text: "Transition Metals (3\u201312)", color: "#4ea89e" });
      }
      signs.forEach((s) => {
        const pos = this.cellToIso(s.g, s.p);
        const t = this.add.text(pos.x, pos.y + 6, s.text, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "13px",
          color: "#ffffff",
          backgroundColor: s.color,
          padding: { x: 7, y: 2 }
        }).setOrigin(0.5, 0.5);
        this.labelsContainer.add(t);
      });
    }
    drawIsoTile(g, cx, cy, fill, stroke, alpha) {
      const hw = TILE_W / 2 - 2;
      const hh = TILE_H / 2 - 1;
      const th = TILE_THICKNESS;
      g.fillStyle(import_phaser.default.Display.Color.IntegerToColor(fill).darken(14).color, alpha);
      g.beginPath();
      g.moveTo(cx - hw, cy);
      g.lineTo(cx, cy + hh);
      g.lineTo(cx, cy + hh + th);
      g.lineTo(cx - hw, cy + th);
      g.closePath();
      g.fillPath();
      g.fillStyle(import_phaser.default.Display.Color.IntegerToColor(fill).darken(26).color, alpha);
      g.beginPath();
      g.moveTo(cx + hw, cy);
      g.lineTo(cx, cy + hh);
      g.lineTo(cx, cy + hh + th);
      g.lineTo(cx + hw, cy + th);
      g.closePath();
      g.fillPath();
      g.fillStyle(fill, alpha);
      g.lineStyle(2, stroke, 0.9);
      g.beginPath();
      g.moveTo(cx, cy - hh);
      g.lineTo(cx + hw, cy);
      g.lineTo(cx, cy + hh);
      g.lineTo(cx - hw, cy);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
    fitCameraToLevel() {
      const lvl = this.getCurrentLevel();
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let p = 1; p <= lvl.maxPeriod; p++) {
        for (let g = 1; g <= 18; g++) {
          if (!isValidPeriodicCell(g, p)) continue;
          const pt = this.cellToIso(g, p);
          minX = Math.min(minX, pt.x - TILE_W);
          maxX = Math.max(maxX, pt.x + TILE_W);
          minY = Math.min(minY, pt.y - 105);
          maxY = Math.max(maxY, pt.y + TILE_H + 78);
        }
      }
      const worldW = Math.max(400, maxX - minX);
      const worldH = Math.max(250, maxY - minY);
      const viewW = this.scale.width;
      const viewH = this.scale.height;
      const topReserve = viewH < 460 ? 48 : 64;
      const bottomReserve = viewH < 460 ? 86 : 132;
      const availW = Math.max(260, viewW - 56);
      const availH = Math.max(160, viewH - topReserve - bottomReserve);
      const zoom = import_phaser.default.Math.Clamp(Math.min(availW / worldW, availH / worldH), 0.42, 1.35);
      this.cameras.main.setZoom(zoom);
      this.layoutBackground();
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2 + (bottomReserve - topReserve) / (2 * zoom);
      this.cameras.main.centerOn(centerX, centerY);
    }
    adjustZoom(multiplier) {
      const next = import_phaser.default.Math.Clamp(this.cameras.main.zoom * multiplier, 0.42, 1.8);
      this.cameras.main.setZoom(next);
      this.layoutBackground();
    }
    selectElement(atomicNumber) {
      const found = this.queue.find((e) => e.atomicNumber === atomicNumber);
      if (!found) return;
      this.selectedAtomicNumber = atomicNumber;
      this.audio?.playSfx("pickup", 0.55);
      this.redrawHighlights();
      this.emitState();
      this.eventsBus.emit("selection:changed", found);
    }
    triggerHint() {
      if (!this.selectedAtomicNumber) return false;
      const el = ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber);
      if (!el) return false;
      const cost = 40;
      if (this.credits < cost) {
        this.eventsBus.emit("toast", { text: "Need 40 \u26A1 Credits for a Blueprint Hint!", tone: "danger" });
        this.audio?.playSfx("error", 0.45);
        return false;
      }
      this.credits -= cost;
      this.hintActiveFor = el.atomicNumber;
      this.audio?.playSfx("upgrade", 0.5);
      this.redrawHighlights();
      this.eventsBus.emit("toast", {
        text: `\u{1F4A1} Hint: ${el.name} belongs in Period ${el.period} (${FAMILY_META[el.family].label})!`,
        tone: "calm"
      });
      this.emitState();
      return true;
    }
    buyUpgrade(id) {
      if (this.upgrades[id]) return false;
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return false;
      if (this.credits < def.cost) {
        this.eventsBus.emit("toast", { text: `Need ${def.cost} \u26A1 Credits for ${def.name}!`, tone: "danger" });
        this.audio?.playSfx("error", 0.45);
        return false;
      }
      this.credits -= def.cost;
      this.upgrades[id] = true;
      if (id === "stabilizer") {
        const lvl = this.getCurrentLevel();
        this.auditInterval = Math.round(lvl.auditInterval * 1.35);
        this.auditTimer = Math.min(this.auditInterval, this.auditTimer + 10);
      }
      this.audio?.playSfx("upgrade", 0.7);
      this.redrawHighlights();
      this.eventsBus.emit("toast", { text: `${def.icon} Unlocked ${def.name}!`, tone: "success" });
      this.emitState();
      return true;
    }
    updateHover(worldX, worldY) {
      const cell = this.screenToCell(worldX, worldY);
      this.hoveredCell = cell;
      if (!cell) {
        this.hoverGhost.setVisible(false);
        this.hoverLabel.setVisible(false);
        this.redrawHighlights();
        return;
      }
      const { x, y } = this.cellToIso(cell.group, cell.period);
      const key = `${cell.group},${cell.period}`;
      const existing = this.placedMap.get(key);
      if (existing && !existing.isCorrect) {
        this.hoverGhost.setVisible(false);
        this.hoverLabel.setText(`Click to relocate \u26A0 ${existing.element.symbol}`).setPosition(x, y - 62).setVisible(true);
      } else if (!existing && this.selectedAtomicNumber) {
        const el = ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber);
        if (el) {
          const fam = FAMILY_META[el.family];
          const scale = TILE_W * 1.05 / fam.spriteBaseWidth;
          this.hoverGhost.setTexture(fam.spriteKey).setScale(scale).setOrigin(0.5, fam.spriteBaseBottom / 256).setPosition(x, y + TILE_H / 2).setVisible(true);
          this.hoverLabel.setText(`G${cell.group} \u2022 P${cell.period}`).setPosition(x, y - 54).setVisible(true);
        }
      } else {
        this.hoverGhost.setVisible(false);
        this.hoverLabel.setText(existing ? `${existing.element.symbol} (${existing.element.name})` : `G${cell.group} \u2022 P${cell.period}`).setPosition(x, y - 54).setVisible(true);
      }
      this.redrawHighlights();
    }
    redrawHighlights() {
      this.highlightGraphics.clear();
      const maxP = this.getCurrentLevel().maxPeriod;
      const selectedEl = this.selectedAtomicNumber ? ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber) : null;
      if (this.upgrades.scanner && selectedEl) {
        for (let p = 1; p <= maxP; p++) {
          if (!isValidPeriodicCell(selectedEl.group, p)) continue;
          const { x, y } = this.cellToIso(selectedEl.group, p);
          this.strokeIsoDiamond(this.highlightGraphics, x, y, 3974004, 3, 0.35);
        }
      }
      if (this.hintActiveFor && selectedEl && selectedEl.atomicNumber === this.hintActiveFor) {
        for (let g = 1; g <= 18; g++) {
          if (!isValidPeriodicCell(g, selectedEl.period)) continue;
          const { x, y } = this.cellToIso(g, selectedEl.period);
          this.strokeIsoDiamond(this.highlightGraphics, x, y, 16096779, 2.5, 0.25);
        }
        const targetPos = this.cellToIso(selectedEl.group, selectedEl.period);
        this.strokeIsoDiamond(this.highlightGraphics, targetPos.x, targetPos.y, 1096065, 4, 0.55);
      }
      if (this.hoveredCell) {
        const { x, y } = this.cellToIso(this.hoveredCell.group, this.hoveredCell.period);
        this.strokeIsoDiamond(this.highlightGraphics, x, y, 3944258, 3.5, 0.22);
      }
    }
    strokeIsoDiamond(g, cx, cy, color, lineWidth, fillAlpha) {
      const hw = TILE_W / 2 - 3;
      const hh = TILE_H / 2 - 2;
      g.fillStyle(color, fillAlpha);
      g.lineStyle(lineWidth, color, 0.95);
      g.beginPath();
      g.moveTo(cx, cy - hh);
      g.lineTo(cx + hw, cy);
      g.lineTo(cx, cy + hh);
      g.lineTo(cx - hw, cy);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
    handleCellClick(group, period) {
      const key = `${group},${period}`;
      const existing = this.placedMap.get(key);
      if (existing && !existing.isCorrect) {
        this.removePlacedTile(key);
        this.queue.unshift(existing.element);
        this.selectedAtomicNumber = existing.element.atomicNumber;
        this.audio?.playSfx("pickup", 0.6);
        this.eventsBus.emit("toast", {
          text: `Picked up \u26A0 ${existing.element.name} \u2014 place it in its true home!`,
          tone: "calm"
        });
        this.eventsBus.emit("queue:updated", {
          queue: this.queue,
          selected: this.selectedAtomicNumber,
          level: this.getCurrentLevel()
        });
        this.emitState();
        return true;
      }
      if (existing) {
        this.eventsBus.emit("toast", {
          text: `${existing.element.name} is already happily settled here!`,
          tone: "calm"
        });
        return false;
      }
      if (!this.selectedAtomicNumber) return false;
      const el = ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber);
      if (!el) return false;
      const isCorrect = el.group === group && el.period === period;
      this.queue = this.queue.filter((item) => item.atomicNumber !== el.atomicNumber);
      this.placeTileInternal(el, group, period, isCorrect, false, true);
      if (this.hintActiveFor === el.atomicNumber) {
        this.hintActiveFor = null;
      }
      if (isCorrect) {
        this.streak += 1;
        const baseReward = 100 + Math.min(this.streak - 1, 5) * 20;
        const reward = this.upgrades.fast_zoning ? Math.round(baseReward * 1.5) : baseReward;
        this.credits += reward;
        this.score += reward;
        this.audio?.playSfx("bloom", 0.72);
        this.spawnBloomParticles(group, period, FAMILY_META[el.family].tileStroke);
        this.spawnFloatingText(group, period, `+${reward} \u26A1`, "#1f7a4c");
        if (el.family === "noble") {
          this.eventsBus.emit("toast", {
            text: `\u2728 ${el.name} (${el.symbol}) settles calmly on the far right! Full valence shell.`,
            tone: "calm"
          });
        } else if (this.checkIonicPairSynergy(el)) {
          const bonus = 50;
          this.credits += bonus;
          this.score += bonus;
          this.audio?.playSfx("spark", 0.65);
          this.spawnIonicArc(el.period);
          this.eventsBus.emit("toast", {
            text: `\u26A1 Ionic Pair Resonance on Period ${el.period}! Alkali + Halogen synergy (+${bonus} \u26A1)!`,
            tone: "spark"
          });
        } else {
          this.eventsBus.emit("toast", {
            text: `\u{1F3E1} ${el.name} (${el.symbol}) bloomed in Group ${group}, Period ${period}!`,
            tone: "success"
          });
        }
        this.eventsBus.emit("architect:say", el.architectNote);
      } else {
        this.streak = 0;
        const basePen = 30;
        const penalty = this.upgrades.stabilizer ? Math.round(basePen / 2) : basePen;
        this.credits = Math.max(0, this.credits - penalty);
        const sparkNeighbor = this.findAdjacentAlkaliHalogen(el, group, period);
        if (sparkNeighbor) {
          this.audio?.playSfx("spark", 0.8);
          this.spawnSparkExplosion(group, period, sparkNeighbor.placedGroup, sparkNeighbor.placedPeriod);
          this.eventsBus.emit("toast", {
            text: `\u26A1 EXOTHERMIC SPARK! Alkali Metals & Halogens react violently when neighbors! (-${penalty} \u26A1)`,
            tone: "spark"
          });
          this.eventsBus.emit(
            "architect:say",
            `Whoa! Keep Alkali Metals (Group 1) far away from Halogens (Group 17) \u2014 click the \u26A0 building to relocate it!`
          );
        } else {
          this.audio?.playSfx("error", 0.65);
          this.spawnFloatingText(group, period, `\u26A0 FAULTY -${penalty}\u26A1`, "#c62828");
          this.eventsBus.emit("toast", {
            text: `\u26A0 Faulty Isotope! ${el.name} doesn't match G${group}, P${period}. Click it to relocate before Audit!`,
            tone: "danger"
          });
          this.eventsBus.emit(
            "architect:say",
            `Check ${el.name}'s clues: ${el.valence} & ${el.waterReactivity}. Click the wobbling building to move it!`
          );
        }
      }
      this.selectedAtomicNumber = this.queue.length > 0 ? this.queue[0].atomicNumber : null;
      this.hoverGhost.setVisible(false);
      this.redrawHighlights();
      this.eventsBus.emit("queue:updated", {
        queue: this.queue,
        selected: this.selectedAtomicNumber,
        level: this.getCurrentLevel()
      });
      this.checkLevelCompletion();
      this.emitState();
      return isCorrect;
    }
    placeTileInternal(el, group, period, isCorrect, isAnchor, animateBloom) {
      const key = `${group},${period}`;
      const placed = {
        element: el,
        placedGroup: group,
        placedPeriod: period,
        isCorrect,
        isAnchor
      };
      this.placedMap.set(key, placed);
      const { x, y } = this.cellToIso(group, period);
      const fam = FAMILY_META[el.family];
      const scale = TILE_W * 1.06 / fam.spriteBaseWidth;
      const container = this.add.container(x, y + TILE_H / 2);
      container.setDepth(100 + (group + period) * 10);
      let auraRing;
      if (isCorrect && el.family === "noble") {
        const ring = this.add.ellipse(0, -TILE_H / 2, TILE_W * 0.92, TILE_H * 0.92, 10213375, 0.28);
        ring.setStrokeStyle(2.5, 16777215, 0.85);
        container.add(ring);
        auraRing = ring;
        this.tweens.add({
          targets: ring,
          scaleX: 1.12,
          scaleY: 1.12,
          alpha: 0.48,
          duration: 1600,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      }
      const sprite = this.add.image(0, 0, fam.spriteKey).setOrigin(0.5, fam.spriteBaseBottom / 256).setScale(scale);
      if (!isCorrect) {
        sprite.setTint(16757922);
      }
      const badgeY = -Math.min(115, Math.max(66, (256 - (256 - fam.spriteBaseBottom)) * scale * 0.65));
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(isCorrect ? 16775922 : 16770276, 0.95);
      badgeBg.lineStyle(2, isCorrect ? 3944258 : 14427686, 1);
      badgeBg.fillRoundedRect(-21, badgeY - 13, 42, 24, 8);
      badgeBg.strokeRoundedRect(-21, badgeY - 13, 42, 24, 8);
      const badgeText = this.add.text(0, badgeY - 1, isCorrect ? el.symbol : `\u26A0${el.symbol}`, {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "14px",
        color: isCorrect ? "#3c2f42" : "#b91c1c"
      }).setOrigin(0.5, 0.5);
      container.add([sprite, badgeBg, badgeText]);
      this.buildingsContainer.add(container);
      let faultyTween;
      if (!isCorrect) {
        faultyTween = this.tweens.add({
          targets: sprite,
          angle: { from: -4, to: 4 },
          duration: 280,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      } else if (animateBloom) {
        sprite.setScale(scale * 0.2);
        this.tweens.add({
          targets: sprite,
          scaleX: scale,
          scaleY: scale,
          duration: 420,
          ease: "Back.easeOut"
        });
      }
      this.buildingVisuals.set(key, {
        container,
        sprite,
        badgeBg,
        badgeText,
        auraRing,
        faultyTween,
        placed
      });
    }
    removePlacedTile(key) {
      this.placedMap.delete(key);
      const vis = this.buildingVisuals.get(key);
      if (vis) {
        vis.faultyTween?.stop();
        vis.container.destroy(true);
        this.buildingVisuals.delete(key);
      }
    }
    findAdjacentAlkaliHalogen(el, group, period) {
      if (el.family !== "alkali" && el.family !== "halogen") return null;
      const targetFam = el.family === "alkali" ? "halogen" : "alkali";
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      for (const [dg, dp] of dirs) {
        const neighbor = this.placedMap.get(`${group + dg},${period + dp}`);
        if (neighbor && neighbor.element.family === targetFam) {
          return neighbor;
        }
      }
      return null;
    }
    checkIonicPairSynergy(el) {
      if (el.family !== "alkali" && el.family !== "halogen") return false;
      const partnerGroup = el.family === "alkali" ? 17 : 1;
      const partner = this.placedMap.get(`${partnerGroup},${el.period}`);
      return Boolean(partner && partner.isCorrect);
    }
    spawnBloomParticles(group, period, color) {
      const { x, y } = this.cellToIso(group, period);
      const palette = [color, 16765286, 16748459, 8449433, 9493492];
      for (let i = 0; i < 16; i++) {
        const ang = Math.PI * 2 * i / 16 + Math.random() * 0.25;
        const dist = 26 + Math.random() * 34;
        const dot = this.add.circle(x, y - 14, 4 + Math.random() * 3, palette[i % palette.length]).setDepth(55);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(ang) * dist,
          y: y - 24 + Math.sin(ang) * (dist * 0.55) - 18,
          alpha: 0,
          scale: 0.2,
          duration: 560 + Math.random() * 180,
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnSparkExplosion(g1, p1, g2, p2) {
      const a = this.cellToIso(g1, p1);
      const b = this.cellToIso(g2, p2);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 22;
      this.drawLightningBolt(a.x, a.y - 20, b.x, b.y - 20, 16769126, 500);
      for (let i = 0; i < 20; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 22 + Math.random() * 44;
        const spark = this.add.star(mx, my, 4, 2, 6, i % 2 === 0 ? 16769126 : 16739179).setDepth(58);
        this.tweens.add({
          targets: spark,
          x: mx + Math.cos(ang) * dist,
          y: my + Math.sin(ang) * dist - 14,
          alpha: 0,
          angle: 180,
          duration: 460 + Math.random() * 200,
          onComplete: () => spark.destroy()
        });
      }
    }
    spawnIonicArc(period) {
      const left = this.cellToIso(1, period);
      const right = this.cellToIso(17, period);
      this.drawLightningBolt(left.x, left.y - 32, right.x, right.y - 32, 7532509, 750);
    }
    drawLightningBolt(x1, y1, x2, y2, color, durationMs) {
      const g = this.add.graphics().setDepth(56);
      g.lineStyle(4, color, 1);
      g.beginPath();
      g.moveTo(x1, y1);
      const steps = 8;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = import_phaser.default.Math.Linear(x1, x2, t) + (Math.random() - 0.5) * 20;
        const py = import_phaser.default.Math.Linear(y1, y2, t) - Math.sin(t * Math.PI) * 40 + (Math.random() - 0.5) * 18;
        g.lineTo(px, py);
      }
      g.lineTo(x2, y2);
      g.strokePath();
      this.tweens.add({
        targets: g,
        alpha: 0,
        duration: durationMs,
        onComplete: () => g.destroy()
      });
    }
    spawnFloatingText(group, period, text, color) {
      const { x, y } = this.cellToIso(group, period);
      const txt = this.add.text(x, y - 55, text, {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "18px",
        color,
        stroke: "#ffffff",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(65);
      this.tweens.add({
        targets: txt,
        y: y - 108,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    runRadioactiveAudit() {
      const faultyTiles = Array.from(this.placedMap.values()).filter((p) => !p.isCorrect);
      const faultyCount = faultyTiles.length;
      this.audio?.playSfx("audit", 0.72);
      const maxP = this.getCurrentLevel().maxPeriod;
      const startPos = this.cellToIso(1, Math.ceil(maxP / 2));
      const endPos = this.cellToIso(18, Math.ceil(maxP / 2));
      this.inspectorSprite.setPosition(startPos.x - 80, startPos.y).setVisible(true).play("inspector_scurry");
      this.inspectorBubble.setText(faultyCount > 0 ? `\u2622\uFE0F ${faultyCount} FAULTY!` : "\u2705 CLEAN CITY!").setPosition(startPos.x - 80, startPos.y - 64).setVisible(true);
      this.auditMarchActive = true;
      this.tweens.add({
        targets: [this.inspectorSprite, this.inspectorBubble],
        x: endPos.x + 80,
        y: `+=${endPos.y - startPos.y}`,
        duration: 2800,
        ease: "Linear",
        onComplete: () => {
          this.inspectorSprite.setVisible(false).stop();
          this.inspectorBubble.setVisible(false);
          this.auditMarchActive = false;
        }
      });
      if (faultyCount === 0) {
        const bonus = this.upgrades.fast_zoning ? 90 : 60;
        this.credits += bonus;
        this.score += bonus;
        this.eventsBus.emit("toast", {
          text: `\u2705 Radioactive Audit Passed! Zero faulty isotopes (+${bonus} \u26A1 Clean City Bonus!)`,
          tone: "success"
        });
        this.eventsBus.emit("architect:say", "Bravo! The Inspector found zero unstable isotopes!");
      } else {
        const rawPenalty = 25 * Math.pow(2, Math.min(faultyCount, 5));
        const penalty = this.upgrades.stabilizer ? Math.round(rawPenalty / 2) : rawPenalty;
        this.credits = Math.max(0, this.credits - penalty);
        faultyTiles.forEach((ft) => {
          this.spawnFloatingText(ft.placedGroup, ft.placedPeriod, `\u2622\uFE0F DOUBLED FINE!`, "#b91c1c");
        });
        this.eventsBus.emit("toast", {
          text: `\u2622\uFE0F Audit Fine! ${faultyCount} faulty isotope${faultyCount > 1 ? "s" : ""} doubled penalties (-${penalty} \u26A1)!`,
          tone: "danger"
        });
        this.eventsBus.emit(
          "architect:say",
          `Yikes! Click any wobbling \u26A0 building to relocate it before the next Audit!`
        );
      }
      this.emitState();
    }
    checkLevelCompletion() {
      const lvl = this.getCurrentLevel();
      const correctTargets = Array.from(this.placedMap.values()).filter(
        (p) => !p.isAnchor && p.isCorrect
      ).length;
      if (correctTargets >= lvl.residents.length && this.queue.length === 0) {
        this.audio?.playSfx("victory", 0.78);
        this.credits += 120;
        this.score += 250;
        this.screen = this.levelIndex + 1 < LEVELS.length ? "level_complete" : "victory";
        this.emitState();
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    stepSimulation(dtSec) {
      this.elapsedTime += dtSec;
      if (this.screen === "title") {
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      const panSpeed = 360 / this.cameras.main.zoom;
      let vx = 0;
      let vy = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) vx -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) vx += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) vy -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) vy += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0]) > 0.25) vx += pad.axes[0];
        if (Math.abs(pad.axes[1]) > 0.25) vy += pad.axes[1];
      }
      if (vx !== 0 || vy !== 0) {
        this.cameras.main.scrollX += vx * panSpeed * dtSec;
        this.cameras.main.scrollY += vy * panSpeed * dtSec;
      }
      if (!this.auditMarchActive) {
        this.auditTimer -= dtSec;
        if (this.auditTimer <= 0) {
          this.auditTimer = this.auditInterval;
          this.runRadioactiveAudit();
        }
      }
    }
    update(_time, delta) {
      const dtSec = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dtSec);
      if (this.screen === "playing") {
        this.eventsBus.emit("hud:tick", {
          auditTimer: this.auditTimer,
          auditInterval: this.auditInterval
        });
      }
    }
    getSnapshot() {
      const lvl = this.getCurrentLevel();
      let placedCorrect = 0;
      let faultyCount = 0;
      this.placedMap.forEach((p) => {
        if (!p.isAnchor && p.isCorrect) placedCorrect++;
        if (!p.isCorrect) faultyCount++;
      });
      return {
        screen: this.screen,
        levelIndex: this.levelIndex,
        levelName: lvl.name,
        score: this.score,
        credits: this.credits,
        lives: this.lives,
        placedCorrect,
        totalTargets: lvl.residents.length,
        faultyCount,
        streak: this.streak,
        auditTimer: Math.max(0, Math.ceil(this.auditTimer)),
        auditInterval: this.auditInterval,
        selectedAtomicNumber: this.selectedAtomicNumber,
        upgrades: { ...this.upgrades },
        player: {
          x: Math.round(this.cameras?.main?.scrollX ?? 0),
          y: Math.round(this.cameras?.main?.scrollY ?? 0),
          hoveredGroup: this.hoveredCell?.group ?? null,
          hoveredPeriod: this.hoveredCell?.period ?? null
        }
      };
    }
    emitState() {
      this.eventsBus.emit("state:changed", this.getSnapshot());
    }
  };

  // src/platform.ts
  function isTouchDevice() {
    return window.matchMedia?.("(pointer: coarse)").matches ?? false;
  }

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    bus;
    audio;
    currentQueue = [];
    currentLevel = LEVELS[0];
    latestState;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    btnStart = document.getElementById("btn-start-game");
    bottomDock = document.getElementById("bottom-dock");
    camControls = document.getElementById("cam-controls");
    hudLevelName = document.getElementById("hud-level-name");
    hudProgress = document.getElementById("hud-progress");
    hudCredits = document.getElementById("hud-credits");
    auditPill = document.getElementById("audit-pill");
    hudAuditFill = document.getElementById("hud-audit-fill");
    hudAuditSec = document.getElementById("hud-audit-sec");
    hudFaultyBadge = document.getElementById("hud-faulty-badge");
    btnUpgrades = document.getElementById("btn-upgrades");
    btnHelp = document.getElementById("btn-help");
    btnMute = document.getElementById("btn-mute");
    btnHint = document.getElementById("btn-hint");
    btnZoomIn = document.getElementById("btn-zoom-in");
    btnZoomOut = document.getElementById("btn-zoom-out");
    btnZoomFit = document.getElementById("btn-zoom-fit");
    clueTitle = document.getElementById("clue-title");
    clueChips = document.getElementById("clue-chips");
    architectQuip = document.getElementById("architect-quip");
    dockTip = document.getElementById("dock-tip");
    residentStrip = document.getElementById("resident-strip");
    toastArea = document.getElementById("toast-area");
    modalRoot = document.getElementById("modal-root");
    modalContent = document.getElementById("modal-content");
    constructor(scene, bus, audio) {
      this.scene = scene;
      this.bus = bus;
      this.audio = audio;
      this.latestState = scene.getSnapshot();
      if (isTouchDevice()) {
        this.dockTip.textContent = "Tap card \u2192 Tap grid cell (Drag to pan)";
      }
      this.bindDomEvents();
      this.bindBusEvents();
    }
    bindDomEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("bloom", 0.65);
        this.titleOverlay.classList.add("hidden");
        this.topBar.style.display = "flex";
        this.bottomDock.style.display = "flex";
        this.camControls.style.display = "flex";
        this.scene.startGame();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnHint.addEventListener("click", () => {
        this.audio.unlock();
        this.scene.triggerHint();
      });
      this.btnUpgrades.addEventListener("click", () => {
        this.audio.unlock();
        this.openUpgradesModal();
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.unlock();
        this.openGuideModal();
      });
      this.btnZoomIn.addEventListener("click", () => this.scene.adjustZoom(1.18));
      this.btnZoomOut.addEventListener("click", () => this.scene.adjustZoom(0.84));
      this.btnZoomFit.addEventListener("click", () => this.scene.fitCameraToLevel());
      this.modalRoot.addEventListener("click", (e) => {
        if (e.target === this.modalRoot && this.latestState.screen === "playing") {
          this.closeModal();
        }
      });
    }
    bindBusEvents() {
      this.bus.on("state:changed", (snap) => {
        this.latestState = snap;
        this.renderTopBar(snap);
        if (snap.screen === "level_complete") {
          this.openLevelCompleteModal(snap);
        } else if (snap.screen === "victory") {
          this.openVictoryModal(snap);
        }
      });
      this.bus.on("hud:tick", ({ auditTimer, auditInterval }) => {
        const pct = Math.max(0, Math.min(100, auditTimer / Math.max(1, auditInterval) * 100));
        this.hudAuditFill.style.width = `${pct}%`;
        this.hudAuditSec.textContent = `${Math.ceil(auditTimer)}s`;
        this.auditPill.classList.toggle("urgent", auditTimer <= 8 && this.latestState.faultyCount > 0);
      });
      this.bus.on(
        "queue:updated",
        ({ queue, selected, level }) => {
          this.currentQueue = queue;
          this.currentLevel = level;
          this.renderQueue(queue, selected, level);
          this.renderCluePanel(selected ? ELEMENT_BY_NUMBER.get(selected) ?? null : null);
        }
      );
      this.bus.on("selection:changed", (el) => {
        this.renderQueue(this.currentQueue, el.atomicNumber, this.currentLevel);
        this.renderCluePanel(el);
      });
      this.bus.on("architect:say", (msg) => {
        this.architectQuip.textContent = msg;
      });
      this.bus.on("toast", ({ text, tone }) => {
        this.showToast(text, tone ?? "calm");
      });
    }
    renderTopBar(snap) {
      this.hudLevelName.textContent = snap.levelName.split(":")[0];
      this.hudProgress.textContent = `${snap.placedCorrect}/${snap.totalTargets}`;
      this.hudCredits.textContent = String(snap.credits);
      if (snap.faultyCount > 0) {
        this.hudFaultyBadge.style.display = "inline-block";
        this.hudFaultyBadge.textContent = `${snap.faultyCount} \u26A0`;
      } else {
        this.hudFaultyBadge.style.display = "none";
      }
    }
    renderQueue(queue, selectedNum, level) {
      this.residentStrip.innerHTML = "";
      if (queue.length === 0) {
        const done = document.createElement("div");
        done.style.padding = "12px";
        done.style.fontSize = "13px";
        done.style.color = "#3ca374";
        done.style.fontWeight = "700";
        done.textContent = "All cards placed! Fix any \u26A0 faulty isotopes to complete the district.";
        this.residentStrip.appendChild(done);
        return;
      }
      queue.forEach((el) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `el-card${el.atomicNumber === selectedNum ? " selected" : ""}`;
        const famColor = FAMILY_META[el.family].hexColor;
        const numLabel = level.hideAtomicNumber ? "#?" : `#${el.atomicNumber}`;
        card.innerHTML = `
        <span class="el-num">${numLabel}</span>
        <span class="el-sym">${el.symbol}</span>
        <span class="el-name">${el.name}</span>
        <span class="el-band" style="background:${famColor}"></span>
      `;
        card.addEventListener("click", () => {
          this.audio.unlock();
          this.scene.selectElement(el.atomicNumber);
        });
        this.residentStrip.appendChild(card);
      });
    }
    renderCluePanel(el) {
      if (!el) {
        this.clueTitle.textContent = "Check Faulty Buildings";
        this.clueChips.innerHTML = "";
        return;
      }
      const numStr = this.currentLevel.hideAtomicNumber ? "" : ` (#${el.atomicNumber})`;
      this.clueTitle.textContent = `${el.symbol} \u2014 ${el.name}${numStr}`;
      const chips = [
        `<strong>Shells:</strong> ${el.period}`,
        `<strong>Valence:</strong> ${el.valence}`,
        `<strong>Water:</strong> ${el.waterReactivity}`,
        `<strong>Conductivity:</strong> ${el.conductivity}`,
        `<strong>Luster:</strong> ${el.luster}`,
        `<strong>State:</strong> ${el.state}`
      ];
      this.clueChips.innerHTML = chips.map((c) => `<span class="chip">${c}</span>`).join("");
    }
    showToast(text, tone) {
      const el = document.createElement("div");
      el.className = `toast ${tone}`;
      el.textContent = text;
      this.toastArea.innerHTML = "";
      this.toastArea.appendChild(el);
      window.setTimeout(() => {
        el.remove();
      }, 3400);
    }
    openModal(html) {
      this.scene.setPaused(true);
      this.modalContent.innerHTML = html;
      this.modalRoot.classList.add("open");
    }
    closeModal() {
      this.modalRoot.classList.remove("open");
      this.scene.setPaused(false);
    }
    openUpgradesModal() {
      const snap = this.latestState;
      const rows = UPGRADES.map((u) => {
        const owned = snap.upgrades[u.id];
        const canBuy = !owned && snap.credits >= u.cost;
        return `
        <div class="upgrade-row">
          <div class="upgrade-info">
            <strong>${u.icon} ${u.name}</strong>
            <span>${u.description}</span>
          </div>
          <button class="hud-btn ${owned ? "teal" : "amber"}" data-upgrade="${u.id}" ${owned || !canBuy ? "disabled" : ""}>
            ${owned ? "\u2713 Owned" : `${u.cost} \u26A1`}
          </button>
        </div>
      `;
      }).join("");
      this.openModal(`
      <h2 class="modal-title">
        <span>\u{1F6E0} City Upgrades</span>
        <span class="credits-val">${snap.credits} \u26A1</span>
      </h2>
      ${rows}
      <div class="modal-actions">
        <button class="hud-btn primary" id="modal-close-btn" type="button">Back to City</button>
      </div>
    `);
      this.modalContent.querySelectorAll("[data-upgrade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.upgrade;
          if (this.scene.buyUpgrade(id)) {
            this.openUpgradesModal();
          }
        });
      });
      this.modalContent.querySelector("#modal-close-btn")?.addEventListener("click", () => this.closeModal());
    }
    openGuideModal() {
      const items = Object.values(FAMILY_META).map(
        (f) => `
        <div class="legend-item">
          <span class="legend-swatch" style="background:${f.hexColor}"></span>
          <div><strong>${f.label}</strong><br/>${f.buildingDesc}</div>
        </div>
      `
      ).join("");
      this.openModal(`
      <h2 class="modal-title">\u{1F4D8} Architect's Periodic Guide</h2>
      <p style="margin:0;font-size:13.5px;line-height:1.4;">
        <strong>Periods (Floors P1\u2013P7)</strong> match an element's <strong>electron shells</strong>.<br/>
        <strong>Groups (Columns 1\u201318)</strong> match <strong>valence electrons &amp; chemical family</strong>.<br/>
        Click any wobbling <strong>\u26A0 Faulty Isotope</strong> to pick it back up before the Radioactive Inspector doubles your fines!
      </p>
      <div class="legend-grid">${items}</div>
      <div class="modal-actions">
        <button class="hud-btn primary" id="modal-close-btn" type="button">Got It!</button>
      </div>
    `);
      this.modalContent.querySelector("#modal-close-btn")?.addEventListener("click", () => this.closeModal());
    }
    openLevelCompleteModal(snap) {
      const nextLvl = LEVELS[snap.levelIndex + 1];
      this.openModal(`
      <h2 class="modal-title">\u{1F389} ${snap.levelName} Rebuilt!</h2>
      <p style="margin:0;font-size:14.5px;line-height:1.45;">
        Magnificent zoning, Architect! Every element resident is happily settled in its exact Group &amp; Period neighborhood.
      </p>
      <div class="upgrade-row">
        <div class="upgrade-info">
          <strong>District Bonus Earned</strong>
          <span>Total Credits: ${snap.credits} \u26A1 \u2022 Total Score: ${snap.score}</span>
        </div>
      </div>
      <p style="margin:0;font-size:13.5px;color:#63546b;">
        Next up: <strong>${nextLvl.name}</strong> \u2014 ${nextLvl.subtitle}
      </p>
      <div class="modal-actions">
        <button class="hud-btn teal" id="modal-next-btn" type="button">Build Next District \u2192</button>
      </div>
    `);
      this.modalContent.querySelector("#modal-next-btn")?.addEventListener("click", () => {
        this.closeModal();
        this.scene.nextLevel();
      });
    }
    openVictoryModal(snap) {
      this.openModal(`
      <h2 class="modal-title">\u{1F3C6} Periodic Metropolis Complete!</h2>
      <p style="margin:0;font-size:14.5px;line-height:1.45;">
        You mastered Groups, Periods, and Chemical Families across the entire Periodic City! The Radioactive Inspector has officially stamped your skyline 100% stable.
      </p>
      <div class="upgrade-row">
        <div class="upgrade-info">
          <strong>Final Architectural Score: ${snap.score}</strong>
          <span>Chemical Energy Credits Remaining: ${snap.credits} \u26A1</span>
        </div>
      </div>
      <div class="modal-actions">
        <button class="hud-btn primary" id="modal-replay-btn" type="button">Play Again</button>
      </div>
    `);
      this.modalContent.querySelector("#modal-replay-btn")?.addEventListener("click", () => {
        this.closeModal();
        this.scene.restartGame();
      });
    }
  };

  // src/main.ts
  function bootstrap() {
    const bus = new eventemitter3_default();
    const audio = new AudioManager();
    const cityScene = new CityScene();
    cityScene.eventsBus = bus;
    cityScene.audio = audio;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#dce7f7",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [cityScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const hud = new HudController(cityScene, bus, audio);
    void hud;
    window.game = {
      get state() {
        return cityScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          cityScene.stepSimulation(dt);
        }
      },
      pause() {
        cityScene.setPaused(true);
      },
      resume() {
        cityScene.setPaused(false);
      },
      startGame() {
        const btn = document.getElementById("btn-start-game");
        if (btn) {
          btn.click();
        } else {
          cityScene.startGame();
        }
      },
      selectElement(atomicNumber) {
        cityScene.selectElement(atomicNumber);
      },
      placeAt(group, period) {
        return cityScene.handleCellClick(group, period);
      },
      nextLevel() {
        cityScene.nextLevel();
      }
    };
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(bootstrap).catch(bootstrap);
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUZ4M1hlTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0NpdHlTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9lbGVtZW50cy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENpdHlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NpdHlTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuZnVuY3Rpb24gYm9vdHN0cmFwKCk6IHZvaWQge1xuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuICBjb25zdCBjaXR5U2NlbmUgPSBuZXcgQ2l0eVNjZW5lKCk7XG4gIGNpdHlTY2VuZS5ldmVudHNCdXMgPSBidXM7XG4gIGNpdHlTY2VuZS5hdWRpbyA9IGF1ZGlvO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2RjZTdmNycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW2NpdHlTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoY2l0eVNjZW5lLCBidXMsIGF1ZGlvKTtcbiAgdm9pZCBodWQ7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcgLyBwbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGNpdHlTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBjaXR5U2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjaXR5U2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY2l0eVNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKTtcbiAgICAgIGlmIChidG4pIHtcbiAgICAgICAgYnRuLmNsaWNrKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjaXR5U2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBzZWxlY3RFbGVtZW50KGF0b21pY051bWJlcjogbnVtYmVyKSB7XG4gICAgICBjaXR5U2NlbmUuc2VsZWN0RWxlbWVudChhdG9taWNOdW1iZXIpO1xuICAgIH0sXG4gICAgcGxhY2VBdChncm91cDogbnVtYmVyLCBwZXJpb2Q6IG51bWJlcikge1xuICAgICAgcmV0dXJuIGNpdHlTY2VuZS5oYW5kbGVDZWxsQ2xpY2soZ3JvdXAsIHBlcmlvZCk7XG4gICAgfSxcbiAgICBuZXh0TGV2ZWwoKSB7XG4gICAgICBjaXR5U2NlbmUubmV4dExldmVsKCk7XG4gICAgfSxcbiAgfTtcbn1cblxuLy8gV2FpdCBmb3IgT0ZMIGZvbnRzIHNvIENhbnZhcyB0ZXh0IHVzZXMgTGlsaXRhIE9uZSBjbGVhbmx5XG5pZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihib290c3RyYXApLmNhdGNoKGJvb3RzdHJhcCk7XG59IGVsc2Uge1xuICBib290c3RyYXAoKTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJleHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwaWNrdXAnXG4gIHwgJ2Jsb29tJ1xuICB8ICdzcGFyaydcbiAgfCAnZXJyb3InXG4gIHwgJ2F1ZGl0J1xuICB8ICd1cGdyYWRlJ1xuICB8ICd2aWN0b3J5JztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8U2Z4S2V5LCBzdHJpbmc+ID0ge1xuICBwaWNrdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BpY2t1cC53YXYnLFxuICBibG9vbTogJ2Fzc2V0cy9hdWRpby9zZnhfYmxvb20ud2F2JyxcbiAgc3Bhcms6ICdhc3NldHMvYXVkaW8vc2Z4X3NwYXJrLndhdicsXG4gIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICBhdWRpdDogJ2Fzc2V0cy9hdWRpby9zZnhfYXVkaXQud2F2JyxcbiAgdXBncmFkZTogJ2Fzc2V0cy9hdWRpby9zZnhfdXBncmFkZS53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBsb2FkaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5wcmVsb2FkU2Z4KCk7XG4gICAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmJnbUVsICYmIHRoaXMuYmdtRWwucGF1c2VkICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvYWRpbmcgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgdGhpcy5sb2FkaW5nID0gdHJ1ZTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICAoT2JqZWN0LmtleXMoU0ZYX1BBVEhTKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICBmZXRjaChTRlhfUEFUSFNba2V5XSlcbiAgICAgICAgLnRoZW4oKHIpID0+IHIuYXJyYXlCdWZmZXIoKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gY3R4LmRlY29kZUF1ZGlvRGF0YShidWYpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4ge1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBkZWNvZGVkKTtcbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3Mvb2ZmbGluZSBlbnZpcm9ubWVudHNcbiAgICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ21FbCkge1xuICAgICAgY29uc3QgZWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fcGVyaW9kaWNfY2l0eS5tcDMnKTtcbiAgICAgIGVsLmxvb3AgPSB0cnVlO1xuICAgICAgZWwudm9sdW1lID0gMC4yODtcbiAgICAgIHRoaXMuYmdtRWwgPSBlbDtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNjUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBidWZmZXIgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWZmZXIpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIGlmICh0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRUxFTUVOVFMsXG4gIEVMRU1FTlRfQllfTlVNQkVSLFxuICBGQU1JTFlfTUVUQSxcbiAgTEVWRUxTLFxuICBVUEdSQURFUyxcbiAgZ2V0Q2VsbEZhbWlseSxcbiAgaXNWYWxpZFBlcmlvZGljQ2VsbCxcbn0gZnJvbSAnLi4vZGF0YS9lbGVtZW50cyc7XG5pbXBvcnQge1xuICBFbGVtZW50RGF0YSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsQ29uZmlnLFxuICBQbGFjZWRUaWxlLFxuICBVcGdyYWRlSWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcblxuY29uc3QgVElMRV9XID0gODY7XG5jb25zdCBUSUxFX0ggPSA0MztcbmNvbnN0IFRJTEVfVEhJQ0tORVNTID0gMTE7XG5cbmludGVyZmFjZSBCdWlsZGluZ1Zpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYXVyYVJpbmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgZmF1bHR5VHdlZW4/OiBQaGFzZXIuVHdlZW5zLlR3ZWVuO1xuICBwbGFjZWQ6IFBsYWNlZFRpbGU7XG59XG5cbmV4cG9ydCBjbGFzcyBDaXR5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgZXZlbnRzQnVzITogRXZlbnRFbWl0dGVyO1xuICBwdWJsaWMgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVN0YXRlU25hcHNob3RbJ3NjcmVlbiddID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjcmVkaXRzID0gMTUwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBhdWRpdFRpbWVyID0gMzg7XG4gIHByaXZhdGUgYXVkaXRJbnRlcnZhbCA9IDM4O1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNlbGVjdGVkQXRvbWljTnVtYmVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBxdWV1ZTogRWxlbWVudERhdGFbXSA9IFtdO1xuICBwcml2YXRlIHBsYWNlZE1hcCA9IG5ldyBNYXA8c3RyaW5nLCBQbGFjZWRUaWxlPigpO1xuICBwcml2YXRlIHVwZ3JhZGVzOiBSZWNvcmQ8VXBncmFkZUlkLCBib29sZWFuPiA9IHtcbiAgICBzY2FubmVyOiBmYWxzZSxcbiAgICBzdGFiaWxpemVyOiBmYWxzZSxcbiAgICBmYXN0X3pvbmluZzogZmFsc2UsXG4gIH07XG4gIHByaXZhdGUgaGludEFjdGl2ZUZvcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gV29ybGQgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdTa3khOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ3JpZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGlsZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhpZ2hsaWdodEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnVpbGRpbmdzQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsYWJlbHNDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhvdmVyR2hvc3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaG92ZXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGluc3BlY3RvclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgaW5zcGVjdG9yQnViYmxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBidWlsZGluZ1Zpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgQnVpbGRpbmdWaXN1YWw+KCk7XG4gIHByaXZhdGUgaG92ZXJlZENlbGw6IHsgZ3JvdXA6IG51bWJlcjsgcGVyaW9kOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhbWVyYSBwYW4vem9vbSBzdGF0ZVxuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFggPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIHdhc2Q/OiBSZWNvcmQ8J1cnIHwgJ0EnIHwgJ1MnIHwgJ0QnLCBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5PjtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgYXVkaXRNYXJjaEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0NpdHlTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGFjZWRNYXAuY2xlYXIoKTtcbiAgICB0aGlzLmJ1aWxkaW5nVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuaG92ZXJlZENlbGwgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gMDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSAwO1xuICAgIHRoaXMuY2FtU3RhcnRYID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0WSA9IDA7XG4gICAgdGhpcy5hdWRpdE1hcmNoQWN0aXZlID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Bhc3RlbF9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL3Bhc3RlbF9za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdibGRnX2Fsa2FsaScsICdhc3NldHMvc3ByaXRlcy9ibGRnX2Fsa2FsaS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JsZGdfYWxrYWxpbmVfZWFydGgnLCAnYXNzZXRzL3Nwcml0ZXMvYmxkZ19hbGthbGluZV9lYXJ0aC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JsZGdfdHJhbnNpdGlvbicsICdhc3NldHMvc3ByaXRlcy9ibGRnX3RyYW5zaXRpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdibGRnX25vbm1ldGFsJywgJ2Fzc2V0cy9zcHJpdGVzL2JsZGdfbm9ubWV0YWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdibGRnX2hhbG9nZW4nLCAnYXNzZXRzL3Nwcml0ZXMvYmxkZ19oYWxvZ2VuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmxkZ19ub2JsZScsICdhc3NldHMvc3ByaXRlcy9ibGRnX25vYmxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJjaGl0ZWN0JywgJ2Fzc2V0cy9zcHJpdGVzL2FyY2hpdGVjdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2luc3BlY3Rvcl9zdGF0aWMnLCAnYXNzZXRzL3Nwcml0ZXMvaW5zcGVjdG9yLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaW5zcGVjdG9yX3dhbGsnLCAnYXNzZXRzL3Nwcml0ZXMvaW5zcGVjdG9yX3dhbGtfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIEJhY2tncm91bmQgc2t5IGZpeGVkIHRvIHNjcmVlblxuICAgIHRoaXMuYmdTa3kgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGFzdGVsX3NreScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKC0xMDApO1xuICAgIHRoaXMubGF5b3V0QmFja2dyb3VuZCgpO1xuXG4gICAgLy8gTWFpbiB3b3JsZCBsYXllcnNcbiAgICB0aGlzLmdyaWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy50aWxlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuaGlnaGxpZ2h0R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMubGFiZWxzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMpO1xuICAgIHRoaXMuYnVpbGRpbmdzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUwKTtcblxuICAgIC8vIEhvdmVyIHByZXZpZXcgZ2hvc3QgYnVpbGRpbmdcbiAgICB0aGlzLmhvdmVyR2hvc3QgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdibGRnX2Fsa2FsaScpXG4gICAgICAuc2V0QWxwaGEoMC41MilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKVxuICAgICAgLnNldERlcHRoKDI1KTtcblxuICAgIHRoaXMuaG92ZXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzNjMmY0MicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmZmZhZjInLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDcsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKVxuICAgICAgLnNldERlcHRoKDYwKTtcblxuICAgIC8vIEluc3BlY3RvciB3YWxrIGFuaW1hdGlvblxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2luc3BlY3Rvcl9zY3VycnknKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdpbnNwZWN0b3Jfc2N1cnJ5JyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdpbnNwZWN0b3Jfd2FsaycsIHsgc3RhcnQ6IDAsIGVuZDogMTUgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTEsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmluc3BlY3RvclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKC01MDAsIC01MDAsICdpbnNwZWN0b3Jfd2FsaycsIDApXG4gICAgICAuc2V0U2NhbGUoMC40NilcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg1KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0RGVwdGgoNDUpO1xuXG4gICAgdGhpcy5pbnNwZWN0b3JCdWJibGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLTUwMCwgLTU2MCwgJ1x1MjYyMlx1RkUwRiBBVURJVCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjOTkxYjFiJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZlZjA4YScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0RGVwdGgoNDYpO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHMgZm9yIHBhblxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9ucyAocGFuICsgY2xpY2stdG8tcGxhY2UpXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5jYW1TdGFydFggPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYO1xuICAgICAgdGhpcy5jYW1TdGFydFkgPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nICYmIHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnU3RhcnRYO1xuICAgICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICAgICAgY29uc3QgeiA9IHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCA9IHRoaXMuY2FtU3RhcnRYIC0gZHggLyB6O1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFkgPSB0aGlzLmNhbVN0YXJ0WSAtIGR5IC8gejtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVIb3Zlcihwb2ludGVyLndvcmxkWCwgcG9pbnRlci53b3JsZFkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgd2FzRHJhZyA9IHRoaXMuZHJhZ01vdmVkO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgaWYgKCF3YXNEcmFnKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLnNjcmVlblRvQ2VsbChwb2ludGVyLndvcmxkWCwgcG9pbnRlci53b3JsZFkpO1xuICAgICAgICBpZiAoY2VsbCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlQ2VsbENsaWNrKGNlbGwuZ3JvdXAsIGNlbGwucGVyaW9kKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICd3aGVlbCcsXG4gICAgICAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfZ29zOiB1bmtub3duLCBfZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBjb25zdCBmYWN0b3IgPSBkeSA+IDAgPyAwLjkgOiAxLjE7XG4gICAgICAgIHRoaXMuYWRqdXN0Wm9vbShmYWN0b3IpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICAvLyBSZXNpemUgbGlzdGVuZXIgKGNsZWFuZWQgdXAgb24gc2h1dGRvd24pXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRCYWNrZ3JvdW5kKCk7XG4gICAgICB0aGlzLmZpdENhbWVyYVRvTGV2ZWwoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQnVpbGQgbGl2ZSBhbmltYXRlZCB0aXRsZSBkaW9yYW1hIGltbWVkaWF0ZWx5IVxuICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3NjZW5lOnJlYWR5Jyk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEJhY2tncm91bmQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnU2t5KSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHpvb20gPSB0aGlzLmNhbWVyYXM/Lm1haW4/Lnpvb20gPz8gMTtcbiAgICB0aGlzLmJnU2t5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdTa3kud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmdTa3kuaGVpZ2h0O1xuICAgIHRoaXMuYmdTa3kuc2V0U2NhbGUoKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSAvIE1hdGgubWF4KDAuMjUsIHpvb20pKSAqIDEuMDYpO1xuICB9XG5cbiAgLy8gSXNvbWV0cmljIG1hdGg6IGNvbCA9IGdyb3VwIC0gMSAoMC4uMTcpLCByb3cgPSBwZXJpb2QgLSAxICgwLi42KVxuICBwdWJsaWMgY2VsbFRvSXNvKGdyb3VwOiBudW1iZXIsIHBlcmlvZDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBjID0gZ3JvdXAgLSAxO1xuICAgIGNvbnN0IHIgPSBwZXJpb2QgLSAxO1xuICAgIGNvbnN0IHggPSAoYyAtIHIpICogKFRJTEVfVyAvIDIpO1xuICAgIGNvbnN0IHkgPSAoYyArIHIpICogKFRJTEVfSCAvIDIpO1xuICAgIHJldHVybiB7IHgsIHkgfTtcbiAgfVxuXG4gIHB1YmxpYyBzY3JlZW5Ub0NlbGwod29ybGRYOiBudW1iZXIsIHdvcmxkWTogbnVtYmVyKTogeyBncm91cDogbnVtYmVyOyBwZXJpb2Q6IG51bWJlciB9IHwgbnVsbCB7XG4gICAgY29uc3QgaGFsZlcgPSBUSUxFX1cgLyAyO1xuICAgIGNvbnN0IGhhbGZIID0gVElMRV9IIC8gMjtcbiAgICBjb25zdCBjID0gTWF0aC5yb3VuZCgod29ybGRYIC8gaGFsZlcgKyB3b3JsZFkgLyBoYWxmSCkgLyAyKTtcbiAgICBjb25zdCByID0gTWF0aC5yb3VuZCgod29ybGRZIC8gaGFsZkggLSB3b3JsZFggLyBoYWxmVykgLyAyKTtcbiAgICBjb25zdCBncm91cCA9IGMgKyAxO1xuICAgIGNvbnN0IHBlcmlvZCA9IHIgKyAxO1xuICAgIGlmICghaXNWYWxpZFBlcmlvZGljQ2VsbChncm91cCwgcGVyaW9kKSkgcmV0dXJuIG51bGw7XG4gICAgaWYgKHBlcmlvZCA+IHRoaXMuZ2V0Q3VycmVudExldmVsKCkubWF4UGVyaW9kKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBncm91cCwgcGVyaW9kIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudExldmVsKCk6IExldmVsQ29uZmlnIHtcbiAgICByZXR1cm4gTEVWRUxTW01hdGgubWluKHRoaXMubGV2ZWxJbmRleCwgTEVWRUxTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gMDtcbiAgICB0aGlzLmNyZWRpdHMgPSAxNTA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IHNjYW5uZXI6IGZhbHNlLCBzdGFiaWxpemVyOiBmYWxzZSwgZmFzdF96b25pbmc6IGZhbHNlIH07XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCkge1xuICAgICAgdGhpcy5sZXZlbEluZGV4ICs9IDE7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgZmFsc2UpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCd2aWN0b3J5JywgMC44KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRMZXZlbChpZHg6IG51bWJlciwgaXNUaXRsZVByZXZpZXc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBpZHg7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLnBsYWNlZE1hcC5jbGVhcigpO1xuICAgIHRoaXMuY2xlYXJCdWlsZGluZ1Zpc3VhbHMoKTtcbiAgICB0aGlzLmhpbnRBY3RpdmVGb3IgPSBudWxsO1xuXG4gICAgdGhpcy5hdWRpdEludGVydmFsID0gdGhpcy51cGdyYWRlcy5zdGFiaWxpemVyXG4gICAgICA/IE1hdGgucm91bmQobHZsLmF1ZGl0SW50ZXJ2YWwgKiAxLjM1KVxuICAgICAgOiBsdmwuYXVkaXRJbnRlcnZhbDtcbiAgICB0aGlzLmF1ZGl0VGltZXIgPSB0aGlzLmF1ZGl0SW50ZXJ2YWw7XG5cbiAgICAvLyBEcmF3IHRoZSBpc29tZXRyaWMgcGVyaW9kaWMgZ3JpZCBmb3IgdGhpcyBsZXZlbCdzIG1heFBlcmlvZFxuICAgIHRoaXMuZHJhd0dyaWQobHZsLm1heFBlcmlvZCk7XG5cbiAgICAvLyBQbGFjZSBhbmNob3IgbGFuZG1hcmtzXG4gICAgbHZsLmFuY2hvcnMuZm9yRWFjaCgobnVtKSA9PiB7XG4gICAgICBjb25zdCBlbCA9IEVMRU1FTlRfQllfTlVNQkVSLmdldChudW0pO1xuICAgICAgaWYgKGVsKSB7XG4gICAgICAgIHRoaXMucGxhY2VUaWxlSW50ZXJuYWwoZWwsIGVsLmdyb3VwLCBlbC5wZXJpb2QsIHRydWUsIHRydWUsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE9uIHRpdGxlIHNjcmVlbiwgYWxzbyBzaG93Y2FzZSBhIGZldyBleHRyYSBjb2xvcmZ1bCBidWlsZGluZ3Mgc28gdGhlIGRpb3JhbWEgcG9wcyFcbiAgICBpZiAoaXNUaXRsZVByZXZpZXcpIHtcbiAgICAgIFszLCA0LCA5LCAxMSwgMTcsIDE4XS5mb3JFYWNoKChudW0pID0+IHtcbiAgICAgICAgY29uc3QgZWwgPSBFTEVNRU5UX0JZX05VTUJFUi5nZXQobnVtKTtcbiAgICAgICAgaWYgKGVsICYmICF0aGlzLnBsYWNlZE1hcC5oYXMoYCR7ZWwuZ3JvdXB9LCR7ZWwucGVyaW9kfWApKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVRpbGVJbnRlcm5hbChlbCwgZWwuZ3JvdXAsIGVsLnBlcmlvZCwgdHJ1ZSwgdHJ1ZSwgZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBQb3B1bGF0ZSByZXNpZGVudCBxdWV1ZSAoZGV0ZXJtaW5pc3RpY2FsbHkgc2h1ZmZsZWQgZm9yIHZhcmlldHkpXG4gICAgdGhpcy5xdWV1ZSA9IGx2bC5yZXNpZGVudHNcbiAgICAgIC5tYXAoKG51bSkgPT4gRUxFTUVOVF9CWV9OVU1CRVIuZ2V0KG51bSkpXG4gICAgICAuZmlsdGVyKChlKTogZSBpcyBFbGVtZW50RGF0YSA9PiBCb29sZWFuKGUpKTtcblxuICAgIHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIgPSB0aGlzLnF1ZXVlLmxlbmd0aCA+IDAgPyB0aGlzLnF1ZXVlWzBdLmF0b21pY051bWJlciA6IG51bGw7XG4gICAgdGhpcy5maXRDYW1lcmFUb0xldmVsKCk7XG4gICAgdGhpcy5yZWRyYXdIaWdobGlnaHRzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdxdWV1ZTp1cGRhdGVkJywge1xuICAgICAgcXVldWU6IHRoaXMucXVldWUsXG4gICAgICBzZWxlY3RlZDogdGhpcy5zZWxlY3RlZEF0b21pY051bWJlcixcbiAgICAgIGxldmVsOiBsdmwsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQnVpbGRpbmdWaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuYnVpbGRpbmdWaXN1YWxzLmZvckVhY2goKHZpcykgPT4ge1xuICAgICAgdmlzLmZhdWx0eVR3ZWVuPy5zdG9wKCk7XG4gICAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5idWlsZGluZ1Zpc3VhbHMuY2xlYXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dyaWQobWF4UGVyaW9kOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbGVHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMubGFiZWxzQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmxhYmVsc0NvbnRhaW5lci5zZXREZXB0aCgyMDAwKTtcblxuICAgIC8vIERyYXcgUGVyaW9kIGZsb29yIGxhYmVscyBhbG9uZyBsZWZ0IGVkZ2UgKGdyb3VwIDApXG4gICAgZm9yIChsZXQgcCA9IDE7IHAgPD0gbWF4UGVyaW9kOyBwKyspIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuY2VsbFRvSXNvKDAuMTUsIHApO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocG9zLnggLSAxMCwgcG9zLnkgLSAyLCBgUCR7cH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjNWE0NjYzJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI1NSwyNTAsMjQyLDAuOTIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgdGhpcy5sYWJlbHNDb250YWluZXIuYWRkKGxibCk7XG4gICAgfVxuXG4gICAgLy8gSW4gRGlzdHJpY3QgMSAobWF4UGVyaW9kIDwgNCksIGRyYXcgYSBzb2Z0IHBhc3RlbCBza3ktYnJpZGdlIGxpbmtpbmcgV2VzdCAoRzEtMikgYW5kIEVhc3QgKEcxMy0xOClcbiAgICBpZiAobWF4UGVyaW9kIDwgNCkge1xuICAgICAgZm9yIChsZXQgZyA9IDM7IGcgPD0gMTI7IGcrKykge1xuICAgICAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuY2VsbFRvSXNvKGcsIG1heFBlcmlvZCk7XG4gICAgICAgIHRoaXMuZHJhd0lzb1RpbGUodGhpcy50aWxlR3JhcGhpY3MsIHgsIHksIDB4ZWJmM2Y1LCAweGI2Y2NkMSwgMC41NSk7XG4gICAgICB9XG4gICAgICBjb25zdCBicmlkZ2VNaWQgPSB0aGlzLmNlbGxUb0lzbyg3LjUsIG1heFBlcmlvZCk7XG4gICAgICBjb25zdCBicmlkZ2VMYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChicmlkZ2VNaWQueCwgYnJpZGdlTWlkLnkgKyAyLCAnVHJhbnNpdGlvbiBCcmlkZ2UgKFVubG9ja3MgaW4gRGlzdHJpY3QgMiknLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYSBSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyM1YzczN2QnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjU1LDI1MCwyNDIsMC44MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHRoaXMubGFiZWxzQ29udGFpbmVyLmFkZChicmlkZ2VMYmwpO1xuICAgIH1cblxuICAgIC8vIERyYXcgaXNvbWV0cmljIGJldmVsZWQgdGlsZXMgYmFjay10by1mcm9udFxuICAgIGZvciAobGV0IHAgPSAxOyBwIDw9IG1heFBlcmlvZDsgcCsrKSB7XG4gICAgICBmb3IgKGxldCBnID0gMTsgZyA8PSAxODsgZysrKSB7XG4gICAgICAgIGlmICghaXNWYWxpZFBlcmlvZGljQ2VsbChnLCBwKSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5jZWxsVG9Jc28oZywgcCk7XG4gICAgICAgIGNvbnN0IGZhbSA9IEZBTUlMWV9NRVRBW2dldENlbGxGYW1pbHkoZywgcCldO1xuICAgICAgICB0aGlzLmRyYXdJc29UaWxlKHRoaXMudGlsZUdyYXBoaWNzLCB4LCB5LCBmYW0udGlsZUZpbGwsIGZhbS50aWxlU3Ryb2tlLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IEdyb3VwIGNvbHVtbiBoZWFkZXJzICgxLi4xOCkgY2xlYW5seSBhbG9uZyB0aGUgdW5vYnN0cnVjdGVkIGJvdHRvbS1mcm9udCBlZGdlXG4gICAgZm9yIChsZXQgZyA9IDE7IGcgPD0gMTg7IGcrKykge1xuICAgICAgbGV0IGhhc0NlbGwgPSBmYWxzZTtcbiAgICAgIGZvciAobGV0IHAgPSAxOyBwIDw9IG1heFBlcmlvZDsgcCsrKSB7XG4gICAgICAgIGlmIChpc1ZhbGlkUGVyaW9kaWNDZWxsKGcsIHApKSB7XG4gICAgICAgICAgaGFzQ2VsbCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaGFzQ2VsbCkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb0lzbyhnLCBtYXhQZXJpb2QgKyAwLjcyKTtcbiAgICAgIGNvbnN0IGZhbSA9IEZBTUlMWV9NRVRBW2dldENlbGxGYW1pbHkoZywgbWF4UGVyaW9kKV07XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChwb3MueCwgcG9zLnkgKyA0LCBgJHtnfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyMzYzJmNDInLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjU1LDI1MCwyNDIsMC45NCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIGxibC5zZXRTdHJva2UoZmFtLmhleENvbG9yLCAyKTtcbiAgICAgIHRoaXMubGFiZWxzQ29udGFpbmVyLmFkZChsYmwpO1xuICAgIH1cblxuICAgIC8vIE5laWdoYm9yaG9vZCBzaWducyBjbGVhbmx5IGJlbG93IHRoZSBHcm91cCBudW1iZXJzIChuZXZlciBvY2NsdWRlZCBieSBidWlsZGluZ3MpXG4gICAgY29uc3Qgc2lnbnM6IEFycmF5PHsgZzogbnVtYmVyOyBwOiBudW1iZXI7IHRleHQ6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9PiA9IFtcbiAgICAgIHsgZzogMSwgcDogbWF4UGVyaW9kICsgMS40NSwgdGV4dDogJ0Fsa2FsaScsIGNvbG9yOiAnI2ZmN2U2YicgfSxcbiAgICAgIHsgZzogMi4zLCBwOiBtYXhQZXJpb2QgKyAxLjQ1LCB0ZXh0OiAnQWxrLiBFYXJ0aCcsIGNvbG9yOiAnI2Y0YTI1OScgfSxcbiAgICAgIHsgZzogMTQuNSwgcDogbWF4UGVyaW9kICsgMS40NSwgdGV4dDogJ01haW4gQmxvY2snLCBjb2xvcjogJyM5Yjg5YzknIH0sXG4gICAgICB7IGc6IDE2LjksIHA6IG1heFBlcmlvZCArIDEuNDUsIHRleHQ6ICdIYWxvZ2VucycsIGNvbG9yOiAnIzdiNmJlMCcgfSxcbiAgICAgIHsgZzogMTguMiwgcDogbWF4UGVyaW9kICsgMS40NSwgdGV4dDogJ05vYmxlIEdhc2VzJywgY29sb3I6ICcjNWNhNGQ2JyB9LFxuICAgIF07XG4gICAgaWYgKG1heFBlcmlvZCA+PSA0KSB7XG4gICAgICBzaWducy5wdXNoKHsgZzogNy41LCBwOiBtYXhQZXJpb2QgKyAxLjQ1LCB0ZXh0OiAnVHJhbnNpdGlvbiBNZXRhbHMgKDNcdTIwMTMxMiknLCBjb2xvcjogJyM0ZWE4OWUnIH0pO1xuICAgIH1cbiAgICBzaWducy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb0lzbyhzLmcsIHMucCk7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocG9zLngsIHBvcy55ICsgNiwgcy50ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IHMuY29sb3IsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdGhpcy5sYWJlbHNDb250YWluZXIuYWRkKHQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SXNvVGlsZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGZpbGw6IG51bWJlcixcbiAgICBzdHJva2U6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGh3ID0gVElMRV9XIC8gMiAtIDI7XG4gICAgY29uc3QgaGggPSBUSUxFX0ggLyAyIC0gMTtcbiAgICBjb25zdCB0aCA9IFRJTEVfVEhJQ0tORVNTO1xuXG4gICAgLy8gTGVmdCBleHRydWRlZCBzaWRlXG4gICAgZy5maWxsU3R5bGUoUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZWdlclRvQ29sb3IoZmlsbCkuZGFya2VuKDE0KS5jb2xvciwgYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY3ggLSBodywgY3kpO1xuICAgIGcubGluZVRvKGN4LCBjeSArIGhoKTtcbiAgICBnLmxpbmVUbyhjeCwgY3kgKyBoaCArIHRoKTtcbiAgICBnLmxpbmVUbyhjeCAtIGh3LCBjeSArIHRoKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIFJpZ2h0IGV4dHJ1ZGVkIHNpZGVcbiAgICBnLmZpbGxTdHlsZShQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlZ2VyVG9Db2xvcihmaWxsKS5kYXJrZW4oMjYpLmNvbG9yLCBhbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhjeCArIGh3LCBjeSk7XG4gICAgZy5saW5lVG8oY3gsIGN5ICsgaGgpO1xuICAgIGcubGluZVRvKGN4LCBjeSArIGhoICsgdGgpO1xuICAgIGcubGluZVRvKGN4ICsgaHcsIGN5ICsgdGgpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gVG9wIGRpYW1vbmQgZmFjZVxuICAgIGcuZmlsbFN0eWxlKGZpbGwsIGFscGhhKTtcbiAgICBnLmxpbmVTdHlsZSgyLCBzdHJva2UsIDAuOSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhjeCwgY3kgLSBoaCk7XG4gICAgZy5saW5lVG8oY3ggKyBodywgY3kpO1xuICAgIGcubGluZVRvKGN4LCBjeSArIGhoKTtcbiAgICBnLmxpbmVUbyhjeCAtIGh3LCBjeSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwdWJsaWMgZml0Q2FtZXJhVG9MZXZlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGxldCBtaW5YID0gSW5maW5pdHk7XG4gICAgbGV0IG1heFggPSAtSW5maW5pdHk7XG4gICAgbGV0IG1pblkgPSBJbmZpbml0eTtcbiAgICBsZXQgbWF4WSA9IC1JbmZpbml0eTtcbiAgICBmb3IgKGxldCBwID0gMTsgcCA8PSBsdmwubWF4UGVyaW9kOyBwKyspIHtcbiAgICAgIGZvciAobGV0IGcgPSAxOyBnIDw9IDE4OyBnKyspIHtcbiAgICAgICAgaWYgKCFpc1ZhbGlkUGVyaW9kaWNDZWxsKGcsIHApKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLmNlbGxUb0lzbyhnLCBwKTtcbiAgICAgICAgbWluWCA9IE1hdGgubWluKG1pblgsIHB0LnggLSBUSUxFX1cpO1xuICAgICAgICBtYXhYID0gTWF0aC5tYXgobWF4WCwgcHQueCArIFRJTEVfVyk7XG4gICAgICAgIG1pblkgPSBNYXRoLm1pbihtaW5ZLCBwdC55IC0gMTA1KTtcbiAgICAgICAgbWF4WSA9IE1hdGgubWF4KG1heFksIHB0LnkgKyBUSUxFX0ggKyA3OCk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHdvcmxkVyA9IE1hdGgubWF4KDQwMCwgbWF4WCAtIG1pblgpO1xuICAgIGNvbnN0IHdvcmxkSCA9IE1hdGgubWF4KDI1MCwgbWF4WSAtIG1pblkpO1xuICAgIGNvbnN0IHZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHJvb20gZm9yIHRvcCBiYXIgKDYycHgpIGFuZCBib3R0b20gZG9jayAoMTI0cHggb24gZGVza3RvcCwgOTBweCBvbiBjb21wYWN0KVxuICAgIGNvbnN0IHRvcFJlc2VydmUgPSB2aWV3SCA8IDQ2MCA/IDQ4IDogNjQ7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IHZpZXdIIDwgNDYwID8gODYgOiAxMzI7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjYwLCB2aWV3VyAtIDU2KTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIHZpZXdIIC0gdG9wUmVzZXJ2ZSAtIGJvdHRvbVJlc2VydmUpO1xuXG4gICAgY29uc3Qgem9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKGF2YWlsVyAvIHdvcmxkVywgYXZhaWxIIC8gd29ybGRIKSwgMC40MiwgMS4zNSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Wm9vbSh6b29tKTtcbiAgICB0aGlzLmxheW91dEJhY2tncm91bmQoKTtcblxuICAgIGNvbnN0IGNlbnRlclggPSAobWluWCArIG1heFgpIC8gMjtcbiAgICBjb25zdCBjZW50ZXJZID0gKG1pblkgKyBtYXhZKSAvIDIgKyAoYm90dG9tUmVzZXJ2ZSAtIHRvcFJlc2VydmUpIC8gKDIgKiB6b29tKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbihjZW50ZXJYLCBjZW50ZXJZKTtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3Rab29tKG11bHRpcGxpZXI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNhbWVyYXMubWFpbi56b29tICogbXVsdGlwbGllciwgMC40MiwgMS44KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKG5leHQpO1xuICAgIHRoaXMubGF5b3V0QmFja2dyb3VuZCgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEVsZW1lbnQoYXRvbWljTnVtYmVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmb3VuZCA9IHRoaXMucXVldWUuZmluZCgoZSkgPT4gZS5hdG9taWNOdW1iZXIgPT09IGF0b21pY051bWJlcik7XG4gICAgaWYgKCFmb3VuZCkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIgPSBhdG9taWNOdW1iZXI7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgncGlja3VwJywgMC41NSk7XG4gICAgdGhpcy5yZWRyYXdIaWdobGlnaHRzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzZWxlY3Rpb246Y2hhbmdlZCcsIGZvdW5kKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VySGludCgpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBlbCA9IEVMRU1FTlRfQllfTlVNQkVSLmdldCh0aGlzLnNlbGVjdGVkQXRvbWljTnVtYmVyKTtcbiAgICBpZiAoIWVsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IDQwO1xuICAgIGlmICh0aGlzLmNyZWRpdHMgPCBjb3N0KSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ05lZWQgNDAgXHUyNkExIENyZWRpdHMgZm9yIGEgQmx1ZXByaW50IEhpbnQhJywgdG9uZTogJ2RhbmdlcicgfSk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdlcnJvcicsIDAuNDUpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmNyZWRpdHMgLT0gY29zdDtcbiAgICB0aGlzLmhpbnRBY3RpdmVGb3IgPSBlbC5hdG9taWNOdW1iZXI7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndXBncmFkZScsIDAuNSk7XG4gICAgdGhpcy5yZWRyYXdIaWdobGlnaHRzKCk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0ZXh0OiBgXHVEODNEXHVEQ0ExIEhpbnQ6ICR7ZWwubmFtZX0gYmVsb25ncyBpbiBQZXJpb2QgJHtlbC5wZXJpb2R9ICgke0ZBTUlMWV9NRVRBW2VsLmZhbWlseV0ubGFiZWx9KSFgLFxuICAgICAgdG9uZTogJ2NhbG0nLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMudXBncmFkZXNbaWRdKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZGVmID0gVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY3JlZGl0cyA8IGRlZi5jb3N0KSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYE5lZWQgJHtkZWYuY29zdH0gXHUyNkExIENyZWRpdHMgZm9yICR7ZGVmLm5hbWV9IWAsIHRvbmU6ICdkYW5nZXInIH0pO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnZXJyb3InLCAwLjQ1KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5jcmVkaXRzIC09IGRlZi5jb3N0O1xuICAgIHRoaXMudXBncmFkZXNbaWRdID0gdHJ1ZTtcbiAgICBpZiAoaWQgPT09ICdzdGFiaWxpemVyJykge1xuICAgICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICAgIHRoaXMuYXVkaXRJbnRlcnZhbCA9IE1hdGgucm91bmQobHZsLmF1ZGl0SW50ZXJ2YWwgKiAxLjM1KTtcbiAgICAgIHRoaXMuYXVkaXRUaW1lciA9IE1hdGgubWluKHRoaXMuYXVkaXRJbnRlcnZhbCwgdGhpcy5hdWRpdFRpbWVyICsgMTApO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCd1cGdyYWRlJywgMC43KTtcbiAgICB0aGlzLnJlZHJhd0hpZ2hsaWdodHMoKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYCR7ZGVmLmljb259IFVubG9ja2VkICR7ZGVmLm5hbWV9IWAsIHRvbmU6ICdzdWNjZXNzJyB9KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3Zlcih3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjZWxsID0gdGhpcy5zY3JlZW5Ub0NlbGwod29ybGRYLCB3b3JsZFkpO1xuICAgIHRoaXMuaG92ZXJlZENlbGwgPSBjZWxsO1xuXG4gICAgaWYgKCFjZWxsKSB7XG4gICAgICB0aGlzLmhvdmVyR2hvc3Quc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmhvdmVyTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnJlZHJhd0hpZ2hsaWdodHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuY2VsbFRvSXNvKGNlbGwuZ3JvdXAsIGNlbGwucGVyaW9kKTtcbiAgICBjb25zdCBrZXkgPSBgJHtjZWxsLmdyb3VwfSwke2NlbGwucGVyaW9kfWA7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnBsYWNlZE1hcC5nZXQoa2V5KTtcblxuICAgIGlmIChleGlzdGluZyAmJiAhZXhpc3RpbmcuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmhvdmVyR2hvc3Quc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmhvdmVyTGFiZWxcbiAgICAgICAgLnNldFRleHQoYENsaWNrIHRvIHJlbG9jYXRlIFx1MjZBMCAke2V4aXN0aW5nLmVsZW1lbnQuc3ltYm9sfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbih4LCB5IC0gNjIpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSBpZiAoIWV4aXN0aW5nICYmIHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIpIHtcbiAgICAgIGNvbnN0IGVsID0gRUxFTUVOVF9CWV9OVU1CRVIuZ2V0KHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIpO1xuICAgICAgaWYgKGVsKSB7XG4gICAgICAgIGNvbnN0IGZhbSA9IEZBTUlMWV9NRVRBW2VsLmZhbWlseV07XG4gICAgICAgIGNvbnN0IHNjYWxlID0gKFRJTEVfVyAqIDEuMDUpIC8gZmFtLnNwcml0ZUJhc2VXaWR0aDtcbiAgICAgICAgdGhpcy5ob3Zlckdob3N0XG4gICAgICAgICAgLnNldFRleHR1cmUoZmFtLnNwcml0ZUtleSlcbiAgICAgICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIGZhbS5zcHJpdGVCYXNlQm90dG9tIC8gMjU2KVxuICAgICAgICAgIC5zZXRQb3NpdGlvbih4LCB5ICsgVElMRV9IIC8gMilcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5ob3ZlckxhYmVsXG4gICAgICAgICAgLnNldFRleHQoYEcke2NlbGwuZ3JvdXB9IFx1MjAyMiBQJHtjZWxsLnBlcmlvZH1gKVxuICAgICAgICAgIC5zZXRQb3NpdGlvbih4LCB5IC0gNTQpXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaG92ZXJHaG9zdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuaG92ZXJMYWJlbFxuICAgICAgICAuc2V0VGV4dChleGlzdGluZyA/IGAke2V4aXN0aW5nLmVsZW1lbnQuc3ltYm9sfSAoJHtleGlzdGluZy5lbGVtZW50Lm5hbWV9KWAgOiBgRyR7Y2VsbC5ncm91cH0gXHUyMDIyIFAke2NlbGwucGVyaW9kfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbih4LCB5IC0gNTQpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH1cblxuICAgIHRoaXMucmVkcmF3SGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIHRoaXMuaGlnaGxpZ2h0R3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCBtYXhQID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKS5tYXhQZXJpb2Q7XG4gICAgY29uc3Qgc2VsZWN0ZWRFbCA9IHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXJcbiAgICAgID8gRUxFTUVOVF9CWV9OVU1CRVIuZ2V0KHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIpXG4gICAgICA6IG51bGw7XG5cbiAgICAvLyBWYWxlbmNlIFNjYW5uZXIgdXBncmFkZTogaGlnaGxpZ2h0IHRhcmdldCBHcm91cCBjb2x1bW4hXG4gICAgaWYgKHRoaXMudXBncmFkZXMuc2Nhbm5lciAmJiBzZWxlY3RlZEVsKSB7XG4gICAgICBmb3IgKGxldCBwID0gMTsgcCA8PSBtYXhQOyBwKyspIHtcbiAgICAgICAgaWYgKCFpc1ZhbGlkUGVyaW9kaWNDZWxsKHNlbGVjdGVkRWwuZ3JvdXAsIHApKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmNlbGxUb0lzbyhzZWxlY3RlZEVsLmdyb3VwLCBwKTtcbiAgICAgICAgdGhpcy5zdHJva2VJc29EaWFtb25kKHRoaXMuaGlnaGxpZ2h0R3JhcGhpY3MsIHgsIHksIDB4M2NhMzc0LCAzLCAwLjM1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgSGludDogaGlnaGxpZ2h0IGV4YWN0IFBlcmlvZCByb3cgQU5EIHRhcmdldCBjZWxsIGdsb3dcbiAgICBpZiAodGhpcy5oaW50QWN0aXZlRm9yICYmIHNlbGVjdGVkRWwgJiYgc2VsZWN0ZWRFbC5hdG9taWNOdW1iZXIgPT09IHRoaXMuaGludEFjdGl2ZUZvcikge1xuICAgICAgZm9yIChsZXQgZyA9IDE7IGcgPD0gMTg7IGcrKykge1xuICAgICAgICBpZiAoIWlzVmFsaWRQZXJpb2RpY0NlbGwoZywgc2VsZWN0ZWRFbC5wZXJpb2QpKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmNlbGxUb0lzbyhnLCBzZWxlY3RlZEVsLnBlcmlvZCk7XG4gICAgICAgIHRoaXMuc3Ryb2tlSXNvRGlhbW9uZCh0aGlzLmhpZ2hsaWdodEdyYXBoaWNzLCB4LCB5LCAweGY1OWUwYiwgMi41LCAwLjI1KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHRhcmdldFBvcyA9IHRoaXMuY2VsbFRvSXNvKHNlbGVjdGVkRWwuZ3JvdXAsIHNlbGVjdGVkRWwucGVyaW9kKTtcbiAgICAgIHRoaXMuc3Ryb2tlSXNvRGlhbW9uZCh0aGlzLmhpZ2hsaWdodEdyYXBoaWNzLCB0YXJnZXRQb3MueCwgdGFyZ2V0UG9zLnksIDB4MTBiOTgxLCA0LCAwLjU1KTtcbiAgICB9XG5cbiAgICAvLyBIb3ZlcmVkIHRpbGUgaGlnaGxpZ2h0XG4gICAgaWYgKHRoaXMuaG92ZXJlZENlbGwpIHtcbiAgICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5jZWxsVG9Jc28odGhpcy5ob3ZlcmVkQ2VsbC5ncm91cCwgdGhpcy5ob3ZlcmVkQ2VsbC5wZXJpb2QpO1xuICAgICAgdGhpcy5zdHJva2VJc29EaWFtb25kKHRoaXMuaGlnaGxpZ2h0R3JhcGhpY3MsIHgsIHksIDB4M2MyZjQyLCAzLjUsIDAuMjIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlSXNvRGlhbW9uZChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgbGluZVdpZHRoOiBudW1iZXIsXG4gICAgZmlsbEFscGhhOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaHcgPSBUSUxFX1cgLyAyIC0gMztcbiAgICBjb25zdCBoaCA9IFRJTEVfSCAvIDIgLSAyO1xuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBmaWxsQWxwaGEpO1xuICAgIGcubGluZVN0eWxlKGxpbmVXaWR0aCwgY29sb3IsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY3gsIGN5IC0gaGgpO1xuICAgIGcubGluZVRvKGN4ICsgaHcsIGN5KTtcbiAgICBnLmxpbmVUbyhjeCwgY3kgKyBoaCk7XG4gICAgZy5saW5lVG8oY3ggLSBodywgY3kpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUNlbGxDbGljayhncm91cDogbnVtYmVyLCBwZXJpb2Q6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGtleSA9IGAke2dyb3VwfSwke3BlcmlvZH1gO1xuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5wbGFjZWRNYXAuZ2V0KGtleSk7XG5cbiAgICAvLyBDbGlja2luZyBhIGZhdWx0eSBidWlsZGluZyBwaWNrcyBpdCBiYWNrIHVwIHNvIHRoZSBwbGF5ZXIgY2FuIHJlbG9jYXRlIGl0IVxuICAgIGlmIChleGlzdGluZyAmJiAhZXhpc3RpbmcuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLnJlbW92ZVBsYWNlZFRpbGUoa2V5KTtcbiAgICAgIHRoaXMucXVldWUudW5zaGlmdChleGlzdGluZy5lbGVtZW50KTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIgPSBleGlzdGluZy5lbGVtZW50LmF0b21pY051bWJlcjtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3BpY2t1cCcsIDAuNik7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogYFBpY2tlZCB1cCBcdTI2QTAgJHtleGlzdGluZy5lbGVtZW50Lm5hbWV9IFx1MjAxNCBwbGFjZSBpdCBpbiBpdHMgdHJ1ZSBob21lIWAsXG4gICAgICAgIHRvbmU6ICdjYWxtJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgncXVldWU6dXBkYXRlZCcsIHtcbiAgICAgICAgcXVldWU6IHRoaXMucXVldWUsXG4gICAgICAgIHNlbGVjdGVkOiB0aGlzLnNlbGVjdGVkQXRvbWljTnVtYmVyLFxuICAgICAgICBsZXZlbDogdGhpcy5nZXRDdXJyZW50TGV2ZWwoKSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmIChleGlzdGluZykge1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRleHQ6IGAke2V4aXN0aW5nLmVsZW1lbnQubmFtZX0gaXMgYWxyZWFkeSBoYXBwaWx5IHNldHRsZWQgaGVyZSFgLFxuICAgICAgICB0b25lOiAnY2FsbScsXG4gICAgICB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBlbCA9IEVMRU1FTlRfQllfTlVNQkVSLmdldCh0aGlzLnNlbGVjdGVkQXRvbWljTnVtYmVyKTtcbiAgICBpZiAoIWVsKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBpc0NvcnJlY3QgPSBlbC5ncm91cCA9PT0gZ3JvdXAgJiYgZWwucGVyaW9kID09PSBwZXJpb2Q7XG5cbiAgICAvLyBSZW1vdmUgZnJvbSBxdWV1ZVxuICAgIHRoaXMucXVldWUgPSB0aGlzLnF1ZXVlLmZpbHRlcigoaXRlbSkgPT4gaXRlbS5hdG9taWNOdW1iZXIgIT09IGVsLmF0b21pY051bWJlcik7XG4gICAgdGhpcy5wbGFjZVRpbGVJbnRlcm5hbChlbCwgZ3JvdXAsIHBlcmlvZCwgaXNDb3JyZWN0LCBmYWxzZSwgdHJ1ZSk7XG5cbiAgICBpZiAodGhpcy5oaW50QWN0aXZlRm9yID09PSBlbC5hdG9taWNOdW1iZXIpIHtcbiAgICAgIHRoaXMuaGludEFjdGl2ZUZvciA9IG51bGw7XG4gICAgfVxuXG4gICAgaWYgKGlzQ29ycmVjdCkge1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IGJhc2VSZXdhcmQgPSAxMDAgKyBNYXRoLm1pbih0aGlzLnN0cmVhayAtIDEsIDUpICogMjA7XG4gICAgICBjb25zdCByZXdhcmQgPSB0aGlzLnVwZ3JhZGVzLmZhc3Rfem9uaW5nID8gTWF0aC5yb3VuZChiYXNlUmV3YXJkICogMS41KSA6IGJhc2VSZXdhcmQ7XG4gICAgICB0aGlzLmNyZWRpdHMgKz0gcmV3YXJkO1xuICAgICAgdGhpcy5zY29yZSArPSByZXdhcmQ7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdibG9vbScsIDAuNzIpO1xuICAgICAgdGhpcy5zcGF3bkJsb29tUGFydGljbGVzKGdyb3VwLCBwZXJpb2QsIEZBTUlMWV9NRVRBW2VsLmZhbWlseV0udGlsZVN0cm9rZSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGdyb3VwLCBwZXJpb2QsIGArJHtyZXdhcmR9IFx1MjZBMWAsICcjMWY3YTRjJyk7XG5cbiAgICAgIC8vIFNwZWNpYWwgQ2hlbWlzdHJ5IFJlYWN0aW9ucyFcbiAgICAgIGlmIChlbC5mYW1pbHkgPT09ICdub2JsZScpIHtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgdGV4dDogYFx1MjcyOCAke2VsLm5hbWV9ICgke2VsLnN5bWJvbH0pIHNldHRsZXMgY2FsbWx5IG9uIHRoZSBmYXIgcmlnaHQhIEZ1bGwgdmFsZW5jZSBzaGVsbC5gLFxuICAgICAgICAgIHRvbmU6ICdjYWxtJyxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY2hlY2tJb25pY1BhaXJTeW5lcmd5KGVsKSkge1xuICAgICAgICBjb25zdCBib251cyA9IDUwO1xuICAgICAgICB0aGlzLmNyZWRpdHMgKz0gYm9udXM7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3NwYXJrJywgMC42NSk7XG4gICAgICAgIHRoaXMuc3Bhd25Jb25pY0FyYyhlbC5wZXJpb2QpO1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgICB0ZXh0OiBgXHUyNkExIElvbmljIFBhaXIgUmVzb25hbmNlIG9uIFBlcmlvZCAke2VsLnBlcmlvZH0hIEFsa2FsaSArIEhhbG9nZW4gc3luZXJneSAoKyR7Ym9udXN9IFx1MjZBMSkhYCxcbiAgICAgICAgICB0b25lOiAnc3BhcmsnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgICAgIHRleHQ6IGBcdUQ4M0NcdURGRTEgJHtlbC5uYW1lfSAoJHtlbC5zeW1ib2x9KSBibG9vbWVkIGluIEdyb3VwICR7Z3JvdXB9LCBQZXJpb2QgJHtwZXJpb2R9IWAsXG4gICAgICAgICAgdG9uZTogJ3N1Y2Nlc3MnLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnYXJjaGl0ZWN0OnNheScsIGVsLmFyY2hpdGVjdE5vdGUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICBjb25zdCBiYXNlUGVuID0gMzA7XG4gICAgICBjb25zdCBwZW5hbHR5ID0gdGhpcy51cGdyYWRlcy5zdGFiaWxpemVyID8gTWF0aC5yb3VuZChiYXNlUGVuIC8gMikgOiBiYXNlUGVuO1xuICAgICAgdGhpcy5jcmVkaXRzID0gTWF0aC5tYXgoMCwgdGhpcy5jcmVkaXRzIC0gcGVuYWx0eSk7XG5cbiAgICAgIC8vIENoZWNrIGlmIHBsYXllciBwbGFjZWQgYW4gQWxrYWxpIE1ldGFsIGRpcmVjdGx5IGFkamFjZW50IHRvIGEgSGFsb2dlbiAob3IgdmljZSB2ZXJzYSkhXG4gICAgICBjb25zdCBzcGFya05laWdoYm9yID0gdGhpcy5maW5kQWRqYWNlbnRBbGthbGlIYWxvZ2VuKGVsLCBncm91cCwgcGVyaW9kKTtcbiAgICAgIGlmIChzcGFya05laWdoYm9yKSB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3NwYXJrJywgMC44KTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrRXhwbG9zaW9uKGdyb3VwLCBwZXJpb2QsIHNwYXJrTmVpZ2hib3IucGxhY2VkR3JvdXAsIHNwYXJrTmVpZ2hib3IucGxhY2VkUGVyaW9kKTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgdGV4dDogYFx1MjZBMSBFWE9USEVSTUlDIFNQQVJLISBBbGthbGkgTWV0YWxzICYgSGFsb2dlbnMgcmVhY3QgdmlvbGVudGx5IHdoZW4gbmVpZ2hib3JzISAoLSR7cGVuYWx0eX0gXHUyNkExKWAsXG4gICAgICAgICAgdG9uZTogJ3NwYXJrJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoXG4gICAgICAgICAgJ2FyY2hpdGVjdDpzYXknLFxuICAgICAgICAgIGBXaG9hISBLZWVwIEFsa2FsaSBNZXRhbHMgKEdyb3VwIDEpIGZhciBhd2F5IGZyb20gSGFsb2dlbnMgKEdyb3VwIDE3KSBcdTIwMTQgY2xpY2sgdGhlIFx1MjZBMCBidWlsZGluZyB0byByZWxvY2F0ZSBpdCFgXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdlcnJvcicsIDAuNjUpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGdyb3VwLCBwZXJpb2QsIGBcdTI2QTAgRkFVTFRZIC0ke3BlbmFsdHl9XHUyNkExYCwgJyNjNjI4MjgnKTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgdGV4dDogYFx1MjZBMCBGYXVsdHkgSXNvdG9wZSEgJHtlbC5uYW1lfSBkb2Vzbid0IG1hdGNoIEcke2dyb3VwfSwgUCR7cGVyaW9kfS4gQ2xpY2sgaXQgdG8gcmVsb2NhdGUgYmVmb3JlIEF1ZGl0IWAsXG4gICAgICAgICAgdG9uZTogJ2RhbmdlcicsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KFxuICAgICAgICAgICdhcmNoaXRlY3Q6c2F5JyxcbiAgICAgICAgICBgQ2hlY2sgJHtlbC5uYW1lfSdzIGNsdWVzOiAke2VsLnZhbGVuY2V9ICYgJHtlbC53YXRlclJlYWN0aXZpdHl9LiBDbGljayB0aGUgd29iYmxpbmcgYnVpbGRpbmcgdG8gbW92ZSBpdCFgXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0IG5leHQgY2FyZCBpbiBxdWV1ZVxuICAgIHRoaXMuc2VsZWN0ZWRBdG9taWNOdW1iZXIgPSB0aGlzLnF1ZXVlLmxlbmd0aCA+IDAgPyB0aGlzLnF1ZXVlWzBdLmF0b21pY051bWJlciA6IG51bGw7XG4gICAgdGhpcy5ob3Zlckdob3N0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucmVkcmF3SGlnaGxpZ2h0cygpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3F1ZXVlOnVwZGF0ZWQnLCB7XG4gICAgICBxdWV1ZTogdGhpcy5xdWV1ZSxcbiAgICAgIHNlbGVjdGVkOiB0aGlzLnNlbGVjdGVkQXRvbWljTnVtYmVyLFxuICAgICAgbGV2ZWw6IHRoaXMuZ2V0Q3VycmVudExldmVsKCksXG4gICAgfSk7XG4gICAgdGhpcy5jaGVja0xldmVsQ29tcGxldGlvbigpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIGlzQ29ycmVjdDtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VUaWxlSW50ZXJuYWwoXG4gICAgZWw6IEVsZW1lbnREYXRhLFxuICAgIGdyb3VwOiBudW1iZXIsXG4gICAgcGVyaW9kOiBudW1iZXIsXG4gICAgaXNDb3JyZWN0OiBib29sZWFuLFxuICAgIGlzQW5jaG9yOiBib29sZWFuLFxuICAgIGFuaW1hdGVCbG9vbTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBrZXkgPSBgJHtncm91cH0sJHtwZXJpb2R9YDtcbiAgICBjb25zdCBwbGFjZWQ6IFBsYWNlZFRpbGUgPSB7XG4gICAgICBlbGVtZW50OiBlbCxcbiAgICAgIHBsYWNlZEdyb3VwOiBncm91cCxcbiAgICAgIHBsYWNlZFBlcmlvZDogcGVyaW9kLFxuICAgICAgaXNDb3JyZWN0LFxuICAgICAgaXNBbmNob3IsXG4gICAgfTtcbiAgICB0aGlzLnBsYWNlZE1hcC5zZXQoa2V5LCBwbGFjZWQpO1xuXG4gICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmNlbGxUb0lzbyhncm91cCwgcGVyaW9kKTtcbiAgICBjb25zdCBmYW0gPSBGQU1JTFlfTUVUQVtlbC5mYW1pbHldO1xuICAgIGNvbnN0IHNjYWxlID0gKFRJTEVfVyAqIDEuMDYpIC8gZmFtLnNwcml0ZUJhc2VXaWR0aDtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5ICsgVElMRV9IIC8gMik7XG4gICAgLy8gSXNvbWV0cmljIHBhaW50ZXIncyBkZXB0aCBzb3J0aW5nOiBsYXJnZXIgKGdyb3VwICsgcGVyaW9kKSByZW5kZXJzIGluIGZyb250XG4gICAgY29udGFpbmVyLnNldERlcHRoKDEwMCArIChncm91cCArIHBlcmlvZCkgKiAxMCk7XG5cbiAgICBsZXQgYXVyYVJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlIHwgdW5kZWZpbmVkO1xuICAgIGlmIChpc0NvcnJlY3QgJiYgZWwuZmFtaWx5ID09PSAnbm9ibGUnKSB7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAtVElMRV9IIC8gMiwgVElMRV9XICogMC45MiwgVElMRV9IICogMC45MiwgMHg5YmQ3ZmYsIDAuMjgpO1xuICAgICAgcmluZy5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgIGNvbnRhaW5lci5hZGQocmluZyk7XG4gICAgICBhdXJhUmluZyA9IHJpbmc7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgICBzY2FsZVg6IDEuMTIsXG4gICAgICAgIHNjYWxlWTogMS4xMixcbiAgICAgICAgYWxwaGE6IDAuNDgsXG4gICAgICAgIGR1cmF0aW9uOiAxNjAwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCBmYW0uc3ByaXRlS2V5KVxuICAgICAgLnNldE9yaWdpbigwLjUsIGZhbS5zcHJpdGVCYXNlQm90dG9tIC8gMjU2KVxuICAgICAgLnNldFNjYWxlKHNjYWxlKTtcblxuICAgIGlmICghaXNDb3JyZWN0KSB7XG4gICAgICBzcHJpdGUuc2V0VGludCgweGZmYjRhMik7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3Agc3ltYm9sIGJhZGdlIG9uIHRvcCBvZiB0aGUgYnVpbGRpbmdcbiAgICBjb25zdCBiYWRnZVkgPSAtTWF0aC5taW4oMTE1LCBNYXRoLm1heCg2NiwgKDI1NiAtICgyNTYgLSBmYW0uc3ByaXRlQmFzZUJvdHRvbSkpICogc2NhbGUgKiAwLjY1KSk7XG4gICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmFkZ2VCZy5maWxsU3R5bGUoaXNDb3JyZWN0ID8gMHhmZmZhZjIgOiAweGZmZTRlNCwgMC45NSk7XG4gICAgYmFkZ2VCZy5saW5lU3R5bGUoMiwgaXNDb3JyZWN0ID8gMHgzYzJmNDIgOiAweGRjMjYyNiwgMSk7XG4gICAgYmFkZ2VCZy5maWxsUm91bmRlZFJlY3QoLTIxLCBiYWRnZVkgLSAxMywgNDIsIDI0LCA4KTtcbiAgICBiYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yMSwgYmFkZ2VZIC0gMTMsIDQyLCAyNCwgOCk7XG5cbiAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgYmFkZ2VZIC0gMSwgaXNDb3JyZWN0ID8gZWwuc3ltYm9sIDogYFx1MjZBMCR7ZWwuc3ltYm9sfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogaXNDb3JyZWN0ID8gJyMzYzJmNDInIDogJyNiOTFjMWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbc3ByaXRlLCBiYWRnZUJnLCBiYWRnZVRleHRdKTtcbiAgICB0aGlzLmJ1aWxkaW5nc0NvbnRhaW5lci5hZGQoY29udGFpbmVyKTtcblxuICAgIGxldCBmYXVsdHlUd2VlbjogUGhhc2VyLlR3ZWVucy5Ud2VlbiB8IHVuZGVmaW5lZDtcbiAgICBpZiAoIWlzQ29ycmVjdCkge1xuICAgICAgZmF1bHR5VHdlZW4gPSB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcHJpdGUsXG4gICAgICAgIGFuZ2xlOiB7IGZyb206IC00LCB0bzogNCB9LFxuICAgICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChhbmltYXRlQmxvb20pIHtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZShzY2FsZSAqIDAuMik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcHJpdGUsXG4gICAgICAgIHNjYWxlWDogc2NhbGUsXG4gICAgICAgIHNjYWxlWTogc2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZGluZ1Zpc3VhbHMuc2V0KGtleSwge1xuICAgICAgY29udGFpbmVyLFxuICAgICAgc3ByaXRlLFxuICAgICAgYmFkZ2VCZyxcbiAgICAgIGJhZGdlVGV4dCxcbiAgICAgIGF1cmFSaW5nLFxuICAgICAgZmF1bHR5VHdlZW4sXG4gICAgICBwbGFjZWQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZVBsYWNlZFRpbGUoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBsYWNlZE1hcC5kZWxldGUoa2V5KTtcbiAgICBjb25zdCB2aXMgPSB0aGlzLmJ1aWxkaW5nVmlzdWFscy5nZXQoa2V5KTtcbiAgICBpZiAodmlzKSB7XG4gICAgICB2aXMuZmF1bHR5VHdlZW4/LnN0b3AoKTtcbiAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICAgIHRoaXMuYnVpbGRpbmdWaXN1YWxzLmRlbGV0ZShrZXkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZEFkamFjZW50QWxrYWxpSGFsb2dlbihlbDogRWxlbWVudERhdGEsIGdyb3VwOiBudW1iZXIsIHBlcmlvZDogbnVtYmVyKTogUGxhY2VkVGlsZSB8IG51bGwge1xuICAgIGlmIChlbC5mYW1pbHkgIT09ICdhbGthbGknICYmIGVsLmZhbWlseSAhPT0gJ2hhbG9nZW4nKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCB0YXJnZXRGYW0gPSBlbC5mYW1pbHkgPT09ICdhbGthbGknID8gJ2hhbG9nZW4nIDogJ2Fsa2FsaSc7XG4gICAgY29uc3QgZGlycyA9IFtcbiAgICAgIFsxLCAwXSxcbiAgICAgIFstMSwgMF0sXG4gICAgICBbMCwgMV0sXG4gICAgICBbMCwgLTFdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbZGcsIGRwXSBvZiBkaXJzKSB7XG4gICAgICBjb25zdCBuZWlnaGJvciA9IHRoaXMucGxhY2VkTWFwLmdldChgJHtncm91cCArIGRnfSwke3BlcmlvZCArIGRwfWApO1xuICAgICAgaWYgKG5laWdoYm9yICYmIG5laWdoYm9yLmVsZW1lbnQuZmFtaWx5ID09PSB0YXJnZXRGYW0pIHtcbiAgICAgICAgcmV0dXJuIG5laWdoYm9yO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tJb25pY1BhaXJTeW5lcmd5KGVsOiBFbGVtZW50RGF0YSk6IGJvb2xlYW4ge1xuICAgIGlmIChlbC5mYW1pbHkgIT09ICdhbGthbGknICYmIGVsLmZhbWlseSAhPT0gJ2hhbG9nZW4nKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcGFydG5lckdyb3VwID0gZWwuZmFtaWx5ID09PSAnYWxrYWxpJyA/IDE3IDogMTtcbiAgICBjb25zdCBwYXJ0bmVyID0gdGhpcy5wbGFjZWRNYXAuZ2V0KGAke3BhcnRuZXJHcm91cH0sJHtlbC5wZXJpb2R9YCk7XG4gICAgcmV0dXJuIEJvb2xlYW4ocGFydG5lciAmJiBwYXJ0bmVyLmlzQ29ycmVjdCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQmxvb21QYXJ0aWNsZXMoZ3JvdXA6IG51bWJlciwgcGVyaW9kOiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuY2VsbFRvSXNvKGdyb3VwLCBwZXJpb2QpO1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbY29sb3IsIDB4ZmZkMTY2LCAweGZmOGZhYiwgMHg4MGVkOTksIDB4OTBkYmY0XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gMTYgKyBNYXRoLnJhbmRvbSgpICogMC4yNTtcbiAgICAgIGNvbnN0IGRpc3QgPSAyNiArIE1hdGgucmFuZG9tKCkgKiAzNDtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoeCwgeSAtIDE0LCA0ICsgTWF0aC5yYW5kb20oKSAqIDMsIHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSlcbiAgICAgICAgLnNldERlcHRoKDU1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICB5OiB5IC0gMjQgKyBNYXRoLnNpbihhbmcpICogKGRpc3QgKiAwLjU1KSAtIDE4LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDU2MCArIE1hdGgucmFuZG9tKCkgKiAxODAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZG90LmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya0V4cGxvc2lvbihnMTogbnVtYmVyLCBwMTogbnVtYmVyLCBnMjogbnVtYmVyLCBwMjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuY2VsbFRvSXNvKGcxLCBwMSk7XG4gICAgY29uc3QgYiA9IHRoaXMuY2VsbFRvSXNvKGcyLCBwMik7XG4gICAgY29uc3QgbXggPSAoYS54ICsgYi54KSAvIDI7XG4gICAgY29uc3QgbXkgPSAoYS55ICsgYi55KSAvIDIgLSAyMjtcblxuICAgIHRoaXMuZHJhd0xpZ2h0bmluZ0JvbHQoYS54LCBhLnkgLSAyMCwgYi54LCBiLnkgLSAyMCwgMHhmZmUwNjYsIDUwMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBkaXN0ID0gMjIgKyBNYXRoLnJhbmRvbSgpICogNDQ7XG4gICAgICBjb25zdCBzcGFyayA9IHRoaXMuYWRkXG4gICAgICAgIC5zdGFyKG14LCBteSwgNCwgMiwgNiwgaSAlIDIgPT09IDAgPyAweGZmZTA2NiA6IDB4ZmY2YjZiKVxuICAgICAgICAuc2V0RGVwdGgoNTgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3BhcmssXG4gICAgICAgIHg6IG14ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgIHk6IG15ICsgTWF0aC5zaW4oYW5nKSAqIGRpc3QgLSAxNCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGFuZ2xlOiAxODAsXG4gICAgICAgIGR1cmF0aW9uOiA0NjAgKyBNYXRoLnJhbmRvbSgpICogMjAwLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzcGFyay5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW9uaWNBcmMocGVyaW9kOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5jZWxsVG9Jc28oMSwgcGVyaW9kKTtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuY2VsbFRvSXNvKDE3LCBwZXJpb2QpO1xuICAgIHRoaXMuZHJhd0xpZ2h0bmluZ0JvbHQobGVmdC54LCBsZWZ0LnkgLSAzMiwgcmlnaHQueCwgcmlnaHQueSAtIDMyLCAweDcyZWZkZCwgNzUwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpZ2h0bmluZ0JvbHQoXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGR1cmF0aW9uTXM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1Nik7XG4gICAgZy5saW5lU3R5bGUoNCwgY29sb3IsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeDEsIHkxKTtcbiAgICBjb25zdCBzdGVwcyA9IDg7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgcHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoeDEsIHgyLCB0KSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwO1xuICAgICAgY29uc3QgcHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoeTEsIHkyLCB0KSAtIE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIDQwICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTg7XG4gICAgICBnLmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBnLmxpbmVUbyh4MiwgeTIpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBnLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogZHVyYXRpb25NcyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGcuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dChncm91cDogbnVtYmVyLCBwZXJpb2Q6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmNlbGxUb0lzbyhncm91cCwgcGVyaW9kKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSAtIDU1LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg2NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSAxMDgsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBydW5SYWRpb2FjdGl2ZUF1ZGl0KCk6IHZvaWQge1xuICAgIGNvbnN0IGZhdWx0eVRpbGVzID0gQXJyYXkuZnJvbSh0aGlzLnBsYWNlZE1hcC52YWx1ZXMoKSkuZmlsdGVyKChwKSA9PiAhcC5pc0NvcnJlY3QpO1xuICAgIGNvbnN0IGZhdWx0eUNvdW50ID0gZmF1bHR5VGlsZXMubGVuZ3RoO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2F1ZGl0JywgMC43Mik7XG5cbiAgICAvLyBTY3VycnkgdGhlIFJhZGlvYWN0aXZlIEluc3BlY3RvciBhY3Jvc3MgdGhlIFBlcmlvZGljIENpdHkhXG4gICAgY29uc3QgbWF4UCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCkubWF4UGVyaW9kO1xuICAgIGNvbnN0IHN0YXJ0UG9zID0gdGhpcy5jZWxsVG9Jc28oMSwgTWF0aC5jZWlsKG1heFAgLyAyKSk7XG4gICAgY29uc3QgZW5kUG9zID0gdGhpcy5jZWxsVG9Jc28oMTgsIE1hdGguY2VpbChtYXhQIC8gMikpO1xuICAgIHRoaXMuaW5zcGVjdG9yU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oc3RhcnRQb3MueCAtIDgwLCBzdGFydFBvcy55KVxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5wbGF5KCdpbnNwZWN0b3Jfc2N1cnJ5Jyk7XG4gICAgdGhpcy5pbnNwZWN0b3JCdWJibGVcbiAgICAgIC5zZXRUZXh0KGZhdWx0eUNvdW50ID4gMCA/IGBcdTI2MjJcdUZFMEYgJHtmYXVsdHlDb3VudH0gRkFVTFRZIWAgOiAnXHUyNzA1IENMRUFOIENJVFkhJylcbiAgICAgIC5zZXRQb3NpdGlvbihzdGFydFBvcy54IC0gODAsIHN0YXJ0UG9zLnkgLSA2NClcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy5hdWRpdE1hcmNoQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogW3RoaXMuaW5zcGVjdG9yU3ByaXRlLCB0aGlzLmluc3BlY3RvckJ1YmJsZV0sXG4gICAgICB4OiBlbmRQb3MueCArIDgwLFxuICAgICAgeTogYCs9JHtlbmRQb3MueSAtIHN0YXJ0UG9zLnl9YCxcbiAgICAgIGR1cmF0aW9uOiAyODAwLFxuICAgICAgZWFzZTogJ0xpbmVhcicsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaW5zcGVjdG9yU3ByaXRlLnNldFZpc2libGUoZmFsc2UpLnN0b3AoKTtcbiAgICAgICAgdGhpcy5pbnNwZWN0b3JCdWJibGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuYXVkaXRNYXJjaEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIGlmIChmYXVsdHlDb3VudCA9PT0gMCkge1xuICAgICAgY29uc3QgYm9udXMgPSB0aGlzLnVwZ3JhZGVzLmZhc3Rfem9uaW5nID8gOTAgOiA2MDtcbiAgICAgIHRoaXMuY3JlZGl0cyArPSBib251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogYFx1MjcwNSBSYWRpb2FjdGl2ZSBBdWRpdCBQYXNzZWQhIFplcm8gZmF1bHR5IGlzb3RvcGVzICgrJHtib251c30gXHUyNkExIENsZWFuIENpdHkgQm9udXMhKWAsXG4gICAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnYXJjaGl0ZWN0OnNheScsICdCcmF2byEgVGhlIEluc3BlY3RvciBmb3VuZCB6ZXJvIHVuc3RhYmxlIGlzb3RvcGVzIScpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQZW5hbHR5IGRvdWJsZXMgZm9yIGV2ZXJ5IGZhdWx0eSBpc290b3BlIGN1cnJlbnRseSBvbiB0aGUgZ3JpZCFcbiAgICAgIGNvbnN0IHJhd1BlbmFsdHkgPSAyNSAqIE1hdGgucG93KDIsIE1hdGgubWluKGZhdWx0eUNvdW50LCA1KSk7XG4gICAgICBjb25zdCBwZW5hbHR5ID0gdGhpcy51cGdyYWRlcy5zdGFiaWxpemVyID8gTWF0aC5yb3VuZChyYXdQZW5hbHR5IC8gMikgOiByYXdQZW5hbHR5O1xuICAgICAgdGhpcy5jcmVkaXRzID0gTWF0aC5tYXgoMCwgdGhpcy5jcmVkaXRzIC0gcGVuYWx0eSk7XG5cbiAgICAgIC8vIEZsYXNoIGZhdWx0eSB0aWxlc1xuICAgICAgZmF1bHR5VGlsZXMuZm9yRWFjaCgoZnQpID0+IHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChmdC5wbGFjZWRHcm91cCwgZnQucGxhY2VkUGVyaW9kLCBgXHUyNjIyXHVGRTBGIERPVUJMRUQgRklORSFgLCAnI2I5MWMxYycpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgICB0ZXh0OiBgXHUyNjIyXHVGRTBGIEF1ZGl0IEZpbmUhICR7ZmF1bHR5Q291bnR9IGZhdWx0eSBpc290b3BlJHtmYXVsdHlDb3VudCA+IDEgPyAncycgOiAnJ30gZG91YmxlZCBwZW5hbHRpZXMgKC0ke3BlbmFsdHl9IFx1MjZBMSkhYCxcbiAgICAgICAgdG9uZTogJ2RhbmdlcicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoXG4gICAgICAgICdhcmNoaXRlY3Q6c2F5JyxcbiAgICAgICAgYFlpa2VzISBDbGljayBhbnkgd29iYmxpbmcgXHUyNkEwIGJ1aWxkaW5nIHRvIHJlbG9jYXRlIGl0IGJlZm9yZSB0aGUgbmV4dCBBdWRpdCFgXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrTGV2ZWxDb21wbGV0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgY29ycmVjdFRhcmdldHMgPSBBcnJheS5mcm9tKHRoaXMucGxhY2VkTWFwLnZhbHVlcygpKS5maWx0ZXIoXG4gICAgICAocCkgPT4gIXAuaXNBbmNob3IgJiYgcC5pc0NvcnJlY3RcbiAgICApLmxlbmd0aDtcblxuICAgIGlmIChjb3JyZWN0VGFyZ2V0cyA+PSBsdmwucmVzaWRlbnRzLmxlbmd0aCAmJiB0aGlzLnF1ZXVlLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndmljdG9yeScsIDAuNzgpO1xuICAgICAgdGhpcy5jcmVkaXRzICs9IDEyMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy5zY3JlZW4gPSB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCA/ICdsZXZlbF9jb21wbGV0ZScgOiAndmljdG9yeSc7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdFNlYztcblxuICAgIC8vIEdlbnRsZSBsaXZlIGRpb3JhbWEgc3dheSBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgLy8gS2V5Ym9hcmQgJiBoYXJkd2FyZSBnYW1lcGFkIHBhbm5pbmdcbiAgICBjb25zdCBwYW5TcGVlZCA9IDM2MCAvIHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgbGV0IHZ4ID0gMDtcbiAgICBsZXQgdnkgPSAwO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMud2FzZD8uQS5pc0Rvd24pIHZ4IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMud2FzZD8uRC5pc0Rvd24pIHZ4ICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMud2FzZD8uVy5pc0Rvd24pIHZ5IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy53YXNkPy5TLmlzRG93bikgdnkgKz0gMTtcblxuICAgIC8vIFBvbGwgaGFyZHdhcmUgZ2FtZXBhZCBpZiBjb25uZWN0ZWRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdKSA+IDAuMjUpIHZ4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdKSA+IDAuMjUpIHZ5ICs9IHBhZC5heGVzWzFdO1xuICAgIH1cblxuICAgIGlmICh2eCAhPT0gMCB8fCB2eSAhPT0gMCkge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCArPSB2eCAqIHBhblNwZWVkICogZHRTZWM7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZICs9IHZ5ICogcGFuU3BlZWQgKiBkdFNlYztcbiAgICB9XG5cbiAgICAvLyBDb3VudGRvd24gUmFkaW9hY3RpdmUgSW5zcGVjdG9yIEF1ZGl0IHRpbWVyXG4gICAgaWYgKCF0aGlzLmF1ZGl0TWFyY2hBY3RpdmUpIHtcbiAgICAgIHRoaXMuYXVkaXRUaW1lciAtPSBkdFNlYztcbiAgICAgIGlmICh0aGlzLmF1ZGl0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmF1ZGl0VGltZXIgPSB0aGlzLmF1ZGl0SW50ZXJ2YWw7XG4gICAgICAgIHRoaXMucnVuUmFkaW9hY3RpdmVBdWRpdCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHRTZWMpO1xuICAgIC8vIEVtaXQgbGlnaHR3ZWlnaHQgdGltZXIgdGljayB0byBIVURcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnaHVkOnRpY2snLCB7XG4gICAgICAgIGF1ZGl0VGltZXI6IHRoaXMuYXVkaXRUaW1lcixcbiAgICAgICAgYXVkaXRJbnRlcnZhbDogdGhpcy5hdWRpdEludGVydmFsLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGxldCBwbGFjZWRDb3JyZWN0ID0gMDtcbiAgICBsZXQgZmF1bHR5Q291bnQgPSAwO1xuICAgIHRoaXMucGxhY2VkTWFwLmZvckVhY2goKHApID0+IHtcbiAgICAgIGlmICghcC5pc0FuY2hvciAmJiBwLmlzQ29ycmVjdCkgcGxhY2VkQ29ycmVjdCsrO1xuICAgICAgaWYgKCFwLmlzQ29ycmVjdCkgZmF1bHR5Q291bnQrKztcbiAgICB9KTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxOYW1lOiBsdmwubmFtZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgY3JlZGl0czogdGhpcy5jcmVkaXRzLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBwbGFjZWRDb3JyZWN0LFxuICAgICAgdG90YWxUYXJnZXRzOiBsdmwucmVzaWRlbnRzLmxlbmd0aCxcbiAgICAgIGZhdWx0eUNvdW50LFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGF1ZGl0VGltZXI6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLmF1ZGl0VGltZXIpKSxcbiAgICAgIGF1ZGl0SW50ZXJ2YWw6IHRoaXMuYXVkaXRJbnRlcnZhbCxcbiAgICAgIHNlbGVjdGVkQXRvbWljTnVtYmVyOiB0aGlzLnNlbGVjdGVkQXRvbWljTnVtYmVyLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jYW1lcmFzPy5tYWluPy5zY3JvbGxYID8/IDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuY2FtZXJhcz8ubWFpbj8uc2Nyb2xsWSA/PyAwKSxcbiAgICAgICAgaG92ZXJlZEdyb3VwOiB0aGlzLmhvdmVyZWRDZWxsPy5ncm91cCA/PyBudWxsLFxuICAgICAgICBob3ZlcmVkUGVyaW9kOiB0aGlzLmhvdmVyZWRDZWxsPy5wZXJpb2QgPz8gbnVsbCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3N0YXRlOmNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRWxlbWVudERhdGEsIEZhbWlseUlkLCBMZXZlbENvbmZpZywgVXBncmFkZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEZhbWlseVN0eWxlIHtcbiAgaWQ6IEZhbWlseUlkO1xuICBsYWJlbDogc3RyaW5nO1xuICBzaG9ydExhYmVsOiBzdHJpbmc7XG4gIHNwcml0ZUtleTogc3RyaW5nO1xuICAvKiogV2lkdGggb2YgdGhlIGlzb21ldHJpYyBzaWRld2FsayBkaWFtb25kIGluIHRoZSAyNTZ4MjU2IHNwcml0ZSBQTkcgKi9cbiAgc3ByaXRlQmFzZVdpZHRoOiBudW1iZXI7XG4gIC8qKiBZIGNvb3JkaW5hdGUgb2YgdGhlIGJvdHRvbSB0aXAgb2YgdGhlIGRpYW1vbmQgYmFzZSBpbiB0aGUgMjU2eDI1NiBQTkcgKi9cbiAgc3ByaXRlQmFzZUJvdHRvbTogbnVtYmVyO1xuICB0aWxlRmlsbDogbnVtYmVyO1xuICB0aWxlU3Ryb2tlOiBudW1iZXI7XG4gIGhleENvbG9yOiBzdHJpbmc7XG4gIGJ1aWxkaW5nRGVzYzogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgRkFNSUxZX01FVEE6IFJlY29yZDxGYW1pbHlJZCwgRmFtaWx5U3R5bGU+ID0ge1xuICBhbGthbGk6IHtcbiAgICBpZDogJ2Fsa2FsaScsXG4gICAgbGFiZWw6ICdBbGthbGkgTWV0YWxzJyxcbiAgICBzaG9ydExhYmVsOiAnQWxrYWxpJyxcbiAgICBzcHJpdGVLZXk6ICdibGRnX2Fsa2FsaScsXG4gICAgc3ByaXRlQmFzZVdpZHRoOiAxNjIsXG4gICAgc3ByaXRlQmFzZUJvdHRvbTogMjUxLFxuICAgIHRpbGVGaWxsOiAweGZmZDVjYyxcbiAgICB0aWxlU3Ryb2tlOiAweGU2N2U2ZSxcbiAgICBoZXhDb2xvcjogJyNmZjdlNmInLFxuICAgIGJ1aWxkaW5nRGVzYzogJ05lb24tY29yYWwgc3BhcmsgdG93ZXJzIChHcm91cCAxLCAxIHZhbGVuY2UgZVx1MjA3QiknLFxuICB9LFxuICBhbGthbGluZV9lYXJ0aDoge1xuICAgIGlkOiAnYWxrYWxpbmVfZWFydGgnLFxuICAgIGxhYmVsOiAnQWxrYWxpbmUgRWFydGggTWV0YWxzJyxcbiAgICBzaG9ydExhYmVsOiAnQWxrLiBFYXJ0aCcsXG4gICAgc3ByaXRlS2V5OiAnYmxkZ19hbGthbGluZV9lYXJ0aCcsXG4gICAgc3ByaXRlQmFzZVdpZHRoOiAyNDQsXG4gICAgc3ByaXRlQmFzZUJvdHRvbTogMjUxLFxuICAgIHRpbGVGaWxsOiAweGZmZTVjMixcbiAgICB0aWxlU3Ryb2tlOiAweGQ5OGY0NSxcbiAgICBoZXhDb2xvcjogJyNmNGEyNTknLFxuICAgIGJ1aWxkaW5nRGVzYzogJ0FtYmVyIHRlcnJhY2VkIGFwYXJ0bWVudHMgKEdyb3VwIDIsIDIgdmFsZW5jZSBlXHUyMDdCKScsXG4gIH0sXG4gIHRyYW5zaXRpb246IHtcbiAgICBpZDogJ3RyYW5zaXRpb24nLFxuICAgIGxhYmVsOiAnVHJhbnNpdGlvbiBNZXRhbHMnLFxuICAgIHNob3J0TGFiZWw6ICdUcmFuc2l0aW9uJyxcbiAgICBzcHJpdGVLZXk6ICdibGRnX3RyYW5zaXRpb24nLFxuICAgIHNwcml0ZUJhc2VXaWR0aDogMjQ2LFxuICAgIHNwcml0ZUJhc2VCb3R0b206IDI1MCxcbiAgICB0aWxlRmlsbDogMHhjYmVhZTYsXG4gICAgdGlsZVN0cm9rZTogMHg0Yjk5OTAsXG4gICAgaGV4Q29sb3I6ICcjNGVhODllJyxcbiAgICBidWlsZGluZ0Rlc2M6ICdNaW50LXRlYWwgZG9tZWQgbG9mdHMgKEdyb3VwcyAzXHUyMDEzMTIsIGQtYmxvY2spJyxcbiAgfSxcbiAgbm9ubWV0YWw6IHtcbiAgICBpZDogJ25vbm1ldGFsJyxcbiAgICBsYWJlbDogJ05vbm1ldGFscyAmIE1ldGFsbG9pZHMnLFxuICAgIHNob3J0TGFiZWw6ICdNYWluIEJsb2NrJyxcbiAgICBzcHJpdGVLZXk6ICdibGRnX25vbm1ldGFsJyxcbiAgICBzcHJpdGVCYXNlV2lkdGg6IDIyMixcbiAgICBzcHJpdGVCYXNlQm90dG9tOiAyNTIsXG4gICAgdGlsZUZpbGw6IDB4ZTFkYWY1LFxuICAgIHRpbGVTdHJva2U6IDB4ODU3NGI1LFxuICAgIGhleENvbG9yOiAnIzliODljOScsXG4gICAgYnVpbGRpbmdEZXNjOiAnTGF2ZW5kZXIgJiBzYWdlIHRvd25ob3VzZXMgKEdyb3VwcyAxM1x1MjAxMzE2ICYgSCknLFxuICB9LFxuICBoYWxvZ2VuOiB7XG4gICAgaWQ6ICdoYWxvZ2VuJyxcbiAgICBsYWJlbDogJ0hhbG9nZW5zJyxcbiAgICBzaG9ydExhYmVsOiAnSGFsb2dlbnMnLFxuICAgIHNwcml0ZUtleTogJ2JsZGdfaGFsb2dlbicsXG4gICAgc3ByaXRlQmFzZVdpZHRoOiAyNDYsXG4gICAgc3ByaXRlQmFzZUJvdHRvbTogMjUwLFxuICAgIHRpbGVGaWxsOiAweGRjZDZmZixcbiAgICB0aWxlU3Ryb2tlOiAweDZmNWZkNixcbiAgICBoZXhDb2xvcjogJyM3YjZiZTAnLFxuICAgIGJ1aWxkaW5nRGVzYzogJ1Zpb2xldCByZWFjdGl2ZSBsYWJzIChHcm91cCAxNywgNyB2YWxlbmNlIGVcdTIwN0IpJyxcbiAgfSxcbiAgbm9ibGU6IHtcbiAgICBpZDogJ25vYmxlJyxcbiAgICBsYWJlbDogJ05vYmxlIEdhc2VzJyxcbiAgICBzaG9ydExhYmVsOiAnTm9ibGUgR2FzJyxcbiAgICBzcHJpdGVLZXk6ICdibGRnX25vYmxlJyxcbiAgICBzcHJpdGVCYXNlV2lkdGg6IDIzMCxcbiAgICBzcHJpdGVCYXNlQm90dG9tOiAyNTEsXG4gICAgdGlsZUZpbGw6IDB4ZDllZmZjLFxuICAgIHRpbGVTdHJva2U6IDB4NWNhNGQ2LFxuICAgIGhleENvbG9yOiAnIzdjYmJlOCcsXG4gICAgYnVpbGRpbmdEZXNjOiAnU2VyZW5lIGljZS1ibHVlIHplbiBwYWdvZGFzIChHcm91cCAxOCwgZnVsbCBzaGVsbCknLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBVcGdyYWRlRGVmIHtcbiAgaWQ6IFVwZ3JhZGVJZDtcbiAgbmFtZTogc3RyaW5nO1xuICBjb3N0OiBudW1iZXI7XG4gIGRlc2NyaXB0aW9uOiBzdHJpbmc7XG4gIGljb246IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFVQR1JBREVTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3NjYW5uZXInLFxuICAgIG5hbWU6ICdWYWxlbmNlIFNjYW5uZXInLFxuICAgIGNvc3Q6IDEyMCxcbiAgICBpY29uOiAnXHVEODNEXHVEQ0UxJyxcbiAgICBkZXNjcmlwdGlvbjogJ0hpZ2hsaWdodHMgdGhlIGV4YWN0IHRhcmdldCBHcm91cCBuZWlnaGJvcmhvb2QgY29sdW1uIGZvciB5b3VyIHNlbGVjdGVkIHJlc2lkZW50LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0YWJpbGl6ZXInLFxuICAgIG5hbWU6ICdJc290b3BlIFN0YWJpbGl6ZXInLFxuICAgIGNvc3Q6IDE1MCxcbiAgICBpY29uOiAnXHVEODNEXHVERUUxXHVGRTBGJyxcbiAgICBkZXNjcmlwdGlvbjogJ0hhbHZlcyBhbGwgem9uaW5nICYgUmFkaW9hY3RpdmUgSW5zcGVjdG9yIHBlbmFsdGllcyBhbmQgc2xvd3MgYXVkaXQgdGltZXJzIGJ5IDM1JS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmYXN0X3pvbmluZycsXG4gICAgbmFtZTogJ0Zhc3QgWm9uaW5nIFBlcm1pdCcsXG4gICAgY29zdDogMTgwLFxuICAgIGljb246ICdcdTI2QTEnLFxuICAgIGRlc2NyaXB0aW9uOiAnRWFybnMgKzUwJSBDaGVtaWNhbCBFbmVyZ3kgQ3JlZGl0cyBvbiBldmVyeSBjb3JyZWN0IHBsYWNlbWVudCBhbmQgY2xlYW4gYXVkaXQuJyxcbiAgfSxcbl07XG5cbi8qKiBBdXRoZW50aWMgUGVyaW9kaWMgVGFibGUgY2VsbCBsYXlvdXQgKEdyb3VwcyAxLi4xOCwgUGVyaW9kcyAxLi43KSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzVmFsaWRQZXJpb2RpY0NlbGwoZ3JvdXA6IG51bWJlciwgcGVyaW9kOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKGdyb3VwIDwgMSB8fCBncm91cCA+IDE4IHx8IHBlcmlvZCA8IDEgfHwgcGVyaW9kID4gNykgcmV0dXJuIGZhbHNlO1xuICBpZiAocGVyaW9kID09PSAxKSByZXR1cm4gZ3JvdXAgPT09IDEgfHwgZ3JvdXAgPT09IDE4O1xuICBpZiAocGVyaW9kID09PSAyIHx8IHBlcmlvZCA9PT0gMykgcmV0dXJuIGdyb3VwIDw9IDIgfHwgZ3JvdXAgPj0gMTM7XG4gIHJldHVybiB0cnVlO1xufVxuXG4vKiogRGV0ZXJtaW5lIHRoZSBuZWlnaGJvcmhvb2QgZmFtaWx5IGNvbG9yL3N0eWxlIGZvciBhIGdpdmVuIGNlbGwgKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRDZWxsRmFtaWx5KGdyb3VwOiBudW1iZXIsIHBlcmlvZDogbnVtYmVyKTogRmFtaWx5SWQge1xuICBpZiAoZ3JvdXAgPT09IDEgJiYgcGVyaW9kID09PSAxKSByZXR1cm4gJ25vbm1ldGFsJzsgLy8gSHlkcm9nZW5cbiAgaWYgKGdyb3VwID09PSAxKSByZXR1cm4gJ2Fsa2FsaSc7XG4gIGlmIChncm91cCA9PT0gMikgcmV0dXJuICdhbGthbGluZV9lYXJ0aCc7XG4gIGlmIChncm91cCA+PSAzICYmIGdyb3VwIDw9IDEyKSByZXR1cm4gJ3RyYW5zaXRpb24nO1xuICBpZiAoZ3JvdXAgPT09IDE3KSByZXR1cm4gJ2hhbG9nZW4nO1xuICBpZiAoZ3JvdXAgPT09IDE4KSByZXR1cm4gJ25vYmxlJztcbiAgcmV0dXJuICdub25tZXRhbCc7XG59XG5cbmV4cG9ydCBjb25zdCBFTEVNRU5UUzogRWxlbWVudERhdGFbXSA9IFtcbiAgLy8gUGVyaW9kIDFcbiAge1xuICAgIGF0b21pY051bWJlcjogMSwgc3ltYm9sOiAnSCcsIG5hbWU6ICdIeWRyb2dlbicsIGdyb3VwOiAxLCBwZXJpb2Q6IDEsIGZhbWlseTogJ25vbm1ldGFsJyxcbiAgICB2YWxlbmNlOiAnMSB2YWxlbmNlIGVcdTIwN0InLCB3YXRlclJlYWN0aXZpdHk6ICdGbGFtbWFibGUgZ2FzJywgY29uZHVjdGl2aXR5OiAnUG9vcicsIGx1c3RlcjogJ05vbm1ldGFsbGljJywgc3RhdGU6ICdHYXMnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdIeWRyb2dlbiBzaXRzIGF0b3AgR3JvdXAgMSBvbiBQZXJpb2QgMSBcdTIwMTQgbGlnaHRlc3QgcmVzaWRlbnQgaW4gdG93biEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAyLCBzeW1ib2w6ICdIZScsIG5hbWU6ICdIZWxpdW0nLCBncm91cDogMTgsIHBlcmlvZDogMSwgZmFtaWx5OiAnbm9ibGUnLFxuICAgIHZhbGVuY2U6ICcyIGVcdTIwN0IgKGZ1bGwgc2hlbGwpJywgd2F0ZXJSZWFjdGl2aXR5OiAnSW5lcnQgLyBub25lJywgY29uZHVjdGl2aXR5OiAnUG9vcicsIGx1c3RlcjogJ05vbm1ldGFsbGljJywgc3RhdGU6ICdHYXMnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdTZXJlbmUgSGVsaXVtIGxvdmVzIHRoZSBxdWlldCBmYXItcmlnaHQgcGFnb2RhIG9uIEZsb29yIDEuJyxcbiAgfSxcbiAgLy8gUGVyaW9kIDJcbiAge1xuICAgIGF0b21pY051bWJlcjogMywgc3ltYm9sOiAnTGknLCBuYW1lOiAnTGl0aGl1bScsIGdyb3VwOiAxLCBwZXJpb2Q6IDIsIGZhbWlseTogJ2Fsa2FsaScsXG4gICAgdmFsZW5jZTogJzEgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnRml6emVzIHZpZ29yb3VzbHknLCBjb25kdWN0aXZpdHk6ICdIaWdoJywgbHVzdGVyOiAnU2lsdmVyeSBtZXRhbGxpYycsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdBbiBlbmVyZ2V0aWMgQWxrYWxpIE1ldGFsIG9uIEZsb29yIDIgXHUyMDE0IGtlZXAgaXQgb24gdGhlIGZhciBsZWZ0IScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDQsIHN5bWJvbDogJ0JlJywgbmFtZTogJ0JlcnlsbGl1bScsIGdyb3VwOiAyLCBwZXJpb2Q6IDIsIGZhbWlseTogJ2Fsa2FsaW5lX2VhcnRoJyxcbiAgICB2YWxlbmNlOiAnMiB2YWxlbmNlIGVcdTIwN0InLCB3YXRlclJlYWN0aXZpdHk6ICdWZXJ5IGxvdycsIGNvbmR1Y3Rpdml0eTogJ0hpZ2gnLCBsdXN0ZXI6ICdTdGVlbC1ncmF5IG1ldGFsbGljJywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ0Fsa2FsaW5lIEVhcnRoIHJlc2lkZW50IHdpdGggMiB2YWxlbmNlIGVsZWN0cm9ucyBvbiBQZXJpb2QgMi4nLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiA2LCBzeW1ib2w6ICdDJywgbmFtZTogJ0NhcmJvbicsIGdyb3VwOiAxNCwgcGVyaW9kOiAyLCBmYW1pbHk6ICdub25tZXRhbCcsXG4gICAgdmFsZW5jZTogJzQgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnVW5yZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ0dyYXBoaXRlIGNvbmR1Y3RzJywgbHVzdGVyOiAnRHVsbCAvIGNyeXN0YWxsaW5lJywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ0NhcmJvbiBhbmNob3JzIEdyb3VwIDE0IHdpdGggNCB2YWxlbmNlIGVsZWN0cm9ucyEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiA3LCBzeW1ib2w6ICdOJywgbmFtZTogJ05pdHJvZ2VuJywgZ3JvdXA6IDE1LCBwZXJpb2Q6IDIsIGZhbWlseTogJ25vbm1ldGFsJyxcbiAgICB2YWxlbmNlOiAnNSB2YWxlbmNlIGVcdTIwN0InLCB3YXRlclJlYWN0aXZpdHk6ICdVbnJlYWN0aXZlJywgY29uZHVjdGl2aXR5OiAnUG9vcicsIGx1c3RlcjogJ05vbm1ldGFsbGljJywgc3RhdGU6ICdHYXMnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICc1IHZhbGVuY2UgZWxlY3Ryb25zIG9uIFBlcmlvZCAyIFx1MjAxNCBjb3p5IEdyb3VwIDE1IHRvd25ob3VzZS4nLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiA4LCBzeW1ib2w6ICdPJywgbmFtZTogJ094eWdlbicsIGdyb3VwOiAxNiwgcGVyaW9kOiAyLCBmYW1pbHk6ICdub25tZXRhbCcsXG4gICAgdmFsZW5jZTogJzYgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnRGlzc29sdmVzIHNsaWdodGx5JywgY29uZHVjdGl2aXR5OiAnUG9vcicsIGx1c3RlcjogJ05vbm1ldGFsbGljJywgc3RhdGU6ICdHYXMnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICc2IHZhbGVuY2UgZWxlY3Ryb25zLCAyIGVsZWN0cm9uIHNoZWxscyBcdTIwMTQgcmlnaHQgaW4gR3JvdXAgMTYsIFBlcmlvZCAyIScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDksIHN5bWJvbDogJ0YnLCBuYW1lOiAnRmx1b3JpbmUnLCBncm91cDogMTcsIHBlcmlvZDogMiwgZmFtaWx5OiAnaGFsb2dlbicsXG4gICAgdmFsZW5jZTogJzcgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnUmVhY3RzIHZpb2xlbnRseScsIGNvbmR1Y3Rpdml0eTogJ1Bvb3InLCBsdXN0ZXI6ICdOb25tZXRhbGxpYycsIHN0YXRlOiAnR2FzJyxcbiAgICBhcmNoaXRlY3ROb3RlOiAnTW9zdCByZWFjdGl2ZSBIYWxvZ2VuISBOZWVkcyBhIEdyb3VwIDE3IGxhYiBvbiBQZXJpb2QgMi4nLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAxMCwgc3ltYm9sOiAnTmUnLCBuYW1lOiAnTmVvbicsIGdyb3VwOiAxOCwgcGVyaW9kOiAyLCBmYW1pbHk6ICdub2JsZScsXG4gICAgdmFsZW5jZTogJzggZVx1MjA3QiAoZnVsbCBvY3RldCknLCB3YXRlclJlYWN0aXZpdHk6ICdJbmVydCAvIG5vbmUnLCBjb25kdWN0aXZpdHk6ICdQb29yJywgbHVzdGVyOiAnTm9ubWV0YWxsaWMnLCBzdGF0ZTogJ0dhcycsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ0NhbG0gTm9ibGUgR2FzIG9uIFBlcmlvZCAyIFx1MjAxNCBnbG93cyBwZWFjZWZ1bGx5IGluIEdyb3VwIDE4LicsXG4gIH0sXG4gIC8vIFBlcmlvZCAzXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDExLCBzeW1ib2w6ICdOYScsIG5hbWU6ICdTb2RpdW0nLCBncm91cDogMSwgcGVyaW9kOiAzLCBmYW1pbHk6ICdhbGthbGknLFxuICAgIHZhbGVuY2U6ICcxIHZhbGVuY2UgZVx1MjA3QicsIHdhdGVyUmVhY3Rpdml0eTogJ1NwYXJrcyAmIGZpenplcyBmYXN0JywgY29uZHVjdGl2aXR5OiAnSGlnaCcsIGx1c3RlcjogJ1NvZnQgc2lsdmVyeScsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdTb2Z0IEFsa2FsaSBNZXRhbCB3aXRoIDMgc2hlbGxzISBQYWlycyBmYW1vdXNseSB3aXRoIENobG9yaW5lLicsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDEyLCBzeW1ib2w6ICdNZycsIG5hbWU6ICdNYWduZXNpdW0nLCBncm91cDogMiwgcGVyaW9kOiAzLCBmYW1pbHk6ICdhbGthbGluZV9lYXJ0aCcsXG4gICAgdmFsZW5jZTogJzIgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnUmVhY3RzIHdpdGggaG90IHdhdGVyJywgY29uZHVjdGl2aXR5OiAnSGlnaCcsIGx1c3RlcjogJ0JyaWdodCBzaWx2ZXJ5Jywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJzIgdmFsZW5jZSBlbGVjdHJvbnMgb24gUGVyaW9kIDMgXHUyMDE0IHN1bm55IEdyb3VwIDIgYXBhcnRtZW50IScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDEzLCBzeW1ib2w6ICdBbCcsIG5hbWU6ICdBbHVtaW51bScsIGdyb3VwOiAxMywgcGVyaW9kOiAzLCBmYW1pbHk6ICdub25tZXRhbCcsXG4gICAgdmFsZW5jZTogJzMgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnT3hpZGUtcHJvdGVjdGVkJywgY29uZHVjdGl2aXR5OiAnVmVyeSBoaWdoJywgbHVzdGVyOiAnU2lsdmVyeSBtZXRhbGxpYycsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICczIHZhbGVuY2UgZWxlY3Ryb25zIG9uIFBlcmlvZCAzIFx1MjAxNCBmaXJzdCBob3VzZSBwYXN0IHRoZSBnYXAgaW4gR3JvdXAgMTMhJyxcbiAgfSxcbiAge1xuICAgIGF0b21pY051bWJlcjogMTQsIHN5bWJvbDogJ1NpJywgbmFtZTogJ1NpbGljb24nLCBncm91cDogMTQsIHBlcmlvZDogMywgZmFtaWx5OiAnbm9ubWV0YWwnLFxuICAgIHZhbGVuY2U6ICc0IHZhbGVuY2UgZVx1MjA3QicsIHdhdGVyUmVhY3Rpdml0eTogJ1VucmVhY3RpdmUnLCBjb25kdWN0aXZpdHk6ICdTZW1pY29uZHVjdG9yJywgbHVzdGVyOiAnQmx1ZS1ncmF5IHNoZWVuJywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ0NsYXNzaWMgbWV0YWxsb2lkIHNlbWljb25kdWN0b3IgcmlnaHQgYmVsb3cgQ2FyYm9uIGluIEdyb3VwIDE0IScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDE3LCBzeW1ib2w6ICdDbCcsIG5hbWU6ICdDaGxvcmluZScsIGdyb3VwOiAxNywgcGVyaW9kOiAzLCBmYW1pbHk6ICdoYWxvZ2VuJyxcbiAgICB2YWxlbmNlOiAnNyB2YWxlbmNlIGVcdTIwN0InLCB3YXRlclJlYWN0aXZpdHk6ICdGb3JtcyBhY2lkaWMgd2F0ZXInLCBjb25kdWN0aXZpdHk6ICdQb29yJywgbHVzdGVyOiAnTm9ubWV0YWxsaWMnLCBzdGF0ZTogJ0dhcycsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJzcgdmFsZW5jZSBlbGVjdHJvbnMsIDMgc2hlbGxzIFx1MjAxNCBHcm91cCAxNyBIYWxvZ2VuIGxhYiEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAxOCwgc3ltYm9sOiAnQXInLCBuYW1lOiAnQXJnb24nLCBncm91cDogMTgsIHBlcmlvZDogMywgZmFtaWx5OiAnbm9ibGUnLFxuICAgIHZhbGVuY2U6ICc4IGVcdTIwN0IgKGZ1bGwgb2N0ZXQpJywgd2F0ZXJSZWFjdGl2aXR5OiAnSW5lcnQgLyBub25lJywgY29uZHVjdGl2aXR5OiAnUG9vcicsIGx1c3RlcjogJ05vbm1ldGFsbGljJywgc3RhdGU6ICdHYXMnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdVbnJlYWN0aXZlIE5vYmxlIEdhcyBvbiBQZXJpb2QgMyBcdTIwMTQgcGVhY2VmdWwgR3JvdXAgMTggcGFnb2RhIScsXG4gIH0sXG4gIC8vIFBlcmlvZCA0XG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDE5LCBzeW1ib2w6ICdLJywgbmFtZTogJ1BvdGFzc2l1bScsIGdyb3VwOiAxLCBwZXJpb2Q6IDQsIGZhbWlseTogJ2Fsa2FsaScsXG4gICAgdmFsZW5jZTogJzEgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnSWduaXRlcyBsaWxhYyBmbGFtZSEnLCBjb25kdWN0aXZpdHk6ICdIaWdoJywgbHVzdGVyOiAnU29mdCBzaWx2ZXJ5Jywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJzQgc2hlbGxzLCAxIHZhbGVuY2UgZWxlY3Ryb24gXHUyMDE0IGZpZXJ5IEFsa2FsaSBNZXRhbCBvbiBQZXJpb2QgNCEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAyMCwgc3ltYm9sOiAnQ2EnLCBuYW1lOiAnQ2FsY2l1bScsIGdyb3VwOiAyLCBwZXJpb2Q6IDQsIGZhbWlseTogJ2Fsa2FsaW5lX2VhcnRoJyxcbiAgICB2YWxlbmNlOiAnMiB2YWxlbmNlIGVcdTIwN0InLCB3YXRlclJlYWN0aXZpdHk6ICdCdWJibGVzIHN0ZWFkaWx5JywgY29uZHVjdGl2aXR5OiAnSGlnaCcsIGx1c3RlcjogJ0R1bGwgc2lsdmVyeScsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdBbGthbGluZSBFYXJ0aCBNZXRhbCBvbiBQZXJpb2QgNCBcdTIwMTQgR3JvdXAgMiB0ZXJyYWNlZCBsb2Z0IScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDIyLCBzeW1ib2w6ICdUaScsIG5hbWU6ICdUaXRhbml1bScsIGdyb3VwOiA0LCBwZXJpb2Q6IDQsIGZhbWlseTogJ3RyYW5zaXRpb24nLFxuICAgIHZhbGVuY2U6ICdkLWJsb2NrICgyXHUyMDEzNCknLCB3YXRlclJlYWN0aXZpdHk6ICdDb3Jyb3Npb24tcmVzaXN0YW50JywgY29uZHVjdGl2aXR5OiAnTW9kZXJhdGUtSGlnaCcsIGx1c3RlcjogJ0JyaWdodCBtZXRhbGxpYycsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdTdHJvbmcgZWFybHkgVHJhbnNpdGlvbiBNZXRhbCBpbiBHcm91cCA0LCBQZXJpb2QgNCEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAyNiwgc3ltYm9sOiAnRmUnLCBuYW1lOiAnSXJvbicsIGdyb3VwOiA4LCBwZXJpb2Q6IDQsIGZhbWlseTogJ3RyYW5zaXRpb24nLFxuICAgIHZhbGVuY2U6ICdkLWJsb2NrICgyLCAzKScsIHdhdGVyUmVhY3Rpdml0eTogJ1J1c3RzIHNsb3dseScsIGNvbmR1Y3Rpdml0eTogJ0hpZ2gnLCBsdXN0ZXI6ICdMdXN0cm91cyBncmF5Jywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ01hZ25ldGljIGluZHVzdHJpYWwgaWNvbiByaWdodCBpbiB0aGUgaGVhcnQgb2YgVHJhbnNpdGlvbiBNZXRhbHMgKEdyb3VwIDgpIScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDI4LCBzeW1ib2w6ICdOaScsIG5hbWU6ICdOaWNrZWwnLCBncm91cDogMTAsIHBlcmlvZDogNCwgZmFtaWx5OiAndHJhbnNpdGlvbicsXG4gICAgdmFsZW5jZTogJ2QtYmxvY2sgKDIpJywgd2F0ZXJSZWFjdGl2aXR5OiAnVW5yZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ0hpZ2gnLCBsdXN0ZXI6ICdTaWx2ZXJ5LWdvbGQgc2hpbmUnLCBzdGF0ZTogJ1NvbGlkJyxcbiAgICBhcmNoaXRlY3ROb3RlOiAnU3R1cmR5IFRyYW5zaXRpb24gTWV0YWwgaW4gR3JvdXAgMTAsIFBlcmlvZCA0IScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDI5LCBzeW1ib2w6ICdDdScsIG5hbWU6ICdDb3BwZXInLCBncm91cDogMTEsIHBlcmlvZDogNCwgZmFtaWx5OiAndHJhbnNpdGlvbicsXG4gICAgdmFsZW5jZTogJ2QtYmxvY2sgKDEsIDIpJywgd2F0ZXJSZWFjdGl2aXR5OiAnVW5yZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ1N1cGVyYiBjb25kdWN0b3InLCBsdXN0ZXI6ICdSZWRkaXNoLW9yYW5nZSBtZXRhbCcsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdUb3AtdGllciBlbGVjdHJpY2FsIGNvbmR1Y3RvciBpbiB0aGUgQ29pbmFnZSBHcm91cCAoR3JvdXAgMTEsIFBlcmlvZCA0KSEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAzMCwgc3ltYm9sOiAnWm4nLCBuYW1lOiAnWmluYycsIGdyb3VwOiAxMiwgcGVyaW9kOiA0LCBmYW1pbHk6ICd0cmFuc2l0aW9uJyxcbiAgICB2YWxlbmNlOiAnZC1ibG9jayAoMiknLCB3YXRlclJlYWN0aXZpdHk6ICdSZWFjdHMgd2l0aCBzdGVhbScsIGNvbmR1Y3Rpdml0eTogJ0hpZ2gnLCBsdXN0ZXI6ICdCbHVpc2gtc2lsdmVyJywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ0ZpbmFsIFRyYW5zaXRpb24gTWV0YWwgY29sdW1uIG9uIFBlcmlvZCA0IFx1MjAxNCBHcm91cCAxMiEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAzMSwgc3ltYm9sOiAnR2EnLCBuYW1lOiAnR2FsbGl1bScsIGdyb3VwOiAxMywgcGVyaW9kOiA0LCBmYW1pbHk6ICdub25tZXRhbCcsXG4gICAgdmFsZW5jZTogJzMgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnVW5yZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ0dvb2QgbWV0YWwnLCBsdXN0ZXI6ICdTaWx2ZXJ5IHNvZnQnLCBzdGF0ZTogJ1NvbGlkJyxcbiAgICBhcmNoaXRlY3ROb3RlOiAnTWVsdHMgaW4geW91ciBoYW5kISAzIHZhbGVuY2UgZWxlY3Ryb25zIGJlbG93IEFsdW1pbnVtIChHcm91cCAxMywgUGVyaW9kIDQpLicsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDMyLCBzeW1ib2w6ICdHZScsIG5hbWU6ICdHZXJtYW5pdW0nLCBncm91cDogMTQsIHBlcmlvZDogNCwgZmFtaWx5OiAnbm9ubWV0YWwnLFxuICAgIHZhbGVuY2U6ICc0IHZhbGVuY2UgZVx1MjA3QicsIHdhdGVyUmVhY3Rpdml0eTogJ1VucmVhY3RpdmUnLCBjb25kdWN0aXZpdHk6ICdTZW1pY29uZHVjdG9yJywgbHVzdGVyOiAnR3JheS13aGl0ZSBtZXRhbGxpYycsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdTZW1pY29uZHVjdG9yIG1ldGFsbG9pZCByaWdodCBiZWxvdyBTaWxpY29uIGluIEdyb3VwIDE0LCBQZXJpb2QgNCEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAzNSwgc3ltYm9sOiAnQnInLCBuYW1lOiAnQnJvbWluZScsIGdyb3VwOiAxNywgcGVyaW9kOiA0LCBmYW1pbHk6ICdoYWxvZ2VuJyxcbiAgICB2YWxlbmNlOiAnNyB2YWxlbmNlIGVcdTIwN0InLCB3YXRlclJlYWN0aXZpdHk6ICdEaXNzb2x2ZXMgLyByZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ1Bvb3InLCBsdXN0ZXI6ICdOb25tZXRhbGxpYycsIHN0YXRlOiAnTGlxdWlkJyxcbiAgICBhcmNoaXRlY3ROb3RlOiAnVGhlIG9ubHkgbGlxdWlkIG5vbm1ldGFsIGF0IHJvb20gdGVtcCEgR3JvdXAgMTcgSGFsb2dlbiBvbiBQZXJpb2QgNC4nLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAzNiwgc3ltYm9sOiAnS3InLCBuYW1lOiAnS3J5cHRvbicsIGdyb3VwOiAxOCwgcGVyaW9kOiA0LCBmYW1pbHk6ICdub2JsZScsXG4gICAgdmFsZW5jZTogJzggZVx1MjA3QiAoZnVsbCBvY3RldCknLCB3YXRlclJlYWN0aXZpdHk6ICdJbmVydCAvIG5vbmUnLCBjb25kdWN0aXZpdHk6ICdQb29yJywgbHVzdGVyOiAnTm9ubWV0YWxsaWMnLCBzdGF0ZTogJ0dhcycsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ0NhbG0gUGVyaW9kIDQgTm9ibGUgR2FzIG9uIHRoZSBmYXIgcmlnaHQgKEdyb3VwIDE4KSEnLFxuICB9LFxuICAvLyBQZXJpb2QgNVxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAzNywgc3ltYm9sOiAnUmInLCBuYW1lOiAnUnViaWRpdW0nLCBncm91cDogMSwgcGVyaW9kOiA1LCBmYW1pbHk6ICdhbGthbGknLFxuICAgIHZhbGVuY2U6ICcxIHZhbGVuY2UgZVx1MjA3QicsIHdhdGVyUmVhY3Rpdml0eTogJ0V4cGxvc2l2ZSBpbiB3YXRlciEnLCBjb25kdWN0aXZpdHk6ICdIaWdoJywgbHVzdGVyOiAnU2lsdmVyeS13aGl0ZScsIHN0YXRlOiAnU29saWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdVbHRyYS1yZWFjdGl2ZSA1LXNoZWxsIEFsa2FsaSBNZXRhbCBpbiBHcm91cCAxLCBQZXJpb2QgNSEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiAzOCwgc3ltYm9sOiAnU3InLCBuYW1lOiAnU3Ryb250aXVtJywgZ3JvdXA6IDIsIHBlcmlvZDogNSwgZmFtaWx5OiAnYWxrYWxpbmVfZWFydGgnLFxuICAgIHZhbGVuY2U6ICcyIHZhbGVuY2UgZVx1MjA3QicsIHdhdGVyUmVhY3Rpdml0eTogJ1JlYWN0cyBicmlza2x5JywgY29uZHVjdGl2aXR5OiAnSGlnaCcsIGx1c3RlcjogJ1NpbHZlcnkteWVsbG93Jywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ01ha2VzIGNyaW1zb24gZmlyZXdvcmtzISBHcm91cCAyIEFsa2FsaW5lIEVhcnRoIG9uIFBlcmlvZCA1LicsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDQ3LCBzeW1ib2w6ICdBZycsIG5hbWU6ICdTaWx2ZXInLCBncm91cDogMTEsIHBlcmlvZDogNSwgZmFtaWx5OiAndHJhbnNpdGlvbicsXG4gICAgdmFsZW5jZTogJ2QtYmxvY2sgKDEpJywgd2F0ZXJSZWFjdGl2aXR5OiAnVW5yZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ0hpZ2hlc3Qgb2YgYWxsIScsIGx1c3RlcjogJ01pcnJvci1icmlnaHQgd2hpdGUnLCBzdGF0ZTogJ1NvbGlkJyxcbiAgICBhcmNoaXRlY3ROb3RlOiAnQmVzdCBlbGVjdHJpY2FsIGNvbmR1Y3RvciBvbiBFYXJ0aCBcdTIwMTQgQ29pbmFnZSBHcm91cCAxMSwgUGVyaW9kIDUhJyxcbiAgfSxcbiAge1xuICAgIGF0b21pY051bWJlcjogNTAsIHN5bWJvbDogJ1NuJywgbmFtZTogJ1RpbicsIGdyb3VwOiAxNCwgcGVyaW9kOiA1LCBmYW1pbHk6ICdub25tZXRhbCcsXG4gICAgdmFsZW5jZTogJzQgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnVW5yZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ0dvb2QgbWV0YWwnLCBsdXN0ZXI6ICdTaWx2ZXJ5LXdoaXRlJywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ1Bvc3QtdHJhbnNpdGlvbiBtZXRhbCBpbiBHcm91cCAxNCwgUGVyaW9kIDUuJyxcbiAgfSxcbiAge1xuICAgIGF0b21pY051bWJlcjogNTMsIHN5bWJvbDogJ0knLCBuYW1lOiAnSW9kaW5lJywgZ3JvdXA6IDE3LCBwZXJpb2Q6IDUsIGZhbWlseTogJ2hhbG9nZW4nLFxuICAgIHZhbGVuY2U6ICc3IHZhbGVuY2UgZVx1MjA3QicsIHdhdGVyUmVhY3Rpdml0eTogJ1NsaWdodGx5IHNvbHVibGUnLCBjb25kdWN0aXZpdHk6ICdQb29yJywgbHVzdGVyOiAnVmlvbGV0LWJsYWNrIHNoZWVuJywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ1NvbGlkIHB1cnBsZS1zaGVlbiBIYWxvZ2VuIGluIEdyb3VwIDE3LCBQZXJpb2QgNSEnLFxuICB9LFxuICB7XG4gICAgYXRvbWljTnVtYmVyOiA1NCwgc3ltYm9sOiAnWGUnLCBuYW1lOiAnWGVub24nLCBncm91cDogMTgsIHBlcmlvZDogNSwgZmFtaWx5OiAnbm9ibGUnLFxuICAgIHZhbGVuY2U6ICc4IGVcdTIwN0IgKGZ1bGwgb2N0ZXQpJywgd2F0ZXJSZWFjdGl2aXR5OiAnSW5lcnQgLyBub25lJywgY29uZHVjdGl2aXR5OiAnUG9vcicsIGx1c3RlcjogJ05vbm1ldGFsbGljJywgc3RhdGU6ICdHYXMnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdIZWF2eSBzZXJlbmUgTm9ibGUgR2FzIGluIEdyb3VwIDE4LCBQZXJpb2QgNS4nLFxuICB9LFxuICAvLyBQZXJpb2QgNlxuICB7XG4gICAgYXRvbWljTnVtYmVyOiA1NSwgc3ltYm9sOiAnQ3MnLCBuYW1lOiAnQ2VzaXVtJywgZ3JvdXA6IDEsIHBlcmlvZDogNiwgZmFtaWx5OiAnYWxrYWxpJyxcbiAgICB2YWxlbmNlOiAnMSB2YWxlbmNlIGVcdTIwN0InLCB3YXRlclJlYWN0aXZpdHk6ICdWaW9sZW50IGV4cGxvc2lvbiEnLCBjb25kdWN0aXZpdHk6ICdIaWdoJywgbHVzdGVyOiAnUGFsZSBnb2xkIG1ldGFsJywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJzYgc2hlbGxzLCAxIHZhbGVuY2UgZWxlY3Ryb24gXHUyMDE0IGZhbW91cyBhdG9taWMtY2xvY2sgQWxrYWxpIE1ldGFsIScsXG4gIH0sXG4gIHtcbiAgICBhdG9taWNOdW1iZXI6IDU2LCBzeW1ib2w6ICdCYScsIG5hbWU6ICdCYXJpdW0nLCBncm91cDogMiwgcGVyaW9kOiA2LCBmYW1pbHk6ICdhbGthbGluZV9lYXJ0aCcsXG4gICAgdmFsZW5jZTogJzIgdmFsZW5jZSBlXHUyMDdCJywgd2F0ZXJSZWFjdGl2aXR5OiAnUmVhY3RzIHZpZ29yb3VzbHknLCBjb25kdWN0aXZpdHk6ICdIaWdoJywgbHVzdGVyOiAnU2lsdmVyeS1ncmF5Jywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ1BlcmlvZCA2IEFsa2FsaW5lIEVhcnRoIE1ldGFsIGluIEdyb3VwIDIhJyxcbiAgfSxcbiAge1xuICAgIGF0b21pY051bWJlcjogNzksIHN5bWJvbDogJ0F1JywgbmFtZTogJ0dvbGQnLCBncm91cDogMTEsIHBlcmlvZDogNiwgZmFtaWx5OiAndHJhbnNpdGlvbicsXG4gICAgdmFsZW5jZTogJ2QtYmxvY2sgKDEsIDMpJywgd2F0ZXJSZWFjdGl2aXR5OiAnVG90YWxseSB1bnJlYWN0aXZlJywgY29uZHVjdGl2aXR5OiAnVmVyeSBoaWdoJywgbHVzdGVyOiAnV2FybSBnb2xkZW4gZ2xlYW0nLCBzdGF0ZTogJ1NvbGlkJyxcbiAgICBhcmNoaXRlY3ROb3RlOiAnQmVsb3cgQ29wcGVyIGFuZCBTaWx2ZXIgaW4gQ29pbmFnZSBHcm91cCAxMSwgUGVyaW9kIDYhJyxcbiAgfSxcbiAge1xuICAgIGF0b21pY051bWJlcjogODAsIHN5bWJvbDogJ0hnJywgbmFtZTogJ01lcmN1cnknLCBncm91cDogMTIsIHBlcmlvZDogNiwgZmFtaWx5OiAndHJhbnNpdGlvbicsXG4gICAgdmFsZW5jZTogJ2QtYmxvY2sgKDIpJywgd2F0ZXJSZWFjdGl2aXR5OiAnVW5yZWFjdGl2ZScsIGNvbmR1Y3Rpdml0eTogJ0dvb2QgbWV0YWwnLCBsdXN0ZXI6ICdMaXF1aWQgbWlycm9yJywgc3RhdGU6ICdMaXF1aWQnLFxuICAgIGFyY2hpdGVjdE5vdGU6ICdUaGUgb25seSBsaXF1aWQgbWV0YWwgYXQgcm9vbSB0ZW1wISBHcm91cCAxMiwgUGVyaW9kIDYuJyxcbiAgfSxcbiAge1xuICAgIGF0b21pY051bWJlcjogODIsIHN5bWJvbDogJ1BiJywgbmFtZTogJ0xlYWQnLCBncm91cDogMTQsIHBlcmlvZDogNiwgZmFtaWx5OiAnbm9ubWV0YWwnLFxuICAgIHZhbGVuY2U6ICc0IHZhbGVuY2UgZVx1MjA3QicsIHdhdGVyUmVhY3Rpdml0eTogJ1VucmVhY3RpdmUnLCBjb25kdWN0aXZpdHk6ICdNb2RlcmF0ZSBtZXRhbCcsIGx1c3RlcjogJ0JsdWlzaC1ncmF5Jywgc3RhdGU6ICdTb2xpZCcsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ0RlbnNlIG1ldGFsIGJlbG93IFRpbiBpbiBHcm91cCAxNCwgUGVyaW9kIDYuJyxcbiAgfSxcbiAge1xuICAgIGF0b21pY051bWJlcjogODYsIHN5bWJvbDogJ1JuJywgbmFtZTogJ1JhZG9uJywgZ3JvdXA6IDE4LCBwZXJpb2Q6IDYsIGZhbWlseTogJ25vYmxlJyxcbiAgICB2YWxlbmNlOiAnOCBlXHUyMDdCIChmdWxsIG9jdGV0KScsIHdhdGVyUmVhY3Rpdml0eTogJ0luZXJ0IC8gcmFkaW9hY3RpdmUnLCBjb25kdWN0aXZpdHk6ICdQb29yJywgbHVzdGVyOiAnTm9ubWV0YWxsaWMnLCBzdGF0ZTogJ0dhcycsXG4gICAgYXJjaGl0ZWN0Tm90ZTogJ1JhZGlvYWN0aXZlIE5vYmxlIEdhcyBcdTIwMTQga2VlcHMgY2FsbSBpbiBHcm91cCAxOCwgUGVyaW9kIDYhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFTEVNRU5UX0JZX05VTUJFUjogTWFwPG51bWJlciwgRWxlbWVudERhdGE+ID0gbmV3IE1hcChcbiAgRUxFTUVOVFMubWFwKChlKSA9PiBbZS5hdG9taWNOdW1iZXIsIGVdKVxuKTtcblxuZXhwb3J0IGNvbnN0IEVMRU1FTlRfQllfQ09PUkQ6IE1hcDxzdHJpbmcsIEVsZW1lbnREYXRhPiA9IG5ldyBNYXAoXG4gIEVMRU1FTlRTLm1hcCgoZSkgPT4gW2Ake2UuZ3JvdXB9LCR7ZS5wZXJpb2R9YCwgZV0pXG4pO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0Rpc3RyaWN0IDE6IE1haW4gU3RyZWV0JyxcbiAgICBzdWJ0aXRsZTogJ1BlcmlvZHMgMVx1MjAxMzMgXHUyMDIyIE1haW4gR3JvdXBzICYgRmFtaWxpZXMnLFxuICAgIG1heFBlcmlvZDogMyxcbiAgICBhbmNob3JzOiBbMSwgMiwgNiwgMTBdLCAvLyBILCBIZSwgQywgTmVcbiAgICByZXNpZGVudHM6IFszLCA0LCA4LCA5LCAxMSwgMTIsIDEzLCAxNCwgMTcsIDE4XSwgLy8gTGksIEJlLCBPLCBGLCBOYSwgTWcsIEFsLCBTaSwgQ2wsIEFyXG4gICAgaGlkZUF0b21pY051bWJlcjogZmFsc2UsXG4gICAgYXVkaXRJbnRlcnZhbDogMzgsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnRGlzdHJpY3QgMjogSW5kdXN0cmlhbCBCZWx0JyxcbiAgICBzdWJ0aXRsZTogJ1BlcmlvZCA0IFx1MjAyMiBUcmFuc2l0aW9uIE1ldGFscyAmIExpcXVpZCBIYWxvZ2VuJyxcbiAgICBtYXhQZXJpb2Q6IDQsXG4gICAgYW5jaG9yczogWzEsIDIsIDExLCAxNywgMTgsIDI2XSwgLy8gSCwgSGUsIE5hLCBDbCwgQXIsIEZlXG4gICAgcmVzaWRlbnRzOiBbMTksIDIwLCAyMiwgMjgsIDI5LCAzMCwgMzEsIDMyLCAzNSwgMzZdLCAvLyBLLCBDYSwgVGksIE5pLCBDdSwgWm4sIEdhLCBHZSwgQnIsIEtyXG4gICAgaGlkZUF0b21pY051bWJlcjogZmFsc2UsXG4gICAgYXVkaXRJbnRlcnZhbDogMzQsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnRGlzdHJpY3QgMzogR3JhbmQgTWV0cm9wb2xpcycsXG4gICAgc3VidGl0bGU6ICdQZXJpb2RzIDFcdTIwMTM2IFx1MjAyMiBGdWxsIFBlcmlvZGljIENpdHkgU2NyYW1ibGUnLFxuICAgIG1heFBlcmlvZDogNixcbiAgICBhbmNob3JzOiBbMSwgMiwgMTEsIDE3LCAxOCwgMjksIDM2XSwgLy8gSCwgSGUsIE5hLCBDbCwgQXIsIEN1LCBLclxuICAgIHJlc2lkZW50czogWzM3LCAzOCwgNDcsIDUwLCA1MywgNTQsIDU1LCA1NiwgNzksIDgwLCA4MiwgODZdLCAvLyBSYiwgU3IsIEFnLCBTbiwgSSwgWGUsIENzLCBCYSwgQXUsIEhnLCBQYiwgUm5cbiAgICBoaWRlQXRvbWljTnVtYmVyOiB0cnVlLFxuICAgIGF1ZGl0SW50ZXJ2YWw6IDMwLFxuICB9LFxuXTtcbiIsICJjb25zdCBtZW1TdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZWRWYWx1ZShrZXk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uZ2V0SXRlbSkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgUHJvbWlzZS5yZXNvbHZlKHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0SXRlbShrZXkpKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyZXN1bHQgIT09IG51bGwgJiYgcmVzdWx0ICE9PSB1bmRlZmluZWQpIHJldHVybiBTdHJpbmcocmVzdWx0KTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cbiAgdHJ5IHtcbiAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1TdG9yZS5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlVmFsdWUoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtU3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0SXRlbSkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yZXNvbHZlKHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBiZWxvd1xuICB9XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBNZW1vcnkgZmFsbGJhY2sgYWxyZWFkeSB1cGRhdGVkXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzVG91Y2hEZXZpY2UoKTogYm9vbGVhbiB7XG4gIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEVMRU1FTlRfQllfTlVNQkVSLCBGQU1JTFlfTUVUQSwgTEVWRUxTLCBVUEdSQURFUyB9IGZyb20gJy4uL2RhdGEvZWxlbWVudHMnO1xuaW1wb3J0IHsgaXNUb3VjaERldmljZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IENpdHlTY2VuZSB9IGZyb20gJy4uL3NjZW5lcy9DaXR5U2NlbmUnO1xuaW1wb3J0IHsgRWxlbWVudERhdGEsIEdhbWVTdGF0ZVNuYXBzaG90LCBMZXZlbENvbmZpZywgVXBncmFkZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IENpdHlTY2VuZTtcbiAgcHJpdmF0ZSBidXM6IEV2ZW50RW1pdHRlcjtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGN1cnJlbnRRdWV1ZTogRWxlbWVudERhdGFbXSA9IFtdO1xuICBwcml2YXRlIGN1cnJlbnRMZXZlbDogTGV2ZWxDb25maWcgPSBMRVZFTFNbMF07XG4gIHByaXZhdGUgbGF0ZXN0U3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYm90dG9tRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZG9jaycpITtcbiAgcHJpdmF0ZSBjYW1Db250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYW0tY29udHJvbHMnKSE7XG4gIHByaXZhdGUgaHVkTGV2ZWxOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJykhO1xuICBwcml2YXRlIGh1ZFByb2dyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcycpITtcbiAgcHJpdmF0ZSBodWRDcmVkaXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcmVkaXRzJykhO1xuICBwcml2YXRlIGF1ZGl0UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdWRpdC1waWxsJykhO1xuICBwcml2YXRlIGh1ZEF1ZGl0RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXVkaXQtZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRBdWRpdFNlYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXVkaXQtc2VjJykhO1xuICBwcml2YXRlIGh1ZEZhdWx0eUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mYXVsdHktYmFkZ2UnKSE7XG4gIHByaXZhdGUgYnRuVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVwZ3JhZGVzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuWm9vbUluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi16b29tLWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuWm9vbU91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9vbS1vdXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5ab29tRml0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi16b29tLWZpdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNsdWVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbHVlLXRpdGxlJykhO1xuICBwcml2YXRlIGNsdWVDaGlwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbHVlLWNoaXBzJykhO1xuICBwcml2YXRlIGFyY2hpdGVjdFF1aXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXJjaGl0ZWN0LXF1aXAnKSE7XG4gIHByaXZhdGUgZG9ja1RpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLXRpcCcpITtcbiAgcHJpdmF0ZSByZXNpZGVudFN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc2lkZW50LXN0cmlwJykhO1xuICBwcml2YXRlIHRvYXN0QXJlYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1hcmVhJykhO1xuICBwcml2YXRlIG1vZGFsUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1yb290JykhO1xuICBwcml2YXRlIG1vZGFsQ29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jb250ZW50JykhO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBDaXR5U2NlbmUsIGJ1czogRXZlbnRFbWl0dGVyLCBhdWRpbzogQXVkaW9NYW5hZ2VyKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYnVzID0gYnVzO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmxhdGVzdFN0YXRlID0gc2NlbmUuZ2V0U25hcHNob3QoKTtcblxuICAgIGlmIChpc1RvdWNoRGV2aWNlKCkpIHtcbiAgICAgIHRoaXMuZG9ja1RpcC50ZXh0Q29udGVudCA9ICdUYXAgY2FyZCBcdTIxOTIgVGFwIGdyaWQgY2VsbCAoRHJhZyB0byBwYW4pJztcbiAgICB9XG5cbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRCdXNFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmxvb20nLCAwLjY1KTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50b3BCYXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMuYm90dG9tRG9jay5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgdGhpcy5jYW1Db250cm9scy5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckhpbnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVXBncmFkZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5vcGVuVXBncmFkZXNNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMub3Blbkd1aWRlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuWm9vbUluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5hZGp1c3Rab29tKDEuMTgpKTtcbiAgICB0aGlzLmJ0blpvb21PdXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLmFkanVzdFpvb20oMC44NCkpO1xuICAgIHRoaXMuYnRuWm9vbUZpdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUuZml0Q2FtZXJhVG9MZXZlbCgpKTtcblxuICAgIHRoaXMubW9kYWxSb290LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbFJvb3QgJiYgdGhpcy5sYXRlc3RTdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEJ1c0V2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ1cy5vbignc3RhdGU6Y2hhbmdlZCcsIChzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4ge1xuICAgICAgdGhpcy5sYXRlc3RTdGF0ZSA9IHNuYXA7XG4gICAgICB0aGlzLnJlbmRlclRvcEJhcihzbmFwKTtcbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ2xldmVsX2NvbXBsZXRlJykge1xuICAgICAgICB0aGlzLm9wZW5MZXZlbENvbXBsZXRlTW9kYWwoc25hcCk7XG4gICAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5vcGVuVmljdG9yeU1vZGFsKHNuYXApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ2h1ZDp0aWNrJywgKHsgYXVkaXRUaW1lciwgYXVkaXRJbnRlcnZhbCB9OiB7IGF1ZGl0VGltZXI6IG51bWJlcjsgYXVkaXRJbnRlcnZhbDogbnVtYmVyIH0pID0+IHtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKGF1ZGl0VGltZXIgLyBNYXRoLm1heCgxLCBhdWRpdEludGVydmFsKSkgKiAxMDApKTtcbiAgICAgIHRoaXMuaHVkQXVkaXRGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgdGhpcy5odWRBdWRpdFNlYy50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbChhdWRpdFRpbWVyKX1zYDtcbiAgICAgIHRoaXMuYXVkaXRQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIGF1ZGl0VGltZXIgPD0gOCAmJiB0aGlzLmxhdGVzdFN0YXRlLmZhdWx0eUNvdW50ID4gMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbihcbiAgICAgICdxdWV1ZTp1cGRhdGVkJyxcbiAgICAgICh7IHF1ZXVlLCBzZWxlY3RlZCwgbGV2ZWwgfTogeyBxdWV1ZTogRWxlbWVudERhdGFbXTsgc2VsZWN0ZWQ6IG51bWJlciB8IG51bGw7IGxldmVsOiBMZXZlbENvbmZpZyB9KSA9PiB7XG4gICAgICAgIHRoaXMuY3VycmVudFF1ZXVlID0gcXVldWU7XG4gICAgICAgIHRoaXMuY3VycmVudExldmVsID0gbGV2ZWw7XG4gICAgICAgIHRoaXMucmVuZGVyUXVldWUocXVldWUsIHNlbGVjdGVkLCBsZXZlbCk7XG4gICAgICAgIHRoaXMucmVuZGVyQ2x1ZVBhbmVsKHNlbGVjdGVkID8gRUxFTUVOVF9CWV9OVU1CRVIuZ2V0KHNlbGVjdGVkKSA/PyBudWxsIDogbnVsbCk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIHRoaXMuYnVzLm9uKCdzZWxlY3Rpb246Y2hhbmdlZCcsIChlbDogRWxlbWVudERhdGEpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyUXVldWUodGhpcy5jdXJyZW50UXVldWUsIGVsLmF0b21pY051bWJlciwgdGhpcy5jdXJyZW50TGV2ZWwpO1xuICAgICAgdGhpcy5yZW5kZXJDbHVlUGFuZWwoZWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ2FyY2hpdGVjdDpzYXknLCAobXNnOiBzdHJpbmcpID0+IHtcbiAgICAgIHRoaXMuYXJjaGl0ZWN0UXVpcC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd0b2FzdCcsICh7IHRleHQsIHRvbmUgfTogeyB0ZXh0OiBzdHJpbmc7IHRvbmU/OiBzdHJpbmcgfSkgPT4ge1xuICAgICAgdGhpcy5zaG93VG9hc3QodGV4dCwgdG9uZSA/PyAnY2FsbScpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUb3BCYXIoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZExldmVsTmFtZS50ZXh0Q29udGVudCA9IHNuYXAubGV2ZWxOYW1lLnNwbGl0KCc6JylbMF07XG4gICAgdGhpcy5odWRQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke3NuYXAucGxhY2VkQ29ycmVjdH0vJHtzbmFwLnRvdGFsVGFyZ2V0c31gO1xuICAgIHRoaXMuaHVkQ3JlZGl0cy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmNyZWRpdHMpO1xuXG4gICAgaWYgKHNuYXAuZmF1bHR5Q291bnQgPiAwKSB7XG4gICAgICB0aGlzLmh1ZEZhdWx0eUJhZGdlLnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWJsb2NrJztcbiAgICAgIHRoaXMuaHVkRmF1bHR5QmFkZ2UudGV4dENvbnRlbnQgPSBgJHtzbmFwLmZhdWx0eUNvdW50fSBcdTI2QTBgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZEZhdWx0eUJhZGdlLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJRdWV1ZShxdWV1ZTogRWxlbWVudERhdGFbXSwgc2VsZWN0ZWROdW06IG51bWJlciB8IG51bGwsIGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMucmVzaWRlbnRTdHJpcC5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAocXVldWUubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBkb25lID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkb25lLnN0eWxlLnBhZGRpbmcgPSAnMTJweCc7XG4gICAgICBkb25lLnN0eWxlLmZvbnRTaXplID0gJzEzcHgnO1xuICAgICAgZG9uZS5zdHlsZS5jb2xvciA9ICcjM2NhMzc0JztcbiAgICAgIGRvbmUuc3R5bGUuZm9udFdlaWdodCA9ICc3MDAnO1xuICAgICAgZG9uZS50ZXh0Q29udGVudCA9ICdBbGwgY2FyZHMgcGxhY2VkISBGaXggYW55IFx1MjZBMCBmYXVsdHkgaXNvdG9wZXMgdG8gY29tcGxldGUgdGhlIGRpc3RyaWN0Lic7XG4gICAgICB0aGlzLnJlc2lkZW50U3RyaXAuYXBwZW5kQ2hpbGQoZG9uZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgcXVldWUuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgZWwtY2FyZCR7ZWwuYXRvbWljTnVtYmVyID09PSBzZWxlY3RlZE51bSA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGNvbnN0IGZhbUNvbG9yID0gRkFNSUxZX01FVEFbZWwuZmFtaWx5XS5oZXhDb2xvcjtcbiAgICAgIGNvbnN0IG51bUxhYmVsID0gbGV2ZWwuaGlkZUF0b21pY051bWJlciA/ICcjPycgOiBgIyR7ZWwuYXRvbWljTnVtYmVyfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJlbC1udW1cIj4ke251bUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJlbC1zeW1cIj4ke2VsLnN5bWJvbH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZWwtbmFtZVwiPiR7ZWwubmFtZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZWwtYmFuZFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2ZhbUNvbG9yfVwiPjwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNjZW5lLnNlbGVjdEVsZW1lbnQoZWwuYXRvbWljTnVtYmVyKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5yZXNpZGVudFN0cmlwLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDbHVlUGFuZWwoZWw6IEVsZW1lbnREYXRhIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghZWwpIHtcbiAgICAgIHRoaXMuY2x1ZVRpdGxlLnRleHRDb250ZW50ID0gJ0NoZWNrIEZhdWx0eSBCdWlsZGluZ3MnO1xuICAgICAgdGhpcy5jbHVlQ2hpcHMuaW5uZXJIVE1MID0gJyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IG51bVN0ciA9IHRoaXMuY3VycmVudExldmVsLmhpZGVBdG9taWNOdW1iZXIgPyAnJyA6IGAgKCMke2VsLmF0b21pY051bWJlcn0pYDtcbiAgICB0aGlzLmNsdWVUaXRsZS50ZXh0Q29udGVudCA9IGAke2VsLnN5bWJvbH0gXHUyMDE0ICR7ZWwubmFtZX0ke251bVN0cn1gO1xuXG4gICAgY29uc3QgY2hpcHMgPSBbXG4gICAgICBgPHN0cm9uZz5TaGVsbHM6PC9zdHJvbmc+ICR7ZWwucGVyaW9kfWAsXG4gICAgICBgPHN0cm9uZz5WYWxlbmNlOjwvc3Ryb25nPiAke2VsLnZhbGVuY2V9YCxcbiAgICAgIGA8c3Ryb25nPldhdGVyOjwvc3Ryb25nPiAke2VsLndhdGVyUmVhY3Rpdml0eX1gLFxuICAgICAgYDxzdHJvbmc+Q29uZHVjdGl2aXR5Ojwvc3Ryb25nPiAke2VsLmNvbmR1Y3Rpdml0eX1gLFxuICAgICAgYDxzdHJvbmc+THVzdGVyOjwvc3Ryb25nPiAke2VsLmx1c3Rlcn1gLFxuICAgICAgYDxzdHJvbmc+U3RhdGU6PC9zdHJvbmc+ICR7ZWwuc3RhdGV9YCxcbiAgICBdO1xuICAgIHRoaXMuY2x1ZUNoaXBzLmlubmVySFRNTCA9IGNoaXBzLm1hcCgoYykgPT4gYDxzcGFuIGNsYXNzPVwiY2hpcFwiPiR7Y308L3NwYW4+YCkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdCh0ZXh0OiBzdHJpbmcsIHRvbmU6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZWwuY2xhc3NOYW1lID0gYHRvYXN0ICR7dG9uZX1gO1xuICAgIGVsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLnRvYXN0QXJlYS5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLnRvYXN0QXJlYS5hcHBlbmRDaGlsZChlbCk7XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgZWwucmVtb3ZlKCk7XG4gICAgfSwgMzQwMCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Nb2RhbChodG1sOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMubW9kYWxSb290LmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVXBncmFkZXNNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5sYXRlc3RTdGF0ZTtcbiAgICBjb25zdCByb3dzID0gVVBHUkFERVMubWFwKCh1KSA9PiB7XG4gICAgICBjb25zdCBvd25lZCA9IHNuYXAudXBncmFkZXNbdS5pZF07XG4gICAgICBjb25zdCBjYW5CdXkgPSAhb3duZWQgJiYgc25hcC5jcmVkaXRzID49IHUuY29zdDtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLXJvd1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWluZm9cIj5cbiAgICAgICAgICAgIDxzdHJvbmc+JHt1Lmljb259ICR7dS5uYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgPHNwYW4+JHt1LmRlc2NyaXB0aW9ufTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biAke293bmVkID8gJ3RlYWwnIDogJ2FtYmVyJ31cIiBkYXRhLXVwZ3JhZGU9XCIke3UuaWR9XCIgJHtcbiAgICAgICAgICAgIG93bmVkIHx8ICFjYW5CdXkgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICB9PlxuICAgICAgICAgICAgJHtvd25lZCA/ICdcdTI3MTMgT3duZWQnIDogYCR7dS5jb3N0fSBcdTI2QTFgfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlxuICAgICAgICA8c3Bhbj5cdUQ4M0RcdURFRTAgQ2l0eSBVcGdyYWRlczwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjcmVkaXRzLXZhbFwiPiR7c25hcC5jcmVkaXRzfSBcdTI2QTE8L3NwYW4+XG4gICAgICA8L2gyPlxuICAgICAgJHtyb3dzfVxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG4gcHJpbWFyeVwiIGlkPVwibW9kYWwtY2xvc2UtYnRuXCIgdHlwZT1cImJ1dHRvblwiPkJhY2sgdG8gQ2l0eTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdXBncmFkZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC51cGdyYWRlIGFzIFVwZ3JhZGVJZDtcbiAgICAgICAgaWYgKHRoaXMuc2NlbmUuYnV5VXBncmFkZShpZCkpIHtcbiAgICAgICAgICB0aGlzLm9wZW5VcGdyYWRlc01vZGFsKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1jbG9zZS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HdWlkZU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW1zID0gT2JqZWN0LnZhbHVlcyhGQU1JTFlfTUVUQSlcbiAgICAgIC5tYXAoXG4gICAgICAgIChmKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZWdlbmQtaXRlbVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVnZW5kLXN3YXRjaFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2YuaGV4Q29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgIDxkaXY+PHN0cm9uZz4ke2YubGFiZWx9PC9zdHJvbmc+PGJyLz4ke2YuYnVpbGRpbmdEZXNjfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+XHVEODNEXHVEQ0Q4IEFyY2hpdGVjdCdzIFBlcmlvZGljIEd1aWRlPC9oMj5cbiAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjA7Zm9udC1zaXplOjEzLjVweDtsaW5lLWhlaWdodDoxLjQ7XCI+XG4gICAgICAgIDxzdHJvbmc+UGVyaW9kcyAoRmxvb3JzIFAxXHUyMDEzUDcpPC9zdHJvbmc+IG1hdGNoIGFuIGVsZW1lbnQncyA8c3Ryb25nPmVsZWN0cm9uIHNoZWxsczwvc3Ryb25nPi48YnIvPlxuICAgICAgICA8c3Ryb25nPkdyb3VwcyAoQ29sdW1ucyAxXHUyMDEzMTgpPC9zdHJvbmc+IG1hdGNoIDxzdHJvbmc+dmFsZW5jZSBlbGVjdHJvbnMgJmFtcDsgY2hlbWljYWwgZmFtaWx5PC9zdHJvbmc+Ljxici8+XG4gICAgICAgIENsaWNrIGFueSB3b2JibGluZyA8c3Ryb25nPlx1MjZBMCBGYXVsdHkgSXNvdG9wZTwvc3Ryb25nPiB0byBwaWNrIGl0IGJhY2sgdXAgYmVmb3JlIHRoZSBSYWRpb2FjdGl2ZSBJbnNwZWN0b3IgZG91YmxlcyB5b3VyIGZpbmVzIVxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1ncmlkXCI+JHtpdGVtc308L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuIHByaW1hcnlcIiBpZD1cIm1vZGFsLWNsb3NlLWJ0blwiIHR5cGU9XCJidXR0b25cIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwtY2xvc2UtYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTGV2ZWxDb21wbGV0ZU1vZGFsKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgbmV4dEx2bCA9IExFVkVMU1tzbmFwLmxldmVsSW5kZXggKyAxXTtcbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlx1RDgzQ1x1REY4OSAke3NuYXAubGV2ZWxOYW1lfSBSZWJ1aWx0ITwvaDI+XG4gICAgICA8cCBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToxNC41cHg7bGluZS1oZWlnaHQ6MS40NTtcIj5cbiAgICAgICAgTWFnbmlmaWNlbnQgem9uaW5nLCBBcmNoaXRlY3QhIEV2ZXJ5IGVsZW1lbnQgcmVzaWRlbnQgaXMgaGFwcGlseSBzZXR0bGVkIGluIGl0cyBleGFjdCBHcm91cCAmYW1wOyBQZXJpb2QgbmVpZ2hib3Job29kLlxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtcm93XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWluZm9cIj5cbiAgICAgICAgICA8c3Ryb25nPkRpc3RyaWN0IEJvbnVzIEVhcm5lZDwvc3Ryb25nPlxuICAgICAgICAgIDxzcGFuPlRvdGFsIENyZWRpdHM6ICR7c25hcC5jcmVkaXRzfSBcdTI2QTEgXHUyMDIyIFRvdGFsIFNjb3JlOiAke3NuYXAuc2NvcmV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MTMuNXB4O2NvbG9yOiM2MzU0NmI7XCI+XG4gICAgICAgIE5leHQgdXA6IDxzdHJvbmc+JHtuZXh0THZsLm5hbWV9PC9zdHJvbmc+IFx1MjAxNCAke25leHRMdmwuc3VidGl0bGV9XG4gICAgICA8L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biB0ZWFsXCIgaWQ9XCJtb2RhbC1uZXh0LWJ0blwiIHR5cGU9XCJidXR0b25cIj5CdWlsZCBOZXh0IERpc3RyaWN0IFx1MjE5MjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI21vZGFsLW5leHQtYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNjZW5lLm5leHRMZXZlbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVmljdG9yeU1vZGFsKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5cdUQ4M0NcdURGQzYgUGVyaW9kaWMgTWV0cm9wb2xpcyBDb21wbGV0ZSE8L2gyPlxuICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MDtmb250LXNpemU6MTQuNXB4O2xpbmUtaGVpZ2h0OjEuNDU7XCI+XG4gICAgICAgIFlvdSBtYXN0ZXJlZCBHcm91cHMsIFBlcmlvZHMsIGFuZCBDaGVtaWNhbCBGYW1pbGllcyBhY3Jvc3MgdGhlIGVudGlyZSBQZXJpb2RpYyBDaXR5ISBUaGUgUmFkaW9hY3RpdmUgSW5zcGVjdG9yIGhhcyBvZmZpY2lhbGx5IHN0YW1wZWQgeW91ciBza3lsaW5lIDEwMCUgc3RhYmxlLlxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtcm93XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWluZm9cIj5cbiAgICAgICAgICA8c3Ryb25nPkZpbmFsIEFyY2hpdGVjdHVyYWwgU2NvcmU6ICR7c25hcC5zY29yZX08L3N0cm9uZz5cbiAgICAgICAgICA8c3Bhbj5DaGVtaWNhbCBFbmVyZ3kgQ3JlZGl0cyBSZW1haW5pbmc6ICR7c25hcC5jcmVkaXRzfSBcdTI2QTE8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBwcmltYXJ5XCIgaWQ9XCJtb2RhbC1yZXBsYXktYnRuXCIgdHlwZT1cImJ1dHRvblwiPlBsYXkgQWdhaW48L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1yZXBsYXktYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxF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QSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUVELFVBQU0sTUFBTSxJQUFJLGNBQWMsV0FBVyxLQUFLLEtBQUs7QUFDbkQsU0FBSztBQUdMLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxVQUFVLFlBQVk7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsRUFBRSxDQUFDO0FBQ2pELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixvQkFBVSxlQUFlLEVBQUU7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixrQkFBVSxVQUFVLElBQUk7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsU0FBUztBQUNQLGtCQUFVLFVBQVUsS0FBSztBQUFBLE1BQzNCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsY0FBTSxNQUFNLFNBQVMsZUFBZSxnQkFBZ0I7QUFDcEQsWUFBSSxLQUFLO0FBQ1AsY0FBSSxNQUFNO0FBQUEsUUFDWixPQUFPO0FBQ0wsb0JBQVUsVUFBVTtBQUFBLFFBQ3RCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsY0FBYyxjQUFzQjtBQUNsQyxrQkFBVSxjQUFjLFlBQVk7QUFBQSxNQUN0QztBQUFBLE1BQ0EsUUFBUSxPQUFlLFFBQWdCO0FBQ3JDLGVBQU8sVUFBVSxnQkFBZ0IsT0FBTyxNQUFNO0FBQUEsTUFDaEQ7QUFBQSxNQUNBLFlBQVk7QUFDVixrQkFBVSxVQUFVO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUdBLE1BQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLGFBQVMsTUFBTSxNQUFNLEtBQUssU0FBUyxFQUFFLE1BQU0sU0FBUztBQUFBLEVBQ3RELE9BQU87QUFDTCxjQUFVO0FBQUEsRUFDWjsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
