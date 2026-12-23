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

  // ../tmp/pf-build-phaser-shim-bVkU1X/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bVkU1X/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/recipes.ts
  var RECIPES = [
    {
      id: "aspirin_warmup",
      name: "Aspirin Warmup",
      subtitle: "60s Relaxed Trial",
      formula: "C7H6O3 + C4H6O3 -> C9H8O4",
      isWarmup: true,
      unlockCost: 0,
      grantReward: 250,
      durationSec: 60,
      theoreticalGrams: 100,
      tempMin: 30,
      tempMax: 130,
      tempSweetMin: 68,
      tempSweetMax: 84,
      tempDanger: 102,
      stirMin: 100,
      stirMax: 900,
      stirSweetMin: 340,
      stirSweetMax: 560,
      pressureMax: 100,
      pressureDanger: 78,
      exothermicRate: 0.45,
      spikeIntervalSec: 17,
      spikeStrength: 18,
      liquidColorHex: 2282478
    },
    {
      id: "isoamyl_acetate",
      name: "Isoamyl Acetate",
      subtitle: "Esterification Plant",
      formula: "C5H12O + CH3COOH -> C7H14O2",
      isWarmup: false,
      unlockCost: 200,
      grantReward: 400,
      durationSec: 65,
      theoreticalGrams: 125,
      tempMin: 40,
      tempMax: 150,
      tempSweetMin: 94,
      tempSweetMax: 106,
      tempDanger: 122,
      stirMin: 100,
      stirMax: 900,
      stirSweetMin: 460,
      stirSweetMax: 630,
      pressureMax: 100,
      pressureDanger: 74,
      exothermicRate: 0.72,
      spikeIntervalSec: 13,
      spikeStrength: 26,
      liquidColorHex: 3462041
    },
    {
      id: "acetaminophen",
      name: "Acetaminophen",
      subtitle: "Amide Synthesis",
      formula: "C6H7NO + C4H6O3 -> C8H9NO2",
      isWarmup: false,
      unlockCost: 420,
      grantReward: 650,
      durationSec: 70,
      theoreticalGrams: 150,
      tempMin: 50,
      tempMax: 165,
      tempSweetMin: 112,
      tempSweetMax: 122,
      tempDanger: 136,
      stirMin: 100,
      stirMax: 900,
      stirSweetMin: 540,
      stirSweetMax: 680,
      pressureMax: 100,
      pressureDanger: 70,
      exothermicRate: 0.96,
      spikeIntervalSec: 11,
      spikeStrength: 34,
      liquidColorHex: 3718648
    },
    {
      id: "ibuprofen_ester",
      name: "Ibuprofen Ester",
      subtitle: "Catalytic Precision",
      formula: "C13H18O2 (Pd-Catalyzed)",
      isWarmup: false,
      unlockCost: 750,
      grantReward: 1100,
      durationSec: 75,
      theoreticalGrams: 180,
      tempMin: 60,
      tempMax: 180,
      tempSweetMin: 134,
      tempSweetMax: 142,
      tempDanger: 154,
      stirMin: 100,
      stirMax: 900,
      stirSweetMin: 600,
      stirSweetMax: 720,
      pressureMax: 100,
      pressureDanger: 66,
      exothermicRate: 1.22,
      spikeIntervalSec: 9.5,
      spikeStrength: 42,
      liquidColorHex: 10980346
    }
  ];
  var UPGRADES = [
    {
      key: "autoValve",
      name: "Automated Valves",
      shortName: "AUTO VALVES",
      description: "Smart regulators auto-stabilize pressure spikes.",
      maxLevel: 3,
      costs: [150, 320, 550]
    },
    {
      key: "condenser",
      name: "Cryo Condenser",
      shortName: "CONDENSER",
      description: "Cuts side reactions & speeds cooling recharge.",
      maxLevel: 2,
      costs: [220, 460]
    },
    {
      key: "microFilter",
      name: "Micro-Mesh Filter",
      shortName: "MICRO FILTER",
      description: "Faster purification & higher yield recovery.",
      maxLevel: 2,
      costs: [180, 380]
    }
  ];
  function getRecipeById(id) {
    return RECIPES.find((r) => r.id === id) ?? RECIPES[0];
  }

  // src/platform.ts
  var STORAGE_KEY = "yield_mastery_lab_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    grants: 0,
    unlockedRecipes: ["aspirin_warmup"],
    upgrades: {
      autoValve: 0,
      condenser: 0,
      microFilter: 0
    },
    bestYields: {},
    completedRecipes: [],
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const rawUp = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : {};
    const validIds = new Set(RECIPES.map((r) => r.id));
    const unlocked = Array.isArray(obj.unlockedRecipes) ? obj.unlockedRecipes.filter((id) => typeof id === "string" && validIds.has(id)) : ["aspirin_warmup"];
    if (!unlocked.includes("aspirin_warmup")) {
      unlocked.unshift("aspirin_warmup");
    }
    const completed = Array.isArray(obj.completedRecipes) ? obj.completedRecipes.filter((id) => typeof id === "string" && validIds.has(id)) : [];
    const bestYields = {};
    if (obj.bestYields && typeof obj.bestYields === "object") {
      for (const [k, v] of Object.entries(obj.bestYields)) {
        if (validIds.has(k) && typeof v === "number" && Number.isFinite(v)) {
          bestYields[k] = Math.max(0, Math.min(100, v));
        }
      }
    }
    return {
      schemaVersion: 1,
      grants: typeof obj.grants === "number" && Number.isFinite(obj.grants) ? Math.max(0, Math.floor(obj.grants)) : 0,
      unlockedRecipes: unlocked,
      upgrades: {
        autoValve: typeof rawUp.autoValve === "number" && Number.isFinite(rawUp.autoValve) ? Math.max(0, Math.min(3, Math.floor(rawUp.autoValve))) : 0,
        condenser: typeof rawUp.condenser === "number" && Number.isFinite(rawUp.condenser) ? Math.max(0, Math.min(2, Math.floor(rawUp.condenser))) : 0,
        microFilter: typeof rawUp.microFilter === "number" && Number.isFinite(rawUp.microFilter) ? Math.max(0, Math.min(2, Math.floor(rawUp.microFilter))) : 0
      },
      bestYields,
      completedRecipes: completed,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const race = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(race);
      }
    } catch {
    }
    try {
      const rawStr = window.localStorage.getItem(STORAGE_KEY);
      if (rawStr) {
        return sanitizeSave(JSON.parse(rawStr));
      }
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY);
      if (mem) return sanitizeSave(mem);
    }
    return structuredClone(DEFAULT_SAVE);
  }
  function persistSaveData(data) {
    const clean = sanitizeSave(data);
    memoryFallback.set(STORAGE_KEY, clean);
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        void storage.set(STORAGE_KEY, clean);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getter) {
    try {
      const storage = window.pillowfort?.storage;
      if (storage?.onAutoSave) {
        return storage.onAutoSave(
          () => ({ [STORAGE_KEY]: sanitizeSave(getter()) }),
          { intervalMs: 1e4 }
        );
      }
    } catch {
    }
    return () => {
    };
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("lab_console_bg", "assets/backgrounds/lab_console_bg.png");
      this.load.image("reactor_column", "assets/sprites/reactor_column.png");
      this.load.image("dial_bezel", "assets/sprites/dial_bezel.png");
      this.load.image("cooling_coil_btn", "assets/sprites/cooling_coil_btn.png");
      this.load.image("valve_wheel", "assets/sprites/valve_wheel.png");
      this.load.audio("lab_bgm", "assets/audio/lab_bgm.mp3");
      this.load.audio("sfx_beep_warn", "assets/audio/sfx_beep_warn.wav");
      this.load.audio("sfx_purity_click", "assets/audio/sfx_purity_click.wav");
      this.load.audio("sfx_cooling_hiss", "assets/audio/sfx_cooling_hiss.wav");
      this.load.audio("sfx_grant_chime", "assets/audio/sfx_grant_chime.wav");
      this.load.audio("sfx_spill", "assets/audio/sfx_spill.wav");
      this.load.audio("sfx_dial_tick", "assets/audio/sfx_dial_tick.wav");
      this.load.audio("sfx_boilover", "assets/audio/sfx_boilover.wav");
      this.load.audio("sfx_valve_open", "assets/audio/sfx_valve_open.wav");
    }
    create() {
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      void Promise.all([fontsReady, loadSaveData()]).then(([, saveData]) => {
        this.scene.start("LabScene", { saveData });
      });
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var LabAudio = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    lastWarnBeepMs = 0;
    lastDialTickMs = 0;
    lastSpillMs = 0;
    constructor(scene, initialMuted) {
      this.scene = scene;
      this.muted = initialMuted;
      this.scene.sound.mute = initialMuted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        const ctx = this.scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
        if (!this.bgm && this.scene.cache.audio.exists("lab_bgm")) {
          this.bgm = this.scene.sound.add("lab_bgm", {
            loop: true,
            volume: 0.24
          });
          this.bgm.play();
        }
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      this.scene.sound.mute = muted;
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(key, volume = 0.65, rate = 1) {
      if (this.muted || !this.unlocked) return;
      try {
        if (this.scene.cache.audio.exists(key)) {
          this.scene.sound.play(key, { volume, rate });
        }
      } catch {
      }
    }
    playWarningBeepIfDue(nowMs, urgent = false) {
      const interval = urgent ? 380 : 640;
      if (nowMs - this.lastWarnBeepMs >= interval) {
        this.lastWarnBeepMs = nowMs;
        this.play("sfx_beep_warn", urgent ? 0.55 : 0.4, urgent ? 1.12 : 1);
      }
    }
    playDialTick(nowMs) {
      if (nowMs - this.lastDialTickMs >= 55) {
        this.lastDialTickMs = nowMs;
        this.play("sfx_dial_tick", 0.35, 0.95 + Math.random() * 0.12);
      }
    }
    playSpillIfDue(nowMs) {
      if (nowMs - this.lastSpillMs >= 700) {
        this.lastSpillMs = nowMs;
        this.play("sfx_spill", 0.45, 0.92 + Math.random() * 0.15);
      }
    }
    playPuritySurgeClicks() {
      this.play("sfx_purity_click", 0.62, 0.96);
      this.scene.time.delayedCall(75, () => this.play("sfx_purity_click", 0.72, 1.12));
      this.scene.time.delayedCall(155, () => this.play("sfx_purity_click", 0.8, 1.28));
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/sim.ts
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  var ProcessSim = class {
    recipe;
    upgrades;
    elapsedSec = 0;
    reactionProgress = 0;
    // 0..1 of theoretical reactant consumed
    temperature = 52;
    targetTemp = 72;
    stirRate = 420;
    pressure = 24;
    purity = 42;
    cleanProductG = 0;
    // grams of cleanly synthesized product before filtration penalty
    sideReactionLossG = 0;
    // grams lost to thermal side reactions
    spillLossG = 0;
    // grams lost to high-stir splashing
    boiloverLossG = 0;
    // grams lost to pressure boilover
    overheated = false;
    coolingCooldown = 0;
    coolingActiveTimer = 0;
    autoValvePulse = 0;
    thermalSpikeTimer = 0;
    nextSpikeAt = 15;
    finished = false;
    grantEarned = 0;
    statusMessage = "Dial temperature & stir into the green zone.";
    stages = [];
    spillEventCooldown = 0;
    sideEventCooldown = 0;
    constructor(recipe, upgrades) {
      this.recipe = recipe;
      this.upgrades = { ...upgrades };
      this.reset(recipe, upgrades);
    }
    reset(recipe, upgrades) {
      this.recipe = recipe;
      this.upgrades = { ...upgrades };
      this.elapsedSec = 0;
      this.reactionProgress = 0;
      this.temperature = recipe.tempSweetMin - 12;
      this.targetTemp = Math.round((recipe.tempSweetMin + recipe.tempSweetMax) * 0.5) - 6;
      this.stirRate = Math.round((recipe.stirSweetMin + recipe.stirSweetMax) * 0.5) - 40;
      this.pressure = 22;
      this.purity = 40;
      this.cleanProductG = 0;
      this.sideReactionLossG = 0;
      this.spillLossG = 0;
      this.boiloverLossG = 0;
      this.overheated = false;
      this.coolingCooldown = 0;
      this.coolingActiveTimer = 0;
      this.autoValvePulse = 0;
      this.thermalSpikeTimer = 0;
      this.nextSpikeAt = recipe.isWarmup ? 18 : Math.max(9, recipe.spikeIntervalSec);
      this.finished = false;
      this.grantEarned = 0;
      this.spillEventCooldown = 0;
      this.sideEventCooldown = 0;
      this.statusMessage = recipe.isWarmup ? "Warmup: Keep Temp & Stir in green zones, purify cleanly!" : `Synthesizing ${recipe.name}: Hold >90% yield without overheating!`;
      this.stages = [
        { id: 0, name: "1. FILTER", unlockProgress: 0.25, completed: false, active: false, progress: 0, cleanBonus: false },
        { id: 1, name: "2. WASH", unlockProgress: 0.55, completed: false, active: false, progress: 0, cleanBonus: false },
        { id: 2, name: "3. DRY", unlockProgress: 0.8, completed: false, active: false, progress: 0, cleanBonus: false }
      ];
    }
    getRecipe() {
      return this.recipe;
    }
    setTargetTemp(temp) {
      this.targetTemp = clamp(temp, this.recipe.tempMin, this.recipe.tempMax);
    }
    setStirRate(rpm) {
      this.stirRate = clamp(rpm, this.recipe.stirMin, this.recipe.stirMax);
    }
    triggerCoolingCoils() {
      if (this.finished || this.coolingCooldown > 0) return null;
      const condenserLvl = this.upgrades.condenser;
      this.coolingActiveTimer = 2.6;
      this.coolingCooldown = Math.max(3, 5.5 - condenserLvl * 1.1);
      this.thermalSpikeTimer = 0;
      this.temperature = Math.max(this.recipe.tempMin + 6, this.temperature - (18 + condenserLvl * 4));
      this.pressure = Math.max(15, this.pressure - (32 + condenserLvl * 7));
      this.statusMessage = "CRYO COOLING COILS ENGAGED \u2014 Pressure stabilized!";
      return {
        type: "cooling_activated",
        message: "Backup Cooling Coils Engaged!"
      };
    }
    triggerPurificationStage(stageId) {
      if (this.finished) return null;
      const stage = this.stages[stageId];
      if (!stage || stage.completed || stage.active) return null;
      if (stageId > 0 && !this.stages[stageId - 1].completed) {
        this.statusMessage = `Complete ${this.stages[stageId - 1].name} first!`;
        return null;
      }
      stage.active = true;
      stage.cleanBonus = this.reactionProgress >= stage.unlockProgress;
      this.statusMessage = stage.cleanBonus ? `Running ${stage.name} at optimal readiness...` : `Rushing ${stage.name} early \u2014 partial filtration!`;
      return null;
    }
    step(dt) {
      const events = [];
      if (this.finished || dt <= 0) return events;
      const r = this.recipe;
      const clampedDt = Math.min(dt, 0.25);
      this.elapsedSec += clampedDt;
      this.coolingCooldown = Math.max(0, this.coolingCooldown - clampedDt);
      this.coolingActiveTimer = Math.max(0, this.coolingActiveTimer - clampedDt);
      this.autoValvePulse = Math.max(0, this.autoValvePulse - clampedDt);
      this.spillEventCooldown = Math.max(0, this.spillEventCooldown - clampedDt);
      this.sideEventCooldown = Math.max(0, this.sideEventCooldown - clampedDt);
      if (this.elapsedSec >= this.nextSpikeAt && this.reactionProgress < 0.96) {
        this.thermalSpikeTimer = r.isWarmup ? 3.5 : 4.2;
        this.nextSpikeAt = this.elapsedSec + r.spikeIntervalSec + (r.isWarmup ? 3 : 0);
        this.statusMessage = "EXOTHERMIC SPIKE! Slam Backup Cooling Coils!";
        events.push({
          type: "thermal_spike",
          message: "Thermal Runaway Spike!"
        });
      }
      const tempFollow = 1.45;
      let dTemp = (this.targetTemp - this.temperature) * tempFollow;
      const inTempBand = this.temperature >= r.tempSweetMin - 10;
      if (inTempBand && this.reactionProgress < 1) {
        dTemp += r.exothermicRate * 2.4;
      }
      if (this.thermalSpikeTimer > 0) {
        this.thermalSpikeTimer = Math.max(0, this.thermalSpikeTimer - clampedDt);
        dTemp += r.spikeStrength * 0.42;
      }
      if (this.coolingActiveTimer > 0) {
        dTemp -= 14 + this.upgrades.condenser * 3;
      }
      this.temperature = clamp(this.temperature + dTemp * clampedDt, r.tempMin, r.tempMax);
      const tempOverSweet = Math.max(0, this.temperature - r.tempSweetMax);
      const baselinePressure = 24 + (this.temperature - r.tempMin) / (r.tempMax - r.tempMin) * 38;
      let dPressure = (baselinePressure - this.pressure) * 0.95;
      if (tempOverSweet > 0) {
        dPressure += tempOverSweet * (r.isWarmup ? 0.52 : 0.85);
      }
      if (this.thermalSpikeTimer > 0) {
        dPressure += r.spikeStrength * 0.58;
      }
      if (this.coolingActiveTimer > 0) {
        dPressure -= 24 + this.upgrades.condenser * 5;
      }
      if (this.upgrades.autoValve > 0 && this.pressure > r.pressureDanger - 12) {
        const damping = this.upgrades.autoValve * (r.isWarmup ? 7.5 : 8.5);
        dPressure -= damping;
        if (this.pressure > r.pressureDanger - 6 && this.autoValvePulse <= 0.05) {
          this.autoValvePulse = 0.75;
          events.push({
            type: "auto_valve_trigger",
            message: `Auto-Valve Lv.${this.upgrades.autoValve} venting pressure`
          });
        }
      }
      this.pressure = clamp(this.pressure + dPressure * clampedDt, 10, r.pressureMax);
      if (this.pressure >= r.pressureMax - 0.5) {
        this.overheated = true;
        const loss = r.theoreticalGrams * (r.isWarmup ? 0.07 : 0.11);
        this.boiloverLossG += loss;
        this.cleanProductG = Math.max(0, this.cleanProductG - loss);
        this.pressure = r.pressureDanger - 16;
        this.temperature = Math.max(r.tempSweetMax + 2, this.temperature - 14);
        this.thermalSpikeTimer = 0;
        this.statusMessage = "BOILOVER! Overheating lost yield & grant bonus!";
        events.push({
          type: "boilover",
          message: `Boilover! -${loss.toFixed(1)}g`,
          value: loss
        });
      }
      if (this.reactionProgress < 1) {
        const baseRate = 1 / (r.durationSec * 0.78);
        let tempFactor = 1;
        if (this.temperature < r.tempSweetMin) {
          const deficit = (r.tempSweetMin - this.temperature) / 32;
          tempFactor = clamp(1 - deficit * 0.78, 0.18, 1);
        } else if (this.temperature > r.tempSweetMax) {
          tempFactor = 1.08;
        }
        let stirFactor = 1;
        if (this.stirRate < r.stirSweetMin) {
          const deficit = (r.stirSweetMin - this.stirRate) / 260;
          stirFactor = clamp(1 - deficit * 0.65, 0.25, 1);
        } else if (this.stirRate > r.stirSweetMax) {
          stirFactor = 1.02;
        }
        const dProgress = Math.min(1 - this.reactionProgress, baseRate * tempFactor * stirFactor * clampedDt);
        this.reactionProgress += dProgress;
        const potentialGrams = dProgress * r.theoreticalGrams;
        let sideFraction = 0;
        if (this.temperature > r.tempSweetMax) {
          const excess = this.temperature - r.tempSweetMax;
          const condenserMitigation = 1 - this.upgrades.condenser * 0.22;
          sideFraction = clamp(excess / 28 * 0.65 * condenserMitigation, 0, 0.75);
          if (excess > 5 && this.sideEventCooldown <= 0) {
            this.sideEventCooldown = 2.4;
            events.push({
              type: "side_reaction",
              message: "Side reaction! Lower temperature"
            });
          }
        }
        const sideLost = potentialGrams * sideFraction;
        this.sideReactionLossG += sideLost;
        this.cleanProductG += potentialGrams - sideLost;
      }
      if (this.stirRate > r.stirSweetMax && this.cleanProductG > 0.5) {
        const excessStir = (this.stirRate - r.stirSweetMax) / (r.stirMax - r.stirSweetMax);
        const spillRateG = excessStir * (r.theoreticalGrams * 0.018) * clampedDt;
        const actualSpill = Math.min(this.cleanProductG, spillRateG);
        this.spillLossG += actualSpill;
        this.cleanProductG -= actualSpill;
        if (this.spillEventCooldown <= 0) {
          this.spillEventCooldown = 1.25;
          events.push({
            type: "spill",
            message: "Stir splash spill! Reduce RPM",
            value: actualSpill
          });
        }
      }
      const filterSpeed = 1 / Math.max(1.8, 3.2 - this.upgrades.microFilter * 0.65);
      for (const stage of this.stages) {
        if (stage.active && !stage.completed) {
          stage.progress = Math.min(1, stage.progress + filterSpeed * clampedDt);
          if (stage.progress >= 1) {
            stage.completed = true;
            stage.active = false;
            const purityBoost = (stage.cleanBonus ? 20 : 12) + this.upgrades.microFilter * 2.5;
            this.purity = clamp(this.purity + purityBoost, 0, 100);
            this.statusMessage = stage.cleanBonus ? `${stage.name} COMPLETE \u2014 Purity surged to ${Math.round(this.purity)}%!` : `${stage.name} finished (rushed) \u2014 Purity ${Math.round(this.purity)}%.`;
            events.push({
              type: "purity_surge",
              message: `${stage.name} LOCKED \u2014 PURITY ${Math.round(this.purity)}%`,
              value: this.purity
            });
          }
        }
      }
      const allPurified = this.stages.every((s) => s.completed);
      if (this.elapsedSec >= r.durationSec || this.reactionProgress >= 0.999 && allPurified) {
        this.finishBatch(events);
      }
      return events;
    }
    finishBatch(events) {
      if (this.finished) return;
      this.finished = true;
      const snap = this.getSnapshot();
      const earned = snap.percentYield >= 90 && !this.overheated;
      this.grantEarned = earned ? this.recipe.grantReward : 0;
      this.statusMessage = earned ? `GRANT AWARDED! ${snap.percentYield.toFixed(1)}% Yield (+$${this.grantEarned})` : this.overheated ? `Batch complete (${snap.percentYield.toFixed(1)}%), but overheat voided grant.` : `Batch complete: ${snap.percentYield.toFixed(1)}% Yield (Need >90% for Grant).`;
      events.push({
        type: "batch_complete",
        message: this.statusMessage,
        value: this.grantEarned
      });
    }
    getSnapshot() {
      const r = this.recipe;
      const purityFactor = clamp(0.84 + this.purity / 100 * 0.16, 0.84, 1);
      const actualGrams = Math.max(0, this.cleanProductG * purityFactor);
      const filtrationLossG = Math.max(0, this.cleanProductG - actualGrams);
      const percentYield = clamp(actualGrams / r.theoreticalGrams * 100, 0, 100);
      return {
        recipeId: r.id,
        elapsedSec: this.elapsedSec,
        remainingSec: Math.max(0, r.durationSec - this.elapsedSec),
        reactionProgress: this.reactionProgress,
        temperature: this.temperature,
        targetTemp: this.targetTemp,
        stirRate: this.stirRate,
        pressure: this.pressure,
        purity: this.purity,
        theoreticalGrams: r.theoreticalGrams,
        actualGrams,
        percentYield,
        sideReactionLossG: this.sideReactionLossG,
        spillLossG: this.spillLossG,
        filtrationLossG,
        boiloverLossG: this.boiloverLossG,
        tempInDanger: this.temperature >= r.tempDanger,
        pressureInDanger: this.pressure >= r.pressureDanger,
        overheated: this.overheated,
        coolingCooldown: this.coolingCooldown,
        coolingActiveTimer: this.coolingActiveTimer,
        autoValvePulse: this.autoValvePulse,
        thermalSpikeTimer: this.thermalSpikeTimer,
        purificationStages: this.stages.map((s) => ({ ...s })),
        finished: this.finished,
        grantEarned: this.grantEarned,
        statusMessage: this.statusMessage
      };
    }
  };

  // src/ui/AnalogGauge.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var AnalogGauge = class {
    container;
    bezel;
    gfx;
    labelText;
    valueText;
    unitText;
    config;
    radius = 64;
    currentVal;
    displayVal;
    needleVel = 0;
    dangerBlink = false;
    surgeGlow = 0;
    constructor(scene, x, y, radius, config2) {
      this.config = { ...config2 };
      this.radius = radius;
      this.currentVal = config2.min;
      this.displayVal = config2.min;
      this.container = scene.add.container(x, y);
      this.bezel = scene.add.image(0, 0, "dial_bezel");
      this.gfx = scene.add.graphics();
      this.labelText = scene.add.text(0, -radius * 0.42, config2.label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5);
      this.valueText = scene.add.text(0, radius * 0.34, "0", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5);
      this.unitText = scene.add.text(0, radius * 0.58, config2.unit, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        color: "#64748b"
      }).setOrigin(0.5);
      this.container.add([this.bezel, this.gfx, this.labelText, this.valueText, this.unitText]);
      this.resize(x, y, radius);
    }
    setConfig(config2) {
      this.config = { ...config2 };
      this.labelText.setText(config2.label);
      this.unitText.setText(config2.unit);
    }
    resize(x, y, radius) {
      this.radius = radius;
      this.container.setPosition(x, y);
      const scale = radius * 2 / 256;
      this.bezel.setScale(scale);
      const labelPx = Math.max(10, Math.round(radius * 0.175));
      const valPx = Math.max(12, Math.round(radius * 0.25));
      const unitPx = Math.max(9, Math.round(radius * 0.155));
      this.labelText.setFontSize(labelPx).setPosition(0, -radius * 0.36);
      this.valueText.setFontSize(valPx).setPosition(0, radius * 0.34);
      this.unitText.setFontSize(unitPx).setPosition(0, radius * 0.57);
    }
    setValue(val, dangerBlink = false) {
      this.currentVal = Math.max(this.config.min, Math.min(this.config.max, val));
      this.dangerBlink = dangerBlink;
    }
    triggerPuritySurge() {
      this.surgeGlow = 1;
      this.needleVel += 260;
    }
    update(dt, nowMs, decimals = 0) {
      const stiffness = this.surgeGlow > 0.1 ? 140 : 75;
      const damping = this.surgeGlow > 0.1 ? 14 : 13;
      const diff = this.currentVal - this.displayVal;
      const range = Math.max(1, this.config.max - this.config.min);
      this.needleVel += diff / range * stiffness * dt * range;
      this.needleVel *= Math.exp(-damping * dt);
      this.displayVal = Math.max(
        this.config.min,
        Math.min(this.config.max, this.displayVal + this.needleVel * dt)
      );
      if (Math.abs(diff) < 0.05 && Math.abs(this.needleVel) < 0.05) {
        this.displayVal = this.currentVal;
      }
      if (this.surgeGlow > 0) {
        this.surgeGlow = Math.max(0, this.surgeGlow - dt * 1.35);
      }
      this.valueText.setText(this.currentVal.toFixed(decimals));
      const r = this.radius;
      const g = this.gfx;
      g.clear();
      const startDeg = 135;
      const sweepDeg = 270;
      const valToRad = (v) => {
        const t = Math.max(0, Math.min(1, (v - this.config.min) / range));
        return import_phaser2.default.Math.DegToRad(startDeg + t * sweepDeg);
      };
      const arcR = r * 0.67;
      const arcW = Math.max(4, r * 0.085);
      g.lineStyle(arcW, 1976635, 0.9);
      g.beginPath();
      g.arc(0, 0, arcR, import_phaser2.default.Math.DegToRad(startDeg), import_phaser2.default.Math.DegToRad(startDeg + sweepDeg), false);
      g.strokePath();
      g.lineStyle(arcW, 1096065, 0.92);
      g.beginPath();
      g.arc(0, 0, arcR, valToRad(this.config.sweetMin), valToRad(this.config.sweetMax), false);
      g.strokePath();
      if (this.config.dangerAt !== void 0 && this.config.dangerAt < this.config.max) {
        g.lineStyle(arcW, 16096779, 0.9);
        g.beginPath();
        g.arc(0, 0, arcR, valToRad(this.config.dangerAt), valToRad(this.config.max), false);
        g.strokePath();
      }
      const ticks = 12;
      for (let i = 0; i <= ticks; i++) {
        const ang = import_phaser2.default.Math.DegToRad(startDeg + i / ticks * sweepDeg);
        const isMajor = i % 3 === 0;
        const inner = arcR - (isMajor ? r * 0.13 : r * 0.08);
        const outer = arcR - r * 0.02;
        g.lineStyle(isMajor ? 2 : 1, isMajor ? 13358561 : 6583435, 0.85);
        g.beginPath();
        g.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        g.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
        g.strokePath();
      }
      if (this.dangerBlink) {
        const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.016);
        g.lineStyle(Math.max(4, r * 0.09), 16096779, 0.35 + pulse * 0.65);
        g.strokeCircle(0, 0, r * 0.86);
        this.valueText.setColor(pulse > 0.5 ? "#fbbf24" : "#fef3c7");
      } else if (this.surgeGlow > 0.02) {
        g.lineStyle(Math.max(5, r * 0.11), 3462041, this.surgeGlow * 0.9);
        g.strokeCircle(0, 0, r * 0.86);
        this.valueText.setColor("#6ee7b7");
      } else {
        const inSweet = this.currentVal >= this.config.sweetMin && this.currentVal <= this.config.sweetMax;
        this.valueText.setColor(inSweet ? "#34d399" : "#f8fafc");
      }
      const needleAng = valToRad(this.displayVal);
      const needleLen = r * 0.64;
      const tailLen = r * 0.16;
      const needleColor = this.dangerBlink ? 16096779 : this.surgeGlow > 0.1 ? 3462041 : this.config.accentColor;
      g.lineStyle(Math.max(5, r * 0.09), needleColor, 0.35);
      g.beginPath();
      g.moveTo(-Math.cos(needleAng) * tailLen, -Math.sin(needleAng) * tailLen);
      g.lineTo(Math.cos(needleAng) * needleLen, Math.sin(needleAng) * needleLen);
      g.strokePath();
      g.lineStyle(Math.max(2.5, r * 0.042), 16777215, 0.96);
      g.beginPath();
      g.moveTo(-Math.cos(needleAng) * tailLen, -Math.sin(needleAng) * tailLen);
      g.lineTo(Math.cos(needleAng) * needleLen, Math.sin(needleAng) * needleLen);
      g.strokePath();
      g.fillStyle(988970, 1);
      g.fillCircle(0, 0, Math.max(5, r * 0.1));
      g.lineStyle(2, needleColor, 0.95);
      g.strokeCircle(0, 0, Math.max(5, r * 0.1));
    }
  };

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser3.default.Scene {
    saveData = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    audio;
    sim;
    screen = "title";
    paused = false;
    shopOpen = false;
    currentRecipeId = "aspirin_warmup";
    isTouchDevice = false;
    // Visual layers
    bgImage;
    panelGfx;
    liquidGfx;
    fxGfx;
    reactorLeftImg;
    reactorRightImg;
    autoValveImg;
    reactorLeftLabel;
    reactorRightLabel;
    autoValveLabel;
    // 4 Analog Dial Gauges (twin top + twin bottom)
    tempGauge;
    pressureGauge;
    yieldGauge;
    purityGauge;
    // Top telemetry texts & buttons
    recipeTitleText;
    recipeFormulaText;
    yieldMainText;
    yieldFormulaText;
    timerText;
    grantsText;
    shopBtn;
    shopBtnBg;
    shopBtnLabel;
    muteBtn;
    muteBtnBg;
    muteBtnLabel;
    // Bottom status bar
    statusText;
    lossText;
    // Right control panel elements
    controlsGfx;
    tempSliderLabel;
    tempSliderVal;
    stirSliderLabel;
    stirSliderVal;
    purifHeaderText;
    stageBtns = [];
    coolingBtnContainer;
    coolingBtnImg;
    coolingRingGfx;
    coolingTitleText;
    coolingSubText;
    // Sliders hitboxes
    tempSliderRect = { x: 0, y: 0, w: 200, h: 36 };
    stirSliderRect = { x: 0, y: 0, w: 200, h: 36 };
    activeSlider = null;
    // Reactor screen bounds for liquid/bubble rendering
    leftTube = { x: 0, y: 0, w: 60, h: 200 };
    rightTube = { x: 0, y: 0, w: 60, h: 200 };
    // Overlays
    titleOverlay;
    summaryOverlay;
    shopOverlay;
    // Particles & ambient animation
    bubblesLeft = [];
    bubblesRight = [];
    splashes = [];
    notices = [];
    shakeTimer = 0;
    // Input keys
    keys;
    prevGamepadButtons = [];
    constructor() {
      super({ key: "LabScene" });
    }
    init(data) {
      this.saveData = data?.saveData ? structuredClone(data.saveData) : structuredClone(DEFAULT_SAVE);
      this.screen = "title";
      this.paused = false;
      this.shopOpen = false;
      this.activeSlider = null;
      this.currentRecipeId = "aspirin_warmup";
      this.stageBtns = [];
      this.splashes = [];
      this.notices = [];
      this.shakeTimer = 0;
      this.prevGamepadButtons = [];
      this.isTouchDevice = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);
    }
    create() {
      this.audio = new LabAudio(this, this.saveData.muted);
      this.sim = new ProcessSim(getRecipeById(this.currentRecipeId), this.saveData.upgrades);
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.bubblesLeft = Array.from({ length: 18 }, () => ({
        x: 0.12 + Math.random() * 0.76,
        y: Math.random(),
        r: 2 + Math.random() * 3.5,
        speed: 0.25 + Math.random() * 0.45
      }));
      this.bubblesRight = Array.from({ length: 12 }, () => ({
        x: 0.15 + Math.random() * 0.7,
        y: Math.random(),
        r: 1.8 + Math.random() * 2.8,
        speed: 0.18 + Math.random() * 0.3
      }));
      this.bgImage = this.add.image(0, 0, "lab_console_bg").setOrigin(0.5);
      this.panelGfx = this.add.graphics();
      this.liquidGfx = this.add.graphics();
      this.reactorLeftImg = this.add.image(0, 0, "reactor_column").setOrigin(0.5);
      this.reactorRightImg = this.add.image(0, 0, "reactor_column").setOrigin(0.5);
      this.autoValveImg = this.add.image(0, 0, "valve_wheel").setOrigin(0.5);
      this.reactorLeftLabel = this.add.text(0, 0, "SYNTHESIS REACTOR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5);
      this.reactorRightLabel = this.add.text(0, 0, "PRODUCT COLLECTOR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5);
      this.autoValveLabel = this.add.text(0, 0, "VALVE OFF", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "9px",
        fontStyle: "bold",
        color: "#94a3b8",
        backgroundColor: "#07101ddd",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5);
      this.fxGfx = this.add.graphics();
      const r = this.sim.getRecipe();
      this.tempGauge = new AnalogGauge(this, 0, 0, 64, {
        label: "TEMP",
        unit: "\xB0C",
        min: r.tempMin,
        max: r.tempMax,
        sweetMin: r.tempSweetMin,
        sweetMax: r.tempSweetMax,
        dangerAt: r.tempDanger,
        accentColor: 3718648
      });
      this.pressureGauge = new AnalogGauge(this, 0, 0, 64, {
        label: "PRESSURE",
        unit: "bar",
        min: 0,
        max: r.pressureMax,
        sweetMin: 15,
        sweetMax: r.pressureDanger - 12,
        dangerAt: r.pressureDanger,
        accentColor: 16020150
      });
      this.yieldGauge = new AnalogGauge(this, 0, 0, 64, {
        label: "YIELD",
        unit: "%",
        min: 0,
        max: 100,
        sweetMin: 90,
        sweetMax: 100,
        accentColor: 2282478
      });
      this.purityGauge = new AnalogGauge(this, 0, 0, 64, {
        label: "PURITY",
        unit: "%",
        min: 0,
        max: 100,
        sweetMin: 85,
        sweetMax: 100,
        accentColor: 3462041
      });
      this.recipeTitleText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0, 0.5);
      this.recipeFormulaText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#38bdf8"
      }).setOrigin(0, 0.5);
      this.yieldMainText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5, 0.5);
      this.yieldFormulaText = this.add.text(0, 0, "Percent Yield = (Actual / Theoretical) x 100%", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5);
      this.timerText = this.add.text(0, 0, "60.0s", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 0.5);
      this.grantsText = this.add.text(0, 0, "$0", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(1, 0.5);
      this.shopBtnBg = this.add.graphics();
      this.shopBtnLabel = this.add.text(0, 0, "LAB SHOP", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0.5);
      this.shopBtn = this.add.container(0, 0, [this.shopBtnBg, this.shopBtnLabel]);
      this.shopBtn.setInteractive(new import_phaser3.default.Geom.Rectangle(-48, -18, 96, 36), import_phaser3.default.Geom.Rectangle.Contains);
      this.shopBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("sfx_valve_open", 0.45);
        this.openShop();
      });
      this.muteBtnBg = this.add.graphics();
      this.muteBtnLabel = this.add.text(0, 0, this.saveData.muted ? "MUTED" : "AUDIO", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#cbd5e1"
      }).setOrigin(0.5);
      this.muteBtn = this.add.container(0, 0, [this.muteBtnBg, this.muteBtnLabel]);
      this.muteBtn.setInteractive(new import_phaser3.default.Geom.Rectangle(-34, -18, 68, 36), import_phaser3.default.Geom.Rectangle.Contains);
      this.muteBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const m = this.audio.toggleMute();
        this.saveData.muted = m;
        this.muteBtnLabel.setText(m ? "MUTED" : "AUDIO");
        persistSaveData(this.saveData);
      });
      this.statusText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0, 0.5);
      this.lossText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#fda4af"
      }).setOrigin(1, 0.5);
      this.controlsGfx = this.add.graphics();
      this.tempSliderLabel = this.add.text(0, 0, "REACTION TEMP", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#cbd5e1"
      }).setOrigin(0, 0.5);
      this.tempSliderVal = this.add.text(0, 0, "72\xB0C", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(1, 0.5);
      this.stirSliderLabel = this.add.text(0, 0, "STIR RATE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#cbd5e1"
      }).setOrigin(0, 0.5);
      this.stirSliderVal = this.add.text(0, 0, "420 RPM", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(1, 0.5);
      this.purifHeaderText = this.add.text(0, 0, "PURIFICATION STAGES (KEYS 1 / 2 / 3)", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0, 0.5);
      for (let i = 0; i < 3; i++) {
        const stageId = i;
        const bg = this.add.graphics();
        const label = this.add.text(0, -6, ["1. FILTER", "2. WASH", "3. DRY"][i], {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#f8fafc"
        }).setOrigin(0.5);
        const sub = this.add.text(0, 10, "WAIT", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "10px",
          color: "#94a3b8"
        }).setOrigin(0.5);
        const container = this.add.container(0, 0, [bg, label, sub]);
        const rect = { x: 0, y: 0, w: 80, h: 48 };
        container.setInteractive(new import_phaser3.default.Geom.Rectangle(-40, -24, 80, 48), import_phaser3.default.Geom.Rectangle.Contains);
        container.on("pointerdown", () => {
          if (this.screen !== "playing" || this.shopOpen) return;
          this.audio.unlockAndStartBgm();
          this.triggerStage(stageId);
        });
        this.stageBtns.push({ container, bg, label, sub, rect });
      }
      this.coolingRingGfx = this.add.graphics();
      this.coolingBtnImg = this.add.image(0, 0, "cooling_coil_btn").setOrigin(0.5);
      this.coolingTitleText = this.add.text(0, 0, "BACKUP COOLING COILS", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0, 0.5);
      this.coolingSubText = this.add.text(0, 0, "READY  [SPACE / C]", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#38bdf8"
      }).setOrigin(0, 0.5);
      this.coolingBtnContainer = this.add.container(0, 0, [
        this.coolingRingGfx,
        this.coolingBtnImg,
        this.coolingTitleText,
        this.coolingSubText
      ]);
      this.coolingBtnContainer.setInteractive(
        new import_phaser3.default.Geom.Rectangle(-140, -34, 280, 68),
        import_phaser3.default.Geom.Rectangle.Contains
      );
      this.coolingBtnContainer.on("pointerdown", () => {
        if (this.screen !== "playing" || this.shopOpen) return;
        this.audio.unlockAndStartBgm();
        this.triggerCooling();
      });
      this.titleOverlay = this.add.container(0, 0).setDepth(30);
      this.summaryOverlay = this.add.container(0, 0).setDepth(40).setVisible(false);
      this.shopOverlay = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.shopOpen) return;
        this.audio.unlockAndStartBgm();
        if (this.hitRect(pointer.x, pointer.y, this.tempSliderRect, 14)) {
          this.activeSlider = "temp";
          this.applySliderPointer(pointer.x);
        } else if (this.hitRect(pointer.x, pointer.y, this.stirSliderRect, 14)) {
          this.activeSlider = "stir";
          this.applySliderPointer(pointer.x);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.activeSlider && pointer.isDown && this.screen === "playing" && !this.shopOpen) {
          this.applySliderPointer(pointer.x);
        }
      });
      this.input.on("pointerup", () => {
        this.activeSlider = null;
      });
      const kb = this.input.keyboard;
      this.keys = {
        up: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.UP),
        down: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.DOWN),
        left: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.RIGHT),
        w: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W),
        s: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S),
        a: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D),
        space: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE),
        c: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.C),
        one: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.ONE),
        two: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.TWO),
        three: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.THREE),
        m: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.M),
        enter: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.ENTER)
      };
      kb.on("keydown-SPACE", () => {
        if (this.screen === "title") {
          this.startRecipe("aspirin_warmup");
        } else if (this.screen === "playing" && !this.shopOpen) {
          this.triggerCooling();
        }
      });
      kb.on("keydown-C", () => {
        if (this.screen === "playing" && !this.shopOpen) this.triggerCooling();
      });
      kb.on("keydown-ENTER", () => {
        if (this.screen === "title") {
          this.startRecipe("aspirin_warmup");
        } else if (this.screen === "gameover" && !this.shopOpen) {
          this.startRecipe(this.currentRecipeId);
        }
      });
      kb.on("keydown-ONE", () => {
        if (this.screen === "playing" && !this.shopOpen) this.triggerStage(0);
      });
      kb.on("keydown-TWO", () => {
        if (this.screen === "playing" && !this.shopOpen) this.triggerStage(1);
      });
      kb.on("keydown-THREE", () => {
        if (this.screen === "playing" && !this.shopOpen) this.triggerStage(2);
      });
      kb.on("keydown-M", () => {
        const m = this.audio.toggleMute();
        this.saveData.muted = m;
        this.muteBtnLabel.setText(m ? "MUTED" : "AUDIO");
        persistSaveData(this.saveData);
      });
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.audio.destroy();
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.syncGaugeConfigs();
      this.buildTitleOverlay();
      this.layout(this.scale.width, this.scale.height);
      this.exposeWindowGameHandle();
    }
    exposeWindowGameHandle() {
      const self = this;
      window.game = {
        get state() {
          const snap = self.sim.getSnapshot();
          return {
            screen: self.screen,
            score: Math.round(snap.percentYield * 10),
            lives: snap.overheated ? 0 : 1,
            percentYield: Number(snap.percentYield.toFixed(1)),
            actualGrams: Number(snap.actualGrams.toFixed(1)),
            theoreticalGrams: snap.theoreticalGrams,
            grants: self.saveData.grants,
            recipeId: self.currentRecipeId,
            overheated: snap.overheated,
            remainingSec: Number(snap.remainingSec.toFixed(1)),
            player: {
              targetTemp: Math.round(snap.targetTemp),
              stirRate: Math.round(snap.stirRate),
              autoValveLevel: self.saveData.upgrades.autoValve
            }
          };
        },
        sim(seconds) {
          if (self.screen !== "playing") {
            self.startRecipe(self.currentRecipeId);
          }
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            const evs = self.sim.step(dt);
            self.handleSimEvents(evs);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        }
      };
    }
    syncGaugeConfigs() {
      const r = this.sim.getRecipe();
      this.tempGauge.setConfig({
        label: "TEMP",
        unit: "\xB0C",
        min: r.tempMin,
        max: r.tempMax,
        sweetMin: r.tempSweetMin,
        sweetMax: r.tempSweetMax,
        dangerAt: r.tempDanger,
        accentColor: 3718648
      });
      this.pressureGauge.setConfig({
        label: "PRESSURE",
        unit: "bar",
        min: 0,
        max: r.pressureMax,
        sweetMin: 15,
        sweetMax: r.pressureDanger - 12,
        dangerAt: r.pressureDanger,
        accentColor: 16020150
      });
      this.recipeTitleText.setText(r.name.toUpperCase());
      this.recipeFormulaText.setText(r.formula);
    }
    startRecipe(recipeId) {
      this.audio.unlockAndStartBgm();
      this.audio.play("sfx_valve_open", 0.55);
      this.currentRecipeId = recipeId;
      this.sim.reset(getRecipeById(recipeId), this.saveData.upgrades);
      this.syncGaugeConfigs();
      this.screen = "playing";
      this.shopOpen = false;
      this.titleOverlay.setVisible(false);
      this.summaryOverlay.setVisible(false);
      this.shopOverlay.setVisible(false);
      this.splashes = [];
    }
    triggerCooling() {
      const ev = this.sim.triggerCoolingCoils();
      if (ev) {
        this.audio.play("sfx_cooling_hiss", 0.72);
        this.spawnNotice("CRYO COOLING ACTIVE", "#38bdf8");
        this.tweens.add({
          targets: this.coolingBtnImg,
          scaleX: this.coolingBtnImg.scaleX * 0.86,
          scaleY: this.coolingBtnImg.scaleY * 0.86,
          duration: 90,
          yoyo: true
        });
      }
    }
    triggerStage(stageId) {
      const snap = this.sim.getSnapshot();
      const st = snap.purificationStages[stageId];
      if (!st || st.completed || st.active) return;
      if (stageId > 0 && !snap.purificationStages[stageId - 1].completed) {
        this.spawnNotice("COMPLETE PREVIOUS STAGE", "#fbbf24");
        return;
      }
      this.sim.triggerPurificationStage(stageId);
      this.audio.play("sfx_valve_open", 0.6);
    }
    handleSimEvents(events) {
      const now = this.time.now;
      for (const ev of events) {
        if (ev.type === "purity_surge") {
          this.purityGauge.triggerPuritySurge();
          this.audio.playPuritySurgeClicks();
          this.spawnNotice(ev.message, "#34d399");
        } else if (ev.type === "spill") {
          this.audio.playSpillIfDue(now);
          this.spawnSplashParticles(6);
        } else if (ev.type === "side_reaction") {
          this.spawnNotice("SIDE REACTION \u2014 LOWER TEMP", "#fbbf24");
        } else if (ev.type === "thermal_spike") {
          this.audio.playWarningBeepIfDue(now, true);
          this.spawnNotice("THERMAL SPIKE! HIT COOLING!", "#f59e0b");
          this.shakeTimer = 0.25;
        } else if (ev.type === "auto_valve_trigger") {
          this.audio.play("sfx_valve_open", 0.35, 1.25);
          this.spawnNotice(ev.message, "#34d399");
        } else if (ev.type === "boilover") {
          this.audio.play("sfx_boilover", 0.78);
          this.shakeTimer = 0.55;
          this.spawnSplashParticles(18);
          this.spawnNotice(ev.message, "#f43f5e");
        } else if (ev.type === "batch_complete") {
          this.onBatchComplete();
        }
      }
    }
    onBatchComplete() {
      const snap = this.sim.getSnapshot();
      this.screen = "gameover";
      const prevBest = this.saveData.bestYields[snap.recipeId] ?? 0;
      if (snap.percentYield > prevBest) {
        this.saveData.bestYields[snap.recipeId] = Number(snap.percentYield.toFixed(1));
      }
      if (snap.grantEarned > 0) {
        this.saveData.grants += snap.grantEarned;
        if (!this.saveData.completedRecipes.includes(snap.recipeId)) {
          this.saveData.completedRecipes.push(snap.recipeId);
        }
        this.audio.play("sfx_grant_chime", 0.8);
      } else {
        this.audio.play("sfx_valve_open", 0.5, 0.8);
      }
      persistSaveData(this.saveData);
      this.buildSummaryOverlay(snap);
      this.summaryOverlay.setVisible(true);
    }
    spawnSplashParticles(count) {
      const cx = this.leftTube.x + this.leftTube.w * 0.5;
      const cy = this.leftTube.y + this.leftTube.h * 0.14;
      for (let i = 0; i < count; i++) {
        this.splashes.push({
          x: cx + (Math.random() - 0.5) * this.leftTube.w * 0.7,
          y: cy,
          vx: (Math.random() - 0.5) * 140,
          vy: -70 - Math.random() * 110,
          life: 0.75 + Math.random() * 0.4,
          color: 3718648
        });
      }
    }
    spawnNotice(msg, color) {
      const w = this.scale.width;
      const h = this.scale.height;
      const t = this.add.text(w * 0.5, h * 0.18, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: w < 900 ? "13px" : "16px",
        fontStyle: "bold",
        color,
        backgroundColor: "#09111cee",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setDepth(25);
      this.notices.push({ text: t, vy: -24, life: 1.8 });
    }
    hitRect(px, py, r, pad = 0) {
      return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
    }
    applySliderPointer(px) {
      const r = this.sim.getRecipe();
      const now = this.time.now;
      if (this.activeSlider === "temp") {
        const t = import_phaser3.default.Math.Clamp((px - this.tempSliderRect.x) / Math.max(1, this.tempSliderRect.w), 0, 1);
        this.sim.setTargetTemp(r.tempMin + t * (r.tempMax - r.tempMin));
        this.audio.playDialTick(now);
      } else if (this.activeSlider === "stir") {
        const t = import_phaser3.default.Math.Clamp((px - this.stirSliderRect.x) / Math.max(1, this.stirSliderRect.w), 0, 1);
        this.sim.setStirRate(r.stirMin + t * (r.stirMax - r.stirMin));
        this.audio.playDialTick(now);
      }
    }
    pollInputs(dt) {
      if (this.screen !== "playing" || this.shopOpen) return;
      const snap = this.sim.getSnapshot();
      const r = this.sim.getRecipe();
      let tempDir = 0;
      if (this.keys.up.isDown || this.keys.w.isDown) tempDir += 1;
      if (this.keys.down.isDown || this.keys.s.isDown) tempDir -= 1;
      let stirDir = 0;
      if (this.keys.right.isDown || this.keys.d.isDown) stirDir += 1;
      if (this.keys.left.isDown || this.keys.a.isDown) stirDir -= 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const ly = pad.axes[1] ?? 0;
        const lx = pad.axes[0] ?? 0;
        if (Math.abs(ly) > 0.2) tempDir -= ly;
        if (Math.abs(lx) > 0.2) stirDir += lx;
        const btns = pad.buttons.map((b) => Boolean(b?.pressed));
        const justPressed = (idx) => Boolean(btns[idx] && !this.prevGamepadButtons[idx]);
        if (justPressed(0)) this.triggerStage(0);
        if (justPressed(2)) this.triggerStage(1);
        if (justPressed(3)) this.triggerStage(2);
        if (justPressed(1) || justPressed(5)) this.triggerCooling();
        this.prevGamepadButtons = btns;
      }
      if (tempDir !== 0) {
        this.sim.setTargetTemp(snap.targetTemp + tempDir * (r.tempMax - r.tempMin) * 0.42 * dt);
      }
      if (stirDir !== 0) {
        this.sim.setStirRate(snap.stirRate + stirDir * (r.stirMax - r.stirMin) * 0.48 * dt);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      const now = this.time.now;
      if (!this.paused && this.screen === "playing" && !this.shopOpen) {
        this.pollInputs(dt);
        const events = this.sim.step(dt);
        this.handleSimEvents(events);
      }
      const snap = this.sim.getSnapshot();
      if (this.screen === "playing" && !this.shopOpen && (snap.tempInDanger || snap.pressureInDanger)) {
        this.audio.playWarningBeepIfDue(now, snap.pressure >= this.sim.getRecipe().pressureMax - 12);
      }
      this.tempGauge.setValue(snap.temperature, snap.tempInDanger);
      this.pressureGauge.setValue(snap.pressure, snap.pressureInDanger);
      this.yieldGauge.setValue(snap.percentYield, false);
      this.purityGauge.setValue(snap.purity, false);
      this.tempGauge.update(dt, now, 0);
      this.pressureGauge.update(dt, now, 0);
      this.yieldGauge.update(dt, now, 1);
      this.purityGauge.update(dt, now, 0);
      this.yieldMainText.setText(
        `ACTUAL ${snap.actualGrams.toFixed(1)}g / THEOR ${snap.theoreticalGrams.toFixed(1)}g  |  YIELD ${snap.percentYield.toFixed(1)}%`
      );
      this.yieldMainText.setColor(snap.percentYield >= 90 ? "#34d399" : snap.percentYield >= 75 ? "#38bdf8" : "#f8fafc");
      this.timerText.setText(`${snap.remainingSec.toFixed(1)}s`);
      this.timerText.setColor(snap.remainingSec <= 10 ? "#fbbf24" : "#f8fafc");
      this.grantsText.setText(
        this.scale.width < 900 ? `$${this.saveData.grants}` : `GRANTS $${this.saveData.grants}`
      );
      this.statusText.setText(snap.statusMessage);
      this.statusText.setColor(
        snap.tempInDanger || snap.pressureInDanger ? "#fbbf24" : "#e2e8f0"
      );
      this.lossText.setText(
        `Side -${snap.sideReactionLossG.toFixed(1)}g | Spill -${snap.spillLossG.toFixed(1)}g | Filter -${snap.filtrationLossG.toFixed(1)}g`
      );
      if (this.saveData.upgrades.autoValve > 0) {
        this.autoValveImg.setAlpha(1);
        this.autoValveImg.rotation += dt * (snap.autoValvePulse > 0 ? 5.5 : 0.7);
        this.autoValveLabel.setText(`AUTO LV.${this.saveData.upgrades.autoValve}`);
        this.autoValveLabel.setColor(snap.autoValvePulse > 0 ? "#6ee7b7" : "#34d399");
      } else {
        this.autoValveImg.setAlpha(0.42);
        this.autoValveLabel.setText("VALVE OFF");
        this.autoValveLabel.setColor("#94a3b8");
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const mag = this.shakeTimer * 7;
        this.cameras.main.setScroll((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      } else {
        this.cameras.main.setScroll(0, 0);
      }
      for (let i = this.notices.length - 1; i >= 0; i--) {
        const n = this.notices[i];
        n.life -= dt;
        n.text.y += n.vy * dt;
        n.text.setAlpha(import_phaser3.default.Math.Clamp(n.life / 0.5, 0, 1));
        if (n.life <= 0) {
          n.text.destroy();
          this.notices.splice(i, 1);
        }
      }
      this.renderReactors(snap, dt, now);
      this.renderControls(snap, now);
    }
    renderReactors(snap, dt, now) {
      const r = this.sim.getRecipe();
      const g = this.liquidGfx;
      const fx = this.fxGfx;
      g.clear();
      fx.clear();
      const pipeY1 = this.leftTube.y + this.leftTube.h * 0.25;
      const pipeY2 = this.leftTube.y + this.leftTube.h * 0.72;
      const x1 = this.leftTube.x + this.leftTube.w + 4;
      const x2 = this.rightTube.x - 4;
      g.lineStyle(8, 1976635, 1);
      g.beginPath();
      g.moveTo(x1, pipeY1);
      g.lineTo(x2, pipeY1);
      g.moveTo(x1, pipeY2);
      g.lineTo(x2, pipeY2);
      g.strokePath();
      g.lineStyle(2, 3718648, 0.55);
      g.beginPath();
      g.moveTo(x1, pipeY1);
      g.lineTo(x2, pipeY1);
      g.moveTo(x1, pipeY2);
      g.lineTo(x2, pipeY2);
      g.strokePath();
      if (snap.reactionProgress > 0.01) {
        const pulseT = now * 8e-4 % 1;
        const px = x1 + (x2 - x1) * pulseT;
        g.fillStyle(3462041, 0.9);
        g.fillCircle(px, pipeY2, 4);
      }
      let leftColor = r.liquidColorHex;
      if (snap.tempInDanger || snap.pressureInDanger) {
        leftColor = 16096779;
      } else if (snap.temperature > r.tempSweetMax + 3) {
        leftColor = 11032055;
      } else if (snap.temperature >= r.tempSweetMin && snap.temperature <= r.tempSweetMax && snap.stirRate >= r.stirSweetMin && snap.stirRate <= r.stirSweetMax) {
        leftColor = 1096065;
      }
      const leftFill = import_phaser3.default.Math.Clamp(0.84 - snap.reactionProgress * 0.34, 0.35, 0.88);
      this.drawColumnLiquid(fx, this.leftTube, leftFill, leftColor, this.bubblesLeft, dt, snap.stirRate / 450, now);
      const rightFill = import_phaser3.default.Math.Clamp(0.08 + snap.percentYield / 100 * 0.84, 0.08, 0.94);
      const rightColor = snap.purity >= 80 ? 3462041 : 2282478;
      this.drawColumnLiquid(fx, this.rightTube, rightFill, rightColor, this.bubblesRight, dt, 0.55, now);
      if (snap.coolingActiveTimer > 0) {
        const a = Math.min(1, snap.coolingActiveTimer / 0.8);
        fx.lineStyle(5, 3718648, a * 0.8);
        fx.strokeRoundedRect(
          this.leftTube.x - 10,
          this.leftTube.y - 8,
          this.leftTube.w + 20,
          this.leftTube.h + 16,
          12
        );
      }
      if (snap.autoValvePulse > 0) {
        fx.lineStyle(3, 3462041, snap.autoValvePulse);
        fx.strokeCircle(this.autoValveImg.x, this.autoValveImg.y, this.autoValveImg.displayWidth * 0.58);
      }
      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const p = this.splashes[i];
        p.life -= dt;
        p.vy += 320 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) {
          this.splashes.splice(i, 1);
        } else {
          fx.fillStyle(p.color, Math.min(1, p.life * 1.4));
          fx.fillCircle(p.x, p.y, 3.2);
        }
      }
    }
    drawColumnLiquid(g, tube, fillFrac, color, bubbles, dt, agitation, now) {
      const liqH = tube.h * fillFrac;
      const liqTop = tube.y + tube.h - liqH;
      g.fillStyle(color, 0.58);
      g.fillRoundedRect(tube.x, liqTop, tube.w, liqH, { tl: 4, tr: 4, bl: 8, br: 8 });
      const wave = Math.sin(now * 6e-3 * Math.max(0.6, agitation)) * 2.5;
      g.fillStyle(16777215, 0.35);
      g.fillEllipse(tube.x + tube.w * 0.5, liqTop + 2 + wave * 0.4, tube.w * 0.92, 6);
      g.fillStyle(16777215, 0.22);
      g.fillRect(tube.x + tube.w * 0.14, tube.y + 6, Math.max(3, tube.w * 0.1), tube.h - 12);
      for (const b of bubbles) {
        b.y -= b.speed * Math.max(0.4, agitation) * dt;
        if (b.y < 0.04) {
          b.y = 0.96;
          b.x = 0.14 + Math.random() * 0.72;
        }
        const bx = tube.x + b.x * tube.w;
        const by = liqTop + b.y * liqH;
        if (by > liqTop + 4 && by < tube.y + tube.h - 4) {
          g.fillStyle(16777215, 0.55);
          g.fillCircle(bx, by, b.r);
        }
      }
    }
    renderControls(snap, now) {
      const r = this.sim.getRecipe();
      const g = this.controlsGfx;
      g.clear();
      this.tempSliderVal.setText(`${Math.round(snap.targetTemp)}\xB0C`);
      const tempInSweet = snap.targetTemp >= r.tempSweetMin && snap.targetTemp <= r.tempSweetMax;
      this.tempSliderVal.setColor(
        snap.targetTemp >= r.tempDanger ? "#fbbf24" : tempInSweet ? "#34d399" : "#38bdf8"
      );
      this.drawSlider(
        g,
        this.tempSliderRect,
        r.tempMin,
        r.tempMax,
        snap.targetTemp,
        r.tempSweetMin,
        r.tempSweetMax,
        r.tempDanger
      );
      this.stirSliderVal.setText(`${Math.round(snap.stirRate)} RPM`);
      const stirInSweet = snap.stirRate >= r.stirSweetMin && snap.stirRate <= r.stirSweetMax;
      this.stirSliderVal.setColor(
        snap.stirRate > r.stirSweetMax ? "#f43f5e" : stirInSweet ? "#34d399" : "#38bdf8"
      );
      this.drawSlider(
        g,
        this.stirSliderRect,
        r.stirMin,
        r.stirMax,
        snap.stirRate,
        r.stirSweetMin,
        r.stirSweetMax,
        r.stirSweetMax + 1
      );
      for (let i = 0; i < 3; i++) {
        const btn = this.stageBtns[i];
        const st = snap.purificationStages[i];
        const prevDone = i === 0 || snap.purificationStages[i - 1].completed;
        const ready = prevDone && !st.completed && !st.active && snap.reactionProgress >= st.unlockProgress;
        const bw = btn.rect.w;
        const bh = btn.rect.h;
        btn.bg.clear();
        let borderCol = 3359061;
        let fillCol = 988970;
        if (st.completed) {
          borderCol = 1096065;
          fillCol = 413243;
          btn.sub.setText("DONE \u2713").setColor("#6ee7b7");
        } else if (st.active) {
          borderCol = 3718648;
          fillCol = 805486;
          btn.sub.setText(`${Math.round(st.progress * 100)}%`).setColor("#7dd3fc");
        } else if (ready) {
          const pulse = 0.55 + 0.45 * Math.sin(now * 0.01);
          borderCol = 3462041;
          fillCol = 417606;
          btn.bg.lineStyle(3, 3462041, pulse);
          btn.sub.setText("READY!").setColor("#6ee7b7");
        } else if (prevDone) {
          btn.sub.setText(`${Math.round(st.unlockProgress * 100)}% RXN`).setColor("#94a3b8");
        } else {
          btn.sub.setText("LOCKED").setColor("#475569");
        }
        btn.bg.fillStyle(fillCol, 0.92);
        btn.bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
        btn.bg.lineStyle(2, borderCol, 0.95);
        btn.bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
        if (st.active) {
          btn.bg.fillStyle(3718648, 0.4);
          btn.bg.fillRoundedRect(-bw / 2 + 2, bh / 2 - 7, (bw - 4) * st.progress, 5, 2);
        }
      }
      this.coolingRingGfx.clear();
      const imgR = this.coolingBtnImg.displayWidth * 0.5;
      if (snap.coolingCooldown > 0) {
        this.coolingSubText.setText(`RECHARGE ${snap.coolingCooldown.toFixed(1)}s`).setColor("#94a3b8");
        this.coolingBtnImg.setAlpha(0.55);
        const frac = 1 - snap.coolingCooldown / Math.max(3, 5.5 - this.saveData.upgrades.condenser * 1.1);
        this.coolingRingGfx.lineStyle(4, 3718648, 0.85);
        this.coolingRingGfx.beginPath();
        this.coolingRingGfx.arc(
          this.coolingBtnImg.x,
          this.coolingBtnImg.y,
          imgR + 4,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * frac,
          false
        );
        this.coolingRingGfx.strokePath();
      } else {
        this.coolingBtnImg.setAlpha(1);
        const urgent = snap.tempInDanger || snap.pressureInDanger || snap.thermalSpikeTimer > 0;
        this.coolingSubText.setText(urgent ? "SLAM NOW! [SPACE]" : this.isTouchDevice ? "TAP TO COOL" : "READY [SPACE / C]").setColor(urgent ? "#fbbf24" : "#38bdf8");
        if (urgent) {
          const pulse = 0.4 + 0.6 * Math.sin(now * 0.015);
          this.coolingRingGfx.lineStyle(4, 16096779, pulse);
          this.coolingRingGfx.strokeCircle(this.coolingBtnImg.x, this.coolingBtnImg.y, imgR + 5);
        }
      }
    }
    drawSlider(g, rect, min, max, val, sweetMin, sweetMax, dangerAt) {
      const trackH = 10;
      const cy = rect.y + rect.h * 0.5;
      const range = Math.max(1, max - min);
      const toX = (v) => rect.x + import_phaser3.default.Math.Clamp((v - min) / range, 0, 1) * rect.w;
      g.fillStyle(988970, 0.95);
      g.fillRoundedRect(rect.x, cy - trackH / 2, rect.w, trackH, 5);
      g.lineStyle(1, 3359061, 0.9);
      g.strokeRoundedRect(rect.x, cy - trackH / 2, rect.w, trackH, 5);
      const sx1 = toX(sweetMin);
      const sx2 = toX(sweetMax);
      g.fillStyle(1096065, 0.85);
      g.fillRect(sx1, cy - trackH / 2 + 1, Math.max(4, sx2 - sx1), trackH - 2);
      if (dangerAt < max) {
        const dx1 = toX(dangerAt);
        g.fillStyle(16096779, 0.72);
        g.fillRect(dx1, cy - trackH / 2 + 1, Math.max(4, rect.x + rect.w - dx1), trackH - 2);
      }
      const tx = toX(val);
      g.fillStyle(959977, 0.3);
      g.fillCircle(tx, cy, 15);
      g.fillStyle(16317180, 1);
      g.fillCircle(tx, cy, 10);
      g.lineStyle(2.5, 3718648, 1);
      g.strokeCircle(tx, cy, 10);
    }
    buildTitleOverlay() {
      this.titleOverlay.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 900;
      const dim = this.add.graphics();
      dim.fillStyle(264465, 0.76);
      dim.fillRect(0, 0, w, h);
      const cardW = Math.min(w - 32, compact ? 520 : 600);
      const cardH = Math.min(h - 28, compact ? 275 : 340);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const card = this.add.graphics();
      card.fillStyle(726308, 0.96);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      card.lineStyle(2, 2282478, 0.85);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      const badge = this.add.text(cx, cy - cardH * 0.36, "FINE-CHEMICAL PROCESS CONTROL", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(0.5);
      const title = this.add.text(cx, cy - cardH * 0.18, "YIELD MASTERY LAB", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "30px" : "42px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5);
      const sub = this.add.text(
        cx,
        cy + cardH * 0.01,
        "Balance Temperature, Stir Rate & Purification to beat >90% Yield.\nAvoid side reactions, spills, and thermal runaways to win Grants!",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "13px" : "15px",
          color: "#cbd5e1",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const controlsHint = this.add.text(
        cx,
        cy + cardH * 0.18,
        this.isTouchDevice ? "Drag sliders \u2022 Tap 1-2-3 to purify \u2022 Tap Cooling Coils on spikes" : "Drag sliders or WASD/Arrows \u2022 Keys 1-2-3 Purify \u2022 SPACE Cooling Coils",
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? "10px" : "12px",
          color: "#94a3b8"
        }
      ).setOrigin(0.5);
      const btnW = compact ? 230 : 270;
      const btnH = compact ? 46 : 52;
      const btnY = cy + cardH * 0.34;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(1096065, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      btnBg.lineStyle(2, 7268279, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      const btnTxt = this.add.text(0, 0, "START 60s WARMUP", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "16px" : "19px",
        fontStyle: "bold",
        color: "#04120c"
      }).setOrigin(0.5);
      const startBtn = this.add.container(cx, btnY, [btnBg, btnTxt]);
      startBtn.setInteractive(new import_phaser3.default.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), import_phaser3.default.Geom.Rectangle.Contains);
      startBtn.on("pointerdown", () => this.startRecipe("aspirin_warmup"));
      this.titleOverlay.add([dim, card, badge, title, sub, controlsHint, startBtn]);
    }
    buildSummaryOverlay(snap) {
      this.summaryOverlay.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 900;
      const r = this.sim.getRecipe();
      const dim = this.add.graphics();
      dim.fillStyle(264465, 0.8);
      dim.fillRect(0, 0, w, h);
      const cardW = Math.min(w - 32, compact ? 540 : 620);
      const cardH = Math.min(h - 24, compact ? 310 : 390);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const wonGrant = snap.grantEarned > 0;
      const card = this.add.graphics();
      card.fillStyle(726308, 0.97);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      card.lineStyle(2, wonGrant ? 3462041 : 3718648, 0.9);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      const header = this.add.text(
        cx,
        cy - cardH * 0.39,
        wonGrant ? "SYNTHESIS OPTIMIZED \u2014 GRANT EARNED!" : "BATCH COMPLETE \u2014 YIELD REPORT",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "18px" : "24px",
          fontStyle: "bold",
          color: wonGrant ? "#34d399" : "#38bdf8"
        }
      ).setOrigin(0.5);
      const bigYield = this.add.text(
        cx,
        cy - cardH * 0.19,
        `${snap.percentYield.toFixed(1)}% YIELD  (${snap.actualGrams.toFixed(1)}g / ${snap.theoreticalGrams.toFixed(1)}g)`,
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? "17px" : "22px",
          fontStyle: "bold",
          color: "#f8fafc"
        }
      ).setOrigin(0.5);
      const grantLine = this.add.text(
        cx,
        cy - cardH * 0.04,
        wonGrant ? `+$${snap.grantEarned} Research Grant Awarded! (Total: $${this.saveData.grants})` : snap.overheated ? "Overheat boilover voided the Research Grant \u2014 slam Cooling Coils earlier!" : `Need >= 90.0% yield without overheating to earn $${r.grantReward} Grant.`,
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "12px" : "15px",
          fontStyle: "bold",
          color: wonGrant ? "#fbbf24" : "#fda4af",
          align: "center"
        }
      ).setOrigin(0.5);
      const breakdown = this.add.text(
        cx,
        cy + cardH * 0.13,
        `Purity: ${Math.round(snap.purity)}%   |   Side Rxn: -${snap.sideReactionLossG.toFixed(1)}g   |   Spills: -${snap.spillLossG.toFixed(1)}g   |   Filtration: -${snap.filtrationLossG.toFixed(1)}g`,
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? "10px" : "12px",
          color: "#94a3b8"
        }
      ).setOrigin(0.5);
      const btnY = cy + cardH * 0.33;
      const btnW = compact ? 150 : 175;
      const btnH = compact ? 42 : 46;
      const retryBtn = this.makeActionButton(cx - btnW * 0.62, btnY, btnW, btnH, "RUN AGAIN", 959977, "#031522", () => {
        this.startRecipe(this.currentRecipeId);
      });
      const shopBtn = this.makeActionButton(cx + btnW * 0.62, btnY, btnW, btnH, "LAB SHOP", 16096779, "#1c1203", () => {
        this.openShop();
      });
      this.summaryOverlay.add([dim, card, header, bigYield, grantLine, breakdown, retryBtn, shopBtn]);
    }
    openShop() {
      this.shopOpen = true;
      this.buildShopOverlay();
      this.shopOverlay.setVisible(true);
    }
    closeShop() {
      this.shopOpen = false;
      this.shopOverlay.setVisible(false);
    }
    buildShopOverlay() {
      this.shopOverlay.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 900;
      const dim = this.add.graphics();
      dim.fillStyle(264465, 0.84);
      dim.fillRect(0, 0, w, h);
      const cardW = Math.min(w - 24, compact ? 760 : 860);
      const cardH = Math.min(h - 20, compact ? 350 : 500);
      const left = (w - cardW) * 0.5;
      const top = (h - cardH) * 0.5;
      const card = this.add.graphics();
      card.fillStyle(726308, 0.98);
      card.fillRoundedRect(left, top, cardW, cardH, 14);
      card.lineStyle(2, 3718648, 0.85);
      card.strokeRoundedRect(left, top, cardW, cardH, 14);
      const title = this.add.text(left + 20, top + 24, "RESEARCH GRANTS & SYNTHESIS PLANT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "16px" : "22px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0, 0.5);
      const grantTxt = this.add.text(left + cardW - 110, top + 24, `GRANTS: $${this.saveData.grants}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "14px" : "17px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(1, 0.5);
      const closeBtn = this.makeActionButton(left + cardW - 52, top + 24, 80, 32, "CLOSE", 3359061, "#f8fafc", () => {
        this.closeShop();
      });
      this.shopOverlay.add([dim, card, title, grantTxt, closeBtn]);
      const colW = (cardW - 48) * 0.47;
      const upX = left + 18;
      const recX = left + colW + 30;
      const startY = top + (compact ? 54 : 68);
      const upHdr = this.add.text(upX, startY, "EQUIPMENT UPGRADES", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "12px" : "14px",
        fontStyle: "bold",
        color: "#34d399"
      });
      const recHdr = this.add.text(recX, startY, "CHEMICAL SYNTHESES", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "12px" : "14px",
        fontStyle: "bold",
        color: "#38bdf8"
      });
      this.shopOverlay.add([upHdr, recHdr]);
      const rowH = (cardH - (compact ? 84 : 110)) / 3;
      UPGRADES.forEach((up, idx) => {
        const y = startY + 24 + idx * rowH;
        const lvl = this.saveData.upgrades[up.key];
        const maxed = lvl >= up.maxLevel;
        const cost = maxed ? 0 : up.costs[lvl];
        const canBuy = !maxed && this.saveData.grants >= cost;
        const box = this.add.graphics();
        box.fillStyle(1121843, 0.95);
        box.fillRoundedRect(upX, y, colW, rowH - 8, 8);
        box.lineStyle(1, 1976635, 1);
        box.strokeRoundedRect(upX, y, colW, rowH - 8, 8);
        const nm = this.add.text(upX + 10, y + 8, `${up.name} (Lv.${lvl}/${up.maxLevel})`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "12px" : "14px",
          fontStyle: "bold",
          color: "#f8fafc"
        });
        const desc = this.add.text(upX + 10, y + (compact ? 25 : 30), up.description, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "10px" : "12px",
          color: "#94a3b8",
          wordWrap: { width: colW - 102 }
        });
        const buyLabel = maxed ? "MAXED" : `$${cost}`;
        const buyBtn = this.makeActionButton(
          upX + colW - 46,
          y + (rowH - 8) * 0.5,
          76,
          compact ? 30 : 34,
          buyLabel,
          maxed ? 1976635 : canBuy ? 1096065 : 3359061,
          maxed ? "#64748b" : canBuy ? "#04120c" : "#94a3b8",
          () => {
            if (!canBuy) return;
            this.saveData.grants -= cost;
            this.saveData.upgrades[up.key] = lvl + 1;
            persistSaveData(this.saveData);
            this.audio.play("sfx_grant_chime", 0.65);
            this.buildShopOverlay();
          }
        );
        this.shopOverlay.add([box, nm, desc, buyBtn]);
      });
      const recRowH = (cardH - (compact ? 84 : 110)) / RECIPES.length;
      RECIPES.forEach((rec, idx) => {
        const y = startY + 24 + idx * recRowH;
        const unlocked = this.saveData.unlockedRecipes.includes(rec.id);
        const canUnlock = !unlocked && this.saveData.grants >= rec.unlockCost;
        const best = this.saveData.bestYields[rec.id];
        const box = this.add.graphics();
        box.fillStyle(rec.id === this.currentRecipeId ? 797759 : 1121843, 0.95);
        box.fillRoundedRect(recX, y, colW, recRowH - 6, 8);
        box.lineStyle(1, unlocked ? 3718648 : 3359061, 0.85);
        box.strokeRoundedRect(recX, y, colW, recRowH - 6, 8);
        const nm = this.add.text(recX + 10, y + 6, `${rec.name} (${rec.theoreticalGrams}g)`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "12px" : "14px",
          fontStyle: "bold",
          color: "#f8fafc"
        });
        const meta = this.add.text(
          recX + 10,
          y + (compact ? 22 : 26),
          `${rec.tempSweetMin}-${rec.tempSweetMax}\xB0C \u2022 Grant +$${rec.grantReward}${best !== void 0 ? ` \u2022 Best ${best}%` : ""}`,
          {
            fontFamily: '"Space Mono", monospace',
            fontSize: compact ? "9px" : "11px",
            color: "#94a3b8"
          }
        );
        const actionLabel = unlocked ? "RUN" : `$${rec.unlockCost}`;
        const actionBtn = this.makeActionButton(
          recX + colW - 44,
          y + (recRowH - 6) * 0.5,
          74,
          compact ? 28 : 34,
          actionLabel,
          unlocked ? 959977 : canUnlock ? 16096779 : 3359061,
          unlocked ? "#031522" : canUnlock ? "#1c1203" : "#94a3b8",
          () => {
            if (unlocked) {
              this.startRecipe(rec.id);
            } else if (canUnlock) {
              this.saveData.grants -= rec.unlockCost;
              this.saveData.unlockedRecipes.push(rec.id);
              persistSaveData(this.saveData);
              this.audio.play("sfx_grant_chime", 0.72);
              this.startRecipe(rec.id);
            }
          }
        );
        this.shopOverlay.add([box, nm, meta, actionBtn]);
      });
    }
    makeActionButton(x, y, w, h, label, fillHex, textColor, onClick) {
      const bg = this.add.graphics();
      bg.fillStyle(fillHex, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      const txt = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: h < 34 ? "12px" : "14px",
        fontStyle: "bold",
        color: textColor
      }).setOrigin(0.5);
      const c = this.add.container(x, y, [bg, txt]);
      c.setInteractive(new import_phaser3.default.Geom.Rectangle(-w / 2, -h / 2, w, h), import_phaser3.default.Geom.Rectangle.Contains);
      c.on("pointerdown", onClick);
      return c;
    }
    layout(w, h) {
      const compact = h < 480 || w < 900;
      const padX = compact ? 10 : 16;
      const topH = import_phaser3.default.Math.Clamp(h * 0.125, 50, 72);
      const botH = import_phaser3.default.Math.Clamp(h * 0.068, 28, 38);
      const mainTop = topH + 8;
      const mainH = Math.max(180, h - topH - botH - 16);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const p = this.panelGfx;
      p.clear();
      p.fillStyle(462877, 0.9);
      p.fillRoundedRect(padX, 6, w - padX * 2, topH - 6, 10);
      p.lineStyle(1.5, 1981023, 0.9);
      p.strokeRoundedRect(padX, 6, w - padX * 2, topH - 6, 10);
      p.fillStyle(462877, 0.9);
      p.fillRoundedRect(padX, h - botH - 4, w - padX * 2, botH, 8);
      p.lineStyle(1, 1981023, 0.85);
      p.strokeRoundedRect(padX, h - botH - 4, w - padX * 2, botH, 8);
      const gap = compact ? 8 : 12;
      const usableW = w - padX * 2 - gap * 2;
      const col1W = Math.round(usableW * 0.3);
      const col2W = Math.round(usableW * 0.36);
      const col3W = usableW - col1W - col2W;
      const col1X = padX;
      const col2X = col1X + col1W + gap;
      const col3X = col2X + col2W + gap;
      const drawPanel = (x, y, pw, ph) => {
        p.fillStyle(594722, 0.84);
        p.fillRoundedRect(x, y, pw, ph, 12);
        p.lineStyle(1.5, 1981023, 0.8);
        p.strokeRoundedRect(x, y, pw, ph, 12);
      };
      drawPanel(col1X, mainTop, col1W, mainH);
      drawPanel(col2X, mainTop, col2W, mainH);
      drawPanel(col3X, mainTop, col3W, mainH);
      const hdrY = 6 + (topH - 6) * 0.5;
      this.recipeTitleText.setPosition(padX + 12, hdrY - (compact ? 8 : 10)).setFontSize(compact ? 14 : 18);
      this.recipeFormulaText.setPosition(padX + 12, hdrY + (compact ? 9 : 11)).setFontSize(compact ? 10 : 11);
      this.yieldMainText.setPosition(w * (compact ? 0.44 : 0.46), hdrY - (compact ? 7 : 9)).setFontSize(compact ? 11 : 16);
      this.yieldFormulaText.setPosition(w * (compact ? 0.44 : 0.46), hdrY + (compact ? 9 : 11)).setFontSize(compact ? 9 : 11);
      this.timerText.setPosition(w * (compact ? 0.67 : 0.72), hdrY).setFontSize(compact ? 14 : 19);
      this.grantsText.setPosition(w - padX - (compact ? 146 : 186), hdrY).setFontSize(compact ? 12 : 15);
      const shopW = compact ? 74 : 92;
      const muteW = compact ? 56 : 66;
      const btnH = compact ? 30 : 34;
      this.shopBtn.setPosition(w - padX - muteW - 10 - shopW * 0.5, hdrY);
      this.shopBtnBg.clear();
      this.shopBtnBg.fillStyle(805486, 0.95).fillRoundedRect(-shopW / 2, -btnH / 2, shopW, btnH, 7);
      this.shopBtnBg.lineStyle(1.5, 3718648, 0.9).strokeRoundedRect(-shopW / 2, -btnH / 2, shopW, btnH, 7);
      this.shopBtnLabel.setFontSize(compact ? 11 : 13);
      this.muteBtn.setPosition(w - padX - muteW * 0.5 - 4, hdrY);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(1976635, 0.95).fillRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);
      this.muteBtnBg.lineStyle(1, 4674921, 0.9).strokeRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);
      this.muteBtnLabel.setFontSize(compact ? 10 : 12);
      const botY = h - botH * 0.5 - 4;
      this.statusText.setPosition(padX + 12, botY).setFontSize(compact ? 11 : 13);
      this.lossText.setPosition(w - padX - 12, botY).setFontSize(compact ? 10 : 12);
      const colH = mainH * (compact ? 0.78 : 0.8);
      const colScale = Math.min(colH / 512, col1W * 0.36 / 128);
      const dispW = 128 * colScale;
      const dispH = 512 * colScale;
      const rxCenterY = mainTop + mainH * 0.48;
      const leftX = col1X + col1W * 0.27;
      const rightX = col1X + col1W * 0.73;
      this.reactorLeftImg.setPosition(leftX, rxCenterY).setScale(colScale);
      this.reactorRightImg.setPosition(rightX, rxCenterY).setScale(colScale);
      const innerW = dispW * 0.56;
      const innerH = dispH * 0.78;
      this.leftTube = { x: leftX - innerW * 0.5, y: rxCenterY - innerH * 0.5, w: innerW, h: innerH };
      this.rightTube = { x: rightX - innerW * 0.5, y: rxCenterY - innerH * 0.5, w: innerW, h: innerH };
      this.reactorLeftLabel.setText(compact ? "REACTOR" : "SYNTHESIS REACTOR").setPosition(leftX, mainTop + mainH - (compact ? 14 : 18)).setFontSize(compact ? 10 : 12);
      this.reactorRightLabel.setText(compact ? "COLLECTOR" : "PRODUCT COLLECTOR").setPosition(rightX, mainTop + mainH - (compact ? 14 : 18)).setFontSize(compact ? 10 : 12);
      const valveSize = Math.min(col1W * 0.22, compact ? 42 : 56);
      this.autoValveImg.setPosition(col1X + col1W * 0.5, rxCenterY - dispH * 0.04).setScale(valveSize / 256);
      this.autoValveLabel.setPosition(col1X + col1W * 0.5, rxCenterY + valveSize * 0.62).setFontSize(compact ? 9 : 10);
      const gaugeR = Math.min(col2W * 0.22, mainH * 0.22, compact ? 64 : 88);
      const gx1 = col2X + col2W * 0.27;
      const gx2 = col2X + col2W * 0.73;
      const gy1 = mainTop + mainH * 0.27;
      const gy2 = mainTop + mainH * 0.73;
      this.tempGauge.resize(gx1, gy1, gaugeR);
      this.pressureGauge.resize(gx2, gy1, gaugeR);
      this.yieldGauge.resize(gx1, gy2, gaugeR);
      this.purityGauge.resize(gx2, gy2, gaugeR);
      const ctrlPad = compact ? 12 : 18;
      const ctrlW = col3W - ctrlPad * 2;
      const ctrlX = col3X + ctrlPad;
      const tLabelY = mainTop + mainH * 0.09;
      this.tempSliderLabel.setPosition(ctrlX, tLabelY).setFontSize(compact ? 11 : 13);
      this.tempSliderVal.setPosition(ctrlX + ctrlW, tLabelY).setFontSize(compact ? 12 : 14);
      this.tempSliderRect = { x: ctrlX, y: tLabelY + (compact ? 10 : 14), w: ctrlW, h: compact ? 24 : 30 };
      const sLabelY = mainTop + mainH * 0.29;
      this.stirSliderLabel.setPosition(ctrlX, sLabelY).setFontSize(compact ? 11 : 13);
      this.stirSliderVal.setPosition(ctrlX + ctrlW, sLabelY).setFontSize(compact ? 12 : 14);
      this.stirSliderRect = { x: ctrlX, y: sLabelY + (compact ? 10 : 14), w: ctrlW, h: compact ? 24 : 30 };
      const pHeaderY = mainTop + mainH * 0.5;
      this.purifHeaderText.setPosition(ctrlX, pHeaderY).setFontSize(compact ? 10 : 12).setText(this.isTouchDevice ? "PURIFICATION STAGES (TAP IN ORDER)" : "PURIFICATION STAGES (KEYS 1 / 2 / 3)");
      const stGap = 8;
      const stW = (ctrlW - stGap * 2) / 3;
      const stH = compact ? 42 : 52;
      const stY = pHeaderY + (compact ? 30 : 38);
      for (let i = 0; i < 3; i++) {
        const sx = ctrlX + stW * 0.5 + i * (stW + stGap);
        const btn = this.stageBtns[i];
        btn.rect = { x: sx - stW * 0.5, y: stY - stH * 0.5, w: stW, h: stH };
        btn.container.setPosition(sx, stY);
        btn.container.setInteractive(new import_phaser3.default.Geom.Rectangle(-stW / 2, -stH / 2, stW, stH), import_phaser3.default.Geom.Rectangle.Contains);
        btn.label.setFontSize(compact ? 10 : 12).setPosition(0, -7);
        btn.sub.setFontSize(compact ? 9 : 10).setPosition(0, 9);
      }
      const coolY = mainTop + mainH * 0.83;
      const coolIconSize = compact ? 48 : 66;
      this.coolingBtnContainer.setPosition(col3X + col3W * 0.5, coolY);
      this.coolingBtnImg.setPosition(-ctrlW * 0.34, 0).setScale(coolIconSize / 256);
      this.coolingTitleText.setPosition(-ctrlW * 0.34 + coolIconSize * 0.62, -9).setFontSize(compact ? 12 : 14);
      this.coolingSubText.setPosition(-ctrlW * 0.34 + coolIconSize * 0.62, 10).setFontSize(compact ? 10 : 12);
      if (this.titleOverlay.visible) {
        this.buildTitleOverlay();
      }
      if (this.summaryOverlay.visible) {
        this.buildSummaryOverlay(this.sim.getSnapshot());
      }
      if (this.shopOverlay.visible) {
        this.buildShopOverlay();
      }
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#070d14",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: true
    },
    scene: [BootScene, LabScene]
  };
  var game = new import_phaser4.default.Game(config);
  window.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
  });
  window.addEventListener("webglcontextrestored", () => {
    if (game.isBooted) {
      game.scale.refresh();
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJWa1UxWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9yZWNpcGVzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2ltLnRzIiwgIi4uL3NyYy91aS9BbmFsb2dHYXVnZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzA3MGQxNCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHJvdW5kUGl4ZWxzOiB0cnVlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgTGFiU2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBXZWJHTCBjb250ZXh0IGxvc3MgcmVjb3ZlcnlcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgZS5wcmV2ZW50RGVmYXVsdCgpO1xufSk7XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgaWYgKGdhbWUuaXNCb290ZWQpIHtcbiAgICBnYW1lLnNjYWxlLnJlZnJlc2goKTtcbiAgfVxufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2NvbnNvbGVfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9jb25zb2xlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVhY3Rvcl9jb2x1bW4nLCAnYXNzZXRzL3Nwcml0ZXMvcmVhY3Rvcl9jb2x1bW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaWFsX2JlemVsJywgJ2Fzc2V0cy9zcHJpdGVzL2RpYWxfYmV6ZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb29saW5nX2NvaWxfYnRuJywgJ2Fzc2V0cy9zcHJpdGVzL2Nvb2xpbmdfY29pbF9idG4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2YWx2ZV93aGVlbCcsICdhc3NldHMvc3ByaXRlcy92YWx2ZV93aGVlbC5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5hdWRpbygnbGFiX2JnbScsICdhc3NldHMvYXVkaW8vbGFiX2JnbS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9iZWVwX3dhcm4nLCAnYXNzZXRzL2F1ZGlvL3NmeF9iZWVwX3dhcm4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcHVyaXR5X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfcHVyaXR5X2NsaWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2Nvb2xpbmdfaGlzcycsICdhc3NldHMvYXVkaW8vc2Z4X2Nvb2xpbmdfaGlzcy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9ncmFudF9jaGltZScsICdhc3NldHMvYXVkaW8vc2Z4X2dyYW50X2NoaW1lLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NwaWxsJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3BpbGwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZGlhbF90aWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfZGlhbF90aWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2JvaWxvdmVyJywgJ2Fzc2V0cy9hdWRpby9zZnhfYm9pbG92ZXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdmFsdmVfb3BlbicsICdhc3NldHMvYXVkaW8vc2Z4X3ZhbHZlX29wZW4ud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGZvbnRzUmVhZHkgPSBkb2N1bWVudC5mb250cyA/IGRvY3VtZW50LmZvbnRzLnJlYWR5IDogUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgdm9pZCBQcm9taXNlLmFsbChbZm9udHNSZWFkeSwgbG9hZFNhdmVEYXRhKCldKS50aGVuKChbLCBzYXZlRGF0YV06IFt1bmtub3duLCBTYXZlRGF0YV0pID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0xhYlNjZW5lJywgeyBzYXZlRGF0YSB9KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU3ludGhlc2lzUmVjaXBlLCBVcGdyYWRlTGV2ZWxzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBSRUNJUEVTOiBTeW50aGVzaXNSZWNpcGVbXSA9IFtcbiAge1xuICAgIGlkOiAnYXNwaXJpbl93YXJtdXAnLFxuICAgIG5hbWU6ICdBc3BpcmluIFdhcm11cCcsXG4gICAgc3VidGl0bGU6ICc2MHMgUmVsYXhlZCBUcmlhbCcsXG4gICAgZm9ybXVsYTogJ0M3SDZPMyArIEM0SDZPMyAtPiBDOUg4TzQnLFxuICAgIGlzV2FybXVwOiB0cnVlLFxuICAgIHVubG9ja0Nvc3Q6IDAsXG4gICAgZ3JhbnRSZXdhcmQ6IDI1MCxcbiAgICBkdXJhdGlvblNlYzogNjAsXG4gICAgdGhlb3JldGljYWxHcmFtczogMTAwLjAsXG4gICAgdGVtcE1pbjogMzAsXG4gICAgdGVtcE1heDogMTMwLFxuICAgIHRlbXBTd2VldE1pbjogNjgsXG4gICAgdGVtcFN3ZWV0TWF4OiA4NCxcbiAgICB0ZW1wRGFuZ2VyOiAxMDIsXG4gICAgc3Rpck1pbjogMTAwLFxuICAgIHN0aXJNYXg6IDkwMCxcbiAgICBzdGlyU3dlZXRNaW46IDM0MCxcbiAgICBzdGlyU3dlZXRNYXg6IDU2MCxcbiAgICBwcmVzc3VyZU1heDogMTAwLFxuICAgIHByZXNzdXJlRGFuZ2VyOiA3OCxcbiAgICBleG90aGVybWljUmF0ZTogMC40NSxcbiAgICBzcGlrZUludGVydmFsU2VjOiAxNyxcbiAgICBzcGlrZVN0cmVuZ3RoOiAxOCxcbiAgICBsaXF1aWRDb2xvckhleDogMHgyMmQzZWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lzb2FteWxfYWNldGF0ZScsXG4gICAgbmFtZTogJ0lzb2FteWwgQWNldGF0ZScsXG4gICAgc3VidGl0bGU6ICdFc3RlcmlmaWNhdGlvbiBQbGFudCcsXG4gICAgZm9ybXVsYTogJ0M1SDEyTyArIENIM0NPT0ggLT4gQzdIMTRPMicsXG4gICAgaXNXYXJtdXA6IGZhbHNlLFxuICAgIHVubG9ja0Nvc3Q6IDIwMCxcbiAgICBncmFudFJld2FyZDogNDAwLFxuICAgIGR1cmF0aW9uU2VjOiA2NSxcbiAgICB0aGVvcmV0aWNhbEdyYW1zOiAxMjUuMCxcbiAgICB0ZW1wTWluOiA0MCxcbiAgICB0ZW1wTWF4OiAxNTAsXG4gICAgdGVtcFN3ZWV0TWluOiA5NCxcbiAgICB0ZW1wU3dlZXRNYXg6IDEwNixcbiAgICB0ZW1wRGFuZ2VyOiAxMjIsXG4gICAgc3Rpck1pbjogMTAwLFxuICAgIHN0aXJNYXg6IDkwMCxcbiAgICBzdGlyU3dlZXRNaW46IDQ2MCxcbiAgICBzdGlyU3dlZXRNYXg6IDYzMCxcbiAgICBwcmVzc3VyZU1heDogMTAwLFxuICAgIHByZXNzdXJlRGFuZ2VyOiA3NCxcbiAgICBleG90aGVybWljUmF0ZTogMC43MixcbiAgICBzcGlrZUludGVydmFsU2VjOiAxMyxcbiAgICBzcGlrZVN0cmVuZ3RoOiAyNixcbiAgICBsaXF1aWRDb2xvckhleDogMHgzNGQzOTksXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FjZXRhbWlub3BoZW4nLFxuICAgIG5hbWU6ICdBY2V0YW1pbm9waGVuJyxcbiAgICBzdWJ0aXRsZTogJ0FtaWRlIFN5bnRoZXNpcycsXG4gICAgZm9ybXVsYTogJ0M2SDdOTyArIEM0SDZPMyAtPiBDOEg5Tk8yJyxcbiAgICBpc1dhcm11cDogZmFsc2UsXG4gICAgdW5sb2NrQ29zdDogNDIwLFxuICAgIGdyYW50UmV3YXJkOiA2NTAsXG4gICAgZHVyYXRpb25TZWM6IDcwLFxuICAgIHRoZW9yZXRpY2FsR3JhbXM6IDE1MC4wLFxuICAgIHRlbXBNaW46IDUwLFxuICAgIHRlbXBNYXg6IDE2NSxcbiAgICB0ZW1wU3dlZXRNaW46IDExMixcbiAgICB0ZW1wU3dlZXRNYXg6IDEyMixcbiAgICB0ZW1wRGFuZ2VyOiAxMzYsXG4gICAgc3Rpck1pbjogMTAwLFxuICAgIHN0aXJNYXg6IDkwMCxcbiAgICBzdGlyU3dlZXRNaW46IDU0MCxcbiAgICBzdGlyU3dlZXRNYXg6IDY4MCxcbiAgICBwcmVzc3VyZU1heDogMTAwLFxuICAgIHByZXNzdXJlRGFuZ2VyOiA3MCxcbiAgICBleG90aGVybWljUmF0ZTogMC45NixcbiAgICBzcGlrZUludGVydmFsU2VjOiAxMSxcbiAgICBzcGlrZVN0cmVuZ3RoOiAzNCxcbiAgICBsaXF1aWRDb2xvckhleDogMHgzOGJkZjgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lidXByb2Zlbl9lc3RlcicsXG4gICAgbmFtZTogJ0lidXByb2ZlbiBFc3RlcicsXG4gICAgc3VidGl0bGU6ICdDYXRhbHl0aWMgUHJlY2lzaW9uJyxcbiAgICBmb3JtdWxhOiAnQzEzSDE4TzIgKFBkLUNhdGFseXplZCknLFxuICAgIGlzV2FybXVwOiBmYWxzZSxcbiAgICB1bmxvY2tDb3N0OiA3NTAsXG4gICAgZ3JhbnRSZXdhcmQ6IDExMDAsXG4gICAgZHVyYXRpb25TZWM6IDc1LFxuICAgIHRoZW9yZXRpY2FsR3JhbXM6IDE4MC4wLFxuICAgIHRlbXBNaW46IDYwLFxuICAgIHRlbXBNYXg6IDE4MCxcbiAgICB0ZW1wU3dlZXRNaW46IDEzNCxcbiAgICB0ZW1wU3dlZXRNYXg6IDE0MixcbiAgICB0ZW1wRGFuZ2VyOiAxNTQsXG4gICAgc3Rpck1pbjogMTAwLFxuICAgIHN0aXJNYXg6IDkwMCxcbiAgICBzdGlyU3dlZXRNaW46IDYwMCxcbiAgICBzdGlyU3dlZXRNYXg6IDcyMCxcbiAgICBwcmVzc3VyZU1heDogMTAwLFxuICAgIHByZXNzdXJlRGFuZ2VyOiA2NixcbiAgICBleG90aGVybWljUmF0ZTogMS4yMixcbiAgICBzcGlrZUludGVydmFsU2VjOiA5LjUsXG4gICAgc3Bpa2VTdHJlbmd0aDogNDIsXG4gICAgbGlxdWlkQ29sb3JIZXg6IDB4YTc4YmZhLFxuICB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBVcGdyYWRlRGVmIHtcbiAga2V5OiBrZXlvZiBVcGdyYWRlTGV2ZWxzO1xuICBuYW1lOiBzdHJpbmc7XG4gIHNob3J0TmFtZTogc3RyaW5nO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICBtYXhMZXZlbDogbnVtYmVyO1xuICBjb3N0czogbnVtYmVyW107XG59XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFUzogVXBncmFkZURlZltdID0gW1xuICB7XG4gICAga2V5OiAnYXV0b1ZhbHZlJyxcbiAgICBuYW1lOiAnQXV0b21hdGVkIFZhbHZlcycsXG4gICAgc2hvcnROYW1lOiAnQVVUTyBWQUxWRVMnLFxuICAgIGRlc2NyaXB0aW9uOiAnU21hcnQgcmVndWxhdG9ycyBhdXRvLXN0YWJpbGl6ZSBwcmVzc3VyZSBzcGlrZXMuJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBjb3N0czogWzE1MCwgMzIwLCA1NTBdLFxuICB9LFxuICB7XG4gICAga2V5OiAnY29uZGVuc2VyJyxcbiAgICBuYW1lOiAnQ3J5byBDb25kZW5zZXInLFxuICAgIHNob3J0TmFtZTogJ0NPTkRFTlNFUicsXG4gICAgZGVzY3JpcHRpb246ICdDdXRzIHNpZGUgcmVhY3Rpb25zICYgc3BlZWRzIGNvb2xpbmcgcmVjaGFyZ2UuJyxcbiAgICBtYXhMZXZlbDogMixcbiAgICBjb3N0czogWzIyMCwgNDYwXSxcbiAgfSxcbiAge1xuICAgIGtleTogJ21pY3JvRmlsdGVyJyxcbiAgICBuYW1lOiAnTWljcm8tTWVzaCBGaWx0ZXInLFxuICAgIHNob3J0TmFtZTogJ01JQ1JPIEZJTFRFUicsXG4gICAgZGVzY3JpcHRpb246ICdGYXN0ZXIgcHVyaWZpY2F0aW9uICYgaGlnaGVyIHlpZWxkIHJlY292ZXJ5LicsXG4gICAgbWF4TGV2ZWw6IDIsXG4gICAgY29zdHM6IFsxODAsIDM4MF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmVjaXBlQnlJZChpZDogc3RyaW5nKTogU3ludGhlc2lzUmVjaXBlIHtcbiAgcmV0dXJuIFJFQ0lQRVMuZmluZCgocikgPT4gci5pZCA9PT0gaWQpID8/IFJFQ0lQRVNbMF07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgUkVDSVBFUyB9IGZyb20gJy4vcmVjaXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3lpZWxkX21hc3RlcnlfbGFiX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGdyYW50czogMCxcbiAgdW5sb2NrZWRSZWNpcGVzOiBbJ2FzcGlyaW5fd2FybXVwJ10sXG4gIHVwZ3JhZGVzOiB7XG4gICAgYXV0b1ZhbHZlOiAwLFxuICAgIGNvbmRlbnNlcjogMCxcbiAgICBtaWNyb0ZpbHRlcjogMCxcbiAgfSxcbiAgYmVzdFlpZWxkczoge30sXG4gIGNvbXBsZXRlZFJlY2lwZXM6IFtdLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IHJhd1VwID0gKG9iai51cGdyYWRlcyAmJiB0eXBlb2Ygb2JqLnVwZ3JhZGVzID09PSAnb2JqZWN0J1xuICAgID8gb2JqLnVwZ3JhZGVzXG4gICAgOiB7fSkgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IHZhbGlkSWRzID0gbmV3IFNldChSRUNJUEVTLm1hcCgocikgPT4gci5pZCkpO1xuICBjb25zdCB1bmxvY2tlZCA9IEFycmF5LmlzQXJyYXkob2JqLnVubG9ja2VkUmVjaXBlcylcbiAgICA/IG9iai51bmxvY2tlZFJlY2lwZXMuZmlsdGVyKChpZCk6IGlkIGlzIHN0cmluZyA9PiB0eXBlb2YgaWQgPT09ICdzdHJpbmcnICYmIHZhbGlkSWRzLmhhcyhpZCkpXG4gICAgOiBbJ2FzcGlyaW5fd2FybXVwJ107XG4gIGlmICghdW5sb2NrZWQuaW5jbHVkZXMoJ2FzcGlyaW5fd2FybXVwJykpIHtcbiAgICB1bmxvY2tlZC51bnNoaWZ0KCdhc3BpcmluX3dhcm11cCcpO1xuICB9XG4gIGNvbnN0IGNvbXBsZXRlZCA9IEFycmF5LmlzQXJyYXkob2JqLmNvbXBsZXRlZFJlY2lwZXMpXG4gICAgPyBvYmouY29tcGxldGVkUmVjaXBlcy5maWx0ZXIoKGlkKTogaWQgaXMgc3RyaW5nID0+IHR5cGVvZiBpZCA9PT0gJ3N0cmluZycgJiYgdmFsaWRJZHMuaGFzKGlkKSlcbiAgICA6IFtdO1xuICBjb25zdCBiZXN0WWllbGRzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGlmIChvYmouYmVzdFlpZWxkcyAmJiB0eXBlb2Ygb2JqLmJlc3RZaWVsZHMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMob2JqLmJlc3RZaWVsZHMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodmFsaWRJZHMuaGFzKGspICYmIHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikpIHtcbiAgICAgICAgYmVzdFlpZWxkc1trXSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdikpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgZ3JhbnRzOiB0eXBlb2Ygb2JqLmdyYW50cyA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5ncmFudHMpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouZ3JhbnRzKSkgOiAwLFxuICAgIHVubG9ja2VkUmVjaXBlczogdW5sb2NrZWQsXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIGF1dG9WYWx2ZTogdHlwZW9mIHJhd1VwLmF1dG9WYWx2ZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhd1VwLmF1dG9WYWx2ZSkgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLmZsb29yKHJhd1VwLmF1dG9WYWx2ZSkpKSA6IDAsXG4gICAgICBjb25kZW5zZXI6IHR5cGVvZiByYXdVcC5jb25kZW5zZXIgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXdVcC5jb25kZW5zZXIpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMiwgTWF0aC5mbG9vcihyYXdVcC5jb25kZW5zZXIpKSkgOiAwLFxuICAgICAgbWljcm9GaWx0ZXI6IHR5cGVvZiByYXdVcC5taWNyb0ZpbHRlciA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhd1VwLm1pY3JvRmlsdGVyKSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDIsIE1hdGguZmxvb3IocmF3VXAubWljcm9GaWx0ZXIpKSkgOiAwLFxuICAgIH0sXG4gICAgYmVzdFlpZWxkcyxcbiAgICBjb21wbGV0ZWRSZWNpcGVzOiBjb21wbGV0ZWQsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBjb25zdCByYWNlID0gYXdhaXQgUHJvbWlzZS5yYWNlPHVua25vd24+KFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShyYWNlKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhd1N0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhd1N0cikge1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKTtcbiAgICBpZiAobWVtKSByZXR1cm4gc2FuaXRpemVTYXZlKG1lbSk7XG4gIH1cbiAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIHZvaWQgc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIEpTT04uc3RyaW5naWZ5KGNsZWFuKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEluLW1lbW9yeSBvbmx5XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0dGVyOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHsgW1NUT1JBR0VfS0VZXTogc2FuaXRpemVTYXZlKGdldHRlcigpKSB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9XG4gICAgICApO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlXG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBwZXJzaXN0U2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBnZXRSZWNpcGVCeUlkLCBSRUNJUEVTLCBVUEdSQURFUyB9IGZyb20gJy4uL3JlY2lwZXMnO1xuaW1wb3J0IHsgUHJvY2Vzc1NpbSB9IGZyb20gJy4uL3NpbSc7XG5pbXBvcnQgdHlwZSB7XG4gIFB1cmlmaWNhdGlvblN0YWdlSWQsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU2ltRXZlbnQsXG4gIFNpbVNuYXBzaG90LFxuICBTeW50aGVzaXNSZWNpcGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEFuYWxvZ0dhdWdlIH0gZnJvbSAnLi4vdWkvQW5hbG9nR2F1Z2UnO1xuXG5pbnRlcmZhY2UgQnViYmxlIHtcbiAgeDogbnVtYmVyOyAvLyBub3JtYWxpemVkIDAuLjEgaW5zaWRlIHR1YmVcbiAgeTogbnVtYmVyOyAvLyBub3JtYWxpemVkIDAuLjEgaW5zaWRlIGxpcXVpZFxuICByOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGxhc2hEcm9wIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nTm90aWNlIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNsaWRlclJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYXVkaW8hOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSBzaW0hOiBQcm9jZXNzU2ltO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2hvcE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJyZW50UmVjaXBlSWQgPSAnYXNwaXJpbl93YXJtdXAnO1xuICBwcml2YXRlIGlzVG91Y2hEZXZpY2UgPSBmYWxzZTtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYW5lbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsaXF1aWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSByZWFjdG9yTGVmdEltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByZWFjdG9yUmlnaHRJbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXV0b1ZhbHZlSW1nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJlYWN0b3JMZWZ0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZWFjdG9yUmlnaHRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF1dG9WYWx2ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gNCBBbmFsb2cgRGlhbCBHYXVnZXMgKHR3aW4gdG9wICsgdHdpbiBib3R0b20pXG4gIHByaXZhdGUgdGVtcEdhdWdlITogQW5hbG9nR2F1Z2U7XG4gIHByaXZhdGUgcHJlc3N1cmVHYXVnZSE6IEFuYWxvZ0dhdWdlO1xuICBwcml2YXRlIHlpZWxkR2F1Z2UhOiBBbmFsb2dHYXVnZTtcbiAgcHJpdmF0ZSBwdXJpdHlHYXVnZSE6IEFuYWxvZ0dhdWdlO1xuXG4gIC8vIFRvcCB0ZWxlbWV0cnkgdGV4dHMgJiBidXR0b25zXG4gIHByaXZhdGUgcmVjaXBlVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmVjaXBlRm9ybXVsYVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB5aWVsZE1haW5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgeWllbGRGb3JtdWxhVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdyYW50c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaG9wQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzaG9wQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hvcEJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEJvdHRvbSBzdGF0dXMgYmFyXG4gIHByaXZhdGUgc3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxvc3NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gUmlnaHQgY29udHJvbCBwYW5lbCBlbGVtZW50c1xuICBwcml2YXRlIGNvbnRyb2xzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRlbXBTbGlkZXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRlbXBTbGlkZXJWYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGlyU2xpZGVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGlyU2xpZGVyVmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHVyaWZIZWFkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhZ2VCdG5zOiBBcnJheTx7XG4gICAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICAgIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHN1YjogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgcmVjdDogU2xpZGVyUmVjdDtcbiAgfT4gPSBbXTtcblxuICBwcml2YXRlIGNvb2xpbmdCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvb2xpbmdCdG5JbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29vbGluZ1JpbmdHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29vbGluZ1RpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvb2xpbmdTdWJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gU2xpZGVycyBoaXRib3hlc1xuICBwcml2YXRlIHRlbXBTbGlkZXJSZWN0OiBTbGlkZXJSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAyMDAsIGg6IDM2IH07XG4gIHByaXZhdGUgc3RpclNsaWRlclJlY3Q6IFNsaWRlclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDIwMCwgaDogMzYgfTtcbiAgcHJpdmF0ZSBhY3RpdmVTbGlkZXI6ICd0ZW1wJyB8ICdzdGlyJyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFJlYWN0b3Igc2NyZWVuIGJvdW5kcyBmb3IgbGlxdWlkL2J1YmJsZSByZW5kZXJpbmdcbiAgcHJpdmF0ZSBsZWZ0VHViZSA9IHsgeDogMCwgeTogMCwgdzogNjAsIGg6IDIwMCB9O1xuICBwcml2YXRlIHJpZ2h0VHViZSA9IHsgeDogMCwgeTogMCwgdzogNjAsIGg6IDIwMCB9O1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2hvcE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIFBhcnRpY2xlcyAmIGFtYmllbnQgYW5pbWF0aW9uXG4gIHByaXZhdGUgYnViYmxlc0xlZnQ6IEJ1YmJsZVtdID0gW107XG4gIHByaXZhdGUgYnViYmxlc1JpZ2h0OiBCdWJibGVbXSA9IFtdO1xuICBwcml2YXRlIHNwbGFzaGVzOiBTcGxhc2hEcm9wW10gPSBbXTtcbiAgcHJpdmF0ZSBub3RpY2VzOiBGbG9hdGluZ05vdGljZVtdID0gW107XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG5cbiAgLy8gSW5wdXQga2V5c1xuICBwcml2YXRlIGtleXMhOiB7XG4gICAgdXA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZG93bjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBvbmU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdHdvOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHRocmVlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG06IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiB7IHNhdmVEYXRhPzogU2F2ZURhdGEgfSk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEgPSBkYXRhPy5zYXZlRGF0YSA/IHN0cnVjdHVyZWRDbG9uZShkYXRhLnNhdmVEYXRhKSA6IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2hvcE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZVNsaWRlciA9IG51bGw7XG4gICAgdGhpcy5jdXJyZW50UmVjaXBlSWQgPSAnYXNwaXJpbl93YXJtdXAnO1xuICAgIHRoaXMuc3RhZ2VCdG5zID0gW107XG4gICAgdGhpcy5zcGxhc2hlcyA9IFtdO1xuICAgIHRoaXMubm90aWNlcyA9IFtdO1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDA7XG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBbXTtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIEJvb2xlYW4od2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBMYWJBdWRpbyh0aGlzLCB0aGlzLnNhdmVEYXRhLm11dGVkKTtcbiAgICB0aGlzLnNpbSA9IG5ldyBQcm9jZXNzU2ltKGdldFJlY2lwZUJ5SWQodGhpcy5jdXJyZW50UmVjaXBlSWQpLCB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzKTtcblxuICAgIC8vIFJlZ2lzdGVyIGF1dG8tc2F2ZVxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyBJbml0aWFsaXplIGFtYmllbnQgYnViYmxlc1xuICAgIHRoaXMuYnViYmxlc0xlZnQgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAxOCB9LCAoKSA9PiAoe1xuICAgICAgeDogMC4xMiArIE1hdGgucmFuZG9tKCkgKiAwLjc2LFxuICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgIHI6IDIgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgc3BlZWQ6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICB9KSk7XG4gICAgdGhpcy5idWJibGVzUmlnaHQgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAxMiB9LCAoKSA9PiAoe1xuICAgICAgeDogMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgcjogMS44ICsgTWF0aC5yYW5kb20oKSAqIDIuOCxcbiAgICAgIHNwZWVkOiAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMyxcbiAgICB9KSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kICYgcGFuZWwgZ3JhcGhpY3NcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2NvbnNvbGVfYmcnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxpcXVpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBHbGFzcyByZWFjdG9yIGNvbHVtbnNcbiAgICB0aGlzLnJlYWN0b3JMZWZ0SW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JlYWN0b3JfY29sdW1uJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yZWFjdG9yUmlnaHRJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmVhY3Rvcl9jb2x1bW4nKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmF1dG9WYWx2ZUltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd2YWx2ZV93aGVlbCcpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5yZWFjdG9yTGVmdExhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU1lOVEhFU0lTIFJFQUNUT1InLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5yZWFjdG9yUmlnaHRMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BST0RVQ1QgQ09MTEVDVE9SJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuYXV0b1ZhbHZlTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdWQUxWRSBPRkYnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMDFkZGQnLFxuICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDQgQW5hbG9nIERpYWwgR2F1Z2VzXG4gICAgY29uc3QgciA9IHRoaXMuc2ltLmdldFJlY2lwZSgpO1xuICAgIHRoaXMudGVtcEdhdWdlID0gbmV3IEFuYWxvZ0dhdWdlKHRoaXMsIDAsIDAsIDY0LCB7XG4gICAgICBsYWJlbDogJ1RFTVAnLFxuICAgICAgdW5pdDogJ1x1MDBCMEMnLFxuICAgICAgbWluOiByLnRlbXBNaW4sXG4gICAgICBtYXg6IHIudGVtcE1heCxcbiAgICAgIHN3ZWV0TWluOiByLnRlbXBTd2VldE1pbixcbiAgICAgIHN3ZWV0TWF4OiByLnRlbXBTd2VldE1heCxcbiAgICAgIGRhbmdlckF0OiByLnRlbXBEYW5nZXIsXG4gICAgICBhY2NlbnRDb2xvcjogMHgzOGJkZjgsXG4gICAgfSk7XG4gICAgdGhpcy5wcmVzc3VyZUdhdWdlID0gbmV3IEFuYWxvZ0dhdWdlKHRoaXMsIDAsIDAsIDY0LCB7XG4gICAgICBsYWJlbDogJ1BSRVNTVVJFJyxcbiAgICAgIHVuaXQ6ICdiYXInLFxuICAgICAgbWluOiAwLFxuICAgICAgbWF4OiByLnByZXNzdXJlTWF4LFxuICAgICAgc3dlZXRNaW46IDE1LFxuICAgICAgc3dlZXRNYXg6IHIucHJlc3N1cmVEYW5nZXIgLSAxMixcbiAgICAgIGRhbmdlckF0OiByLnByZXNzdXJlRGFuZ2VyLFxuICAgICAgYWNjZW50Q29sb3I6IDB4ZjQ3MmI2LFxuICAgIH0pO1xuICAgIHRoaXMueWllbGRHYXVnZSA9IG5ldyBBbmFsb2dHYXVnZSh0aGlzLCAwLCAwLCA2NCwge1xuICAgICAgbGFiZWw6ICdZSUVMRCcsXG4gICAgICB1bml0OiAnJScsXG4gICAgICBtaW46IDAsXG4gICAgICBtYXg6IDEwMCxcbiAgICAgIHN3ZWV0TWluOiA5MCxcbiAgICAgIHN3ZWV0TWF4OiAxMDAsXG4gICAgICBhY2NlbnRDb2xvcjogMHgyMmQzZWUsXG4gICAgfSk7XG4gICAgdGhpcy5wdXJpdHlHYXVnZSA9IG5ldyBBbmFsb2dHYXVnZSh0aGlzLCAwLCAwLCA2NCwge1xuICAgICAgbGFiZWw6ICdQVVJJVFknLFxuICAgICAgdW5pdDogJyUnLFxuICAgICAgbWluOiAwLFxuICAgICAgbWF4OiAxMDAsXG4gICAgICBzd2VldE1pbjogODUsXG4gICAgICBzd2VldE1heDogMTAwLFxuICAgICAgYWNjZW50Q29sb3I6IDB4MzRkMzk5LFxuICAgIH0pO1xuXG4gICAgLy8gVG9wIHRlbGVtZXRyeSBIVURcbiAgICB0aGlzLnJlY2lwZVRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnJlY2lwZUZvcm11bGFUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnlpZWxkTWFpblRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnlpZWxkRm9ybXVsYVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQZXJjZW50IFlpZWxkID0gKEFjdHVhbCAvIFRoZW9yZXRpY2FsKSB4IDEwMCUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc2MC4wcycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZ3JhbnRzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJyQwJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICB9KS5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIC8vIEhlYWRlciBidXR0b25zIChMQUIgU0hPUCAmIE1VVEUpXG4gICAgdGhpcy5zaG9wQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2hvcEJ0bkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTEFCIFNIT1AnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc2hvcEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5zaG9wQnRuQmcsIHRoaXMuc2hvcEJ0bkxhYmVsXSk7XG4gICAgdGhpcy5zaG9wQnRuLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTQ4LCAtMTgsIDk2LCAzNiksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgdGhpcy5zaG9wQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3ZhbHZlX29wZW4nLCAwLjQ1KTtcbiAgICAgIHRoaXMub3BlblNob3AoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5MYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgdGhpcy5zYXZlRGF0YS5tdXRlZCA/ICdNVVRFRCcgOiAnQVVESU8nLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5tdXRlQnRuQmcsIHRoaXMubXV0ZUJ0bkxhYmVsXSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTM0LCAtMTgsIDY4LCAzNiksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgdGhpcy5tdXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBtO1xuICAgICAgdGhpcy5tdXRlQnRuTGFiZWwuc2V0VGV4dChtID8gJ01VVEVEJyA6ICdBVURJTycpO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIHN0YXR1cyBiYXJcbiAgICB0aGlzLnN0YXR1c1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5sb3NzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNmZGE0YWYnLFxuICAgIH0pLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgLy8gUmlnaHQgY29udHJvbCBwYW5lbFxuICAgIHRoaXMuY29udHJvbHNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGVtcFNsaWRlckxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUkVBQ1RJT04gVEVNUCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy50ZW1wU2xpZGVyVmFsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnNzJcdTAwQjBDJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICB9KS5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMuc3RpclNsaWRlckxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU1RJUiBSQVRFJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLnN0aXJTbGlkZXJWYWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc0MjAgUlBNJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICB9KS5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMucHVyaWZIZWFkZXJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUFVSSUZJQ0FUSU9OIFNUQUdFUyAoS0VZUyAxIC8gMiAvIDMpJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBzdGFnZUlkID0gaSBhcyBQdXJpZmljYXRpb25TdGFnZUlkO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIC02LCBbJzEuIEZJTFRFUicsICcyLiBXQVNIJywgJzMuIERSWSddW2ldLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkLnRleHQoMCwgMTAsICdXQUlUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwLCBbYmcsIGxhYmVsLCBzdWJdKTtcbiAgICAgIGNvbnN0IHJlY3Q6IFNsaWRlclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDgwLCBoOiA0OCB9O1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTQwLCAtMjQsIDgwLCA0OCksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNob3BPcGVuKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyU3RhZ2Uoc3RhZ2VJZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3RhZ2VCdG5zLnB1c2goeyBjb250YWluZXIsIGJnLCBsYWJlbCwgc3ViLCByZWN0IH0pO1xuICAgIH1cblxuICAgIC8vIENvb2xpbmcgQ29pbHMgRW1lcmdlbmN5IEJ1dHRvblxuICAgIHRoaXMuY29vbGluZ1JpbmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY29vbGluZ0J0bkltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb29saW5nX2NvaWxfYnRuJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jb29saW5nVGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnQkFDS1VQIENPT0xJTkcgQ09JTFMnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuY29vbGluZ1N1YlRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdSRUFEWSAgW1NQQUNFIC8gQ10nLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmNvb2xpbmdCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCwgW1xuICAgICAgdGhpcy5jb29saW5nUmluZ0dmeCxcbiAgICAgIHRoaXMuY29vbGluZ0J0bkltZyxcbiAgICAgIHRoaXMuY29vbGluZ1RpdGxlVGV4dCxcbiAgICAgIHRoaXMuY29vbGluZ1N1YlRleHQsXG4gICAgXSk7XG4gICAgdGhpcy5jb29saW5nQnRuQ29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMTQwLCAtMzQsIDI4MCwgNjgpLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zXG4gICAgKTtcbiAgICB0aGlzLmNvb2xpbmdCdG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaG9wT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29vbGluZygpO1xuICAgIH0pO1xuXG4gICAgLy8gT3ZlcmxheXNcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zaG9wT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBQb2ludGVyIGRyYWcgZm9yIHNsaWRlcnNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaG9wT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuaGl0UmVjdChwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy50ZW1wU2xpZGVyUmVjdCwgMTQpKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlU2xpZGVyID0gJ3RlbXAnO1xuICAgICAgICB0aGlzLmFwcGx5U2xpZGVyUG9pbnRlcihwb2ludGVyLngpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmhpdFJlY3QocG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMuc3RpclNsaWRlclJlY3QsIDE0KSkge1xuICAgICAgICB0aGlzLmFjdGl2ZVNsaWRlciA9ICdzdGlyJztcbiAgICAgICAgdGhpcy5hcHBseVNsaWRlclBvaW50ZXIocG9pbnRlci54KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlU2xpZGVyICYmIHBvaW50ZXIuaXNEb3duICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2hvcE9wZW4pIHtcbiAgICAgICAgdGhpcy5hcHBseVNsaWRlclBvaW50ZXIocG9pbnRlci54KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGl2ZVNsaWRlciA9IG51bGw7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBiaW5kaW5nc1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZCE7XG4gICAgdGhpcy5rZXlzID0ge1xuICAgICAgdXA6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVVApLFxuICAgICAgZG93bjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgIGxlZnQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICByaWdodDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICB3OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgczoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgIGE6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICBkOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgc3BhY2U6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgYzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5DKSxcbiAgICAgIG9uZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5PTkUpLFxuICAgICAgdHdvOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRXTyksXG4gICAgICB0aHJlZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5USFJFRSksXG4gICAgICBtOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk0pLFxuICAgICAgZW50ZXI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgIH07XG5cbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0UmVjaXBlKCdhc3BpcmluX3dhcm11cCcpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnNob3BPcGVuKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvb2xpbmcoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1DJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2hvcE9wZW4pIHRoaXMudHJpZ2dlckNvb2xpbmcoKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0UmVjaXBlKCdhc3BpcmluX3dhcm11cCcpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAhdGhpcy5zaG9wT3Blbikge1xuICAgICAgICB0aGlzLnN0YXJ0UmVjaXBlKHRoaXMuY3VycmVudFJlY2lwZUlkKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zaG9wT3BlbikgdGhpcy50cmlnZ2VyU3RhZ2UoMCk7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tVFdPJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2hvcE9wZW4pIHRoaXMudHJpZ2dlclN0YWdlKDEpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2hvcE9wZW4pIHRoaXMudHJpZ2dlclN0YWdlKDIpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbTtcbiAgICAgIHRoaXMubXV0ZUJ0bkxhYmVsLnNldFRleHQobSA/ICdNVVRFRCcgOiAnQVVESU8nKTtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICB9KTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFuIHRlYXJkb3duXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0dhdWdlQ29uZmlncygpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0dhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IHNuYXAgPSBzZWxmLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IE1hdGgucm91bmQoc25hcC5wZXJjZW50WWllbGQgKiAxMCksXG4gICAgICAgICAgbGl2ZXM6IHNuYXAub3ZlcmhlYXRlZCA/IDAgOiAxLFxuICAgICAgICAgIHBlcmNlbnRZaWVsZDogTnVtYmVyKHNuYXAucGVyY2VudFlpZWxkLnRvRml4ZWQoMSkpLFxuICAgICAgICAgIGFjdHVhbEdyYW1zOiBOdW1iZXIoc25hcC5hY3R1YWxHcmFtcy50b0ZpeGVkKDEpKSxcbiAgICAgICAgICB0aGVvcmV0aWNhbEdyYW1zOiBzbmFwLnRoZW9yZXRpY2FsR3JhbXMsXG4gICAgICAgICAgZ3JhbnRzOiBzZWxmLnNhdmVEYXRhLmdyYW50cyxcbiAgICAgICAgICByZWNpcGVJZDogc2VsZi5jdXJyZW50UmVjaXBlSWQsXG4gICAgICAgICAgb3ZlcmhlYXRlZDogc25hcC5vdmVyaGVhdGVkLFxuICAgICAgICAgIHJlbWFpbmluZ1NlYzogTnVtYmVyKHNuYXAucmVtYWluaW5nU2VjLnRvRml4ZWQoMSkpLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgdGFyZ2V0VGVtcDogTWF0aC5yb3VuZChzbmFwLnRhcmdldFRlbXApLFxuICAgICAgICAgICAgc3RpclJhdGU6IE1hdGgucm91bmQoc25hcC5zdGlyUmF0ZSksXG4gICAgICAgICAgICBhdXRvVmFsdmVMZXZlbDogc2VsZi5zYXZlRGF0YS51cGdyYWRlcy5hdXRvVmFsdmUsXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGlmIChzZWxmLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgc2VsZi5zdGFydFJlY2lwZShzZWxmLmN1cnJlbnRSZWNpcGVJZCk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGV2cyA9IHNlbGYuc2ltLnN0ZXAoZHQpO1xuICAgICAgICAgIHNlbGYuaGFuZGxlU2ltRXZlbnRzKGV2cyk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0dhdWdlQ29uZmlncygpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5zaW0uZ2V0UmVjaXBlKCk7XG4gICAgdGhpcy50ZW1wR2F1Z2Uuc2V0Q29uZmlnKHtcbiAgICAgIGxhYmVsOiAnVEVNUCcsXG4gICAgICB1bml0OiAnXHUwMEIwQycsXG4gICAgICBtaW46IHIudGVtcE1pbixcbiAgICAgIG1heDogci50ZW1wTWF4LFxuICAgICAgc3dlZXRNaW46IHIudGVtcFN3ZWV0TWluLFxuICAgICAgc3dlZXRNYXg6IHIudGVtcFN3ZWV0TWF4LFxuICAgICAgZGFuZ2VyQXQ6IHIudGVtcERhbmdlcixcbiAgICAgIGFjY2VudENvbG9yOiAweDM4YmRmOCxcbiAgICB9KTtcbiAgICB0aGlzLnByZXNzdXJlR2F1Z2Uuc2V0Q29uZmlnKHtcbiAgICAgIGxhYmVsOiAnUFJFU1NVUkUnLFxuICAgICAgdW5pdDogJ2JhcicsXG4gICAgICBtaW46IDAsXG4gICAgICBtYXg6IHIucHJlc3N1cmVNYXgsXG4gICAgICBzd2VldE1pbjogMTUsXG4gICAgICBzd2VldE1heDogci5wcmVzc3VyZURhbmdlciAtIDEyLFxuICAgICAgZGFuZ2VyQXQ6IHIucHJlc3N1cmVEYW5nZXIsXG4gICAgICBhY2NlbnRDb2xvcjogMHhmNDcyYjYsXG4gICAgfSk7XG4gICAgdGhpcy5yZWNpcGVUaXRsZVRleHQuc2V0VGV4dChyLm5hbWUudG9VcHBlckNhc2UoKSk7XG4gICAgdGhpcy5yZWNpcGVGb3JtdWxhVGV4dC5zZXRUZXh0KHIuZm9ybXVsYSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0UmVjaXBlKHJlY2lwZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfdmFsdmVfb3BlbicsIDAuNTUpO1xuICAgIHRoaXMuY3VycmVudFJlY2lwZUlkID0gcmVjaXBlSWQ7XG4gICAgdGhpcy5zaW0ucmVzZXQoZ2V0UmVjaXBlQnlJZChyZWNpcGVJZCksIHRoaXMuc2F2ZURhdGEudXBncmFkZXMpO1xuICAgIHRoaXMuc3luY0dhdWdlQ29uZmlncygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2hvcE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2hvcE92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zcGxhc2hlcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29vbGluZygpOiB2b2lkIHtcbiAgICBjb25zdCBldiA9IHRoaXMuc2ltLnRyaWdnZXJDb29saW5nQ29pbHMoKTtcbiAgICBpZiAoZXYpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2Nvb2xpbmdfaGlzcycsIDAuNzIpO1xuICAgICAgdGhpcy5zcGF3bk5vdGljZSgnQ1JZTyBDT09MSU5HIEFDVElWRScsICcjMzhiZGY4Jyk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmNvb2xpbmdCdG5JbWcsXG4gICAgICAgIHNjYWxlWDogdGhpcy5jb29saW5nQnRuSW1nLnNjYWxlWCAqIDAuODYsXG4gICAgICAgIHNjYWxlWTogdGhpcy5jb29saW5nQnRuSW1nLnNjYWxlWSAqIDAuODYsXG4gICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclN0YWdlKHN0YWdlSWQ6IFB1cmlmaWNhdGlvblN0YWdlSWQpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBzdCA9IHNuYXAucHVyaWZpY2F0aW9uU3RhZ2VzW3N0YWdlSWRdO1xuICAgIGlmICghc3QgfHwgc3QuY29tcGxldGVkIHx8IHN0LmFjdGl2ZSkgcmV0dXJuO1xuICAgIGlmIChzdGFnZUlkID4gMCAmJiAhc25hcC5wdXJpZmljYXRpb25TdGFnZXNbc3RhZ2VJZCAtIDFdLmNvbXBsZXRlZCkge1xuICAgICAgdGhpcy5zcGF3bk5vdGljZSgnQ09NUExFVEUgUFJFVklPVVMgU1RBR0UnLCAnI2ZiYmYyNCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNpbS50cmlnZ2VyUHVyaWZpY2F0aW9uU3RhZ2Uoc3RhZ2VJZCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfdmFsdmVfb3BlbicsIDAuNik7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNpbUV2ZW50cyhldmVudHM6IFNpbUV2ZW50W10pOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSB0aGlzLnRpbWUubm93O1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ3B1cml0eV9zdXJnZScpIHtcbiAgICAgICAgdGhpcy5wdXJpdHlHYXVnZS50cmlnZ2VyUHVyaXR5U3VyZ2UoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UHVyaXR5U3VyZ2VDbGlja3MoKTtcbiAgICAgICAgdGhpcy5zcGF3bk5vdGljZShldi5tZXNzYWdlLCAnIzM0ZDM5OScpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnc3BpbGwnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNwaWxsSWZEdWUobm93KTtcbiAgICAgICAgdGhpcy5zcGF3blNwbGFzaFBhcnRpY2xlcyg2KTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ3NpZGVfcmVhY3Rpb24nKSB7XG4gICAgICAgIHRoaXMuc3Bhd25Ob3RpY2UoJ1NJREUgUkVBQ1RJT04gXHUyMDE0IExPV0VSIFRFTVAnLCAnI2ZiYmYyNCcpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAndGhlcm1hbF9zcGlrZScpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5V2FybmluZ0JlZXBJZkR1ZShub3csIHRydWUpO1xuICAgICAgICB0aGlzLnNwYXduTm90aWNlKCdUSEVSTUFMIFNQSUtFISBISVQgQ09PTElORyEnLCAnI2Y1OWUwYicpO1xuICAgICAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjI1O1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnYXV0b192YWx2ZV90cmlnZ2VyJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF92YWx2ZV9vcGVuJywgMC4zNSwgMS4yNSk7XG4gICAgICAgIHRoaXMuc3Bhd25Ob3RpY2UoZXYubWVzc2FnZSwgJyMzNGQzOTknKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2JvaWxvdmVyJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9ib2lsb3ZlcicsIDAuNzgpO1xuICAgICAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjU1O1xuICAgICAgICB0aGlzLnNwYXduU3BsYXNoUGFydGljbGVzKDE4KTtcbiAgICAgICAgdGhpcy5zcGF3bk5vdGljZShldi5tZXNzYWdlLCAnI2Y0M2Y1ZScpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnYmF0Y2hfY29tcGxldGUnKSB7XG4gICAgICAgIHRoaXMub25CYXRjaENvbXBsZXRlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkJhdGNoQ29tcGxldGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuXG4gICAgLy8gVXBkYXRlIHBlcnNpc3RlbnQgc2F2ZSBkYXRhXG4gICAgY29uc3QgcHJldkJlc3QgPSB0aGlzLnNhdmVEYXRhLmJlc3RZaWVsZHNbc25hcC5yZWNpcGVJZF0gPz8gMDtcbiAgICBpZiAoc25hcC5wZXJjZW50WWllbGQgPiBwcmV2QmVzdCkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0WWllbGRzW3NuYXAucmVjaXBlSWRdID0gTnVtYmVyKHNuYXAucGVyY2VudFlpZWxkLnRvRml4ZWQoMSkpO1xuICAgIH1cbiAgICBpZiAoc25hcC5ncmFudEVhcm5lZCA+IDApIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuZ3JhbnRzICs9IHNuYXAuZ3JhbnRFYXJuZWQ7XG4gICAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkUmVjaXBlcy5pbmNsdWRlcyhzbmFwLnJlY2lwZUlkKSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFJlY2lwZXMucHVzaChzbmFwLnJlY2lwZUlkKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2dyYW50X2NoaW1lJywgMC44KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfdmFsdmVfb3BlbicsIDAuNSwgMC44KTtcbiAgICB9XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuYnVpbGRTdW1tYXJ5T3ZlcmxheShzbmFwKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BsYXNoUGFydGljbGVzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMubGVmdFR1YmUueCArIHRoaXMubGVmdFR1YmUudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMubGVmdFR1YmUueSArIHRoaXMubGVmdFR1YmUuaCAqIDAuMTQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLnNwbGFzaGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMubGVmdFR1YmUudyAqIDAuNyxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNDAsXG4gICAgICAgIHZ5OiAtNzAgLSBNYXRoLnJhbmRvbSgpICogMTEwLFxuICAgICAgICBsaWZlOiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgY29sb3I6IDB4MzhiZGY4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5vdGljZShtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGQudGV4dCh3ICogMC41LCBoICogMC4xOCwgbXNnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogdyA8IDkwMCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3IsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDkxMTFjZWUnLFxuICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNCB9LFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLm5vdGljZXMucHVzaCh7IHRleHQ6IHQsIHZ5OiAtMjQsIGxpZmU6IDEuOCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGl0UmVjdChweDogbnVtYmVyLCBweTogbnVtYmVyLCByOiBTbGlkZXJSZWN0LCBwYWQgPSAwKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHB4ID49IHIueCAtIHBhZCAmJiBweCA8PSByLnggKyByLncgKyBwYWQgJiYgcHkgPj0gci55IC0gcGFkICYmIHB5IDw9IHIueSArIHIuaCArIHBhZDtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlTbGlkZXJQb2ludGVyKHB4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5zaW0uZ2V0UmVjaXBlKCk7XG4gICAgY29uc3Qgbm93ID0gdGhpcy50aW1lLm5vdztcbiAgICBpZiAodGhpcy5hY3RpdmVTbGlkZXIgPT09ICd0ZW1wJykge1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKChweCAtIHRoaXMudGVtcFNsaWRlclJlY3QueCkgLyBNYXRoLm1heCgxLCB0aGlzLnRlbXBTbGlkZXJSZWN0LncpLCAwLCAxKTtcbiAgICAgIHRoaXMuc2ltLnNldFRhcmdldFRlbXAoci50ZW1wTWluICsgdCAqIChyLnRlbXBNYXggLSByLnRlbXBNaW4pKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpYWxUaWNrKG5vdyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVNsaWRlciA9PT0gJ3N0aXInKSB7XG4gICAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHB4IC0gdGhpcy5zdGlyU2xpZGVyUmVjdC54KSAvIE1hdGgubWF4KDEsIHRoaXMuc3RpclNsaWRlclJlY3QudyksIDAsIDEpO1xuICAgICAgdGhpcy5zaW0uc2V0U3RpclJhdGUoci5zdGlyTWluICsgdCAqIChyLnN0aXJNYXggLSByLnN0aXJNaW4pKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpYWxUaWNrKG5vdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSW5wdXRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNob3BPcGVuKSByZXR1cm47XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgciA9IHRoaXMuc2ltLmdldFJlY2lwZSgpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2xpZGVyIGFkanVzdG1lbnRzXG4gICAgbGV0IHRlbXBEaXIgPSAwO1xuICAgIGlmICh0aGlzLmtleXMudXAuaXNEb3duIHx8IHRoaXMua2V5cy53LmlzRG93bikgdGVtcERpciArPSAxO1xuICAgIGlmICh0aGlzLmtleXMuZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzLnMuaXNEb3duKSB0ZW1wRGlyIC09IDE7XG5cbiAgICBsZXQgc3RpckRpciA9IDA7XG4gICAgaWYgKHRoaXMua2V5cy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duKSBzdGlyRGlyICs9IDE7XG4gICAgaWYgKHRoaXMua2V5cy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd24pIHN0aXJEaXIgLT0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBseSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICBjb25zdCBseCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBpZiAoTWF0aC5hYnMobHkpID4gMC4yKSB0ZW1wRGlyIC09IGx5O1xuICAgICAgaWYgKE1hdGguYWJzKGx4KSA+IDAuMikgc3RpckRpciArPSBseDtcblxuICAgICAgY29uc3QgYnRucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiPy5wcmVzc2VkKSk7XG4gICAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihidG5zW2lkeF0gJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF0pO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApKSB0aGlzLnRyaWdnZXJTdGFnZSgwKTtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgyKSkgdGhpcy50cmlnZ2VyU3RhZ2UoMSk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMykpIHRoaXMudHJpZ2dlclN0YWdlKDIpO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEpIHx8IGp1c3RQcmVzc2VkKDUpKSB0aGlzLnRyaWdnZXJDb29saW5nKCk7XG4gICAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IGJ0bnM7XG4gICAgfVxuXG4gICAgaWYgKHRlbXBEaXIgIT09IDApIHtcbiAgICAgIHRoaXMuc2ltLnNldFRhcmdldFRlbXAoc25hcC50YXJnZXRUZW1wICsgdGVtcERpciAqIChyLnRlbXBNYXggLSByLnRlbXBNaW4pICogMC40MiAqIGR0KTtcbiAgICB9XG4gICAgaWYgKHN0aXJEaXIgIT09IDApIHtcbiAgICAgIHRoaXMuc2ltLnNldFN0aXJSYXRlKHNuYXAuc3RpclJhdGUgKyBzdGlyRGlyICogKHIuc3Rpck1heCAtIHIuc3Rpck1pbikgKiAwLjQ4ICogZHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICBjb25zdCBub3cgPSB0aGlzLnRpbWUubm93O1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnNob3BPcGVuKSB7XG4gICAgICB0aGlzLnBvbGxJbnB1dHMoZHQpO1xuICAgICAgY29uc3QgZXZlbnRzID0gdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgICB0aGlzLmhhbmRsZVNpbUV2ZW50cyhldmVudHMpO1xuICAgIH1cblxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuXG4gICAgLy8gQW1iZXIgd2FybmluZyBiZWVwIHdoZW4gdGVtcCBvciBwcmVzc3VyZSBlbnRlcnMgZGFuZ2VyIHpvbmVcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zaG9wT3BlbiAmJiAoc25hcC50ZW1wSW5EYW5nZXIgfHwgc25hcC5wcmVzc3VyZUluRGFuZ2VyKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2FybmluZ0JlZXBJZkR1ZShub3csIHNuYXAucHJlc3N1cmUgPj0gdGhpcy5zaW0uZ2V0UmVjaXBlKCkucHJlc3N1cmVNYXggLSAxMik7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFuYWxvZyBnYXVnZXNcbiAgICB0aGlzLnRlbXBHYXVnZS5zZXRWYWx1ZShzbmFwLnRlbXBlcmF0dXJlLCBzbmFwLnRlbXBJbkRhbmdlcik7XG4gICAgdGhpcy5wcmVzc3VyZUdhdWdlLnNldFZhbHVlKHNuYXAucHJlc3N1cmUsIHNuYXAucHJlc3N1cmVJbkRhbmdlcik7XG4gICAgdGhpcy55aWVsZEdhdWdlLnNldFZhbHVlKHNuYXAucGVyY2VudFlpZWxkLCBmYWxzZSk7XG4gICAgdGhpcy5wdXJpdHlHYXVnZS5zZXRWYWx1ZShzbmFwLnB1cml0eSwgZmFsc2UpO1xuXG4gICAgdGhpcy50ZW1wR2F1Z2UudXBkYXRlKGR0LCBub3csIDApO1xuICAgIHRoaXMucHJlc3N1cmVHYXVnZS51cGRhdGUoZHQsIG5vdywgMCk7XG4gICAgdGhpcy55aWVsZEdhdWdlLnVwZGF0ZShkdCwgbm93LCAxKTtcbiAgICB0aGlzLnB1cml0eUdhdWdlLnVwZGF0ZShkdCwgbm93LCAwKTtcblxuICAgIC8vIFVwZGF0ZSBIVUQgdGV4dHNcbiAgICB0aGlzLnlpZWxkTWFpblRleHQuc2V0VGV4dChcbiAgICAgIGBBQ1RVQUwgJHtzbmFwLmFjdHVhbEdyYW1zLnRvRml4ZWQoMSl9ZyAvIFRIRU9SICR7c25hcC50aGVvcmV0aWNhbEdyYW1zLnRvRml4ZWQoMSl9ZyAgfCAgWUlFTEQgJHtzbmFwLnBlcmNlbnRZaWVsZC50b0ZpeGVkKDEpfSVgXG4gICAgKTtcbiAgICB0aGlzLnlpZWxkTWFpblRleHQuc2V0Q29sb3Ioc25hcC5wZXJjZW50WWllbGQgPj0gOTAgPyAnIzM0ZDM5OScgOiBzbmFwLnBlcmNlbnRZaWVsZCA+PSA3NSA/ICcjMzhiZGY4JyA6ICcjZjhmYWZjJyk7XG4gICAgdGhpcy50aW1lclRleHQuc2V0VGV4dChgJHtzbmFwLnJlbWFpbmluZ1NlYy50b0ZpeGVkKDEpfXNgKTtcbiAgICB0aGlzLnRpbWVyVGV4dC5zZXRDb2xvcihzbmFwLnJlbWFpbmluZ1NlYyA8PSAxMCA/ICcjZmJiZjI0JyA6ICcjZjhmYWZjJyk7XG4gICAgdGhpcy5ncmFudHNUZXh0LnNldFRleHQoXG4gICAgICB0aGlzLnNjYWxlLndpZHRoIDwgOTAwID8gYCQke3RoaXMuc2F2ZURhdGEuZ3JhbnRzfWAgOiBgR1JBTlRTICQke3RoaXMuc2F2ZURhdGEuZ3JhbnRzfWBcbiAgICApO1xuXG4gICAgdGhpcy5zdGF0dXNUZXh0LnNldFRleHQoc25hcC5zdGF0dXNNZXNzYWdlKTtcbiAgICB0aGlzLnN0YXR1c1RleHQuc2V0Q29sb3IoXG4gICAgICBzbmFwLnRlbXBJbkRhbmdlciB8fCBzbmFwLnByZXNzdXJlSW5EYW5nZXIgPyAnI2ZiYmYyNCcgOiAnI2UyZThmMCdcbiAgICApO1xuICAgIHRoaXMubG9zc1RleHQuc2V0VGV4dChcbiAgICAgIGBTaWRlIC0ke3NuYXAuc2lkZVJlYWN0aW9uTG9zc0cudG9GaXhlZCgxKX1nIHwgU3BpbGwgLSR7c25hcC5zcGlsbExvc3NHLnRvRml4ZWQoMSl9ZyB8IEZpbHRlciAtJHtzbmFwLmZpbHRyYXRpb25Mb3NzRy50b0ZpeGVkKDEpfWdgXG4gICAgKTtcblxuICAgIC8vIEF1dG9tYXRlZCB2YWx2ZSB2aXN1YWxcbiAgICBpZiAodGhpcy5zYXZlRGF0YS51cGdyYWRlcy5hdXRvVmFsdmUgPiAwKSB7XG4gICAgICB0aGlzLmF1dG9WYWx2ZUltZy5zZXRBbHBoYSgxKTtcbiAgICAgIHRoaXMuYXV0b1ZhbHZlSW1nLnJvdGF0aW9uICs9IGR0ICogKHNuYXAuYXV0b1ZhbHZlUHVsc2UgPiAwID8gNS41IDogMC43KTtcbiAgICAgIHRoaXMuYXV0b1ZhbHZlTGFiZWwuc2V0VGV4dChgQVVUTyBMVi4ke3RoaXMuc2F2ZURhdGEudXBncmFkZXMuYXV0b1ZhbHZlfWApO1xuICAgICAgdGhpcy5hdXRvVmFsdmVMYWJlbC5zZXRDb2xvcihzbmFwLmF1dG9WYWx2ZVB1bHNlID4gMCA/ICcjNmVlN2I3JyA6ICcjMzRkMzk5Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXV0b1ZhbHZlSW1nLnNldEFscGhhKDAuNDIpO1xuICAgICAgdGhpcy5hdXRvVmFsdmVMYWJlbC5zZXRUZXh0KCdWQUxWRSBPRkYnKTtcbiAgICAgIHRoaXMuYXV0b1ZhbHZlTGFiZWwuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICB9XG5cbiAgICAvLyBTY3JlZW4gc2hha2UgZGVjYXlcbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgY29uc3QgbWFnID0gdGhpcy5zaGFrZVRpbWVyICogNztcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbCgoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcsIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbCgwLCAwKTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBub3RpY2VzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubm90aWNlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbiA9IHRoaXMubm90aWNlc1tpXTtcbiAgICAgIG4ubGlmZSAtPSBkdDtcbiAgICAgIG4udGV4dC55ICs9IG4udnkgKiBkdDtcbiAgICAgIG4udGV4dC5zZXRBbHBoYShQaGFzZXIuTWF0aC5DbGFtcChuLmxpZmUgLyAwLjUsIDAsIDEpKTtcbiAgICAgIGlmIChuLmxpZmUgPD0gMCkge1xuICAgICAgICBuLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLm5vdGljZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyUmVhY3RvcnMoc25hcCwgZHQsIG5vdyk7XG4gICAgdGhpcy5yZW5kZXJDb250cm9scyhzbmFwLCBub3cpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZWFjdG9ycyhzbmFwOiBTaW1TbmFwc2hvdCwgZHQ6IG51bWJlciwgbm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5zaW0uZ2V0UmVjaXBlKCk7XG4gICAgY29uc3QgZyA9IHRoaXMubGlxdWlkR2Z4O1xuICAgIGNvbnN0IGZ4ID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZnguY2xlYXIoKTtcblxuICAgIC8vIFRyYW5zZmVyIG1hbmlmb2xkIHBpcGUgY29ubmVjdGluZyBsZWZ0IHJlYWN0b3IgdG8gcmlnaHQgY29sbGVjdG9yXG4gICAgY29uc3QgcGlwZVkxID0gdGhpcy5sZWZ0VHViZS55ICsgdGhpcy5sZWZ0VHViZS5oICogMC4yNTtcbiAgICBjb25zdCBwaXBlWTIgPSB0aGlzLmxlZnRUdWJlLnkgKyB0aGlzLmxlZnRUdWJlLmggKiAwLjcyO1xuICAgIGNvbnN0IHgxID0gdGhpcy5sZWZ0VHViZS54ICsgdGhpcy5sZWZ0VHViZS53ICsgNDtcbiAgICBjb25zdCB4MiA9IHRoaXMucmlnaHRUdWJlLnggLSA0O1xuXG4gICAgZy5saW5lU3R5bGUoOCwgMHgxZTI5M2IsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeDEsIHBpcGVZMSk7XG4gICAgZy5saW5lVG8oeDIsIHBpcGVZMSk7XG4gICAgZy5tb3ZlVG8oeDEsIHBpcGVZMik7XG4gICAgZy5saW5lVG8oeDIsIHBpcGVZMik7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC41NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh4MSwgcGlwZVkxKTtcbiAgICBnLmxpbmVUbyh4MiwgcGlwZVkxKTtcbiAgICBnLm1vdmVUbyh4MSwgcGlwZVkyKTtcbiAgICBnLmxpbmVUbyh4MiwgcGlwZVkyKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEFuaW1hdGVkIHRyYW5zZmVyIGZsb3cgcHVsc2VzIGFsb25nIHBpcGVcbiAgICBpZiAoc25hcC5yZWFjdGlvblByb2dyZXNzID4gMC4wMSkge1xuICAgICAgY29uc3QgcHVsc2VUID0gKG5vdyAqIDAuMDAwOCkgJSAxO1xuICAgICAgY29uc3QgcHggPSB4MSArICh4MiAtIHgxKSAqIHB1bHNlVDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MzRkMzk5LCAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCBwaXBlWTIsIDQpO1xuICAgIH1cblxuICAgIC8vIExlZnQgc3ludGhlc2lzIHJlYWN0b3IgbGlxdWlkIGNvbG9yIHNoaWZ0cyB3aXRoIHN0YXRlXG4gICAgbGV0IGxlZnRDb2xvciA9IHIubGlxdWlkQ29sb3JIZXg7XG4gICAgaWYgKHNuYXAudGVtcEluRGFuZ2VyIHx8IHNuYXAucHJlc3N1cmVJbkRhbmdlcikge1xuICAgICAgbGVmdENvbG9yID0gMHhmNTllMGI7XG4gICAgfSBlbHNlIGlmIChzbmFwLnRlbXBlcmF0dXJlID4gci50ZW1wU3dlZXRNYXggKyAzKSB7XG4gICAgICBsZWZ0Q29sb3IgPSAweGE4NTVmNzsgLy8gbXVya3kgdmlvbGV0IHNpZGUtcmVhY3Rpb24gaHVlXG4gICAgfSBlbHNlIGlmIChcbiAgICAgIHNuYXAudGVtcGVyYXR1cmUgPj0gci50ZW1wU3dlZXRNaW4gJiZcbiAgICAgIHNuYXAudGVtcGVyYXR1cmUgPD0gci50ZW1wU3dlZXRNYXggJiZcbiAgICAgIHNuYXAuc3RpclJhdGUgPj0gci5zdGlyU3dlZXRNaW4gJiZcbiAgICAgIHNuYXAuc3RpclJhdGUgPD0gci5zdGlyU3dlZXRNYXhcbiAgICApIHtcbiAgICAgIGxlZnRDb2xvciA9IDB4MTBiOTgxOyAvLyBnbG93aW5nIG9wdGltYWwgZW1lcmFsZFxuICAgIH1cblxuICAgIC8vIExlZnQgY29sdW1uIGxpcXVpZCBsZXZlbCAoc3RhcnRzIGZ1bGwgfjAuODIgYW5kIHNsb3dseSBjb252ZXJ0cy9kcmFpbnMgc2xpZ2h0bHkpXG4gICAgY29uc3QgbGVmdEZpbGwgPSBQaGFzZXIuTWF0aC5DbGFtcCgwLjg0IC0gc25hcC5yZWFjdGlvblByb2dyZXNzICogMC4zNCwgMC4zNSwgMC44OCk7XG4gICAgdGhpcy5kcmF3Q29sdW1uTGlxdWlkKGZ4LCB0aGlzLmxlZnRUdWJlLCBsZWZ0RmlsbCwgbGVmdENvbG9yLCB0aGlzLmJ1YmJsZXNMZWZ0LCBkdCwgc25hcC5zdGlyUmF0ZSAvIDQ1MCwgbm93KTtcblxuICAgIC8vIFJpZ2h0IGNvbGxlY3RvciBjb2x1bW4gbGlxdWlkIGxldmVsIGdyb3dzIHdpdGggYWN0dWFsIHlpZWxkXG4gICAgY29uc3QgcmlnaHRGaWxsID0gUGhhc2VyLk1hdGguQ2xhbXAoMC4wOCArIChzbmFwLnBlcmNlbnRZaWVsZCAvIDEwMCkgKiAwLjg0LCAwLjA4LCAwLjk0KTtcbiAgICBjb25zdCByaWdodENvbG9yID0gc25hcC5wdXJpdHkgPj0gODAgPyAweDM0ZDM5OSA6IDB4MjJkM2VlO1xuICAgIHRoaXMuZHJhd0NvbHVtbkxpcXVpZChmeCwgdGhpcy5yaWdodFR1YmUsIHJpZ2h0RmlsbCwgcmlnaHRDb2xvciwgdGhpcy5idWJibGVzUmlnaHQsIGR0LCAwLjU1LCBub3cpO1xuXG4gICAgLy8gQ3J5byBmcm9zdCBnbG93IHdoZW4gY29vbGluZyBjb2lscyBhcmUgYWN0aXZlXG4gICAgaWYgKHNuYXAuY29vbGluZ0FjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgY29uc3QgYSA9IE1hdGgubWluKDEsIHNuYXAuY29vbGluZ0FjdGl2ZVRpbWVyIC8gMC44KTtcbiAgICAgIGZ4LmxpbmVTdHlsZSg1LCAweDM4YmRmOCwgYSAqIDAuOCk7XG4gICAgICBmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgdGhpcy5sZWZ0VHViZS54IC0gMTAsXG4gICAgICAgIHRoaXMubGVmdFR1YmUueSAtIDgsXG4gICAgICAgIHRoaXMubGVmdFR1YmUudyArIDIwLFxuICAgICAgICB0aGlzLmxlZnRUdWJlLmggKyAxNixcbiAgICAgICAgMTJcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gQXV0by12YWx2ZSBlbWVyYWxkIGdsb3cgaGFsbyB3aGVuIGFjdGl2ZVxuICAgIGlmIChzbmFwLmF1dG9WYWx2ZVB1bHNlID4gMCkge1xuICAgICAgZngubGluZVN0eWxlKDMsIDB4MzRkMzk5LCBzbmFwLmF1dG9WYWx2ZVB1bHNlKTtcbiAgICAgIGZ4LnN0cm9rZUNpcmNsZSh0aGlzLmF1dG9WYWx2ZUltZy54LCB0aGlzLmF1dG9WYWx2ZUltZy55LCB0aGlzLmF1dG9WYWx2ZUltZy5kaXNwbGF5V2lkdGggKiAwLjU4KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgJiByZW5kZXIgc3BsYXNoIGRyb3BsZXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BsYXNoZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwbGFzaGVzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgcC52eSArPSAzMjAgKiBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BsYXNoZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZnguZmlsbFN0eWxlKHAuY29sb3IsIE1hdGgubWluKDEsIHAubGlmZSAqIDEuNCkpO1xuICAgICAgICBmeC5maWxsQ2lyY2xlKHAueCwgcC55LCAzLjIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbHVtbkxpcXVpZChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdHViZTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSxcbiAgICBmaWxsRnJhYzogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYnViYmxlczogQnViYmxlW10sXG4gICAgZHQ6IG51bWJlcixcbiAgICBhZ2l0YXRpb246IG51bWJlcixcbiAgICBub3c6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsaXFIID0gdHViZS5oICogZmlsbEZyYWM7XG4gICAgY29uc3QgbGlxVG9wID0gdHViZS55ICsgdHViZS5oIC0gbGlxSDtcblxuICAgIC8vIFRyYW5zbHVjZW50IGx1bWlub3VzIGxpcXVpZCBmaWxsXG4gICAgZy5maWxsU3R5bGUoY29sb3IsIDAuNTgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHR1YmUueCwgbGlxVG9wLCB0dWJlLncsIGxpcUgsIHsgdGw6IDQsIHRyOiA0LCBibDogOCwgYnI6IDggfSk7XG5cbiAgICAvLyBHbG93aW5nIG1lbmlzY3VzIHdhdmUgYXQgdG9wXG4gICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKG5vdyAqIDAuMDA2ICogTWF0aC5tYXgoMC42LCBhZ2l0YXRpb24pKSAqIDIuNTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4zNSk7XG4gICAgZy5maWxsRWxsaXBzZSh0dWJlLnggKyB0dWJlLncgKiAwLjUsIGxpcVRvcCArIDIgKyB3YXZlICogMC40LCB0dWJlLncgKiAwLjkyLCA2KTtcblxuICAgIC8vIFNwZWN1bGFyIHZlcnRpY2FsIGdsYXNzIGhpZ2hsaWdodFxuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjIyKTtcbiAgICBnLmZpbGxSZWN0KHR1YmUueCArIHR1YmUudyAqIDAuMTQsIHR1YmUueSArIDYsIE1hdGgubWF4KDMsIHR1YmUudyAqIDAuMSksIHR1YmUuaCAtIDEyKTtcblxuICAgIC8vIEFuaW1hdGVkIHJpc2luZyBidWJibGVzIGluc2lkZSBsaXF1aWRcbiAgICBmb3IgKGNvbnN0IGIgb2YgYnViYmxlcykge1xuICAgICAgYi55IC09IGIuc3BlZWQgKiBNYXRoLm1heCgwLjQsIGFnaXRhdGlvbikgKiBkdDtcbiAgICAgIGlmIChiLnkgPCAwLjA0KSB7XG4gICAgICAgIGIueSA9IDAuOTY7XG4gICAgICAgIGIueCA9IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC43MjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGJ4ID0gdHViZS54ICsgYi54ICogdHViZS53O1xuICAgICAgY29uc3QgYnkgPSBsaXFUb3AgKyBiLnkgKiBsaXFIO1xuICAgICAgaWYgKGJ5ID4gbGlxVG9wICsgNCAmJiBieSA8IHR1YmUueSArIHR1YmUuaCAtIDQpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNTUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCBiLnIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29udHJvbHMoc25hcDogU2ltU25hcHNob3QsIG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuc2ltLmdldFJlY2lwZSgpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmNvbnRyb2xzR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFRlbXAgc2xpZGVyXG4gICAgdGhpcy50ZW1wU2xpZGVyVmFsLnNldFRleHQoYCR7TWF0aC5yb3VuZChzbmFwLnRhcmdldFRlbXApfVx1MDBCMENgKTtcbiAgICBjb25zdCB0ZW1wSW5Td2VldCA9IHNuYXAudGFyZ2V0VGVtcCA+PSByLnRlbXBTd2VldE1pbiAmJiBzbmFwLnRhcmdldFRlbXAgPD0gci50ZW1wU3dlZXRNYXg7XG4gICAgdGhpcy50ZW1wU2xpZGVyVmFsLnNldENvbG9yKFxuICAgICAgc25hcC50YXJnZXRUZW1wID49IHIudGVtcERhbmdlciA/ICcjZmJiZjI0JyA6IHRlbXBJblN3ZWV0ID8gJyMzNGQzOTknIDogJyMzOGJkZjgnXG4gICAgKTtcbiAgICB0aGlzLmRyYXdTbGlkZXIoXG4gICAgICBnLFxuICAgICAgdGhpcy50ZW1wU2xpZGVyUmVjdCxcbiAgICAgIHIudGVtcE1pbixcbiAgICAgIHIudGVtcE1heCxcbiAgICAgIHNuYXAudGFyZ2V0VGVtcCxcbiAgICAgIHIudGVtcFN3ZWV0TWluLFxuICAgICAgci50ZW1wU3dlZXRNYXgsXG4gICAgICByLnRlbXBEYW5nZXJcbiAgICApO1xuXG4gICAgLy8gU3RpciBzbGlkZXJcbiAgICB0aGlzLnN0aXJTbGlkZXJWYWwuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHNuYXAuc3RpclJhdGUpfSBSUE1gKTtcbiAgICBjb25zdCBzdGlySW5Td2VldCA9IHNuYXAuc3RpclJhdGUgPj0gci5zdGlyU3dlZXRNaW4gJiYgc25hcC5zdGlyUmF0ZSA8PSByLnN0aXJTd2VldE1heDtcbiAgICB0aGlzLnN0aXJTbGlkZXJWYWwuc2V0Q29sb3IoXG4gICAgICBzbmFwLnN0aXJSYXRlID4gci5zdGlyU3dlZXRNYXggPyAnI2Y0M2Y1ZScgOiBzdGlySW5Td2VldCA/ICcjMzRkMzk5JyA6ICcjMzhiZGY4J1xuICAgICk7XG4gICAgdGhpcy5kcmF3U2xpZGVyKFxuICAgICAgZyxcbiAgICAgIHRoaXMuc3RpclNsaWRlclJlY3QsXG4gICAgICByLnN0aXJNaW4sXG4gICAgICByLnN0aXJNYXgsXG4gICAgICBzbmFwLnN0aXJSYXRlLFxuICAgICAgci5zdGlyU3dlZXRNaW4sXG4gICAgICByLnN0aXJTd2VldE1heCxcbiAgICAgIHIuc3RpclN3ZWV0TWF4ICsgMVxuICAgICk7XG5cbiAgICAvLyBQdXJpZmljYXRpb24gc3RhZ2UgYnV0dG9uc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnN0YWdlQnRuc1tpXTtcbiAgICAgIGNvbnN0IHN0ID0gc25hcC5wdXJpZmljYXRpb25TdGFnZXNbaV07XG4gICAgICBjb25zdCBwcmV2RG9uZSA9IGkgPT09IDAgfHwgc25hcC5wdXJpZmljYXRpb25TdGFnZXNbaSAtIDFdLmNvbXBsZXRlZDtcbiAgICAgIGNvbnN0IHJlYWR5ID0gcHJldkRvbmUgJiYgIXN0LmNvbXBsZXRlZCAmJiAhc3QuYWN0aXZlICYmIHNuYXAucmVhY3Rpb25Qcm9ncmVzcyA+PSBzdC51bmxvY2tQcm9ncmVzcztcbiAgICAgIGNvbnN0IGJ3ID0gYnRuLnJlY3QudztcbiAgICAgIGNvbnN0IGJoID0gYnRuLnJlY3QuaDtcbiAgICAgIGJ0bi5iZy5jbGVhcigpO1xuXG4gICAgICBsZXQgYm9yZGVyQ29sID0gMHgzMzQxNTU7XG4gICAgICBsZXQgZmlsbENvbCA9IDB4MGYxNzJhO1xuICAgICAgaWYgKHN0LmNvbXBsZXRlZCkge1xuICAgICAgICBib3JkZXJDb2wgPSAweDEwYjk4MTtcbiAgICAgICAgZmlsbENvbCA9IDB4MDY0ZTNiO1xuICAgICAgICBidG4uc3ViLnNldFRleHQoJ0RPTkUgXHUyNzEzJykuc2V0Q29sb3IoJyM2ZWU3YjcnKTtcbiAgICAgIH0gZWxzZSBpZiAoc3QuYWN0aXZlKSB7XG4gICAgICAgIGJvcmRlckNvbCA9IDB4MzhiZGY4O1xuICAgICAgICBmaWxsQ29sID0gMHgwYzRhNmU7XG4gICAgICAgIGJ0bi5zdWIuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHN0LnByb2dyZXNzICogMTAwKX0lYCkuc2V0Q29sb3IoJyM3ZGQzZmMnKTtcbiAgICAgIH0gZWxzZSBpZiAocmVhZHkpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKG5vdyAqIDAuMDEpO1xuICAgICAgICBib3JkZXJDb2wgPSAweDM0ZDM5OTtcbiAgICAgICAgZmlsbENvbCA9IDB4MDY1ZjQ2O1xuICAgICAgICBidG4uYmcubGluZVN0eWxlKDMsIDB4MzRkMzk5LCBwdWxzZSk7XG4gICAgICAgIGJ0bi5zdWIuc2V0VGV4dCgnUkVBRFkhJykuc2V0Q29sb3IoJyM2ZWU3YjcnKTtcbiAgICAgIH0gZWxzZSBpZiAocHJldkRvbmUpIHtcbiAgICAgICAgYnRuLnN1Yi5zZXRUZXh0KGAke01hdGgucm91bmQoc3QudW5sb2NrUHJvZ3Jlc3MgKiAxMDApfSUgUlhOYCkuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi5zdWIuc2V0VGV4dCgnTE9DS0VEJykuc2V0Q29sb3IoJyM0NzU1NjknKTtcbiAgICAgIH1cblxuICAgICAgYnRuLmJnLmZpbGxTdHlsZShmaWxsQ29sLCAwLjkyKTtcbiAgICAgIGJ0bi5iZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCA4KTtcbiAgICAgIGJ0bi5iZy5saW5lU3R5bGUoMiwgYm9yZGVyQ29sLCAwLjk1KTtcbiAgICAgIGJ0bi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDgpO1xuXG4gICAgICAvLyBBY3RpdmUgcHJvZ3Jlc3MgYmFyIGluc2lkZSBidXR0b25cbiAgICAgIGlmIChzdC5hY3RpdmUpIHtcbiAgICAgICAgYnRuLmJnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC40KTtcbiAgICAgICAgYnRuLmJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyICsgMiwgYmggLyAyIC0gNywgKGJ3IC0gNCkgKiBzdC5wcm9ncmVzcywgNSwgMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29vbGluZyBidXR0b24gY29vbGRvd24gLyB1cmdlbnQgcHVsc2UgcmluZ1xuICAgIHRoaXMuY29vbGluZ1JpbmdHZnguY2xlYXIoKTtcbiAgICBjb25zdCBpbWdSID0gdGhpcy5jb29saW5nQnRuSW1nLmRpc3BsYXlXaWR0aCAqIDAuNTtcbiAgICBpZiAoc25hcC5jb29saW5nQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmNvb2xpbmdTdWJUZXh0LnNldFRleHQoYFJFQ0hBUkdFICR7c25hcC5jb29saW5nQ29vbGRvd24udG9GaXhlZCgxKX1zYCkuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICAgIHRoaXMuY29vbGluZ0J0bkltZy5zZXRBbHBoYSgwLjU1KTtcbiAgICAgIGNvbnN0IGZyYWMgPSAxIC0gc25hcC5jb29saW5nQ29vbGRvd24gLyBNYXRoLm1heCgzLCA1LjUgLSB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLmNvbmRlbnNlciAqIDEuMSk7XG4gICAgICB0aGlzLmNvb2xpbmdSaW5nR2Z4LmxpbmVTdHlsZSg0LCAweDM4YmRmOCwgMC44NSk7XG4gICAgICB0aGlzLmNvb2xpbmdSaW5nR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5jb29saW5nUmluZ0dmeC5hcmMoXG4gICAgICAgIHRoaXMuY29vbGluZ0J0bkltZy54LFxuICAgICAgICB0aGlzLmNvb2xpbmdCdG5JbWcueSxcbiAgICAgICAgaW1nUiArIDQsXG4gICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBmcmFjLFxuICAgICAgICBmYWxzZVxuICAgICAgKTtcbiAgICAgIHRoaXMuY29vbGluZ1JpbmdHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvb2xpbmdCdG5JbWcuc2V0QWxwaGEoMSk7XG4gICAgICBjb25zdCB1cmdlbnQgPSBzbmFwLnRlbXBJbkRhbmdlciB8fCBzbmFwLnByZXNzdXJlSW5EYW5nZXIgfHwgc25hcC50aGVybWFsU3Bpa2VUaW1lciA+IDA7XG4gICAgICB0aGlzLmNvb2xpbmdTdWJUZXh0XG4gICAgICAgIC5zZXRUZXh0KHVyZ2VudCA/ICdTTEFNIE5PVyEgW1NQQUNFXScgOiB0aGlzLmlzVG91Y2hEZXZpY2UgPyAnVEFQIFRPIENPT0wnIDogJ1JFQURZIFtTUEFDRSAvIENdJylcbiAgICAgICAgLnNldENvbG9yKHVyZ2VudCA/ICcjZmJiZjI0JyA6ICcjMzhiZGY4Jyk7XG4gICAgICBpZiAodXJnZW50KSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC40ICsgMC42ICogTWF0aC5zaW4obm93ICogMC4wMTUpO1xuICAgICAgICB0aGlzLmNvb2xpbmdSaW5nR2Z4LmxpbmVTdHlsZSg0LCAweGY1OWUwYiwgcHVsc2UpO1xuICAgICAgICB0aGlzLmNvb2xpbmdSaW5nR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLmNvb2xpbmdCdG5JbWcueCwgdGhpcy5jb29saW5nQnRuSW1nLnksIGltZ1IgKyA1KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbGlkZXIoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHJlY3Q6IFNsaWRlclJlY3QsXG4gICAgbWluOiBudW1iZXIsXG4gICAgbWF4OiBudW1iZXIsXG4gICAgdmFsOiBudW1iZXIsXG4gICAgc3dlZXRNaW46IG51bWJlcixcbiAgICBzd2VldE1heDogbnVtYmVyLFxuICAgIGRhbmdlckF0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdHJhY2tIID0gMTA7XG4gICAgY29uc3QgY3kgPSByZWN0LnkgKyByZWN0LmggKiAwLjU7XG4gICAgY29uc3QgcmFuZ2UgPSBNYXRoLm1heCgxLCBtYXggLSBtaW4pO1xuICAgIGNvbnN0IHRvWCA9ICh2OiBudW1iZXIpID0+IHJlY3QueCArIFBoYXNlci5NYXRoLkNsYW1wKCh2IC0gbWluKSAvIHJhbmdlLCAwLCAxKSAqIHJlY3QudztcblxuICAgIC8vIEJhc2UgdHJhY2tcbiAgICBnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocmVjdC54LCBjeSAtIHRyYWNrSCAvIDIsIHJlY3QudywgdHJhY2tILCA1KTtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDMzNDE1NSwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHJlY3QueCwgY3kgLSB0cmFja0ggLyAyLCByZWN0LncsIHRyYWNrSCwgNSk7XG5cbiAgICAvLyBPcHRpbWFsIGdyZWVuIHN3ZWV0LXNwb3QgYmFyXG4gICAgY29uc3Qgc3gxID0gdG9YKHN3ZWV0TWluKTtcbiAgICBjb25zdCBzeDIgPSB0b1goc3dlZXRNYXgpO1xuICAgIGcuZmlsbFN0eWxlKDB4MTBiOTgxLCAwLjg1KTtcbiAgICBnLmZpbGxSZWN0KHN4MSwgY3kgLSB0cmFja0ggLyAyICsgMSwgTWF0aC5tYXgoNCwgc3gyIC0gc3gxKSwgdHJhY2tIIC0gMik7XG5cbiAgICAvLyBEYW5nZXIgcmVkL2FtYmVyIGJhclxuICAgIGlmIChkYW5nZXJBdCA8IG1heCkge1xuICAgICAgY29uc3QgZHgxID0gdG9YKGRhbmdlckF0KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAwLjcyKTtcbiAgICAgIGcuZmlsbFJlY3QoZHgxLCBjeSAtIHRyYWNrSCAvIDIgKyAxLCBNYXRoLm1heCg0LCByZWN0LnggKyByZWN0LncgLSBkeDEpLCB0cmFja0ggLSAyKTtcbiAgICB9XG5cbiAgICAvLyBHbG93aW5nIHRodW1iIGtub2JcbiAgICBjb25zdCB0eCA9IHRvWCh2YWwpO1xuICAgIGcuZmlsbFN0eWxlKDB4MGVhNWU5LCAwLjMpO1xuICAgIGcuZmlsbENpcmNsZSh0eCwgY3ksIDE1KTtcbiAgICBnLmZpbGxTdHlsZSgweGY4ZmFmYywgMSk7XG4gICAgZy5maWxsQ2lyY2xlKHR4LCBjeSwgMTApO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHgzOGJkZjgsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHR4LCBjeSwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA5MDA7XG5cbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRpbS5maWxsU3R5bGUoMHgwNDA5MTEsIDAuNzYpO1xuICAgIGRpbS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNTIwIDogNjAwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggLSAyOCwgY29tcGFjdCA/IDI3NSA6IDM0MCk7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MGIxNTI0LCAwLjk2KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIGNhcmQubGluZVN0eWxlKDIsIDB4MjJkM2VlLCAwLjg1KTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG5cbiAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjM2LCAnRklORS1DSEVNSUNBTCBQUk9DRVNTIENPTlRST0wnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGQudGV4dChjeCwgY3kgLSBjYXJkSCAqIDAuMTgsICdZSUVMRCBNQVNURVJZIExBQicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzMwcHgnIDogJzQycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViID0gdGhpcy5hZGQudGV4dChcbiAgICAgIGN4LFxuICAgICAgY3kgKyBjYXJkSCAqIDAuMDEsXG4gICAgICAnQmFsYW5jZSBUZW1wZXJhdHVyZSwgU3RpciBSYXRlICYgUHVyaWZpY2F0aW9uIHRvIGJlYXQgPjkwJSBZaWVsZC5cXG5Bdm9pZCBzaWRlIHJlYWN0aW9ucywgc3BpbGxzLCBhbmQgdGhlcm1hbCBydW5hd2F5cyB0byB3aW4gR3JhbnRzIScsXG4gICAgICB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDUsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGNvbnRyb2xzSGludCA9IHRoaXMuYWRkLnRleHQoXG4gICAgICBjeCxcbiAgICAgIGN5ICsgY2FyZEggKiAwLjE4LFxuICAgICAgdGhpcy5pc1RvdWNoRGV2aWNlXG4gICAgICAgID8gJ0RyYWcgc2xpZGVycyBcdTIwMjIgVGFwIDEtMi0zIHRvIHB1cmlmeSBcdTIwMjIgVGFwIENvb2xpbmcgQ29pbHMgb24gc3Bpa2VzJ1xuICAgICAgICA6ICdEcmFnIHNsaWRlcnMgb3IgV0FTRC9BcnJvd3MgXHUyMDIyIEtleXMgMS0yLTMgUHVyaWZ5IFx1MjAyMiBTUEFDRSBDb29saW5nIENvaWxzJyxcbiAgICAgIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH1cbiAgICApLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAyMzAgOiAyNzA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NiA6IDUyO1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4zNDtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKDB4MTBiOTgxLCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEwKTtcbiAgICBidG5CZy5saW5lU3R5bGUoMiwgMHg2ZWU3YjcsIDEpO1xuICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG5cbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTVEFSVCA2MHMgV0FSTVVQJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTZweCcgOiAnMTlweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzA0MTIwYycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgYnRuWSwgW2J0bkJnLCBidG5UeHRdKTtcbiAgICBzdGFydEJ0bi5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5IKSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBzdGFydEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0UmVjaXBlKCdhc3BpcmluX3dhcm11cCcpKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZChbZGltLCBjYXJkLCBiYWRnZSwgdGl0bGUsIHN1YiwgY29udHJvbHNIaW50LCBzdGFydEJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN1bW1hcnlPdmVybGF5KHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA5MDA7XG4gICAgY29uc3QgciA9IHRoaXMuc2ltLmdldFJlY2lwZSgpO1xuXG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBkaW0uZmlsbFN0eWxlKDB4MDQwOTExLCAwLjgpO1xuICAgIGRpbS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNTQwIDogNjIwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggLSAyNCwgY29tcGFjdCA/IDMxMCA6IDM5MCk7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTtcblxuICAgIGNvbnN0IHdvbkdyYW50ID0gc25hcC5ncmFudEVhcm5lZCA+IDA7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgwYjE1MjQsIDAuOTcpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgY2FyZC5saW5lU3R5bGUoMiwgd29uR3JhbnQgPyAweDM0ZDM5OSA6IDB4MzhiZGY4LCAwLjkpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkLnRleHQoXG4gICAgICBjeCxcbiAgICAgIGN5IC0gY2FyZEggKiAwLjM5LFxuICAgICAgd29uR3JhbnQgPyAnU1lOVEhFU0lTIE9QVElNSVpFRCBcdTIwMTQgR1JBTlQgRUFSTkVEIScgOiAnQkFUQ0ggQ09NUExFVEUgXHUyMDE0IFlJRUxEIFJFUE9SVCcsXG4gICAgICB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMThweCcgOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogd29uR3JhbnQgPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCcsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJpZ1lpZWxkID0gdGhpcy5hZGQudGV4dChcbiAgICAgIGN4LFxuICAgICAgY3kgLSBjYXJkSCAqIDAuMTksXG4gICAgICBgJHtzbmFwLnBlcmNlbnRZaWVsZC50b0ZpeGVkKDEpfSUgWUlFTEQgICgke3NuYXAuYWN0dWFsR3JhbXMudG9GaXhlZCgxKX1nIC8gJHtzbmFwLnRoZW9yZXRpY2FsR3JhbXMudG9GaXhlZCgxKX1nKWAsXG4gICAgICB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgfVxuICAgICkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBncmFudExpbmUgPSB0aGlzLmFkZC50ZXh0KFxuICAgICAgY3gsXG4gICAgICBjeSAtIGNhcmRIICogMC4wNCxcbiAgICAgIHdvbkdyYW50XG4gICAgICAgID8gYCskJHtzbmFwLmdyYW50RWFybmVkfSBSZXNlYXJjaCBHcmFudCBBd2FyZGVkISAoVG90YWw6ICQke3RoaXMuc2F2ZURhdGEuZ3JhbnRzfSlgXG4gICAgICAgIDogc25hcC5vdmVyaGVhdGVkXG4gICAgICAgID8gJ092ZXJoZWF0IGJvaWxvdmVyIHZvaWRlZCB0aGUgUmVzZWFyY2ggR3JhbnQgXHUyMDE0IHNsYW0gQ29vbGluZyBDb2lscyBlYXJsaWVyISdcbiAgICAgICAgOiBgTmVlZCA+PSA5MC4wJSB5aWVsZCB3aXRob3V0IG92ZXJoZWF0aW5nIHRvIGVhcm4gJCR7ci5ncmFudFJld2FyZH0gR3JhbnQuYCxcbiAgICAgIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB3b25HcmFudCA/ICcjZmJiZjI0JyA6ICcjZmRhNGFmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfVxuICAgICkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBicmVha2Rvd24gPSB0aGlzLmFkZC50ZXh0KFxuICAgICAgY3gsXG4gICAgICBjeSArIGNhcmRIICogMC4xMyxcbiAgICAgIGBQdXJpdHk6ICR7TWF0aC5yb3VuZChzbmFwLnB1cml0eSl9JSAgIHwgICBTaWRlIFJ4bjogLSR7c25hcC5zaWRlUmVhY3Rpb25Mb3NzRy50b0ZpeGVkKDEpfWcgICB8ICAgU3BpbGxzOiAtJHtzbmFwLnNwaWxsTG9zc0cudG9GaXhlZCgxKX1nICAgfCAgIEZpbHRyYXRpb246IC0ke3NuYXAuZmlsdHJhdGlvbkxvc3NHLnRvRml4ZWQoMSl9Z2AsXG4gICAgICB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4zMztcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDE1MCA6IDE3NTtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQyIDogNDY7XG5cbiAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMubWFrZUFjdGlvbkJ1dHRvbihjeCAtIGJ0blcgKiAwLjYyLCBidG5ZLCBidG5XLCBidG5ILCAnUlVOIEFHQUlOJywgMHgwZWE1ZTksICcjMDMxNTIyJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydFJlY2lwZSh0aGlzLmN1cnJlbnRSZWNpcGVJZCk7XG4gICAgfSk7XG4gICAgY29uc3Qgc2hvcEJ0biA9IHRoaXMubWFrZUFjdGlvbkJ1dHRvbihjeCArIGJ0blcgKiAwLjYyLCBidG5ZLCBidG5XLCBidG5ILCAnTEFCIFNIT1AnLCAweGY1OWUwYiwgJyMxYzEyMDMnLCAoKSA9PiB7XG4gICAgICB0aGlzLm9wZW5TaG9wKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmFkZChbZGltLCBjYXJkLCBoZWFkZXIsIGJpZ1lpZWxkLCBncmFudExpbmUsIGJyZWFrZG93biwgcmV0cnlCdG4sIHNob3BCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblNob3AoKTogdm9pZCB7XG4gICAgdGhpcy5zaG9wT3BlbiA9IHRydWU7XG4gICAgdGhpcy5idWlsZFNob3BPdmVybGF5KCk7XG4gICAgdGhpcy5zaG9wT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZVNob3AoKTogdm9pZCB7XG4gICAgdGhpcy5zaG9wT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc2hvcE92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2hvcE92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zaG9wT3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA5MDA7XG5cbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRpbS5maWxsU3R5bGUoMHgwNDA5MTEsIDAuODQpO1xuICAgIGRpbS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDI0LCBjb21wYWN0ID8gNzYwIDogODYwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggLSAyMCwgY29tcGFjdCA/IDM1MCA6IDUwMCk7XG4gICAgY29uc3QgbGVmdCA9ICh3IC0gY2FyZFcpICogMC41O1xuICAgIGNvbnN0IHRvcCA9IChoIC0gY2FyZEgpICogMC41O1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgwYjE1MjQsIDAuOTgpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgY2FyZFcsIGNhcmRILCAxNCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuODUpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QobGVmdCwgdG9wLCBjYXJkVywgY2FyZEgsIDE0KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGQudGV4dChsZWZ0ICsgMjAsIHRvcCArIDI0LCAnUkVTRUFSQ0ggR1JBTlRTICYgU1lOVEhFU0lTIFBMQU5UJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTZweCcgOiAnMjJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBncmFudFR4dCA9IHRoaXMuYWRkLnRleHQobGVmdCArIGNhcmRXIC0gMTEwLCB0b3AgKyAyNCwgYEdSQU5UUzogJCR7dGhpcy5zYXZlRGF0YS5ncmFudHN9YCwge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMubWFrZUFjdGlvbkJ1dHRvbihsZWZ0ICsgY2FyZFcgLSA1MiwgdG9wICsgMjQsIDgwLCAzMiwgJ0NMT1NFJywgMHgzMzQxNTUsICcjZjhmYWZjJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZVNob3AoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2hvcE92ZXJsYXkuYWRkKFtkaW0sIGNhcmQsIHRpdGxlLCBncmFudFR4dCwgY2xvc2VCdG5dKTtcblxuICAgIC8vIExlZnQgY29sdW1uOiBVcGdyYWRlc1xuICAgIGNvbnN0IGNvbFcgPSAoY2FyZFcgLSA0OCkgKiAwLjQ3O1xuICAgIGNvbnN0IHVwWCA9IGxlZnQgKyAxODtcbiAgICBjb25zdCByZWNYID0gbGVmdCArIGNvbFcgKyAzMDtcbiAgICBjb25zdCBzdGFydFkgPSB0b3AgKyAoY29tcGFjdCA/IDU0IDogNjgpO1xuXG4gICAgY29uc3QgdXBIZHIgPSB0aGlzLmFkZC50ZXh0KHVwWCwgc3RhcnRZLCAnRVFVSVBNRU5UIFVQR1JBREVTJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgfSk7XG4gICAgY29uc3QgcmVjSGRyID0gdGhpcy5hZGQudGV4dChyZWNYLCBzdGFydFksICdDSEVNSUNBTCBTWU5USEVTRVMnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICB9KTtcbiAgICB0aGlzLnNob3BPdmVybGF5LmFkZChbdXBIZHIsIHJlY0hkcl0pO1xuXG4gICAgY29uc3Qgcm93SCA9IChjYXJkSCAtIChjb21wYWN0ID8gODQgOiAxMTApKSAvIDM7XG4gICAgVVBHUkFERVMuZm9yRWFjaCgodXAsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeSA9IHN0YXJ0WSArIDI0ICsgaWR4ICogcm93SDtcbiAgICAgIGNvbnN0IGx2bCA9IHRoaXMuc2F2ZURhdGEudXBncmFkZXNbdXAua2V5XTtcbiAgICAgIGNvbnN0IG1heGVkID0gbHZsID49IHVwLm1heExldmVsO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IHVwLmNvc3RzW2x2bF07XG4gICAgICBjb25zdCBjYW5CdXkgPSAhbWF4ZWQgJiYgdGhpcy5zYXZlRGF0YS5ncmFudHMgPj0gY29zdDtcblxuICAgICAgY29uc3QgYm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJveC5maWxsU3R5bGUoMHgxMTFlMzMsIDAuOTUpO1xuICAgICAgYm94LmZpbGxSb3VuZGVkUmVjdCh1cFgsIHksIGNvbFcsIHJvd0ggLSA4LCA4KTtcbiAgICAgIGJveC5saW5lU3R5bGUoMSwgMHgxZTI5M2IsIDEpO1xuICAgICAgYm94LnN0cm9rZVJvdW5kZWRSZWN0KHVwWCwgeSwgY29sVywgcm93SCAtIDgsIDgpO1xuXG4gICAgICBjb25zdCBubSA9IHRoaXMuYWRkLnRleHQodXBYICsgMTAsIHkgKyA4LCBgJHt1cC5uYW1lfSAoTHYuJHtsdmx9LyR7dXAubWF4TGV2ZWx9KWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGRlc2MgPSB0aGlzLmFkZC50ZXh0KHVwWCArIDEwLCB5ICsgKGNvbXBhY3QgPyAyNSA6IDMwKSwgdXAuZGVzY3JpcHRpb24sIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNvbFcgLSAxMDIgfSxcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBidXlMYWJlbCA9IG1heGVkID8gJ01BWEVEJyA6IGAkJHtjb3N0fWA7XG4gICAgICBjb25zdCBidXlCdG4gPSB0aGlzLm1ha2VBY3Rpb25CdXR0b24oXG4gICAgICAgIHVwWCArIGNvbFcgLSA0NixcbiAgICAgICAgeSArIChyb3dIIC0gOCkgKiAwLjUsXG4gICAgICAgIDc2LFxuICAgICAgICBjb21wYWN0ID8gMzAgOiAzNCxcbiAgICAgICAgYnV5TGFiZWwsXG4gICAgICAgIG1heGVkID8gMHgxZTI5M2IgOiBjYW5CdXkgPyAweDEwYjk4MSA6IDB4MzM0MTU1LFxuICAgICAgICBtYXhlZCA/ICcjNjQ3NDhiJyA6IGNhbkJ1eSA/ICcjMDQxMjBjJyA6ICcjOTRhM2I4JyxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIGlmICghY2FuQnV5KSByZXR1cm47XG4gICAgICAgICAgdGhpcy5zYXZlRGF0YS5ncmFudHMgLT0gY29zdDtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzW3VwLmtleV0gPSBsdmwgKyAxO1xuICAgICAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9ncmFudF9jaGltZScsIDAuNjUpO1xuICAgICAgICAgIHRoaXMuYnVpbGRTaG9wT3ZlcmxheSgpO1xuICAgICAgICB9XG4gICAgICApO1xuXG4gICAgICB0aGlzLnNob3BPdmVybGF5LmFkZChbYm94LCBubSwgZGVzYywgYnV5QnRuXSk7XG4gICAgfSk7XG5cbiAgICAvLyBSaWdodCBjb2x1bW46IDQgUmVjaXBlc1xuICAgIGNvbnN0IHJlY1Jvd0ggPSAoY2FyZEggLSAoY29tcGFjdCA/IDg0IDogMTEwKSkgLyBSRUNJUEVTLmxlbmd0aDtcbiAgICBSRUNJUEVTLmZvckVhY2goKHJlYzogU3ludGhlc2lzUmVjaXBlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHkgPSBzdGFydFkgKyAyNCArIGlkeCAqIHJlY1Jvd0g7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRSZWNpcGVzLmluY2x1ZGVzKHJlYy5pZCk7XG4gICAgICBjb25zdCBjYW5VbmxvY2sgPSAhdW5sb2NrZWQgJiYgdGhpcy5zYXZlRGF0YS5ncmFudHMgPj0gcmVjLnVubG9ja0Nvc3Q7XG4gICAgICBjb25zdCBiZXN0ID0gdGhpcy5zYXZlRGF0YS5iZXN0WWllbGRzW3JlYy5pZF07XG5cbiAgICAgIGNvbnN0IGJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBib3guZmlsbFN0eWxlKHJlYy5pZCA9PT0gdGhpcy5jdXJyZW50UmVjaXBlSWQgPyAweDBjMmMzZiA6IDB4MTExZTMzLCAwLjk1KTtcbiAgICAgIGJveC5maWxsUm91bmRlZFJlY3QocmVjWCwgeSwgY29sVywgcmVjUm93SCAtIDYsIDgpO1xuICAgICAgYm94LmxpbmVTdHlsZSgxLCB1bmxvY2tlZCA/IDB4MzhiZGY4IDogMHgzMzQxNTUsIDAuODUpO1xuICAgICAgYm94LnN0cm9rZVJvdW5kZWRSZWN0KHJlY1gsIHksIGNvbFcsIHJlY1Jvd0ggLSA2LCA4KTtcblxuICAgICAgY29uc3Qgbm0gPSB0aGlzLmFkZC50ZXh0KHJlY1ggKyAxMCwgeSArIDYsIGAke3JlYy5uYW1lfSAoJHtyZWMudGhlb3JldGljYWxHcmFtc31nKWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IG1ldGEgPSB0aGlzLmFkZC50ZXh0KFxuICAgICAgICByZWNYICsgMTAsXG4gICAgICAgIHkgKyAoY29tcGFjdCA/IDIyIDogMjYpLFxuICAgICAgICBgJHtyZWMudGVtcFN3ZWV0TWlufS0ke3JlYy50ZW1wU3dlZXRNYXh9XHUwMEIwQyBcdTIwMjIgR3JhbnQgKyQke3JlYy5ncmFudFJld2FyZH0ke2Jlc3QgIT09IHVuZGVmaW5lZCA/IGAgXHUyMDIyIEJlc3QgJHtiZXN0fSVgIDogJyd9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICAgIH1cbiAgICAgICk7XG5cbiAgICAgIGNvbnN0IGFjdGlvbkxhYmVsID0gdW5sb2NrZWQgPyAnUlVOJyA6IGAkJHtyZWMudW5sb2NrQ29zdH1gO1xuICAgICAgY29uc3QgYWN0aW9uQnRuID0gdGhpcy5tYWtlQWN0aW9uQnV0dG9uKFxuICAgICAgICByZWNYICsgY29sVyAtIDQ0LFxuICAgICAgICB5ICsgKHJlY1Jvd0ggLSA2KSAqIDAuNSxcbiAgICAgICAgNzQsXG4gICAgICAgIGNvbXBhY3QgPyAyOCA6IDM0LFxuICAgICAgICBhY3Rpb25MYWJlbCxcbiAgICAgICAgdW5sb2NrZWQgPyAweDBlYTVlOSA6IGNhblVubG9jayA/IDB4ZjU5ZTBiIDogMHgzMzQxNTUsXG4gICAgICAgIHVubG9ja2VkID8gJyMwMzE1MjInIDogY2FuVW5sb2NrID8gJyMxYzEyMDMnIDogJyM5NGEzYjgnLFxuICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgICAgICB0aGlzLnN0YXJ0UmVjaXBlKHJlYy5pZCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChjYW5VbmxvY2spIHtcbiAgICAgICAgICAgIHRoaXMuc2F2ZURhdGEuZ3JhbnRzIC09IHJlYy51bmxvY2tDb3N0O1xuICAgICAgICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFJlY2lwZXMucHVzaChyZWMuaWQpO1xuICAgICAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfZ3JhbnRfY2hpbWUnLCAwLjcyKTtcbiAgICAgICAgICAgIHRoaXMuc3RhcnRSZWNpcGUocmVjLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICk7XG5cbiAgICAgIHRoaXMuc2hvcE92ZXJsYXkuYWRkKFtib3gsIG5tLCBtZXRhLCBhY3Rpb25CdG5dKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZUFjdGlvbkJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsSGV4OiBudW1iZXIsXG4gICAgdGV4dENvbG9yOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKGZpbGxIZXgsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGggPCAzNCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IHRleHRDb2xvcixcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHksIFtiZywgdHh0XSk7XG4gICAgYy5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC13IC8gMiwgLWggLyAyLCB3LCBoKSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgOTAwO1xuICAgIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCB0b3BIID0gUGhhc2VyLk1hdGguQ2xhbXAoaCAqIDAuMTI1LCA1MCwgNzIpO1xuICAgIGNvbnN0IGJvdEggPSBQaGFzZXIuTWF0aC5DbGFtcChoICogMC4wNjgsIDI4LCAzOCk7XG4gICAgY29uc3QgbWFpblRvcCA9IHRvcEggKyA4O1xuICAgIGNvbnN0IG1haW5IID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wSCAtIGJvdEggLSAxNik7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGNvdmVyIGZpdFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIERyYXcgc3RydWN0dXJhbCBkYXJrLXNsYXRlIGRhc2hib2FyZCBwYW5lbHNcbiAgICBjb25zdCBwID0gdGhpcy5wYW5lbEdmeDtcbiAgICBwLmNsZWFyKCk7XG5cbiAgICAvLyBUb3AgdGVsZW1ldHJ5IGhlYWRlciBwbGF0ZVxuICAgIHAuZmlsbFN0eWxlKDB4MDcxMDFkLCAwLjkpO1xuICAgIHAuZmlsbFJvdW5kZWRSZWN0KHBhZFgsIDYsIHcgLSBwYWRYICogMiwgdG9wSCAtIDYsIDEwKTtcbiAgICBwLmxpbmVTdHlsZSgxLjUsIDB4MWUzYTVmLCAwLjkpO1xuICAgIHAuc3Ryb2tlUm91bmRlZFJlY3QocGFkWCwgNiwgdyAtIHBhZFggKiAyLCB0b3BIIC0gNiwgMTApO1xuXG4gICAgLy8gQm90dG9tIHN0YXR1cyBiYXIgcGxhdGVcbiAgICBwLmZpbGxTdHlsZSgweDA3MTAxZCwgMC45KTtcbiAgICBwLmZpbGxSb3VuZGVkUmVjdChwYWRYLCBoIC0gYm90SCAtIDQsIHcgLSBwYWRYICogMiwgYm90SCwgOCk7XG4gICAgcC5saW5lU3R5bGUoMSwgMHgxZTNhNWYsIDAuODUpO1xuICAgIHAuc3Ryb2tlUm91bmRlZFJlY3QocGFkWCwgaCAtIGJvdEggLSA0LCB3IC0gcGFkWCAqIDIsIGJvdEgsIDgpO1xuXG4gICAgLy8gMyBtYWluIGNvbHVtbnNcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IHVzYWJsZVcgPSB3IC0gcGFkWCAqIDIgLSBnYXAgKiAyO1xuICAgIGNvbnN0IGNvbDFXID0gTWF0aC5yb3VuZCh1c2FibGVXICogMC4zMCk7XG4gICAgY29uc3QgY29sMlcgPSBNYXRoLnJvdW5kKHVzYWJsZVcgKiAwLjM2KTtcbiAgICBjb25zdCBjb2wzVyA9IHVzYWJsZVcgLSBjb2wxVyAtIGNvbDJXO1xuXG4gICAgY29uc3QgY29sMVggPSBwYWRYO1xuICAgIGNvbnN0IGNvbDJYID0gY29sMVggKyBjb2wxVyArIGdhcDtcbiAgICBjb25zdCBjb2wzWCA9IGNvbDJYICsgY29sMlcgKyBnYXA7XG5cbiAgICBjb25zdCBkcmF3UGFuZWwgPSAoeDogbnVtYmVyLCB5OiBudW1iZXIsIHB3OiBudW1iZXIsIHBoOiBudW1iZXIpID0+IHtcbiAgICAgIHAuZmlsbFN0eWxlKDB4MDkxMzIyLCAwLjg0KTtcbiAgICAgIHAuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHB3LCBwaCwgMTIpO1xuICAgICAgcC5saW5lU3R5bGUoMS41LCAweDFlM2E1ZiwgMC44KTtcbiAgICAgIHAuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgcHcsIHBoLCAxMik7XG4gICAgfTtcbiAgICBkcmF3UGFuZWwoY29sMVgsIG1haW5Ub3AsIGNvbDFXLCBtYWluSCk7XG4gICAgZHJhd1BhbmVsKGNvbDJYLCBtYWluVG9wLCBjb2wyVywgbWFpbkgpO1xuICAgIGRyYXdQYW5lbChjb2wzWCwgbWFpblRvcCwgY29sM1csIG1haW5IKTtcblxuICAgIC8vIFBvc2l0aW9uIFRvcCBIZWFkZXIgRWxlbWVudHNcbiAgICBjb25zdCBoZHJZID0gNiArICh0b3BIIC0gNikgKiAwLjU7XG4gICAgdGhpcy5yZWNpcGVUaXRsZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihwYWRYICsgMTIsIGhkclkgLSAoY29tcGFjdCA/IDggOiAxMCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE0IDogMTgpO1xuICAgIHRoaXMucmVjaXBlRm9ybXVsYVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihwYWRYICsgMTIsIGhkclkgKyAoY29tcGFjdCA/IDkgOiAxMSkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEwIDogMTEpO1xuXG4gICAgdGhpcy55aWVsZE1haW5UZXh0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIChjb21wYWN0ID8gMC40NCA6IDAuNDYpLCBoZHJZIC0gKGNvbXBhY3QgPyA3IDogOSkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTYpO1xuICAgIHRoaXMueWllbGRGb3JtdWxhVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAoY29tcGFjdCA/IDAuNDQgOiAwLjQ2KSwgaGRyWSArIChjb21wYWN0ID8gOSA6IDExKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gOSA6IDExKTtcblxuICAgIHRoaXMudGltZXJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIChjb21wYWN0ID8gMC42NyA6IDAuNzIpLCBoZHJZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNCA6IDE5KTtcblxuICAgIHRoaXMuZ3JhbnRzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgLSBwYWRYIC0gKGNvbXBhY3QgPyAxNDYgOiAxODYpLCBoZHJZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE1KTtcblxuICAgIGNvbnN0IHNob3BXID0gY29tcGFjdCA/IDc0IDogOTI7XG4gICAgY29uc3QgbXV0ZVcgPSBjb21wYWN0ID8gNTYgOiA2NjtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDMwIDogMzQ7XG5cbiAgICB0aGlzLnNob3BCdG4uc2V0UG9zaXRpb24odyAtIHBhZFggLSBtdXRlVyAtIDEwIC0gc2hvcFcgKiAwLjUsIGhkclkpO1xuICAgIHRoaXMuc2hvcEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5zaG9wQnRuQmcuZmlsbFN0eWxlKDB4MGM0YTZlLCAwLjk1KS5maWxsUm91bmRlZFJlY3QoLXNob3BXIC8gMiwgLWJ0bkggLyAyLCBzaG9wVywgYnRuSCwgNyk7XG4gICAgdGhpcy5zaG9wQnRuQmcubGluZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuOSkuc3Ryb2tlUm91bmRlZFJlY3QoLXNob3BXIC8gMiwgLWJ0bkggLyAyLCBzaG9wVywgYnRuSCwgNyk7XG4gICAgdGhpcy5zaG9wQnRuTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTMpO1xuXG4gICAgdGhpcy5tdXRlQnRuLnNldFBvc2l0aW9uKHcgLSBwYWRYIC0gbXV0ZVcgKiAwLjUgLSA0LCBoZHJZKTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweDFlMjkzYiwgMC45NSkuZmlsbFJvdW5kZWRSZWN0KC1tdXRlVyAvIDIsIC1idG5IIC8gMiwgbXV0ZVcsIGJ0bkgsIDcpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmxpbmVTdHlsZSgxLCAweDQ3NTU2OSwgMC45KS5zdHJva2VSb3VuZGVkUmVjdCgtbXV0ZVcgLyAyLCAtYnRuSCAvIDIsIG11dGVXLCBidG5ILCA3KTtcbiAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG5cbiAgICAvLyBCb3R0b20gc3RhdHVzIGJhciB0ZXh0c1xuICAgIGNvbnN0IGJvdFkgPSBoIC0gYm90SCAqIDAuNSAtIDQ7XG4gICAgdGhpcy5zdGF0dXNUZXh0LnNldFBvc2l0aW9uKHBhZFggKyAxMiwgYm90WSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTMpO1xuICAgIHRoaXMubG9zc1RleHQuc2V0UG9zaXRpb24odyAtIHBhZFggLSAxMiwgYm90WSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEwIDogMTIpO1xuXG4gICAgLy8gQ29sdW1uIDE6IFR3aW4gR2xhc3MgUmVhY3RvciBDb2x1bW5zXG4gICAgY29uc3QgY29sSCA9IG1haW5IICogKGNvbXBhY3QgPyAwLjc4IDogMC44MCk7XG4gICAgY29uc3QgY29sU2NhbGUgPSBNYXRoLm1pbihjb2xIIC8gNTEyLCAoY29sMVcgKiAwLjM2KSAvIDEyOCk7XG4gICAgY29uc3QgZGlzcFcgPSAxMjggKiBjb2xTY2FsZTtcbiAgICBjb25zdCBkaXNwSCA9IDUxMiAqIGNvbFNjYWxlO1xuICAgIGNvbnN0IHJ4Q2VudGVyWSA9IG1haW5Ub3AgKyBtYWluSCAqIDAuNDg7XG4gICAgY29uc3QgbGVmdFggPSBjb2wxWCArIGNvbDFXICogMC4yNztcbiAgICBjb25zdCByaWdodFggPSBjb2wxWCArIGNvbDFXICogMC43MztcblxuICAgIHRoaXMucmVhY3RvckxlZnRJbWcuc2V0UG9zaXRpb24obGVmdFgsIHJ4Q2VudGVyWSkuc2V0U2NhbGUoY29sU2NhbGUpO1xuICAgIHRoaXMucmVhY3RvclJpZ2h0SW1nLnNldFBvc2l0aW9uKHJpZ2h0WCwgcnhDZW50ZXJZKS5zZXRTY2FsZShjb2xTY2FsZSk7XG5cbiAgICAvLyBJbm5lciBnbGFzcyBib3VuZHMgZm9yIGxpcXVpZCByZW5kZXJpbmdcbiAgICBjb25zdCBpbm5lclcgPSBkaXNwVyAqIDAuNTY7XG4gICAgY29uc3QgaW5uZXJIID0gZGlzcEggKiAwLjc4O1xuICAgIHRoaXMubGVmdFR1YmUgPSB7IHg6IGxlZnRYIC0gaW5uZXJXICogMC41LCB5OiByeENlbnRlclkgLSBpbm5lckggKiAwLjUsIHc6IGlubmVyVywgaDogaW5uZXJIIH07XG4gICAgdGhpcy5yaWdodFR1YmUgPSB7IHg6IHJpZ2h0WCAtIGlubmVyVyAqIDAuNSwgeTogcnhDZW50ZXJZIC0gaW5uZXJIICogMC41LCB3OiBpbm5lclcsIGg6IGlubmVySCB9O1xuXG4gICAgdGhpcy5yZWFjdG9yTGVmdExhYmVsXG4gICAgICAuc2V0VGV4dChjb21wYWN0ID8gJ1JFQUNUT1InIDogJ1NZTlRIRVNJUyBSRUFDVE9SJylcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0WCwgbWFpblRvcCArIG1haW5IIC0gKGNvbXBhY3QgPyAxNCA6IDE4KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG4gICAgdGhpcy5yZWFjdG9yUmlnaHRMYWJlbFxuICAgICAgLnNldFRleHQoY29tcGFjdCA/ICdDT0xMRUNUT1InIDogJ1BST0RVQ1QgQ09MTEVDVE9SJylcbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodFgsIG1haW5Ub3AgKyBtYWluSCAtIChjb21wYWN0ID8gMTQgOiAxOCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEwIDogMTIpO1xuXG4gICAgY29uc3QgdmFsdmVTaXplID0gTWF0aC5taW4oY29sMVcgKiAwLjIyLCBjb21wYWN0ID8gNDIgOiA1Nik7XG4gICAgdGhpcy5hdXRvVmFsdmVJbWdcbiAgICAgIC5zZXRQb3NpdGlvbihjb2wxWCArIGNvbDFXICogMC41LCByeENlbnRlclkgLSBkaXNwSCAqIDAuMDQpXG4gICAgICAuc2V0U2NhbGUodmFsdmVTaXplIC8gMjU2KTtcbiAgICB0aGlzLmF1dG9WYWx2ZUxhYmVsXG4gICAgICAuc2V0UG9zaXRpb24oY29sMVggKyBjb2wxVyAqIDAuNSwgcnhDZW50ZXJZICsgdmFsdmVTaXplICogMC42MilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gOSA6IDEwKTtcblxuICAgIC8vIENvbHVtbiAyOiAyeDIgQW5hbG9nIERpYWwgR2F1Z2VzXG4gICAgY29uc3QgZ2F1Z2VSID0gTWF0aC5taW4oY29sMlcgKiAwLjIyLCBtYWluSCAqIDAuMjIsIGNvbXBhY3QgPyA2NCA6IDg4KTtcbiAgICBjb25zdCBneDEgPSBjb2wyWCArIGNvbDJXICogMC4yNztcbiAgICBjb25zdCBneDIgPSBjb2wyWCArIGNvbDJXICogMC43MztcbiAgICBjb25zdCBneTEgPSBtYWluVG9wICsgbWFpbkggKiAwLjI3O1xuICAgIGNvbnN0IGd5MiA9IG1haW5Ub3AgKyBtYWluSCAqIDAuNzM7XG5cbiAgICB0aGlzLnRlbXBHYXVnZS5yZXNpemUoZ3gxLCBneTEsIGdhdWdlUik7XG4gICAgdGhpcy5wcmVzc3VyZUdhdWdlLnJlc2l6ZShneDIsIGd5MSwgZ2F1Z2VSKTtcbiAgICB0aGlzLnlpZWxkR2F1Z2UucmVzaXplKGd4MSwgZ3kyLCBnYXVnZVIpO1xuICAgIHRoaXMucHVyaXR5R2F1Z2UucmVzaXplKGd4MiwgZ3kyLCBnYXVnZVIpO1xuXG4gICAgLy8gQ29sdW1uIDM6IFByb2Nlc3MgQ29udHJvbHNcbiAgICBjb25zdCBjdHJsUGFkID0gY29tcGFjdCA/IDEyIDogMTg7XG4gICAgY29uc3QgY3RybFcgPSBjb2wzVyAtIGN0cmxQYWQgKiAyO1xuICAgIGNvbnN0IGN0cmxYID0gY29sM1ggKyBjdHJsUGFkO1xuXG4gICAgLy8gVGVtcCBzbGlkZXJcbiAgICBjb25zdCB0TGFiZWxZID0gbWFpblRvcCArIG1haW5IICogMC4wOTtcbiAgICB0aGlzLnRlbXBTbGlkZXJMYWJlbC5zZXRQb3NpdGlvbihjdHJsWCwgdExhYmVsWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTMpO1xuICAgIHRoaXMudGVtcFNsaWRlclZhbC5zZXRQb3NpdGlvbihjdHJsWCArIGN0cmxXLCB0TGFiZWxZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTIgOiAxNCk7XG4gICAgdGhpcy50ZW1wU2xpZGVyUmVjdCA9IHsgeDogY3RybFgsIHk6IHRMYWJlbFkgKyAoY29tcGFjdCA/IDEwIDogMTQpLCB3OiBjdHJsVywgaDogY29tcGFjdCA/IDI0IDogMzAgfTtcblxuICAgIC8vIFN0aXIgc2xpZGVyXG4gICAgY29uc3Qgc0xhYmVsWSA9IG1haW5Ub3AgKyBtYWluSCAqIDAuMjk7XG4gICAgdGhpcy5zdGlyU2xpZGVyTGFiZWwuc2V0UG9zaXRpb24oY3RybFgsIHNMYWJlbFkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMSA6IDEzKTtcbiAgICB0aGlzLnN0aXJTbGlkZXJWYWwuc2V0UG9zaXRpb24oY3RybFggKyBjdHJsVywgc0xhYmVsWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTQpO1xuICAgIHRoaXMuc3RpclNsaWRlclJlY3QgPSB7IHg6IGN0cmxYLCB5OiBzTGFiZWxZICsgKGNvbXBhY3QgPyAxMCA6IDE0KSwgdzogY3RybFcsIGg6IGNvbXBhY3QgPyAyNCA6IDMwIH07XG5cbiAgICAvLyBQdXJpZmljYXRpb24gMyBzdGFnZXNcbiAgICBjb25zdCBwSGVhZGVyWSA9IG1haW5Ub3AgKyBtYWluSCAqIDAuNTA7XG4gICAgdGhpcy5wdXJpZkhlYWRlclRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihjdHJsWCwgcEhlYWRlclkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEwIDogMTIpXG4gICAgICAuc2V0VGV4dCh0aGlzLmlzVG91Y2hEZXZpY2UgPyAnUFVSSUZJQ0FUSU9OIFNUQUdFUyAoVEFQIElOIE9SREVSKScgOiAnUFVSSUZJQ0FUSU9OIFNUQUdFUyAoS0VZUyAxIC8gMiAvIDMpJyk7XG5cbiAgICBjb25zdCBzdEdhcCA9IDg7XG4gICAgY29uc3Qgc3RXID0gKGN0cmxXIC0gc3RHYXAgKiAyKSAvIDM7XG4gICAgY29uc3Qgc3RIID0gY29tcGFjdCA/IDQyIDogNTI7XG4gICAgY29uc3Qgc3RZID0gcEhlYWRlclkgKyAoY29tcGFjdCA/IDMwIDogMzgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IGN0cmxYICsgc3RXICogMC41ICsgaSAqIChzdFcgKyBzdEdhcCk7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnN0YWdlQnRuc1tpXTtcbiAgICAgIGJ0bi5yZWN0ID0geyB4OiBzeCAtIHN0VyAqIDAuNSwgeTogc3RZIC0gc3RIICogMC41LCB3OiBzdFcsIGg6IHN0SCB9O1xuICAgICAgYnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeCwgc3RZKTtcbiAgICAgIGJ0bi5jb250YWluZXIuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtc3RXIC8gMiwgLXN0SCAvIDIsIHN0Vywgc3RIKSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICAgIGJ0bi5sYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMikuc2V0UG9zaXRpb24oMCwgLTcpO1xuICAgICAgYnRuLnN1Yi5zZXRGb250U2l6ZShjb21wYWN0ID8gOSA6IDEwKS5zZXRQb3NpdGlvbigwLCA5KTtcbiAgICB9XG5cbiAgICAvLyBCYWNrdXAgQ29vbGluZyBDb2lscyBCdXR0b25cbiAgICBjb25zdCBjb29sWSA9IG1haW5Ub3AgKyBtYWluSCAqIDAuODM7XG4gICAgY29uc3QgY29vbEljb25TaXplID0gY29tcGFjdCA/IDQ4IDogNjY7XG4gICAgdGhpcy5jb29saW5nQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKGNvbDNYICsgY29sM1cgKiAwLjUsIGNvb2xZKTtcbiAgICB0aGlzLmNvb2xpbmdCdG5JbWdcbiAgICAgIC5zZXRQb3NpdGlvbigtY3RybFcgKiAwLjM0LCAwKVxuICAgICAgLnNldFNjYWxlKGNvb2xJY29uU2l6ZSAvIDI1Nik7XG4gICAgdGhpcy5jb29saW5nVGl0bGVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oLWN0cmxXICogMC4zNCArIGNvb2xJY29uU2l6ZSAqIDAuNjIsIC05KVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE0KTtcbiAgICB0aGlzLmNvb2xpbmdTdWJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oLWN0cmxXICogMC4zNCArIGNvb2xJY29uU2l6ZSAqIDAuNjIsIDEwKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMCA6IDEyKTtcblxuICAgIC8vIFJlYnVpbGQgb3ZlcmxheXMgaWYgY3VycmVudGx5IHZpc2libGUgc28gdGhleSBzdGF5IGNlbnRlcmVkIG9uIHJlc2l6ZVxuICAgIGlmICh0aGlzLnRpdGxlT3ZlcmxheS52aXNpYmxlKSB7XG4gICAgICB0aGlzLmJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN1bW1hcnlPdmVybGF5LnZpc2libGUpIHtcbiAgICAgIHRoaXMuYnVpbGRTdW1tYXJ5T3ZlcmxheSh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2hvcE92ZXJsYXkudmlzaWJsZSkge1xuICAgICAgdGhpcy5idWlsZFNob3BPdmVybGF5KCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfYmVlcF93YXJuJ1xuICB8ICdzZnhfcHVyaXR5X2NsaWNrJ1xuICB8ICdzZnhfY29vbGluZ19oaXNzJ1xuICB8ICdzZnhfZ3JhbnRfY2hpbWUnXG4gIHwgJ3NmeF9zcGlsbCdcbiAgfCAnc2Z4X2RpYWxfdGljaydcbiAgfCAnc2Z4X2JvaWxvdmVyJ1xuICB8ICdzZnhfdmFsdmVfb3Blbic7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFdhcm5CZWVwTXMgPSAwO1xuICBwcml2YXRlIGxhc3REaWFsVGlja01zID0gMDtcbiAgcHJpdmF0ZSBsYXN0U3BpbGxNcyA9IDA7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgaW5pdGlhbE11dGVkOiBib29sZWFuKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGN0eCA9ICh0aGlzLnNjZW5lLnNvdW5kIGFzIHVua25vd24gYXMgeyBjb250ZXh0PzogQXVkaW9Db250ZXh0IH0pLmNvbnRleHQ7XG4gICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCBjdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtICYmIHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdsYWJfYmdtJykpIHtcbiAgICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnbGFiX2JnbScsIHtcbiAgICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICAgIHZvbHVtZTogMC4yNCxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBwb2xpY3kgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lLCByYXRlIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBuby1vcFxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2FybmluZ0JlZXBJZkR1ZShub3dNczogbnVtYmVyLCB1cmdlbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGludGVydmFsID0gdXJnZW50ID8gMzgwIDogNjQwO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFdhcm5CZWVwTXMgPj0gaW50ZXJ2YWwpIHtcbiAgICAgIHRoaXMubGFzdFdhcm5CZWVwTXMgPSBub3dNcztcbiAgICAgIHRoaXMucGxheSgnc2Z4X2JlZXBfd2FybicsIHVyZ2VudCA/IDAuNTUgOiAwLjQsIHVyZ2VudCA/IDEuMTIgOiAxLjApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGlhbFRpY2sobm93TXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdERpYWxUaWNrTXMgPj0gNTUpIHtcbiAgICAgIHRoaXMubGFzdERpYWxUaWNrTXMgPSBub3dNcztcbiAgICAgIHRoaXMucGxheSgnc2Z4X2RpYWxfdGljaycsIDAuMzUsIDAuOTUgKyBNYXRoLnJhbmRvbSgpICogMC4xMik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTcGlsbElmRHVlKG5vd01zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3RTcGlsbE1zID49IDcwMCkge1xuICAgICAgdGhpcy5sYXN0U3BpbGxNcyA9IG5vd01zO1xuICAgICAgdGhpcy5wbGF5KCdzZnhfc3BpbGwnLCAwLjQ1LCAwLjkyICsgTWF0aC5yYW5kb20oKSAqIDAuMTUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5UHVyaXR5U3VyZ2VDbGlja3MoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5KCdzZnhfcHVyaXR5X2NsaWNrJywgMC42MiwgMC45Nik7XG4gICAgdGhpcy5zY2VuZS50aW1lLmRlbGF5ZWRDYWxsKDc1LCAoKSA9PiB0aGlzLnBsYXkoJ3NmeF9wdXJpdHlfY2xpY2snLCAwLjcyLCAxLjEyKSk7XG4gICAgdGhpcy5zY2VuZS50aW1lLmRlbGF5ZWRDYWxsKDE1NSwgKCkgPT4gdGhpcy5wbGF5KCdzZnhfcHVyaXR5X2NsaWNrJywgMC44LCAxLjI4KSk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIFB1cmlmaWNhdGlvblN0YWdlSWQsXG4gIFB1cmlmaWNhdGlvblN0YWdlU3RhdGUsXG4gIFNpbUV2ZW50LFxuICBTaW1TbmFwc2hvdCxcbiAgU3ludGhlc2lzUmVjaXBlLFxuICBVcGdyYWRlTGV2ZWxzLFxufSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xufVxuXG5leHBvcnQgY2xhc3MgUHJvY2Vzc1NpbSB7XG4gIHByaXZhdGUgcmVjaXBlOiBTeW50aGVzaXNSZWNpcGU7XG4gIHByaXZhdGUgdXBncmFkZXM6IFVwZ3JhZGVMZXZlbHM7XG5cbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSByZWFjdGlvblByb2dyZXNzID0gMDsgLy8gMC4uMSBvZiB0aGVvcmV0aWNhbCByZWFjdGFudCBjb25zdW1lZFxuICBwcml2YXRlIHRlbXBlcmF0dXJlID0gNTI7XG4gIHByaXZhdGUgdGFyZ2V0VGVtcCA9IDcyO1xuICBwcml2YXRlIHN0aXJSYXRlID0gNDIwO1xuICBwcml2YXRlIHByZXNzdXJlID0gMjQ7XG4gIHByaXZhdGUgcHVyaXR5ID0gNDI7XG5cbiAgcHJpdmF0ZSBjbGVhblByb2R1Y3RHID0gMDsgICAgICAvLyBncmFtcyBvZiBjbGVhbmx5IHN5bnRoZXNpemVkIHByb2R1Y3QgYmVmb3JlIGZpbHRyYXRpb24gcGVuYWx0eVxuICBwcml2YXRlIHNpZGVSZWFjdGlvbkxvc3NHID0gMDsgIC8vIGdyYW1zIGxvc3QgdG8gdGhlcm1hbCBzaWRlIHJlYWN0aW9uc1xuICBwcml2YXRlIHNwaWxsTG9zc0cgPSAwOyAgICAgICAgIC8vIGdyYW1zIGxvc3QgdG8gaGlnaC1zdGlyIHNwbGFzaGluZ1xuICBwcml2YXRlIGJvaWxvdmVyTG9zc0cgPSAwOyAgICAgIC8vIGdyYW1zIGxvc3QgdG8gcHJlc3N1cmUgYm9pbG92ZXJcblxuICBwcml2YXRlIG92ZXJoZWF0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb29saW5nQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGNvb2xpbmdBY3RpdmVUaW1lciA9IDA7XG4gIHByaXZhdGUgYXV0b1ZhbHZlUHVsc2UgPSAwO1xuICBwcml2YXRlIHRoZXJtYWxTcGlrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZXh0U3Bpa2VBdCA9IDE1O1xuICBwcml2YXRlIGZpbmlzaGVkID0gZmFsc2U7XG4gIHByaXZhdGUgZ3JhbnRFYXJuZWQgPSAwO1xuICBwcml2YXRlIHN0YXR1c01lc3NhZ2UgPSAnRGlhbCB0ZW1wZXJhdHVyZSAmIHN0aXIgaW50byB0aGUgZ3JlZW4gem9uZS4nO1xuXG4gIHByaXZhdGUgc3RhZ2VzOiBQdXJpZmljYXRpb25TdGFnZVN0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGlsbEV2ZW50Q29vbGRvd24gPSAwO1xuICBwcml2YXRlIHNpZGVFdmVudENvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3RvcihyZWNpcGU6IFN5bnRoZXNpc1JlY2lwZSwgdXBncmFkZXM6IFVwZ3JhZGVMZXZlbHMpIHtcbiAgICB0aGlzLnJlY2lwZSA9IHJlY2lwZTtcbiAgICB0aGlzLnVwZ3JhZGVzID0geyAuLi51cGdyYWRlcyB9O1xuICAgIHRoaXMucmVzZXQocmVjaXBlLCB1cGdyYWRlcyk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQocmVjaXBlOiBTeW50aGVzaXNSZWNpcGUsIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzKTogdm9pZCB7XG4gICAgdGhpcy5yZWNpcGUgPSByZWNpcGU7XG4gICAgdGhpcy51cGdyYWRlcyA9IHsgLi4udXBncmFkZXMgfTtcbiAgICB0aGlzLmVsYXBzZWRTZWMgPSAwO1xuICAgIHRoaXMucmVhY3Rpb25Qcm9ncmVzcyA9IDA7XG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IHJlY2lwZS50ZW1wU3dlZXRNaW4gLSAxMjtcbiAgICB0aGlzLnRhcmdldFRlbXAgPSBNYXRoLnJvdW5kKChyZWNpcGUudGVtcFN3ZWV0TWluICsgcmVjaXBlLnRlbXBTd2VldE1heCkgKiAwLjUpIC0gNjtcbiAgICB0aGlzLnN0aXJSYXRlID0gTWF0aC5yb3VuZCgocmVjaXBlLnN0aXJTd2VldE1pbiArIHJlY2lwZS5zdGlyU3dlZXRNYXgpICogMC41KSAtIDQwO1xuICAgIHRoaXMucHJlc3N1cmUgPSAyMjtcbiAgICB0aGlzLnB1cml0eSA9IDQwO1xuXG4gICAgdGhpcy5jbGVhblByb2R1Y3RHID0gMDtcbiAgICB0aGlzLnNpZGVSZWFjdGlvbkxvc3NHID0gMDtcbiAgICB0aGlzLnNwaWxsTG9zc0cgPSAwO1xuICAgIHRoaXMuYm9pbG92ZXJMb3NzRyA9IDA7XG5cbiAgICB0aGlzLm92ZXJoZWF0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvb2xpbmdDb29sZG93biA9IDA7XG4gICAgdGhpcy5jb29saW5nQWN0aXZlVGltZXIgPSAwO1xuICAgIHRoaXMuYXV0b1ZhbHZlUHVsc2UgPSAwO1xuICAgIHRoaXMudGhlcm1hbFNwaWtlVGltZXIgPSAwO1xuICAgIHRoaXMubmV4dFNwaWtlQXQgPSByZWNpcGUuaXNXYXJtdXAgPyAxOCA6IE1hdGgubWF4KDksIHJlY2lwZS5zcGlrZUludGVydmFsU2VjKTtcbiAgICB0aGlzLmZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5ncmFudEVhcm5lZCA9IDA7XG4gICAgdGhpcy5zcGlsbEV2ZW50Q29vbGRvd24gPSAwO1xuICAgIHRoaXMuc2lkZUV2ZW50Q29vbGRvd24gPSAwO1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IHJlY2lwZS5pc1dhcm11cFxuICAgICAgPyAnV2FybXVwOiBLZWVwIFRlbXAgJiBTdGlyIGluIGdyZWVuIHpvbmVzLCBwdXJpZnkgY2xlYW5seSEnXG4gICAgICA6IGBTeW50aGVzaXppbmcgJHtyZWNpcGUubmFtZX06IEhvbGQgPjkwJSB5aWVsZCB3aXRob3V0IG92ZXJoZWF0aW5nIWA7XG5cbiAgICB0aGlzLnN0YWdlcyA9IFtcbiAgICAgIHsgaWQ6IDAsIG5hbWU6ICcxLiBGSUxURVInLCB1bmxvY2tQcm9ncmVzczogMC4yNSwgY29tcGxldGVkOiBmYWxzZSwgYWN0aXZlOiBmYWxzZSwgcHJvZ3Jlc3M6IDAsIGNsZWFuQm9udXM6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAxLCBuYW1lOiAnMi4gV0FTSCcsIHVubG9ja1Byb2dyZXNzOiAwLjU1LCBjb21wbGV0ZWQ6IGZhbHNlLCBhY3RpdmU6IGZhbHNlLCBwcm9ncmVzczogMCwgY2xlYW5Cb251czogZmFsc2UgfSxcbiAgICAgIHsgaWQ6IDIsIG5hbWU6ICczLiBEUlknLCB1bmxvY2tQcm9ncmVzczogMC44MCwgY29tcGxldGVkOiBmYWxzZSwgYWN0aXZlOiBmYWxzZSwgcHJvZ3Jlc3M6IDAsIGNsZWFuQm9udXM6IGZhbHNlIH0sXG4gICAgXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRSZWNpcGUoKTogU3ludGhlc2lzUmVjaXBlIHtcbiAgICByZXR1cm4gdGhpcy5yZWNpcGU7XG4gIH1cblxuICBwdWJsaWMgc2V0VGFyZ2V0VGVtcCh0ZW1wOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRhcmdldFRlbXAgPSBjbGFtcCh0ZW1wLCB0aGlzLnJlY2lwZS50ZW1wTWluLCB0aGlzLnJlY2lwZS50ZW1wTWF4KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdGlyUmF0ZShycG06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RpclJhdGUgPSBjbGFtcChycG0sIHRoaXMucmVjaXBlLnN0aXJNaW4sIHRoaXMucmVjaXBlLnN0aXJNYXgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDb29saW5nQ29pbHMoKTogU2ltRXZlbnQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5maW5pc2hlZCB8fCB0aGlzLmNvb2xpbmdDb29sZG93biA+IDApIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNvbmRlbnNlckx2bCA9IHRoaXMudXBncmFkZXMuY29uZGVuc2VyO1xuICAgIHRoaXMuY29vbGluZ0FjdGl2ZVRpbWVyID0gMi42O1xuICAgIHRoaXMuY29vbGluZ0Nvb2xkb3duID0gTWF0aC5tYXgoMy4wLCA1LjUgLSBjb25kZW5zZXJMdmwgKiAxLjEpO1xuICAgIHRoaXMudGhlcm1hbFNwaWtlVGltZXIgPSAwO1xuICAgIHRoaXMudGVtcGVyYXR1cmUgPSBNYXRoLm1heCh0aGlzLnJlY2lwZS50ZW1wTWluICsgNiwgdGhpcy50ZW1wZXJhdHVyZSAtICgxOCArIGNvbmRlbnNlckx2bCAqIDQpKTtcbiAgICB0aGlzLnByZXNzdXJlID0gTWF0aC5tYXgoMTUsIHRoaXMucHJlc3N1cmUgLSAoMzIgKyBjb25kZW5zZXJMdmwgKiA3KSk7XG4gICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ0NSWU8gQ09PTElORyBDT0lMUyBFTkdBR0VEIFx1MjAxNCBQcmVzc3VyZSBzdGFiaWxpemVkISc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHR5cGU6ICdjb29saW5nX2FjdGl2YXRlZCcsXG4gICAgICBtZXNzYWdlOiAnQmFja3VwIENvb2xpbmcgQ29pbHMgRW5nYWdlZCEnLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclB1cmlmaWNhdGlvblN0YWdlKHN0YWdlSWQ6IFB1cmlmaWNhdGlvblN0YWdlSWQpOiBTaW1FdmVudCB8IG51bGwge1xuICAgIGlmICh0aGlzLmZpbmlzaGVkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuc3RhZ2VzW3N0YWdlSWRdO1xuICAgIGlmICghc3RhZ2UgfHwgc3RhZ2UuY29tcGxldGVkIHx8IHN0YWdlLmFjdGl2ZSkgcmV0dXJuIG51bGw7XG4gICAgLy8gTXVzdCBjb21wbGV0ZSBwcmV2aW91cyBzdGFnZSBmaXJzdFxuICAgIGlmIChzdGFnZUlkID4gMCAmJiAhdGhpcy5zdGFnZXNbc3RhZ2VJZCAtIDFdLmNvbXBsZXRlZCkge1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gYENvbXBsZXRlICR7dGhpcy5zdGFnZXNbc3RhZ2VJZCAtIDFdLm5hbWV9IGZpcnN0IWA7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgc3RhZ2UuYWN0aXZlID0gdHJ1ZTtcbiAgICBzdGFnZS5jbGVhbkJvbnVzID0gdGhpcy5yZWFjdGlvblByb2dyZXNzID49IHN0YWdlLnVubG9ja1Byb2dyZXNzO1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IHN0YWdlLmNsZWFuQm9udXNcbiAgICAgID8gYFJ1bm5pbmcgJHtzdGFnZS5uYW1lfSBhdCBvcHRpbWFsIHJlYWRpbmVzcy4uLmBcbiAgICAgIDogYFJ1c2hpbmcgJHtzdGFnZS5uYW1lfSBlYXJseSBcdTIwMTQgcGFydGlhbCBmaWx0cmF0aW9uIWA7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogU2ltRXZlbnRbXSB7XG4gICAgY29uc3QgZXZlbnRzOiBTaW1FdmVudFtdID0gW107XG4gICAgaWYgKHRoaXMuZmluaXNoZWQgfHwgZHQgPD0gMCkgcmV0dXJuIGV2ZW50cztcblxuICAgIGNvbnN0IHIgPSB0aGlzLnJlY2lwZTtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4yNSk7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGNsYW1wZWREdDtcbiAgICB0aGlzLmNvb2xpbmdDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuY29vbGluZ0Nvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICB0aGlzLmNvb2xpbmdBY3RpdmVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY29vbGluZ0FjdGl2ZVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICB0aGlzLmF1dG9WYWx2ZVB1bHNlID0gTWF0aC5tYXgoMCwgdGhpcy5hdXRvVmFsdmVQdWxzZSAtIGNsYW1wZWREdCk7XG4gICAgdGhpcy5zcGlsbEV2ZW50Q29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnNwaWxsRXZlbnRDb29sZG93biAtIGNsYW1wZWREdCk7XG4gICAgdGhpcy5zaWRlRXZlbnRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc2lkZUV2ZW50Q29vbGRvd24gLSBjbGFtcGVkRHQpO1xuXG4gICAgLy8gRXhvdGhlcm1pYyB0aGVybWFsIHNwaWtlIHNjaGVkdWxlclxuICAgIGlmICh0aGlzLmVsYXBzZWRTZWMgPj0gdGhpcy5uZXh0U3Bpa2VBdCAmJiB0aGlzLnJlYWN0aW9uUHJvZ3Jlc3MgPCAwLjk2KSB7XG4gICAgICB0aGlzLnRoZXJtYWxTcGlrZVRpbWVyID0gci5pc1dhcm11cCA/IDMuNSA6IDQuMjtcbiAgICAgIHRoaXMubmV4dFNwaWtlQXQgPSB0aGlzLmVsYXBzZWRTZWMgKyByLnNwaWtlSW50ZXJ2YWxTZWMgKyAoci5pc1dhcm11cCA/IDMgOiAwKTtcbiAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdFWE9USEVSTUlDIFNQSUtFISBTbGFtIEJhY2t1cCBDb29saW5nIENvaWxzISc7XG4gICAgICBldmVudHMucHVzaCh7XG4gICAgICAgIHR5cGU6ICd0aGVybWFsX3NwaWtlJyxcbiAgICAgICAgbWVzc2FnZTogJ1RoZXJtYWwgUnVuYXdheSBTcGlrZSEnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVGVtcGVyYXR1cmUgZHluYW1pY3NcbiAgICBjb25zdCB0ZW1wRm9sbG93ID0gMS40NTtcbiAgICBsZXQgZFRlbXAgPSAodGhpcy50YXJnZXRUZW1wIC0gdGhpcy50ZW1wZXJhdHVyZSkgKiB0ZW1wRm9sbG93O1xuXG4gICAgLy8gRXhvdGhlcm1pYyBoZWF0IGdlbmVyYXRpb24gcHJvcG9ydGlvbmFsIHRvIHJlYWN0aW9uIHJhdGVcbiAgICBjb25zdCBpblRlbXBCYW5kID0gdGhpcy50ZW1wZXJhdHVyZSA+PSByLnRlbXBTd2VldE1pbiAtIDEwO1xuICAgIGlmIChpblRlbXBCYW5kICYmIHRoaXMucmVhY3Rpb25Qcm9ncmVzcyA8IDEpIHtcbiAgICAgIGRUZW1wICs9IHIuZXhvdGhlcm1pY1JhdGUgKiAyLjQ7XG4gICAgfVxuICAgIGlmICh0aGlzLnRoZXJtYWxTcGlrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy50aGVybWFsU3Bpa2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMudGhlcm1hbFNwaWtlVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgZFRlbXAgKz0gci5zcGlrZVN0cmVuZ3RoICogMC40MjtcbiAgICB9XG4gICAgaWYgKHRoaXMuY29vbGluZ0FjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgZFRlbXAgLT0gMTQgKyB0aGlzLnVwZ3JhZGVzLmNvbmRlbnNlciAqIDM7XG4gICAgfVxuXG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IGNsYW1wKHRoaXMudGVtcGVyYXR1cmUgKyBkVGVtcCAqIGNsYW1wZWREdCwgci50ZW1wTWluLCByLnRlbXBNYXgpO1xuXG4gICAgLy8gUHJlc3N1cmUgZHluYW1pY3NcbiAgICBjb25zdCB0ZW1wT3ZlclN3ZWV0ID0gTWF0aC5tYXgoMCwgdGhpcy50ZW1wZXJhdHVyZSAtIHIudGVtcFN3ZWV0TWF4KTtcbiAgICBjb25zdCBiYXNlbGluZVByZXNzdXJlID0gMjQgKyAoKHRoaXMudGVtcGVyYXR1cmUgLSByLnRlbXBNaW4pIC8gKHIudGVtcE1heCAtIHIudGVtcE1pbikpICogMzg7XG4gICAgbGV0IGRQcmVzc3VyZSA9IChiYXNlbGluZVByZXNzdXJlIC0gdGhpcy5wcmVzc3VyZSkgKiAwLjk1O1xuXG4gICAgaWYgKHRlbXBPdmVyU3dlZXQgPiAwKSB7XG4gICAgICBkUHJlc3N1cmUgKz0gdGVtcE92ZXJTd2VldCAqIChyLmlzV2FybXVwID8gMC41MiA6IDAuODUpO1xuICAgIH1cbiAgICBpZiAodGhpcy50aGVybWFsU3Bpa2VUaW1lciA+IDApIHtcbiAgICAgIGRQcmVzc3VyZSArPSByLnNwaWtlU3RyZW5ndGggKiAwLjU4O1xuICAgIH1cbiAgICBpZiAodGhpcy5jb29saW5nQWN0aXZlVGltZXIgPiAwKSB7XG4gICAgICBkUHJlc3N1cmUgLT0gMjQgKyB0aGlzLnVwZ3JhZGVzLmNvbmRlbnNlciAqIDU7XG4gICAgfVxuXG4gICAgLy8gQXV0b21hdGVkIFZhbHZlcyBzbWFydCByZWd1bGF0b3Iga2lja3MgaW4gd2hlbmV2ZXIgcHJlc3N1cmUgY2xpbWJzIHRvd2FyZCBkYW5nZXJcbiAgICBpZiAodGhpcy51cGdyYWRlcy5hdXRvVmFsdmUgPiAwICYmIHRoaXMucHJlc3N1cmUgPiByLnByZXNzdXJlRGFuZ2VyIC0gMTIpIHtcbiAgICAgIGNvbnN0IGRhbXBpbmcgPSB0aGlzLnVwZ3JhZGVzLmF1dG9WYWx2ZSAqIChyLmlzV2FybXVwID8gNy41IDogOC41KTtcbiAgICAgIGRQcmVzc3VyZSAtPSBkYW1waW5nO1xuICAgICAgaWYgKHRoaXMucHJlc3N1cmUgPiByLnByZXNzdXJlRGFuZ2VyIC0gNiAmJiB0aGlzLmF1dG9WYWx2ZVB1bHNlIDw9IDAuMDUpIHtcbiAgICAgICAgdGhpcy5hdXRvVmFsdmVQdWxzZSA9IDAuNzU7XG4gICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICB0eXBlOiAnYXV0b192YWx2ZV90cmlnZ2VyJyxcbiAgICAgICAgICBtZXNzYWdlOiBgQXV0by1WYWx2ZSBMdi4ke3RoaXMudXBncmFkZXMuYXV0b1ZhbHZlfSB2ZW50aW5nIHByZXNzdXJlYCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmVzc3VyZSA9IGNsYW1wKHRoaXMucHJlc3N1cmUgKyBkUHJlc3N1cmUgKiBjbGFtcGVkRHQsIDEwLCByLnByZXNzdXJlTWF4KTtcblxuICAgIC8vIEJvaWxvdmVyIGNoZWNrXG4gICAgaWYgKHRoaXMucHJlc3N1cmUgPj0gci5wcmVzc3VyZU1heCAtIDAuNSkge1xuICAgICAgdGhpcy5vdmVyaGVhdGVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGxvc3MgPSByLnRoZW9yZXRpY2FsR3JhbXMgKiAoci5pc1dhcm11cCA/IDAuMDcgOiAwLjExKTtcbiAgICAgIHRoaXMuYm9pbG92ZXJMb3NzRyArPSBsb3NzO1xuICAgICAgdGhpcy5jbGVhblByb2R1Y3RHID0gTWF0aC5tYXgoMCwgdGhpcy5jbGVhblByb2R1Y3RHIC0gbG9zcyk7XG4gICAgICB0aGlzLnByZXNzdXJlID0gci5wcmVzc3VyZURhbmdlciAtIDE2O1xuICAgICAgdGhpcy50ZW1wZXJhdHVyZSA9IE1hdGgubWF4KHIudGVtcFN3ZWV0TWF4ICsgMiwgdGhpcy50ZW1wZXJhdHVyZSAtIDE0KTtcbiAgICAgIHRoaXMudGhlcm1hbFNwaWtlVGltZXIgPSAwO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ0JPSUxPVkVSISBPdmVyaGVhdGluZyBsb3N0IHlpZWxkICYgZ3JhbnQgYm9udXMhJztcbiAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgdHlwZTogJ2JvaWxvdmVyJyxcbiAgICAgICAgbWVzc2FnZTogYEJvaWxvdmVyISAtJHtsb3NzLnRvRml4ZWQoMSl9Z2AsXG4gICAgICAgIHZhbHVlOiBsb3NzLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUmVhY3Rpb24gcmF0ZSAmIHlpZWxkIGNvbnZlcnNpb25cbiAgICBpZiAodGhpcy5yZWFjdGlvblByb2dyZXNzIDwgMSkge1xuICAgICAgLy8gQmFzZSByYXRlIGNvbXBsZXRlcyBpbiB+ODIlIG9mIGJhdGNoIGR1cmF0aW9uIHdoZW4gb3B0aW1hbCwgZ2l2aW5nIGJyZWF0aGluZyByb29tIGZvciBkcnlpbmdcbiAgICAgIGNvbnN0IGJhc2VSYXRlID0gMSAvIChyLmR1cmF0aW9uU2VjICogMC43OCk7XG5cbiAgICAgIC8vIFRlbXBlcmF0dXJlIGVmZmljaWVuY3lcbiAgICAgIGxldCB0ZW1wRmFjdG9yID0gMS4wO1xuICAgICAgaWYgKHRoaXMudGVtcGVyYXR1cmUgPCByLnRlbXBTd2VldE1pbikge1xuICAgICAgICBjb25zdCBkZWZpY2l0ID0gKHIudGVtcFN3ZWV0TWluIC0gdGhpcy50ZW1wZXJhdHVyZSkgLyAzMjtcbiAgICAgICAgdGVtcEZhY3RvciA9IGNsYW1wKDEgLSBkZWZpY2l0ICogMC43OCwgMC4xOCwgMS4wKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50ZW1wZXJhdHVyZSA+IHIudGVtcFN3ZWV0TWF4KSB7XG4gICAgICAgIC8vIEhvdHRlciByZWFjdHMgc2xpZ2h0bHkgZmFzdGVyLCBidXQgY29udmVydHMgaW50byBzaWRlIHJlYWN0aW9ucyFcbiAgICAgICAgdGVtcEZhY3RvciA9IDEuMDg7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0aXIgZWZmaWNpZW5jeVxuICAgICAgbGV0IHN0aXJGYWN0b3IgPSAxLjA7XG4gICAgICBpZiAodGhpcy5zdGlyUmF0ZSA8IHIuc3RpclN3ZWV0TWluKSB7XG4gICAgICAgIGNvbnN0IGRlZmljaXQgPSAoci5zdGlyU3dlZXRNaW4gLSB0aGlzLnN0aXJSYXRlKSAvIDI2MDtcbiAgICAgICAgc3RpckZhY3RvciA9IGNsYW1wKDEgLSBkZWZpY2l0ICogMC42NSwgMC4yNSwgMS4wKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGlyUmF0ZSA+IHIuc3RpclN3ZWV0TWF4KSB7XG4gICAgICAgIHN0aXJGYWN0b3IgPSAxLjAyO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBkUHJvZ3Jlc3MgPSBNYXRoLm1pbigxIC0gdGhpcy5yZWFjdGlvblByb2dyZXNzLCBiYXNlUmF0ZSAqIHRlbXBGYWN0b3IgKiBzdGlyRmFjdG9yICogY2xhbXBlZER0KTtcbiAgICAgIHRoaXMucmVhY3Rpb25Qcm9ncmVzcyArPSBkUHJvZ3Jlc3M7XG4gICAgICBjb25zdCBwb3RlbnRpYWxHcmFtcyA9IGRQcm9ncmVzcyAqIHIudGhlb3JldGljYWxHcmFtcztcblxuICAgICAgLy8gU2lkZS1yZWFjdGlvbiBsb3NzIHdoZW4gdGVtcCA+IHRlbXBTd2VldE1heFxuICAgICAgbGV0IHNpZGVGcmFjdGlvbiA9IDA7XG4gICAgICBpZiAodGhpcy50ZW1wZXJhdHVyZSA+IHIudGVtcFN3ZWV0TWF4KSB7XG4gICAgICAgIGNvbnN0IGV4Y2VzcyA9IHRoaXMudGVtcGVyYXR1cmUgLSByLnRlbXBTd2VldE1heDtcbiAgICAgICAgY29uc3QgY29uZGVuc2VyTWl0aWdhdGlvbiA9IDEgLSB0aGlzLnVwZ3JhZGVzLmNvbmRlbnNlciAqIDAuMjI7XG4gICAgICAgIHNpZGVGcmFjdGlvbiA9IGNsYW1wKChleGNlc3MgLyAyOCkgKiAwLjY1ICogY29uZGVuc2VyTWl0aWdhdGlvbiwgMCwgMC43NSk7XG4gICAgICAgIGlmIChleGNlc3MgPiA1ICYmIHRoaXMuc2lkZUV2ZW50Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHRoaXMuc2lkZUV2ZW50Q29vbGRvd24gPSAyLjQ7XG4gICAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgdHlwZTogJ3NpZGVfcmVhY3Rpb24nLFxuICAgICAgICAgICAgbWVzc2FnZTogJ1NpZGUgcmVhY3Rpb24hIExvd2VyIHRlbXBlcmF0dXJlJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBzaWRlTG9zdCA9IHBvdGVudGlhbEdyYW1zICogc2lkZUZyYWN0aW9uO1xuICAgICAgdGhpcy5zaWRlUmVhY3Rpb25Mb3NzRyArPSBzaWRlTG9zdDtcbiAgICAgIHRoaXMuY2xlYW5Qcm9kdWN0RyArPSBwb3RlbnRpYWxHcmFtcyAtIHNpZGVMb3N0O1xuICAgIH1cblxuICAgIC8vIFNwaWxsIGxvc3MgZnJvbSBleGNlc3NpdmUgc3RpciByYXRlXG4gICAgaWYgKHRoaXMuc3RpclJhdGUgPiByLnN0aXJTd2VldE1heCAmJiB0aGlzLmNsZWFuUHJvZHVjdEcgPiAwLjUpIHtcbiAgICAgIGNvbnN0IGV4Y2Vzc1N0aXIgPSAodGhpcy5zdGlyUmF0ZSAtIHIuc3RpclN3ZWV0TWF4KSAvIChyLnN0aXJNYXggLSByLnN0aXJTd2VldE1heCk7XG4gICAgICBjb25zdCBzcGlsbFJhdGVHID0gZXhjZXNzU3RpciAqIChyLnRoZW9yZXRpY2FsR3JhbXMgKiAwLjAxOCkgKiBjbGFtcGVkRHQ7XG4gICAgICBjb25zdCBhY3R1YWxTcGlsbCA9IE1hdGgubWluKHRoaXMuY2xlYW5Qcm9kdWN0Rywgc3BpbGxSYXRlRyk7XG4gICAgICB0aGlzLnNwaWxsTG9zc0cgKz0gYWN0dWFsU3BpbGw7XG4gICAgICB0aGlzLmNsZWFuUHJvZHVjdEcgLT0gYWN0dWFsU3BpbGw7XG4gICAgICBpZiAodGhpcy5zcGlsbEV2ZW50Q29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnNwaWxsRXZlbnRDb29sZG93biA9IDEuMjU7XG4gICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICB0eXBlOiAnc3BpbGwnLFxuICAgICAgICAgIG1lc3NhZ2U6ICdTdGlyIHNwbGFzaCBzcGlsbCEgUmVkdWNlIFJQTScsXG4gICAgICAgICAgdmFsdWU6IGFjdHVhbFNwaWxsLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQdXJpZmljYXRpb24gc3RhZ2UgcHJvZ3Jlc3Npb25cbiAgICBjb25zdCBmaWx0ZXJTcGVlZCA9IDEgLyBNYXRoLm1heCgxLjgsIDMuMiAtIHRoaXMudXBncmFkZXMubWljcm9GaWx0ZXIgKiAwLjY1KTtcbiAgICBmb3IgKGNvbnN0IHN0YWdlIG9mIHRoaXMuc3RhZ2VzKSB7XG4gICAgICBpZiAoc3RhZ2UuYWN0aXZlICYmICFzdGFnZS5jb21wbGV0ZWQpIHtcbiAgICAgICAgc3RhZ2UucHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBzdGFnZS5wcm9ncmVzcyArIGZpbHRlclNwZWVkICogY2xhbXBlZER0KTtcbiAgICAgICAgaWYgKHN0YWdlLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBzdGFnZS5jb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICAgIHN0YWdlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIGNvbnN0IHB1cml0eUJvb3N0ID0gKHN0YWdlLmNsZWFuQm9udXMgPyAyMCA6IDEyKSArIHRoaXMudXBncmFkZXMubWljcm9GaWx0ZXIgKiAyLjU7XG4gICAgICAgICAgdGhpcy5wdXJpdHkgPSBjbGFtcCh0aGlzLnB1cml0eSArIHB1cml0eUJvb3N0LCAwLCAxMDApO1xuICAgICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IHN0YWdlLmNsZWFuQm9udXNcbiAgICAgICAgICAgID8gYCR7c3RhZ2UubmFtZX0gQ09NUExFVEUgXHUyMDE0IFB1cml0eSBzdXJnZWQgdG8gJHtNYXRoLnJvdW5kKHRoaXMucHVyaXR5KX0lIWBcbiAgICAgICAgICAgIDogYCR7c3RhZ2UubmFtZX0gZmluaXNoZWQgKHJ1c2hlZCkgXHUyMDE0IFB1cml0eSAke01hdGgucm91bmQodGhpcy5wdXJpdHkpfSUuYDtcbiAgICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgICB0eXBlOiAncHVyaXR5X3N1cmdlJyxcbiAgICAgICAgICAgIG1lc3NhZ2U6IGAke3N0YWdlLm5hbWV9IExPQ0tFRCBcdTIwMTQgUFVSSVRZICR7TWF0aC5yb3VuZCh0aGlzLnB1cml0eSl9JWAsXG4gICAgICAgICAgICB2YWx1ZTogdGhpcy5wdXJpdHksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBiYXRjaCBjb21wbGV0aW9uICh0aW1lciB1cCBPUiAxMDAlIHJlYWN0ZWQgKyBhbGwgMyBwdXJpZmljYXRpb24gc3RhZ2VzIGNvbXBsZXRlKVxuICAgIGNvbnN0IGFsbFB1cmlmaWVkID0gdGhpcy5zdGFnZXMuZXZlcnkoKHMpID0+IHMuY29tcGxldGVkKTtcbiAgICBpZiAodGhpcy5lbGFwc2VkU2VjID49IHIuZHVyYXRpb25TZWMgfHwgKHRoaXMucmVhY3Rpb25Qcm9ncmVzcyA+PSAwLjk5OSAmJiBhbGxQdXJpZmllZCkpIHtcbiAgICAgIHRoaXMuZmluaXNoQmF0Y2goZXZlbnRzKTtcbiAgICB9XG5cbiAgICByZXR1cm4gZXZlbnRzO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hCYXRjaChldmVudHM6IFNpbUV2ZW50W10pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5maW5pc2hlZCkgcmV0dXJuO1xuICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgZWFybmVkID0gc25hcC5wZXJjZW50WWllbGQgPj0gOTAgJiYgIXRoaXMub3ZlcmhlYXRlZDtcbiAgICB0aGlzLmdyYW50RWFybmVkID0gZWFybmVkID8gdGhpcy5yZWNpcGUuZ3JhbnRSZXdhcmQgOiAwO1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IGVhcm5lZFxuICAgICAgPyBgR1JBTlQgQVdBUkRFRCEgJHtzbmFwLnBlcmNlbnRZaWVsZC50b0ZpeGVkKDEpfSUgWWllbGQgKCskJHt0aGlzLmdyYW50RWFybmVkfSlgXG4gICAgICA6IHRoaXMub3ZlcmhlYXRlZFxuICAgICAgPyBgQmF0Y2ggY29tcGxldGUgKCR7c25hcC5wZXJjZW50WWllbGQudG9GaXhlZCgxKX0lKSwgYnV0IG92ZXJoZWF0IHZvaWRlZCBncmFudC5gXG4gICAgICA6IGBCYXRjaCBjb21wbGV0ZTogJHtzbmFwLnBlcmNlbnRZaWVsZC50b0ZpeGVkKDEpfSUgWWllbGQgKE5lZWQgPjkwJSBmb3IgR3JhbnQpLmA7XG5cbiAgICBldmVudHMucHVzaCh7XG4gICAgICB0eXBlOiAnYmF0Y2hfY29tcGxldGUnLFxuICAgICAgbWVzc2FnZTogdGhpcy5zdGF0dXNNZXNzYWdlLFxuICAgICAgdmFsdWU6IHRoaXMuZ3JhbnRFYXJuZWQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogU2ltU25hcHNob3Qge1xuICAgIGNvbnN0IHIgPSB0aGlzLnJlY2lwZTtcbiAgICAvLyBGaWx0cmF0aW9uIHBlbmFsdHk6IGluY29tcGxldGUgcHVyaXR5IGhvbGRzIGJhY2sgdXAgdG8gMTYlIG9mIGNsZWFuIHByb2R1Y3QgYXMgdW5yZWNvdmVyZWQgcmVzaWR1ZVxuICAgIGNvbnN0IHB1cml0eUZhY3RvciA9IGNsYW1wKDAuODQgKyAodGhpcy5wdXJpdHkgLyAxMDApICogMC4xNiwgMC44NCwgMS4wKTtcbiAgICBjb25zdCBhY3R1YWxHcmFtcyA9IE1hdGgubWF4KDAsIHRoaXMuY2xlYW5Qcm9kdWN0RyAqIHB1cml0eUZhY3Rvcik7XG4gICAgY29uc3QgZmlsdHJhdGlvbkxvc3NHID0gTWF0aC5tYXgoMCwgdGhpcy5jbGVhblByb2R1Y3RHIC0gYWN0dWFsR3JhbXMpO1xuICAgIGNvbnN0IHBlcmNlbnRZaWVsZCA9IGNsYW1wKChhY3R1YWxHcmFtcyAvIHIudGhlb3JldGljYWxHcmFtcykgKiAxMDAsIDAsIDEwMCk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgcmVjaXBlSWQ6IHIuaWQsXG4gICAgICBlbGFwc2VkU2VjOiB0aGlzLmVsYXBzZWRTZWMsXG4gICAgICByZW1haW5pbmdTZWM6IE1hdGgubWF4KDAsIHIuZHVyYXRpb25TZWMgLSB0aGlzLmVsYXBzZWRTZWMpLFxuICAgICAgcmVhY3Rpb25Qcm9ncmVzczogdGhpcy5yZWFjdGlvblByb2dyZXNzLFxuICAgICAgdGVtcGVyYXR1cmU6IHRoaXMudGVtcGVyYXR1cmUsXG4gICAgICB0YXJnZXRUZW1wOiB0aGlzLnRhcmdldFRlbXAsXG4gICAgICBzdGlyUmF0ZTogdGhpcy5zdGlyUmF0ZSxcbiAgICAgIHByZXNzdXJlOiB0aGlzLnByZXNzdXJlLFxuICAgICAgcHVyaXR5OiB0aGlzLnB1cml0eSxcbiAgICAgIHRoZW9yZXRpY2FsR3JhbXM6IHIudGhlb3JldGljYWxHcmFtcyxcbiAgICAgIGFjdHVhbEdyYW1zLFxuICAgICAgcGVyY2VudFlpZWxkLFxuICAgICAgc2lkZVJlYWN0aW9uTG9zc0c6IHRoaXMuc2lkZVJlYWN0aW9uTG9zc0csXG4gICAgICBzcGlsbExvc3NHOiB0aGlzLnNwaWxsTG9zc0csXG4gICAgICBmaWx0cmF0aW9uTG9zc0csXG4gICAgICBib2lsb3Zlckxvc3NHOiB0aGlzLmJvaWxvdmVyTG9zc0csXG4gICAgICB0ZW1wSW5EYW5nZXI6IHRoaXMudGVtcGVyYXR1cmUgPj0gci50ZW1wRGFuZ2VyLFxuICAgICAgcHJlc3N1cmVJbkRhbmdlcjogdGhpcy5wcmVzc3VyZSA+PSByLnByZXNzdXJlRGFuZ2VyLFxuICAgICAgb3ZlcmhlYXRlZDogdGhpcy5vdmVyaGVhdGVkLFxuICAgICAgY29vbGluZ0Nvb2xkb3duOiB0aGlzLmNvb2xpbmdDb29sZG93bixcbiAgICAgIGNvb2xpbmdBY3RpdmVUaW1lcjogdGhpcy5jb29saW5nQWN0aXZlVGltZXIsXG4gICAgICBhdXRvVmFsdmVQdWxzZTogdGhpcy5hdXRvVmFsdmVQdWxzZSxcbiAgICAgIHRoZXJtYWxTcGlrZVRpbWVyOiB0aGlzLnRoZXJtYWxTcGlrZVRpbWVyLFxuICAgICAgcHVyaWZpY2F0aW9uU3RhZ2VzOiB0aGlzLnN0YWdlcy5tYXAoKHMpID0+ICh7IC4uLnMgfSkpLFxuICAgICAgZmluaXNoZWQ6IHRoaXMuZmluaXNoZWQsXG4gICAgICBncmFudEVhcm5lZDogdGhpcy5ncmFudEVhcm5lZCxcbiAgICAgIHN0YXR1c01lc3NhZ2U6IHRoaXMuc3RhdHVzTWVzc2FnZSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhdWdlQ29uZmlnIHtcbiAgbGFiZWw6IHN0cmluZztcbiAgdW5pdDogc3RyaW5nO1xuICBtaW46IG51bWJlcjtcbiAgbWF4OiBudW1iZXI7XG4gIHN3ZWV0TWluOiBudW1iZXI7XG4gIHN3ZWV0TWF4OiBudW1iZXI7XG4gIGRhbmdlckF0PzogbnVtYmVyO1xuICBhY2NlbnRDb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQW5hbG9nR2F1Z2Uge1xuICBwdWJsaWMgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJlemVsOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2YWx1ZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHVuaXRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGNvbmZpZzogR2F1Z2VDb25maWc7XG4gIHByaXZhdGUgcmFkaXVzID0gNjQ7XG4gIHByaXZhdGUgY3VycmVudFZhbDogbnVtYmVyO1xuICBwcml2YXRlIGRpc3BsYXlWYWw6IG51bWJlcjtcbiAgcHJpdmF0ZSBuZWVkbGVWZWwgPSAwO1xuICBwcml2YXRlIGRhbmdlckJsaW5rID0gZmFsc2U7XG4gIHByaXZhdGUgc3VyZ2VHbG93ID0gMDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCB4OiBudW1iZXIsIHk6IG51bWJlciwgcmFkaXVzOiBudW1iZXIsIGNvbmZpZzogR2F1Z2VDb25maWcpIHtcbiAgICB0aGlzLmNvbmZpZyA9IHsgLi4uY29uZmlnIH07XG4gICAgdGhpcy5yYWRpdXMgPSByYWRpdXM7XG4gICAgdGhpcy5jdXJyZW50VmFsID0gY29uZmlnLm1pbjtcbiAgICB0aGlzLmRpc3BsYXlWYWwgPSBjb25maWcubWluO1xuXG4gICAgdGhpcy5jb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIHRoaXMuYmV6ZWwgPSBzY2VuZS5hZGQuaW1hZ2UoMCwgMCwgJ2RpYWxfYmV6ZWwnKTtcbiAgICB0aGlzLmdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5sYWJlbFRleHQgPSBzY2VuZS5hZGQudGV4dCgwLCAtcmFkaXVzICogMC40MiwgY29uZmlnLmxhYmVsLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy52YWx1ZVRleHQgPSBzY2VuZS5hZGQudGV4dCgwLCByYWRpdXMgKiAwLjM0LCAnMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnVuaXRUZXh0ID0gc2NlbmUuYWRkLnRleHQoMCwgcmFkaXVzICogMC41OCwgY29uZmlnLnVuaXQsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyM2NDc0OGInLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5jb250YWluZXIuYWRkKFt0aGlzLmJlemVsLCB0aGlzLmdmeCwgdGhpcy5sYWJlbFRleHQsIHRoaXMudmFsdWVUZXh0LCB0aGlzLnVuaXRUZXh0XSk7XG4gICAgdGhpcy5yZXNpemUoeCwgeSwgcmFkaXVzKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb25maWcoY29uZmlnOiBHYXVnZUNvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuY29uZmlnID0geyAuLi5jb25maWcgfTtcbiAgICB0aGlzLmxhYmVsVGV4dC5zZXRUZXh0KGNvbmZpZy5sYWJlbCk7XG4gICAgdGhpcy51bml0VGV4dC5zZXRUZXh0KGNvbmZpZy51bml0KTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoeDogbnVtYmVyLCB5OiBudW1iZXIsIHJhZGl1czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yYWRpdXMgPSByYWRpdXM7XG4gICAgdGhpcy5jb250YWluZXIuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgY29uc3Qgc2NhbGUgPSAocmFkaXVzICogMikgLyAyNTY7XG4gICAgdGhpcy5iZXplbC5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICBjb25zdCBsYWJlbFB4ID0gTWF0aC5tYXgoMTAsIE1hdGgucm91bmQocmFkaXVzICogMC4xNzUpKTtcbiAgICBjb25zdCB2YWxQeCA9IE1hdGgubWF4KDEyLCBNYXRoLnJvdW5kKHJhZGl1cyAqIDAuMjUpKTtcbiAgICBjb25zdCB1bml0UHggPSBNYXRoLm1heCg5LCBNYXRoLnJvdW5kKHJhZGl1cyAqIDAuMTU1KSk7XG5cbiAgICB0aGlzLmxhYmVsVGV4dC5zZXRGb250U2l6ZShsYWJlbFB4KS5zZXRQb3NpdGlvbigwLCAtcmFkaXVzICogMC4zNik7XG4gICAgdGhpcy52YWx1ZVRleHQuc2V0Rm9udFNpemUodmFsUHgpLnNldFBvc2l0aW9uKDAsIHJhZGl1cyAqIDAuMzQpO1xuICAgIHRoaXMudW5pdFRleHQuc2V0Rm9udFNpemUodW5pdFB4KS5zZXRQb3NpdGlvbigwLCByYWRpdXMgKiAwLjU3KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWYWx1ZSh2YWw6IG51bWJlciwgZGFuZ2VyQmxpbmsgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFZhbCA9IE1hdGgubWF4KHRoaXMuY29uZmlnLm1pbiwgTWF0aC5taW4odGhpcy5jb25maWcubWF4LCB2YWwpKTtcbiAgICB0aGlzLmRhbmdlckJsaW5rID0gZGFuZ2VyQmxpbms7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclB1cml0eVN1cmdlKCk6IHZvaWQge1xuICAgIHRoaXMuc3VyZ2VHbG93ID0gMS4wO1xuICAgIHRoaXMubmVlZGxlVmVsICs9IDI2MDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlciwgbm93TXM6IG51bWJlciwgZGVjaW1hbHMgPSAwKTogdm9pZCB7XG4gICAgLy8gU21vb3RoIHNwcmluZy1kYW1wZWQgbmVlZGxlIG1vdGlvblxuICAgIGNvbnN0IHN0aWZmbmVzcyA9IHRoaXMuc3VyZ2VHbG93ID4gMC4xID8gMTQwIDogNzU7XG4gICAgY29uc3QgZGFtcGluZyA9IHRoaXMuc3VyZ2VHbG93ID4gMC4xID8gMTQgOiAxMztcbiAgICBjb25zdCBkaWZmID0gdGhpcy5jdXJyZW50VmFsIC0gdGhpcy5kaXNwbGF5VmFsO1xuICAgIGNvbnN0IHJhbmdlID0gTWF0aC5tYXgoMSwgdGhpcy5jb25maWcubWF4IC0gdGhpcy5jb25maWcubWluKTtcbiAgICB0aGlzLm5lZWRsZVZlbCArPSAoZGlmZiAvIHJhbmdlKSAqIHN0aWZmbmVzcyAqIGR0ICogcmFuZ2U7XG4gICAgdGhpcy5uZWVkbGVWZWwgKj0gTWF0aC5leHAoLWRhbXBpbmcgKiBkdCk7XG4gICAgdGhpcy5kaXNwbGF5VmFsID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLmNvbmZpZy5taW4sXG4gICAgICBNYXRoLm1pbih0aGlzLmNvbmZpZy5tYXgsIHRoaXMuZGlzcGxheVZhbCArIHRoaXMubmVlZGxlVmVsICogZHQpXG4gICAgKTtcbiAgICBpZiAoTWF0aC5hYnMoZGlmZikgPCAwLjA1ICYmIE1hdGguYWJzKHRoaXMubmVlZGxlVmVsKSA8IDAuMDUpIHtcbiAgICAgIHRoaXMuZGlzcGxheVZhbCA9IHRoaXMuY3VycmVudFZhbDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdXJnZUdsb3cgPiAwKSB7XG4gICAgICB0aGlzLnN1cmdlR2xvdyA9IE1hdGgubWF4KDAsIHRoaXMuc3VyZ2VHbG93IC0gZHQgKiAxLjM1KTtcbiAgICB9XG5cbiAgICB0aGlzLnZhbHVlVGV4dC5zZXRUZXh0KHRoaXMuY3VycmVudFZhbC50b0ZpeGVkKGRlY2ltYWxzKSk7XG5cbiAgICBjb25zdCByID0gdGhpcy5yYWRpdXM7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFN3ZWVwIGZyb20gMTM1IGRlZyB0byA0MDUgZGVnICgyNzAgZGVnIHRvdGFsIGFyYylcbiAgICBjb25zdCBzdGFydERlZyA9IDEzNTtcbiAgICBjb25zdCBzd2VlcERlZyA9IDI3MDtcbiAgICBjb25zdCB2YWxUb1JhZCA9ICh2OiBudW1iZXIpOiBudW1iZXIgPT4ge1xuICAgICAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh2IC0gdGhpcy5jb25maWcubWluKSAvIHJhbmdlKSk7XG4gICAgICByZXR1cm4gUGhhc2VyLk1hdGguRGVnVG9SYWQoc3RhcnREZWcgKyB0ICogc3dlZXBEZWcpO1xuICAgIH07XG5cbiAgICBjb25zdCBhcmNSID0gciAqIDAuNjc7XG4gICAgY29uc3QgYXJjVyA9IE1hdGgubWF4KDQsIHIgKiAwLjA4NSk7XG5cbiAgICAvLyBCYXNlIGRhcmsgdHJhY2sgYXJjXG4gICAgZy5saW5lU3R5bGUoYXJjVywgMHgxZTI5M2IsIDAuOSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYygwLCAwLCBhcmNSLCBQaGFzZXIuTWF0aC5EZWdUb1JhZChzdGFydERlZyksIFBoYXNlci5NYXRoLkRlZ1RvUmFkKHN0YXJ0RGVnICsgc3dlZXBEZWcpLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBPcHRpbWFsIGdyZWVuIHN3ZWV0LXNwb3QgYXJjXG4gICAgZy5saW5lU3R5bGUoYXJjVywgMHgxMGI5ODEsIDAuOTIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoMCwgMCwgYXJjUiwgdmFsVG9SYWQodGhpcy5jb25maWcuc3dlZXRNaW4pLCB2YWxUb1JhZCh0aGlzLmNvbmZpZy5zd2VldE1heCksIGZhbHNlKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERhbmdlciBhcmMgKGFtYmVyIC0+IHJlZCkgaWYgY29uZmlndXJlZFxuICAgIGlmICh0aGlzLmNvbmZpZy5kYW5nZXJBdCAhPT0gdW5kZWZpbmVkICYmIHRoaXMuY29uZmlnLmRhbmdlckF0IDwgdGhpcy5jb25maWcubWF4KSB7XG4gICAgICBnLmxpbmVTdHlsZShhcmNXLCAweGY1OWUwYiwgMC45KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYygwLCAwLCBhcmNSLCB2YWxUb1JhZCh0aGlzLmNvbmZpZy5kYW5nZXJBdCksIHZhbFRvUmFkKHRoaXMuY29uZmlnLm1heCksIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIHJhZGlhbCB0aWNrIG1hcmtzXG4gICAgY29uc3QgdGlja3MgPSAxMjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB0aWNrczsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChzdGFydERlZyArIChpIC8gdGlja3MpICogc3dlZXBEZWcpO1xuICAgICAgY29uc3QgaXNNYWpvciA9IGkgJSAzID09PSAwO1xuICAgICAgY29uc3QgaW5uZXIgPSBhcmNSIC0gKGlzTWFqb3IgPyByICogMC4xMyA6IHIgKiAwLjA4KTtcbiAgICAgIGNvbnN0IG91dGVyID0gYXJjUiAtIHIgKiAwLjAyO1xuICAgICAgZy5saW5lU3R5bGUoaXNNYWpvciA/IDIgOiAxLCBpc01ham9yID8gMHhjYmQ1ZTEgOiAweDY0NzQ4YiwgMC44NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oTWF0aC5jb3MoYW5nKSAqIGlubmVyLCBNYXRoLnNpbihhbmcpICogaW5uZXIpO1xuICAgICAgZy5saW5lVG8oTWF0aC5jb3MoYW5nKSAqIG91dGVyLCBNYXRoLnNpbihhbmcpICogb3V0ZXIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQmxpbmtpbmcgYW1iZXIgd2FybmluZyByaW5nIHdoZW4gaW4gZGFuZ2VyIHpvbmVcbiAgICBpZiAodGhpcy5kYW5nZXJCbGluaykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihub3dNcyAqIDAuMDE2KTtcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDQsIHIgKiAwLjA5KSwgMHhmNTllMGIsIDAuMzUgKyBwdWxzZSAqIDAuNjUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgciAqIDAuODYpO1xuICAgICAgdGhpcy52YWx1ZVRleHQuc2V0Q29sb3IocHVsc2UgPiAwLjUgPyAnI2ZiYmYyNCcgOiAnI2ZlZjNjNycpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdXJnZUdsb3cgPiAwLjAyKSB7XG4gICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCg1LCByICogMC4xMSksIDB4MzRkMzk5LCB0aGlzLnN1cmdlR2xvdyAqIDAuOSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSgwLCAwLCByICogMC44Nik7XG4gICAgICB0aGlzLnZhbHVlVGV4dC5zZXRDb2xvcignIzZlZTdiNycpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBpblN3ZWV0ID0gdGhpcy5jdXJyZW50VmFsID49IHRoaXMuY29uZmlnLnN3ZWV0TWluICYmIHRoaXMuY3VycmVudFZhbCA8PSB0aGlzLmNvbmZpZy5zd2VldE1heDtcbiAgICAgIHRoaXMudmFsdWVUZXh0LnNldENvbG9yKGluU3dlZXQgPyAnIzM0ZDM5OScgOiAnI2Y4ZmFmYycpO1xuICAgIH1cblxuICAgIC8vIEdsb3dpbmcgbmVlZGxlXG4gICAgY29uc3QgbmVlZGxlQW5nID0gdmFsVG9SYWQodGhpcy5kaXNwbGF5VmFsKTtcbiAgICBjb25zdCBuZWVkbGVMZW4gPSByICogMC42NDtcbiAgICBjb25zdCB0YWlsTGVuID0gciAqIDAuMTY7XG4gICAgY29uc3QgbmVlZGxlQ29sb3IgPSB0aGlzLmRhbmdlckJsaW5rXG4gICAgICA/IDB4ZjU5ZTBiXG4gICAgICA6IHRoaXMuc3VyZ2VHbG93ID4gMC4xXG4gICAgICA/IDB4MzRkMzk5XG4gICAgICA6IHRoaXMuY29uZmlnLmFjY2VudENvbG9yO1xuXG4gICAgLy8gT3V0ZXIgZ2xvdyBzdHJva2VcbiAgICBnLmxpbmVTdHlsZShNYXRoLm1heCg1LCByICogMC4wOSksIG5lZWRsZUNvbG9yLCAwLjM1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKC1NYXRoLmNvcyhuZWVkbGVBbmcpICogdGFpbExlbiwgLU1hdGguc2luKG5lZWRsZUFuZykgKiB0YWlsTGVuKTtcbiAgICBnLmxpbmVUbyhNYXRoLmNvcyhuZWVkbGVBbmcpICogbmVlZGxlTGVuLCBNYXRoLnNpbihuZWVkbGVBbmcpICogbmVlZGxlTGVuKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENvcmUgY3Jpc3AgbmVlZGxlXG4gICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMi41LCByICogMC4wNDIpLCAweGZmZmZmZiwgMC45Nik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygtTWF0aC5jb3MobmVlZGxlQW5nKSAqIHRhaWxMZW4sIC1NYXRoLnNpbihuZWVkbGVBbmcpICogdGFpbExlbik7XG4gICAgZy5saW5lVG8oTWF0aC5jb3MobmVlZGxlQW5nKSAqIG5lZWRsZUxlbiwgTWF0aC5zaW4obmVlZGxlQW5nKSAqIG5lZWRsZUxlbik7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDZW50ZXIgaHViIGNhcFxuICAgIGcuZmlsbFN0eWxlKDB4MGYxNzJhLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoMCwgMCwgTWF0aC5tYXgoNSwgciAqIDAuMSkpO1xuICAgIGcubGluZVN0eWxlKDIsIG5lZWRsZUNvbG9yLCAwLjk1KTtcbiAgICBnLnN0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
