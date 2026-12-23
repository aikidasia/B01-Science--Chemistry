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

  // ../tmp/pf-build-phaser-shim-uXMBGl/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-uXMBGl/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var AudioManager = class {
    ctx = null;
    bgm = null;
    muted = false;
    unlocked = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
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
      if (!this.bgm) {
        const audio = new Audio("assets/audio/lab_ambient.mp3");
        audio.loop = true;
        audio.volume = this.muted ? 0 : 0.28;
        this.bgm = audio;
      }
      this.unlocked = true;
      if (!this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        this.bgm.volume = muted ? 0 : 0.28;
        if (muted) {
          this.bgm.pause();
        } else if (this.unlocked) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    getCtx() {
      if (this.muted || !this.unlocked) return null;
      if (!this.ctx) return null;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      return this.ctx;
    }
    /** Crisp Geiger-Müller tube click */
    playGeigerClick(delaySec = 0, gainLevel = 0.16) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delaySec;
      const bufferSize = Math.floor(ctx.sampleRate * 0.012);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.18));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2800 + Math.random() * 900, now);
      filter.Q.setValueAtTime(2.5, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainLevel, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.012);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    }
    /** Tactile brass step click + small Geiger scatter when stepping half-life clock */
    playClockStep(forward, remainingRatio) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const baseFreq = forward ? 320 : 420;
      const endFreq = forward ? 210 : 540;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.075);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
      const clicks = Math.max(1, Math.min(5, Math.round(remainingRatio * 5)));
      for (let i = 0; i < clicks; i++) {
        this.playGeigerClick(0.02 + i * 0.032 + Math.random() * 0.015, 0.12);
      }
    }
    /** Quantum Reset: shimmering upward tunnel whoosh */
    playQuantumReset() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [261.63, 392, 523.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.045;
        osc.frequency.setValueAtTime(freq * 0.85, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.24);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
      for (let i = 0; i < 6; i++) {
        this.playGeigerClick(i * 0.028, 0.14);
      }
    }
    /** Triumphant Geiger counter burst + warm emerald chime on Era Lock */
    playSuccess() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 8; i++) {
        this.playGeigerClick(i * 0.03 + Math.random() * 0.01, 0.15);
      }
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + 0.08 + idx * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
    /** Dramatic archival stamp + fanfare on Forgery Bust */
    playForgeryBust() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(150, now);
      thud.frequency.exponentialRampToValueAtTime(46, now + 0.14);
      thudGain.gain.setValueAtTime(0.28, now);
      thudGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.2);
      this.playSuccess();
    }
    /** Helpful gentle nudge tone when estimate is off */
    playHintNudge() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [311.13, 277.18];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.09;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    }
  };

  // src/data/specimens.ts
  var TOTAL_ATOMS = 64;
  var MAX_HALF_LIFE_STEP = 6;
  var ISOTOPES = {
    "C-14": {
      id: "C-14",
      parentSymbol: "\xB9\u2074C",
      daughterSymbol: "\xB9\u2074N",
      halfLifeYears: 5730,
      halfLifeLabel: "5,730 yrs",
      parentColorHex: 4583576,
      daughterColorHex: 7308438,
      tagClass: "isotope-tag",
      materialScope: "Organic scrolls, wood & bone"
    },
    "K-40": {
      id: "K-40",
      parentSymbol: "\u2074\u2070K",
      daughterSymbol: "\u2074\u2070Ar",
      halfLifeYears: 125e7,
      halfLifeLabel: "1.25 Gyr",
      parentColorHex: 16102978,
      daughterColorHex: 8031395,
      tagClass: "isotope-tag k40",
      materialScope: "Volcanic basalt & ancient strata"
    },
    "U-238": {
      id: "U-238",
      parentSymbol: "\xB2\xB3\u2078U",
      daughterSymbol: "\xB2\u2070\u2076Pb",
      halfLifeYears: 447e7,
      halfLifeLabel: "4.47 Gyr",
      parentColorHex: 6750074,
      daughterColorHex: 7370890,
      tagClass: "isotope-tag u238",
      materialScope: "Meteorites & planetary crust"
    }
  };
  var SPECIMENS = [
    {
      id: "scroll_bronze",
      index: 0,
      name: "Alexandrian Star Scroll",
      spriteKey: "artifact_scroll",
      isotope: "C-14",
      wing: "standard",
      dossierNote: "Ancient astronomical parchment sealed in wax. Measure remaining \xB9\u2074C to determine when the reeds were harvested.",
      targetHalfLives: 1,
      isForgery: false,
      eraName: "Early Bronze Age (~3,700 BCE)",
      museumFact: "After exactly 1 half-life (5,730 years), half of the unstable Carbon-14 nuclei beta-decay into stable Nitrogen-14, leaving a crisp 50% (1:1) parent-to-daughter ratio."
    },
    {
      id: "cedar_bust",
      index: 1,
      name: "Carved Cedar Ceremonial Bust",
      spriteKey: "artifact_wood_mask",
      isotope: "C-14",
      wing: "standard",
      dossierNote: "Weathered ceremonial cedar timber with turquoise inlay. Step the \xB9\u2074C clock until the simulated ratio matches the mass-spec.",
      targetHalfLives: 2,
      isForgery: false,
      eraName: "Dawn of the Holocene (~9,400 BCE)",
      museumFact: "Two half-lives reduce parent Carbon-14 to (1/2)\xB2 = 25% (16 of 64 atoms), with a 1:3 parent-to-daughter ratio\u2014placing this carved cedar at the close of the last Ice Age."
    },
    {
      id: "volcanic_fern_rock",
      index: 2,
      name: "Prehistoric Fern Basalt",
      spriteKey: "artifact_volcanic_rock",
      isotope: "K-40",
      wing: "standard",
      dossierNote: "Volcanic basalt with potassium feldspar crystals. Radiocarbon is too short-lived for ancient rock\u2014use Potassium-40!",
      targetHalfLives: 2,
      isForgery: false,
      eraName: "Deep Crustal Basalt (2.50 Billion Years)",
      museumFact: "Potassium-40 decays into trapped Argon-40 gas with a 1.25-billion-year half-life. Geologists use K-Ar dating on volcanic ash layers to bracket dinosaur fossils and ancient Earth crust alike."
    },
    {
      id: "space_meteorite",
      index: 3,
      name: "Chondrule Iron Meteorite",
      spriteKey: "artifact_meteorite",
      isotope: "U-238",
      wing: "standard",
      dossierNote: "Sculpted space meteorite with gleaming mineral veins. Use Uranium-238 to measure its cosmic age.",
      targetHalfLives: 1,
      isForgery: false,
      eraName: "Birth of the Solar System (4.47 Billion Years)",
      museumFact: "One full Uranium-238 half-life is 4.47 billion years\u2014almost the exact age of our Solar System! Measuring \xB2\xB3\u2078U to \xB2\u2070\u2076Pb ratios in meteorites revealed Earth\u2019s true 4.5-billion-year history."
    },
    {
      id: "paleolithic_scroll",
      index: 4,
      name: "Ice-Age Archive Scroll",
      spriteKey: "artifact_scroll",
      isotope: "C-14",
      wing: "standard",
      dossierNote: "Frail organic scroll preserved in a dry limestone cavern. Notice how each half-life halves only the remaining unstable atoms.",
      targetHalfLives: 4,
      isForgery: false,
      eraName: "Upper Paleolithic (~20,900 BCE)",
      museumFact: "After 4 half-lives, only (1/2)\u2074 = 6.25% (4 of 64 atoms) remain as Carbon-14\u2014a 1:15 ratio. Exponential decay never drops linearly; it slows dramatically as fewer unstable nuclei remain."
    },
    {
      id: "forgery_scroll",
      index: 5,
      name: "\u201CMedieval\u201D Illuminated Scroll",
      spriteKey: "artifact_forgery_scroll",
      isotope: "C-14",
      wing: "forgery",
      dossierNote: "SPECIAL EXHIBIT \u2014 Dealer claims ~11,500 yrs old (2 HL). Check the \xB9\u2074C mass-spec reading carefully for signs of a modern forgery!",
      targetHalfLives: 0,
      isForgery: true,
      claimedAgeText: "Dealer claims: 11,500 yrs (25% \xB9\u2074C)",
      eraName: "MODERN FORGERY EXPOSED (0 Years)",
      museumFact: "Busted! The mass spectrometer reads 100% parent \xB9\u2074C and 0% decay (0 half-lives), meaning the parchment was made from modern materials and artificially tea-stained to fake age!"
    },
    {
      id: "forgery_scarab",
      index: 6,
      name: "\u201CPrimordial\u201D Winged Scarab",
      spriteKey: "artifact_forgery_idol",
      isotope: "U-238",
      wing: "forgery",
      dossierNote: "SPECIAL EXHIBIT \u2014 Dealer claims this gilded idol was carved from a 4.5-billion-year meteorite. Inspect its \xB2\xB3\u2078U \u2192 \xB2\u2070\u2076Pb ratio!",
      targetHalfLives: 0,
      isForgery: true,
      claimedAgeText: "Dealer claims: 4.5 Billion Years (50% \xB2\xB3\u2078U)",
      eraName: "MODERN FORGERY EXPOSED (Synthetic Glaze)",
      museumFact: "Case closed! The counterfeiter brushed fresh uranium paint onto a modern bronze casting\u2014producing a glowing Geiger reading with 100% \xB2\xB3\u2078U and 0% radiogenic Lead-206 daughter atoms!"
    }
  ];
  var STANDARD_CASE_COUNT = SPECIMENS.filter((s) => s.wing === "standard").length;
  function parentAtomsAtStep(step) {
    const clamped = Math.max(0, Math.min(MAX_HALF_LIFE_STEP, Math.round(step)));
    return TOTAL_ATOMS / Math.pow(2, clamped);
  }
  function parentPercentAtStep(step) {
    return parentAtomsAtStep(step) / TOTAL_ATOMS * 100;
  }
  function formatRatio(step) {
    const parent = parentAtomsAtStep(step);
    const daughter = TOTAL_ATOMS - parent;
    if (daughter === 0) return "1:0";
    const denom = Math.round(daughter / parent);
    return `1:${denom}`;
  }
  function formatPercent(pct) {
    if (pct >= 100) return "100%";
    if (Number.isInteger(pct)) return `${pct}.0%`;
    if (pct >= 10) return `${pct.toFixed(1)}%`;
    return `${pct.toFixed(2)}%`;
  }
  function formatAge(isotopeId, step) {
    if (step <= 0) return "0 years (Modern)";
    const yrs = ISOTOPES[isotopeId].halfLifeYears * step;
    if (yrs >= 1e9) {
      return `${(yrs / 1e9).toFixed(2)} Billion yrs`;
    }
    if (yrs >= 1e6) {
      return `${(yrs / 1e6).toFixed(1)} Million yrs`;
    }
    return `${yrs.toLocaleString("en-US")} yrs`;
  }

  // src/platform.ts
  var STORAGE_KEY = "isotope_time_lab_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    solvedIds: [],
    score: 0,
    muted: false
  };
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    const mem = memoryStore.get(key);
    return mem ? JSON.parse(mem) : null;
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    memoryStore.set(key, serialized);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
    }
  }
  async function loadSaveData() {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        const data = await Promise.race([pfStorage.get(STORAGE_KEY), timeout]);
        if (data && Array.isArray(data.solvedIds)) {
          return {
            solvedIds: data.solvedIds,
            score: typeof data.score === "number" ? data.score : 0,
            muted: Boolean(data.muted)
          };
        }
      } catch {
      }
      return { ...DEFAULT_SAVE };
    }
    const local = readLocalFallback(STORAGE_KEY);
    return local ? { ...DEFAULT_SAVE, ...local } : { ...DEFAULT_SAVE };
  }
  function persistSaveData(data) {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      pfStorage.set(STORAGE_KEY, data).catch(() => {
      });
      return;
    }
    writeLocalFallback(STORAGE_KEY, data);
  }
  function hidePlatformGamepad() {
    try {
      window.pillowfort?.gamepad?.setControls(null);
    } catch {
    }
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser.default.Scene {
    bgImage;
    specimenSprite;
    geigerWand;
    deskGraphics;
    chamberGraphics;
    curveGraphics;
    fxGraphics;
    chamberTitleText;
    chamberLegendText;
    curveTitleText;
    curveAxisLabels = [];
    curveYAxisLabels = [];
    specimenCaptionText;
    quantumBannerText;
    sparkEmitter;
    dustEmitter;
    atoms = [];
    currentSpecimen = SPECIMENS[0];
    currentStep = 0;
    elapsedSec = 0;
    scanSweep = 0;
    quantumWave = 0;
    matchPulse = 0;
    layoutMetrics;
    readyCallback;
    constructor() {
      super("LabScene");
    }
    setOnReady(cb) {
      this.readyCallback = cb;
    }
    preload() {
      this.load.image("lab_desk", "assets/backgrounds/lab_desk.png");
      this.load.image("artifact_scroll", "assets/sprites/artifact_scroll.png");
      this.load.image("artifact_wood_mask", "assets/sprites/artifact_wood_mask.png");
      this.load.image("artifact_volcanic_rock", "assets/sprites/artifact_volcanic_rock.png");
      this.load.image("artifact_meteorite", "assets/sprites/artifact_meteorite.png");
      this.load.image("artifact_forgery_scroll", "assets/sprites/artifact_forgery_scroll.png");
      this.load.image("artifact_forgery_idol", "assets/sprites/artifact_forgery_idol.png");
      this.load.image("geiger_wand", "assets/sprites/geiger_wand.png");
    }
    create() {
      this.elapsedSec = 0;
      this.scanSweep = 1;
      this.quantumWave = 0;
      this.matchPulse = 0;
      this.ensureParticleTextures();
      this.bgImage = this.add.image(0, 0, "lab_desk").setOrigin(0.5, 0.5).setDepth(0);
      this.deskGraphics = this.add.graphics().setDepth(2);
      this.specimenSprite = this.add.image(0, 0, this.currentSpecimen.spriteKey).setOrigin(0.5, 0.5).setDepth(4);
      this.geigerWand = this.add.image(0, 0, "geiger_wand").setOrigin(0.5, 0.5).setAngle(-22).setDepth(6);
      this.chamberGraphics = this.add.graphics().setDepth(5);
      this.curveGraphics = this.add.graphics().setDepth(5);
      this.fxGraphics = this.add.graphics().setDepth(12);
      this.dustEmitter = this.add.particles(0, 0, "spark_dot", {
        x: { min: 40, max: 520 },
        y: { min: 60, max: 660 },
        lifespan: { min: 4200, max: 7600 },
        speedX: { min: -6, max: 10 },
        speedY: { min: -12, max: -3 },
        scale: { start: 0.25, end: 0.05 },
        alpha: { start: 0.35, end: 0 },
        tint: [16242836, 16771512],
        frequency: 260,
        blendMode: "ADD"
      });
      this.dustEmitter.setDepth(3);
      this.sparkEmitter = this.add.particles(0, 0, "spark_dot", {
        speed: { min: 80, max: 290 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 520, max: 1100 },
        gravityY: 160,
        tint: [4583576, 10223561, 16242812],
        blendMode: "ADD",
        emitting: false
      });
      this.sparkEmitter.setDepth(15);
      this.chamberTitleText = this.add.text(0, 0, "NUCLEI CHAMBER \u2022 64 ATOMS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#e5c27b"
      }).setDepth(8);
      this.chamberLegendText = this.add.text(0, 0, "\u25CF PARENT   \u25CF DAUGHTER", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#b8d9c7"
      }).setOrigin(1, 0).setDepth(8);
      this.curveTitleText = this.add.text(0, 0, "EXPONENTIAL DECAY CURVE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#e5c27b"
      }).setDepth(8);
      this.specimenCaptionText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f3e6cc",
        stroke: "#1a0f09",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(8);
      this.quantumBannerText = this.add.text(0, 0, "QUANTUM RESET \u2022 100% PARENT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#7ef3ff",
        stroke: "#07222b",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setAlpha(0).setDepth(16);
      this.curveAxisLabels = [];
      for (let i = 0; i <= MAX_HALF_LIFE_STEP; i++) {
        const lbl = this.add.text(0, 0, `${i}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          color: "#9fc4b0"
        }).setOrigin(0.5, 0).setDepth(8);
        this.curveAxisLabels.push(lbl);
      }
      this.curveYAxisLabels = ["100%", "50%", "0%"].map(
        (txt) => this.add.text(0, 0, txt, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "9px",
          color: "#88ad99"
        }).setOrigin(1, 0.5).setDepth(8)
      );
      this.initAtomsForSpecimen(this.currentSpecimen);
      this.applyLayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.readyCallback?.();
    }
    ensureParticleTextures() {
      if (this.textures.exists("spark_dot")) return;
      const tex = this.textures.createCanvas("spark_dot", 32, 32);
      if (!tex) return;
      const ctx = tex.getContext();
      const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,0.85)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
      tex.refresh();
    }
    handleResize(gameSize) {
      this.applyLayout(gameSize.width, gameSize.height);
    }
    applyLayout(width, height) {
      const isCompact = height <= 480 || width <= 900;
      const topInset = isCompact ? 48 : 64;
      const bottomInset = isCompact ? 12 : 20;
      const leftInset = isCompact ? 12 : 18;
      const consoleWidth = isCompact ? Math.min(282, width * 0.37) : Math.min(342, width * 0.34);
      const usableW = Math.max(320, width - consoleWidth - leftInset - 14);
      const usableH = Math.max(220, height - topInset - bottomInset);
      const padW = usableW * 0.43;
      const instX = leftInset + padW + 12;
      const instW = Math.max(180, usableW - padW - 12);
      const chamberH = Math.floor(usableH * 0.55);
      const gapY = isCompact ? 8 : 12;
      const curveH = Math.max(96, usableH - chamberH - gapY);
      this.layoutMetrics = {
        width,
        height,
        topInset,
        consoleWidth,
        specimenX: leftInset + padW * 0.5,
        specimenY: topInset + usableH * 0.48,
        specimenSize: Math.min(padW * 0.78, usableH * 0.62, 270),
        chamberRect: new import_phaser.default.Geom.Rectangle(instX, topInset, instW, chamberH),
        curveRect: new import_phaser.default.Geom.Rectangle(instX, topInset + chamberH + gapY, instW, curveH),
        isCompact
      };
      const bgScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      this.updateSpecimenSpriteScale();
      const wandScale = Math.min(0.42, this.layoutMetrics.specimenSize * 0.68 / 512);
      this.geigerWand.setPosition(
        this.layoutMetrics.specimenX + this.layoutMetrics.specimenSize * 0.44,
        this.layoutMetrics.specimenY + this.layoutMetrics.specimenSize * 0.24
      ).setScale(wandScale);
      this.specimenCaptionText.setPosition(
        this.layoutMetrics.specimenX,
        this.layoutMetrics.specimenY + this.layoutMetrics.specimenSize * 0.52 + 6
      ).setFontSize(isCompact ? "13px" : "15px");
      const cr = this.layoutMetrics.chamberRect;
      const iso = ISOTOPES[this.currentSpecimen.isotope];
      this.chamberTitleText.setPosition(cr.x + 10, cr.y + (isCompact ? 5 : 9)).setFontSize(isCompact ? "10px" : "12px").setText(
        isCompact ? `NUCLEI \u2022 ${iso.parentSymbol}\u2192${iso.daughterSymbol}` : `NUCLEI CHAMBER \u2022 ${iso.parentSymbol} \u2192 ${iso.daughterSymbol}`
      );
      this.chamberLegendText.setPosition(cr.right - 10, cr.y + (isCompact ? 5 : 9)).setFontSize(isCompact ? "9px" : "11px").setText(isCompact ? "\u25CF PAR  \u25CF DAU" : "\u25CF PARENT   \u25CF DAUGHTER");
      const gr = this.layoutMetrics.curveRect;
      this.curveTitleText.setPosition(gr.x + 12, gr.y + (isCompact ? 5 : 8)).setFontSize(isCompact ? "10px" : "12px");
      this.quantumBannerText.setPosition(cr.centerX, cr.centerY);
      this.positionAtomGrid();
    }
    updateSpecimenSpriteScale() {
      if (!this.specimenSprite || !this.layoutMetrics) return;
      const tex = this.textures.get(this.currentSpecimen.spriteKey);
      const frame = tex.getSourceImage();
      const natW = frame?.width || 512;
      const natH = frame?.height || 512;
      const target = this.layoutMetrics.specimenSize;
      const scale = Math.min(target / natW, target / natH);
      this.specimenSprite.setTexture(this.currentSpecimen.spriteKey).setPosition(this.layoutMetrics.specimenX, this.layoutMetrics.specimenY).setScale(scale);
      this.specimenCaptionText.setText(this.currentSpecimen.name);
    }
    initAtomsForSpecimen(specimen) {
      const order = Array.from({ length: TOTAL_ATOMS }, (_, i) => i);
      let seed = (specimen.index + 1) * 9301 + 49297;
      for (let i = order.length - 1; i > 0; i--) {
        seed = seed * 16807 % 2147483647;
        const j = seed % (i + 1);
        [order[i], order[j]] = [order[j], order[i]];
      }
      const parentCount = parentAtomsAtStep(this.currentStep);
      this.atoms = [];
      for (let i = 0; i < TOTAL_ATOMS; i++) {
        const decayOrder = order[i];
        this.atoms.push({
          index: i,
          decayOrder,
          phase: i * 0.73 % (Math.PI * 2),
          flash: 0,
          x: 0,
          y: 0,
          isParent: decayOrder < parentCount
        });
      }
      if (this.layoutMetrics) {
        this.positionAtomGrid();
      }
    }
    positionAtomGrid() {
      const cr = this.layoutMetrics.chamberRect;
      const padX = 18;
      const topPad = this.layoutMetrics.isCompact ? 24 : 32;
      const botPad = 12;
      const gridW = Math.max(80, cr.width - padX * 2);
      const gridH = Math.max(64, cr.height - topPad - botPad);
      const cols = 8;
      const rows = 8;
      const cellW = gridW / cols;
      const cellH = gridH / rows;
      for (let i = 0; i < this.atoms.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        this.atoms[i].x = cr.x + padX + (col + 0.5) * cellW;
        this.atoms[i].y = cr.y + topPad + (row + 0.5) * cellH;
      }
    }
    setSpecimen(specimen, step) {
      this.currentSpecimen = specimen;
      this.currentStep = step;
      this.scanSweep = 1;
      this.matchPulse = 0;
      if (!this.scene.isActive()) return;
      const iso = ISOTOPES[specimen.isotope];
      this.chamberTitleText.setText(
        this.layoutMetrics?.isCompact ? `NUCLEI \u2022 ${iso.parentSymbol}\u2192${iso.daughterSymbol}` : `NUCLEI CHAMBER \u2022 ${iso.parentSymbol} \u2192 ${iso.daughterSymbol}`
      );
      this.initAtomsForSpecimen(specimen);
      this.updateSpecimenSpriteScale();
      const targetScale = this.specimenSprite.scale;
      this.specimenSprite.setScale(targetScale * 0.86).setAlpha(0.35);
      this.tweens.add({
        targets: this.specimenSprite,
        scale: targetScale,
        alpha: 1,
        duration: 280,
        ease: "Back.easeOut"
      });
    }
    setHalfLifeStep(newStep, prevStep) {
      this.currentStep = newStep;
      this.scanSweep = 0.85;
      const parentCount = parentAtomsAtStep(newStep);
      const prevParentCount = parentAtomsAtStep(prevStep);
      for (const atom of this.atoms) {
        const wasParent = atom.decayOrder < prevParentCount;
        const nowParent = atom.decayOrder < parentCount;
        atom.isParent = nowParent;
        if (wasParent !== nowParent) {
          atom.flash = 1;
          if (wasParent && !nowParent && Math.random() < 0.45) {
            this.sparkEmitter.emitParticleAt(atom.x, atom.y, 2);
          }
        }
      }
      if (newStep === this.currentSpecimen.targetHalfLives) {
        this.matchPulse = 1;
      }
    }
    triggerQuantumReset() {
      this.currentStep = 0;
      this.quantumWave = 1;
      for (const atom of this.atoms) {
        atom.isParent = true;
        atom.flash = 1.3;
      }
      const cr = this.layoutMetrics.chamberRect;
      this.quantumBannerText.setPosition(cr.centerX, cr.centerY).setAlpha(1).setScale(0.9);
      this.tweens.killTweensOf(this.quantumBannerText);
      this.tweens.add({
        targets: this.quantumBannerText,
        y: cr.centerY - 26,
        scale: 1.05,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut"
      });
      this.sparkEmitter.setParticleTint([6219775, 11074047, 16245148]);
      this.sparkEmitter.emitParticleAt(cr.centerX, cr.centerY, 34);
    }
    triggerCelebration(isForgery) {
      const tints = isForgery ? [16739179, 16242812, 4583576] : [4583576, 9306046, 16244860];
      this.sparkEmitter.setParticleTint(tints);
      this.sparkEmitter.emitParticleAt(this.layoutMetrics.specimenX, this.layoutMetrics.specimenY, 44);
      this.sparkEmitter.emitParticleAt(
        this.layoutMetrics.chamberRect.centerX,
        this.layoutMetrics.chamberRect.centerY,
        26
      );
      this.matchPulse = 1.4;
    }
    stepSimulation(dtSec) {
      this.elapsedSec += dtSec;
      if (this.scanSweep > 0) this.scanSweep = Math.max(0, this.scanSweep - dtSec * 1.4);
      if (this.quantumWave > 0) this.quantumWave = Math.max(0, this.quantumWave - dtSec * 1.2);
      if (this.matchPulse > 0) this.matchPulse = Math.max(0, this.matchPulse - dtSec * 1.1);
      for (const atom of this.atoms) {
        if (atom.flash > 0) {
          atom.flash = Math.max(0, atom.flash - dtSec * 2.4);
        }
      }
      if (this.specimenSprite && this.layoutMetrics) {
        const bob = Math.sin(this.elapsedSec * 1.9) * 3.5;
        this.specimenSprite.y = this.layoutMetrics.specimenY + bob;
        const wandBob = Math.sin(this.elapsedSec * 2.6 + 1.1) * 3;
        this.geigerWand.y = this.layoutMetrics.specimenY + this.layoutMetrics.specimenSize * 0.24 + wandBob;
        this.geigerWand.angle = -22 + Math.sin(this.elapsedSec * 1.7) * 3.5;
      }
      this.drawDeskReticle();
      this.drawNucleiChamber();
      this.drawDecayCurve();
      this.drawEffects();
    }
    update(_time, delta) {
      const dtSec = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dtSec);
    }
    drawDeskReticle() {
      const g = this.deskGraphics;
      g.clear();
      const { specimenX, specimenY, specimenSize } = this.layoutMetrics;
      const radius = specimenSize * 0.54;
      g.lineStyle(2, 13212754, 0.55);
      g.strokeCircle(specimenX, specimenY, radius);
      g.lineStyle(1, 4583576, 0.28 + Math.sin(this.elapsedSec * 3) * 0.1);
      g.strokeCircle(specimenX, specimenY, radius * 0.92);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        const x1 = specimenX + Math.cos(a) * (radius - 4);
        const y1 = specimenY + Math.sin(a) * (radius - 4);
        const x2 = specimenX + Math.cos(a) * (radius + 5);
        const y2 = specimenY + Math.sin(a) * (radius + 5);
        g.lineStyle(1.5, 15057531, 0.45);
        g.lineBetween(x1, y1, x2, y2);
      }
    }
    drawNucleiChamber() {
      const g = this.chamberGraphics;
      g.clear();
      const cr = this.layoutMetrics.chamberRect;
      const iso = ISOTOPES[this.currentSpecimen.isotope];
      g.fillStyle(1120790, 0.92);
      g.fillRoundedRect(cr.x, cr.y, cr.width, cr.height, 8);
      g.lineStyle(2.5, 12094276, 0.95);
      g.strokeRoundedRect(cr.x, cr.y, cr.width, cr.height, 8);
      g.lineStyle(1, 15057531, 0.35);
      g.strokeRoundedRect(cr.x + 3, cr.y + 3, cr.width - 6, cr.height - 6, 6);
      const topPad = this.layoutMetrics.isCompact ? 22 : 30;
      g.lineStyle(1, 2770232, 0.45);
      g.lineBetween(cr.x + 10, cr.y + topPad - 2, cr.right - 10, cr.y + topPad - 2);
      const cellMin = Math.min((cr.width - 36) / 8, (cr.height - topPad - 12) / 8);
      const atomRadius = Math.max(4.5, Math.min(11, cellMin * 0.34));
      for (const atom of this.atoms) {
        const pulse = 0.88 + Math.sin(this.elapsedSec * 3.8 + atom.phase) * 0.12;
        if (atom.isParent) {
          const glowR = atomRadius * (1.55 + atom.flash * 0.7) * pulse;
          g.fillStyle(iso.parentColorHex, 0.22 + atom.flash * 0.35);
          g.fillCircle(atom.x, atom.y, glowR);
          g.fillStyle(iso.parentColorHex, 0.95);
          g.fillCircle(atom.x, atom.y, atomRadius);
          g.fillStyle(16777215, 0.72);
          g.fillCircle(atom.x - atomRadius * 0.28, atom.y - atomRadius * 0.28, atomRadius * 0.28);
        } else {
          if (atom.flash > 0.05) {
            g.fillStyle(16245387, atom.flash * 0.7);
            g.fillCircle(atom.x, atom.y, atomRadius * (1.5 + atom.flash));
          }
          g.fillStyle(iso.daughterColorHex, 0.72);
          g.fillCircle(atom.x, atom.y, atomRadius * 0.76);
          g.lineStyle(1, 11057865, 0.45);
          g.strokeCircle(atom.x, atom.y, atomRadius * 0.76);
        }
      }
    }
    drawDecayCurve() {
      const g = this.curveGraphics;
      g.clear();
      const gr = this.layoutMetrics.curveRect;
      const iso = ISOTOPES[this.currentSpecimen.isotope];
      g.fillStyle(857618, 0.94);
      g.fillRoundedRect(gr.x, gr.y, gr.width, gr.height, 8);
      g.lineStyle(2.5, 12094276, 0.95);
      g.strokeRoundedRect(gr.x, gr.y, gr.width, gr.height, 8);
      const padLeft = 38;
      const padRight = 18;
      const padTop = this.layoutMetrics.isCompact ? 24 : 30;
      const padBottom = this.layoutMetrics.isCompact ? 20 : 24;
      const plotX = gr.x + padLeft;
      const plotY = gr.y + padTop;
      const plotW = Math.max(80, gr.width - padLeft - padRight);
      const plotH = Math.max(44, gr.height - padTop - padBottom);
      if (this.curveYAxisLabels.length === 3) {
        this.curveYAxisLabels[0].setPosition(plotX - 5, plotY);
        this.curveYAxisLabels[1].setPosition(plotX - 5, plotY + plotH * 0.5);
        this.curveYAxisLabels[2].setPosition(plotX - 5, plotY + plotH);
      }
      g.lineStyle(1, 2310196, 0.65);
      for (let p = 0; p <= 4; p++) {
        const y = plotY + p / 4 * plotH;
        g.lineBetween(plotX, y, plotX + plotW, y);
      }
      for (let s = 0; s <= MAX_HALF_LIFE_STEP; s++) {
        const x = plotX + s / MAX_HALF_LIFE_STEP * plotW;
        g.lineBetween(x, plotY, x, plotY + plotH);
        const lbl = this.curveAxisLabels[s];
        if (lbl) {
          lbl.setPosition(x, plotY + plotH + 3).setVisible(true);
        }
      }
      g.lineStyle(2.5, iso.parentColorHex, 0.9);
      g.beginPath();
      const samples = 48;
      for (let i = 0; i <= samples; i++) {
        const t = i / samples * MAX_HALF_LIFE_STEP;
        const pct = 100 * Math.pow(0.5, t);
        const px = plotX + t / MAX_HALF_LIFE_STEP * plotW;
        const py = plotY + (1 - pct / 100) * plotH;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
      const targetPct = parentPercentAtStep(this.currentSpecimen.targetHalfLives);
      const targetY = plotY + (1 - targetPct / 100) * plotH;
      const isMatched = this.currentStep === this.currentSpecimen.targetHalfLives;
      const targetColor = isMatched ? 4583576 : 16102978;
      g.lineStyle(2, targetColor, 0.9);
      const dashLen = 7;
      for (let dx = 0; dx < plotW; dx += dashLen * 2) {
        g.lineBetween(plotX + dx, targetY, Math.min(plotX + plotW, plotX + dx + dashLen), targetY);
      }
      const curPct = parentPercentAtStep(this.currentStep);
      const curX = plotX + this.currentStep / MAX_HALF_LIFE_STEP * plotW;
      const curY = plotY + (1 - curPct / 100) * plotH;
      g.lineStyle(1.5, 4583576, 0.45);
      g.lineBetween(curX, curY, curX, plotY + plotH);
      const ringR = 7 + Math.sin(this.elapsedSec * 5) * 2 + this.matchPulse * 6;
      g.lineStyle(2, isMatched ? 4583576 : 16777215, 0.85);
      g.strokeCircle(curX, curY, ringR);
      g.fillStyle(isMatched ? 4583576 : 16777215, 1);
      g.fillCircle(curX, curY, 5);
    }
    drawEffects() {
      const g = this.fxGraphics;
      g.clear();
      if (this.scanSweep > 0.01) {
        const { specimenX, specimenY, specimenSize } = this.layoutMetrics;
        const half = specimenSize * 0.46;
        const y = specimenY - half + (1 - this.scanSweep) * half * 2;
        g.lineStyle(2.5, 4583576, this.scanSweep * 0.85);
        g.lineBetween(specimenX - half, y, specimenX + half, y);
        g.fillStyle(4583576, this.scanSweep * 0.14);
        g.fillRect(specimenX - half, y - 8, half * 2, 16);
      }
      if (this.quantumWave > 0.01) {
        const cr = this.layoutMetrics.chamberRect;
        const maxR = Math.max(cr.width, cr.height) * 0.72;
        const r = (1 - this.quantumWave) * maxR;
        g.lineStyle(4, 6219775, this.quantumWave * 0.9);
        g.strokeCircle(cr.centerX, cr.centerY, r);
        g.lineStyle(2, 16777215, this.quantumWave * 0.65);
        g.strokeCircle(cr.centerX, cr.centerY, r * 0.72);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui.ts
  var LabUI = class extends eventemitter3_default {
    hudLayer = document.getElementById("hud-layer");
    titleOverlay = document.getElementById("title-overlay");
    factOverlay = document.getElementById("fact-overlay");
    guideOverlay = document.getElementById("guide-overlay");
    hintBanner = document.getElementById("hint-banner");
    caseLabel = document.getElementById("hud-case-label");
    isotopeTag = document.getElementById("hud-isotope-tag");
    scoreBadge = document.getElementById("hud-score");
    btnMute = document.getElementById("btn-mute");
    btnGuide = document.getElementById("btn-guide");
    dossierTitle = document.getElementById("dossier-title");
    dossierWing = document.getElementById("dossier-wing");
    dossierNote = document.getElementById("dossier-note");
    specTarget = document.getElementById("spec-target");
    specCurrent = document.getElementById("spec-current");
    specAge = document.getElementById("spec-age");
    clockUnit = document.getElementById("clock-halflife-unit");
    clockStepDisplay = document.getElementById("clock-step-display");
    geigerCpmVal = document.getElementById("geiger-cpm-val");
    geigerBarFill = document.getElementById("geiger-bar-fill");
    btnStepBack = document.getElementById("btn-step-back");
    btnStepFwd = document.getElementById("btn-step-fwd");
    btnLockIn = document.getElementById("btn-lock-in");
    btnFlagForgery = document.getElementById("btn-flag-forgery");
    archiveDots = document.getElementById("archive-dots");
    btnStart = document.getElementById("btn-start");
    titleControlsHint = document.getElementById("title-controls-hint");
    factStamp = document.getElementById("fact-stamp");
    factTitle = document.getElementById("fact-title");
    factEra = document.getElementById("fact-era");
    factBody = document.getElementById("fact-body");
    factUnlockBanner = document.getElementById("fact-unlock-banner");
    btnFactNext = document.getElementById("btn-fact-next");
    btnGuideClose = document.getElementById("btn-guide-close");
    hintTimeout = null;
    constructor() {
      super();
      this.bindEvents();
      this.updatePointerHint();
    }
    updatePointerHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleControlsHint.textContent = "Tap \u22121 / +1 HL to Step Clock \u2022 Tap Lock In Era";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.emit("start"));
      this.btnStepBack.addEventListener("click", () => this.emit("stepBackward"));
      this.btnStepFwd.addEventListener("click", () => this.emit("stepForward"));
      this.btnLockIn.addEventListener("click", () => this.emit("lockIn"));
      this.btnFlagForgery.addEventListener("click", () => this.emit("flagForgery"));
      this.btnMute.addEventListener("click", () => this.emit("toggleMute"));
      this.btnFactNext.addEventListener("click", () => {
        this.hideFactModal();
        this.emit("nextCase");
      });
      this.btnGuide.addEventListener("click", () => {
        this.guideOverlay.classList.remove("hud-hidden");
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.guideOverlay.classList.add("hud-hidden");
      });
    }
    setStartReady(ready) {
      this.btnStart.disabled = !ready;
    }
    showTitle() {
      this.titleOverlay.classList.remove("hud-hidden");
      this.hudLayer.classList.add("hud-hidden");
      this.factOverlay.classList.add("hud-hidden");
      this.guideOverlay.classList.add("hud-hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hud-hidden");
      this.hudLayer.classList.remove("hud-hidden");
    }
    isModalOpen() {
      return !this.titleOverlay.classList.contains("hud-hidden") || !this.factOverlay.classList.contains("hud-hidden") || !this.guideOverlay.classList.contains("hud-hidden");
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "AUDIO ON";
    }
    renderState(params) {
      const { specimen, step, score, solvedIds, forgeryWingUnlocked } = params;
      const iso = ISOTOPES[specimen.isotope];
      this.caseLabel.textContent = `CASE ${specimen.index + 1}/${SPECIMENS.length}`;
      this.isotopeTag.textContent = `${iso.id} \u2022 ${iso.halfLifeLabel}`;
      this.isotopeTag.className = specimen.isForgery ? "isotope-tag forgery" : iso.tagClass;
      this.scoreBadge.textContent = `DATED ${solvedIds.size}/${SPECIMENS.length} \u2022 ${score} PTS`;
      this.dossierTitle.textContent = specimen.name;
      this.dossierWing.textContent = specimen.wing === "forgery" ? "FORGERY WING" : "STANDARD";
      this.dossierWing.className = specimen.wing === "forgery" ? "dossier-wing forgery-wing" : "dossier-wing";
      this.dossierNote.textContent = specimen.dossierNote;
      const targetPct = parentPercentAtStep(specimen.targetHalfLives);
      const targetRatio = formatRatio(specimen.targetHalfLives);
      this.specTarget.textContent = `${formatPercent(targetPct)} (${targetRatio})`;
      const curAtoms = parentAtomsAtStep(step);
      const curPct = parentPercentAtStep(step);
      const curRatio = formatRatio(step);
      const isMatched = step === specimen.targetHalfLives;
      this.specCurrent.textContent = `${formatPercent(curPct)} (${curRatio})`;
      this.specCurrent.className = isMatched ? "spec-val match" : "spec-val";
      this.specAge.textContent = formatAge(specimen.isotope, step);
      this.clockUnit.textContent = `1 HL = ${iso.halfLifeLabel}`;
      this.clockStepDisplay.innerHTML = `${step} HL<small>${curAtoms} / ${TOTAL_ATOMS}</small>`;
      const cpm = Math.round(curAtoms * 10);
      this.geigerCpmVal.textContent = `${cpm} CPM`;
      this.geigerBarFill.style.width = `${Math.max(2, curPct)}%`;
      this.btnStepBack.disabled = step <= 0;
      if (step >= MAX_HALF_LIFE_STEP) {
        this.btnStepFwd.textContent = "RESET";
        this.btnStepFwd.classList.add("quantum-ready");
        this.btnStepFwd.title = "Over-decay past 1 atom to trigger Quantum Reset";
      } else {
        this.btnStepFwd.textContent = "+1 HL";
        this.btnStepFwd.classList.remove("quantum-ready");
        this.btnStepFwd.title = "Step forward 1 half-life (50% decay)";
      }
      if (forgeryWingUnlocked || specimen.wing === "forgery") {
        this.btnFlagForgery.classList.remove("hud-hidden");
      } else {
        this.btnFlagForgery.classList.add("hud-hidden");
      }
      this.renderArchiveDots(specimen.index, solvedIds, forgeryWingUnlocked);
    }
    renderArchiveDots(activeIndex, solvedIds, forgeryWingUnlocked) {
      this.archiveDots.innerHTML = "";
      SPECIMENS.forEach((spec, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const locked = spec.wing === "forgery" && !forgeryWingUnlocked;
        const solved = solvedIds.has(spec.id);
        const classes = ["case-dot"];
        if (idx === activeIndex) classes.push("active");
        if (solved) classes.push("solved");
        if (locked) classes.push("locked");
        if (spec.wing === "forgery") classes.push("forgery-slot");
        btn.className = classes.join(" ");
        btn.disabled = locked;
        btn.textContent = locked ? `F${idx - STANDARD_CASE_COUNT + 1}` : solved ? "\u2713" : `${idx + 1}`;
        btn.title = locked ? `Master all ${STANDARD_CASE_COUNT} standard specimens to unlock Special Exhibit` : `${spec.name} (${spec.isotope})`;
        btn.addEventListener("click", () => {
          if (!locked) this.emit("selectCase", idx);
        });
        this.archiveDots.appendChild(btn);
      });
    }
    showHint(message, tone = "hint") {
      if (this.hintTimeout !== null) {
        window.clearTimeout(this.hintTimeout);
      }
      this.hintBanner.textContent = message;
      this.hintBanner.className = `brass-plate visible ${tone === "hint" ? "" : tone}`;
      this.hintTimeout = window.setTimeout(() => {
        this.hintBanner.classList.remove("visible");
        this.hintTimeout = null;
      }, 4200);
    }
    showFactModal(params) {
      const { specimen, justUnlockedForgeryWing, allSolved } = params;
      this.factStamp.textContent = specimen.isForgery ? "FORGERY EXPOSED" : "ERA CONFIRMED";
      this.factStamp.className = specimen.isForgery ? "fact-stamp forgery" : "fact-stamp";
      this.factTitle.textContent = specimen.name;
      this.factEra.textContent = `${specimen.eraName} \u2022 ${specimen.isotope}`;
      this.factBody.textContent = specimen.museumFact;
      if (justUnlockedForgeryWing) {
        this.factUnlockBanner.classList.remove("hud-hidden");
      } else {
        this.factUnlockBanner.classList.add("hud-hidden");
      }
      this.btnFactNext.textContent = allSolved ? "PLAY AGAIN / EXPLORE" : "NEXT SPECIMEN";
      this.factOverlay.classList.remove("hud-hidden");
    }
    hideFactModal() {
      this.factOverlay.classList.add("hud-hidden");
    }
  };

  // src/main.ts
  var IsotopeTimeLabApp = class {
    game;
    scene;
    ui;
    audio;
    screen = "title";
    currentCaseIndex = 0;
    halfLifeStep = 0;
    score = 0;
    solvedIds = /* @__PURE__ */ new Set();
    quantumResets = 0;
    paused = false;
    constructor() {
      this.audio = new AudioManager(false);
      this.ui = new LabUI();
      this.ui.setStartReady(false);
      hidePlatformGamepad();
      this.bindUI();
      this.bindKeyboard();
      this.bootPhaser();
      this.hydrateProgress();
      this.registerWindowHandle();
    }
    get currentSpecimen() {
      return SPECIMENS[this.currentCaseIndex];
    }
    get forgeryWingUnlocked() {
      let standardSolved = 0;
      for (let i = 0; i < STANDARD_CASE_COUNT; i++) {
        if (this.solvedIds.has(SPECIMENS[i].id)) standardSolved++;
      }
      return standardSolved >= STANDARD_CASE_COUNT;
    }
    bootPhaser() {
      this.scene = new LabScene();
      this.scene.setOnReady(() => {
        this.ui.setStartReady(true);
        this.scene.setSpecimen(this.currentSpecimen, this.halfLifeStep);
        this.syncUI();
      });
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#1d120c",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      };
      this.game = new import_phaser2.default.Game(config);
      this.game.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
    async hydrateProgress() {
      const save = await loadSaveData();
      this.solvedIds = new Set(save.solvedIds.filter((id) => SPECIMENS.some((s) => s.id === id)));
      this.score = save.score;
      this.audio.setMuted(save.muted);
      this.ui.setMuted(save.muted);
      this.syncUI();
    }
    saveProgress() {
      persistSaveData({
        solvedIds: Array.from(this.solvedIds),
        score: this.score,
        muted: this.audio.isMuted()
      });
    }
    bindUI() {
      this.ui.on("start", () => this.startGame());
      this.ui.on("stepForward", () => this.stepForward());
      this.ui.on("stepBackward", () => this.stepBackward());
      this.ui.on("lockIn", () => this.submitEstimate());
      this.ui.on("flagForgery", () => this.flagForgery());
      this.ui.on("selectCase", (idx) => this.selectCase(idx));
      this.ui.on("nextCase", () => this.advanceToNextCase());
      this.ui.on("toggleMute", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.ui.setMuted(muted);
        this.saveProgress();
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (this.ui.isModalOpen()) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.ui.hideFactModal();
            this.advanceToNextCase();
          }
          return;
        }
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          this.stepForward();
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          this.stepBackward();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.submitEstimate();
        } else if (e.key === "f" || e.key === "F") {
          if (this.forgeryWingUnlocked || this.currentSpecimen.wing === "forgery") {
            e.preventDefault();
            this.flagForgery();
          }
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          this.triggerQuantumReset();
        } else if (e.key === "m" || e.key === "M") {
          this.audio.unlock();
          const muted = this.audio.toggleMute();
          this.ui.setMuted(muted);
          this.saveProgress();
        }
      });
    }
    startGame() {
      this.audio.unlock();
      this.screen = "playing";
      this.ui.showGameplay();
      this.audio.playGeigerClick(0, 0.16);
      this.audio.playGeigerClick(0.06, 0.12);
      this.syncUI();
    }
    selectCase(index) {
      if (index < 0 || index >= SPECIMENS.length) return;
      const spec = SPECIMENS[index];
      if (spec.wing === "forgery" && !this.forgeryWingUnlocked) {
        this.ui.showHint(
          `Master all ${STANDARD_CASE_COUNT} standard specimens to unlock the Special Forgery Wing!`,
          "hint"
        );
        return;
      }
      this.audio.unlock();
      this.currentCaseIndex = index;
      this.halfLifeStep = 0;
      this.scene.setSpecimen(spec, 0);
      this.audio.playGeigerClick(0, 0.14);
      this.syncUI();
    }
    stepForward() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      if (this.halfLifeStep >= MAX_HALF_LIFE_STEP) {
        this.triggerQuantumReset();
        return;
      }
      const prev = this.halfLifeStep;
      this.halfLifeStep += 1;
      this.scene.setHalfLifeStep(this.halfLifeStep, prev);
      const ratio = parentAtomsAtStep(this.halfLifeStep) / 64;
      this.audio.playClockStep(true, ratio);
      navigator.vibrate?.(10);
      this.syncUI();
    }
    stepBackward() {
      if (this.screen !== "playing" || this.halfLifeStep <= 0) return;
      this.audio.unlock();
      const prev = this.halfLifeStep;
      this.halfLifeStep -= 1;
      this.scene.setHalfLifeStep(this.halfLifeStep, prev);
      const ratio = parentAtomsAtStep(this.halfLifeStep) / 64;
      this.audio.playClockStep(false, ratio);
      navigator.vibrate?.(8);
      this.syncUI();
    }
    triggerQuantumReset() {
      this.halfLifeStep = 0;
      this.quantumResets += 1;
      this.scene.triggerQuantumReset();
      this.audio.playQuantumReset();
      navigator.vibrate?.(20);
      this.ui.showHint(
        "Quantum Reset! Stepping past 1 atom tunneled all 64 nuclei back to 100% parent state.",
        "quantum"
      );
      this.syncUI();
    }
    submitEstimate() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      const spec = this.currentSpecimen;
      if (spec.isForgery) {
        if (this.halfLifeStep === 0) {
          this.ui.showHint(
            "100% parent isotope means 0 half-lives have passed! Click FLAG AS FORGERY to expose this fake.",
            "hint"
          );
        } else {
          this.ui.showHint(
            "Check the Mass-Spec reading! 100% parent remains (0 HL) \u2014 step back to 0 HL and Flag as Forgery!",
            "hint"
          );
        }
        this.audio.playHintNudge();
        return;
      }
      if (this.halfLifeStep === spec.targetHalfLives) {
        this.completeSpecimen(spec);
      } else if (this.halfLifeStep < spec.targetHalfLives) {
        this.audio.playHintNudge();
        this.ui.showHint(
          "Too young! Too much parent isotope remains \u2014 step forward (+1 HL) to decay more nuclei.",
          "hint"
        );
      } else {
        this.audio.playHintNudge();
        this.ui.showHint(
          "Too old! Too little parent isotope remains \u2014 step backward (\u22121 HL) to match the target curve.",
          "hint"
        );
      }
    }
    flagForgery() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      const spec = this.currentSpecimen;
      if (!spec.isForgery) {
        this.audio.playHintNudge();
        this.ui.showHint(
          "Authentic decay signature detected! This artifact is genuine \u2014 date its era instead.",
          "hint"
        );
        return;
      }
      if (this.halfLifeStep !== 0) {
        this.audio.playHintNudge();
        this.ui.showHint(
          "Align the clock to 0 HL (100% parent) first to verify zero radioactive decay before flagging!",
          "hint"
        );
        return;
      }
      this.completeSpecimen(spec);
    }
    completeSpecimen(spec) {
      const wasForgeryUnlocked = this.forgeryWingUnlocked;
      const newlySolved = !this.solvedIds.has(spec.id);
      if (newlySolved) {
        this.solvedIds.add(spec.id);
        this.score += spec.isForgery ? 250 : 150;
        this.saveProgress();
      }
      const justUnlockedForgeryWing = !wasForgeryUnlocked && this.forgeryWingUnlocked;
      const allSolved = this.solvedIds.size >= SPECIMENS.length;
      this.scene.triggerCelebration(spec.isForgery);
      if (spec.isForgery) {
        this.audio.playForgeryBust();
      } else {
        this.audio.playSuccess();
      }
      navigator.vibrate?.(25);
      this.syncUI();
      this.ui.showFactModal({
        specimen: spec,
        justUnlockedForgeryWing,
        allSolved
      });
    }
    advanceToNextCase() {
      const unlockedCount = this.forgeryWingUnlocked ? SPECIMENS.length : STANDARD_CASE_COUNT;
      for (let offset = 1; offset <= unlockedCount; offset++) {
        const candidate = (this.currentCaseIndex + offset) % unlockedCount;
        if (!this.solvedIds.has(SPECIMENS[candidate].id)) {
          this.selectCase(candidate);
          return;
        }
      }
      const nextIdx = (this.currentCaseIndex + 1) % unlockedCount;
      this.selectCase(nextIdx);
    }
    syncUI() {
      this.ui.renderState({
        specimen: this.currentSpecimen,
        step: this.halfLifeStep,
        score: this.score,
        solvedIds: this.solvedIds,
        forgeryWingUnlocked: this.forgeryWingUnlocked
      });
    }
    getSnapshot() {
      const parentAtoms = parentAtomsAtStep(this.halfLifeStep);
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        currentCaseIndex: this.currentCaseIndex,
        currentCaseId: this.currentSpecimen.id,
        halfLifeStep: this.halfLifeStep,
        parentAtoms,
        daughterAtoms: 64 - parentAtoms,
        targetHalfLives: this.currentSpecimen.targetHalfLives,
        solvedCount: this.solvedIds.size,
        totalCases: SPECIMENS.length,
        forgeryWingUnlocked: this.forgeryWingUnlocked,
        quantumResets: this.quantumResets,
        player: {
          caseIndex: this.currentCaseIndex,
          halfLifeStep: this.halfLifeStep,
          parentPercent: parentPercentAtStep(this.halfLifeStep)
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.scene?.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
          self.game?.loop.sleep();
        },
        resume() {
          self.paused = false;
          self.game?.loop.wake();
        },
        stepForward: () => self.stepForward(),
        stepBackward: () => self.stepBackward(),
        submitEstimate: () => self.submitEstimate(),
        flagForgery: () => self.flagForgery(),
        selectCase: (index) => self.selectCase(index),
        startGame: () => self.startGame()
      };
      window.game = handle;
    }
  };
  document.fonts.ready.finally(() => {
    new IsotopeTimeLabApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXVYTUJHbC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvc3BlY2ltZW5zLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7XG4gIE1BWF9IQUxGX0xJRkVfU1RFUCxcbiAgU1BFQ0lNRU5TLFxuICBTVEFOREFSRF9DQVNFX0NPVU5ULFxuICBwYXJlbnRBdG9tc0F0U3RlcCxcbiAgcGFyZW50UGVyY2VudEF0U3RlcCxcbn0gZnJvbSAnLi9kYXRhL3NwZWNpbWVucyc7XG5pbXBvcnQgeyBoaWRlUGxhdGZvcm1HYW1lcGFkLCBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIEdhbWVTdGF0ZVNuYXBzaG90LCBTY3JlZW5Nb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWknO1xuXG5jbGFzcyBJc290b3BlVGltZUxhYkFwcCB7XG4gIHByaXZhdGUgZ2FtZSE6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHNjZW5lITogTGFiU2NlbmU7XG4gIHByaXZhdGUgdWk6IExhYlVJO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGN1cnJlbnRDYXNlSW5kZXggPSAwO1xuICBwcml2YXRlIGhhbGZMaWZlU3RlcCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHNvbHZlZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHF1YW50dW1SZXNldHMgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKGZhbHNlKTtcbiAgICB0aGlzLnVpID0gbmV3IExhYlVJKCk7XG4gICAgdGhpcy51aS5zZXRTdGFydFJlYWR5KGZhbHNlKTtcblxuICAgIGhpZGVQbGF0Zm9ybUdhbWVwYWQoKTtcbiAgICB0aGlzLmJpbmRVSSgpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5ib290UGhhc2VyKCk7XG4gICAgdGhpcy5oeWRyYXRlUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50U3BlY2ltZW4oKSB7XG4gICAgcmV0dXJuIFNQRUNJTUVOU1t0aGlzLmN1cnJlbnRDYXNlSW5kZXhdO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgZm9yZ2VyeVdpbmdVbmxvY2tlZCgpOiBib29sZWFuIHtcbiAgICBsZXQgc3RhbmRhcmRTb2x2ZWQgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU1RBTkRBUkRfQ0FTRV9DT1VOVDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zb2x2ZWRJZHMuaGFzKFNQRUNJTUVOU1tpXS5pZCkpIHN0YW5kYXJkU29sdmVkKys7XG4gICAgfVxuICAgIHJldHVybiBzdGFuZGFyZFNvbHZlZCA+PSBTVEFOREFSRF9DQVNFX0NPVU5UO1xuICB9XG5cbiAgcHJpdmF0ZSBib290UGhhc2VyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmUgPSBuZXcgTGFiU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgICAgdGhpcy51aS5zZXRTdGFydFJlYWR5KHRydWUpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRTcGVjaW1lbih0aGlzLmN1cnJlbnRTcGVjaW1lbiwgdGhpcy5oYWxmTGlmZVN0ZXApO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFkMTIwYycsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH07XG5cbiAgICB0aGlzLmdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMuZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlUHJvZ3Jlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3Qgc2F2ZSA9IGF3YWl0IGxvYWRTYXZlRGF0YSgpO1xuICAgIHRoaXMuc29sdmVkSWRzID0gbmV3IFNldChzYXZlLnNvbHZlZElkcy5maWx0ZXIoKGlkKSA9PiBTUEVDSU1FTlMuc29tZSgocykgPT4gcy5pZCA9PT0gaWQpKSk7XG4gICAgdGhpcy5zY29yZSA9IHNhdmUuc2NvcmU7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChzYXZlLm11dGVkKTtcbiAgICB0aGlzLnVpLnNldE11dGVkKHNhdmUubXV0ZWQpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHNhdmVQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBwZXJzaXN0U2F2ZURhdGEoe1xuICAgICAgc29sdmVkSWRzOiBBcnJheS5mcm9tKHRoaXMuc29sdmVkSWRzKSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVUkoKTogdm9pZCB7XG4gICAgdGhpcy51aS5vbignc3RhcnQnLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLnVpLm9uKCdzdGVwRm9yd2FyZCcsICgpID0+IHRoaXMuc3RlcEZvcndhcmQoKSk7XG4gICAgdGhpcy51aS5vbignc3RlcEJhY2t3YXJkJywgKCkgPT4gdGhpcy5zdGVwQmFja3dhcmQoKSk7XG4gICAgdGhpcy51aS5vbignbG9ja0luJywgKCkgPT4gdGhpcy5zdWJtaXRFc3RpbWF0ZSgpKTtcbiAgICB0aGlzLnVpLm9uKCdmbGFnRm9yZ2VyeScsICgpID0+IHRoaXMuZmxhZ0ZvcmdlcnkoKSk7XG4gICAgdGhpcy51aS5vbignc2VsZWN0Q2FzZScsIChpZHgpID0+IHRoaXMuc2VsZWN0Q2FzZShpZHgpKTtcbiAgICB0aGlzLnVpLm9uKCduZXh0Q2FzZScsICgpID0+IHRoaXMuYWR2YW5jZVRvTmV4dENhc2UoKSk7XG4gICAgdGhpcy51aS5vbigndG9nZ2xlTXV0ZScsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51aS5zZXRNdXRlZChtdXRlZCk7XG4gICAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudWkuaGlkZUZhY3RNb2RhbCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dENhc2UoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RlcEZvcndhcmQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RlcEJhY2t3YXJkKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN1Ym1pdEVzdGltYXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZicgfHwgZS5rZXkgPT09ICdGJykge1xuICAgICAgICBpZiAodGhpcy5mb3JnZXJ5V2luZ1VubG9ja2VkIHx8IHRoaXMuY3VycmVudFNwZWNpbWVuLndpbmcgPT09ICdmb3JnZXJ5Jykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmZsYWdGb3JnZXJ5KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyUXVhbnR1bVJlc2V0KCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVkKG11dGVkKTtcbiAgICAgICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUdlaWdlckNsaWNrKDAsIDAuMTYpO1xuICAgIHRoaXMuYXVkaW8ucGxheUdlaWdlckNsaWNrKDAuMDYsIDAuMTIpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0Q2FzZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBTUEVDSU1FTlMubGVuZ3RoKSByZXR1cm47XG4gICAgY29uc3Qgc3BlYyA9IFNQRUNJTUVOU1tpbmRleF07XG4gICAgaWYgKHNwZWMud2luZyA9PT0gJ2ZvcmdlcnknICYmICF0aGlzLmZvcmdlcnlXaW5nVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudWkuc2hvd0hpbnQoXG4gICAgICAgIGBNYXN0ZXIgYWxsICR7U1RBTkRBUkRfQ0FTRV9DT1VOVH0gc3RhbmRhcmQgc3BlY2ltZW5zIHRvIHVubG9jayB0aGUgU3BlY2lhbCBGb3JnZXJ5IFdpbmchYCxcbiAgICAgICAgJ2hpbnQnXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuY3VycmVudENhc2VJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuaGFsZkxpZmVTdGVwID0gMDtcbiAgICB0aGlzLnNjZW5lLnNldFNwZWNpbWVuKHNwZWMsIDApO1xuICAgIHRoaXMuYXVkaW8ucGxheUdlaWdlckNsaWNrKDAsIDAuMTQpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcEZvcndhcmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuXG4gICAgaWYgKHRoaXMuaGFsZkxpZmVTdGVwID49IE1BWF9IQUxGX0xJRkVfU1RFUCkge1xuICAgICAgdGhpcy50cmlnZ2VyUXVhbnR1bVJlc2V0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcHJldiA9IHRoaXMuaGFsZkxpZmVTdGVwO1xuICAgIHRoaXMuaGFsZkxpZmVTdGVwICs9IDE7XG4gICAgdGhpcy5zY2VuZS5zZXRIYWxmTGlmZVN0ZXAodGhpcy5oYWxmTGlmZVN0ZXAsIHByZXYpO1xuICAgIGNvbnN0IHJhdGlvID0gcGFyZW50QXRvbXNBdFN0ZXAodGhpcy5oYWxmTGlmZVN0ZXApIC8gNjQ7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xvY2tTdGVwKHRydWUsIHJhdGlvKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEwKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBCYWNrd2FyZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmhhbGZMaWZlU3RlcCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcblxuICAgIGNvbnN0IHByZXYgPSB0aGlzLmhhbGZMaWZlU3RlcDtcbiAgICB0aGlzLmhhbGZMaWZlU3RlcCAtPSAxO1xuICAgIHRoaXMuc2NlbmUuc2V0SGFsZkxpZmVTdGVwKHRoaXMuaGFsZkxpZmVTdGVwLCBwcmV2KTtcbiAgICBjb25zdCByYXRpbyA9IHBhcmVudEF0b21zQXRTdGVwKHRoaXMuaGFsZkxpZmVTdGVwKSAvIDY0O1xuICAgIHRoaXMuYXVkaW8ucGxheUNsb2NrU3RlcChmYWxzZSwgcmF0aW8pO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oOCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclF1YW50dW1SZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLmhhbGZMaWZlU3RlcCA9IDA7XG4gICAgdGhpcy5xdWFudHVtUmVzZXRzICs9IDE7XG4gICAgdGhpcy5zY2VuZS50cmlnZ2VyUXVhbnR1bVJlc2V0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5UXVhbnR1bVJlc2V0KCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyMCk7XG4gICAgdGhpcy51aS5zaG93SGludChcbiAgICAgICdRdWFudHVtIFJlc2V0ISBTdGVwcGluZyBwYXN0IDEgYXRvbSB0dW5uZWxlZCBhbGwgNjQgbnVjbGVpIGJhY2sgdG8gMTAwJSBwYXJlbnQgc3RhdGUuJyxcbiAgICAgICdxdWFudHVtJ1xuICAgICk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRFc3RpbWF0ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3Qgc3BlYyA9IHRoaXMuY3VycmVudFNwZWNpbWVuO1xuXG4gICAgLy8gU3BlY2lhbCBoYW5kbGluZyBmb3IgRm9yZ2VyeSBXaW5nIHNwZWNpbWVuc1xuICAgIGlmIChzcGVjLmlzRm9yZ2VyeSkge1xuICAgICAgaWYgKHRoaXMuaGFsZkxpZmVTdGVwID09PSAwKSB7XG4gICAgICAgIHRoaXMudWkuc2hvd0hpbnQoXG4gICAgICAgICAgJzEwMCUgcGFyZW50IGlzb3RvcGUgbWVhbnMgMCBoYWxmLWxpdmVzIGhhdmUgcGFzc2VkISBDbGljayBGTEFHIEFTIEZPUkdFUlkgdG8gZXhwb3NlIHRoaXMgZmFrZS4nLFxuICAgICAgICAgICdoaW50J1xuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy51aS5zaG93SGludChcbiAgICAgICAgICAnQ2hlY2sgdGhlIE1hc3MtU3BlYyByZWFkaW5nISAxMDAlIHBhcmVudCByZW1haW5zICgwIEhMKSBcdTIwMTQgc3RlcCBiYWNrIHRvIDAgSEwgYW5kIEZsYWcgYXMgRm9yZ2VyeSEnLFxuICAgICAgICAgICdoaW50J1xuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5wbGF5SGludE51ZGdlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaGFsZkxpZmVTdGVwID09PSBzcGVjLnRhcmdldEhhbGZMaXZlcykge1xuICAgICAgdGhpcy5jb21wbGV0ZVNwZWNpbWVuKHNwZWMpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5oYWxmTGlmZVN0ZXAgPCBzcGVjLnRhcmdldEhhbGZMaXZlcykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5SGludE51ZGdlKCk7XG4gICAgICB0aGlzLnVpLnNob3dIaW50KFxuICAgICAgICAnVG9vIHlvdW5nISBUb28gbXVjaCBwYXJlbnQgaXNvdG9wZSByZW1haW5zIFx1MjAxNCBzdGVwIGZvcndhcmQgKCsxIEhMKSB0byBkZWNheSBtb3JlIG51Y2xlaS4nLFxuICAgICAgICAnaGludCdcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUhpbnROdWRnZSgpO1xuICAgICAgdGhpcy51aS5zaG93SGludChcbiAgICAgICAgJ1RvbyBvbGQhIFRvbyBsaXR0bGUgcGFyZW50IGlzb3RvcGUgcmVtYWlucyBcdTIwMTQgc3RlcCBiYWNrd2FyZCAoXHUyMjEyMSBITCkgdG8gbWF0Y2ggdGhlIHRhcmdldCBjdXJ2ZS4nLFxuICAgICAgICAnaGludCdcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGZsYWdGb3JnZXJ5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBzcGVjID0gdGhpcy5jdXJyZW50U3BlY2ltZW47XG5cbiAgICBpZiAoIXNwZWMuaXNGb3JnZXJ5KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlIaW50TnVkZ2UoKTtcbiAgICAgIHRoaXMudWkuc2hvd0hpbnQoXG4gICAgICAgICdBdXRoZW50aWMgZGVjYXkgc2lnbmF0dXJlIGRldGVjdGVkISBUaGlzIGFydGlmYWN0IGlzIGdlbnVpbmUgXHUyMDE0IGRhdGUgaXRzIGVyYSBpbnN0ZWFkLicsXG4gICAgICAgICdoaW50J1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5oYWxmTGlmZVN0ZXAgIT09IDApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUhpbnROdWRnZSgpO1xuICAgICAgdGhpcy51aS5zaG93SGludChcbiAgICAgICAgJ0FsaWduIHRoZSBjbG9jayB0byAwIEhMICgxMDAlIHBhcmVudCkgZmlyc3QgdG8gdmVyaWZ5IHplcm8gcmFkaW9hY3RpdmUgZGVjYXkgYmVmb3JlIGZsYWdnaW5nIScsXG4gICAgICAgICdoaW50J1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmNvbXBsZXRlU3BlY2ltZW4oc3BlYyk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlU3BlY2ltZW4oc3BlYzogdHlwZW9mIFNQRUNJTUVOU1tudW1iZXJdKTogdm9pZCB7XG4gICAgY29uc3Qgd2FzRm9yZ2VyeVVubG9ja2VkID0gdGhpcy5mb3JnZXJ5V2luZ1VubG9ja2VkO1xuICAgIGNvbnN0IG5ld2x5U29sdmVkID0gIXRoaXMuc29sdmVkSWRzLmhhcyhzcGVjLmlkKTtcblxuICAgIGlmIChuZXdseVNvbHZlZCkge1xuICAgICAgdGhpcy5zb2x2ZWRJZHMuYWRkKHNwZWMuaWQpO1xuICAgICAgdGhpcy5zY29yZSArPSBzcGVjLmlzRm9yZ2VyeSA/IDI1MCA6IDE1MDtcbiAgICAgIHRoaXMuc2F2ZVByb2dyZXNzKCk7XG4gICAgfVxuXG4gICAgY29uc3QganVzdFVubG9ja2VkRm9yZ2VyeVdpbmcgPSAhd2FzRm9yZ2VyeVVubG9ja2VkICYmIHRoaXMuZm9yZ2VyeVdpbmdVbmxvY2tlZDtcbiAgICBjb25zdCBhbGxTb2x2ZWQgPSB0aGlzLnNvbHZlZElkcy5zaXplID49IFNQRUNJTUVOUy5sZW5ndGg7XG5cbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJDZWxlYnJhdGlvbihzcGVjLmlzRm9yZ2VyeSk7XG4gICAgaWYgKHNwZWMuaXNGb3JnZXJ5KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlGb3JnZXJ5QnVzdCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdWNjZXNzKCk7XG4gICAgfVxuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuXG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnVpLnNob3dGYWN0TW9kYWwoe1xuICAgICAgc3BlY2ltZW46IHNwZWMsXG4gICAgICBqdXN0VW5sb2NrZWRGb3JnZXJ5V2luZyxcbiAgICAgIGFsbFNvbHZlZCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvTmV4dENhc2UoKTogdm9pZCB7XG4gICAgLy8gUGljayB0aGUgbmV4dCB1bnNvbHZlZCB1bmxvY2tlZCBjYXNlLCBvciBjeWNsZSBzZXF1ZW50aWFsbHlcbiAgICBjb25zdCB1bmxvY2tlZENvdW50ID0gdGhpcy5mb3JnZXJ5V2luZ1VubG9ja2VkID8gU1BFQ0lNRU5TLmxlbmd0aCA6IFNUQU5EQVJEX0NBU0VfQ09VTlQ7XG4gICAgZm9yIChsZXQgb2Zmc2V0ID0gMTsgb2Zmc2V0IDw9IHVubG9ja2VkQ291bnQ7IG9mZnNldCsrKSB7XG4gICAgICBjb25zdCBjYW5kaWRhdGUgPSAodGhpcy5jdXJyZW50Q2FzZUluZGV4ICsgb2Zmc2V0KSAlIHVubG9ja2VkQ291bnQ7XG4gICAgICBpZiAoIXRoaXMuc29sdmVkSWRzLmhhcyhTUEVDSU1FTlNbY2FuZGlkYXRlXS5pZCkpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RDYXNlKGNhbmRpZGF0ZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLmN1cnJlbnRDYXNlSW5kZXggKyAxKSAlIHVubG9ja2VkQ291bnQ7XG4gICAgdGhpcy5zZWxlY3RDYXNlKG5leHRJZHgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVUkoKTogdm9pZCB7XG4gICAgdGhpcy51aS5yZW5kZXJTdGF0ZSh7XG4gICAgICBzcGVjaW1lbjogdGhpcy5jdXJyZW50U3BlY2ltZW4sXG4gICAgICBzdGVwOiB0aGlzLmhhbGZMaWZlU3RlcCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc29sdmVkSWRzOiB0aGlzLnNvbHZlZElkcyxcbiAgICAgIGZvcmdlcnlXaW5nVW5sb2NrZWQ6IHRoaXMuZm9yZ2VyeVdpbmdVbmxvY2tlZCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHBhcmVudEF0b21zID0gcGFyZW50QXRvbXNBdFN0ZXAodGhpcy5oYWxmTGlmZVN0ZXApO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGN1cnJlbnRDYXNlSW5kZXg6IHRoaXMuY3VycmVudENhc2VJbmRleCxcbiAgICAgIGN1cnJlbnRDYXNlSWQ6IHRoaXMuY3VycmVudFNwZWNpbWVuLmlkLFxuICAgICAgaGFsZkxpZmVTdGVwOiB0aGlzLmhhbGZMaWZlU3RlcCxcbiAgICAgIHBhcmVudEF0b21zLFxuICAgICAgZGF1Z2h0ZXJBdG9tczogNjQgLSBwYXJlbnRBdG9tcyxcbiAgICAgIHRhcmdldEhhbGZMaXZlczogdGhpcy5jdXJyZW50U3BlY2ltZW4udGFyZ2V0SGFsZkxpdmVzLFxuICAgICAgc29sdmVkQ291bnQ6IHRoaXMuc29sdmVkSWRzLnNpemUsXG4gICAgICB0b3RhbENhc2VzOiBTUEVDSU1FTlMubGVuZ3RoLFxuICAgICAgZm9yZ2VyeVdpbmdVbmxvY2tlZDogdGhpcy5mb3JnZXJ5V2luZ1VubG9ja2VkLFxuICAgICAgcXVhbnR1bVJlc2V0czogdGhpcy5xdWFudHVtUmVzZXRzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGNhc2VJbmRleDogdGhpcy5jdXJyZW50Q2FzZUluZGV4LFxuICAgICAgICBoYWxmTGlmZVN0ZXA6IHRoaXMuaGFsZkxpZmVTdGVwLFxuICAgICAgICBwYXJlbnRQZXJjZW50OiBwYXJlbnRQZXJjZW50QXRTdGVwKHRoaXMuaGFsZkxpZmVTdGVwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zY2VuZT8uc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5nYW1lPy5sb29wLnNsZWVwKCk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLmdhbWU/Lmxvb3Aud2FrZSgpO1xuICAgICAgfSxcbiAgICAgIHN0ZXBGb3J3YXJkOiAoKSA9PiBzZWxmLnN0ZXBGb3J3YXJkKCksXG4gICAgICBzdGVwQmFja3dhcmQ6ICgpID0+IHNlbGYuc3RlcEJhY2t3YXJkKCksXG4gICAgICBzdWJtaXRFc3RpbWF0ZTogKCkgPT4gc2VsZi5zdWJtaXRFc3RpbWF0ZSgpLFxuICAgICAgZmxhZ0Zvcmdlcnk6ICgpID0+IHNlbGYuZmxhZ0ZvcmdlcnkoKSxcbiAgICAgIHNlbGVjdENhc2U6IChpbmRleDogbnVtYmVyKSA9PiBzZWxmLnNlbGVjdENhc2UoaW5kZXgpLFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiBzZWxmLnN0YXJ0R2FtZSgpLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cblxuZG9jdW1lbnQuZm9udHMucmVhZHkuZmluYWxseSgoKSA9PiB7XG4gIG5ldyBJc290b3BlVGltZUxhYkFwcCgpO1xufSk7XG4iLCAiZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbSkge1xuICAgICAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9sYWJfYW1iaWVudC5tcDMnKTtcbiAgICAgIGF1ZGlvLmxvb3AgPSB0cnVlO1xuICAgICAgYXVkaW8udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgdGhpcy5iZ20gPSBhdWRpbztcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS52b2x1bWUgPSBtdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgaWYgKG11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmN0eDtcbiAgfVxuXG4gIC8qKiBDcmlzcCBHZWlnZXItTVx1MDBGQ2xsZXIgdHViZSBjbGljayAqL1xuICBwdWJsaWMgcGxheUdlaWdlckNsaWNrKGRlbGF5U2VjID0gMCwgZ2FpbkxldmVsID0gMC4xNik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWUgKyBkZWxheVNlYztcblxuICAgIC8vIFNob3J0IGZpbHRlcmVkIG5vaXNlIHNwaWtlXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjAxMik7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmZmVyU2l6ZSAqIDAuMTgpKTtcbiAgICB9XG5cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjgwMCArIE1hdGgucmFuZG9tKCkgKiA5MDAsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMi41LCBub3cpO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKGdhaW5MZXZlbCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wMTIpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gIH1cblxuICAvKiogVGFjdGlsZSBicmFzcyBzdGVwIGNsaWNrICsgc21hbGwgR2VpZ2VyIHNjYXR0ZXIgd2hlbiBzdGVwcGluZyBoYWxmLWxpZmUgY2xvY2sgKi9cbiAgcHVibGljIHBsYXlDbG9ja1N0ZXAoZm9yd2FyZDogYm9vbGVhbiwgcmVtYWluaW5nUmF0aW86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBjb25zdCBiYXNlRnJlcSA9IGZvcndhcmQgPyAzMjAgOiA0MjA7XG4gICAgY29uc3QgZW5kRnJlcSA9IGZvcndhcmQgPyAyMTAgOiA1NDA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZW5kRnJlcSwgbm93ICsgMC4wNzUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDg1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDkpO1xuXG4gICAgLy8gU2NhdHRlciBHZWlnZXIgY2xpY2tzIHByb3BvcnRpb25hbCB0byBhY3Rpdml0eVxuICAgIGNvbnN0IGNsaWNrcyA9IE1hdGgubWF4KDEsIE1hdGgubWluKDUsIE1hdGgucm91bmQocmVtYWluaW5nUmF0aW8gKiA1KSkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY2xpY2tzOyBpKyspIHtcbiAgICAgIHRoaXMucGxheUdlaWdlckNsaWNrKDAuMDIgKyBpICogMC4wMzIgKyBNYXRoLnJhbmRvbSgpICogMC4wMTUsIDAuMTIpO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBRdWFudHVtIFJlc2V0OiBzaGltbWVyaW5nIHVwd2FyZCB0dW5uZWwgd2hvb3NoICovXG4gIHB1YmxpYyBwbGF5UXVhbnR1bVJlc2V0KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFsyNjEuNjMsIDM5Mi4wLCA1MjMuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDQ1O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogMC44NSwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSAqIDEuMTUsIHQgKyAwLjI0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCB0ICsgMC4wNCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzQpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzYpO1xuICAgIH0pO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIHRoaXMucGxheUdlaWdlckNsaWNrKGkgKiAwLjAyOCwgMC4xNCk7XG4gICAgfVxuICB9XG5cbiAgLyoqIFRyaXVtcGhhbnQgR2VpZ2VyIGNvdW50ZXIgYnVyc3QgKyB3YXJtIGVtZXJhbGQgY2hpbWUgb24gRXJhIExvY2sgKi9cbiAgcHVibGljIHBsYXlTdWNjZXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBHZWlnZXIgY2xpY2sgZmx1cnJ5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIHRoaXMucGxheUdlaWdlckNsaWNrKGkgKiAwLjAzICsgTWF0aC5yYW5kb20oKSAqIDAuMDEsIDAuMTUpO1xuICAgIH1cblxuICAgIC8vIFdhcm0gYnJhc3MvY2VsZXN0YSB0cmlhZCBhcnBlZ2dpb1xuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgMC4wOCArIGlkeCAqIDAuMDc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC41NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41OCk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogRHJhbWF0aWMgYXJjaGl2YWwgc3RhbXAgKyBmYW5mYXJlIG9uIEZvcmdlcnkgQnVzdCAqL1xuICBwdWJsaWMgcGxheUZvcmdlcnlCdXN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBIZWF2eSBzdGFtcCB0aHVkXG4gICAgY29uc3QgdGh1ZCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgdGh1ZEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRodWQudHlwZSA9ICdzaW5lJztcbiAgICB0aHVkLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNTAsIG5vdyk7XG4gICAgdGh1ZC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0Niwgbm93ICsgMC4xNCk7XG4gICAgdGh1ZEdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cpO1xuICAgIHRodWRHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOCk7XG4gICAgdGh1ZC5jb25uZWN0KHRodWRHYWluKTtcbiAgICB0aHVkR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgdGh1ZC5zdGFydChub3cpO1xuICAgIHRodWQuc3RvcChub3cgKyAwLjIpO1xuXG4gICAgdGhpcy5wbGF5U3VjY2VzcygpO1xuICB9XG5cbiAgLyoqIEhlbHBmdWwgZ2VudGxlIG51ZGdlIHRvbmUgd2hlbiBlc3RpbWF0ZSBpcyBvZmYgKi9cbiAgcHVibGljIHBsYXlIaW50TnVkZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGZyZXFzID0gWzMxMS4xMywgMjc3LjE4XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDk7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xNik7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IElzb3RvcGVJZCwgSXNvdG9wZUluZm8sIFNwZWNpbWVuIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVE9UQUxfQVRPTVMgPSA2NDtcbmV4cG9ydCBjb25zdCBNQVhfSEFMRl9MSUZFX1NURVAgPSA2OyAvLyA2NCAtPiAzMiAtPiAxNiAtPiA4IC0+IDQgLT4gMiAtPiAxOyBzdGVwcGluZyBwYXN0IDYgdHJpZ2dlcnMgUXVhbnR1bSBSZXNldFxuXG5leHBvcnQgY29uc3QgSVNPVE9QRVM6IFJlY29yZDxJc290b3BlSWQsIElzb3RvcGVJbmZvPiA9IHtcbiAgJ0MtMTQnOiB7XG4gICAgaWQ6ICdDLTE0JyxcbiAgICBwYXJlbnRTeW1ib2w6ICdcdTAwQjlcdTIwNzRDJyxcbiAgICBkYXVnaHRlclN5bWJvbDogJ1x1MDBCOVx1MjA3NE4nLFxuICAgIGhhbGZMaWZlWWVhcnM6IDU3MzAsXG4gICAgaGFsZkxpZmVMYWJlbDogJzUsNzMwIHlycycsXG4gICAgcGFyZW50Q29sb3JIZXg6IDB4NDVmMDk4LFxuICAgIGRhdWdodGVyQ29sb3JIZXg6IDB4NmY4NDk2LFxuICAgIHRhZ0NsYXNzOiAnaXNvdG9wZS10YWcnLFxuICAgIG1hdGVyaWFsU2NvcGU6ICdPcmdhbmljIHNjcm9sbHMsIHdvb2QgJiBib25lJyxcbiAgfSxcbiAgJ0stNDAnOiB7XG4gICAgaWQ6ICdLLTQwJyxcbiAgICBwYXJlbnRTeW1ib2w6ICdcdTIwNzRcdTIwNzBLJyxcbiAgICBkYXVnaHRlclN5bWJvbDogJ1x1MjA3NFx1MjA3MEFyJyxcbiAgICBoYWxmTGlmZVllYXJzOiAxXzI1MF8wMDBfMDAwLFxuICAgIGhhbGZMaWZlTGFiZWw6ICcxLjI1IEd5cicsXG4gICAgcGFyZW50Q29sb3JIZXg6IDB4ZjViNjQyLFxuICAgIGRhdWdodGVyQ29sb3JIZXg6IDB4N2E4Y2EzLFxuICAgIHRhZ0NsYXNzOiAnaXNvdG9wZS10YWcgazQwJyxcbiAgICBtYXRlcmlhbFNjb3BlOiAnVm9sY2FuaWMgYmFzYWx0ICYgYW5jaWVudCBzdHJhdGEnLFxuICB9LFxuICAnVS0yMzgnOiB7XG4gICAgaWQ6ICdVLTIzOCcsXG4gICAgcGFyZW50U3ltYm9sOiAnXHUwMEIyXHUwMEIzXHUyMDc4VScsXG4gICAgZGF1Z2h0ZXJTeW1ib2w6ICdcdTAwQjJcdTIwNzBcdTIwNzZQYicsXG4gICAgaGFsZkxpZmVZZWFyczogNF80NzBfMDAwXzAwMCxcbiAgICBoYWxmTGlmZUxhYmVsOiAnNC40NyBHeXInLFxuICAgIHBhcmVudENvbG9ySGV4OiAweDY2ZmY3YSxcbiAgICBkYXVnaHRlckNvbG9ySGV4OiAweDcwNzg4YSxcbiAgICB0YWdDbGFzczogJ2lzb3RvcGUtdGFnIHUyMzgnLFxuICAgIG1hdGVyaWFsU2NvcGU6ICdNZXRlb3JpdGVzICYgcGxhbmV0YXJ5IGNydXN0JyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTUEVDSU1FTlM6IFNwZWNpbWVuW10gPSBbXG4gIHtcbiAgICBpZDogJ3Njcm9sbF9icm9uemUnLFxuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdBbGV4YW5kcmlhbiBTdGFyIFNjcm9sbCcsXG4gICAgc3ByaXRlS2V5OiAnYXJ0aWZhY3Rfc2Nyb2xsJyxcbiAgICBpc290b3BlOiAnQy0xNCcsXG4gICAgd2luZzogJ3N0YW5kYXJkJyxcbiAgICBkb3NzaWVyTm90ZTpcbiAgICAgICdBbmNpZW50IGFzdHJvbm9taWNhbCBwYXJjaG1lbnQgc2VhbGVkIGluIHdheC4gTWVhc3VyZSByZW1haW5pbmcgXHUwMEI5XHUyMDc0QyB0byBkZXRlcm1pbmUgd2hlbiB0aGUgcmVlZHMgd2VyZSBoYXJ2ZXN0ZWQuJyxcbiAgICB0YXJnZXRIYWxmTGl2ZXM6IDEsXG4gICAgaXNGb3JnZXJ5OiBmYWxzZSxcbiAgICBlcmFOYW1lOiAnRWFybHkgQnJvbnplIEFnZSAofjMsNzAwIEJDRSknLFxuICAgIG11c2V1bUZhY3Q6XG4gICAgICAnQWZ0ZXIgZXhhY3RseSAxIGhhbGYtbGlmZSAoNSw3MzAgeWVhcnMpLCBoYWxmIG9mIHRoZSB1bnN0YWJsZSBDYXJib24tMTQgbnVjbGVpIGJldGEtZGVjYXkgaW50byBzdGFibGUgTml0cm9nZW4tMTQsIGxlYXZpbmcgYSBjcmlzcCA1MCUgKDE6MSkgcGFyZW50LXRvLWRhdWdodGVyIHJhdGlvLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NlZGFyX2J1c3QnLFxuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdDYXJ2ZWQgQ2VkYXIgQ2VyZW1vbmlhbCBCdXN0JyxcbiAgICBzcHJpdGVLZXk6ICdhcnRpZmFjdF93b29kX21hc2snLFxuICAgIGlzb3RvcGU6ICdDLTE0JyxcbiAgICB3aW5nOiAnc3RhbmRhcmQnLFxuICAgIGRvc3NpZXJOb3RlOlxuICAgICAgJ1dlYXRoZXJlZCBjZXJlbW9uaWFsIGNlZGFyIHRpbWJlciB3aXRoIHR1cnF1b2lzZSBpbmxheS4gU3RlcCB0aGUgXHUwMEI5XHUyMDc0QyBjbG9jayB1bnRpbCB0aGUgc2ltdWxhdGVkIHJhdGlvIG1hdGNoZXMgdGhlIG1hc3Mtc3BlYy4nLFxuICAgIHRhcmdldEhhbGZMaXZlczogMixcbiAgICBpc0Zvcmdlcnk6IGZhbHNlLFxuICAgIGVyYU5hbWU6ICdEYXduIG9mIHRoZSBIb2xvY2VuZSAofjksNDAwIEJDRSknLFxuICAgIG11c2V1bUZhY3Q6XG4gICAgICAnVHdvIGhhbGYtbGl2ZXMgcmVkdWNlIHBhcmVudCBDYXJib24tMTQgdG8gKDEvMilcdTAwQjIgPSAyNSUgKDE2IG9mIDY0IGF0b21zKSwgd2l0aCBhIDE6MyBwYXJlbnQtdG8tZGF1Z2h0ZXIgcmF0aW9cdTIwMTRwbGFjaW5nIHRoaXMgY2FydmVkIGNlZGFyIGF0IHRoZSBjbG9zZSBvZiB0aGUgbGFzdCBJY2UgQWdlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZvbGNhbmljX2Zlcm5fcm9jaycsXG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ1ByZWhpc3RvcmljIEZlcm4gQmFzYWx0JyxcbiAgICBzcHJpdGVLZXk6ICdhcnRpZmFjdF92b2xjYW5pY19yb2NrJyxcbiAgICBpc290b3BlOiAnSy00MCcsXG4gICAgd2luZzogJ3N0YW5kYXJkJyxcbiAgICBkb3NzaWVyTm90ZTpcbiAgICAgICdWb2xjYW5pYyBiYXNhbHQgd2l0aCBwb3Rhc3NpdW0gZmVsZHNwYXIgY3J5c3RhbHMuIFJhZGlvY2FyYm9uIGlzIHRvbyBzaG9ydC1saXZlZCBmb3IgYW5jaWVudCByb2NrXHUyMDE0dXNlIFBvdGFzc2l1bS00MCEnLFxuICAgIHRhcmdldEhhbGZMaXZlczogMixcbiAgICBpc0Zvcmdlcnk6IGZhbHNlLFxuICAgIGVyYU5hbWU6ICdEZWVwIENydXN0YWwgQmFzYWx0ICgyLjUwIEJpbGxpb24gWWVhcnMpJyxcbiAgICBtdXNldW1GYWN0OlxuICAgICAgJ1BvdGFzc2l1bS00MCBkZWNheXMgaW50byB0cmFwcGVkIEFyZ29uLTQwIGdhcyB3aXRoIGEgMS4yNS1iaWxsaW9uLXllYXIgaGFsZi1saWZlLiBHZW9sb2dpc3RzIHVzZSBLLUFyIGRhdGluZyBvbiB2b2xjYW5pYyBhc2ggbGF5ZXJzIHRvIGJyYWNrZXQgZGlub3NhdXIgZm9zc2lscyBhbmQgYW5jaWVudCBFYXJ0aCBjcnVzdCBhbGlrZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGFjZV9tZXRlb3JpdGUnLFxuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdDaG9uZHJ1bGUgSXJvbiBNZXRlb3JpdGUnLFxuICAgIHNwcml0ZUtleTogJ2FydGlmYWN0X21ldGVvcml0ZScsXG4gICAgaXNvdG9wZTogJ1UtMjM4JyxcbiAgICB3aW5nOiAnc3RhbmRhcmQnLFxuICAgIGRvc3NpZXJOb3RlOlxuICAgICAgJ1NjdWxwdGVkIHNwYWNlIG1ldGVvcml0ZSB3aXRoIGdsZWFtaW5nIG1pbmVyYWwgdmVpbnMuIFVzZSBVcmFuaXVtLTIzOCB0byBtZWFzdXJlIGl0cyBjb3NtaWMgYWdlLicsXG4gICAgdGFyZ2V0SGFsZkxpdmVzOiAxLFxuICAgIGlzRm9yZ2VyeTogZmFsc2UsXG4gICAgZXJhTmFtZTogJ0JpcnRoIG9mIHRoZSBTb2xhciBTeXN0ZW0gKDQuNDcgQmlsbGlvbiBZZWFycyknLFxuICAgIG11c2V1bUZhY3Q6XG4gICAgICAnT25lIGZ1bGwgVXJhbml1bS0yMzggaGFsZi1saWZlIGlzIDQuNDcgYmlsbGlvbiB5ZWFyc1x1MjAxNGFsbW9zdCB0aGUgZXhhY3QgYWdlIG9mIG91ciBTb2xhciBTeXN0ZW0hIE1lYXN1cmluZyBcdTAwQjJcdTAwQjNcdTIwNzhVIHRvIFx1MDBCMlx1MjA3MFx1MjA3NlBiIHJhdGlvcyBpbiBtZXRlb3JpdGVzIHJldmVhbGVkIEVhcnRoXHUyMDE5cyB0cnVlIDQuNS1iaWxsaW9uLXllYXIgaGlzdG9yeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYWxlb2xpdGhpY19zY3JvbGwnLFxuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICdJY2UtQWdlIEFyY2hpdmUgU2Nyb2xsJyxcbiAgICBzcHJpdGVLZXk6ICdhcnRpZmFjdF9zY3JvbGwnLFxuICAgIGlzb3RvcGU6ICdDLTE0JyxcbiAgICB3aW5nOiAnc3RhbmRhcmQnLFxuICAgIGRvc3NpZXJOb3RlOlxuICAgICAgJ0ZyYWlsIG9yZ2FuaWMgc2Nyb2xsIHByZXNlcnZlZCBpbiBhIGRyeSBsaW1lc3RvbmUgY2F2ZXJuLiBOb3RpY2UgaG93IGVhY2ggaGFsZi1saWZlIGhhbHZlcyBvbmx5IHRoZSByZW1haW5pbmcgdW5zdGFibGUgYXRvbXMuJyxcbiAgICB0YXJnZXRIYWxmTGl2ZXM6IDQsXG4gICAgaXNGb3JnZXJ5OiBmYWxzZSxcbiAgICBlcmFOYW1lOiAnVXBwZXIgUGFsZW9saXRoaWMgKH4yMCw5MDAgQkNFKScsXG4gICAgbXVzZXVtRmFjdDpcbiAgICAgICdBZnRlciA0IGhhbGYtbGl2ZXMsIG9ubHkgKDEvMilcdTIwNzQgPSA2LjI1JSAoNCBvZiA2NCBhdG9tcykgcmVtYWluIGFzIENhcmJvbi0xNFx1MjAxNGEgMToxNSByYXRpby4gRXhwb25lbnRpYWwgZGVjYXkgbmV2ZXIgZHJvcHMgbGluZWFybHk7IGl0IHNsb3dzIGRyYW1hdGljYWxseSBhcyBmZXdlciB1bnN0YWJsZSBudWNsZWkgcmVtYWluLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Zvcmdlcnlfc2Nyb2xsJyxcbiAgICBpbmRleDogNSxcbiAgICBuYW1lOiAnXHUyMDFDTWVkaWV2YWxcdTIwMUQgSWxsdW1pbmF0ZWQgU2Nyb2xsJyxcbiAgICBzcHJpdGVLZXk6ICdhcnRpZmFjdF9mb3JnZXJ5X3Njcm9sbCcsXG4gICAgaXNvdG9wZTogJ0MtMTQnLFxuICAgIHdpbmc6ICdmb3JnZXJ5JyxcbiAgICBkb3NzaWVyTm90ZTpcbiAgICAgICdTUEVDSUFMIEVYSElCSVQgXHUyMDE0IERlYWxlciBjbGFpbXMgfjExLDUwMCB5cnMgb2xkICgyIEhMKS4gQ2hlY2sgdGhlIFx1MDBCOVx1MjA3NEMgbWFzcy1zcGVjIHJlYWRpbmcgY2FyZWZ1bGx5IGZvciBzaWducyBvZiBhIG1vZGVybiBmb3JnZXJ5IScsXG4gICAgdGFyZ2V0SGFsZkxpdmVzOiAwLFxuICAgIGlzRm9yZ2VyeTogdHJ1ZSxcbiAgICBjbGFpbWVkQWdlVGV4dDogJ0RlYWxlciBjbGFpbXM6IDExLDUwMCB5cnMgKDI1JSBcdTAwQjlcdTIwNzRDKScsXG4gICAgZXJhTmFtZTogJ01PREVSTiBGT1JHRVJZIEVYUE9TRUQgKDAgWWVhcnMpJyxcbiAgICBtdXNldW1GYWN0OlxuICAgICAgJ0J1c3RlZCEgVGhlIG1hc3Mgc3BlY3Ryb21ldGVyIHJlYWRzIDEwMCUgcGFyZW50IFx1MDBCOVx1MjA3NEMgYW5kIDAlIGRlY2F5ICgwIGhhbGYtbGl2ZXMpLCBtZWFuaW5nIHRoZSBwYXJjaG1lbnQgd2FzIG1hZGUgZnJvbSBtb2Rlcm4gbWF0ZXJpYWxzIGFuZCBhcnRpZmljaWFsbHkgdGVhLXN0YWluZWQgdG8gZmFrZSBhZ2UhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZm9yZ2VyeV9zY2FyYWInLFxuICAgIGluZGV4OiA2LFxuICAgIG5hbWU6ICdcdTIwMUNQcmltb3JkaWFsXHUyMDFEIFdpbmdlZCBTY2FyYWInLFxuICAgIHNwcml0ZUtleTogJ2FydGlmYWN0X2ZvcmdlcnlfaWRvbCcsXG4gICAgaXNvdG9wZTogJ1UtMjM4JyxcbiAgICB3aW5nOiAnZm9yZ2VyeScsXG4gICAgZG9zc2llck5vdGU6XG4gICAgICAnU1BFQ0lBTCBFWEhJQklUIFx1MjAxNCBEZWFsZXIgY2xhaW1zIHRoaXMgZ2lsZGVkIGlkb2wgd2FzIGNhcnZlZCBmcm9tIGEgNC41LWJpbGxpb24teWVhciBtZXRlb3JpdGUuIEluc3BlY3QgaXRzIFx1MDBCMlx1MDBCM1x1MjA3OFUgXHUyMTkyIFx1MDBCMlx1MjA3MFx1MjA3NlBiIHJhdGlvIScsXG4gICAgdGFyZ2V0SGFsZkxpdmVzOiAwLFxuICAgIGlzRm9yZ2VyeTogdHJ1ZSxcbiAgICBjbGFpbWVkQWdlVGV4dDogJ0RlYWxlciBjbGFpbXM6IDQuNSBCaWxsaW9uIFllYXJzICg1MCUgXHUwMEIyXHUwMEIzXHUyMDc4VSknLFxuICAgIGVyYU5hbWU6ICdNT0RFUk4gRk9SR0VSWSBFWFBPU0VEIChTeW50aGV0aWMgR2xhemUpJyxcbiAgICBtdXNldW1GYWN0OlxuICAgICAgJ0Nhc2UgY2xvc2VkISBUaGUgY291bnRlcmZlaXRlciBicnVzaGVkIGZyZXNoIHVyYW5pdW0gcGFpbnQgb250byBhIG1vZGVybiBicm9uemUgY2FzdGluZ1x1MjAxNHByb2R1Y2luZyBhIGdsb3dpbmcgR2VpZ2VyIHJlYWRpbmcgd2l0aCAxMDAlIFx1MDBCMlx1MDBCM1x1MjA3OFUgYW5kIDAlIHJhZGlvZ2VuaWMgTGVhZC0yMDYgZGF1Z2h0ZXIgYXRvbXMhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTVEFOREFSRF9DQVNFX0NPVU5UID0gU1BFQ0lNRU5TLmZpbHRlcigocykgPT4gcy53aW5nID09PSAnc3RhbmRhcmQnKS5sZW5ndGg7XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJlbnRBdG9tc0F0U3RlcChzdGVwOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTUFYX0hBTEZfTElGRV9TVEVQLCBNYXRoLnJvdW5kKHN0ZXApKSk7XG4gIHJldHVybiBUT1RBTF9BVE9NUyAvIE1hdGgucG93KDIsIGNsYW1wZWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGFyZW50UGVyY2VudEF0U3RlcChzdGVwOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gKHBhcmVudEF0b21zQXRTdGVwKHN0ZXApIC8gVE9UQUxfQVRPTVMpICogMTAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0UmF0aW8oc3RlcDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgcGFyZW50ID0gcGFyZW50QXRvbXNBdFN0ZXAoc3RlcCk7XG4gIGNvbnN0IGRhdWdodGVyID0gVE9UQUxfQVRPTVMgLSBwYXJlbnQ7XG4gIGlmIChkYXVnaHRlciA9PT0gMCkgcmV0dXJuICcxOjAnO1xuICBjb25zdCBkZW5vbSA9IE1hdGgucm91bmQoZGF1Z2h0ZXIgLyBwYXJlbnQpO1xuICByZXR1cm4gYDE6JHtkZW5vbX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0UGVyY2VudChwY3Q6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChwY3QgPj0gMTAwKSByZXR1cm4gJzEwMCUnO1xuICBpZiAoTnVtYmVyLmlzSW50ZWdlcihwY3QpKSByZXR1cm4gYCR7cGN0fS4wJWA7XG4gIGlmIChwY3QgPj0gMTApIHJldHVybiBgJHtwY3QudG9GaXhlZCgxKX0lYDtcbiAgcmV0dXJuIGAke3BjdC50b0ZpeGVkKDIpfSVgO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0QWdlKGlzb3RvcGVJZDogSXNvdG9wZUlkLCBzdGVwOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoc3RlcCA8PSAwKSByZXR1cm4gJzAgeWVhcnMgKE1vZGVybiknO1xuICBjb25zdCB5cnMgPSBJU09UT1BFU1tpc290b3BlSWRdLmhhbGZMaWZlWWVhcnMgKiBzdGVwO1xuICBpZiAoeXJzID49IDFfMDAwXzAwMF8wMDApIHtcbiAgICByZXR1cm4gYCR7KHlycyAvIDFfMDAwXzAwMF8wMDApLnRvRml4ZWQoMil9IEJpbGxpb24geXJzYDtcbiAgfVxuICBpZiAoeXJzID49IDFfMDAwXzAwMCkge1xuICAgIHJldHVybiBgJHsoeXJzIC8gMV8wMDBfMDAwKS50b0ZpeGVkKDEpfSBNaWxsaW9uIHlyc2A7XG4gIH1cbiAgcmV0dXJuIGAke3lycy50b0xvY2FsZVN0cmluZygnZW4tVVMnKX0geXJzYDtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2lzb3RvcGVfdGltZV9sYWJfdjEnO1xuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc29sdmVkSWRzOiBbXSxcbiAgc2NvcmU6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nKTogU2F2ZURhdGEgfCBudWxsIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3KSByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFNhdmVEYXRhO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lOiBmYWxsIGJhY2sgdG8gbWVtb3J5U3RvcmVcbiAgfVxuICBjb25zdCBtZW0gPSBtZW1vcnlTdG9yZS5nZXQoa2V5KTtcbiAgcmV0dXJuIG1lbSA/IChKU09OLnBhcnNlKG1lbSkgYXMgU2F2ZURhdGEpIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nLCB2YWx1ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWU6IG1lbW9yeVN0b3JlIGFscmVhZHkgdXBkYXRlZFxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmU3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB0aW1lb3V0ID0gbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSk7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtwZlN0b3JhZ2UuZ2V0PFNhdmVEYXRhPihTVE9SQUdFX0tFWSksIHRpbWVvdXRdKTtcbiAgICAgIGlmIChkYXRhICYmIEFycmF5LmlzQXJyYXkoZGF0YS5zb2x2ZWRJZHMpKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc29sdmVkSWRzOiBkYXRhLnNvbHZlZElkcyxcbiAgICAgICAgICBzY29yZTogdHlwZW9mIGRhdGEuc2NvcmUgPT09ICdudW1iZXInID8gZGF0YS5zY29yZSA6IDAsXG4gICAgICAgICAgbXV0ZWQ6IEJvb2xlYW4oZGF0YS5tdXRlZCksXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gZGVmYXVsdFxuICAgIH1cbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxuICBjb25zdCBsb2NhbCA9IHJlYWRMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZKTtcbiAgcmV0dXJuIGxvY2FsID8geyAuLi5ERUZBVUxUX1NBVkUsIC4uLmxvY2FsIH0gOiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGZTdG9yYWdlKSB7XG4gICAgcGZTdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHJldHVybjtcbiAgfVxuICB3cml0ZUxvY2FsRmFsbGJhY2soU1RPUkFHRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGlkZVBsYXRmb3JtR2FtZXBhZCgpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMobnVsbCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSB3aGVuIG91dHNpZGUgaG9zdFxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgSVNPVE9QRVMsXG4gIE1BWF9IQUxGX0xJRkVfU1RFUCxcbiAgU1BFQ0lNRU5TLFxuICBUT1RBTF9BVE9NUyxcbiAgcGFyZW50QXRvbXNBdFN0ZXAsXG4gIHBhcmVudFBlcmNlbnRBdFN0ZXAsXG59IGZyb20gJy4uL2RhdGEvc3BlY2ltZW5zJztcbmltcG9ydCB0eXBlIHsgU3BlY2ltZW4gfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBBdG9tVmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgZGVjYXlPcmRlcjogbnVtYmVyOyAvLyAwLi42MzsgYXRvbSBpcyBwYXJlbnQgaWYgZGVjYXlPcmRlciA8IHBhcmVudENvdW50XG4gIHBoYXNlOiBudW1iZXI7XG4gIGZsYXNoOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBpc1BhcmVudDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgdG9wSW5zZXQ6IG51bWJlcjtcbiAgY29uc29sZVdpZHRoOiBudW1iZXI7XG4gIHNwZWNpbWVuWDogbnVtYmVyO1xuICBzcGVjaW1lblk6IG51bWJlcjtcbiAgc3BlY2ltZW5TaXplOiBudW1iZXI7XG4gIGNoYW1iZXJSZWN0OiBQaGFzZXIuR2VvbS5SZWN0YW5nbGU7XG4gIGN1cnZlUmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICBpc0NvbXBhY3Q6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzcGVjaW1lblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWlnZXJXYW5kITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRlc2tHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaGFtYmVyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3VydmVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgY2hhbWJlclRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNoYW1iZXJMZWdlbmRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3VydmVUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjdXJ2ZUF4aXNMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJ2ZVlBeGlzTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgc3BlY2ltZW5DYXB0aW9uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHF1YW50dW1CYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzcGFya0VtaXR0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBkdXN0RW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuXG4gIHByaXZhdGUgYXRvbXM6IEF0b21WaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGN1cnJlbnRTcGVjaW1lbjogU3BlY2ltZW4gPSBTUEVDSU1FTlNbMF07XG4gIHByaXZhdGUgY3VycmVudFN0ZXAgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIHNjYW5Td2VlcCA9IDA7XG4gIHByaXZhdGUgcXVhbnR1bVdhdmUgPSAwO1xuICBwcml2YXRlIG1hdGNoUHVsc2UgPSAwO1xuICBwcml2YXRlIGxheW91dE1ldHJpY3MhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIHJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdMYWJTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHNldE9uUmVhZHkoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWR5Q2FsbGJhY2sgPSBjYjtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2Rlc2snLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9kZXNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJ0aWZhY3Rfc2Nyb2xsJywgJ2Fzc2V0cy9zcHJpdGVzL2FydGlmYWN0X3Njcm9sbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FydGlmYWN0X3dvb2RfbWFzaycsICdhc3NldHMvc3ByaXRlcy9hcnRpZmFjdF93b29kX21hc2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcnRpZmFjdF92b2xjYW5pY19yb2NrJywgJ2Fzc2V0cy9zcHJpdGVzL2FydGlmYWN0X3ZvbGNhbmljX3JvY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcnRpZmFjdF9tZXRlb3JpdGUnLCAnYXNzZXRzL3Nwcml0ZXMvYXJ0aWZhY3RfbWV0ZW9yaXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJ0aWZhY3RfZm9yZ2VyeV9zY3JvbGwnLCAnYXNzZXRzL3Nwcml0ZXMvYXJ0aWZhY3RfZm9yZ2VyeV9zY3JvbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcnRpZmFjdF9mb3JnZXJ5X2lkb2wnLCAnYXNzZXRzL3Nwcml0ZXMvYXJ0aWZhY3RfZm9yZ2VyeV9pZG9sLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2VpZ2VyX3dhbmQnLCAnYXNzZXRzL3Nwcml0ZXMvZ2VpZ2VyX3dhbmQucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5zY2FuU3dlZXAgPSAxO1xuICAgIHRoaXMucXVhbnR1bVdhdmUgPSAwO1xuICAgIHRoaXMubWF0Y2hQdWxzZSA9IDA7XG5cbiAgICB0aGlzLmVuc3VyZVBhcnRpY2xlVGV4dHVyZXMoKTtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfZGVzaycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLmRlc2tHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICB0aGlzLnNwZWNpbWVuU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCB0aGlzLmN1cnJlbnRTcGVjaW1lbi5zcHJpdGVLZXkpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5nZWlnZXJXYW5kID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnZ2VpZ2VyX3dhbmQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRBbmdsZSgtMjIpXG4gICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICB0aGlzLmNoYW1iZXJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5jdXJ2ZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIC8vIEFtYmllbnQgd2FybSBkdXN0IG1vdGVzIGRyaWZ0aW5nIGluIGRlc2sgbGFtcCBnbG93XG4gICAgdGhpcy5kdXN0RW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAnc3BhcmtfZG90Jywge1xuICAgICAgeDogeyBtaW46IDQwLCBtYXg6IDUyMCB9LFxuICAgICAgeTogeyBtaW46IDYwLCBtYXg6IDY2MCB9LFxuICAgICAgbGlmZXNwYW46IHsgbWluOiA0MjAwLCBtYXg6IDc2MDAgfSxcbiAgICAgIHNwZWVkWDogeyBtaW46IC02LCBtYXg6IDEwIH0sXG4gICAgICBzcGVlZFk6IHsgbWluOiAtMTIsIG1heDogLTMgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjI1LCBlbmQ6IDAuMDUgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjM1LCBlbmQ6IDAgfSxcbiAgICAgIHRpbnQ6IFsweGY3ZDg5NCwgMHhmZmU5YjhdLFxuICAgICAgZnJlcXVlbmN5OiAyNjAsXG4gICAgICBibGVuZE1vZGU6ICdBREQnLFxuICAgIH0pO1xuICAgIHRoaXMuZHVzdEVtaXR0ZXIuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBHZWlnZXIgZ3JlZW4gc3BhcmsgZW1pdHRlciAoYnVyc3Qgb24gZGVtYW5kKVxuICAgIHRoaXMuc3BhcmtFbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKDAsIDAsICdzcGFya19kb3QnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDgwLCBtYXg6IDI5MCB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuOSwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDUyMCwgbWF4OiAxMTAwIH0sXG4gICAgICBncmF2aXR5WTogMTYwLFxuICAgICAgdGludDogWzB4NDVmMDk4LCAweDliZmZjOSwgMHhmN2Q4N2NdLFxuICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLnNwYXJrRW1pdHRlci5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBDYW52YXMgbGFiZWxzIGluc2lkZSB0aGUgYnJhc3MgaW5zdHJ1bWVudCBmcmFtZXNcbiAgICB0aGlzLmNoYW1iZXJUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ05VQ0xFSSBDSEFNQkVSIFx1MjAyMiA2NCBBVE9NUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZTVjMjdiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLmNoYW1iZXJMZWdlbmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI1Q0YgUEFSRU5UICAgXHUyNUNGIERBVUdIVEVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNiOGQ5YzcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMClcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMuY3VydmVUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VYUE9ORU5USUFMIERFQ0FZIENVUlZFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNlNWMyN2InLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMuc3BlY2ltZW5DYXB0aW9uVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2YzZTZjYycsXG4gICAgICAgIHN0cm9rZTogJyMxYTBmMDknLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnF1YW50dW1CYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdRVUFOVFVNIFJFU0VUIFx1MjAyMiAxMDAlIFBBUkVOVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjN2VmM2ZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MjIyYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0RGVwdGgoMTYpO1xuXG4gICAgLy8gUHJlLWNyZWF0ZSBheGlzIGxhYmVscyBmb3IgdGhlIGRlY2F5IGN1cnZlICgwLi42IEhMICsgMTAwJSwgNTAlLCAwJSlcbiAgICB0aGlzLmN1cnZlQXhpc0xhYmVscyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IE1BWF9IQUxGX0xJRkVfU1RFUDsgaSsrKSB7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHtpfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6ICcjOWZjNGIwJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIHRoaXMuY3VydmVBeGlzTGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG5cbiAgICB0aGlzLmN1cnZlWUF4aXNMYWJlbHMgPSBbJzEwMCUnLCAnNTAlJywgJzAlJ10ubWFwKCh0eHQpID0+XG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCB0eHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnOXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM4OGFkOTknLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDgpXG4gICAgKTtcblxuICAgIHRoaXMuaW5pdEF0b21zRm9yU3BlY2ltZW4odGhpcy5jdXJyZW50U3BlY2ltZW4pO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlYWR5Q2FsbGJhY2s/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVQYXJ0aWNsZVRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfZG90JykpIHJldHVybjtcbiAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3BhcmtfZG90JywgMzIsIDMyKTtcbiAgICBpZiAoIXRleCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxNiwgMTYsIDEsIDE2LCAxNiwgMTUpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjU1LDI1NSwyNTUsMC44NSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMjU1LDI1NSwwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCAzMiwgMzIpO1xuICAgIHRleC5yZWZyZXNoKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gaGVpZ2h0IDw9IDQ4MCB8fCB3aWR0aCA8PSA5MDA7XG4gICAgY29uc3QgdG9wSW5zZXQgPSBpc0NvbXBhY3QgPyA0OCA6IDY0O1xuICAgIGNvbnN0IGJvdHRvbUluc2V0ID0gaXNDb21wYWN0ID8gMTIgOiAyMDtcbiAgICBjb25zdCBsZWZ0SW5zZXQgPSBpc0NvbXBhY3QgPyAxMiA6IDE4O1xuICAgIGNvbnN0IGNvbnNvbGVXaWR0aCA9IGlzQ29tcGFjdCA/IE1hdGgubWluKDI4Miwgd2lkdGggKiAwLjM3KSA6IE1hdGgubWluKDM0Miwgd2lkdGggKiAwLjM0KTtcblxuICAgIGNvbnN0IHVzYWJsZVcgPSBNYXRoLm1heCgzMjAsIHdpZHRoIC0gY29uc29sZVdpZHRoIC0gbGVmdEluc2V0IC0gMTQpO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyMjAsIGhlaWdodCAtIHRvcEluc2V0IC0gYm90dG9tSW5zZXQpO1xuXG4gICAgLy8gTGVmdCA0NCUgb2YgdXNhYmxlVyA9IFZlbHZldCBzcGVjaW1lbiBwYWQ7IFJpZ2h0IDU2JSA9IE51Y2xlaSBDaGFtYmVyICsgRGVjYXkgQ3VydmVcbiAgICBjb25zdCBwYWRXID0gdXNhYmxlVyAqIDAuNDM7XG4gICAgY29uc3QgaW5zdFggPSBsZWZ0SW5zZXQgKyBwYWRXICsgMTI7XG4gICAgY29uc3QgaW5zdFcgPSBNYXRoLm1heCgxODAsIHVzYWJsZVcgLSBwYWRXIC0gMTIpO1xuXG4gICAgY29uc3QgY2hhbWJlckggPSBNYXRoLmZsb29yKHVzYWJsZUggKiAwLjU1KTtcbiAgICBjb25zdCBnYXBZID0gaXNDb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IGN1cnZlSCA9IE1hdGgubWF4KDk2LCB1c2FibGVIIC0gY2hhbWJlckggLSBnYXBZKTtcblxuICAgIHRoaXMubGF5b3V0TWV0cmljcyA9IHtcbiAgICAgIHdpZHRoLFxuICAgICAgaGVpZ2h0LFxuICAgICAgdG9wSW5zZXQsXG4gICAgICBjb25zb2xlV2lkdGgsXG4gICAgICBzcGVjaW1lblg6IGxlZnRJbnNldCArIHBhZFcgKiAwLjUsXG4gICAgICBzcGVjaW1lblk6IHRvcEluc2V0ICsgdXNhYmxlSCAqIDAuNDgsXG4gICAgICBzcGVjaW1lblNpemU6IE1hdGgubWluKHBhZFcgKiAwLjc4LCB1c2FibGVIICogMC42MiwgMjcwKSxcbiAgICAgIGNoYW1iZXJSZWN0OiBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKGluc3RYLCB0b3BJbnNldCwgaW5zdFcsIGNoYW1iZXJIKSxcbiAgICAgIGN1cnZlUmVjdDogbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShpbnN0WCwgdG9wSW5zZXQgKyBjaGFtYmVySCArIGdhcFksIGluc3RXLCBjdXJ2ZUgpLFxuICAgICAgaXNDb21wYWN0LFxuICAgIH07XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kIGRlc2sgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIHRoaXMuYmdJbWFnZS53aWR0aCwgaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gc3BlY2ltZW4gc3ByaXRlIHByZXNlcnZpbmcgYXNwZWN0IHJhdGlvXG4gICAgdGhpcy51cGRhdGVTcGVjaW1lblNwcml0ZVNjYWxlKCk7XG5cbiAgICAvLyBQb3NpdGlvbiBHZWlnZXIgd2FuZCBuZXh0IHRvIHNwZWNpbWVuXG4gICAgY29uc3Qgd2FuZFNjYWxlID0gTWF0aC5taW4oMC40MiwgKHRoaXMubGF5b3V0TWV0cmljcy5zcGVjaW1lblNpemUgKiAwLjY4KSAvIDUxMik7XG4gICAgdGhpcy5nZWlnZXJXYW5kXG4gICAgICAuc2V0UG9zaXRpb24oXG4gICAgICAgIHRoaXMubGF5b3V0TWV0cmljcy5zcGVjaW1lblggKyB0aGlzLmxheW91dE1ldHJpY3Muc3BlY2ltZW5TaXplICogMC40NCxcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLnNwZWNpbWVuWSArIHRoaXMubGF5b3V0TWV0cmljcy5zcGVjaW1lblNpemUgKiAwLjI0XG4gICAgICApXG4gICAgICAuc2V0U2NhbGUod2FuZFNjYWxlKTtcblxuICAgIC8vIFNwZWNpbWVuIGNhcHRpb25cbiAgICB0aGlzLnNwZWNpbWVuQ2FwdGlvblRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLnNwZWNpbWVuWCxcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLnNwZWNpbWVuWSArIHRoaXMubGF5b3V0TWV0cmljcy5zcGVjaW1lblNpemUgKiAwLjUyICsgNlxuICAgICAgKVxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG5cbiAgICAvLyBDaGFtYmVyICYgQ3VydmUgaGVhZGVyIHRleHRcbiAgICBjb25zdCBjciA9IHRoaXMubGF5b3V0TWV0cmljcy5jaGFtYmVyUmVjdDtcbiAgICBjb25zdCBpc28gPSBJU09UT1BFU1t0aGlzLmN1cnJlbnRTcGVjaW1lbi5pc290b3BlXTtcbiAgICB0aGlzLmNoYW1iZXJUaXRsZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihjci54ICsgMTAsIGNyLnkgKyAoaXNDb21wYWN0ID8gNSA6IDkpKVxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRUZXh0KFxuICAgICAgICBpc0NvbXBhY3RcbiAgICAgICAgICA/IGBOVUNMRUkgXHUyMDIyICR7aXNvLnBhcmVudFN5bWJvbH1cdTIxOTIke2lzby5kYXVnaHRlclN5bWJvbH1gXG4gICAgICAgICAgOiBgTlVDTEVJIENIQU1CRVIgXHUyMDIyICR7aXNvLnBhcmVudFN5bWJvbH0gXHUyMTkyICR7aXNvLmRhdWdodGVyU3ltYm9sfWBcbiAgICAgICk7XG4gICAgdGhpcy5jaGFtYmVyTGVnZW5kVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGNyLnJpZ2h0IC0gMTAsIGNyLnkgKyAoaXNDb21wYWN0ID8gNSA6IDkpKVxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICc5cHgnIDogJzExcHgnKVxuICAgICAgLnNldFRleHQoaXNDb21wYWN0ID8gJ1x1MjVDRiBQQVIgIFx1MjVDRiBEQVUnIDogJ1x1MjVDRiBQQVJFTlQgICBcdTI1Q0YgREFVR0hURVInKTtcblxuICAgIGNvbnN0IGdyID0gdGhpcy5sYXlvdXRNZXRyaWNzLmN1cnZlUmVjdDtcbiAgICB0aGlzLmN1cnZlVGl0bGVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oZ3IueCArIDEyLCBnci55ICsgKGlzQ29tcGFjdCA/IDUgOiA4KSlcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuXG4gICAgdGhpcy5xdWFudHVtQmFubmVyVGV4dC5zZXRQb3NpdGlvbihjci5jZW50ZXJYLCBjci5jZW50ZXJZKTtcblxuICAgIHRoaXMucG9zaXRpb25BdG9tR3JpZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGVjaW1lblNwcml0ZVNjYWxlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zcGVjaW1lblNwcml0ZSB8fCAhdGhpcy5sYXlvdXRNZXRyaWNzKSByZXR1cm47XG4gICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQodGhpcy5jdXJyZW50U3BlY2ltZW4uc3ByaXRlS2V5KTtcbiAgICBjb25zdCBmcmFtZSA9IHRleC5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gICAgY29uc3QgbmF0VyA9IGZyYW1lPy53aWR0aCB8fCA1MTI7XG4gICAgY29uc3QgbmF0SCA9IGZyYW1lPy5oZWlnaHQgfHwgNTEyO1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMubGF5b3V0TWV0cmljcy5zcGVjaW1lblNpemU7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbih0YXJnZXQgLyBuYXRXLCB0YXJnZXQgLyBuYXRIKTtcbiAgICB0aGlzLnNwZWNpbWVuU3ByaXRlXG4gICAgICAuc2V0VGV4dHVyZSh0aGlzLmN1cnJlbnRTcGVjaW1lbi5zcHJpdGVLZXkpXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5sYXlvdXRNZXRyaWNzLnNwZWNpbWVuWCwgdGhpcy5sYXlvdXRNZXRyaWNzLnNwZWNpbWVuWSlcbiAgICAgIC5zZXRTY2FsZShzY2FsZSk7XG4gICAgdGhpcy5zcGVjaW1lbkNhcHRpb25UZXh0LnNldFRleHQodGhpcy5jdXJyZW50U3BlY2ltZW4ubmFtZSk7XG4gIH1cblxuICBwcml2YXRlIGluaXRBdG9tc0ZvclNwZWNpbWVuKHNwZWNpbWVuOiBTcGVjaW1lbik6IHZvaWQge1xuICAgIC8vIERldGVybWluaXN0aWMgc2VlZGVkIHNodWZmbGUgcGVyIHNwZWNpbWVuIHNvIGRlY2F5IGxvb2tzIG9yZ2FuaWMgYW5kIHJlcGVhdGFibGVcbiAgICBjb25zdCBvcmRlciA9IEFycmF5LmZyb20oeyBsZW5ndGg6IFRPVEFMX0FUT01TIH0sIChfLCBpKSA9PiBpKTtcbiAgICBsZXQgc2VlZCA9IChzcGVjaW1lbi5pbmRleCArIDEpICogOTMwMSArIDQ5Mjk3O1xuICAgIGZvciAobGV0IGkgPSBvcmRlci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgY29uc3QgaiA9IHNlZWQgJSAoaSArIDEpO1xuICAgICAgW29yZGVyW2ldLCBvcmRlcltqXV0gPSBbb3JkZXJbal0sIG9yZGVyW2ldXTtcbiAgICB9XG5cbiAgICBjb25zdCBwYXJlbnRDb3VudCA9IHBhcmVudEF0b21zQXRTdGVwKHRoaXMuY3VycmVudFN0ZXApO1xuICAgIHRoaXMuYXRvbXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFRPVEFMX0FUT01TOyBpKyspIHtcbiAgICAgIGNvbnN0IGRlY2F5T3JkZXIgPSBvcmRlcltpXTtcbiAgICAgIHRoaXMuYXRvbXMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBkZWNheU9yZGVyLFxuICAgICAgICBwaGFzZTogKGkgKiAwLjczKSAlIChNYXRoLlBJICogMiksXG4gICAgICAgIGZsYXNoOiAwLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICBpc1BhcmVudDogZGVjYXlPcmRlciA8IHBhcmVudENvdW50LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmxheW91dE1ldHJpY3MpIHtcbiAgICAgIHRoaXMucG9zaXRpb25BdG9tR3JpZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25BdG9tR3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjciA9IHRoaXMubGF5b3V0TWV0cmljcy5jaGFtYmVyUmVjdDtcbiAgICBjb25zdCBwYWRYID0gMTg7XG4gICAgY29uc3QgdG9wUGFkID0gdGhpcy5sYXlvdXRNZXRyaWNzLmlzQ29tcGFjdCA/IDI0IDogMzI7XG4gICAgY29uc3QgYm90UGFkID0gMTI7XG4gICAgY29uc3QgZ3JpZFcgPSBNYXRoLm1heCg4MCwgY3Iud2lkdGggLSBwYWRYICogMik7XG4gICAgY29uc3QgZ3JpZEggPSBNYXRoLm1heCg2NCwgY3IuaGVpZ2h0IC0gdG9wUGFkIC0gYm90UGFkKTtcbiAgICBjb25zdCBjb2xzID0gODtcbiAgICBjb25zdCByb3dzID0gODtcbiAgICBjb25zdCBjZWxsVyA9IGdyaWRXIC8gY29scztcbiAgICBjb25zdCBjZWxsSCA9IGdyaWRIIC8gcm93cztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5hdG9tcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY29sID0gaSAlIGNvbHM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGkgLyBjb2xzKTtcbiAgICAgIHRoaXMuYXRvbXNbaV0ueCA9IGNyLnggKyBwYWRYICsgKGNvbCArIDAuNSkgKiBjZWxsVztcbiAgICAgIHRoaXMuYXRvbXNbaV0ueSA9IGNyLnkgKyB0b3BQYWQgKyAocm93ICsgMC41KSAqIGNlbGxIO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRTcGVjaW1lbihzcGVjaW1lbjogU3BlY2ltZW4sIHN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFNwZWNpbWVuID0gc3BlY2ltZW47XG4gICAgdGhpcy5jdXJyZW50U3RlcCA9IHN0ZXA7XG4gICAgdGhpcy5zY2FuU3dlZXAgPSAxO1xuICAgIHRoaXMubWF0Y2hQdWxzZSA9IDA7XG5cbiAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGlzbyA9IElTT1RPUEVTW3NwZWNpbWVuLmlzb3RvcGVdO1xuICAgIHRoaXMuY2hhbWJlclRpdGxlVGV4dC5zZXRUZXh0KFxuICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzPy5pc0NvbXBhY3RcbiAgICAgICAgPyBgTlVDTEVJIFx1MjAyMiAke2lzby5wYXJlbnRTeW1ib2x9XHUyMTkyJHtpc28uZGF1Z2h0ZXJTeW1ib2x9YFxuICAgICAgICA6IGBOVUNMRUkgQ0hBTUJFUiBcdTIwMjIgJHtpc28ucGFyZW50U3ltYm9sfSBcdTIxOTIgJHtpc28uZGF1Z2h0ZXJTeW1ib2x9YFxuICAgICk7XG4gICAgdGhpcy5pbml0QXRvbXNGb3JTcGVjaW1lbihzcGVjaW1lbik7XG4gICAgdGhpcy51cGRhdGVTcGVjaW1lblNwcml0ZVNjYWxlKCk7XG5cbiAgICAvLyBTdWJ0bGUgcG9wLWluIHR3ZWVuIGZvciB0aGUgbmV3IHNwZWNpbWVuXG4gICAgY29uc3QgdGFyZ2V0U2NhbGUgPSB0aGlzLnNwZWNpbWVuU3ByaXRlLnNjYWxlO1xuICAgIHRoaXMuc3BlY2ltZW5TcHJpdGUuc2V0U2NhbGUodGFyZ2V0U2NhbGUgKiAwLjg2KS5zZXRBbHBoYSgwLjM1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zcGVjaW1lblNwcml0ZSxcbiAgICAgIHNjYWxlOiB0YXJnZXRTY2FsZSxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldEhhbGZMaWZlU3RlcChuZXdTdGVwOiBudW1iZXIsIHByZXZTdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTdGVwID0gbmV3U3RlcDtcbiAgICB0aGlzLnNjYW5Td2VlcCA9IDAuODU7XG4gICAgY29uc3QgcGFyZW50Q291bnQgPSBwYXJlbnRBdG9tc0F0U3RlcChuZXdTdGVwKTtcbiAgICBjb25zdCBwcmV2UGFyZW50Q291bnQgPSBwYXJlbnRBdG9tc0F0U3RlcChwcmV2U3RlcCk7XG5cbiAgICBmb3IgKGNvbnN0IGF0b20gb2YgdGhpcy5hdG9tcykge1xuICAgICAgY29uc3Qgd2FzUGFyZW50ID0gYXRvbS5kZWNheU9yZGVyIDwgcHJldlBhcmVudENvdW50O1xuICAgICAgY29uc3Qgbm93UGFyZW50ID0gYXRvbS5kZWNheU9yZGVyIDwgcGFyZW50Q291bnQ7XG4gICAgICBhdG9tLmlzUGFyZW50ID0gbm93UGFyZW50O1xuICAgICAgaWYgKHdhc1BhcmVudCAhPT0gbm93UGFyZW50KSB7XG4gICAgICAgIGF0b20uZmxhc2ggPSAxLjA7XG4gICAgICAgIC8vIEVtaXQgc3VidGxlIHNwYXJrIG9uIGRlY2F5aW5nIGF0b21zXG4gICAgICAgIGlmICh3YXNQYXJlbnQgJiYgIW5vd1BhcmVudCAmJiBNYXRoLnJhbmRvbSgpIDwgMC40NSkge1xuICAgICAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KGF0b20ueCwgYXRvbS55LCAyKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChuZXdTdGVwID09PSB0aGlzLmN1cnJlbnRTcGVjaW1lbi50YXJnZXRIYWxmTGl2ZXMpIHtcbiAgICAgIHRoaXMubWF0Y2hQdWxzZSA9IDEuMDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclF1YW50dW1SZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTdGVwID0gMDtcbiAgICB0aGlzLnF1YW50dW1XYXZlID0gMS4wO1xuICAgIGZvciAoY29uc3QgYXRvbSBvZiB0aGlzLmF0b21zKSB7XG4gICAgICBhdG9tLmlzUGFyZW50ID0gdHJ1ZTtcbiAgICAgIGF0b20uZmxhc2ggPSAxLjM7XG4gICAgfVxuXG4gICAgY29uc3QgY3IgPSB0aGlzLmxheW91dE1ldHJpY3MuY2hhbWJlclJlY3Q7XG4gICAgdGhpcy5xdWFudHVtQmFubmVyVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGNyLmNlbnRlclgsIGNyLmNlbnRlclkpXG4gICAgICAuc2V0QWxwaGEoMSlcbiAgICAgIC5zZXRTY2FsZSgwLjkpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnF1YW50dW1CYW5uZXJUZXh0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5xdWFudHVtQmFubmVyVGV4dCxcbiAgICAgIHk6IGNyLmNlbnRlclkgLSAyNixcbiAgICAgIHNjYWxlOiAxLjA1LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTM1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIEN5YW4tZ29sZCBzcGFyayBidXJzdCBmcm9tIGNlbnRlciBvZiBjaGFtYmVyXG4gICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KFsweDVlZTdmZiwgMHhhOGY5ZmYsIDB4ZjdlMTljXSk7XG4gICAgdGhpcy5zcGFya0VtaXR0ZXIuZW1pdFBhcnRpY2xlQXQoY3IuY2VudGVyWCwgY3IuY2VudGVyWSwgMzQpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDZWxlYnJhdGlvbihpc0Zvcmdlcnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB0aW50cyA9IGlzRm9yZ2VyeVxuICAgICAgPyBbMHhmZjZiNmIsIDB4ZjdkODdjLCAweDQ1ZjA5OF1cbiAgICAgIDogWzB4NDVmMDk4LCAweDhkZmZiZSwgMHhmN2UwN2NdO1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyLnNldFBhcnRpY2xlVGludCh0aW50cyk7XG4gICAgdGhpcy5zcGFya0VtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodGhpcy5sYXlvdXRNZXRyaWNzLnNwZWNpbWVuWCwgdGhpcy5sYXlvdXRNZXRyaWNzLnNwZWNpbWVuWSwgNDQpO1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KFxuICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLmNoYW1iZXJSZWN0LmNlbnRlclgsXG4gICAgICB0aGlzLmxheW91dE1ldHJpY3MuY2hhbWJlclJlY3QuY2VudGVyWSxcbiAgICAgIDI2XG4gICAgKTtcbiAgICB0aGlzLm1hdGNoUHVsc2UgPSAxLjQ7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdFNlYztcbiAgICBpZiAodGhpcy5zY2FuU3dlZXAgPiAwKSB0aGlzLnNjYW5Td2VlcCA9IE1hdGgubWF4KDAsIHRoaXMuc2NhblN3ZWVwIC0gZHRTZWMgKiAxLjQpO1xuICAgIGlmICh0aGlzLnF1YW50dW1XYXZlID4gMCkgdGhpcy5xdWFudHVtV2F2ZSA9IE1hdGgubWF4KDAsIHRoaXMucXVhbnR1bVdhdmUgLSBkdFNlYyAqIDEuMik7XG4gICAgaWYgKHRoaXMubWF0Y2hQdWxzZSA+IDApIHRoaXMubWF0Y2hQdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMubWF0Y2hQdWxzZSAtIGR0U2VjICogMS4xKTtcblxuICAgIGZvciAoY29uc3QgYXRvbSBvZiB0aGlzLmF0b21zKSB7XG4gICAgICBpZiAoYXRvbS5mbGFzaCA+IDApIHtcbiAgICAgICAgYXRvbS5mbGFzaCA9IE1hdGgubWF4KDAsIGF0b20uZmxhc2ggLSBkdFNlYyAqIDIuNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIHNwZWNpbWVuIGZsb2F0ICYgR2VpZ2VyIHdhbmQgcG9pc2VcbiAgICBpZiAodGhpcy5zcGVjaW1lblNwcml0ZSAmJiB0aGlzLmxheW91dE1ldHJpY3MpIHtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDEuOSkgKiAzLjU7XG4gICAgICB0aGlzLnNwZWNpbWVuU3ByaXRlLnkgPSB0aGlzLmxheW91dE1ldHJpY3Muc3BlY2ltZW5ZICsgYm9iO1xuICAgICAgY29uc3Qgd2FuZEJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDIuNiArIDEuMSkgKiAzLjA7XG4gICAgICB0aGlzLmdlaWdlcldhbmQueSA9XG4gICAgICAgIHRoaXMubGF5b3V0TWV0cmljcy5zcGVjaW1lblkgKyB0aGlzLmxheW91dE1ldHJpY3Muc3BlY2ltZW5TaXplICogMC4yNCArIHdhbmRCb2I7XG4gICAgICB0aGlzLmdlaWdlcldhbmQuYW5nbGUgPSAtMjIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjcpICogMy41O1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0Rlc2tSZXRpY2xlKCk7XG4gICAgdGhpcy5kcmF3TnVjbGVpQ2hhbWJlcigpO1xuICAgIHRoaXMuZHJhd0RlY2F5Q3VydmUoKTtcbiAgICB0aGlzLmRyYXdFZmZlY3RzKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdFNlYyA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdFNlYyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZXNrUmV0aWNsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5kZXNrR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHsgc3BlY2ltZW5YLCBzcGVjaW1lblksIHNwZWNpbWVuU2l6ZSB9ID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IHJhZGl1cyA9IHNwZWNpbWVuU2l6ZSAqIDAuNTQ7XG5cbiAgICAvLyBTdWJ0bGUgYnJhc3MgaW5zcGVjdGlvbiByaW5nIG9uIHRoZSB2ZWx2ZXQgcGFkXG4gICAgZy5saW5lU3R5bGUoMiwgMHhjOTljNTIsIDAuNTUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHNwZWNpbWVuWCwgc3BlY2ltZW5ZLCByYWRpdXMpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4NDVmMDk4LCAwLjI4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMykgKiAwLjEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHNwZWNpbWVuWCwgc3BlY2ltZW5ZLCByYWRpdXMgKiAwLjkyKTtcblxuICAgIC8vIFRpY2sgbWFya3MgYXJvdW5kIHRoZSBicmFzcyByaW5nXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyAxMikgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHgxID0gc3BlY2ltZW5YICsgTWF0aC5jb3MoYSkgKiAocmFkaXVzIC0gNCk7XG4gICAgICBjb25zdCB5MSA9IHNwZWNpbWVuWSArIE1hdGguc2luKGEpICogKHJhZGl1cyAtIDQpO1xuICAgICAgY29uc3QgeDIgPSBzcGVjaW1lblggKyBNYXRoLmNvcyhhKSAqIChyYWRpdXMgKyA1KTtcbiAgICAgIGNvbnN0IHkyID0gc3BlY2ltZW5ZICsgTWF0aC5zaW4oYSkgKiAocmFkaXVzICsgNSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZTVjMjdiLCAwLjQ1KTtcbiAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd051Y2xlaUNoYW1iZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY2hhbWJlckdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBjciA9IHRoaXMubGF5b3V0TWV0cmljcy5jaGFtYmVyUmVjdDtcbiAgICBjb25zdCBpc28gPSBJU09UT1BFU1t0aGlzLmN1cnJlbnRTcGVjaW1lbi5pc290b3BlXTtcblxuICAgIC8vIE91dGVyIG1haG9nYW55ICYgYnJhc3MgaW5zdHJ1bWVudCBmcmFtZVxuICAgIGcuZmlsbFN0eWxlKDB4MTExYTE2LCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjci54LCBjci55LCBjci53aWR0aCwgY3IuaGVpZ2h0LCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4Yjg4YjQ0LCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGNyLngsIGNyLnksIGNyLndpZHRoLCBjci5oZWlnaHQsIDgpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4ZTVjMjdiLCAwLjM1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGNyLnggKyAzLCBjci55ICsgMywgY3Iud2lkdGggLSA2LCBjci5oZWlnaHQgLSA2LCA2KTtcblxuICAgIC8vIFN1YnRsZSByZWNlc3NlZCBncmlkIGxpbmVzXG4gICAgY29uc3QgdG9wUGFkID0gdGhpcy5sYXlvdXRNZXRyaWNzLmlzQ29tcGFjdCA/IDIyIDogMzA7XG4gICAgZy5saW5lU3R5bGUoMSwgMHgyYTQ1MzgsIDAuNDUpO1xuICAgIGcubGluZUJldHdlZW4oY3IueCArIDEwLCBjci55ICsgdG9wUGFkIC0gMiwgY3IucmlnaHQgLSAxMCwgY3IueSArIHRvcFBhZCAtIDIpO1xuXG4gICAgY29uc3QgY2VsbE1pbiA9IE1hdGgubWluKChjci53aWR0aCAtIDM2KSAvIDgsIChjci5oZWlnaHQgLSB0b3BQYWQgLSAxMikgLyA4KTtcbiAgICBjb25zdCBhdG9tUmFkaXVzID0gTWF0aC5tYXgoNC41LCBNYXRoLm1pbigxMSwgY2VsbE1pbiAqIDAuMzQpKTtcblxuICAgIGZvciAoY29uc3QgYXRvbSBvZiB0aGlzLmF0b21zKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuODggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAzLjggKyBhdG9tLnBoYXNlKSAqIDAuMTI7XG4gICAgICBpZiAoYXRvbS5pc1BhcmVudCkge1xuICAgICAgICAvLyBHbG93aW5nIHVuc3RhYmxlIHBhcmVudCBudWNsZXVzXG4gICAgICAgIGNvbnN0IGdsb3dSID0gYXRvbVJhZGl1cyAqICgxLjU1ICsgYXRvbS5mbGFzaCAqIDAuNykgKiBwdWxzZTtcbiAgICAgICAgZy5maWxsU3R5bGUoaXNvLnBhcmVudENvbG9ySGV4LCAwLjIyICsgYXRvbS5mbGFzaCAqIDAuMzUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYXRvbS54LCBhdG9tLnksIGdsb3dSKTtcblxuICAgICAgICBnLmZpbGxTdHlsZShpc28ucGFyZW50Q29sb3JIZXgsIDAuOTUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYXRvbS54LCBhdG9tLnksIGF0b21SYWRpdXMpO1xuXG4gICAgICAgIC8vIFNwZWN1bGFyIGhpZ2hsaWdodCBkb3RcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNzIpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYXRvbS54IC0gYXRvbVJhZGl1cyAqIDAuMjgsIGF0b20ueSAtIGF0b21SYWRpdXMgKiAwLjI4LCBhdG9tUmFkaXVzICogMC4yOCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTdGFibGUgZGF1Z2h0ZXIgbnVjbGV1c1xuICAgICAgICBpZiAoYXRvbS5mbGFzaCA+IDAuMDUpIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGY3ZTI4YiwgYXRvbS5mbGFzaCAqIDAuNyk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGF0b20ueCwgYXRvbS55LCBhdG9tUmFkaXVzICogKDEuNSArIGF0b20uZmxhc2gpKTtcbiAgICAgICAgfVxuICAgICAgICBnLmZpbGxTdHlsZShpc28uZGF1Z2h0ZXJDb2xvckhleCwgMC43Mik7XG4gICAgICAgIGcuZmlsbENpcmNsZShhdG9tLngsIGF0b20ueSwgYXRvbVJhZGl1cyAqIDAuNzYpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLCAweGE4YmFjOSwgMC40NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGF0b20ueCwgYXRvbS55LCBhdG9tUmFkaXVzICogMC43Nik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGVjYXlDdXJ2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5jdXJ2ZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBnciA9IHRoaXMubGF5b3V0TWV0cmljcy5jdXJ2ZVJlY3Q7XG4gICAgY29uc3QgaXNvID0gSVNPVE9QRVNbdGhpcy5jdXJyZW50U3BlY2ltZW4uaXNvdG9wZV07XG5cbiAgICAvLyBCcmFzcyBvc2NpbGxvc2NvcGUgaG91c2luZ1xuICAgIGcuZmlsbFN0eWxlKDB4MGQxNjEyLCAwLjk0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChnci54LCBnci55LCBnci53aWR0aCwgZ3IuaGVpZ2h0LCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4Yjg4YjQ0LCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGdyLngsIGdyLnksIGdyLndpZHRoLCBnci5oZWlnaHQsIDgpO1xuXG4gICAgY29uc3QgcGFkTGVmdCA9IDM4O1xuICAgIGNvbnN0IHBhZFJpZ2h0ID0gMTg7XG4gICAgY29uc3QgcGFkVG9wID0gdGhpcy5sYXlvdXRNZXRyaWNzLmlzQ29tcGFjdCA/IDI0IDogMzA7XG4gICAgY29uc3QgcGFkQm90dG9tID0gdGhpcy5sYXlvdXRNZXRyaWNzLmlzQ29tcGFjdCA/IDIwIDogMjQ7XG5cbiAgICBjb25zdCBwbG90WCA9IGdyLnggKyBwYWRMZWZ0O1xuICAgIGNvbnN0IHBsb3RZID0gZ3IueSArIHBhZFRvcDtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDgwLCBnci53aWR0aCAtIHBhZExlZnQgLSBwYWRSaWdodCk7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg0NCwgZ3IuaGVpZ2h0IC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcblxuICAgIC8vIFBvc2l0aW9uIFktYXhpcyBwZXJjZW50YWdlIGxhYmVscyAoMTAwJSwgNTAlLCAwJSlcbiAgICBpZiAodGhpcy5jdXJ2ZVlBeGlzTGFiZWxzLmxlbmd0aCA9PT0gMykge1xuICAgICAgdGhpcy5jdXJ2ZVlBeGlzTGFiZWxzWzBdLnNldFBvc2l0aW9uKHBsb3RYIC0gNSwgcGxvdFkpO1xuICAgICAgdGhpcy5jdXJ2ZVlBeGlzTGFiZWxzWzFdLnNldFBvc2l0aW9uKHBsb3RYIC0gNSwgcGxvdFkgKyBwbG90SCAqIDAuNSk7XG4gICAgICB0aGlzLmN1cnZlWUF4aXNMYWJlbHNbMl0uc2V0UG9zaXRpb24ocGxvdFggLSA1LCBwbG90WSArIHBsb3RIKTtcbiAgICB9XG5cbiAgICAvLyBHcmlkIGxpbmVzICgyNSUsIDUwJSwgNzUlLCAxMDAlKVxuICAgIGcubGluZVN0eWxlKDEsIDB4MjM0MDM0LCAwLjY1KTtcbiAgICBmb3IgKGxldCBwID0gMDsgcCA8PSA0OyBwKyspIHtcbiAgICAgIGNvbnN0IHkgPSBwbG90WSArIChwIC8gNCkgKiBwbG90SDtcbiAgICAgIGcubGluZUJldHdlZW4ocGxvdFgsIHksIHBsb3RYICsgcGxvdFcsIHkpO1xuICAgIH1cbiAgICBmb3IgKGxldCBzID0gMDsgcyA8PSBNQVhfSEFMRl9MSUZFX1NURVA7IHMrKykge1xuICAgICAgY29uc3QgeCA9IHBsb3RYICsgKHMgLyBNQVhfSEFMRl9MSUZFX1NURVApICogcGxvdFc7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIHBsb3RZLCB4LCBwbG90WSArIHBsb3RIKTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuY3VydmVBeGlzTGFiZWxzW3NdO1xuICAgICAgaWYgKGxibCkge1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24oeCwgcGxvdFkgKyBwbG90SCArIDMpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIGV4cG9uZW50aWFsIGN1cnZlIE4odCkgPSAxMDAgKiAyXigtdClcbiAgICBnLmxpbmVTdHlsZSgyLjUsIGlzby5wYXJlbnRDb2xvckhleCwgMC45KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHNhbXBsZXMgPSA0ODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAoaSAvIHNhbXBsZXMpICogTUFYX0hBTEZfTElGRV9TVEVQO1xuICAgICAgY29uc3QgcGN0ID0gMTAwICogTWF0aC5wb3coMC41LCB0KTtcbiAgICAgIGNvbnN0IHB4ID0gcGxvdFggKyAodCAvIE1BWF9IQUxGX0xJRkVfU1RFUCkgKiBwbG90VztcbiAgICAgIGNvbnN0IHB5ID0gcGxvdFkgKyAoMSAtIHBjdCAvIDEwMCkgKiBwbG90SDtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFRhcmdldCBNYXNzLVNwZWMgZGFzaGVkIGhvcml6b250YWwgbGluZVxuICAgIGNvbnN0IHRhcmdldFBjdCA9IHBhcmVudFBlcmNlbnRBdFN0ZXAodGhpcy5jdXJyZW50U3BlY2ltZW4udGFyZ2V0SGFsZkxpdmVzKTtcbiAgICBjb25zdCB0YXJnZXRZID0gcGxvdFkgKyAoMSAtIHRhcmdldFBjdCAvIDEwMCkgKiBwbG90SDtcbiAgICBjb25zdCBpc01hdGNoZWQgPSB0aGlzLmN1cnJlbnRTdGVwID09PSB0aGlzLmN1cnJlbnRTcGVjaW1lbi50YXJnZXRIYWxmTGl2ZXM7XG4gICAgY29uc3QgdGFyZ2V0Q29sb3IgPSBpc01hdGNoZWQgPyAweDQ1ZjA5OCA6IDB4ZjViNjQyO1xuXG4gICAgZy5saW5lU3R5bGUoMiwgdGFyZ2V0Q29sb3IsIDAuOSk7XG4gICAgY29uc3QgZGFzaExlbiA9IDc7XG4gICAgZm9yIChsZXQgZHggPSAwOyBkeCA8IHBsb3RXOyBkeCArPSBkYXNoTGVuICogMikge1xuICAgICAgZy5saW5lQmV0d2VlbihwbG90WCArIGR4LCB0YXJnZXRZLCBNYXRoLm1pbihwbG90WCArIHBsb3RXLCBwbG90WCArIGR4ICsgZGFzaExlbiksIHRhcmdldFkpO1xuICAgIH1cblxuICAgIC8vIEN1cnJlbnQgc2ltdWxhdGVkIHN0ZXAgbWFya2VyXG4gICAgY29uc3QgY3VyUGN0ID0gcGFyZW50UGVyY2VudEF0U3RlcCh0aGlzLmN1cnJlbnRTdGVwKTtcbiAgICBjb25zdCBjdXJYID0gcGxvdFggKyAodGhpcy5jdXJyZW50U3RlcCAvIE1BWF9IQUxGX0xJRkVfU1RFUCkgKiBwbG90VztcbiAgICBjb25zdCBjdXJZID0gcGxvdFkgKyAoMSAtIGN1clBjdCAvIDEwMCkgKiBwbG90SDtcblxuICAgIC8vIFZlcnRpY2FsIGRyb3AtbGluZVxuICAgIGcubGluZVN0eWxlKDEuNSwgMHg0NWYwOTgsIDAuNDUpO1xuICAgIGcubGluZUJldHdlZW4oY3VyWCwgY3VyWSwgY3VyWCwgcGxvdFkgKyBwbG90SCk7XG5cbiAgICAvLyBPdXRlciBwdWxzZSByaW5nIG9uIGxpdmUgZG90XG4gICAgY29uc3QgcmluZ1IgPSA3ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNSkgKiAyICsgdGhpcy5tYXRjaFB1bHNlICogNjtcbiAgICBnLmxpbmVTdHlsZSgyLCBpc01hdGNoZWQgPyAweDQ1ZjA5OCA6IDB4ZmZmZmZmLCAwLjg1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShjdXJYLCBjdXJZLCByaW5nUik7XG5cbiAgICBnLmZpbGxTdHlsZShpc01hdGNoZWQgPyAweDQ1ZjA5OCA6IDB4ZmZmZmZmLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3VyWCwgY3VyWSwgNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFZmZlY3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gTGFzZXIgc2NhbiBzd2VlcCBhY3Jvc3Mgc3BlY2ltZW4gd2hlbiBzY2FubmluZy9zdGVwcGluZ1xuICAgIGlmICh0aGlzLnNjYW5Td2VlcCA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IHsgc3BlY2ltZW5YLCBzcGVjaW1lblksIHNwZWNpbWVuU2l6ZSB9ID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgICAgY29uc3QgaGFsZiA9IHNwZWNpbWVuU2l6ZSAqIDAuNDY7XG4gICAgICBjb25zdCB5ID0gc3BlY2ltZW5ZIC0gaGFsZiArICgxIC0gdGhpcy5zY2FuU3dlZXApICogaGFsZiAqIDI7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4NDVmMDk4LCB0aGlzLnNjYW5Td2VlcCAqIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2VlbihzcGVjaW1lblggLSBoYWxmLCB5LCBzcGVjaW1lblggKyBoYWxmLCB5KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NDVmMDk4LCB0aGlzLnNjYW5Td2VlcCAqIDAuMTQpO1xuICAgICAgZy5maWxsUmVjdChzcGVjaW1lblggLSBoYWxmLCB5IC0gOCwgaGFsZiAqIDIsIDE2KTtcbiAgICB9XG5cbiAgICAvLyBRdWFudHVtIFJlc2V0IGV4cGFuZGluZyB0dW5uZWxpbmcgd2F2ZVxuICAgIGlmICh0aGlzLnF1YW50dW1XYXZlID4gMC4wMSkge1xuICAgICAgY29uc3QgY3IgPSB0aGlzLmxheW91dE1ldHJpY3MuY2hhbWJlclJlY3Q7XG4gICAgICBjb25zdCBtYXhSID0gTWF0aC5tYXgoY3Iud2lkdGgsIGNyLmhlaWdodCkgKiAwLjcyO1xuICAgICAgY29uc3QgciA9ICgxIC0gdGhpcy5xdWFudHVtV2F2ZSkgKiBtYXhSO1xuICAgICAgZy5saW5lU3R5bGUoNCwgMHg1ZWU3ZmYsIHRoaXMucXVhbnR1bVdhdmUgKiAwLjkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3IuY2VudGVyWCwgY3IuY2VudGVyWSwgcik7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgdGhpcy5xdWFudHVtV2F2ZSAqIDAuNjUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3IuY2VudGVyWCwgY3IuY2VudGVyWSwgciAqIDAuNzIpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBJU09UT1BFUyxcbiAgTUFYX0hBTEZfTElGRV9TVEVQLFxuICBTUEVDSU1FTlMsXG4gIFNUQU5EQVJEX0NBU0VfQ09VTlQsXG4gIFRPVEFMX0FUT01TLFxuICBmb3JtYXRBZ2UsXG4gIGZvcm1hdFBlcmNlbnQsXG4gIGZvcm1hdFJhdGlvLFxuICBwYXJlbnRBdG9tc0F0U3RlcCxcbiAgcGFyZW50UGVyY2VudEF0U3RlcCxcbn0gZnJvbSAnLi9kYXRhL3NwZWNpbWVucyc7XG5pbXBvcnQgdHlwZSB7IFNwZWNpbWVuIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlFdmVudHMge1xuICBzdGFydDogKCkgPT4gdm9pZDtcbiAgc3RlcEZvcndhcmQ6ICgpID0+IHZvaWQ7XG4gIHN0ZXBCYWNrd2FyZDogKCkgPT4gdm9pZDtcbiAgbG9ja0luOiAoKSA9PiB2b2lkO1xuICBmbGFnRm9yZ2VyeTogKCkgPT4gdm9pZDtcbiAgc2VsZWN0Q2FzZTogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG5leHRDYXNlOiAoKSA9PiB2b2lkO1xuICB0b2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiVUkgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8VUlFdmVudHM+IHtcbiAgcHJpdmF0ZSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZmFjdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjdC1vdmVybGF5JykhO1xuICBwcml2YXRlIGd1aWRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGhpbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBjYXNlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2UtbGFiZWwnKSE7XG4gIHByaXZhdGUgaXNvdG9wZVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaXNvdG9wZS10YWcnKSE7XG4gIHByaXZhdGUgc2NvcmVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZG9zc2llclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItdGl0bGUnKSE7XG4gIHByaXZhdGUgZG9zc2llcldpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9zc2llci13aW5nJykhO1xuICBwcml2YXRlIGRvc3NpZXJOb3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItbm90ZScpITtcblxuICBwcml2YXRlIHNwZWNUYXJnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy10YXJnZXQnKSE7XG4gIHByaXZhdGUgc3BlY0N1cnJlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1jdXJyZW50JykhO1xuICBwcml2YXRlIHNwZWNBZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1hZ2UnKSE7XG4gIHByaXZhdGUgY2xvY2tVbml0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nsb2NrLWhhbGZsaWZlLXVuaXQnKSE7XG4gIHByaXZhdGUgY2xvY2tTdGVwRGlzcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbG9jay1zdGVwLWRpc3BsYXknKSE7XG4gIHByaXZhdGUgZ2VpZ2VyQ3BtVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dlaWdlci1jcG0tdmFsJykhO1xuICBwcml2YXRlIGdlaWdlckJhckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2VpZ2VyLWJhci1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TdGVwQmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RlcC1iYWNrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RlcEZ3ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RlcC1md2QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Mb2NrSW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2staW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5GbGFnRm9yZ2VyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmxhZy1mb3JnZXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYXJjaGl2ZURvdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXJjaGl2ZS1kb3RzJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpITtcblxuICBwcml2YXRlIGZhY3RTdGFtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYWN0LXN0YW1wJykhO1xuICBwcml2YXRlIGZhY3RUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYWN0LXRpdGxlJykhO1xuICBwcml2YXRlIGZhY3RFcmEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjdC1lcmEnKSE7XG4gIHByaXZhdGUgZmFjdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjdC1ib2R5JykhO1xuICBwcml2YXRlIGZhY3RVbmxvY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFjdC11bmxvY2stYmFubmVyJykhO1xuICBwcml2YXRlIGJ0bkZhY3ROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mYWN0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaGludFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVQb2ludGVySGludCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQb2ludGVySGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMudGl0bGVDb250cm9sc0hpbnQudGV4dENvbnRlbnQgPSAnVGFwIFx1MjIxMjEgLyArMSBITCB0byBTdGVwIENsb2NrIFx1MjAyMiBUYXAgTG9jayBJbiBFcmEnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdzdGFydCcpKTtcbiAgICB0aGlzLmJ0blN0ZXBCYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdzdGVwQmFja3dhcmQnKSk7XG4gICAgdGhpcy5idG5TdGVwRndkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdzdGVwRm9yd2FyZCcpKTtcbiAgICB0aGlzLmJ0bkxvY2tJbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgnbG9ja0luJykpO1xuICAgIHRoaXMuYnRuRmxhZ0ZvcmdlcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ2ZsYWdGb3JnZXJ5JykpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgndG9nZ2xlTXV0ZScpKTtcblxuICAgIHRoaXMuYnRuRmFjdE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVGYWN0TW9kYWwoKTtcbiAgICAgIHRoaXMuZW1pdCgnbmV4dENhc2UnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhcnRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSAhcmVhZHk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLmZhY3RPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaHVkLWhpZGRlbicpIHx8XG4gICAgICAhdGhpcy5mYWN0T3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2h1ZC1oaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuZ3VpZGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaHVkLWhpZGRlbicpXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdBVURJTyBPTic7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyU3RhdGUocGFyYW1zOiB7XG4gICAgc3BlY2ltZW46IFNwZWNpbWVuO1xuICAgIHN0ZXA6IG51bWJlcjtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIHNvbHZlZElkczogU2V0PHN0cmluZz47XG4gICAgZm9yZ2VyeVdpbmdVbmxvY2tlZDogYm9vbGVhbjtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IHsgc3BlY2ltZW4sIHN0ZXAsIHNjb3JlLCBzb2x2ZWRJZHMsIGZvcmdlcnlXaW5nVW5sb2NrZWQgfSA9IHBhcmFtcztcbiAgICBjb25zdCBpc28gPSBJU09UT1BFU1tzcGVjaW1lbi5pc290b3BlXTtcblxuICAgIHRoaXMuY2FzZUxhYmVsLnRleHRDb250ZW50ID0gYENBU0UgJHtzcGVjaW1lbi5pbmRleCArIDF9LyR7U1BFQ0lNRU5TLmxlbmd0aH1gO1xuICAgIHRoaXMuaXNvdG9wZVRhZy50ZXh0Q29udGVudCA9IGAke2lzby5pZH0gXHUyMDIyICR7aXNvLmhhbGZMaWZlTGFiZWx9YDtcbiAgICB0aGlzLmlzb3RvcGVUYWcuY2xhc3NOYW1lID0gc3BlY2ltZW4uaXNGb3JnZXJ5XG4gICAgICA/ICdpc290b3BlLXRhZyBmb3JnZXJ5J1xuICAgICAgOiBpc28udGFnQ2xhc3M7XG5cbiAgICB0aGlzLnNjb3JlQmFkZ2UudGV4dENvbnRlbnQgPSBgREFURUQgJHtzb2x2ZWRJZHMuc2l6ZX0vJHtTUEVDSU1FTlMubGVuZ3RofSBcdTIwMjIgJHtzY29yZX0gUFRTYDtcblxuICAgIHRoaXMuZG9zc2llclRpdGxlLnRleHRDb250ZW50ID0gc3BlY2ltZW4ubmFtZTtcbiAgICB0aGlzLmRvc3NpZXJXaW5nLnRleHRDb250ZW50ID0gc3BlY2ltZW4ud2luZyA9PT0gJ2ZvcmdlcnknID8gJ0ZPUkdFUlkgV0lORycgOiAnU1RBTkRBUkQnO1xuICAgIHRoaXMuZG9zc2llcldpbmcuY2xhc3NOYW1lID1cbiAgICAgIHNwZWNpbWVuLndpbmcgPT09ICdmb3JnZXJ5JyA/ICdkb3NzaWVyLXdpbmcgZm9yZ2VyeS13aW5nJyA6ICdkb3NzaWVyLXdpbmcnO1xuICAgIHRoaXMuZG9zc2llck5vdGUudGV4dENvbnRlbnQgPSBzcGVjaW1lbi5kb3NzaWVyTm90ZTtcblxuICAgIGNvbnN0IHRhcmdldFBjdCA9IHBhcmVudFBlcmNlbnRBdFN0ZXAoc3BlY2ltZW4udGFyZ2V0SGFsZkxpdmVzKTtcbiAgICBjb25zdCB0YXJnZXRSYXRpbyA9IGZvcm1hdFJhdGlvKHNwZWNpbWVuLnRhcmdldEhhbGZMaXZlcyk7XG4gICAgdGhpcy5zcGVjVGFyZ2V0LnRleHRDb250ZW50ID0gYCR7Zm9ybWF0UGVyY2VudCh0YXJnZXRQY3QpfSAoJHt0YXJnZXRSYXRpb30pYDtcblxuICAgIGNvbnN0IGN1ckF0b21zID0gcGFyZW50QXRvbXNBdFN0ZXAoc3RlcCk7XG4gICAgY29uc3QgY3VyUGN0ID0gcGFyZW50UGVyY2VudEF0U3RlcChzdGVwKTtcbiAgICBjb25zdCBjdXJSYXRpbyA9IGZvcm1hdFJhdGlvKHN0ZXApO1xuICAgIGNvbnN0IGlzTWF0Y2hlZCA9IHN0ZXAgPT09IHNwZWNpbWVuLnRhcmdldEhhbGZMaXZlcztcblxuICAgIHRoaXMuc3BlY0N1cnJlbnQudGV4dENvbnRlbnQgPSBgJHtmb3JtYXRQZXJjZW50KGN1clBjdCl9ICgke2N1clJhdGlvfSlgO1xuICAgIHRoaXMuc3BlY0N1cnJlbnQuY2xhc3NOYW1lID0gaXNNYXRjaGVkID8gJ3NwZWMtdmFsIG1hdGNoJyA6ICdzcGVjLXZhbCc7XG5cbiAgICB0aGlzLnNwZWNBZ2UudGV4dENvbnRlbnQgPSBmb3JtYXRBZ2Uoc3BlY2ltZW4uaXNvdG9wZSwgc3RlcCk7XG4gICAgdGhpcy5jbG9ja1VuaXQudGV4dENvbnRlbnQgPSBgMSBITCA9ICR7aXNvLmhhbGZMaWZlTGFiZWx9YDtcbiAgICB0aGlzLmNsb2NrU3RlcERpc3BsYXkuaW5uZXJIVE1MID0gYCR7c3RlcH0gSEw8c21hbGw+JHtjdXJBdG9tc30gLyAke1RPVEFMX0FUT01TfTwvc21hbGw+YDtcblxuICAgIC8vIEdlaWdlciBhY3Rpdml0eSBtZXRlciBzY2FsZXMgZGlyZWN0bHkgd2l0aCByZW1haW5pbmcgdW5zdGFibGUgcGFyZW50IG51Y2xlaVxuICAgIGNvbnN0IGNwbSA9IE1hdGgucm91bmQoY3VyQXRvbXMgKiAxMCk7XG4gICAgdGhpcy5nZWlnZXJDcG1WYWwudGV4dENvbnRlbnQgPSBgJHtjcG19IENQTWA7XG4gICAgdGhpcy5nZWlnZXJCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMiwgY3VyUGN0KX0lYDtcblxuICAgIHRoaXMuYnRuU3RlcEJhY2suZGlzYWJsZWQgPSBzdGVwIDw9IDA7XG5cbiAgICAvLyBIaWdobGlnaHQgKzEgSEwgYXMgUXVhbnR1bSBSZXNldCB3aGVuIGF0IHRoZSBsYXN0IDEgYXRvbSFcbiAgICBpZiAoc3RlcCA+PSBNQVhfSEFMRl9MSUZFX1NURVApIHtcbiAgICAgIHRoaXMuYnRuU3RlcEZ3ZC50ZXh0Q29udGVudCA9ICdSRVNFVCc7XG4gICAgICB0aGlzLmJ0blN0ZXBGd2QuY2xhc3NMaXN0LmFkZCgncXVhbnR1bS1yZWFkeScpO1xuICAgICAgdGhpcy5idG5TdGVwRndkLnRpdGxlID0gJ092ZXItZGVjYXkgcGFzdCAxIGF0b20gdG8gdHJpZ2dlciBRdWFudHVtIFJlc2V0JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5TdGVwRndkLnRleHRDb250ZW50ID0gJysxIEhMJztcbiAgICAgIHRoaXMuYnRuU3RlcEZ3ZC5jbGFzc0xpc3QucmVtb3ZlKCdxdWFudHVtLXJlYWR5Jyk7XG4gICAgICB0aGlzLmJ0blN0ZXBGd2QudGl0bGUgPSAnU3RlcCBmb3J3YXJkIDEgaGFsZi1saWZlICg1MCUgZGVjYXkpJztcbiAgICB9XG5cbiAgICAvLyBTaG93IEZMQUcgQVMgRk9SR0VSWSBidXR0b24gb25jZSBmb3JnZXJ5IHdpbmcgaXMgdW5sb2NrZWQgKG9yIG9uIGZvcmdlcnkgY2FzZXMpXG4gICAgaWYgKGZvcmdlcnlXaW5nVW5sb2NrZWQgfHwgc3BlY2ltZW4ud2luZyA9PT0gJ2ZvcmdlcnknKSB7XG4gICAgICB0aGlzLmJ0bkZsYWdGb3JnZXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5GbGFnRm9yZ2VyeS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJBcmNoaXZlRG90cyhzcGVjaW1lbi5pbmRleCwgc29sdmVkSWRzLCBmb3JnZXJ5V2luZ1VubG9ja2VkKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXJjaGl2ZURvdHMoXG4gICAgYWN0aXZlSW5kZXg6IG51bWJlcixcbiAgICBzb2x2ZWRJZHM6IFNldDxzdHJpbmc+LFxuICAgIGZvcmdlcnlXaW5nVW5sb2NrZWQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hcmNoaXZlRG90cy5pbm5lckhUTUwgPSAnJztcbiAgICBTUEVDSU1FTlMuZm9yRWFjaCgoc3BlYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjb25zdCBsb2NrZWQgPSBzcGVjLndpbmcgPT09ICdmb3JnZXJ5JyAmJiAhZm9yZ2VyeVdpbmdVbmxvY2tlZDtcbiAgICAgIGNvbnN0IHNvbHZlZCA9IHNvbHZlZElkcy5oYXMoc3BlYy5pZCk7XG4gICAgICBjb25zdCBjbGFzc2VzID0gWydjYXNlLWRvdCddO1xuICAgICAgaWYgKGlkeCA9PT0gYWN0aXZlSW5kZXgpIGNsYXNzZXMucHVzaCgnYWN0aXZlJyk7XG4gICAgICBpZiAoc29sdmVkKSBjbGFzc2VzLnB1c2goJ3NvbHZlZCcpO1xuICAgICAgaWYgKGxvY2tlZCkgY2xhc3Nlcy5wdXNoKCdsb2NrZWQnKTtcbiAgICAgIGlmIChzcGVjLndpbmcgPT09ICdmb3JnZXJ5JykgY2xhc3Nlcy5wdXNoKCdmb3JnZXJ5LXNsb3QnKTtcblxuICAgICAgYnRuLmNsYXNzTmFtZSA9IGNsYXNzZXMuam9pbignICcpO1xuICAgICAgYnRuLmRpc2FibGVkID0gbG9ja2VkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gbG9ja2VkID8gYEYke2lkeCAtIFNUQU5EQVJEX0NBU0VfQ09VTlQgKyAxfWAgOiBzb2x2ZWQgPyAnXHUyNzEzJyA6IGAke2lkeCArIDF9YDtcbiAgICAgIGJ0bi50aXRsZSA9IGxvY2tlZFxuICAgICAgICA/IGBNYXN0ZXIgYWxsICR7U1RBTkRBUkRfQ0FTRV9DT1VOVH0gc3RhbmRhcmQgc3BlY2ltZW5zIHRvIHVubG9jayBTcGVjaWFsIEV4aGliaXRgXG4gICAgICAgIDogYCR7c3BlYy5uYW1lfSAoJHtzcGVjLmlzb3RvcGV9KWA7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCFsb2NrZWQpIHRoaXMuZW1pdCgnc2VsZWN0Q2FzZScsIGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYXJjaGl2ZURvdHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93SGludChtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICdoaW50JyB8ICdxdWFudHVtJyB8ICdzdWNjZXNzJyA9ICdoaW50Jyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmhpbnRUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuaGludFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLmhpbnRCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuaGludEJhbm5lci5jbGFzc05hbWUgPSBgYnJhc3MtcGxhdGUgdmlzaWJsZSAke3RvbmUgPT09ICdoaW50JyA/ICcnIDogdG9uZX1gO1xuICAgIHRoaXMuaGludFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5oaW50VGltZW91dCA9IG51bGw7XG4gICAgfSwgNDIwMCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0ZhY3RNb2RhbChwYXJhbXM6IHtcbiAgICBzcGVjaW1lbjogU3BlY2ltZW47XG4gICAganVzdFVubG9ja2VkRm9yZ2VyeVdpbmc6IGJvb2xlYW47XG4gICAgYWxsU29sdmVkOiBib29sZWFuO1xuICB9KTogdm9pZCB7XG4gICAgY29uc3QgeyBzcGVjaW1lbiwganVzdFVubG9ja2VkRm9yZ2VyeVdpbmcsIGFsbFNvbHZlZCB9ID0gcGFyYW1zO1xuICAgIHRoaXMuZmFjdFN0YW1wLnRleHRDb250ZW50ID0gc3BlY2ltZW4uaXNGb3JnZXJ5ID8gJ0ZPUkdFUlkgRVhQT1NFRCcgOiAnRVJBIENPTkZJUk1FRCc7XG4gICAgdGhpcy5mYWN0U3RhbXAuY2xhc3NOYW1lID0gc3BlY2ltZW4uaXNGb3JnZXJ5ID8gJ2ZhY3Qtc3RhbXAgZm9yZ2VyeScgOiAnZmFjdC1zdGFtcCc7XG4gICAgdGhpcy5mYWN0VGl0bGUudGV4dENvbnRlbnQgPSBzcGVjaW1lbi5uYW1lO1xuICAgIHRoaXMuZmFjdEVyYS50ZXh0Q29udGVudCA9IGAke3NwZWNpbWVuLmVyYU5hbWV9IFx1MjAyMiAke3NwZWNpbWVuLmlzb3RvcGV9YDtcbiAgICB0aGlzLmZhY3RCb2R5LnRleHRDb250ZW50ID0gc3BlY2ltZW4ubXVzZXVtRmFjdDtcblxuICAgIGlmIChqdXN0VW5sb2NrZWRGb3JnZXJ5V2luZykge1xuICAgICAgdGhpcy5mYWN0VW5sb2NrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mYWN0VW5sb2NrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0bkZhY3ROZXh0LnRleHRDb250ZW50ID0gYWxsU29sdmVkID8gJ1BMQVkgQUdBSU4gLyBFWFBMT1JFJyA6ICdORVhUIFNQRUNJTUVOJztcbiAgICB0aGlzLmZhY3RPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlRmFjdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZmFjdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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LFlBQVk7QUFBQSxRQUN0RDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxPQUFPO0FBQ2IsWUFBTSxTQUFxQjtBQUFBLFFBQ3pCLElBQUksUUFBUTtBQUNWLGlCQUFPLEtBQUssWUFBWTtBQUFBLFFBQzFCO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssT0FBTyxlQUFlLEVBQUU7QUFBQSxVQUMvQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixlQUFLLFNBQVM7QUFDZCxlQUFLLE1BQU0sS0FBSyxNQUFNO0FBQUEsUUFDeEI7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLFNBQVM7QUFDZCxlQUFLLE1BQU0sS0FBSyxLQUFLO0FBQUEsUUFDdkI7QUFBQSxRQUNBLGFBQWEsTUFBTSxLQUFLLFlBQVk7QUFBQSxRQUNwQyxjQUFjLE1BQU0sS0FBSyxhQUFhO0FBQUEsUUFDdEMsZ0JBQWdCLE1BQU0sS0FBSyxlQUFlO0FBQUEsUUFDMUMsYUFBYSxNQUFNLEtBQUssWUFBWTtBQUFBLFFBQ3BDLFlBQVksQ0FBQyxVQUFrQixLQUFLLFdBQVcsS0FBSztBQUFBLFFBQ3BELFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxNQUNsQztBQUNBLGFBQU8sT0FBTztBQUFBLElBQ2hCO0FBQUEsRUFDRjtBQUVBLFdBQVMsTUFBTSxNQUFNLFFBQVEsTUFBTTtBQUNqQyxRQUFJLGtCQUFrQjtBQUFBLEVBQ3hCLENBQUM7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
