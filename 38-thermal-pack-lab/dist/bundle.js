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

  // ../tmp/pf-build-phaser-shim-OaoFtI/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-OaoFtI/phaser-global-shim.cjs"(exports, module) {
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

  // src/platform.ts
  var STORAGE_KEY = "thermal_pack_lab_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    completedOrders: {},
    activeOrderId: "order_01",
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY);
      return mem ? JSON.parse(mem) : null;
    }
  }
  function writeLocalFallback(value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      memoryFallback.set(STORAGE_KEY, serialized);
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
      completedOrders: obj.completedOrders && typeof obj.completedOrders === "object" ? { ...obj.completedOrders } : {},
      activeOrderId: typeof obj.activeOrderId === "string" && obj.activeOrderId.startsWith("order_") ? obj.activeOrderId : "order_01",
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const result = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      }
      return sanitizeSave(readLocalFallback());
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  function persistSaveData(data) {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        void storage.set(STORAGE_KEY, data);
      } else {
        writeLocalFallback(data);
      }
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: getSnapshot()
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/chemistry.ts
  var AMBIENT_TEMP_C = 20;
  var REAGENTS = [
    {
      id: "nh4no3",
      name: "Ammonium Nitrate",
      shortName: "Ammonium Nitrate",
      formula: "NH\u2084NO\u2083",
      type: "endothermic",
      deltaH: 25.7,
      ea: 42,
      compatibleActivator: "water",
      maxDeltaTempC: -29,
      // down to -9°C at 100% fill
      pressureFactor: 68,
      color: 14742270,
      colorCss: "#bae6fd",
      description: "Strong endothermic salt used in rapid alpine cold packs."
    },
    {
      id: "urea",
      name: "Urea",
      shortName: "Urea",
      formula: "CO(NH\u2082)\u2082",
      type: "endothermic",
      deltaH: 15.3,
      ea: 32,
      compatibleActivator: "water",
      maxDeltaTempC: -17.5,
      // down to +2.5°C at 100% fill
      pressureFactor: 42,
      color: 15792639,
      colorCss: "#e0f2fe",
      description: "Gentle endothermic cooling with low internal pouch pressure."
    },
    {
      id: "cacl2",
      name: "Calcium Chloride",
      shortName: "Calcium Chloride",
      formula: "CaCl\u2082",
      type: "exothermic",
      deltaH: -81.3,
      ea: 36,
      compatibleActivator: "water",
      maxDeltaTempC: 54,
      // up to 74°C at 100% fill
      pressureFactor: 86,
      color: 16701354,
      colorCss: "#fdba74",
      description: "High-output exothermic salt; generates intense heat and pressure."
    },
    {
      id: "mgso4",
      name: "Magnesium Sulfate",
      shortName: "Mag. Sulfate",
      formula: "MgSO\u2084",
      type: "exothermic",
      deltaH: -91.2,
      ea: 40,
      compatibleActivator: "water",
      maxDeltaTempC: 60,
      // up to 80°C at 100% fill
      pressureFactor: 94,
      color: 16772565,
      colorCss: "#fed7aa",
      description: "Anhydrous exothermic salt for extreme polar summit heating."
    },
    {
      id: "fe_nacl",
      name: "Iron + Salt",
      shortName: "Iron + Salt",
      formula: "Fe + NaCl",
      type: "exothermic",
      deltaH: -48.5,
      ea: 28,
      compatibleActivator: "oxygen",
      maxDeltaTempC: 38,
      // up to 58°C at 100% fill
      pressureFactor: 45,
      color: 13358561,
      colorCss: "#94a3b8",
      description: "Steady air-activated iron oxidation ideal for arctic hand warmers."
    },
    {
      id: "na_acetate",
      name: "Sodium Acetate",
      shortName: "Sodium Acetate",
      formula: "CH\u2083COONa",
      type: "exothermic",
      deltaH: -19.7,
      ea: 24,
      compatibleActivator: "click_disc",
      maxDeltaTempC: 35,
      // up to 55°C at 100% fill
      pressureFactor: 38,
      color: 16708551,
      colorCss: "#fde68a",
      description: "Supersaturated crystallization gel triggered by a metal click-disc."
    }
  ];
  var ACTIVATORS = [
    {
      id: "water",
      name: "Water Blister",
      shortName: "H\u2082O Blister",
      formula: "H\u2082O",
      color: 3718648
    },
    {
      id: "oxygen",
      name: "Oxygen Vent",
      shortName: "O\u2082 Vent",
      formula: "O\u2082",
      color: 9741240
    },
    {
      id: "click_disc",
      name: "Click-Disc",
      shortName: "Click-Disc",
      formula: "Snap",
      color: 16498468
    }
  ];
  var FILL_RATIOS = [
    { value: 0.4, label: "40%" },
    { value: 0.65, label: "65%" },
    { value: 0.85, label: "85%" },
    { value: 1, label: "100%" }
  ];
  var POUCH_MATERIALS = [
    {
      id: "vinyl",
      name: "Standard Vinyl",
      shortName: "Vinyl (2.0m)",
      maxPressurePsi: 66,
      maxDropMeters: 2,
      accentColor: 9741240,
      bodyColor: 3359061
    },
    {
      id: "tpu",
      name: "Double-Seam TPU",
      shortName: "TPU (3.2m)",
      maxPressurePsi: 86,
      maxDropMeters: 3.2,
      accentColor: 3718648,
      bodyColor: 1976635
    },
    {
      id: "kevlar",
      name: "Alpine Ripstop Kevlar",
      shortName: "Kevlar (5.0m)",
      maxPressurePsi: 118,
      maxDropMeters: 5,
      accentColor: 16486972,
      bodyColor: 1976635
    }
  ];
  var ORDERS = [
    {
      id: "order_01",
      code: "ORD-01",
      title: "Hiker Ankle Cold Pack",
      client: "Cascade Trail Rescue",
      requiredType: "endothermic",
      targetMinC: -5,
      targetMaxC: 5,
      dropHeightM: 1.5,
      hint: "Needs Endothermic (+\u0394H) salt + H\u2082O blister to chill down to ~0\xB0C."
    },
    {
      id: "order_02",
      code: "ORD-02",
      title: "Arctic Hand Warmer",
      client: "Svalbard Polar Team",
      requiredType: "exothermic",
      targetMinC: 45,
      targetMaxC: 60,
      dropHeightM: 2,
      hint: "Needs Exothermic (-\u0394H) reaction. Try Iron + O\u2082 Vent, Sodium Acetate + Click-Disc, or CaCl\u2082 + H\u2082O."
    },
    {
      id: "order_03",
      code: "ORD-03",
      title: "Gentle Wrist Compress",
      client: "Alpine Ski Patrol",
      requiredType: "endothermic",
      targetMinC: 6,
      targetMaxC: 14,
      dropHeightM: 2,
      hint: "Mild endothermic cooling (+\u0394H). Tune fill ratio with Urea or NH\u2084NO\u2083 + H\u2082O."
    },
    {
      id: "order_04",
      code: "ORD-04",
      title: "Basecamp Boot Heater",
      client: "Denali Ice Climbers",
      requiredType: "exothermic",
      targetMinC: 50,
      targetMaxC: 64,
      dropHeightM: 3,
      hint: "High-impact 3.0m drop requires Double-Seam TPU or Kevlar pouch seal!"
    },
    {
      id: "order_05",
      code: "ORD-05",
      title: "Rescue Cryo-Splint",
      client: "Glacier Medevac",
      requiredType: "endothermic",
      targetMinC: -10,
      targetMaxC: -2,
      dropHeightM: 3.5,
      hint: "Deep sub-zero endothermic cooling: Ammonium Nitrate + H\u2082O at high fill + Kevlar seal."
    },
    {
      id: "order_06",
      code: "ORD-06",
      title: "Polar Beacon Heater",
      client: "Antarctic Weather Ops",
      requiredType: "exothermic",
      targetMinC: 66,
      targetMaxC: 82,
      dropHeightM: 4.5,
      hint: "Extreme heat & 4.5m drop: CaCl\u2082 or MgSO\u2084 + H\u2082O at 85\u2013100% fill inside Kevlar pouch."
    }
  ];
  function getReagent(id) {
    return REAGENTS.find((r) => r.id === id) ?? REAGENTS[0];
  }
  function getActivator(id) {
    return ACTIVATORS.find((a) => a.id === id) ?? ACTIVATORS[0];
  }
  function getPouchMaterial(id) {
    return POUCH_MATERIALS.find((p) => p.id === id) ?? POUCH_MATERIALS[0];
  }
  function getOrder(id) {
    return ORDERS.find((o) => o.id === id) ?? ORDERS[0];
  }
  function computeReactionPhysics(config) {
    const reagent = getReagent(config.reagentId);
    const pouch = getPouchMaterial(config.pouchId);
    const compatible = reagent.compatibleActivator === config.activatorId;
    if (!compatible) {
      return {
        compatible: false,
        peakTempC: AMBIENT_TEMP_C,
        peakPressurePsi: 16,
        effectiveDeltaH: 0,
        willBurstOnActivation: false
      };
    }
    const deltaT = reagent.maxDeltaTempC * config.fillRatio;
    const peakTempC = Math.round((AMBIENT_TEMP_C + deltaT) * 10) / 10;
    const peakPressurePsi = Math.round(14 + reagent.pressureFactor * config.fillRatio);
    const effectiveDeltaH = Math.round(reagent.deltaH * config.fillRatio * 10) / 10;
    const willBurstOnActivation = peakPressurePsi > pouch.maxPressurePsi;
    return {
      compatible: true,
      peakTempC,
      peakPressurePsi,
      effectiveDeltaH,
      willBurstOnActivation
    };
  }

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    sim;
    bgImage;
    snowGfx;
    benchGfx;
    pouchGfx;
    fxGfx;
    thermalGfx;
    alarmGfx;
    pouchLabel;
    thermalTempText;
    heatFlowText;
    pouchHitZone;
    centerX = 640;
    benchY = 470;
    pouchScale = 1;
    snowFlakes = [];
    particles = [];
    spillBlobs = [];
    dropOffsetY = 0;
    squashX = 1;
    squashY = 1;
    pouchShake = 0;
    shockwaveRadius = 0;
    shockwaveAlpha = 0;
    elapsed = 0;
    onResizeBound;
    onReagentAdded;
    onPouchSealed;
    onReactionStarted;
    onDropProgress;
    onDropImpact;
    onLeak;
    onLeakCleared;
    onBenchReset;
    constructor() {
      super({ key: "LabScene" });
    }
    attachSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("alpine_lab", "assets/backgrounds/alpine_lab.png");
    }
    create() {
      this.particles = [];
      this.spillBlobs = [];
      this.dropOffsetY = 0;
      this.squashX = 1;
      this.squashY = 1;
      this.pouchShake = 0;
      this.shockwaveRadius = 0;
      this.shockwaveAlpha = 0;
      this.bgImage = this.add.image(0, 0, "alpine_lab").setOrigin(0.5, 0.5).setDepth(0);
      this.snowGfx = this.add.graphics().setDepth(1);
      this.benchGfx = this.add.graphics().setDepth(2);
      this.pouchGfx = this.add.graphics().setDepth(4);
      this.fxGfx = this.add.graphics().setDepth(5);
      this.thermalGfx = this.add.graphics().setDepth(6);
      this.alarmGfx = this.add.graphics().setDepth(8);
      this.pouchLabel = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f8fafc",
        align: "center"
      }).setOrigin(0.5).setDepth(5);
      this.thermalTempText = this.add.text(0, 0, "20.0\xB0C", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#e2e8f0",
        backgroundColor: "rgba(11, 18, 32, 0.82)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5).setDepth(7);
      this.heatFlowText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#38bdf8",
        backgroundColor: "rgba(11, 18, 32, 0.8)",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setDepth(7);
      this.pouchHitZone = this.add.zone(0, 0, 190, 220).setInteractive({ useHandCursor: true }).setDepth(9);
      this.pouchHitZone.on("pointerdown", () => {
        if (!this.sim) return;
        const snap = this.sim.getSnapshot();
        if (snap.screen === "playing") {
          this.sim.advanceBenchAction();
        }
      });
      this.initSnow();
      this.layout();
      this.onResizeBound = () => this.layout();
      this.scale.on("resize", this.onResizeBound);
      if (this.sim) {
        this.bindSimEvents();
      }
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        this.unbindSimEvents();
      });
    }
    bindSimEvents() {
      this.onReagentAdded = () => {
        const snap = this.sim.getSnapshot();
        const reagent = getReagent(snap.config.reagentId);
        for (let i = 0; i < 18; i++) {
          this.particles.push({
            x: this.centerX + import_phaser.default.Math.Between(-24, 24),
            y: this.benchY - 125 * this.pouchScale + import_phaser.default.Math.Between(-20, 0),
            vx: import_phaser.default.Math.FloatBetween(-25, 25),
            vy: import_phaser.default.Math.FloatBetween(60, 130),
            r: import_phaser.default.Math.FloatBetween(2.5, 4.5),
            color: reagent.color,
            alpha: 0.95,
            life: 0,
            maxLife: import_phaser.default.Math.FloatBetween(0.45, 0.75),
            gravity: 260
          });
        }
        this.squashX = 1.06;
        this.squashY = 0.94;
      };
      this.onPouchSealed = () => {
        this.squashX = 0.94;
        this.squashY = 1.06;
        for (let i = 0; i < 14; i++) {
          this.particles.push({
            x: this.centerX + import_phaser.default.Math.Between(-65, 65) * this.pouchScale,
            y: this.benchY - 102 * this.pouchScale,
            vx: import_phaser.default.Math.FloatBetween(-40, 40),
            vy: import_phaser.default.Math.FloatBetween(-50, -15),
            r: import_phaser.default.Math.FloatBetween(2, 3.5),
            color: 8246268,
            alpha: 0.85,
            life: 0,
            maxLife: 0.45,
            gravity: -20
          });
        }
      };
      this.onReactionStarted = () => {
        this.pouchShake = 0.25;
        const snap = this.sim.getSnapshot();
        const reagent = getReagent(snap.config.reagentId);
        const col = reagent.type === "endothermic" ? 3718648 : 16486972;
        for (let i = 0; i < 24; i++) {
          const ang = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
          const spd = import_phaser.default.Math.FloatBetween(35, 110);
          this.particles.push({
            x: this.centerX,
            y: this.benchY - 40 * this.pouchScale,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: import_phaser.default.Math.FloatBetween(2.5, 5),
            color: col,
            alpha: 0.9,
            life: 0,
            maxLife: 0.6,
            gravity: 0
          });
        }
      };
      this.onDropProgress = (p) => {
        const snap = this.sim.getSnapshot();
        const order = getOrder(snap.activeOrderId);
        const maxLift = Math.min(185, (90 + order.dropHeightM * 22) * this.pouchScale);
        if (p < 0.36) {
          const u = p / 0.36;
          const eased = 1 - (1 - u) * (1 - u);
          this.dropOffsetY = -maxLift * eased;
        } else if (p < 0.62) {
          const u = (p - 0.36) / 0.26;
          this.dropOffsetY = -maxLift * (1 - u * u);
        } else {
          const u = (p - 0.62) / 0.38;
          this.dropOffsetY = -Math.abs(Math.sin(u * Math.PI * 1.6)) * 22 * (1 - u);
        }
      };
      this.onDropImpact = () => {
        this.squashX = 1.24;
        this.squashY = 0.76;
        this.shockwaveRadius = 12;
        this.shockwaveAlpha = 0.9;
        this.cameras.main.shake(160, 45e-4);
        for (let i = 0; i < 16; i++) {
          this.particles.push({
            x: this.centerX + import_phaser.default.Math.Between(-50, 50) * this.pouchScale,
            y: this.benchY + 46 * this.pouchScale,
            vx: import_phaser.default.Math.FloatBetween(-120, 120),
            vy: import_phaser.default.Math.FloatBetween(-90, -20),
            r: import_phaser.default.Math.FloatBetween(2.5, 4.5),
            color: 14870768,
            alpha: 0.85,
            life: 0,
            maxLife: 0.45,
            gravity: 220
          });
        }
      };
      this.onLeak = () => {
        this.dropOffsetY = 0;
        this.cameras.main.shake(280, 8e-3);
        const snap = this.sim.getSnapshot();
        const reagent = getReagent(snap.config.reagentId);
        const spillColor = reagent.type === "endothermic" ? 959977 : 16347926;
        this.spillBlobs = [];
        for (let i = 0; i < 9; i++) {
          this.spillBlobs.push({
            ox: import_phaser.default.Math.FloatBetween(-120, 120),
            oy: import_phaser.default.Math.FloatBetween(20, 75),
            rx: import_phaser.default.Math.FloatBetween(18, 48),
            ry: import_phaser.default.Math.FloatBetween(8, 18),
            color: i % 3 === 0 ? 16007006 : spillColor
          });
        }
        for (let i = 0; i < 36; i++) {
          this.particles.push({
            x: this.centerX + import_phaser.default.Math.Between(-20, 20),
            y: this.benchY,
            vx: import_phaser.default.Math.FloatBetween(-190, 190),
            vy: import_phaser.default.Math.FloatBetween(-160, -30),
            r: import_phaser.default.Math.FloatBetween(3, 6.5),
            color: i % 2 === 0 ? spillColor : 16007006,
            alpha: 0.95,
            life: 0,
            maxLife: import_phaser.default.Math.FloatBetween(0.55, 0.95),
            gravity: 320
          });
        }
      };
      this.onLeakCleared = () => {
        this.spillBlobs = [];
        this.dropOffsetY = 0;
      };
      this.onBenchReset = () => {
        this.spillBlobs = [];
        this.dropOffsetY = 0;
        this.squashX = 1;
        this.squashY = 1;
      };
      this.sim.on("reagentAdded", this.onReagentAdded);
      this.sim.on("pouchSealed", this.onPouchSealed);
      this.sim.on("reactionStarted", this.onReactionStarted);
      this.sim.on("dropTestProgress", this.onDropProgress);
      this.sim.on("dropTestImpact", this.onDropImpact);
      this.sim.on("chemicalLeak", this.onLeak);
      this.sim.on("leakCleared", this.onLeakCleared);
      this.sim.on("benchReset", this.onBenchReset);
    }
    unbindSimEvents() {
      if (!this.sim) return;
      if (this.onReagentAdded) this.sim.off("reagentAdded", this.onReagentAdded);
      if (this.onPouchSealed) this.sim.off("pouchSealed", this.onPouchSealed);
      if (this.onReactionStarted) this.sim.off("reactionStarted", this.onReactionStarted);
      if (this.onDropProgress) this.sim.off("dropTestProgress", this.onDropProgress);
      if (this.onDropImpact) this.sim.off("dropTestImpact", this.onDropImpact);
      if (this.onLeak) this.sim.off("chemicalLeak", this.onLeak);
      if (this.onLeakCleared) this.sim.off("leakCleared", this.onLeakCleared);
      if (this.onBenchReset) this.sim.off("benchReset", this.onBenchReset);
    }
    initSnow() {
      this.snowFlakes = [];
      for (let i = 0; i < 42; i++) {
        this.snowFlakes.push({
          x: Math.random(),
          y: Math.random(),
          r: import_phaser.default.Math.FloatBetween(1.4, 3.2),
          vx: import_phaser.default.Math.FloatBetween(-0.015, 0.012),
          vy: import_phaser.default.Math.FloatBetween(0.025, 0.06),
          alpha: import_phaser.default.Math.FloatBetween(0.35, 0.8)
        });
      }
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bgImage) {
        this.bgImage.setPosition(w * 0.5, h * 0.5);
        const scaleX = w / this.bgImage.width;
        const scaleY = h / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      const compact = w <= 860 || h <= 460;
      this.centerX = compact ? w * 0.31 : w * 0.485;
      this.benchY = compact ? h * 0.5 : h * 0.62;
      this.pouchScale = compact ? Math.max(0.48, Math.min(0.62, h / 660)) : Math.max(0.62, Math.min(1.08, Math.min(w / 1150, h / 660)));
      if (this.pouchHitZone) {
        this.pouchHitZone.setPosition(this.centerX, this.benchY - 24 * this.pouchScale);
        this.pouchHitZone.setSize(190 * this.pouchScale, 210 * this.pouchScale);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      if (this.sim) {
        this.sim.step(dt);
      }
      this.squashX += (1 - this.squashX) * Math.min(1, dt * 10);
      this.squashY += (1 - this.squashY) * Math.min(1, dt * 10);
      this.pouchShake = Math.max(0, this.pouchShake - dt);
      if (this.shockwaveAlpha > 0) {
        this.shockwaveRadius += dt * 260;
        this.shockwaveAlpha = Math.max(0, this.shockwaveAlpha - dt * 2.2);
      }
      const snap = this.sim ? this.sim.getSnapshot() : null;
      this.updateSnow(dt);
      this.updateParticles(dt, snap);
      this.drawBenchRig(snap);
      this.drawPouch(snap);
      this.drawThermalOverlay(snap);
      this.drawAlarmOverlay(snap);
    }
    updateSnow(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.snowGfx.clear();
      const winX = w * 0.22;
      const winY = h * 0.1;
      const winW = w * 0.56;
      const winH = h * 0.44;
      for (const s of this.snowFlakes) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y > 1) {
          s.y = 0;
          s.x = Math.random();
        }
        if (s.x < 0) s.x = 1;
        if (s.x > 1) s.x = 0;
        this.snowGfx.fillStyle(16777215, s.alpha);
        this.snowGfx.fillCircle(winX + s.x * winW, winY + s.y * winH, s.r);
      }
    }
    updateParticles(dt, snap) {
      if (snap && snap.screen === "playing") {
        if (snap.leakActive && Math.random() < 0.35) {
          this.particles.push({
            x: this.centerX + import_phaser.default.Math.FloatBetween(-85, 85) * this.pouchScale,
            y: this.benchY + 38 * this.pouchScale,
            vx: import_phaser.default.Math.FloatBetween(-12, 12),
            vy: import_phaser.default.Math.FloatBetween(-55, -25),
            r: import_phaser.default.Math.FloatBetween(3, 6),
            color: 16007006,
            alpha: 0.6,
            life: 0,
            maxLife: 0.9,
            gravity: -15
          });
        } else if ((snap.phase === "reacting" || snap.phase === "ready_drop") && Math.abs(snap.currentTempC - AMBIENT_TEMP_C) > 6 && Math.random() < 0.25) {
          const isCold = snap.currentTempC < AMBIENT_TEMP_C;
          this.particles.push({
            x: this.centerX + import_phaser.default.Math.FloatBetween(-60, 60) * this.pouchScale,
            y: this.benchY + this.dropOffsetY + import_phaser.default.Math.FloatBetween(-65, 25) * this.pouchScale,
            vx: import_phaser.default.Math.FloatBetween(-10, 10),
            vy: isCold ? import_phaser.default.Math.FloatBetween(12, 32) : import_phaser.default.Math.FloatBetween(-45, -18),
            r: import_phaser.default.Math.FloatBetween(2, 4.2),
            color: isCold ? 8246268 : 16628340,
            alpha: 0.55,
            life: 0,
            maxLife: 0.85,
            gravity: isCold ? 12 : -18
          });
        }
      }
      this.fxGfx.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const a = p.alpha * (1 - p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, a);
        this.fxGfx.fillCircle(p.x, p.y, p.r);
      }
      if (this.shockwaveAlpha > 0) {
        this.fxGfx.lineStyle(3, 3718648, this.shockwaveAlpha);
        this.fxGfx.strokeEllipse(
          this.centerX,
          this.benchY + 52 * this.pouchScale,
          this.shockwaveRadius * 2,
          this.shockwaveRadius * 0.42
        );
      }
    }
    drawBenchRig(snap) {
      this.benchGfx.clear();
      const s = this.pouchScale;
      const cx = this.centerX;
      const plateY = this.benchY + 56 * s;
      this.benchGfx.fillStyle(988970, 0.85);
      this.benchGfx.fillRoundedRect(cx - 120 * s, plateY - 10 * s, 240 * s, 28 * s, 8 * s);
      this.benchGfx.lineStyle(2, 4674921, 0.9);
      this.benchGfx.strokeRoundedRect(cx - 120 * s, plateY - 10 * s, 240 * s, 28 * s, 8 * s);
      this.benchGfx.lineStyle(2, 6583435, 0.45);
      this.benchGfx.beginPath();
      this.benchGfx.moveTo(cx - 98 * s, plateY - 10 * s);
      this.benchGfx.lineTo(cx - 98 * s, plateY - 210 * s);
      this.benchGfx.strokePath();
      for (let i = 1; i <= 5; i++) {
        const ty = plateY - 10 * s - i * 38 * s;
        this.benchGfx.lineStyle(1.5, 9741240, 0.55);
        this.benchGfx.beginPath();
        this.benchGfx.moveTo(cx - 104 * s, ty);
        this.benchGfx.lineTo(cx - 90 * s, ty);
        this.benchGfx.strokePath();
      }
      if (snap?.leakActive && this.spillBlobs.length > 0) {
        for (const b of this.spillBlobs) {
          const pulse = 1 + 0.04 * Math.sin(this.elapsed * 7 + b.ox);
          this.benchGfx.fillStyle(b.color, 0.72);
          this.benchGfx.fillEllipse(
            cx + b.ox * s,
            this.benchY + b.oy * s,
            b.rx * 2 * s * pulse,
            b.ry * 2 * s * pulse
          );
        }
      }
    }
    drawPouch(snap) {
      this.pouchGfx.clear();
      if (!snap) return;
      const s = this.pouchScale;
      const reagent = getReagent(snap.config.reagentId);
      const activator = getActivator(snap.config.activatorId);
      const pouchMat = getPouchMaterial(snap.config.pouchId);
      const shakeX = this.pouchShake > 0 ? Math.sin(this.elapsed * 55) * 6 * this.pouchShake * s : 0;
      const cx = this.centerX + shakeX;
      const cy = this.benchY - 26 * s + this.dropOffsetY;
      const baseW = 148 * s * this.squashX;
      const baseH = 164 * s * this.squashY;
      const left = cx - baseW / 2;
      const top = cy - baseH / 2;
      const shadowScale = Math.max(0.35, 1 + this.dropOffsetY / 260);
      this.pouchGfx.fillStyle(132631, 0.45 * shadowScale);
      this.pouchGfx.fillEllipse(
        cx,
        this.benchY + 54 * s,
        baseW * 0.9 * shadowScale,
        18 * s * shadowScale
      );
      this.pouchGfx.fillStyle(pouchMat.bodyColor, 0.94);
      this.pouchGfx.fillRoundedRect(left, top, baseW, baseH, 16 * s);
      const pad = 12 * s;
      this.pouchGfx.fillStyle(988970, 0.85);
      this.pouchGfx.fillRoundedRect(
        left + pad,
        top + pad + 10 * s,
        baseW - pad * 2,
        baseH - pad * 2 - 10 * s,
        10 * s
      );
      const chamberH = baseH - pad * 2 - 14 * s;
      const fillH = chamberH * (0.28 + snap.config.fillRatio * 0.62);
      const fillTop = top + baseH - pad - fillH;
      let fillColor = reagent.color;
      if (snap.phase === "reacting" || snap.phase === "ready_drop" || snap.phase === "dropping" || snap.phase === "evaluated") {
        const physics = computeReactionPhysics(snap.config);
        if (physics.compatible && snap.reactionProgress > 0.25) {
          fillColor = reagent.type === "endothermic" ? 3718648 : 16486972;
        }
      }
      this.pouchGfx.fillStyle(fillColor, snap.leakActive ? 0.35 : 0.78);
      this.pouchGfx.fillRoundedRect(
        left + pad + 3 * s,
        fillTop,
        baseW - pad * 2 - 6 * s,
        fillH,
        8 * s
      );
      if (snap.phase === "mixing" || snap.phase === "sealed") {
        const capY = cy - 10 * s;
        this.pouchGfx.fillStyle(activator.color, 0.92);
        if (activator.id === "water") {
          this.pouchGfx.fillRoundedRect(cx - 24 * s, capY - 14 * s, 48 * s, 28 * s, 12 * s);
          this.pouchGfx.lineStyle(2, 14742270, 0.9);
          this.pouchGfx.strokeRoundedRect(cx - 24 * s, capY - 14 * s, 48 * s, 28 * s, 12 * s);
        } else if (activator.id === "click_disc") {
          this.pouchGfx.fillCircle(cx, capY, 16 * s);
          this.pouchGfx.lineStyle(2, 16708551, 0.95);
          this.pouchGfx.strokeCircle(cx, capY, 16 * s);
        } else {
          this.pouchGfx.fillRoundedRect(cx - 26 * s, capY - 11 * s, 52 * s, 22 * s, 6 * s);
          this.pouchGfx.lineStyle(1.5, 16317180, 0.75);
          for (let vx = -18; vx <= 18; vx += 9) {
            this.pouchGfx.lineBetween(cx + vx * s, capY - 8 * s, cx + vx * s, capY + 8 * s);
          }
        }
      }
      const borderColor = snap.leakActive ? 16007006 : pouchMat.accentColor;
      const borderWidth = pouchMat.id === "kevlar" ? 4 : pouchMat.id === "tpu" ? 3 : 2;
      this.pouchGfx.lineStyle(borderWidth, borderColor, 0.95);
      this.pouchGfx.strokeRoundedRect(left, top, baseW, baseH, 16 * s);
      const sealed = snap.phase !== "mixing";
      this.pouchGfx.fillStyle(sealed ? borderColor : 4674921, sealed ? 0.9 : 0.45);
      this.pouchGfx.fillRect(left + 6 * s, top + 6 * s, baseW - 12 * s, 8 * s);
      if (snap.leakActive) {
        this.pouchGfx.lineStyle(3.5, 16007006, 1);
        this.pouchGfx.beginPath();
        this.pouchGfx.moveTo(cx - 32 * s, cy + 16 * s);
        this.pouchGfx.lineTo(cx - 10 * s, cy + 32 * s);
        this.pouchGfx.lineTo(cx + 8 * s, cy + 18 * s);
        this.pouchGfx.lineTo(cx + 30 * s, cy + 36 * s);
        this.pouchGfx.strokePath();
      }
      this.pouchLabel.setPosition(cx, cy + 38 * s);
      this.pouchLabel.setText(
        snap.leakActive ? "RUPTURED" : `${reagent.formula} \u2022 ${Math.round(snap.config.fillRatio * 100)}%`
      );
      this.pouchLabel.setVisible(snap.screen === "playing");
    }
    drawThermalOverlay(snap) {
      this.thermalGfx.clear();
      if (!snap || snap.screen !== "playing" || !snap.thermalCamOn) {
        this.thermalTempText.setVisible(false);
        this.heatFlowText.setVisible(false);
        return;
      }
      const s = this.pouchScale;
      const cx = this.centerX;
      const cy = this.benchY - 26 * s + this.dropOffsetY;
      const tempDelta = snap.currentTempC - AMBIENT_TEMP_C;
      const intensity = Math.min(1, Math.abs(tempDelta) / 28);
      const isCold = tempDelta < -1;
      const isHot = tempDelta > 1;
      const thermalColor = snap.leakActive ? 16007006 : isCold ? 3718648 : isHot ? 16486972 : 9741240;
      if (intensity > 0.04 || snap.leakActive) {
        const pulse = 1 + 0.05 * Math.sin(this.elapsed * 5);
        const baseAlpha = snap.leakActive ? 0.3 : 0.14 + intensity * 0.24;
        this.thermalGfx.fillStyle(thermalColor, baseAlpha * 0.5);
        this.thermalGfx.fillCircle(cx, cy, 126 * s * pulse);
        this.thermalGfx.fillStyle(thermalColor, baseAlpha);
        this.thermalGfx.fillCircle(cx, cy, 90 * s * pulse);
      }
      const bw = 112 * s;
      const bh = 112 * s;
      const arm = 18 * s;
      this.thermalGfx.lineStyle(2.5, thermalColor, 0.9);
      this.thermalGfx.lineBetween(cx - bw, cy - bh, cx - bw + arm, cy - bh);
      this.thermalGfx.lineBetween(cx - bw, cy - bh, cx - bw, cy - bh + arm);
      this.thermalGfx.lineBetween(cx + bw, cy - bh, cx + bw - arm, cy - bh);
      this.thermalGfx.lineBetween(cx + bw, cy - bh, cx + bw, cy - bh + arm);
      this.thermalGfx.lineBetween(cx - bw, cy + bh, cx - bw + arm, cy + bh);
      this.thermalGfx.lineBetween(cx - bw, cy + bh, cx - bw, cy + bh - arm);
      this.thermalGfx.lineBetween(cx + bw, cy + bh, cx + bw - arm, cy + bh);
      this.thermalGfx.lineBetween(cx + bw, cy + bh, cx + bw, cy + bh - arm);
      if ((isCold || isHot) && !snap.leakActive) {
        const arrowCount = 6;
        const flowCycle = this.elapsed * 1.15 % 1;
        for (let i = 0; i < arrowCount; i++) {
          const ang = i / arrowCount * Math.PI * 2 + Math.PI / 6;
          const rStart = isCold ? (128 - flowCycle * 34) * s : (84 + flowCycle * 38) * s;
          const dir = isCold ? -1 : 1;
          const ax = cx + Math.cos(ang) * rStart;
          const ay = cy + Math.sin(ang) * rStart;
          const tx = ax + Math.cos(ang) * 14 * s * dir;
          const ty = ay + Math.sin(ang) * 14 * s * dir;
          this.thermalGfx.lineStyle(2.5, thermalColor, 0.9);
          this.thermalGfx.lineBetween(ax, ay, tx, ty);
          const headAng = Math.atan2(ty - ay, tx - ax);
          this.thermalGfx.lineBetween(
            tx,
            ty,
            tx - Math.cos(headAng - 0.55) * 7 * s,
            ty - Math.sin(headAng - 0.55) * 7 * s
          );
          this.thermalGfx.lineBetween(
            tx,
            ty,
            tx - Math.cos(headAng + 0.55) * 7 * s,
            ty - Math.sin(headAng + 0.55) * 7 * s
          );
        }
      }
      this.thermalTempText.setVisible(true);
      this.thermalTempText.setPosition(cx, cy - 126 * s);
      if (snap.leakActive) {
        const err = (Math.sin(this.elapsed * 22) * 60 + 25).toFixed(1);
        this.thermalTempText.setText(`IR ERR // ${err}\xB0C`);
        this.thermalTempText.setColor("#fda4af");
      } else {
        this.thermalTempText.setText(`IR ${snap.currentTempC.toFixed(1)}\xB0C`);
        this.thermalTempText.setColor(isCold ? "#38bdf8" : isHot ? "#fb923c" : "#e2e8f0");
      }
      if (isCold && !snap.leakActive) {
        this.heatFlowText.setVisible(true);
        this.heatFlowText.setPosition(cx, cy + 124 * s);
        this.heatFlowText.setText("\u2192 HEAT ABSORBED (+\u0394H ENDO) \u2190");
        this.heatFlowText.setColor("#38bdf8");
      } else if (isHot && !snap.leakActive) {
        this.heatFlowText.setVisible(true);
        this.heatFlowText.setPosition(cx, cy + 124 * s);
        this.heatFlowText.setText("\u2190 HEAT RELEASED (-\u0394H EXO) \u2192");
        this.heatFlowText.setColor("#fb923c");
      } else {
        this.heatFlowText.setVisible(false);
      }
    }
    drawAlarmOverlay(snap) {
      this.alarmGfx.clear();
      if (!snap?.leakActive) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const flash = 0.08 + 0.12 * (0.5 + 0.5 * Math.sin(this.elapsed * 11));
      this.alarmGfx.fillStyle(16007006, flash);
      this.alarmGfx.fillRect(0, 0, w, h);
      this.alarmGfx.lineStyle(8, 16007006, flash * 3.2);
      this.alarmGfx.strokeRect(4, 4, w - 8, h - 8);
    }
  };

  // src/systems/audio.ts
  var SFX_FILES = {
    click: "assets/audio/sfx_click.wav",
    pour: "assets/audio/sfx_pour.wav",
    seal: "assets/audio/sfx_seal.wav",
    crush: "assets/audio/sfx_crush.wav",
    thermal: "assets/audio/sfx_thermal.wav",
    drop_thud: "assets/audio/sfx_drop_thud.wav",
    rupture: "assets/audio/sfx_rupture.wav",
    alarm: "assets/audio/sfx_alarm.wav",
    reset_ok: "assets/audio/sfx_reset_ok.wav",
    success: "assets/audio/sfx_success.wav",
    error: "assets/audio/sfx_error.wav"
  };
  var LabAudio = class {
    ctx = null;
    masterGain = null;
    bgmGain = null;
    sfxGain = null;
    buffers = /* @__PURE__ */ new Map();
    bgmBuffer = null;
    bgmSource = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    alarmTimer = null;
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.24;
        this.sfxGain.gain.value = 0.72;
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.bgmGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      this.unlocked = true;
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadAll();
      } else if (this.bgmBuffer && !this.bgmSource) {
        this.startBgmLoop();
      }
    }
    async preloadAll() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_FILES);
      await Promise.all([
        ...entries.map(async ([name, url]) => {
          try {
            const res = await fetch(url);
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(name, decoded);
          } catch {
          }
        }),
        (async () => {
          try {
            const res = await fetch("assets/audio/bgm_lab.mp3");
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            if (!this.ctx) return;
            this.bgmBuffer = await this.ctx.decodeAudioData(arr);
            if (this.unlocked && !this.bgmSource) {
              this.startBgmLoop();
            }
          } catch {
          }
        })()
      ]);
    }
    startBgmLoop() {
      if (!this.ctx || !this.bgmGain || !this.bgmBuffer || this.bgmSource) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = this.bgmBuffer;
        src.loop = true;
        src.connect(this.bgmGain);
        src.start(0);
        this.bgmSource = src;
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.02);
      }
    }
    isMuted() {
      return this.muted;
    }
    play(name, volume = 1) {
      if (!this.unlocked || this.muted || !this.ctx || !this.sfxGain) return;
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.buffer = buf;
        src.connect(gain);
        gain.connect(this.sfxGain);
        src.start(0);
      } catch {
      }
    }
    setAlarmLoop(active) {
      if (active) {
        if (this.alarmTimer !== null) return;
        this.play("alarm", 0.85);
        this.alarmTimer = window.setInterval(() => {
          this.play("alarm", 0.72);
        }, 1150);
      } else if (this.alarmTimer !== null) {
        window.clearInterval(this.alarmTimer);
        this.alarmTimer = null;
      }
    }
    destroy() {
      this.setAlarmLoop(false);
      try {
        this.bgmSource?.stop();
      } catch {
      }
      this.bgmSource = null;
    }
  };

  // src/systems/hud.ts
  var LabHud = class {
    constructor(sim) {
      this.sim = sim;
      this.consoleButtons = Array.from(
        document.querySelectorAll("[data-console]")
      );
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        this.titleInputHint.textContent = "Tap to Start Lab Shift";
      }
      this.buildStaticControls();
      this.bindEvents();
      this.render(this.sim.getSnapshot());
    }
    sim;
    titleOverlay = document.getElementById("title-overlay");
    hudRoot = document.getElementById("hud-root");
    btnStart = document.getElementById("btn-start-game");
    titleInputHint = document.getElementById("title-input-hint");
    pillOrderName = document.getElementById("pill-order-name");
    pillOrderTarget = document.getElementById("pill-order-target");
    pillOrderSign = document.getElementById("pill-order-sign");
    pillOrderDrop = document.getElementById("pill-order-drop");
    hudScore = document.getElementById("hud-score");
    btnThermalCam = document.getElementById("btn-thermal-cam");
    btnMute = document.getElementById("btn-mute");
    btnOrdersToggle = document.getElementById("btn-orders-toggle");
    ordersPanel = document.getElementById("orders-panel");
    ordersList = document.getElementById("orders-list");
    ordersProgressLabel = document.getElementById("orders-progress-label");
    benchStatus = document.getElementById("bench-status");
    evalCard = document.getElementById("eval-card");
    evalTitle = document.getElementById("eval-title");
    evalStars = document.getElementById("eval-stars");
    evalMetrics = document.getElementById("eval-metrics");
    btnEvalRetest = document.getElementById("btn-eval-retest");
    btnEvalNext = document.getElementById("btn-eval-next");
    diagramSvg = document.getElementById("pe-diagram");
    diagramTypeBadge = document.getElementById("diagram-type-badge");
    hudTemp = document.getElementById("hud-temp");
    hudPressure = document.getElementById("hud-pressure");
    tempMeterFill = document.getElementById("temp-meter-fill");
    pressureMeterFill = document.getElementById("pressure-meter-fill");
    consoleBox = document.getElementById("console-box");
    consoleStatus = document.getElementById("console-status");
    consoleButtons;
    reagentChips = document.getElementById("reagent-chips");
    activatorChips = document.getElementById("activator-chips");
    fillChips = document.getElementById("fill-chips");
    pouchChips = document.getElementById("pouch-chips");
    btnPrimaryAction = document.getElementById(
      "btn-primary-action"
    );
    glitchTick = 0;
    buildStaticControls() {
      this.reagentChips.innerHTML = "";
      for (const r of REAGENTS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chip-btn ${r.type === "exothermic" ? "exo-chip" : ""}`;
        btn.dataset.reagent = r.id;
        btn.innerHTML = `<span>${r.shortName}</span><span class="chip-formula">${r.formula}</span>`;
        btn.addEventListener("click", () => this.sim.setReagent(r.id));
        this.reagentChips.appendChild(btn);
      }
      this.activatorChips.innerHTML = "";
      for (const a of ACTIVATORS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn";
        btn.dataset.activator = a.id;
        btn.textContent = a.shortName;
        btn.addEventListener("click", () => this.sim.setActivator(a.id));
        this.activatorChips.appendChild(btn);
      }
      this.fillChips.innerHTML = "";
      for (const f of FILL_RATIOS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn";
        btn.dataset.fill = String(f.value);
        btn.textContent = f.label;
        btn.addEventListener("click", () => this.sim.setFillRatio(f.value));
        this.fillChips.appendChild(btn);
      }
      this.pouchChips.innerHTML = "";
      for (const p of POUCH_MATERIALS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn";
        btn.dataset.pouch = p.id;
        btn.textContent = p.shortName;
        btn.addEventListener("click", () => this.sim.setPouchMaterial(p.id));
        this.pouchChips.appendChild(btn);
      }
    }
    bindEvents() {
      const startHandler = () => this.sim.startGame();
      this.btnStart.addEventListener("click", startHandler);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) startHandler();
      });
      this.btnThermalCam.addEventListener("click", () => this.sim.toggleThermalCam());
      this.btnMute.addEventListener("click", () => this.sim.toggleMute());
      this.btnOrdersToggle.addEventListener("click", () => {
        this.ordersPanel.classList.toggle("mobile-open");
      });
      this.btnPrimaryAction.addEventListener("click", () => this.sim.advanceBenchAction());
      this.btnEvalRetest.addEventListener("click", () => {
        this.sim.resetBenchForOrder();
        this.render(this.sim.getSnapshot());
      });
      this.btnEvalNext.addEventListener("click", () => this.sim.selectNextOrder());
      for (const btn of this.consoleButtons) {
        btn.addEventListener("click", () => {
          const id = btn.dataset.console;
          this.sim.pressConsoleButton(id);
        });
      }
      window.addEventListener("keydown", (e) => {
        if (this.sim.getSnapshot().screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.sim.startGame();
          }
          return;
        }
        if (e.key === "t" || e.key === "T") {
          this.sim.toggleThermalCam();
        } else if (e.key === "m" || e.key === "M") {
          this.sim.toggleMute();
        } else if (e.key === " " || e.key === "Enter") {
          const snap = this.sim.getSnapshot();
          if (!snap.leakActive && snap.phase !== "reacting" && snap.phase !== "dropping") {
            e.preventDefault();
            this.sim.advanceBenchAction();
          }
        }
      });
      this.sim.on("change", (snap) => this.render(snap));
      this.sim.on("telemetryTick", () => this.renderTelemetry(this.sim.getSnapshot()));
    }
    render(snap) {
      if (snap.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.hudRoot.classList.add("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
      const order = getOrder(snap.activeOrderId);
      const completedCount = Object.keys(snap.completedOrders).length;
      this.pillOrderName.textContent = `${order.code}: ${order.title}`;
      this.pillOrderTarget.textContent = `${order.targetMinC}\xB0C to ${order.targetMaxC}\xB0C`;
      this.pillOrderSign.textContent = order.requiredType === "endothermic" ? "+\u0394H Endo" : "-\u0394H Exo";
      this.pillOrderSign.className = `tag ${order.requiredType === "endothermic" ? "tag-endo" : "tag-exo"}`;
      this.pillOrderDrop.textContent = `Drop ${order.dropHeightM.toFixed(1)}m`;
      this.hudScore.textContent = `${completedCount}/${ORDERS.length} | ${snap.score} pts`;
      this.ordersProgressLabel.textContent = `${completedCount}/${ORDERS.length}`;
      this.btnThermalCam.textContent = `Thermal Cam: ${snap.thermalCamOn ? "ON" : "OFF"}`;
      this.btnThermalCam.classList.toggle("active-thermal", snap.thermalCamOn);
      this.btnMute.textContent = `Audio: ${snap.muted ? "OFF" : "ON"}`;
      this.ordersList.innerHTML = "";
      for (const o of ORDERS) {
        const done = snap.completedOrders[o.id];
        const card = document.createElement("button");
        card.type = "button";
        card.className = `order-card ${o.id === snap.activeOrderId ? "selected" : ""} ${o.requiredType === "exothermic" ? "exo-order" : ""}`;
        const stars = done ? "\u2605".repeat(done.stars) + "\u2606".repeat(3 - done.stars) : "\u2606\u2606\u2606";
        const signText = o.requiredType === "endothermic" ? "+\u0394H" : "-\u0394H";
        card.innerHTML = `
        <div class="order-card-top">
          <span>${o.title}</span>
          <span class="stars-text">${stars}</span>
        </div>
        <div class="order-card-meta">
          <span>${o.targetMinC}\xB0..${o.targetMaxC}\xB0C (${signText})</span>
          <span>Drop ${o.dropHeightM.toFixed(1)}m</span>
        </div>
      `;
        card.addEventListener("click", () => {
          this.sim.selectOrder(o.id);
          this.ordersPanel.classList.remove("mobile-open");
        });
        this.ordersList.appendChild(card);
      }
      this.benchStatus.textContent = snap.statusMessage;
      this.benchStatus.classList.toggle("alarm", snap.leakActive);
      if (snap.phase === "evaluated" && snap.lastEvaluation) {
        const ev = snap.lastEvaluation;
        this.evalCard.classList.add("visible");
        this.evalCard.classList.toggle("failed", !ev.passed);
        this.evalTitle.textContent = ev.passed ? `Order Certified \u2014 Grade ${ev.grade}` : "Prototype Rejected";
        this.evalStars.textContent = ev.passed ? "\u2605".repeat(ev.stars) + "\u2606".repeat(3 - ev.stars) : "\u2715 \u2715 \u2715";
        this.evalMetrics.innerHTML = `
        Measured Temp: <strong>${ev.measuredTempC.toFixed(1)}\xB0C</strong> (${ev.tempPassed ? "PASS" : "OUT OF RANGE"})<br/>
        Enthalpy Sign: <strong>${ev.deltaH > 0 ? "+" : ""}${ev.deltaH.toFixed(1)} kJ/mol</strong> (${ev.enthalpyPassed ? "PASS" : "MISMATCH"})<br/>
        Drop Endurance: <strong>${order.dropHeightM.toFixed(1)}m</strong> (${ev.dropPassed ? "SURVIVED" : "RUPTURED"})
      `;
      } else {
        this.evalCard.classList.remove("visible");
      }
      const mixingLocked = snap.phase !== "mixing" || snap.leakActive;
      for (const el of this.reagentChips.querySelectorAll("button")) {
        el.classList.toggle("selected", el.dataset.reagent === snap.config.reagentId);
        el.disabled = mixingLocked;
      }
      for (const el of this.activatorChips.querySelectorAll("button")) {
        el.classList.toggle("selected", el.dataset.activator === snap.config.activatorId);
        el.disabled = mixingLocked;
      }
      for (const el of this.fillChips.querySelectorAll("button")) {
        el.classList.toggle("selected", Number(el.dataset.fill) === snap.config.fillRatio);
        el.disabled = mixingLocked;
      }
      for (const el of this.pouchChips.querySelectorAll("button")) {
        el.classList.toggle("selected", el.dataset.pouch === snap.config.pouchId);
        el.disabled = mixingLocked;
      }
      this.btnPrimaryAction.classList.remove("exo-action", "drop-action");
      if (snap.leakActive) {
        this.btnPrimaryAction.textContent = "Reset Console!";
        this.btnPrimaryAction.disabled = true;
      } else if (snap.phase === "mixing") {
        this.btnPrimaryAction.textContent = "Seal Pouch";
        this.btnPrimaryAction.disabled = false;
      } else if (snap.phase === "sealed") {
        this.btnPrimaryAction.textContent = "Crush Capsule";
        this.btnPrimaryAction.disabled = false;
        const r = getReagent(snap.config.reagentId);
        if (r.type === "exothermic") this.btnPrimaryAction.classList.add("exo-action");
      } else if (snap.phase === "reacting") {
        this.btnPrimaryAction.textContent = "Reacting...";
        this.btnPrimaryAction.disabled = true;
      } else if (snap.phase === "ready_drop") {
        this.btnPrimaryAction.textContent = `Run ${order.dropHeightM.toFixed(1)}m Drop`;
        this.btnPrimaryAction.classList.add("drop-action");
        this.btnPrimaryAction.disabled = false;
      } else if (snap.phase === "dropping") {
        this.btnPrimaryAction.textContent = "Dropping...";
        this.btnPrimaryAction.disabled = true;
      } else {
        this.btnPrimaryAction.textContent = "New Prototype";
        this.btnPrimaryAction.disabled = false;
      }
      this.consoleBox.classList.toggle("leak-active", snap.leakActive);
      if (snap.leakActive) {
        const nextBtn = snap.leakSequence[snap.leakStepIndex];
        this.consoleStatus.textContent = `RESET ${snap.leakStepIndex + 1}/${snap.leakSequence.length}: PRESS ${nextBtn}`;
      } else {
        this.consoleStatus.textContent = "CONSOLE: SENSORS NOMINAL";
      }
      for (const btn of this.consoleButtons) {
        const id = btn.dataset.console;
        btn.classList.remove("target-step", "done-step");
        if (snap.leakActive) {
          const expected = snap.leakSequence[snap.leakStepIndex];
          const doneSlice = snap.leakSequence.slice(0, snap.leakStepIndex);
          if (id === expected) {
            btn.classList.add("target-step");
          } else if (doneSlice.includes(id)) {
            btn.classList.add("done-step");
          }
        }
      }
      this.renderTelemetry(snap);
    }
    renderTelemetry(snap) {
      const reagent = getReagent(snap.config.reagentId);
      const pouch = getPouchMaterial(snap.config.pouchId);
      const physics = computeReactionPhysics(snap.config);
      this.hudTemp.classList.remove("endo", "exo", "danger");
      if (snap.leakActive) {
        this.glitchTick += 1;
        const erratic = (Math.sin(this.glitchTick * 1.9) * 58 + 25 + this.glitchTick % 7 * 3.1).toFixed(1);
        this.hudTemp.textContent = `ERR ${erratic}\xB0C`;
        this.hudTemp.classList.add("danger");
        this.tempMeterFill.style.width = `${30 + this.glitchTick * 19 % 70}%`;
        this.tempMeterFill.style.background = "#f43f5e";
      } else {
        this.hudTemp.textContent = `${snap.currentTempC.toFixed(1)}\xB0C`;
        if (snap.currentTempC < 18) {
          this.hudTemp.classList.add("endo");
          this.tempMeterFill.style.background = "#38bdf8";
        } else if (snap.currentTempC > 24) {
          this.hudTemp.classList.add("exo");
          this.tempMeterFill.style.background = "#fb923c";
        } else {
          this.tempMeterFill.style.background = "#94a3b8";
        }
        const normTemp = Math.max(0, Math.min(100, (snap.currentTempC + 15) / 100 * 100));
        this.tempMeterFill.style.width = `${normTemp}%`;
      }
      this.hudPressure.classList.remove("danger");
      const pressurePct = Math.min(100, snap.pressurePsi / pouch.maxPressurePsi * 100);
      if (snap.leakActive) {
        this.hudPressure.textContent = "RUPTURED";
        this.hudPressure.classList.add("danger");
        this.pressureMeterFill.style.width = "100%";
        this.pressureMeterFill.style.background = "#f43f5e";
      } else {
        this.hudPressure.textContent = `${snap.pressurePsi}/${pouch.maxPressurePsi} PSI`;
        this.pressureMeterFill.style.width = `${pressurePct}%`;
        this.pressureMeterFill.style.background = pressurePct > 85 ? "#f43f5e" : pressurePct > 65 ? "#fbbf24" : "#34d399";
      }
      this.renderEnergyDiagram(snap, reagent.type === "endothermic", physics.compatible);
    }
    renderEnergyDiagram(snap, isEndo, compatible) {
      const reagent = getReagent(snap.config.reagentId);
      const strokeColor = !compatible ? "#64748b" : isEndo ? "#38bdf8" : "#fb923c";
      const badgeText = !compatible ? "NO REACTION" : isEndo ? `+${reagent.deltaH.toFixed(1)} kJ (ENDO)` : `${reagent.deltaH.toFixed(1)} kJ (EXO)`;
      this.diagramTypeBadge.textContent = badgeText;
      this.diagramTypeBadge.className = `tag ${isEndo ? "tag-endo" : "tag-exo"}`;
      const yReact = isEndo ? 96 : 56;
      const yProd = !compatible ? yReact : isEndo ? 52 : 102;
      const yPeak = Math.min(yReact, yProd) - (compatible ? 28 : 10);
      const x0 = 28;
      const x1 = 76;
      const xPeak = 136;
      const x2 = 196;
      const x3 = 256;
      const pathD = `M ${x0} ${yReact} L ${x1} ${yReact} C ${x1 + 24} ${yReact}, ${xPeak - 22} ${yPeak}, ${xPeak} ${yPeak} C ${xPeak + 22} ${yPeak}, ${x2 - 24} ${yProd}, ${x2} ${yProd} L ${x3} ${yProd}`;
      const t = snap.reactionProgress;
      let mx = x0 + 18;
      let my = yReact;
      if (t > 0) {
        if (t < 0.2) {
          const u = t / 0.2;
          mx = x0 + (x1 - x0) * u;
          my = yReact;
        } else if (t < 0.55) {
          const u = (t - 0.2) / 0.35;
          const p0x = x1, p0y = yReact;
          const p1x = x1 + 24, p1y = yReact;
          const p2x = xPeak - 22, p2y = yPeak;
          const p3x = xPeak, p3y = yPeak;
          const inv = 1 - u;
          mx = inv ** 3 * p0x + 3 * inv ** 2 * u * p1x + 3 * inv * u ** 2 * p2x + u ** 3 * p3x;
          my = inv ** 3 * p0y + 3 * inv ** 2 * u * p1y + 3 * inv * u ** 2 * p2y + u ** 3 * p3y;
        } else if (t < 0.85) {
          const u = (t - 0.55) / 0.3;
          const p0x = xPeak, p0y = yPeak;
          const p1x = xPeak + 22, p1y = yPeak;
          const p2x = x2 - 24, p2y = yProd;
          const p3x = x2, p3y = yProd;
          const inv = 1 - u;
          mx = inv ** 3 * p0x + 3 * inv ** 2 * u * p1x + 3 * inv * u ** 2 * p2x + u ** 3 * p3x;
          my = inv ** 3 * p0y + 3 * inv ** 2 * u * p1y + 3 * inv * u ** 2 * p2y + u ** 3 * p3y;
        } else {
          const u = (t - 0.85) / 0.15;
          mx = x2 + (x3 - x2 - 12) * u;
          my = yProd;
        }
      }
      const dhMidY = (yReact + yProd) / 2 + 4;
      const dhLabel = !compatible ? "\u0394H = 0" : isEndo ? "+\u0394H" : "-\u0394H";
      this.diagramSvg.innerHTML = `
      <!-- Axes -->
      <line x1="22" y1="12" x2="22" y2="124" stroke="#475569" stroke-width="1.5" />
      <line x1="22" y1="124" x2="268" y2="124" stroke="#475569" stroke-width="1.5" />
      <text x="12" y="72" fill="#94a3b8" font-size="9" font-family="Space Mono, monospace" transform="rotate(-90 12 72)" text-anchor="middle">ENERGY</text>
      <text x="148" y="137" fill="#94a3b8" font-size="9" font-family="Space Mono, monospace" text-anchor="middle">REACTION PROGRESS</text>

      <!-- Reference dashed lines -->
      <line x1="${x1}" y1="${yReact}" x2="${x3}" y2="${yReact}" stroke="#334155" stroke-dasharray="3 3" stroke-width="1" />
      <line x1="${xPeak}" y1="${yPeak}" x2="${xPeak}" y2="${yReact}" stroke="#fbbf24" stroke-dasharray="2 2" stroke-width="1.2" />
      <text x="${xPeak + 5}" y="${(yPeak + yReact) / 2 + 2}" fill="#fbbf24" font-size="10" font-weight="700" font-family="Space Mono, monospace">Ea</text>

      <!-- Delta H bracket -->
      ${compatible ? `<line x1="228" y1="${yReact}" x2="228" y2="${yProd}" stroke="${strokeColor}" stroke-width="2" />
             <text x="234" y="${dhMidY}" fill="${strokeColor}" font-size="11" font-weight="700" font-family="Space Mono, monospace">${dhLabel}</text>` : ""}

      <!-- Energy curve -->
      <path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" />

      <!-- Labels -->
      <text x="${x0 + 4}" y="${yReact - 6}" fill="#cbd5e1" font-size="9" font-family="Space Mono, monospace">Reactants</text>
      <text x="${x2 + 2}" y="${yProd - 6}" fill="#cbd5e1" font-size="9" font-family="Space Mono, monospace">Products</text>

      <!-- Live progress marker -->
      <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7" fill="${strokeColor}" opacity="0.28" />
      <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4.5" fill="#ffffff" stroke="${strokeColor}" stroke-width="2" />
    `;
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/simulation.ts
  var RESET_SEQUENCES = [
    ["PURGE", "NEUTRALIZE", "RESET"],
    ["PURGE", "VENT", "NEUTRALIZE", "RESET"],
    ["VENT", "PURGE", "NEUTRALIZE", "RESET"]
  ];
  var LabSimulation = class extends eventemitter3_default {
    constructor(audio) {
      super();
      this.audio = audio;
    }
    audio;
    screen = "title";
    phase = "mixing";
    activeOrderId = "order_01";
    config = {
      reagentId: "nh4no3",
      activatorId: "water",
      fillRatio: 0.65,
      pouchId: "vinyl"
    };
    thermalCamOn = true;
    currentTempC = AMBIENT_TEMP_C;
    peakTempC = AMBIENT_TEMP_C;
    pressurePsi = 14;
    reactionProgress = 0;
    // Drop test internal timer
    dropElapsed = 0;
    dropDuration = 1.65;
    dropEvaluated = false;
    // Chemical leak state
    leakActive = false;
    leakReason = "";
    leakSequence = [];
    leakStepIndex = 0;
    leakCounter = 0;
    // Progression
    score = 0;
    completedOrders = {};
    lastEvaluation = null;
    statusMessage = "Select a salt & activator, then seal the pouch.";
    paused = false;
    hydrate(save) {
      this.score = save.score;
      this.completedOrders = { ...save.completedOrders };
      this.activeOrderId = getOrder(save.activeOrderId).id;
      this.audio.setMuted(save.muted);
      this.emitChange();
    }
    getSaveData() {
      return {
        schemaVersion: 1,
        score: this.score,
        completedOrders: { ...this.completedOrders },
        activeOrderId: this.activeOrderId,
        muted: this.audio.isMuted()
      };
    }
    startGame() {
      this.audio.unlock();
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.audio.play("click");
      this.resetBenchForOrder();
      this.emitChange();
    }
    setPaused(paused) {
      this.paused = paused;
    }
    toggleThermalCam() {
      this.audio.unlock();
      this.thermalCamOn = !this.thermalCamOn;
      this.audio.play("thermal");
      this.emitChange();
    }
    toggleMute() {
      this.audio.unlock();
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      if (!next) this.audio.play("click");
      this.saveNow();
      this.emitChange();
    }
    selectOrder(orderId) {
      if (this.leakActive) {
        this.audio.play("error");
        this.statusMessage = "ALARM ACTIVE: Complete Console Manual Reset before switching orders!";
        this.emitChange();
        return;
      }
      const order = getOrder(orderId);
      this.activeOrderId = order.id;
      this.audio.unlock();
      this.audio.play("click");
      this.resetBenchForOrder();
      this.saveNow();
      this.emitChange();
    }
    selectNextOrder() {
      const idx = ORDERS.findIndex((o) => o.id === this.activeOrderId);
      const next = ORDERS[(idx + 1) % ORDERS.length];
      this.selectOrder(next.id);
    }
    setReagent(reagentId) {
      if (this.phase !== "mixing" || this.leakActive) return;
      this.audio.unlock();
      this.config.reagentId = getReagent(reagentId).id;
      this.audio.play("pour");
      this.emit("reagentAdded", this.config.reagentId);
      const r = getReagent(this.config.reagentId);
      this.statusMessage = `Loaded ${r.name} (${r.formula}). Check activator & seal when ready.`;
      this.emitChange();
    }
    setActivator(activatorId) {
      if (this.phase !== "mixing" || this.leakActive) return;
      this.audio.unlock();
      this.config.activatorId = activatorId;
      this.audio.play("click");
      this.emitChange();
    }
    setFillRatio(ratio) {
      if (this.phase !== "mixing" || this.leakActive) return;
      this.audio.unlock();
      this.config.fillRatio = Math.max(0.4, Math.min(1, ratio));
      this.audio.play("pour", 0.65);
      this.emit("reagentAdded", this.config.reagentId);
      this.emitChange();
    }
    setPouchMaterial(pouchId) {
      if (this.phase !== "mixing" || this.leakActive) return;
      this.audio.unlock();
      this.config.pouchId = pouchId;
      this.audio.play("click");
      this.emitChange();
    }
    advanceBenchAction() {
      this.audio.unlock();
      if (this.leakActive) {
        this.audio.play("error");
        this.statusMessage = "Chemical spill detected! Press the highlighted Console Reset buttons.";
        this.emitChange();
        return;
      }
      switch (this.phase) {
        case "mixing":
          this.sealPouch();
          break;
        case "sealed":
          this.activatePouch();
          break;
        case "ready_drop":
          this.startDropTest();
          break;
        case "evaluated":
          this.resetBenchForOrder();
          this.emitChange();
          break;
        default:
          break;
      }
    }
    sealPouch() {
      if (this.phase !== "mixing") return;
      this.phase = "sealed";
      this.audio.play("seal");
      this.statusMessage = 'Pouch heat-sealed! Click "Crush Capsule" or tap the pouch to activate.';
      this.emit("pouchSealed");
      this.emitChange();
    }
    activatePouch() {
      if (this.phase !== "sealed") return;
      this.phase = "reacting";
      this.reactionProgress = 0;
      this.currentTempC = AMBIENT_TEMP_C;
      this.pressurePsi = 14;
      this.audio.play("crush");
      const physics = computeReactionPhysics(this.config);
      const reagent = getReagent(this.config.reagentId);
      if (!physics.compatible) {
        this.statusMessage = `No reaction! ${reagent.name} does not react with this activator.`;
      } else if (reagent.type === "endothermic") {
        this.statusMessage = `Endothermic reaction (+\u0394H): absorbing heat from surroundings...`;
      } else {
        this.statusMessage = `Exothermic reaction (-\u0394H): releasing heat to surroundings...`;
      }
      this.emit("reactionStarted", physics);
      this.emitChange();
    }
    startDropTest() {
      if (this.phase !== "ready_drop") return;
      const order = getOrder(this.activeOrderId);
      this.phase = "dropping";
      this.dropElapsed = 0;
      this.dropEvaluated = false;
      this.audio.play("click");
      this.statusMessage = `Running ${order.dropHeightM.toFixed(1)}m alpine drop endurance test...`;
      this.emit("dropTestStarted", order.dropHeightM);
      this.emitChange();
    }
    triggerLeak(reason) {
      this.leakActive = true;
      this.phase = "leaked";
      this.leakReason = reason;
      this.leakSequence = [...RESET_SEQUENCES[this.leakCounter % RESET_SEQUENCES.length]];
      this.leakCounter += 1;
      this.leakStepIndex = 0;
      this.audio.play("rupture");
      this.audio.setAlarmLoop(true);
      this.statusMessage = `SEAL RUPTURE! ${reason} Follow Console Reset sequence!`;
      this.emit("chemicalLeak", reason);
      this.emitChange();
    }
    pressConsoleButton(btn) {
      this.audio.unlock();
      if (!this.leakActive) {
        this.audio.play("click", 0.5);
        return;
      }
      const expected = this.leakSequence[this.leakStepIndex];
      if (btn === expected) {
        this.leakStepIndex += 1;
        if (this.leakStepIndex >= this.leakSequence.length) {
          this.leakActive = false;
          this.leakReason = "";
          this.leakSequence = [];
          this.leakStepIndex = 0;
          this.audio.setAlarmLoop(false);
          this.audio.play("reset_ok");
          this.resetBenchForOrder();
          this.statusMessage = "Manual reset complete! Bench cleaned & sensors recalibrated.";
          this.emit("leakCleared");
        } else {
          this.audio.play("click");
          const nextStep = this.leakSequence[this.leakStepIndex];
          this.statusMessage = `Diagnostic step cleared. Next: press ${nextStep} on Console.`;
        }
      } else {
        this.audio.play("error");
        this.statusMessage = `Wrong diagnostic button! Press ${expected} next.`;
      }
      this.emitChange();
    }
    resetBenchForOrder() {
      if (this.leakActive) {
        this.audio.setAlarmLoop(false);
        this.leakActive = false;
      }
      this.phase = "mixing";
      this.currentTempC = AMBIENT_TEMP_C;
      this.peakTempC = AMBIENT_TEMP_C;
      this.pressurePsi = 14;
      this.reactionProgress = 0;
      this.dropElapsed = 0;
      this.dropEvaluated = false;
      this.lastEvaluation = null;
      const order = getOrder(this.activeOrderId);
      this.statusMessage = `${order.title}: ${order.hint}`;
      this.emit("benchReset");
    }
    step(dtSeconds) {
      if (this.paused || this.screen !== "playing") return;
      const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
      if (this.phase === "reacting") {
        const physics = computeReactionPhysics(this.config);
        const speed = physics.compatible ? 0.42 : 0.9;
        this.reactionProgress = Math.min(1, this.reactionProgress + dt * speed);
        const heatBlend = this.reactionProgress < 0.25 ? 0 : Math.min(1, (this.reactionProgress - 0.25) / 0.75);
        const eased = heatBlend * heatBlend * (3 - 2 * heatBlend);
        this.currentTempC = Math.round((AMBIENT_TEMP_C + (physics.peakTempC - AMBIENT_TEMP_C) * eased) * 10) / 10;
        this.peakTempC = this.currentTempC;
        this.pressurePsi = Math.round(14 + (physics.peakPressurePsi - 14) * eased);
        if (physics.willBurstOnActivation && this.reactionProgress >= 0.72) {
          const pouch = getPouchMaterial(this.config.pouchId);
          this.triggerLeak(
            `Over-pressurized (${this.pressurePsi} PSI > ${pouch.name} ${pouch.maxPressurePsi} PSI limit)!`
          );
          return;
        }
        if (this.reactionProgress >= 1) {
          this.phase = "ready_drop";
          if (!physics.compatible) {
            this.statusMessage = "No chemical reaction occurred (wrong activator). Retest or run Drop Test.";
          } else {
            this.statusMessage = `Reaction complete (${this.currentTempC.toFixed(1)}\xB0C). Run Drop Test to certify!`;
          }
          this.emit("reactionFinished", this.currentTempC);
          this.emitChange();
        } else {
          this.emit("telemetryTick");
        }
      } else if (this.phase === "dropping") {
        this.dropElapsed += dt;
        const progress = Math.min(1, this.dropElapsed / this.dropDuration);
        this.emit("dropTestProgress", progress);
        if (!this.dropEvaluated && progress >= 0.62) {
          this.dropEvaluated = true;
          const order = getOrder(this.activeOrderId);
          const pouch = getPouchMaterial(this.config.pouchId);
          const pressureRatio = this.pressurePsi / pouch.maxPressurePsi;
          const effectiveDropLimit = pressureRatio > 0.88 ? pouch.maxDropMeters * 0.82 : pouch.maxDropMeters;
          if (order.dropHeightM > effectiveDropLimit) {
            this.triggerLeak(
              `Impact rupture at ${order.dropHeightM.toFixed(1)}m (${pouch.name} rated to ${pouch.maxDropMeters.toFixed(1)}m)!`
            );
            return;
          }
          this.audio.play("drop_thud");
          this.emit("dropTestImpact");
        }
        if (progress >= 1) {
          this.evaluatePrototype();
        }
      } else if (this.phase === "leaked") {
        this.emit("telemetryTick");
      }
    }
    evaluatePrototype() {
      const order = getOrder(this.activeOrderId);
      const reagent = getReagent(this.config.reagentId);
      const physics = computeReactionPhysics(this.config);
      const enthalpyPassed = physics.compatible && reagent.type === order.requiredType;
      const tempPassed = this.currentTempC >= order.targetMinC && this.currentTempC <= order.targetMaxC;
      const dropPassed = true;
      const passed = enthalpyPassed && tempPassed && dropPassed;
      let stars = 0;
      let grade = "F";
      let pointsAwarded = 0;
      if (passed) {
        const center = (order.targetMinC + order.targetMaxC) / 2;
        const halfSpan = Math.max(1, (order.targetMaxC - order.targetMinC) / 2);
        const accuracy = 1 - Math.abs(this.currentTempC - center) / halfSpan;
        const pouch = getPouchMaterial(this.config.pouchId);
        const safetyMargin = 1 - this.pressurePsi / pouch.maxPressurePsi;
        if (accuracy >= 0.45 && safetyMargin >= 0.18) {
          stars = 3;
          grade = "A+";
          pointsAwarded = 300;
        } else if (accuracy >= 0.15) {
          stars = 2;
          grade = "A";
          pointsAwarded = 220;
        } else {
          stars = 1;
          grade = "B";
          pointsAwarded = 150;
        }
        const prev = this.completedOrders[order.id];
        if (!prev || pointsAwarded > prev.score) {
          this.score += pointsAwarded - (prev?.score ?? 0);
          this.completedOrders[order.id] = {
            stars: Math.max(stars, prev?.stars ?? 0),
            grade,
            bestTempC: this.currentTempC,
            score: pointsAwarded
          };
        }
        this.audio.play("success");
        this.saveNow();
      } else {
        this.audio.play("error");
      }
      const summary = passed ? `Passed all field specs! Endurance Grade ${grade}.` : !physics.compatible ? "Failed: Activator did not trigger the selected compound." : !enthalpyPassed ? `Failed: Wrong \u0394H sign! Order requires ${order.requiredType.toUpperCase()}.` : `Failed: Temp ${this.currentTempC.toFixed(1)}\xB0C outside target ${order.targetMinC}\xB0C to ${order.targetMaxC}\xB0C.`;
      this.lastEvaluation = {
        passed,
        tempPassed,
        enthalpyPassed,
        dropPassed,
        measuredTempC: this.currentTempC,
        deltaH: physics.effectiveDeltaH,
        stars,
        grade,
        pointsAwarded,
        summary
      };
      this.phase = "evaluated";
      this.statusMessage = summary;
      this.emit("evaluated", this.lastEvaluation);
      this.emitChange();
    }
    getSnapshot() {
      return {
        screen: this.screen,
        phase: this.phase,
        activeOrderId: this.activeOrderId,
        config: { ...this.config },
        thermalCamOn: this.thermalCamOn,
        muted: this.audio.isMuted(),
        currentTempC: this.currentTempC,
        peakTempC: this.peakTempC,
        pressurePsi: this.pressurePsi,
        reactionProgress: this.reactionProgress,
        leakActive: this.leakActive,
        leakReason: this.leakReason,
        leakSequence: [...this.leakSequence],
        leakStepIndex: this.leakStepIndex,
        score: this.score,
        completedOrders: { ...this.completedOrders },
        lastEvaluation: this.lastEvaluation ? { ...this.lastEvaluation } : null,
        statusMessage: this.statusMessage
      };
    }
    saveNow() {
      persistSaveData(this.getSaveData());
    }
    emitChange() {
      this.emit("change", this.getSnapshot());
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    }
    const audio = new LabAudio();
    const sim = new LabSimulation(audio);
    const hud = new LabHud(sim);
    void loadSaveData().then((save) => {
      sim.hydrate(save);
    });
    const unsubscribeAutoSave = registerAutoSave(() => sim.getSaveData());
    const labScene = new LabScene();
    labScene.attachSimulation(sim);
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1220",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.setPaused(false);
        });
      }
    });
    const handle = {
      get state() {
        const snap = sim.getSnapshot();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: snap.leakActive ? 0 : 1,
          player: {
            phase: snap.phase,
            activeOrderId: snap.activeOrderId,
            tempC: snap.currentTempC,
            pressurePsi: snap.pressurePsi,
            leakActive: snap.leakActive,
            completedCount: Object.keys(snap.completedOrders).length
          }
        };
      },
      sim(seconds) {
        const stepSize = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepSize, remaining);
          sim.step(dt);
          remaining -= dt;
        }
        hud.render(sim.getSnapshot());
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      triggerLeakForTest() {
        sim.triggerLeak("Diagnostic test rupture triggered.");
      }
    };
    window.game = handle;
    window.addEventListener("beforeunload", () => {
      unsubscribeAutoSave();
      audio.destroy();
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9hb0Z0SS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvaHVkLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3N5c3RlbXMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IExhYkh1ZCB9IGZyb20gJy4vc3lzdGVtcy9odWQnO1xuaW1wb3J0IHsgTGFiU2ltdWxhdGlvbiB9IGZyb20gJy4vc3lzdGVtcy9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIGJlZm9yZSBmaXJzdCBjYW52YXMgdGV4dCBkcmF3XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA0MDApKSxcbiAgICBdKTtcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4gIGNvbnN0IHNpbSA9IG5ldyBMYWJTaW11bGF0aW9uKGF1ZGlvKTtcbiAgY29uc3QgaHVkID0gbmV3IExhYkh1ZChzaW0pO1xuXG4gIC8vIEh5ZHJhdGUgcGVyc2lzdGVudCBwcm9ncmVzcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIHRpdGxlIHNjcmVlblxuICB2b2lkIGxvYWRTYXZlRGF0YSgpLnRoZW4oKHNhdmUpID0+IHtcbiAgICBzaW0uaHlkcmF0ZShzYXZlKTtcbiAgfSk7XG5cbiAgY29uc3QgdW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gc2ltLmdldFNhdmVEYXRhKCkpO1xuXG4gIGNvbnN0IGxhYlNjZW5lID0gbmV3IExhYlNjZW5lKCk7XG4gIGxhYlNjZW5lLmF0dGFjaFNpbXVsYXRpb24oc2ltKTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxMjIwJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbGFiU2NlbmVdLFxuICB9KTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3Qgc2FmZWd1YXJkXG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGRlYnVnICYgcGxheXRlc3QgaGFuZGxlXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgICBzY29yZTogc25hcC5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHNuYXAubGVha0FjdGl2ZSA/IDAgOiAxLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBwaGFzZTogc25hcC5waGFzZSxcbiAgICAgICAgICBhY3RpdmVPcmRlcklkOiBzbmFwLmFjdGl2ZU9yZGVySWQsXG4gICAgICAgICAgdGVtcEM6IHNuYXAuY3VycmVudFRlbXBDLFxuICAgICAgICAgIHByZXNzdXJlUHNpOiBzbmFwLnByZXNzdXJlUHNpLFxuICAgICAgICAgIGxlYWtBY3RpdmU6IHNuYXAubGVha0FjdGl2ZSxcbiAgICAgICAgICBjb21wbGV0ZWRDb3VudDogT2JqZWN0LmtleXMoc25hcC5jb21wbGV0ZWRPcmRlcnMpLmxlbmd0aCxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgfVxuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHRyaWdnZXJMZWFrRm9yVGVzdCgpIHtcbiAgICAgIHNpbS50cmlnZ2VyTGVhaygnRGlhZ25vc3RpYyB0ZXN0IHJ1cHR1cmUgdHJpZ2dlcmVkLicpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICB1bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgYXVkaW8uZGVzdHJveSgpO1xuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICd0aGVybWFsX3BhY2tfbGFiX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzY29yZTogMCxcbiAgY29tcGxldGVkT3JkZXJzOiB7fSxcbiAgYWN0aXZlT3JkZXJJZDogJ29yZGVyXzAxJyxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjaygpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIHJldHVybiBtZW0gPyBKU09OLnBhcnNlKG1lbSkgOiBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxGYWxsYmFjayh2YWx1ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLnNjb3JlKSA/IE51bWJlcihvYmouc2NvcmUpIDogMCxcbiAgICBjb21wbGV0ZWRPcmRlcnM6XG4gICAgICBvYmouY29tcGxldGVkT3JkZXJzICYmIHR5cGVvZiBvYmouY29tcGxldGVkT3JkZXJzID09PSAnb2JqZWN0J1xuICAgICAgICA/IHsgLi4ub2JqLmNvbXBsZXRlZE9yZGVycyB9XG4gICAgICAgIDoge30sXG4gICAgYWN0aXZlT3JkZXJJZDpcbiAgICAgIHR5cGVvZiBvYmouYWN0aXZlT3JkZXJJZCA9PT0gJ3N0cmluZycgJiYgb2JqLmFjdGl2ZU9yZGVySWQuc3RhcnRzV2l0aCgnb3JkZXJfJylcbiAgICAgICAgPyBvYmouYWN0aXZlT3JkZXJJZFxuICAgICAgICA6ICdvcmRlcl8wMScsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDx1bmtub3duPihTVE9SQUdFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKHJlc3VsdCk7XG4gICAgfVxuICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmVhZExvY2FsRmFsbGJhY2soKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICB2b2lkIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBkYXRhKTtcbiAgICB9IGVsc2Uge1xuICAgICAgd3JpdGVMb2NhbEZhbGxiYWNrKGRhdGEpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gTm9uLWZhdGFsIGluIHNhbmRib3hlZCBjb250ZXh0c1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTVE9SQUdFX0tFWV06IGdldFNuYXBzaG90KCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIEFNQklFTlRfVEVNUF9DLFxuICBjb21wdXRlUmVhY3Rpb25QaHlzaWNzLFxuICBnZXRBY3RpdmF0b3IsXG4gIGdldE9yZGVyLFxuICBnZXRQb3VjaE1hdGVyaWFsLFxuICBnZXRSZWFnZW50LFxufSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgdHlwZSB7IExhYlNpbXVsYXRpb24gfSBmcm9tICcuLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBMYWJTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFNub3dGbGFrZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYWJQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGlsbEJsb2Ige1xuICBveDogbnVtYmVyO1xuICBveTogbnVtYmVyO1xuICByeDogbnVtYmVyO1xuICByeTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IExhYlNpbXVsYXRpb247XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzbm93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJlbmNoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBvdWNoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRoZXJtYWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYWxhcm1HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBwb3VjaExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGhlcm1hbFRlbXBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVhdEZsb3dUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcG91Y2hIaXRab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgcHJpdmF0ZSBjZW50ZXJYID0gNjQwO1xuICBwcml2YXRlIGJlbmNoWSA9IDQ3MDtcbiAgcHJpdmF0ZSBwb3VjaFNjYWxlID0gMTtcblxuICBwcml2YXRlIHNub3dGbGFrZXM6IFNub3dGbGFrZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBMYWJQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3BpbGxCbG9iczogU3BpbGxCbG9iW10gPSBbXTtcblxuICBwcml2YXRlIGRyb3BPZmZzZXRZID0gMDtcbiAgcHJpdmF0ZSBzcXVhc2hYID0gMTtcbiAgcHJpdmF0ZSBzcXVhc2hZID0gMTtcbiAgcHJpdmF0ZSBwb3VjaFNoYWtlID0gMDtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVSYWRpdXMgPSAwO1xuICBwcml2YXRlIHNob2Nrd2F2ZUFscGhhID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVhZ2VudEFkZGVkPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblBvdWNoU2VhbGVkPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlYWN0aW9uU3RhcnRlZD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25Ecm9wUHJvZ3Jlc3M/OiAocDogbnVtYmVyKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uRHJvcEltcGFjdD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25MZWFrPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkxlYWtDbGVhcmVkPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkJlbmNoUmVzZXQ/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTGFiU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGF0dGFjaFNpbXVsYXRpb24oc2ltOiBMYWJTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FscGluZV9sYWInLCAnYXNzZXRzL2JhY2tncm91bmRzL2FscGluZV9sYWIucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zcGlsbEJsb2JzID0gW107XG4gICAgdGhpcy5kcm9wT2Zmc2V0WSA9IDA7XG4gICAgdGhpcy5zcXVhc2hYID0gMTtcbiAgICB0aGlzLnNxdWFzaFkgPSAxO1xuICAgIHRoaXMucG91Y2hTaGFrZSA9IDA7XG4gICAgdGhpcy5zaG9ja3dhdmVSYWRpdXMgPSAwO1xuICAgIHRoaXMuc2hvY2t3YXZlQWxwaGEgPSAwO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FscGluZV9sYWInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuc25vd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5iZW5jaEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5wb3VjaEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy50aGVybWFsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmFsYXJtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMucG91Y2hMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLnRoZXJtYWxUZW1wVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMjAuMFx1MDBCMEMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTEsIDE4LCAzMiwgMC44MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuaGVhdEZsb3dUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTEsIDE4LCAzMiwgMC44KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5wb3VjaEhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgMTkwLCAyMjApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLnBvdWNoSGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLmFkdmFuY2VCZW5jaEFjdGlvbigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbml0U25vdygpO1xuICAgIHRoaXMubGF5b3V0KCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIH1cblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB0aGlzLnVuYmluZFNpbUV2ZW50cygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU2ltRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMub25SZWFnZW50QWRkZWQgPSAoKSA9PiB7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIGNvbnN0IHJlYWdlbnQgPSBnZXRSZWFnZW50KHNuYXAuY29uZmlnLnJlYWdlbnRJZCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogdGhpcy5jZW50ZXJYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjQsIDI0KSxcbiAgICAgICAgICB5OiB0aGlzLmJlbmNoWSAtIDEyNSAqIHRoaXMucG91Y2hTY2FsZSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTIwLCAwKSxcbiAgICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yNSwgMjUpLFxuICAgICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNjAsIDEzMCksXG4gICAgICAgICAgcjogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIuNSwgNC41KSxcbiAgICAgICAgICBjb2xvcjogcmVhZ2VudC5jb2xvcixcbiAgICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjQ1LCAwLjc1KSxcbiAgICAgICAgICBncmF2aXR5OiAyNjAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5zcXVhc2hYID0gMS4wNjtcbiAgICAgIHRoaXMuc3F1YXNoWSA9IDAuOTQ7XG4gICAgfTtcblxuICAgIHRoaXMub25Qb3VjaFNlYWxlZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc3F1YXNoWCA9IDAuOTQ7XG4gICAgICB0aGlzLnNxdWFzaFkgPSAxLjA2O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHRoaXMuY2VudGVyWCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTY1LCA2NSkgKiB0aGlzLnBvdWNoU2NhbGUsXG4gICAgICAgICAgeTogdGhpcy5iZW5jaFkgLSAxMDIgKiB0aGlzLnBvdWNoU2NhbGUsXG4gICAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNDAsIDQwKSxcbiAgICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC01MCwgLTE1KSxcbiAgICAgICAgICByOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMiwgMy41KSxcbiAgICAgICAgICBjb2xvcjogMHg3ZGQzZmMsXG4gICAgICAgICAgYWxwaGE6IDAuODUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgICAgICAgIGdyYXZpdHk6IC0yMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMub25SZWFjdGlvblN0YXJ0ZWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnBvdWNoU2hha2UgPSAwLjI1O1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICBjb25zdCByZWFnZW50ID0gZ2V0UmVhZ2VudChzbmFwLmNvbmZpZy5yZWFnZW50SWQpO1xuICAgICAgY29uc3QgY29sID0gcmVhZ2VudC50eXBlID09PSAnZW5kb3RoZXJtaWMnID8gMHgzOGJkZjggOiAweGZiOTIzYztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjb25zdCBzcGQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzUsIDExMCk7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHRoaXMuY2VudGVyWCxcbiAgICAgICAgICB5OiB0aGlzLmJlbmNoWSAtIDQwICogdGhpcy5wb3VjaFNjYWxlLFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICAgIHI6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLjUsIDUpLFxuICAgICAgICAgIGNvbG9yOiBjb2wsXG4gICAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuNixcbiAgICAgICAgICBncmF2aXR5OiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5vbkRyb3BQcm9ncmVzcyA9IChwOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgY29uc3Qgb3JkZXIgPSBnZXRPcmRlcihzbmFwLmFjdGl2ZU9yZGVySWQpO1xuICAgICAgY29uc3QgbWF4TGlmdCA9IE1hdGgubWluKDE4NSwgKDkwICsgb3JkZXIuZHJvcEhlaWdodE0gKiAyMikgKiB0aGlzLnBvdWNoU2NhbGUpO1xuXG4gICAgICBpZiAocCA8IDAuMzYpIHtcbiAgICAgICAgLy8gSG9pc3QgdXAgc21vb3RobHlcbiAgICAgICAgY29uc3QgdSA9IHAgLyAwLjM2O1xuICAgICAgICBjb25zdCBlYXNlZCA9IDEgLSAoMSAtIHUpICogKDEgLSB1KTtcbiAgICAgICAgdGhpcy5kcm9wT2Zmc2V0WSA9IC1tYXhMaWZ0ICogZWFzZWQ7XG4gICAgICB9IGVsc2UgaWYgKHAgPCAwLjYyKSB7XG4gICAgICAgIC8vIEZyZWUtZmFsbCBhY2NlbGVyYXRpb25cbiAgICAgICAgY29uc3QgdSA9IChwIC0gMC4zNikgLyAwLjI2O1xuICAgICAgICB0aGlzLmRyb3BPZmZzZXRZID0gLW1heExpZnQgKiAoMSAtIHUgKiB1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEVsYXN0aWMgYm91bmNlIGFuZCBzZXR0bGVcbiAgICAgICAgY29uc3QgdSA9IChwIC0gMC42MikgLyAwLjM4O1xuICAgICAgICB0aGlzLmRyb3BPZmZzZXRZID0gLU1hdGguYWJzKE1hdGguc2luKHUgKiBNYXRoLlBJICogMS42KSkgKiAyMiAqICgxIC0gdSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMub25Ecm9wSW1wYWN0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5zcXVhc2hYID0gMS4yNDtcbiAgICAgIHRoaXMuc3F1YXNoWSA9IDAuNzY7XG4gICAgICB0aGlzLnNob2Nrd2F2ZVJhZGl1cyA9IDEyO1xuICAgICAgdGhpcy5zaG9ja3dhdmVBbHBoYSA9IDAuOTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE2MCwgMC4wMDQ1KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmNlbnRlclggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01MCwgNTApICogdGhpcy5wb3VjaFNjYWxlLFxuICAgICAgICAgIHk6IHRoaXMuYmVuY2hZICsgNDYgKiB0aGlzLnBvdWNoU2NhbGUsXG4gICAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTIwLCAxMjApLFxuICAgICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTkwLCAtMjApLFxuICAgICAgICAgIHI6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLjUsIDQuNSksXG4gICAgICAgICAgY29sb3I6IDB4ZTJlOGYwLFxuICAgICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC40NSxcbiAgICAgICAgICBncmF2aXR5OiAyMjAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLm9uTGVhayA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJvcE9mZnNldFkgPSAwO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjgwLCAwLjAwOCk7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIGNvbnN0IHJlYWdlbnQgPSBnZXRSZWFnZW50KHNuYXAuY29uZmlnLnJlYWdlbnRJZCk7XG4gICAgICBjb25zdCBzcGlsbENvbG9yID0gcmVhZ2VudC50eXBlID09PSAnZW5kb3RoZXJtaWMnID8gMHgwZWE1ZTkgOiAweGY5NzMxNjtcbiAgICAgIHRoaXMuc3BpbGxCbG9icyA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICAgICAgdGhpcy5zcGlsbEJsb2JzLnB1c2goe1xuICAgICAgICAgIG94OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTEyMCwgMTIwKSxcbiAgICAgICAgICBveTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIwLCA3NSksXG4gICAgICAgICAgcng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxOCwgNDgpLFxuICAgICAgICAgIHJ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oOCwgMTgpLFxuICAgICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/IDB4ZjQzZjVlIDogc3BpbGxDb2xvcixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogdGhpcy5jZW50ZXJYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjAsIDIwKSxcbiAgICAgICAgICB5OiB0aGlzLmJlbmNoWSxcbiAgICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xOTAsIDE5MCksXG4gICAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTYwLCAtMzApLFxuICAgICAgICAgIHI6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA2LjUpLFxuICAgICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IHNwaWxsQ29sb3IgOiAweGY0M2Y1ZSxcbiAgICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjU1LCAwLjk1KSxcbiAgICAgICAgICBncmF2aXR5OiAzMjAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLm9uTGVha0NsZWFyZWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNwaWxsQmxvYnMgPSBbXTtcbiAgICAgIHRoaXMuZHJvcE9mZnNldFkgPSAwO1xuICAgIH07XG5cbiAgICB0aGlzLm9uQmVuY2hSZXNldCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc3BpbGxCbG9icyA9IFtdO1xuICAgICAgdGhpcy5kcm9wT2Zmc2V0WSA9IDA7XG4gICAgICB0aGlzLnNxdWFzaFggPSAxO1xuICAgICAgdGhpcy5zcXVhc2hZID0gMTtcbiAgICB9O1xuXG4gICAgdGhpcy5zaW0ub24oJ3JlYWdlbnRBZGRlZCcsIHRoaXMub25SZWFnZW50QWRkZWQpO1xuICAgIHRoaXMuc2ltLm9uKCdwb3VjaFNlYWxlZCcsIHRoaXMub25Qb3VjaFNlYWxlZCk7XG4gICAgdGhpcy5zaW0ub24oJ3JlYWN0aW9uU3RhcnRlZCcsIHRoaXMub25SZWFjdGlvblN0YXJ0ZWQpO1xuICAgIHRoaXMuc2ltLm9uKCdkcm9wVGVzdFByb2dyZXNzJywgdGhpcy5vbkRyb3BQcm9ncmVzcyk7XG4gICAgdGhpcy5zaW0ub24oJ2Ryb3BUZXN0SW1wYWN0JywgdGhpcy5vbkRyb3BJbXBhY3QpO1xuICAgIHRoaXMuc2ltLm9uKCdjaGVtaWNhbExlYWsnLCB0aGlzLm9uTGVhayk7XG4gICAgdGhpcy5zaW0ub24oJ2xlYWtDbGVhcmVkJywgdGhpcy5vbkxlYWtDbGVhcmVkKTtcbiAgICB0aGlzLnNpbS5vbignYmVuY2hSZXNldCcsIHRoaXMub25CZW5jaFJlc2V0KTtcbiAgfVxuXG4gIHByaXZhdGUgdW5iaW5kU2ltRXZlbnRzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBpZiAodGhpcy5vblJlYWdlbnRBZGRlZCkgdGhpcy5zaW0ub2ZmKCdyZWFnZW50QWRkZWQnLCB0aGlzLm9uUmVhZ2VudEFkZGVkKTtcbiAgICBpZiAodGhpcy5vblBvdWNoU2VhbGVkKSB0aGlzLnNpbS5vZmYoJ3BvdWNoU2VhbGVkJywgdGhpcy5vblBvdWNoU2VhbGVkKTtcbiAgICBpZiAodGhpcy5vblJlYWN0aW9uU3RhcnRlZCkgdGhpcy5zaW0ub2ZmKCdyZWFjdGlvblN0YXJ0ZWQnLCB0aGlzLm9uUmVhY3Rpb25TdGFydGVkKTtcbiAgICBpZiAodGhpcy5vbkRyb3BQcm9ncmVzcykgdGhpcy5zaW0ub2ZmKCdkcm9wVGVzdFByb2dyZXNzJywgdGhpcy5vbkRyb3BQcm9ncmVzcyk7XG4gICAgaWYgKHRoaXMub25Ecm9wSW1wYWN0KSB0aGlzLnNpbS5vZmYoJ2Ryb3BUZXN0SW1wYWN0JywgdGhpcy5vbkRyb3BJbXBhY3QpO1xuICAgIGlmICh0aGlzLm9uTGVhaykgdGhpcy5zaW0ub2ZmKCdjaGVtaWNhbExlYWsnLCB0aGlzLm9uTGVhayk7XG4gICAgaWYgKHRoaXMub25MZWFrQ2xlYXJlZCkgdGhpcy5zaW0ub2ZmKCdsZWFrQ2xlYXJlZCcsIHRoaXMub25MZWFrQ2xlYXJlZCk7XG4gICAgaWYgKHRoaXMub25CZW5jaFJlc2V0KSB0aGlzLnNpbS5vZmYoJ2JlbmNoUmVzZXQnLCB0aGlzLm9uQmVuY2hSZXNldCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRTbm93KCk6IHZvaWQge1xuICAgIHRoaXMuc25vd0ZsYWtlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgdGhpcy5zbm93Rmxha2VzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS40LCAzLjIpLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjAxNSwgMC4wMTIpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMDI1LCAwLjA2KSxcbiAgICAgICAgYWxwaGE6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjM1LCAwLjgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gY2VudGVycGllY2UgcG91Y2ggaW4gdGhlIGNsZWFyIGNlbnRlciB6b25lIGJldHdlZW4gc2lkZSBwYW5lbHMgJiBhYm92ZSBib3R0b20gZG9ja1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDw9IDg2MCB8fCBoIDw9IDQ2MDtcbiAgICB0aGlzLmNlbnRlclggPSBjb21wYWN0ID8gdyAqIDAuMzEgOiB3ICogMC40ODU7XG4gICAgdGhpcy5iZW5jaFkgPSBjb21wYWN0ID8gaCAqIDAuNSA6IGggKiAwLjYyO1xuICAgIHRoaXMucG91Y2hTY2FsZSA9IGNvbXBhY3RcbiAgICAgID8gTWF0aC5tYXgoMC40OCwgTWF0aC5taW4oMC42MiwgaCAvIDY2MCkpXG4gICAgICA6IE1hdGgubWF4KDAuNjIsIE1hdGgubWluKDEuMDgsIE1hdGgubWluKHcgLyAxMTUwLCBoIC8gNjYwKSkpO1xuXG4gICAgaWYgKHRoaXMucG91Y2hIaXRab25lKSB7XG4gICAgICB0aGlzLnBvdWNoSGl0Wm9uZS5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuYmVuY2hZIC0gMjQgKiB0aGlzLnBvdWNoU2NhbGUpO1xuICAgICAgdGhpcy5wb3VjaEhpdFpvbmUuc2V0U2l6ZSgxOTAgKiB0aGlzLnBvdWNoU2NhbGUsIDIxMCAqIHRoaXMucG91Y2hTY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgfVxuXG4gICAgLy8gU3ByaW5nLXJlY292ZXIgcG91Y2ggc3F1YXNoICYgc2hha2VcbiAgICB0aGlzLnNxdWFzaFggKz0gKDEgLSB0aGlzLnNxdWFzaFgpICogTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgdGhpcy5zcXVhc2hZICs9ICgxIC0gdGhpcy5zcXVhc2hZKSAqIE1hdGgubWluKDEsIGR0ICogMTApO1xuICAgIHRoaXMucG91Y2hTaGFrZSA9IE1hdGgubWF4KDAsIHRoaXMucG91Y2hTaGFrZSAtIGR0KTtcblxuICAgIGlmICh0aGlzLnNob2Nrd2F2ZUFscGhhID4gMCkge1xuICAgICAgdGhpcy5zaG9ja3dhdmVSYWRpdXMgKz0gZHQgKiAyNjA7XG4gICAgICB0aGlzLnNob2Nrd2F2ZUFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5zaG9ja3dhdmVBbHBoYSAtIGR0ICogMi4yKTtcbiAgICB9XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0gPyB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpIDogbnVsbDtcbiAgICB0aGlzLnVwZGF0ZVNub3coZHQpO1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0LCBzbmFwKTtcbiAgICB0aGlzLmRyYXdCZW5jaFJpZyhzbmFwKTtcbiAgICB0aGlzLmRyYXdQb3VjaChzbmFwKTtcbiAgICB0aGlzLmRyYXdUaGVybWFsT3ZlcmxheShzbmFwKTtcbiAgICB0aGlzLmRyYXdBbGFybU92ZXJsYXkoc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNub3coZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLnNub3dHZnguY2xlYXIoKTtcblxuICAgIC8vIENvbnN0cmFpbiBzbm93IHRvIHRoZSBhbHBpbmUgd2luZG93IHJlZ2lvbiBpbiB0aGUgdXBwZXIgY2VudGVyXG4gICAgY29uc3Qgd2luWCA9IHcgKiAwLjIyO1xuICAgIGNvbnN0IHdpblkgPSBoICogMC4xO1xuICAgIGNvbnN0IHdpblcgPSB3ICogMC41NjtcbiAgICBjb25zdCB3aW5IID0gaCAqIDAuNDQ7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbm93Rmxha2VzKSB7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIGlmIChzLnkgPiAxKSB7XG4gICAgICAgIHMueSA9IDA7XG4gICAgICAgIHMueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAocy54IDwgMCkgcy54ID0gMTtcbiAgICAgIGlmIChzLnggPiAxKSBzLnggPSAwO1xuXG4gICAgICB0aGlzLnNub3dHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCBzLmFscGhhKTtcbiAgICAgIHRoaXMuc25vd0dmeC5maWxsQ2lyY2xlKHdpblggKyBzLnggKiB3aW5XLCB3aW5ZICsgcy55ICogd2luSCwgcy5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyLCBzbmFwOiBMYWJTbmFwc2hvdCB8IG51bGwpOiB2b2lkIHtcbiAgICAvLyBFbWl0IGFtYmllbnQgdGhlcm1hbCB2YXBvci9mcm9zdCBvciBsZWFrIGZ1bWVzXG4gICAgaWYgKHNuYXAgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHNuYXAubGVha0FjdGl2ZSAmJiBNYXRoLnJhbmRvbSgpIDwgMC4zNSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmNlbnRlclggKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTg1LCA4NSkgKiB0aGlzLnBvdWNoU2NhbGUsXG4gICAgICAgICAgeTogdGhpcy5iZW5jaFkgKyAzOCAqIHRoaXMucG91Y2hTY2FsZSxcbiAgICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMiwgMTIpLFxuICAgICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTU1LCAtMjUpLFxuICAgICAgICAgIHI6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA2KSxcbiAgICAgICAgICBjb2xvcjogMHhmNDNmNWUsXG4gICAgICAgICAgYWxwaGE6IDAuNixcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgICAgICBncmF2aXR5OiAtMTUsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmIChcbiAgICAgICAgKHNuYXAucGhhc2UgPT09ICdyZWFjdGluZycgfHwgc25hcC5waGFzZSA9PT0gJ3JlYWR5X2Ryb3AnKSAmJlxuICAgICAgICBNYXRoLmFicyhzbmFwLmN1cnJlbnRUZW1wQyAtIEFNQklFTlRfVEVNUF9DKSA+IDYgJiZcbiAgICAgICAgTWF0aC5yYW5kb20oKSA8IDAuMjVcbiAgICAgICkge1xuICAgICAgICBjb25zdCBpc0NvbGQgPSBzbmFwLmN1cnJlbnRUZW1wQyA8IEFNQklFTlRfVEVNUF9DO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmNlbnRlclggKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTYwLCA2MCkgKiB0aGlzLnBvdWNoU2NhbGUsXG4gICAgICAgICAgeTogdGhpcy5iZW5jaFkgKyB0aGlzLmRyb3BPZmZzZXRZICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02NSwgMjUpICogdGhpcy5wb3VjaFNjYWxlLFxuICAgICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTEwLCAxMCksXG4gICAgICAgICAgdnk6IGlzQ29sZCA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxMiwgMzIpIDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC00NSwgLTE4KSxcbiAgICAgICAgICByOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMiwgNC4yKSxcbiAgICAgICAgICBjb2xvcjogaXNDb2xkID8gMHg3ZGQzZmMgOiAweGZkYmE3NCxcbiAgICAgICAgICBhbHBoYTogMC41NSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuODUsXG4gICAgICAgICAgZ3Jhdml0eTogaXNDb2xkID8gMTIgOiAtMTgsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IHAuZ3Jhdml0eSAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhID0gcC5hbHBoYSAqICgxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnIpO1xuICAgIH1cblxuICAgIC8vIEltcGFjdCBzaG9ja3dhdmUgcmluZ1xuICAgIGlmICh0aGlzLnNob2Nrd2F2ZUFscGhhID4gMCkge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgMHgzOGJkZjgsIHRoaXMuc2hvY2t3YXZlQWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VFbGxpcHNlKFxuICAgICAgICB0aGlzLmNlbnRlclgsXG4gICAgICAgIHRoaXMuYmVuY2hZICsgNTIgKiB0aGlzLnBvdWNoU2NhbGUsXG4gICAgICAgIHRoaXMuc2hvY2t3YXZlUmFkaXVzICogMixcbiAgICAgICAgdGhpcy5zaG9ja3dhdmVSYWRpdXMgKiAwLjQyXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JlbmNoUmlnKHNuYXA6IExhYlNuYXBzaG90IHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuYmVuY2hHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzID0gdGhpcy5wb3VjaFNjYWxlO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5jZW50ZXJYO1xuICAgIGNvbnN0IHBsYXRlWSA9IHRoaXMuYmVuY2hZICsgNTYgKiBzO1xuXG4gICAgLy8gU3RlZWwgZHJvcC10ZXN0IGFudmlsIC8gaW1wYWN0IHBsYXRlIG9uIHRoZSBsYWIgYmVuY2hcbiAgICB0aGlzLmJlbmNoR2Z4LmZpbGxTdHlsZSgweDBmMTcyYSwgMC44NSk7XG4gICAgdGhpcy5iZW5jaEdmeC5maWxsUm91bmRlZFJlY3QoY3ggLSAxMjAgKiBzLCBwbGF0ZVkgLSAxMCAqIHMsIDI0MCAqIHMsIDI4ICogcywgOCAqIHMpO1xuICAgIHRoaXMuYmVuY2hHZngubGluZVN0eWxlKDIsIDB4NDc1NTY5LCAwLjkpO1xuICAgIHRoaXMuYmVuY2hHZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAxMjAgKiBzLCBwbGF0ZVkgLSAxMCAqIHMsIDI0MCAqIHMsIDI4ICogcywgOCAqIHMpO1xuXG4gICAgLy8gU3VidGxlIHZlcnRpY2FsIGRyb3AgaGVpZ2h0IGdhdWdlIHJhaWwgYmVoaW5kIHBvdWNoXG4gICAgdGhpcy5iZW5jaEdmeC5saW5lU3R5bGUoMiwgMHg2NDc0OGIsIDAuNDUpO1xuICAgIHRoaXMuYmVuY2hHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5iZW5jaEdmeC5tb3ZlVG8oY3ggLSA5OCAqIHMsIHBsYXRlWSAtIDEwICogcyk7XG4gICAgdGhpcy5iZW5jaEdmeC5saW5lVG8oY3ggLSA5OCAqIHMsIHBsYXRlWSAtIDIxMCAqIHMpO1xuICAgIHRoaXMuYmVuY2hHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gVGljayBtYXJrcyBhbG9uZyBoZWlnaHQgcmFpbFxuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IDU7IGkrKykge1xuICAgICAgY29uc3QgdHkgPSBwbGF0ZVkgLSAxMCAqIHMgLSBpICogMzggKiBzO1xuICAgICAgdGhpcy5iZW5jaEdmeC5saW5lU3R5bGUoMS41LCAweDk0YTNiOCwgMC41NSk7XG4gICAgICB0aGlzLmJlbmNoR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5iZW5jaEdmeC5tb3ZlVG8oY3ggLSAxMDQgKiBzLCB0eSk7XG4gICAgICB0aGlzLmJlbmNoR2Z4LmxpbmVUbyhjeCAtIDkwICogcywgdHkpO1xuICAgICAgdGhpcy5iZW5jaEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQ2hlbWljYWwgc3BpbGwgcHVkZGxlcyBvbiBiZW5jaCBpZiBsZWFrZWRcbiAgICBpZiAoc25hcD8ubGVha0FjdGl2ZSAmJiB0aGlzLnNwaWxsQmxvYnMubGVuZ3RoID4gMCkge1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuc3BpbGxCbG9icykge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjA0ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNyArIGIub3gpO1xuICAgICAgICB0aGlzLmJlbmNoR2Z4LmZpbGxTdHlsZShiLmNvbG9yLCAwLjcyKTtcbiAgICAgICAgdGhpcy5iZW5jaEdmeC5maWxsRWxsaXBzZShcbiAgICAgICAgICBjeCArIGIub3ggKiBzLFxuICAgICAgICAgIHRoaXMuYmVuY2hZICsgYi5veSAqIHMsXG4gICAgICAgICAgYi5yeCAqIDIgKiBzICogcHVsc2UsXG4gICAgICAgICAgYi5yeSAqIDIgKiBzICogcHVsc2VcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQb3VjaChzbmFwOiBMYWJTbmFwc2hvdCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnBvdWNoR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCFzbmFwKSByZXR1cm47XG5cbiAgICBjb25zdCBzID0gdGhpcy5wb3VjaFNjYWxlO1xuICAgIGNvbnN0IHJlYWdlbnQgPSBnZXRSZWFnZW50KHNuYXAuY29uZmlnLnJlYWdlbnRJZCk7XG4gICAgY29uc3QgYWN0aXZhdG9yID0gZ2V0QWN0aXZhdG9yKHNuYXAuY29uZmlnLmFjdGl2YXRvcklkKTtcbiAgICBjb25zdCBwb3VjaE1hdCA9IGdldFBvdWNoTWF0ZXJpYWwoc25hcC5jb25maWcucG91Y2hJZCk7XG5cbiAgICBjb25zdCBzaGFrZVggPVxuICAgICAgdGhpcy5wb3VjaFNoYWtlID4gMCA/IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDU1KSAqIDYgKiB0aGlzLnBvdWNoU2hha2UgKiBzIDogMDtcbiAgICBjb25zdCBjeCA9IHRoaXMuY2VudGVyWCArIHNoYWtlWDtcbiAgICBjb25zdCBjeSA9IHRoaXMuYmVuY2hZIC0gMjYgKiBzICsgdGhpcy5kcm9wT2Zmc2V0WTtcblxuICAgIGNvbnN0IGJhc2VXID0gMTQ4ICogcyAqIHRoaXMuc3F1YXNoWDtcbiAgICBjb25zdCBiYXNlSCA9IDE2NCAqIHMgKiB0aGlzLnNxdWFzaFk7XG4gICAgY29uc3QgbGVmdCA9IGN4IC0gYmFzZVcgLyAyO1xuICAgIGNvbnN0IHRvcCA9IGN5IC0gYmFzZUggLyAyO1xuXG4gICAgLy8gR3JvdW5kIHNoYWRvdyBvbiBzdGVlbCBwbGF0ZVxuICAgIGNvbnN0IHNoYWRvd1NjYWxlID0gTWF0aC5tYXgoMC4zNSwgMSArIHRoaXMuZHJvcE9mZnNldFkgLyAyNjApO1xuICAgIHRoaXMucG91Y2hHZnguZmlsbFN0eWxlKDB4MDIwNjE3LCAwLjQ1ICogc2hhZG93U2NhbGUpO1xuICAgIHRoaXMucG91Y2hHZnguZmlsbEVsbGlwc2UoXG4gICAgICBjeCxcbiAgICAgIHRoaXMuYmVuY2hZICsgNTQgKiBzLFxuICAgICAgYmFzZVcgKiAwLjkgKiBzaGFkb3dTY2FsZSxcbiAgICAgIDE4ICogcyAqIHNoYWRvd1NjYWxlXG4gICAgKTtcblxuICAgIC8vIE91dGVyIGZsZXhpYmxlIHBvdWNoIGJvZHlcbiAgICB0aGlzLnBvdWNoR2Z4LmZpbGxTdHlsZShwb3VjaE1hdC5ib2R5Q29sb3IsIDAuOTQpO1xuICAgIHRoaXMucG91Y2hHZnguZmlsbFJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgYmFzZVcsIGJhc2VILCAxNiAqIHMpO1xuXG4gICAgLy8gU3VidGxlIGlubmVyIHRyYW5zbHVjZW50IGNoYW1iZXJcbiAgICBjb25zdCBwYWQgPSAxMiAqIHM7XG4gICAgdGhpcy5wb3VjaEdmeC5maWxsU3R5bGUoMHgwZjE3MmEsIDAuODUpO1xuICAgIHRoaXMucG91Y2hHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgbGVmdCArIHBhZCxcbiAgICAgIHRvcCArIHBhZCArIDEwICogcyxcbiAgICAgIGJhc2VXIC0gcGFkICogMixcbiAgICAgIGJhc2VIIC0gcGFkICogMiAtIDEwICogcyxcbiAgICAgIDEwICogc1xuICAgICk7XG5cbiAgICAvLyBSZWFnZW50IGZpbGwgaW5zaWRlIGNoYW1iZXJcbiAgICBjb25zdCBjaGFtYmVySCA9IGJhc2VIIC0gcGFkICogMiAtIDE0ICogcztcbiAgICBjb25zdCBmaWxsSCA9IGNoYW1iZXJIICogKDAuMjggKyBzbmFwLmNvbmZpZy5maWxsUmF0aW8gKiAwLjYyKTtcbiAgICBjb25zdCBmaWxsVG9wID0gdG9wICsgYmFzZUggLSBwYWQgLSBmaWxsSDtcblxuICAgIC8vIENvbG9yIHNoaWZ0cyB0b3dhcmQgaWN5LWJsdWUgb3IgZW1iZXItb3JhbmdlIGFzIHJlYWN0aW9uIHByb2dyZXNzZXNcbiAgICBsZXQgZmlsbENvbG9yID0gcmVhZ2VudC5jb2xvcjtcbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ3JlYWN0aW5nJyB8fCBzbmFwLnBoYXNlID09PSAncmVhZHlfZHJvcCcgfHwgc25hcC5waGFzZSA9PT0gJ2Ryb3BwaW5nJyB8fCBzbmFwLnBoYXNlID09PSAnZXZhbHVhdGVkJykge1xuICAgICAgY29uc3QgcGh5c2ljcyA9IGNvbXB1dGVSZWFjdGlvblBoeXNpY3Moc25hcC5jb25maWcpO1xuICAgICAgaWYgKHBoeXNpY3MuY29tcGF0aWJsZSAmJiBzbmFwLnJlYWN0aW9uUHJvZ3Jlc3MgPiAwLjI1KSB7XG4gICAgICAgIGZpbGxDb2xvciA9IHJlYWdlbnQudHlwZSA9PT0gJ2VuZG90aGVybWljJyA/IDB4MzhiZGY4IDogMHhmYjkyM2M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wb3VjaEdmeC5maWxsU3R5bGUoZmlsbENvbG9yLCBzbmFwLmxlYWtBY3RpdmUgPyAwLjM1IDogMC43OCk7XG4gICAgdGhpcy5wb3VjaEdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICBsZWZ0ICsgcGFkICsgMyAqIHMsXG4gICAgICBmaWxsVG9wLFxuICAgICAgYmFzZVcgLSBwYWQgKiAyIC0gNiAqIHMsXG4gICAgICBmaWxsSCxcbiAgICAgIDggKiBzXG4gICAgKTtcblxuICAgIC8vIElubmVyIEFjdGl2YXRvciBDYXBzdWxlIC8gRGlzYyAvIFZlbnRcbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ21peGluZycgfHwgc25hcC5waGFzZSA9PT0gJ3NlYWxlZCcpIHtcbiAgICAgIGNvbnN0IGNhcFkgPSBjeSAtIDEwICogcztcbiAgICAgIHRoaXMucG91Y2hHZnguZmlsbFN0eWxlKGFjdGl2YXRvci5jb2xvciwgMC45Mik7XG4gICAgICBpZiAoYWN0aXZhdG9yLmlkID09PSAnd2F0ZXInKSB7XG4gICAgICAgIHRoaXMucG91Y2hHZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gMjQgKiBzLCBjYXBZIC0gMTQgKiBzLCA0OCAqIHMsIDI4ICogcywgMTIgKiBzKTtcbiAgICAgICAgdGhpcy5wb3VjaEdmeC5saW5lU3R5bGUoMiwgMHhlMGYyZmUsIDAuOSk7XG4gICAgICAgIHRoaXMucG91Y2hHZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAyNCAqIHMsIGNhcFkgLSAxNCAqIHMsIDQ4ICogcywgMjggKiBzLCAxMiAqIHMpO1xuICAgICAgfSBlbHNlIGlmIChhY3RpdmF0b3IuaWQgPT09ICdjbGlja19kaXNjJykge1xuICAgICAgICB0aGlzLnBvdWNoR2Z4LmZpbGxDaXJjbGUoY3gsIGNhcFksIDE2ICogcyk7XG4gICAgICAgIHRoaXMucG91Y2hHZngubGluZVN0eWxlKDIsIDB4ZmVmM2M3LCAwLjk1KTtcbiAgICAgICAgdGhpcy5wb3VjaEdmeC5zdHJva2VDaXJjbGUoY3gsIGNhcFksIDE2ICogcyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBPeHlnZW4gdmVudCBtZXNoXG4gICAgICAgIHRoaXMucG91Y2hHZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gMjYgKiBzLCBjYXBZIC0gMTEgKiBzLCA1MiAqIHMsIDIyICogcywgNiAqIHMpO1xuICAgICAgICB0aGlzLnBvdWNoR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZjhmYWZjLCAwLjc1KTtcbiAgICAgICAgZm9yIChsZXQgdnggPSAtMTg7IHZ4IDw9IDE4OyB2eCArPSA5KSB7XG4gICAgICAgICAgdGhpcy5wb3VjaEdmeC5saW5lQmV0d2VlbihjeCArIHZ4ICogcywgY2FwWSAtIDggKiBzLCBjeCArIHZ4ICogcywgY2FwWSArIDggKiBzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvdWNoIGJvcmRlciAmIHJlaW5mb3JjZWQgc2VhbSBzdGl0Y2hpbmdcbiAgICBjb25zdCBib3JkZXJDb2xvciA9IHNuYXAubGVha0FjdGl2ZSA/IDB4ZjQzZjVlIDogcG91Y2hNYXQuYWNjZW50Q29sb3I7XG4gICAgY29uc3QgYm9yZGVyV2lkdGggPSBwb3VjaE1hdC5pZCA9PT0gJ2tldmxhcicgPyA0IDogcG91Y2hNYXQuaWQgPT09ICd0cHUnID8gMyA6IDI7XG4gICAgdGhpcy5wb3VjaEdmeC5saW5lU3R5bGUoYm9yZGVyV2lkdGgsIGJvcmRlckNvbG9yLCAwLjk1KTtcbiAgICB0aGlzLnBvdWNoR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgYmFzZVcsIGJhc2VILCAxNiAqIHMpO1xuXG4gICAgLy8gVG9wIGhlYXQtc2VhbCBjcmltcCBiYXJcbiAgICBjb25zdCBzZWFsZWQgPSBzbmFwLnBoYXNlICE9PSAnbWl4aW5nJztcbiAgICB0aGlzLnBvdWNoR2Z4LmZpbGxTdHlsZShzZWFsZWQgPyBib3JkZXJDb2xvciA6IDB4NDc1NTY5LCBzZWFsZWQgPyAwLjkgOiAwLjQ1KTtcbiAgICB0aGlzLnBvdWNoR2Z4LmZpbGxSZWN0KGxlZnQgKyA2ICogcywgdG9wICsgNiAqIHMsIGJhc2VXIC0gMTIgKiBzLCA4ICogcyk7XG5cbiAgICAvLyBUb3JuIHJ1cHR1cmUgemlnemFnIGlmIGxlYWtlZFxuICAgIGlmIChzbmFwLmxlYWtBY3RpdmUpIHtcbiAgICAgIHRoaXMucG91Y2hHZngubGluZVN0eWxlKDMuNSwgMHhmNDNmNWUsIDEpO1xuICAgICAgdGhpcy5wb3VjaEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMucG91Y2hHZngubW92ZVRvKGN4IC0gMzIgKiBzLCBjeSArIDE2ICogcyk7XG4gICAgICB0aGlzLnBvdWNoR2Z4LmxpbmVUbyhjeCAtIDEwICogcywgY3kgKyAzMiAqIHMpO1xuICAgICAgdGhpcy5wb3VjaEdmeC5saW5lVG8oY3ggKyA4ICogcywgY3kgKyAxOCAqIHMpO1xuICAgICAgdGhpcy5wb3VjaEdmeC5saW5lVG8oY3ggKyAzMCAqIHMsIGN5ICsgMzYgKiBzKTtcbiAgICAgIHRoaXMucG91Y2hHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFBvdWNoIGNlbnRlciBmb3JtdWxhIGxhYmVsXG4gICAgdGhpcy5wb3VjaExhYmVsLnNldFBvc2l0aW9uKGN4LCBjeSArIDM4ICogcyk7XG4gICAgdGhpcy5wb3VjaExhYmVsLnNldFRleHQoXG4gICAgICBzbmFwLmxlYWtBY3RpdmVcbiAgICAgICAgPyAnUlVQVFVSRUQnXG4gICAgICAgIDogYCR7cmVhZ2VudC5mb3JtdWxhfSBcdTIwMjIgJHtNYXRoLnJvdW5kKHNuYXAuY29uZmlnLmZpbGxSYXRpbyAqIDEwMCl9JWBcbiAgICApO1xuICAgIHRoaXMucG91Y2hMYWJlbC5zZXRWaXNpYmxlKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGhlcm1hbE92ZXJsYXkoc25hcDogTGFiU25hcHNob3QgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy50aGVybWFsR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCFzbmFwIHx8IHNuYXAuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXNuYXAudGhlcm1hbENhbU9uKSB7XG4gICAgICB0aGlzLnRoZXJtYWxUZW1wVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuaGVhdEZsb3dUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHMgPSB0aGlzLnBvdWNoU2NhbGU7XG4gICAgY29uc3QgY3ggPSB0aGlzLmNlbnRlclg7XG4gICAgY29uc3QgY3kgPSB0aGlzLmJlbmNoWSAtIDI2ICogcyArIHRoaXMuZHJvcE9mZnNldFk7XG4gICAgY29uc3QgdGVtcERlbHRhID0gc25hcC5jdXJyZW50VGVtcEMgLSBBTUJJRU5UX1RFTVBfQztcbiAgICBjb25zdCBpbnRlbnNpdHkgPSBNYXRoLm1pbigxLCBNYXRoLmFicyh0ZW1wRGVsdGEpIC8gMjgpO1xuICAgIGNvbnN0IGlzQ29sZCA9IHRlbXBEZWx0YSA8IC0xO1xuICAgIGNvbnN0IGlzSG90ID0gdGVtcERlbHRhID4gMTtcbiAgICBjb25zdCB0aGVybWFsQ29sb3IgPSBzbmFwLmxlYWtBY3RpdmVcbiAgICAgID8gMHhmNDNmNWVcbiAgICAgIDogaXNDb2xkXG4gICAgICAgID8gMHgzOGJkZjhcbiAgICAgICAgOiBpc0hvdFxuICAgICAgICAgID8gMHhmYjkyM2NcbiAgICAgICAgICA6IDB4OTRhM2I4O1xuXG4gICAgLy8gRmFsc2UtY29sb3IgcmFkaWFsIHRoZXJtYWwgY2FtZXJhIGdsb3cgYXJvdW5kIHBvdWNoXG4gICAgaWYgKGludGVuc2l0eSA+IDAuMDQgfHwgc25hcC5sZWFrQWN0aXZlKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjA1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNSk7XG4gICAgICBjb25zdCBiYXNlQWxwaGEgPSBzbmFwLmxlYWtBY3RpdmUgPyAwLjMgOiAwLjE0ICsgaW50ZW5zaXR5ICogMC4yNDtcbiAgICAgIHRoaXMudGhlcm1hbEdmeC5maWxsU3R5bGUodGhlcm1hbENvbG9yLCBiYXNlQWxwaGEgKiAwLjUpO1xuICAgICAgdGhpcy50aGVybWFsR2Z4LmZpbGxDaXJjbGUoY3gsIGN5LCAxMjYgKiBzICogcHVsc2UpO1xuICAgICAgdGhpcy50aGVybWFsR2Z4LmZpbGxTdHlsZSh0aGVybWFsQ29sb3IsIGJhc2VBbHBoYSk7XG4gICAgICB0aGlzLnRoZXJtYWxHZnguZmlsbENpcmNsZShjeCwgY3ksIDkwICogcyAqIHB1bHNlKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBGTElSIHZpZXdmaW5kZXIgY29ybmVyIGJyYWNrZXRzXG4gICAgY29uc3QgYncgPSAxMTIgKiBzO1xuICAgIGNvbnN0IGJoID0gMTEyICogcztcbiAgICBjb25zdCBhcm0gPSAxOCAqIHM7XG4gICAgdGhpcy50aGVybWFsR2Z4LmxpbmVTdHlsZSgyLjUsIHRoZXJtYWxDb2xvciwgMC45KTtcbiAgICAvLyBUb3AtbGVmdFxuICAgIHRoaXMudGhlcm1hbEdmeC5saW5lQmV0d2VlbihjeCAtIGJ3LCBjeSAtIGJoLCBjeCAtIGJ3ICsgYXJtLCBjeSAtIGJoKTtcbiAgICB0aGlzLnRoZXJtYWxHZngubGluZUJldHdlZW4oY3ggLSBidywgY3kgLSBiaCwgY3ggLSBidywgY3kgLSBiaCArIGFybSk7XG4gICAgLy8gVG9wLXJpZ2h0XG4gICAgdGhpcy50aGVybWFsR2Z4LmxpbmVCZXR3ZWVuKGN4ICsgYncsIGN5IC0gYmgsIGN4ICsgYncgLSBhcm0sIGN5IC0gYmgpO1xuICAgIHRoaXMudGhlcm1hbEdmeC5saW5lQmV0d2VlbihjeCArIGJ3LCBjeSAtIGJoLCBjeCArIGJ3LCBjeSAtIGJoICsgYXJtKTtcbiAgICAvLyBCb3R0b20tbGVmdFxuICAgIHRoaXMudGhlcm1hbEdmeC5saW5lQmV0d2VlbihjeCAtIGJ3LCBjeSArIGJoLCBjeCAtIGJ3ICsgYXJtLCBjeSArIGJoKTtcbiAgICB0aGlzLnRoZXJtYWxHZngubGluZUJldHdlZW4oY3ggLSBidywgY3kgKyBiaCwgY3ggLSBidywgY3kgKyBiaCAtIGFybSk7XG4gICAgLy8gQm90dG9tLXJpZ2h0XG4gICAgdGhpcy50aGVybWFsR2Z4LmxpbmVCZXR3ZWVuKGN4ICsgYncsIGN5ICsgYmgsIGN4ICsgYncgLSBhcm0sIGN5ICsgYmgpO1xuICAgIHRoaXMudGhlcm1hbEdmeC5saW5lQmV0d2VlbihjeCArIGJ3LCBjeSArIGJoLCBjeCArIGJ3LCBjeSArIGJoIC0gYXJtKTtcblxuICAgIC8vIEFuaW1hdGVkIEhlYXQtRmxvdyBBcnJvd3MgKElOV0FSRCBmb3IgRW5kb3RoZXJtaWMsIE9VVFdBUkQgZm9yIEV4b3RoZXJtaWMpXG4gICAgaWYgKChpc0NvbGQgfHwgaXNIb3QpICYmICFzbmFwLmxlYWtBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGFycm93Q291bnQgPSA2O1xuICAgICAgY29uc3QgZmxvd0N5Y2xlID0gKHRoaXMuZWxhcHNlZCAqIDEuMTUpICUgMTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYXJyb3dDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChpIC8gYXJyb3dDb3VudCkgKiBNYXRoLlBJICogMiArIE1hdGguUEkgLyA2O1xuICAgICAgICBjb25zdCByU3RhcnQgPSBpc0NvbGQgPyAoMTI4IC0gZmxvd0N5Y2xlICogMzQpICogcyA6ICg4NCArIGZsb3dDeWNsZSAqIDM4KSAqIHM7XG4gICAgICAgIGNvbnN0IGRpciA9IGlzQ29sZCA/IC0xIDogMTtcbiAgICAgICAgY29uc3QgYXggPSBjeCArIE1hdGguY29zKGFuZykgKiByU3RhcnQ7XG4gICAgICAgIGNvbnN0IGF5ID0gY3kgKyBNYXRoLnNpbihhbmcpICogclN0YXJ0O1xuICAgICAgICBjb25zdCB0eCA9IGF4ICsgTWF0aC5jb3MoYW5nKSAqIDE0ICogcyAqIGRpcjtcbiAgICAgICAgY29uc3QgdHkgPSBheSArIE1hdGguc2luKGFuZykgKiAxNCAqIHMgKiBkaXI7XG5cbiAgICAgICAgdGhpcy50aGVybWFsR2Z4LmxpbmVTdHlsZSgyLjUsIHRoZXJtYWxDb2xvciwgMC45KTtcbiAgICAgICAgdGhpcy50aGVybWFsR2Z4LmxpbmVCZXR3ZWVuKGF4LCBheSwgdHgsIHR5KTtcblxuICAgICAgICAvLyBBcnJvd2hlYWRcbiAgICAgICAgY29uc3QgaGVhZEFuZyA9IE1hdGguYXRhbjIodHkgLSBheSwgdHggLSBheCk7XG4gICAgICAgIHRoaXMudGhlcm1hbEdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICB0eCxcbiAgICAgICAgICB0eSxcbiAgICAgICAgICB0eCAtIE1hdGguY29zKGhlYWRBbmcgLSAwLjU1KSAqIDcgKiBzLFxuICAgICAgICAgIHR5IC0gTWF0aC5zaW4oaGVhZEFuZyAtIDAuNTUpICogNyAqIHNcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy50aGVybWFsR2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHR4LFxuICAgICAgICAgIHR5LFxuICAgICAgICAgIHR4IC0gTWF0aC5jb3MoaGVhZEFuZyArIDAuNTUpICogNyAqIHMsXG4gICAgICAgICAgdHkgLSBNYXRoLnNpbihoZWFkQW5nICsgMC41NSkgKiA3ICogc1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIFRoZXJtYWwgUmVhZG91dCAmIEhlYXQtRmxvdyBDYXB0aW9uXG4gICAgdGhpcy50aGVybWFsVGVtcFRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnRoZXJtYWxUZW1wVGV4dC5zZXRQb3NpdGlvbihjeCwgY3kgLSAxMjYgKiBzKTtcbiAgICBpZiAoc25hcC5sZWFrQWN0aXZlKSB7XG4gICAgICBjb25zdCBlcnIgPSAoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjIpICogNjAgKyAyNSkudG9GaXhlZCgxKTtcbiAgICAgIHRoaXMudGhlcm1hbFRlbXBUZXh0LnNldFRleHQoYElSIEVSUiAvLyAke2Vycn1cdTAwQjBDYCk7XG4gICAgICB0aGlzLnRoZXJtYWxUZW1wVGV4dC5zZXRDb2xvcignI2ZkYTRhZicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRoZXJtYWxUZW1wVGV4dC5zZXRUZXh0KGBJUiAke3NuYXAuY3VycmVudFRlbXBDLnRvRml4ZWQoMSl9XHUwMEIwQ2ApO1xuICAgICAgdGhpcy50aGVybWFsVGVtcFRleHQuc2V0Q29sb3IoaXNDb2xkID8gJyMzOGJkZjgnIDogaXNIb3QgPyAnI2ZiOTIzYycgOiAnI2UyZThmMCcpO1xuICAgIH1cblxuICAgIGlmIChpc0NvbGQgJiYgIXNuYXAubGVha0FjdGl2ZSkge1xuICAgICAgdGhpcy5oZWF0Rmxvd1RleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuaGVhdEZsb3dUZXh0LnNldFBvc2l0aW9uKGN4LCBjeSArIDEyNCAqIHMpO1xuICAgICAgdGhpcy5oZWF0Rmxvd1RleHQuc2V0VGV4dCgnXHUyMTkyIEhFQVQgQUJTT1JCRUQgKCtcdTAzOTRIIEVORE8pIFx1MjE5MCcpO1xuICAgICAgdGhpcy5oZWF0Rmxvd1RleHQuc2V0Q29sb3IoJyMzOGJkZjgnKTtcbiAgICB9IGVsc2UgaWYgKGlzSG90ICYmICFzbmFwLmxlYWtBY3RpdmUpIHtcbiAgICAgIHRoaXMuaGVhdEZsb3dUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmhlYXRGbG93VGV4dC5zZXRQb3NpdGlvbihjeCwgY3kgKyAxMjQgKiBzKTtcbiAgICAgIHRoaXMuaGVhdEZsb3dUZXh0LnNldFRleHQoJ1x1MjE5MCBIRUFUIFJFTEVBU0VEICgtXHUwMzk0SCBFWE8pIFx1MjE5MicpO1xuICAgICAgdGhpcy5oZWF0Rmxvd1RleHQuc2V0Q29sb3IoJyNmYjkyM2MnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oZWF0Rmxvd1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWxhcm1PdmVybGF5KHNuYXA6IExhYlNuYXBzaG90IHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuYWxhcm1HZnguY2xlYXIoKTtcbiAgICBpZiAoIXNuYXA/LmxlYWtBY3RpdmUpIHJldHVybjtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBmbGFzaCA9IDAuMDggKyAwLjEyICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDExKSk7XG4gICAgdGhpcy5hbGFybUdmeC5maWxsU3R5bGUoMHhmNDNmNWUsIGZsYXNoKTtcbiAgICB0aGlzLmFsYXJtR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIHRoaXMuYWxhcm1HZngubGluZVN0eWxlKDgsIDB4ZjQzZjVlLCBmbGFzaCAqIDMuMik7XG4gICAgdGhpcy5hbGFybUdmeC5zdHJva2VSZWN0KDQsIDQsIHcgLSA4LCBoIC0gOCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFjdGl2YXRvckRlZixcbiAgRW5naW5lZXJpbmdPcmRlcixcbiAgUG91Y2hNYXRlcmlhbERlZixcbiAgUHJvdG90eXBlQ29uZmlnLFxuICBSZWFnZW50RGVmLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBTUJJRU5UX1RFTVBfQyA9IDIwLjA7XG5cbmV4cG9ydCBjb25zdCBSRUFHRU5UUzogUmVhZ2VudERlZltdID0gW1xuICB7XG4gICAgaWQ6ICduaDRubzMnLFxuICAgIG5hbWU6ICdBbW1vbml1bSBOaXRyYXRlJyxcbiAgICBzaG9ydE5hbWU6ICdBbW1vbml1bSBOaXRyYXRlJyxcbiAgICBmb3JtdWxhOiAnTkhcdTIwODROT1x1MjA4MycsXG4gICAgdHlwZTogJ2VuZG90aGVybWljJyxcbiAgICBkZWx0YUg6IDI1LjcsXG4gICAgZWE6IDQyLFxuICAgIGNvbXBhdGlibGVBY3RpdmF0b3I6ICd3YXRlcicsXG4gICAgbWF4RGVsdGFUZW1wQzogLTI5LjAsIC8vIGRvd24gdG8gLTlcdTAwQjBDIGF0IDEwMCUgZmlsbFxuICAgIHByZXNzdXJlRmFjdG9yOiA2OCxcbiAgICBjb2xvcjogMHhlMGYyZmUsXG4gICAgY29sb3JDc3M6ICcjYmFlNmZkJyxcbiAgICBkZXNjcmlwdGlvbjogJ1N0cm9uZyBlbmRvdGhlcm1pYyBzYWx0IHVzZWQgaW4gcmFwaWQgYWxwaW5lIGNvbGQgcGFja3MuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndXJlYScsXG4gICAgbmFtZTogJ1VyZWEnLFxuICAgIHNob3J0TmFtZTogJ1VyZWEnLFxuICAgIGZvcm11bGE6ICdDTyhOSFx1MjA4MilcdTIwODInLFxuICAgIHR5cGU6ICdlbmRvdGhlcm1pYycsXG4gICAgZGVsdGFIOiAxNS4zLFxuICAgIGVhOiAzMixcbiAgICBjb21wYXRpYmxlQWN0aXZhdG9yOiAnd2F0ZXInLFxuICAgIG1heERlbHRhVGVtcEM6IC0xNy41LCAvLyBkb3duIHRvICsyLjVcdTAwQjBDIGF0IDEwMCUgZmlsbFxuICAgIHByZXNzdXJlRmFjdG9yOiA0MixcbiAgICBjb2xvcjogMHhmMGY5ZmYsXG4gICAgY29sb3JDc3M6ICcjZTBmMmZlJyxcbiAgICBkZXNjcmlwdGlvbjogJ0dlbnRsZSBlbmRvdGhlcm1pYyBjb29saW5nIHdpdGggbG93IGludGVybmFsIHBvdWNoIHByZXNzdXJlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhY2wyJyxcbiAgICBuYW1lOiAnQ2FsY2l1bSBDaGxvcmlkZScsXG4gICAgc2hvcnROYW1lOiAnQ2FsY2l1bSBDaGxvcmlkZScsXG4gICAgZm9ybXVsYTogJ0NhQ2xcdTIwODInLFxuICAgIHR5cGU6ICdleG90aGVybWljJyxcbiAgICBkZWx0YUg6IC04MS4zLFxuICAgIGVhOiAzNixcbiAgICBjb21wYXRpYmxlQWN0aXZhdG9yOiAnd2F0ZXInLFxuICAgIG1heERlbHRhVGVtcEM6IDU0LjAsIC8vIHVwIHRvIDc0XHUwMEIwQyBhdCAxMDAlIGZpbGxcbiAgICBwcmVzc3VyZUZhY3RvcjogODYsXG4gICAgY29sb3I6IDB4ZmVkN2FhLFxuICAgIGNvbG9yQ3NzOiAnI2ZkYmE3NCcsXG4gICAgZGVzY3JpcHRpb246ICdIaWdoLW91dHB1dCBleG90aGVybWljIHNhbHQ7IGdlbmVyYXRlcyBpbnRlbnNlIGhlYXQgYW5kIHByZXNzdXJlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21nc280JyxcbiAgICBuYW1lOiAnTWFnbmVzaXVtIFN1bGZhdGUnLFxuICAgIHNob3J0TmFtZTogJ01hZy4gU3VsZmF0ZScsXG4gICAgZm9ybXVsYTogJ01nU09cdTIwODQnLFxuICAgIHR5cGU6ICdleG90aGVybWljJyxcbiAgICBkZWx0YUg6IC05MS4yLFxuICAgIGVhOiA0MCxcbiAgICBjb21wYXRpYmxlQWN0aXZhdG9yOiAnd2F0ZXInLFxuICAgIG1heERlbHRhVGVtcEM6IDYwLjAsIC8vIHVwIHRvIDgwXHUwMEIwQyBhdCAxMDAlIGZpbGxcbiAgICBwcmVzc3VyZUZhY3RvcjogOTQsXG4gICAgY29sb3I6IDB4ZmZlZGQ1LFxuICAgIGNvbG9yQ3NzOiAnI2ZlZDdhYScsXG4gICAgZGVzY3JpcHRpb246ICdBbmh5ZHJvdXMgZXhvdGhlcm1pYyBzYWx0IGZvciBleHRyZW1lIHBvbGFyIHN1bW1pdCBoZWF0aW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZlX25hY2wnLFxuICAgIG5hbWU6ICdJcm9uICsgU2FsdCcsXG4gICAgc2hvcnROYW1lOiAnSXJvbiArIFNhbHQnLFxuICAgIGZvcm11bGE6ICdGZSArIE5hQ2wnLFxuICAgIHR5cGU6ICdleG90aGVybWljJyxcbiAgICBkZWx0YUg6IC00OC41LFxuICAgIGVhOiAyOCxcbiAgICBjb21wYXRpYmxlQWN0aXZhdG9yOiAnb3h5Z2VuJyxcbiAgICBtYXhEZWx0YVRlbXBDOiAzOC4wLCAvLyB1cCB0byA1OFx1MDBCMEMgYXQgMTAwJSBmaWxsXG4gICAgcHJlc3N1cmVGYWN0b3I6IDQ1LFxuICAgIGNvbG9yOiAweGNiZDVlMSxcbiAgICBjb2xvckNzczogJyM5NGEzYjgnLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RlYWR5IGFpci1hY3RpdmF0ZWQgaXJvbiBveGlkYXRpb24gaWRlYWwgZm9yIGFyY3RpYyBoYW5kIHdhcm1lcnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmFfYWNldGF0ZScsXG4gICAgbmFtZTogJ1NvZGl1bSBBY2V0YXRlJyxcbiAgICBzaG9ydE5hbWU6ICdTb2RpdW0gQWNldGF0ZScsXG4gICAgZm9ybXVsYTogJ0NIXHUyMDgzQ09PTmEnLFxuICAgIHR5cGU6ICdleG90aGVybWljJyxcbiAgICBkZWx0YUg6IC0xOS43LFxuICAgIGVhOiAyNCxcbiAgICBjb21wYXRpYmxlQWN0aXZhdG9yOiAnY2xpY2tfZGlzYycsXG4gICAgbWF4RGVsdGFUZW1wQzogMzUuMCwgLy8gdXAgdG8gNTVcdTAwQjBDIGF0IDEwMCUgZmlsbFxuICAgIHByZXNzdXJlRmFjdG9yOiAzOCxcbiAgICBjb2xvcjogMHhmZWYzYzcsXG4gICAgY29sb3JDc3M6ICcjZmRlNjhhJyxcbiAgICBkZXNjcmlwdGlvbjogJ1N1cGVyc2F0dXJhdGVkIGNyeXN0YWxsaXphdGlvbiBnZWwgdHJpZ2dlcmVkIGJ5IGEgbWV0YWwgY2xpY2stZGlzYy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEFDVElWQVRPUlM6IEFjdGl2YXRvckRlZltdID0gW1xuICB7XG4gICAgaWQ6ICd3YXRlcicsXG4gICAgbmFtZTogJ1dhdGVyIEJsaXN0ZXInLFxuICAgIHNob3J0TmFtZTogJ0hcdTIwODJPIEJsaXN0ZXInLFxuICAgIGZvcm11bGE6ICdIXHUyMDgyTycsXG4gICAgY29sb3I6IDB4MzhiZGY4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdveHlnZW4nLFxuICAgIG5hbWU6ICdPeHlnZW4gVmVudCcsXG4gICAgc2hvcnROYW1lOiAnT1x1MjA4MiBWZW50JyxcbiAgICBmb3JtdWxhOiAnT1x1MjA4MicsXG4gICAgY29sb3I6IDB4OTRhM2I4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbGlja19kaXNjJyxcbiAgICBuYW1lOiAnQ2xpY2stRGlzYycsXG4gICAgc2hvcnROYW1lOiAnQ2xpY2stRGlzYycsXG4gICAgZm9ybXVsYTogJ1NuYXAnLFxuICAgIGNvbG9yOiAweGZiYmYyNCxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBGSUxMX1JBVElPUzogeyB2YWx1ZTogbnVtYmVyOyBsYWJlbDogc3RyaW5nIH1bXSA9IFtcbiAgeyB2YWx1ZTogMC40LCBsYWJlbDogJzQwJScgfSxcbiAgeyB2YWx1ZTogMC42NSwgbGFiZWw6ICc2NSUnIH0sXG4gIHsgdmFsdWU6IDAuODUsIGxhYmVsOiAnODUlJyB9LFxuICB7IHZhbHVlOiAxLjAsIGxhYmVsOiAnMTAwJScgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQT1VDSF9NQVRFUklBTFM6IFBvdWNoTWF0ZXJpYWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAndmlueWwnLFxuICAgIG5hbWU6ICdTdGFuZGFyZCBWaW55bCcsXG4gICAgc2hvcnROYW1lOiAnVmlueWwgKDIuMG0pJyxcbiAgICBtYXhQcmVzc3VyZVBzaTogNjYsXG4gICAgbWF4RHJvcE1ldGVyczogMi4wLFxuICAgIGFjY2VudENvbG9yOiAweDk0YTNiOCxcbiAgICBib2R5Q29sb3I6IDB4MzM0MTU1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0cHUnLFxuICAgIG5hbWU6ICdEb3VibGUtU2VhbSBUUFUnLFxuICAgIHNob3J0TmFtZTogJ1RQVSAoMy4ybSknLFxuICAgIG1heFByZXNzdXJlUHNpOiA4NixcbiAgICBtYXhEcm9wTWV0ZXJzOiAzLjIsXG4gICAgYWNjZW50Q29sb3I6IDB4MzhiZGY4LFxuICAgIGJvZHlDb2xvcjogMHgxZTI5M2IsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2tldmxhcicsXG4gICAgbmFtZTogJ0FscGluZSBSaXBzdG9wIEtldmxhcicsXG4gICAgc2hvcnROYW1lOiAnS2V2bGFyICg1LjBtKScsXG4gICAgbWF4UHJlc3N1cmVQc2k6IDExOCxcbiAgICBtYXhEcm9wTWV0ZXJzOiA1LjAsXG4gICAgYWNjZW50Q29sb3I6IDB4ZmI5MjNjLFxuICAgIGJvZHlDb2xvcjogMHgxZTI5M2IsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgT1JERVJTOiBFbmdpbmVlcmluZ09yZGVyW10gPSBbXG4gIHtcbiAgICBpZDogJ29yZGVyXzAxJyxcbiAgICBjb2RlOiAnT1JELTAxJyxcbiAgICB0aXRsZTogJ0hpa2VyIEFua2xlIENvbGQgUGFjaycsXG4gICAgY2xpZW50OiAnQ2FzY2FkZSBUcmFpbCBSZXNjdWUnLFxuICAgIHJlcXVpcmVkVHlwZTogJ2VuZG90aGVybWljJyxcbiAgICB0YXJnZXRNaW5DOiAtNSxcbiAgICB0YXJnZXRNYXhDOiA1LFxuICAgIGRyb3BIZWlnaHRNOiAxLjUsXG4gICAgaGludDogJ05lZWRzIEVuZG90aGVybWljICgrXHUwMzk0SCkgc2FsdCArIEhcdTIwODJPIGJsaXN0ZXIgdG8gY2hpbGwgZG93biB0byB+MFx1MDBCMEMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3JkZXJfMDInLFxuICAgIGNvZGU6ICdPUkQtMDInLFxuICAgIHRpdGxlOiAnQXJjdGljIEhhbmQgV2FybWVyJyxcbiAgICBjbGllbnQ6ICdTdmFsYmFyZCBQb2xhciBUZWFtJyxcbiAgICByZXF1aXJlZFR5cGU6ICdleG90aGVybWljJyxcbiAgICB0YXJnZXRNaW5DOiA0NSxcbiAgICB0YXJnZXRNYXhDOiA2MCxcbiAgICBkcm9wSGVpZ2h0TTogMi4wLFxuICAgIGhpbnQ6ICdOZWVkcyBFeG90aGVybWljICgtXHUwMzk0SCkgcmVhY3Rpb24uIFRyeSBJcm9uICsgT1x1MjA4MiBWZW50LCBTb2RpdW0gQWNldGF0ZSArIENsaWNrLURpc2MsIG9yIENhQ2xcdTIwODIgKyBIXHUyMDgyTy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvcmRlcl8wMycsXG4gICAgY29kZTogJ09SRC0wMycsXG4gICAgdGl0bGU6ICdHZW50bGUgV3Jpc3QgQ29tcHJlc3MnLFxuICAgIGNsaWVudDogJ0FscGluZSBTa2kgUGF0cm9sJyxcbiAgICByZXF1aXJlZFR5cGU6ICdlbmRvdGhlcm1pYycsXG4gICAgdGFyZ2V0TWluQzogNixcbiAgICB0YXJnZXRNYXhDOiAxNCxcbiAgICBkcm9wSGVpZ2h0TTogMi4wLFxuICAgIGhpbnQ6ICdNaWxkIGVuZG90aGVybWljIGNvb2xpbmcgKCtcdTAzOTRIKS4gVHVuZSBmaWxsIHJhdGlvIHdpdGggVXJlYSBvciBOSFx1MjA4NE5PXHUyMDgzICsgSFx1MjA4Mk8uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3JkZXJfMDQnLFxuICAgIGNvZGU6ICdPUkQtMDQnLFxuICAgIHRpdGxlOiAnQmFzZWNhbXAgQm9vdCBIZWF0ZXInLFxuICAgIGNsaWVudDogJ0RlbmFsaSBJY2UgQ2xpbWJlcnMnLFxuICAgIHJlcXVpcmVkVHlwZTogJ2V4b3RoZXJtaWMnLFxuICAgIHRhcmdldE1pbkM6IDUwLFxuICAgIHRhcmdldE1heEM6IDY0LFxuICAgIGRyb3BIZWlnaHRNOiAzLjAsXG4gICAgaGludDogJ0hpZ2gtaW1wYWN0IDMuMG0gZHJvcCByZXF1aXJlcyBEb3VibGUtU2VhbSBUUFUgb3IgS2V2bGFyIHBvdWNoIHNlYWwhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3JkZXJfMDUnLFxuICAgIGNvZGU6ICdPUkQtMDUnLFxuICAgIHRpdGxlOiAnUmVzY3VlIENyeW8tU3BsaW50JyxcbiAgICBjbGllbnQ6ICdHbGFjaWVyIE1lZGV2YWMnLFxuICAgIHJlcXVpcmVkVHlwZTogJ2VuZG90aGVybWljJyxcbiAgICB0YXJnZXRNaW5DOiAtMTAsXG4gICAgdGFyZ2V0TWF4QzogLTIsXG4gICAgZHJvcEhlaWdodE06IDMuNSxcbiAgICBoaW50OiAnRGVlcCBzdWItemVybyBlbmRvdGhlcm1pYyBjb29saW5nOiBBbW1vbml1bSBOaXRyYXRlICsgSFx1MjA4Mk8gYXQgaGlnaCBmaWxsICsgS2V2bGFyIHNlYWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3JkZXJfMDYnLFxuICAgIGNvZGU6ICdPUkQtMDYnLFxuICAgIHRpdGxlOiAnUG9sYXIgQmVhY29uIEhlYXRlcicsXG4gICAgY2xpZW50OiAnQW50YXJjdGljIFdlYXRoZXIgT3BzJyxcbiAgICByZXF1aXJlZFR5cGU6ICdleG90aGVybWljJyxcbiAgICB0YXJnZXRNaW5DOiA2NixcbiAgICB0YXJnZXRNYXhDOiA4MixcbiAgICBkcm9wSGVpZ2h0TTogNC41LFxuICAgIGhpbnQ6ICdFeHRyZW1lIGhlYXQgJiA0LjVtIGRyb3A6IENhQ2xcdTIwODIgb3IgTWdTT1x1MjA4NCArIEhcdTIwODJPIGF0IDg1XHUyMDEzMTAwJSBmaWxsIGluc2lkZSBLZXZsYXIgcG91Y2guJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSZWFnZW50KGlkOiBzdHJpbmcpOiBSZWFnZW50RGVmIHtcbiAgcmV0dXJuIFJFQUdFTlRTLmZpbmQoKHIpID0+IHIuaWQgPT09IGlkKSA/PyBSRUFHRU5UU1swXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEFjdGl2YXRvcihpZDogc3RyaW5nKTogQWN0aXZhdG9yRGVmIHtcbiAgcmV0dXJuIEFDVElWQVRPUlMuZmluZCgoYSkgPT4gYS5pZCA9PT0gaWQpID8/IEFDVElWQVRPUlNbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQb3VjaE1hdGVyaWFsKGlkOiBzdHJpbmcpOiBQb3VjaE1hdGVyaWFsRGVmIHtcbiAgcmV0dXJuIFBPVUNIX01BVEVSSUFMUy5maW5kKChwKSA9PiBwLmlkID09PSBpZCkgPz8gUE9VQ0hfTUFURVJJQUxTWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0T3JkZXIoaWQ6IHN0cmluZyk6IEVuZ2luZWVyaW5nT3JkZXIge1xuICByZXR1cm4gT1JERVJTLmZpbmQoKG8pID0+IG8uaWQgPT09IGlkKSA/PyBPUkRFUlNbMF07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVhY3Rpb25QaHlzaWNzIHtcbiAgY29tcGF0aWJsZTogYm9vbGVhbjtcbiAgcGVha1RlbXBDOiBudW1iZXI7XG4gIHBlYWtQcmVzc3VyZVBzaTogbnVtYmVyO1xuICBlZmZlY3RpdmVEZWx0YUg6IG51bWJlcjtcbiAgd2lsbEJ1cnN0T25BY3RpdmF0aW9uOiBib29sZWFuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVJlYWN0aW9uUGh5c2ljcyhjb25maWc6IFByb3RvdHlwZUNvbmZpZyk6IFJlYWN0aW9uUGh5c2ljcyB7XG4gIGNvbnN0IHJlYWdlbnQgPSBnZXRSZWFnZW50KGNvbmZpZy5yZWFnZW50SWQpO1xuICBjb25zdCBwb3VjaCA9IGdldFBvdWNoTWF0ZXJpYWwoY29uZmlnLnBvdWNoSWQpO1xuICBjb25zdCBjb21wYXRpYmxlID0gcmVhZ2VudC5jb21wYXRpYmxlQWN0aXZhdG9yID09PSBjb25maWcuYWN0aXZhdG9ySWQ7XG5cbiAgaWYgKCFjb21wYXRpYmxlKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNvbXBhdGlibGU6IGZhbHNlLFxuICAgICAgcGVha1RlbXBDOiBBTUJJRU5UX1RFTVBfQyxcbiAgICAgIHBlYWtQcmVzc3VyZVBzaTogMTYsXG4gICAgICBlZmZlY3RpdmVEZWx0YUg6IDAsXG4gICAgICB3aWxsQnVyc3RPbkFjdGl2YXRpb246IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICAvLyBGaWxsIHJhdGlvIHNjYWxlcyB0ZW1wZXJhdHVyZSBzaGlmdCBzbW9vdGhseVxuICBjb25zdCBkZWx0YVQgPSByZWFnZW50Lm1heERlbHRhVGVtcEMgKiBjb25maWcuZmlsbFJhdGlvO1xuICBjb25zdCBwZWFrVGVtcEMgPSBNYXRoLnJvdW5kKChBTUJJRU5UX1RFTVBfQyArIGRlbHRhVCkgKiAxMCkgLyAxMDtcbiAgY29uc3QgcGVha1ByZXNzdXJlUHNpID0gTWF0aC5yb3VuZCgxNCArIHJlYWdlbnQucHJlc3N1cmVGYWN0b3IgKiBjb25maWcuZmlsbFJhdGlvKTtcbiAgY29uc3QgZWZmZWN0aXZlRGVsdGFIID0gTWF0aC5yb3VuZChyZWFnZW50LmRlbHRhSCAqIGNvbmZpZy5maWxsUmF0aW8gKiAxMCkgLyAxMDtcbiAgY29uc3Qgd2lsbEJ1cnN0T25BY3RpdmF0aW9uID0gcGVha1ByZXNzdXJlUHNpID4gcG91Y2gubWF4UHJlc3N1cmVQc2k7XG5cbiAgcmV0dXJuIHtcbiAgICBjb21wYXRpYmxlOiB0cnVlLFxuICAgIHBlYWtUZW1wQyxcbiAgICBwZWFrUHJlc3N1cmVQc2ksXG4gICAgZWZmZWN0aXZlRGVsdGFILFxuICAgIHdpbGxCdXJzdE9uQWN0aXZhdGlvbixcbiAgfTtcbn1cbiIsICJleHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnY2xpY2snXG4gIHwgJ3BvdXInXG4gIHwgJ3NlYWwnXG4gIHwgJ2NydXNoJ1xuICB8ICd0aGVybWFsJ1xuICB8ICdkcm9wX3RodWQnXG4gIHwgJ3J1cHR1cmUnXG4gIHwgJ2FsYXJtJ1xuICB8ICdyZXNldF9vaydcbiAgfCAnc3VjY2VzcydcbiAgfCAnZXJyb3InO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhOYW1lLCBzdHJpbmc+ID0ge1xuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgcG91cjogJ2Fzc2V0cy9hdWRpby9zZnhfcG91ci53YXYnLFxuICBzZWFsOiAnYXNzZXRzL2F1ZGlvL3NmeF9zZWFsLndhdicsXG4gIGNydXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcnVzaC53YXYnLFxuICB0aGVybWFsOiAnYXNzZXRzL2F1ZGlvL3NmeF90aGVybWFsLndhdicsXG4gIGRyb3BfdGh1ZDogJ2Fzc2V0cy9hdWRpby9zZnhfZHJvcF90aHVkLndhdicsXG4gIHJ1cHR1cmU6ICdhc3NldHMvYXVkaW8vc2Z4X3J1cHR1cmUud2F2JyxcbiAgYWxhcm06ICdhc3NldHMvYXVkaW8vc2Z4X2FsYXJtLndhdicsXG4gIHJlc2V0X29rOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZXNldF9vay53YXYnLFxuICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtQnVmZmVyOiBBdWRpb0J1ZmZlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYWxhcm1UaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgIHdpbmRvdy5BdWRpb0NvbnRleHQgfHxcbiAgICAgICAgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmICghQXVkaW9DdHgpIHJldHVybjtcbiAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB0aGlzLm1hc3RlckdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICB0aGlzLmJnbUdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICB0aGlzLnNmeEdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICAgIHRoaXMuYmdtR2Fpbi5nYWluLnZhbHVlID0gMC4yNDtcbiAgICAgIHRoaXMuc2Z4R2Fpbi5nYWluLnZhbHVlID0gMC43MjtcbiAgICAgIHRoaXMubWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gdGhpcy5tdXRlZCA/IDAgOiAxO1xuXG4gICAgICB0aGlzLmJnbUdhaW4uY29ubmVjdCh0aGlzLm1hc3RlckdhaW4pO1xuICAgICAgdGhpcy5zZnhHYWluLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICAgIHRoaXMubWFzdGVyR2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIHRoaXMuY3R4LnJlc3VtZSgpO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZEFsbCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ21CdWZmZXIgJiYgIXRoaXMuYmdtU291cmNlKSB7XG4gICAgICB0aGlzLnN0YXJ0QmdtTG9vcCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZEFsbCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9GSUxFUyk7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgLi4uZW50cmllcy5tYXAoYXN5bmMgKFtuYW1lLCB1cmxdKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChuYW1lLCBkZWNvZGVkKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIGRlY29kZSBlcnJvcnMgaW4gaGVhZGxlc3Mvb2ZmbGluZSBlbnZpcm9ubWVudHNcbiAgICAgICAgfVxuICAgICAgfSksXG4gICAgICAoYXN5bmMgKCkgPT4ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKCdhc3NldHMvYXVkaW8vYmdtX2xhYi5tcDMnKTtcbiAgICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICB0aGlzLmJnbUJ1ZmZlciA9IGF3YWl0IHRoaXMuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICAgIGlmICh0aGlzLnVubG9ja2VkICYmICF0aGlzLmJnbVNvdXJjZSkge1xuICAgICAgICAgICAgdGhpcy5zdGFydEJnbUxvb3AoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBCR00gbG9hZCBlcnJvcnNcbiAgICAgICAgfVxuICAgICAgfSkoKSxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRCZ21Mb29wKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMuYmdtR2FpbiB8fCAhdGhpcy5iZ21CdWZmZXIgfHwgdGhpcy5iZ21Tb3VyY2UpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gdGhpcy5iZ21CdWZmZXI7XG4gICAgICBzcmMubG9vcCA9IHRydWU7XG4gICAgICBzcmMuY29ubmVjdCh0aGlzLmJnbUdhaW4pO1xuICAgICAgc3JjLnN0YXJ0KDApO1xuICAgICAgdGhpcy5iZ21Tb3VyY2UgPSBzcmM7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3RhcnQgZmFpbHVyZXNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMubWFzdGVyR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy5tYXN0ZXJHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKG11dGVkID8gMCA6IDEsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjAyKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUsIHZvbHVtZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy5zZnhHYWluKSByZXR1cm47XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChuYW1lKTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5zZnhHYWluKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbFxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRBbGFybUxvb3AoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKGFjdGl2ZSkge1xuICAgICAgaWYgKHRoaXMuYWxhcm1UaW1lciAhPT0gbnVsbCkgcmV0dXJuO1xuICAgICAgdGhpcy5wbGF5KCdhbGFybScsIDAuODUpO1xuICAgICAgdGhpcy5hbGFybVRpbWVyID0gd2luZG93LnNldEludGVydmFsKCgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5KCdhbGFybScsIDAuNzIpO1xuICAgICAgfSwgMTE1MCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFsYXJtVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhckludGVydmFsKHRoaXMuYWxhcm1UaW1lcik7XG4gICAgICB0aGlzLmFsYXJtVGltZXIgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMuc2V0QWxhcm1Mb29wKGZhbHNlKTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ21Tb3VyY2U/LnN0b3AoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgICB0aGlzLmJnbVNvdXJjZSA9IG51bGw7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBBQ1RJVkFUT1JTLFxuICBGSUxMX1JBVElPUyxcbiAgT1JERVJTLFxuICBQT1VDSF9NQVRFUklBTFMsXG4gIFJFQUdFTlRTLFxuICBjb21wdXRlUmVhY3Rpb25QaHlzaWNzLFxuICBnZXRPcmRlcixcbiAgZ2V0UG91Y2hNYXRlcmlhbCxcbiAgZ2V0UmVhZ2VudCxcbn0gZnJvbSAnLi4vZGF0YS9jaGVtaXN0cnknO1xuaW1wb3J0IHR5cGUgeyBDb25zb2xlQnV0dG9uSWQsIExhYlNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBMYWJTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcblxuZXhwb3J0IGNsYXNzIExhYkh1ZCB7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZUlucHV0SGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1pbnB1dC1oaW50JykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgcGlsbE9yZGVyTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWxsLW9yZGVyLW5hbWUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGlsbE9yZGVyVGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGwtb3JkZXItdGFyZ2V0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHBpbGxPcmRlclNpZ24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlsbC1vcmRlci1zaWduJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHBpbGxPcmRlckRyb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlsbC1vcmRlci1kcm9wJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5UaGVybWFsQ2FtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aGVybWFsLWNhbScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk9yZGVyc1RvZ2dsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3JkZXJzLXRvZ2dsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBvcmRlcnNQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlcnMtcGFuZWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgb3JkZXJzTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlcnMtbGlzdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBvcmRlcnNQcm9ncmVzc0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZGVycy1wcm9ncmVzcy1sYWJlbCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJlbmNoU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JlbmNoLXN0YXR1cycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBldmFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmFsLWNhcmQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZXZhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2YWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZXZhbFN0YXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2YWwtc3RhcnMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZXZhbE1ldHJpY3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZhbC1tZXRyaWNzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkV2YWxSZXRlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWV2YWwtcmV0ZXN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkV2YWxOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ldmFsLW5leHQnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBkaWFncmFtU3ZnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BlLWRpYWdyYW0nKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlhZ3JhbVR5cGVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFncmFtLXR5cGUtYmFkZ2UnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGVtcCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRQcmVzc3VyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJlc3N1cmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGVtcE1ldGVyRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZW1wLW1ldGVyLWZpbGwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcHJlc3N1cmVNZXRlckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJlc3N1cmUtbWV0ZXItZmlsbCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IGNvbnNvbGVCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uc29sZS1ib3gnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uc29sZVN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLXN0YXR1cycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25zb2xlQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHJlYWdlbnRDaGlwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFnZW50LWNoaXBzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGFjdGl2YXRvckNoaXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdGl2YXRvci1jaGlwcycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBmaWxsQ2hpcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmlsbC1jaGlwcycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBwb3VjaENoaXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvdWNoLWNoaXBzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blByaW1hcnlBY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcbiAgICAnYnRuLXByaW1hcnktYWN0aW9uJ1xuICApIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2xpdGNoVGljayA9IDA7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByZWFkb25seSBzaW06IExhYlNpbXVsYXRpb24pIHtcbiAgICB0aGlzLmNvbnNvbGVCdXR0b25zID0gQXJyYXkuZnJvbShcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jb25zb2xlXScpXG4gICAgKTtcblxuICAgIGlmICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIHRoaXMudGl0bGVJbnB1dEhpbnQudGV4dENvbnRlbnQgPSAnVGFwIHRvIFN0YXJ0IExhYiBTaGlmdCc7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZFN0YXRpY0NvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGljQ29udHJvbHMoKTogdm9pZCB7XG4gICAgLy8gUmVhZ2VudHNcbiAgICB0aGlzLnJlYWdlbnRDaGlwcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHIgb2YgUkVBR0VOVFMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2hpcC1idG4gJHtyLnR5cGUgPT09ICdleG90aGVybWljJyA/ICdleG8tY2hpcCcgOiAnJ31gO1xuICAgICAgYnRuLmRhdGFzZXQucmVhZ2VudCA9IHIuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuPiR7ci5zaG9ydE5hbWV9PC9zcGFuPjxzcGFuIGNsYXNzPVwiY2hpcC1mb3JtdWxhXCI+JHtyLmZvcm11bGF9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZXRSZWFnZW50KHIuaWQpKTtcbiAgICAgIHRoaXMucmVhZ2VudENoaXBzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZhdG9yc1xuICAgIHRoaXMuYWN0aXZhdG9yQ2hpcHMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBhIG9mIEFDVElWQVRPUlMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hpcC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQuYWN0aXZhdG9yID0gYS5pZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGEuc2hvcnROYW1lO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2V0QWN0aXZhdG9yKGEuaWQpKTtcbiAgICAgIHRoaXMuYWN0aXZhdG9yQ2hpcHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyBGaWxsIHJhdGlvc1xuICAgIHRoaXMuZmlsbENoaXBzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZiBvZiBGSUxMX1JBVElPUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaGlwLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5maWxsID0gU3RyaW5nKGYudmFsdWUpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gZi5sYWJlbDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNldEZpbGxSYXRpbyhmLnZhbHVlKSk7XG4gICAgICB0aGlzLmZpbGxDaGlwcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIFBvdWNoIG1hdGVyaWFsc1xuICAgIHRoaXMucG91Y2hDaGlwcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHAgb2YgUE9VQ0hfTUFURVJJQUxTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2NoaXAtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LnBvdWNoID0gcC5pZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHAuc2hvcnROYW1lO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2V0UG91Y2hNYXRlcmlhbChwLmlkKSk7XG4gICAgICB0aGlzLnBvdWNoQ2hpcHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRIYW5kbGVyID0gKCkgPT4gdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0SGFuZGxlcik7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkgc3RhcnRIYW5kbGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRoZXJtYWxDYW0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS50b2dnbGVUaGVybWFsQ2FtKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnRvZ2dsZU11dGUoKSk7XG4gICAgdGhpcy5idG5PcmRlcnNUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9yZGVyc1BhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1vcGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blByaW1hcnlBY3Rpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5hZHZhbmNlQmVuY2hBY3Rpb24oKSk7XG4gICAgdGhpcy5idG5FdmFsUmV0ZXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0ucmVzZXRCZW5jaEZvck9yZGVyKCk7XG4gICAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkV2YWxOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2VsZWN0TmV4dE9yZGVyKCkpO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5jb25zb2xlQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LmNvbnNvbGUgYXMgQ29uc29sZUJ1dHRvbklkO1xuICAgICAgICB0aGlzLnNpbS5wcmVzc0NvbnNvbGVCdXR0b24oaWQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLmdldFNuYXBzaG90KCkuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ3QnIHx8IGUua2V5ID09PSAnVCcpIHtcbiAgICAgICAgdGhpcy5zaW0udG9nZ2xlVGhlcm1hbENhbSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5zaW0udG9nZ2xlTXV0ZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgICBpZiAoIXNuYXAubGVha0FjdGl2ZSAmJiBzbmFwLnBoYXNlICE9PSAncmVhY3RpbmcnICYmIHNuYXAucGhhc2UgIT09ICdkcm9wcGluZycpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zaW0uYWR2YW5jZUJlbmNoQWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdjaGFuZ2UnLCAoc25hcDogTGFiU25hcHNob3QpID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICB0aGlzLnNpbS5vbigndGVsZW1ldHJ5VGljaycsICgpID0+IHRoaXMucmVuZGVyVGVsZW1ldHJ5KHRoaXMuc2ltLmdldFNuYXBzaG90KCkpKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogTGFiU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSB2cyBQbGF5aW5nXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3Qgb3JkZXIgPSBnZXRPcmRlcihzbmFwLmFjdGl2ZU9yZGVySWQpO1xuICAgIGNvbnN0IGNvbXBsZXRlZENvdW50ID0gT2JqZWN0LmtleXMoc25hcC5jb21wbGV0ZWRPcmRlcnMpLmxlbmd0aDtcblxuICAgIC8vIFRvcCBiYXJcbiAgICB0aGlzLnBpbGxPcmRlck5hbWUudGV4dENvbnRlbnQgPSBgJHtvcmRlci5jb2RlfTogJHtvcmRlci50aXRsZX1gO1xuICAgIHRoaXMucGlsbE9yZGVyVGFyZ2V0LnRleHRDb250ZW50ID0gYCR7b3JkZXIudGFyZ2V0TWluQ31cdTAwQjBDIHRvICR7b3JkZXIudGFyZ2V0TWF4Q31cdTAwQjBDYDtcbiAgICB0aGlzLnBpbGxPcmRlclNpZ24udGV4dENvbnRlbnQgPVxuICAgICAgb3JkZXIucmVxdWlyZWRUeXBlID09PSAnZW5kb3RoZXJtaWMnID8gJytcdTAzOTRIIEVuZG8nIDogJy1cdTAzOTRIIEV4byc7XG4gICAgdGhpcy5waWxsT3JkZXJTaWduLmNsYXNzTmFtZSA9IGB0YWcgJHtcbiAgICAgIG9yZGVyLnJlcXVpcmVkVHlwZSA9PT0gJ2VuZG90aGVybWljJyA/ICd0YWctZW5kbycgOiAndGFnLWV4bydcbiAgICB9YDtcbiAgICB0aGlzLnBpbGxPcmRlckRyb3AudGV4dENvbnRlbnQgPSBgRHJvcCAke29yZGVyLmRyb3BIZWlnaHRNLnRvRml4ZWQoMSl9bWA7XG5cbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7Y29tcGxldGVkQ291bnR9LyR7T1JERVJTLmxlbmd0aH0gfCAke3NuYXAuc2NvcmV9IHB0c2A7XG4gICAgdGhpcy5vcmRlcnNQcm9ncmVzc0xhYmVsLnRleHRDb250ZW50ID0gYCR7Y29tcGxldGVkQ291bnR9LyR7T1JERVJTLmxlbmd0aH1gO1xuXG4gICAgdGhpcy5idG5UaGVybWFsQ2FtLnRleHRDb250ZW50ID0gYFRoZXJtYWwgQ2FtOiAke3NuYXAudGhlcm1hbENhbU9uID8gJ09OJyA6ICdPRkYnfWA7XG4gICAgdGhpcy5idG5UaGVybWFsQ2FtLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS10aGVybWFsJywgc25hcC50aGVybWFsQ2FtT24pO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IGBBdWRpbzogJHtzbmFwLm11dGVkID8gJ09GRicgOiAnT04nfWA7XG5cbiAgICAvLyBPcmRlcnMgbGlzdFxuICAgIHRoaXMub3JkZXJzTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG8gb2YgT1JERVJTKSB7XG4gICAgICBjb25zdCBkb25lID0gc25hcC5jb21wbGV0ZWRPcmRlcnNbby5pZF07XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYG9yZGVyLWNhcmQgJHtvLmlkID09PSBzbmFwLmFjdGl2ZU9yZGVySWQgPyAnc2VsZWN0ZWQnIDogJyd9ICR7XG4gICAgICAgIG8ucmVxdWlyZWRUeXBlID09PSAnZXhvdGhlcm1pYycgPyAnZXhvLW9yZGVyJyA6ICcnXG4gICAgICB9YDtcbiAgICAgIGNvbnN0IHN0YXJzID0gZG9uZSA/ICdcdTI2MDUnLnJlcGVhdChkb25lLnN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gZG9uZS5zdGFycykgOiAnXHUyNjA2XHUyNjA2XHUyNjA2JztcbiAgICAgIGNvbnN0IHNpZ25UZXh0ID0gby5yZXF1aXJlZFR5cGUgPT09ICdlbmRvdGhlcm1pYycgPyAnK1x1MDM5NEgnIDogJy1cdTAzOTRIJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwib3JkZXItY2FyZC10b3BcIj5cbiAgICAgICAgICA8c3Bhbj4ke28udGl0bGV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhcnMtdGV4dFwiPiR7c3RhcnN9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm9yZGVyLWNhcmQtbWV0YVwiPlxuICAgICAgICAgIDxzcGFuPiR7by50YXJnZXRNaW5DfVx1MDBCMC4uJHtvLnRhcmdldE1heEN9XHUwMEIwQyAoJHtzaWduVGV4dH0pPC9zcGFuPlxuICAgICAgICAgIDxzcGFuPkRyb3AgJHtvLmRyb3BIZWlnaHRNLnRvRml4ZWQoMSl9bTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0T3JkZXIoby5pZCk7XG4gICAgICAgIHRoaXMub3JkZXJzUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnbW9iaWxlLW9wZW4nKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5vcmRlcnNMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIC8vIFN0YXR1cyBiYW5uZXJcbiAgICB0aGlzLmJlbmNoU3RhdHVzLnRleHRDb250ZW50ID0gc25hcC5zdGF0dXNNZXNzYWdlO1xuICAgIHRoaXMuYmVuY2hTdGF0dXMuY2xhc3NMaXN0LnRvZ2dsZSgnYWxhcm0nLCBzbmFwLmxlYWtBY3RpdmUpO1xuXG4gICAgLy8gRXZhbHVhdGlvbiBjYXJkXG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdldmFsdWF0ZWQnICYmIHNuYXAubGFzdEV2YWx1YXRpb24pIHtcbiAgICAgIGNvbnN0IGV2ID0gc25hcC5sYXN0RXZhbHVhdGlvbjtcbiAgICAgIHRoaXMuZXZhbENhcmQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy5ldmFsQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdmYWlsZWQnLCAhZXYucGFzc2VkKTtcbiAgICAgIHRoaXMuZXZhbFRpdGxlLnRleHRDb250ZW50ID0gZXYucGFzc2VkXG4gICAgICAgID8gYE9yZGVyIENlcnRpZmllZCBcdTIwMTQgR3JhZGUgJHtldi5ncmFkZX1gXG4gICAgICAgIDogJ1Byb3RvdHlwZSBSZWplY3RlZCc7XG4gICAgICB0aGlzLmV2YWxTdGFycy50ZXh0Q29udGVudCA9IGV2LnBhc3NlZFxuICAgICAgICA/ICdcdTI2MDUnLnJlcGVhdChldi5zdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIGV2LnN0YXJzKVxuICAgICAgICA6ICdcdTI3MTUgXHUyNzE1IFx1MjcxNSc7XG4gICAgICB0aGlzLmV2YWxNZXRyaWNzLmlubmVySFRNTCA9IGBcbiAgICAgICAgTWVhc3VyZWQgVGVtcDogPHN0cm9uZz4ke2V2Lm1lYXN1cmVkVGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDPC9zdHJvbmc+ICgke2V2LnRlbXBQYXNzZWQgPyAnUEFTUycgOiAnT1VUIE9GIFJBTkdFJ30pPGJyLz5cbiAgICAgICAgRW50aGFscHkgU2lnbjogPHN0cm9uZz4ke2V2LmRlbHRhSCA+IDAgPyAnKycgOiAnJ30ke2V2LmRlbHRhSC50b0ZpeGVkKDEpfSBrSi9tb2w8L3N0cm9uZz4gKCR7ZXYuZW50aGFscHlQYXNzZWQgPyAnUEFTUycgOiAnTUlTTUFUQ0gnfSk8YnIvPlxuICAgICAgICBEcm9wIEVuZHVyYW5jZTogPHN0cm9uZz4ke29yZGVyLmRyb3BIZWlnaHRNLnRvRml4ZWQoMSl9bTwvc3Ryb25nPiAoJHtldi5kcm9wUGFzc2VkID8gJ1NVUlZJVkVEJyA6ICdSVVBUVVJFRCd9KVxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ldmFsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfVxuXG4gICAgLy8gQ2hpcCBzZWxlY3Rpb24gc3RhdGVcbiAgICBjb25zdCBtaXhpbmdMb2NrZWQgPSBzbmFwLnBoYXNlICE9PSAnbWl4aW5nJyB8fCBzbmFwLmxlYWtBY3RpdmU7XG4gICAgZm9yIChjb25zdCBlbCBvZiB0aGlzLnJlYWdlbnRDaGlwcy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignYnV0dG9uJykpIHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgZWwuZGF0YXNldC5yZWFnZW50ID09PSBzbmFwLmNvbmZpZy5yZWFnZW50SWQpO1xuICAgICAgZWwuZGlzYWJsZWQgPSBtaXhpbmdMb2NrZWQ7XG4gICAgfVxuICAgIGZvciAoY29uc3QgZWwgb2YgdGhpcy5hY3RpdmF0b3JDaGlwcy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignYnV0dG9uJykpIHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgZWwuZGF0YXNldC5hY3RpdmF0b3IgPT09IHNuYXAuY29uZmlnLmFjdGl2YXRvcklkKTtcbiAgICAgIGVsLmRpc2FibGVkID0gbWl4aW5nTG9ja2VkO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGVsIG9mIHRoaXMuZmlsbENoaXBzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidXR0b24nKSkge1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBOdW1iZXIoZWwuZGF0YXNldC5maWxsKSA9PT0gc25hcC5jb25maWcuZmlsbFJhdGlvKTtcbiAgICAgIGVsLmRpc2FibGVkID0gbWl4aW5nTG9ja2VkO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGVsIG9mIHRoaXMucG91Y2hDaGlwcy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignYnV0dG9uJykpIHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgZWwuZGF0YXNldC5wb3VjaCA9PT0gc25hcC5jb25maWcucG91Y2hJZCk7XG4gICAgICBlbC5kaXNhYmxlZCA9IG1peGluZ0xvY2tlZDtcbiAgICB9XG5cbiAgICAvLyBQcmltYXJ5IHdvcmtmbG93IGJ1dHRvblxuICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi5jbGFzc0xpc3QucmVtb3ZlKCdleG8tYWN0aW9uJywgJ2Ryb3AtYWN0aW9uJyk7XG4gICAgaWYgKHNuYXAubGVha0FjdGl2ZSkge1xuICAgICAgdGhpcy5idG5QcmltYXJ5QWN0aW9uLnRleHRDb250ZW50ID0gJ1Jlc2V0IENvbnNvbGUhJztcbiAgICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAnbWl4aW5nJykge1xuICAgICAgdGhpcy5idG5QcmltYXJ5QWN0aW9uLnRleHRDb250ZW50ID0gJ1NlYWwgUG91Y2gnO1xuICAgICAgdGhpcy5idG5QcmltYXJ5QWN0aW9uLmRpc2FibGVkID0gZmFsc2U7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAnc2VhbGVkJykge1xuICAgICAgdGhpcy5idG5QcmltYXJ5QWN0aW9uLnRleHRDb250ZW50ID0gJ0NydXNoIENhcHN1bGUnO1xuICAgICAgdGhpcy5idG5QcmltYXJ5QWN0aW9uLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICBjb25zdCByID0gZ2V0UmVhZ2VudChzbmFwLmNvbmZpZy5yZWFnZW50SWQpO1xuICAgICAgaWYgKHIudHlwZSA9PT0gJ2V4b3RoZXJtaWMnKSB0aGlzLmJ0blByaW1hcnlBY3Rpb24uY2xhc3NMaXN0LmFkZCgnZXhvLWFjdGlvbicpO1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ3JlYWN0aW5nJykge1xuICAgICAgdGhpcy5idG5QcmltYXJ5QWN0aW9uLnRleHRDb250ZW50ID0gJ1JlYWN0aW5nLi4uJztcbiAgICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAncmVhZHlfZHJvcCcpIHtcbiAgICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi50ZXh0Q29udGVudCA9IGBSdW4gJHtvcmRlci5kcm9wSGVpZ2h0TS50b0ZpeGVkKDEpfW0gRHJvcGA7XG4gICAgICB0aGlzLmJ0blByaW1hcnlBY3Rpb24uY2xhc3NMaXN0LmFkZCgnZHJvcC1hY3Rpb24nKTtcbiAgICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2Ryb3BwaW5nJykge1xuICAgICAgdGhpcy5idG5QcmltYXJ5QWN0aW9uLnRleHRDb250ZW50ID0gJ0Ryb3BwaW5nLi4uJztcbiAgICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi50ZXh0Q29udGVudCA9ICdOZXcgUHJvdG90eXBlJztcbiAgICAgIHRoaXMuYnRuUHJpbWFyeUFjdGlvbi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENvbnRyb2wgQ29uc29sZVxuICAgIHRoaXMuY29uc29sZUJveC5jbGFzc0xpc3QudG9nZ2xlKCdsZWFrLWFjdGl2ZScsIHNuYXAubGVha0FjdGl2ZSk7XG4gICAgaWYgKHNuYXAubGVha0FjdGl2ZSkge1xuICAgICAgY29uc3QgbmV4dEJ0biA9IHNuYXAubGVha1NlcXVlbmNlW3NuYXAubGVha1N0ZXBJbmRleF07XG4gICAgICB0aGlzLmNvbnNvbGVTdGF0dXMudGV4dENvbnRlbnQgPSBgUkVTRVQgJHtzbmFwLmxlYWtTdGVwSW5kZXggKyAxfS8ke3NuYXAubGVha1NlcXVlbmNlLmxlbmd0aH06IFBSRVNTICR7bmV4dEJ0bn1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnNvbGVTdGF0dXMudGV4dENvbnRlbnQgPSAnQ09OU09MRTogU0VOU09SUyBOT01JTkFMJztcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmNvbnNvbGVCdXR0b25zKSB7XG4gICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LmNvbnNvbGUgYXMgQ29uc29sZUJ1dHRvbklkO1xuICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3RhcmdldC1zdGVwJywgJ2RvbmUtc3RlcCcpO1xuICAgICAgaWYgKHNuYXAubGVha0FjdGl2ZSkge1xuICAgICAgICBjb25zdCBleHBlY3RlZCA9IHNuYXAubGVha1NlcXVlbmNlW3NuYXAubGVha1N0ZXBJbmRleF07XG4gICAgICAgIGNvbnN0IGRvbmVTbGljZSA9IHNuYXAubGVha1NlcXVlbmNlLnNsaWNlKDAsIHNuYXAubGVha1N0ZXBJbmRleCk7XG4gICAgICAgIGlmIChpZCA9PT0gZXhwZWN0ZWQpIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgndGFyZ2V0LXN0ZXAnKTtcbiAgICAgICAgfSBlbHNlIGlmIChkb25lU2xpY2UuaW5jbHVkZXMoaWQpKSB7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2RvbmUtc3RlcCcpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJUZWxlbWV0cnkoc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRlbGVtZXRyeShzbmFwOiBMYWJTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHJlYWdlbnQgPSBnZXRSZWFnZW50KHNuYXAuY29uZmlnLnJlYWdlbnRJZCk7XG4gICAgY29uc3QgcG91Y2ggPSBnZXRQb3VjaE1hdGVyaWFsKHNuYXAuY29uZmlnLnBvdWNoSWQpO1xuICAgIGNvbnN0IHBoeXNpY3MgPSBjb21wdXRlUmVhY3Rpb25QaHlzaWNzKHNuYXAuY29uZmlnKTtcblxuICAgIC8vIFRlbXBlcmF0dXJlIHJlYWRvdXQgKGVycmF0aWMgZ2xpdGNoIGR1cmluZyBsZWFrISlcbiAgICB0aGlzLmh1ZFRlbXAuY2xhc3NMaXN0LnJlbW92ZSgnZW5kbycsICdleG8nLCAnZGFuZ2VyJyk7XG4gICAgaWYgKHNuYXAubGVha0FjdGl2ZSkge1xuICAgICAgdGhpcy5nbGl0Y2hUaWNrICs9IDE7XG4gICAgICBjb25zdCBlcnJhdGljID0gKFxuICAgICAgICBNYXRoLnNpbih0aGlzLmdsaXRjaFRpY2sgKiAxLjkpICogNTggK1xuICAgICAgICAyNSArXG4gICAgICAgICh0aGlzLmdsaXRjaFRpY2sgJSA3KSAqIDMuMVxuICAgICAgKS50b0ZpeGVkKDEpO1xuICAgICAgdGhpcy5odWRUZW1wLnRleHRDb250ZW50ID0gYEVSUiAke2VycmF0aWN9XHUwMEIwQ2A7XG4gICAgICB0aGlzLmh1ZFRlbXAuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgICB0aGlzLnRlbXBNZXRlckZpbGwuc3R5bGUud2lkdGggPSBgJHszMCArICgodGhpcy5nbGl0Y2hUaWNrICogMTkpICUgNzApfSVgO1xuICAgICAgdGhpcy50ZW1wTWV0ZXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnI2Y0M2Y1ZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkVGVtcC50ZXh0Q29udGVudCA9IGAke3NuYXAuY3VycmVudFRlbXBDLnRvRml4ZWQoMSl9XHUwMEIwQ2A7XG4gICAgICBpZiAoc25hcC5jdXJyZW50VGVtcEMgPCAxOCkge1xuICAgICAgICB0aGlzLmh1ZFRlbXAuY2xhc3NMaXN0LmFkZCgnZW5kbycpO1xuICAgICAgICB0aGlzLnRlbXBNZXRlckZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICcjMzhiZGY4JztcbiAgICAgIH0gZWxzZSBpZiAoc25hcC5jdXJyZW50VGVtcEMgPiAyNCkge1xuICAgICAgICB0aGlzLmh1ZFRlbXAuY2xhc3NMaXN0LmFkZCgnZXhvJyk7XG4gICAgICAgIHRoaXMudGVtcE1ldGVyRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJyNmYjkyM2MnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50ZW1wTWV0ZXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnIzk0YTNiOCc7XG4gICAgICB9XG4gICAgICBjb25zdCBub3JtVGVtcCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKChzbmFwLmN1cnJlbnRUZW1wQyArIDE1KSAvIDEwMCkgKiAxMDApKTtcbiAgICAgIHRoaXMudGVtcE1ldGVyRmlsbC5zdHlsZS53aWR0aCA9IGAke25vcm1UZW1wfSVgO1xuICAgIH1cblxuICAgIC8vIFByZXNzdXJlIHJlYWRvdXRcbiAgICB0aGlzLmh1ZFByZXNzdXJlLmNsYXNzTGlzdC5yZW1vdmUoJ2RhbmdlcicpO1xuICAgIGNvbnN0IHByZXNzdXJlUGN0ID0gTWF0aC5taW4oMTAwLCAoc25hcC5wcmVzc3VyZVBzaSAvIHBvdWNoLm1heFByZXNzdXJlUHNpKSAqIDEwMCk7XG4gICAgaWYgKHNuYXAubGVha0FjdGl2ZSkge1xuICAgICAgdGhpcy5odWRQcmVzc3VyZS50ZXh0Q29udGVudCA9ICdSVVBUVVJFRCc7XG4gICAgICB0aGlzLmh1ZFByZXNzdXJlLmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgICAgdGhpcy5wcmVzc3VyZU1ldGVyRmlsbC5zdHlsZS53aWR0aCA9ICcxMDAlJztcbiAgICAgIHRoaXMucHJlc3N1cmVNZXRlckZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICcjZjQzZjVlJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRQcmVzc3VyZS50ZXh0Q29udGVudCA9IGAke3NuYXAucHJlc3N1cmVQc2l9LyR7cG91Y2gubWF4UHJlc3N1cmVQc2l9IFBTSWA7XG4gICAgICB0aGlzLnByZXNzdXJlTWV0ZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cHJlc3N1cmVQY3R9JWA7XG4gICAgICB0aGlzLnByZXNzdXJlTWV0ZXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgICBwcmVzc3VyZVBjdCA+IDg1ID8gJyNmNDNmNWUnIDogcHJlc3N1cmVQY3QgPiA2NSA/ICcjZmJiZjI0JyA6ICcjMzRkMzk5JztcbiAgICB9XG5cbiAgICAvLyBMaXZlIFBvdGVudGlhbCBFbmVyZ3kgRGlhZ3JhbSBTVkdcbiAgICB0aGlzLnJlbmRlckVuZXJneURpYWdyYW0oc25hcCwgcmVhZ2VudC50eXBlID09PSAnZW5kb3RoZXJtaWMnLCBwaHlzaWNzLmNvbXBhdGlibGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmVyZ3lEaWFncmFtKFxuICAgIHNuYXA6IExhYlNuYXBzaG90LFxuICAgIGlzRW5kbzogYm9vbGVhbixcbiAgICBjb21wYXRpYmxlOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJlYWdlbnQgPSBnZXRSZWFnZW50KHNuYXAuY29uZmlnLnJlYWdlbnRJZCk7XG4gICAgY29uc3Qgc3Ryb2tlQ29sb3IgPSAhY29tcGF0aWJsZSA/ICcjNjQ3NDhiJyA6IGlzRW5kbyA/ICcjMzhiZGY4JyA6ICcjZmI5MjNjJztcbiAgICBjb25zdCBiYWRnZVRleHQgPSAhY29tcGF0aWJsZVxuICAgICAgPyAnTk8gUkVBQ1RJT04nXG4gICAgICA6IGlzRW5kb1xuICAgICAgICA/IGArJHtyZWFnZW50LmRlbHRhSC50b0ZpeGVkKDEpfSBrSiAoRU5ETylgXG4gICAgICAgIDogYCR7cmVhZ2VudC5kZWx0YUgudG9GaXhlZCgxKX0ga0ogKEVYTylgO1xuXG4gICAgdGhpcy5kaWFncmFtVHlwZUJhZGdlLnRleHRDb250ZW50ID0gYmFkZ2VUZXh0O1xuICAgIHRoaXMuZGlhZ3JhbVR5cGVCYWRnZS5jbGFzc05hbWUgPSBgdGFnICR7aXNFbmRvID8gJ3RhZy1lbmRvJyA6ICd0YWctZXhvJ31gO1xuXG4gICAgLy8gS2V5IFkgY29vcmRpbmF0ZXMgaW4gMjgweDE0MiB2aWV3Qm94XG4gICAgLy8gVG9wPTE4LCBCb3R0b209MTIyXG4gICAgY29uc3QgeVJlYWN0ID0gaXNFbmRvID8gOTYgOiA1NjtcbiAgICBjb25zdCB5UHJvZCA9ICFjb21wYXRpYmxlID8geVJlYWN0IDogaXNFbmRvID8gNTIgOiAxMDI7XG4gICAgY29uc3QgeVBlYWsgPSBNYXRoLm1pbih5UmVhY3QsIHlQcm9kKSAtIChjb21wYXRpYmxlID8gMjggOiAxMCk7XG5cbiAgICAvLyBSZWFjdGlvbiBjdXJ2ZSBjb250cm9sIHBvaW50c1xuICAgIGNvbnN0IHgwID0gMjg7XG4gICAgY29uc3QgeDEgPSA3NjtcbiAgICBjb25zdCB4UGVhayA9IDEzNjtcbiAgICBjb25zdCB4MiA9IDE5NjtcbiAgICBjb25zdCB4MyA9IDI1NjtcblxuICAgIGNvbnN0IHBhdGhEID0gYE0gJHt4MH0gJHt5UmVhY3R9IEwgJHt4MX0gJHt5UmVhY3R9IEMgJHt4MSArIDI0fSAke3lSZWFjdH0sICR7eFBlYWsgLSAyMn0gJHt5UGVha30sICR7eFBlYWt9ICR7eVBlYWt9IEMgJHt4UGVhayArIDIyfSAke3lQZWFrfSwgJHt4MiAtIDI0fSAke3lQcm9kfSwgJHt4Mn0gJHt5UHJvZH0gTCAke3gzfSAke3lQcm9kfWA7XG5cbiAgICAvLyBDb21wdXRlIGFuaW1hdGVkIHByb2dyZXNzIG1hcmtlciBhbG9uZyB0aGUgY3VydmVcbiAgICBjb25zdCB0ID0gc25hcC5yZWFjdGlvblByb2dyZXNzO1xuICAgIGxldCBteCA9IHgwICsgMTg7XG4gICAgbGV0IG15ID0geVJlYWN0O1xuICAgIGlmICh0ID4gMCkge1xuICAgICAgaWYgKHQgPCAwLjIpIHtcbiAgICAgICAgY29uc3QgdSA9IHQgLyAwLjI7XG4gICAgICAgIG14ID0geDAgKyAoeDEgLSB4MCkgKiB1O1xuICAgICAgICBteSA9IHlSZWFjdDtcbiAgICAgIH0gZWxzZSBpZiAodCA8IDAuNTUpIHtcbiAgICAgICAgY29uc3QgdSA9ICh0IC0gMC4yKSAvIDAuMzU7XG4gICAgICAgIC8vIEN1YmljIEJlemllciBmcm9tICh4MSwgeVJlYWN0KSAtPiAoeFBlYWssIHlQZWFrKVxuICAgICAgICBjb25zdCBwMHggPSB4MSwgcDB5ID0geVJlYWN0O1xuICAgICAgICBjb25zdCBwMXggPSB4MSArIDI0LCBwMXkgPSB5UmVhY3Q7XG4gICAgICAgIGNvbnN0IHAyeCA9IHhQZWFrIC0gMjIsIHAyeSA9IHlQZWFrO1xuICAgICAgICBjb25zdCBwM3ggPSB4UGVhaywgcDN5ID0geVBlYWs7XG4gICAgICAgIGNvbnN0IGludiA9IDEgLSB1O1xuICAgICAgICBteCA9IGludiAqKiAzICogcDB4ICsgMyAqIGludiAqKiAyICogdSAqIHAxeCArIDMgKiBpbnYgKiB1ICoqIDIgKiBwMnggKyB1ICoqIDMgKiBwM3g7XG4gICAgICAgIG15ID0gaW52ICoqIDMgKiBwMHkgKyAzICogaW52ICoqIDIgKiB1ICogcDF5ICsgMyAqIGludiAqIHUgKiogMiAqIHAyeSArIHUgKiogMyAqIHAzeTtcbiAgICAgIH0gZWxzZSBpZiAodCA8IDAuODUpIHtcbiAgICAgICAgY29uc3QgdSA9ICh0IC0gMC41NSkgLyAwLjM7XG4gICAgICAgIGNvbnN0IHAweCA9IHhQZWFrLCBwMHkgPSB5UGVhaztcbiAgICAgICAgY29uc3QgcDF4ID0geFBlYWsgKyAyMiwgcDF5ID0geVBlYWs7XG4gICAgICAgIGNvbnN0IHAyeCA9IHgyIC0gMjQsIHAyeSA9IHlQcm9kO1xuICAgICAgICBjb25zdCBwM3ggPSB4MiwgcDN5ID0geVByb2Q7XG4gICAgICAgIGNvbnN0IGludiA9IDEgLSB1O1xuICAgICAgICBteCA9IGludiAqKiAzICogcDB4ICsgMyAqIGludiAqKiAyICogdSAqIHAxeCArIDMgKiBpbnYgKiB1ICoqIDIgKiBwMnggKyB1ICoqIDMgKiBwM3g7XG4gICAgICAgIG15ID0gaW52ICoqIDMgKiBwMHkgKyAzICogaW52ICoqIDIgKiB1ICogcDF5ICsgMyAqIGludiAqIHUgKiogMiAqIHAyeSArIHUgKiogMyAqIHAzeTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHUgPSAodCAtIDAuODUpIC8gMC4xNTtcbiAgICAgICAgbXggPSB4MiArICh4MyAtIHgyIC0gMTIpICogdTtcbiAgICAgICAgbXkgPSB5UHJvZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBkaE1pZFkgPSAoeVJlYWN0ICsgeVByb2QpIC8gMiArIDQ7XG4gICAgY29uc3QgZGhMYWJlbCA9ICFjb21wYXRpYmxlID8gJ1x1MDM5NEggPSAwJyA6IGlzRW5kbyA/ICcrXHUwMzk0SCcgOiAnLVx1MDM5NEgnO1xuXG4gICAgdGhpcy5kaWFncmFtU3ZnLmlubmVySFRNTCA9IGBcbiAgICAgIDwhLS0gQXhlcyAtLT5cbiAgICAgIDxsaW5lIHgxPVwiMjJcIiB5MT1cIjEyXCIgeDI9XCIyMlwiIHkyPVwiMTI0XCIgc3Ryb2tlPVwiIzQ3NTU2OVwiIHN0cm9rZS13aWR0aD1cIjEuNVwiIC8+XG4gICAgICA8bGluZSB4MT1cIjIyXCIgeTE9XCIxMjRcIiB4Mj1cIjI2OFwiIHkyPVwiMTI0XCIgc3Ryb2tlPVwiIzQ3NTU2OVwiIHN0cm9rZS13aWR0aD1cIjEuNVwiIC8+XG4gICAgICA8dGV4dCB4PVwiMTJcIiB5PVwiNzJcIiBmaWxsPVwiIzk0YTNiOFwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LWZhbWlseT1cIlNwYWNlIE1vbm8sIG1vbm9zcGFjZVwiIHRyYW5zZm9ybT1cInJvdGF0ZSgtOTAgMTIgNzIpXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIj5FTkVSR1k8L3RleHQ+XG4gICAgICA8dGV4dCB4PVwiMTQ4XCIgeT1cIjEzN1wiIGZpbGw9XCIjOTRhM2I4XCIgZm9udC1zaXplPVwiOVwiIGZvbnQtZmFtaWx5PVwiU3BhY2UgTW9ubywgbW9ub3NwYWNlXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIj5SRUFDVElPTiBQUk9HUkVTUzwvdGV4dD5cblxuICAgICAgPCEtLSBSZWZlcmVuY2UgZGFzaGVkIGxpbmVzIC0tPlxuICAgICAgPGxpbmUgeDE9XCIke3gxfVwiIHkxPVwiJHt5UmVhY3R9XCIgeDI9XCIke3gzfVwiIHkyPVwiJHt5UmVhY3R9XCIgc3Ryb2tlPVwiIzMzNDE1NVwiIHN0cm9rZS1kYXNoYXJyYXk9XCIzIDNcIiBzdHJva2Utd2lkdGg9XCIxXCIgLz5cbiAgICAgIDxsaW5lIHgxPVwiJHt4UGVha31cIiB5MT1cIiR7eVBlYWt9XCIgeDI9XCIke3hQZWFrfVwiIHkyPVwiJHt5UmVhY3R9XCIgc3Ryb2tlPVwiI2ZiYmYyNFwiIHN0cm9rZS1kYXNoYXJyYXk9XCIyIDJcIiBzdHJva2Utd2lkdGg9XCIxLjJcIiAvPlxuICAgICAgPHRleHQgeD1cIiR7eFBlYWsgKyA1fVwiIHk9XCIkeyh5UGVhayArIHlSZWFjdCkgLyAyICsgMn1cIiBmaWxsPVwiI2ZiYmYyNFwiIGZvbnQtc2l6ZT1cIjEwXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LWZhbWlseT1cIlNwYWNlIE1vbm8sIG1vbm9zcGFjZVwiPkVhPC90ZXh0PlxuXG4gICAgICA8IS0tIERlbHRhIEggYnJhY2tldCAtLT5cbiAgICAgICR7XG4gICAgICAgIGNvbXBhdGlibGVcbiAgICAgICAgICA/IGA8bGluZSB4MT1cIjIyOFwiIHkxPVwiJHt5UmVhY3R9XCIgeDI9XCIyMjhcIiB5Mj1cIiR7eVByb2R9XCIgc3Ryb2tlPVwiJHtzdHJva2VDb2xvcn1cIiBzdHJva2Utd2lkdGg9XCIyXCIgLz5cbiAgICAgICAgICAgICA8dGV4dCB4PVwiMjM0XCIgeT1cIiR7ZGhNaWRZfVwiIGZpbGw9XCIke3N0cm9rZUNvbG9yfVwiIGZvbnQtc2l6ZT1cIjExXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmb250LWZhbWlseT1cIlNwYWNlIE1vbm8sIG1vbm9zcGFjZVwiPiR7ZGhMYWJlbH08L3RleHQ+YFxuICAgICAgICAgIDogJydcbiAgICAgIH1cblxuICAgICAgPCEtLSBFbmVyZ3kgY3VydmUgLS0+XG4gICAgICA8cGF0aCBkPVwiJHtwYXRoRH1cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiR7c3Ryb2tlQ29sb3J9XCIgc3Ryb2tlLXdpZHRoPVwiM1wiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiAvPlxuXG4gICAgICA8IS0tIExhYmVscyAtLT5cbiAgICAgIDx0ZXh0IHg9XCIke3gwICsgNH1cIiB5PVwiJHt5UmVhY3QgLSA2fVwiIGZpbGw9XCIjY2JkNWUxXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtZmFtaWx5PVwiU3BhY2UgTW9ubywgbW9ub3NwYWNlXCI+UmVhY3RhbnRzPC90ZXh0PlxuICAgICAgPHRleHQgeD1cIiR7eDIgKyAyfVwiIHk9XCIke3lQcm9kIC0gNn1cIiBmaWxsPVwiI2NiZDVlMVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LWZhbWlseT1cIlNwYWNlIE1vbm8sIG1vbm9zcGFjZVwiPlByb2R1Y3RzPC90ZXh0PlxuXG4gICAgICA8IS0tIExpdmUgcHJvZ3Jlc3MgbWFya2VyIC0tPlxuICAgICAgPGNpcmNsZSBjeD1cIiR7bXgudG9GaXhlZCgxKX1cIiBjeT1cIiR7bXkudG9GaXhlZCgxKX1cIiByPVwiN1wiIGZpbGw9XCIke3N0cm9rZUNvbG9yfVwiIG9wYWNpdHk9XCIwLjI4XCIgLz5cbiAgICAgIDxjaXJjbGUgY3g9XCIke214LnRvRml4ZWQoMSl9XCIgY3k9XCIke215LnRvRml4ZWQoMSl9XCIgcj1cIjQuNVwiIGZpbGw9XCIjZmZmZmZmXCIgc3Ryb2tlPVwiJHtzdHJva2VDb2xvcn1cIiBzdHJva2Utd2lkdGg9XCIyXCIgLz5cbiAgICBgO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEFNQklFTlRfVEVNUF9DLFxuICBPUkRFUlMsXG4gIGNvbXB1dGVSZWFjdGlvblBoeXNpY3MsXG4gIGdldE9yZGVyLFxuICBnZXRQb3VjaE1hdGVyaWFsLFxuICBnZXRSZWFnZW50LFxufSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7XG4gIEFjdGl2YXRvcklkLFxuICBCZW5jaFBoYXNlLFxuICBDb25zb2xlQnV0dG9uSWQsXG4gIExhYkV2YWx1YXRpb24sXG4gIExhYlNuYXBzaG90LFxuICBPcmRlckNvbXBsZXRpb24sXG4gIFBvdWNoTWF0ZXJpYWxJZCxcbiAgUHJvdG90eXBlQ29uZmlnLFxuICBTYXZlRGF0YSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuXG5jb25zdCBSRVNFVF9TRVFVRU5DRVM6IENvbnNvbGVCdXR0b25JZFtdW10gPSBbXG4gIFsnUFVSR0UnLCAnTkVVVFJBTElaRScsICdSRVNFVCddLFxuICBbJ1BVUkdFJywgJ1ZFTlQnLCAnTkVVVFJBTElaRScsICdSRVNFVCddLFxuICBbJ1ZFTlQnLCAnUFVSR0UnLCAnTkVVVFJBTElaRScsICdSRVNFVCddLFxuXTtcblxuZXhwb3J0IGNsYXNzIExhYlNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXIge1xuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBCZW5jaFBoYXNlID0gJ21peGluZyc7XG4gIHByaXZhdGUgYWN0aXZlT3JkZXJJZCA9ICdvcmRlcl8wMSc7XG4gIHByaXZhdGUgY29uZmlnOiBQcm90b3R5cGVDb25maWcgPSB7XG4gICAgcmVhZ2VudElkOiAnbmg0bm8zJyxcbiAgICBhY3RpdmF0b3JJZDogJ3dhdGVyJyxcbiAgICBmaWxsUmF0aW86IDAuNjUsXG4gICAgcG91Y2hJZDogJ3ZpbnlsJyxcbiAgfTtcblxuICBwcml2YXRlIHRoZXJtYWxDYW1PbiA9IHRydWU7XG4gIHByaXZhdGUgY3VycmVudFRlbXBDID0gQU1CSUVOVF9URU1QX0M7XG4gIHByaXZhdGUgcGVha1RlbXBDID0gQU1CSUVOVF9URU1QX0M7XG4gIHByaXZhdGUgcHJlc3N1cmVQc2kgPSAxNDtcbiAgcHJpdmF0ZSByZWFjdGlvblByb2dyZXNzID0gMDtcblxuICAvLyBEcm9wIHRlc3QgaW50ZXJuYWwgdGltZXJcbiAgcHJpdmF0ZSBkcm9wRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgZHJvcER1cmF0aW9uID0gMS42NTtcbiAgcHJpdmF0ZSBkcm9wRXZhbHVhdGVkID0gZmFsc2U7XG5cbiAgLy8gQ2hlbWljYWwgbGVhayBzdGF0ZVxuICBwcml2YXRlIGxlYWtBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsZWFrUmVhc29uID0gJyc7XG4gIHByaXZhdGUgbGVha1NlcXVlbmNlOiBDb25zb2xlQnV0dG9uSWRbXSA9IFtdO1xuICBwcml2YXRlIGxlYWtTdGVwSW5kZXggPSAwO1xuICBwcml2YXRlIGxlYWtDb3VudGVyID0gMDtcblxuICAvLyBQcm9ncmVzc2lvblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRPcmRlcnM6IFJlY29yZDxzdHJpbmcsIE9yZGVyQ29tcGxldGlvbj4gPSB7fTtcbiAgcHJpdmF0ZSBsYXN0RXZhbHVhdGlvbjogTGFiRXZhbHVhdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXR1c01lc3NhZ2UgPSAnU2VsZWN0IGEgc2FsdCAmIGFjdGl2YXRvciwgdGhlbiBzZWFsIHRoZSBwb3VjaC4nO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVhZG9ubHkgYXVkaW86IExhYkF1ZGlvKSB7XG4gICAgc3VwZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBoeWRyYXRlKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSA9IHNhdmUuc2NvcmU7XG4gICAgdGhpcy5jb21wbGV0ZWRPcmRlcnMgPSB7IC4uLnNhdmUuY29tcGxldGVkT3JkZXJzIH07XG4gICAgdGhpcy5hY3RpdmVPcmRlcklkID0gZ2V0T3JkZXIoc2F2ZS5hY3RpdmVPcmRlcklkKS5pZDtcbiAgICB0aGlzLmF1ZGlvLnNldE11dGVkKHNhdmUubXV0ZWQpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIGdldFNhdmVEYXRhKCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgY29tcGxldGVkT3JkZXJzOiB7IC4uLnRoaXMuY29tcGxldGVkT3JkZXJzIH0sXG4gICAgICBhY3RpdmVPcmRlcklkOiB0aGlzLmFjdGl2ZU9yZGVySWQsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnJlc2V0QmVuY2hGb3JPcmRlcigpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVUaGVybWFsQ2FtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy50aGVybWFsQ2FtT24gPSAhdGhpcy50aGVybWFsQ2FtT247XG4gICAgdGhpcy5hdWRpby5wbGF5KCd0aGVybWFsJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgICBpZiAoIW5leHQpIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnNhdmVOb3coKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RPcmRlcihvcmRlcklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZWFrQWN0aXZlKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnQUxBUk0gQUNUSVZFOiBDb21wbGV0ZSBDb25zb2xlIE1hbnVhbCBSZXNldCBiZWZvcmUgc3dpdGNoaW5nIG9yZGVycyEnO1xuICAgICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IG9yZGVyID0gZ2V0T3JkZXIob3JkZXJJZCk7XG4gICAgdGhpcy5hY3RpdmVPcmRlcklkID0gb3JkZXIuaWQ7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5yZXNldEJlbmNoRm9yT3JkZXIoKTtcbiAgICB0aGlzLnNhdmVOb3coKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3ROZXh0T3JkZXIoKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gT1JERVJTLmZpbmRJbmRleCgobykgPT4gby5pZCA9PT0gdGhpcy5hY3RpdmVPcmRlcklkKTtcbiAgICBjb25zdCBuZXh0ID0gT1JERVJTWyhpZHggKyAxKSAlIE9SREVSUy5sZW5ndGhdO1xuICAgIHRoaXMuc2VsZWN0T3JkZXIobmV4dC5pZCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZ2VudChyZWFnZW50SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbWl4aW5nJyB8fCB0aGlzLmxlYWtBY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuY29uZmlnLnJlYWdlbnRJZCA9IGdldFJlYWdlbnQocmVhZ2VudElkKS5pZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BvdXInKTtcbiAgICB0aGlzLmVtaXQoJ3JlYWdlbnRBZGRlZCcsIHRoaXMuY29uZmlnLnJlYWdlbnRJZCk7XG4gICAgY29uc3QgciA9IGdldFJlYWdlbnQodGhpcy5jb25maWcucmVhZ2VudElkKTtcbiAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSBgTG9hZGVkICR7ci5uYW1lfSAoJHtyLmZvcm11bGF9KS4gQ2hlY2sgYWN0aXZhdG9yICYgc2VhbCB3aGVuIHJlYWR5LmA7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0QWN0aXZhdG9yKGFjdGl2YXRvcklkOiBBY3RpdmF0b3JJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbWl4aW5nJyB8fCB0aGlzLmxlYWtBY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuY29uZmlnLmFjdGl2YXRvcklkID0gYWN0aXZhdG9ySWQ7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHNldEZpbGxSYXRpbyhyYXRpbzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdtaXhpbmcnIHx8IHRoaXMubGVha0FjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5jb25maWcuZmlsbFJhdGlvID0gTWF0aC5tYXgoMC40LCBNYXRoLm1pbigxLjAsIHJhdGlvKSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdwb3VyJywgMC42NSk7XG4gICAgdGhpcy5lbWl0KCdyZWFnZW50QWRkZWQnLCB0aGlzLmNvbmZpZy5yZWFnZW50SWQpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBvdWNoTWF0ZXJpYWwocG91Y2hJZDogUG91Y2hNYXRlcmlhbElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdtaXhpbmcnIHx8IHRoaXMubGVha0FjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5jb25maWcucG91Y2hJZCA9IHBvdWNoSWQ7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VCZW5jaEFjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmxlYWtBY3RpdmUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdDaGVtaWNhbCBzcGlsbCBkZXRlY3RlZCEgUHJlc3MgdGhlIGhpZ2hsaWdodGVkIENvbnNvbGUgUmVzZXQgYnV0dG9ucy4nO1xuICAgICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc3dpdGNoICh0aGlzLnBoYXNlKSB7XG4gICAgICBjYXNlICdtaXhpbmcnOlxuICAgICAgICB0aGlzLnNlYWxQb3VjaCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3NlYWxlZCc6XG4gICAgICAgIHRoaXMuYWN0aXZhdGVQb3VjaCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3JlYWR5X2Ryb3AnOlxuICAgICAgICB0aGlzLnN0YXJ0RHJvcFRlc3QoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdldmFsdWF0ZWQnOlxuICAgICAgICB0aGlzLnJlc2V0QmVuY2hGb3JPcmRlcigpO1xuICAgICAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2VhbFBvdWNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbWl4aW5nJykgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAnc2VhbGVkJztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlYWwnKTtcbiAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnUG91Y2ggaGVhdC1zZWFsZWQhIENsaWNrIFwiQ3J1c2ggQ2Fwc3VsZVwiIG9yIHRhcCB0aGUgcG91Y2ggdG8gYWN0aXZhdGUuJztcbiAgICB0aGlzLmVtaXQoJ3BvdWNoU2VhbGVkJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVQb3VjaCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NlYWxlZCcpIHJldHVybjtcbiAgICB0aGlzLnBoYXNlID0gJ3JlYWN0aW5nJztcbiAgICB0aGlzLnJlYWN0aW9uUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuY3VycmVudFRlbXBDID0gQU1CSUVOVF9URU1QX0M7XG4gICAgdGhpcy5wcmVzc3VyZVBzaSA9IDE0O1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY3J1c2gnKTtcbiAgICBjb25zdCBwaHlzaWNzID0gY29tcHV0ZVJlYWN0aW9uUGh5c2ljcyh0aGlzLmNvbmZpZyk7XG4gICAgY29uc3QgcmVhZ2VudCA9IGdldFJlYWdlbnQodGhpcy5jb25maWcucmVhZ2VudElkKTtcblxuICAgIGlmICghcGh5c2ljcy5jb21wYXRpYmxlKSB7XG4gICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSBgTm8gcmVhY3Rpb24hICR7cmVhZ2VudC5uYW1lfSBkb2VzIG5vdCByZWFjdCB3aXRoIHRoaXMgYWN0aXZhdG9yLmA7XG4gICAgfSBlbHNlIGlmIChyZWFnZW50LnR5cGUgPT09ICdlbmRvdGhlcm1pYycpIHtcbiAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IGBFbmRvdGhlcm1pYyByZWFjdGlvbiAoK1x1MDM5NEgpOiBhYnNvcmJpbmcgaGVhdCBmcm9tIHN1cnJvdW5kaW5ncy4uLmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IGBFeG90aGVybWljIHJlYWN0aW9uICgtXHUwMzk0SCk6IHJlbGVhc2luZyBoZWF0IHRvIHN1cnJvdW5kaW5ncy4uLmA7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgncmVhY3Rpb25TdGFydGVkJywgcGh5c2ljcyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnREcm9wVGVzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3JlYWR5X2Ryb3AnKSByZXR1cm47XG4gICAgY29uc3Qgb3JkZXIgPSBnZXRPcmRlcih0aGlzLmFjdGl2ZU9yZGVySWQpO1xuICAgIHRoaXMucGhhc2UgPSAnZHJvcHBpbmcnO1xuICAgIHRoaXMuZHJvcEVsYXBzZWQgPSAwO1xuICAgIHRoaXMuZHJvcEV2YWx1YXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSBgUnVubmluZyAke29yZGVyLmRyb3BIZWlnaHRNLnRvRml4ZWQoMSl9bSBhbHBpbmUgZHJvcCBlbmR1cmFuY2UgdGVzdC4uLmA7XG4gICAgdGhpcy5lbWl0KCdkcm9wVGVzdFN0YXJ0ZWQnLCBvcmRlci5kcm9wSGVpZ2h0TSk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckxlYWsocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmxlYWtBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMucGhhc2UgPSAnbGVha2VkJztcbiAgICB0aGlzLmxlYWtSZWFzb24gPSByZWFzb247XG4gICAgdGhpcy5sZWFrU2VxdWVuY2UgPSBbLi4uUkVTRVRfU0VRVUVOQ0VTW3RoaXMubGVha0NvdW50ZXIgJSBSRVNFVF9TRVFVRU5DRVMubGVuZ3RoXV07XG4gICAgdGhpcy5sZWFrQ291bnRlciArPSAxO1xuICAgIHRoaXMubGVha1N0ZXBJbmRleCA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdydXB0dXJlJyk7XG4gICAgdGhpcy5hdWRpby5zZXRBbGFybUxvb3AodHJ1ZSk7XG4gICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gYFNFQUwgUlVQVFVSRSEgJHtyZWFzb259IEZvbGxvdyBDb25zb2xlIFJlc2V0IHNlcXVlbmNlIWA7XG4gICAgdGhpcy5lbWl0KCdjaGVtaWNhbExlYWsnLCByZWFzb24pO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHByZXNzQ29uc29sZUJ1dHRvbihidG46IENvbnNvbGVCdXR0b25JZCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxlYWtBY3RpdmUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGV4cGVjdGVkID0gdGhpcy5sZWFrU2VxdWVuY2VbdGhpcy5sZWFrU3RlcEluZGV4XTtcbiAgICBpZiAoYnRuID09PSBleHBlY3RlZCkge1xuICAgICAgdGhpcy5sZWFrU3RlcEluZGV4ICs9IDE7XG4gICAgICBpZiAodGhpcy5sZWFrU3RlcEluZGV4ID49IHRoaXMubGVha1NlcXVlbmNlLmxlbmd0aCkge1xuICAgICAgICAvLyBGdWxseSByZXNldCFcbiAgICAgICAgdGhpcy5sZWFrQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMubGVha1JlYXNvbiA9ICcnO1xuICAgICAgICB0aGlzLmxlYWtTZXF1ZW5jZSA9IFtdO1xuICAgICAgICB0aGlzLmxlYWtTdGVwSW5kZXggPSAwO1xuICAgICAgICB0aGlzLmF1ZGlvLnNldEFsYXJtTG9vcChmYWxzZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgncmVzZXRfb2snKTtcbiAgICAgICAgdGhpcy5yZXNldEJlbmNoRm9yT3JkZXIoKTtcbiAgICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ01hbnVhbCByZXNldCBjb21wbGV0ZSEgQmVuY2ggY2xlYW5lZCAmIHNlbnNvcnMgcmVjYWxpYnJhdGVkLic7XG4gICAgICAgIHRoaXMuZW1pdCgnbGVha0NsZWFyZWQnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgY29uc3QgbmV4dFN0ZXAgPSB0aGlzLmxlYWtTZXF1ZW5jZVt0aGlzLmxlYWtTdGVwSW5kZXhdO1xuICAgICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSBgRGlhZ25vc3RpYyBzdGVwIGNsZWFyZWQuIE5leHQ6IHByZXNzICR7bmV4dFN0ZXB9IG9uIENvbnNvbGUuYDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gYFdyb25nIGRpYWdub3N0aWMgYnV0dG9uISBQcmVzcyAke2V4cGVjdGVkfSBuZXh0LmA7XG4gICAgfVxuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0QmVuY2hGb3JPcmRlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZWFrQWN0aXZlKSB7XG4gICAgICB0aGlzLmF1ZGlvLnNldEFsYXJtTG9vcChmYWxzZSk7XG4gICAgICB0aGlzLmxlYWtBY3RpdmUgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5waGFzZSA9ICdtaXhpbmcnO1xuICAgIHRoaXMuY3VycmVudFRlbXBDID0gQU1CSUVOVF9URU1QX0M7XG4gICAgdGhpcy5wZWFrVGVtcEMgPSBBTUJJRU5UX1RFTVBfQztcbiAgICB0aGlzLnByZXNzdXJlUHNpID0gMTQ7XG4gICAgdGhpcy5yZWFjdGlvblByb2dyZXNzID0gMDtcbiAgICB0aGlzLmRyb3BFbGFwc2VkID0gMDtcbiAgICB0aGlzLmRyb3BFdmFsdWF0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RFdmFsdWF0aW9uID0gbnVsbDtcbiAgICBjb25zdCBvcmRlciA9IGdldE9yZGVyKHRoaXMuYWN0aXZlT3JkZXJJZCk7XG4gICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gYCR7b3JkZXIudGl0bGV9OiAke29yZGVyLmhpbnR9YDtcbiAgICB0aGlzLmVtaXQoJ2JlbmNoUmVzZXQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKE1hdGgubWF4KGR0U2Vjb25kcywgMCksIDAuMSk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JlYWN0aW5nJykge1xuICAgICAgY29uc3QgcGh5c2ljcyA9IGNvbXB1dGVSZWFjdGlvblBoeXNpY3ModGhpcy5jb25maWcpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBwaHlzaWNzLmNvbXBhdGlibGUgPyAwLjQyIDogMC45O1xuICAgICAgdGhpcy5yZWFjdGlvblByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5yZWFjdGlvblByb2dyZXNzICsgZHQgKiBzcGVlZCk7XG5cbiAgICAgIC8vIFNtb290aCBTLWN1cnZlIGFmdGVyIGNyb3NzaW5nIGFjdGl2YXRpb24gZW5lcmd5IGhpbGwgKH4wLjM1KVxuICAgICAgY29uc3QgaGVhdEJsZW5kID1cbiAgICAgICAgdGhpcy5yZWFjdGlvblByb2dyZXNzIDwgMC4yNVxuICAgICAgICAgID8gMFxuICAgICAgICAgIDogTWF0aC5taW4oMSwgKHRoaXMucmVhY3Rpb25Qcm9ncmVzcyAtIDAuMjUpIC8gMC43NSk7XG4gICAgICBjb25zdCBlYXNlZCA9IGhlYXRCbGVuZCAqIGhlYXRCbGVuZCAqICgzIC0gMiAqIGhlYXRCbGVuZCk7XG5cbiAgICAgIHRoaXMuY3VycmVudFRlbXBDID1cbiAgICAgICAgTWF0aC5yb3VuZCgoQU1CSUVOVF9URU1QX0MgKyAocGh5c2ljcy5wZWFrVGVtcEMgLSBBTUJJRU5UX1RFTVBfQykgKiBlYXNlZCkgKiAxMCkgLyAxMDtcbiAgICAgIHRoaXMucGVha1RlbXBDID0gdGhpcy5jdXJyZW50VGVtcEM7XG4gICAgICB0aGlzLnByZXNzdXJlUHNpID0gTWF0aC5yb3VuZCgxNCArIChwaHlzaWNzLnBlYWtQcmVzc3VyZVBzaSAtIDE0KSAqIGVhc2VkKTtcblxuICAgICAgLy8gQ2hlY2sgbWlkLXJlYWN0aW9uIG92ZXItcHJlc3N1cmUgcnVwdHVyZVxuICAgICAgaWYgKHBoeXNpY3Mud2lsbEJ1cnN0T25BY3RpdmF0aW9uICYmIHRoaXMucmVhY3Rpb25Qcm9ncmVzcyA+PSAwLjcyKSB7XG4gICAgICAgIGNvbnN0IHBvdWNoID0gZ2V0UG91Y2hNYXRlcmlhbCh0aGlzLmNvbmZpZy5wb3VjaElkKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyTGVhayhcbiAgICAgICAgICBgT3Zlci1wcmVzc3VyaXplZCAoJHt0aGlzLnByZXNzdXJlUHNpfSBQU0kgPiAke3BvdWNoLm5hbWV9ICR7cG91Y2gubWF4UHJlc3N1cmVQc2l9IFBTSSBsaW1pdCkhYFxuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnJlYWN0aW9uUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3JlYWR5X2Ryb3AnO1xuICAgICAgICBpZiAoIXBoeXNpY3MuY29tcGF0aWJsZSkge1xuICAgICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9XG4gICAgICAgICAgICAnTm8gY2hlbWljYWwgcmVhY3Rpb24gb2NjdXJyZWQgKHdyb25nIGFjdGl2YXRvcikuIFJldGVzdCBvciBydW4gRHJvcCBUZXN0Lic7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gYFJlYWN0aW9uIGNvbXBsZXRlICgke3RoaXMuY3VycmVudFRlbXBDLnRvRml4ZWQoMSl9XHUwMEIwQykuIFJ1biBEcm9wIFRlc3QgdG8gY2VydGlmeSFgO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW1pdCgncmVhY3Rpb25GaW5pc2hlZCcsIHRoaXMuY3VycmVudFRlbXBDKTtcbiAgICAgICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmVtaXQoJ3RlbGVtZXRyeVRpY2snKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdkcm9wcGluZycpIHtcbiAgICAgIHRoaXMuZHJvcEVsYXBzZWQgKz0gZHQ7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuZHJvcEVsYXBzZWQgLyB0aGlzLmRyb3BEdXJhdGlvbik7XG4gICAgICB0aGlzLmVtaXQoJ2Ryb3BUZXN0UHJvZ3Jlc3MnLCBwcm9ncmVzcyk7XG5cbiAgICAgIC8vIEltcGFjdCBtb21lbnQgYXQgfjYyJSBvZiBkcm9wIGFuaW1hdGlvblxuICAgICAgaWYgKCF0aGlzLmRyb3BFdmFsdWF0ZWQgJiYgcHJvZ3Jlc3MgPj0gMC42Mikge1xuICAgICAgICB0aGlzLmRyb3BFdmFsdWF0ZWQgPSB0cnVlO1xuICAgICAgICBjb25zdCBvcmRlciA9IGdldE9yZGVyKHRoaXMuYWN0aXZlT3JkZXJJZCk7XG4gICAgICAgIGNvbnN0IHBvdWNoID0gZ2V0UG91Y2hNYXRlcmlhbCh0aGlzLmNvbmZpZy5wb3VjaElkKTtcbiAgICAgICAgLy8gRHJvcCBzdXJ2aXZhbCBkZXBlbmRzIG9uIHBvdWNoIGRyb3AgcmF0aW5nIEFORCBwcmVzc3VyZSBzYWZldHkgbWFyZ2luXG4gICAgICAgIGNvbnN0IHByZXNzdXJlUmF0aW8gPSB0aGlzLnByZXNzdXJlUHNpIC8gcG91Y2gubWF4UHJlc3N1cmVQc2k7XG4gICAgICAgIGNvbnN0IGVmZmVjdGl2ZURyb3BMaW1pdCA9XG4gICAgICAgICAgcHJlc3N1cmVSYXRpbyA+IDAuODggPyBwb3VjaC5tYXhEcm9wTWV0ZXJzICogMC44MiA6IHBvdWNoLm1heERyb3BNZXRlcnM7XG5cbiAgICAgICAgaWYgKG9yZGVyLmRyb3BIZWlnaHRNID4gZWZmZWN0aXZlRHJvcExpbWl0KSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyTGVhayhcbiAgICAgICAgICAgIGBJbXBhY3QgcnVwdHVyZSBhdCAke29yZGVyLmRyb3BIZWlnaHRNLnRvRml4ZWQoMSl9bSAoJHtwb3VjaC5uYW1lfSByYXRlZCB0byAke3BvdWNoLm1heERyb3BNZXRlcnMudG9GaXhlZCgxKX1tKSFgXG4gICAgICAgICAgKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdkcm9wX3RodWQnKTtcbiAgICAgICAgdGhpcy5lbWl0KCdkcm9wVGVzdEltcGFjdCcpO1xuICAgICAgfVxuXG4gICAgICBpZiAocHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLmV2YWx1YXRlUHJvdG90eXBlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbGVha2VkJykge1xuICAgICAgdGhpcy5lbWl0KCd0ZWxlbWV0cnlUaWNrJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZVByb3RvdHlwZSgpOiB2b2lkIHtcbiAgICBjb25zdCBvcmRlciA9IGdldE9yZGVyKHRoaXMuYWN0aXZlT3JkZXJJZCk7XG4gICAgY29uc3QgcmVhZ2VudCA9IGdldFJlYWdlbnQodGhpcy5jb25maWcucmVhZ2VudElkKTtcbiAgICBjb25zdCBwaHlzaWNzID0gY29tcHV0ZVJlYWN0aW9uUGh5c2ljcyh0aGlzLmNvbmZpZyk7XG5cbiAgICBjb25zdCBlbnRoYWxweVBhc3NlZCA9IHBoeXNpY3MuY29tcGF0aWJsZSAmJiByZWFnZW50LnR5cGUgPT09IG9yZGVyLnJlcXVpcmVkVHlwZTtcbiAgICBjb25zdCB0ZW1wUGFzc2VkID1cbiAgICAgIHRoaXMuY3VycmVudFRlbXBDID49IG9yZGVyLnRhcmdldE1pbkMgJiYgdGhpcy5jdXJyZW50VGVtcEMgPD0gb3JkZXIudGFyZ2V0TWF4QztcbiAgICBjb25zdCBkcm9wUGFzc2VkID0gdHJ1ZTsgLy8gU3Vydml2ZWQgaW1wYWN0IHdpdGhvdXQgcnVwdHVyZVxuICAgIGNvbnN0IHBhc3NlZCA9IGVudGhhbHB5UGFzc2VkICYmIHRlbXBQYXNzZWQgJiYgZHJvcFBhc3NlZDtcblxuICAgIGxldCBzdGFycyA9IDA7XG4gICAgbGV0IGdyYWRlID0gJ0YnO1xuICAgIGxldCBwb2ludHNBd2FyZGVkID0gMDtcblxuICAgIGlmIChwYXNzZWQpIHtcbiAgICAgIGNvbnN0IGNlbnRlciA9IChvcmRlci50YXJnZXRNaW5DICsgb3JkZXIudGFyZ2V0TWF4QykgLyAyO1xuICAgICAgY29uc3QgaGFsZlNwYW4gPSBNYXRoLm1heCgxLCAob3JkZXIudGFyZ2V0TWF4QyAtIG9yZGVyLnRhcmdldE1pbkMpIC8gMik7XG4gICAgICBjb25zdCBhY2N1cmFjeSA9IDEgLSBNYXRoLmFicyh0aGlzLmN1cnJlbnRUZW1wQyAtIGNlbnRlcikgLyBoYWxmU3BhbjtcbiAgICAgIGNvbnN0IHBvdWNoID0gZ2V0UG91Y2hNYXRlcmlhbCh0aGlzLmNvbmZpZy5wb3VjaElkKTtcbiAgICAgIGNvbnN0IHNhZmV0eU1hcmdpbiA9IDEgLSB0aGlzLnByZXNzdXJlUHNpIC8gcG91Y2gubWF4UHJlc3N1cmVQc2k7XG5cbiAgICAgIGlmIChhY2N1cmFjeSA+PSAwLjQ1ICYmIHNhZmV0eU1hcmdpbiA+PSAwLjE4KSB7XG4gICAgICAgIHN0YXJzID0gMztcbiAgICAgICAgZ3JhZGUgPSAnQSsnO1xuICAgICAgICBwb2ludHNBd2FyZGVkID0gMzAwO1xuICAgICAgfSBlbHNlIGlmIChhY2N1cmFjeSA+PSAwLjE1KSB7XG4gICAgICAgIHN0YXJzID0gMjtcbiAgICAgICAgZ3JhZGUgPSAnQSc7XG4gICAgICAgIHBvaW50c0F3YXJkZWQgPSAyMjA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdGFycyA9IDE7XG4gICAgICAgIGdyYWRlID0gJ0InO1xuICAgICAgICBwb2ludHNBd2FyZGVkID0gMTUwO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5jb21wbGV0ZWRPcmRlcnNbb3JkZXIuaWRdO1xuICAgICAgaWYgKCFwcmV2IHx8IHBvaW50c0F3YXJkZWQgPiBwcmV2LnNjb3JlKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzQXdhcmRlZCAtIChwcmV2Py5zY29yZSA/PyAwKTtcbiAgICAgICAgdGhpcy5jb21wbGV0ZWRPcmRlcnNbb3JkZXIuaWRdID0ge1xuICAgICAgICAgIHN0YXJzOiBNYXRoLm1heChzdGFycywgcHJldj8uc3RhcnMgPz8gMCksXG4gICAgICAgICAgZ3JhZGUsXG4gICAgICAgICAgYmVzdFRlbXBDOiB0aGlzLmN1cnJlbnRUZW1wQyxcbiAgICAgICAgICBzY29yZTogcG9pbnRzQXdhcmRlZCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VjY2VzcycpO1xuICAgICAgdGhpcy5zYXZlTm93KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICB9XG5cbiAgICBjb25zdCBzdW1tYXJ5ID0gcGFzc2VkXG4gICAgICA/IGBQYXNzZWQgYWxsIGZpZWxkIHNwZWNzISBFbmR1cmFuY2UgR3JhZGUgJHtncmFkZX0uYFxuICAgICAgOiAhcGh5c2ljcy5jb21wYXRpYmxlXG4gICAgICAgID8gJ0ZhaWxlZDogQWN0aXZhdG9yIGRpZCBub3QgdHJpZ2dlciB0aGUgc2VsZWN0ZWQgY29tcG91bmQuJ1xuICAgICAgICA6ICFlbnRoYWxweVBhc3NlZFxuICAgICAgICAgID8gYEZhaWxlZDogV3JvbmcgXHUwMzk0SCBzaWduISBPcmRlciByZXF1aXJlcyAke29yZGVyLnJlcXVpcmVkVHlwZS50b1VwcGVyQ2FzZSgpfS5gXG4gICAgICAgICAgOiBgRmFpbGVkOiBUZW1wICR7dGhpcy5jdXJyZW50VGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDIG91dHNpZGUgdGFyZ2V0ICR7b3JkZXIudGFyZ2V0TWluQ31cdTAwQjBDIHRvICR7b3JkZXIudGFyZ2V0TWF4Q31cdTAwQjBDLmA7XG5cbiAgICB0aGlzLmxhc3RFdmFsdWF0aW9uID0ge1xuICAgICAgcGFzc2VkLFxuICAgICAgdGVtcFBhc3NlZCxcbiAgICAgIGVudGhhbHB5UGFzc2VkLFxuICAgICAgZHJvcFBhc3NlZCxcbiAgICAgIG1lYXN1cmVkVGVtcEM6IHRoaXMuY3VycmVudFRlbXBDLFxuICAgICAgZGVsdGFIOiBwaHlzaWNzLmVmZmVjdGl2ZURlbHRhSCxcbiAgICAgIHN0YXJzLFxuICAgICAgZ3JhZGUsXG4gICAgICBwb2ludHNBd2FyZGVkLFxuICAgICAgc3VtbWFyeSxcbiAgICB9O1xuICAgIHRoaXMucGhhc2UgPSAnZXZhbHVhdGVkJztcbiAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSBzdW1tYXJ5O1xuICAgIHRoaXMuZW1pdCgnZXZhbHVhdGVkJywgdGhpcy5sYXN0RXZhbHVhdGlvbik7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogTGFiU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBhY3RpdmVPcmRlcklkOiB0aGlzLmFjdGl2ZU9yZGVySWQsXG4gICAgICBjb25maWc6IHsgLi4udGhpcy5jb25maWcgfSxcbiAgICAgIHRoZXJtYWxDYW1PbjogdGhpcy50aGVybWFsQ2FtT24sXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICBjdXJyZW50VGVtcEM6IHRoaXMuY3VycmVudFRlbXBDLFxuICAgICAgcGVha1RlbXBDOiB0aGlzLnBlYWtUZW1wQyxcbiAgICAgIHByZXNzdXJlUHNpOiB0aGlzLnByZXNzdXJlUHNpLFxuICAgICAgcmVhY3Rpb25Qcm9ncmVzczogdGhpcy5yZWFjdGlvblByb2dyZXNzLFxuICAgICAgbGVha0FjdGl2ZTogdGhpcy5sZWFrQWN0aXZlLFxuICAgICAgbGVha1JlYXNvbjogdGhpcy5sZWFrUmVhc29uLFxuICAgICAgbGVha1NlcXVlbmNlOiBbLi4udGhpcy5sZWFrU2VxdWVuY2VdLFxuICAgICAgbGVha1N0ZXBJbmRleDogdGhpcy5sZWFrU3RlcEluZGV4LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBjb21wbGV0ZWRPcmRlcnM6IHsgLi4udGhpcy5jb21wbGV0ZWRPcmRlcnMgfSxcbiAgICAgIGxhc3RFdmFsdWF0aW9uOiB0aGlzLmxhc3RFdmFsdWF0aW9uID8geyAuLi50aGlzLmxhc3RFdmFsdWF0aW9uIH0gOiBudWxsLFxuICAgICAgc3RhdHVzTWVzc2FnZTogdGhpcy5zdGF0dXNNZXNzYWdlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNhdmVOb3coKTogdm9pZCB7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuZ2V0U2F2ZURhdGEoKSk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRDaGFuZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdjaGFuZ2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIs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SUFBSTtBQUFBLFVBQzdCLFFBQVE7QUFBQSxZQUNOLE9BQU8sS0FBSztBQUFBLFlBQ1osZUFBZSxLQUFLO0FBQUEsWUFDcEIsT0FBTyxLQUFLO0FBQUEsWUFDWixhQUFhLEtBQUs7QUFBQSxZQUNsQixZQUFZLEtBQUs7QUFBQSxZQUNqQixnQkFBZ0IsT0FBTyxLQUFLLEtBQUssZUFBZSxFQUFFO0FBQUEsVUFDcEQ7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFdBQVcsSUFBSTtBQUNyQixZQUFJLFlBQVksS0FBSyxJQUFJLEdBQUcsT0FBTztBQUNuQyxlQUFPLFlBQVksR0FBRztBQUNwQixnQkFBTSxLQUFLLEtBQUssSUFBSSxVQUFVLFNBQVM7QUFDdkMsY0FBSSxLQUFLLEVBQUU7QUFDWCx1QkFBYTtBQUFBLFFBQ2Y7QUFDQSxZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksVUFBVSxJQUFJO0FBQUEsTUFDcEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFVBQVUsS0FBSztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxxQkFBcUI7QUFDbkIsWUFBSSxZQUFZLG9DQUFvQztBQUFBLE1BQ3REO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUVkLFdBQU8saUJBQWlCLGdCQUFnQixNQUFNO0FBQzVDLDBCQUFvQjtBQUNwQixZQUFNLFFBQVE7QUFBQSxJQUNoQixDQUFDO0FBQUEsRUFDSDtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
