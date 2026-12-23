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

  // ../tmp/pf-build-phaser-shim-mp0o9g/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-mp0o9g/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    valve_click: "assets/audio/valve_click.wav",
    gas_hiss: "assets/audio/gas_hiss.wav",
    alarm_beep: "assets/audio/alarm_beep.wav",
    purge_whoosh: "assets/audio/purge_whoosh.wav",
    dive_splash: "assets/audio/dive_splash.wav",
    rescue_chime: "assets/audio/rescue_chime.wav",
    boost_engage: "assets/audio/boost_engage.wav",
    fail_buzz: "assets/audio/fail_buzz.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    muted = false;
    unlocked = false;
    lastPlayed = /* @__PURE__ */ new Map();
    loadingStarted = false;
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
        void this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadSfx();
      }
      if (!this.bgmEl) {
        const el = new Audio("assets/audio/nautical_bgm.mp3");
        el.loop = true;
        el.volume = this.muted ? 0 : 0.28;
        this.bgmEl = el;
      }
      if (!this.unlocked) {
        this.unlocked = true;
        if (!this.muted && this.bgmEl) {
          void this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    async preloadSfx() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_PATHS);
      await Promise.all(
        entries.map(async ([name, url]) => {
          try {
            const resp = await fetch(url);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(name, decoded);
          } catch {
          }
        })
      );
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.volume = muted ? 0 : 0.28;
        if (muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          void this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(name, volume = 0.65, minIntervalMs = 0) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const now = performance.now();
      if (minIntervalMs > 0) {
        const prev = this.lastPlayed.get(name) ?? 0;
        if (now - prev < minIntervalMs) return;
      }
      this.lastPlayed.set(name, now);
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };

  // src/chemistry.ts
  var MIN_SAFE_PO2 = 0.21;
  var SEVERE_HYPOXIA_PO2 = 0.16;
  var STANDARD_MAX_PO2 = 1.4;
  var BOOST_MAX_PO2 = 1.2;
  var MAX_SAFE_PN2 = 3.2;
  var BOOST_PRESSURE_SURGE = 0.35;
  var PURGE_PENALTY = 50;
  var GAS_PRESETS = [
    { id: "air", label: "AIR", shortDesc: "21/79/0", mix: { o2: 21, n2: 79, he: 0 } },
    { id: "nitrox", label: "NITROX 32", shortDesc: "32/68/0", mix: { o2: 32, n2: 68, he: 0 } },
    { id: "trimix", label: "TRIMIX", shortDesc: "18/32/50", mix: { o2: 18, n2: 32, he: 50 } },
    { id: "heliox", label: "HELIOX 15", shortDesc: "15/0/85", mix: { o2: 15, n2: 0, he: 85 } }
  ];
  var MISSIONS = [
    {
      id: 1,
      name: "Reef Beacon",
      depthM: 15,
      zoneName: "Sunlit Shallows",
      brief: "Standard Air or Nitrox 32 keeps P_O2 in the safe zone.",
      recommendedHeMax: 15,
      baseReward: 200
    },
    {
      id: 2,
      name: "Kelp Trench",
      depthM: 30,
      zoneName: "Twilight Shelf",
      brief: "4.0 atm ambient pressure. Watch P_N2 near the 3.20 atm narcosis limit.",
      recommendedHeMax: 35,
      baseReward: 300
    },
    {
      id: 3,
      name: "Sunken Hull",
      depthM: 45,
      zoneName: "Mesopelagic Drop",
      brief: "5.5 atm pressure! Replace excess N2 with inert Helium to avoid narcosis.",
      recommendedHeMax: 60,
      baseReward: 400
    },
    {
      id: 4,
      name: "Thermal Vent",
      depthM: 60,
      zoneName: "Midnight Ridge",
      brief: "7.0 atm! Lower O2 below 20% to prevent oxygen toxicity and trim N2.",
      recommendedHeMax: 75,
      baseReward: 500
    },
    {
      id: 5,
      name: "Abyssal Cable",
      depthM: 80,
      zoneName: "Bathyal Trench",
      brief: "9.0 atm extreme pressure. Blend a precision Heliox or Trimix tank.",
      recommendedHeMax: 88,
      baseReward: 650
    },
    {
      id: 6,
      name: "Hadal Capsule",
      depthM: 100,
      zoneName: "Abyssal Floor",
      brief: "11.0 atm! Keep O2 \u2264 12% and N2 \u2264 29% for a clean deep-sea rescue.",
      recommendedHeMax: 92,
      baseReward: 850
    }
  ];
  function getMission(index) {
    if (index < MISSIONS.length) {
      return MISSIONS[index];
    }
    const extra = index - MISSIONS.length + 1;
    const depths = [55, 70, 85, 95, 110, 120];
    const depthM = depths[(extra - 1) % depths.length];
    return {
      id: index + 1,
      name: `Deep Rescue #${index + 1}`,
      depthM,
      zoneName: depthM >= 90 ? "Hadal Zone" : "Abyssal Zone",
      brief: `${(1 + depthM / 10).toFixed(1)} atm rescue call. Balance O2, N2, and He carefully.`,
      recommendedHeMax: 92,
      baseReward: 500 + Math.round(depthM * 5)
    };
  }
  function clampInt(v, min, max) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }
  function rebalanceMix(current, changed, targetPct) {
    const clamped = clampInt(targetPct, 0, 100);
    const next = { ...current };
    const delta = clamped - current[changed];
    if (delta === 0) return next;
    next[changed] = clamped;
    const order = changed === "o2" ? ["n2", "he"] : changed === "he" ? ["n2", "o2"] : ["he", "o2"];
    let remaining = -delta;
    for (const key of order) {
      if (remaining === 0) break;
      const prev = next[key];
      const updated = clampInt(prev + remaining, 0, 100);
      const applied = updated - prev;
      next[key] = updated;
      remaining -= applied;
    }
    const sum = next.o2 + next.n2 + next.he;
    if (sum !== 100) {
      const fixKey = order[0];
      next[fixKey] = clampInt(next[fixKey] + (100 - sum), 0, 100);
    }
    return next;
  }
  function normalizeMix(o2, n2, he) {
    const rawO2 = Math.max(0, o2);
    const rawN2 = Math.max(0, n2);
    const rawHe = Math.max(0, he);
    const total = rawO2 + rawN2 + rawHe;
    if (total <= 0) return { o2: 21, n2: 79, he: 0 };
    const pO2 = Math.round(rawO2 / total * 100);
    const pN2 = Math.round(rawN2 / total * 100);
    const pHe = 100 - pO2 - pN2;
    if (pHe < 0) {
      return { o2: pO2, n2: 100 - pO2, he: 0 };
    }
    return { o2: pO2, n2: pN2, he: pHe };
  }
  function calcPartialPressures(mix, depthM, hybridBoost, transientO2Spike = 0) {
    const boostPressureAdd = hybridBoost ? BOOST_PRESSURE_SURGE : 0;
    const pTotal = 1 + Math.max(0, depthM) / 10 + boostPressureAdd;
    const xO2 = mix.o2 / 100;
    const xN2 = mix.n2 / 100;
    const xHe = mix.he / 100;
    return {
      pTotal,
      pO2: xO2 * pTotal + transientO2Spike,
      pN2: xN2 * pTotal,
      pHe: xHe * pTotal,
      boostPressureAdd
    };
  }
  function classifyMixName(mix) {
    if (mix.he === 0) {
      if (mix.o2 >= 20 && mix.o2 <= 22) return "Standard Air";
      if (mix.o2 > 22) return `Nitrox ${mix.o2}`;
      return "Hypoxic Air";
    }
    if (mix.n2 === 0) {
      return `Heliox ${mix.o2}/${mix.he}`;
    }
    return `Trimix ${mix.o2}/${mix.he}`;
  }
  function evaluateSafety(mix, depthM, hybridBoost, recommendedHeMax = 90, transientO2Spike = 0) {
    const pressures = calcPartialPressures(mix, depthM, hybridBoost, transientO2Spike);
    const maxSafePo2 = hybridBoost ? BOOST_MAX_PO2 : STANDARD_MAX_PO2;
    const minSafePo2 = MIN_SAFE_PO2;
    const maxSafePn2 = MAX_SAFE_PN2;
    const warnings = [];
    let o2Status = "safe";
    let n2Status = "safe";
    let primaryFailure = null;
    if (pressures.pO2 < SEVERE_HYPOXIA_PO2) {
      o2Status = "hypoxia";
      const msg = `SEVERE HYPOXIA: P_O2 = ${pressures.pO2.toFixed(2)} atm (< ${minSafePo2.toFixed(2)} atm)`;
      warnings.push(msg);
      primaryFailure = msg;
    } else if (pressures.pO2 < minSafePo2 - 5e-4) {
      o2Status = "hypoxia";
      const msg = `HYPOXIA RISK: P_O2 = ${pressures.pO2.toFixed(2)} atm (< ${minSafePo2.toFixed(2)} atm)`;
      warnings.push(msg);
      primaryFailure = msg;
    } else if (pressures.pO2 > maxSafePo2 + 5e-4) {
      o2Status = "toxicity";
      const msg = `OXYGEN TOXICITY: P_O2 = ${pressures.pO2.toFixed(2)} atm (> ${maxSafePo2.toFixed(2)} atm)`;
      warnings.push(msg);
      primaryFailure = msg;
    }
    if (pressures.pN2 > maxSafePn2 + 5e-4) {
      n2Status = "narcosis";
      const msg = `NITROGEN NARCOSIS: P_N2 = ${pressures.pN2.toFixed(2)} atm (> ${maxSafePn2.toFixed(2)} atm)`;
      warnings.push(msg);
      if (!primaryFailure) primaryFailure = msg;
    }
    const isSafe = warnings.length === 0;
    let efficiencyStars = 0;
    if (isSafe) {
      efficiencyStars = 1;
      if (pressures.pO2 >= 0.35 && pressures.pO2 <= maxSafePo2 - 0.05) {
        efficiencyStars = 2;
      }
      if (mix.he <= recommendedHeMax || hybridBoost) {
        efficiencyStars = Math.min(3, efficiencyStars + 1);
      }
    }
    return {
      pressures,
      o2Status,
      n2Status,
      heStatus: "safe",
      maxSafePo2,
      minSafePo2,
      maxSafePn2,
      isSafe,
      warnings,
      primaryFailure,
      efficiencyStars,
      mixLabel: classifyMixName(mix)
    };
  }
  function computeAbortDepth(mix, targetDepthM, hybridBoost) {
    const maxPo2 = hybridBoost ? BOOST_MAX_PO2 : STANDARD_MAX_PO2;
    const boostAdd = hybridBoost ? BOOST_PRESSURE_SURGE : 0;
    const targetEval = evaluateSafety(mix, targetDepthM, hybridBoost);
    if (targetEval.o2Status === "hypoxia") {
      return Math.max(4, Math.min(targetDepthM * 0.45, 18));
    }
    let failDepth = targetDepthM;
    if (mix.o2 > 0) {
      const pTox = maxPo2 / (mix.o2 / 100);
      const dTox = (pTox - 1 - boostAdd) * 10;
      if (dTox < failDepth) failDepth = Math.max(5, dTox);
    }
    if (mix.n2 > 0) {
      const pNarc = MAX_SAFE_PN2 / (mix.n2 / 100);
      const dNarc = (pNarc - 1 - boostAdd) * 10;
      if (dNarc < failDepth) failDepth = Math.max(5, dNarc);
    }
    return Math.max(5, Math.min(targetDepthM, Math.round(failDepth)));
  }

  // src/platform.ts
  var STORAGE_KEY = "depth_gas_blender_save_v1";
  var DEFAULT_SAVE = {
    highScore: 0,
    bestMission: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitizeSave(JSON.parse(raw));
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY);
      if (mem) {
        try {
          return sanitizeSave(JSON.parse(mem));
        } catch {
        }
      }
    }
    return { ...DEFAULT_SAVE };
  }
  function writeLocalFallback(data) {
    const serialized = JSON.stringify(data);
    memoryFallback.set(STORAGE_KEY, serialized);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") return { ...DEFAULT_SAVE };
    const obj = raw;
    return {
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      bestMission: Number.isFinite(obj.bestMission) ? Math.max(0, Number(obj.bestMission)) : 0,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (!storage) {
      return readLocalFallback();
    }
    try {
      const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 1500));
      const result = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
      if (!result) return { ...DEFAULT_SAVE };
      return sanitizeSave(result);
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(STORAGE_KEY, clean).catch(() => {
      });
    } else {
      writeLocalFallback(clean);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeSave(getSnapshot()) }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/DiveScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var DiveScene = class extends import_phaser.default.Scene {
    oceanBg;
    depthGfx;
    fxGfx;
    tankGfx;
    diverSprite;
    beaconSprite;
    tankSprites;
    depthLabels = [];
    targetLabel;
    diverBadge;
    bubbles = [];
    steam = [];
    rings = [];
    elapsed = 0;
    bubbleTimer = 0;
    sonarTimer = 0;
    redFlashAlpha = 0;
    tankPulse = { o2: 0, n2: 0, he: 0 };
    vis = {
      screen: "title",
      phase: "blending",
      targetDepthM: 15,
      diverDepthM: 0,
      maxScaleDepthM: 110,
      mix: { o2: 21, n2: 79, he: 0 },
      hybridBoost: false,
      isSafe: true,
      aborting: false
    };
    onReadyCb;
    onStepCb;
    resizeHandler;
    constructor() {
      super({ key: "DiveScene" });
    }
    bindCallbacks(onReady, onStep) {
      this.onReadyCb = onReady;
      this.onStepCb = onStep;
    }
    syncVisualState(next) {
      this.vis = { ...next, mix: { ...next.mix } };
    }
    pulseTank(gas) {
      this.tankPulse[gas] = 1;
    }
    triggerPurgeVfx() {
      const slots = this.getTankSlotRects();
      ["o2", "n2", "he"].forEach((gas) => {
        const rect = slots[gas];
        if (!rect) return;
        for (let i = 0; i < 16; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
          const speed = 70 + Math.random() * 140;
          this.steam.push({
            x: rect.x + rect.w * 0.5 + (Math.random() - 0.5) * 18,
            y: rect.y + rect.h * 0.18,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 4 + Math.random() * 8,
            alpha: 0.85,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.35,
            color: 15137023
          });
        }
      });
    }
    triggerRescueVfx() {
      const shaft = this.getOceanShaftRect();
      const targetY = this.depthToY(this.vis.targetDepthM, shaft);
      const cx = shaft.x + shaft.w * 0.52;
      this.rings.push({ x: cx, y: targetY, radius: 14, maxRadius: 150, color: 3732162, alpha: 0.95 });
      this.rings.push({ x: cx, y: targetY, radius: 6, maxRadius: 110, color: 16765286, alpha: 0.9 });
      for (let i = 0; i < 24; i++) {
        this.bubbles.push({
          x: cx + (Math.random() - 0.5) * 56,
          y: targetY + (Math.random() - 0.5) * 32,
          vx: (Math.random() - 0.5) * 55,
          vy: -55 - Math.random() * 90,
          r: 2.5 + Math.random() * 4.5,
          alpha: 0.9,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.8,
          color: i % 2 === 0 ? 8321535 : 16768875
        });
      }
    }
    triggerAbortVfx() {
      this.redFlashAlpha = 0.72;
      const shaft = this.getOceanShaftRect();
      const diverY = this.depthToY(this.vis.diverDepthM, shaft);
      const cx = shaft.x + shaft.w * 0.52;
      this.rings.push({ x: cx, y: diverY, radius: 12, maxRadius: 145, color: 16726876, alpha: 0.95 });
    }
    preload() {
      this.load.image("ocean_depths", "assets/backgrounds/ocean_depths.png");
      this.load.image("diver", "assets/sprites/diver.png");
      this.load.image("tank_o2", "assets/sprites/tank_o2.png");
      this.load.image("tank_n2", "assets/sprites/tank_n2.png");
      this.load.image("tank_he", "assets/sprites/tank_he.png");
      this.load.image("rescue_beacon", "assets/sprites/rescue_beacon.png");
    }
    create() {
      this.bubbles = [];
      this.steam = [];
      this.rings = [];
      this.depthLabels = [];
      this.elapsed = 0;
      this.redFlashAlpha = 0;
      this.oceanBg = this.add.image(0, 0, "ocean_depths").setOrigin(0.5, 0.5).setDepth(0);
      this.depthGfx = this.add.graphics().setDepth(2);
      this.beaconSprite = this.add.image(0, 0, "rescue_beacon").setOrigin(0.5, 0.5).setDepth(4);
      this.diverSprite = this.add.image(0, 0, "diver").setOrigin(0.5, 0.5).setDepth(6);
      this.fxGfx = this.add.graphics().setDepth(8);
      this.tankGfx = this.add.graphics().setDepth(10);
      this.tankSprites = {
        o2: this.add.image(0, 0, "tank_o2").setOrigin(0.5, 0.5).setDepth(11),
        n2: this.add.image(0, 0, "tank_n2").setOrigin(0.5, 0.5).setDepth(11),
        he: this.add.image(0, 0, "tank_he").setOrigin(0.5, 0.5).setDepth(11)
      };
      const markerDepths = [0, 20, 40, 60, 80, 100, 120];
      for (const d of markerDepths) {
        const txt = this.add.text(0, 0, `${d}m \xB7 ${(1 + d / 10).toFixed(0)} atm`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          color: "#a8e4f5",
          stroke: "#041421",
          strokeThickness: 3
        }).setOrigin(0, 0.5).setDepth(5);
        txt.setData("depthM", d);
        this.depthLabels.push(txt);
      }
      this.targetLabel = this.add.text(0, 0, "TARGET 15m", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffe07d",
        backgroundColor: "#061c2ecc",
        padding: { x: 6, y: 2 }
      }).setOrigin(1, 0.5).setDepth(7);
      this.diverBadge = this.add.text(0, 0, "0.0m", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#e8fbff",
        backgroundColor: "#062033dd",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 1).setDepth(9);
      this.resizeHandler = () => this.layoutAndRedraw();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.layoutAndRedraw();
      this.onReadyCb?.();
    }
    update(_time, delta) {
      const dtSec = Math.min(0.05, Math.max(1e-3, delta / 1e3));
      this.onStepCb?.(dtSec);
      this.advanceVisuals(dtSec);
    }
    advanceVisuals(dtSec) {
      this.elapsed += dtSec;
      this.redFlashAlpha = Math.max(0, this.redFlashAlpha - dtSec * 1.15);
      ["o2", "n2", "he"].forEach((g) => {
        this.tankPulse[g] = Math.max(0, this.tankPulse[g] - dtSec * 3.5);
      });
      this.bubbleTimer += dtSec;
      const spawnRate = this.vis.phase === "descending" || this.vis.phase === "ascending" ? 0.055 : 0.18;
      if (this.bubbleTimer >= spawnRate) {
        this.bubbleTimer = 0;
        const shaft = this.getOceanShaftRect();
        const fromDiver = this.vis.screen === "playing" && (this.vis.phase === "descending" || this.vis.phase === "rescuing" || this.vis.phase === "ascending");
        const diverY = this.depthToY(this.vis.diverDepthM, shaft);
        const bx = fromDiver ? shaft.x + shaft.w * 0.52 + (Math.random() - 0.5) * 18 : shaft.x + 20 + Math.random() * Math.max(40, shaft.w - 40);
        const by = fromDiver ? diverY - 12 : shaft.y + shaft.h - 8;
        this.bubbles.push({
          x: bx,
          y: by,
          vx: (Math.random() - 0.5) * 18,
          vy: -38 - Math.random() * 52,
          r: fromDiver ? 2 + Math.random() * 3.5 : 1.5 + Math.random() * 3,
          alpha: 0.65,
          life: 0,
          maxLife: fromDiver ? 1.8 : 3.2,
          color: this.vis.hybridBoost && fromDiver ? 16758605 : 11793407
        });
      }
      this.sonarTimer += dtSec;
      if (this.sonarTimer >= 1.7 && this.vis.screen !== "gameover") {
        this.sonarTimer = 0;
        const shaft = this.getOceanShaftRect();
        const ty = this.depthToY(this.vis.targetDepthM, shaft);
        this.rings.push({
          x: shaft.x + shaft.w * 0.52,
          y: ty,
          radius: 10,
          maxRadius: Math.min(95, shaft.w * 0.34),
          color: 16762967,
          alpha: 0.72
        });
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life += dtSec;
        b.x += (b.vx + Math.sin(this.elapsed * 3.5 + i) * 10) * dtSec;
        b.y += b.vy * dtSec;
        b.alpha = Math.max(0, 0.7 * (1 - b.life / b.maxLife));
        if (b.life >= b.maxLife) this.bubbles.splice(i, 1);
      }
      for (let i = this.steam.length - 1; i >= 0; i--) {
        const s = this.steam[i];
        s.life += dtSec;
        s.x += s.vx * dtSec;
        s.y += s.vy * dtSec;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.r += dtSec * 14;
        s.alpha = Math.max(0, 0.85 * (1 - s.life / s.maxLife));
        if (s.life >= s.maxLife) this.steam.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.radius += dtSec * 72;
        r.alpha = Math.max(0, 0.85 * (1 - r.radius / r.maxRadius));
        if (r.radius >= r.maxRadius) this.rings.splice(i, 1);
      }
      this.layoutAndRedraw();
    }
    getDiverWorldPosition() {
      return { x: Math.round(this.diverSprite?.x ?? 0), y: Math.round(this.diverSprite?.y ?? 0) };
    }
    getOceanShaftRect() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.vis.screen === "title") {
        return { x: 0, y: 0, w, h };
      }
      const el = document.getElementById("ocean-viewport");
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 40 && r.height > 40) {
          return { x: r.left, y: r.top, w: r.width, h: r.height };
        }
      }
      return { x: w * 0.62, y: 54, w: w * 0.38, h: h - 54 };
    }
    getTankSlotRects() {
      if (this.vis.screen !== "playing") return {};
      const out = {};
      ["o2", "n2", "he"].forEach((gas) => {
        const el = document.getElementById(`tank-slot-${gas}`);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.width > 12 && r.height > 20) {
          out[gas] = { x: r.left, y: r.top, w: r.width, h: r.height };
        }
      });
      return out;
    }
    depthToY(depthM, shaft) {
      const padTop = Math.max(36, shaft.h * 0.11);
      const padBot = Math.max(28, shaft.h * 0.08);
      const maxD = Math.max(100, this.vis.maxScaleDepthM);
      const t = import_phaser.default.Math.Clamp(depthM / maxD, 0, 1);
      return shaft.y + padTop + t * Math.max(20, shaft.h - padTop - padBot);
    }
    layoutAndRedraw() {
      const W = this.scale.width;
      const H = this.scale.height;
      if (W <= 0 || H <= 0) return;
      const shaft = this.getOceanShaftRect();
      const isTitle = this.vis.screen === "title";
      const bgScale = Math.max(W / this.oceanBg.width, H / this.oceanBg.height);
      this.oceanBg.setPosition(W * 0.5, H * 0.5).setScale(bgScale);
      this.depthGfx.clear();
      this.fxGfx.clear();
      this.tankGfx.clear();
      const bands = [
        { from: 0, to: 20, color: 1229529, alpha: 0.11 },
        { from: 20, to: 40, color: 753346, alpha: 0.13 },
        { from: 40, to: 60, color: 543892, alpha: 0.17 },
        { from: 60, to: 80, color: 338529, alpha: 0.22 },
        { from: 80, to: 120, color: 135726, alpha: 0.32 }
      ];
      for (const band of bands) {
        const y1 = this.depthToY(band.from, shaft);
        const y2 = this.depthToY(band.to, shaft);
        this.depthGfx.fillStyle(band.color, band.alpha);
        this.depthGfx.fillRect(shaft.x, y1, shaft.w, Math.max(2, y2 - y1));
      }
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(this.elapsed * 0.9 + i * 1.6) * 24;
        const bx = shaft.x + shaft.w * (0.18 + i * 0.22) + sway;
        const beamW = 22 + i % 2 * 14;
        const beamH = shaft.h * 0.58;
        this.depthGfx.fillStyle(8321535, 0.055 + 0.025 * Math.sin(this.elapsed * 1.4 + i));
        this.depthGfx.beginPath();
        this.depthGfx.moveTo(bx, shaft.y);
        this.depthGfx.lineTo(bx + beamW, shaft.y);
        this.depthGfx.lineTo(bx + beamW * 1.9 + 28, shaft.y + beamH);
        this.depthGfx.lineTo(bx + 18, shaft.y + beamH);
        this.depthGfx.closePath();
        this.depthGfx.fillPath();
      }
      const maxScale = Math.max(100, this.vis.maxScaleDepthM);
      for (const lbl of this.depthLabels) {
        const d = lbl.getData("depthM");
        if (isTitle || d > maxScale) {
          lbl.setVisible(false);
          continue;
        }
        const y = this.depthToY(d, shaft);
        this.depthGfx.lineStyle(1, 6477552, d === 0 ? 0.45 : 0.2);
        this.depthGfx.beginPath();
        this.depthGfx.moveTo(shaft.x + 8, y);
        this.depthGfx.lineTo(shaft.x + shaft.w - 8, y);
        this.depthGfx.strokePath();
        lbl.setVisible(true);
        lbl.setPosition(shaft.x + 10, y - 9);
      }
      const targetY = this.depthToY(this.vis.targetDepthM, shaft);
      const beaconX = isTitle ? W * 0.8 : shaft.x + shaft.w * 0.54;
      const beaconY = isTitle ? H * 0.68 : targetY;
      if (!isTitle) {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
        this.depthGfx.fillStyle(16762967, 0.08 + pulse * 0.06);
        this.depthGfx.fillRect(shaft.x, targetY - 12, shaft.w, 24);
        this.depthGfx.lineStyle(2, 16765286, 0.72 + pulse * 0.25);
        this.depthGfx.beginPath();
        this.depthGfx.moveTo(shaft.x + 6, targetY);
        this.depthGfx.lineTo(shaft.x + shaft.w - 6, targetY);
        this.depthGfx.strokePath();
        this.targetLabel.setVisible(true).setText(`TARGET ${this.vis.targetDepthM}m \xB7 ${(1 + this.vis.targetDepthM / 10).toFixed(1)} atm`).setPosition(shaft.x + shaft.w - 10, targetY - 16);
      } else {
        this.targetLabel.setVisible(false);
      }
      const beaconScale = import_phaser.default.Math.Clamp((isTitle ? H * 0.14 : shaft.w * 0.16) / 256, 0.16, 0.42);
      const bobBeacon = Math.sin(this.elapsed * 2.1) * 3;
      this.beaconSprite.setPosition(beaconX, beaconY + bobBeacon).setScale(beaconScale).setVisible(true);
      const diverX = isTitle ? W * 0.2 : shaft.x + shaft.w * 0.52;
      const diverBaseY = isTitle ? H * 0.46 : this.depthToY(this.vis.diverDepthM, shaft);
      const bobDiver = Math.sin(this.elapsed * 2.8) * (this.vis.phase === "blending" ? 4 : 2);
      const diverScale = import_phaser.default.Math.Clamp((isTitle ? H * 0.24 : Math.min(shaft.w * 0.28, shaft.h * 0.19)) / 512, 0.13, 0.34);
      if (!isTitle) {
        const surfaceY = this.depthToY(0, shaft);
        this.depthGfx.lineStyle(2, 16768875, 0.55);
        this.depthGfx.beginPath();
        this.depthGfx.moveTo(diverX - 8, surfaceY - 16);
        this.depthGfx.lineTo(diverX - 6, diverBaseY + bobDiver - 12);
        this.depthGfx.strokePath();
      }
      this.diverSprite.setPosition(diverX, diverBaseY + bobDiver).setScale(diverScale).setRotation(
        this.vis.phase === "descending" ? 0.14 : this.vis.phase === "ascending" || this.vis.phase === "aborting" ? -0.14 : Math.sin(this.elapsed * 1.6) * 0.05
      );
      if (this.vis.aborting || this.redFlashAlpha > 0.15) {
        this.diverSprite.setTint(16739201);
      } else if (this.vis.hybridBoost && this.vis.phase === "descending") {
        this.diverSprite.setTint(16769154);
      } else {
        this.diverSprite.clearTint();
      }
      if (!isTitle) {
        this.diverBadge.setVisible(true).setText(`${this.vis.diverDepthM.toFixed(1)}m`).setPosition(diverX, diverBaseY + bobDiver - diverScale * 210);
      } else {
        this.diverBadge.setVisible(false);
      }
      for (const r of this.rings) {
        this.fxGfx.lineStyle(2.5, r.color, r.alpha);
        this.fxGfx.strokeCircle(r.x, r.y, r.radius);
      }
      for (const b of this.bubbles) {
        this.fxGfx.fillStyle(b.color, b.alpha * 0.45);
        this.fxGfx.fillCircle(b.x, b.y, b.r);
        this.fxGfx.lineStyle(1, 16777215, b.alpha * 0.75);
        this.fxGfx.strokeCircle(b.x, b.y, b.r);
      }
      if (!isTitle && this.redFlashAlpha > 0.01) {
        this.fxGfx.fillStyle(16722509, this.redFlashAlpha * 0.35);
        this.fxGfx.fillRect(shaft.x, shaft.y, shaft.w, shaft.h);
      }
      if (isTitle) {
        const tankOrder = ["o2", "n2", "he"];
        const baseScale = import_phaser.default.Math.Clamp(H * 0.24 / 512, 0.16, 0.36);
        tankOrder.forEach((gas, idx) => {
          const sprite = this.tankSprites[gas];
          const tx = W * 0.14 + idx * (W * 0.055);
          const ty = H * 0.78 + Math.sin(this.elapsed * 1.8 + idx) * 4;
          sprite.setVisible(true).setPosition(tx, ty).setScale(baseScale);
        });
      } else {
        ["o2", "n2", "he"].forEach((gas) => {
          this.tankSprites[gas].setVisible(false);
        });
      }
      for (const s of this.steam) {
        this.tankGfx.fillStyle(s.color, s.alpha * 0.65);
        this.tankGfx.fillCircle(s.x, s.y, s.r);
      }
    }
  };

  // src/ui.ts
  var UIController = class {
    actions;
    titleOverlay;
    hudRoot;
    modalOverlay;
    // Top telemetry
    elMissionTitle;
    elTargetDepth;
    elLives;
    elScore;
    elHighScore;
    btnMute;
    // Dalton readout
    elEquation;
    elMixName;
    elMissionBrief;
    // Gas controls
    gasEls;
    // Presets & valves
    presetBtns = [];
    btnBoost;
    btnPurge;
    btnSend;
    elSafetyBanner;
    // Modal elements
    modalTitle;
    modalSubtitle;
    modalBody;
    modalStars;
    modalPrimaryBtn;
    modalSecondaryBtn;
    constructor(actions) {
      this.actions = actions;
      this.titleOverlay = this.req("title-overlay");
      this.hudRoot = this.req("hud-root");
      this.modalOverlay = this.req("modal-overlay");
      this.elMissionTitle = this.req("hud-mission-title");
      this.elTargetDepth = this.req("hud-target-depth");
      this.elLives = this.req("hud-lives");
      this.elScore = this.req("hud-score");
      this.elHighScore = this.req("hud-highscore");
      this.btnMute = this.req("btn-mute");
      this.elEquation = this.req("dalton-equation");
      this.elMixName = this.req("mix-classification");
      this.elMissionBrief = this.req("mission-brief");
      this.gasEls = {
        o2: this.bindGasCard("o2"),
        n2: this.bindGasCard("n2"),
        he: this.bindGasCard("he")
      };
      const presetRow = this.req("preset-row");
      presetRow.innerHTML = "";
      for (const p of GAS_PRESETS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset-btn";
        btn.innerHTML = `<span class="preset-name">${p.label}</span><span class="preset-sub">${p.shortDesc}</span>`;
        btn.addEventListener("click", () => this.actions.onPresetSelect({ ...p.mix }));
        presetRow.appendChild(btn);
        this.presetBtns.push({ btn, mix: p.mix });
      }
      this.btnBoost = this.req("btn-boost");
      this.btnPurge = this.req("btn-purge");
      this.btnSend = this.req("btn-send");
      this.elSafetyBanner = this.req("safety-banner");
      this.modalTitle = this.req("modal-title");
      this.modalSubtitle = this.req("modal-subtitle");
      this.modalBody = this.req("modal-body");
      this.modalStars = this.req("modal-stars");
      this.modalPrimaryBtn = this.req("modal-primary-btn");
      this.modalSecondaryBtn = this.req("modal-secondary-btn");
      this.req("btn-start").addEventListener("click", () => this.actions.onStartGame());
      this.btnBoost.addEventListener("click", () => this.actions.onToggleBoost());
      this.btnPurge.addEventListener("click", () => this.actions.onPurge());
      this.btnSend.addEventListener("click", () => this.actions.onSendDiver());
      this.btnMute.addEventListener("click", () => this.actions.onToggleMute());
      this.modalPrimaryBtn.addEventListener("click", () => this.actions.onNextOrRetry());
      this.modalSecondaryBtn.addEventListener("click", () => this.actions.onRestartRun());
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    bindGasCard(gas) {
      const card = this.req(`card-${gas}`);
      const pct = this.req(`pct-${gas}`);
      const frac = this.req(`frac-${gas}`);
      const pp = this.req(`pp-${gas}`);
      const barFill = this.req(`bar-${gas}`);
      const vBarFill = this.req(`vbar-${gas}`);
      const safeRange = this.req(`range-${gas}`);
      const badge = this.req(`badge-${gas}`);
      const slider = this.req(`slider-${gas}`);
      const btnMinus = this.req(`minus-${gas}`);
      const btnPlus = this.req(`plus-${gas}`);
      slider.addEventListener("input", () => {
        this.actions.onGasChange(gas, Number(slider.value));
      });
      btnMinus.addEventListener("click", () => this.actions.onGasStep(gas, -1));
      btnPlus.addEventListener("click", () => this.actions.onGasStep(gas, 1));
      return { card, pct, frac, pp, barFill, vBarFill, safeRange, badge, slider, btnMinus, btnPlus };
    }
    setStartReady(ready) {
      const btn = this.req("btn-start");
      btn.disabled = !ready;
    }
    render(params) {
      const {
        screen,
        phase,
        mission,
        missionIndex,
        score,
        highScore,
        lives,
        mix,
        hybridBoost,
        assessment,
        muted,
        lastOutcome
      } = params;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudRoot.classList.toggle("hidden", screen === "title");
      const totalStr = missionIndex < 6 ? `${missionIndex + 1}/6` : `#${missionIndex + 1}`;
      this.elMissionTitle.textContent = `MISSION ${totalStr} \xB7 ${mission.name.toUpperCase()}`;
      this.elTargetDepth.textContent = `${mission.depthM}m \xB7 ${(1 + mission.depthM / 10).toFixed(1)} atm`;
      this.elLives.innerHTML = Array.from(
        { length: 3 },
        (_, i) => `<span class="life-pip ${i < lives ? "alive" : "lost"}">\u25CF</span>`
      ).join("");
      this.elScore.textContent = `${score}`;
      this.elHighScore.textContent = `BEST ${highScore}`;
      this.btnMute.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.btnMute.classList.toggle("muted", muted);
      const p = assessment.pressures;
      const boostTag = hybridBoost ? ` + 0.35 BOOST` : "";
      this.elEquation.innerHTML = `P<sub>total</sub> = 1 + ${mission.depthM}/10${boostTag} = <strong>${p.pTotal.toFixed(2)} atm</strong> &nbsp;|&nbsp; \u03A3X = <strong>${((mix.o2 + mix.n2 + mix.he) / 100).toFixed(2)}</strong>`;
      this.elMixName.textContent = assessment.mixLabel.toUpperCase();
      this.elMissionBrief.textContent = mission.brief;
      const controlsLocked = phase !== "blending" || screen !== "playing";
      const isPurging = phase === "purging";
      this.updateGasCard("o2", mix.o2, p.pO2, assessment.maxSafePo2, assessment.o2Status, controlsLocked, 2, isPurging, hybridBoost);
      this.updateGasCard("n2", mix.n2, p.pN2, assessment.maxSafePn2, assessment.n2Status, controlsLocked, 5.5, isPurging, false);
      this.updateGasCard("he", mix.he, p.pHe, 99, "safe", controlsLocked, 10, isPurging, false);
      for (const item of this.presetBtns) {
        const active = item.mix.o2 === mix.o2 && item.mix.n2 === mix.n2 && item.mix.he === mix.he;
        item.btn.classList.toggle("active", active);
        item.btn.disabled = controlsLocked;
      }
      this.btnBoost.disabled = controlsLocked;
      this.btnBoost.classList.toggle("armed", hybridBoost);
      this.btnBoost.innerHTML = hybridBoost ? `<span class="valve-title">HYBRID BOOST: ARMED</span><span class="valve-sub">1.8\xD7 SPD \xB7 +50% \xB7 O\u2082\u22641.2</span>` : `<span class="valve-title">HYBRID BOOST: OFF</span><span class="valve-sub">RISK +0.35 atm \xB7 BONUS PTS</span>`;
      this.btnPurge.disabled = controlsLocked;
      if (phase === "purging") {
        this.elSafetyBanner.className = "safety-banner purging";
        this.elSafetyBanner.textContent = "VENTING MANIFOLD... RESETTING TO CLEAN AIR (-50 PTS)";
      } else if (assessment.isSafe) {
        this.elSafetyBanner.className = "safety-banner safe";
        this.elSafetyBanner.textContent = hybridBoost ? `BOOSTED MIX SAFE FOR ${mission.depthM}m \u2014 READY FOR FAST DESCENT` : `MIX SAFE FOR ${mission.depthM}m (${assessment.mixLabel.toUpperCase()}) \u2014 READY TO DESCEND`;
      } else {
        this.elSafetyBanner.className = "safety-banner danger";
        this.elSafetyBanner.textContent = `UNSAFE: ${assessment.warnings.join(" \xB7 ")}`;
      }
      this.btnSend.disabled = controlsLocked;
      this.btnSend.classList.toggle("danger-cta", !assessment.isSafe && phase === "blending");
      if (phase === "descending") {
        this.btnSend.textContent = "DESCENDING...";
      } else if (phase === "rescuing") {
        this.btnSend.textContent = "RESCUING BEACON...";
      } else if (phase === "ascending") {
        this.btnSend.textContent = "ASCENDING...";
      } else if (phase === "aborting") {
        this.btnSend.textContent = "EMERGENCY ABORT!";
      } else if (phase === "purging") {
        this.btnSend.textContent = "PURGING...";
      } else {
        this.btnSend.textContent = assessment.isSafe ? "SEND DIVER" : "SEND DIVER (UNSAFE!)";
      }
      if (screen === "gameover") {
        this.modalOverlay.classList.remove("hidden");
        this.modalOverlay.className = "modal-overlay fail";
        this.modalTitle.textContent = "RESCUE MISSION FAILED";
        this.modalSubtitle.textContent = `Final Score: ${score} pts \xB7 High Score: ${highScore} pts`;
        this.modalStars.textContent = "";
        this.modalBody.textContent = lastOutcome ? `${lastOutcome.diagnosis} All 3 dive attempts were exhausted. Adjust mole fractions so P_O2 stays 0.21\u20131.40 atm and P_N2 \u2264 3.20 atm.` : "All 3 dive attempts were exhausted.";
        this.modalPrimaryBtn.textContent = "PLAY AGAIN";
        this.modalPrimaryBtn.onclick = () => this.actions.onRestartRun();
        this.modalSecondaryBtn.classList.add("hidden");
      } else if (screen === "victory") {
        this.modalOverlay.classList.remove("hidden");
        this.modalOverlay.className = "modal-overlay success";
        this.modalTitle.textContent = "ALL 6 RESCUES COMPLETE!";
        this.modalSubtitle.textContent = `Master Gas Blender \xB7 Score: ${score} pts`;
        this.modalStars.textContent = "\u2605 \u2605 \u2605";
        this.modalBody.textContent = "You mastered Dalton\u2019s Law across every ocean depth band from 15m to 100m. Continue into Endless Deep Rescue or start a fresh run!";
        this.modalPrimaryBtn.textContent = "ENDLESS DEEP RESCUE";
        this.modalPrimaryBtn.onclick = () => this.actions.onContinueEndless();
        this.modalSecondaryBtn.textContent = "PLAY AGAIN";
        this.modalSecondaryBtn.classList.remove("hidden");
        this.modalSecondaryBtn.onclick = () => this.actions.onRestartRun();
      } else if (phase === "result" && lastOutcome) {
        this.modalOverlay.classList.remove("hidden");
        this.modalOverlay.className = `modal-overlay ${lastOutcome.success ? "success" : "fail"}`;
        if (lastOutcome.success) {
          this.modalTitle.textContent = `RESCUE COMPLETE \xB7 ${lastOutcome.mission.depthM}m`;
          this.modalSubtitle.textContent = `+${lastOutcome.pointsEarned} PTS${lastOutcome.hybridBoost ? " (HYBRID BOOST BONUS!)" : ""}`;
          this.modalStars.textContent = "\u2605".repeat(lastOutcome.stars) + "\u2606".repeat(3 - lastOutcome.stars);
          const lp = lastOutcome.assessment.pressures;
          this.modalBody.textContent = `${lastOutcome.assessment.mixLabel} verified at ${lp.pTotal.toFixed(2)} atm: P_O2 = ${lp.pO2.toFixed(2)} atm, P_N2 = ${lp.pN2.toFixed(2)} atm, P_He = ${lp.pHe.toFixed(2)} atm.`;
          this.modalPrimaryBtn.textContent = "NEXT MISSION";
        } else {
          this.modalTitle.textContent = `DIVE ABORTED AT ${lastOutcome.abortDepthM ?? lastOutcome.mission.depthM}m`;
          this.modalSubtitle.textContent = `1 Attempt Lost \xB7 ${lives} Remaining`;
          this.modalStars.textContent = "\u26A0 UNSAFE GAS MIX";
          this.modalBody.textContent = lastOutcome.diagnosis;
          this.modalPrimaryBtn.textContent = "RE-BLEND TANK";
        }
        this.modalPrimaryBtn.onclick = () => this.actions.onNextOrRetry();
        this.modalSecondaryBtn.classList.add("hidden");
      } else {
        this.modalOverlay.classList.add("hidden");
      }
    }
    updateGasCard(gas, pctVal, ppVal, maxSafe, status, locked, barScaleMax, purging, boosted) {
      const el = this.gasEls[gas];
      const isDanger = status !== "safe";
      el.card.classList.toggle("danger", isDanger);
      el.card.classList.toggle("purging", purging);
      el.card.classList.toggle("boosted", boosted);
      el.pct.textContent = `${pctVal}%`;
      el.frac.textContent = `X = ${(pctVal / 100).toFixed(2)}`;
      el.pp.textContent = `${ppVal.toFixed(2)} atm`;
      const fillPct = Math.min(100, Math.max(0, ppVal / barScaleMax * 100));
      el.barFill.style.width = `${fillPct.toFixed(1)}%`;
      el.vBarFill.style.height = `${Math.max(4, pctVal)}%`;
      if (gas === "o2") {
        el.safeRange.textContent = `SAFE 0.21\u2013${maxSafe.toFixed(2)}`;
        el.badge.textContent = status === "hypoxia" ? "HYPOXIA!" : status === "toxicity" ? "O2 TOXIC!" : "SAFE";
      } else if (gas === "n2") {
        el.safeRange.textContent = `SAFE \u2264 ${maxSafe.toFixed(2)}`;
        el.badge.textContent = status === "narcosis" ? "NARCOSIS!" : "SAFE";
      } else {
        el.safeRange.textContent = "INERT DILUENT";
        el.badge.textContent = "INERT";
      }
      el.badge.className = `status-pill ${isDanger ? "danger" : "safe"}`;
      el.slider.value = String(pctVal);
      el.slider.disabled = locked;
      el.btnMinus.disabled = locked || pctVal <= 0;
      el.btnPlus.disabled = locked || pctVal >= 100;
    }
  };

  // src/main.ts
  var DepthGasBlenderApp = class {
    game;
    scene;
    ui;
    audio = new AudioManager(false);
    screen = "title";
    phase = "blending";
    missionIndex = 0;
    score = 0;
    highScore = 0;
    bestMission = 0;
    lives = 3;
    mix = { o2: 21, n2: 79, he: 0 };
    hybridBoost = false;
    diverDepthM = 0;
    phaseTimer = 0;
    abortTargetDepthM = null;
    pendingOutcome = null;
    lastOutcome = null;
    paused = false;
    wasSafe = true;
    gamepadCooldown = 0;
    async boot() {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const save = await loadSaveData();
      this.highScore = save.highScore;
      this.bestMission = save.bestMission;
      this.audio.setMuted(save.muted);
      this.ui = new UIController({
        onStartGame: () => this.startNewRun(),
        onGasChange: (gas, val) => this.adjustGas(gas, val),
        onGasStep: (gas, delta) => this.adjustGas(gas, this.mix[gas] + delta),
        onPresetSelect: (mix) => this.applyPreset(mix),
        onToggleBoost: () => this.toggleBoost(),
        onPurge: () => this.triggerPurge(),
        onSendDiver: () => this.sendDiver(),
        onNextOrRetry: () => this.handleModalPrimary(),
        onRestartRun: () => this.startNewRun(),
        onContinueEndless: () => this.continueEndless(),
        onToggleMute: () => this.toggleMute()
      });
      this.ui.setStartReady(false);
      this.scene = new DiveScene();
      this.scene.bindCallbacks(
        () => {
          this.ui.setStartReady(true);
          this.syncAll();
        },
        (dtSec) => this.step(dtSec)
      );
      const container = document.getElementById("game-container") ?? document.body;
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: container,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#031526",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          antialias: true
        },
        scene: [this.scene]
      });
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
      }
      this.bindInputs();
      this.registerWindowHandle();
      registerAutoSave(() => this.getSaveSnapshot());
      this.syncAll();
    }
    getSaveSnapshot() {
      return {
        highScore: Math.max(this.highScore, this.score),
        bestMission: Math.max(this.bestMission, this.missionIndex),
        muted: this.audio.isMuted()
      };
    }
    saveProgress() {
      const snap = this.getSaveSnapshot();
      this.highScore = snap.highScore;
      this.bestMission = snap.bestMission;
      persistSaveData(snap);
    }
    bindInputs() {
      const unlockOnce = () => this.audio.unlock();
      window.addEventListener("pointerdown", unlockOnce, { passive: true });
      window.addEventListener("keydown", (e) => {
        this.audio.unlock();
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        if (key === "m") {
          this.toggleMute();
          return;
        }
        if (this.screen === "title" && (key === "enter" || key === " ")) {
          e.preventDefault();
          this.startNewRun();
          return;
        }
        if (this.screen === "playing") {
          if (this.phase === "result" && (key === "enter" || key === " ")) {
            e.preventDefault();
            this.handleModalPrimary();
            return;
          }
          if (this.phase === "blending") {
            if (key === "enter" || key === " ") {
              e.preventDefault();
              this.sendDiver();
            } else if (key === "p") {
              this.triggerPurge();
            } else if (key === "b") {
              this.toggleBoost();
            } else if (key === "1") {
              this.applyPreset(GAS_PRESETS[0].mix);
            } else if (key === "2") {
              this.applyPreset(GAS_PRESETS[1].mix);
            } else if (key === "3") {
              this.applyPreset(GAS_PRESETS[2].mix);
            } else if (key === "4") {
              this.applyPreset(GAS_PRESETS[3].mix);
            }
          }
        } else if ((this.screen === "gameover" || this.screen === "victory") && (key === "enter" || key === " ")) {
          e.preventDefault();
          this.startNewRun();
        }
      });
    }
    pollGamepad(dtSec) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dtSec);
      if (this.gamepadCooldown > 0 || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      if (pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.audio.unlock();
        if (this.screen === "title" || this.screen === "gameover") {
          this.startNewRun();
        } else if (this.screen === "playing" && this.phase === "result") {
          this.handleModalPrimary();
        } else if (this.screen === "playing" && this.phase === "blending") {
          this.sendDiver();
        }
      } else if (this.screen === "playing" && this.phase === "blending") {
        if (pad.buttons[2]?.pressed) {
          this.gamepadCooldown = 0.35;
          this.toggleBoost();
        } else if (pad.buttons[1]?.pressed) {
          this.gamepadCooldown = 0.35;
          this.triggerPurge();
        }
      }
    }
    startNewRun() {
      this.audio.unlock();
      this.audio.play("valve_click", 0.7);
      this.screen = "playing";
      this.phase = "blending";
      this.missionIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.mix = { o2: 21, n2: 79, he: 0 };
      this.hybridBoost = false;
      this.diverDepthM = 0;
      this.lastOutcome = null;
      this.pendingOutcome = null;
      this.abortTargetDepthM = null;
      this.wasSafe = true;
      this.syncAll();
    }
    continueEndless() {
      this.audio.unlock();
      this.audio.play("valve_click", 0.7);
      this.screen = "playing";
      this.phase = "blending";
      this.missionIndex = MISSIONS.length;
      this.diverDepthM = 0;
      this.lastOutcome = null;
      this.hybridBoost = false;
      this.syncAll();
    }
    adjustGas(gas, targetPct) {
      if (this.screen !== "playing" || this.phase !== "blending") return;
      this.audio.unlock();
      const next = rebalanceMix(this.mix, gas, targetPct);
      if (next.o2 === this.mix.o2 && next.n2 === this.mix.n2 && next.he === this.mix.he) return;
      this.mix = next;
      this.scene.pulseTank(gas);
      this.audio.play("gas_hiss", 0.45, 75);
      this.checkSafetyTransitionAudio();
      this.syncAll();
    }
    applyPreset(preset) {
      if (this.screen !== "playing" || this.phase !== "blending") return;
      this.audio.unlock();
      this.mix = normalizeMix(preset.o2, preset.n2, preset.he);
      this.scene.pulseTank("o2");
      this.scene.pulseTank("n2");
      this.scene.pulseTank("he");
      this.audio.play("valve_click", 0.7);
      this.checkSafetyTransitionAudio();
      this.syncAll();
    }
    toggleBoost() {
      if (this.screen !== "playing" || this.phase !== "blending") return;
      this.audio.unlock();
      this.hybridBoost = !this.hybridBoost;
      this.audio.play(this.hybridBoost ? "boost_engage" : "valve_click", 0.65);
      this.checkSafetyTransitionAudio();
      this.syncAll();
    }
    triggerPurge() {
      if (this.screen !== "playing" || this.phase !== "blending") return;
      this.audio.unlock();
      this.phase = "purging";
      this.phaseTimer = 0.72;
      this.score = Math.max(0, this.score - PURGE_PENALTY);
      this.hybridBoost = false;
      this.mix = { o2: 21, n2: 79, he: 0 };
      this.audio.play("purge_whoosh", 0.8);
      this.scene.triggerPurgeVfx();
      this.syncAll();
    }
    checkSafetyTransitionAudio() {
      const mission = getMission(this.missionIndex);
      const evalNow = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);
      if (this.wasSafe && !evalNow.isSafe) {
        this.audio.play("alarm_beep", 0.5, 450);
      }
      this.wasSafe = evalNow.isSafe;
    }
    sendDiver() {
      if (this.screen !== "playing" || this.phase !== "blending") return;
      this.audio.unlock();
      const mission = getMission(this.missionIndex);
      const transientSpike = this.hybridBoost ? 0.05 : 0;
      const assessment = evaluateSafety(
        this.mix,
        mission.depthM,
        this.hybridBoost,
        mission.recommendedHeMax,
        transientSpike
      );
      const success = assessment.isSafe;
      const abortDepth = success ? null : computeAbortDepth(this.mix, mission.depthM, this.hybridBoost);
      const basePts = mission.baseReward + assessment.efficiencyStars * 50;
      const pointsEarned = success ? Math.round(basePts * (this.hybridBoost ? 1.5 : 1)) : 0;
      const diagnosis = success ? `Safe partial pressures maintained at ${mission.depthM}m.` : assessment.primaryFailure ?? "Unsafe breathing gas mixture detected.";
      this.pendingOutcome = {
        success,
        mission,
        mix: { ...this.mix },
        assessment,
        hybridBoost: this.hybridBoost,
        pointsEarned,
        stars: assessment.efficiencyStars,
        abortDepthM: abortDepth,
        diagnosis
      };
      this.abortTargetDepthM = abortDepth;
      this.diverDepthM = 0;
      this.phase = "descending";
      this.phaseTimer = 0;
      this.audio.play("dive_splash", 0.75);
      this.syncAll();
    }
    handleModalPrimary() {
      if (this.screen !== "playing" || this.phase !== "result" || !this.lastOutcome) return;
      this.audio.unlock();
      this.audio.play("valve_click", 0.65);
      if (this.lastOutcome.success) {
        this.missionIndex += 1;
        if (this.missionIndex === MISSIONS.length) {
          this.screen = "victory";
          this.phase = "blending";
          this.saveProgress();
          this.syncAll();
          return;
        }
        this.hybridBoost = false;
      }
      this.phase = "blending";
      this.diverDepthM = 0;
      this.lastOutcome = null;
      this.wasSafe = evaluateSafety(
        this.mix,
        getMission(this.missionIndex).depthM,
        this.hybridBoost
      ).isSafe;
      this.syncAll();
    }
    toggleMute() {
      this.audio.toggleMute();
      this.saveProgress();
      this.syncAll();
    }
    step(dtSec) {
      if (this.paused) return;
      this.pollGamepad(dtSec);
      if (this.screen !== "playing") return;
      const mission = getMission(this.missionIndex);
      const speedMult = this.hybridBoost ? 1.8 : 1;
      if (this.phase === "purging") {
        this.phaseTimer -= dtSec;
        if (this.phaseTimer <= 0) {
          this.phase = "blending";
          this.wasSafe = evaluateSafety(this.mix, mission.depthM, this.hybridBoost).isSafe;
          this.syncAll();
        }
        return;
      }
      if (this.phase === "descending") {
        const target = this.abortTargetDepthM ?? mission.depthM;
        const descentRate = Math.max(22, mission.depthM * 0.62) * speedMult;
        this.diverDepthM = Math.min(target, this.diverDepthM + descentRate * dtSec);
        if (this.diverDepthM >= target) {
          if (this.pendingOutcome && !this.pendingOutcome.success) {
            this.phase = "aborting";
            this.phaseTimer = 0.45;
            this.audio.play("fail_buzz", 0.72);
            this.scene.triggerAbortVfx();
          } else {
            this.phase = "rescuing";
            this.phaseTimer = 0.65;
            this.audio.play("rescue_chime", 0.78);
            this.scene.triggerRescueVfx();
          }
          this.syncAll();
        } else {
          this.syncSceneOnly();
        }
        return;
      }
      if (this.phase === "rescuing") {
        this.phaseTimer -= dtSec;
        if (this.phaseTimer <= 0) {
          this.phase = "ascending";
          this.syncAll();
        }
        return;
      }
      if (this.phase === "aborting") {
        this.phaseTimer -= dtSec;
        if (this.phaseTimer <= 0) {
          const ascentRate = Math.max(38, mission.depthM * 0.95);
          this.diverDepthM = Math.max(0, this.diverDepthM - ascentRate * dtSec);
          if (this.diverDepthM <= 0) {
            this.completeDiveOutcome();
          } else {
            this.syncSceneOnly();
          }
        }
        return;
      }
      if (this.phase === "ascending") {
        const ascentRate = Math.max(32, mission.depthM * 0.9) * speedMult;
        this.diverDepthM = Math.max(0, this.diverDepthM - ascentRate * dtSec);
        if (this.diverDepthM <= 0) {
          this.completeDiveOutcome();
        } else {
          this.syncSceneOnly();
        }
      }
    }
    completeDiveOutcome() {
      const outcome = this.pendingOutcome;
      this.pendingOutcome = null;
      this.abortTargetDepthM = null;
      if (!outcome) {
        this.phase = "blending";
        this.syncAll();
        return;
      }
      this.lastOutcome = outcome;
      if (outcome.success) {
        this.score += outcome.pointsEarned;
        this.highScore = Math.max(this.highScore, this.score);
        this.saveProgress();
        this.phase = "result";
      } else {
        this.lives = Math.max(0, this.lives - 1);
        if (this.lives <= 0) {
          this.screen = "gameover";
          this.phase = "blending";
          this.saveProgress();
        } else {
          this.phase = "result";
        }
      }
      this.syncAll();
    }
    syncSceneOnly() {
      const mission = getMission(this.missionIndex);
      const assessment = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);
      this.scene.syncVisualState({
        screen: this.screen,
        phase: this.phase,
        targetDepthM: mission.depthM,
        diverDepthM: this.diverDepthM,
        maxScaleDepthM: Math.max(100, mission.depthM + 15),
        mix: this.mix,
        hybridBoost: this.hybridBoost,
        isSafe: assessment.isSafe,
        aborting: this.phase === "aborting"
      });
    }
    syncAll() {
      const mission = getMission(this.missionIndex);
      const assessment = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);
      this.scene.syncVisualState({
        screen: this.screen,
        phase: this.phase,
        targetDepthM: mission.depthM,
        diverDepthM: this.diverDepthM,
        maxScaleDepthM: Math.max(100, mission.depthM + 15),
        mix: this.mix,
        hybridBoost: this.hybridBoost,
        isSafe: assessment.isSafe,
        aborting: this.phase === "aborting"
      });
      this.ui.render({
        screen: this.screen,
        phase: this.phase,
        mission,
        missionIndex: this.missionIndex,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        lives: this.lives,
        mix: this.mix,
        hybridBoost: this.hybridBoost,
        assessment,
        muted: this.audio.isMuted(),
        lastOutcome: this.lastOutcome
      });
    }
    buildStateSnapshot() {
      const mission = getMission(this.missionIndex);
      const assessment = evaluateSafety(this.mix, mission.depthM, this.hybridBoost, mission.recommendedHeMax);
      const pos = this.scene?.getDiverWorldPosition?.() ?? { x: 0, y: 0 };
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        lives: this.lives,
        missionIndex: this.missionIndex,
        missionDepthM: mission.depthM,
        diverDepthM: Number(this.diverDepthM.toFixed(2)),
        mix: { ...this.mix },
        hybridBoost: this.hybridBoost,
        isSafe: assessment.isSafe,
        pTotal: Number(assessment.pressures.pTotal.toFixed(2)),
        pO2: Number(assessment.pressures.pO2.toFixed(2)),
        pN2: Number(assessment.pressures.pN2.toFixed(2)),
        pHe: Number(assessment.pressures.pHe.toFixed(2)),
        player: { x: pos.x, y: pos.y, depthM: Number(this.diverDepthM.toFixed(2)) }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.buildStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
            self.scene?.advanceVisuals(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        setMix(o2, n2, he) {
          self.mix = normalizeMix(o2, n2, he);
          self.syncAll();
        },
        setHybridBoost(enabled) {
          self.hybridBoost = Boolean(enabled);
          self.syncAll();
        },
        triggerPurge() {
          self.triggerPurge();
        },
        sendDiver() {
          self.sendDiver();
        }
      };
    }
  };
  var app = new DepthGasBlenderApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW1wMG85Zy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2hlbWlzdHJ5LnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0RpdmVTY2VuZS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBjb21wdXRlQWJvcnREZXB0aCxcbiAgZXZhbHVhdGVTYWZldHksXG4gIEdBU19QUkVTRVRTLFxuICBnZXRNaXNzaW9uLFxuICBNSVNTSU9OUyxcbiAgbm9ybWFsaXplTWl4LFxuICBQVVJHRV9QRU5BTFRZLFxuICByZWJhbGFuY2VNaXgsXG59IGZyb20gJy4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBEaXZlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9EaXZlU2NlbmUnO1xuaW1wb3J0IHtcbiAgRGl2ZU91dGNvbWUsXG4gIERpdmVQaGFzZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEdhc0tleSxcbiAgR2FzTWl4LFxuICBTYXZlRGF0YSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcblxuY2xhc3MgRGVwdGhHYXNCbGVuZGVyQXBwIHtcbiAgcHJpdmF0ZSBnYW1lITogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmUhOiBEaXZlU2NlbmU7XG4gIHByaXZhdGUgdWkhOiBVSUNvbnRyb2xsZXI7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKGZhbHNlKTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IERpdmVQaGFzZSA9ICdibGVuZGluZyc7XG4gIHByaXZhdGUgbWlzc2lvbkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0TWlzc2lvbiA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIG1peDogR2FzTWl4ID0geyBvMjogMjEsIG4yOiA3OSwgaGU6IDAgfTtcbiAgcHJpdmF0ZSBoeWJyaWRCb29zdCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZGl2ZXJEZXB0aE0gPSAwO1xuICBwcml2YXRlIHBoYXNlVGltZXIgPSAwO1xuICBwcml2YXRlIGFib3J0VGFyZ2V0RGVwdGhNOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwZW5kaW5nT3V0Y29tZTogRGl2ZU91dGNvbWUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0T3V0Y29tZTogRGl2ZU91dGNvbWUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3YXNTYWZlID0gdHJ1ZTtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIHB1YmxpYyBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH1cblxuICAgIGNvbnN0IHNhdmUgPSBhd2FpdCBsb2FkU2F2ZURhdGEoKTtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IHNhdmUuaGlnaFNjb3JlO1xuICAgIHRoaXMuYmVzdE1pc3Npb24gPSBzYXZlLmJlc3RNaXNzaW9uO1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQoc2F2ZS5tdXRlZCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IFVJQ29udHJvbGxlcih7XG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydE5ld1J1bigpLFxuICAgICAgb25HYXNDaGFuZ2U6IChnYXMsIHZhbCkgPT4gdGhpcy5hZGp1c3RHYXMoZ2FzLCB2YWwpLFxuICAgICAgb25HYXNTdGVwOiAoZ2FzLCBkZWx0YSkgPT4gdGhpcy5hZGp1c3RHYXMoZ2FzLCB0aGlzLm1peFtnYXNdICsgZGVsdGEpLFxuICAgICAgb25QcmVzZXRTZWxlY3Q6IChtaXgpID0+IHRoaXMuYXBwbHlQcmVzZXQobWl4KSxcbiAgICAgIG9uVG9nZ2xlQm9vc3Q6ICgpID0+IHRoaXMudG9nZ2xlQm9vc3QoKSxcbiAgICAgIG9uUHVyZ2U6ICgpID0+IHRoaXMudHJpZ2dlclB1cmdlKCksXG4gICAgICBvblNlbmREaXZlcjogKCkgPT4gdGhpcy5zZW5kRGl2ZXIoKSxcbiAgICAgIG9uTmV4dE9yUmV0cnk6ICgpID0+IHRoaXMuaGFuZGxlTW9kYWxQcmltYXJ5KCksXG4gICAgICBvblJlc3RhcnRSdW46ICgpID0+IHRoaXMuc3RhcnROZXdSdW4oKSxcbiAgICAgIG9uQ29udGludWVFbmRsZXNzOiAoKSA9PiB0aGlzLmNvbnRpbnVlRW5kbGVzcygpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICB9KTtcbiAgICB0aGlzLnVpLnNldFN0YXJ0UmVhZHkoZmFsc2UpO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBEaXZlU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJpbmRDYWxsYmFja3MoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMudWkuc2V0U3RhcnRSZWFkeSh0cnVlKTtcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9LFxuICAgICAgKGR0U2VjKSA9PiB0aGlzLnN0ZXAoZHRTZWMpXG4gICAgKTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpID8/IGRvY3VtZW50LmJvZHk7XG4gICAgdGhpcy5nYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwMzE1MjYnLFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnNjZW5lXSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLnN0eWxlLnRvdWNoQWN0aW9uID0gJ25vbmUnO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4gZS5wcmV2ZW50RGVmYXVsdCgpKTtcbiAgICB9XG5cbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLmdldFNhdmVTbmFwc2hvdCgpKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2F2ZVNuYXBzaG90KCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0TWlzc2lvbjogTWF0aC5tYXgodGhpcy5iZXN0TWlzc2lvbiwgdGhpcy5taXNzaW9uSW5kZXgpLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNhdmVQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTYXZlU25hcHNob3QoKTtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IHNuYXAuaGlnaFNjb3JlO1xuICAgIHRoaXMuYmVzdE1pc3Npb24gPSBzbmFwLmJlc3RNaXNzaW9uO1xuICAgIHBlcnNpc3RTYXZlRGF0YShzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4gdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Jlc3VsdCcgJiYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVNb2RhbFByaW1hcnkoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdibGVuZGluZycpIHtcbiAgICAgICAgICBpZiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgICB0aGlzLnNlbmREaXZlcigpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAncCcpIHtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlclB1cmdlKCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdiJykge1xuICAgICAgICAgICAgdGhpcy50b2dnbGVCb29zdCgpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnMScpIHtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlQcmVzZXQoR0FTX1BSRVNFVFNbMF0ubWl4KTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJzInKSB7XG4gICAgICAgICAgICB0aGlzLmFwcGx5UHJlc2V0KEdBU19QUkVTRVRTWzFdLm1peCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICczJykge1xuICAgICAgICAgICAgdGhpcy5hcHBseVByZXNldChHQVNfUFJFU0VUU1syXS5taXgpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnNCcpIHtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlQcmVzZXQoR0FTX1BSRVNFVFNbM10ubWl4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpICYmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0U2VjKTtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPiAwIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdyZXN1bHQnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlTW9kYWxQcmltYXJ5KCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ2JsZW5kaW5nJykge1xuICAgICAgICB0aGlzLnNlbmREaXZlcigpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnYmxlbmRpbmcnKSB7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgICB0aGlzLnRvZ2dsZUJvb3N0KCk7XG4gICAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgICAgdGhpcy50cmlnZ2VyUHVyZ2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd2YWx2ZV9jbGljaycsIDAuNyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5waGFzZSA9ICdibGVuZGluZyc7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMubWl4ID0geyBvMjogMjEsIG4yOiA3OSwgaGU6IDAgfTtcbiAgICB0aGlzLmh5YnJpZEJvb3N0ID0gZmFsc2U7XG4gICAgdGhpcy5kaXZlckRlcHRoTSA9IDA7XG4gICAgdGhpcy5sYXN0T3V0Y29tZSA9IG51bGw7XG4gICAgdGhpcy5wZW5kaW5nT3V0Y29tZSA9IG51bGw7XG4gICAgdGhpcy5hYm9ydFRhcmdldERlcHRoTSA9IG51bGw7XG4gICAgdGhpcy53YXNTYWZlID0gdHJ1ZTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29udGludWVFbmRsZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd2YWx2ZV9jbGljaycsIDAuNyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5waGFzZSA9ICdibGVuZGluZyc7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSBNSVNTSU9OUy5sZW5ndGg7XG4gICAgdGhpcy5kaXZlckRlcHRoTSA9IDA7XG4gICAgdGhpcy5sYXN0T3V0Y29tZSA9IG51bGw7XG4gICAgdGhpcy5oeWJyaWRCb29zdCA9IGZhbHNlO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RHYXMoZ2FzOiBHYXNLZXksIHRhcmdldFBjdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2JsZW5kaW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9IHJlYmFsYW5jZU1peCh0aGlzLm1peCwgZ2FzLCB0YXJnZXRQY3QpO1xuICAgIGlmIChuZXh0Lm8yID09PSB0aGlzLm1peC5vMiAmJiBuZXh0Lm4yID09PSB0aGlzLm1peC5uMiAmJiBuZXh0LmhlID09PSB0aGlzLm1peC5oZSkgcmV0dXJuO1xuICAgIHRoaXMubWl4ID0gbmV4dDtcbiAgICB0aGlzLnNjZW5lLnB1bHNlVGFuayhnYXMpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnZ2FzX2hpc3MnLCAwLjQ1LCA3NSk7XG4gICAgdGhpcy5jaGVja1NhZmV0eVRyYW5zaXRpb25BdWRpbygpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVByZXNldChwcmVzZXQ6IEdhc01peCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdibGVuZGluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMubWl4ID0gbm9ybWFsaXplTWl4KHByZXNldC5vMiwgcHJlc2V0Lm4yLCBwcmVzZXQuaGUpO1xuICAgIHRoaXMuc2NlbmUucHVsc2VUYW5rKCdvMicpO1xuICAgIHRoaXMuc2NlbmUucHVsc2VUYW5rKCduMicpO1xuICAgIHRoaXMuc2NlbmUucHVsc2VUYW5rKCdoZScpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgndmFsdmVfY2xpY2snLCAwLjcpO1xuICAgIHRoaXMuY2hlY2tTYWZldHlUcmFuc2l0aW9uQXVkaW8oKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlQm9vc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2JsZW5kaW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5oeWJyaWRCb29zdCA9ICF0aGlzLmh5YnJpZEJvb3N0O1xuICAgIHRoaXMuYXVkaW8ucGxheSh0aGlzLmh5YnJpZEJvb3N0ID8gJ2Jvb3N0X2VuZ2FnZScgOiAndmFsdmVfY2xpY2snLCAwLjY1KTtcbiAgICB0aGlzLmNoZWNrU2FmZXR5VHJhbnNpdGlvbkF1ZGlvKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJQdXJnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnYmxlbmRpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnBoYXNlID0gJ3B1cmdpbmcnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDAuNzI7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSBQVVJHRV9QRU5BTFRZKTtcbiAgICB0aGlzLmh5YnJpZEJvb3N0ID0gZmFsc2U7XG4gICAgdGhpcy5taXggPSB7IG8yOiAyMSwgbjI6IDc5LCBoZTogMCB9O1xuICAgIHRoaXMuYXVkaW8ucGxheSgncHVyZ2Vfd2hvb3NoJywgMC44KTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJQdXJnZVZmeCgpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1NhZmV0eVRyYW5zaXRpb25BdWRpbygpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gZ2V0TWlzc2lvbih0aGlzLm1pc3Npb25JbmRleCk7XG4gICAgY29uc3QgZXZhbE5vdyA9IGV2YWx1YXRlU2FmZXR5KHRoaXMubWl4LCBtaXNzaW9uLmRlcHRoTSwgdGhpcy5oeWJyaWRCb29zdCwgbWlzc2lvbi5yZWNvbW1lbmRlZEhlTWF4KTtcbiAgICBpZiAodGhpcy53YXNTYWZlICYmICFldmFsTm93LmlzU2FmZSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdhbGFybV9iZWVwJywgMC41LCA0NTApO1xuICAgIH1cbiAgICB0aGlzLndhc1NhZmUgPSBldmFsTm93LmlzU2FmZTtcbiAgfVxuXG4gIHByaXZhdGUgc2VuZERpdmVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdibGVuZGluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuXG4gICAgY29uc3QgbWlzc2lvbiA9IGdldE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXgpO1xuICAgIC8vIFdoZW4gaHlicmlkIGJvb3N0IGlzIGFybWVkLCB0cmFuc2llbnQgKzAuMDYgYXRtIHNwaWtlIHRlc3RzIHNhZmV0eSBtYXJnaW5cbiAgICBjb25zdCB0cmFuc2llbnRTcGlrZSA9IHRoaXMuaHlicmlkQm9vc3QgPyAwLjA1IDogMDtcbiAgICBjb25zdCBhc3Nlc3NtZW50ID0gZXZhbHVhdGVTYWZldHkoXG4gICAgICB0aGlzLm1peCxcbiAgICAgIG1pc3Npb24uZGVwdGhNLFxuICAgICAgdGhpcy5oeWJyaWRCb29zdCxcbiAgICAgIG1pc3Npb24ucmVjb21tZW5kZWRIZU1heCxcbiAgICAgIHRyYW5zaWVudFNwaWtlXG4gICAgKTtcblxuICAgIGNvbnN0IHN1Y2Nlc3MgPSBhc3Nlc3NtZW50LmlzU2FmZTtcbiAgICBjb25zdCBhYm9ydERlcHRoID0gc3VjY2VzcyA/IG51bGwgOiBjb21wdXRlQWJvcnREZXB0aCh0aGlzLm1peCwgbWlzc2lvbi5kZXB0aE0sIHRoaXMuaHlicmlkQm9vc3QpO1xuXG4gICAgY29uc3QgYmFzZVB0cyA9IG1pc3Npb24uYmFzZVJld2FyZCArIGFzc2Vzc21lbnQuZWZmaWNpZW5jeVN0YXJzICogNTA7XG4gICAgY29uc3QgcG9pbnRzRWFybmVkID0gc3VjY2Vzc1xuICAgICAgPyBNYXRoLnJvdW5kKGJhc2VQdHMgKiAodGhpcy5oeWJyaWRCb29zdCA/IDEuNSA6IDEuMCkpXG4gICAgICA6IDA7XG5cbiAgICBjb25zdCBkaWFnbm9zaXMgPSBzdWNjZXNzXG4gICAgICA/IGBTYWZlIHBhcnRpYWwgcHJlc3N1cmVzIG1haW50YWluZWQgYXQgJHttaXNzaW9uLmRlcHRoTX1tLmBcbiAgICAgIDogYXNzZXNzbWVudC5wcmltYXJ5RmFpbHVyZSA/PyAnVW5zYWZlIGJyZWF0aGluZyBnYXMgbWl4dHVyZSBkZXRlY3RlZC4nO1xuXG4gICAgdGhpcy5wZW5kaW5nT3V0Y29tZSA9IHtcbiAgICAgIHN1Y2Nlc3MsXG4gICAgICBtaXNzaW9uLFxuICAgICAgbWl4OiB7IC4uLnRoaXMubWl4IH0sXG4gICAgICBhc3Nlc3NtZW50LFxuICAgICAgaHlicmlkQm9vc3Q6IHRoaXMuaHlicmlkQm9vc3QsXG4gICAgICBwb2ludHNFYXJuZWQsXG4gICAgICBzdGFyczogYXNzZXNzbWVudC5lZmZpY2llbmN5U3RhcnMsXG4gICAgICBhYm9ydERlcHRoTTogYWJvcnREZXB0aCxcbiAgICAgIGRpYWdub3NpcyxcbiAgICB9O1xuXG4gICAgdGhpcy5hYm9ydFRhcmdldERlcHRoTSA9IGFib3J0RGVwdGg7XG4gICAgdGhpcy5kaXZlckRlcHRoTSA9IDA7XG4gICAgdGhpcy5waGFzZSA9ICdkZXNjZW5kaW5nJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnZGl2ZV9zcGxhc2gnLCAwLjc1KTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTW9kYWxQcmltYXJ5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdyZXN1bHQnIHx8ICF0aGlzLmxhc3RPdXRjb21lKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3ZhbHZlX2NsaWNrJywgMC42NSk7XG5cbiAgICBpZiAodGhpcy5sYXN0T3V0Y29tZS5zdWNjZXNzKSB7XG4gICAgICB0aGlzLm1pc3Npb25JbmRleCArPSAxO1xuICAgICAgaWYgKHRoaXMubWlzc2lvbkluZGV4ID09PSBNSVNTSU9OUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnYmxlbmRpbmcnO1xuICAgICAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5oeWJyaWRCb29zdCA9IGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSAnYmxlbmRpbmcnO1xuICAgIHRoaXMuZGl2ZXJEZXB0aE0gPSAwO1xuICAgIHRoaXMubGFzdE91dGNvbWUgPSBudWxsO1xuICAgIHRoaXMud2FzU2FmZSA9IGV2YWx1YXRlU2FmZXR5KFxuICAgICAgdGhpcy5taXgsXG4gICAgICBnZXRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4KS5kZXB0aE0sXG4gICAgICB0aGlzLmh5YnJpZEJvb3N0XG4gICAgKS5pc1NhZmU7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcChkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdFNlYyk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgbWlzc2lvbiA9IGdldE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXgpO1xuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMuaHlicmlkQm9vc3QgPyAxLjggOiAxLjA7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3B1cmdpbmcnKSB7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgLT0gZHRTZWM7XG4gICAgICBpZiAodGhpcy5waGFzZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdibGVuZGluZyc7XG4gICAgICAgIHRoaXMud2FzU2FmZSA9IGV2YWx1YXRlU2FmZXR5KHRoaXMubWl4LCBtaXNzaW9uLmRlcHRoTSwgdGhpcy5oeWJyaWRCb29zdCkuaXNTYWZlO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2Rlc2NlbmRpbmcnKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmFib3J0VGFyZ2V0RGVwdGhNID8/IG1pc3Npb24uZGVwdGhNO1xuICAgICAgY29uc3QgZGVzY2VudFJhdGUgPSBNYXRoLm1heCgyMiwgbWlzc2lvbi5kZXB0aE0gKiAwLjYyKSAqIHNwZWVkTXVsdDtcbiAgICAgIHRoaXMuZGl2ZXJEZXB0aE0gPSBNYXRoLm1pbih0YXJnZXQsIHRoaXMuZGl2ZXJEZXB0aE0gKyBkZXNjZW50UmF0ZSAqIGR0U2VjKTtcblxuICAgICAgaWYgKHRoaXMuZGl2ZXJEZXB0aE0gPj0gdGFyZ2V0KSB7XG4gICAgICAgIGlmICh0aGlzLnBlbmRpbmdPdXRjb21lICYmICF0aGlzLnBlbmRpbmdPdXRjb21lLnN1Y2Nlc3MpIHtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ2Fib3J0aW5nJztcbiAgICAgICAgICB0aGlzLnBoYXNlVGltZXIgPSAwLjQ1O1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZmFpbF9idXp6JywgMC43Mik7XG4gICAgICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyQWJvcnRWZngoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ3Jlc2N1aW5nJztcbiAgICAgICAgICB0aGlzLnBoYXNlVGltZXIgPSAwLjY1O1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncmVzY3VlX2NoaW1lJywgMC43OCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyUmVzY3VlVmZ4KCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN5bmNTY2VuZU9ubHkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Jlc2N1aW5nJykge1xuICAgICAgdGhpcy5waGFzZVRpbWVyIC09IGR0U2VjO1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnYXNjZW5kaW5nJztcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdhYm9ydGluZycpIHtcbiAgICAgIHRoaXMucGhhc2VUaW1lciAtPSBkdFNlYztcbiAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPD0gMCkge1xuICAgICAgICBjb25zdCBhc2NlbnRSYXRlID0gTWF0aC5tYXgoMzgsIG1pc3Npb24uZGVwdGhNICogMC45NSk7XG4gICAgICAgIHRoaXMuZGl2ZXJEZXB0aE0gPSBNYXRoLm1heCgwLCB0aGlzLmRpdmVyRGVwdGhNIC0gYXNjZW50UmF0ZSAqIGR0U2VjKTtcbiAgICAgICAgaWYgKHRoaXMuZGl2ZXJEZXB0aE0gPD0gMCkge1xuICAgICAgICAgIHRoaXMuY29tcGxldGVEaXZlT3V0Y29tZSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3luY1NjZW5lT25seSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdhc2NlbmRpbmcnKSB7XG4gICAgICBjb25zdCBhc2NlbnRSYXRlID0gTWF0aC5tYXgoMzIsIG1pc3Npb24uZGVwdGhNICogMC45KSAqIHNwZWVkTXVsdDtcbiAgICAgIHRoaXMuZGl2ZXJEZXB0aE0gPSBNYXRoLm1heCgwLCB0aGlzLmRpdmVyRGVwdGhNIC0gYXNjZW50UmF0ZSAqIGR0U2VjKTtcbiAgICAgIGlmICh0aGlzLmRpdmVyRGVwdGhNIDw9IDApIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZURpdmVPdXRjb21lKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN5bmNTY2VuZU9ubHkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlRGl2ZU91dGNvbWUoKTogdm9pZCB7XG4gICAgY29uc3Qgb3V0Y29tZSA9IHRoaXMucGVuZGluZ091dGNvbWU7XG4gICAgdGhpcy5wZW5kaW5nT3V0Y29tZSA9IG51bGw7XG4gICAgdGhpcy5hYm9ydFRhcmdldERlcHRoTSA9IG51bGw7XG4gICAgaWYgKCFvdXRjb21lKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ2JsZW5kaW5nJztcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMubGFzdE91dGNvbWUgPSBvdXRjb21lO1xuICAgIGlmIChvdXRjb21lLnN1Y2Nlc3MpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gb3V0Y29tZS5wb2ludHNFYXJuZWQ7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuc2F2ZVByb2dyZXNzKCk7XG4gICAgICB0aGlzLnBoYXNlID0gJ3Jlc3VsdCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy5waGFzZSA9ICdibGVuZGluZyc7XG4gICAgICAgIHRoaXMuc2F2ZVByb2dyZXNzKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3Jlc3VsdCc7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2NlbmVPbmx5KCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSBnZXRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4KTtcbiAgICBjb25zdCBhc3Nlc3NtZW50ID0gZXZhbHVhdGVTYWZldHkodGhpcy5taXgsIG1pc3Npb24uZGVwdGhNLCB0aGlzLmh5YnJpZEJvb3N0LCBtaXNzaW9uLnJlY29tbWVuZGVkSGVNYXgpO1xuICAgIHRoaXMuc2NlbmUuc3luY1Zpc3VhbFN0YXRlKHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHRhcmdldERlcHRoTTogbWlzc2lvbi5kZXB0aE0sXG4gICAgICBkaXZlckRlcHRoTTogdGhpcy5kaXZlckRlcHRoTSxcbiAgICAgIG1heFNjYWxlRGVwdGhNOiBNYXRoLm1heCgxMDAsIG1pc3Npb24uZGVwdGhNICsgMTUpLFxuICAgICAgbWl4OiB0aGlzLm1peCxcbiAgICAgIGh5YnJpZEJvb3N0OiB0aGlzLmh5YnJpZEJvb3N0LFxuICAgICAgaXNTYWZlOiBhc3Nlc3NtZW50LmlzU2FmZSxcbiAgICAgIGFib3J0aW5nOiB0aGlzLnBoYXNlID09PSAnYWJvcnRpbmcnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSBnZXRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4KTtcbiAgICBjb25zdCBhc3Nlc3NtZW50ID0gZXZhbHVhdGVTYWZldHkodGhpcy5taXgsIG1pc3Npb24uZGVwdGhNLCB0aGlzLmh5YnJpZEJvb3N0LCBtaXNzaW9uLnJlY29tbWVuZGVkSGVNYXgpO1xuXG4gICAgdGhpcy5zY2VuZS5zeW5jVmlzdWFsU3RhdGUoe1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgdGFyZ2V0RGVwdGhNOiBtaXNzaW9uLmRlcHRoTSxcbiAgICAgIGRpdmVyRGVwdGhNOiB0aGlzLmRpdmVyRGVwdGhNLFxuICAgICAgbWF4U2NhbGVEZXB0aE06IE1hdGgubWF4KDEwMCwgbWlzc2lvbi5kZXB0aE0gKyAxNSksXG4gICAgICBtaXg6IHRoaXMubWl4LFxuICAgICAgaHlicmlkQm9vc3Q6IHRoaXMuaHlicmlkQm9vc3QsXG4gICAgICBpc1NhZmU6IGFzc2Vzc21lbnQuaXNTYWZlLFxuICAgICAgYWJvcnRpbmc6IHRoaXMucGhhc2UgPT09ICdhYm9ydGluZycsXG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLnJlbmRlcih7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBtaXNzaW9uLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1peDogdGhpcy5taXgsXG4gICAgICBoeWJyaWRCb29zdDogdGhpcy5oeWJyaWRCb29zdCxcbiAgICAgIGFzc2Vzc21lbnQsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICBsYXN0T3V0Y29tZTogdGhpcy5sYXN0T3V0Y29tZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBtaXNzaW9uID0gZ2V0TWlzc2lvbih0aGlzLm1pc3Npb25JbmRleCk7XG4gICAgY29uc3QgYXNzZXNzbWVudCA9IGV2YWx1YXRlU2FmZXR5KHRoaXMubWl4LCBtaXNzaW9uLmRlcHRoTSwgdGhpcy5oeWJyaWRCb29zdCwgbWlzc2lvbi5yZWNvbW1lbmRlZEhlTWF4KTtcbiAgICBjb25zdCBwb3MgPSB0aGlzLnNjZW5lPy5nZXREaXZlcldvcmxkUG9zaXRpb24/LigpID8/IHsgeDogMCwgeTogMCB9O1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtaXNzaW9uSW5kZXg6IHRoaXMubWlzc2lvbkluZGV4LFxuICAgICAgbWlzc2lvbkRlcHRoTTogbWlzc2lvbi5kZXB0aE0sXG4gICAgICBkaXZlckRlcHRoTTogTnVtYmVyKHRoaXMuZGl2ZXJEZXB0aE0udG9GaXhlZCgyKSksXG4gICAgICBtaXg6IHsgLi4udGhpcy5taXggfSxcbiAgICAgIGh5YnJpZEJvb3N0OiB0aGlzLmh5YnJpZEJvb3N0LFxuICAgICAgaXNTYWZlOiBhc3Nlc3NtZW50LmlzU2FmZSxcbiAgICAgIHBUb3RhbDogTnVtYmVyKGFzc2Vzc21lbnQucHJlc3N1cmVzLnBUb3RhbC50b0ZpeGVkKDIpKSxcbiAgICAgIHBPMjogTnVtYmVyKGFzc2Vzc21lbnQucHJlc3N1cmVzLnBPMi50b0ZpeGVkKDIpKSxcbiAgICAgIHBOMjogTnVtYmVyKGFzc2Vzc21lbnQucHJlc3N1cmVzLnBOMi50b0ZpeGVkKDIpKSxcbiAgICAgIHBIZTogTnVtYmVyKGFzc2Vzc21lbnQucHJlc3N1cmVzLnBIZS50b0ZpeGVkKDIpKSxcbiAgICAgIHBsYXllcjogeyB4OiBwb3MueCwgeTogcG9zLnksIGRlcHRoTTogTnVtYmVyKHRoaXMuZGl2ZXJEZXB0aE0udG9GaXhlZCgyKSkgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYnVpbGRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoZHQpO1xuICAgICAgICAgIHNlbGYuc2NlbmU/LmFkdmFuY2VWaXN1YWxzKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNldE1peChvMjogbnVtYmVyLCBuMjogbnVtYmVyLCBoZTogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYubWl4ID0gbm9ybWFsaXplTWl4KG8yLCBuMiwgaGUpO1xuICAgICAgICBzZWxmLnN5bmNBbGwoKTtcbiAgICAgIH0sXG4gICAgICBzZXRIeWJyaWRCb29zdChlbmFibGVkOiBib29sZWFuKSB7XG4gICAgICAgIHNlbGYuaHlicmlkQm9vc3QgPSBCb29sZWFuKGVuYWJsZWQpO1xuICAgICAgICBzZWxmLnN5bmNBbGwoKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyUHVyZ2UoKSB7XG4gICAgICAgIHNlbGYudHJpZ2dlclB1cmdlKCk7XG4gICAgICB9LFxuICAgICAgc2VuZERpdmVyKCkge1xuICAgICAgICBzZWxmLnNlbmREaXZlcigpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBEZXB0aEdhc0JsZW5kZXJBcHAoKTtcbnZvaWQgYXBwLmJvb3QoKTtcbiIsICJleHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAndmFsdmVfY2xpY2snXG4gIHwgJ2dhc19oaXNzJ1xuICB8ICdhbGFybV9iZWVwJ1xuICB8ICdwdXJnZV93aG9vc2gnXG4gIHwgJ2RpdmVfc3BsYXNoJ1xuICB8ICdyZXNjdWVfY2hpbWUnXG4gIHwgJ2Jvb3N0X2VuZ2FnZSdcbiAgfCAnZmFpbF9idXp6JztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8U2Z4TmFtZSwgc3RyaW5nPiA9IHtcbiAgdmFsdmVfY2xpY2s6ICdhc3NldHMvYXVkaW8vdmFsdmVfY2xpY2sud2F2JyxcbiAgZ2FzX2hpc3M6ICdhc3NldHMvYXVkaW8vZ2FzX2hpc3Mud2F2JyxcbiAgYWxhcm1fYmVlcDogJ2Fzc2V0cy9hdWRpby9hbGFybV9iZWVwLndhdicsXG4gIHB1cmdlX3dob29zaDogJ2Fzc2V0cy9hdWRpby9wdXJnZV93aG9vc2gud2F2JyxcbiAgZGl2ZV9zcGxhc2g6ICdhc3NldHMvYXVkaW8vZGl2ZV9zcGxhc2gud2F2JyxcbiAgcmVzY3VlX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3Jlc2N1ZV9jaGltZS53YXYnLFxuICBib29zdF9lbmdhZ2U6ICdhc3NldHMvYXVkaW8vYm9vc3RfZW5nYWdlLndhdicsXG4gIGZhaWxfYnV6ejogJ2Fzc2V0cy9hdWRpby9mYWlsX2J1enoud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4TmFtZSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBsYXllZCA9IG5ldyBNYXA8U2Z4TmFtZSwgbnVtYmVyPigpO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5iZ21FbCkge1xuICAgICAgY29uc3QgZWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9uYXV0aWNhbF9iZ20ubXAzJyk7XG4gICAgICBlbC5sb29wID0gdHJ1ZTtcbiAgICAgIGVsLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogMC4yODtcbiAgICAgIHRoaXMuYmdtRWwgPSBlbDtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwpIHtcbiAgICAgICAgdm9pZCB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwcmVsb2FkU2Z4KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX1BBVEhTKSBhcyBbU2Z4TmFtZSwgc3RyaW5nXVtdO1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgZW50cmllcy5tYXAoYXN5bmMgKFtuYW1lLCB1cmxdKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzcCA9IGF3YWl0IGZldGNoKHVybCk7XG4gICAgICAgICAgaWYgKCFyZXNwLm9rKSByZXR1cm47XG4gICAgICAgICAgY29uc3QgYXJyID0gYXdhaXQgcmVzcC5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChuYW1lLCBkZWNvZGVkKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gaWdub3JlIGRlY29kZSBlcnJvciBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IG11dGVkID8gMCA6IDAuMjg7XG4gICAgICBpZiAobXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgdm9sdW1lID0gMC42NSwgbWluSW50ZXJ2YWxNcyA9IDApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobWluSW50ZXJ2YWxNcyA+IDApIHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RQbGF5ZWQuZ2V0KG5hbWUpID8/IDA7XG4gICAgICBpZiAobm93IC0gcHJldiA8IG1pbkludGVydmFsTXMpIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5sYXN0UGxheWVkLnNldChuYW1lLCBub3cpO1xuXG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChuYW1lKTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KDApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgRGl2ZU1pc3Npb24sXG4gIEdhc0tleSxcbiAgR2FzTWl4LFxuICBHYXNTdGF0dXMsXG4gIFBhcnRpYWxQcmVzc3VyZXMsXG4gIFNhZmV0eUFzc2Vzc21lbnQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUlOX1NBRkVfUE8yID0gMC4yMTtcbmV4cG9ydCBjb25zdCBTRVZFUkVfSFlQT1hJQV9QTzIgPSAwLjE2O1xuZXhwb3J0IGNvbnN0IFNUQU5EQVJEX01BWF9QTzIgPSAxLjQwO1xuZXhwb3J0IGNvbnN0IEJPT1NUX01BWF9QTzIgPSAxLjIwO1xuZXhwb3J0IGNvbnN0IE1BWF9TQUZFX1BOMiA9IDMuMjA7XG5leHBvcnQgY29uc3QgQk9PU1RfUFJFU1NVUkVfU1VSR0UgPSAwLjM1O1xuZXhwb3J0IGNvbnN0IFBVUkdFX1BFTkFMVFkgPSA1MDtcblxuZXhwb3J0IGludGVyZmFjZSBHYXNQcmVzZXQge1xuICBpZDogc3RyaW5nO1xuICBsYWJlbDogc3RyaW5nO1xuICBzaG9ydERlc2M6IHN0cmluZztcbiAgbWl4OiBHYXNNaXg7XG59XG5cbmV4cG9ydCBjb25zdCBHQVNfUFJFU0VUUzogR2FzUHJlc2V0W10gPSBbXG4gIHsgaWQ6ICdhaXInLCBsYWJlbDogJ0FJUicsIHNob3J0RGVzYzogJzIxLzc5LzAnLCBtaXg6IHsgbzI6IDIxLCBuMjogNzksIGhlOiAwIH0gfSxcbiAgeyBpZDogJ25pdHJveCcsIGxhYmVsOiAnTklUUk9YIDMyJywgc2hvcnREZXNjOiAnMzIvNjgvMCcsIG1peDogeyBvMjogMzIsIG4yOiA2OCwgaGU6IDAgfSB9LFxuICB7IGlkOiAndHJpbWl4JywgbGFiZWw6ICdUUklNSVgnLCBzaG9ydERlc2M6ICcxOC8zMi81MCcsIG1peDogeyBvMjogMTgsIG4yOiAzMiwgaGU6IDUwIH0gfSxcbiAgeyBpZDogJ2hlbGlveCcsIGxhYmVsOiAnSEVMSU9YIDE1Jywgc2hvcnREZXNjOiAnMTUvMC84NScsIG1peDogeyBvMjogMTUsIG4yOiAwLCBoZTogODUgfSB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBEaXZlTWlzc2lvbltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1JlZWYgQmVhY29uJyxcbiAgICBkZXB0aE06IDE1LFxuICAgIHpvbmVOYW1lOiAnU3VubGl0IFNoYWxsb3dzJyxcbiAgICBicmllZjogJ1N0YW5kYXJkIEFpciBvciBOaXRyb3ggMzIga2VlcHMgUF9PMiBpbiB0aGUgc2FmZSB6b25lLicsXG4gICAgcmVjb21tZW5kZWRIZU1heDogMTUsXG4gICAgYmFzZVJld2FyZDogMjAwLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ0tlbHAgVHJlbmNoJyxcbiAgICBkZXB0aE06IDMwLFxuICAgIHpvbmVOYW1lOiAnVHdpbGlnaHQgU2hlbGYnLFxuICAgIGJyaWVmOiAnNC4wIGF0bSBhbWJpZW50IHByZXNzdXJlLiBXYXRjaCBQX04yIG5lYXIgdGhlIDMuMjAgYXRtIG5hcmNvc2lzIGxpbWl0LicsXG4gICAgcmVjb21tZW5kZWRIZU1heDogMzUsXG4gICAgYmFzZVJld2FyZDogMzAwLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ1N1bmtlbiBIdWxsJyxcbiAgICBkZXB0aE06IDQ1LFxuICAgIHpvbmVOYW1lOiAnTWVzb3BlbGFnaWMgRHJvcCcsXG4gICAgYnJpZWY6ICc1LjUgYXRtIHByZXNzdXJlISBSZXBsYWNlIGV4Y2VzcyBOMiB3aXRoIGluZXJ0IEhlbGl1bSB0byBhdm9pZCBuYXJjb3Npcy4nLFxuICAgIHJlY29tbWVuZGVkSGVNYXg6IDYwLFxuICAgIGJhc2VSZXdhcmQ6IDQwMCxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdUaGVybWFsIFZlbnQnLFxuICAgIGRlcHRoTTogNjAsXG4gICAgem9uZU5hbWU6ICdNaWRuaWdodCBSaWRnZScsXG4gICAgYnJpZWY6ICc3LjAgYXRtISBMb3dlciBPMiBiZWxvdyAyMCUgdG8gcHJldmVudCBveHlnZW4gdG94aWNpdHkgYW5kIHRyaW0gTjIuJyxcbiAgICByZWNvbW1lbmRlZEhlTWF4OiA3NSxcbiAgICBiYXNlUmV3YXJkOiA1MDAsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnQWJ5c3NhbCBDYWJsZScsXG4gICAgZGVwdGhNOiA4MCxcbiAgICB6b25lTmFtZTogJ0JhdGh5YWwgVHJlbmNoJyxcbiAgICBicmllZjogJzkuMCBhdG0gZXh0cmVtZSBwcmVzc3VyZS4gQmxlbmQgYSBwcmVjaXNpb24gSGVsaW94IG9yIFRyaW1peCB0YW5rLicsXG4gICAgcmVjb21tZW5kZWRIZU1heDogODgsXG4gICAgYmFzZVJld2FyZDogNjUwLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgbmFtZTogJ0hhZGFsIENhcHN1bGUnLFxuICAgIGRlcHRoTTogMTAwLFxuICAgIHpvbmVOYW1lOiAnQWJ5c3NhbCBGbG9vcicsXG4gICAgYnJpZWY6ICcxMS4wIGF0bSEgS2VlcCBPMiBcdTIyNjQgMTIlIGFuZCBOMiBcdTIyNjQgMjklIGZvciBhIGNsZWFuIGRlZXAtc2VhIHJlc2N1ZS4nLFxuICAgIHJlY29tbWVuZGVkSGVNYXg6IDkyLFxuICAgIGJhc2VSZXdhcmQ6IDg1MCxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRNaXNzaW9uKGluZGV4OiBudW1iZXIpOiBEaXZlTWlzc2lvbiB7XG4gIGlmIChpbmRleCA8IE1JU1NJT05TLmxlbmd0aCkge1xuICAgIHJldHVybiBNSVNTSU9OU1tpbmRleF07XG4gIH1cbiAgY29uc3QgZXh0cmEgPSBpbmRleCAtIE1JU1NJT05TLmxlbmd0aCArIDE7XG4gIGNvbnN0IGRlcHRocyA9IFs1NSwgNzAsIDg1LCA5NSwgMTEwLCAxMjBdO1xuICBjb25zdCBkZXB0aE0gPSBkZXB0aHNbKGV4dHJhIC0gMSkgJSBkZXB0aHMubGVuZ3RoXTtcbiAgcmV0dXJuIHtcbiAgICBpZDogaW5kZXggKyAxLFxuICAgIG5hbWU6IGBEZWVwIFJlc2N1ZSAjJHtpbmRleCArIDF9YCxcbiAgICBkZXB0aE0sXG4gICAgem9uZU5hbWU6IGRlcHRoTSA+PSA5MCA/ICdIYWRhbCBab25lJyA6ICdBYnlzc2FsIFpvbmUnLFxuICAgIGJyaWVmOiBgJHsoMSArIGRlcHRoTSAvIDEwKS50b0ZpeGVkKDEpfSBhdG0gcmVzY3VlIGNhbGwuIEJhbGFuY2UgTzIsIE4yLCBhbmQgSGUgY2FyZWZ1bGx5LmAsXG4gICAgcmVjb21tZW5kZWRIZU1heDogOTIsXG4gICAgYmFzZVJld2FyZDogNTAwICsgTWF0aC5yb3VuZChkZXB0aE0gKiA1KSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYW1wSW50KHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCBNYXRoLnJvdW5kKHYpKSk7XG59XG5cbi8qKlxuICogUmViYWxhbmNlcyBtb2xlIGZyYWN0aW9ucyBzbyBvMiArIG4yICsgaGUgPT09IDEwMCBleGFjdGx5LlxuICogQ2hhbmdpbmcgTzIgb3IgSGUgY29tcGVuc2F0ZXMgdmlhIE4yIGZpcnN0IChwcmVzZXJ2aW5nIE8yIHdoZW4gYWRqdXN0aW5nIEhlKS5cbiAqIENoYW5naW5nIE4yIGNvbXBlbnNhdGVzIHZpYSBIZSBmaXJzdCAocHJlc2VydmluZyBPMiB3aGVuIGFkanVzdGluZyBOMikuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWJhbGFuY2VNaXgoY3VycmVudDogR2FzTWl4LCBjaGFuZ2VkOiBHYXNLZXksIHRhcmdldFBjdDogbnVtYmVyKTogR2FzTWl4IHtcbiAgY29uc3QgY2xhbXBlZCA9IGNsYW1wSW50KHRhcmdldFBjdCwgMCwgMTAwKTtcbiAgY29uc3QgbmV4dDogR2FzTWl4ID0geyAuLi5jdXJyZW50IH07XG4gIGNvbnN0IGRlbHRhID0gY2xhbXBlZCAtIGN1cnJlbnRbY2hhbmdlZF07XG4gIGlmIChkZWx0YSA9PT0gMCkgcmV0dXJuIG5leHQ7XG5cbiAgbmV4dFtjaGFuZ2VkXSA9IGNsYW1wZWQ7XG5cbiAgY29uc3Qgb3JkZXI6IFtHYXNLZXksIEdhc0tleV0gPVxuICAgIGNoYW5nZWQgPT09ICdvMidcbiAgICAgID8gWyduMicsICdoZSddXG4gICAgICA6IGNoYW5nZWQgPT09ICdoZSdcbiAgICAgICAgPyBbJ24yJywgJ28yJ11cbiAgICAgICAgOiBbJ2hlJywgJ28yJ107XG5cbiAgbGV0IHJlbWFpbmluZyA9IC1kZWx0YTsgLy8gYW1vdW50IHdlIG11c3QgYWRkIHRvIHRoZSBvdGhlciB0d28gZ2FzZXNcbiAgZm9yIChjb25zdCBrZXkgb2Ygb3JkZXIpIHtcbiAgICBpZiAocmVtYWluaW5nID09PSAwKSBicmVhaztcbiAgICBjb25zdCBwcmV2ID0gbmV4dFtrZXldO1xuICAgIGNvbnN0IHVwZGF0ZWQgPSBjbGFtcEludChwcmV2ICsgcmVtYWluaW5nLCAwLCAxMDApO1xuICAgIGNvbnN0IGFwcGxpZWQgPSB1cGRhdGVkIC0gcHJldjtcbiAgICBuZXh0W2tleV0gPSB1cGRhdGVkO1xuICAgIHJlbWFpbmluZyAtPSBhcHBsaWVkO1xuICB9XG5cbiAgLy8gRmluYWwgc2FmZXR5IGludmFyaWFudCBjaGVja1xuICBjb25zdCBzdW0gPSBuZXh0Lm8yICsgbmV4dC5uMiArIG5leHQuaGU7XG4gIGlmIChzdW0gIT09IDEwMCkge1xuICAgIGNvbnN0IGZpeEtleSA9IG9yZGVyWzBdO1xuICAgIG5leHRbZml4S2V5XSA9IGNsYW1wSW50KG5leHRbZml4S2V5XSArICgxMDAgLSBzdW0pLCAwLCAxMDApO1xuICB9XG4gIHJldHVybiBuZXh0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm9ybWFsaXplTWl4KG8yOiBudW1iZXIsIG4yOiBudW1iZXIsIGhlOiBudW1iZXIpOiBHYXNNaXgge1xuICBjb25zdCByYXdPMiA9IE1hdGgubWF4KDAsIG8yKTtcbiAgY29uc3QgcmF3TjIgPSBNYXRoLm1heCgwLCBuMik7XG4gIGNvbnN0IHJhd0hlID0gTWF0aC5tYXgoMCwgaGUpO1xuICBjb25zdCB0b3RhbCA9IHJhd08yICsgcmF3TjIgKyByYXdIZTtcbiAgaWYgKHRvdGFsIDw9IDApIHJldHVybiB7IG8yOiAyMSwgbjI6IDc5LCBoZTogMCB9O1xuICBjb25zdCBwTzIgPSBNYXRoLnJvdW5kKChyYXdPMiAvIHRvdGFsKSAqIDEwMCk7XG4gIGNvbnN0IHBOMiA9IE1hdGgucm91bmQoKHJhd04yIC8gdG90YWwpICogMTAwKTtcbiAgY29uc3QgcEhlID0gMTAwIC0gcE8yIC0gcE4yO1xuICBpZiAocEhlIDwgMCkge1xuICAgIHJldHVybiB7IG8yOiBwTzIsIG4yOiAxMDAgLSBwTzIsIGhlOiAwIH07XG4gIH1cbiAgcmV0dXJuIHsgbzI6IHBPMiwgbjI6IHBOMiwgaGU6IHBIZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FsY1RvdGFsUHJlc3N1cmUoZGVwdGhNOiBudW1iZXIsIGh5YnJpZEJvb3N0OiBib29sZWFuKTogbnVtYmVyIHtcbiAgY29uc3QgYW1iaWVudCA9IDEgKyBNYXRoLm1heCgwLCBkZXB0aE0pIC8gMTA7XG4gIHJldHVybiBoeWJyaWRCb29zdCA/IGFtYmllbnQgKyBCT09TVF9QUkVTU1VSRV9TVVJHRSA6IGFtYmllbnQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYWxjUGFydGlhbFByZXNzdXJlcyhcbiAgbWl4OiBHYXNNaXgsXG4gIGRlcHRoTTogbnVtYmVyLFxuICBoeWJyaWRCb29zdDogYm9vbGVhbixcbiAgdHJhbnNpZW50TzJTcGlrZSA9IDBcbik6IFBhcnRpYWxQcmVzc3VyZXMge1xuICBjb25zdCBib29zdFByZXNzdXJlQWRkID0gaHlicmlkQm9vc3QgPyBCT09TVF9QUkVTU1VSRV9TVVJHRSA6IDA7XG4gIGNvbnN0IHBUb3RhbCA9IDEgKyBNYXRoLm1heCgwLCBkZXB0aE0pIC8gMTAgKyBib29zdFByZXNzdXJlQWRkO1xuICBjb25zdCB4TzIgPSBtaXgubzIgLyAxMDA7XG4gIGNvbnN0IHhOMiA9IG1peC5uMiAvIDEwMDtcbiAgY29uc3QgeEhlID0gbWl4LmhlIC8gMTAwO1xuICByZXR1cm4ge1xuICAgIHBUb3RhbCxcbiAgICBwTzI6IHhPMiAqIHBUb3RhbCArIHRyYW5zaWVudE8yU3Bpa2UsXG4gICAgcE4yOiB4TjIgKiBwVG90YWwsXG4gICAgcEhlOiB4SGUgKiBwVG90YWwsXG4gICAgYm9vc3RQcmVzc3VyZUFkZCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5TWl4TmFtZShtaXg6IEdhc01peCk6IHN0cmluZyB7XG4gIGlmIChtaXguaGUgPT09IDApIHtcbiAgICBpZiAobWl4Lm8yID49IDIwICYmIG1peC5vMiA8PSAyMikgcmV0dXJuICdTdGFuZGFyZCBBaXInO1xuICAgIGlmIChtaXgubzIgPiAyMikgcmV0dXJuIGBOaXRyb3ggJHttaXgubzJ9YDtcbiAgICByZXR1cm4gJ0h5cG94aWMgQWlyJztcbiAgfVxuICBpZiAobWl4Lm4yID09PSAwKSB7XG4gICAgcmV0dXJuIGBIZWxpb3ggJHttaXgubzJ9LyR7bWl4LmhlfWA7XG4gIH1cbiAgcmV0dXJuIGBUcmltaXggJHttaXgubzJ9LyR7bWl4LmhlfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVNhZmV0eShcbiAgbWl4OiBHYXNNaXgsXG4gIGRlcHRoTTogbnVtYmVyLFxuICBoeWJyaWRCb29zdDogYm9vbGVhbixcbiAgcmVjb21tZW5kZWRIZU1heCA9IDkwLFxuICB0cmFuc2llbnRPMlNwaWtlID0gMFxuKTogU2FmZXR5QXNzZXNzbWVudCB7XG4gIGNvbnN0IHByZXNzdXJlcyA9IGNhbGNQYXJ0aWFsUHJlc3N1cmVzKG1peCwgZGVwdGhNLCBoeWJyaWRCb29zdCwgdHJhbnNpZW50TzJTcGlrZSk7XG4gIGNvbnN0IG1heFNhZmVQbzIgPSBoeWJyaWRCb29zdCA/IEJPT1NUX01BWF9QTzIgOiBTVEFOREFSRF9NQVhfUE8yO1xuICBjb25zdCBtaW5TYWZlUG8yID0gTUlOX1NBRkVfUE8yO1xuICBjb25zdCBtYXhTYWZlUG4yID0gTUFYX1NBRkVfUE4yO1xuXG4gIGNvbnN0IHdhcm5pbmdzOiBzdHJpbmdbXSA9IFtdO1xuICBsZXQgbzJTdGF0dXM6IEdhc1N0YXR1cyA9ICdzYWZlJztcbiAgbGV0IG4yU3RhdHVzOiBHYXNTdGF0dXMgPSAnc2FmZSc7XG4gIGxldCBwcmltYXJ5RmFpbHVyZTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgaWYgKHByZXNzdXJlcy5wTzIgPCBTRVZFUkVfSFlQT1hJQV9QTzIpIHtcbiAgICBvMlN0YXR1cyA9ICdoeXBveGlhJztcbiAgICBjb25zdCBtc2cgPSBgU0VWRVJFIEhZUE9YSUE6IFBfTzIgPSAke3ByZXNzdXJlcy5wTzIudG9GaXhlZCgyKX0gYXRtICg8ICR7bWluU2FmZVBvMi50b0ZpeGVkKDIpfSBhdG0pYDtcbiAgICB3YXJuaW5ncy5wdXNoKG1zZyk7XG4gICAgcHJpbWFyeUZhaWx1cmUgPSBtc2c7XG4gIH0gZWxzZSBpZiAocHJlc3N1cmVzLnBPMiA8IG1pblNhZmVQbzIgLSAwLjAwMDUpIHtcbiAgICBvMlN0YXR1cyA9ICdoeXBveGlhJztcbiAgICBjb25zdCBtc2cgPSBgSFlQT1hJQSBSSVNLOiBQX08yID0gJHtwcmVzc3VyZXMucE8yLnRvRml4ZWQoMil9IGF0bSAoPCAke21pblNhZmVQbzIudG9GaXhlZCgyKX0gYXRtKWA7XG4gICAgd2FybmluZ3MucHVzaChtc2cpO1xuICAgIHByaW1hcnlGYWlsdXJlID0gbXNnO1xuICB9IGVsc2UgaWYgKHByZXNzdXJlcy5wTzIgPiBtYXhTYWZlUG8yICsgMC4wMDA1KSB7XG4gICAgbzJTdGF0dXMgPSAndG94aWNpdHknO1xuICAgIGNvbnN0IG1zZyA9IGBPWFlHRU4gVE9YSUNJVFk6IFBfTzIgPSAke3ByZXNzdXJlcy5wTzIudG9GaXhlZCgyKX0gYXRtICg+ICR7bWF4U2FmZVBvMi50b0ZpeGVkKDIpfSBhdG0pYDtcbiAgICB3YXJuaW5ncy5wdXNoKG1zZyk7XG4gICAgcHJpbWFyeUZhaWx1cmUgPSBtc2c7XG4gIH1cblxuICBpZiAocHJlc3N1cmVzLnBOMiA+IG1heFNhZmVQbjIgKyAwLjAwMDUpIHtcbiAgICBuMlN0YXR1cyA9ICduYXJjb3Npcyc7XG4gICAgY29uc3QgbXNnID0gYE5JVFJPR0VOIE5BUkNPU0lTOiBQX04yID0gJHtwcmVzc3VyZXMucE4yLnRvRml4ZWQoMil9IGF0bSAoPiAke21heFNhZmVQbjIudG9GaXhlZCgyKX0gYXRtKWA7XG4gICAgd2FybmluZ3MucHVzaChtc2cpO1xuICAgIGlmICghcHJpbWFyeUZhaWx1cmUpIHByaW1hcnlGYWlsdXJlID0gbXNnO1xuICB9XG5cbiAgY29uc3QgaXNTYWZlID0gd2FybmluZ3MubGVuZ3RoID09PSAwO1xuXG4gIGxldCBlZmZpY2llbmN5U3RhcnMgPSAwO1xuICBpZiAoaXNTYWZlKSB7XG4gICAgZWZmaWNpZW5jeVN0YXJzID0gMTtcbiAgICAvLyBHb29kIE8yIGJyZWF0aGluZyBjb21mb3J0ICgwLjQwIC0gMS4yNSBhdG0pIGVhcm5zIDJuZCBzdGFyXG4gICAgaWYgKHByZXNzdXJlcy5wTzIgPj0gMC4zNSAmJiBwcmVzc3VyZXMucE8yIDw9IG1heFNhZmVQbzIgLSAwLjA1KSB7XG4gICAgICBlZmZpY2llbmN5U3RhcnMgPSAyO1xuICAgIH1cbiAgICAvLyBTbWFydCBoZWxpdW0gZWNvbm9teSBvciBib2xkIHNhZmUgSHlicmlkIEJvb3N0IGVhcm5zIDNyZCBzdGFyXG4gICAgaWYgKG1peC5oZSA8PSByZWNvbW1lbmRlZEhlTWF4IHx8IGh5YnJpZEJvb3N0KSB7XG4gICAgICBlZmZpY2llbmN5U3RhcnMgPSBNYXRoLm1pbigzLCBlZmZpY2llbmN5U3RhcnMgKyAxKTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHByZXNzdXJlcyxcbiAgICBvMlN0YXR1cyxcbiAgICBuMlN0YXR1cyxcbiAgICBoZVN0YXR1czogJ3NhZmUnLFxuICAgIG1heFNhZmVQbzIsXG4gICAgbWluU2FmZVBvMixcbiAgICBtYXhTYWZlUG4yLFxuICAgIGlzU2FmZSxcbiAgICB3YXJuaW5ncyxcbiAgICBwcmltYXJ5RmFpbHVyZSxcbiAgICBlZmZpY2llbmN5U3RhcnMsXG4gICAgbWl4TGFiZWw6IGNsYXNzaWZ5TWl4TmFtZShtaXgpLFxuICB9O1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHRoZSBkZXB0aCAoaW4gbWV0ZXJzKSBhdCB3aGljaCBhbiB1bnNhZmUgbWl4IGZpcnN0IGNyb3NzZXNcbiAqIGEgZGFuZ2Vyb3VzIHRocmVzaG9sZCBkdXJpbmcgZGVzY2VudCBzbyB0aGUgYWJvcnQgYW5pbWF0aW9uIGZlZWxzIHBoeXNpY2FsLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUFib3J0RGVwdGgoXG4gIG1peDogR2FzTWl4LFxuICB0YXJnZXREZXB0aE06IG51bWJlcixcbiAgaHlicmlkQm9vc3Q6IGJvb2xlYW5cbik6IG51bWJlciB7XG4gIGNvbnN0IG1heFBvMiA9IGh5YnJpZEJvb3N0ID8gQk9PU1RfTUFYX1BPMiA6IFNUQU5EQVJEX01BWF9QTzI7XG4gIGNvbnN0IGJvb3N0QWRkID0gaHlicmlkQm9vc3QgPyBCT09TVF9QUkVTU1VSRV9TVVJHRSA6IDA7XG4gIGNvbnN0IHRhcmdldEV2YWwgPSBldmFsdWF0ZVNhZmV0eShtaXgsIHRhcmdldERlcHRoTSwgaHlicmlkQm9vc3QpO1xuXG4gIGlmICh0YXJnZXRFdmFsLm8yU3RhdHVzID09PSAnaHlwb3hpYScpIHtcbiAgICAvLyBGYWlscyBlYXJseSBuZWFyIHRoZSB0b3Agb3IgbWlkLWRlc2NlbnQgaWYgTzIgaXMgdG9vIGxvdyBldmVuIGF0IHRhcmdldFxuICAgIHJldHVybiBNYXRoLm1heCg0LCBNYXRoLm1pbih0YXJnZXREZXB0aE0gKiAwLjQ1LCAxOCkpO1xuICB9XG5cbiAgbGV0IGZhaWxEZXB0aCA9IHRhcmdldERlcHRoTTtcblxuICBpZiAobWl4Lm8yID4gMCkge1xuICAgIGNvbnN0IHBUb3ggPSBtYXhQbzIgLyAobWl4Lm8yIC8gMTAwKTtcbiAgICBjb25zdCBkVG94ID0gKHBUb3ggLSAxIC0gYm9vc3RBZGQpICogMTA7XG4gICAgaWYgKGRUb3ggPCBmYWlsRGVwdGgpIGZhaWxEZXB0aCA9IE1hdGgubWF4KDUsIGRUb3gpO1xuICB9XG5cbiAgaWYgKG1peC5uMiA+IDApIHtcbiAgICBjb25zdCBwTmFyYyA9IE1BWF9TQUZFX1BOMiAvIChtaXgubjIgLyAxMDApO1xuICAgIGNvbnN0IGROYXJjID0gKHBOYXJjIC0gMSAtIGJvb3N0QWRkKSAqIDEwO1xuICAgIGlmIChkTmFyYyA8IGZhaWxEZXB0aCkgZmFpbERlcHRoID0gTWF0aC5tYXgoNSwgZE5hcmMpO1xuICB9XG5cbiAgcmV0dXJuIE1hdGgubWF4KDUsIE1hdGgubWluKHRhcmdldERlcHRoTSwgTWF0aC5yb3VuZChmYWlsRGVwdGgpKSk7XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnZGVwdGhfZ2FzX2JsZW5kZXJfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdE1pc3Npb246IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gcmVhZExvY2FsRmFsbGJhY2soKTogU2F2ZURhdGEge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhdykgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhdykpO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIGlmIChtZW0pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShtZW0pKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxGYWxsYmFjayhkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoZGF0YSk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZVxuICB9XG59XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZXR1cm4ge1xuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKG9iai5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5oaWdoU2NvcmUpKSA6IDAsXG4gICAgYmVzdE1pc3Npb246IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdE1pc3Npb24pID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5iZXN0TWlzc2lvbikpIDogMCxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoIXN0b3JhZ2UpIHtcbiAgICByZXR1cm4gcmVhZExvY2FsRmFsbGJhY2soKTtcbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAxNTAwKSk7XG4gICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtzdG9yYWdlLmdldDx1bmtub3duPihTVE9SQUdFX0tFWSwgbnVsbCksIHRpbWVvdXRdKTtcbiAgICBpZiAoIXJlc3VsdCkgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgcmV0dXJuIHNhbml0aXplU2F2ZShyZXN1bHQpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdm9pZCBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICB3cml0ZUxvY2FsRmFsbGJhY2soY2xlYW4pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IHNhbml0aXplU2F2ZShnZXRTbmFwc2hvdCgpKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERpdmVQaGFzZSwgR2FtZVNjcmVlbiwgR2FzS2V5LCBHYXNNaXggfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVWaXN1YWxTdGF0ZSB7XG4gIHNjcmVlbjogR2FtZVNjcmVlbjtcbiAgcGhhc2U6IERpdmVQaGFzZTtcbiAgdGFyZ2V0RGVwdGhNOiBudW1iZXI7XG4gIGRpdmVyRGVwdGhNOiBudW1iZXI7XG4gIG1heFNjYWxlRGVwdGhNOiBudW1iZXI7XG4gIG1peDogR2FzTWl4O1xuICBoeWJyaWRCb29zdDogYm9vbGVhbjtcbiAgaXNTYWZlOiBib29sZWFuO1xuICBhYm9ydGluZzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEJ1YmJsZVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGVhbVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTb25hclJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGl2ZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBvY2VhbkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRlcHRoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRhbmtHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGl2ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVhY29uU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRhbmtTcHJpdGVzITogUmVjb3JkPEdhc0tleSwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPjtcbiAgcHJpdmF0ZSBkZXB0aExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHRhcmdldExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZGl2ZXJCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYnViYmxlczogQnViYmxlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHN0ZWFtOiBTdGVhbVBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSByaW5nczogU29uYXJSaW5nW10gPSBbXTtcblxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGJ1YmJsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzb25hclRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZWRGbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSB0YW5rUHVsc2U6IFJlY29yZDxHYXNLZXksIG51bWJlcj4gPSB7IG8yOiAwLCBuMjogMCwgaGU6IDAgfTtcblxuICBwcml2YXRlIHZpczogU2NlbmVWaXN1YWxTdGF0ZSA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgcGhhc2U6ICdibGVuZGluZycsXG4gICAgdGFyZ2V0RGVwdGhNOiAxNSxcbiAgICBkaXZlckRlcHRoTTogMCxcbiAgICBtYXhTY2FsZURlcHRoTTogMTEwLFxuICAgIG1peDogeyBvMjogMjEsIG4yOiA3OSwgaGU6IDAgfSxcbiAgICBoeWJyaWRCb29zdDogZmFsc2UsXG4gICAgaXNTYWZlOiB0cnVlLFxuICAgIGFib3J0aW5nOiBmYWxzZSxcbiAgfTtcblxuICBwcml2YXRlIG9uUmVhZHlDYj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25TdGVwQ2I/OiAoZHRTZWM6IG51bWJlcikgPT4gdm9pZDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0RpdmVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZENhbGxiYWNrcyhvblJlYWR5OiAoKSA9PiB2b2lkLCBvblN0ZXA6IChkdFNlYzogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5vblJlYWR5Q2IgPSBvblJlYWR5O1xuICAgIHRoaXMub25TdGVwQ2IgPSBvblN0ZXA7XG4gIH1cblxuICBwdWJsaWMgc3luY1Zpc3VhbFN0YXRlKG5leHQ6IFNjZW5lVmlzdWFsU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLnZpcyA9IHsgLi4ubmV4dCwgbWl4OiB7IC4uLm5leHQubWl4IH0gfTtcbiAgfVxuXG4gIHB1YmxpYyBwdWxzZVRhbmsoZ2FzOiBHYXNLZXkpOiB2b2lkIHtcbiAgICB0aGlzLnRhbmtQdWxzZVtnYXNdID0gMS4wO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJQdXJnZVZmeCgpOiB2b2lkIHtcbiAgICBjb25zdCBzbG90cyA9IHRoaXMuZ2V0VGFua1Nsb3RSZWN0cygpO1xuICAgIChbJ28yJywgJ24yJywgJ2hlJ10gYXMgR2FzS2V5W10pLmZvckVhY2goKGdhcykgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHNsb3RzW2dhc107XG4gICAgICBpZiAoIXJlY3QpIHJldHVybjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IC1NYXRoLlBJIC8gMiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuNTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICAgIHRoaXMuc3RlYW0ucHVzaCh7XG4gICAgICAgICAgeDogcmVjdC54ICsgcmVjdC53ICogMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICAgICAgeTogcmVjdC55ICsgcmVjdC5oICogMC4xOCxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgIHI6IDQgKyBNYXRoLnJhbmRvbSgpICogOCxcbiAgICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgICBjb2xvcjogMHhlNmY4ZmYsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJSZXNjdWVWZngoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hhZnQgPSB0aGlzLmdldE9jZWFuU2hhZnRSZWN0KCk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMuZGVwdGhUb1kodGhpcy52aXMudGFyZ2V0RGVwdGhNLCBzaGFmdCk7XG4gICAgY29uc3QgY3ggPSBzaGFmdC54ICsgc2hhZnQudyAqIDAuNTI7XG4gICAgdGhpcy5yaW5ncy5wdXNoKHsgeDogY3gsIHk6IHRhcmdldFksIHJhZGl1czogMTQsIG1heFJhZGl1czogMTUwLCBjb2xvcjogMHgzOGYyYzIsIGFscGhhOiAwLjk1IH0pO1xuICAgIHRoaXMucmluZ3MucHVzaCh7IHg6IGN4LCB5OiB0YXJnZXRZLCByYWRpdXM6IDYsIG1heFJhZGl1czogMTEwLCBjb2xvcjogMHhmZmQxNjYsIGFscGhhOiAwLjkgfSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNTYsXG4gICAgICAgIHk6IHRhcmdldFkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMixcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDU1LFxuICAgICAgICB2eTogLTU1IC0gTWF0aC5yYW5kb20oKSAqIDkwLFxuICAgICAgICByOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMC44LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweDdlZjlmZiA6IDB4ZmZkZjZiLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJBYm9ydFZmeCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlZEZsYXNoQWxwaGEgPSAwLjcyO1xuICAgIGNvbnN0IHNoYWZ0ID0gdGhpcy5nZXRPY2VhblNoYWZ0UmVjdCgpO1xuICAgIGNvbnN0IGRpdmVyWSA9IHRoaXMuZGVwdGhUb1kodGhpcy52aXMuZGl2ZXJEZXB0aE0sIHNoYWZ0KTtcbiAgICBjb25zdCBjeCA9IHNoYWZ0LnggKyBzaGFmdC53ICogMC41MjtcbiAgICB0aGlzLnJpbmdzLnB1c2goeyB4OiBjeCwgeTogZGl2ZXJZLCByYWRpdXM6IDEyLCBtYXhSYWRpdXM6IDE0NSwgY29sb3I6IDB4ZmYzYjVjLCBhbHBoYTogMC45NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2NlYW5fZGVwdGhzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9vY2Vhbl9kZXB0aHMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXZlcicsICdhc3NldHMvc3ByaXRlcy9kaXZlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RhbmtfbzInLCAnYXNzZXRzL3Nwcml0ZXMvdGFua19vMi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RhbmtfbjInLCAnYXNzZXRzL3Nwcml0ZXMvdGFua19uMi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RhbmtfaGUnLCAnYXNzZXRzL3Nwcml0ZXMvdGFua19oZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Jlc2N1ZV9iZWFjb24nLCAnYXNzZXRzL3Nwcml0ZXMvcmVzY3VlX2JlYWNvbi5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5idWJibGVzID0gW107XG4gICAgdGhpcy5zdGVhbSA9IFtdO1xuICAgIHRoaXMucmluZ3MgPSBbXTtcbiAgICB0aGlzLmRlcHRoTGFiZWxzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnJlZEZsYXNoQWxwaGEgPSAwO1xuXG4gICAgdGhpcy5vY2VhbkJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29jZWFuX2RlcHRocycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5kZXB0aEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5iZWFjb25TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmVzY3VlX2JlYWNvbicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5kaXZlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkaXZlcicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnRhbmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnRhbmtTcHJpdGVzID0ge1xuICAgICAgbzI6IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0YW5rX28yJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMSksXG4gICAgICBuMjogdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RhbmtfbjInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDExKSxcbiAgICAgIGhlOiB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGFua19oZScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTEpLFxuICAgIH07XG5cbiAgICBjb25zdCBtYXJrZXJEZXB0aHMgPSBbMCwgMjAsIDQwLCA2MCwgODAsIDEwMCwgMTIwXTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgbWFya2VyRGVwdGhzKSB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHtkfW0gXHUwMEI3ICR7KDEgKyBkIC8gMTApLnRvRml4ZWQoMCl9IGF0bWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNhOGU0ZjUnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDE0MjEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcbiAgICAgIHR4dC5zZXREYXRhKCdkZXB0aE0nLCBkKTtcbiAgICAgIHRoaXMuZGVwdGhMYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIHRoaXMudGFyZ2V0TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RBUkdFVCAxNW0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA3ZCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjFjMmVjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5kaXZlckJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwLjBtJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGZiZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYyMDMzZGQnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0QW5kUmVkcmF3KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dEFuZFJlZHJhdygpO1xuICAgIHRoaXMub25SZWFkeUNiPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIGRlbHRhIC8gMTAwMCkpO1xuICAgIHRoaXMub25TdGVwQ2I/LihkdFNlYyk7XG4gICAgdGhpcy5hZHZhbmNlVmlzdWFscyhkdFNlYyk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVZpc3VhbHMoZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdFNlYztcbiAgICB0aGlzLnJlZEZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLnJlZEZsYXNoQWxwaGEgLSBkdFNlYyAqIDEuMTUpO1xuXG4gICAgKFsnbzInLCAnbjInLCAnaGUnXSBhcyBHYXNLZXlbXSkuZm9yRWFjaCgoZykgPT4ge1xuICAgICAgdGhpcy50YW5rUHVsc2VbZ10gPSBNYXRoLm1heCgwLCB0aGlzLnRhbmtQdWxzZVtnXSAtIGR0U2VjICogMy41KTtcbiAgICB9KTtcblxuICAgIC8vIEFtYmllbnQgb2NlYW4gYnViYmxlc1xuICAgIHRoaXMuYnViYmxlVGltZXIgKz0gZHRTZWM7XG4gICAgY29uc3Qgc3Bhd25SYXRlID0gdGhpcy52aXMucGhhc2UgPT09ICdkZXNjZW5kaW5nJyB8fCB0aGlzLnZpcy5waGFzZSA9PT0gJ2FzY2VuZGluZycgPyAwLjA1NSA6IDAuMTg7XG4gICAgaWYgKHRoaXMuYnViYmxlVGltZXIgPj0gc3Bhd25SYXRlKSB7XG4gICAgICB0aGlzLmJ1YmJsZVRpbWVyID0gMDtcbiAgICAgIGNvbnN0IHNoYWZ0ID0gdGhpcy5nZXRPY2VhblNoYWZ0UmVjdCgpO1xuICAgICAgY29uc3QgZnJvbURpdmVyID0gdGhpcy52aXMuc2NyZWVuID09PSAncGxheWluZycgJiYgKHRoaXMudmlzLnBoYXNlID09PSAnZGVzY2VuZGluZycgfHwgdGhpcy52aXMucGhhc2UgPT09ICdyZXNjdWluZycgfHwgdGhpcy52aXMucGhhc2UgPT09ICdhc2NlbmRpbmcnKTtcbiAgICAgIGNvbnN0IGRpdmVyWSA9IHRoaXMuZGVwdGhUb1kodGhpcy52aXMuZGl2ZXJEZXB0aE0sIHNoYWZ0KTtcbiAgICAgIGNvbnN0IGJ4ID0gZnJvbURpdmVyXG4gICAgICAgID8gc2hhZnQueCArIHNoYWZ0LncgKiAwLjUyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMThcbiAgICAgICAgOiBzaGFmdC54ICsgMjAgKyBNYXRoLnJhbmRvbSgpICogTWF0aC5tYXgoNDAsIHNoYWZ0LncgLSA0MCk7XG4gICAgICBjb25zdCBieSA9IGZyb21EaXZlclxuICAgICAgICA/IGRpdmVyWSAtIDEyXG4gICAgICAgIDogc2hhZnQueSArIHNoYWZ0LmggLSA4O1xuXG4gICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgIHg6IGJ4LFxuICAgICAgICB5OiBieSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgICB2eTogLTM4IC0gTWF0aC5yYW5kb20oKSAqIDUyLFxuICAgICAgICByOiBmcm9tRGl2ZXIgPyAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSA6IDEuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICBhbHBoYTogMC42NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogZnJvbURpdmVyID8gMS44IDogMy4yLFxuICAgICAgICBjb2xvcjogdGhpcy52aXMuaHlicmlkQm9vc3QgJiYgZnJvbURpdmVyID8gMHhmZmI3NGQgOiAweGIzZjNmZixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIGJlYWNvbiBzb25hciByaW5nXG4gICAgdGhpcy5zb25hclRpbWVyICs9IGR0U2VjO1xuICAgIGlmICh0aGlzLnNvbmFyVGltZXIgPj0gMS43ICYmIHRoaXMudmlzLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zb25hclRpbWVyID0gMDtcbiAgICAgIGNvbnN0IHNoYWZ0ID0gdGhpcy5nZXRPY2VhblNoYWZ0UmVjdCgpO1xuICAgICAgY29uc3QgdHkgPSB0aGlzLmRlcHRoVG9ZKHRoaXMudmlzLnRhcmdldERlcHRoTSwgc2hhZnQpO1xuICAgICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgICAgeDogc2hhZnQueCArIHNoYWZ0LncgKiAwLjUyLFxuICAgICAgICB5OiB0eSxcbiAgICAgICAgcmFkaXVzOiAxMCxcbiAgICAgICAgbWF4UmFkaXVzOiBNYXRoLm1pbig5NSwgc2hhZnQudyAqIDAuMzQpLFxuICAgICAgICBjb2xvcjogMHhmZmM4NTcsXG4gICAgICAgIGFscGhhOiAwLjcyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJ1YmJsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5idWJibGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5idWJibGVzW2ldO1xuICAgICAgYi5saWZlICs9IGR0U2VjO1xuICAgICAgYi54ICs9IChiLnZ4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy41ICsgaSkgKiAxMCkgKiBkdFNlYztcbiAgICAgIGIueSArPSBiLnZ5ICogZHRTZWM7XG4gICAgICBiLmFscGhhID0gTWF0aC5tYXgoMCwgMC43ICogKDEgLSBiLmxpZmUgLyBiLm1heExpZmUpKTtcbiAgICAgIGlmIChiLmxpZmUgPj0gYi5tYXhMaWZlKSB0aGlzLmJ1YmJsZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzdGVhbVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnN0ZWFtLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zdGVhbVtpXTtcbiAgICAgIHMubGlmZSArPSBkdFNlYztcbiAgICAgIHMueCArPSBzLnZ4ICogZHRTZWM7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0U2VjO1xuICAgICAgcy52eCAqPSAwLjk0O1xuICAgICAgcy52eSAqPSAwLjk0O1xuICAgICAgcy5yICs9IGR0U2VjICogMTQ7XG4gICAgICBzLmFscGhhID0gTWF0aC5tYXgoMCwgMC44NSAqICgxIC0gcy5saWZlIC8gcy5tYXhMaWZlKSk7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkgdGhpcy5zdGVhbS5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNvbmFyIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gZHRTZWMgKiA3MjtcbiAgICAgIHIuYWxwaGEgPSBNYXRoLm1heCgwLCAwLjg1ICogKDEgLSByLnJhZGl1cyAvIHIubWF4UmFkaXVzKSk7XG4gICAgICBpZiAoci5yYWRpdXMgPj0gci5tYXhSYWRpdXMpIHRoaXMucmluZ3Muc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0QW5kUmVkcmF3KCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0RGl2ZXJXb3JsZFBvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgeDogTWF0aC5yb3VuZCh0aGlzLmRpdmVyU3ByaXRlPy54ID8/IDApLCB5OiBNYXRoLnJvdW5kKHRoaXMuZGl2ZXJTcHJpdGU/LnkgPz8gMCkgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0T2NlYW5TaGFmdFJlY3QoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGlmICh0aGlzLnZpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHJldHVybiB7IHg6IDAsIHk6IDAsIHcsIGggfTtcbiAgICB9XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2NlYW4tdmlld3BvcnQnKTtcbiAgICBpZiAoZWwpIHtcbiAgICAgIGNvbnN0IHIgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyLndpZHRoID4gNDAgJiYgci5oZWlnaHQgPiA0MCkge1xuICAgICAgICByZXR1cm4geyB4OiByLmxlZnQsIHk6IHIudG9wLCB3OiByLndpZHRoLCBoOiByLmhlaWdodCB9O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyB4OiB3ICogMC42MiwgeTogNTQsIHc6IHcgKiAwLjM4LCBoOiBoIC0gNTQgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VGFua1Nsb3RSZWN0cygpOiBQYXJ0aWFsPFJlY29yZDxHYXNLZXksIHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0+PiB7XG4gICAgaWYgKHRoaXMudmlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4ge307XG4gICAgY29uc3Qgb3V0OiBQYXJ0aWFsPFJlY29yZDxHYXNLZXksIHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0+PiA9IHt9O1xuICAgIChbJ28yJywgJ24yJywgJ2hlJ10gYXMgR2FzS2V5W10pLmZvckVhY2goKGdhcykgPT4ge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdGFuay1zbG90LSR7Z2FzfWApO1xuICAgICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHIud2lkdGggPiAxMiAmJiByLmhlaWdodCA+IDIwKSB7XG4gICAgICAgIG91dFtnYXNdID0geyB4OiByLmxlZnQsIHk6IHIudG9wLCB3OiByLndpZHRoLCBoOiByLmhlaWdodCB9O1xuICAgICAgfVxuICAgIH0pO1xuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIGRlcHRoVG9ZKGRlcHRoTTogbnVtYmVyLCBzaGFmdDogeyB5OiBudW1iZXI7IGg6IG51bWJlciB9KTogbnVtYmVyIHtcbiAgICBjb25zdCBwYWRUb3AgPSBNYXRoLm1heCgzNiwgc2hhZnQuaCAqIDAuMTEpO1xuICAgIGNvbnN0IHBhZEJvdCA9IE1hdGgubWF4KDI4LCBzaGFmdC5oICogMC4wOCk7XG4gICAgY29uc3QgbWF4RCA9IE1hdGgubWF4KDEwMCwgdGhpcy52aXMubWF4U2NhbGVEZXB0aE0pO1xuICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcChkZXB0aE0gLyBtYXhELCAwLCAxKTtcbiAgICByZXR1cm4gc2hhZnQueSArIHBhZFRvcCArIHQgKiBNYXRoLm1heCgyMCwgc2hhZnQuaCAtIHBhZFRvcCAtIHBhZEJvdCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEFuZFJlZHJhdygpOiB2b2lkIHtcbiAgICBjb25zdCBXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKFcgPD0gMCB8fCBIIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IHNoYWZ0ID0gdGhpcy5nZXRPY2VhblNoYWZ0UmVjdCgpO1xuICAgIGNvbnN0IGlzVGl0bGUgPSB0aGlzLnZpcy5zY3JlZW4gPT09ICd0aXRsZSc7XG5cbiAgICAvLyBTY2FsZSBvY2VhbiBiYWNrZ3JvdW5kIHRvIGNvdmVyIGZ1bGwgY2FudmFzIChjbGVhbmx5IHNob3dzIGJlaGluZCBjb25zb2xlICsgZnVsbCByaWdodCBzaGFmdClcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoVyAvIHRoaXMub2NlYW5CZy53aWR0aCwgSCAvIHRoaXMub2NlYW5CZy5oZWlnaHQpO1xuICAgIHRoaXMub2NlYW5CZy5zZXRQb3NpdGlvbihXICogMC41LCBIICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIHRoaXMuZGVwdGhHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy50YW5rR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTaGltbWVyaW5nIGRlcHRoIGJhbmRzIGluc2lkZSB0aGUgb2NlYW4gc2hhZnRcbiAgICBjb25zdCBiYW5kcyA9IFtcbiAgICAgIHsgZnJvbTogMCwgdG86IDIwLCBjb2xvcjogMHgxMmMyZDksIGFscGhhOiAwLjExIH0sXG4gICAgICB7IGZyb206IDIwLCB0bzogNDAsIGNvbG9yOiAweDBiN2VjMiwgYWxwaGE6IDAuMTMgfSxcbiAgICAgIHsgZnJvbTogNDAsIHRvOiA2MCwgY29sb3I6IDB4MDg0Yzk0LCBhbHBoYTogMC4xNyB9LFxuICAgICAgeyBmcm9tOiA2MCwgdG86IDgwLCBjb2xvcjogMHgwNTJhNjEsIGFscGhhOiAwLjIyIH0sXG4gICAgICB7IGZyb206IDgwLCB0bzogMTIwLCBjb2xvcjogMHgwMjEyMmUsIGFscGhhOiAwLjMyIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGJhbmQgb2YgYmFuZHMpIHtcbiAgICAgIGNvbnN0IHkxID0gdGhpcy5kZXB0aFRvWShiYW5kLmZyb20sIHNoYWZ0KTtcbiAgICAgIGNvbnN0IHkyID0gdGhpcy5kZXB0aFRvWShiYW5kLnRvLCBzaGFmdCk7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmZpbGxTdHlsZShiYW5kLmNvbG9yLCBiYW5kLmFscGhhKTtcbiAgICAgIHRoaXMuZGVwdGhHZnguZmlsbFJlY3Qoc2hhZnQueCwgeTEsIHNoYWZ0LncsIE1hdGgubWF4KDIsIHkyIC0geTEpKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBjYXVzdGljIGRpYWdvbmFsIHNoaW1tZXIgYmVhbXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuOSArIGkgKiAxLjYpICogMjQ7XG4gICAgICBjb25zdCBieCA9IHNoYWZ0LnggKyBzaGFmdC53ICogKDAuMTggKyBpICogMC4yMikgKyBzd2F5O1xuICAgICAgY29uc3QgYmVhbVcgPSAyMiArIChpICUgMikgKiAxNDtcbiAgICAgIGNvbnN0IGJlYW1IID0gc2hhZnQuaCAqIDAuNTg7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmZpbGxTdHlsZSgweDdlZjlmZiwgMC4wNTUgKyAwLjAyNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNCArIGkpKTtcbiAgICAgIHRoaXMuZGVwdGhHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmRlcHRoR2Z4Lm1vdmVUbyhieCwgc2hhZnQueSk7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmxpbmVUbyhieCArIGJlYW1XLCBzaGFmdC55KTtcbiAgICAgIHRoaXMuZGVwdGhHZngubGluZVRvKGJ4ICsgYmVhbVcgKiAxLjkgKyAyOCwgc2hhZnQueSArIGJlYW1IKTtcbiAgICAgIHRoaXMuZGVwdGhHZngubGluZVRvKGJ4ICsgMTgsIHNoYWZ0LnkgKyBiZWFtSCk7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmNsb3NlUGF0aCgpO1xuICAgICAgdGhpcy5kZXB0aEdmeC5maWxsUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEhvcml6b250YWwgZGVwdGggYmFuZCBsaW5lcyArIGxhYmVsc1xuICAgIGNvbnN0IG1heFNjYWxlID0gTWF0aC5tYXgoMTAwLCB0aGlzLnZpcy5tYXhTY2FsZURlcHRoTSk7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5kZXB0aExhYmVscykge1xuICAgICAgY29uc3QgZCA9IGxibC5nZXREYXRhKCdkZXB0aE0nKSBhcyBudW1iZXI7XG4gICAgICBpZiAoaXNUaXRsZSB8fCBkID4gbWF4U2NhbGUpIHtcbiAgICAgICAgbGJsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHkgPSB0aGlzLmRlcHRoVG9ZKGQsIHNoYWZ0KTtcbiAgICAgIHRoaXMuZGVwdGhHZngubGluZVN0eWxlKDEsIDB4NjJkNmYwLCBkID09PSAwID8gMC40NSA6IDAuMik7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5kZXB0aEdmeC5tb3ZlVG8oc2hhZnQueCArIDgsIHkpO1xuICAgICAgdGhpcy5kZXB0aEdmeC5saW5lVG8oc2hhZnQueCArIHNoYWZ0LncgLSA4LCB5KTtcbiAgICAgIHRoaXMuZGVwdGhHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBsYmwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGxibC5zZXRQb3NpdGlvbihzaGFmdC54ICsgMTAsIHkgLSA5KTtcbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgZGVwdGggbGFzZXIgYmFuZFxuICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLmRlcHRoVG9ZKHRoaXMudmlzLnRhcmdldERlcHRoTSwgc2hhZnQpO1xuICAgIGNvbnN0IGJlYWNvblggPSBpc1RpdGxlID8gVyAqIDAuOCA6IHNoYWZ0LnggKyBzaGFmdC53ICogMC41NDtcbiAgICBjb25zdCBiZWFjb25ZID0gaXNUaXRsZSA/IEggKiAwLjY4IDogdGFyZ2V0WTtcblxuICAgIGlmICghaXNUaXRsZSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjIpO1xuICAgICAgdGhpcy5kZXB0aEdmeC5maWxsU3R5bGUoMHhmZmM4NTcsIDAuMDggKyBwdWxzZSAqIDAuMDYpO1xuICAgICAgdGhpcy5kZXB0aEdmeC5maWxsUmVjdChzaGFmdC54LCB0YXJnZXRZIC0gMTIsIHNoYWZ0LncsIDI0KTtcbiAgICAgIHRoaXMuZGVwdGhHZngubGluZVN0eWxlKDIsIDB4ZmZkMTY2LCAwLjcyICsgcHVsc2UgKiAwLjI1KTtcbiAgICAgIHRoaXMuZGVwdGhHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmRlcHRoR2Z4Lm1vdmVUbyhzaGFmdC54ICsgNiwgdGFyZ2V0WSk7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmxpbmVUbyhzaGFmdC54ICsgc2hhZnQudyAtIDYsIHRhcmdldFkpO1xuICAgICAgdGhpcy5kZXB0aEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIHRoaXMudGFyZ2V0TGFiZWxcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFRleHQoYFRBUkdFVCAke3RoaXMudmlzLnRhcmdldERlcHRoTX1tIFx1MDBCNyAkeygxICsgdGhpcy52aXMudGFyZ2V0RGVwdGhNIC8gMTApLnRvRml4ZWQoMSl9IGF0bWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihzaGFmdC54ICsgc2hhZnQudyAtIDEwLCB0YXJnZXRZIC0gMTYpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhcmdldExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFJlc2N1ZSBCZWFjb24gc3ByaXRlXG4gICAgY29uc3QgYmVhY29uU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoaXNUaXRsZSA/IEggKiAwLjE0IDogc2hhZnQudyAqIDAuMTYpIC8gMjU2LCAwLjE2LCAwLjQyKTtcbiAgICBjb25zdCBib2JCZWFjb24gPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjEpICogMztcbiAgICB0aGlzLmJlYWNvblNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKGJlYWNvblgsIGJlYWNvblkgKyBib2JCZWFjb24pXG4gICAgICAuc2V0U2NhbGUoYmVhY29uU2NhbGUpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIC8vIFJlc2N1ZSBEaXZlciBzcHJpdGUgKyBzdXJmYWNlIHRldGhlciBsaW5lXG4gICAgY29uc3QgZGl2ZXJYID0gaXNUaXRsZSA/IFcgKiAwLjIgOiBzaGFmdC54ICsgc2hhZnQudyAqIDAuNTI7XG4gICAgY29uc3QgZGl2ZXJCYXNlWSA9IGlzVGl0bGUgPyBIICogMC40NiA6IHRoaXMuZGVwdGhUb1kodGhpcy52aXMuZGl2ZXJEZXB0aE0sIHNoYWZ0KTtcbiAgICBjb25zdCBib2JEaXZlciA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuOCkgKiAodGhpcy52aXMucGhhc2UgPT09ICdibGVuZGluZycgPyA0IDogMik7XG4gICAgY29uc3QgZGl2ZXJTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKChpc1RpdGxlID8gSCAqIDAuMjQgOiBNYXRoLm1pbihzaGFmdC53ICogMC4yOCwgc2hhZnQuaCAqIDAuMTkpKSAvIDUxMiwgMC4xMywgMC4zNCk7XG5cbiAgICBpZiAoIWlzVGl0bGUpIHtcbiAgICAgIGNvbnN0IHN1cmZhY2VZID0gdGhpcy5kZXB0aFRvWSgwLCBzaGFmdCk7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmxpbmVTdHlsZSgyLCAweGZmZGY2YiwgMC41NSk7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5kZXB0aEdmeC5tb3ZlVG8oZGl2ZXJYIC0gOCwgc3VyZmFjZVkgLSAxNik7XG4gICAgICB0aGlzLmRlcHRoR2Z4LmxpbmVUbyhkaXZlclggLSA2LCBkaXZlckJhc2VZICsgYm9iRGl2ZXIgLSAxMik7XG4gICAgICB0aGlzLmRlcHRoR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICB0aGlzLmRpdmVyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oZGl2ZXJYLCBkaXZlckJhc2VZICsgYm9iRGl2ZXIpXG4gICAgICAuc2V0U2NhbGUoZGl2ZXJTY2FsZSlcbiAgICAgIC5zZXRSb3RhdGlvbihcbiAgICAgICAgdGhpcy52aXMucGhhc2UgPT09ICdkZXNjZW5kaW5nJ1xuICAgICAgICAgID8gMC4xNFxuICAgICAgICAgIDogdGhpcy52aXMucGhhc2UgPT09ICdhc2NlbmRpbmcnIHx8IHRoaXMudmlzLnBoYXNlID09PSAnYWJvcnRpbmcnXG4gICAgICAgICAgICA/IC0wLjE0XG4gICAgICAgICAgICA6IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNikgKiAwLjA1XG4gICAgICApO1xuXG4gICAgaWYgKHRoaXMudmlzLmFib3J0aW5nIHx8IHRoaXMucmVkRmxhc2hBbHBoYSA+IDAuMTUpIHtcbiAgICAgIHRoaXMuZGl2ZXJTcHJpdGUuc2V0VGludCgweGZmNmI4MSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnZpcy5oeWJyaWRCb29zdCAmJiB0aGlzLnZpcy5waGFzZSA9PT0gJ2Rlc2NlbmRpbmcnKSB7XG4gICAgICB0aGlzLmRpdmVyU3ByaXRlLnNldFRpbnQoMHhmZmUwODIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRpdmVyU3ByaXRlLmNsZWFyVGludCgpO1xuICAgIH1cblxuICAgIGlmICghaXNUaXRsZSkge1xuICAgICAgdGhpcy5kaXZlckJhZGdlXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRUZXh0KGAke3RoaXMudmlzLmRpdmVyRGVwdGhNLnRvRml4ZWQoMSl9bWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihkaXZlclgsIGRpdmVyQmFzZVkgKyBib2JEaXZlciAtIGRpdmVyU2NhbGUgKiAyMTApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRpdmVyQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gU29uYXIgcmluZ3NcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaW5ncykge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi41LCByLmNvbG9yLCByLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gQnViYmxlc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1YmJsZXMpIHtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKGIuY29sb3IsIGIuYWxwaGEgKiAwLjQ1KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDEsIDB4ZmZmZmZmLCBiLmFscGhhICogMC43NSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICB9XG5cbiAgICAvLyBSZWQgYWJvcnQgb3ZlcmxheSBpbnNpZGUgb2NlYW4gc2hhZnRcbiAgICBpZiAoIWlzVGl0bGUgJiYgdGhpcy5yZWRGbGFzaEFscGhhID4gMC4wMSkge1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZjJhNGQsIHRoaXMucmVkRmxhc2hBbHBoYSAqIDAuMzUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsUmVjdChzaGFmdC54LCBzaGFmdC55LCBzaGFmdC53LCBzaGFmdC5oKTtcbiAgICB9XG5cbiAgICAvLyBTaG93Y2FzZSAzIGNvbG9yLWNvZGVkIGdhcyBjeWxpbmRlcnMgb24gdGhlIFRpdGxlIHNjcmVlbjsgZHVyaW5nIGdhbWVwbGF5IHRoZXkgcmVuZGVyIGNyaXNwbHkgaW4gRE9NIHNsb3RzXG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIGNvbnN0IHRhbmtPcmRlcjogR2FzS2V5W10gPSBbJ28yJywgJ24yJywgJ2hlJ107XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoSCAqIDAuMjQpIC8gNTEyLCAwLjE2LCAwLjM2KTtcbiAgICAgIHRhbmtPcmRlci5mb3JFYWNoKChnYXMsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLnRhbmtTcHJpdGVzW2dhc107XG4gICAgICAgIGNvbnN0IHR4ID0gVyAqIDAuMTQgKyBpZHggKiAoVyAqIDAuMDU1KTtcbiAgICAgICAgY29uc3QgdHkgPSBIICogMC43OCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOCArIGlkeCkgKiA0O1xuICAgICAgICBzcHJpdGUuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbih0eCwgdHkpLnNldFNjYWxlKGJhc2VTY2FsZSk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgKFsnbzInLCAnbjInLCAnaGUnXSBhcyBHYXNLZXlbXSkuZm9yRWFjaCgoZ2FzKSA9PiB7XG4gICAgICAgIHRoaXMudGFua1Nwcml0ZXNbZ2FzXS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFN0ZWFtIHB1cmdlIHBhcnRpY2xlcyBvdmVyIHRhbmsgYmF5XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RlYW0pIHtcbiAgICAgIHRoaXMudGFua0dmeC5maWxsU3R5bGUocy5jb2xvciwgcy5hbHBoYSAqIDAuNjUpO1xuICAgICAgdGhpcy50YW5rR2Z4LmZpbGxDaXJjbGUocy54LCBzLnksIHMucik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgR0FTX1BSRVNFVFMgfSBmcm9tICcuL2NoZW1pc3RyeSc7XG5pbXBvcnQge1xuICBEaXZlTWlzc2lvbixcbiAgRGl2ZU91dGNvbWUsXG4gIERpdmVQaGFzZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FzS2V5LFxuICBHYXNNaXgsXG4gIFNhZmV0eUFzc2Vzc21lbnQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQWN0aW9ucyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvbkdhc0NoYW5nZTogKGdhczogR2FzS2V5LCB2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkdhc1N0ZXA6IChnYXM6IEdhc0tleSwgZGVsdGE6IG51bWJlcikgPT4gdm9pZDtcbiAgb25QcmVzZXRTZWxlY3Q6IChtaXg6IEdhc01peCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVCb29zdDogKCkgPT4gdm9pZDtcbiAgb25QdXJnZTogKCkgPT4gdm9pZDtcbiAgb25TZW5kRGl2ZXI6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dE9yUmV0cnk6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydFJ1bjogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZUVuZGxlc3M6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYWN0aW9uczogVUlBY3Rpb25zO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFRvcCB0ZWxlbWV0cnlcbiAgcHJpdmF0ZSBlbE1pc3Npb25UaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUYXJnZXREZXB0aDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxMaXZlczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIaWdoU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIERhbHRvbiByZWFkb3V0XG4gIHByaXZhdGUgZWxFcXVhdGlvbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNaXhOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1pc3Npb25CcmllZjogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gR2FzIGNvbnRyb2xzXG4gIHByaXZhdGUgZ2FzRWxzOiBSZWNvcmQ8XG4gICAgR2FzS2V5LFxuICAgIHtcbiAgICAgIGNhcmQ6IEhUTUxFbGVtZW50O1xuICAgICAgcGN0OiBIVE1MRWxlbWVudDtcbiAgICAgIGZyYWM6IEhUTUxFbGVtZW50O1xuICAgICAgcHA6IEhUTUxFbGVtZW50O1xuICAgICAgYmFyRmlsbDogSFRNTEVsZW1lbnQ7XG4gICAgICB2QmFyRmlsbDogSFRNTEVsZW1lbnQ7XG4gICAgICBzYWZlUmFuZ2U6IEhUTUxFbGVtZW50O1xuICAgICAgYmFkZ2U6IEhUTUxFbGVtZW50O1xuICAgICAgc2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICAgICAgYnRuTWludXM6IEhUTUxCdXR0b25FbGVtZW50O1xuICAgICAgYnRuUGx1czogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgfVxuICA+O1xuXG4gIC8vIFByZXNldHMgJiB2YWx2ZXNcbiAgcHJpdmF0ZSBwcmVzZXRCdG5zOiB7IGJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7IG1peDogR2FzTWl4IH1bXSA9IFtdO1xuICBwcml2YXRlIGJ0bkJvb3N0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QdXJnZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2VuZDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTYWZldHlCYW5uZXI6IEhUTUxFbGVtZW50O1xuXG4gIC8vIE1vZGFsIGVsZW1lbnRzXG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTdWJ0aXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFByaW1hcnlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG1vZGFsU2Vjb25kYXJ5QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihhY3Rpb25zOiBVSUFjdGlvbnMpIHtcbiAgICB0aGlzLmFjdGlvbnMgPSBhY3Rpb25zO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLnJlcSgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMucmVxKCdodWQtcm9vdCcpO1xuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gdGhpcy5yZXEoJ21vZGFsLW92ZXJsYXknKTtcblxuICAgIHRoaXMuZWxNaXNzaW9uVGl0bGUgPSB0aGlzLnJlcSgnaHVkLW1pc3Npb24tdGl0bGUnKTtcbiAgICB0aGlzLmVsVGFyZ2V0RGVwdGggPSB0aGlzLnJlcSgnaHVkLXRhcmdldC1kZXB0aCcpO1xuICAgIHRoaXMuZWxMaXZlcyA9IHRoaXMucmVxKCdodWQtbGl2ZXMnKTtcbiAgICB0aGlzLmVsU2NvcmUgPSB0aGlzLnJlcSgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5lbEhpZ2hTY29yZSA9IHRoaXMucmVxKCdodWQtaGlnaHNjb3JlJyk7XG4gICAgdGhpcy5idG5NdXRlID0gdGhpcy5yZXEoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmVsRXF1YXRpb24gPSB0aGlzLnJlcSgnZGFsdG9uLWVxdWF0aW9uJyk7XG4gICAgdGhpcy5lbE1peE5hbWUgPSB0aGlzLnJlcSgnbWl4LWNsYXNzaWZpY2F0aW9uJyk7XG4gICAgdGhpcy5lbE1pc3Npb25CcmllZiA9IHRoaXMucmVxKCdtaXNzaW9uLWJyaWVmJyk7XG5cbiAgICB0aGlzLmdhc0VscyA9IHtcbiAgICAgIG8yOiB0aGlzLmJpbmRHYXNDYXJkKCdvMicpLFxuICAgICAgbjI6IHRoaXMuYmluZEdhc0NhcmQoJ24yJyksXG4gICAgICBoZTogdGhpcy5iaW5kR2FzQ2FyZCgnaGUnKSxcbiAgICB9O1xuXG4gICAgY29uc3QgcHJlc2V0Um93ID0gdGhpcy5yZXEoJ3ByZXNldC1yb3cnKTtcbiAgICBwcmVzZXRSb3cuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBwIG9mIEdBU19QUkVTRVRTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3ByZXNldC1idG4nO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInByZXNldC1uYW1lXCI+JHtwLmxhYmVsfTwvc3Bhbj48c3BhbiBjbGFzcz1cInByZXNldC1zdWJcIj4ke3Auc2hvcnREZXNjfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uUHJlc2V0U2VsZWN0KHsgLi4ucC5taXggfSkpO1xuICAgICAgcHJlc2V0Um93LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnByZXNldEJ0bnMucHVzaCh7IGJ0biwgbWl4OiBwLm1peCB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0bkJvb3N0ID0gdGhpcy5yZXEoJ2J0bi1ib29zdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUHVyZ2UgPSB0aGlzLnJlcSgnYnRuLXB1cmdlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5TZW5kID0gdGhpcy5yZXEoJ2J0bi1zZW5kJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbFNhZmV0eUJhbm5lciA9IHRoaXMucmVxKCdzYWZldHktYmFubmVyJyk7XG5cbiAgICB0aGlzLm1vZGFsVGl0bGUgPSB0aGlzLnJlcSgnbW9kYWwtdGl0bGUnKTtcbiAgICB0aGlzLm1vZGFsU3VidGl0bGUgPSB0aGlzLnJlcSgnbW9kYWwtc3VidGl0bGUnKTtcbiAgICB0aGlzLm1vZGFsQm9keSA9IHRoaXMucmVxKCdtb2RhbC1ib2R5Jyk7XG4gICAgdGhpcy5tb2RhbFN0YXJzID0gdGhpcy5yZXEoJ21vZGFsLXN0YXJzJyk7XG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4gPSB0aGlzLnJlcSgnbW9kYWwtcHJpbWFyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuID0gdGhpcy5yZXEoJ21vZGFsLXNlY29uZGFyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucmVxKCdidG4tc3RhcnQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmJ0bkJvb3N0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlQm9vc3QoKSk7XG4gICAgdGhpcy5idG5QdXJnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblB1cmdlKCkpO1xuICAgIHRoaXMuYnRuU2VuZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblNlbmREaXZlcigpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uTmV4dE9yUmV0cnkoKSk7XG4gICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblJlc3RhcnRSdW4oKSk7XG4gIH1cblxuICBwcml2YXRlIHJlcShpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRHYXNDYXJkKGdhczogR2FzS2V5KSB7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMucmVxKGBjYXJkLSR7Z2FzfWApO1xuICAgIGNvbnN0IHBjdCA9IHRoaXMucmVxKGBwY3QtJHtnYXN9YCk7XG4gICAgY29uc3QgZnJhYyA9IHRoaXMucmVxKGBmcmFjLSR7Z2FzfWApO1xuICAgIGNvbnN0IHBwID0gdGhpcy5yZXEoYHBwLSR7Z2FzfWApO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLnJlcShgYmFyLSR7Z2FzfWApO1xuICAgIGNvbnN0IHZCYXJGaWxsID0gdGhpcy5yZXEoYHZiYXItJHtnYXN9YCk7XG4gICAgY29uc3Qgc2FmZVJhbmdlID0gdGhpcy5yZXEoYHJhbmdlLSR7Z2FzfWApO1xuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5yZXEoYGJhZGdlLSR7Z2FzfWApO1xuICAgIGNvbnN0IHNsaWRlciA9IHRoaXMucmVxKGBzbGlkZXItJHtnYXN9YCkgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICBjb25zdCBidG5NaW51cyA9IHRoaXMucmVxKGBtaW51cy0ke2dhc31gKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBjb25zdCBidG5QbHVzID0gdGhpcy5yZXEoYHBsdXMtJHtnYXN9YCkgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICBzbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25HYXNDaGFuZ2UoZ2FzLCBOdW1iZXIoc2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgYnRuTWludXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25HYXNTdGVwKGdhcywgLTEpKTtcbiAgICBidG5QbHVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uR2FzU3RlcChnYXMsIDEpKTtcblxuICAgIHJldHVybiB7IGNhcmQsIHBjdCwgZnJhYywgcHAsIGJhckZpbGwsIHZCYXJGaWxsLCBzYWZlUmFuZ2UsIGJhZGdlLCBzbGlkZXIsIGJ0bk1pbnVzLCBidG5QbHVzIH07XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhcnRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGJ0biA9IHRoaXMucmVxKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBidG4uZGlzYWJsZWQgPSAhcmVhZHk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHBhcmFtczoge1xuICAgIHNjcmVlbjogR2FtZVNjcmVlbjtcbiAgICBwaGFzZTogRGl2ZVBoYXNlO1xuICAgIG1pc3Npb246IERpdmVNaXNzaW9uO1xuICAgIG1pc3Npb25JbmRleDogbnVtYmVyO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgaGlnaFNjb3JlOiBudW1iZXI7XG4gICAgbGl2ZXM6IG51bWJlcjtcbiAgICBtaXg6IEdhc01peDtcbiAgICBoeWJyaWRCb29zdDogYm9vbGVhbjtcbiAgICBhc3Nlc3NtZW50OiBTYWZldHlBc3Nlc3NtZW50O1xuICAgIG11dGVkOiBib29sZWFuO1xuICAgIGxhc3RPdXRjb21lOiBEaXZlT3V0Y29tZSB8IG51bGw7XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCB7XG4gICAgICBzY3JlZW4sXG4gICAgICBwaGFzZSxcbiAgICAgIG1pc3Npb24sXG4gICAgICBtaXNzaW9uSW5kZXgsXG4gICAgICBzY29yZSxcbiAgICAgIGhpZ2hTY29yZSxcbiAgICAgIGxpdmVzLFxuICAgICAgbWl4LFxuICAgICAgaHlicmlkQm9vc3QsXG4gICAgICBhc3Nlc3NtZW50LFxuICAgICAgbXV0ZWQsXG4gICAgICBsYXN0T3V0Y29tZSxcbiAgICB9ID0gcGFyYW1zO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuID09PSAndGl0bGUnKTtcblxuICAgIC8vIFRvcCB0ZWxlbWV0cnlcbiAgICBjb25zdCB0b3RhbFN0ciA9IG1pc3Npb25JbmRleCA8IDYgPyBgJHttaXNzaW9uSW5kZXggKyAxfS82YCA6IGAjJHttaXNzaW9uSW5kZXggKyAxfWA7XG4gICAgdGhpcy5lbE1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9IGBNSVNTSU9OICR7dG90YWxTdHJ9IFx1MDBCNyAke21pc3Npb24ubmFtZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgdGhpcy5lbFRhcmdldERlcHRoLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5kZXB0aE19bSBcdTAwQjcgJHsoMSArIG1pc3Npb24uZGVwdGhNIC8gMTApLnRvRml4ZWQoMSl9IGF0bWA7XG4gICAgdGhpcy5lbExpdmVzLmlubmVySFRNTCA9IEFycmF5LmZyb20oeyBsZW5ndGg6IDMgfSwgKF8sIGkpID0+XG4gICAgICBgPHNwYW4gY2xhc3M9XCJsaWZlLXBpcCAke2kgPCBsaXZlcyA/ICdhbGl2ZScgOiAnbG9zdCd9XCI+XHUyNUNGPC9zcGFuPmBcbiAgICApLmpvaW4oJycpO1xuICAgIHRoaXMuZWxTY29yZS50ZXh0Q29udGVudCA9IGAke3Njb3JlfWA7XG4gICAgdGhpcy5lbEhpZ2hTY29yZS50ZXh0Q29udGVudCA9IGBCRVNUICR7aGlnaFNjb3JlfWA7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQVVESU8gT0ZGJyA6ICdBVURJTyBPTic7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ211dGVkJywgbXV0ZWQpO1xuXG4gICAgLy8gRGFsdG9uJ3MgTGF3IGxpdmUgZXF1YXRpb24gc3RyaXBcbiAgICBjb25zdCBwID0gYXNzZXNzbWVudC5wcmVzc3VyZXM7XG4gICAgY29uc3QgYm9vc3RUYWcgPSBoeWJyaWRCb29zdCA/IGAgKyAwLjM1IEJPT1NUYCA6ICcnO1xuICAgIHRoaXMuZWxFcXVhdGlvbi5pbm5lckhUTUwgPVxuICAgICAgYFA8c3ViPnRvdGFsPC9zdWI+ID0gMSArICR7bWlzc2lvbi5kZXB0aE19LzEwJHtib29zdFRhZ30gPSA8c3Ryb25nPiR7cC5wVG90YWwudG9GaXhlZCgyKX0gYXRtPC9zdHJvbmc+ICZuYnNwO3wmbmJzcDsgXHUwM0EzWCA9IDxzdHJvbmc+JHsoKG1peC5vMiArIG1peC5uMiArIG1peC5oZSkgLyAxMDApLnRvRml4ZWQoMil9PC9zdHJvbmc+YDtcbiAgICB0aGlzLmVsTWl4TmFtZS50ZXh0Q29udGVudCA9IGFzc2Vzc21lbnQubWl4TGFiZWwudG9VcHBlckNhc2UoKTtcbiAgICB0aGlzLmVsTWlzc2lvbkJyaWVmLnRleHRDb250ZW50ID0gbWlzc2lvbi5icmllZjtcblxuICAgIC8vIFVwZGF0ZSBPMiwgTjIsIEhlIGN5bGluZGVyIGNhcmRzXG4gICAgY29uc3QgY29udHJvbHNMb2NrZWQgPSBwaGFzZSAhPT0gJ2JsZW5kaW5nJyB8fCBzY3JlZW4gIT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc1B1cmdpbmcgPSBwaGFzZSA9PT0gJ3B1cmdpbmcnO1xuICAgIHRoaXMudXBkYXRlR2FzQ2FyZCgnbzInLCBtaXgubzIsIHAucE8yLCBhc3Nlc3NtZW50Lm1heFNhZmVQbzIsIGFzc2Vzc21lbnQubzJTdGF0dXMsIGNvbnRyb2xzTG9ja2VkLCAyLjAsIGlzUHVyZ2luZywgaHlicmlkQm9vc3QpO1xuICAgIHRoaXMudXBkYXRlR2FzQ2FyZCgnbjInLCBtaXgubjIsIHAucE4yLCBhc3Nlc3NtZW50Lm1heFNhZmVQbjIsIGFzc2Vzc21lbnQubjJTdGF0dXMsIGNvbnRyb2xzTG9ja2VkLCA1LjUsIGlzUHVyZ2luZywgZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlR2FzQ2FyZCgnaGUnLCBtaXguaGUsIHAucEhlLCA5OSwgJ3NhZmUnLCBjb250cm9sc0xvY2tlZCwgMTAuMCwgaXNQdXJnaW5nLCBmYWxzZSk7XG5cbiAgICAvLyBQcmVzZXRzIGhpZ2hsaWdodFxuICAgIGZvciAoY29uc3QgaXRlbSBvZiB0aGlzLnByZXNldEJ0bnMpIHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9XG4gICAgICAgIGl0ZW0ubWl4Lm8yID09PSBtaXgubzIgJiYgaXRlbS5taXgubjIgPT09IG1peC5uMiAmJiBpdGVtLm1peC5oZSA9PT0gbWl4LmhlO1xuICAgICAgaXRlbS5idG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYWN0aXZlKTtcbiAgICAgIGl0ZW0uYnRuLmRpc2FibGVkID0gY29udHJvbHNMb2NrZWQ7XG4gICAgfVxuXG4gICAgLy8gSHlicmlkIEJvb3N0ICYgRW1lcmdlbmN5IFB1cmdlIGJ1dHRvbnNcbiAgICB0aGlzLmJ0bkJvb3N0LmRpc2FibGVkID0gY29udHJvbHNMb2NrZWQ7XG4gICAgdGhpcy5idG5Cb29zdC5jbGFzc0xpc3QudG9nZ2xlKCdhcm1lZCcsIGh5YnJpZEJvb3N0KTtcbiAgICB0aGlzLmJ0bkJvb3N0LmlubmVySFRNTCA9IGh5YnJpZEJvb3N0XG4gICAgICA/IGA8c3BhbiBjbGFzcz1cInZhbHZlLXRpdGxlXCI+SFlCUklEIEJPT1NUOiBBUk1FRDwvc3Bhbj48c3BhbiBjbGFzcz1cInZhbHZlLXN1YlwiPjEuOFx1MDBENyBTUEQgXHUwMEI3ICs1MCUgXHUwMEI3IE9cdTIwODJcdTIyNjQxLjI8L3NwYW4+YFxuICAgICAgOiBgPHNwYW4gY2xhc3M9XCJ2YWx2ZS10aXRsZVwiPkhZQlJJRCBCT09TVDogT0ZGPC9zcGFuPjxzcGFuIGNsYXNzPVwidmFsdmUtc3ViXCI+UklTSyArMC4zNSBhdG0gXHUwMEI3IEJPTlVTIFBUUzwvc3Bhbj5gO1xuXG4gICAgdGhpcy5idG5QdXJnZS5kaXNhYmxlZCA9IGNvbnRyb2xzTG9ja2VkO1xuXG4gICAgLy8gU2FmZXR5IHN0YXR1cyBiYW5uZXJcbiAgICBpZiAocGhhc2UgPT09ICdwdXJnaW5nJykge1xuICAgICAgdGhpcy5lbFNhZmV0eUJhbm5lci5jbGFzc05hbWUgPSAnc2FmZXR5LWJhbm5lciBwdXJnaW5nJztcbiAgICAgIHRoaXMuZWxTYWZldHlCYW5uZXIudGV4dENvbnRlbnQgPSAnVkVOVElORyBNQU5JRk9MRC4uLiBSRVNFVFRJTkcgVE8gQ0xFQU4gQUlSICgtNTAgUFRTKSc7XG4gICAgfSBlbHNlIGlmIChhc3Nlc3NtZW50LmlzU2FmZSkge1xuICAgICAgdGhpcy5lbFNhZmV0eUJhbm5lci5jbGFzc05hbWUgPSAnc2FmZXR5LWJhbm5lciBzYWZlJztcbiAgICAgIHRoaXMuZWxTYWZldHlCYW5uZXIudGV4dENvbnRlbnQgPSBoeWJyaWRCb29zdFxuICAgICAgICA/IGBCT09TVEVEIE1JWCBTQUZFIEZPUiAke21pc3Npb24uZGVwdGhNfW0gXHUyMDE0IFJFQURZIEZPUiBGQVNUIERFU0NFTlRgXG4gICAgICAgIDogYE1JWCBTQUZFIEZPUiAke21pc3Npb24uZGVwdGhNfW0gKCR7YXNzZXNzbWVudC5taXhMYWJlbC50b1VwcGVyQ2FzZSgpfSkgXHUyMDE0IFJFQURZIFRPIERFU0NFTkRgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsU2FmZXR5QmFubmVyLmNsYXNzTmFtZSA9ICdzYWZldHktYmFubmVyIGRhbmdlcic7XG4gICAgICB0aGlzLmVsU2FmZXR5QmFubmVyLnRleHRDb250ZW50ID0gYFVOU0FGRTogJHthc3Nlc3NtZW50Lndhcm5pbmdzLmpvaW4oJyBcdTAwQjcgJyl9YDtcbiAgICB9XG5cbiAgICAvLyBTZW5kIERpdmVyIENUQVxuICAgIHRoaXMuYnRuU2VuZC5kaXNhYmxlZCA9IGNvbnRyb2xzTG9ja2VkO1xuICAgIHRoaXMuYnRuU2VuZC5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXItY3RhJywgIWFzc2Vzc21lbnQuaXNTYWZlICYmIHBoYXNlID09PSAnYmxlbmRpbmcnKTtcbiAgICBpZiAocGhhc2UgPT09ICdkZXNjZW5kaW5nJykge1xuICAgICAgdGhpcy5idG5TZW5kLnRleHRDb250ZW50ID0gJ0RFU0NFTkRJTkcuLi4nO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdyZXNjdWluZycpIHtcbiAgICAgIHRoaXMuYnRuU2VuZC50ZXh0Q29udGVudCA9ICdSRVNDVUlORyBCRUFDT04uLi4nO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdhc2NlbmRpbmcnKSB7XG4gICAgICB0aGlzLmJ0blNlbmQudGV4dENvbnRlbnQgPSAnQVNDRU5ESU5HLi4uJztcbiAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAnYWJvcnRpbmcnKSB7XG4gICAgICB0aGlzLmJ0blNlbmQudGV4dENvbnRlbnQgPSAnRU1FUkdFTkNZIEFCT1JUISc7XG4gICAgfSBlbHNlIGlmIChwaGFzZSA9PT0gJ3B1cmdpbmcnKSB7XG4gICAgICB0aGlzLmJ0blNlbmQudGV4dENvbnRlbnQgPSAnUFVSR0lORy4uLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuU2VuZC50ZXh0Q29udGVudCA9IGFzc2Vzc21lbnQuaXNTYWZlID8gJ1NFTkQgRElWRVInIDogJ1NFTkQgRElWRVIgKFVOU0FGRSEpJztcbiAgICB9XG5cbiAgICAvLyBNb2RhbCBoYW5kbGluZyAoTWlzc2lvbiBSZXN1bHQsIEdhbWUgT3ZlciwgVmljdG9yeSlcbiAgICBpZiAoc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTmFtZSA9ICdtb2RhbC1vdmVybGF5IGZhaWwnO1xuICAgICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ1JFU0NVRSBNSVNTSU9OIEZBSUxFRCc7XG4gICAgICB0aGlzLm1vZGFsU3VidGl0bGUudGV4dENvbnRlbnQgPSBgRmluYWwgU2NvcmU6ICR7c2NvcmV9IHB0cyBcdTAwQjcgSGlnaCBTY29yZTogJHtoaWdoU2NvcmV9IHB0c2A7XG4gICAgICB0aGlzLm1vZGFsU3RhcnMudGV4dENvbnRlbnQgPSAnJztcbiAgICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID0gbGFzdE91dGNvbWVcbiAgICAgICAgPyBgJHtsYXN0T3V0Y29tZS5kaWFnbm9zaXN9IEFsbCAzIGRpdmUgYXR0ZW1wdHMgd2VyZSBleGhhdXN0ZWQuIEFkanVzdCBtb2xlIGZyYWN0aW9ucyBzbyBQX08yIHN0YXlzIDAuMjFcdTIwMTMxLjQwIGF0bSBhbmQgUF9OMiBcdTIyNjQgMy4yMCBhdG0uYFxuICAgICAgICA6ICdBbGwgMyBkaXZlIGF0dGVtcHRzIHdlcmUgZXhoYXVzdGVkLic7XG4gICAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi50ZXh0Q29udGVudCA9ICdQTEFZIEFHQUlOJztcbiAgICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLm9uY2xpY2sgPSAoKSA9PiB0aGlzLmFjdGlvbnMub25SZXN0YXJ0UnVuKCk7XG4gICAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAoc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NOYW1lID0gJ21vZGFsLW92ZXJsYXkgc3VjY2Vzcyc7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSAnQUxMIDYgUkVTQ1VFUyBDT01QTEVURSEnO1xuICAgICAgdGhpcy5tb2RhbFN1YnRpdGxlLnRleHRDb250ZW50ID0gYE1hc3RlciBHYXMgQmxlbmRlciBcdTAwQjcgU2NvcmU6ICR7c2NvcmV9IHB0c2A7XG4gICAgICB0aGlzLm1vZGFsU3RhcnMudGV4dENvbnRlbnQgPSAnXHUyNjA1IFx1MjYwNSBcdTI2MDUnO1xuICAgICAgdGhpcy5tb2RhbEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnWW91IG1hc3RlcmVkIERhbHRvblx1MjAxOXMgTGF3IGFjcm9zcyBldmVyeSBvY2VhbiBkZXB0aCBiYW5kIGZyb20gMTVtIHRvIDEwMG0uIENvbnRpbnVlIGludG8gRW5kbGVzcyBEZWVwIFJlc2N1ZSBvciBzdGFydCBhIGZyZXNoIHJ1biEnO1xuICAgICAgdGhpcy5tb2RhbFByaW1hcnlCdG4udGV4dENvbnRlbnQgPSAnRU5ETEVTUyBERUVQIFJFU0NVRSc7XG4gICAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi5vbmNsaWNrID0gKCkgPT4gdGhpcy5hY3Rpb25zLm9uQ29udGludWVFbmRsZXNzKCk7XG4gICAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLnRleHRDb250ZW50ID0gJ1BMQVkgQUdBSU4nO1xuICAgICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxTZWNvbmRhcnlCdG4ub25jbGljayA9ICgpID0+IHRoaXMuYWN0aW9ucy5vblJlc3RhcnRSdW4oKTtcbiAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAncmVzdWx0JyAmJiBsYXN0T3V0Y29tZSkge1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc05hbWUgPSBgbW9kYWwtb3ZlcmxheSAke2xhc3RPdXRjb21lLnN1Y2Nlc3MgPyAnc3VjY2VzcycgOiAnZmFpbCd9YDtcbiAgICAgIGlmIChsYXN0T3V0Y29tZS5zdWNjZXNzKSB7XG4gICAgICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGBSRVNDVUUgQ09NUExFVEUgXHUwMEI3ICR7bGFzdE91dGNvbWUubWlzc2lvbi5kZXB0aE19bWA7XG4gICAgICAgIHRoaXMubW9kYWxTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGArJHtsYXN0T3V0Y29tZS5wb2ludHNFYXJuZWR9IFBUUyR7bGFzdE91dGNvbWUuaHlicmlkQm9vc3QgPyAnIChIWUJSSUQgQk9PU1QgQk9OVVMhKScgOiAnJ31gO1xuICAgICAgICB0aGlzLm1vZGFsU3RhcnMudGV4dENvbnRlbnQgPSAnXHUyNjA1Jy5yZXBlYXQobGFzdE91dGNvbWUuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBsYXN0T3V0Y29tZS5zdGFycyk7XG4gICAgICAgIGNvbnN0IGxwID0gbGFzdE91dGNvbWUuYXNzZXNzbWVudC5wcmVzc3VyZXM7XG4gICAgICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID1cbiAgICAgICAgICBgJHtsYXN0T3V0Y29tZS5hc3Nlc3NtZW50Lm1peExhYmVsfSB2ZXJpZmllZCBhdCAke2xwLnBUb3RhbC50b0ZpeGVkKDIpfSBhdG06IGAgK1xuICAgICAgICAgIGBQX08yID0gJHtscC5wTzIudG9GaXhlZCgyKX0gYXRtLCBQX04yID0gJHtscC5wTjIudG9GaXhlZCgyKX0gYXRtLCBQX0hlID0gJHtscC5wSGUudG9GaXhlZCgyKX0gYXRtLmA7XG4gICAgICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLnRleHRDb250ZW50ID0gJ05FWFQgTUlTU0lPTic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgRElWRSBBQk9SVEVEIEFUICR7bGFzdE91dGNvbWUuYWJvcnREZXB0aE0gPz8gbGFzdE91dGNvbWUubWlzc2lvbi5kZXB0aE19bWA7XG4gICAgICAgIHRoaXMubW9kYWxTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGAxIEF0dGVtcHQgTG9zdCBcdTAwQjcgJHtsaXZlc30gUmVtYWluaW5nYDtcbiAgICAgICAgdGhpcy5tb2RhbFN0YXJzLnRleHRDb250ZW50ID0gJ1x1MjZBMCBVTlNBRkUgR0FTIE1JWCc7XG4gICAgICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID0gbGFzdE91dGNvbWUuZGlhZ25vc2lzO1xuICAgICAgICB0aGlzLm1vZGFsUHJpbWFyeUJ0bi50ZXh0Q29udGVudCA9ICdSRS1CTEVORCBUQU5LJztcbiAgICAgIH1cbiAgICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLm9uY2xpY2sgPSAoKSA9PiB0aGlzLmFjdGlvbnMub25OZXh0T3JSZXRyeSgpO1xuICAgICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVHYXNDYXJkKFxuICAgIGdhczogR2FzS2V5LFxuICAgIHBjdFZhbDogbnVtYmVyLFxuICAgIHBwVmFsOiBudW1iZXIsXG4gICAgbWF4U2FmZTogbnVtYmVyLFxuICAgIHN0YXR1czogc3RyaW5nLFxuICAgIGxvY2tlZDogYm9vbGVhbixcbiAgICBiYXJTY2FsZU1heDogbnVtYmVyLFxuICAgIHB1cmdpbmc6IGJvb2xlYW4sXG4gICAgYm9vc3RlZDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IHRoaXMuZ2FzRWxzW2dhc107XG4gICAgY29uc3QgaXNEYW5nZXIgPSBzdGF0dXMgIT09ICdzYWZlJztcbiAgICBlbC5jYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIGlzRGFuZ2VyKTtcbiAgICBlbC5jYXJkLmNsYXNzTGlzdC50b2dnbGUoJ3B1cmdpbmcnLCBwdXJnaW5nKTtcbiAgICBlbC5jYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2Jvb3N0ZWQnLCBib29zdGVkKTtcbiAgICBlbC5wY3QudGV4dENvbnRlbnQgPSBgJHtwY3RWYWx9JWA7XG4gICAgZWwuZnJhYy50ZXh0Q29udGVudCA9IGBYID0gJHsocGN0VmFsIC8gMTAwKS50b0ZpeGVkKDIpfWA7XG4gICAgZWwucHAudGV4dENvbnRlbnQgPSBgJHtwcFZhbC50b0ZpeGVkKDIpfSBhdG1gO1xuXG4gICAgY29uc3QgZmlsbFBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgKHBwVmFsIC8gYmFyU2NhbGVNYXgpICogMTAwKSk7XG4gICAgZWwuYmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke2ZpbGxQY3QudG9GaXhlZCgxKX0lYDtcbiAgICBlbC52QmFyRmlsbC5zdHlsZS5oZWlnaHQgPSBgJHtNYXRoLm1heCg0LCBwY3RWYWwpfSVgO1xuXG4gICAgaWYgKGdhcyA9PT0gJ28yJykge1xuICAgICAgZWwuc2FmZVJhbmdlLnRleHRDb250ZW50ID0gYFNBRkUgMC4yMVx1MjAxMyR7bWF4U2FmZS50b0ZpeGVkKDIpfWA7XG4gICAgICBlbC5iYWRnZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHN0YXR1cyA9PT0gJ2h5cG94aWEnXG4gICAgICAgICAgPyAnSFlQT1hJQSEnXG4gICAgICAgICAgOiBzdGF0dXMgPT09ICd0b3hpY2l0eSdcbiAgICAgICAgICAgID8gJ08yIFRPWElDISdcbiAgICAgICAgICAgIDogJ1NBRkUnO1xuICAgIH0gZWxzZSBpZiAoZ2FzID09PSAnbjInKSB7XG4gICAgICBlbC5zYWZlUmFuZ2UudGV4dENvbnRlbnQgPSBgU0FGRSBcdTIyNjQgJHttYXhTYWZlLnRvRml4ZWQoMil9YDtcbiAgICAgIGVsLmJhZGdlLnRleHRDb250ZW50ID0gc3RhdHVzID09PSAnbmFyY29zaXMnID8gJ05BUkNPU0lTIScgOiAnU0FGRSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGVsLnNhZmVSYW5nZS50ZXh0Q29udGVudCA9ICdJTkVSVCBESUxVRU5UJztcbiAgICAgIGVsLmJhZGdlLnRleHRDb250ZW50ID0gJ0lORVJUJztcbiAgICB9XG5cbiAgICBlbC5iYWRnZS5jbGFzc05hbWUgPSBgc3RhdHVzLXBpbGwgJHtpc0RhbmdlciA/ICdkYW5nZXInIDogJ3NhZmUnfWA7XG4gICAgZWwuc2xpZGVyLnZhbHVlID0gU3RyaW5nKHBjdFZhbCk7XG4gICAgZWwuc2xpZGVyLmRpc2FibGVkID0gbG9ja2VkO1xuICAgIGVsLmJ0bk1pbnVzLmRpc2FibGVkID0gbG9ja2VkIHx8IHBjdFZhbCA8PSAwO1xuICAgIGVsLmJ0blBsdXMuZGlzYWJsZWQgPSBsb2NrZWQgfHwgcGN0VmFsID49IDEwMDtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNVbkIsTUFBTSxZQUFxQztBQUFBLElBQ3pDLGFBQWE7QUFBQSxJQUNiLFVBQVU7QUFBQSxJQUNWLFlBQVk7QUFBQSxJQUNaLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLGNBQWM7QUFBQSxJQUNkLGNBQWM7QUFBQSxJQUNkLFdBQVc7QUFBQSxFQUNiO0FBRU8sTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEIsTUFBMkI7QUFBQSxJQUMzQixVQUFVLG9CQUFJLElBQTBCO0FBQUEsSUFDeEMsUUFBaUM7QUFBQSxJQUNqQyxRQUFRO0FBQUEsSUFDUixXQUFXO0FBQUEsSUFDWCxhQUFhLG9CQUFJLElBQXFCO0FBQUEsSUFDdEMsaUJBQWlCO0FBQUEsSUFFekIsWUFBWSxlQUFlLE9BQU87QUFDaEMsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixVQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsY0FBTSxXQUFXLE9BQU8sZ0JBQWlCLE9BQWtFO0FBQzNHLFlBQUksVUFBVTtBQUNaLGVBQUssTUFBTSxJQUFJLFNBQVM7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLEtBQUssT0FBTyxLQUFLLElBQUksVUFBVSxhQUFhO0FBQzlDLGFBQUssS0FBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN2QztBQUVBLFVBQUksQ0FBQyxLQUFLLGdCQUFnQjtBQUN4QixhQUFLLGlCQUFpQjtBQUN0QixhQUFLLEtBQUssV0FBVztBQUFBLE1BQ3ZCO0FBRUEsVUFBSSxDQUFDLEtBQUssT0FBTztBQUNmLGNBQU0sS0FBSyxJQUFJLE1BQU0sK0JBQStCO0FBQ3BELFdBQUcsT0FBTztBQUNWLFdBQUcsU0FBUyxLQUFLLFFBQVEsSUFBSTtBQUM3QixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBRUEsVUFBSSxDQUFDLEtBQUssVUFBVTtBQUNsQixhQUFLLFdBQVc7QUFDaEIsWUFBSSxDQUFDLEtBQUssU0FBUyxLQUFLLE9BQU87QUFDN0IsZUFBSyxLQUFLLE1BQU0sS0FBSyxFQUFFLE1BQU0sTUFBTTtBQUFBLFVBQUMsQ0FBQztBQUFBLFFBQ3ZDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVBLE1BQWMsYUFBNEI7QUFDeEMsVUFBSSxDQUFDLEtBQUssSUFBSztBQUNmLFlBQU0sVUFBVSxPQUFPLFFBQVEsU0FBUztBQUN4QyxZQUFNLFFBQVE7QUFBQSxRQUNaLFFBQVEsSUFBSSxPQUFPLENBQUMsTUFBTSxHQUFHLE1BQU07QUFDakMsY0FBSTtBQUNGLGtCQUFNLE9BQU8sTUFBTSxNQUFNLEdBQUc7QUFDNUIsZ0JBQUksQ0FBQyxLQUFLLEdBQUk7QUFDZCxrQkFBTSxNQUFNLE1BQU0sS0FBSyxZQUFZO0FBQ25DLGdCQUFJLENBQUMsS0FBSyxJQUFLO0FBQ2Ysa0JBQU0sVUFBVSxNQUFNLEtBQUssSUFBSSxnQkFBZ0IsR0FBRztBQUNsRCxpQkFBSyxRQUFRLElBQUksTUFBTSxPQUFPO0FBQUEsVUFDaEMsUUFBUTtBQUFBLFVBRVI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8sU0FBUyxPQUFzQjtBQUNwQyxXQUFLLFFBQVE7QUFDYixVQUFJLEtBQUssT0FBTztBQUNkLGFBQUssTUFBTSxTQUFTLFFBQVEsSUFBSTtBQUNoQyxZQUFJLE9BQU87QUFDVCxlQUFLLE1BQU0sTUFBTTtBQUFBLFFBQ25CLFdBQVcsS0FBSyxVQUFVO0FBQ3hCLGVBQUssS0FBSyxNQUFNLEtBQUssRUFBRSxNQUFNLE1BQU07QUFBQSxVQUFDLENBQUM7QUFBQSxRQUN2QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLFNBQVMsQ0FBQyxLQUFLLEtBQUs7QUFDekIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sS0FBSyxNQUFlLFNBQVMsTUFBTSxnQkFBZ0IsR0FBUztBQUNqRSxVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssWUFBWSxDQUFDLEtBQUssSUFBSztBQUMvQyxZQUFNLE1BQU0sWUFBWSxJQUFJO0FBQzVCLFVBQUksZ0JBQWdCLEdBQUc7QUFDckIsY0FBTSxPQUFPLEtBQUssV0FBVyxJQUFJLElBQUksS0FBSztBQUMxQyxZQUFJLE1BQU0sT0FBTyxjQUFlO0FBQUEsTUFDbEM7QUFDQSxXQUFLLFdBQVcsSUFBSSxNQUFNLEdBQUc7QUFFN0IsWUFBTSxNQUFNLEtBQUssUUFBUSxJQUFJLElBQUk7QUFDakMsVUFBSSxDQUFDLElBQUs7QUFDVixVQUFJO0FBQ0YsY0FBTSxNQUFNLEtBQUssSUFBSSxtQkFBbUI7QUFDeEMsWUFBSSxTQUFTO0FBQ2IsY0FBTSxPQUFPLEtBQUssSUFBSSxXQUFXO0FBQ2pDLGFBQUssS0FBSyxRQUFRO0FBQ2xCLFlBQUksUUFBUSxJQUFJO0FBQ2hCLGFBQUssUUFBUSxLQUFLLElBQUksV0FBVztBQUNqQyxZQUFJLE1BQU0sQ0FBQztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDdkhPLE1BQU0sZUFBZTtBQUNyQixNQUFNLHFCQUFxQjtBQUMzQixNQUFNLG1CQUFtQjtBQUN6QixNQUFNLGdCQUFnQjtBQUN0QixNQUFNLGVBQWU7QUFDckIsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxnQkFBZ0I7QUFTdEIsTUFBTSxjQUEyQjtBQUFBLElBQ3RDLEVBQUUsSUFBSSxPQUFPLE9BQU8sT0FBTyxXQUFXLFdBQVcsS0FBSyxFQUFFLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFLEVBQUU7QUFBQSxJQUNoRixFQUFFLElBQUksVUFBVSxPQUFPLGFBQWEsV0FBVyxXQUFXLEtBQUssRUFBRSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRSxFQUFFO0FBQUEsSUFDekYsRUFBRSxJQUFJLFVBQVUsT0FBTyxVQUFVLFdBQVcsWUFBWSxLQUFLLEVBQUUsSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsRUFBRTtBQUFBLElBQ3hGLEVBQUUsSUFBSSxVQUFVLE9BQU8sYUFBYSxXQUFXLFdBQVcsS0FBSyxFQUFFLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFBQSxFQUMzRjtBQUVPLE1BQU0sV0FBMEI7QUFBQSxJQUNyQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1Asa0JBQWtCO0FBQUEsTUFDbEIsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxrQkFBa0I7QUFBQSxNQUNsQixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQU87QUFBQSxNQUNQLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1Asa0JBQWtCO0FBQUEsTUFDbEIsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxrQkFBa0I7QUFBQSxNQUNsQixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQU87QUFBQSxNQUNQLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVk7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUVPLFdBQVMsV0FBVyxPQUE0QjtBQUNyRCxRQUFJLFFBQVEsU0FBUyxRQUFRO0FBQzNCLGFBQU8sU0FBUyxLQUFLO0FBQUEsSUFDdkI7QUFDQSxVQUFNLFFBQVEsUUFBUSxTQUFTLFNBQVM7QUFDeEMsVUFBTSxTQUFTLENBQUMsSUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLEdBQUc7QUFDeEMsVUFBTSxTQUFTLFFBQVEsUUFBUSxLQUFLLE9BQU8sTUFBTTtBQUNqRCxXQUFPO0FBQUEsTUFDTCxJQUFJLFFBQVE7QUFBQSxNQUNaLE1BQU0sZ0JBQWdCLFFBQVEsQ0FBQztBQUFBLE1BQy9CO0FBQUEsTUFDQSxVQUFVLFVBQVUsS0FBSyxlQUFlO0FBQUEsTUFDeEMsT0FBTyxJQUFJLElBQUksU0FBUyxJQUFJLFFBQVEsQ0FBQyxDQUFDO0FBQUEsTUFDdEMsa0JBQWtCO0FBQUEsTUFDbEIsWUFBWSxNQUFNLEtBQUssTUFBTSxTQUFTLENBQUM7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7QUFFTyxXQUFTLFNBQVMsR0FBVyxLQUFhLEtBQXFCO0FBQ3BFLFdBQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLENBQUMsQ0FBQyxDQUFDO0FBQUEsRUFDbkQ7QUFPTyxXQUFTLGFBQWEsU0FBaUIsU0FBaUIsV0FBMkI7QUFDeEYsVUFBTSxVQUFVLFNBQVMsV0FBVyxHQUFHLEdBQUc7QUFDMUMsVUFBTSxPQUFlLEVBQUUsR0FBRyxRQUFRO0FBQ2xDLFVBQU0sUUFBUSxVQUFVLFFBQVEsT0FBTztBQUN2QyxRQUFJLFVBQVUsRUFBRyxRQUFPO0FBRXhCLFNBQUssT0FBTyxJQUFJO0FBRWhCLFVBQU0sUUFDSixZQUFZLE9BQ1IsQ0FBQyxNQUFNLElBQUksSUFDWCxZQUFZLE9BQ1YsQ0FBQyxNQUFNLElBQUksSUFDWCxDQUFDLE1BQU0sSUFBSTtBQUVuQixRQUFJLFlBQVksQ0FBQztBQUNqQixlQUFXLE9BQU8sT0FBTztBQUN2QixVQUFJLGNBQWMsRUFBRztBQUNyQixZQUFNLE9BQU8sS0FBSyxHQUFHO0FBQ3JCLFlBQU0sVUFBVSxTQUFTLE9BQU8sV0FBVyxHQUFHLEdBQUc7QUFDakQsWUFBTSxVQUFVLFVBQVU7QUFDMUIsV0FBSyxHQUFHLElBQUk7QUFDWixtQkFBYTtBQUFBLElBQ2Y7QUFHQSxVQUFNLE1BQU0sS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQ3JDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxTQUFTLE1BQU0sQ0FBQztBQUN0QixXQUFLLE1BQU0sSUFBSSxTQUFTLEtBQUssTUFBTSxLQUFLLE1BQU0sTUFBTSxHQUFHLEdBQUc7QUFBQSxJQUM1RDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxhQUFhLElBQVksSUFBWSxJQUFvQjtBQUN2RSxVQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsRUFBRTtBQUM1QixVQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsRUFBRTtBQUM1QixVQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsRUFBRTtBQUM1QixVQUFNLFFBQVEsUUFBUSxRQUFRO0FBQzlCLFFBQUksU0FBUyxFQUFHLFFBQU8sRUFBRSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUMvQyxVQUFNLE1BQU0sS0FBSyxNQUFPLFFBQVEsUUFBUyxHQUFHO0FBQzVDLFVBQU0sTUFBTSxLQUFLLE1BQU8sUUFBUSxRQUFTLEdBQUc7QUFDNUMsVUFBTSxNQUFNLE1BQU0sTUFBTTtBQUN4QixRQUFJLE1BQU0sR0FBRztBQUNYLGFBQU8sRUFBRSxJQUFJLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQUEsSUFDekM7QUFDQSxXQUFPLEVBQUUsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUk7QUFBQSxFQUNyQztBQU9PLFdBQVMscUJBQ2QsS0FDQSxRQUNBLGFBQ0EsbUJBQW1CLEdBQ0Q7QUFDbEIsVUFBTSxtQkFBbUIsY0FBYyx1QkFBdUI7QUFDOUQsVUFBTSxTQUFTLElBQUksS0FBSyxJQUFJLEdBQUcsTUFBTSxJQUFJLEtBQUs7QUFDOUMsVUFBTSxNQUFNLElBQUksS0FBSztBQUNyQixVQUFNLE1BQU0sSUFBSSxLQUFLO0FBQ3JCLFVBQU0sTUFBTSxJQUFJLEtBQUs7QUFDckIsV0FBTztBQUFBLE1BQ0w7QUFBQSxNQUNBLEtBQUssTUFBTSxTQUFTO0FBQUEsTUFDcEIsS0FBSyxNQUFNO0FBQUEsTUFDWCxLQUFLLE1BQU07QUFBQSxNQUNYO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGdCQUFnQixLQUFxQjtBQUNuRCxRQUFJLElBQUksT0FBTyxHQUFHO0FBQ2hCLFVBQUksSUFBSSxNQUFNLE1BQU0sSUFBSSxNQUFNLEdBQUksUUFBTztBQUN6QyxVQUFJLElBQUksS0FBSyxHQUFJLFFBQU8sVUFBVSxJQUFJLEVBQUU7QUFDeEMsYUFBTztBQUFBLElBQ1Q7QUFDQSxRQUFJLElBQUksT0FBTyxHQUFHO0FBQ2hCLGFBQU8sVUFBVSxJQUFJLEVBQUUsSUFBSSxJQUFJLEVBQUU7QUFBQSxJQUNuQztBQUNBLFdBQU8sVUFBVSxJQUFJLEVBQUUsSUFBSSxJQUFJLEVBQUU7QUFBQSxFQUNuQztBQUVPLFdBQVMsZUFDZCxLQUNBLFFBQ0EsYUFDQSxtQkFBbUIsSUFDbkIsbUJBQW1CLEdBQ0Q7QUFDbEIsVUFBTSxZQUFZLHFCQUFxQixLQUFLLFFBQVEsYUFBYSxnQkFBZ0I7QUFDakYsVUFBTSxhQUFhLGNBQWMsZ0JBQWdCO0FBQ2pELFVBQU0sYUFBYTtBQUNuQixVQUFNLGFBQWE7QUFFbkIsVUFBTSxXQUFxQixDQUFDO0FBQzVCLFFBQUksV0FBc0I7QUFDMUIsUUFBSSxXQUFzQjtBQUMxQixRQUFJLGlCQUFnQztBQUVwQyxRQUFJLFVBQVUsTUFBTSxvQkFBb0I7QUFDdEMsaUJBQVc7QUFDWCxZQUFNLE1BQU0sMEJBQTBCLFVBQVUsSUFBSSxRQUFRLENBQUMsQ0FBQyxXQUFXLFdBQVcsUUFBUSxDQUFDLENBQUM7QUFDOUYsZUFBUyxLQUFLLEdBQUc7QUFDakIsdUJBQWlCO0FBQUEsSUFDbkIsV0FBVyxVQUFVLE1BQU0sYUFBYSxNQUFRO0FBQzlDLGlCQUFXO0FBQ1gsWUFBTSxNQUFNLHdCQUF3QixVQUFVLElBQUksUUFBUSxDQUFDLENBQUMsV0FBVyxXQUFXLFFBQVEsQ0FBQyxDQUFDO0FBQzVGLGVBQVMsS0FBSyxHQUFHO0FBQ2pCLHVCQUFpQjtBQUFBLElBQ25CLFdBQVcsVUFBVSxNQUFNLGFBQWEsTUFBUTtBQUM5QyxpQkFBVztBQUNYLFlBQU0sTUFBTSwyQkFBMkIsVUFBVSxJQUFJLFFBQVEsQ0FBQyxDQUFDLFdBQVcsV0FBVyxRQUFRLENBQUMsQ0FBQztBQUMvRixlQUFTLEtBQUssR0FBRztBQUNqQix1QkFBaUI7QUFBQSxJQUNuQjtBQUVBLFFBQUksVUFBVSxNQUFNLGFBQWEsTUFBUTtBQUN2QyxpQkFBVztBQUNYLFlBQU0sTUFBTSw2QkFBNkIsVUFBVSxJQUFJLFFBQVEsQ0FBQyxDQUFDLFdBQVcsV0FBVyxRQUFRLENBQUMsQ0FBQztBQUNqRyxlQUFTLEtBQUssR0FBRztBQUNqQixVQUFJLENBQUMsZUFBZ0Isa0JBQWlCO0FBQUEsSUFDeEM7QUFFQSxVQUFNLFNBQVMsU0FBUyxXQUFXO0FBRW5DLFFBQUksa0JBQWtCO0FBQ3RCLFFBQUksUUFBUTtBQUNWLHdCQUFrQjtBQUVsQixVQUFJLFVBQVUsT0FBTyxRQUFRLFVBQVUsT0FBTyxhQUFhLE1BQU07QUFDL0QsMEJBQWtCO0FBQUEsTUFDcEI7QUFFQSxVQUFJLElBQUksTUFBTSxvQkFBb0IsYUFBYTtBQUM3QywwQkFBa0IsS0FBSyxJQUFJLEdBQUcsa0JBQWtCLENBQUM7QUFBQSxNQUNuRDtBQUFBLElBQ0Y7QUFFQSxXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxVQUFVO0FBQUEsTUFDVjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsVUFBVSxnQkFBZ0IsR0FBRztBQUFBLElBQy9CO0FBQUEsRUFDRjtBQU1PLFdBQVMsa0JBQ2QsS0FDQSxjQUNBLGFBQ1E7QUFDUixVQUFNLFNBQVMsY0FBYyxnQkFBZ0I7QUFDN0MsVUFBTSxXQUFXLGNBQWMsdUJBQXVCO0FBQ3RELFVBQU0sYUFBYSxlQUFlLEtBQUssY0FBYyxXQUFXO0FBRWhFLFFBQUksV0FBVyxhQUFhLFdBQVc7QUFFckMsYUFBTyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksZUFBZSxNQUFNLEVBQUUsQ0FBQztBQUFBLElBQ3REO0FBRUEsUUFBSSxZQUFZO0FBRWhCLFFBQUksSUFBSSxLQUFLLEdBQUc7QUFDZCxZQUFNLE9BQU8sVUFBVSxJQUFJLEtBQUs7QUFDaEMsWUFBTSxRQUFRLE9BQU8sSUFBSSxZQUFZO0FBQ3JDLFVBQUksT0FBTyxVQUFXLGFBQVksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLElBQ3BEO0FBRUEsUUFBSSxJQUFJLEtBQUssR0FBRztBQUNkLFlBQU0sUUFBUSxnQkFBZ0IsSUFBSSxLQUFLO0FBQ3ZDLFlBQU0sU0FBUyxRQUFRLElBQUksWUFBWTtBQUN2QyxVQUFJLFFBQVEsVUFBVyxhQUFZLEtBQUssSUFBSSxHQUFHLEtBQUs7QUFBQSxJQUN0RDtBQUVBLFdBQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLGNBQWMsS0FBSyxNQUFNLFNBQVMsQ0FBQyxDQUFDO0FBQUEsRUFDbEU7OztBQ2hUQSxNQUFNLGNBQWM7QUFFcEIsTUFBTSxlQUF5QjtBQUFBLElBQzdCLFdBQVc7QUFBQSxJQUNYLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxFQUNUO0FBRUEsTUFBTSxpQkFBaUIsb0JBQUksSUFBb0I7QUFFL0MsV0FBUyxvQkFBOEI7QUFDckMsUUFBSTtBQUNGLFlBQU0sTUFBTSxPQUFPLGFBQWEsUUFBUSxXQUFXO0FBQ25ELFVBQUksSUFBSyxRQUFPLGFBQWEsS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUFBLElBQzlDLFFBQVE7QUFDTixZQUFNLE1BQU0sZUFBZSxJQUFJLFdBQVc7QUFDMUMsVUFBSSxLQUFLO0FBQ1AsWUFBSTtBQUNGLGlCQUFPLGFBQWEsS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUFBLFFBQ3JDLFFBQVE7QUFBQSxRQUVSO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFDQSxXQUFPLEVBQUUsR0FBRyxhQUFhO0FBQUEsRUFDM0I7QUFFQSxXQUFTLG1CQUFtQixNQUFzQjtBQUNoRCxVQUFNLGFBQWEsS0FBSyxVQUFVLElBQUk7QUFDdEMsbUJBQWUsSUFBSSxhQUFhLFVBQVU7QUFDMUMsUUFBSTtBQUNGLGFBQU8sYUFBYSxRQUFRLGFBQWEsVUFBVTtBQUFBLElBQ3JELFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQUVBLFdBQVMsYUFBYSxLQUF3QjtBQUM1QyxRQUFJLENBQUMsT0FBTyxPQUFPLFFBQVEsU0FBVSxRQUFPLEVBQUUsR0FBRyxhQUFhO0FBQzlELFVBQU0sTUFBTTtBQUNaLFdBQU87QUFBQSxNQUNMLFdBQVcsT0FBTyxTQUFTLElBQUksU0FBUyxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxTQUFTLENBQUMsSUFBSTtBQUFBLE1BQ2pGLGFBQWEsT0FBTyxTQUFTLElBQUksV0FBVyxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxXQUFXLENBQUMsSUFBSTtBQUFBLE1BQ3ZGLE9BQU8sUUFBUSxJQUFJLEtBQUs7QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7QUFFQSxpQkFBc0IsZUFBa0M7QUFDdEQsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLENBQUMsU0FBUztBQUNaLGFBQU8sa0JBQWtCO0FBQUEsSUFDM0I7QUFDQSxRQUFJO0FBQ0YsWUFBTSxVQUFVLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLElBQUksQ0FBQztBQUNwRixZQUFNLFNBQVMsTUFBTSxRQUFRLEtBQUssQ0FBQyxRQUFRLElBQWEsYUFBYSxJQUFJLEdBQUcsT0FBTyxDQUFDO0FBQ3BGLFVBQUksQ0FBQyxPQUFRLFFBQU8sRUFBRSxHQUFHLGFBQWE7QUFDdEMsYUFBTyxhQUFhLE1BQU07QUFBQSxJQUM1QixRQUFRO0FBQ04sYUFBTyxFQUFFLEdBQUcsYUFBYTtBQUFBLElBQzNCO0FBQUEsRUFDRjtBQUVPLFdBQVMsZ0JBQWdCLE1BQXNCO0FBQ3BELFVBQU0sUUFBUSxhQUFhLElBQUk7QUFDL0IsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVM7QUFDWCxXQUFLLFFBQVEsSUFBSSxhQUFhLEtBQUssRUFBRSxNQUFNLE1BQU07QUFBQSxNQUFDLENBQUM7QUFBQSxJQUNyRCxPQUFPO0FBQ0wseUJBQW1CLEtBQUs7QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGlCQUFpQixhQUF5QztBQUN4RSxVQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFFBQUksU0FBUyxZQUFZO0FBQ3ZCLGFBQU8sUUFBUTtBQUFBLFFBQ2IsT0FBTyxFQUFFLENBQUMsV0FBVyxHQUFHLGFBQWEsWUFBWSxDQUFDLEVBQUU7QUFBQSxRQUNwRCxFQUFFLFlBQVksS0FBTTtBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUNBLFdBQU8sTUFBTTtBQUFBLElBQUM7QUFBQSxFQUNoQjs7O0FDbkZBLHNCQUFtQjtBQWdEWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbEM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGNBQXlDLENBQUM7QUFBQSxJQUMxQztBQUFBLElBQ0E7QUFBQSxJQUVBLFVBQTRCLENBQUM7QUFBQSxJQUM3QixRQUF5QixDQUFDO0FBQUEsSUFDMUIsUUFBcUIsQ0FBQztBQUFBLElBRXRCLFVBQVU7QUFBQSxJQUNWLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBQ2hCLFlBQW9DLEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxJQUUxRCxNQUF3QjtBQUFBLE1BQzlCLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLE1BQ2hCLEtBQUssRUFBRSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUFBLE1BQzdCLGFBQWE7QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFFUTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVPLGNBQWMsU0FBcUIsUUFBdUM7QUFDL0UsV0FBSyxZQUFZO0FBQ2pCLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFTyxnQkFBZ0IsTUFBOEI7QUFDbkQsV0FBSyxNQUFNLEVBQUUsR0FBRyxNQUFNLEtBQUssRUFBRSxHQUFHLEtBQUssSUFBSSxFQUFFO0FBQUEsSUFDN0M7QUFBQSxJQUVPLFVBQVUsS0FBbUI7QUFDbEMsV0FBSyxVQUFVLEdBQUcsSUFBSTtBQUFBLElBQ3hCO0FBQUEsSUFFTyxrQkFBd0I7QUFDN0IsWUFBTSxRQUFRLEtBQUssaUJBQWlCO0FBQ3BDLE1BQUMsQ0FBQyxNQUFNLE1BQU0sSUFBSSxFQUFlLFFBQVEsQ0FBQyxRQUFRO0FBQ2hELGNBQU0sT0FBTyxNQUFNLEdBQUc7QUFDdEIsWUFBSSxDQUFDLEtBQU07QUFDWCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsZ0JBQU0sUUFBUSxDQUFDLEtBQUssS0FBSyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFDckQsZ0JBQU0sUUFBUSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ25DLGVBQUssTUFBTSxLQUFLO0FBQUEsWUFDZCxHQUFHLEtBQUssSUFBSSxLQUFLLElBQUksT0FBTyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsWUFDbkQsR0FBRyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsWUFDckIsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsWUFDdEIsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsWUFDdEIsR0FBRyxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsWUFDdkIsT0FBTztBQUFBLFlBQ1AsTUFBTTtBQUFBLFlBQ04sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsWUFDaEMsT0FBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxtQkFBeUI7QUFDOUIsWUFBTSxRQUFRLEtBQUssa0JBQWtCO0FBQ3JDLFlBQU0sVUFBVSxLQUFLLFNBQVMsS0FBSyxJQUFJLGNBQWMsS0FBSztBQUMxRCxZQUFNLEtBQUssTUFBTSxJQUFJLE1BQU0sSUFBSTtBQUMvQixXQUFLLE1BQU0sS0FBSyxFQUFFLEdBQUcsSUFBSSxHQUFHLFNBQVMsUUFBUSxJQUFJLFdBQVcsS0FBSyxPQUFPLFNBQVUsT0FBTyxLQUFLLENBQUM7QUFDL0YsV0FBSyxNQUFNLEtBQUssRUFBRSxHQUFHLElBQUksR0FBRyxTQUFTLFFBQVEsR0FBRyxXQUFXLEtBQUssT0FBTyxVQUFVLE9BQU8sSUFBSSxDQUFDO0FBQzdGLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssUUFBUSxLQUFLO0FBQUEsVUFDaEIsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUNoQyxHQUFHLFdBQVcsS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQ3JDLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzVCLElBQUksTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzFCLEdBQUcsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ3pCLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxVQUNOLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQy9CLE9BQU8sSUFBSSxNQUFNLElBQUksVUFBVztBQUFBLFFBQ2xDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8sa0JBQXdCO0FBQzdCLFdBQUssZ0JBQWdCO0FBQ3JCLFlBQU0sUUFBUSxLQUFLLGtCQUFrQjtBQUNyQyxZQUFNLFNBQVMsS0FBSyxTQUFTLEtBQUssSUFBSSxhQUFhLEtBQUs7QUFDeEQsWUFBTSxLQUFLLE1BQU0sSUFBSSxNQUFNLElBQUk7QUFDL0IsV0FBSyxNQUFNLEtBQUssRUFBRSxHQUFHLElBQUksR0FBRyxRQUFRLFFBQVEsSUFBSSxXQUFXLEtBQUssT0FBTyxVQUFVLE9BQU8sS0FBSyxDQUFDO0FBQUEsSUFDaEc7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLGdCQUFnQixxQ0FBcUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sU0FBUywwQkFBMEI7QUFDbkQsV0FBSyxLQUFLLE1BQU0sV0FBVyw0QkFBNEI7QUFDdkQsV0FBSyxLQUFLLE1BQU0sV0FBVyw0QkFBNEI7QUFDdkQsV0FBSyxLQUFLLE1BQU0sV0FBVyw0QkFBNEI7QUFDdkQsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUFBLElBQ3JFO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssVUFBVSxDQUFDO0FBQ2hCLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxRQUFRLENBQUM7QUFDZCxXQUFLLGNBQWMsQ0FBQztBQUNwQixXQUFLLFVBQVU7QUFDZixXQUFLLGdCQUFnQjtBQUVyQixXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGNBQWMsRUFBRSxVQUFVLEtBQUssR0FBRyxFQUFFLFNBQVMsQ0FBQztBQUNsRixXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDOUMsV0FBSyxlQUFlLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxlQUFlLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLENBQUM7QUFDeEYsV0FBSyxjQUFjLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxPQUFPLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLENBQUM7QUFDL0UsV0FBSyxRQUFRLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBRTNDLFdBQUssVUFBVSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUM5QyxXQUFLLGNBQWM7QUFBQSxRQUNqQixJQUFJLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxTQUFTLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFBQSxRQUNuRSxJQUFJLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxTQUFTLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFBQSxRQUNuRSxJQUFJLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxTQUFTLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFBQSxNQUNyRTtBQUVBLFlBQU0sZUFBZSxDQUFDLEdBQUcsSUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLEdBQUc7QUFDakQsaUJBQVcsS0FBSyxjQUFjO0FBQzVCLGNBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsR0FBRyxDQUFDLFdBQVEsSUFBSSxJQUFJLElBQUksUUFBUSxDQUFDLENBQUMsUUFBUTtBQUFBLFVBQ3BELFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRyxFQUNoQixTQUFTLENBQUM7QUFDYixZQUFJLFFBQVEsVUFBVSxDQUFDO0FBQ3ZCLGFBQUssWUFBWSxLQUFLLEdBQUc7QUFBQSxNQUMzQjtBQUVBLFdBQUssY0FBYyxLQUFLLElBQ3JCLEtBQUssR0FBRyxHQUFHLGNBQWM7QUFBQSxRQUN4QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxpQkFBaUI7QUFBQSxRQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3hCLENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRyxFQUNoQixTQUFTLENBQUM7QUFFYixXQUFLLGFBQWEsS0FBSyxJQUNwQixLQUFLLEdBQUcsR0FBRyxRQUFRO0FBQUEsUUFDbEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxDQUFDO0FBRWIsV0FBSyxnQkFBZ0IsTUFBTSxLQUFLLGdCQUFnQjtBQUNoRCxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssYUFBYTtBQUMxQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFBQSxRQUM3QztBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssWUFBWTtBQUFBLElBQ25CO0FBQUEsSUFFTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsWUFBTSxRQUFRLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFPLFFBQVEsR0FBSSxDQUFDO0FBQzFELFdBQUssV0FBVyxLQUFLO0FBQ3JCLFdBQUssZUFBZSxLQUFLO0FBQUEsSUFDM0I7QUFBQSxJQUVPLGVBQWUsT0FBcUI7QUFDekMsV0FBSyxXQUFXO0FBQ2hCLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLFFBQVEsSUFBSTtBQUVsRSxNQUFDLENBQUMsTUFBTSxNQUFNLElBQUksRUFBZSxRQUFRLENBQUMsTUFBTTtBQUM5QyxhQUFLLFVBQVUsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDLElBQUksUUFBUSxHQUFHO0FBQUEsTUFDakUsQ0FBQztBQUdELFdBQUssZUFBZTtBQUNwQixZQUFNLFlBQVksS0FBSyxJQUFJLFVBQVUsZ0JBQWdCLEtBQUssSUFBSSxVQUFVLGNBQWMsUUFBUTtBQUM5RixVQUFJLEtBQUssZUFBZSxXQUFXO0FBQ2pDLGFBQUssY0FBYztBQUNuQixjQUFNLFFBQVEsS0FBSyxrQkFBa0I7QUFDckMsY0FBTSxZQUFZLEtBQUssSUFBSSxXQUFXLGNBQWMsS0FBSyxJQUFJLFVBQVUsZ0JBQWdCLEtBQUssSUFBSSxVQUFVLGNBQWMsS0FBSyxJQUFJLFVBQVU7QUFDM0ksY0FBTSxTQUFTLEtBQUssU0FBUyxLQUFLLElBQUksYUFBYSxLQUFLO0FBQ3hELGNBQU0sS0FBSyxZQUNQLE1BQU0sSUFBSSxNQUFNLElBQUksUUFBUSxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQ25ELE1BQU0sSUFBSSxLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxFQUFFO0FBQzVELGNBQU0sS0FBSyxZQUNQLFNBQVMsS0FDVCxNQUFNLElBQUksTUFBTSxJQUFJO0FBRXhCLGFBQUssUUFBUSxLQUFLO0FBQUEsVUFDaEIsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsR0FBRyxZQUFZLElBQUksS0FBSyxPQUFPLElBQUksTUFBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDL0QsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sU0FBUyxZQUFZLE1BQU07QUFBQSxVQUMzQixPQUFPLEtBQUssSUFBSSxlQUFlLFlBQVksV0FBVztBQUFBLFFBQ3hELENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxjQUFjO0FBQ25CLFVBQUksS0FBSyxjQUFjLE9BQU8sS0FBSyxJQUFJLFdBQVcsWUFBWTtBQUM1RCxhQUFLLGFBQWE7QUFDbEIsY0FBTSxRQUFRLEtBQUssa0JBQWtCO0FBQ3JDLGNBQU0sS0FBSyxLQUFLLFNBQVMsS0FBSyxJQUFJLGNBQWMsS0FBSztBQUNyRCxhQUFLLE1BQU0sS0FBSztBQUFBLFVBQ2QsR0FBRyxNQUFNLElBQUksTUFBTSxJQUFJO0FBQUEsVUFDdkIsR0FBRztBQUFBLFVBQ0gsUUFBUTtBQUFBLFVBQ1IsV0FBVyxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksSUFBSTtBQUFBLFVBQ3RDLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxRQUNULENBQUM7QUFBQSxNQUNIO0FBR0EsZUFBUyxJQUFJLEtBQUssUUFBUSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDakQsY0FBTSxJQUFJLEtBQUssUUFBUSxDQUFDO0FBQ3hCLFVBQUUsUUFBUTtBQUNWLFVBQUUsTUFBTSxFQUFFLEtBQUssS0FBSyxJQUFJLEtBQUssVUFBVSxNQUFNLENBQUMsSUFBSSxNQUFNO0FBQ3hELFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLFFBQVEsS0FBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLEVBQUUsT0FBTyxFQUFFLFFBQVE7QUFDcEQsWUFBSSxFQUFFLFFBQVEsRUFBRSxRQUFTLE1BQUssUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQ25EO0FBR0EsZUFBUyxJQUFJLEtBQUssTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDL0MsY0FBTSxJQUFJLEtBQUssTUFBTSxDQUFDO0FBQ3RCLFVBQUUsUUFBUTtBQUNWLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNO0FBQ1IsVUFBRSxNQUFNO0FBQ1IsVUFBRSxLQUFLLFFBQVE7QUFDZixVQUFFLFFBQVEsS0FBSyxJQUFJLEdBQUcsUUFBUSxJQUFJLEVBQUUsT0FBTyxFQUFFLFFBQVE7QUFDckQsWUFBSSxFQUFFLFFBQVEsRUFBRSxRQUFTLE1BQUssTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQ2pEO0FBR0EsZUFBUyxJQUFJLEtBQUssTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDL0MsY0FBTSxJQUFJLEtBQUssTUFBTSxDQUFDO0FBQ3RCLFVBQUUsVUFBVSxRQUFRO0FBQ3BCLFVBQUUsUUFBUSxLQUFLLElBQUksR0FBRyxRQUFRLElBQUksRUFBRSxTQUFTLEVBQUUsVUFBVTtBQUN6RCxZQUFJLEVBQUUsVUFBVSxFQUFFLFVBQVcsTUFBSyxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQUEsTUFDckQ7QUFFQSxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFTyx3QkFBa0Q7QUFDdkQsYUFBTyxFQUFFLEdBQUcsS0FBSyxNQUFNLEtBQUssYUFBYSxLQUFLLENBQUMsR0FBRyxHQUFHLEtBQUssTUFBTSxLQUFLLGFBQWEsS0FBSyxDQUFDLEVBQUU7QUFBQSxJQUM1RjtBQUFBLElBRVEsb0JBQW9FO0FBQzFFLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixVQUFJLEtBQUssSUFBSSxXQUFXLFNBQVM7QUFDL0IsZUFBTyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDNUI7QUFDQSxZQUFNLEtBQUssU0FBUyxlQUFlLGdCQUFnQjtBQUNuRCxVQUFJLElBQUk7QUFDTixjQUFNLElBQUksR0FBRyxzQkFBc0I7QUFDbkMsWUFBSSxFQUFFLFFBQVEsTUFBTSxFQUFFLFNBQVMsSUFBSTtBQUNqQyxpQkFBTyxFQUFFLEdBQUcsRUFBRSxNQUFNLEdBQUcsRUFBRSxLQUFLLEdBQUcsRUFBRSxPQUFPLEdBQUcsRUFBRSxPQUFPO0FBQUEsUUFDeEQ7QUFBQSxNQUNGO0FBQ0EsYUFBTyxFQUFFLEdBQUcsSUFBSSxNQUFNLEdBQUcsSUFBSSxHQUFHLElBQUksTUFBTSxHQUFHLElBQUksR0FBRztBQUFBLElBQ3REO0FBQUEsSUFFUSxtQkFBNEY7QUFDbEcsVUFBSSxLQUFLLElBQUksV0FBVyxVQUFXLFFBQU8sQ0FBQztBQUMzQyxZQUFNLE1BQStFLENBQUM7QUFDdEYsTUFBQyxDQUFDLE1BQU0sTUFBTSxJQUFJLEVBQWUsUUFBUSxDQUFDLFFBQVE7QUFDaEQsY0FBTSxLQUFLLFNBQVMsZUFBZSxhQUFhLEdBQUcsRUFBRTtBQUNyRCxZQUFJLENBQUMsR0FBSTtBQUNULGNBQU0sSUFBSSxHQUFHLHNCQUFzQjtBQUNuQyxZQUFJLEVBQUUsUUFBUSxNQUFNLEVBQUUsU0FBUyxJQUFJO0FBQ2pDLGNBQUksR0FBRyxJQUFJLEVBQUUsR0FBRyxFQUFFLE1BQU0sR0FBRyxFQUFFLEtBQUssR0FBRyxFQUFFLE9BQU8sR0FBRyxFQUFFLE9BQU87QUFBQSxRQUM1RDtBQUFBLE1BQ0YsQ0FBQztBQUNELGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxTQUFTLFFBQWdCLE9BQXlDO0FBQ3hFLFlBQU0sU0FBUyxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksSUFBSTtBQUMxQyxZQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDMUMsWUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxjQUFjO0FBQ2xELFlBQU0sSUFBSSxjQUFBQSxRQUFPLEtBQUssTUFBTSxTQUFTLE1BQU0sR0FBRyxDQUFDO0FBQy9DLGFBQU8sTUFBTSxJQUFJLFNBQVMsSUFBSSxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksU0FBUyxNQUFNO0FBQUEsSUFDdEU7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsVUFBSSxLQUFLLEtBQUssS0FBSyxFQUFHO0FBRXRCLFlBQU0sUUFBUSxLQUFLLGtCQUFrQjtBQUNyQyxZQUFNLFVBQVUsS0FBSyxJQUFJLFdBQVc7QUFHcEMsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssUUFBUSxPQUFPLElBQUksS0FBSyxRQUFRLE1BQU07QUFDeEUsV0FBSyxRQUFRLFlBQVksSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFLFNBQVMsT0FBTztBQUUzRCxXQUFLLFNBQVMsTUFBTTtBQUNwQixXQUFLLE1BQU0sTUFBTTtBQUNqQixXQUFLLFFBQVEsTUFBTTtBQUduQixZQUFNLFFBQVE7QUFBQSxRQUNaLEVBQUUsTUFBTSxHQUFHLElBQUksSUFBSSxPQUFPLFNBQVUsT0FBTyxLQUFLO0FBQUEsUUFDaEQsRUFBRSxNQUFNLElBQUksSUFBSSxJQUFJLE9BQU8sUUFBVSxPQUFPLEtBQUs7QUFBQSxRQUNqRCxFQUFFLE1BQU0sSUFBSSxJQUFJLElBQUksT0FBTyxRQUFVLE9BQU8sS0FBSztBQUFBLFFBQ2pELEVBQUUsTUFBTSxJQUFJLElBQUksSUFBSSxPQUFPLFFBQVUsT0FBTyxLQUFLO0FBQUEsUUFDakQsRUFBRSxNQUFNLElBQUksSUFBSSxLQUFLLE9BQU8sUUFBVSxPQUFPLEtBQUs7QUFBQSxNQUNwRDtBQUNBLGlCQUFXLFFBQVEsT0FBTztBQUN4QixjQUFNLEtBQUssS0FBSyxTQUFTLEtBQUssTUFBTSxLQUFLO0FBQ3pDLGNBQU0sS0FBSyxLQUFLLFNBQVMsS0FBSyxJQUFJLEtBQUs7QUFDdkMsYUFBSyxTQUFTLFVBQVUsS0FBSyxPQUFPLEtBQUssS0FBSztBQUM5QyxhQUFLLFNBQVMsU0FBUyxNQUFNLEdBQUcsSUFBSSxNQUFNLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxFQUFFLENBQUM7QUFBQSxNQUNuRTtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxVQUFVLE1BQU0sSUFBSSxHQUFHLElBQUk7QUFDdEQsY0FBTSxLQUFLLE1BQU0sSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJLFFBQVE7QUFDbkQsY0FBTSxRQUFRLEtBQU0sSUFBSSxJQUFLO0FBQzdCLGNBQU0sUUFBUSxNQUFNLElBQUk7QUFDeEIsYUFBSyxTQUFTLFVBQVUsU0FBVSxRQUFRLFFBQVEsS0FBSyxJQUFJLEtBQUssVUFBVSxNQUFNLENBQUMsQ0FBQztBQUNsRixhQUFLLFNBQVMsVUFBVTtBQUN4QixhQUFLLFNBQVMsT0FBTyxJQUFJLE1BQU0sQ0FBQztBQUNoQyxhQUFLLFNBQVMsT0FBTyxLQUFLLE9BQU8sTUFBTSxDQUFDO0FBQ3hDLGFBQUssU0FBUyxPQUFPLEtBQUssUUFBUSxNQUFNLElBQUksTUFBTSxJQUFJLEtBQUs7QUFDM0QsYUFBSyxTQUFTLE9BQU8sS0FBSyxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQzdDLGFBQUssU0FBUyxVQUFVO0FBQ3hCLGFBQUssU0FBUyxTQUFTO0FBQUEsTUFDekI7QUFHQSxZQUFNLFdBQVcsS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLGNBQWM7QUFDdEQsaUJBQVcsT0FBTyxLQUFLLGFBQWE7QUFDbEMsY0FBTSxJQUFJLElBQUksUUFBUSxRQUFRO0FBQzlCLFlBQUksV0FBVyxJQUFJLFVBQVU7QUFDM0IsY0FBSSxXQUFXLEtBQUs7QUFDcEI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxJQUFJLEtBQUssU0FBUyxHQUFHLEtBQUs7QUFDaEMsYUFBSyxTQUFTLFVBQVUsR0FBRyxTQUFVLE1BQU0sSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBSyxTQUFTLFVBQVU7QUFDeEIsYUFBSyxTQUFTLE9BQU8sTUFBTSxJQUFJLEdBQUcsQ0FBQztBQUNuQyxhQUFLLFNBQVMsT0FBTyxNQUFNLElBQUksTUFBTSxJQUFJLEdBQUcsQ0FBQztBQUM3QyxhQUFLLFNBQVMsV0FBVztBQUV6QixZQUFJLFdBQVcsSUFBSTtBQUNuQixZQUFJLFlBQVksTUFBTSxJQUFJLElBQUksSUFBSSxDQUFDO0FBQUEsTUFDckM7QUFHQSxZQUFNLFVBQVUsS0FBSyxTQUFTLEtBQUssSUFBSSxjQUFjLEtBQUs7QUFDMUQsWUFBTSxVQUFVLFVBQVUsSUFBSSxNQUFNLE1BQU0sSUFBSSxNQUFNLElBQUk7QUFDeEQsWUFBTSxVQUFVLFVBQVUsSUFBSSxPQUFPO0FBRXJDLFVBQUksQ0FBQyxTQUFTO0FBQ1osY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUc7QUFDckQsYUFBSyxTQUFTLFVBQVUsVUFBVSxPQUFPLFFBQVEsSUFBSTtBQUNyRCxhQUFLLFNBQVMsU0FBUyxNQUFNLEdBQUcsVUFBVSxJQUFJLE1BQU0sR0FBRyxFQUFFO0FBQ3pELGFBQUssU0FBUyxVQUFVLEdBQUcsVUFBVSxPQUFPLFFBQVEsSUFBSTtBQUN4RCxhQUFLLFNBQVMsVUFBVTtBQUN4QixhQUFLLFNBQVMsT0FBTyxNQUFNLElBQUksR0FBRyxPQUFPO0FBQ3pDLGFBQUssU0FBUyxPQUFPLE1BQU0sSUFBSSxNQUFNLElBQUksR0FBRyxPQUFPO0FBQ25ELGFBQUssU0FBUyxXQUFXO0FBRXpCLGFBQUssWUFDRixXQUFXLElBQUksRUFDZixRQUFRLFVBQVUsS0FBSyxJQUFJLFlBQVksV0FBUSxJQUFJLEtBQUssSUFBSSxlQUFlLElBQUksUUFBUSxDQUFDLENBQUMsTUFBTSxFQUMvRixZQUFZLE1BQU0sSUFBSSxNQUFNLElBQUksSUFBSSxVQUFVLEVBQUU7QUFBQSxNQUNyRCxPQUFPO0FBQ0wsYUFBSyxZQUFZLFdBQVcsS0FBSztBQUFBLE1BQ25DO0FBR0EsWUFBTSxjQUFjLGNBQUFBLFFBQU8sS0FBSyxPQUFPLFVBQVUsSUFBSSxPQUFPLE1BQU0sSUFBSSxRQUFRLEtBQUssTUFBTSxJQUFJO0FBQzdGLFlBQU0sWUFBWSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUNqRCxXQUFLLGFBQ0YsWUFBWSxTQUFTLFVBQVUsU0FBUyxFQUN4QyxTQUFTLFdBQVcsRUFDcEIsV0FBVyxJQUFJO0FBR2xCLFlBQU0sU0FBUyxVQUFVLElBQUksTUFBTSxNQUFNLElBQUksTUFBTSxJQUFJO0FBQ3ZELFlBQU0sYUFBYSxVQUFVLElBQUksT0FBTyxLQUFLLFNBQVMsS0FBSyxJQUFJLGFBQWEsS0FBSztBQUNqRixZQUFNLFdBQVcsS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLEtBQUssS0FBSyxJQUFJLFVBQVUsYUFBYSxJQUFJO0FBQ3JGLFlBQU0sYUFBYSxjQUFBQSxRQUFPLEtBQUssT0FBTyxVQUFVLElBQUksT0FBTyxLQUFLLElBQUksTUFBTSxJQUFJLE1BQU0sTUFBTSxJQUFJLElBQUksS0FBSyxLQUFLLE1BQU0sSUFBSTtBQUV0SCxVQUFJLENBQUMsU0FBUztBQUNaLGNBQU0sV0FBVyxLQUFLLFNBQVMsR0FBRyxLQUFLO0FBQ3ZDLGFBQUssU0FBUyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3pDLGFBQUssU0FBUyxVQUFVO0FBQ3hCLGFBQUssU0FBUyxPQUFPLFNBQVMsR0FBRyxXQUFXLEVBQUU7QUFDOUMsYUFBSyxTQUFTLE9BQU8sU0FBUyxHQUFHLGFBQWEsV0FBVyxFQUFFO0FBQzNELGFBQUssU0FBUyxXQUFXO0FBQUEsTUFDM0I7QUFFQSxXQUFLLFlBQ0YsWUFBWSxRQUFRLGFBQWEsUUFBUSxFQUN6QyxTQUFTLFVBQVUsRUFDbkI7QUFBQSxRQUNDLEtBQUssSUFBSSxVQUFVLGVBQ2YsT0FDQSxLQUFLLElBQUksVUFBVSxlQUFlLEtBQUssSUFBSSxVQUFVLGFBQ25ELFFBQ0EsS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLElBQUk7QUFBQSxNQUN2QztBQUVGLFVBQUksS0FBSyxJQUFJLFlBQVksS0FBSyxnQkFBZ0IsTUFBTTtBQUNsRCxhQUFLLFlBQVksUUFBUSxRQUFRO0FBQUEsTUFDbkMsV0FBVyxLQUFLLElBQUksZUFBZSxLQUFLLElBQUksVUFBVSxjQUFjO0FBQ2xFLGFBQUssWUFBWSxRQUFRLFFBQVE7QUFBQSxNQUNuQyxPQUFPO0FBQ0wsYUFBSyxZQUFZLFVBQVU7QUFBQSxNQUM3QjtBQUVBLFVBQUksQ0FBQyxTQUFTO0FBQ1osYUFBSyxXQUNGLFdBQVcsSUFBSSxFQUNmLFFBQVEsR0FBRyxLQUFLLElBQUksWUFBWSxRQUFRLENBQUMsQ0FBQyxHQUFHLEVBQzdDLFlBQVksUUFBUSxhQUFhLFdBQVcsYUFBYSxHQUFHO0FBQUEsTUFDakUsT0FBTztBQUNMLGFBQUssV0FBVyxXQUFXLEtBQUs7QUFBQSxNQUNsQztBQUdBLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGFBQUssTUFBTSxVQUFVLEtBQUssRUFBRSxPQUFPLEVBQUUsS0FBSztBQUMxQyxhQUFLLE1BQU0sYUFBYSxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsTUFBTTtBQUFBLE1BQzVDO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsYUFBSyxNQUFNLFVBQVUsRUFBRSxPQUFPLEVBQUUsUUFBUSxJQUFJO0FBQzVDLGFBQUssTUFBTSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ25DLGFBQUssTUFBTSxVQUFVLEdBQUcsVUFBVSxFQUFFLFFBQVEsSUFBSTtBQUNoRCxhQUFLLE1BQU0sYUFBYSxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLE1BQ3ZDO0FBR0EsVUFBSSxDQUFDLFdBQVcsS0FBSyxnQkFBZ0IsTUFBTTtBQUN6QyxhQUFLLE1BQU0sVUFBVSxVQUFVLEtBQUssZ0JBQWdCLElBQUk7QUFDeEQsYUFBSyxNQUFNLFNBQVMsTUFBTSxHQUFHLE1BQU0sR0FBRyxNQUFNLEdBQUcsTUFBTSxDQUFDO0FBQUEsTUFDeEQ7QUFHQSxVQUFJLFNBQVM7QUFDWCxjQUFNLFlBQXNCLENBQUMsTUFBTSxNQUFNLElBQUk7QUFDN0MsY0FBTSxZQUFZLGNBQUFBLFFBQU8sS0FBSyxNQUFPLElBQUksT0FBUSxLQUFLLE1BQU0sSUFBSTtBQUNoRSxrQkFBVSxRQUFRLENBQUMsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxZQUFZLEdBQUc7QUFDbkMsZ0JBQU0sS0FBSyxJQUFJLE9BQU8sT0FBTyxJQUFJO0FBQ2pDLGdCQUFNLEtBQUssSUFBSSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsTUFBTSxHQUFHLElBQUk7QUFDM0QsaUJBQU8sV0FBVyxJQUFJLEVBQUUsWUFBWSxJQUFJLEVBQUUsRUFBRSxTQUFTLFNBQVM7QUFBQSxRQUNoRSxDQUFDO0FBQUEsTUFDSCxPQUFPO0FBQ0wsUUFBQyxDQUFDLE1BQU0sTUFBTSxJQUFJLEVBQWUsUUFBUSxDQUFDLFFBQVE7QUFDaEQsZUFBSyxZQUFZLEdBQUcsRUFBRSxXQUFXLEtBQUs7QUFBQSxRQUN4QyxDQUFDO0FBQUEsTUFDSDtBQUdBLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGFBQUssUUFBUSxVQUFVLEVBQUUsT0FBTyxFQUFFLFFBQVEsSUFBSTtBQUM5QyxhQUFLLFFBQVEsV0FBVyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLE1BQ3ZDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2hoQk8sTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEI7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUE7QUFBQSxJQWtCQSxhQUF3RCxDQUFDO0FBQUEsSUFDekQ7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRVIsWUFBWSxTQUFvQjtBQUM5QixXQUFLLFVBQVU7QUFFZixXQUFLLGVBQWUsS0FBSyxJQUFJLGVBQWU7QUFDNUMsV0FBSyxVQUFVLEtBQUssSUFBSSxVQUFVO0FBQ2xDLFdBQUssZUFBZSxLQUFLLElBQUksZUFBZTtBQUU1QyxXQUFLLGlCQUFpQixLQUFLLElBQUksbUJBQW1CO0FBQ2xELFdBQUssZ0JBQWdCLEtBQUssSUFBSSxrQkFBa0I7QUFDaEQsV0FBSyxVQUFVLEtBQUssSUFBSSxXQUFXO0FBQ25DLFdBQUssVUFBVSxLQUFLLElBQUksV0FBVztBQUNuQyxXQUFLLGNBQWMsS0FBSyxJQUFJLGVBQWU7QUFDM0MsV0FBSyxVQUFVLEtBQUssSUFBSSxVQUFVO0FBRWxDLFdBQUssYUFBYSxLQUFLLElBQUksaUJBQWlCO0FBQzVDLFdBQUssWUFBWSxLQUFLLElBQUksb0JBQW9CO0FBQzlDLFdBQUssaUJBQWlCLEtBQUssSUFBSSxlQUFlO0FBRTlDLFdBQUssU0FBUztBQUFBLFFBQ1osSUFBSSxLQUFLLFlBQVksSUFBSTtBQUFBLFFBQ3pCLElBQUksS0FBSyxZQUFZLElBQUk7QUFBQSxRQUN6QixJQUFJLEtBQUssWUFBWSxJQUFJO0FBQUEsTUFDM0I7QUFFQSxZQUFNLFlBQVksS0FBSyxJQUFJLFlBQVk7QUFDdkMsZ0JBQVUsWUFBWTtBQUN0QixpQkFBVyxLQUFLLGFBQWE7QUFDM0IsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksNkJBQTZCLEVBQUUsS0FBSyxtQ0FBbUMsRUFBRSxTQUFTO0FBQ2xHLFlBQUksaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFFBQVEsZUFBZSxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsQ0FBQztBQUM3RSxrQkFBVSxZQUFZLEdBQUc7QUFDekIsYUFBSyxXQUFXLEtBQUssRUFBRSxLQUFLLEtBQUssRUFBRSxJQUFJLENBQUM7QUFBQSxNQUMxQztBQUVBLFdBQUssV0FBVyxLQUFLLElBQUksV0FBVztBQUNwQyxXQUFLLFdBQVcsS0FBSyxJQUFJLFdBQVc7QUFDcEMsV0FBSyxVQUFVLEtBQUssSUFBSSxVQUFVO0FBQ2xDLFdBQUssaUJBQWlCLEtBQUssSUFBSSxlQUFlO0FBRTlDLFdBQUssYUFBYSxLQUFLLElBQUksYUFBYTtBQUN4QyxXQUFLLGdCQUFnQixLQUFLLElBQUksZ0JBQWdCO0FBQzlDLFdBQUssWUFBWSxLQUFLLElBQUksWUFBWTtBQUN0QyxXQUFLLGFBQWEsS0FBSyxJQUFJLGFBQWE7QUFDeEMsV0FBSyxrQkFBa0IsS0FBSyxJQUFJLG1CQUFtQjtBQUNuRCxXQUFLLG9CQUFvQixLQUFLLElBQUkscUJBQXFCO0FBRXZELFdBQUssSUFBSSxXQUFXLEVBQUUsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFFBQVEsWUFBWSxDQUFDO0FBQ2hGLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssUUFBUSxjQUFjLENBQUM7QUFDMUUsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxRQUFRLFFBQVEsQ0FBQztBQUNwRSxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFFBQVEsWUFBWSxDQUFDO0FBQ3ZFLFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssUUFBUSxhQUFhLENBQUM7QUFDeEUsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFFBQVEsY0FBYyxDQUFDO0FBQ2pGLFdBQUssa0JBQWtCLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxRQUFRLGFBQWEsQ0FBQztBQUFBLElBQ3BGO0FBQUEsSUFFUSxJQUFJLElBQXlCO0FBQ25DLFlBQU0sS0FBSyxTQUFTLGVBQWUsRUFBRTtBQUNyQyxVQUFJLENBQUMsR0FBSSxPQUFNLElBQUksTUFBTSx3QkFBd0IsRUFBRSxFQUFFO0FBQ3JELGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxZQUFZLEtBQWE7QUFDL0IsWUFBTSxPQUFPLEtBQUssSUFBSSxRQUFRLEdBQUcsRUFBRTtBQUNuQyxZQUFNLE1BQU0sS0FBSyxJQUFJLE9BQU8sR0FBRyxFQUFFO0FBQ2pDLFlBQU0sT0FBTyxLQUFLLElBQUksUUFBUSxHQUFHLEVBQUU7QUFDbkMsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUcsRUFBRTtBQUMvQixZQUFNLFVBQVUsS0FBSyxJQUFJLE9BQU8sR0FBRyxFQUFFO0FBQ3JDLFlBQU0sV0FBVyxLQUFLLElBQUksUUFBUSxHQUFHLEVBQUU7QUFDdkMsWUFBTSxZQUFZLEtBQUssSUFBSSxTQUFTLEdBQUcsRUFBRTtBQUN6QyxZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVMsR0FBRyxFQUFFO0FBQ3JDLFlBQU0sU0FBUyxLQUFLLElBQUksVUFBVSxHQUFHLEVBQUU7QUFDdkMsWUFBTSxXQUFXLEtBQUssSUFBSSxTQUFTLEdBQUcsRUFBRTtBQUN4QyxZQUFNLFVBQVUsS0FBSyxJQUFJLFFBQVEsR0FBRyxFQUFFO0FBRXRDLGFBQU8saUJBQWlCLFNBQVMsTUFBTTtBQUNyQyxhQUFLLFFBQVEsWUFBWSxLQUFLLE9BQU8sT0FBTyxLQUFLLENBQUM7QUFBQSxNQUNwRCxDQUFDO0FBQ0QsZUFBUyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssUUFBUSxVQUFVLEtBQUssRUFBRSxDQUFDO0FBQ3hFLGNBQVEsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFFBQVEsVUFBVSxLQUFLLENBQUMsQ0FBQztBQUV0RSxhQUFPLEVBQUUsTUFBTSxLQUFLLE1BQU0sSUFBSSxTQUFTLFVBQVUsV0FBVyxPQUFPLFFBQVEsVUFBVSxRQUFRO0FBQUEsSUFDL0Y7QUFBQSxJQUVPLGNBQWMsT0FBc0I7QUFDekMsWUFBTSxNQUFNLEtBQUssSUFBSSxXQUFXO0FBQ2hDLFVBQUksV0FBVyxDQUFDO0FBQUEsSUFDbEI7QUFBQSxJQUVPLE9BQU8sUUFhTDtBQUNQLFlBQU07QUFBQSxRQUNKO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGLElBQUk7QUFFSixXQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVUsV0FBVyxPQUFPO0FBQy9ELFdBQUssUUFBUSxVQUFVLE9BQU8sVUFBVSxXQUFXLE9BQU87QUFHMUQsWUFBTSxXQUFXLGVBQWUsSUFBSSxHQUFHLGVBQWUsQ0FBQyxPQUFPLElBQUksZUFBZSxDQUFDO0FBQ2xGLFdBQUssZUFBZSxjQUFjLFdBQVcsUUFBUSxTQUFNLFFBQVEsS0FBSyxZQUFZLENBQUM7QUFDckYsV0FBSyxjQUFjLGNBQWMsR0FBRyxRQUFRLE1BQU0sV0FBUSxJQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVEsQ0FBQyxDQUFDO0FBQzdGLFdBQUssUUFBUSxZQUFZLE1BQU07QUFBQSxRQUFLLEVBQUUsUUFBUSxFQUFFO0FBQUEsUUFBRyxDQUFDLEdBQUcsTUFDckQseUJBQXlCLElBQUksUUFBUSxVQUFVLE1BQU07QUFBQSxNQUN2RCxFQUFFLEtBQUssRUFBRTtBQUNULFdBQUssUUFBUSxjQUFjLEdBQUcsS0FBSztBQUNuQyxXQUFLLFlBQVksY0FBYyxRQUFRLFNBQVM7QUFDaEQsV0FBSyxRQUFRLGNBQWMsUUFBUSxjQUFjO0FBQ2pELFdBQUssUUFBUSxVQUFVLE9BQU8sU0FBUyxLQUFLO0FBRzVDLFlBQU0sSUFBSSxXQUFXO0FBQ3JCLFlBQU0sV0FBVyxjQUFjLGtCQUFrQjtBQUNqRCxXQUFLLFdBQVcsWUFDZCwyQkFBMkIsUUFBUSxNQUFNLE1BQU0sUUFBUSxjQUFjLEVBQUUsT0FBTyxRQUFRLENBQUMsQ0FBQyxtREFBOEMsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLE1BQU0sS0FBSyxRQUFRLENBQUMsQ0FBQztBQUNuTCxXQUFLLFVBQVUsY0FBYyxXQUFXLFNBQVMsWUFBWTtBQUM3RCxXQUFLLGVBQWUsY0FBYyxRQUFRO0FBRzFDLFlBQU0saUJBQWlCLFVBQVUsY0FBYyxXQUFXO0FBQzFELFlBQU0sWUFBWSxVQUFVO0FBQzVCLFdBQUssY0FBYyxNQUFNLElBQUksSUFBSSxFQUFFLEtBQUssV0FBVyxZQUFZLFdBQVcsVUFBVSxnQkFBZ0IsR0FBSyxXQUFXLFdBQVc7QUFDL0gsV0FBSyxjQUFjLE1BQU0sSUFBSSxJQUFJLEVBQUUsS0FBSyxXQUFXLFlBQVksV0FBVyxVQUFVLGdCQUFnQixLQUFLLFdBQVcsS0FBSztBQUN6SCxXQUFLLGNBQWMsTUFBTSxJQUFJLElBQUksRUFBRSxLQUFLLElBQUksUUFBUSxnQkFBZ0IsSUFBTSxXQUFXLEtBQUs7QUFHMUYsaUJBQVcsUUFBUSxLQUFLLFlBQVk7QUFDbEMsY0FBTSxTQUNKLEtBQUssSUFBSSxPQUFPLElBQUksTUFBTSxLQUFLLElBQUksT0FBTyxJQUFJLE1BQU0sS0FBSyxJQUFJLE9BQU8sSUFBSTtBQUMxRSxhQUFLLElBQUksVUFBVSxPQUFPLFVBQVUsTUFBTTtBQUMxQyxhQUFLLElBQUksV0FBVztBQUFBLE1BQ3RCO0FBR0EsV0FBSyxTQUFTLFdBQVc7QUFDekIsV0FBSyxTQUFTLFVBQVUsT0FBTyxTQUFTLFdBQVc7QUFDbkQsV0FBSyxTQUFTLFlBQVksY0FDdEIsbUlBQ0E7QUFFSixXQUFLLFNBQVMsV0FBVztBQUd6QixVQUFJLFVBQVUsV0FBVztBQUN2QixhQUFLLGVBQWUsWUFBWTtBQUNoQyxhQUFLLGVBQWUsY0FBYztBQUFBLE1BQ3BDLFdBQVcsV0FBVyxRQUFRO0FBQzVCLGFBQUssZUFBZSxZQUFZO0FBQ2hDLGFBQUssZUFBZSxjQUFjLGNBQzlCLHdCQUF3QixRQUFRLE1BQU0sb0NBQ3RDLGdCQUFnQixRQUFRLE1BQU0sTUFBTSxXQUFXLFNBQVMsWUFBWSxDQUFDO0FBQUEsTUFDM0UsT0FBTztBQUNMLGFBQUssZUFBZSxZQUFZO0FBQ2hDLGFBQUssZUFBZSxjQUFjLFdBQVcsV0FBVyxTQUFTLEtBQUssUUFBSyxDQUFDO0FBQUEsTUFDOUU7QUFHQSxXQUFLLFFBQVEsV0FBVztBQUN4QixXQUFLLFFBQVEsVUFBVSxPQUFPLGNBQWMsQ0FBQyxXQUFXLFVBQVUsVUFBVSxVQUFVO0FBQ3RGLFVBQUksVUFBVSxjQUFjO0FBQzFCLGFBQUssUUFBUSxjQUFjO0FBQUEsTUFDN0IsV0FBVyxVQUFVLFlBQVk7QUFDL0IsYUFBSyxRQUFRLGNBQWM7QUFBQSxNQUM3QixXQUFXLFVBQVUsYUFBYTtBQUNoQyxhQUFLLFFBQVEsY0FBYztBQUFBLE1BQzdCLFdBQVcsVUFBVSxZQUFZO0FBQy9CLGFBQUssUUFBUSxjQUFjO0FBQUEsTUFDN0IsV0FBVyxVQUFVLFdBQVc7QUFDOUIsYUFBSyxRQUFRLGNBQWM7QUFBQSxNQUM3QixPQUFPO0FBQ0wsYUFBSyxRQUFRLGNBQWMsV0FBVyxTQUFTLGVBQWU7QUFBQSxNQUNoRTtBQUdBLFVBQUksV0FBVyxZQUFZO0FBQ3pCLGFBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUMzQyxhQUFLLGFBQWEsWUFBWTtBQUM5QixhQUFLLFdBQVcsY0FBYztBQUM5QixhQUFLLGNBQWMsY0FBYyxnQkFBZ0IsS0FBSyx5QkFBc0IsU0FBUztBQUNyRixhQUFLLFdBQVcsY0FBYztBQUM5QixhQUFLLFVBQVUsY0FBYyxjQUN6QixHQUFHLFlBQVksU0FBUywwSEFDeEI7QUFDSixhQUFLLGdCQUFnQixjQUFjO0FBQ25DLGFBQUssZ0JBQWdCLFVBQVUsTUFBTSxLQUFLLFFBQVEsYUFBYTtBQUMvRCxhQUFLLGtCQUFrQixVQUFVLElBQUksUUFBUTtBQUFBLE1BQy9DLFdBQVcsV0FBVyxXQUFXO0FBQy9CLGFBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUMzQyxhQUFLLGFBQWEsWUFBWTtBQUM5QixhQUFLLFdBQVcsY0FBYztBQUM5QixhQUFLLGNBQWMsY0FBYyxrQ0FBK0IsS0FBSztBQUNyRSxhQUFLLFdBQVcsY0FBYztBQUM5QixhQUFLLFVBQVUsY0FDYjtBQUNGLGFBQUssZ0JBQWdCLGNBQWM7QUFDbkMsYUFBSyxnQkFBZ0IsVUFBVSxNQUFNLEtBQUssUUFBUSxrQkFBa0I7QUFDcEUsYUFBSyxrQkFBa0IsY0FBYztBQUNyQyxhQUFLLGtCQUFrQixVQUFVLE9BQU8sUUFBUTtBQUNoRCxhQUFLLGtCQUFrQixVQUFVLE1BQU0sS0FBSyxRQUFRLGFBQWE7QUFBQSxNQUNuRSxXQUFXLFVBQVUsWUFBWSxhQUFhO0FBQzVDLGFBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUMzQyxhQUFLLGFBQWEsWUFBWSxpQkFBaUIsWUFBWSxVQUFVLFlBQVksTUFBTTtBQUN2RixZQUFJLFlBQVksU0FBUztBQUN2QixlQUFLLFdBQVcsY0FBYyx3QkFBcUIsWUFBWSxRQUFRLE1BQU07QUFDN0UsZUFBSyxjQUFjLGNBQWMsSUFBSSxZQUFZLFlBQVksT0FBTyxZQUFZLGNBQWMsMkJBQTJCLEVBQUU7QUFDM0gsZUFBSyxXQUFXLGNBQWMsU0FBSSxPQUFPLFlBQVksS0FBSyxJQUFJLFNBQUksT0FBTyxJQUFJLFlBQVksS0FBSztBQUM5RixnQkFBTSxLQUFLLFlBQVksV0FBVztBQUNsQyxlQUFLLFVBQVUsY0FDYixHQUFHLFlBQVksV0FBVyxRQUFRLGdCQUFnQixHQUFHLE9BQU8sUUFBUSxDQUFDLENBQUMsZ0JBQzVELEdBQUcsSUFBSSxRQUFRLENBQUMsQ0FBQyxnQkFBZ0IsR0FBRyxJQUFJLFFBQVEsQ0FBQyxDQUFDLGdCQUFnQixHQUFHLElBQUksUUFBUSxDQUFDLENBQUM7QUFDL0YsZUFBSyxnQkFBZ0IsY0FBYztBQUFBLFFBQ3JDLE9BQU87QUFDTCxlQUFLLFdBQVcsY0FBYyxtQkFBbUIsWUFBWSxlQUFlLFlBQVksUUFBUSxNQUFNO0FBQ3RHLGVBQUssY0FBYyxjQUFjLHVCQUFvQixLQUFLO0FBQzFELGVBQUssV0FBVyxjQUFjO0FBQzlCLGVBQUssVUFBVSxjQUFjLFlBQVk7QUFDekMsZUFBSyxnQkFBZ0IsY0FBYztBQUFBLFFBQ3JDO0FBQ0EsYUFBSyxnQkFBZ0IsVUFBVSxNQUFNLEtBQUssUUFBUSxjQUFjO0FBQ2hFLGFBQUssa0JBQWtCLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDL0MsT0FBTztBQUNMLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzFDO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FDTixLQUNBLFFBQ0EsT0FDQSxTQUNBLFFBQ0EsUUFDQSxhQUNBLFNBQ0EsU0FDTTtBQUNOLFlBQU0sS0FBSyxLQUFLLE9BQU8sR0FBRztBQUMxQixZQUFNLFdBQVcsV0FBVztBQUM1QixTQUFHLEtBQUssVUFBVSxPQUFPLFVBQVUsUUFBUTtBQUMzQyxTQUFHLEtBQUssVUFBVSxPQUFPLFdBQVcsT0FBTztBQUMzQyxTQUFHLEtBQUssVUFBVSxPQUFPLFdBQVcsT0FBTztBQUMzQyxTQUFHLElBQUksY0FBYyxHQUFHLE1BQU07QUFDOUIsU0FBRyxLQUFLLGNBQWMsUUFBUSxTQUFTLEtBQUssUUFBUSxDQUFDLENBQUM7QUFDdEQsU0FBRyxHQUFHLGNBQWMsR0FBRyxNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBRXZDLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBSSxRQUFRLGNBQWUsR0FBRyxDQUFDO0FBQ3RFLFNBQUcsUUFBUSxNQUFNLFFBQVEsR0FBRyxRQUFRLFFBQVEsQ0FBQyxDQUFDO0FBQzlDLFNBQUcsU0FBUyxNQUFNLFNBQVMsR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLENBQUM7QUFFakQsVUFBSSxRQUFRLE1BQU07QUFDaEIsV0FBRyxVQUFVLGNBQWMsa0JBQWEsUUFBUSxRQUFRLENBQUMsQ0FBQztBQUMxRCxXQUFHLE1BQU0sY0FDUCxXQUFXLFlBQ1AsYUFDQSxXQUFXLGFBQ1QsY0FDQTtBQUFBLE1BQ1YsV0FBVyxRQUFRLE1BQU07QUFDdkIsV0FBRyxVQUFVLGNBQWMsZUFBVSxRQUFRLFFBQVEsQ0FBQyxDQUFDO0FBQ3ZELFdBQUcsTUFBTSxjQUFjLFdBQVcsYUFBYSxjQUFjO0FBQUEsTUFDL0QsT0FBTztBQUNMLFdBQUcsVUFBVSxjQUFjO0FBQzNCLFdBQUcsTUFBTSxjQUFjO0FBQUEsTUFDekI7QUFFQSxTQUFHLE1BQU0sWUFBWSxlQUFlLFdBQVcsV0FBVyxNQUFNO0FBQ2hFLFNBQUcsT0FBTyxRQUFRLE9BQU8sTUFBTTtBQUMvQixTQUFHLE9BQU8sV0FBVztBQUNyQixTQUFHLFNBQVMsV0FBVyxVQUFVLFVBQVU7QUFDM0MsU0FBRyxRQUFRLFdBQVcsVUFBVSxVQUFVO0FBQUEsSUFDNUM7QUFBQSxFQUNGOzs7QUw1VkEsTUFBTSxxQkFBTixNQUF5QjtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBUSxJQUFJLGFBQWEsS0FBSztBQUFBLElBRTlCLFNBQXFCO0FBQUEsSUFDckIsUUFBbUI7QUFBQSxJQUNuQixlQUFlO0FBQUEsSUFDZixRQUFRO0FBQUEsSUFDUixZQUFZO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZCxRQUFRO0FBQUEsSUFDUixNQUFjLEVBQUUsSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxJQUN0QyxjQUFjO0FBQUEsSUFFZCxjQUFjO0FBQUEsSUFDZCxhQUFhO0FBQUEsSUFDYixvQkFBbUM7QUFBQSxJQUNuQyxpQkFBcUM7QUFBQSxJQUNyQyxjQUFrQztBQUFBLElBQ2xDLFNBQVM7QUFBQSxJQUNULFVBQVU7QUFBQSxJQUNWLGtCQUFrQjtBQUFBLElBRTFCLE1BQWEsT0FBc0I7QUFDakMsVUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCO0FBRUEsWUFBTSxPQUFPLE1BQU0sYUFBYTtBQUNoQyxXQUFLLFlBQVksS0FBSztBQUN0QixXQUFLLGNBQWMsS0FBSztBQUN4QixXQUFLLE1BQU0sU0FBUyxLQUFLLEtBQUs7QUFFOUIsV0FBSyxLQUFLLElBQUksYUFBYTtBQUFBLFFBQ3pCLGFBQWEsTUFBTSxLQUFLLFlBQVk7QUFBQSxRQUNwQyxhQUFhLENBQUMsS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLLEdBQUc7QUFBQSxRQUNsRCxXQUFXLENBQUMsS0FBSyxVQUFVLEtBQUssVUFBVSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksS0FBSztBQUFBLFFBQ3BFLGdCQUFnQixDQUFDLFFBQVEsS0FBSyxZQUFZLEdBQUc7QUFBQSxRQUM3QyxlQUFlLE1BQU0sS0FBSyxZQUFZO0FBQUEsUUFDdEMsU0FBUyxNQUFNLEtBQUssYUFBYTtBQUFBLFFBQ2pDLGFBQWEsTUFBTSxLQUFLLFVBQVU7QUFBQSxRQUNsQyxlQUFlLE1BQU0sS0FBSyxtQkFBbUI7QUFBQSxRQUM3QyxjQUFjLE1BQU0sS0FBSyxZQUFZO0FBQUEsUUFDckMsbUJBQW1CLE1BQU0sS0FBSyxnQkFBZ0I7QUFBQSxRQUM5QyxjQUFjLE1BQU0sS0FBSyxXQUFXO0FBQUEsTUFDdEMsQ0FBQztBQUNELFdBQUssR0FBRyxjQUFjLEtBQUs7QUFFM0IsV0FBSyxRQUFRLElBQUksVUFBVTtBQUMzQixXQUFLLE1BQU07QUFBQSxRQUNULE1BQU07QUFDSixlQUFLLEdBQUcsY0FBYyxJQUFJO0FBQzFCLGVBQUssUUFBUTtBQUFBLFFBQ2Y7QUFBQSxRQUNBLENBQUMsVUFBVSxLQUFLLEtBQUssS0FBSztBQUFBLE1BQzVCO0FBRUEsWUFBTSxZQUFZLFNBQVMsZUFBZSxnQkFBZ0IsS0FBSyxTQUFTO0FBQ3hFLFdBQUssT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLFFBQzFCLE1BQU0sZUFBQUEsUUFBTztBQUFBLFFBQ2IsUUFBUTtBQUFBLFFBQ1IsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxRQUNmLGlCQUFpQjtBQUFBLFFBQ2pCLE9BQU87QUFBQSxVQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsVUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUMzQjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFVBQ04sY0FBYztBQUFBLFVBQ2QsV0FBVztBQUFBLFFBQ2I7QUFBQSxRQUNBLE9BQU8sQ0FBQyxLQUFLLEtBQUs7QUFBQSxNQUNwQixDQUFDO0FBRUQsWUFBTSxTQUFTLEtBQUssS0FBSztBQUN6QixVQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0sY0FBYztBQUMzQixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNLEVBQUUsZUFBZSxDQUFDO0FBQUEsTUFDdkU7QUFFQSxXQUFLLFdBQVc7QUFDaEIsV0FBSyxxQkFBcUI7QUFDMUIsdUJBQWlCLE1BQU0sS0FBSyxnQkFBZ0IsQ0FBQztBQUM3QyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFUSxrQkFBNEI7QUFDbEMsYUFBTztBQUFBLFFBQ0wsV0FBVyxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssS0FBSztBQUFBLFFBQzlDLGFBQWEsS0FBSyxJQUFJLEtBQUssYUFBYSxLQUFLLFlBQVk7QUFBQSxRQUN6RCxPQUFPLEtBQUssTUFBTSxRQUFRO0FBQUEsTUFDNUI7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixZQUFNLE9BQU8sS0FBSyxnQkFBZ0I7QUFDbEMsV0FBSyxZQUFZLEtBQUs7QUFDdEIsV0FBSyxjQUFjLEtBQUs7QUFDeEIsc0JBQWdCLElBQUk7QUFBQSxJQUN0QjtBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxhQUFhLE1BQU0sS0FBSyxNQUFNLE9BQU87QUFDM0MsYUFBTyxpQkFBaUIsZUFBZSxZQUFZLEVBQUUsU0FBUyxLQUFLLENBQUM7QUFDcEUsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsYUFBSyxNQUFNLE9BQU87QUFDbEIsWUFBSSxFQUFFLE9BQVE7QUFDZCxjQUFNLE1BQU0sRUFBRSxJQUFJLFlBQVk7QUFDOUIsWUFBSSxRQUFRLEtBQUs7QUFDZixlQUFLLFdBQVc7QUFDaEI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxLQUFLLFdBQVcsWUFBWSxRQUFRLFdBQVcsUUFBUSxNQUFNO0FBQy9ELFlBQUUsZUFBZTtBQUNqQixlQUFLLFlBQVk7QUFDakI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixjQUFJLEtBQUssVUFBVSxhQUFhLFFBQVEsV0FBVyxRQUFRLE1BQU07QUFDL0QsY0FBRSxlQUFlO0FBQ2pCLGlCQUFLLG1CQUFtQjtBQUN4QjtBQUFBLFVBQ0Y7QUFDQSxjQUFJLEtBQUssVUFBVSxZQUFZO0FBQzdCLGdCQUFJLFFBQVEsV0FBVyxRQUFRLEtBQUs7QUFDbEMsZ0JBQUUsZUFBZTtBQUNqQixtQkFBSyxVQUFVO0FBQUEsWUFDakIsV0FBVyxRQUFRLEtBQUs7QUFDdEIsbUJBQUssYUFBYTtBQUFBLFlBQ3BCLFdBQVcsUUFBUSxLQUFLO0FBQ3RCLG1CQUFLLFlBQVk7QUFBQSxZQUNuQixXQUFXLFFBQVEsS0FBSztBQUN0QixtQkFBSyxZQUFZLFlBQVksQ0FBQyxFQUFFLEdBQUc7QUFBQSxZQUNyQyxXQUFXLFFBQVEsS0FBSztBQUN0QixtQkFBSyxZQUFZLFlBQVksQ0FBQyxFQUFFLEdBQUc7QUFBQSxZQUNyQyxXQUFXLFFBQVEsS0FBSztBQUN0QixtQkFBSyxZQUFZLFlBQVksQ0FBQyxFQUFFLEdBQUc7QUFBQSxZQUNyQyxXQUFXLFFBQVEsS0FBSztBQUN0QixtQkFBSyxZQUFZLFlBQVksQ0FBQyxFQUFFLEdBQUc7QUFBQSxZQUNyQztBQUFBLFVBQ0Y7QUFBQSxRQUNGLFlBQVksS0FBSyxXQUFXLGNBQWMsS0FBSyxXQUFXLGVBQWUsUUFBUSxXQUFXLFFBQVEsTUFBTTtBQUN4RyxZQUFFLGVBQWU7QUFDakIsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxZQUFZLE9BQXFCO0FBQ3ZDLFdBQUssa0JBQWtCLEtBQUssSUFBSSxHQUFHLEtBQUssa0JBQWtCLEtBQUs7QUFDL0QsVUFBSSxLQUFLLGtCQUFrQixLQUFLLENBQUMsVUFBVSxZQUFhO0FBQ3hELFlBQU0sT0FBTyxVQUFVLFlBQVk7QUFDbkMsWUFBTSxNQUFNLE9BQU8sQ0FBQztBQUNwQixVQUFJLENBQUMsSUFBSztBQUVWLFVBQUksSUFBSSxRQUFRLENBQUMsR0FBRyxTQUFTO0FBQzNCLGFBQUssa0JBQWtCO0FBQ3ZCLGFBQUssTUFBTSxPQUFPO0FBQ2xCLFlBQUksS0FBSyxXQUFXLFdBQVcsS0FBSyxXQUFXLFlBQVk7QUFDekQsZUFBSyxZQUFZO0FBQUEsUUFDbkIsV0FBVyxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsVUFBVTtBQUMvRCxlQUFLLG1CQUFtQjtBQUFBLFFBQzFCLFdBQVcsS0FBSyxXQUFXLGFBQWEsS0FBSyxVQUFVLFlBQVk7QUFDakUsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxNQUNGLFdBQVcsS0FBSyxXQUFXLGFBQWEsS0FBSyxVQUFVLFlBQVk7QUFDakUsWUFBSSxJQUFJLFFBQVEsQ0FBQyxHQUFHLFNBQVM7QUFDM0IsZUFBSyxrQkFBa0I7QUFDdkIsZUFBSyxZQUFZO0FBQUEsUUFDbkIsV0FBVyxJQUFJLFFBQVEsQ0FBQyxHQUFHLFNBQVM7QUFDbEMsZUFBSyxrQkFBa0I7QUFDdkIsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxNQUFNLEtBQUssZUFBZSxHQUFHO0FBQ2xDLFdBQUssU0FBUztBQUNkLFdBQUssUUFBUTtBQUNiLFdBQUssZUFBZTtBQUNwQixXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFDYixXQUFLLE1BQU0sRUFBRSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUNuQyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjO0FBQ25CLFdBQUssY0FBYztBQUNuQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLFVBQVU7QUFDZixXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxNQUFNLEtBQUssZUFBZSxHQUFHO0FBQ2xDLFdBQUssU0FBUztBQUNkLFdBQUssUUFBUTtBQUNiLFdBQUssZUFBZSxTQUFTO0FBQzdCLFdBQUssY0FBYztBQUNuQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjO0FBQ25CLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVRLFVBQVUsS0FBYSxXQUF5QjtBQUN0RCxVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxXQUFZO0FBQzVELFdBQUssTUFBTSxPQUFPO0FBQ2xCLFlBQU0sT0FBTyxhQUFhLEtBQUssS0FBSyxLQUFLLFNBQVM7QUFDbEQsVUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLE1BQU0sS0FBSyxPQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssT0FBTyxLQUFLLElBQUksR0FBSTtBQUNuRixXQUFLLE1BQU07QUFDWCxXQUFLLE1BQU0sVUFBVSxHQUFHO0FBQ3hCLFdBQUssTUFBTSxLQUFLLFlBQVksTUFBTSxFQUFFO0FBQ3BDLFdBQUssMkJBQTJCO0FBQ2hDLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVRLFlBQVksUUFBc0I7QUFDeEMsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsV0FBWTtBQUM1RCxXQUFLLE1BQU0sT0FBTztBQUNsQixXQUFLLE1BQU0sYUFBYSxPQUFPLElBQUksT0FBTyxJQUFJLE9BQU8sRUFBRTtBQUN2RCxXQUFLLE1BQU0sVUFBVSxJQUFJO0FBQ3pCLFdBQUssTUFBTSxVQUFVLElBQUk7QUFDekIsV0FBSyxNQUFNLFVBQVUsSUFBSTtBQUN6QixXQUFLLE1BQU0sS0FBSyxlQUFlLEdBQUc7QUFDbEMsV0FBSywyQkFBMkI7QUFDaEMsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsV0FBWTtBQUM1RCxXQUFLLE1BQU0sT0FBTztBQUNsQixXQUFLLGNBQWMsQ0FBQyxLQUFLO0FBQ3pCLFdBQUssTUFBTSxLQUFLLEtBQUssY0FBYyxpQkFBaUIsZUFBZSxJQUFJO0FBQ3ZFLFdBQUssMkJBQTJCO0FBQ2hDLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxVQUFVLFdBQVk7QUFDNUQsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxhQUFhO0FBQ2xCLFdBQUssUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLFFBQVEsYUFBYTtBQUNuRCxXQUFLLGNBQWM7QUFDbkIsV0FBSyxNQUFNLEVBQUUsSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDbkMsV0FBSyxNQUFNLEtBQUssZ0JBQWdCLEdBQUc7QUFDbkMsV0FBSyxNQUFNLGdCQUFnQjtBQUMzQixXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFUSw2QkFBbUM7QUFDekMsWUFBTSxVQUFVLFdBQVcsS0FBSyxZQUFZO0FBQzVDLFlBQU0sVUFBVSxlQUFlLEtBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxhQUFhLFFBQVEsZ0JBQWdCO0FBQ25HLFVBQUksS0FBSyxXQUFXLENBQUMsUUFBUSxRQUFRO0FBQ25DLGFBQUssTUFBTSxLQUFLLGNBQWMsS0FBSyxHQUFHO0FBQUEsTUFDeEM7QUFDQSxXQUFLLFVBQVUsUUFBUTtBQUFBLElBQ3pCO0FBQUEsSUFFUSxZQUFrQjtBQUN4QixVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxXQUFZO0FBQzVELFdBQUssTUFBTSxPQUFPO0FBRWxCLFlBQU0sVUFBVSxXQUFXLEtBQUssWUFBWTtBQUU1QyxZQUFNLGlCQUFpQixLQUFLLGNBQWMsT0FBTztBQUNqRCxZQUFNLGFBQWE7QUFBQSxRQUNqQixLQUFLO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixLQUFLO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFVBQVUsV0FBVztBQUMzQixZQUFNLGFBQWEsVUFBVSxPQUFPLGtCQUFrQixLQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssV0FBVztBQUVoRyxZQUFNLFVBQVUsUUFBUSxhQUFhLFdBQVcsa0JBQWtCO0FBQ2xFLFlBQU0sZUFBZSxVQUNqQixLQUFLLE1BQU0sV0FBVyxLQUFLLGNBQWMsTUFBTSxFQUFJLElBQ25EO0FBRUosWUFBTSxZQUFZLFVBQ2Qsd0NBQXdDLFFBQVEsTUFBTSxPQUN0RCxXQUFXLGtCQUFrQjtBQUVqQyxXQUFLLGlCQUFpQjtBQUFBLFFBQ3BCO0FBQUEsUUFDQTtBQUFBLFFBQ0EsS0FBSyxFQUFFLEdBQUcsS0FBSyxJQUFJO0FBQUEsUUFDbkI7QUFBQSxRQUNBLGFBQWEsS0FBSztBQUFBLFFBQ2xCO0FBQUEsUUFDQSxPQUFPLFdBQVc7QUFBQSxRQUNsQixhQUFhO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGNBQWM7QUFDbkIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxhQUFhO0FBQ2xCLFdBQUssTUFBTSxLQUFLLGVBQWUsSUFBSTtBQUNuQyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsWUFBWSxDQUFDLEtBQUssWUFBYTtBQUMvRSxXQUFLLE1BQU0sT0FBTztBQUNsQixXQUFLLE1BQU0sS0FBSyxlQUFlLElBQUk7QUFFbkMsVUFBSSxLQUFLLFlBQVksU0FBUztBQUM1QixhQUFLLGdCQUFnQjtBQUNyQixZQUFJLEtBQUssaUJBQWlCLFNBQVMsUUFBUTtBQUN6QyxlQUFLLFNBQVM7QUFDZCxlQUFLLFFBQVE7QUFDYixlQUFLLGFBQWE7QUFDbEIsZUFBSyxRQUFRO0FBQ2I7QUFBQSxRQUNGO0FBQ0EsYUFBSyxjQUFjO0FBQUEsTUFDckI7QUFFQSxXQUFLLFFBQVE7QUFDYixXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjO0FBQ25CLFdBQUssVUFBVTtBQUFBLFFBQ2IsS0FBSztBQUFBLFFBQ0wsV0FBVyxLQUFLLFlBQVksRUFBRTtBQUFBLFFBQzlCLEtBQUs7QUFBQSxNQUNQLEVBQUU7QUFDRixXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLE1BQU0sV0FBVztBQUN0QixXQUFLLGFBQWE7QUFDbEIsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRVEsS0FBSyxPQUFxQjtBQUNoQyxVQUFJLEtBQUssT0FBUTtBQUNqQixXQUFLLFlBQVksS0FBSztBQUV0QixVQUFJLEtBQUssV0FBVyxVQUFXO0FBRS9CLFlBQU0sVUFBVSxXQUFXLEtBQUssWUFBWTtBQUM1QyxZQUFNLFlBQVksS0FBSyxjQUFjLE1BQU07QUFFM0MsVUFBSSxLQUFLLFVBQVUsV0FBVztBQUM1QixhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLFFBQVE7QUFDYixlQUFLLFVBQVUsZUFBZSxLQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssV0FBVyxFQUFFO0FBQzFFLGVBQUssUUFBUTtBQUFBLFFBQ2Y7QUFDQTtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssVUFBVSxjQUFjO0FBQy9CLGNBQU0sU0FBUyxLQUFLLHFCQUFxQixRQUFRO0FBQ2pELGNBQU0sY0FBYyxLQUFLLElBQUksSUFBSSxRQUFRLFNBQVMsSUFBSSxJQUFJO0FBQzFELGFBQUssY0FBYyxLQUFLLElBQUksUUFBUSxLQUFLLGNBQWMsY0FBYyxLQUFLO0FBRTFFLFlBQUksS0FBSyxlQUFlLFFBQVE7QUFDOUIsY0FBSSxLQUFLLGtCQUFrQixDQUFDLEtBQUssZUFBZSxTQUFTO0FBQ3ZELGlCQUFLLFFBQVE7QUFDYixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLE1BQU0sS0FBSyxhQUFhLElBQUk7QUFDakMsaUJBQUssTUFBTSxnQkFBZ0I7QUFBQSxVQUM3QixPQUFPO0FBQ0wsaUJBQUssUUFBUTtBQUNiLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssTUFBTSxLQUFLLGdCQUFnQixJQUFJO0FBQ3BDLGlCQUFLLE1BQU0saUJBQWlCO0FBQUEsVUFDOUI7QUFDQSxlQUFLLFFBQVE7QUFBQSxRQUNmLE9BQU87QUFDTCxlQUFLLGNBQWM7QUFBQSxRQUNyQjtBQUNBO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxVQUFVLFlBQVk7QUFDN0IsYUFBSyxjQUFjO0FBQ25CLFlBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsZUFBSyxRQUFRO0FBQ2IsZUFBSyxRQUFRO0FBQUEsUUFDZjtBQUNBO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxVQUFVLFlBQVk7QUFDN0IsYUFBSyxjQUFjO0FBQ25CLFlBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsZ0JBQU0sYUFBYSxLQUFLLElBQUksSUFBSSxRQUFRLFNBQVMsSUFBSTtBQUNyRCxlQUFLLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxjQUFjLGFBQWEsS0FBSztBQUNwRSxjQUFJLEtBQUssZUFBZSxHQUFHO0FBQ3pCLGlCQUFLLG9CQUFvQjtBQUFBLFVBQzNCLE9BQU87QUFDTCxpQkFBSyxjQUFjO0FBQUEsVUFDckI7QUFBQSxRQUNGO0FBQ0E7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFVBQVUsYUFBYTtBQUM5QixjQUFNLGFBQWEsS0FBSyxJQUFJLElBQUksUUFBUSxTQUFTLEdBQUcsSUFBSTtBQUN4RCxhQUFLLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxjQUFjLGFBQWEsS0FBSztBQUNwRSxZQUFJLEtBQUssZUFBZSxHQUFHO0FBQ3pCLGVBQUssb0JBQW9CO0FBQUEsUUFDM0IsT0FBTztBQUNMLGVBQUssY0FBYztBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxZQUFNLFVBQVUsS0FBSztBQUNyQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLG9CQUFvQjtBQUN6QixVQUFJLENBQUMsU0FBUztBQUNaLGFBQUssUUFBUTtBQUNiLGFBQUssUUFBUTtBQUNiO0FBQUEsTUFDRjtBQUVBLFdBQUssY0FBYztBQUNuQixVQUFJLFFBQVEsU0FBUztBQUNuQixhQUFLLFNBQVMsUUFBUTtBQUN0QixhQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssV0FBVyxLQUFLLEtBQUs7QUFDcEQsYUFBSyxhQUFhO0FBQ2xCLGFBQUssUUFBUTtBQUFBLE1BQ2YsT0FBTztBQUNMLGFBQUssUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLFFBQVEsQ0FBQztBQUN2QyxZQUFJLEtBQUssU0FBUyxHQUFHO0FBQ25CLGVBQUssU0FBUztBQUNkLGVBQUssUUFBUTtBQUNiLGVBQUssYUFBYTtBQUFBLFFBQ3BCLE9BQU87QUFDTCxlQUFLLFFBQVE7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUNBLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixZQUFNLFVBQVUsV0FBVyxLQUFLLFlBQVk7QUFDNUMsWUFBTSxhQUFhLGVBQWUsS0FBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLGFBQWEsUUFBUSxnQkFBZ0I7QUFDdEcsV0FBSyxNQUFNLGdCQUFnQjtBQUFBLFFBQ3pCLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixjQUFjLFFBQVE7QUFBQSxRQUN0QixhQUFhLEtBQUs7QUFBQSxRQUNsQixnQkFBZ0IsS0FBSyxJQUFJLEtBQUssUUFBUSxTQUFTLEVBQUU7QUFBQSxRQUNqRCxLQUFLLEtBQUs7QUFBQSxRQUNWLGFBQWEsS0FBSztBQUFBLFFBQ2xCLFFBQVEsV0FBVztBQUFBLFFBQ25CLFVBQVUsS0FBSyxVQUFVO0FBQUEsTUFDM0IsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFVBQWdCO0FBQ3RCLFlBQU0sVUFBVSxXQUFXLEtBQUssWUFBWTtBQUM1QyxZQUFNLGFBQWEsZUFBZSxLQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssYUFBYSxRQUFRLGdCQUFnQjtBQUV0RyxXQUFLLE1BQU0sZ0JBQWdCO0FBQUEsUUFDekIsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLGNBQWMsUUFBUTtBQUFBLFFBQ3RCLGFBQWEsS0FBSztBQUFBLFFBQ2xCLGdCQUFnQixLQUFLLElBQUksS0FBSyxRQUFRLFNBQVMsRUFBRTtBQUFBLFFBQ2pELEtBQUssS0FBSztBQUFBLFFBQ1YsYUFBYSxLQUFLO0FBQUEsUUFDbEIsUUFBUSxXQUFXO0FBQUEsUUFDbkIsVUFBVSxLQUFLLFVBQVU7QUFBQSxNQUMzQixDQUFDO0FBRUQsV0FBSyxHQUFHLE9BQU87QUFBQSxRQUNiLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWjtBQUFBLFFBQ0EsY0FBYyxLQUFLO0FBQUEsUUFDbkIsT0FBTyxLQUFLO0FBQUEsUUFDWixXQUFXLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxLQUFLO0FBQUEsUUFDOUMsT0FBTyxLQUFLO0FBQUEsUUFDWixLQUFLLEtBQUs7QUFBQSxRQUNWLGFBQWEsS0FBSztBQUFBLFFBQ2xCO0FBQUEsUUFDQSxPQUFPLEtBQUssTUFBTSxRQUFRO0FBQUEsUUFDMUIsYUFBYSxLQUFLO0FBQUEsTUFDcEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLHFCQUF3QztBQUM5QyxZQUFNLFVBQVUsV0FBVyxLQUFLLFlBQVk7QUFDNUMsWUFBTSxhQUFhLGVBQWUsS0FBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLGFBQWEsUUFBUSxnQkFBZ0I7QUFDdEcsWUFBTSxNQUFNLEtBQUssT0FBTyx3QkFBd0IsS0FBSyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDbEUsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssS0FBSztBQUFBLFFBQzlDLE9BQU8sS0FBSztBQUFBLFFBQ1osY0FBYyxLQUFLO0FBQUEsUUFDbkIsZUFBZSxRQUFRO0FBQUEsUUFDdkIsYUFBYSxPQUFPLEtBQUssWUFBWSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQy9DLEtBQUssRUFBRSxHQUFHLEtBQUssSUFBSTtBQUFBLFFBQ25CLGFBQWEsS0FBSztBQUFBLFFBQ2xCLFFBQVEsV0FBVztBQUFBLFFBQ25CLFFBQVEsT0FBTyxXQUFXLFVBQVUsT0FBTyxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ3JELEtBQUssT0FBTyxXQUFXLFVBQVUsSUFBSSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQy9DLEtBQUssT0FBTyxXQUFXLFVBQVUsSUFBSSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQy9DLEtBQUssT0FBTyxXQUFXLFVBQVUsSUFBSSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQy9DLFFBQVEsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHLElBQUksR0FBRyxRQUFRLE9BQU8sS0FBSyxZQUFZLFFBQVEsQ0FBQyxDQUFDLEVBQUU7QUFBQSxNQUM1RTtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLE9BQU87QUFDYixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBUTtBQUNWLGlCQUFPLEtBQUssbUJBQW1CO0FBQUEsUUFDakM7QUFBQSxRQUNBLElBQUksU0FBaUI7QUFDbkIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN4RCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLEtBQUssRUFBRTtBQUNaLGlCQUFLLE9BQU8sZUFBZSxFQUFFO0FBQUEsVUFDL0I7QUFBQSxRQUNGO0FBQUEsUUFDQSxRQUFRO0FBQ04sZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsT0FBTyxJQUFZLElBQVksSUFBWTtBQUN6QyxlQUFLLE1BQU0sYUFBYSxJQUFJLElBQUksRUFBRTtBQUNsQyxlQUFLLFFBQVE7QUFBQSxRQUNmO0FBQUEsUUFDQSxlQUFlLFNBQWtCO0FBQy9CLGVBQUssY0FBYyxRQUFRLE9BQU87QUFDbEMsZUFBSyxRQUFRO0FBQUEsUUFDZjtBQUFBLFFBQ0EsZUFBZTtBQUNiLGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsUUFDQSxZQUFZO0FBQ1YsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLE1BQU0sSUFBSSxtQkFBbUI7QUFDbkMsT0FBSyxJQUFJLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
