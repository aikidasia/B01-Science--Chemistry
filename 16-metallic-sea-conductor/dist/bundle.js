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

  // ../tmp/pf-build-phaser-shim-g2DfYQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-g2DfYQ/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/ForgeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/chemistry.ts
  var ATOMS = {
    Cu: {
      symbol: "Cu",
      name: "Copper",
      siteType: "base",
      radiusRatio: 1,
      fillHex: 14250810,
      rimHex: 16759941,
      textHex: "#1c0f08",
      cssColor: "#d9733a",
      description: "Uniform Cu\xB2\u207A cations in a dense sea of mobile valence electrons."
    },
    Fe: {
      symbol: "Fe",
      name: "Iron",
      siteType: "base",
      radiusRatio: 1,
      fillHex: 8558251,
      rimHex: 13755122,
      textHex: "#0e141c",
      cssColor: "#8296ab",
      description: "Strong Fe\xB2\u207A cation lattice with interstitial pockets ideal for Carbon."
    },
    Sn: {
      symbol: "Sn",
      name: "Tin",
      siteType: "substitutional",
      radiusRatio: 1.24,
      fillHex: 12240852,
      rimHex: 15792127,
      textHex: "#131a22",
      cssColor: "#bac7d4",
      description: "Larger substitutional atom that disrupts uniform slip planes (Bronze)."
    },
    Zn: {
      symbol: "Zn",
      name: "Zinc",
      siteType: "substitutional",
      radiusRatio: 1.07,
      fillHex: 14925391,
      rimHex: 16774064,
      textHex: "#211804",
      cssColor: "#e3be4f",
      description: "Medium substitutional atom balancing conductivity and ductility (Brass)."
    },
    Ni: {
      symbol: "Ni",
      name: "Nickel",
      siteType: "substitutional",
      radiusRatio: 0.99,
      fillHex: 7258794,
      rimHex: 13498346,
      textHex: "#091f19",
      cssColor: "#6ec2aa",
      description: "Tough substitutional atom with minimal electron scattering."
    },
    C: {
      symbol: "C",
      name: "Carbon",
      siteType: "interstitial",
      radiusRatio: 0.56,
      fillHex: 3884114,
      rimHex: 16754253,
      textHex: "#fff5eb",
      cssColor: "#ff9d3b",
      description: "Tiny interstitial atom that wedges between cations to lock slip planes."
    }
  };
  var ALLOY_CODEX = [
    {
      id: "pure_copper",
      name: "Pure Copper",
      formula: "100% Cu",
      baseMetal: "Cu",
      summary: "Ultra-high electrical conductivity, very malleable.",
      chemistryNote: "Uniform Cu\xB2\u207A rows slide effortlessly over one another along slip planes while delocalized electrons flow almost unimpeded.",
      targetStrengthLabel: "Strength ~22%",
      targetConductivityLabel: "Conductivity ~98%"
    },
    {
      id: "bronze",
      name: "Bronze",
      formula: "Cu + Sn (Substitutional)",
      baseMetal: "Cu",
      summary: "Hard, impact-resistant copper alloy with steady conductivity.",
      chemistryNote: "Larger Tin (Sn) atoms replace Copper cations, warping the crystal rows so slip planes snag under hammer impact.",
      targetStrengthLabel: "Strength 58\u201382%",
      targetConductivityLabel: "Conductivity 62\u201382%"
    },
    {
      id: "brass",
      name: "Brass",
      formula: "Cu + Zn (Substitutional)",
      baseMetal: "Cu",
      summary: "Golden, conductive, moderately strengthened copper alloy.",
      chemistryNote: "Zinc (Zn) atoms are close in size to Copper, gently stiffening slip planes while preserving a bright, fast-moving electron sea.",
      targetStrengthLabel: "Strength 42\u201364%",
      targetConductivityLabel: "Conductivity 78\u201392%"
    },
    {
      id: "cupronickel",
      name: "Cupronickel",
      formula: "Cu + Ni (Substitutional)",
      baseMetal: "Cu",
      summary: "Corrosion-resistant conductor with smooth electron flow.",
      chemistryNote: "Nickel (Ni) fits cleanly into Copper lattice sites, boosting yield strength with low electron scattering.",
      targetStrengthLabel: "Strength 50\u201372%",
      targetConductivityLabel: "Conductivity 76\u201390%"
    },
    {
      id: "mild_steel",
      name: "Mild Steel",
      formula: "Fe + C (Interstitial)",
      baseMetal: "Fe",
      summary: "Tough, ductile structural steel that resists bending.",
      chemistryNote: "Small Carbon (C) atoms wedge into interstitial gaps between Iron cations, locking slip planes without breaking metallic bonding.",
      targetStrengthLabel: "Strength 68\u201384%",
      targetConductivityLabel: "Conductivity 58\u201374%"
    },
    {
      id: "high_carbon_steel",
      name: "High-Carbon Steel",
      formula: "Fe + 5\u20136 C (Interstitial)",
      baseMetal: "Fe",
      summary: "Ultra-hard anvil-grade steel on the edge of brittleness.",
      chemistryNote: "Dense interstitial Carbon pins nearly every slip plane in Iron. Add too much more, however, and the lattice turns brittle!",
      targetStrengthLabel: "Strength 84\u201396%",
      targetConductivityLabel: "Conductivity 46\u201362%"
    },
    {
      id: "nickel_steel",
      name: "Nickel-Steel Alloy",
      formula: "Fe + Ni + C (Dual Alloy)",
      baseMetal: "Fe",
      summary: "Hybrid substitutional + interstitial super-alloy.",
      chemistryNote: "Nickel strengthens the Iron framework while Carbon wedges into interstitial gaps\u2014maximizing toughness and steady current.",
      targetStrengthLabel: "Strength 82\u201396%",
      targetConductivityLabel: "Conductivity 58\u201372%"
    }
  ];
  var FORGE_ORDERS = [
    {
      id: 1,
      title: "Order 1: Pure Copper Busbar",
      baseMetal: "Cu",
      minStrength: 15,
      minConductivity: 90,
      maxBrittleness: 78,
      hint: "Strike pure Copper first to see high conductivity and malleable slip-plane sliding!",
      preferredAlloyId: "pure_copper"
    },
    {
      id: 2,
      title: "Order 2: Bronze Bearing",
      baseMetal: "Cu",
      minStrength: 58,
      minConductivity: 62,
      maxBrittleness: 78,
      hint: "Drag 3\u20135 large Tin (Sn) atoms onto Copper sites to distort slip planes.",
      preferredAlloyId: "bronze"
    },
    {
      id: 3,
      title: "Order 3: Brass Terminal Pin",
      baseMetal: "Cu",
      minStrength: 42,
      minConductivity: 78,
      maxBrittleness: 78,
      hint: "Insert 3\u20135 Zinc (Zn) atoms into Copper sites for high conductivity + strength.",
      preferredAlloyId: "brass"
    },
    {
      id: 4,
      title: "Order 4: Mild Steel Frame",
      baseMetal: "Fe",
      minStrength: 68,
      minConductivity: 58,
      maxBrittleness: 78,
      hint: "Wedge 2\u20134 tiny Carbon (C) atoms into the diamond interstitial gaps between Iron cations!",
      preferredAlloyId: "mild_steel"
    },
    {
      id: 5,
      title: "Order 5: High-Carbon Anvil Plate",
      baseMetal: "Fe",
      minStrength: 84,
      minConductivity: 46,
      maxBrittleness: 78,
      hint: "Place 5\u20136 Carbon (C) atoms across both interstitial rows\u2014avoid filling all 8 or it shatters!",
      preferredAlloyId: "high_carbon_steel"
    },
    {
      id: 6,
      title: "Order 6: Nickel-Steel Core",
      baseMetal: "Fe",
      minStrength: 82,
      minConductivity: 58,
      maxBrittleness: 78,
      hint: "Combine 2\u20133 Nickel (Ni) in Iron sites with 2\u20134 Carbon (C) in interstitial gaps!",
      preferredAlloyId: "nickel_steel"
    }
  ];
  function getOrderByIndex(index) {
    if (index < FORGE_ORDERS.length) {
      return FORGE_ORDERS[index];
    }
    const cycle = (index - FORGE_ORDERS.length) % 4;
    const orderNum = index + 1;
    if (cycle === 0) {
      return {
        id: orderNum,
        title: `Contract #${orderNum}: Heavy Bronze Coil`,
        baseMetal: "Cu",
        minStrength: 66,
        minConductivity: 64,
        maxBrittleness: 78,
        hint: "Mix Tin (Sn) and Nickel (Ni) in Copper for heavy impact resistance."
      };
    }
    if (cycle === 1) {
      return {
        id: orderNum,
        title: `Contract #${orderNum}: High-Load Steel`,
        baseMetal: "Fe",
        minStrength: 86,
        minConductivity: 50,
        maxBrittleness: 78,
        hint: "Lock both slip planes in Iron with Carbon (C) without exceeding brittleness."
      };
    }
    if (cycle === 2) {
      return {
        id: orderNum,
        title: `Contract #${orderNum}: Marine Conductor`,
        baseMetal: "Cu",
        minStrength: 54,
        minConductivity: 78,
        maxBrittleness: 78,
        hint: "Alloy Copper with Nickel (Ni) or Zinc (Zn) to keep electron flow brisk."
      };
    }
    return {
      id: orderNum,
      title: `Contract #${orderNum}: Turbine Super-Steel`,
      baseMetal: "Fe",
      minStrength: 85,
      minConductivity: 60,
      maxBrittleness: 78,
      hint: "Pair Nickel (Ni) substitutional atoms with interstitial Carbon (C) in Iron."
    };
  }
  function createInitialLattice(baseMetal) {
    const sites = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        sites.push({
          id: `sub_${row}_${col}`,
          row,
          col,
          siteType: "substitutional",
          atom: baseMetal,
          offsetX: 0,
          offsetY: 0,
          jitterX: 0,
          jitterY: 0
        });
      }
    }
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        sites.push({
          id: `int_${row}_${col}`,
          row,
          col,
          siteType: "interstitial",
          atom: null,
          offsetX: 0,
          offsetY: 0,
          jitterX: 0,
          jitterY: 0
        });
      }
    }
    return sites;
  }
  function evaluateLattice(baseMetal, sites) {
    const counts = { Sn: 0, Zn: 0, Ni: 0, C: 0 };
    const rowsWithSub = /* @__PURE__ */ new Set();
    const rowsWithInt = /* @__PURE__ */ new Set();
    for (const s of sites) {
      if (s.siteType === "substitutional" && s.atom && s.atom !== baseMetal) {
        counts[s.atom]++;
        rowsWithSub.add(s.row);
      } else if (s.siteType === "interstitial" && s.atom === "C") {
        counts.C++;
        rowsWithInt.add(s.row);
      }
    }
    let strength = baseMetal === "Cu" ? 22 : 38;
    let conductivity = baseMetal === "Cu" ? 98 : 78;
    let brittleness = 8;
    strength += counts.Sn * 12.5 + counts.Zn * 6.5 + counts.Ni * 8.5;
    conductivity -= counts.Sn * 5.6 + counts.Zn * 2.8 + counts.Ni * 2.4;
    brittleness += counts.Sn * 8.5 + counts.Zn * 3 + counts.Ni * 3.2;
    if (baseMetal === "Fe") {
      strength += counts.C * 10.5;
      conductivity -= counts.C * 4.4;
      brittleness += counts.C * 10.2;
      if (counts.C >= 7) {
        brittleness += (counts.C - 6) * 16;
      }
    } else {
      strength += counts.C * 5;
      conductivity -= counts.C * 8.5;
      brittleness += counts.C * 17.5;
    }
    if (rowsWithInt.size === 2) {
      strength += 8;
    }
    if (rowsWithSub.size >= 2) {
      strength += 5;
    }
    const totalImpurities = counts.Sn + counts.Zn + counts.Ni + counts.C;
    if (totalImpurities > 9) {
      const excess = totalImpurities - 9;
      brittleness += excess * 10;
      conductivity -= excess * 5;
    }
    strength = Math.max(5, Math.min(99, Math.round(strength)));
    conductivity = Math.max(8, Math.min(99, Math.round(conductivity)));
    brittleness = Math.max(5, Math.min(100, Math.round(brittleness)));
    const isBrittleFail = brittleness > 78;
    const slipLockRatio = Math.min(1, Math.max(0, (strength - 22) / 68));
    let identifiedId = null;
    if (baseMetal === "Cu") {
      if (totalImpurities === 0) {
        identifiedId = "pure_copper";
      } else if (counts.Sn >= 2 && counts.Sn <= 6 && counts.C === 0 && counts.Sn >= counts.Zn && counts.Sn >= counts.Ni) {
        identifiedId = "bronze";
      } else if (counts.Zn >= 3 && counts.Zn <= 6 && counts.C === 0 && counts.Sn === 0) {
        identifiedId = "brass";
      } else if (counts.Ni >= 3 && counts.Ni <= 6 && counts.C === 0 && counts.Sn === 0) {
        identifiedId = "cupronickel";
      }
    } else {
      if (counts.Ni >= 2 && counts.C >= 2 && !isBrittleFail) {
        identifiedId = "nickel_steel";
      } else if (counts.C >= 5 && counts.C <= 6 && !isBrittleFail) {
        identifiedId = "high_carbon_steel";
      } else if (counts.C >= 2 && counts.C <= 4 && !isBrittleFail) {
        identifiedId = "mild_steel";
      }
    }
    const identifiedAlloy = identifiedId ? ALLOY_CODEX.find((a) => a.id === identifiedId) ?? null : null;
    return {
      strength,
      conductivity,
      brittleness,
      isBrittleFail,
      identifiedAlloy,
      counts,
      slipLockRatio
    };
  }

  // src/audio.ts
  var SFX_URLS = {
    tongs_pickup: "assets/audio/sfx_tongs_pickup.wav",
    atom_place: "assets/audio/sfx_atom_place.wav",
    atom_remove: "assets/audio/sfx_atom_remove.wav",
    hammer_clang: "assets/audio/sfx_hammer_clang.wav",
    spark_fail: "assets/audio/sfx_spark_fail.wav",
    circuit_success: "assets/audio/sfx_circuit_success.wav",
    clamp_lock: "assets/audio/sfx_clamp_lock.wav",
    brownout_warn: "assets/audio/sfx_brownout_warn.wav",
    codex_unlock: "assets/audio/sfx_codex_unlock.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var ForgeAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    loadingStarted = false;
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
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.preloadSfx();
        this.initBgm();
      }
      this.unlocked = true;
      if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    initBgm() {
      const el = new Audio("assets/audio/forge_bgm.mp3");
      el.loop = true;
      el.volume = 0.28;
      this.bgmEl = el;
      if (!this.muted) {
        el.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_URLS);
      for (const [key, url] of entries) {
        fetch(url).then((r) => r.ok ? r.arrayBuffer() : null).then((buf) => buf && this.ctx ? this.ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        }).catch(() => {
        });
      }
    }
    play(key, volume = 0.65, pitchJitter = 0.04) {
      if (this.muted) return;
      if (!this.unlocked) this.unlock();
      if (!this.ctx) return;
      const buffer = this.buffers.get(key);
      if (!buffer) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        if (pitchJitter > 0) {
          src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
        }
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        if (muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };
  var forgeAudio = new ForgeAudio();

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 1,
    unlockedCodex: []
  };
  var STORAGE_KEY = "metallic_sea_progress_v1";
  async function readKey(key, fallback) {
    const pf = window.pillowfort?.storage;
    if (pf) {
      try {
        const res = await Promise.race([
          pf.get(key, fallback),
          new Promise((resolve) => setTimeout(() => resolve(fallback), 350))
        ]);
        return res ?? fallback;
      } catch {
        return fallback;
      }
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    return memoryStore.get(key) ?? fallback;
  }
  async function writeKey(key, value) {
    memoryStore.set(key, value);
    const pf = window.pillowfort?.storage;
    if (pf) {
      try {
        await pf.set(key, value);
        return;
      } catch {
      }
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadProgress() {
    const raw = await readKey(STORAGE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_PROGRESS, unlockedCodex: [] };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(1, Number(raw.bestStreak)) : 1,
      unlockedCodex: Array.isArray(raw.unlockedCodex) ? raw.unlockedCodex.filter((id) => typeof id === "string") : []
    };
  }
  async function saveProgress(progress) {
    await writeKey(STORAGE_KEY, progress);
  }
  function registerAutoSave(getSnapshot) {
    const pf = window.pillowfort?.storage;
    if (pf?.onAutoSave) {
      return pf.onAutoSave(
        () => ({
          [STORAGE_KEY]: getSnapshot()
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/ForgeScene.ts
  var ForgeScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    // Persistent / runtime state
    screen = "title";
    mode = "orders";
    score = 0;
    highScore = 0;
    power = 100;
    streak = 1;
    bestStreak = 1;
    forgedCount = 0;
    orderIndex = 0;
    baseMetal = "Cu";
    selectedImpurity = "Sn";
    unlockedCodex = /* @__PURE__ */ new Set();
    lattice = [];
    evaluation;
    // Interactive / animation state
    isStriking = false;
    strikePhase = "idle";
    strikeTimer = 0;
    hammerProgress = 0;
    // 0 = raised, 1 = slammed
    shearAmount = 0;
    crackAlpha = 0;
    surgeWave = -1;
    // -1 inactive, 0..1 moving left->right
    coilGlowRight = 0.25;
    sparkFlashAlpha = 0;
    pendingStrikeResult = null;
    // Brownout & Magnetic Clamp state
    brownoutActive = false;
    brownoutCooldown = 19;
    brownoutTimeLeft = 0;
    clampProgress = 0;
    // 0..100
    clampPulseAlpha = 0;
    dimOverlayAlpha = 0;
    // Pointer & Magnetic Tongs
    pointerX = 640;
    pointerY = 360;
    isDraggingAtom = false;
    hoveredSiteId = null;
    parallaxOffset = 0;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    latticeCenterX = 640;
    latticeCenterY = 390;
    latticeW = 340;
    latticeH = 185;
    hammerRestY = 120;
    hammerStrikeY = 265;
    leftCoilTip = { x: 260, y: 310 };
    rightCoilTip = { x: 1020, y: 310 };
    // Display objects
    bgImage;
    furnaceGlowGfx;
    blacksmithSprite;
    leftCoilSprite;
    rightCoilSprite;
    anvilSprite;
    hammerSprite;
    latticeBgGfx;
    electronGfx;
    atomGfx;
    fxGfx;
    tongsSprite;
    tongsHeldGfx;
    dimRect;
    atomLabels = /* @__PURE__ */ new Map();
    coilLabelLeft;
    coilLabelRight;
    // Particles
    electrons = [];
    sparks = [];
    floatingLabels = [];
    elapsed = 0;
    unsubscribeAutoSave = null;
    spaceKey;
    enterKey;
    constructor() {
      super("ForgeScene");
      this.lattice = createInitialLattice("Cu");
      this.evaluation = evaluateLattice("Cu", this.lattice);
    }
    preload() {
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("anvil_bench", "assets/sprites/anvil_bench.png");
      this.load.image("hammer_head", "assets/sprites/hammer_head.png");
      this.load.image("power_coil", "assets/sprites/power_coil.png");
      this.load.image("magnetic_tongs", "assets/sprites/magnetic_tongs.png");
      this.load.spritesheet("blacksmith_idle", "assets/sprites/blacksmith_idle_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.pointerX = this.viewW * 0.5;
      this.pointerY = this.viewH * 0.52;
      this.score = 0;
      this.power = 100;
      this.streak = 1;
      this.forgedCount = 0;
      this.orderIndex = 0;
      this.baseMetal = "Cu";
      this.selectedImpurity = "Sn";
      this.isStriking = false;
      this.strikePhase = "idle";
      this.strikeTimer = 0;
      this.hammerProgress = 0;
      this.shearAmount = 0;
      this.crackAlpha = 0;
      this.surgeWave = -1;
      this.sparkFlashAlpha = 0;
      this.pendingStrikeResult = null;
      this.brownoutActive = false;
      this.brownoutCooldown = 19;
      this.clampProgress = 0;
      this.clampPulseAlpha = 0;
      this.sparks = [];
      this.floatingLabels = [];
      this.atomLabels.clear();
      this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, "workshop_bg").setDepth(0);
      this.furnaceGlowGfx = this.add.graphics().setDepth(1);
      if (!this.anims.exists("blacksmith-idle")) {
        this.anims.create({
          key: "blacksmith-idle",
          frames: this.anims.generateFrameNumbers("blacksmith_idle", { start: 0, end: 23 }),
          frameRate: 10,
          repeat: -1
        });
      }
      this.blacksmithSprite = this.add.sprite(0, 0, "blacksmith_idle").setDepth(3);
      this.blacksmithSprite.setOrigin(0.5, 1);
      this.blacksmithSprite.play("blacksmith-idle");
      this.leftCoilSprite = this.add.image(0, 0, "power_coil").setOrigin(0.5, 1).setDepth(4);
      this.rightCoilSprite = this.add.image(0, 0, "power_coil").setOrigin(0.5, 1).setDepth(4);
      this.anvilSprite = this.add.image(0, 0, "anvil_bench").setOrigin(0.5, 1).setDepth(5);
      this.latticeBgGfx = this.add.graphics().setDepth(6);
      this.electronGfx = this.add.graphics().setDepth(7);
      this.atomGfx = this.add.graphics().setDepth(8);
      this.hammerSprite = this.add.image(0, 0, "hammer_head").setOrigin(0.5, 1).setDepth(11);
      this.fxGfx = this.add.graphics().setDepth(12);
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#a8f4ff",
        backgroundColor: "rgba(14, 18, 24, 0.78)",
        padding: { x: 6, y: 3 }
      };
      this.coilLabelLeft = this.add.text(0, 0, "e\u207B SOURCE", labelStyle).setOrigin(0.5, 0.5).setDepth(10);
      this.coilLabelRight = this.add.text(0, 0, "LOAD COIL", labelStyle).setOrigin(0.5, 0.5).setDepth(10);
      this.dimRect = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 330516, 0).setDepth(13);
      this.tongsHeldGfx = this.add.graphics().setDepth(14);
      this.tongsSprite = this.add.image(this.pointerX, this.pointerY, "magnetic_tongs").setOrigin(0.82, 0.18).setDepth(15).setVisible(false);
      this.initElectrons();
      this.resetLatticeForBase(this.baseMetal);
      this.layoutScene(this.viewW, this.viewH);
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerdown", this.onPointerDown, this);
      this.input.on("pointerup", this.onPointerUp, this);
      this.input.mouse?.disableContextMenu();
      if (this.input.keyboard) {
        this.spaceKey = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
      }
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", this.handleShutdown, this);
      loadProgress().then((saved) => {
        this.highScore = Math.max(this.highScore, saved.highScore);
        this.bestStreak = Math.max(this.bestStreak, saved.bestStreak);
        for (const id of saved.unlockedCodex) {
          this.unlockedCodex.add(id);
        }
        this.emitState();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        schemaVersion: 1,
        highScore: this.highScore,
        bestStreak: this.bestStreak,
        unlockedCodex: Array.from(this.unlockedCodex)
      }));
      this.emitState();
    }
    handleShutdown() {
      this.scale.off("resize", this.handleResize, this);
      this.input.off("pointermove", this.onPointerMove, this);
      this.input.off("pointerdown", this.onPointerDown, this);
      this.input.off("pointerup", this.onPointerUp, this);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
    handleResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024) * 1.06;
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
      const floorY = this.viewH * 0.86;
      const compact = this.viewH < 480 || this.viewW < 860;
      const anvilScale = Math.min(this.viewW / 1180, this.viewH / 640) * (compact ? 0.92 : 1.04);
      this.anvilSprite.setPosition(this.viewW * 0.5, floorY).setScale(anvilScale);
      this.latticeW = Math.min(this.viewW * (compact ? 0.4 : 0.34), 390);
      this.latticeH = Math.min(this.viewH * (compact ? 0.32 : 0.27), 196);
      this.latticeCenterX = this.viewW * 0.5;
      this.latticeCenterY = floorY - 195 * anvilScale - this.latticeH * 0.44;
      if (this.latticeCenterY < this.viewH * 0.38) {
        this.latticeCenterY = this.viewH * 0.44;
      }
      const coilScale = anvilScale * 0.68;
      const coilOffset = Math.max(this.latticeW * 0.68, this.viewW * 0.24);
      const leftCoilX = Math.max(this.viewW * 0.17, this.latticeCenterX - coilOffset);
      const rightCoilX = Math.min(this.viewW * 0.83, this.latticeCenterX + coilOffset);
      this.leftCoilSprite.setPosition(leftCoilX, floorY).setScale(coilScale);
      this.rightCoilSprite.setPosition(rightCoilX, floorY).setScale(coilScale);
      this.leftCoilTip = { x: leftCoilX, y: floorY - 285 * coilScale };
      this.rightCoilTip = { x: rightCoilX, y: floorY - 285 * coilScale };
      this.coilLabelLeft.setPosition(leftCoilX, floorY - 18);
      this.coilLabelRight.setPosition(rightCoilX, floorY - 18);
      const bsScale = Math.min(this.viewW / 1450, this.viewH / 760) * (compact ? 0.85 : 1);
      const bsX = Math.max(66, leftCoilX - (compact ? 95 : 145));
      this.blacksmithSprite.setPosition(bsX, floorY + 8).setScale(bsScale);
      const hammerScale = anvilScale * 0.62;
      this.hammerRestY = this.latticeCenterY - this.latticeH * 0.5 - (compact ? 38 : 68);
      this.hammerStrikeY = this.latticeCenterY - this.latticeH * 0.5 + 10;
      this.hammerSprite.setScale(hammerScale);
      this.hammerSprite.setPosition(
        this.latticeCenterX,
        import_phaser.default.Math.Linear(this.hammerRestY, this.hammerStrikeY, this.hammerProgress)
      );
      this.tongsSprite.setScale(Math.max(0.32, Math.min(0.5, anvilScale * 0.48)));
      this.dimRect.setPosition(this.viewW / 2, this.viewH / 2).setSize(this.viewW, this.viewH);
      this.syncAtomLabels();
    }
    initElectrons() {
      this.electrons = [];
      for (let i = 0; i < 64; i++) {
        this.electrons.push({
          x: Math.random(),
          y: 0.08 + Math.random() * 0.84,
          vx: 0.22 + Math.random() * 0.26,
          phase: Math.random() * Math.PI * 2,
          size: 2.2 + Math.random() * 2.2,
          gold: Math.random() < 0.25
        });
      }
    }
    // --- Public API called by UI & window.game ---
    startOrders() {
      forgeAudio.unlock();
      forgeAudio.play("ui_click", 0.55);
      this.screen = "playing";
      this.mode = "orders";
      this.score = 0;
      this.power = 100;
      this.streak = 1;
      this.forgedCount = 0;
      this.orderIndex = 0;
      this.brownoutActive = false;
      this.brownoutCooldown = 19;
      this.clampProgress = 0;
      this.isStriking = false;
      this.strikePhase = "idle";
      this.hammerProgress = 0;
      this.shearAmount = 0;
      this.crackAlpha = 0;
      const order = getOrderByIndex(0);
      this.baseMetal = order.baseMetal;
      this.resetLatticeForBase(this.baseMetal);
      this.emitState();
    }
    startSandbox() {
      forgeAudio.unlock();
      forgeAudio.play("ui_click", 0.55);
      this.screen = "playing";
      this.mode = "sandbox";
      this.power = 100;
      this.brownoutActive = false;
      this.clampProgress = 0;
      this.isStriking = false;
      this.strikePhase = "idle";
      this.hammerProgress = 0;
      this.shearAmount = 0;
      this.crackAlpha = 0;
      this.resetLatticeForBase(this.baseMetal);
      this.emitState();
    }
    toggleMode() {
      if (this.mode === "orders") {
        this.startSandbox();
        this.bus.emit("toast", { text: "Free Sandbox Mode \u2014 Experiment freely with Cu & Fe!", kind: "codex" });
      } else {
        this.mode = "orders";
        this.power = Math.max(50, this.power);
        this.brownoutActive = false;
        this.brownoutCooldown = 18;
        const order = getOrderByIndex(this.orderIndex);
        this.baseMetal = order.baseMetal;
        this.resetLatticeForBase(this.baseMetal);
        this.emitState();
        this.bus.emit("toast", { text: `Guided Orders Mode \u2014 ${order.title}`, kind: "codex" });
      }
    }
    toggleBaseMetal() {
      if (this.mode !== "sandbox" || this.isStriking) return;
      forgeAudio.play("ui_click", 0.5);
      this.baseMetal = this.baseMetal === "Cu" ? "Fe" : "Cu";
      this.resetLatticeForBase(this.baseMetal);
      this.emitState();
    }
    selectImpurity(kind, fromDrag = false) {
      forgeAudio.unlock();
      this.selectedImpurity = kind;
      this.isDraggingAtom = fromDrag;
      forgeAudio.play("tongs_pickup", 0.55);
      this.emitState();
    }
    clearLattice() {
      if (this.isStriking) return;
      forgeAudio.play("atom_remove", 0.55);
      this.resetLatticeForBase(this.baseMetal);
      this.emitState();
    }
    triggerStrike() {
      if (this.screen !== "playing" || this.isStriking) return;
      forgeAudio.unlock();
      this.isStriking = true;
      this.strikePhase = "windup";
      this.strikeTimer = 0;
      this.shearAmount = 0;
      this.crackAlpha = 0;
      this.surgeWave = -1;
      this.pendingStrikeResult = this.computeStrikeResult();
      this.emitState();
    }
    triggerClamp() {
      if (!this.brownoutActive) return;
      forgeAudio.unlock();
      forgeAudio.play("clamp_lock", 0.72);
      this.clampProgress = Math.min(100, this.clampProgress + 28);
      this.clampPulseAlpha = 1;
      for (const s of this.lattice) {
        s.jitterX *= 0.35;
        s.jitterY *= 0.35;
      }
      if (this.clampProgress >= 100) {
        this.brownoutActive = false;
        this.brownoutCooldown = 20 + Math.random() * 8;
        this.clampProgress = 0;
        this.score += 50 * this.streak;
        this.highScore = Math.max(this.highScore, this.score);
        this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 20, 4777471);
        this.spawnFloatingText(this.latticeCenterX, this.latticeCenterY - 60, `CLAMP LOCKED! +${50 * this.streak}`, "#6df2ff");
        this.bus.emit("toast", { text: "Magnetic Clamp locked shifting ions! Grid restored.", kind: "codex" });
        this.persistProgress();
      }
      this.emitState();
    }
    getRuntimeState() {
      return {
        screen: this.screen,
        mode: this.mode,
        score: this.score,
        highScore: this.highScore,
        lives: Math.ceil(this.power / 25),
        power: Math.round(this.power),
        streak: this.streak,
        bestStreak: this.bestStreak,
        forgedCount: this.forgedCount,
        orderIndex: this.orderIndex,
        baseMetal: this.baseMetal,
        selectedImpurity: this.selectedImpurity,
        unlockedCodex: Array.from(this.unlockedCodex),
        brownoutActive: this.brownoutActive,
        clampProgress: Math.round(this.clampProgress),
        muted: forgeAudio.muted,
        player: {
          x: Math.round(this.pointerX),
          y: Math.round(this.pointerY),
          tongsHolding: this.isDraggingAtom ? this.selectedImpurity : null
        },
        evaluation: this.evaluation
      };
    }
    simStep(dtSeconds) {
      const dt = Math.min(0.05, Math.max(1e-3, dtSeconds));
      this.elapsed += dt;
      if (this.screen === "playing") {
        if (this.spaceKey && import_phaser.default.Input.Keyboard.JustDown(this.spaceKey)) {
          if (this.brownoutActive) {
            this.triggerClamp();
          } else if (!this.isStriking) {
            this.triggerStrike();
          }
        }
        if (this.enterKey && import_phaser.default.Input.Keyboard.JustDown(this.enterKey) && !this.isStriking) {
          this.triggerStrike();
        }
      }
      const targetParallax = (this.pointerX / this.viewW - 0.5) * -28;
      this.parallaxOffset = import_phaser.default.Math.Linear(this.parallaxOffset, targetParallax, dt * 4);
      this.bgImage.x = this.viewW / 2 + this.parallaxOffset;
      if (this.isStriking) {
        this.updateStrike(dt);
      } else {
        this.hammerProgress = import_phaser.default.Math.Linear(this.hammerProgress, 0, dt * 7);
        this.shearAmount = import_phaser.default.Math.Linear(this.shearAmount, 0, dt * 4);
        this.crackAlpha = Math.max(0, this.crackAlpha - dt * 1.4);
        this.coilGlowRight = import_phaser.default.Math.Linear(
          this.coilGlowRight,
          this.evaluation.conductivity / 130,
          dt * 3
        );
      }
      this.hammerSprite.y = import_phaser.default.Math.Linear(
        this.hammerRestY,
        this.hammerStrikeY,
        this.hammerProgress
      );
      if (this.screen === "playing" && this.mode === "orders" && !this.isStriking) {
        if (!this.brownoutActive) {
          this.brownoutCooldown -= dt;
          if (this.brownoutCooldown <= 0) {
            this.startBrownout();
          }
        } else {
          this.brownoutTimeLeft -= dt;
          this.clampProgress = Math.max(0, this.clampProgress - dt * 7.5);
          for (const s of this.lattice) {
            s.jitterX = Math.sin(this.elapsed * 22 + s.col * 1.7 + s.row) * 7.5;
            s.jitterY = Math.cos(this.elapsed * 19 + s.row * 2.1 + s.col) * 5;
          }
          if (this.brownoutTimeLeft <= 0) {
            this.failBrownout();
          }
        }
      } else if (!this.brownoutActive) {
        for (const s of this.lattice) {
          s.jitterX = import_phaser.default.Math.Linear(s.jitterX, 0, dt * 10);
          s.jitterY = import_phaser.default.Math.Linear(s.jitterY, 0, dt * 10);
        }
      }
      const targetDim = this.brownoutActive ? 0.36 + Math.sin(this.elapsed * 16) * 0.08 : 0;
      this.dimOverlayAlpha = import_phaser.default.Math.Linear(this.dimOverlayAlpha, targetDim, dt * 8);
      this.dimRect.setFillStyle(396568, this.dimOverlayAlpha);
      this.clampPulseAlpha = Math.max(0, this.clampPulseAlpha - dt * 2.8);
      this.sparkFlashAlpha = Math.max(0, this.sparkFlashAlpha - dt * 2.6);
      const speedFactor = this.evaluation.conductivity / 85 * (this.brownoutActive ? 0.32 : 1) * (this.strikePhase === "surge" ? 2.1 : 1);
      for (const e of this.electrons) {
        e.x += e.vx * speedFactor * dt;
        if (e.x > 1.05) {
          e.x = -0.05;
          e.y = 0.08 + Math.random() * 0.84;
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 460 * dt;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
      for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
        const fl = this.floatingLabels[i];
        fl.life -= dt;
        fl.y += fl.vy * dt;
        fl.text.setPosition(fl.x, fl.y);
        fl.text.setAlpha(Math.max(0, fl.life / fl.maxLife));
        if (fl.life <= 0) {
          fl.text.destroy();
          this.floatingLabels.splice(i, 1);
        }
      }
      this.drawFurnaceGlow();
      this.drawLatticeAndAtoms();
      this.drawElectronSea();
      this.drawFx();
      this.drawTongs();
    }
    update(_time, delta) {
      this.simStep(delta / 1e3);
    }
    // --- Strike Sequence ---
    computeStrikeResult() {
      const evalRes = evaluateLattice(this.baseMetal, this.lattice);
      this.evaluation = evalRes;
      let passed = true;
      let reason = "Alloy survived hammer impact & conducted cleanly!";
      if (this.mode === "orders") {
        const order = getOrderByIndex(this.orderIndex);
        if (evalRes.isBrittleFail) {
          passed = false;
          reason = "Alloy shattered! Too many interstitial/large impurities made it brittle.";
        } else if (evalRes.strength < order.minStrength) {
          passed = false;
          reason = `Slip planes sheared! Strength ${evalRes.strength}% < ${order.minStrength}%. Add lock atoms!`;
        } else if (evalRes.conductivity < order.minConductivity) {
          passed = false;
          reason = `Electron sea disrupted! Conductivity ${evalRes.conductivity}% < ${order.minConductivity}%.`;
        } else {
          const alloyName = evalRes.identifiedAlloy ? evalRes.identifiedAlloy.name : "Custom Alloy";
          reason = `${alloyName} forged! Resisted impact with ${evalRes.conductivity}% conductivity.`;
        }
      } else {
        if (evalRes.isBrittleFail) {
          passed = false;
          reason = "Brittle fracture! Too many crowding atoms cracked the crystal lattice.";
        } else if (evalRes.conductivity < 35) {
          passed = false;
          reason = "Electron sea stalled! Too much scattering disrupted current flow.";
        } else {
          const alloyName = evalRes.identifiedAlloy ? evalRes.identifiedAlloy.name : "Custom Alloy";
          reason = `${alloyName} tested: Strength ${evalRes.strength}%, Conductivity ${evalRes.conductivity}%.`;
        }
      }
      let newlyUnlockedAlloy = null;
      if (passed && evalRes.identifiedAlloy && !this.unlockedCodex.has(evalRes.identifiedAlloy.id)) {
        newlyUnlockedAlloy = evalRes.identifiedAlloy;
      }
      const reputationDelta = passed && this.mode === "orders" ? Math.round((120 + evalRes.strength + evalRes.conductivity) * this.streak) : passed ? 50 : 0;
      const powerDelta = passed ? this.mode === "orders" ? 10 : 0 : this.mode === "orders" ? -25 : 0;
      return {
        passed,
        reason,
        evaluation: evalRes,
        reputationDelta,
        powerDelta,
        newlyUnlockedAlloy
      };
    }
    updateStrike(dt) {
      this.strikeTimer += dt;
      const res = this.pendingStrikeResult;
      if (!res) {
        this.isStriking = false;
        this.strikePhase = "idle";
        return;
      }
      if (this.strikePhase === "windup") {
        this.hammerProgress = -0.22 * Math.min(1, this.strikeTimer / 0.22);
        if (this.strikeTimer >= 0.22) {
          this.strikePhase = "slam";
          this.strikeTimer = 0;
        }
      } else if (this.strikePhase === "slam") {
        const p = Math.min(1, this.strikeTimer / 0.12);
        this.hammerProgress = import_phaser.default.Math.Linear(-0.22, 1, p * p);
        if (p >= 1) {
          forgeAudio.play("hammer_clang", 0.85, 0.03);
          this.cameras.main.shake(220, 0.011);
          this.spawnSparks(this.latticeCenterX, this.latticeCenterY - this.latticeH * 0.35, 30, 16754240);
          if (res.evaluation.isBrittleFail) {
            this.crackAlpha = 1;
            this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 24, 16731469);
          } else if (res.evaluation.strength < 55) {
            this.shearAmount = (1 - res.evaluation.slipLockRatio) * 34;
          }
          this.strikePhase = "surge";
          this.strikeTimer = 0;
          this.surgeWave = 0;
        }
      } else if (this.strikePhase === "surge") {
        this.hammerProgress = import_phaser.default.Math.Linear(this.hammerProgress, 0, dt * 6);
        this.surgeWave = Math.min(1, this.strikeTimer / 0.58);
        if (this.surgeWave >= 1) {
          this.resolveStrike(res);
          this.strikePhase = "recover";
          this.strikeTimer = 0;
        }
      } else if (this.strikePhase === "recover") {
        this.hammerProgress = import_phaser.default.Math.Linear(this.hammerProgress, 0, dt * 7);
        if (this.strikeTimer >= 0.65) {
          this.isStriking = false;
          this.strikePhase = "idle";
          this.surgeWave = -1;
          this.pendingStrikeResult = null;
          if (this.screen === "playing" && res.passed && this.mode === "orders") {
            this.orderIndex++;
            const nextOrder = getOrderByIndex(this.orderIndex);
            this.baseMetal = nextOrder.baseMetal;
            this.resetLatticeForBase(this.baseMetal);
          }
          this.emitState();
        }
      }
    }
    resolveStrike(res) {
      if (res.passed) {
        forgeAudio.play("circuit_success", 0.78);
        this.coilGlowRight = 1.2;
        this.spawnSparks(this.rightCoilTip.x, this.rightCoilTip.y, 26, 4777471);
        this.spawnSparks(this.rightCoilTip.x, this.rightCoilTip.y, 14, 16765286);
        this.forgedCount++;
        this.score += res.reputationDelta;
        this.highScore = Math.max(this.highScore, this.score);
        if (this.mode === "orders") {
          this.streak++;
          this.bestStreak = Math.max(this.bestStreak, this.streak);
          this.power = Math.min(100, this.power + res.powerDelta);
        }
        this.spawnFloatingText(
          this.latticeCenterX,
          this.latticeCenterY - 75,
          `+${res.reputationDelta} REP!`,
          "#4be38a"
        );
        if (res.newlyUnlockedAlloy) {
          this.unlockedCodex.add(res.newlyUnlockedAlloy.id);
          forgeAudio.play("codex_unlock", 0.8);
          this.bus.emit("toast", {
            text: `CODEX UNLOCKED: ${res.newlyUnlockedAlloy.name}! (${res.reason})`,
            kind: "codex"
          });
        } else {
          this.bus.emit("toast", { text: res.reason, kind: "success" });
        }
      } else {
        forgeAudio.play("spark_fail", 0.82);
        this.cameras.main.shake(260, 0.015);
        this.sparkFlashAlpha = 0.95;
        this.coilGlowRight = 0.05;
        this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 34, 6090495);
        this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 22, 16734774);
        if (this.mode === "orders") {
          this.streak = 1;
          this.power = Math.max(0, this.power + res.powerDelta);
        }
        this.spawnFloatingText(
          this.latticeCenterX,
          this.latticeCenterY - 75,
          this.mode === "orders" ? "SPARK FAIL! -25% PWR" : "ALLOY FAILED!",
          "#ff6b6b"
        );
        this.bus.emit("toast", { text: res.reason, kind: "fail" });
        if (this.mode === "orders" && this.power <= 0) {
          this.screen = "gameover";
          this.brownoutActive = false;
        }
      }
      this.persistProgress();
      this.emitState();
    }
    startBrownout() {
      this.brownoutActive = true;
      this.brownoutTimeLeft = 6;
      this.clampProgress = 12;
      forgeAudio.play("brownout_warn", 0.72);
      this.emitState();
    }
    failBrownout() {
      this.brownoutActive = false;
      this.brownoutCooldown = 21 + Math.random() * 6;
      this.clampProgress = 0;
      this.sparkFlashAlpha = 0.75;
      forgeAudio.play("spark_fail", 0.7);
      this.cameras.main.shake(180, 0.01);
      this.power = Math.max(0, this.power - 12);
      this.spawnFloatingText(this.latticeCenterX, this.latticeCenterY - 60, "BROWNOUT SURGE! -12% PWR", "#ff7b54");
      this.bus.emit("toast", { text: "Grid dip rattled the lattice! Tap CLAMP quickly next time.", kind: "fail" });
      if (this.power <= 0) {
        this.screen = "gameover";
      }
      this.emitState();
    }
    // --- Lattice Placement & Pointer Logic ---
    resetLatticeForBase(base) {
      this.lattice = createInitialLattice(base);
      this.evaluation = evaluateLattice(base, this.lattice);
      this.rebuildAtomLabels();
    }
    rebuildAtomLabels() {
      for (const txt of this.atomLabels.values()) {
        txt.destroy();
      }
      this.atomLabels.clear();
      for (const site of this.lattice) {
        const txt = this.add.text(0, 0, site.atom ?? "+", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: site.siteType === "interstitial" ? "12px" : "15px",
          fontStyle: "bold",
          color: "#18120e"
        }).setOrigin(0.5, 0.5).setDepth(9);
        this.atomLabels.set(site.id, txt);
      }
      this.syncAtomLabels();
    }
    getSiteWorldPos(site) {
      const left = this.latticeCenterX - this.latticeW * 0.5;
      const top = this.latticeCenterY - this.latticeH * 0.5;
      const colStep = this.latticeW / 5;
      const rowStep = this.latticeH / 3;
      const shearRowOffset = site.siteType === "substitutional" ? site.row === 0 ? this.shearAmount : site.row === 1 ? this.shearAmount * 0.42 : 0 : site.row === 0 ? this.shearAmount * 0.7 : this.shearAmount * 0.2;
      if (site.siteType === "substitutional") {
        return {
          x: left + colStep * (site.col + 0.5) + shearRowOffset + site.jitterX,
          y: top + rowStep * (site.row + 0.5) + site.jitterY
        };
      } else {
        return {
          x: left + colStep * (site.col + 1) + shearRowOffset + site.jitterX,
          y: top + rowStep * (site.row + 1) + site.jitterY
        };
      }
    }
    syncAtomLabels() {
      for (const site of this.lattice) {
        const txt = this.atomLabels.get(site.id);
        if (!txt) continue;
        const pos = this.getSiteWorldPos(site);
        txt.setPosition(pos.x, pos.y);
        if (site.atom) {
          const def = ATOMS[site.atom];
          txt.setText(def.symbol);
          txt.setColor(def.textHex);
          txt.setVisible(true);
        } else {
          txt.setVisible(false);
        }
      }
    }
    findClosestSite(x, y, kind) {
      const desiredType = kind === "any" ? null : ATOMS[kind].siteType;
      let best = null;
      let bestDist = 34;
      for (const site of this.lattice) {
        if (desiredType && site.siteType !== desiredType) continue;
        const pos = this.getSiteWorldPos(site);
        const d = import_phaser.default.Math.Distance.Between(x, y, pos.x, pos.y);
        if (d < bestDist) {
          bestDist = d;
          best = site;
        }
      }
      return best;
    }
    onPointerMove(pointer) {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      if (this.screen === "playing" && !this.isStriking) {
        const target = this.findClosestSite(pointer.x, pointer.y, this.selectedImpurity);
        this.hoveredSiteId = target ? target.id : null;
      } else {
        this.hoveredSiteId = null;
      }
    }
    onPointerDown(pointer) {
      forgeAudio.unlock();
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      if (this.screen !== "playing" || this.isStriking) return;
      if (pointer.rightButtonDown()) {
        const anySite = this.findClosestSite(pointer.x, pointer.y, "any");
        if (anySite) this.removeImpurityFromSite(anySite);
        return;
      }
      const site = this.findClosestSite(pointer.x, pointer.y, this.selectedImpurity);
      if (site) {
        this.toggleSiteAtom(site, this.selectedImpurity);
      } else {
        const anySite = this.findClosestSite(pointer.x, pointer.y, "any");
        if (anySite && anySite.atom && anySite.atom !== this.baseMetal) {
          this.removeImpurityFromSite(anySite);
        }
      }
    }
    onPointerUp(pointer) {
      if (this.isDraggingAtom && this.screen === "playing" && !this.isStriking) {
        const site = this.findClosestSite(pointer.x, pointer.y, this.selectedImpurity);
        if (site) {
          this.toggleSiteAtom(site, this.selectedImpurity, true);
        }
      }
      this.isDraggingAtom = false;
      this.emitState();
    }
    toggleSiteAtom(site, kind, forcePlace = false) {
      if (site.siteType === "substitutional") {
        if (!forcePlace && site.atom === kind) {
          site.atom = this.baseMetal;
          forgeAudio.play("atom_remove", 0.55);
        } else {
          site.atom = kind;
          forgeAudio.play("atom_place", 0.65);
          const pos = this.getSiteWorldPos(site);
          this.spawnSparks(pos.x, pos.y, 8, ATOMS[kind].rimHex);
        }
      } else {
        if (!forcePlace && site.atom === kind) {
          site.atom = null;
          forgeAudio.play("atom_remove", 0.55);
        } else {
          site.atom = kind;
          forgeAudio.play("atom_place", 0.65);
          const pos = this.getSiteWorldPos(site);
          this.spawnSparks(pos.x, pos.y, 10, 16756060);
        }
      }
      this.evaluation = evaluateLattice(this.baseMetal, this.lattice);
      this.syncAtomLabels();
      this.emitState();
    }
    removeImpurityFromSite(site) {
      if (site.siteType === "substitutional" && site.atom !== this.baseMetal) {
        site.atom = this.baseMetal;
        forgeAudio.play("atom_remove", 0.55);
      } else if (site.siteType === "interstitial" && site.atom !== null) {
        site.atom = null;
        forgeAudio.play("atom_remove", 0.55);
      } else {
        return;
      }
      this.evaluation = evaluateLattice(this.baseMetal, this.lattice);
      this.syncAtomLabels();
      this.emitState();
    }
    // --- Rendering Helpers ---
    drawFurnaceGlow() {
      const g = this.furnaceGlowGfx;
      g.clear();
      const baseR = Math.min(this.viewW, this.viewH) * 0.48;
      const pulse = 0.045 + Math.sin(this.elapsed * 2.4) * 0.015;
      g.fillStyle(16745515, pulse * 0.55);
      g.fillCircle(this.viewW * 0.5, this.viewH * 0.52, baseR);
      g.fillStyle(16745515, pulse * 0.75);
      g.fillCircle(this.viewW * 0.5, this.viewH * 0.52, baseR * 0.68);
      g.fillStyle(16753738, pulse);
      g.fillCircle(this.viewW * 0.5, this.viewH * 0.52, baseR * 0.38);
    }
    drawLatticeAndAtoms() {
      const bg = this.latticeBgGfx;
      const ag = this.atomGfx;
      bg.clear();
      ag.clear();
      const left = this.latticeCenterX - this.latticeW * 0.5 - 12;
      const top = this.latticeCenterY - this.latticeH * 0.5 - 10;
      const boxW = this.latticeW + 24;
      const boxH = this.latticeH + 20;
      bg.fillStyle(790808, 0.78);
      bg.fillRoundedRect(left, top, boxW, boxH, 10);
      bg.lineStyle(2, this.brownoutActive ? 4777471 : 14252602, 0.85);
      bg.strokeRoundedRect(left, top, boxW, boxH, 10);
      const rowStep = this.latticeH / 3;
      bg.lineStyle(1, 4777471, 0.22);
      for (let r = 1; r <= 2; r++) {
        const py = this.latticeCenterY - this.latticeH * 0.5 + rowStep * r;
        bg.beginPath();
        bg.moveTo(left + 10, py);
        bg.lineTo(left + boxW - 10, py);
        bg.strokePath();
      }
      bg.lineStyle(4, 4777471, this.brownoutActive ? 0.28 : 0.65);
      bg.beginPath();
      bg.moveTo(this.leftCoilTip.x, this.leftCoilTip.y);
      bg.lineTo(left, this.latticeCenterY);
      bg.strokePath();
      bg.lineStyle(4, 4777471, Math.min(0.95, this.coilGlowRight));
      bg.beginPath();
      bg.moveTo(left + boxW, this.latticeCenterY);
      bg.lineTo(this.rightCoilTip.x, this.rightCoilTip.y);
      bg.strokePath();
      const baseRadius = Math.min(this.latticeW / 12.8, this.latticeH / 7.5);
      for (const site of this.lattice) {
        if (site.siteType !== "substitutional") continue;
        const pos = this.getSiteWorldPos(site);
        const atomKey = site.atom ?? this.baseMetal;
        const def = ATOMS[atomKey];
        const radius = baseRadius * def.radiusRatio;
        const isHovered = this.hoveredSiteId === site.id;
        if (atomKey !== this.baseMetal) {
          ag.fillStyle(def.rimHex, 0.22);
          ag.fillCircle(pos.x, pos.y, radius + 6);
        }
        ag.fillStyle(def.fillHex, 1);
        ag.fillCircle(pos.x, pos.y, radius);
        ag.lineStyle(isHovered ? 3 : 2, isHovered ? 7205631 : def.rimHex, 1);
        ag.strokeCircle(pos.x, pos.y, radius);
        ag.fillStyle(16777215, 0.32);
        ag.fillCircle(pos.x - radius * 0.28, pos.y - radius * 0.28, radius * 0.26);
      }
      const showInterstitialGuide = this.selectedImpurity === "C";
      for (const site of this.lattice) {
        if (site.siteType !== "interstitial") continue;
        const pos = this.getSiteWorldPos(site);
        const isHovered = this.hoveredSiteId === site.id;
        if (site.atom === "C") {
          const def = ATOMS.C;
          const r = baseRadius * def.radiusRatio;
          ag.fillStyle(16751931, 0.26);
          ag.fillCircle(pos.x, pos.y, r + 5);
          ag.fillStyle(def.fillHex, 1);
          ag.fillCircle(pos.x, pos.y, r);
          ag.lineStyle(isHovered ? 3 : 2, isHovered ? 7205631 : def.rimHex, 1);
          ag.strokeCircle(pos.x, pos.y, r);
        } else {
          const d = showInterstitialGuide ? 9 : 6;
          ag.lineStyle(isHovered ? 2.5 : 1.5, isHovered ? 7205631 : 16754253, showInterstitialGuide ? 0.85 : 0.35);
          ag.beginPath();
          ag.moveTo(pos.x, pos.y - d);
          ag.lineTo(pos.x + d, pos.y);
          ag.lineTo(pos.x, pos.y + d);
          ag.lineTo(pos.x - d, pos.y);
          ag.closePath();
          ag.strokePath();
        }
      }
      this.syncAtomLabels();
    }
    drawElectronSea() {
      const g = this.electronGfx;
      g.clear();
      const left = this.latticeCenterX - this.latticeW * 0.5 - 6;
      const top = this.latticeCenterY - this.latticeH * 0.5;
      const alphaBase = this.brownoutActive ? 0.35 : 0.85;
      for (const e of this.electrons) {
        const px = left + e.x * (this.latticeW + 12);
        const py = top + e.y * this.latticeH + Math.sin(this.elapsed * 5 + e.phase) * 5;
        const color = e.gold ? 16765286 : 4777471;
        g.fillStyle(color, alphaBase * 0.28);
        g.fillCircle(px, py, e.size * 2.1);
        g.fillStyle(color, alphaBase);
        g.fillCircle(px, py, e.size);
      }
      if (this.surgeWave >= 0 && this.surgeWave <= 1) {
        const waveX = left + this.surgeWave * (this.latticeW + 12);
        g.fillStyle(8058367, 0.28);
        g.fillRect(waveX - 18, top - 6, 36, this.latticeH + 12);
        g.lineStyle(3, 16777215, 0.85);
        g.beginPath();
        g.moveTo(waveX, top - 6);
        g.lineTo(waveX, top + this.latticeH + 6);
        g.strokePath();
      }
    }
    drawFx() {
      const g = this.fxGfx;
      g.clear();
      const leftGlow = this.brownoutActive ? 0.25 : 0.72 + Math.sin(this.elapsed * 9) * 0.14;
      g.fillStyle(4777471, leftGlow * 0.32);
      g.fillCircle(this.leftCoilTip.x, this.leftCoilTip.y, 34);
      g.fillStyle(12515839, leftGlow * 0.8);
      g.fillCircle(this.leftCoilTip.x, this.leftCoilTip.y, 11);
      const rightGlow = Math.max(0.08, this.coilGlowRight * (this.brownoutActive ? 0.3 : 1));
      g.fillStyle(4777471, rightGlow * 0.35);
      g.fillCircle(this.rightCoilTip.x, this.rightCoilTip.y, 36);
      if (rightGlow > 0.75) {
        g.fillStyle(16765286, (rightGlow - 0.5) * 0.45);
        g.fillCircle(this.rightCoilTip.x, this.rightCoilTip.y, 48);
      }
      g.fillStyle(16777215, Math.min(1, rightGlow * 0.85));
      g.fillCircle(this.rightCoilTip.x, this.rightCoilTip.y, 10);
      if (this.crackAlpha > 0.01) {
        g.lineStyle(3, 16734799, this.crackAlpha);
        g.beginPath();
        g.moveTo(this.latticeCenterX - 70, this.latticeCenterY - 75);
        g.lineTo(this.latticeCenterX - 15, this.latticeCenterY - 12);
        g.lineTo(this.latticeCenterX + 22, this.latticeCenterY + 18);
        g.lineTo(this.latticeCenterX + 68, this.latticeCenterY + 75);
        g.strokePath();
      }
      if (this.clampPulseAlpha > 0.01) {
        const r = (1 - this.clampPulseAlpha) * 210 + 40;
        g.lineStyle(4, 7205631, this.clampPulseAlpha);
        g.strokeCircle(this.latticeCenterX, this.latticeCenterY, r);
      }
      if (this.sparkFlashAlpha > 0.01) {
        g.fillStyle(10483455, this.sparkFlashAlpha * 0.25);
        g.fillRect(0, 0, this.viewW, this.viewH);
        g.lineStyle(3, 16777215, this.sparkFlashAlpha);
        g.beginPath();
        let lx = this.leftCoilTip.x;
        let ly = this.leftCoilTip.y;
        g.moveTo(lx, ly);
        for (let i = 1; i <= 7; i++) {
          lx = import_phaser.default.Math.Linear(this.leftCoilTip.x, this.rightCoilTip.x, i / 7);
          ly = this.latticeCenterY + (Math.random() - 0.5) * 90;
          g.lineTo(lx, ly);
        }
        g.strokePath();
      }
      for (const sp of this.sparks) {
        const alpha = Math.max(0, sp.life / sp.maxLife);
        g.fillStyle(sp.color, alpha);
        g.fillCircle(sp.x, sp.y, sp.size);
      }
    }
    drawTongs() {
      const g = this.tongsHeldGfx;
      g.clear();
      const nearLattice = this.screen === "playing" && !this.isStriking && (this.isDraggingAtom || Math.abs(this.pointerX - this.latticeCenterX) < this.latticeW * 0.72 && Math.abs(this.pointerY - this.latticeCenterY) < this.latticeH * 0.85);
      this.tongsSprite.setVisible(nearLattice);
      if (!nearLattice) return;
      this.tongsSprite.setPosition(this.pointerX, this.pointerY);
      const def = ATOMS[this.selectedImpurity];
      const r = this.selectedImpurity === "C" ? 11 : 16;
      g.fillStyle(4777471, 0.28);
      g.fillCircle(this.pointerX, this.pointerY, r + 8);
      g.fillStyle(def.fillHex, 0.92);
      g.fillCircle(this.pointerX, this.pointerY, r);
      g.lineStyle(2, def.rimHex, 1);
      g.strokeCircle(this.pointerX, this.pointerY, r);
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 240;
        const maxLife = 0.25 + Math.random() * 0.45;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 90,
          life: maxLife,
          maxLife,
          color,
          size: 2 + Math.random() * 2.5
        });
      }
    }
    spawnFloatingText(x, y, message, color) {
      const text = this.add.text(x, y, message, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color,
        stroke: "#100c0d",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(16);
      this.floatingLabels.push({
        x,
        y,
        vy: -38,
        text,
        life: 1.35,
        maxLife: 1.35
      });
    }
    persistProgress() {
      saveProgress({
        schemaVersion: 1,
        highScore: this.highScore,
        bestStreak: this.bestStreak,
        unlockedCodex: Array.from(this.unlockedCodex)
      }).catch(() => {
      });
    }
    emitState() {
      this.bus.emit("stateChanged", this.getRuntimeState());
    }
  };

  // src/ui.ts
  var UIController = class {
    scene;
    toastTimer = null;
    hudTop;
    hudBottom;
    powerVal;
    powerBar;
    scoreVal;
    streakVal;
    orderTitle;
    orderBasePill;
    reqStrength;
    reqCond;
    orderHint;
    codexCount;
    btnMode;
    btnMute;
    btnBaseToggle;
    liveStr;
    liveCond;
    liveAlloy;
    brownoutBanner;
    clampFill;
    toastBanner;
    titleOverlay;
    gameoverOverlay;
    gameoverSummary;
    codexOverlay;
    codexGrid;
    atomButtons;
    constructor(scene) {
      this.scene = scene;
      this.hudTop = document.getElementById("hud-top");
      this.hudBottom = document.getElementById("hud-bottom");
      this.powerVal = document.getElementById("hud-power-val");
      this.powerBar = document.getElementById("hud-power-bar");
      this.scoreVal = document.getElementById("hud-score-val");
      this.streakVal = document.getElementById("hud-streak-val");
      this.orderTitle = document.getElementById("order-title");
      this.orderBasePill = document.getElementById("order-base-pill");
      this.reqStrength = document.getElementById("req-strength");
      this.reqCond = document.getElementById("req-cond");
      this.orderHint = document.getElementById("order-hint");
      this.codexCount = document.getElementById("codex-count");
      this.btnMode = document.getElementById("btn-mode");
      this.btnMute = document.getElementById("btn-mute");
      this.btnBaseToggle = document.getElementById("btn-base-toggle");
      this.liveStr = document.getElementById("live-str");
      this.liveCond = document.getElementById("live-cond");
      this.liveAlloy = document.getElementById("live-alloy");
      this.brownoutBanner = document.getElementById("brownout-banner");
      this.clampFill = document.getElementById("clamp-fill");
      this.toastBanner = document.getElementById("toast-banner");
      this.titleOverlay = document.getElementById("title-overlay");
      this.gameoverOverlay = document.getElementById("gameover-overlay");
      this.gameoverSummary = document.getElementById("gameover-summary");
      this.codexOverlay = document.getElementById("codex-overlay");
      this.codexGrid = document.getElementById("codex-grid");
      this.atomButtons = Array.from(document.querySelectorAll(".atom-btn"));
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      const titleHint = document.getElementById("title-hint");
      if (titleHint && isCoarse) {
        titleHint.textContent = "Tap or drag atoms onto lattice sites \xB7 Tap CLAMP rapidly during brownouts";
      }
      this.bindEvents();
      this.scene.bus.on("stateChanged", (state) => this.render(state));
      this.scene.bus.on(
        "toast",
        (payload) => this.showToast(payload.text, payload.kind)
      );
      this.render(this.scene.getRuntimeState());
    }
    bindEvents() {
      document.getElementById("btn-start-orders")?.addEventListener("click", () => {
        this.scene.startOrders();
      });
      document.getElementById("btn-start-sandbox")?.addEventListener("click", () => {
        this.scene.startSandbox();
      });
      document.getElementById("btn-restart")?.addEventListener("click", () => {
        this.scene.startOrders();
      });
      document.getElementById("btn-go-sandbox")?.addEventListener("click", () => {
        this.scene.startSandbox();
      });
      document.getElementById("btn-strike")?.addEventListener("click", () => {
        this.scene.triggerStrike();
      });
      document.getElementById("btn-clear")?.addEventListener("click", () => {
        this.scene.clearLattice();
      });
      document.getElementById("btn-clamp")?.addEventListener("click", () => {
        this.scene.triggerClamp();
      });
      this.btnMode.addEventListener("click", () => {
        this.scene.toggleMode();
      });
      this.btnBaseToggle.addEventListener("click", () => {
        this.scene.toggleBaseMetal();
      });
      this.btnMute.addEventListener("click", () => {
        forgeAudio.unlock();
        const muted = forgeAudio.toggleMute();
        this.btnMute.textContent = muted ? "SFX Off" : "SFX On";
      });
      document.getElementById("btn-codex")?.addEventListener("click", () => {
        forgeAudio.unlock();
        forgeAudio.play("ui_click", 0.5);
        this.renderCodex(this.scene.getRuntimeState().unlockedCodex);
        this.codexOverlay.classList.remove("hidden");
      });
      document.getElementById("btn-codex-close")?.addEventListener("click", () => {
        forgeAudio.play("ui_click", 0.45);
        this.codexOverlay.classList.add("hidden");
      });
      this.codexOverlay.addEventListener("click", (e) => {
        if (e.target === this.codexOverlay) {
          this.codexOverlay.classList.add("hidden");
        }
      });
      for (const btn of this.atomButtons) {
        const atom = btn.dataset.atom;
        btn.addEventListener("pointerdown", () => {
          this.scene.selectImpurity(atom, true);
        });
        btn.addEventListener("click", () => {
          this.scene.selectImpurity(atom, false);
        });
      }
    }
    render(state) {
      const playing = state.screen === "playing";
      this.hudTop.classList.toggle("hidden", !playing);
      this.hudBottom.classList.toggle("hidden", !playing);
      this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", state.screen !== "gameover");
      if (state.screen === "gameover") {
        this.gameoverSummary.textContent = `Reputation: ${state.score} \xB7 High Score: ${state.highScore} \xB7 Best Streak: \xD7${state.bestStreak} \xB7 Codex: ${state.unlockedCodex.length}/${ALLOY_CODEX.length}`;
      }
      this.powerVal.textContent = state.mode === "sandbox" ? "SANDBOX" : `${state.power}%`;
      this.powerBar.style.width = `${state.mode === "sandbox" ? 100 : state.power}%`;
      this.powerBar.classList.toggle("low", state.mode === "orders" && state.power <= 30);
      this.scoreVal.textContent = String(state.score);
      this.streakVal.textContent = `\xD7${state.streak}`;
      this.codexCount.textContent = `${state.unlockedCodex.length}/${ALLOY_CODEX.length}`;
      this.btnMode.textContent = state.mode === "orders" ? "Sandbox" : "Orders";
      this.btnBaseToggle.style.display = state.mode === "sandbox" ? "inline-flex" : "none";
      this.btnBaseToggle.textContent = `Base: ${state.baseMetal}`;
      if (state.mode === "orders") {
        const order = getOrderByIndex(state.orderIndex);
        this.orderTitle.textContent = order.title;
        this.orderBasePill.textContent = `Base: ${order.baseMetal}`;
        this.reqStrength.textContent = `Strength \u2265 ${order.minStrength}%`;
        this.reqCond.textContent = `Conductivity \u2265 ${order.minConductivity}%`;
        this.reqStrength.classList.toggle(
          "met",
          state.evaluation.strength >= order.minStrength && !state.evaluation.isBrittleFail
        );
        this.reqCond.classList.toggle(
          "met",
          state.evaluation.conductivity >= order.minConductivity
        );
        this.orderHint.textContent = order.hint;
      } else {
        this.orderTitle.textContent = "Free Chemistry Sandbox";
        this.orderBasePill.textContent = `Base: ${state.baseMetal}`;
        this.reqStrength.textContent = `Brittle: ${state.evaluation.brittleness}%`;
        this.reqCond.textContent = `Slip Lock: ${Math.round(state.evaluation.slipLockRatio * 100)}%`;
        this.reqStrength.classList.toggle("met", !state.evaluation.isBrittleFail);
        this.reqCond.classList.toggle("met", state.evaluation.conductivity >= 50);
        this.orderHint.textContent = "Switch between Cu and Fe, insert substitutional or interstitial atoms, and strike to discover all 7 Codex alloys!";
      }
      this.liveStr.textContent = `${state.evaluation.strength}%`;
      this.liveStr.style.color = state.evaluation.isBrittleFail ? "#ff6b6b" : "#f7efe6";
      this.liveCond.textContent = `${state.evaluation.conductivity}%`;
      this.liveAlloy.textContent = state.evaluation.isBrittleFail ? "Brittle (Overloaded!)" : state.evaluation.identifiedAlloy ? state.evaluation.identifiedAlloy.name : `Custom ${state.baseMetal} Alloy`;
      for (const btn of this.atomButtons) {
        btn.classList.toggle("selected", btn.dataset.atom === state.selectedImpurity);
      }
      this.brownoutBanner.classList.toggle("active", playing && state.brownoutActive);
      this.clampFill.style.width = `${state.clampProgress}%`;
    }
    renderCodex(unlockedIds) {
      const unlocked = new Set(unlockedIds);
      this.codexGrid.innerHTML = "";
      for (const entry of ALLOY_CODEX) {
        const isUnlocked = unlocked.has(entry.id);
        const card = document.createElement("div");
        card.className = `codex-card ${isUnlocked ? "unlocked" : "locked"}`;
        card.innerHTML = isUnlocked ? `
          <div class="codex-card-title">${entry.name}</div>
          <div class="codex-formula">${entry.formula}</div>
          <div class="codex-desc">${entry.chemistryNote}</div>
          <div class="codex-stats">
            <span>${entry.targetStrengthLabel}</span>
            <span>${entry.targetConductivityLabel}</span>
          </div>
        ` : `
          <div class="codex-card-title">??? (${entry.baseMetal} Alloy)</div>
          <div class="codex-formula">Undiscovered Entry</div>
          <div class="codex-desc">Forge this alloy on the anvil workbench to unlock its atomic bonding archive.</div>
          <div class="codex-stats">
            <span>Base: ${entry.baseMetal}</span>
            <span>Locked</span>
          </div>
        `;
        this.codexGrid.appendChild(card);
      }
    }
    showToast(text, kind) {
      this.toastBanner.textContent = text;
      this.toastBanner.className = `hud-plate visible ${kind}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 3400);
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const forgeScene = new ForgeScene();
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#141214",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [forgeScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    new UIController(forgeScene);
    window.game = {
      get state() {
        return forgeScene.getRuntimeState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          forgeScene.simStep(dt);
        }
      },
      pause() {
        game.scene.pause("ForgeScene");
      },
      resume() {
        game.scene.resume("ForgeScene");
      },
      startOrders() {
        forgeScene.startOrders();
      },
      startSandbox() {
        forgeScene.startSandbox();
      },
      triggerStrike() {
        forgeScene.triggerStrike();
      },
      triggerClamp() {
        forgeScene.triggerClamp();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWcyRGZZUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0ZvcmdlU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZGF0YS9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEZvcmdlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Gb3JnZVNjZW5lJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udCBpZiBmb250IGxvYWRpbmcgdGltZXMgb3V0XG4gICAgfVxuICB9XG5cbiAgY29uc3QgZm9yZ2VTY2VuZSA9IG5ldyBGb3JnZVNjZW5lKCk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDEyMTQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtmb3JnZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIG5ldyBVSUNvbnRyb2xsZXIoZm9yZ2VTY2VuZSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBmb3JnZVNjZW5lLmdldFJ1bnRpbWVTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBmb3JnZVNjZW5lLnNpbVN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdGb3JnZVNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnRm9yZ2VTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRPcmRlcnMoKSB7XG4gICAgICBmb3JnZVNjZW5lLnN0YXJ0T3JkZXJzKCk7XG4gICAgfSxcbiAgICBzdGFydFNhbmRib3goKSB7XG4gICAgICBmb3JnZVNjZW5lLnN0YXJ0U2FuZGJveCgpO1xuICAgIH0sXG4gICAgdHJpZ2dlclN0cmlrZSgpIHtcbiAgICAgIGZvcmdlU2NlbmUudHJpZ2dlclN0cmlrZSgpO1xuICAgIH0sXG4gICAgdHJpZ2dlckNsYW1wKCkge1xuICAgICAgZm9yZ2VTY2VuZS50cmlnZ2VyQ2xhbXAoKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEFMTE9ZX0NPREVYLFxuICBBVE9NUyxcbiAgY3JlYXRlSW5pdGlhbExhdHRpY2UsXG4gIGV2YWx1YXRlTGF0dGljZSxcbiAgZ2V0T3JkZXJCeUluZGV4LFxufSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBmb3JnZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFByb2dyZXNzLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBBbGxveUVudHJ5LFxuICBCYXNlTWV0YWwsXG4gIEdhbWVNb2RlLFxuICBHYW1lUnVudGltZVN0YXRlLFxuICBJbXB1cml0eUtpbmQsXG4gIExhdHRpY2VFdmFsdWF0aW9uLFxuICBMYXR0aWNlU2l0ZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFN0cmlrZVJlc3VsdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRWxlY3Ryb25QYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjsgLy8gbm9ybWFsaXplZCAwLi4xIGFjcm9zcyBsYXR0aWNlICsgY29pbCBzcGFuXG4gIHk6IG51bWJlcjsgLy8gbm9ybWFsaXplZCAwLi4xIHdpdGhpbiBsYXR0aWNlIGhlaWdodFxuICB2eDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGdvbGQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0xhYmVsIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEZvcmdlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgYnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuXG4gIC8vIFBlcnNpc3RlbnQgLyBydW50aW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAnb3JkZXJzJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBwb3dlciA9IDEwMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAxO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAxO1xuICBwcml2YXRlIGZvcmdlZENvdW50ID0gMDtcbiAgcHJpdmF0ZSBvcmRlckluZGV4ID0gMDtcbiAgcHJpdmF0ZSBiYXNlTWV0YWw6IEJhc2VNZXRhbCA9ICdDdSc7XG4gIHByaXZhdGUgc2VsZWN0ZWRJbXB1cml0eTogSW1wdXJpdHlLaW5kID0gJ1NuJztcbiAgcHJpdmF0ZSB1bmxvY2tlZENvZGV4ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgbGF0dGljZTogTGF0dGljZVNpdGVbXSA9IFtdO1xuICBwcml2YXRlIGV2YWx1YXRpb246IExhdHRpY2VFdmFsdWF0aW9uO1xuXG4gIC8vIEludGVyYWN0aXZlIC8gYW5pbWF0aW9uIHN0YXRlXG4gIHByaXZhdGUgaXNTdHJpa2luZyA9IGZhbHNlO1xuICBwcml2YXRlIHN0cmlrZVBoYXNlOiAnaWRsZScgfCAnd2luZHVwJyB8ICdzbGFtJyB8ICdzdXJnZScgfCAncmVjb3ZlcicgPSAnaWRsZSc7XG4gIHByaXZhdGUgc3RyaWtlVGltZXIgPSAwO1xuICBwcml2YXRlIGhhbW1lclByb2dyZXNzID0gMDsgLy8gMCA9IHJhaXNlZCwgMSA9IHNsYW1tZWRcbiAgcHJpdmF0ZSBzaGVhckFtb3VudCA9IDA7XG4gIHByaXZhdGUgY3JhY2tBbHBoYSA9IDA7XG4gIHByaXZhdGUgc3VyZ2VXYXZlID0gLTE7IC8vIC0xIGluYWN0aXZlLCAwLi4xIG1vdmluZyBsZWZ0LT5yaWdodFxuICBwcml2YXRlIGNvaWxHbG93UmlnaHQgPSAwLjI1O1xuICBwcml2YXRlIHNwYXJrRmxhc2hBbHBoYSA9IDA7XG4gIHByaXZhdGUgcGVuZGluZ1N0cmlrZVJlc3VsdDogU3RyaWtlUmVzdWx0IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQnJvd25vdXQgJiBNYWduZXRpYyBDbGFtcCBzdGF0ZVxuICBwcml2YXRlIGJyb3dub3V0QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgYnJvd25vdXRDb29sZG93biA9IDE5O1xuICBwcml2YXRlIGJyb3dub3V0VGltZUxlZnQgPSAwO1xuICBwcml2YXRlIGNsYW1wUHJvZ3Jlc3MgPSAwOyAvLyAwLi4xMDBcbiAgcHJpdmF0ZSBjbGFtcFB1bHNlQWxwaGEgPSAwO1xuICBwcml2YXRlIGRpbU92ZXJsYXlBbHBoYSA9IDA7XG5cbiAgLy8gUG9pbnRlciAmIE1hZ25ldGljIFRvbmdzXG4gIHByaXZhdGUgcG9pbnRlclggPSA2NDA7XG4gIHByaXZhdGUgcG9pbnRlclkgPSAzNjA7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ0F0b20gPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlcmVkU2l0ZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXJhbGxheE9mZnNldCA9IDA7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgbGF0dGljZUNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgbGF0dGljZUNlbnRlclkgPSAzOTA7XG4gIHByaXZhdGUgbGF0dGljZVcgPSAzNDA7XG4gIHByaXZhdGUgbGF0dGljZUggPSAxODU7XG4gIHByaXZhdGUgaGFtbWVyUmVzdFkgPSAxMjA7XG4gIHByaXZhdGUgaGFtbWVyU3RyaWtlWSA9IDI2NTtcbiAgcHJpdmF0ZSBsZWZ0Q29pbFRpcCA9IHsgeDogMjYwLCB5OiAzMTAgfTtcbiAgcHJpdmF0ZSByaWdodENvaWxUaXAgPSB7IHg6IDEwMjAsIHk6IDMxMCB9O1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZnVybmFjZUdsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmxhY2tzbWl0aFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgbGVmdENvaWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmlnaHRDb2lsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFudmlsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGhhbW1lclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYXR0aWNlQmdHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZWxlY3Ryb25HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXRvbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b25nc1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0b25nc0hlbGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGltUmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYXRvbUxhYmVscyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcbiAgcHJpdmF0ZSBjb2lsTGFiZWxMZWZ0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29pbExhYmVsUmlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBQYXJ0aWNsZXNcbiAgcHJpdmF0ZSBlbGVjdHJvbnM6IEVsZWN0cm9uUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdMYWJlbHM6IEZsb2F0aW5nTGFiZWxbXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNwYWNlS2V5PzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBlbnRlcktleT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0ZvcmdlU2NlbmUnKTtcbiAgICB0aGlzLmxhdHRpY2UgPSBjcmVhdGVJbml0aWFsTGF0dGljZSgnQ3UnKTtcbiAgICB0aGlzLmV2YWx1YXRpb24gPSBldmFsdWF0ZUxhdHRpY2UoJ0N1JywgdGhpcy5sYXR0aWNlKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ya3Nob3BfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvcmtzaG9wX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYW52aWxfYmVuY2gnLCAnYXNzZXRzL3Nwcml0ZXMvYW52aWxfYmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYW1tZXJfaGVhZCcsICdhc3NldHMvc3ByaXRlcy9oYW1tZXJfaGVhZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Bvd2VyX2NvaWwnLCAnYXNzZXRzL3Nwcml0ZXMvcG93ZXJfY29pbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hZ25ldGljX3RvbmdzJywgJ2Fzc2V0cy9zcHJpdGVzL21hZ25ldGljX3RvbmdzLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYmxhY2tzbWl0aF9pZGxlJywgJ2Fzc2V0cy9zcHJpdGVzL2JsYWNrc21pdGhfaWRsZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgdGhpcy52aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMucG9pbnRlclggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIHRoaXMucG9pbnRlclkgPSB0aGlzLnZpZXdIICogMC41MjtcblxuICAgIC8vIFJlc2V0IGFsbCBwZXItcnVuIHN0YXRlIGNsZWFubHkgb24gY3JlYXRlIC8gcmVzdGFydFxuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucG93ZXIgPSAxMDA7XG4gICAgdGhpcy5zdHJlYWsgPSAxO1xuICAgIHRoaXMuZm9yZ2VkQ291bnQgPSAwO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDA7XG4gICAgdGhpcy5iYXNlTWV0YWwgPSAnQ3UnO1xuICAgIHRoaXMuc2VsZWN0ZWRJbXB1cml0eSA9ICdTbic7XG4gICAgdGhpcy5pc1N0cmlraW5nID0gZmFsc2U7XG4gICAgdGhpcy5zdHJpa2VQaGFzZSA9ICdpZGxlJztcbiAgICB0aGlzLnN0cmlrZVRpbWVyID0gMDtcbiAgICB0aGlzLmhhbW1lclByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNoZWFyQW1vdW50ID0gMDtcbiAgICB0aGlzLmNyYWNrQWxwaGEgPSAwO1xuICAgIHRoaXMuc3VyZ2VXYXZlID0gLTE7XG4gICAgdGhpcy5zcGFya0ZsYXNoQWxwaGEgPSAwO1xuICAgIHRoaXMucGVuZGluZ1N0cmlrZVJlc3VsdCA9IG51bGw7XG4gICAgdGhpcy5icm93bm91dEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYnJvd25vdXRDb29sZG93biA9IDE5O1xuICAgIHRoaXMuY2xhbXBQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5jbGFtcFB1bHNlQWxwaGEgPSAwO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ0xhYmVscyA9IFtdO1xuICAgIHRoaXMuYXRvbUxhYmVscy5jbGVhcigpO1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIHdhcm0gZnVybmFjZSBhbWJpZW5jZVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMiwgJ3dvcmtzaG9wX2JnJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5mdXJuYWNlR2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBCbGFja3NtaXRoIGlkbGUgYW5pbWF0aW9uXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYmxhY2tzbWl0aC1pZGxlJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYmxhY2tzbWl0aC1pZGxlJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdibGFja3NtaXRoX2lkbGUnLCB7IHN0YXJ0OiAwLCBlbmQ6IDIzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuYmxhY2tzbWl0aFNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnYmxhY2tzbWl0aF9pZGxlJykuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5ibGFja3NtaXRoU3ByaXRlLnNldE9yaWdpbigwLjUsIDEuMCk7XG4gICAgdGhpcy5ibGFja3NtaXRoU3ByaXRlLnBsYXkoJ2JsYWNrc21pdGgtaWRsZScpO1xuXG4gICAgLy8gV29ya3Nob3AgcHJvcHNcbiAgICB0aGlzLmxlZnRDb2lsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Bvd2VyX2NvaWwnKS5zZXRPcmlnaW4oMC41LCAxLjApLnNldERlcHRoKDQpO1xuICAgIHRoaXMucmlnaHRDb2lsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Bvd2VyX2NvaWwnKS5zZXRPcmlnaW4oMC41LCAxLjApLnNldERlcHRoKDQpO1xuICAgIHRoaXMuYW52aWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYW52aWxfYmVuY2gnKS5zZXRPcmlnaW4oMC41LCAxLjApLnNldERlcHRoKDUpO1xuXG4gICAgLy8gTGF0dGljZSBncmFwaGljcyBsYXllcnNcbiAgICB0aGlzLmxhdHRpY2VCZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5lbGVjdHJvbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5hdG9tR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIE92ZXJoZWFkIGh5ZHJhdWxpYyBoYW1tZXJcbiAgICB0aGlzLmhhbW1lclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdoYW1tZXJfaGVhZCcpLnNldE9yaWdpbigwLjUsIDEuMCkuc2V0RGVwdGgoMTEpO1xuXG4gICAgLy8gRlggbGF5ZXIgKGFyY3MsIGNyYWNrcywgc3BhcmtzLCBjbGFtcCBwdWxzZXMpXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gSW4td29ybGQgZGllZ2V0aWMgY29pbCBsYWJlbHNcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjYThmNGZmJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTQsIDE4LCAyNCwgMC43OCknLFxuICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgfTtcbiAgICB0aGlzLmNvaWxMYWJlbExlZnQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdlXHUyMDdCIFNPVVJDRScsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuY29pbExhYmVsUmlnaHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdMT0FEIENPSUwnLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIEJyb3dub3V0IGRpbSBvdmVybGF5XG4gICAgdGhpcy5kaW1SZWN0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdILCAweDA1MGIxNCwgMClcbiAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICAvLyBHbG93aW5nIE1hZ25ldGljIFRvbmdzIGN1cnNvci90b29sXG4gICAgdGhpcy50b25nc0hlbGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLnRvbmdzU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnBvaW50ZXJYLCB0aGlzLnBvaW50ZXJZLCAnbWFnbmV0aWNfdG9uZ3MnKVxuICAgICAgLnNldE9yaWdpbigwLjgyLCAwLjE4KVxuICAgICAgLnNldERlcHRoKDE1KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBlbGVjdHJvbnNcbiAgICB0aGlzLmluaXRFbGVjdHJvbnMoKTtcbiAgICB0aGlzLnJlc2V0TGF0dGljZUZvckJhc2UodGhpcy5iYXNlTWV0YWwpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG5cbiAgICAvLyBJbnB1dCBsaXN0ZW5lcnNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCB0aGlzLm9uUG9pbnRlckRvd24sIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMub25Qb2ludGVyVXAsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQubW91c2U/LmRpc2FibGVDb250ZXh0TWVudSgpO1xuXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuc3BhY2VLZXkgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgICAgdGhpcy5lbnRlcktleSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUik7XG4gICAgfVxuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgdGhpcy5oYW5kbGVTaHV0ZG93biwgdGhpcyk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIGxvYWRQcm9ncmVzcygpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCBzYXZlZC5oaWdoU2NvcmUpO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCBzYXZlZC5iZXN0U3RyZWFrKTtcbiAgICAgIGZvciAoY29uc3QgaWQgb2Ygc2F2ZWQudW5sb2NrZWRDb2RleCkge1xuICAgICAgICB0aGlzLnVubG9ja2VkQ29kZXguYWRkKGlkKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHVubG9ja2VkQ29kZXg6IEFycmF5LmZyb20odGhpcy51bmxvY2tlZENvZGV4KSxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaHV0ZG93bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCwgdGhpcyk7XG4gICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoKTtcblxuICAgIC8vIENvdmVyLWZpdCBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld1cgLyAyMDQ4LCB0aGlzLnZpZXdIIC8gMTAyNCkgKiAxLjA2O1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgZmxvb3JZID0gdGhpcy52aWV3SCAqIDAuODY7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld0ggPCA0ODAgfHwgdGhpcy52aWV3VyA8IDg2MDtcblxuICAgIC8vIEFudmlsIHdvcmtiZW5jaCBjZW50ZXJlZFxuICAgIGNvbnN0IGFudmlsU2NhbGUgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC8gMTE4MCwgdGhpcy52aWV3SCAvIDY0MCkgKiAoY29tcGFjdCA/IDAuOTIgOiAxLjA0KTtcbiAgICB0aGlzLmFudmlsU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIGZsb29yWSkuc2V0U2NhbGUoYW52aWxTY2FsZSk7XG5cbiAgICAvLyBDcnlzdGFsIExhdHRpY2Ugc2l0cyBwcm9taW5lbnRseSByaWdodCBhYm92ZSB0aGUgYW52aWwgY3JhZGxlXG4gICAgdGhpcy5sYXR0aWNlVyA9IE1hdGgubWluKHRoaXMudmlld1cgKiAoY29tcGFjdCA/IDAuNDAgOiAwLjM0KSwgMzkwKTtcbiAgICB0aGlzLmxhdHRpY2VIID0gTWF0aC5taW4odGhpcy52aWV3SCAqIChjb21wYWN0ID8gMC4zMiA6IDAuMjcpLCAxOTYpO1xuICAgIHRoaXMubGF0dGljZUNlbnRlclggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIHRoaXMubGF0dGljZUNlbnRlclkgPSBmbG9vclkgLSAxOTUgKiBhbnZpbFNjYWxlIC0gdGhpcy5sYXR0aWNlSCAqIDAuNDQ7XG4gICAgaWYgKHRoaXMubGF0dGljZUNlbnRlclkgPCB0aGlzLnZpZXdIICogMC4zOCkge1xuICAgICAgdGhpcy5sYXR0aWNlQ2VudGVyWSA9IHRoaXMudmlld0ggKiAwLjQ0O1xuICAgIH1cblxuICAgIC8vIFBvd2VyIGNvaWxzIGZsYW5raW5nIHRoZSBhbnZpbFxuICAgIGNvbnN0IGNvaWxTY2FsZSA9IGFudmlsU2NhbGUgKiAwLjY4O1xuICAgIGNvbnN0IGNvaWxPZmZzZXQgPSBNYXRoLm1heCh0aGlzLmxhdHRpY2VXICogMC42OCwgdGhpcy52aWV3VyAqIDAuMjQpO1xuICAgIGNvbnN0IGxlZnRDb2lsWCA9IE1hdGgubWF4KHRoaXMudmlld1cgKiAwLjE3LCB0aGlzLmxhdHRpY2VDZW50ZXJYIC0gY29pbE9mZnNldCk7XG4gICAgY29uc3QgcmlnaHRDb2lsWCA9IE1hdGgubWluKHRoaXMudmlld1cgKiAwLjgzLCB0aGlzLmxhdHRpY2VDZW50ZXJYICsgY29pbE9mZnNldCk7XG5cbiAgICB0aGlzLmxlZnRDb2lsU3ByaXRlLnNldFBvc2l0aW9uKGxlZnRDb2lsWCwgZmxvb3JZKS5zZXRTY2FsZShjb2lsU2NhbGUpO1xuICAgIHRoaXMucmlnaHRDb2lsU3ByaXRlLnNldFBvc2l0aW9uKHJpZ2h0Q29pbFgsIGZsb29yWSkuc2V0U2NhbGUoY29pbFNjYWxlKTtcblxuICAgIHRoaXMubGVmdENvaWxUaXAgPSB7IHg6IGxlZnRDb2lsWCwgeTogZmxvb3JZIC0gMjg1ICogY29pbFNjYWxlIH07XG4gICAgdGhpcy5yaWdodENvaWxUaXAgPSB7IHg6IHJpZ2h0Q29pbFgsIHk6IGZsb29yWSAtIDI4NSAqIGNvaWxTY2FsZSB9O1xuXG4gICAgdGhpcy5jb2lsTGFiZWxMZWZ0LnNldFBvc2l0aW9uKGxlZnRDb2lsWCwgZmxvb3JZIC0gMTgpO1xuICAgIHRoaXMuY29pbExhYmVsUmlnaHQuc2V0UG9zaXRpb24ocmlnaHRDb2lsWCwgZmxvb3JZIC0gMTgpO1xuXG4gICAgLy8gQmxhY2tzbWl0aCBzdGFuZGluZyBvbiB0aGUgZmFyIGxlZnQgc2lkZVxuICAgIGNvbnN0IGJzU2NhbGUgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC8gMTQ1MCwgdGhpcy52aWV3SCAvIDc2MCkgKiAoY29tcGFjdCA/IDAuODUgOiAxLjApO1xuICAgIGNvbnN0IGJzWCA9IE1hdGgubWF4KDY2LCBsZWZ0Q29pbFggLSAoY29tcGFjdCA/IDk1IDogMTQ1KSk7XG4gICAgdGhpcy5ibGFja3NtaXRoU3ByaXRlLnNldFBvc2l0aW9uKGJzWCwgZmxvb3JZICsgOCkuc2V0U2NhbGUoYnNTY2FsZSk7XG5cbiAgICAvLyBPdmVyaGVhZCBoeWRyYXVsaWMgaGFtbWVyXG4gICAgY29uc3QgaGFtbWVyU2NhbGUgPSBhbnZpbFNjYWxlICogMC42MjtcbiAgICB0aGlzLmhhbW1lclJlc3RZID0gdGhpcy5sYXR0aWNlQ2VudGVyWSAtIHRoaXMubGF0dGljZUggKiAwLjUgLSAoY29tcGFjdCA/IDM4IDogNjgpO1xuICAgIHRoaXMuaGFtbWVyU3RyaWtlWSA9IHRoaXMubGF0dGljZUNlbnRlclkgLSB0aGlzLmxhdHRpY2VIICogMC41ICsgMTA7XG4gICAgdGhpcy5oYW1tZXJTcHJpdGUuc2V0U2NhbGUoaGFtbWVyU2NhbGUpO1xuICAgIHRoaXMuaGFtbWVyU3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgdGhpcy5sYXR0aWNlQ2VudGVyWCxcbiAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmhhbW1lclJlc3RZLCB0aGlzLmhhbW1lclN0cmlrZVksIHRoaXMuaGFtbWVyUHJvZ3Jlc3MpXG4gICAgKTtcblxuICAgIC8vIFRvbmdzIHNjYWxlXG4gICAgdGhpcy50b25nc1Nwcml0ZS5zZXRTY2FsZShNYXRoLm1heCgwLjMyLCBNYXRoLm1pbigwLjUwLCBhbnZpbFNjYWxlICogMC40OCkpKTtcblxuICAgIC8vIERpbSBvdmVybGF5XG4gICAgdGhpcy5kaW1SZWN0LnNldFBvc2l0aW9uKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMikuc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIFJlcG9zaXRpb24gYXRvbSB0ZXh0IGxhYmVsc1xuICAgIHRoaXMuc3luY0F0b21MYWJlbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEVsZWN0cm9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmVsZWN0cm9ucyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjQ7IGkrKykge1xuICAgICAgdGhpcy5lbGVjdHJvbnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IDAuMDggKyBNYXRoLnJhbmRvbSgpICogMC44NCxcbiAgICAgICAgdng6IDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC4yNixcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc2l6ZTogMi4yICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgZ29sZDogTWF0aC5yYW5kb20oKSA8IDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gUHVibGljIEFQSSBjYWxsZWQgYnkgVUkgJiB3aW5kb3cuZ2FtZSAtLS1cblxuICBwdWJsaWMgc3RhcnRPcmRlcnMoKTogdm9pZCB7XG4gICAgZm9yZ2VBdWRpby51bmxvY2soKTtcbiAgICBmb3JnZUF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41NSk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5tb2RlID0gJ29yZGVycyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5wb3dlciA9IDEwMDtcbiAgICB0aGlzLnN0cmVhayA9IDE7XG4gICAgdGhpcy5mb3JnZWRDb3VudCA9IDA7XG4gICAgdGhpcy5vcmRlckluZGV4ID0gMDtcbiAgICB0aGlzLmJyb3dub3V0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5icm93bm91dENvb2xkb3duID0gMTk7XG4gICAgdGhpcy5jbGFtcFByb2dyZXNzID0gMDtcbiAgICB0aGlzLmlzU3RyaWtpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0cmlrZVBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuaGFtbWVyUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc2hlYXJBbW91bnQgPSAwO1xuICAgIHRoaXMuY3JhY2tBbHBoYSA9IDA7XG4gICAgY29uc3Qgb3JkZXIgPSBnZXRPcmRlckJ5SW5kZXgoMCk7XG4gICAgdGhpcy5iYXNlTWV0YWwgPSBvcmRlci5iYXNlTWV0YWw7XG4gICAgdGhpcy5yZXNldExhdHRpY2VGb3JCYXNlKHRoaXMuYmFzZU1ldGFsKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2FuZGJveCgpOiB2b2lkIHtcbiAgICBmb3JnZUF1ZGlvLnVubG9jaygpO1xuICAgIGZvcmdlQXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1vZGUgPSAnc2FuZGJveCc7XG4gICAgdGhpcy5wb3dlciA9IDEwMDtcbiAgICB0aGlzLmJyb3dub3V0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5jbGFtcFByb2dyZXNzID0gMDtcbiAgICB0aGlzLmlzU3RyaWtpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0cmlrZVBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuaGFtbWVyUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc2hlYXJBbW91bnQgPSAwO1xuICAgIHRoaXMuY3JhY2tBbHBoYSA9IDA7XG4gICAgdGhpcy5yZXNldExhdHRpY2VGb3JCYXNlKHRoaXMuYmFzZU1ldGFsKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU1vZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ29yZGVycycpIHtcbiAgICAgIHRoaXMuc3RhcnRTYW5kYm94KCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ0ZyZWUgU2FuZGJveCBNb2RlIFx1MjAxNCBFeHBlcmltZW50IGZyZWVseSB3aXRoIEN1ICYgRmUhJywga2luZDogJ2NvZGV4JyB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RlID0gJ29yZGVycyc7XG4gICAgICB0aGlzLnBvd2VyID0gTWF0aC5tYXgoNTAsIHRoaXMucG93ZXIpO1xuICAgICAgdGhpcy5icm93bm91dEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5icm93bm91dENvb2xkb3duID0gMTg7XG4gICAgICBjb25zdCBvcmRlciA9IGdldE9yZGVyQnlJbmRleCh0aGlzLm9yZGVySW5kZXgpO1xuICAgICAgdGhpcy5iYXNlTWV0YWwgPSBvcmRlci5iYXNlTWV0YWw7XG4gICAgICB0aGlzLnJlc2V0TGF0dGljZUZvckJhc2UodGhpcy5iYXNlTWV0YWwpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiBgR3VpZGVkIE9yZGVycyBNb2RlIFx1MjAxNCAke29yZGVyLnRpdGxlfWAsIGtpbmQ6ICdjb2RleCcgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZUJhc2VNZXRhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RlICE9PSAnc2FuZGJveCcgfHwgdGhpcy5pc1N0cmlraW5nKSByZXR1cm47XG4gICAgZm9yZ2VBdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gICAgdGhpcy5iYXNlTWV0YWwgPSB0aGlzLmJhc2VNZXRhbCA9PT0gJ0N1JyA/ICdGZScgOiAnQ3UnO1xuICAgIHRoaXMucmVzZXRMYXR0aWNlRm9yQmFzZSh0aGlzLmJhc2VNZXRhbCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RJbXB1cml0eShraW5kOiBJbXB1cml0eUtpbmQsIGZyb21EcmFnID0gZmFsc2UpOiB2b2lkIHtcbiAgICBmb3JnZUF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuc2VsZWN0ZWRJbXB1cml0eSA9IGtpbmQ7XG4gICAgdGhpcy5pc0RyYWdnaW5nQXRvbSA9IGZyb21EcmFnO1xuICAgIGZvcmdlQXVkaW8ucGxheSgndG9uZ3NfcGlja3VwJywgMC41NSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckxhdHRpY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNTdHJpa2luZykgcmV0dXJuO1xuICAgIGZvcmdlQXVkaW8ucGxheSgnYXRvbV9yZW1vdmUnLCAwLjU1KTtcbiAgICB0aGlzLnJlc2V0TGF0dGljZUZvckJhc2UodGhpcy5iYXNlTWV0YWwpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN0cmlrZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU3RyaWtpbmcpIHJldHVybjtcbiAgICBmb3JnZUF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuaXNTdHJpa2luZyA9IHRydWU7XG4gICAgdGhpcy5zdHJpa2VQaGFzZSA9ICd3aW5kdXAnO1xuICAgIHRoaXMuc3RyaWtlVGltZXIgPSAwO1xuICAgIHRoaXMuc2hlYXJBbW91bnQgPSAwO1xuICAgIHRoaXMuY3JhY2tBbHBoYSA9IDA7XG4gICAgdGhpcy5zdXJnZVdhdmUgPSAtMTtcbiAgICB0aGlzLnBlbmRpbmdTdHJpa2VSZXN1bHQgPSB0aGlzLmNvbXB1dGVTdHJpa2VSZXN1bHQoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDbGFtcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYnJvd25vdXRBY3RpdmUpIHJldHVybjtcbiAgICBmb3JnZUF1ZGlvLnVubG9jaygpO1xuICAgIGZvcmdlQXVkaW8ucGxheSgnY2xhbXBfbG9jaycsIDAuNzIpO1xuICAgIHRoaXMuY2xhbXBQcm9ncmVzcyA9IE1hdGgubWluKDEwMCwgdGhpcy5jbGFtcFByb2dyZXNzICsgMjgpO1xuICAgIHRoaXMuY2xhbXBQdWxzZUFscGhhID0gMS4wO1xuXG4gICAgLy8gU25hcCBqaXR0ZXJpbmcgaW9ucyB0aWdodGVyIG9uIGVhY2ggY2xhbXAgcHVsc2VcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5sYXR0aWNlKSB7XG4gICAgICBzLmppdHRlclggKj0gMC4zNTtcbiAgICAgIHMuaml0dGVyWSAqPSAwLjM1O1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNsYW1wUHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICB0aGlzLmJyb3dub3V0QWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmJyb3dub3V0Q29vbGRvd24gPSAyMCArIE1hdGgucmFuZG9tKCkgKiA4O1xuICAgICAgdGhpcy5jbGFtcFByb2dyZXNzID0gMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNTAgKiB0aGlzLnN0cmVhaztcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmxhdHRpY2VDZW50ZXJYLCB0aGlzLmxhdHRpY2VDZW50ZXJZLCAyMCwgMHg0OGU1ZmYpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLmxhdHRpY2VDZW50ZXJYLCB0aGlzLmxhdHRpY2VDZW50ZXJZIC0gNjAsIGBDTEFNUCBMT0NLRUQhICskezUwICogdGhpcy5zdHJlYWt9YCwgJyM2ZGYyZmYnKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiAnTWFnbmV0aWMgQ2xhbXAgbG9ja2VkIHNoaWZ0aW5nIGlvbnMhIEdyaWQgcmVzdG9yZWQuJywga2luZDogJ2NvZGV4JyB9KTtcbiAgICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0UnVudGltZVN0YXRlKCk6IEdhbWVSdW50aW1lU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLnBvd2VyIC8gMjUpLFxuICAgICAgcG93ZXI6IE1hdGgucm91bmQodGhpcy5wb3dlciksXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgZm9yZ2VkQ291bnQ6IHRoaXMuZm9yZ2VkQ291bnQsXG4gICAgICBvcmRlckluZGV4OiB0aGlzLm9yZGVySW5kZXgsXG4gICAgICBiYXNlTWV0YWw6IHRoaXMuYmFzZU1ldGFsLFxuICAgICAgc2VsZWN0ZWRJbXB1cml0eTogdGhpcy5zZWxlY3RlZEltcHVyaXR5LFxuICAgICAgdW5sb2NrZWRDb2RleDogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkQ29kZXgpLFxuICAgICAgYnJvd25vdXRBY3RpdmU6IHRoaXMuYnJvd25vdXRBY3RpdmUsXG4gICAgICBjbGFtcFByb2dyZXNzOiBNYXRoLnJvdW5kKHRoaXMuY2xhbXBQcm9ncmVzcyksXG4gICAgICBtdXRlZDogZm9yZ2VBdWRpby5tdXRlZCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMucG9pbnRlclgpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucG9pbnRlclkpLFxuICAgICAgICB0b25nc0hvbGRpbmc6IHRoaXMuaXNEcmFnZ2luZ0F0b20gPyB0aGlzLnNlbGVjdGVkSW1wdXJpdHkgOiBudWxsLFxuICAgICAgfSxcbiAgICAgIGV2YWx1YXRpb246IHRoaXMuZXZhbHVhdGlvbixcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNpbVN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCBkdFNlY29uZHMpKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMuc3BhY2VLZXkgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMuc3BhY2VLZXkpKSB7XG4gICAgICAgIGlmICh0aGlzLmJyb3dub3V0QWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ2xhbXAoKTtcbiAgICAgICAgfSBlbHNlIGlmICghdGhpcy5pc1N0cmlraW5nKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyU3RyaWtlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmVudGVyS2V5ICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmVudGVyS2V5KSAmJiAhdGhpcy5pc1N0cmlraW5nKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclN0cmlrZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBwYXJhbGxheCBiYWNrZ3JvdW5kIHN3YXkgZm9sbG93aW5nIHBvaW50ZXJcbiAgICBjb25zdCB0YXJnZXRQYXJhbGxheCA9ICgodGhpcy5wb2ludGVyWCAvIHRoaXMudmlld1cpIC0gMC41KSAqIC0yODtcbiAgICB0aGlzLnBhcmFsbGF4T2Zmc2V0ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucGFyYWxsYXhPZmZzZXQsIHRhcmdldFBhcmFsbGF4LCBkdCAqIDQpO1xuICAgIHRoaXMuYmdJbWFnZS54ID0gdGhpcy52aWV3VyAvIDIgKyB0aGlzLnBhcmFsbGF4T2Zmc2V0O1xuXG4gICAgLy8gVXBkYXRlIEhhbW1lciBTdHJpa2Ugc3RhdGUgbWFjaGluZVxuICAgIGlmICh0aGlzLmlzU3RyaWtpbmcpIHtcbiAgICAgIHRoaXMudXBkYXRlU3RyaWtlKGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oYW1tZXJQcm9ncmVzcyA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmhhbW1lclByb2dyZXNzLCAwLCBkdCAqIDcpO1xuICAgICAgdGhpcy5zaGVhckFtb3VudCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnNoZWFyQW1vdW50LCAwLCBkdCAqIDQpO1xuICAgICAgdGhpcy5jcmFja0FscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5jcmFja0FscGhhIC0gZHQgKiAxLjQpO1xuICAgICAgdGhpcy5jb2lsR2xvd1JpZ2h0ID0gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgICB0aGlzLmNvaWxHbG93UmlnaHQsXG4gICAgICAgIHRoaXMuZXZhbHVhdGlvbi5jb25kdWN0aXZpdHkgLyAxMzAsXG4gICAgICAgIGR0ICogM1xuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmhhbW1lclNwcml0ZS55ID0gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgdGhpcy5oYW1tZXJSZXN0WSxcbiAgICAgIHRoaXMuaGFtbWVyU3RyaWtlWSxcbiAgICAgIHRoaXMuaGFtbWVyUHJvZ3Jlc3NcbiAgICApO1xuXG4gICAgLy8gVXBkYXRlIEJyb3dub3V0IGV2ZW50cyBpbiBPcmRlcnMgbW9kZVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubW9kZSA9PT0gJ29yZGVycycgJiYgIXRoaXMuaXNTdHJpa2luZykge1xuICAgICAgaWYgKCF0aGlzLmJyb3dub3V0QWN0aXZlKSB7XG4gICAgICAgIHRoaXMuYnJvd25vdXRDb29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuYnJvd25vdXRDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEJyb3dub3V0KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYnJvd25vdXRUaW1lTGVmdCAtPSBkdDtcbiAgICAgICAgdGhpcy5jbGFtcFByb2dyZXNzID0gTWF0aC5tYXgoMCwgdGhpcy5jbGFtcFByb2dyZXNzIC0gZHQgKiA3LjUpO1xuICAgICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5sYXR0aWNlKSB7XG4gICAgICAgICAgcy5qaXR0ZXJYID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjIgKyBzLmNvbCAqIDEuNyArIHMucm93KSAqIDcuNTtcbiAgICAgICAgICBzLmppdHRlclkgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAxOSArIHMucm93ICogMi4xICsgcy5jb2wpICogNS4wO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLmJyb3dub3V0VGltZUxlZnQgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZmFpbEJyb3dub3V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKCF0aGlzLmJyb3dub3V0QWN0aXZlKSB7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5sYXR0aWNlKSB7XG4gICAgICAgIHMuaml0dGVyWCA9IFBoYXNlci5NYXRoLkxpbmVhcihzLmppdHRlclgsIDAsIGR0ICogMTApO1xuICAgICAgICBzLmppdHRlclkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocy5qaXR0ZXJZLCAwLCBkdCAqIDEwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEaW0gb3ZlcmxheSBkdXJpbmcgYnJvd25vdXRcbiAgICBjb25zdCB0YXJnZXREaW0gPSB0aGlzLmJyb3dub3V0QWN0aXZlID8gMC4zNiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDE2KSAqIDAuMDggOiAwO1xuICAgIHRoaXMuZGltT3ZlcmxheUFscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuZGltT3ZlcmxheUFscGhhLCB0YXJnZXREaW0sIGR0ICogOCk7XG4gICAgdGhpcy5kaW1SZWN0LnNldEZpbGxTdHlsZSgweDA2MGQxOCwgdGhpcy5kaW1PdmVybGF5QWxwaGEpO1xuXG4gICAgLy8gRGVjYXkgdmlzdWFsIHB1bHNlc1xuICAgIHRoaXMuY2xhbXBQdWxzZUFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5jbGFtcFB1bHNlQWxwaGEgLSBkdCAqIDIuOCk7XG4gICAgdGhpcy5zcGFya0ZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLnNwYXJrRmxhc2hBbHBoYSAtIGR0ICogMi42KTtcblxuICAgIC8vIFVwZGF0ZSBFbGVjdHJvbnNcbiAgICBjb25zdCBzcGVlZEZhY3RvciA9XG4gICAgICAodGhpcy5ldmFsdWF0aW9uLmNvbmR1Y3Rpdml0eSAvIDg1KSAqXG4gICAgICAodGhpcy5icm93bm91dEFjdGl2ZSA/IDAuMzIgOiAxLjApICpcbiAgICAgICh0aGlzLnN0cmlrZVBoYXNlID09PSAnc3VyZ2UnID8gMi4xIDogMS4wKTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbGVjdHJvbnMpIHtcbiAgICAgIGUueCArPSBlLnZ4ICogc3BlZWRGYWN0b3IgKiBkdDtcbiAgICAgIGlmIChlLnggPiAxLjA1KSB7XG4gICAgICAgIGUueCA9IC0wLjA1O1xuICAgICAgICBlLnkgPSAwLjA4ICsgTWF0aC5yYW5kb20oKSAqIDAuODQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFNwYXJrc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHNwLmxpZmUgLT0gZHQ7XG4gICAgICBzcC54ICs9IHNwLnZ4ICogZHQ7XG4gICAgICBzcC55ICs9IHNwLnZ5ICogZHQ7XG4gICAgICBzcC52eSArPSA0NjAgKiBkdDtcbiAgICAgIGlmIChzcC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBGbG9hdGluZyBMYWJlbHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ0xhYmVscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZmwgPSB0aGlzLmZsb2F0aW5nTGFiZWxzW2ldO1xuICAgICAgZmwubGlmZSAtPSBkdDtcbiAgICAgIGZsLnkgKz0gZmwudnkgKiBkdDtcbiAgICAgIGZsLnRleHQuc2V0UG9zaXRpb24oZmwueCwgZmwueSk7XG4gICAgICBmbC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIGZsLmxpZmUgLyBmbC5tYXhMaWZlKSk7XG4gICAgICBpZiAoZmwubGlmZSA8PSAwKSB7XG4gICAgICAgIGZsLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nTGFiZWxzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgYWxsIGR5bmFtaWMgbGF5ZXJzXG4gICAgdGhpcy5kcmF3RnVybmFjZUdsb3coKTtcbiAgICB0aGlzLmRyYXdMYXR0aWNlQW5kQXRvbXMoKTtcbiAgICB0aGlzLmRyYXdFbGVjdHJvblNlYSgpO1xuICAgIHRoaXMuZHJhd0Z4KCk7XG4gICAgdGhpcy5kcmF3VG9uZ3MoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltU3RlcChkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgLy8gLS0tIFN0cmlrZSBTZXF1ZW5jZSAtLS1cblxuICBwcml2YXRlIGNvbXB1dGVTdHJpa2VSZXN1bHQoKTogU3RyaWtlUmVzdWx0IHtcbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVMYXR0aWNlKHRoaXMuYmFzZU1ldGFsLCB0aGlzLmxhdHRpY2UpO1xuICAgIHRoaXMuZXZhbHVhdGlvbiA9IGV2YWxSZXM7XG5cbiAgICBsZXQgcGFzc2VkID0gdHJ1ZTtcbiAgICBsZXQgcmVhc29uID0gJ0FsbG95IHN1cnZpdmVkIGhhbW1lciBpbXBhY3QgJiBjb25kdWN0ZWQgY2xlYW5seSEnO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ29yZGVycycpIHtcbiAgICAgIGNvbnN0IG9yZGVyID0gZ2V0T3JkZXJCeUluZGV4KHRoaXMub3JkZXJJbmRleCk7XG4gICAgICBpZiAoZXZhbFJlcy5pc0JyaXR0bGVGYWlsKSB7XG4gICAgICAgIHBhc3NlZCA9IGZhbHNlO1xuICAgICAgICByZWFzb24gPSAnQWxsb3kgc2hhdHRlcmVkISBUb28gbWFueSBpbnRlcnN0aXRpYWwvbGFyZ2UgaW1wdXJpdGllcyBtYWRlIGl0IGJyaXR0bGUuJztcbiAgICAgIH0gZWxzZSBpZiAoZXZhbFJlcy5zdHJlbmd0aCA8IG9yZGVyLm1pblN0cmVuZ3RoKSB7XG4gICAgICAgIHBhc3NlZCA9IGZhbHNlO1xuICAgICAgICByZWFzb24gPSBgU2xpcCBwbGFuZXMgc2hlYXJlZCEgU3RyZW5ndGggJHtldmFsUmVzLnN0cmVuZ3RofSUgPCAke29yZGVyLm1pblN0cmVuZ3RofSUuIEFkZCBsb2NrIGF0b21zIWA7XG4gICAgICB9IGVsc2UgaWYgKGV2YWxSZXMuY29uZHVjdGl2aXR5IDwgb3JkZXIubWluQ29uZHVjdGl2aXR5KSB7XG4gICAgICAgIHBhc3NlZCA9IGZhbHNlO1xuICAgICAgICByZWFzb24gPSBgRWxlY3Ryb24gc2VhIGRpc3J1cHRlZCEgQ29uZHVjdGl2aXR5ICR7ZXZhbFJlcy5jb25kdWN0aXZpdHl9JSA8ICR7b3JkZXIubWluQ29uZHVjdGl2aXR5fSUuYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGFsbG95TmFtZSA9IGV2YWxSZXMuaWRlbnRpZmllZEFsbG95ID8gZXZhbFJlcy5pZGVudGlmaWVkQWxsb3kubmFtZSA6ICdDdXN0b20gQWxsb3knO1xuICAgICAgICByZWFzb24gPSBgJHthbGxveU5hbWV9IGZvcmdlZCEgUmVzaXN0ZWQgaW1wYWN0IHdpdGggJHtldmFsUmVzLmNvbmR1Y3Rpdml0eX0lIGNvbmR1Y3Rpdml0eS5gO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTYW5kYm94IG1vZGU6IHN1Y2NlZWRzIGlmIG5vdCBicml0dGxlIGFuZCBjb25kdWN0aXZpdHkgPj0gMzUlXG4gICAgICBpZiAoZXZhbFJlcy5pc0JyaXR0bGVGYWlsKSB7XG4gICAgICAgIHBhc3NlZCA9IGZhbHNlO1xuICAgICAgICByZWFzb24gPSAnQnJpdHRsZSBmcmFjdHVyZSEgVG9vIG1hbnkgY3Jvd2RpbmcgYXRvbXMgY3JhY2tlZCB0aGUgY3J5c3RhbCBsYXR0aWNlLic7XG4gICAgICB9IGVsc2UgaWYgKGV2YWxSZXMuY29uZHVjdGl2aXR5IDwgMzUpIHtcbiAgICAgICAgcGFzc2VkID0gZmFsc2U7XG4gICAgICAgIHJlYXNvbiA9ICdFbGVjdHJvbiBzZWEgc3RhbGxlZCEgVG9vIG11Y2ggc2NhdHRlcmluZyBkaXNydXB0ZWQgY3VycmVudCBmbG93Lic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBhbGxveU5hbWUgPSBldmFsUmVzLmlkZW50aWZpZWRBbGxveSA/IGV2YWxSZXMuaWRlbnRpZmllZEFsbG95Lm5hbWUgOiAnQ3VzdG9tIEFsbG95JztcbiAgICAgICAgcmVhc29uID0gYCR7YWxsb3lOYW1lfSB0ZXN0ZWQ6IFN0cmVuZ3RoICR7ZXZhbFJlcy5zdHJlbmd0aH0lLCBDb25kdWN0aXZpdHkgJHtldmFsUmVzLmNvbmR1Y3Rpdml0eX0lLmA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IG5ld2x5VW5sb2NrZWRBbGxveTogQWxsb3lFbnRyeSB8IG51bGwgPSBudWxsO1xuICAgIGlmIChwYXNzZWQgJiYgZXZhbFJlcy5pZGVudGlmaWVkQWxsb3kgJiYgIXRoaXMudW5sb2NrZWRDb2RleC5oYXMoZXZhbFJlcy5pZGVudGlmaWVkQWxsb3kuaWQpKSB7XG4gICAgICBuZXdseVVubG9ja2VkQWxsb3kgPSBldmFsUmVzLmlkZW50aWZpZWRBbGxveTtcbiAgICB9XG5cbiAgICBjb25zdCByZXB1dGF0aW9uRGVsdGEgPVxuICAgICAgcGFzc2VkICYmIHRoaXMubW9kZSA9PT0gJ29yZGVycydcbiAgICAgICAgPyBNYXRoLnJvdW5kKCgxMjAgKyBldmFsUmVzLnN0cmVuZ3RoICsgZXZhbFJlcy5jb25kdWN0aXZpdHkpICogdGhpcy5zdHJlYWspXG4gICAgICAgIDogcGFzc2VkXG4gICAgICAgID8gNTBcbiAgICAgICAgOiAwO1xuICAgIGNvbnN0IHBvd2VyRGVsdGEgPSBwYXNzZWQgPyAodGhpcy5tb2RlID09PSAnb3JkZXJzJyA/IDEwIDogMCkgOiB0aGlzLm1vZGUgPT09ICdvcmRlcnMnID8gLTI1IDogMDtcblxuICAgIHJldHVybiB7XG4gICAgICBwYXNzZWQsXG4gICAgICByZWFzb24sXG4gICAgICBldmFsdWF0aW9uOiBldmFsUmVzLFxuICAgICAgcmVwdXRhdGlvbkRlbHRhLFxuICAgICAgcG93ZXJEZWx0YSxcbiAgICAgIG5ld2x5VW5sb2NrZWRBbGxveSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdHJpa2UoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RyaWtlVGltZXIgKz0gZHQ7XG4gICAgY29uc3QgcmVzID0gdGhpcy5wZW5kaW5nU3RyaWtlUmVzdWx0O1xuICAgIGlmICghcmVzKSB7XG4gICAgICB0aGlzLmlzU3RyaWtpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RyaWtlUGhhc2UgPSAnaWRsZSc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RyaWtlUGhhc2UgPT09ICd3aW5kdXAnKSB7XG4gICAgICB0aGlzLmhhbW1lclByb2dyZXNzID0gLTAuMjIgKiBNYXRoLm1pbigxLCB0aGlzLnN0cmlrZVRpbWVyIC8gMC4yMik7XG4gICAgICBpZiAodGhpcy5zdHJpa2VUaW1lciA+PSAwLjIyKSB7XG4gICAgICAgIHRoaXMuc3RyaWtlUGhhc2UgPSAnc2xhbSc7XG4gICAgICAgIHRoaXMuc3RyaWtlVGltZXIgPSAwO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zdHJpa2VQaGFzZSA9PT0gJ3NsYW0nKSB7XG4gICAgICBjb25zdCBwID0gTWF0aC5taW4oMSwgdGhpcy5zdHJpa2VUaW1lciAvIDAuMTIpO1xuICAgICAgdGhpcy5oYW1tZXJQcm9ncmVzcyA9IFBoYXNlci5NYXRoLkxpbmVhcigtMC4yMiwgMS4wLCBwICogcCk7XG4gICAgICBpZiAocCA+PSAxKSB7XG4gICAgICAgIC8vIElNUEFDVCFcbiAgICAgICAgZm9yZ2VBdWRpby5wbGF5KCdoYW1tZXJfY2xhbmcnLCAwLjg1LCAwLjAzKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAxMSk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5sYXR0aWNlQ2VudGVyWCwgdGhpcy5sYXR0aWNlQ2VudGVyWSAtIHRoaXMubGF0dGljZUggKiAwLjM1LCAzMCwgMHhmZmE2NDApO1xuICAgICAgICBpZiAocmVzLmV2YWx1YXRpb24uaXNCcml0dGxlRmFpbCkge1xuICAgICAgICAgIHRoaXMuY3JhY2tBbHBoYSA9IDEuMDtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMubGF0dGljZUNlbnRlclgsIHRoaXMubGF0dGljZUNlbnRlclksIDI0LCAweGZmNGQ0ZCk7XG4gICAgICAgIH0gZWxzZSBpZiAocmVzLmV2YWx1YXRpb24uc3RyZW5ndGggPCA1NSkge1xuICAgICAgICAgIC8vIFZpc2libGUgc2xpcCBwbGFuZSBzaGVhciBmb3IgbWFsbGVhYmxlIHB1cmUgbWV0YWxzIC8gd2VhayBsYXR0aWNlc1xuICAgICAgICAgIHRoaXMuc2hlYXJBbW91bnQgPSAoMSAtIHJlcy5ldmFsdWF0aW9uLnNsaXBMb2NrUmF0aW8pICogMzQ7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zdHJpa2VQaGFzZSA9ICdzdXJnZSc7XG4gICAgICAgIHRoaXMuc3RyaWtlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnN1cmdlV2F2ZSA9IDA7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0cmlrZVBoYXNlID09PSAnc3VyZ2UnKSB7XG4gICAgICB0aGlzLmhhbW1lclByb2dyZXNzID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuaGFtbWVyUHJvZ3Jlc3MsIDAuMCwgZHQgKiA2KTtcbiAgICAgIHRoaXMuc3VyZ2VXYXZlID0gTWF0aC5taW4oMSwgdGhpcy5zdHJpa2VUaW1lciAvIDAuNTgpO1xuICAgICAgaWYgKHRoaXMuc3VyZ2VXYXZlID49IDEpIHtcbiAgICAgICAgdGhpcy5yZXNvbHZlU3RyaWtlKHJlcyk7XG4gICAgICAgIHRoaXMuc3RyaWtlUGhhc2UgPSAncmVjb3Zlcic7XG4gICAgICAgIHRoaXMuc3RyaWtlVGltZXIgPSAwO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zdHJpa2VQaGFzZSA9PT0gJ3JlY292ZXInKSB7XG4gICAgICB0aGlzLmhhbW1lclByb2dyZXNzID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuaGFtbWVyUHJvZ3Jlc3MsIDAsIGR0ICogNyk7XG4gICAgICBpZiAodGhpcy5zdHJpa2VUaW1lciA+PSAwLjY1KSB7XG4gICAgICAgIHRoaXMuaXNTdHJpa2luZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN0cmlrZVBoYXNlID0gJ2lkbGUnO1xuICAgICAgICB0aGlzLnN1cmdlV2F2ZSA9IC0xO1xuICAgICAgICB0aGlzLnBlbmRpbmdTdHJpa2VSZXN1bHQgPSBudWxsO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiByZXMucGFzc2VkICYmIHRoaXMubW9kZSA9PT0gJ29yZGVycycpIHtcbiAgICAgICAgICB0aGlzLm9yZGVySW5kZXgrKztcbiAgICAgICAgICBjb25zdCBuZXh0T3JkZXIgPSBnZXRPcmRlckJ5SW5kZXgodGhpcy5vcmRlckluZGV4KTtcbiAgICAgICAgICB0aGlzLmJhc2VNZXRhbCA9IG5leHRPcmRlci5iYXNlTWV0YWw7XG4gICAgICAgICAgdGhpcy5yZXNldExhdHRpY2VGb3JCYXNlKHRoaXMuYmFzZU1ldGFsKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZVN0cmlrZShyZXM6IFN0cmlrZVJlc3VsdCk6IHZvaWQge1xuICAgIGlmIChyZXMucGFzc2VkKSB7XG4gICAgICBmb3JnZUF1ZGlvLnBsYXkoJ2NpcmN1aXRfc3VjY2VzcycsIDAuNzgpO1xuICAgICAgdGhpcy5jb2lsR2xvd1JpZ2h0ID0gMS4yO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnJpZ2h0Q29pbFRpcC54LCB0aGlzLnJpZ2h0Q29pbFRpcC55LCAyNiwgMHg0OGU1ZmYpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnJpZ2h0Q29pbFRpcC54LCB0aGlzLnJpZ2h0Q29pbFRpcC55LCAxNCwgMHhmZmQxNjYpO1xuICAgICAgdGhpcy5mb3JnZWRDb3VudCsrO1xuICAgICAgdGhpcy5zY29yZSArPSByZXMucmVwdXRhdGlvbkRlbHRhO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAnb3JkZXJzJykge1xuICAgICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICAgICAgdGhpcy5wb3dlciA9IE1hdGgubWluKDEwMCwgdGhpcy5wb3dlciArIHJlcy5wb3dlckRlbHRhKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMubGF0dGljZUNlbnRlclgsXG4gICAgICAgIHRoaXMubGF0dGljZUNlbnRlclkgLSA3NSxcbiAgICAgICAgYCske3Jlcy5yZXB1dGF0aW9uRGVsdGF9IFJFUCFgLFxuICAgICAgICAnIzRiZTM4YSdcbiAgICAgICk7XG5cbiAgICAgIGlmIChyZXMubmV3bHlVbmxvY2tlZEFsbG95KSB7XG4gICAgICAgIHRoaXMudW5sb2NrZWRDb2RleC5hZGQocmVzLm5ld2x5VW5sb2NrZWRBbGxveS5pZCk7XG4gICAgICAgIGZvcmdlQXVkaW8ucGxheSgnY29kZXhfdW5sb2NrJywgMC44KTtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgdGV4dDogYENPREVYIFVOTE9DS0VEOiAke3Jlcy5uZXdseVVubG9ja2VkQWxsb3kubmFtZX0hICgke3Jlcy5yZWFzb259KWAsXG4gICAgICAgICAga2luZDogJ2NvZGV4JyxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogcmVzLnJlYXNvbiwga2luZDogJ3N1Y2Nlc3MnIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBmb3JnZUF1ZGlvLnBsYXkoJ3NwYXJrX2ZhaWwnLCAwLjgyKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMTUpO1xuICAgICAgdGhpcy5zcGFya0ZsYXNoQWxwaGEgPSAwLjk1O1xuICAgICAgdGhpcy5jb2lsR2xvd1JpZ2h0ID0gMC4wNTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5sYXR0aWNlQ2VudGVyWCwgdGhpcy5sYXR0aWNlQ2VudGVyWSwgMzQsIDB4NWNlZWZmKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5sYXR0aWNlQ2VudGVyWCwgdGhpcy5sYXR0aWNlQ2VudGVyWSwgMjIsIDB4ZmY1YTM2KTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdvcmRlcnMnKSB7XG4gICAgICAgIHRoaXMuc3RyZWFrID0gMTtcbiAgICAgICAgdGhpcy5wb3dlciA9IE1hdGgubWF4KDAsIHRoaXMucG93ZXIgKyByZXMucG93ZXJEZWx0YSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICB0aGlzLmxhdHRpY2VDZW50ZXJYLFxuICAgICAgICB0aGlzLmxhdHRpY2VDZW50ZXJZIC0gNzUsXG4gICAgICAgIHRoaXMubW9kZSA9PT0gJ29yZGVycycgPyAnU1BBUksgRkFJTCEgLTI1JSBQV1InIDogJ0FMTE9ZIEZBSUxFRCEnLFxuICAgICAgICAnI2ZmNmI2YidcbiAgICAgICk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogcmVzLnJlYXNvbiwga2luZDogJ2ZhaWwnIH0pO1xuXG4gICAgICBpZiAodGhpcy5tb2RlID09PSAnb3JkZXJzJyAmJiB0aGlzLnBvd2VyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmJyb3dub3V0QWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJyb3dub3V0KCk6IHZvaWQge1xuICAgIHRoaXMuYnJvd25vdXRBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuYnJvd25vdXRUaW1lTGVmdCA9IDYuMDtcbiAgICB0aGlzLmNsYW1wUHJvZ3Jlc3MgPSAxMjtcbiAgICBmb3JnZUF1ZGlvLnBsYXkoJ2Jyb3dub3V0X3dhcm4nLCAwLjcyKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmYWlsQnJvd25vdXQoKTogdm9pZCB7XG4gICAgdGhpcy5icm93bm91dEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYnJvd25vdXRDb29sZG93biA9IDIxICsgTWF0aC5yYW5kb20oKSAqIDY7XG4gICAgdGhpcy5jbGFtcFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNwYXJrRmxhc2hBbHBoYSA9IDAuNzU7XG4gICAgZm9yZ2VBdWRpby5wbGF5KCdzcGFya19mYWlsJywgMC43KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDEpO1xuICAgIHRoaXMucG93ZXIgPSBNYXRoLm1heCgwLCB0aGlzLnBvd2VyIC0gMTIpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXR0aWNlQ2VudGVyWCwgdGhpcy5sYXR0aWNlQ2VudGVyWSAtIDYwLCAnQlJPV05PVVQgU1VSR0UhIC0xMiUgUFdSJywgJyNmZjdiNTQnKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ0dyaWQgZGlwIHJhdHRsZWQgdGhlIGxhdHRpY2UhIFRhcCBDTEFNUCBxdWlja2x5IG5leHQgdGltZS4nLCBraW5kOiAnZmFpbCcgfSk7XG4gICAgaWYgKHRoaXMucG93ZXIgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLy8gLS0tIExhdHRpY2UgUGxhY2VtZW50ICYgUG9pbnRlciBMb2dpYyAtLS1cblxuICBwcml2YXRlIHJlc2V0TGF0dGljZUZvckJhc2UoYmFzZTogQmFzZU1ldGFsKTogdm9pZCB7XG4gICAgdGhpcy5sYXR0aWNlID0gY3JlYXRlSW5pdGlhbExhdHRpY2UoYmFzZSk7XG4gICAgdGhpcy5ldmFsdWF0aW9uID0gZXZhbHVhdGVMYXR0aWNlKGJhc2UsIHRoaXMubGF0dGljZSk7XG4gICAgdGhpcy5yZWJ1aWxkQXRvbUxhYmVscygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQXRvbUxhYmVscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHR4dCBvZiB0aGlzLmF0b21MYWJlbHMudmFsdWVzKCkpIHtcbiAgICAgIHR4dC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuYXRvbUxhYmVscy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBzaXRlIG9mIHRoaXMubGF0dGljZSkge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgc2l0ZS5hdG9tID8/ICcrJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IHNpdGUuc2l0ZVR5cGUgPT09ICdpbnRlcnN0aXRpYWwnID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzE4MTIwZScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg5KTtcbiAgICAgIHRoaXMuYXRvbUxhYmVscy5zZXQoc2l0ZS5pZCwgdHh0KTtcbiAgICB9XG4gICAgdGhpcy5zeW5jQXRvbUxhYmVscygpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTaXRlV29ybGRQb3Moc2l0ZTogTGF0dGljZVNpdGUpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmxhdHRpY2VDZW50ZXJYIC0gdGhpcy5sYXR0aWNlVyAqIDAuNTtcbiAgICBjb25zdCB0b3AgPSB0aGlzLmxhdHRpY2VDZW50ZXJZIC0gdGhpcy5sYXR0aWNlSCAqIDAuNTtcbiAgICBjb25zdCBjb2xTdGVwID0gdGhpcy5sYXR0aWNlVyAvIDU7XG4gICAgY29uc3Qgcm93U3RlcCA9IHRoaXMubGF0dGljZUggLyAzO1xuXG4gICAgLy8gU2xpcC1wbGFuZSBzaGVhciBzaGlmdHMgdG9wIHJvdyByaWdodCBhbmQgYm90dG9tIHJvdyBzbGlnaHRseSBsZWZ0XG4gICAgY29uc3Qgc2hlYXJSb3dPZmZzZXQgPVxuICAgICAgc2l0ZS5zaXRlVHlwZSA9PT0gJ3N1YnN0aXR1dGlvbmFsJ1xuICAgICAgICA/IHNpdGUucm93ID09PSAwXG4gICAgICAgICAgPyB0aGlzLnNoZWFyQW1vdW50XG4gICAgICAgICAgOiBzaXRlLnJvdyA9PT0gMVxuICAgICAgICAgID8gdGhpcy5zaGVhckFtb3VudCAqIDAuNDJcbiAgICAgICAgICA6IDBcbiAgICAgICAgOiBzaXRlLnJvdyA9PT0gMFxuICAgICAgICA/IHRoaXMuc2hlYXJBbW91bnQgKiAwLjdcbiAgICAgICAgOiB0aGlzLnNoZWFyQW1vdW50ICogMC4yO1xuXG4gICAgaWYgKHNpdGUuc2l0ZVR5cGUgPT09ICdzdWJzdGl0dXRpb25hbCcpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGxlZnQgKyBjb2xTdGVwICogKHNpdGUuY29sICsgMC41KSArIHNoZWFyUm93T2Zmc2V0ICsgc2l0ZS5qaXR0ZXJYLFxuICAgICAgICB5OiB0b3AgKyByb3dTdGVwICogKHNpdGUucm93ICsgMC41KSArIHNpdGUuaml0dGVyWSxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGxlZnQgKyBjb2xTdGVwICogKHNpdGUuY29sICsgMS4wKSArIHNoZWFyUm93T2Zmc2V0ICsgc2l0ZS5qaXR0ZXJYLFxuICAgICAgICB5OiB0b3AgKyByb3dTdGVwICogKHNpdGUucm93ICsgMS4wKSArIHNpdGUuaml0dGVyWSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQXRvbUxhYmVscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNpdGUgb2YgdGhpcy5sYXR0aWNlKSB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmF0b21MYWJlbHMuZ2V0KHNpdGUuaWQpO1xuICAgICAgaWYgKCF0eHQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRTaXRlV29ybGRQb3Moc2l0ZSk7XG4gICAgICB0eHQuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIGlmIChzaXRlLmF0b20pIHtcbiAgICAgICAgY29uc3QgZGVmID0gQVRPTVNbc2l0ZS5hdG9tXTtcbiAgICAgICAgdHh0LnNldFRleHQoZGVmLnN5bWJvbCk7XG4gICAgICAgIHR4dC5zZXRDb2xvcihkZWYudGV4dEhleCk7XG4gICAgICAgIHR4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZENsb3Nlc3RTaXRlKHg6IG51bWJlciwgeTogbnVtYmVyLCBraW5kOiBJbXB1cml0eUtpbmQgfCAnYW55Jyk6IExhdHRpY2VTaXRlIHwgbnVsbCB7XG4gICAgY29uc3QgZGVzaXJlZFR5cGUgPSBraW5kID09PSAnYW55JyA/IG51bGwgOiBBVE9NU1traW5kXS5zaXRlVHlwZTtcbiAgICBsZXQgYmVzdDogTGF0dGljZVNpdGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSAzNDtcblxuICAgIGZvciAoY29uc3Qgc2l0ZSBvZiB0aGlzLmxhdHRpY2UpIHtcbiAgICAgIGlmIChkZXNpcmVkVHlwZSAmJiBzaXRlLnNpdGVUeXBlICE9PSBkZXNpcmVkVHlwZSkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNpdGVXb3JsZFBvcyhzaXRlKTtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHBvcy54LCBwb3MueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IHNpdGU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgdGhpcy5wb2ludGVyWCA9IHBvaW50ZXIueDtcbiAgICB0aGlzLnBvaW50ZXJZID0gcG9pbnRlci55O1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzU3RyaWtpbmcpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZmluZENsb3Nlc3RTaXRlKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLnNlbGVjdGVkSW1wdXJpdHkpO1xuICAgICAgdGhpcy5ob3ZlcmVkU2l0ZUlkID0gdGFyZ2V0ID8gdGFyZ2V0LmlkIDogbnVsbDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ob3ZlcmVkU2l0ZUlkID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlckRvd24ocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBmb3JnZUF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMucG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgdGhpcy5wb2ludGVyWSA9IHBvaW50ZXIueTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU3RyaWtpbmcpIHJldHVybjtcblxuICAgIC8vIFJpZ2h0IGNsaWNrIHJlbW92ZXMgYW4gaW1wdXJpdHkgYXRvbVxuICAgIGlmIChwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpKSB7XG4gICAgICBjb25zdCBhbnlTaXRlID0gdGhpcy5maW5kQ2xvc2VzdFNpdGUocG9pbnRlci54LCBwb2ludGVyLnksICdhbnknKTtcbiAgICAgIGlmIChhbnlTaXRlKSB0aGlzLnJlbW92ZUltcHVyaXR5RnJvbVNpdGUoYW55U2l0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2l0ZSA9IHRoaXMuZmluZENsb3Nlc3RTaXRlKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLnNlbGVjdGVkSW1wdXJpdHkpO1xuICAgIGlmIChzaXRlKSB7XG4gICAgICB0aGlzLnRvZ2dsZVNpdGVBdG9tKHNpdGUsIHRoaXMuc2VsZWN0ZWRJbXB1cml0eSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEFsbG93IHRhcHBpbmcgYW4gb2NjdXBpZWQgaW1wdXJpdHkgb2YgYW5vdGhlciB0eXBlIHRvIHJlbW92ZSBpdFxuICAgICAgY29uc3QgYW55U2l0ZSA9IHRoaXMuZmluZENsb3Nlc3RTaXRlKHBvaW50ZXIueCwgcG9pbnRlci55LCAnYW55Jyk7XG4gICAgICBpZiAoYW55U2l0ZSAmJiBhbnlTaXRlLmF0b20gJiYgYW55U2l0ZS5hdG9tICE9PSB0aGlzLmJhc2VNZXRhbCkge1xuICAgICAgICB0aGlzLnJlbW92ZUltcHVyaXR5RnJvbVNpdGUoYW55U2l0ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdBdG9tICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNTdHJpa2luZykge1xuICAgICAgY29uc3Qgc2l0ZSA9IHRoaXMuZmluZENsb3Nlc3RTaXRlKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLnNlbGVjdGVkSW1wdXJpdHkpO1xuICAgICAgaWYgKHNpdGUpIHtcbiAgICAgICAgdGhpcy50b2dnbGVTaXRlQXRvbShzaXRlLCB0aGlzLnNlbGVjdGVkSW1wdXJpdHksIHRydWUpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmlzRHJhZ2dpbmdBdG9tID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlU2l0ZUF0b20oc2l0ZTogTGF0dGljZVNpdGUsIGtpbmQ6IEltcHVyaXR5S2luZCwgZm9yY2VQbGFjZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKHNpdGUuc2l0ZVR5cGUgPT09ICdzdWJzdGl0dXRpb25hbCcpIHtcbiAgICAgIGlmICghZm9yY2VQbGFjZSAmJiBzaXRlLmF0b20gPT09IGtpbmQpIHtcbiAgICAgICAgc2l0ZS5hdG9tID0gdGhpcy5iYXNlTWV0YWw7XG4gICAgICAgIGZvcmdlQXVkaW8ucGxheSgnYXRvbV9yZW1vdmUnLCAwLjU1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNpdGUuYXRvbSA9IGtpbmQ7XG4gICAgICAgIGZvcmdlQXVkaW8ucGxheSgnYXRvbV9wbGFjZScsIDAuNjUpO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNpdGVXb3JsZFBvcyhzaXRlKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhwb3MueCwgcG9zLnksIDgsIEFUT01TW2tpbmRdLnJpbUhleCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICghZm9yY2VQbGFjZSAmJiBzaXRlLmF0b20gPT09IGtpbmQpIHtcbiAgICAgICAgc2l0ZS5hdG9tID0gbnVsbDtcbiAgICAgICAgZm9yZ2VBdWRpby5wbGF5KCdhdG9tX3JlbW92ZScsIDAuNTUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2l0ZS5hdG9tID0ga2luZDtcbiAgICAgICAgZm9yZ2VBdWRpby5wbGF5KCdhdG9tX3BsYWNlJywgMC42NSk7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2l0ZVdvcmxkUG9zKHNpdGUpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKHBvcy54LCBwb3MueSwgMTAsIDB4ZmZhZDVjKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5ldmFsdWF0aW9uID0gZXZhbHVhdGVMYXR0aWNlKHRoaXMuYmFzZU1ldGFsLCB0aGlzLmxhdHRpY2UpO1xuICAgIHRoaXMuc3luY0F0b21MYWJlbHMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVJbXB1cml0eUZyb21TaXRlKHNpdGU6IExhdHRpY2VTaXRlKTogdm9pZCB7XG4gICAgaWYgKHNpdGUuc2l0ZVR5cGUgPT09ICdzdWJzdGl0dXRpb25hbCcgJiYgc2l0ZS5hdG9tICE9PSB0aGlzLmJhc2VNZXRhbCkge1xuICAgICAgc2l0ZS5hdG9tID0gdGhpcy5iYXNlTWV0YWw7XG4gICAgICBmb3JnZUF1ZGlvLnBsYXkoJ2F0b21fcmVtb3ZlJywgMC41NSk7XG4gICAgfSBlbHNlIGlmIChzaXRlLnNpdGVUeXBlID09PSAnaW50ZXJzdGl0aWFsJyAmJiBzaXRlLmF0b20gIT09IG51bGwpIHtcbiAgICAgIHNpdGUuYXRvbSA9IG51bGw7XG4gICAgICBmb3JnZUF1ZGlvLnBsYXkoJ2F0b21fcmVtb3ZlJywgMC41NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5ldmFsdWF0aW9uID0gZXZhbHVhdGVMYXR0aWNlKHRoaXMuYmFzZU1ldGFsLCB0aGlzLmxhdHRpY2UpO1xuICAgIHRoaXMuc3luY0F0b21MYWJlbHMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLy8gLS0tIFJlbmRlcmluZyBIZWxwZXJzIC0tLVxuXG4gIHByaXZhdGUgZHJhd0Z1cm5hY2VHbG93KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ1cm5hY2VHbG93R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBiYXNlUiA9IE1hdGgubWluKHRoaXMudmlld1csIHRoaXMudmlld0gpICogMC40ODtcbiAgICBjb25zdCBwdWxzZSA9IDAuMDQ1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi40KSAqIDAuMDE1O1xuICAgIGcuZmlsbFN0eWxlKDB4ZmY4NDJiLCBwdWxzZSAqIDAuNTUpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41MiwgYmFzZVIpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmY4NDJiLCBwdWxzZSAqIDAuNzUpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41MiwgYmFzZVIgKiAwLjY4KTtcbiAgICBnLmZpbGxTdHlsZSgweGZmYTQ0YSwgcHVsc2UpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41MiwgYmFzZVIgKiAwLjM4KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xhdHRpY2VBbmRBdG9tcygpOiB2b2lkIHtcbiAgICBjb25zdCBiZyA9IHRoaXMubGF0dGljZUJnR2Z4O1xuICAgIGNvbnN0IGFnID0gdGhpcy5hdG9tR2Z4O1xuICAgIGJnLmNsZWFyKCk7XG4gICAgYWcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmxhdHRpY2VDZW50ZXJYIC0gdGhpcy5sYXR0aWNlVyAqIDAuNSAtIDEyO1xuICAgIGNvbnN0IHRvcCA9IHRoaXMubGF0dGljZUNlbnRlclkgLSB0aGlzLmxhdHRpY2VIICogMC41IC0gMTA7XG4gICAgY29uc3QgYm94VyA9IHRoaXMubGF0dGljZVcgKyAyNDtcbiAgICBjb25zdCBib3hIID0gdGhpcy5sYXR0aWNlSCArIDIwO1xuXG4gICAgLy8gTWFnbmV0aWMgY29udGFpbm1lbnQgY2hhbWJlciBiYWNraW5nIGJlaGluZCB0aGUgY3J5c3RhbCBsYXR0aWNlXG4gICAgYmcuZmlsbFN0eWxlKDB4MGMxMTE4LCAwLjc4KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QobGVmdCwgdG9wLCBib3hXLCBib3hILCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDIsIHRoaXMuYnJvd25vdXRBY3RpdmUgPyAweDQ4ZTVmZiA6IDB4ZDk3YTNhLCAwLjg1KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0LCB0b3AsIGJveFcsIGJveEgsIDEwKTtcblxuICAgIC8vIFN1YnRsZSBzbGlwLXBsYW5lIGRhc2hlZCBsaW5lcyBiZXR3ZWVuIGNhdGlvbiByb3dzXG4gICAgY29uc3Qgcm93U3RlcCA9IHRoaXMubGF0dGljZUggLyAzO1xuICAgIGJnLmxpbmVTdHlsZSgxLCAweDQ4ZTVmZiwgMC4yMik7XG4gICAgZm9yIChsZXQgciA9IDE7IHIgPD0gMjsgcisrKSB7XG4gICAgICBjb25zdCBweSA9IHRoaXMubGF0dGljZUNlbnRlclkgLSB0aGlzLmxhdHRpY2VIICogMC41ICsgcm93U3RlcCAqIHI7XG4gICAgICBiZy5iZWdpblBhdGgoKTtcbiAgICAgIGJnLm1vdmVUbyhsZWZ0ICsgMTAsIHB5KTtcbiAgICAgIGJnLmxpbmVUbyhsZWZ0ICsgYm94VyAtIDEwLCBweSk7XG4gICAgICBiZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gUG93ZXIgY29uZHVpdCBjYWJsZXMgY29ubmVjdGluZyBsZWZ0L3JpZ2h0IFRlc2xhIGNvaWxzIHRvIHRoZSBsYXR0aWNlIGNoYW1iZXJcbiAgICBiZy5saW5lU3R5bGUoNCwgMHg0OGU1ZmYsIHRoaXMuYnJvd25vdXRBY3RpdmUgPyAwLjI4IDogMC42NSk7XG4gICAgYmcuYmVnaW5QYXRoKCk7XG4gICAgYmcubW92ZVRvKHRoaXMubGVmdENvaWxUaXAueCwgdGhpcy5sZWZ0Q29pbFRpcC55KTtcbiAgICBiZy5saW5lVG8obGVmdCwgdGhpcy5sYXR0aWNlQ2VudGVyWSk7XG4gICAgYmcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgYmcubGluZVN0eWxlKDQsIDB4NDhlNWZmLCBNYXRoLm1pbigwLjk1LCB0aGlzLmNvaWxHbG93UmlnaHQpKTtcbiAgICBiZy5iZWdpblBhdGgoKTtcbiAgICBiZy5tb3ZlVG8obGVmdCArIGJveFcsIHRoaXMubGF0dGljZUNlbnRlclkpO1xuICAgIGJnLmxpbmVUbyh0aGlzLnJpZ2h0Q29pbFRpcC54LCB0aGlzLnJpZ2h0Q29pbFRpcC55KTtcbiAgICBiZy5zdHJva2VQYXRoKCk7XG5cbiAgICBjb25zdCBiYXNlUmFkaXVzID0gTWF0aC5taW4odGhpcy5sYXR0aWNlVyAvIDEyLjgsIHRoaXMubGF0dGljZUggLyA3LjUpO1xuXG4gICAgLy8gRHJhdyBzdWJzdGl0dXRpb25hbCBjYXRpb24gbm9kZXMgZmlyc3RcbiAgICBmb3IgKGNvbnN0IHNpdGUgb2YgdGhpcy5sYXR0aWNlKSB7XG4gICAgICBpZiAoc2l0ZS5zaXRlVHlwZSAhPT0gJ3N1YnN0aXR1dGlvbmFsJykgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNpdGVXb3JsZFBvcyhzaXRlKTtcbiAgICAgIGNvbnN0IGF0b21LZXkgPSBzaXRlLmF0b20gPz8gdGhpcy5iYXNlTWV0YWw7XG4gICAgICBjb25zdCBkZWYgPSBBVE9NU1thdG9tS2V5XTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IGJhc2VSYWRpdXMgKiBkZWYucmFkaXVzUmF0aW87XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyZWRTaXRlSWQgPT09IHNpdGUuaWQ7XG5cbiAgICAgIC8vIFN1YnRsZSBnbG93IGZvciBzdWJzdGl0dXRpb25hbCBpbXB1cml0aWVzXG4gICAgICBpZiAoYXRvbUtleSAhPT0gdGhpcy5iYXNlTWV0YWwpIHtcbiAgICAgICAgYWcuZmlsbFN0eWxlKGRlZi5yaW1IZXgsIDAuMjIpO1xuICAgICAgICBhZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkaXVzICsgNik7XG4gICAgICB9XG5cbiAgICAgIGFnLmZpbGxTdHlsZShkZWYuZmlsbEhleCwgMSk7XG4gICAgICBhZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkaXVzKTtcbiAgICAgIGFnLmxpbmVTdHlsZShpc0hvdmVyZWQgPyAzIDogMiwgaXNIb3ZlcmVkID8gMHg2ZGYyZmYgOiBkZWYucmltSGV4LCAxKTtcbiAgICAgIGFnLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHJhZGl1cyk7XG5cbiAgICAgIC8vIFNwZWN1bGFyIG1ldGFsbGljIGhpZ2hsaWdodFxuICAgICAgYWcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjMyKTtcbiAgICAgIGFnLmZpbGxDaXJjbGUocG9zLnggLSByYWRpdXMgKiAwLjI4LCBwb3MueSAtIHJhZGl1cyAqIDAuMjgsIHJhZGl1cyAqIDAuMjYpO1xuICAgIH1cblxuICAgIC8vIERyYXcgaW50ZXJzdGl0aWFsIGRpYW1vbmQgcG9ja2V0cyArIENhcmJvbiBhdG9tc1xuICAgIGNvbnN0IHNob3dJbnRlcnN0aXRpYWxHdWlkZSA9IHRoaXMuc2VsZWN0ZWRJbXB1cml0eSA9PT0gJ0MnO1xuICAgIGZvciAoY29uc3Qgc2l0ZSBvZiB0aGlzLmxhdHRpY2UpIHtcbiAgICAgIGlmIChzaXRlLnNpdGVUeXBlICE9PSAnaW50ZXJzdGl0aWFsJykgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNpdGVXb3JsZFBvcyhzaXRlKTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZFNpdGVJZCA9PT0gc2l0ZS5pZDtcblxuICAgICAgaWYgKHNpdGUuYXRvbSA9PT0gJ0MnKSB7XG4gICAgICAgIGNvbnN0IGRlZiA9IEFUT01TLkM7XG4gICAgICAgIGNvbnN0IHIgPSBiYXNlUmFkaXVzICogZGVmLnJhZGl1c1JhdGlvO1xuICAgICAgICBhZy5maWxsU3R5bGUoMHhmZjlkM2IsIDAuMjYpO1xuICAgICAgICBhZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgciArIDUpO1xuICAgICAgICBhZy5maWxsU3R5bGUoZGVmLmZpbGxIZXgsIDEpO1xuICAgICAgICBhZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcik7XG4gICAgICAgIGFnLmxpbmVTdHlsZShpc0hvdmVyZWQgPyAzIDogMiwgaXNIb3ZlcmVkID8gMHg2ZGYyZmYgOiBkZWYucmltSGV4LCAxKTtcbiAgICAgICAgYWcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBkID0gc2hvd0ludGVyc3RpdGlhbEd1aWRlID8gOSA6IDY7XG4gICAgICAgIGFnLmxpbmVTdHlsZShpc0hvdmVyZWQgPyAyLjUgOiAxLjUsIGlzSG92ZXJlZCA/IDB4NmRmMmZmIDogMHhmZmE2NGQsIHNob3dJbnRlcnN0aXRpYWxHdWlkZSA/IDAuODUgOiAwLjM1KTtcbiAgICAgICAgYWcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGFnLm1vdmVUbyhwb3MueCwgcG9zLnkgLSBkKTtcbiAgICAgICAgYWcubGluZVRvKHBvcy54ICsgZCwgcG9zLnkpO1xuICAgICAgICBhZy5saW5lVG8ocG9zLngsIHBvcy55ICsgZCk7XG4gICAgICAgIGFnLmxpbmVUbyhwb3MueCAtIGQsIHBvcy55KTtcbiAgICAgICAgYWcuY2xvc2VQYXRoKCk7XG4gICAgICAgIGFnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNBdG9tTGFiZWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFbGVjdHJvblNlYSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5lbGVjdHJvbkdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5sYXR0aWNlQ2VudGVyWCAtIHRoaXMubGF0dGljZVcgKiAwLjUgLSA2O1xuICAgIGNvbnN0IHRvcCA9IHRoaXMubGF0dGljZUNlbnRlclkgLSB0aGlzLmxhdHRpY2VIICogMC41O1xuICAgIGNvbnN0IGFscGhhQmFzZSA9IHRoaXMuYnJvd25vdXRBY3RpdmUgPyAwLjM1IDogMC44NTtcblxuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVsZWN0cm9ucykge1xuICAgICAgY29uc3QgcHggPSBsZWZ0ICsgZS54ICogKHRoaXMubGF0dGljZVcgKyAxMik7XG4gICAgICBjb25zdCBweSA9IHRvcCArIGUueSAqIHRoaXMubGF0dGljZUggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1ICsgZS5waGFzZSkgKiA1O1xuICAgICAgY29uc3QgY29sb3IgPSBlLmdvbGQgPyAweGZmZDE2NiA6IDB4NDhlNWZmO1xuXG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgYWxwaGFCYXNlICogMC4yOCk7XG4gICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBlLnNpemUgKiAyLjEpO1xuICAgICAgZy5maWxsU3R5bGUoY29sb3IsIGFscGhhQmFzZSk7XG4gICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBlLnNpemUpO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBzdXJnZSB3YXZlIHN3ZWVwaW5nIGFjcm9zcyBsYXR0aWNlIG9uIGhhbW1lciB0ZXN0XG4gICAgaWYgKHRoaXMuc3VyZ2VXYXZlID49IDAgJiYgdGhpcy5zdXJnZVdhdmUgPD0gMSkge1xuICAgICAgY29uc3Qgd2F2ZVggPSBsZWZ0ICsgdGhpcy5zdXJnZVdhdmUgKiAodGhpcy5sYXR0aWNlVyArIDEyKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4N2FmNWZmLCAwLjI4KTtcbiAgICAgIGcuZmlsbFJlY3Qod2F2ZVggLSAxOCwgdG9wIC0gNiwgMzYsIHRoaXMubGF0dGljZUggKyAxMik7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgMC44NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8od2F2ZVgsIHRvcCAtIDYpO1xuICAgICAgZy5saW5lVG8od2F2ZVgsIHRvcCArIHRoaXMubGF0dGljZUggKyA2KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Z4KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIExlZnQgVGVzbGEgY29pbCBnbG93XG4gICAgY29uc3QgbGVmdEdsb3cgPSB0aGlzLmJyb3dub3V0QWN0aXZlID8gMC4yNSA6IDAuNzIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA5KSAqIDAuMTQ7XG4gICAgZy5maWxsU3R5bGUoMHg0OGU1ZmYsIGxlZnRHbG93ICogMC4zMik7XG4gICAgZy5maWxsQ2lyY2xlKHRoaXMubGVmdENvaWxUaXAueCwgdGhpcy5sZWZ0Q29pbFRpcC55LCAzNCk7XG4gICAgZy5maWxsU3R5bGUoMHhiZWY5ZmYsIGxlZnRHbG93ICogMC44KTtcbiAgICBnLmZpbGxDaXJjbGUodGhpcy5sZWZ0Q29pbFRpcC54LCB0aGlzLmxlZnRDb2lsVGlwLnksIDExKTtcblxuICAgIC8vIFJpZ2h0IExvYWQgY29pbCBnbG93XG4gICAgY29uc3QgcmlnaHRHbG93ID0gTWF0aC5tYXgoMC4wOCwgdGhpcy5jb2lsR2xvd1JpZ2h0ICogKHRoaXMuYnJvd25vdXRBY3RpdmUgPyAwLjMgOiAxLjApKTtcbiAgICBnLmZpbGxTdHlsZSgweDQ4ZTVmZiwgcmlnaHRHbG93ICogMC4zNSk7XG4gICAgZy5maWxsQ2lyY2xlKHRoaXMucmlnaHRDb2lsVGlwLngsIHRoaXMucmlnaHRDb2lsVGlwLnksIDM2KTtcbiAgICBpZiAocmlnaHRHbG93ID4gMC43NSkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmQxNjYsIChyaWdodEdsb3cgLSAwLjUpICogMC40NSk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy5yaWdodENvaWxUaXAueCwgdGhpcy5yaWdodENvaWxUaXAueSwgNDgpO1xuICAgIH1cbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgTWF0aC5taW4oMSwgcmlnaHRHbG93ICogMC44NSkpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLnJpZ2h0Q29pbFRpcC54LCB0aGlzLnJpZ2h0Q29pbFRpcC55LCAxMCk7XG5cbiAgICAvLyBCcml0dGxlIGZyYWN0dXJlIGxpbmVzXG4gICAgaWYgKHRoaXMuY3JhY2tBbHBoYSA+IDAuMDEpIHtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmY1YTRmLCB0aGlzLmNyYWNrQWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHRoaXMubGF0dGljZUNlbnRlclggLSA3MCwgdGhpcy5sYXR0aWNlQ2VudGVyWSAtIDc1KTtcbiAgICAgIGcubGluZVRvKHRoaXMubGF0dGljZUNlbnRlclggLSAxNSwgdGhpcy5sYXR0aWNlQ2VudGVyWSAtIDEyKTtcbiAgICAgIGcubGluZVRvKHRoaXMubGF0dGljZUNlbnRlclggKyAyMiwgdGhpcy5sYXR0aWNlQ2VudGVyWSArIDE4KTtcbiAgICAgIGcubGluZVRvKHRoaXMubGF0dGljZUNlbnRlclggKyA2OCwgdGhpcy5sYXR0aWNlQ2VudGVyWSArIDc1KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIE1hZ25ldGljIENsYW1wIHNob2Nrd2F2ZSByaW5nXG4gICAgaWYgKHRoaXMuY2xhbXBQdWxzZUFscGhhID4gMC4wMSkge1xuICAgICAgY29uc3QgciA9ICgxIC0gdGhpcy5jbGFtcFB1bHNlQWxwaGEpICogMjEwICsgNDA7XG4gICAgICBnLmxpbmVTdHlsZSg0LCAweDZkZjJmZiwgdGhpcy5jbGFtcFB1bHNlQWxwaGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy5sYXR0aWNlQ2VudGVyWCwgdGhpcy5sYXR0aWNlQ2VudGVyWSwgcik7XG4gICAgfVxuXG4gICAgLy8gRWxlY3RyaWMgc3BhcmsgZGlzY2hhcmdlIGZsYXNoIG9uIGZhaWx1cmVcbiAgICBpZiAodGhpcy5zcGFya0ZsYXNoQWxwaGEgPiAwLjAxKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDlmZjZmZiwgdGhpcy5zcGFya0ZsYXNoQWxwaGEgKiAwLjI1KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgdGhpcy5zcGFya0ZsYXNoQWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGxldCBseCA9IHRoaXMubGVmdENvaWxUaXAueDtcbiAgICAgIGxldCBseSA9IHRoaXMubGVmdENvaWxUaXAueTtcbiAgICAgIGcubW92ZVRvKGx4LCBseSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8PSA3OyBpKyspIHtcbiAgICAgICAgbHggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5sZWZ0Q29pbFRpcC54LCB0aGlzLnJpZ2h0Q29pbFRpcC54LCBpIC8gNyk7XG4gICAgICAgIGx5ID0gdGhpcy5sYXR0aWNlQ2VudGVyWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwO1xuICAgICAgICBnLmxpbmVUbyhseCwgbHkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU3BhcmtzXG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBzcC5saWZlIC8gc3AubWF4TGlmZSk7XG4gICAgICBnLmZpbGxTdHlsZShzcC5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHNwLngsIHNwLnksIHNwLnNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RvbmdzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRvbmdzSGVsZEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBuZWFyTGF0dGljZSA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy5pc1N0cmlraW5nICYmXG4gICAgICAodGhpcy5pc0RyYWdnaW5nQXRvbSB8fFxuICAgICAgICBNYXRoLmFicyh0aGlzLnBvaW50ZXJYIC0gdGhpcy5sYXR0aWNlQ2VudGVyWCkgPCB0aGlzLmxhdHRpY2VXICogMC43MiAmJlxuICAgICAgICAgIE1hdGguYWJzKHRoaXMucG9pbnRlclkgLSB0aGlzLmxhdHRpY2VDZW50ZXJZKSA8IHRoaXMubGF0dGljZUggKiAwLjg1KTtcblxuICAgIHRoaXMudG9uZ3NTcHJpdGUuc2V0VmlzaWJsZShuZWFyTGF0dGljZSk7XG4gICAgaWYgKCFuZWFyTGF0dGljZSkgcmV0dXJuO1xuXG4gICAgdGhpcy50b25nc1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnBvaW50ZXJYLCB0aGlzLnBvaW50ZXJZKTtcbiAgICBjb25zdCBkZWYgPSBBVE9NU1t0aGlzLnNlbGVjdGVkSW1wdXJpdHldO1xuICAgIGNvbnN0IHIgPSB0aGlzLnNlbGVjdGVkSW1wdXJpdHkgPT09ICdDJyA/IDExIDogMTY7XG5cbiAgICAvLyBHbG93aW5nIG1hZ25ldGljIGF1cmEgKyBoZWxkIGF0b20gaW5zaWRlIHRvbmdzIHRpcHNcbiAgICBnLmZpbGxTdHlsZSgweDQ4ZTVmZiwgMC4yOCk7XG4gICAgZy5maWxsQ2lyY2xlKHRoaXMucG9pbnRlclgsIHRoaXMucG9pbnRlclksIHIgKyA4KTtcbiAgICBnLmZpbGxTdHlsZShkZWYuZmlsbEhleCwgMC45Mik7XG4gICAgZy5maWxsQ2lyY2xlKHRoaXMucG9pbnRlclgsIHRoaXMucG9pbnRlclksIHIpO1xuICAgIGcubGluZVN0eWxlKDIsIGRlZi5yaW1IZXgsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMucG9pbnRlclgsIHRoaXMucG9pbnRlclksIHIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDI0MDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDU7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA5MCxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzEwMGMwZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ5OiAtMzgsXG4gICAgICB0ZXh0LFxuICAgICAgbGlmZTogMS4zNSxcbiAgICAgIG1heExpZmU6IDEuMzUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBzYXZlUHJvZ3Jlc3Moe1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICB1bmxvY2tlZENvZGV4OiBBcnJheS5mcm9tKHRoaXMudW5sb2NrZWRDb2RleCksXG4gICAgfSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRSdW50aW1lU3RhdGUoKSk7XG4gIH1cbn1cblxuZXhwb3J0IHsgQUxMT1lfQ09ERVggfTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQge1xuICBBbGxveUVudHJ5LFxuICBBdG9tRGVmaW5pdGlvbixcbiAgQXRvbUtpbmQsXG4gIEJhc2VNZXRhbCxcbiAgRm9yZ2VPcmRlcixcbiAgSW1wdXJpdHlLaW5kLFxuICBMYXR0aWNlRXZhbHVhdGlvbixcbiAgTGF0dGljZVNpdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEFUT01TOiBSZWNvcmQ8QXRvbUtpbmQsIEF0b21EZWZpbml0aW9uPiA9IHtcbiAgQ3U6IHtcbiAgICBzeW1ib2w6ICdDdScsXG4gICAgbmFtZTogJ0NvcHBlcicsXG4gICAgc2l0ZVR5cGU6ICdiYXNlJyxcbiAgICByYWRpdXNSYXRpbzogMS4wLFxuICAgIGZpbGxIZXg6IDB4ZDk3MzNhLFxuICAgIHJpbUhleDogMHhmZmJjODUsXG4gICAgdGV4dEhleDogJyMxYzBmMDgnLFxuICAgIGNzc0NvbG9yOiAnI2Q5NzMzYScsXG4gICAgZGVzY3JpcHRpb246ICdVbmlmb3JtIEN1XHUwMEIyXHUyMDdBIGNhdGlvbnMgaW4gYSBkZW5zZSBzZWEgb2YgbW9iaWxlIHZhbGVuY2UgZWxlY3Ryb25zLicsXG4gIH0sXG4gIEZlOiB7XG4gICAgc3ltYm9sOiAnRmUnLFxuICAgIG5hbWU6ICdJcm9uJyxcbiAgICBzaXRlVHlwZTogJ2Jhc2UnLFxuICAgIHJhZGl1c1JhdGlvOiAxLjAsXG4gICAgZmlsbEhleDogMHg4Mjk2YWIsXG4gICAgcmltSGV4OiAweGQxZTJmMixcbiAgICB0ZXh0SGV4OiAnIzBlMTQxYycsXG4gICAgY3NzQ29sb3I6ICcjODI5NmFiJyxcbiAgICBkZXNjcmlwdGlvbjogJ1N0cm9uZyBGZVx1MDBCMlx1MjA3QSBjYXRpb24gbGF0dGljZSB3aXRoIGludGVyc3RpdGlhbCBwb2NrZXRzIGlkZWFsIGZvciBDYXJib24uJyxcbiAgfSxcbiAgU246IHtcbiAgICBzeW1ib2w6ICdTbicsXG4gICAgbmFtZTogJ1RpbicsXG4gICAgc2l0ZVR5cGU6ICdzdWJzdGl0dXRpb25hbCcsXG4gICAgcmFkaXVzUmF0aW86IDEuMjQsXG4gICAgZmlsbEhleDogMHhiYWM3ZDQsXG4gICAgcmltSGV4OiAweGYwZjdmZixcbiAgICB0ZXh0SGV4OiAnIzEzMWEyMicsXG4gICAgY3NzQ29sb3I6ICcjYmFjN2Q0JyxcbiAgICBkZXNjcmlwdGlvbjogJ0xhcmdlciBzdWJzdGl0dXRpb25hbCBhdG9tIHRoYXQgZGlzcnVwdHMgdW5pZm9ybSBzbGlwIHBsYW5lcyAoQnJvbnplKS4nLFxuICB9LFxuICBabjoge1xuICAgIHN5bWJvbDogJ1puJyxcbiAgICBuYW1lOiAnWmluYycsXG4gICAgc2l0ZVR5cGU6ICdzdWJzdGl0dXRpb25hbCcsXG4gICAgcmFkaXVzUmF0aW86IDEuMDcsXG4gICAgZmlsbEhleDogMHhlM2JlNGYsXG4gICAgcmltSGV4OiAweGZmZjNiMCxcbiAgICB0ZXh0SGV4OiAnIzIxMTgwNCcsXG4gICAgY3NzQ29sb3I6ICcjZTNiZTRmJyxcbiAgICBkZXNjcmlwdGlvbjogJ01lZGl1bSBzdWJzdGl0dXRpb25hbCBhdG9tIGJhbGFuY2luZyBjb25kdWN0aXZpdHkgYW5kIGR1Y3RpbGl0eSAoQnJhc3MpLicsXG4gIH0sXG4gIE5pOiB7XG4gICAgc3ltYm9sOiAnTmknLFxuICAgIG5hbWU6ICdOaWNrZWwnLFxuICAgIHNpdGVUeXBlOiAnc3Vic3RpdHV0aW9uYWwnLFxuICAgIHJhZGl1c1JhdGlvOiAwLjk5LFxuICAgIGZpbGxIZXg6IDB4NmVjMmFhLFxuICAgIHJpbUhleDogMHhjZGY3ZWEsXG4gICAgdGV4dEhleDogJyMwOTFmMTknLFxuICAgIGNzc0NvbG9yOiAnIzZlYzJhYScsXG4gICAgZGVzY3JpcHRpb246ICdUb3VnaCBzdWJzdGl0dXRpb25hbCBhdG9tIHdpdGggbWluaW1hbCBlbGVjdHJvbiBzY2F0dGVyaW5nLicsXG4gIH0sXG4gIEM6IHtcbiAgICBzeW1ib2w6ICdDJyxcbiAgICBuYW1lOiAnQ2FyYm9uJyxcbiAgICBzaXRlVHlwZTogJ2ludGVyc3RpdGlhbCcsXG4gICAgcmFkaXVzUmF0aW86IDAuNTYsXG4gICAgZmlsbEhleDogMHgzYjQ0NTIsXG4gICAgcmltSGV4OiAweGZmYTY0ZCxcbiAgICB0ZXh0SGV4OiAnI2ZmZjVlYicsXG4gICAgY3NzQ29sb3I6ICcjZmY5ZDNiJyxcbiAgICBkZXNjcmlwdGlvbjogJ1RpbnkgaW50ZXJzdGl0aWFsIGF0b20gdGhhdCB3ZWRnZXMgYmV0d2VlbiBjYXRpb25zIHRvIGxvY2sgc2xpcCBwbGFuZXMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBBTExPWV9DT0RFWDogQWxsb3lFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdwdXJlX2NvcHBlcicsXG4gICAgbmFtZTogJ1B1cmUgQ29wcGVyJyxcbiAgICBmb3JtdWxhOiAnMTAwJSBDdScsXG4gICAgYmFzZU1ldGFsOiAnQ3UnLFxuICAgIHN1bW1hcnk6ICdVbHRyYS1oaWdoIGVsZWN0cmljYWwgY29uZHVjdGl2aXR5LCB2ZXJ5IG1hbGxlYWJsZS4nLFxuICAgIGNoZW1pc3RyeU5vdGU6XG4gICAgICAnVW5pZm9ybSBDdVx1MDBCMlx1MjA3QSByb3dzIHNsaWRlIGVmZm9ydGxlc3NseSBvdmVyIG9uZSBhbm90aGVyIGFsb25nIHNsaXAgcGxhbmVzIHdoaWxlIGRlbG9jYWxpemVkIGVsZWN0cm9ucyBmbG93IGFsbW9zdCB1bmltcGVkZWQuJyxcbiAgICB0YXJnZXRTdHJlbmd0aExhYmVsOiAnU3RyZW5ndGggfjIyJScsXG4gICAgdGFyZ2V0Q29uZHVjdGl2aXR5TGFiZWw6ICdDb25kdWN0aXZpdHkgfjk4JScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Jyb256ZScsXG4gICAgbmFtZTogJ0Jyb256ZScsXG4gICAgZm9ybXVsYTogJ0N1ICsgU24gKFN1YnN0aXR1dGlvbmFsKScsXG4gICAgYmFzZU1ldGFsOiAnQ3UnLFxuICAgIHN1bW1hcnk6ICdIYXJkLCBpbXBhY3QtcmVzaXN0YW50IGNvcHBlciBhbGxveSB3aXRoIHN0ZWFkeSBjb25kdWN0aXZpdHkuJyxcbiAgICBjaGVtaXN0cnlOb3RlOlxuICAgICAgJ0xhcmdlciBUaW4gKFNuKSBhdG9tcyByZXBsYWNlIENvcHBlciBjYXRpb25zLCB3YXJwaW5nIHRoZSBjcnlzdGFsIHJvd3Mgc28gc2xpcCBwbGFuZXMgc25hZyB1bmRlciBoYW1tZXIgaW1wYWN0LicsXG4gICAgdGFyZ2V0U3RyZW5ndGhMYWJlbDogJ1N0cmVuZ3RoIDU4XHUyMDEzODIlJyxcbiAgICB0YXJnZXRDb25kdWN0aXZpdHlMYWJlbDogJ0NvbmR1Y3Rpdml0eSA2Mlx1MjAxMzgyJScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JyYXNzJyxcbiAgICBuYW1lOiAnQnJhc3MnLFxuICAgIGZvcm11bGE6ICdDdSArIFpuIChTdWJzdGl0dXRpb25hbCknLFxuICAgIGJhc2VNZXRhbDogJ0N1JyxcbiAgICBzdW1tYXJ5OiAnR29sZGVuLCBjb25kdWN0aXZlLCBtb2RlcmF0ZWx5IHN0cmVuZ3RoZW5lZCBjb3BwZXIgYWxsb3kuJyxcbiAgICBjaGVtaXN0cnlOb3RlOlxuICAgICAgJ1ppbmMgKFpuKSBhdG9tcyBhcmUgY2xvc2UgaW4gc2l6ZSB0byBDb3BwZXIsIGdlbnRseSBzdGlmZmVuaW5nIHNsaXAgcGxhbmVzIHdoaWxlIHByZXNlcnZpbmcgYSBicmlnaHQsIGZhc3QtbW92aW5nIGVsZWN0cm9uIHNlYS4nLFxuICAgIHRhcmdldFN0cmVuZ3RoTGFiZWw6ICdTdHJlbmd0aCA0Mlx1MjAxMzY0JScsXG4gICAgdGFyZ2V0Q29uZHVjdGl2aXR5TGFiZWw6ICdDb25kdWN0aXZpdHkgNzhcdTIwMTM5MiUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjdXByb25pY2tlbCcsXG4gICAgbmFtZTogJ0N1cHJvbmlja2VsJyxcbiAgICBmb3JtdWxhOiAnQ3UgKyBOaSAoU3Vic3RpdHV0aW9uYWwpJyxcbiAgICBiYXNlTWV0YWw6ICdDdScsXG4gICAgc3VtbWFyeTogJ0NvcnJvc2lvbi1yZXNpc3RhbnQgY29uZHVjdG9yIHdpdGggc21vb3RoIGVsZWN0cm9uIGZsb3cuJyxcbiAgICBjaGVtaXN0cnlOb3RlOlxuICAgICAgJ05pY2tlbCAoTmkpIGZpdHMgY2xlYW5seSBpbnRvIENvcHBlciBsYXR0aWNlIHNpdGVzLCBib29zdGluZyB5aWVsZCBzdHJlbmd0aCB3aXRoIGxvdyBlbGVjdHJvbiBzY2F0dGVyaW5nLicsXG4gICAgdGFyZ2V0U3RyZW5ndGhMYWJlbDogJ1N0cmVuZ3RoIDUwXHUyMDEzNzIlJyxcbiAgICB0YXJnZXRDb25kdWN0aXZpdHlMYWJlbDogJ0NvbmR1Y3Rpdml0eSA3Nlx1MjAxMzkwJScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21pbGRfc3RlZWwnLFxuICAgIG5hbWU6ICdNaWxkIFN0ZWVsJyxcbiAgICBmb3JtdWxhOiAnRmUgKyBDIChJbnRlcnN0aXRpYWwpJyxcbiAgICBiYXNlTWV0YWw6ICdGZScsXG4gICAgc3VtbWFyeTogJ1RvdWdoLCBkdWN0aWxlIHN0cnVjdHVyYWwgc3RlZWwgdGhhdCByZXNpc3RzIGJlbmRpbmcuJyxcbiAgICBjaGVtaXN0cnlOb3RlOlxuICAgICAgJ1NtYWxsIENhcmJvbiAoQykgYXRvbXMgd2VkZ2UgaW50byBpbnRlcnN0aXRpYWwgZ2FwcyBiZXR3ZWVuIElyb24gY2F0aW9ucywgbG9ja2luZyBzbGlwIHBsYW5lcyB3aXRob3V0IGJyZWFraW5nIG1ldGFsbGljIGJvbmRpbmcuJyxcbiAgICB0YXJnZXRTdHJlbmd0aExhYmVsOiAnU3RyZW5ndGggNjhcdTIwMTM4NCUnLFxuICAgIHRhcmdldENvbmR1Y3Rpdml0eUxhYmVsOiAnQ29uZHVjdGl2aXR5IDU4XHUyMDEzNzQlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGlnaF9jYXJib25fc3RlZWwnLFxuICAgIG5hbWU6ICdIaWdoLUNhcmJvbiBTdGVlbCcsXG4gICAgZm9ybXVsYTogJ0ZlICsgNVx1MjAxMzYgQyAoSW50ZXJzdGl0aWFsKScsXG4gICAgYmFzZU1ldGFsOiAnRmUnLFxuICAgIHN1bW1hcnk6ICdVbHRyYS1oYXJkIGFudmlsLWdyYWRlIHN0ZWVsIG9uIHRoZSBlZGdlIG9mIGJyaXR0bGVuZXNzLicsXG4gICAgY2hlbWlzdHJ5Tm90ZTpcbiAgICAgICdEZW5zZSBpbnRlcnN0aXRpYWwgQ2FyYm9uIHBpbnMgbmVhcmx5IGV2ZXJ5IHNsaXAgcGxhbmUgaW4gSXJvbi4gQWRkIHRvbyBtdWNoIG1vcmUsIGhvd2V2ZXIsIGFuZCB0aGUgbGF0dGljZSB0dXJucyBicml0dGxlIScsXG4gICAgdGFyZ2V0U3RyZW5ndGhMYWJlbDogJ1N0cmVuZ3RoIDg0XHUyMDEzOTYlJyxcbiAgICB0YXJnZXRDb25kdWN0aXZpdHlMYWJlbDogJ0NvbmR1Y3Rpdml0eSA0Nlx1MjAxMzYyJScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25pY2tlbF9zdGVlbCcsXG4gICAgbmFtZTogJ05pY2tlbC1TdGVlbCBBbGxveScsXG4gICAgZm9ybXVsYTogJ0ZlICsgTmkgKyBDIChEdWFsIEFsbG95KScsXG4gICAgYmFzZU1ldGFsOiAnRmUnLFxuICAgIHN1bW1hcnk6ICdIeWJyaWQgc3Vic3RpdHV0aW9uYWwgKyBpbnRlcnN0aXRpYWwgc3VwZXItYWxsb3kuJyxcbiAgICBjaGVtaXN0cnlOb3RlOlxuICAgICAgJ05pY2tlbCBzdHJlbmd0aGVucyB0aGUgSXJvbiBmcmFtZXdvcmsgd2hpbGUgQ2FyYm9uIHdlZGdlcyBpbnRvIGludGVyc3RpdGlhbCBnYXBzXHUyMDE0bWF4aW1pemluZyB0b3VnaG5lc3MgYW5kIHN0ZWFkeSBjdXJyZW50LicsXG4gICAgdGFyZ2V0U3RyZW5ndGhMYWJlbDogJ1N0cmVuZ3RoIDgyXHUyMDEzOTYlJyxcbiAgICB0YXJnZXRDb25kdWN0aXZpdHlMYWJlbDogJ0NvbmR1Y3Rpdml0eSA1OFx1MjAxMzcyJScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRk9SR0VfT1JERVJTOiBGb3JnZU9yZGVyW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ09yZGVyIDE6IFB1cmUgQ29wcGVyIEJ1c2JhcicsXG4gICAgYmFzZU1ldGFsOiAnQ3UnLFxuICAgIG1pblN0cmVuZ3RoOiAxNSxcbiAgICBtaW5Db25kdWN0aXZpdHk6IDkwLFxuICAgIG1heEJyaXR0bGVuZXNzOiA3OCxcbiAgICBoaW50OiAnU3RyaWtlIHB1cmUgQ29wcGVyIGZpcnN0IHRvIHNlZSBoaWdoIGNvbmR1Y3Rpdml0eSBhbmQgbWFsbGVhYmxlIHNsaXAtcGxhbmUgc2xpZGluZyEnLFxuICAgIHByZWZlcnJlZEFsbG95SWQ6ICdwdXJlX2NvcHBlcicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ09yZGVyIDI6IEJyb256ZSBCZWFyaW5nJyxcbiAgICBiYXNlTWV0YWw6ICdDdScsXG4gICAgbWluU3RyZW5ndGg6IDU4LFxuICAgIG1pbkNvbmR1Y3Rpdml0eTogNjIsXG4gICAgbWF4QnJpdHRsZW5lc3M6IDc4LFxuICAgIGhpbnQ6ICdEcmFnIDNcdTIwMTM1IGxhcmdlIFRpbiAoU24pIGF0b21zIG9udG8gQ29wcGVyIHNpdGVzIHRvIGRpc3RvcnQgc2xpcCBwbGFuZXMuJyxcbiAgICBwcmVmZXJyZWRBbGxveUlkOiAnYnJvbnplJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnT3JkZXIgMzogQnJhc3MgVGVybWluYWwgUGluJyxcbiAgICBiYXNlTWV0YWw6ICdDdScsXG4gICAgbWluU3RyZW5ndGg6IDQyLFxuICAgIG1pbkNvbmR1Y3Rpdml0eTogNzgsXG4gICAgbWF4QnJpdHRsZW5lc3M6IDc4LFxuICAgIGhpbnQ6ICdJbnNlcnQgM1x1MjAxMzUgWmluYyAoWm4pIGF0b21zIGludG8gQ29wcGVyIHNpdGVzIGZvciBoaWdoIGNvbmR1Y3Rpdml0eSArIHN0cmVuZ3RoLicsXG4gICAgcHJlZmVycmVkQWxsb3lJZDogJ2JyYXNzJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnT3JkZXIgNDogTWlsZCBTdGVlbCBGcmFtZScsXG4gICAgYmFzZU1ldGFsOiAnRmUnLFxuICAgIG1pblN0cmVuZ3RoOiA2OCxcbiAgICBtaW5Db25kdWN0aXZpdHk6IDU4LFxuICAgIG1heEJyaXR0bGVuZXNzOiA3OCxcbiAgICBoaW50OiAnV2VkZ2UgMlx1MjAxMzQgdGlueSBDYXJib24gKEMpIGF0b21zIGludG8gdGhlIGRpYW1vbmQgaW50ZXJzdGl0aWFsIGdhcHMgYmV0d2VlbiBJcm9uIGNhdGlvbnMhJyxcbiAgICBwcmVmZXJyZWRBbGxveUlkOiAnbWlsZF9zdGVlbCcsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0aXRsZTogJ09yZGVyIDU6IEhpZ2gtQ2FyYm9uIEFudmlsIFBsYXRlJyxcbiAgICBiYXNlTWV0YWw6ICdGZScsXG4gICAgbWluU3RyZW5ndGg6IDg0LFxuICAgIG1pbkNvbmR1Y3Rpdml0eTogNDYsXG4gICAgbWF4QnJpdHRsZW5lc3M6IDc4LFxuICAgIGhpbnQ6ICdQbGFjZSA1XHUyMDEzNiBDYXJib24gKEMpIGF0b21zIGFjcm9zcyBib3RoIGludGVyc3RpdGlhbCByb3dzXHUyMDE0YXZvaWQgZmlsbGluZyBhbGwgOCBvciBpdCBzaGF0dGVycyEnLFxuICAgIHByZWZlcnJlZEFsbG95SWQ6ICdoaWdoX2NhcmJvbl9zdGVlbCcsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICB0aXRsZTogJ09yZGVyIDY6IE5pY2tlbC1TdGVlbCBDb3JlJyxcbiAgICBiYXNlTWV0YWw6ICdGZScsXG4gICAgbWluU3RyZW5ndGg6IDgyLFxuICAgIG1pbkNvbmR1Y3Rpdml0eTogNTgsXG4gICAgbWF4QnJpdHRsZW5lc3M6IDc4LFxuICAgIGhpbnQ6ICdDb21iaW5lIDJcdTIwMTMzIE5pY2tlbCAoTmkpIGluIElyb24gc2l0ZXMgd2l0aCAyXHUyMDEzNCBDYXJib24gKEMpIGluIGludGVyc3RpdGlhbCBnYXBzIScsXG4gICAgcHJlZmVycmVkQWxsb3lJZDogJ25pY2tlbF9zdGVlbCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0T3JkZXJCeUluZGV4KGluZGV4OiBudW1iZXIpOiBGb3JnZU9yZGVyIHtcbiAgaWYgKGluZGV4IDwgRk9SR0VfT1JERVJTLmxlbmd0aCkge1xuICAgIHJldHVybiBGT1JHRV9PUkRFUlNbaW5kZXhdO1xuICB9XG4gIGNvbnN0IGN5Y2xlID0gKGluZGV4IC0gRk9SR0VfT1JERVJTLmxlbmd0aCkgJSA0O1xuICBjb25zdCBvcmRlck51bSA9IGluZGV4ICsgMTtcbiAgaWYgKGN5Y2xlID09PSAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBvcmRlck51bSxcbiAgICAgIHRpdGxlOiBgQ29udHJhY3QgIyR7b3JkZXJOdW19OiBIZWF2eSBCcm9uemUgQ29pbGAsXG4gICAgICBiYXNlTWV0YWw6ICdDdScsXG4gICAgICBtaW5TdHJlbmd0aDogNjYsXG4gICAgICBtaW5Db25kdWN0aXZpdHk6IDY0LFxuICAgICAgbWF4QnJpdHRsZW5lc3M6IDc4LFxuICAgICAgaGludDogJ01peCBUaW4gKFNuKSBhbmQgTmlja2VsIChOaSkgaW4gQ29wcGVyIGZvciBoZWF2eSBpbXBhY3QgcmVzaXN0YW5jZS4nLFxuICAgIH07XG4gIH1cbiAgaWYgKGN5Y2xlID09PSAxKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBvcmRlck51bSxcbiAgICAgIHRpdGxlOiBgQ29udHJhY3QgIyR7b3JkZXJOdW19OiBIaWdoLUxvYWQgU3RlZWxgLFxuICAgICAgYmFzZU1ldGFsOiAnRmUnLFxuICAgICAgbWluU3RyZW5ndGg6IDg2LFxuICAgICAgbWluQ29uZHVjdGl2aXR5OiA1MCxcbiAgICAgIG1heEJyaXR0bGVuZXNzOiA3OCxcbiAgICAgIGhpbnQ6ICdMb2NrIGJvdGggc2xpcCBwbGFuZXMgaW4gSXJvbiB3aXRoIENhcmJvbiAoQykgd2l0aG91dCBleGNlZWRpbmcgYnJpdHRsZW5lc3MuJyxcbiAgICB9O1xuICB9XG4gIGlmIChjeWNsZSA9PT0gMikge1xuICAgIHJldHVybiB7XG4gICAgICBpZDogb3JkZXJOdW0sXG4gICAgICB0aXRsZTogYENvbnRyYWN0ICMke29yZGVyTnVtfTogTWFyaW5lIENvbmR1Y3RvcmAsXG4gICAgICBiYXNlTWV0YWw6ICdDdScsXG4gICAgICBtaW5TdHJlbmd0aDogNTQsXG4gICAgICBtaW5Db25kdWN0aXZpdHk6IDc4LFxuICAgICAgbWF4QnJpdHRsZW5lc3M6IDc4LFxuICAgICAgaGludDogJ0FsbG95IENvcHBlciB3aXRoIE5pY2tlbCAoTmkpIG9yIFppbmMgKFpuKSB0byBrZWVwIGVsZWN0cm9uIGZsb3cgYnJpc2suJyxcbiAgICB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgaWQ6IG9yZGVyTnVtLFxuICAgIHRpdGxlOiBgQ29udHJhY3QgIyR7b3JkZXJOdW19OiBUdXJiaW5lIFN1cGVyLVN0ZWVsYCxcbiAgICBiYXNlTWV0YWw6ICdGZScsXG4gICAgbWluU3RyZW5ndGg6IDg1LFxuICAgIG1pbkNvbmR1Y3Rpdml0eTogNjAsXG4gICAgbWF4QnJpdHRsZW5lc3M6IDc4LFxuICAgIGhpbnQ6ICdQYWlyIE5pY2tlbCAoTmkpIHN1YnN0aXR1dGlvbmFsIGF0b21zIHdpdGggaW50ZXJzdGl0aWFsIENhcmJvbiAoQykgaW4gSXJvbi4nLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbExhdHRpY2UoYmFzZU1ldGFsOiBCYXNlTWV0YWwpOiBMYXR0aWNlU2l0ZVtdIHtcbiAgY29uc3Qgc2l0ZXM6IExhdHRpY2VTaXRlW10gPSBbXTtcbiAgLy8gMyByb3dzIHggNSBjb2xzIHN1YnN0aXR1dGlvbmFsIGNhdGlvbiBzaXRlc1xuICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCAzOyByb3crKykge1xuICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IDU7IGNvbCsrKSB7XG4gICAgICBzaXRlcy5wdXNoKHtcbiAgICAgICAgaWQ6IGBzdWJfJHtyb3d9XyR7Y29sfWAsXG4gICAgICAgIHJvdyxcbiAgICAgICAgY29sLFxuICAgICAgICBzaXRlVHlwZTogJ3N1YnN0aXR1dGlvbmFsJyxcbiAgICAgICAgYXRvbTogYmFzZU1ldGFsLFxuICAgICAgICBvZmZzZXRYOiAwLFxuICAgICAgICBvZmZzZXRZOiAwLFxuICAgICAgICBqaXR0ZXJYOiAwLFxuICAgICAgICBqaXR0ZXJZOiAwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIC8vIDIgcm93cyB4IDQgY29scyBpbnRlcnN0aXRpYWwgcG9ja2V0cyBiZXR3ZWVuIHRoZSAzIGNhdGlvbiByb3dzXG4gIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IDI7IHJvdysrKSB7XG4gICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgNDsgY29sKyspIHtcbiAgICAgIHNpdGVzLnB1c2goe1xuICAgICAgICBpZDogYGludF8ke3Jvd31fJHtjb2x9YCxcbiAgICAgICAgcm93LFxuICAgICAgICBjb2wsXG4gICAgICAgIHNpdGVUeXBlOiAnaW50ZXJzdGl0aWFsJyxcbiAgICAgICAgYXRvbTogbnVsbCxcbiAgICAgICAgb2Zmc2V0WDogMCxcbiAgICAgICAgb2Zmc2V0WTogMCxcbiAgICAgICAgaml0dGVyWDogMCxcbiAgICAgICAgaml0dGVyWTogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gc2l0ZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUxhdHRpY2UoYmFzZU1ldGFsOiBCYXNlTWV0YWwsIHNpdGVzOiBMYXR0aWNlU2l0ZVtdKTogTGF0dGljZUV2YWx1YXRpb24ge1xuICBjb25zdCBjb3VudHM6IFJlY29yZDxJbXB1cml0eUtpbmQsIG51bWJlcj4gPSB7IFNuOiAwLCBabjogMCwgTmk6IDAsIEM6IDAgfTtcbiAgY29uc3Qgcm93c1dpdGhTdWIgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgY29uc3Qgcm93c1dpdGhJbnQgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICBmb3IgKGNvbnN0IHMgb2Ygc2l0ZXMpIHtcbiAgICBpZiAocy5zaXRlVHlwZSA9PT0gJ3N1YnN0aXR1dGlvbmFsJyAmJiBzLmF0b20gJiYgcy5hdG9tICE9PSBiYXNlTWV0YWwpIHtcbiAgICAgIGNvdW50c1tzLmF0b20gYXMgSW1wdXJpdHlLaW5kXSsrO1xuICAgICAgcm93c1dpdGhTdWIuYWRkKHMucm93KTtcbiAgICB9IGVsc2UgaWYgKHMuc2l0ZVR5cGUgPT09ICdpbnRlcnN0aXRpYWwnICYmIHMuYXRvbSA9PT0gJ0MnKSB7XG4gICAgICBjb3VudHMuQysrO1xuICAgICAgcm93c1dpdGhJbnQuYWRkKHMucm93KTtcbiAgICB9XG4gIH1cblxuICBsZXQgc3RyZW5ndGggPSBiYXNlTWV0YWwgPT09ICdDdScgPyAyMiA6IDM4O1xuICBsZXQgY29uZHVjdGl2aXR5ID0gYmFzZU1ldGFsID09PSAnQ3UnID8gOTggOiA3ODtcbiAgbGV0IGJyaXR0bGVuZXNzID0gODtcblxuICAvLyBTdWJzdGl0dXRpb25hbCBlZmZlY3RzXG4gIHN0cmVuZ3RoICs9IGNvdW50cy5TbiAqIDEyLjUgKyBjb3VudHMuWm4gKiA2LjUgKyBjb3VudHMuTmkgKiA4LjU7XG4gIGNvbmR1Y3Rpdml0eSAtPSBjb3VudHMuU24gKiA1LjYgKyBjb3VudHMuWm4gKiAyLjggKyBjb3VudHMuTmkgKiAyLjQ7XG4gIGJyaXR0bGVuZXNzICs9IGNvdW50cy5TbiAqIDguNSArIGNvdW50cy5abiAqIDMuMCArIGNvdW50cy5OaSAqIDMuMjtcblxuICAvLyBJbnRlcnN0aXRpYWwgQ2FyYm9uIGVmZmVjdHMgKG1vc3QgZWZmZWN0aXZlIGluIElyb247IGF3a3dhcmQgaW4gQ29wcGVyKVxuICBpZiAoYmFzZU1ldGFsID09PSAnRmUnKSB7XG4gICAgc3RyZW5ndGggKz0gY291bnRzLkMgKiAxMC41O1xuICAgIGNvbmR1Y3Rpdml0eSAtPSBjb3VudHMuQyAqIDQuNDtcbiAgICBicml0dGxlbmVzcyArPSBjb3VudHMuQyAqIDEwLjI7XG4gICAgaWYgKGNvdW50cy5DID49IDcpIHtcbiAgICAgIGJyaXR0bGVuZXNzICs9IChjb3VudHMuQyAtIDYpICogMTY7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIENhcmJvbiBkb2Vzbid0IGRpc3NvbHZlIGNsZWFubHkgaW4gQ29wcGVyXHUyMDE0Y2F1c2VzIGJyaXR0bGUgcG9ja2V0c1xuICAgIHN0cmVuZ3RoICs9IGNvdW50cy5DICogNS4wO1xuICAgIGNvbmR1Y3Rpdml0eSAtPSBjb3VudHMuQyAqIDguNTtcbiAgICBicml0dGxlbmVzcyArPSBjb3VudHMuQyAqIDE3LjU7XG4gIH1cblxuICAvLyBSb3cgZGlzdHJpYnV0aW9uIGJvbnVzOiBsb2NraW5nIG11bHRpcGxlIHNsaXAgcGxhbmVzIGlzIG11Y2ggc3Ryb25nZXIhXG4gIGlmIChyb3dzV2l0aEludC5zaXplID09PSAyKSB7XG4gICAgc3RyZW5ndGggKz0gODtcbiAgfVxuICBpZiAocm93c1dpdGhTdWIuc2l6ZSA+PSAyKSB7XG4gICAgc3RyZW5ndGggKz0gNTtcbiAgfVxuXG4gIGNvbnN0IHRvdGFsSW1wdXJpdGllcyA9IGNvdW50cy5TbiArIGNvdW50cy5abiArIGNvdW50cy5OaSArIGNvdW50cy5DO1xuICBpZiAodG90YWxJbXB1cml0aWVzID4gOSkge1xuICAgIGNvbnN0IGV4Y2VzcyA9IHRvdGFsSW1wdXJpdGllcyAtIDk7XG4gICAgYnJpdHRsZW5lc3MgKz0gZXhjZXNzICogMTA7XG4gICAgY29uZHVjdGl2aXR5IC09IGV4Y2VzcyAqIDU7XG4gIH1cblxuICBzdHJlbmd0aCA9IE1hdGgubWF4KDUsIE1hdGgubWluKDk5LCBNYXRoLnJvdW5kKHN0cmVuZ3RoKSkpO1xuICBjb25kdWN0aXZpdHkgPSBNYXRoLm1heCg4LCBNYXRoLm1pbig5OSwgTWF0aC5yb3VuZChjb25kdWN0aXZpdHkpKSk7XG4gIGJyaXR0bGVuZXNzID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKGJyaXR0bGVuZXNzKSkpO1xuXG4gIGNvbnN0IGlzQnJpdHRsZUZhaWwgPSBicml0dGxlbmVzcyA+IDc4O1xuICBjb25zdCBzbGlwTG9ja1JhdGlvID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgKHN0cmVuZ3RoIC0gMjIpIC8gNjgpKTtcblxuICAvLyBJZGVudGlmeSBjYW5vbmljYWwgYWxsb3kgZm9yIENvZGV4XG4gIGxldCBpZGVudGlmaWVkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBpZiAoYmFzZU1ldGFsID09PSAnQ3UnKSB7XG4gICAgaWYgKHRvdGFsSW1wdXJpdGllcyA9PT0gMCkge1xuICAgICAgaWRlbnRpZmllZElkID0gJ3B1cmVfY29wcGVyJztcbiAgICB9IGVsc2UgaWYgKGNvdW50cy5TbiA+PSAyICYmIGNvdW50cy5TbiA8PSA2ICYmIGNvdW50cy5DID09PSAwICYmIGNvdW50cy5TbiA+PSBjb3VudHMuWm4gJiYgY291bnRzLlNuID49IGNvdW50cy5OaSkge1xuICAgICAgaWRlbnRpZmllZElkID0gJ2Jyb256ZSc7XG4gICAgfSBlbHNlIGlmIChjb3VudHMuWm4gPj0gMyAmJiBjb3VudHMuWm4gPD0gNiAmJiBjb3VudHMuQyA9PT0gMCAmJiBjb3VudHMuU24gPT09IDApIHtcbiAgICAgIGlkZW50aWZpZWRJZCA9ICdicmFzcyc7XG4gICAgfSBlbHNlIGlmIChjb3VudHMuTmkgPj0gMyAmJiBjb3VudHMuTmkgPD0gNiAmJiBjb3VudHMuQyA9PT0gMCAmJiBjb3VudHMuU24gPT09IDApIHtcbiAgICAgIGlkZW50aWZpZWRJZCA9ICdjdXByb25pY2tlbCc7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGlmIChjb3VudHMuTmkgPj0gMiAmJiBjb3VudHMuQyA+PSAyICYmICFpc0JyaXR0bGVGYWlsKSB7XG4gICAgICBpZGVudGlmaWVkSWQgPSAnbmlja2VsX3N0ZWVsJztcbiAgICB9IGVsc2UgaWYgKGNvdW50cy5DID49IDUgJiYgY291bnRzLkMgPD0gNiAmJiAhaXNCcml0dGxlRmFpbCkge1xuICAgICAgaWRlbnRpZmllZElkID0gJ2hpZ2hfY2FyYm9uX3N0ZWVsJztcbiAgICB9IGVsc2UgaWYgKGNvdW50cy5DID49IDIgJiYgY291bnRzLkMgPD0gNCAmJiAhaXNCcml0dGxlRmFpbCkge1xuICAgICAgaWRlbnRpZmllZElkID0gJ21pbGRfc3RlZWwnO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGlkZW50aWZpZWRBbGxveSA9IGlkZW50aWZpZWRJZFxuICAgID8gQUxMT1lfQ09ERVguZmluZCgoYSkgPT4gYS5pZCA9PT0gaWRlbnRpZmllZElkKSA/PyBudWxsXG4gICAgOiBudWxsO1xuXG4gIHJldHVybiB7XG4gICAgc3RyZW5ndGgsXG4gICAgY29uZHVjdGl2aXR5LFxuICAgIGJyaXR0bGVuZXNzLFxuICAgIGlzQnJpdHRsZUZhaWwsXG4gICAgaWRlbnRpZmllZEFsbG95LFxuICAgIGNvdW50cyxcbiAgICBzbGlwTG9ja1JhdGlvLFxuICB9O1xufVxuIiwgImV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3RvbmdzX3BpY2t1cCdcbiAgfCAnYXRvbV9wbGFjZSdcbiAgfCAnYXRvbV9yZW1vdmUnXG4gIHwgJ2hhbW1lcl9jbGFuZydcbiAgfCAnc3BhcmtfZmFpbCdcbiAgfCAnY2lyY3VpdF9zdWNjZXNzJ1xuICB8ICdjbGFtcF9sb2NrJ1xuICB8ICdicm93bm91dF93YXJuJ1xuICB8ICdjb2RleF91bmxvY2snXG4gIHwgJ3VpX2NsaWNrJztcblxuY29uc3QgU0ZYX1VSTFM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIHRvbmdzX3BpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfdG9uZ3NfcGlja3VwLndhdicsXG4gIGF0b21fcGxhY2U6ICdhc3NldHMvYXVkaW8vc2Z4X2F0b21fcGxhY2Uud2F2JyxcbiAgYXRvbV9yZW1vdmU6ICdhc3NldHMvYXVkaW8vc2Z4X2F0b21fcmVtb3ZlLndhdicsXG4gIGhhbW1lcl9jbGFuZzogJ2Fzc2V0cy9hdWRpby9zZnhfaGFtbWVyX2NsYW5nLndhdicsXG4gIHNwYXJrX2ZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X3NwYXJrX2ZhaWwud2F2JyxcbiAgY2lyY3VpdF9zdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaXJjdWl0X3N1Y2Nlc3Mud2F2JyxcbiAgY2xhbXBfbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xhbXBfbG9jay53YXYnLFxuICBicm93bm91dF93YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF9icm93bm91dF93YXJuLndhdicsXG4gIGNvZGV4X3VubG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfY29kZXhfdW5sb2NrLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEZvcmdlQXVkaW8ge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcbiAgcHVibGljIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgICAgIHRoaXMuaW5pdEJnbSgpO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5iZ21FbCAmJiAhdGhpcy5tdXRlZCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdEJnbSgpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2ZvcmdlX2JnbS5tcDMnKTtcbiAgICBlbC5sb29wID0gdHJ1ZTtcbiAgICBlbC52b2x1bWUgPSAwLjI4O1xuICAgIHRoaXMuYmdtRWwgPSBlbDtcbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIGVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX1VSTFMpIGFzIFtTZnhLZXksIHN0cmluZ11bXTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIHVybF0gb2YgZW50cmllcykge1xuICAgICAgZmV0Y2godXJsKVxuICAgICAgICAudGhlbigocikgPT4gKHIub2sgPyByLmFycmF5QnVmZmVyKCkgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gKGJ1ZiAmJiB0aGlzLmN0eCA/IHRoaXMuY3R4LmRlY29kZUF1ZGlvRGF0YShidWYpIDogbnVsbCkpXG4gICAgICAgIC50aGVuKChkZWNvZGVkKSA9PiB7XG4gICAgICAgICAgaWYgKGRlY29kZWQpIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBkZWNvZGVkKTtcbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSwgcGl0Y2hKaXR0ZXIgPSAwLjA0KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHRoaXMudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYnVmZmVyID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmZmVyKSByZXR1cm47XG5cbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgaWYgKHBpdGNoSml0dGVyID4gMCkge1xuICAgICAgICBzcmMucGxheWJhY2tSYXRlLnZhbHVlID0gMSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogcGl0Y2hKaXR0ZXI7XG4gICAgICB9XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KDApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGNvbnRleHQgZWRnZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIGlmIChtdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBmb3JnZUF1ZGlvID0gbmV3IEZvcmdlQXVkaW8oKTtcbiIsICJjb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBlcnNpc3RlZFByb2dyZXNzIHtcbiAgc2NoZW1hVmVyc2lvbjogbnVtYmVyO1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdFN0cmVhazogbnVtYmVyO1xuICB1bmxvY2tlZENvZGV4OiBzdHJpbmdbXTtcbn1cblxuY29uc3QgREVGQVVMVF9QUk9HUkVTUzogUGVyc2lzdGVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMSxcbiAgdW5sb2NrZWRDb2RleDogW10sXG59O1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdtZXRhbGxpY19zZWFfcHJvZ3Jlc3NfdjEnO1xuXG5hc3luYyBmdW5jdGlvbiByZWFkS2V5PFQ+KGtleTogc3RyaW5nLCBmYWxsYmFjazogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGYpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGYuZ2V0PFQ+KGtleSwgZmFsbGJhY2spLFxuICAgICAgICBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKGZhbGxiYWNrKSwgMzUwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiByZXMgPz8gZmFsbGJhY2s7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gZmFsbGJhY2s7XG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdykgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlIGFjY2Vzc1xuICB9XG4gIHJldHVybiAobWVtb3J5U3RvcmUuZ2V0KGtleSkgYXMgVCkgPz8gZmFsbGJhY2s7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHdyaXRlS2V5KGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IFByb21pc2U8dm9pZD4ge1xuICBtZW1vcnlTdG9yZS5zZXQoa2V5LCB2YWx1ZSk7XG4gIGNvbnN0IHBmID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZikge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBwZi5zZXQoa2V5LCB2YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBiZWxvd1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIEpTT04uc3RyaW5naWZ5KHZhbHVlKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHF1b3RhIG9yIHNhbmRib3ggcmVzdHJpY3Rpb25zXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcygpOiBQcm9taXNlPFBlcnNpc3RlZFByb2dyZXNzPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IHJlYWRLZXk8UGFydGlhbDxQZXJzaXN0ZWRQcm9ncmVzcz4gfCBudWxsPihTVE9SQUdFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9QUk9HUkVTUywgdW5sb2NrZWRDb2RleDogW10gfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMSwgTnVtYmVyKHJhdy5iZXN0U3RyZWFrKSkgOiAxLFxuICAgIHVubG9ja2VkQ29kZXg6IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkQ29kZXgpXG4gICAgICA/IHJhdy51bmxvY2tlZENvZGV4LmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFBlcnNpc3RlZFByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHdyaXRlS2V5KFNUT1JBR0VfS0VZLCBwcm9ncmVzcyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBQZXJzaXN0ZWRQcm9ncmVzcyk6ICgpID0+IHZvaWQge1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGY/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gcGYub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTVE9SQUdFX0tFWV06IGdldFNuYXBzaG90KCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCB7IEFMTE9ZX0NPREVYLCBnZXRPcmRlckJ5SW5kZXggfSBmcm9tICcuL2RhdGEvY2hlbWlzdHJ5JztcbmltcG9ydCB7IGZvcmdlQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEZvcmdlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Gb3JnZVNjZW5lJztcbmltcG9ydCB7IEdhbWVSdW50aW1lU3RhdGUsIEltcHVyaXR5S2luZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogRm9yZ2VTY2VuZTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGh1ZFRvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQm90dG9tOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3dlclZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG93ZXJCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdHJlYWtWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9yZGVyVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9yZGVyQmFzZVBpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcVN0cmVuZ3RoOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXFDb25kOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvcmRlckhpbnQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvZGV4Q291bnQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk1vZGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkJhc2VUb2dnbGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGxpdmVTdHI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxpdmVDb25kOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsaXZlQWxsb3k6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJyb3dub3V0QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFtcEZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb2RleE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvZGV4R3JpZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYXRvbUJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W107XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IEZvcmdlU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG5cbiAgICB0aGlzLmh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICAgIHRoaXMuaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gICAgdGhpcy5wb3dlclZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcG93ZXItdmFsJykhO1xuICAgIHRoaXMucG93ZXJCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBvd2VyLWJhcicpITtcbiAgICB0aGlzLnNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWwnKSE7XG4gICAgdGhpcy5zdHJlYWtWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhay12YWwnKSE7XG4gICAgdGhpcy5vcmRlclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZGVyLXRpdGxlJykhO1xuICAgIHRoaXMub3JkZXJCYXNlUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1iYXNlLXBpbGwnKSE7XG4gICAgdGhpcy5yZXFTdHJlbmd0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXEtc3RyZW5ndGgnKSE7XG4gICAgdGhpcy5yZXFDb25kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcS1jb25kJykhO1xuICAgIHRoaXMub3JkZXJIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZGVyLWhpbnQnKSE7XG4gICAgdGhpcy5jb2RleENvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvZGV4LWNvdW50JykhO1xuICAgIHRoaXMuYnRuTW9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbW9kZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQmFzZVRvZ2dsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmFzZS10b2dnbGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmxpdmVTdHIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1zdHInKSE7XG4gICAgdGhpcy5saXZlQ29uZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaXZlLWNvbmQnKSE7XG4gICAgdGhpcy5saXZlQWxsb3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1hbGxveScpITtcbiAgICB0aGlzLmJyb3dub3V0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jyb3dub3V0LWJhbm5lcicpITtcbiAgICB0aGlzLmNsYW1wRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFtcC1maWxsJykhO1xuICAgIHRoaXMudG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcbiAgICB0aGlzLmdhbWVvdmVyU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zdW1tYXJ5JykhO1xuICAgIHRoaXMuY29kZXhPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvZGV4LW92ZXJsYXknKSE7XG4gICAgdGhpcy5jb2RleEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29kZXgtZ3JpZCcpITtcbiAgICB0aGlzLmF0b21CdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmF0b20tYnRuJykpO1xuXG4gICAgLy8gVG91Y2gtZnJpZW5kbHkgZGV2aWNlLWF3YXJlIGNvbnRyb2wgaGludCBvbiBUaXRsZSBzY3JlZW5cbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgY29uc3QgdGl0bGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpbnQnKTtcbiAgICBpZiAodGl0bGVIaW50ICYmIGlzQ29hcnNlKSB7XG4gICAgICB0aXRsZUhpbnQudGV4dENvbnRlbnQgPSAnVGFwIG9yIGRyYWcgYXRvbXMgb250byBsYXR0aWNlIHNpdGVzIFx1MDBCNyBUYXAgQ0xBTVAgcmFwaWRseSBkdXJpbmcgYnJvd25vdXRzJztcbiAgICB9XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnNjZW5lLmJ1cy5vbignc3RhdGVDaGFuZ2VkJywgKHN0YXRlOiBHYW1lUnVudGltZVN0YXRlKSA9PiB0aGlzLnJlbmRlcihzdGF0ZSkpO1xuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCd0b2FzdCcsIChwYXlsb2FkOiB7IHRleHQ6IHN0cmluZzsga2luZDogJ3N1Y2Nlc3MnIHwgJ2ZhaWwnIHwgJ2NvZGV4JyB9KSA9PlxuICAgICAgdGhpcy5zaG93VG9hc3QocGF5bG9hZC50ZXh0LCBwYXlsb2FkLmtpbmQpXG4gICAgKTtcblxuICAgIHRoaXMucmVuZGVyKHRoaXMuc2NlbmUuZ2V0UnVudGltZVN0YXRlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtb3JkZXJzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydE9yZGVycygpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtc2FuZGJveCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRTYW5kYm94KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydE9yZGVycygpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ28tc2FuZGJveCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRTYW5kYm94KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdHJpa2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnRyaWdnZXJTdHJpa2UoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsZWFyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5jbGVhckxhdHRpY2UoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsYW1wJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyQ2xhbXAoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bk1vZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnRvZ2dsZU1vZGUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkJhc2VUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnRvZ2dsZUJhc2VNZXRhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGZvcmdlQXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGZvcmdlQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9mZicgOiAnU0ZYIE9uJztcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29kZXgnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBmb3JnZUF1ZGlvLnVubG9jaygpO1xuICAgICAgZm9yZ2VBdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICB0aGlzLnJlbmRlckNvZGV4KHRoaXMuc2NlbmUuZ2V0UnVudGltZVN0YXRlKCkudW5sb2NrZWRDb2RleCk7XG4gICAgICB0aGlzLmNvZGV4T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvZGV4LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZm9yZ2VBdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNDUpO1xuICAgICAgdGhpcy5jb2RleE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5jb2RleE92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmNvZGV4T3ZlcmxheSkge1xuICAgICAgICB0aGlzLmNvZGV4T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuYXRvbUJ1dHRvbnMpIHtcbiAgICAgIGNvbnN0IGF0b20gPSBidG4uZGF0YXNldC5hdG9tIGFzIEltcHVyaXR5S2luZDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zZWxlY3RJbXB1cml0eShhdG9tLCB0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnNlbGVjdEltcHVyaXR5KGF0b20sIGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHN0YXRlOiBHYW1lUnVudGltZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcGxheWluZyA9IHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFwbGF5aW5nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcGxheWluZyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5nYW1lb3ZlclN1bW1hcnkudGV4dENvbnRlbnQgPSBgUmVwdXRhdGlvbjogJHtzdGF0ZS5zY29yZX0gXHUwMEI3IEhpZ2ggU2NvcmU6ICR7c3RhdGUuaGlnaFNjb3JlfSBcdTAwQjcgQmVzdCBTdHJlYWs6IFx1MDBENyR7c3RhdGUuYmVzdFN0cmVha30gXHUwMEI3IENvZGV4OiAke3N0YXRlLnVubG9ja2VkQ29kZXgubGVuZ3RofS8ke0FMTE9ZX0NPREVYLmxlbmd0aH1gO1xuICAgIH1cblxuICAgIC8vIFBvd2VyIE1ldGVyXG4gICAgdGhpcy5wb3dlclZhbC50ZXh0Q29udGVudCA9IHN0YXRlLm1vZGUgPT09ICdzYW5kYm94JyA/ICdTQU5EQk9YJyA6IGAke3N0YXRlLnBvd2VyfSVgO1xuICAgIHRoaXMucG93ZXJCYXIuc3R5bGUud2lkdGggPSBgJHtzdGF0ZS5tb2RlID09PSAnc2FuZGJveCcgPyAxMDAgOiBzdGF0ZS5wb3dlcn0lYDtcbiAgICB0aGlzLnBvd2VyQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIHN0YXRlLm1vZGUgPT09ICdvcmRlcnMnICYmIHN0YXRlLnBvd2VyIDw9IDMwKTtcblxuICAgIC8vIFNjb3JlICYgU3RyZWFrXG4gICAgdGhpcy5zY29yZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5zdHJlYWtWYWwudGV4dENvbnRlbnQgPSBgXHUwMEQ3JHtzdGF0ZS5zdHJlYWt9YDtcblxuICAgIC8vIENvZGV4IGNvdW50ZXJcbiAgICB0aGlzLmNvZGV4Q291bnQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS51bmxvY2tlZENvZGV4Lmxlbmd0aH0vJHtBTExPWV9DT0RFWC5sZW5ndGh9YDtcblxuICAgIC8vIE1vZGUgYnV0dG9uc1xuICAgIHRoaXMuYnRuTW9kZS50ZXh0Q29udGVudCA9IHN0YXRlLm1vZGUgPT09ICdvcmRlcnMnID8gJ1NhbmRib3gnIDogJ09yZGVycyc7XG4gICAgdGhpcy5idG5CYXNlVG9nZ2xlLnN0eWxlLmRpc3BsYXkgPSBzdGF0ZS5tb2RlID09PSAnc2FuZGJveCcgPyAnaW5saW5lLWZsZXgnIDogJ25vbmUnO1xuICAgIHRoaXMuYnRuQmFzZVRvZ2dsZS50ZXh0Q29udGVudCA9IGBCYXNlOiAke3N0YXRlLmJhc2VNZXRhbH1gO1xuXG4gICAgLy8gT3JkZXIgT2JqZWN0aXZlIGNhcmRcbiAgICBpZiAoc3RhdGUubW9kZSA9PT0gJ29yZGVycycpIHtcbiAgICAgIGNvbnN0IG9yZGVyID0gZ2V0T3JkZXJCeUluZGV4KHN0YXRlLm9yZGVySW5kZXgpO1xuICAgICAgdGhpcy5vcmRlclRpdGxlLnRleHRDb250ZW50ID0gb3JkZXIudGl0bGU7XG4gICAgICB0aGlzLm9yZGVyQmFzZVBpbGwudGV4dENvbnRlbnQgPSBgQmFzZTogJHtvcmRlci5iYXNlTWV0YWx9YDtcbiAgICAgIHRoaXMucmVxU3RyZW5ndGgudGV4dENvbnRlbnQgPSBgU3RyZW5ndGggXHUyMjY1ICR7b3JkZXIubWluU3RyZW5ndGh9JWA7XG4gICAgICB0aGlzLnJlcUNvbmQudGV4dENvbnRlbnQgPSBgQ29uZHVjdGl2aXR5IFx1MjI2NSAke29yZGVyLm1pbkNvbmR1Y3Rpdml0eX0lYDtcbiAgICAgIHRoaXMucmVxU3RyZW5ndGguY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICAgJ21ldCcsXG4gICAgICAgIHN0YXRlLmV2YWx1YXRpb24uc3RyZW5ndGggPj0gb3JkZXIubWluU3RyZW5ndGggJiYgIXN0YXRlLmV2YWx1YXRpb24uaXNCcml0dGxlRmFpbFxuICAgICAgKTtcbiAgICAgIHRoaXMucmVxQ29uZC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgICAnbWV0JyxcbiAgICAgICAgc3RhdGUuZXZhbHVhdGlvbi5jb25kdWN0aXZpdHkgPj0gb3JkZXIubWluQ29uZHVjdGl2aXR5XG4gICAgICApO1xuICAgICAgdGhpcy5vcmRlckhpbnQudGV4dENvbnRlbnQgPSBvcmRlci5oaW50O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9yZGVyVGl0bGUudGV4dENvbnRlbnQgPSAnRnJlZSBDaGVtaXN0cnkgU2FuZGJveCc7XG4gICAgICB0aGlzLm9yZGVyQmFzZVBpbGwudGV4dENvbnRlbnQgPSBgQmFzZTogJHtzdGF0ZS5iYXNlTWV0YWx9YDtcbiAgICAgIHRoaXMucmVxU3RyZW5ndGgudGV4dENvbnRlbnQgPSBgQnJpdHRsZTogJHtzdGF0ZS5ldmFsdWF0aW9uLmJyaXR0bGVuZXNzfSVgO1xuICAgICAgdGhpcy5yZXFDb25kLnRleHRDb250ZW50ID0gYFNsaXAgTG9jazogJHtNYXRoLnJvdW5kKHN0YXRlLmV2YWx1YXRpb24uc2xpcExvY2tSYXRpbyAqIDEwMCl9JWA7XG4gICAgICB0aGlzLnJlcVN0cmVuZ3RoLmNsYXNzTGlzdC50b2dnbGUoJ21ldCcsICFzdGF0ZS5ldmFsdWF0aW9uLmlzQnJpdHRsZUZhaWwpO1xuICAgICAgdGhpcy5yZXFDb25kLmNsYXNzTGlzdC50b2dnbGUoJ21ldCcsIHN0YXRlLmV2YWx1YXRpb24uY29uZHVjdGl2aXR5ID49IDUwKTtcbiAgICAgIHRoaXMub3JkZXJIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1N3aXRjaCBiZXR3ZWVuIEN1IGFuZCBGZSwgaW5zZXJ0IHN1YnN0aXR1dGlvbmFsIG9yIGludGVyc3RpdGlhbCBhdG9tcywgYW5kIHN0cmlrZSB0byBkaXNjb3ZlciBhbGwgNyBDb2RleCBhbGxveXMhJztcbiAgICB9XG5cbiAgICAvLyBMaXZlIFRlbGVtZXRyeVxuICAgIHRoaXMubGl2ZVN0ci50ZXh0Q29udGVudCA9IGAke3N0YXRlLmV2YWx1YXRpb24uc3RyZW5ndGh9JWA7XG4gICAgdGhpcy5saXZlU3RyLnN0eWxlLmNvbG9yID0gc3RhdGUuZXZhbHVhdGlvbi5pc0JyaXR0bGVGYWlsID8gJyNmZjZiNmInIDogJyNmN2VmZTYnO1xuICAgIHRoaXMubGl2ZUNvbmQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5ldmFsdWF0aW9uLmNvbmR1Y3Rpdml0eX0lYDtcbiAgICB0aGlzLmxpdmVBbGxveS50ZXh0Q29udGVudCA9IHN0YXRlLmV2YWx1YXRpb24uaXNCcml0dGxlRmFpbFxuICAgICAgPyAnQnJpdHRsZSAoT3ZlcmxvYWRlZCEpJ1xuICAgICAgOiBzdGF0ZS5ldmFsdWF0aW9uLmlkZW50aWZpZWRBbGxveVxuICAgICAgPyBzdGF0ZS5ldmFsdWF0aW9uLmlkZW50aWZpZWRBbGxveS5uYW1lXG4gICAgICA6IGBDdXN0b20gJHtzdGF0ZS5iYXNlTWV0YWx9IEFsbG95YDtcblxuICAgIC8vIFNlbGVjdGVkIGF0b20gYnV0dG9uXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5hdG9tQnV0dG9ucykge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgYnRuLmRhdGFzZXQuYXRvbSA9PT0gc3RhdGUuc2VsZWN0ZWRJbXB1cml0eSk7XG4gICAgfVxuXG4gICAgLy8gQnJvd25vdXQgYWxlcnQgYmFyXG4gICAgdGhpcy5icm93bm91dEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwbGF5aW5nICYmIHN0YXRlLmJyb3dub3V0QWN0aXZlKTtcbiAgICB0aGlzLmNsYW1wRmlsbC5zdHlsZS53aWR0aCA9IGAke3N0YXRlLmNsYW1wUHJvZ3Jlc3N9JWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvZGV4KHVubG9ja2VkSWRzOiBzdHJpbmdbXSk6IHZvaWQge1xuICAgIGNvbnN0IHVubG9ja2VkID0gbmV3IFNldCh1bmxvY2tlZElkcyk7XG4gICAgdGhpcy5jb2RleEdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIEFMTE9ZX0NPREVYKSB7XG4gICAgICBjb25zdCBpc1VubG9ja2VkID0gdW5sb2NrZWQuaGFzKGVudHJ5LmlkKTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGNvZGV4LWNhcmQgJHtpc1VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICdsb2NrZWQnfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGlzVW5sb2NrZWRcbiAgICAgICAgPyBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LWNhcmQtdGl0bGVcIj4ke2VudHJ5Lm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LWZvcm11bGFcIj4ke2VudHJ5LmZvcm11bGF9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LWRlc2NcIj4ke2VudHJ5LmNoZW1pc3RyeU5vdGV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LXN0YXRzXCI+XG4gICAgICAgICAgICA8c3Bhbj4ke2VudHJ5LnRhcmdldFN0cmVuZ3RoTGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+JHtlbnRyeS50YXJnZXRDb25kdWN0aXZpdHlMYWJlbH08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGBcbiAgICAgICAgOiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LWNhcmQtdGl0bGVcIj4/Pz8gKCR7ZW50cnkuYmFzZU1ldGFsfSBBbGxveSk8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtZm9ybXVsYVwiPlVuZGlzY292ZXJlZCBFbnRyeTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb2RleC1kZXNjXCI+Rm9yZ2UgdGhpcyBhbGxveSBvbiB0aGUgYW52aWwgd29ya2JlbmNoIHRvIHVubG9jayBpdHMgYXRvbWljIGJvbmRpbmcgYXJjaGl2ZS48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtc3RhdHNcIj5cbiAgICAgICAgICAgIDxzcGFuPkJhc2U6ICR7ZW50cnkuYmFzZU1ldGFsfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPkxvY2tlZDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIHRoaXMuY29kZXhHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KHRleHQ6IHN0cmluZywga2luZDogJ3N1Y2Nlc3MnIHwgJ2ZhaWwnIHwgJ2NvZGV4Jyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NOYW1lID0gYGh1ZC1wbGF0ZSB2aXNpYmxlICR7a2luZH1gO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgMzQwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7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TUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUVELFFBQUksYUFBYSxVQUFVO0FBRzNCLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXLGdCQUFnQjtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIscUJBQVcsUUFBUSxFQUFFO0FBQUEsUUFDdkI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sYUFBSyxNQUFNLE1BQU0sWUFBWTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8sWUFBWTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxjQUFjO0FBQ1osbUJBQVcsWUFBWTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxlQUFlO0FBQ2IsbUJBQVcsYUFBYTtBQUFBLE1BQzFCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxtQkFBVyxjQUFjO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGVBQWU7QUFDYixtQkFBVyxhQUFhO0FBQUEsTUFDMUI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
