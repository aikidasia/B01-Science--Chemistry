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

  // ../tmp/pf-build-phaser-shim-7IwojB/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-7IwojB/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var CafeAudioManager = class {
    bgm = null;
    muted = false;
    unlocked = false;
    lastBubbleAt = 0;
    setMuted(scene, muted) {
      this.muted = muted;
      scene.sound.mute = muted;
    }
    isMuted() {
      return this.muted;
    }
    toggleMute(scene) {
      this.setMuted(scene, !this.muted);
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      scene.sound.mute = this.muted;
      if (this.unlocked && this.bgm && this.bgm.isPlaying) return;
      this.unlocked = true;
      const ctx = scene.sound.context;
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      if (!this.bgm && scene.cache.audio.exists("cafe_bgm")) {
        this.bgm = scene.sound.add("cafe_bgm", {
          loop: true,
          volume: 0.28
        });
      }
      if (this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    playSfx(scene, key, volume = 0.55) {
      if (this.muted) return;
      if (!scene.cache.audio.exists(key)) return;
      if (key === "sfx_bubble") {
        const now = scene.time.now;
        if (now - this.lastBubbleAt < 340) return;
        this.lastBubbleAt = now;
      }
      try {
        scene.sound.play(key, { volume });
      } catch {
      }
    }
  };
  var cafeAudio = new CafeAudioManager();

  // src/platform.ts
  var SAVE_KEY = "solubility_cafe_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    shift: 1,
    coins: 0,
    upgrades: {
      autoStirrer: false,
      precisionBurner: false,
      secondStation: false,
      polishCloth: false
    },
    muted: false
  };
  var memStore = /* @__PURE__ */ new Map();
  function localFallbackGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const raw = memStore.get(key);
      return raw ? JSON.parse(raw) : null;
    }
  }
  function localFallbackSet(key, val) {
    const s = JSON.stringify(val);
    memStore.set(key, s);
    try {
      window.localStorage.setItem(key, s);
    } catch {
    }
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    try {
      if (storage?.get) {
        raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = localFallbackGet(SAVE_KEY);
      }
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const u = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : {};
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(obj.bestScore) ? Number(obj.bestScore) : 0,
      shift: Number.isFinite(obj.shift) && Number(obj.shift) >= 1 ? Number(obj.shift) : 1,
      coins: Number.isFinite(obj.coins) && Number(obj.coins) >= 0 ? Number(obj.coins) : 0,
      upgrades: {
        autoStirrer: Boolean(u.autoStirrer),
        precisionBurner: Boolean(u.precisionBurner),
        secondStation: Boolean(u.secondStation),
        polishCloth: Boolean(u.polishCloth)
      },
      muted: Boolean(obj.muted)
    };
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set(SAVE_KEY, data).catch(() => {
      });
    } else {
      localFallbackSet(SAVE_KEY, data);
    }
  }
  function registerAutoSave(getter) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: getter() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function hapticTap(ms = 12) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.cameras.main.setBackgroundColor("#1e140e");
      const title = this.add.text(w / 2, h / 2 - 36, "Solubility Curve Caf\xE9", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "34px",
        color: "#f9e3b4"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(w / 2, h / 2 + 16, 280, 14, 3876376).setStrokeStyle(2, 13146964);
      const barFill = this.add.rectangle(w / 2 - 136, h / 2 + 16, 4, 8, 16758861).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, 272 * val);
      });
      this.load.on("complete", () => {
        title.destroy();
        barBg.destroy();
        barFill.destroy();
      });
      this.load.image("cafe_bg", "assets/backgrounds/cafe_bg.png");
      this.load.image("barista", "assets/sprites/barista.png");
      this.load.image("beaker", "assets/sprites/beaker.png");
      this.load.image("spill", "assets/sprites/spill.png");
      this.load.spritesheet("customers", "assets/sprites/customers_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("jars", "assets/sprites/jars_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.audio("cafe_bgm", "assets/audio/cafe_bgm.mp3");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_scoop", "assets/audio/sfx_scoop.wav");
      this.load.audio("sfx_equilibrium", "assets/audio/sfx_equilibrium.wav");
      this.load.audio("sfx_stir", "assets/audio/sfx_stir.wav");
      this.load.audio("sfx_bubble", "assets/audio/sfx_bubble.wav");
      this.load.audio("sfx_serve_good", "assets/audio/sfx_serve_good.wav");
      this.load.audio("sfx_crash", "assets/audio/sfx_crash.wav");
      this.load.audio("sfx_spill", "assets/audio/sfx_spill.wav");
      this.load.audio("sfx_scrub", "assets/audio/sfx_scrub.wav");
      this.load.audio("sfx_rinse", "assets/audio/sfx_rinse.wav");
    }
    async create() {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
      const save = await loadSaveData();
      this.registry.set("save", save);
      cafeAudio.setMuted(this, save.muted);
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/CafeScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/chemistry.ts
  var GRAPH_MAX_TEMP = 100;
  var GRAPH_MAX_GRAMS = 200;
  var SOLUTES = {
    sucrose: {
      id: "sucrose",
      name: "Rock Sugar",
      formula: "C\u2081\u2082H\u2082\u2082O\u2081\u2081",
      shortName: "Sugar",
      colorHex: "#ffb84d",
      colorInt: 16758861,
      jarFrame: 0,
      // Starts high (75g at 0°C) and rises steeply to 195g at 100°C
      curveFn: (t) => 75 + 0.65 * t + 55e-4 * t * t
    },
    kno3: {
      id: "kno3",
      name: "Starlight Salt",
      formula: "KNO\u2083",
      shortName: "KNO\u2083",
      colorHex: "#6ce5ff",
      colorInt: 7136767,
      jarFrame: 1,
      // Classic steep KNO3 curve: 14g at 0°C -> 199g at 100°C
      curveFn: (t) => 14 + 0.35 * t + 0.015 * t * t
    },
    nacl: {
      id: "nacl",
      name: "Sea Salt",
      formula: "NaCl",
      shortName: "NaCl",
      colorHex: "#ff9080",
      colorInt: 16748672,
      jarFrame: 2,
      // Classic nearly-flat NaCl curve: 35g at 0°C -> 40g at 100°C
      curveFn: (t) => 35 + 0.05 * t
    }
  };
  var SOLUTE_LIST = [
    SOLUTES.sucrose,
    SOLUTES.kno3,
    SOLUTES.nacl
  ];
  var UPGRADES = [
    {
      id: "autoStirrer",
      name: "Auto-Stirrer Paddle",
      cost: 60,
      description: "Brass paddles stir your beakers hands-free for fast, smooth dissolving.",
      badge: "AUTO"
    },
    {
      id: "precisionBurner",
      name: "Precision Brass Burner",
      cost: 80,
      description: "Faster heating & ultra-steady Slow Cool for effortless rock candy.",
      badge: "TEMP+"
    },
    {
      id: "secondStation",
      name: "Second Brew Station",
      cost: 110,
      description: "Adds a 2nd beaker so you can slow-cool candy while brewing tonics.",
      badge: "2\xD7 LAB"
    },
    {
      id: "polishCloth",
      name: "Crystal Polish Cloth",
      cost: 70,
      description: "1-tap instant spill cleanup and +20% bonus tips from VIP critics.",
      badge: "VIP+"
    }
  ];
  function getSolubility(soluteId, tempC) {
    const clamped = Math.max(0, Math.min(GRAPH_MAX_TEMP, tempC));
    return SOLUTES[soluteId].curveFn(clamped);
  }
  function createBeaker(id) {
    return {
      id,
      soluteId: null,
      tempC: 25,
      addedGrams: 0,
      dissolvedGrams: 0,
      precipitateGrams: 0,
      state: "empty",
      stirVelocity: 0,
      equilibriumTimer: 0,
      equilibriumActive: false,
      justHitEquilibrium: false,
      justCrashed: false,
      crashFlashTimer: 0,
      thermalMode: "idle"
    };
  }
  function resetBeaker(beaker) {
    beaker.soluteId = null;
    beaker.tempC = 25;
    beaker.addedGrams = 0;
    beaker.dissolvedGrams = 0;
    beaker.precipitateGrams = 0;
    beaker.state = "empty";
    beaker.stirVelocity = 0;
    beaker.equilibriumTimer = 0;
    beaker.equilibriumActive = false;
    beaker.justHitEquilibrium = false;
    beaker.justCrashed = false;
    beaker.crashFlashTimer = 0;
    beaker.thermalMode = "idle";
  }
  function scoopSolute(beaker, soluteId, grams) {
    let switchedSolute = false;
    let crashed = false;
    if (beaker.soluteId !== soluteId) {
      beaker.soluteId = soluteId;
      beaker.addedGrams = 0;
      beaker.dissolvedGrams = 0;
      beaker.precipitateGrams = 0;
      beaker.state = "empty";
      beaker.equilibriumActive = false;
      beaker.equilibriumTimer = 0;
      switchedSolute = true;
    }
    if (beaker.state === "supersaturated") {
      const sat2 = getSolubility(soluteId, beaker.tempC);
      beaker.addedGrams = Math.min(GRAPH_MAX_GRAMS, beaker.addedGrams + grams);
      beaker.dissolvedGrams = Math.min(beaker.addedGrams, sat2);
      beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
      beaker.state = "crashed";
      beaker.justCrashed = true;
      beaker.crashFlashTimer = 1.1;
      beaker.equilibriumActive = false;
      crashed = true;
      return { switchedSolute, crashed };
    }
    beaker.addedGrams = Math.min(GRAPH_MAX_GRAMS, beaker.addedGrams + grams);
    const sat = getSolubility(soluteId, beaker.tempC);
    const immediateTarget = Math.min(beaker.addedGrams, sat);
    if (beaker.dissolvedGrams < immediateTarget) {
      beaker.dissolvedGrams = Math.min(
        immediateTarget,
        beaker.dissolvedGrams + grams * 0.55
      );
    }
    beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
    return { switchedSolute, crashed };
  }
  function triggerManualStir(beaker) {
    beaker.stirVelocity = Math.min(1, beaker.stirVelocity + 0.75);
    if (beaker.soluteId && beaker.state === "supersaturated") {
      const sat = getSolubility(beaker.soluteId, beaker.tempC);
      if (beaker.dissolvedGrams > sat + 10) {
        beaker.dissolvedGrams = sat;
        beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
        beaker.state = "crashed";
        beaker.justCrashed = true;
        beaker.crashFlashTimer = 1.1;
        beaker.equilibriumActive = false;
        return { crashed: true };
      }
    }
    return { crashed: false };
  }
  function stepBeaker(beaker, dt, upgrades) {
    beaker.justHitEquilibrium = false;
    beaker.justCrashed = false;
    if (beaker.crashFlashTimer > 0) {
      beaker.crashFlashTimer = Math.max(0, beaker.crashFlashTimer - dt);
    }
    if (upgrades.autoStirrer && beaker.soluteId && beaker.state !== "supersaturated") {
      beaker.stirVelocity = Math.max(beaker.stirVelocity, 0.52);
    } else {
      beaker.stirVelocity = Math.max(0, beaker.stirVelocity - dt * 0.65);
    }
    const heatRate = upgrades.precisionBurner ? 26 : 19;
    const slowCoolRate = upgrades.precisionBurner ? 11 : 9.5;
    const fastCoolRate = upgrades.precisionBurner ? 34 : 28;
    if (beaker.thermalMode === "heat") {
      beaker.tempC = Math.min(GRAPH_MAX_TEMP, beaker.tempC + heatRate * dt);
    } else if (beaker.thermalMode === "slow_cool") {
      beaker.tempC = Math.max(0, beaker.tempC - slowCoolRate * dt);
    } else if (beaker.thermalMode === "fast_cool") {
      beaker.tempC = Math.max(0, beaker.tempC - fastCoolRate * dt);
    }
    if (!beaker.soluteId || beaker.addedGrams <= 0.1) {
      beaker.dissolvedGrams = 0;
      beaker.precipitateGrams = 0;
      beaker.state = "empty";
      beaker.equilibriumActive = false;
      beaker.equilibriumTimer = 0;
      return;
    }
    const sat = getSolubility(beaker.soluteId, beaker.tempC);
    const prevEq = beaker.equilibriumActive;
    if (beaker.dissolvedGrams < Math.min(beaker.addedGrams, sat)) {
      const dissolveSpeed = 18 + beaker.stirVelocity * 52 + beaker.tempC * 0.25;
      beaker.dissolvedGrams = Math.min(
        Math.min(beaker.addedGrams, sat),
        beaker.dissolvedGrams + dissolveSpeed * dt
      );
    }
    const excessAboveCurve = beaker.dissolvedGrams - sat;
    if (excessAboveCurve > 4.5) {
      const hasSeedCrystals = beaker.precipitateGrams > 3.5;
      if (beaker.thermalMode === "fast_cool" || hasSeedCrystals) {
        if (beaker.state === "supersaturated" || excessAboveCurve > 9) {
          beaker.justCrashed = true;
          beaker.crashFlashTimer = 1;
        }
        beaker.dissolvedGrams = Math.max(sat, beaker.dissolvedGrams - 110 * dt);
        beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
        beaker.state = beaker.crashFlashTimer > 0.25 ? "crashed" : "saturated";
        beaker.equilibriumActive = false;
        return;
      }
      beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
      beaker.state = "supersaturated";
      beaker.equilibriumTimer += dt;
      beaker.equilibriumActive = true;
      if (!prevEq) {
        beaker.justHitEquilibrium = true;
      }
      return;
    }
    beaker.precipitateGrams = Math.max(0, beaker.addedGrams - beaker.dissolvedGrams);
    const nearCurve = Math.abs(beaker.dissolvedGrams - sat) <= 5.5;
    if (nearCurve && beaker.addedGrams >= sat - 5.5) {
      beaker.state = beaker.crashFlashTimer > 0.35 ? "crashed" : "saturated";
      beaker.equilibriumTimer += dt;
      beaker.equilibriumActive = beaker.state === "saturated";
      if (beaker.equilibriumActive && !prevEq) {
        beaker.justHitEquilibrium = true;
      }
    } else {
      beaker.state = "unsaturated";
      beaker.equilibriumTimer = 0;
      beaker.equilibriumActive = false;
    }
  }
  function evaluateOrder(beaker, order, isVip, upgrades) {
    if (!beaker.soluteId || beaker.state === "empty") {
      return {
        accepted: false,
        grade: "fail",
        payout: 0,
        feedback: "Beaker is empty!"
      };
    }
    if (beaker.soluteId !== order.soluteId) {
      return {
        accepted: false,
        grade: "fail",
        payout: 0,
        feedback: `Wanted ${SOLUTES[order.soluteId].name}, not ${SOLUTES[beaker.soluteId].name}!`
      };
    }
    const tempDiff = Math.abs(beaker.tempC - order.targetTempC);
    const stateMatch = beaker.state === order.targetState || order.targetState === "saturated" && beaker.state === "crashed";
    if (!stateMatch) {
      const labelMap = {
        unsaturated: "Unsaturated (below curve)",
        saturated: "Saturated (on curve)",
        supersaturated: "Supersaturated (above curve)"
      };
      return {
        accepted: false,
        grade: "fail",
        payout: 0,
        feedback: `Needs ${labelMap[order.targetState]}!`
      };
    }
    if (tempDiff > order.tempToleranceC + 4) {
      const dir = beaker.tempC < order.targetTempC ? "too cold" : "too hot";
      return {
        accepted: false,
        grade: "fail",
        payout: 0,
        feedback: `Drink is ${dir} (${Math.round(beaker.tempC)}\xB0C vs ${order.targetTempC}\xB0C)!`
      };
    }
    const vipMult = isVip && upgrades.polishCloth ? 1.2 : 1;
    if (tempDiff <= order.tempToleranceC * 0.6) {
      const payout2 = Math.round((order.basePay + order.tipBonus) * vipMult);
      return {
        accepted: true,
        grade: "perfect",
        payout: payout2,
        feedback: isVip ? "VIP Exquisite! Huge Tip!" : "Perfect Equilibrium!"
      };
    }
    const payout = Math.round((order.basePay + Math.round(order.tipBonus * 0.45)) * vipMult);
    return {
      accepted: true,
      grade: "good",
      payout,
      feedback: "Delicious Brew!"
    };
  }
  var orderSeq = 1;
  var REGULAR_NAMES = ["Pip", "Clara", "Milo", "Nora", "Bram", "Hazel"];
  var VIP_NAMES = ["Lord Alistair", "Duchess Celeste", "Baroness Opal", "Critic Aurelius"];
  function generateCustomerOrder(shift, isVip, excludeFrames = [], excludeNames = []) {
    const id = `ord_${orderSeq++}`;
    const framePool = isVip ? [2, 3] : [0, 1];
    const availFrames = framePool.filter((f) => !excludeFrames.includes(f));
    const pickFramePool = availFrames.length > 0 ? availFrames : framePool;
    const portraitFrame = pickFramePool[Math.floor(Math.random() * pickFramePool.length)];
    const namePool = isVip ? VIP_NAMES : REGULAR_NAMES;
    const availNames = namePool.filter((n) => !excludeNames.includes(n));
    const pickNamePool = availNames.length > 0 ? availNames : namePool;
    const customerName = pickNamePool[Math.floor(Math.random() * pickNamePool.length)];
    const roll = Math.random();
    let targetState = "unsaturated";
    let soluteId = "sucrose";
    let targetTempC = 50;
    let drinkName = "Honey Tonic";
    if (isVip) {
      if (shift >= 2 || roll > 0.35) {
        targetState = "supersaturated";
        soluteId = Math.random() < 0.55 ? "sucrose" : "kno3";
        targetTempC = soluteId === "sucrose" ? 25 : 30;
        drinkName = soluteId === "sucrose" ? "Supersat Rock Candy" : "Starlight Crystal Stick";
      } else {
        targetState = "saturated";
        soluteId = Math.random() < 0.5 ? "kno3" : "sucrose";
        targetTempC = 65;
        drinkName = soluteId === "kno3" ? "Saturated Starlight Brew" : "Crystal Sugar Infusion";
      }
    } else {
      if (roll < 0.42) {
        targetState = "unsaturated";
        const choices = ["kno3", "sucrose", "nacl"];
        soluteId = choices[Math.floor(Math.random() * choices.length)];
        targetTempC = soluteId === "nacl" ? 35 : Math.random() < 0.5 ? 60 : 40;
        drinkName = soluteId === "kno3" ? "Smooth Starlight Tonic" : soluteId === "sucrose" ? "Clear Amber Tea" : "Iced Sea Salt Spritz";
      } else if (roll < 0.82 || shift === 1) {
        targetState = "saturated";
        const choices = ["nacl", "sucrose", "kno3"];
        soluteId = choices[Math.floor(Math.random() * choices.length)];
        targetTempC = soluteId === "nacl" ? 50 : Math.random() < 0.5 ? 55 : 70;
        drinkName = soluteId === "nacl" ? "Saturated Brine Elixir" : soluteId === "sucrose" ? "Saturated Sugar Syrup" : "Starlight Geode Tea";
      } else {
        targetState = "supersaturated";
        soluteId = Math.random() < 0.5 ? "sucrose" : "kno3";
        targetTempC = 25;
        drinkName = soluteId === "sucrose" ? "Rock Candy Skewers" : "Frost Starlight Candy";
      }
    }
    const basePay = targetState === "supersaturated" ? 42 : targetState === "saturated" ? 26 : 18;
    const tipBonus = isVip ? 28 : 10;
    const tempToleranceC = isVip ? 8 : 11;
    const maxPatienceSec = isVip ? Math.max(36, 52 - shift * 2) : Math.max(44, 62 - shift * 2);
    return {
      customerName,
      portraitFrame,
      maxPatienceSec,
      order: {
        id,
        drinkName,
        soluteId,
        targetState,
        targetTempC,
        tempToleranceC,
        basePay,
        tipBonus
      }
    };
  }

  // src/scenes/CafeScene.ts
  var SHIFT_DURATION_SEC = 90;
  var LOGICAL_W = 1280;
  var LOGICAL_H = 720;
  var CafeScene = class extends import_phaser2.default.Scene {
    save;
    shiftTimeLeft = SHIFT_DURATION_SEC;
    shiftEnding = false;
    ordersServed = 0;
    vipsServed = 0;
    spillsCreated = 0;
    spillsCleaned = 0;
    shiftCoinsEarned = 0;
    beakers = [];
    activeBeakerIdx = 0;
    selectedSolute = "sucrose";
    slots = [];
    selectedSlotIdx = 0;
    spawnCooldown = 1;
    bg;
    stage;
    hudContainer;
    guideContainer;
    guideVisible = false;
    // Dynamic graphics layers inside stage (1280x720 logical coordinates)
    graphGfx;
    beakerLiquidGfx;
    eqGlowGfx;
    hoverTooltipBg;
    hoverTooltipTxt;
    graphStatePillBg;
    graphStatePillTxt;
    // Top HUD elements
    hudBg;
    shiftTxt;
    timerTxt;
    coinsTxt;
    servedTxt;
    muteBtnTxt;
    // Customer seat UI objects
    seatViews = [];
    // Workbench UI objects
    jarContainers = [];
    beakerViews = [];
    serveBtnBg;
    serveBtnTxt;
    stirBtnSubTxt;
    coachBannerBg;
    coachBannerTxt;
    toasts = [];
    particles = [];
    animClock = 0;
    // Graph rect in logical 1280x720 coordinates
    graphRect = {
      x: 685,
      y: 96,
      w: 540,
      h: 248,
      padL: 52,
      padR: 62,
      padT: 26,
      padB: 34
    };
    resizeHandler;
    unsubscribeAutoSave;
    activeHoldMode = "idle";
    constructor() {
      super({ key: "CafeScene" });
    }
    init() {
      this.save = this.registry.get("save") || structuredClone(DEFAULT_SAVE);
      this.shiftTimeLeft = SHIFT_DURATION_SEC;
      this.shiftEnding = false;
      this.ordersServed = 0;
      this.vipsServed = 0;
      this.spillsCreated = 0;
      this.spillsCleaned = 0;
      this.shiftCoinsEarned = 0;
      this.selectedSolute = "sucrose";
      this.activeBeakerIdx = 0;
      this.selectedSlotIdx = 0;
      this.spawnCooldown = 0.6;
      this.guideVisible = false;
      this.toasts = [];
      this.particles = [];
      this.seatViews = [];
      this.jarContainers = [];
      this.beakerViews = [];
      this.animClock = 0;
      this.activeHoldMode = "idle";
      this.beakers = [createBeaker(0)];
      if (this.save.upgrades.secondStation) {
        this.beakers.push(createBeaker(1));
      }
      this.slots = [0, 1, 2].map((idx) => ({
        slotIndex: idx,
        occupied: false,
        isVip: false,
        portraitFrame: 0,
        customerName: "",
        order: null,
        patience: 1,
        maxPatienceSec: 50,
        hasSpill: false,
        spillScrubsLeft: 0,
        arrivalAnim: 0,
        mood: "waiting"
      }));
    }
    create() {
      cafeAudio.unlockAndStartBgm(this);
      this.bg = this.add.image(0, 0, "cafe_bg").setOrigin(0.5);
      this.stage = this.add.container(0, 0);
      this.buildCounterAndSeats();
      this.buildSolubilityBackboard();
      this.buildWorkbench();
      this.buildTopHud();
      this.buildGuideModal();
      this.bindKeyboard();
      this.spawnCustomerInSlot(0, false);
      this.spawnCustomerInSlot(1, true);
      this.selectedSlotIdx = 0;
      this.syncSelectedSoluteToCustomer(0);
      this.relayout(this.scale.width, this.scale.height);
      this.resizeHandler = () => this.relayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.resizeHandler);
      this.unsubscribeAutoSave = registerAutoSave(() => this.save);
      this.input.on("pointerup", () => {
        this.setHoldThermal("idle");
      });
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
        }
      });
      this.syncWindowHandle();
    }
    buildTopHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(50);
      this.hudBg = this.add.rectangle(0, 0, 1280, 48, 1970698, 0.92).setOrigin(0, 0).setStrokeStyle(1, 10186293);
      this.shiftTxt = this.add.text(64, 24, `Shift ${this.save.shift}`, {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "20px",
        color: "#fce6b8"
      }).setOrigin(0, 0.5);
      this.timerTxt = this.add.text(200, 24, "01:30", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "18px",
        color: "#8ce6ff"
      }).setOrigin(0, 0.5);
      this.coinsTxt = this.add.text(320, 24, `Coins: ${this.save.coins}`, {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "18px",
        color: "#ffd25a"
      }).setOrigin(0, 0.5);
      this.servedTxt = this.add.text(470, 24, "Served: 0", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "17px",
        color: "#b9f0be"
      }).setOrigin(0, 0.5);
      const guideBtnBg = this.add.rectangle(0, 24, 96, 32, 3876118).setStrokeStyle(1.5, 13935706).setInteractive({ useHandCursor: true });
      const guideBtnTxt = this.add.text(0, 24, "? Guide", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "14px",
        color: "#fce6b8"
      }).setOrigin(0.5);
      guideBtnBg.setName("guideBtnBg");
      guideBtnTxt.setName("guideBtnTxt");
      guideBtnBg.on("pointerdown", () => {
        cafeAudio.playSfx(this, "sfx_click", 0.5);
        this.toggleGuide(!this.guideVisible);
      });
      const muteBtnBg = this.add.rectangle(0, 24, 86, 32, 3876118).setStrokeStyle(1.5, 13935706).setInteractive({ useHandCursor: true });
      this.muteBtnTxt = this.add.text(0, 24, cafeAudio.isMuted() ? "\u{1F507} Off" : "\u{1F50A} On", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "14px",
        color: "#fce6b8"
      }).setOrigin(0.5);
      muteBtnBg.setName("muteBtnBg");
      this.muteBtnTxt.setName("muteBtnTxt");
      muteBtnBg.on("pointerdown", () => {
        const muted = cafeAudio.toggleMute(this);
        this.save.muted = muted;
        persistSaveData(this.save);
        this.muteBtnTxt.setText(muted ? "\u{1F507} Off" : "\u{1F50A} On");
      });
      this.hudContainer.add([
        this.hudBg,
        this.shiftTxt,
        this.timerTxt,
        this.coinsTxt,
        this.servedTxt,
        guideBtnBg,
        guideBtnTxt,
        muteBtnBg,
        this.muteBtnTxt
      ]);
    }
    buildCounterAndSeats() {
      const seatXs = [132, 336, 540];
      const seatY = 365;
      seatXs.forEach((sx, idx) => {
        const container = this.add.container(sx, seatY);
        const portrait = this.add.sprite(0, 12, "customers", idx % 4).setOrigin(0.5, 1).setScale(0.42).setInteractive({ useHandCursor: true });
        portrait.on("pointerdown", () => this.onClickSeat(idx));
        const cardY = -205;
        const cardBg = this.add.rectangle(0, cardY, 186, 124, 2496270, 0.94).setStrokeStyle(2, 12093768).setInteractive({ useHandCursor: true });
        cardBg.on("pointerdown", () => this.onClickSeat(idx));
        const vipBadgeBg = this.add.rectangle(0, cardY - 62, 108, 22, 10181140).setStrokeStyle(1.5, 16770180);
        const vipBadgeTxt = this.add.text(0, cardY - 62, "\u2605 VIP CRITIC", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "11px",
          color: "#fff4c2"
        }).setOrigin(0.5);
        const nameTxt = this.add.text(0, cardY - 40, "Customer", {
          fontFamily: "SpectralTitle, Georgia, serif",
          fontSize: "15px",
          color: "#f9e3b4"
        }).setOrigin(0.5);
        const soluteDot = this.add.circle(-74, cardY - 14, 7, 16758861);
        const soluteTxt = this.add.text(-60, cardY - 14, "Rock Sugar", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "14px",
          color: "#fff2d6"
        }).setOrigin(0, 0.5);
        const stateBadgeBg = this.add.rectangle(0, cardY + 14, 166, 24, 3876376).setStrokeStyle(1, 9200436);
        const stateBadgeTxt = this.add.text(0, cardY + 14, "SATURATED", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "12px",
          color: "#ffd470"
        }).setOrigin(0.5);
        const tempTxt = this.add.text(0, cardY + 38, "Target: 60\xB0C", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "13px",
          color: "#c9e8ff"
        }).setOrigin(0.5);
        const patienceBg = this.add.rectangle(0, cardY + 55, 166, 8, 1445128);
        const patienceFill = this.add.rectangle(-83, cardY + 55, 166, 8, 6476920).setOrigin(0, 0.5);
        const spillSprite = this.add.image(0, -14, "spill").setOrigin(0.5).setScale(0.68).setVisible(false).setInteractive({ useHandCursor: true });
        spillSprite.on("pointerdown", () => this.scrubSpill(idx));
        const spillLabelBg = this.add.rectangle(0, -68, 138, 30, 7216916, 0.96).setStrokeStyle(2, 16752762).setVisible(false).setInteractive({ useHandCursor: true });
        spillLabelBg.on("pointerdown", () => this.scrubSpill(idx));
        const spillLabelTxt = this.add.text(0, -68, "SCRUB SPILL (3)", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "13px",
          color: "#ffe5d4"
        }).setOrigin(0.5).setVisible(false);
        container.add([
          portrait,
          cardBg,
          vipBadgeBg,
          vipBadgeTxt,
          nameTxt,
          soluteDot,
          soluteTxt,
          stateBadgeBg,
          stateBadgeTxt,
          tempTxt,
          patienceBg,
          patienceFill,
          spillSprite,
          spillLabelBg,
          spillLabelTxt
        ]);
        this.stage.add(container);
        this.seatViews.push({
          container,
          portrait,
          cardBg,
          vipBadgeBg,
          vipBadgeTxt,
          nameTxt,
          soluteDot,
          soluteTxt,
          stateBadgeBg,
          stateBadgeTxt,
          tempTxt,
          patienceBg,
          patienceFill,
          spillSprite,
          spillLabelBg,
          spillLabelTxt
        });
      });
    }
    buildSolubilityBackboard() {
      const g = this.graphRect;
      const frameOuter = this.add.rectangle(g.x + g.w / 2, g.y + g.h / 2 - 8, g.w + 20, g.h + 44, 3875603, 0.98).setStrokeStyle(3, 13935706);
      const boardBg = this.add.rectangle(g.x + g.w / 2, g.y + g.h / 2 - 4, g.w + 4, g.h + 28, 1252129, 0.96).setStrokeStyle(1.5, 6059397);
      const headerTxt = this.add.text(g.x + 12, g.y - 16, "Solubility Curve  (g solute / 100g H\u2082O)", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "17px",
        color: "#f9e3b4"
      }).setOrigin(0, 0.5);
      this.graphStatePillBg = this.add.rectangle(g.x + g.w - 78, g.y - 16, 152, 24, 2504e3).setStrokeStyle(1.5, 9230847);
      this.graphStatePillTxt = this.add.text(g.x + g.w - 78, g.y - 16, "EMPTY", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "12px",
        color: "#d4f0ff"
      }).setOrigin(0.5);
      this.graphGfx = this.add.graphics();
      const plotX = g.x + g.padL;
      const plotY = g.y + g.padT;
      const plotW = g.w - g.padL - g.padR;
      const plotH = g.h - g.padT - g.padB;
      const axisLabels = [];
      for (let t = 0; t <= 100; t += 20) {
        const px = plotX + t / GRAPH_MAX_TEMP * plotW;
        axisLabels.push(
          this.add.text(px, plotY + plotH + 14, `${t}\xB0C`, {
            fontFamily: "VarelaUI, sans-serif",
            fontSize: "12px",
            color: "#b7c9d4"
          }).setOrigin(0.5)
        );
      }
      for (let gr = 0; gr <= 200; gr += 50) {
        const py = plotY + plotH - gr / GRAPH_MAX_GRAMS * plotH;
        axisLabels.push(
          this.add.text(plotX - 8, py, `${gr}g`, {
            fontFamily: "VarelaUI, sans-serif",
            fontSize: "12px",
            color: "#b7c9d4"
          }).setOrigin(1, 0.5)
        );
      }
      SOLUTE_LIST.forEach((sol) => {
        const s100 = getSolubility(sol.id, 100);
        const py = plotY + plotH - s100 / GRAPH_MAX_GRAMS * plotH;
        const yOff = sol.id === "kno3" ? -9 : sol.id === "sucrose" ? 9 : 0;
        axisLabels.push(
          this.add.text(plotX + plotW + 6, py + yOff, sol.shortName, {
            fontFamily: "VarelaUI, sans-serif",
            fontSize: "13px",
            color: sol.colorHex
          }).setOrigin(0, 0.5)
        );
      });
      const hoverZone = this.add.rectangle(plotX + plotW / 2, plotY + plotH / 2, plotW, plotH, 0, 0).setInteractive({ useHandCursor: true });
      this.hoverTooltipBg = this.add.rectangle(plotX + 80, plotY + 18, 178, 24, 1977398, 0.94).setStrokeStyle(1, 10082815).setVisible(false);
      this.hoverTooltipTxt = this.add.text(plotX + 80, plotY + 18, "", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "12px",
        color: "#eef8ff"
      }).setOrigin(0.5).setVisible(false);
      const updateHover = (ptr) => {
        const local = this.stage.getLocalPoint(ptr.x, ptr.y);
        const normX = import_phaser2.default.Math.Clamp((local.x - plotX) / plotW, 0, 1);
        const tC = Math.round(normX * GRAPH_MAX_TEMP);
        const solId = this.getActiveBeaker().soluteId || this.selectedSolute;
        const sat = Math.round(getSolubility(solId, tC));
        this.hoverTooltipTxt.setText(`${tC}\xB0C \u2192 ${SOLUTES[solId].shortName}: ${sat}g`);
        const tx = import_phaser2.default.Math.Clamp(local.x, plotX + 90, plotX + plotW - 90);
        this.hoverTooltipBg.setPosition(tx, plotY + 14).setVisible(true);
        this.hoverTooltipTxt.setPosition(tx, plotY + 14).setVisible(true);
      };
      hoverZone.on("pointermove", updateHover);
      hoverZone.on("pointerdown", updateHover);
      hoverZone.on("pointerout", () => {
        this.hoverTooltipBg.setVisible(false);
        this.hoverTooltipTxt.setVisible(false);
      });
      this.stage.add([
        frameOuter,
        boardBg,
        headerTxt,
        this.graphStatePillBg,
        this.graphStatePillTxt,
        this.graphGfx,
        ...axisLabels,
        hoverZone,
        this.hoverTooltipBg,
        this.hoverTooltipTxt
      ]);
    }
    buildWorkbench() {
      const counterBg = this.add.rectangle(640, 540, 1236, 316, 2496013, 0.94).setStrokeStyle(3, 11040828);
      this.eqGlowGfx = this.add.graphics();
      const div1 = this.add.rectangle(412, 540, 2, 286, 7030822, 0.7);
      const div2 = this.add.rectangle(850, 540, 2, 286, 7030822, 0.7);
      this.coachBannerBg = this.add.rectangle(640, 386, 760, 26, 3810325, 0.96).setStrokeStyle(1, 13935706);
      this.coachBannerTxt = this.add.text(
        640,
        386,
        "1. Pick a Crystal Jar & scoop solute   \u2022   2. Heat / Slow-Cool to target   \u2022   3. Serve!",
        {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "13px",
          color: "#f9dfaa"
        }
      ).setOrigin(0.5);
      this.stage.add([counterBg, this.eqGlowGfx, div1, div2, this.coachBannerBg, this.coachBannerTxt]);
      const leftTitle = this.add.text(216, 412, "Crystal Jars & Scoops", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "19px",
        color: "#fce6b8"
      }).setOrigin(0.5);
      this.stage.add(leftTitle);
      SOLUTE_LIST.forEach((sol, idx) => {
        const jx = 98 + idx * 118;
        const jy = 492;
        const ring = this.add.rectangle(jx, jy + 4, 104, 122, 3744790, 0.9).setStrokeStyle(2, sol.colorInt).setInteractive({ useHandCursor: true });
        const sprite = this.add.sprite(jx, jy - 8, "jars", sol.jarFrame).setOrigin(0.5).setScale(0.35).setInteractive({ useHandCursor: true });
        const label = this.add.text(jx, jy + 48, sol.shortName, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "14px",
          color: sol.colorHex
        }).setOrigin(0.5);
        const selectFn = () => {
          this.selectedSolute = sol.id;
          cafeAudio.playSfx(this, "sfx_click", 0.5);
          hapticTap(8);
          this.refreshJarSelection();
        };
        ring.on("pointerdown", selectFn);
        sprite.on("pointerdown", selectFn);
        this.stage.add([ring, sprite, label]);
        this.jarContainers.push({ soluteId: sol.id, sprite, ring, label });
      });
      const scoopValues = [5, 15, 30];
      scoopValues.forEach((grams, idx) => {
        const bx = 86 + idx * 92;
        const by = 600;
        const btn = this.add.rectangle(bx, by, 82, 46, 4927516).setStrokeStyle(2, 13935706).setInteractive({ useHandCursor: true });
        const txt = this.add.text(bx, by, `+${grams}g`, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "17px",
          color: "#fff0cc"
        }).setOrigin(0.5);
        btn.on("pointerover", () => btn.setFillStyle(6504228));
        btn.on("pointerout", () => btn.setFillStyle(4927516));
        btn.on("pointerdown", () => this.doScoop(grams));
        this.stage.add([btn, txt]);
      });
      const rinseBtn = this.add.rectangle(362, 600, 74, 46, 6039072).setStrokeStyle(2, 15239805).setInteractive({ useHandCursor: true });
      const rinseTxt = this.add.text(362, 600, "Rinse", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "15px",
        color: "#ffdcd6"
      }).setOrigin(0.5);
      rinseBtn.on("pointerover", () => rinseBtn.setFillStyle(7877162));
      rinseBtn.on("pointerout", () => rinseBtn.setFillStyle(6039072));
      rinseBtn.on("pointerdown", () => this.doRinse());
      this.stage.add([rinseBtn, rinseTxt]);
      const scoopHint = this.add.text(216, 650, "Tap a jar, then scoop solute into 100g H\u2082O", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "13px",
        color: "#c9af87"
      }).setOrigin(0.5);
      this.stage.add(scoopHint);
      const centerTitle = this.add.text(631, 412, this.beakers.length > 1 ? "Brew Stations (Tap to Switch)" : "Brewing Beaker (100g H\u2082O)", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "19px",
        color: "#fce6b8"
      }).setOrigin(0.5);
      this.stage.add(centerTitle);
      this.beakerLiquidGfx = this.add.graphics();
      this.stage.add(this.beakerLiquidGfx);
      const beakerXs = this.beakers.length > 1 ? [532, 730] : [631];
      beakerXs.forEach((bx, idx) => {
        const by = 528;
        const container = this.add.container(bx, by);
        const selectBorder = this.add.rectangle(0, 12, this.beakers.length > 1 ? 184 : 260, 224, 3284755, 0.45).setStrokeStyle(2.5, idx === 0 ? 16765530 : 7031339).setInteractive({ useHandCursor: true });
        selectBorder.on("pointerdown", () => {
          this.activeBeakerIdx = idx;
          cafeAudio.playSfx(this, "sfx_click", 0.45);
          this.refreshBeakerSelection();
        });
        const sprite = this.add.image(0, -14, "beaker").setOrigin(0.5).setScale(0.64);
        const autoBadge = this.add.text(0, -90, "\u2699 AUTO-STIR", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "11px",
          color: "#a3f5b2"
        }).setOrigin(0.5).setVisible(this.save.upgrades.autoStirrer);
        const tempReadout = this.add.text(0, 72, "25\xB0C", {
          fontFamily: "SpectralTitle, Georgia, serif",
          fontSize: "21px",
          color: "#fce6b8"
        }).setOrigin(0.5);
        const gramsReadout = this.add.text(0, 95, "0g dissolved", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "14px",
          color: "#d9c29c"
        }).setOrigin(0.5);
        const stateReadout = this.add.text(0, 115, "EMPTY", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "13px",
          color: "#9ec5d6"
        }).setOrigin(0.5);
        container.add([
          selectBorder,
          sprite,
          autoBadge,
          tempReadout,
          gramsReadout,
          stateReadout
        ]);
        this.stage.add(container);
        this.beakerViews.push({
          container,
          sprite,
          selectBorder,
          tempReadout,
          gramsReadout,
          stateReadout,
          autoBadge,
          cx: bx,
          cy: by
        });
      });
      this.stage.bringToTop(this.beakerLiquidGfx);
      const rightTitle = this.add.text(1054, 412, "Thermal & Serving Controls", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "19px",
        color: "#fce6b8"
      }).setOrigin(0.5);
      this.stage.add(rightTitle);
      const makeHoldBtn = (x, y, w, h, label, sub, fill, stroke, mode) => {
        const bg = this.add.rectangle(x, y, w, h, fill).setStrokeStyle(2, stroke).setInteractive({ useHandCursor: true });
        const t1 = this.add.text(x, y - 9, label, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "16px",
          color: "#fff6e6"
        }).setOrigin(0.5);
        const t2 = this.add.text(x, y + 12, sub, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "11px",
          color: "#e5d4be"
        }).setOrigin(0.5);
        bg.on("pointerdown", () => {
          this.setHoldThermal(mode);
          cafeAudio.playSfx(this, "sfx_bubble", 0.45);
          hapticTap(8);
          this.applyThermalNudge(mode);
        });
        bg.on("pointerup", () => this.setHoldThermal("idle"));
        bg.on("pointerout", () => {
          if (this.activeHoldMode === mode) this.setHoldThermal("idle");
        });
        this.stage.add([bg, t1, t2]);
      };
      makeHoldBtn(956, 466, 178, 54, "\u{1F525} HEAT \u25B2", "Hold to warm up", 8204828, 16751466, "heat");
      makeHoldBtn(1150, 466, 178, 54, "\u2728 SLOW COOL \u25BC", "Safe for Rock Candy", 2378339, 8118527, "slow_cool");
      makeHoldBtn(956, 534, 178, 54, "\u2744 FAST COOL", "Quick chill (crashes!)", 1913948, 8432383, "fast_cool");
      const stirBtnBg = this.add.rectangle(1150, 534, 178, 54, 4864034).setStrokeStyle(2, 15254138).setInteractive({ useHandCursor: true });
      const stirBtnTxt = this.add.text(1150, 525, "\u21BB STIR", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "16px",
        color: "#fff4dc"
      }).setOrigin(0.5);
      this.stirBtnSubTxt = this.add.text(
        1150,
        546,
        this.save.upgrades.autoStirrer ? "Auto-Stirrer Active" : "Dissolve faster",
        {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "11px",
          color: this.save.upgrades.autoStirrer ? "#9ff5ac" : "#dec7a0"
        }
      ).setOrigin(0.5);
      stirBtnBg.on("pointerover", () => stirBtnBg.setFillStyle(6375725));
      stirBtnBg.on("pointerout", () => stirBtnBg.setFillStyle(4864034));
      stirBtnBg.on("pointerdown", () => this.doStir());
      this.stage.add([stirBtnBg, stirBtnTxt, this.stirBtnSubTxt]);
      this.serveBtnBg = this.add.rectangle(1053, 622, 372, 62, 3112266).setStrokeStyle(3, 10416309).setInteractive({ useHandCursor: true });
      this.serveBtnTxt = this.add.text(1053, 622, "\u2605 SERVE DRINK", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "22px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.serveBtnBg.on("pointerover", () => this.serveBtnBg.setScale(1.02));
      this.serveBtnBg.on("pointerout", () => this.serveBtnBg.setScale(1));
      this.serveBtnBg.on("pointerdown", () => this.doServe());
      this.stage.add([this.serveBtnBg, this.serveBtnTxt]);
      this.refreshJarSelection();
      this.refreshBeakerSelection();
    }
    buildGuideModal() {
      this.guideContainer = this.add.container(0, 0).setDepth(80).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 2600, 1600, 985093, 0.72).setInteractive();
      const card = this.add.rectangle(0, 0, 620, 360, 2364942, 0.98).setStrokeStyle(3, 13935706);
      const title = this.add.text(0, -142, "Brewing & Solubility Curve Guide", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "28px",
        color: "#fce6b8"
      }).setOrigin(0.5);
      const body = this.add.text(
        0,
        -12,
        [
          "\u2022 UNSATURATED (Below the Curve): Scoop solute below the glowing line",
          "  for smooth, clear hot or iced tonics.",
          "",
          "\u2022 SATURATED (On the Curve): Dissolve right up to the line so gentle",
          "  equilibrium crystals form. Hitting equilibrium chimes & glows!",
          "",
          "\u2022 SUPERSATURATED (Above the Curve \u2014 Rock Candy!):",
          "  1) Heat water hot (75\u201395\xB0C) and dissolve a large load completely.",
          "  2) Use SLOW COOL (never Fast Cool!) to glide above the curve.",
          "  3) Don't add extra crystals or stir hard once supersaturated, or it crashes!",
          "",
          "\u2022 VIP CRITICS: High tips! If patience runs out, they leave a sticky spill."
        ].join("\n"),
        {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "14px",
          color: "#ebd4b0",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      const closeBtn = this.add.rectangle(0, 140, 160, 40, 14256683).setStrokeStyle(2, 16769174).setInteractive({ useHandCursor: true });
      const closeTxt = this.add.text(0, 140, "Got It!", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "20px",
        color: "#221206"
      }).setOrigin(0.5);
      closeBtn.on("pointerdown", () => {
        cafeAudio.playSfx(this, "sfx_click", 0.5);
        this.toggleGuide(false);
      });
      backdrop.on("pointerdown", () => this.toggleGuide(false));
      this.guideContainer.add([backdrop, card, title, body, closeBtn, closeTxt]);
    }
    toggleGuide(show) {
      this.guideVisible = show;
      this.guideContainer.setVisible(show);
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ONE", () => {
        this.selectedSolute = "sucrose";
        this.refreshJarSelection();
      });
      kb.on("keydown-TWO", () => {
        this.selectedSolute = "kno3";
        this.refreshJarSelection();
      });
      kb.on("keydown-THREE", () => {
        this.selectedSolute = "nacl";
        this.refreshJarSelection();
      });
      kb.on("keydown-Q", () => this.doScoop(5));
      kb.on("keydown-W", () => this.doScoop(15));
      kb.on("keydown-E", () => this.doScoop(30));
      kb.on("keydown-R", () => this.doRinse());
      kb.on("keydown-S", () => this.doStir());
      kb.on("keydown-SPACE", () => this.doStir());
      kb.on("keydown-ENTER", () => this.doServe());
      kb.on("keydown-UP", () => this.setHoldThermal("heat"));
      kb.on("keyup-UP", () => this.setHoldThermal("idle"));
      kb.on(
        "keydown-DOWN",
        (ev) => this.setHoldThermal(ev.shiftKey ? "fast_cool" : "slow_cool")
      );
      kb.on("keyup-DOWN", () => this.setHoldThermal("idle"));
    }
    getActiveBeaker() {
      return this.beakers[this.activeBeakerIdx] || this.beakers[0];
    }
    setHoldThermal(mode) {
      this.activeHoldMode = mode;
      const b = this.getActiveBeaker();
      b.thermalMode = mode;
    }
    applyThermalNudge(mode) {
      const b = this.getActiveBeaker();
      if (mode === "heat") {
        b.tempC = Math.min(GRAPH_MAX_TEMP, b.tempC + 2.5);
      } else if (mode === "slow_cool") {
        b.tempC = Math.max(0, b.tempC - 2);
      } else if (mode === "fast_cool") {
        b.tempC = Math.max(0, b.tempC - 4);
      }
    }
    doScoop(grams) {
      if (this.guideVisible) return;
      const b = this.getActiveBeaker();
      const res = scoopSolute(b, this.selectedSolute, grams);
      hapticTap(10);
      if (res.crashed) {
        cafeAudio.playSfx(this, "sfx_crash", 0.7);
        this.spawnToast(631, 460, "Seeded Crystal Crash!", "#ff8c7a");
      } else {
        cafeAudio.playSfx(this, "sfx_scoop", 0.6);
        const col = SOLUTES[this.selectedSolute].colorHex;
        this.spawnToast(
          this.beakerViews[this.activeBeakerIdx].cx,
          446,
          `+${grams}g ${SOLUTES[this.selectedSolute].shortName}`,
          col
        );
        this.emitBeakerSparkles(this.activeBeakerIdx, SOLUTES[this.selectedSolute].colorInt, 8);
      }
    }
    doRinse() {
      if (this.guideVisible) return;
      const b = this.getActiveBeaker();
      resetBeaker(b);
      cafeAudio.playSfx(this, "sfx_rinse", 0.55);
      hapticTap(8);
      this.spawnToast(this.beakerViews[this.activeBeakerIdx].cx, 446, "Beaker Rinsed", "#a8d8ff");
    }
    doStir() {
      if (this.guideVisible) return;
      const b = this.getActiveBeaker();
      const res = triggerManualStir(b);
      if (res.crashed) {
        cafeAudio.playSfx(this, "sfx_crash", 0.7);
        this.spawnToast(this.beakerViews[this.activeBeakerIdx].cx, 446, "Stirred too hard \u2014 Crashed!", "#ff8c7a");
      } else {
        cafeAudio.playSfx(this, "sfx_stir", 0.55);
        hapticTap(8);
      }
    }
    doServe() {
      if (this.guideVisible) return;
      const slot = this.slots[this.selectedSlotIdx];
      if (!slot || !slot.occupied || !slot.order) {
        this.spawnToast(1053, 575, "Select a waiting customer first!", "#ffd27a");
        return;
      }
      const b = this.getActiveBeaker();
      const evalRes = evaluateOrder(b, slot.order, slot.isVip, this.save.upgrades);
      if (!evalRes.accepted) {
        cafeAudio.playSfx(this, "sfx_click", 0.6);
        this.spawnToast(640, 355, evalRes.feedback, "#ff9a85");
        return;
      }
      cafeAudio.playSfx(this, "sfx_serve_good", 0.7);
      hapticTap(20);
      const spills = this.slots.filter((s) => s.hasSpill).length;
      const finalPay = Math.max(5, evalRes.payout - spills * 4);
      this.ordersServed += 1;
      if (slot.isVip) this.vipsServed += 1;
      this.shiftCoinsEarned += finalPay;
      this.save.coins += finalPay;
      this.save.bestScore = Math.max(this.save.bestScore, this.save.coins);
      persistSaveData(this.save);
      const view = this.seatViews[slot.slotIndex];
      this.spawnToast(
        view.container.x,
        view.container.y - 250,
        `${evalRes.feedback} +${finalPay} \u{1FA99}`,
        evalRes.grade === "perfect" ? "#ffe066" : "#a8f5b4"
      );
      slot.occupied = false;
      slot.order = null;
      resetBeaker(b);
      this.spawnCooldown = Math.min(this.spawnCooldown, 1.8);
      const nextIdx = this.slots.findIndex((s) => s.occupied);
      if (nextIdx >= 0) {
        this.selectedSlotIdx = nextIdx;
        this.syncSelectedSoluteToCustomer(nextIdx);
      }
    }
    onClickSeat(idx) {
      if (this.guideVisible) return;
      const slot = this.slots[idx];
      if (slot.hasSpill) {
        this.scrubSpill(idx);
        return;
      }
      if (!slot.occupied) return;
      this.selectedSlotIdx = idx;
      this.syncSelectedSoluteToCustomer(idx);
      cafeAudio.playSfx(this, "sfx_click", 0.45);
      hapticTap(8);
    }
    syncSelectedSoluteToCustomer(idx) {
      const slot = this.slots[idx];
      if (slot?.occupied && slot.order) {
        this.selectedSolute = slot.order.soluteId;
        this.refreshJarSelection();
      }
    }
    scrubSpill(idx) {
      const slot = this.slots[idx];
      if (!slot.hasSpill) return;
      cafeAudio.playSfx(this, "sfx_scrub", 0.6);
      hapticTap(10);
      const step = this.save.upgrades.polishCloth ? 3 : 1;
      slot.spillScrubsLeft = Math.max(0, slot.spillScrubsLeft - step);
      const view = this.seatViews[idx];
      if (slot.spillScrubsLeft <= 0) {
        slot.hasSpill = false;
        this.spillsCleaned += 1;
        this.spawnToast(view.container.x, view.container.y - 95, "Counter Sparkling Clean!", "#9ef5b8");
      } else {
        this.tweens.add({
          targets: view.spillSprite,
          scaleX: 0.58,
          scaleY: 0.74,
          duration: 80,
          yoyo: true
        });
      }
    }
    spawnCustomerInSlot(idx, forceVip) {
      const slot = this.slots[idx];
      if (slot.occupied || slot.hasSpill) return;
      const vipChance = Math.min(0.55, 0.28 + (this.save.shift - 1) * 0.08);
      const isVip = forceVip !== void 0 ? forceVip : Math.random() < vipChance;
      const excludeFrames = this.slots.filter((s) => s.occupied).map((s) => s.portraitFrame);
      const excludeNames = this.slots.filter((s) => s.occupied).map((s) => s.customerName);
      const gen = generateCustomerOrder(this.save.shift, isVip, excludeFrames, excludeNames);
      slot.occupied = true;
      slot.isVip = isVip;
      slot.portraitFrame = gen.portraitFrame;
      slot.customerName = gen.customerName;
      slot.order = gen.order;
      slot.patience = 1;
      slot.maxPatienceSec = gen.maxPatienceSec;
      slot.arrivalAnim = 0;
      slot.mood = "waiting";
    }
    refreshJarSelection() {
      for (const jc of this.jarContainers) {
        const sel = jc.soluteId === this.selectedSolute;
        jc.ring.setFillStyle(sel ? 5518622 : 3284755, 0.94);
        jc.ring.setStrokeStyle(sel ? 3 : 1.5, sel ? 16770196 : SOLUTES[jc.soluteId].colorInt);
        jc.sprite.setScale(sel ? 0.39 : 0.34);
      }
    }
    refreshBeakerSelection() {
      this.beakerViews.forEach((bv, idx) => {
        const active = idx === this.activeBeakerIdx;
        bv.selectBorder.setStrokeStyle(active ? 3 : 1.5, active ? 16767083 : 7031339);
        bv.selectBorder.setFillStyle(active ? 3876118 : 2824720, 0.55);
      });
    }
    emitBeakerSparkles(beakerIdx, color, count) {
      const bv = this.beakerViews[beakerIdx];
      if (!bv) return;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: bv.cx + import_phaser2.default.Math.FloatBetween(-26, 26),
          y: bv.cy - 26 + import_phaser2.default.Math.FloatBetween(-24, 18),
          vx: import_phaser2.default.Math.FloatBetween(-18, 18),
          vy: import_phaser2.default.Math.FloatBetween(-45, -18),
          r: import_phaser2.default.Math.FloatBetween(2, 4.5),
          color,
          alpha: 0.95,
          life: 0,
          maxLife: import_phaser2.default.Math.FloatBetween(0.45, 0.85),
          beakerIdx
        });
      }
    }
    spawnToast(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "16px",
        color,
        stroke: "#1d1008",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.stage.add(txt);
      this.toasts.push({
        text: txt,
        vy: -36,
        life: 0,
        maxLife: 1.45
      });
    }
    setShiftTimeLeft(seconds) {
      this.shiftTimeLeft = Math.max(0, seconds);
    }
    simStep(seconds) {
      const step = 1 / 30;
      let rem = Math.max(0, seconds);
      while (rem > 0) {
        const dt = Math.min(step, rem);
        this.stepSimulation(dt);
        rem -= dt;
      }
      this.renderFrame();
      this.syncWindowHandle();
    }
    update(_time, delta) {
      if (this.guideVisible || this.shiftEnding) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
      this.renderFrame();
      this.syncWindowHandle();
    }
    stepSimulation(dt) {
      this.animClock += dt;
      this.shiftTimeLeft = Math.max(0, this.shiftTimeLeft - dt);
      if (this.shiftTimeLeft <= 0 && !this.shiftEnding) {
        this.finishShift();
        return;
      }
      this.beakers.forEach((b, idx) => {
        if (idx !== this.activeBeakerIdx) {
          b.thermalMode = "idle";
        }
        stepBeaker(b, dt, this.save.upgrades);
        if (b.justHitEquilibrium) {
          cafeAudio.playSfx(this, "sfx_equilibrium", 0.58);
          hapticTap(14);
          const label = b.state === "supersaturated" ? "\u2726 Supersaturated Rock Candy!" : "\u2605 Equilibrium Reached!";
          this.spawnToast(
            this.beakerViews[idx].cx,
            446,
            label,
            b.state === "supersaturated" ? "#ff9ee8" : "#ffe066"
          );
          this.emitBeakerSparkles(
            idx,
            b.state === "supersaturated" ? 16752360 : 16769126,
            12
          );
        }
        if (b.justCrashed) {
          cafeAudio.playSfx(this, "sfx_crash", 0.65);
          this.spawnToast(
            this.beakerViews[idx].cx,
            446,
            "Fast Cool Crashed Crystals!",
            "#ff8a75"
          );
        }
        if (b.thermalMode === "heat" && Math.random() < dt * 14) {
          this.emitBeakerSparkles(idx, 16767395, 1);
        } else if (b.state === "supersaturated" && Math.random() < dt * 8) {
          this.emitBeakerSparkles(idx, 16757744, 1);
        }
      });
      const occupiedCount = this.slots.filter((s) => s.occupied).length;
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0 && occupiedCount < 3) {
        const openIdx = this.slots.findIndex((s) => !s.occupied && !s.hasSpill);
        if (openIdx >= 0) {
          this.spawnCustomerInSlot(openIdx);
          if (occupiedCount === 0) {
            this.selectedSlotIdx = openIdx;
            this.syncSelectedSoluteToCustomer(openIdx);
          }
          this.spawnCooldown = Math.max(4.5, 9.5 - this.save.shift * 0.8);
        } else {
          this.spawnCooldown = 2;
        }
      }
      for (const slot of this.slots) {
        if (!slot.occupied) continue;
        slot.arrivalAnim = Math.min(1, slot.arrivalAnim + dt * 3.5);
        slot.patience -= dt / slot.maxPatienceSec;
        if (slot.patience <= 0) {
          slot.occupied = false;
          slot.order = null;
          slot.hasSpill = true;
          slot.spillScrubsLeft = 3;
          this.spillsCreated += 1;
          cafeAudio.playSfx(this, "sfx_spill", 0.65);
          hapticTap(24);
          const view = this.seatViews[slot.slotIndex];
          this.spawnToast(
            view.container.x,
            view.container.y - 170,
            slot.isVip ? "VIP Stormed Out! Sticky Spill!" : "Order Cancelled! Sticky Spill!",
            "#ff8570"
          );
          if (this.selectedSlotIdx === slot.slotIndex) {
            const nextIdx = this.slots.findIndex((s) => s.occupied);
            if (nextIdx >= 0) {
              this.selectedSlotIdx = nextIdx;
              this.syncSelectedSoluteToCustomer(nextIdx);
            }
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.toasts.length - 1; i >= 0; i--) {
        const t = this.toasts[i];
        t.life += dt;
        t.text.y += t.vy * dt;
        t.text.setAlpha(Math.max(0, 1 - t.life / t.maxLife));
        if (t.life >= t.maxLife) {
          t.text.destroy();
          this.toasts.splice(i, 1);
        }
      }
    }
    renderFrame() {
      const mins = Math.floor(this.shiftTimeLeft / 60);
      const secs = Math.floor(this.shiftTimeLeft % 60);
      this.timerTxt.setText(
        `\u23F1 ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      );
      this.timerTxt.setColor(this.shiftTimeLeft <= 15 ? "#ff8b78" : "#8ce6ff");
      this.coinsTxt.setText(`\u{1FA99} ${this.save.coins}`);
      this.servedTxt.setText(`Served: ${this.ordersServed}`);
      this.slots.forEach((slot, idx) => {
        const v = this.seatViews[idx];
        const selected = idx === this.selectedSlotIdx && slot.occupied;
        if (slot.hasSpill) {
          v.portrait.setVisible(false);
          v.cardBg.setVisible(false);
          v.vipBadgeBg.setVisible(false);
          v.vipBadgeTxt.setVisible(false);
          v.nameTxt.setVisible(false);
          v.soluteDot.setVisible(false);
          v.soluteTxt.setVisible(false);
          v.stateBadgeBg.setVisible(false);
          v.stateBadgeTxt.setVisible(false);
          v.tempTxt.setVisible(false);
          v.patienceBg.setVisible(false);
          v.patienceFill.setVisible(false);
          v.spillSprite.setVisible(true);
          v.spillLabelBg.setVisible(true);
          v.spillLabelTxt.setVisible(true).setText(`SCRUB SPILL (${slot.spillScrubsLeft})`);
          return;
        }
        v.spillSprite.setVisible(false);
        v.spillLabelBg.setVisible(false);
        v.spillLabelTxt.setVisible(false);
        if (!slot.occupied || !slot.order) {
          v.portrait.setVisible(false);
          v.cardBg.setVisible(false);
          v.vipBadgeBg.setVisible(false);
          v.vipBadgeTxt.setVisible(false);
          v.nameTxt.setVisible(false);
          v.soluteDot.setVisible(false);
          v.soluteTxt.setVisible(false);
          v.stateBadgeBg.setVisible(false);
          v.stateBadgeTxt.setVisible(false);
          v.tempTxt.setVisible(false);
          v.patienceBg.setVisible(false);
          v.patienceFill.setVisible(false);
          return;
        }
        const sol = SOLUTES[slot.order.soluteId];
        v.portrait.setVisible(true).setFrame(slot.portraitFrame);
        v.portrait.setY(12 + (1 - slot.arrivalAnim) * 40);
        v.portrait.setAlpha(slot.arrivalAnim);
        v.cardBg.setVisible(true);
        v.cardBg.setStrokeStyle(selected ? 3.5 : 2, selected ? 16770180 : slot.isVip ? 14261048 : 9265970);
        v.cardBg.setFillStyle(selected ? 3547155 : 2496270, 0.95);
        v.vipBadgeBg.setVisible(slot.isVip);
        v.vipBadgeTxt.setVisible(slot.isVip);
        v.nameTxt.setVisible(true).setText(slot.customerName);
        v.soluteDot.setVisible(true).setFillStyle(sol.colorInt);
        v.soluteTxt.setVisible(true).setText(sol.name);
        const stateColors = {
          unsaturated: { bg: 1915725, txt: "#8ce0ff", label: "UNSATURATED" },
          saturated: { bg: 5191957, txt: "#ffd466", label: "SATURATED \u2605" },
          supersaturated: { bg: 4988239, txt: "#ff9ee8", label: "SUPERSATURATED \u2726" }
        };
        const sc = stateColors[slot.order.targetState];
        v.stateBadgeBg.setVisible(true).setFillStyle(sc.bg);
        v.stateBadgeTxt.setVisible(true).setText(sc.label).setColor(sc.txt);
        v.tempTxt.setVisible(true).setText(`Temp: ${slot.order.targetTempC}\xB0C (\xB1${slot.order.tempToleranceC}\xB0)`);
        v.patienceBg.setVisible(true);
        v.patienceFill.setVisible(true);
        const pClamp = import_phaser2.default.Math.Clamp(slot.patience, 0, 1);
        v.patienceFill.width = 166 * pClamp;
        v.patienceFill.setFillStyle(
          pClamp > 0.5 ? 6476920 : pClamp > 0.25 ? 15906116 : 15752271
        );
      });
      this.drawSolubilityGraph();
      this.drawBeakersAndGlow();
      const activeBeaker = this.getActiveBeaker();
      const selSlot = this.slots[this.selectedSlotIdx];
      const readyToServe = Boolean(selSlot?.occupied && selSlot.order) && evaluateOrder(activeBeaker, selSlot.order, selSlot.isVip, this.save.upgrades).accepted;
      if (readyToServe) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animClock * 6);
        this.serveBtnBg.setFillStyle(3909728);
        this.serveBtnBg.setStrokeStyle(3 + pulse * 1.5, 13959135);
        this.serveBtnTxt.setText("\u2605 READY \u2014 SERVE NOW! \u2605");
      } else {
        this.serveBtnBg.setFillStyle(2976066);
        this.serveBtnBg.setStrokeStyle(2, 9098911);
        this.serveBtnTxt.setText("\u2605 SERVE DRINK");
      }
      if (selSlot?.occupied && selSlot.order) {
        const ord = selSlot.order;
        const solName = SOLUTES[ord.soluteId].name;
        if (ord.targetState === "supersaturated") {
          this.coachBannerTxt.setText(
            `Rock Candy Tip: Heat ${solName} to ~85\xB0C, dissolve >${Math.round(
              getSolubility(ord.soluteId, ord.targetTempC) + 20
            )}g, then SLOW COOL to ${ord.targetTempC}\xB0C!`
          );
        } else if (ord.targetState === "saturated") {
          const satAtT = Math.round(getSolubility(ord.soluteId, ord.targetTempC));
          this.coachBannerTxt.setText(
            `Saturated Tip: Set ${ord.targetTempC}\xB0C & scoop ~${satAtT}g of ${solName} right onto the curve!`
          );
        } else {
          const satAtT = Math.round(getSolubility(ord.soluteId, ord.targetTempC));
          this.coachBannerTxt.setText(
            `Unsaturated Tip: Keep ${solName} BELOW ${satAtT}g at ${ord.targetTempC}\xB0C for a smooth tonic!`
          );
        }
      }
    }
    drawSolubilityGraph() {
      const g = this.graphRect;
      const plotX = g.x + g.padL;
      const plotY = g.y + g.padT;
      const plotW = g.w - g.padL - g.padR;
      const plotH = g.h - g.padT - g.padB;
      const toX = (t) => plotX + import_phaser2.default.Math.Clamp(t, 0, GRAPH_MAX_TEMP) / GRAPH_MAX_TEMP * plotW;
      const toY = (gr) => plotY + plotH - import_phaser2.default.Math.Clamp(gr, 0, GRAPH_MAX_GRAMS) / GRAPH_MAX_GRAMS * plotH;
      const gfx = this.graphGfx;
      gfx.clear();
      gfx.lineStyle(1, 2767687, 0.75);
      for (let t = 0; t <= 100; t += 20) {
        const px = toX(t);
        gfx.lineBetween(px, plotY, px, plotY + plotH);
      }
      for (let gr = 0; gr <= 200; gr += 50) {
        const py = toY(gr);
        gfx.lineBetween(plotX, py, plotX + plotW, py);
      }
      gfx.lineStyle(2, 8167090, 0.9);
      gfx.lineBetween(plotX, plotY, plotX, plotY + plotH);
      gfx.lineBetween(plotX, plotY + plotH, plotX + plotW, plotY + plotH);
      const activeBeaker = this.getActiveBeaker();
      const selSlot = this.slots[this.selectedSlotIdx];
      const focusSolute = activeBeaker.soluteId || selSlot?.order?.soluteId || this.selectedSolute;
      if (selSlot?.occupied && selSlot.order) {
        const ord = selSlot.order;
        const tMin = Math.max(0, ord.targetTempC - ord.tempToleranceC);
        const tMax = Math.min(100, ord.targetTempC + ord.tempToleranceC);
        const x1 = toX(tMin);
        const x2 = toX(tMax);
        const satAtTarget = getSolubility(ord.soluteId, ord.targetTempC);
        const yCurve = toY(satAtTarget);
        gfx.fillStyle(16770713, 0.08);
        gfx.fillRect(x1, plotY, x2 - x1, plotH);
        const pulse = 0.5 + 0.5 * Math.sin(this.animClock * 5);
        if (ord.targetState === "unsaturated") {
          gfx.fillStyle(7136767, 0.14 + pulse * 0.06);
          gfx.fillRect(x1, yCurve + 6, x2 - x1, plotY + plotH - (yCurve + 6));
        } else if (ord.targetState === "saturated") {
          gfx.lineStyle(2.5, 16769126, 0.7 + pulse * 0.3);
          gfx.strokeCircle(toX(ord.targetTempC), yCurve, 10 + pulse * 3);
        } else if (ord.targetState === "supersaturated") {
          const superY = Math.max(plotY + 14, yCurve - 34);
          gfx.fillStyle(16752360, 0.16 + pulse * 0.08);
          gfx.fillRect(x1, plotY + 4, x2 - x1, Math.max(12, yCurve - plotY - 10));
          gfx.lineStyle(2.5, 16752360, 0.75 + pulse * 0.25);
          gfx.strokeCircle(toX(ord.targetTempC), superY, 9 + pulse * 3);
        }
      }
      for (const sol of SOLUTE_LIST) {
        const isFocus = sol.id === focusSolute;
        const glowAlpha = isFocus ? 0.34 : 0.08;
        const coreAlpha = isFocus ? 1 : 0.36;
        gfx.lineStyle(isFocus ? 7 : 3, sol.colorInt, glowAlpha);
        gfx.beginPath();
        for (let t = 0; t <= 100; t += 4) {
          const px = toX(t);
          const py = toY(sol.curveFn(t));
          if (t === 0) gfx.moveTo(px, py);
          else gfx.lineTo(px, py);
        }
        gfx.strokePath();
        gfx.lineStyle(isFocus ? 3 : 1.75, sol.colorInt, coreAlpha);
        gfx.beginPath();
        for (let t = 0; t <= 100; t += 4) {
          const px = toX(t);
          const py = toY(sol.curveFn(t));
          if (t === 0) gfx.moveTo(px, py);
          else gfx.lineTo(px, py);
        }
        gfx.strokePath();
      }
      const bx = toX(activeBeaker.tempC);
      const byDissolved = toY(activeBeaker.dissolvedGrams);
      const byAdded = toY(activeBeaker.addedGrams);
      gfx.lineStyle(1, 16777215, 0.22);
      gfx.lineBetween(bx, plotY, bx, plotY + plotH);
      if (activeBeaker.precipitateGrams > 2) {
        gfx.lineStyle(1.5, 16765562, 0.6);
        gfx.lineBetween(bx, byDissolved, bx, byAdded);
        gfx.lineStyle(2, 16765562, 0.9);
        gfx.strokeCircle(bx, byAdded, 5);
      }
      const dotColor = activeBeaker.state === "supersaturated" ? 16752360 : activeBeaker.state === "saturated" ? 16769126 : activeBeaker.state === "crashed" ? 16739164 : activeBeaker.soluteId ? SOLUTES[activeBeaker.soluteId].colorInt : 16777215;
      const pulseR = 9 + 2.5 * Math.sin(this.animClock * 6);
      gfx.fillStyle(dotColor, 0.28);
      gfx.fillCircle(bx, byDissolved, pulseR);
      gfx.fillStyle(dotColor, 1);
      gfx.fillCircle(bx, byDissolved, 5.5);
      gfx.lineStyle(2, 16777215, 0.95);
      gfx.strokeCircle(bx, byDissolved, 5.5);
      const pillMap = {
        empty: { label: "EMPTY", bg: 2504e3, stroke: 8167090, txt: "#c8dce8" },
        unsaturated: { label: "UNSATURATED", bg: 1719116, stroke: 8118527, txt: "#a6edff" },
        saturated: { label: "SATURATED \u2605", bg: 5060628, stroke: 16769126, txt: "#ffe680" },
        supersaturated: { label: "SUPERSATURATED \u2726", bg: 5185108, stroke: 16752360, txt: "#ffc2f2" },
        crashed: { label: "CRYSTAL CRASH!", bg: 6037274, stroke: 16743275, txt: "#ffb4aa" }
      };
      const pm = pillMap[activeBeaker.state];
      this.graphStatePillBg.setFillStyle(pm.bg).setStrokeStyle(1.5, pm.stroke);
      this.graphStatePillTxt.setText(pm.label).setColor(pm.txt);
    }
    drawBeakersAndGlow() {
      const eqGfx = this.eqGlowGfx;
      eqGfx.clear();
      const active = this.getActiveBeaker();
      if (active.equilibriumActive) {
        const pulse = 0.55 + 0.45 * Math.sin(this.animClock * 4.5);
        const glowCol = active.state === "supersaturated" ? 16752360 : 16767078;
        eqGfx.lineStyle(10, glowCol, 0.18 * pulse);
        eqGfx.strokeRoundedRect(22, 382, 1236, 316, 8);
        eqGfx.lineStyle(4, glowCol, 0.65 * pulse);
        eqGfx.strokeRoundedRect(22, 382, 1236, 316, 8);
      }
      const lg = this.beakerLiquidGfx;
      lg.clear();
      this.beakers.forEach((b, idx) => {
        const bv = this.beakerViews[idx];
        if (!bv) return;
        const cx = bv.cx;
        const liquidBottomY = bv.cy - 18;
        const liquidW = 62;
        const liquidH = 54;
        if (b.thermalMode === "heat") {
          const flicker = 0.7 + 0.3 * Math.sin(this.animClock * 18);
          lg.fillStyle(16739115, 0.55 * flicker);
          lg.fillEllipse(cx, bv.cy + 34, 52, 18);
          lg.fillStyle(16765530, 0.75 * flicker);
          lg.fillEllipse(cx, bv.cy + 32, 28, 10);
        } else if (b.thermalMode === "slow_cool" || b.thermalMode === "fast_cool") {
          const chillCol = b.thermalMode === "fast_cool" ? 6203135 : 8120575;
          lg.fillStyle(chillCol, 0.42);
          lg.fillEllipse(cx, bv.cy + 33, 54, 16);
        }
        const baseColor = b.soluteId ? SOLUTES[b.soluteId].colorInt : 9229040;
        const fillAlpha = b.soluteId ? 0.52 + Math.min(0.28, b.dissolvedGrams / 450) : 0.28;
        lg.fillStyle(baseColor, fillAlpha);
        lg.fillRoundedRect(cx - liquidW / 2, liquidBottomY - liquidH, liquidW, liquidH, 5);
        lg.fillStyle(16777215, 0.36);
        lg.fillEllipse(cx, liquidBottomY - liquidH + 2, liquidW - 4, 7);
        if (this.save.upgrades.autoStirrer || b.stirVelocity > 0.08) {
          const spin = this.animClock * (this.save.upgrades.autoStirrer ? 7 : 12);
          const paddleW = 14 + 10 * Math.abs(Math.cos(spin));
          lg.lineStyle(3, 15252587, 0.85);
          lg.lineBetween(cx, liquidBottomY - liquidH - 18, cx, liquidBottomY - 12);
          lg.fillStyle(13935706, 0.9);
          lg.fillRect(cx - paddleW, liquidBottomY - 22, paddleW * 2, 6);
        }
        if (b.precipitateGrams > 1.5 && b.soluteId) {
          const pileH = Math.min(22, 4 + b.precipitateGrams * 0.22);
          lg.fillStyle(SOLUTES[b.soluteId].colorInt, 0.92);
          lg.fillRoundedRect(
            cx - liquidW / 2 + 4,
            liquidBottomY - pileH,
            liquidW - 8,
            pileH,
            4
          );
          lg.fillStyle(16777215, 0.7);
          for (let i = -2; i <= 2; i++) {
            lg.fillTriangle(
              cx + i * 11,
              liquidBottomY - pileH - 3,
              cx + i * 11 - 4,
              liquidBottomY - pileH + 4,
              cx + i * 11 + 4,
              liquidBottomY - pileH + 4
            );
          }
        }
        if (b.state === "supersaturated") {
          const shimmer = 0.65 + 0.35 * Math.sin(this.animClock * 7);
          lg.fillStyle(16764149, shimmer);
          lg.fillTriangle(cx, liquidBottomY - liquidH + 6, cx - 10, liquidBottomY - 10, cx + 10, liquidBottomY - 10);
          lg.fillStyle(16777215, 0.75 * shimmer);
          lg.fillTriangle(cx - 14, liquidBottomY - liquidH + 22, cx - 22, liquidBottomY - 8, cx - 6, liquidBottomY - 8);
          lg.fillTriangle(cx + 14, liquidBottomY - liquidH + 20, cx + 6, liquidBottomY - 8, cx + 22, liquidBottomY - 8);
        }
        bv.tempReadout.setText(`${Math.round(b.tempC)}\xB0C`);
        const precipTxt = b.precipitateGrams >= 2 ? ` (+${Math.round(b.precipitateGrams)}g solid)` : "";
        bv.gramsReadout.setText(`${Math.round(b.dissolvedGrams)}g${precipTxt}`);
        const stateTextMap = {
          empty: { label: "EMPTY WATER", color: "#9ec5d6" },
          unsaturated: { label: "UNSATURATED", color: "#8ce0ff" },
          saturated: { label: "SATURATED \u2605", color: "#ffe066" },
          supersaturated: { label: "SUPERSATURATED \u2726", color: "#ff9ee8" },
          crashed: { label: "CRYSTAL CRASH!", color: "#ff8a75" }
        };
        const st = stateTextMap[b.state];
        bv.stateReadout.setText(st.label).setColor(st.color);
      });
      for (const p of this.particles) {
        lg.fillStyle(p.color, p.alpha);
        lg.fillCircle(p.x, p.y, p.r);
      }
    }
    finishShift() {
      this.shiftEnding = true;
      persistSaveData(this.save);
      cafeAudio.playSfx(this, "sfx_equilibrium", 0.65);
      const summary = {
        shift: this.save.shift,
        ordersServed: this.ordersServed,
        vipsServed: this.vipsServed,
        spillsCreated: this.spillsCreated,
        spillsCleaned: this.spillsCleaned,
        coinsEarned: this.shiftCoinsEarned,
        totalCoins: this.save.coins
      };
      this.scene.start("ShopScene", { summary });
    }
    relayout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const hudH = 48;
      this.hudBg.setSize(w, hudH);
      const leftSafe = w < 900 ? 64 : 24;
      this.shiftTxt.setPosition(leftSafe, 24);
      const spacing = Math.min(135, Math.max(88, (w - 280) / 4));
      this.timerTxt.setPosition(leftSafe + spacing * 0.9, 24);
      this.coinsTxt.setPosition(leftSafe + spacing * 1.85, 24);
      this.servedTxt.setPosition(leftSafe + spacing * 2.8, 24);
      const muteBtnBg = this.hudContainer.getByName("muteBtnBg");
      const muteBtnTxt = this.hudContainer.getByName("muteBtnTxt");
      const guideBtnBg = this.hudContainer.getByName("guideBtnBg");
      const guideBtnTxt = this.hudContainer.getByName("guideBtnTxt");
      if (muteBtnBg && muteBtnTxt) {
        muteBtnBg.setPosition(w - 58, 24);
        muteBtnTxt.setPosition(w - 58, 24);
      }
      if (guideBtnBg && guideBtnTxt) {
        guideBtnBg.setPosition(w - 156, 24);
        guideBtnTxt.setPosition(w - 156, 24);
      }
      const availH = Math.max(200, h - hudH);
      const stageScale = Math.min(w / LOGICAL_W, availH / (LOGICAL_H - hudH));
      const stageOffsetX = (w - LOGICAL_W * stageScale) / 2;
      const stageOffsetY = hudH + (availH - (LOGICAL_H - hudH) * stageScale) / 2 - hudH * stageScale;
      this.stage.setPosition(stageOffsetX, stageOffsetY).setScale(stageScale);
      const modalScale = Math.min((w - 28) / 650, (h - 28) / 390, 1.05);
      this.guideContainer.setPosition(w / 2, h / 2).setScale(modalScale);
    }
    syncWindowHandle() {
      if (!window.game) return;
      const b = this.getActiveBeaker();
      window.game.state.screen = "playing";
      window.game.state.score = this.save.coins;
      window.game.state.coins = this.save.coins;
      window.game.state.shift = this.save.shift;
      window.game.state.timeLeft = Math.round(this.shiftTimeLeft * 10) / 10;
      window.game.state.served = this.ordersServed;
      window.game.state.customersWaiting = this.slots.filter((s) => s.occupied).length;
      window.game.state.spillsActive = this.slots.filter((s) => s.hasSpill).length;
      window.game.state.activeBeaker = b ? {
        soluteId: b.soluteId,
        tempC: Math.round(b.tempC * 10) / 10,
        addedGrams: Math.round(b.addedGrams),
        dissolvedGrams: Math.round(b.dissolvedGrams),
        state: b.state,
        equilibriumActive: b.equilibriumActive
      } : null;
    }
  };

  // src/scenes/ShopScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var ShopScene = class extends import_phaser3.default.Scene {
    _continuing = false;
    bg;
    vignette;
    rootContainer;
    summary;
    save;
    walletText;
    resizeHandler;
    constructor() {
      super({ key: "ShopScene" });
    }
    init(data) {
      this._continuing = false;
      this.save = this.registry.get("save") || structuredClone(DEFAULT_SAVE);
      this.summary = data?.summary || {
        shift: this.save.shift,
        ordersServed: 0,
        vipsServed: 0,
        spillsCreated: 0,
        spillsCleaned: 0,
        coinsEarned: 0,
        totalCoins: this.save.coins
      };
    }
    create() {
      this.bg = this.add.image(0, 0, "cafe_bg").setOrigin(0.5);
      this.vignette = this.add.rectangle(0, 0, 100, 100, 1445128, 0.72).setOrigin(0.5);
      this.rootContainer = this.add.container(0, 0);
      this.buildShopUI();
      this.relayout(this.scale.width, this.scale.height);
      this.resizeHandler = () => this.relayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      if (window.game) {
        window.game.state.screen = "shop";
        window.game.state.coins = this.save.coins;
        window.game.state.shift = this.save.shift;
      }
    }
    buildShopUI() {
      this.rootContainer.removeAll(true);
      const panelW = 780;
      const panelH = 470;
      const outer = this.add.rectangle(0, 0, panelW + 10, panelH + 10, 13935706, 0.96);
      const inner = this.add.rectangle(0, 0, panelW, panelH, 2299149, 0.96).setStrokeStyle(2, 9068079);
      const header = this.add.text(0, -198, `Shift ${this.summary.shift} Complete \u2014 Confectioner's Shop`, {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "30px",
        color: "#fce6b8"
      }).setOrigin(0.5);
      const statsBar = this.add.rectangle(0, -152, 720, 38, 3482134, 0.95).setStrokeStyle(1, 8674610);
      const statsText = this.add.text(
        -120,
        -152,
        `Served: ${this.summary.ordersServed}   |   VIPs: ${this.summary.vipsServed}   |   Shift Tips: +${this.summary.coinsEarned}g`,
        {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "15px",
          color: "#f3d8a7"
        }
      ).setOrigin(0.5);
      this.walletText = this.add.text(260, -152, `Wallet: ${this.save.coins} coins`, {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "18px",
        color: "#ffd25a"
      }).setOrigin(0.5);
      this.rootContainer.add([outer, inner, header, statsBar, statsText, this.walletText]);
      UPGRADES.forEach((upg, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = col === 0 ? -182 : 182;
        const cy = row === 0 ? -52 : 66;
        const owned = this.save.upgrades[upg.id];
        const canAfford = this.save.coins >= upg.cost && !owned;
        const card = this.add.rectangle(cx, cy, 344, 102, owned ? 2503972 : 3284756, 0.98).setStrokeStyle(2, owned ? 7652986 : canAfford ? 14723670 : 7031594);
        const badgeBg = this.add.rectangle(cx - 128, cy - 26, 66, 24, owned ? 4160068 : 6044190).setStrokeStyle(1, owned ? 10416292 : 13935706);
        const badgeTxt = this.add.text(cx - 128, cy - 26, upg.badge, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "12px",
          color: "#fff0cc"
        }).setOrigin(0.5);
        const nameTxt = this.add.text(cx - 86, cy - 26, upg.name, {
          fontFamily: "SpectralTitle, Georgia, serif",
          fontSize: "19px",
          color: "#fce6b8"
        }).setOrigin(0, 0.5);
        const descTxt = this.add.text(cx - 158, cy + 12, upg.description, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "13px",
          color: "#d9be94",
          wordWrap: { width: 222 }
        }).setOrigin(0, 0.5);
        const buyBtn = this.add.rectangle(
          cx + 116,
          cy + 14,
          94,
          40,
          owned ? 3496249 : canAfford ? 14256683 : 4929578
        ).setStrokeStyle(2, owned ? 9167505 : canAfford ? 16769174 : 7690563);
        const buyLabel = this.add.text(cx + 116, cy + 14, owned ? "OWNED" : `${upg.cost} \u{1FA99}`, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "15px",
          color: owned ? "#c6f8c9" : canAfford ? "#211206" : "#9c8672"
        }).setOrigin(0.5);
        if (canAfford) {
          buyBtn.setInteractive({ useHandCursor: true });
          buyBtn.on("pointerover", () => buyBtn.setFillStyle(15769914));
          buyBtn.on("pointerout", () => buyBtn.setFillStyle(14256683));
          buyBtn.on("pointerdown", () => this.purchaseUpgrade(upg.id, upg.cost));
        }
        this.rootContainer.add([card, badgeBg, badgeTxt, nameTxt, descTxt, buyBtn, buyLabel]);
      });
      const nextShiftNum = this.summary.shift + 1;
      const nextBtn = this.add.rectangle(0, 180, 270, 52, 4103004).setStrokeStyle(3, 12383692).setInteractive({ useHandCursor: true });
      const nextTxt = this.add.text(0, 180, `Start Shift ${nextShiftNum}`, {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "24px",
        color: "#ffffff"
      }).setOrigin(0.5);
      nextBtn.on("pointerover", () => nextBtn.setFillStyle(5027181));
      nextBtn.on("pointerout", () => nextBtn.setFillStyle(4103004));
      nextBtn.on("pointerdown", () => {
        if (this._continuing) return;
        this._continuing = true;
        cafeAudio.playSfx(this, "sfx_click", 0.6);
        this.save.shift = nextShiftNum;
        this.registry.set("save", this.save);
        persistSaveData(this.save);
        this.scene.start("CafeScene");
      });
      this.rootContainer.add([nextBtn, nextTxt]);
    }
    purchaseUpgrade(id, cost) {
      if (this.save.upgrades[id] || this.save.coins < cost) return;
      this.save.coins -= cost;
      this.save.upgrades[id] = true;
      this.registry.set("save", this.save);
      persistSaveData(this.save);
      cafeAudio.playSfx(this, "sfx_serve_good", 0.6);
      hapticTap(16);
      if (window.game) {
        window.game.state.coins = this.save.coins;
      }
      this.buildShopUI();
    }
    relayout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
      const s = Math.min((w - 28) / 810, (h - 28) / 500, 1.12);
      this.rootContainer.setPosition(w / 2, h / 2).setScale(s);
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser4.default.Scene {
    _starting = false;
    bg;
    vignette;
    cardContainer;
    baristaImg;
    jarSprites = [];
    sparkles = [];
    resizeHandler;
    constructor() {
      super({ key: "TitleScene" });
    }
    create() {
      this._starting = false;
      this.sparkles = [];
      this.jarSprites = [];
      const save = this.registry.get("save") || structuredClone(DEFAULT_SAVE);
      this.bg = this.add.image(0, 0, "cafe_bg").setOrigin(0.5);
      this.vignette = this.add.rectangle(0, 0, 100, 100, 1445128, 0.56).setOrigin(0.5);
      const colors = [16758861, 7136767, 16748672, 16773314];
      for (let i = 0; i < 22; i++) {
        const arc = this.add.circle(
          import_phaser4.default.Math.Between(40, Math.max(200, this.scale.width - 40)),
          import_phaser4.default.Math.Between(40, Math.max(200, this.scale.height - 40)),
          import_phaser4.default.Math.Between(2, 4),
          colors[i % colors.length],
          0.55
        );
        this.sparkles.push({
          gfx: arc,
          vx: import_phaser4.default.Math.FloatBetween(-8, 8),
          vy: import_phaser4.default.Math.FloatBetween(-16, -6),
          phase: Math.random() * Math.PI * 2
        });
      }
      this.cardContainer = this.add.container(0, 0);
      const panelW = 660;
      const panelH = 380;
      const outerFrame = this.add.rectangle(0, 0, panelW + 10, panelH + 10, 13935706, 0.95).setOrigin(0.5);
      const innerBg = this.add.rectangle(0, 0, panelW, panelH, 2364942, 0.94).setOrigin(0.5).setStrokeStyle(2, 9265970);
      this.baristaImg = this.add.image(-215, 22, "barista").setOrigin(0.5).setScale(0.84);
      for (let i = 0; i < 3; i++) {
        const jar = this.add.sprite(-265 + i * 50, 132, "jars", i).setOrigin(0.5).setScale(0.24);
        this.jarSprites.push(jar);
      }
      const titleText = this.add.text(85, -124, "Solubility Curve Caf\xE9", {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "42px",
        color: "#fce6b8",
        stroke: "#3c210f",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subText = this.add.text(85, -76, "Brew crystal rock candy & specialty tonics on a live solubility curve", {
        fontFamily: "VarelaUI, sans-serif",
        fontSize: "15px",
        color: "#e6c99b",
        align: "center",
        wordWrap: { width: 410 }
      }).setOrigin(0.5);
      const legendItems = [
        { label: "Below Curve  \u2192  Smooth Unsaturated Tonic", color: "#8cd9ff" },
        { label: "On Curve       \u2192  Saturated Equilibrium Crystals", color: "#ffd470" },
        { label: "Slow-Cool Above \u2192  Supersaturated Rock Candy!", color: "#ff9de2" }
      ];
      const legendObjs = [];
      legendItems.forEach((item, idx) => {
        const y = -22 + idx * 34;
        const chipBg = this.add.rectangle(85, y, 404, 28, 3482134, 0.95).setStrokeStyle(1, 8016941);
        const chipTxt = this.add.text(85, y, item.label, {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "14px",
          color: item.color
        }).setOrigin(0.5);
        legendObjs.push(chipBg, chipTxt);
      });
      const btnLabel = save.shift > 1 ? `Continue Shift ${save.shift}` : "Open Caf\xE9";
      const startBtnBg = this.add.rectangle(85, 108, 250, 54, 14256683).setStrokeStyle(3, 16770206).setInteractive({ useHandCursor: true });
      const startBtnTxt = this.add.text(85, 108, btnLabel, {
        fontFamily: "SpectralTitle, Georgia, serif",
        fontSize: "25px",
        color: "#221206"
      }).setOrigin(0.5);
      startBtnBg.on("pointerover", () => {
        startBtnBg.setFillStyle(15769914);
        startBtnBg.setScale(1.03);
        startBtnTxt.setScale(1.03);
      });
      startBtnBg.on("pointerout", () => {
        startBtnBg.setFillStyle(14256683);
        startBtnBg.setScale(1);
        startBtnTxt.setScale(1);
      });
      startBtnBg.on("pointerdown", () => {
        this.startCafe();
      });
      this.cardContainer.add([
        outerFrame,
        innerBg,
        this.baristaImg,
        ...this.jarSprites,
        titleText,
        subText,
        ...legendObjs,
        startBtnBg,
        startBtnTxt
      ]);
      if (save.shift > 1 || save.coins > 0) {
        const resetTxt = this.add.text(85, 154, "New Game (Reset Progress)", {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "13px",
          color: "#cbb08a"
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        resetTxt.on("pointerover", () => resetTxt.setColor("#ffe5b4"));
        resetTxt.on("pointerout", () => resetTxt.setColor("#cbb08a"));
        resetTxt.on("pointerdown", () => {
          const fresh = structuredClone(DEFAULT_SAVE);
          fresh.muted = save.muted;
          this.registry.set("save", fresh);
          persistSaveData(fresh);
          this.startCafe();
        });
        this.cardContainer.add(resetTxt);
      }
      this.input.keyboard?.on("keydown-ENTER", () => this.startCafe());
      this.input.keyboard?.on("keydown-SPACE", () => this.startCafe());
      this.relayout(this.scale.width, this.scale.height);
      this.resizeHandler = () => this.relayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.shift = save.shift;
        window.game.state.coins = save.coins;
      }
    }
    startCafe() {
      if (this._starting) return;
      this._starting = true;
      cafeAudio.unlockAndStartBgm(this);
      cafeAudio.playSfx(this, "sfx_click", 0.6);
      this.scene.start("CafeScene");
    }
    relayout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
      const cardScale = Math.min((w - 32) / 690, (h - 32) / 410, 1.15);
      this.cardContainer.setPosition(w / 2, h / 2).setScale(cardScale);
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.sparkles) {
        s.phase += dt * 2.2;
        s.gfx.x += s.vx * dt;
        s.gfx.y += s.vy * dt;
        s.gfx.setAlpha(0.28 + 0.35 * (0.5 + 0.5 * Math.sin(s.phase)));
        if (s.gfx.y < -10) {
          s.gfx.y = h + 10;
          s.gfx.x = import_phaser4.default.Math.Between(20, Math.max(100, w - 20));
        }
      }
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-root",
    backgroundColor: "#1c120c",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      pixelArt: false,
      roundPixels: false
    },
    scene: [BootScene, TitleScene, CafeScene, ShopScene]
  };
  var phaserGame = new import_phaser5.default.Game(config);
  phaserGame.events.once("ready", () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: {
      screen: "title",
      score: 0,
      coins: 0,
      shift: 1,
      timeLeft: 90,
      served: 0,
      activeBeaker: null,
      customersWaiting: 0,
      spillsActive: 0,
      lives: 3,
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const cafe = phaserGame.scene.getScene("CafeScene");
      if (cafe && cafe.scene.isActive()) {
        cafe.simStep(seconds);
      }
    },
    pause() {
      const active = phaserGame.scene.getScenes(true);
      for (const s of active) {
        s.scene.pause();
      }
    },
    resume() {
      const paused = phaserGame.scene.getScenes(false).filter((s) => s.scene.isPaused());
      for (const s of paused) {
        s.scene.resume();
      }
    },
    setShiftTime(seconds) {
      const cafe = phaserGame.scene.getScene("CafeScene");
      if (cafe && cafe.scene.isActive()) {
        cafe.setShiftTimeLeft(seconds);
      }
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTdJd29qQi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9DYWZlU2NlbmUudHMiLCAiLi4vc3JjL2NoZW1pc3RyeS50cyIsICIuLi9zcmMvc2NlbmVzL1Nob3BTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IENhZmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NhZmVTY2VuZSc7XG5pbXBvcnQgeyBTaG9wU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TaG9wU2NlbmUnO1xuaW1wb3J0IHsgVGl0bGVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RpdGxlU2NlbmUnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWMxMjBjJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHBpeGVsQXJ0OiBmYWxzZSxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBDYWZlU2NlbmUsIFNob3BTY2VuZV0sXG59O1xuXG5jb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxucGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59KTtcblxuLy8gRGV0ZXJtaW5pc3RpYyBkZWJ1ZyAmIHBsYXl0ZXN0IGhhbmRsZVxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGNvaW5zOiAwLFxuICAgIHNoaWZ0OiAxLFxuICAgIHRpbWVMZWZ0OiA5MCxcbiAgICBzZXJ2ZWQ6IDAsXG4gICAgYWN0aXZlQmVha2VyOiBudWxsLFxuICAgIGN1c3RvbWVyc1dhaXRpbmc6IDAsXG4gICAgc3BpbGxzQWN0aXZlOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYWZlID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnQ2FmZVNjZW5lJykgYXMgQ2FmZVNjZW5lIHwgbnVsbDtcbiAgICBpZiAoY2FmZSAmJiBjYWZlLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIGNhZmUuc2ltU3RlcChzZWNvbmRzKTtcbiAgICB9XG4gIH0sXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmVzKHRydWUpO1xuICAgIGZvciAoY29uc3QgcyBvZiBhY3RpdmUpIHtcbiAgICAgIHMuc2NlbmUucGF1c2UoKTtcbiAgICB9XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXVzZWQgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lcyhmYWxzZSkuZmlsdGVyKChzKSA9PiBzLnNjZW5lLmlzUGF1c2VkKCkpO1xuICAgIGZvciAoY29uc3QgcyBvZiBwYXVzZWQpIHtcbiAgICAgIHMuc2NlbmUucmVzdW1lKCk7XG4gICAgfVxuICB9LFxuICBzZXRTaGlmdFRpbWUoc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FmZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0NhZmVTY2VuZScpIGFzIENhZmVTY2VuZSB8IG51bGw7XG4gICAgaWYgKGNhZmUgJiYgY2FmZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBjYWZlLnNldFNoaWZ0VGltZUxlZnQoc2Vjb25kcyk7XG4gICAgfVxuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBjYWZlQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzFlMTQwZScpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGggLyAyIC0gMzYsICdTb2x1YmlsaXR5IEN1cnZlIENhZlx1MDBFOScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjllM2I0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiArIDE2LCAyODAsIDE0LCAweDNiMjYxOClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGM4OWI1NCk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyIC0gMTM2LCBoIC8gMiArIDE2LCA0LCA4LCAweGZmYjg0ZClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAyNzIgKiB2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIHRpdGxlLmRlc3Ryb3koKTtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gVmlzdWFsIGFzc2V0c1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FmZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY2FmZV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhcmlzdGEnLCAnYXNzZXRzL3Nwcml0ZXMvYmFyaXN0YS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlYWtlcicsICdhc3NldHMvc3ByaXRlcy9iZWFrZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGlsbCcsICdhc3NldHMvc3ByaXRlcy9zcGlsbC5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY3VzdG9tZXJzJywgJ2Fzc2V0cy9zcHJpdGVzL2N1c3RvbWVyc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2phcnMnLCAnYXNzZXRzL3Nwcml0ZXMvamFyc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcblxuICAgIC8vIEF1ZGlvIGFzc2V0c1xuICAgIHRoaXMubG9hZC5hdWRpbygnY2FmZV9iZ20nLCAnYXNzZXRzL2F1ZGlvL2NhZmVfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc2Nvb3AnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zY29vcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9lcXVpbGlicml1bScsICdhc3NldHMvYXVkaW8vc2Z4X2VxdWlsaWJyaXVtLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3N0aXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9zdGlyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2J1YmJsZScsICdhc3NldHMvYXVkaW8vc2Z4X2J1YmJsZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zZXJ2ZV9nb29kJywgJ2Fzc2V0cy9hdWRpby9zZnhfc2VydmVfZ29vZC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jcmFzaCcsICdhc3NldHMvYXVkaW8vc2Z4X2NyYXNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NwaWxsJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3BpbGwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc2NydWInLCAnYXNzZXRzL2F1ZGlvL3NmeF9zY3J1Yi53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9yaW5zZScsICdhc3NldHMvYXVkaW8vc2Z4X3JpbnNlLndhdicpO1xuICB9XG5cbiAgYXN5bmMgY3JlYXRlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGZvbnRzIHNvIFBoYXNlciBjYW52YXMgdGV4dCByZW5kZXJzIHdpdGggY3VzdG9tIHR5cG9ncmFwaHlcbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH1cblxuICAgIGNvbnN0IHNhdmUgPSBhd2FpdCBsb2FkU2F2ZURhdGEoKTtcbiAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZScsIHNhdmUpO1xuICAgIGNhZmVBdWRpby5zZXRNdXRlZCh0aGlzLCBzYXZlLm11dGVkKTtcblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2Z4X2NsaWNrJ1xuICB8ICdzZnhfc2Nvb3AnXG4gIHwgJ3NmeF9lcXVpbGlicml1bSdcbiAgfCAnc2Z4X3N0aXInXG4gIHwgJ3NmeF9idWJibGUnXG4gIHwgJ3NmeF9zZXJ2ZV9nb29kJ1xuICB8ICdzZnhfY3Jhc2gnXG4gIHwgJ3NmeF9zcGlsbCdcbiAgfCAnc2Z4X3NjcnViJ1xuICB8ICdzZnhfcmluc2UnO1xuXG5jbGFzcyBDYWZlQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEJ1YmJsZUF0ID0gMDtcblxuICBzZXRNdXRlZChzY2VuZTogUGhhc2VyLlNjZW5lLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBzY2VuZS5zb3VuZC5tdXRlID0gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZShzY2VuZTogUGhhc2VyLlNjZW5lKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZChzY2VuZSwgIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmIHRoaXMuYmdtLmlzUGxheWluZykgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgY29uc3QgY3R4ID0gKHNjZW5lLnNvdW5kIGFzIGFueSkuY29udGV4dCBhcyBBdWRpb0NvbnRleHQgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBjdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5iZ20gJiYgc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdjYWZlX2JnbScpKSB7XG4gICAgICB0aGlzLmJnbSA9IHNjZW5lLnNvdW5kLmFkZCgnY2FmZV9iZ20nLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIFdhaXQgZm9yIG5leHQgZ2VzdHVyZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNTUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmICghc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICBpZiAoa2V5ID09PSAnc2Z4X2J1YmJsZScpIHtcbiAgICAgIGNvbnN0IG5vdyA9IHNjZW5lLnRpbWUubm93O1xuICAgICAgaWYgKG5vdyAtIHRoaXMubGFzdEJ1YmJsZUF0IDwgMzQwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RCdWJibGVBdCA9IG5vdztcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBsb2NrIGJlZm9yZSBnZXN0dXJlXG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBjb25zdCBjYWZlQXVkaW8gPSBuZXcgQ2FmZUF1ZGlvTWFuYWdlcigpO1xuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3NvbHViaWxpdHlfY2FmZV9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgc2hpZnQ6IDEsXG4gIGNvaW5zOiAwLFxuICB1cGdyYWRlczoge1xuICAgIGF1dG9TdGlycmVyOiBmYWxzZSxcbiAgICBwcmVjaXNpb25CdXJuZXI6IGZhbHNlLFxuICAgIHNlY29uZFN0YXRpb246IGZhbHNlLFxuICAgIHBvbGlzaENsb3RoOiBmYWxzZSxcbiAgfSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtU3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiBsb2NhbEZhbGxiYWNrR2V0KGtleTogc3RyaW5nKTogdW5rbm93biB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IHJhdyA9IG1lbVN0b3JlLmdldChrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIGxvY2FsRmFsbGJhY2tTZXQoa2V5OiBzdHJpbmcsIHZhbDogdW5rbm93bik6IHZvaWQge1xuICBjb25zdCBzID0gSlNPTi5zdHJpbmdpZnkodmFsKTtcbiAgbWVtU3RvcmUuc2V0KGtleSwgcyk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IGtlZXAgaW4tbWVtb3J5IGZhbGxiYWNrIHNpbGVudGx5XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgbGV0IHJhdzogdW5rbm93biA9IG51bGw7XG4gIHRyeSB7XG4gICAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSBsb2NhbEZhbGxiYWNrR2V0KFNBVkVfS0VZKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHJhdyA9IG51bGw7XG4gIH1cblxuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIGNvbnN0IHUgPSAob2JqLnVwZ3JhZGVzICYmIHR5cGVvZiBvYmoudXBncmFkZXMgPT09ICdvYmplY3QnKSA/IG9iai51cGdyYWRlcyA6IHt9O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgPyBOdW1iZXIob2JqLmJlc3RTY29yZSkgOiAwLFxuICAgIHNoaWZ0OiBOdW1iZXIuaXNGaW5pdGUob2JqLnNoaWZ0KSAmJiBOdW1iZXIob2JqLnNoaWZ0KSA+PSAxID8gTnVtYmVyKG9iai5zaGlmdCkgOiAxLFxuICAgIGNvaW5zOiBOdW1iZXIuaXNGaW5pdGUob2JqLmNvaW5zKSAmJiBOdW1iZXIob2JqLmNvaW5zKSA+PSAwID8gTnVtYmVyKG9iai5jb2lucykgOiAwLFxuICAgIHVwZ3JhZGVzOiB7XG4gICAgICBhdXRvU3RpcnJlcjogQm9vbGVhbigodSBhcyBhbnkpLmF1dG9TdGlycmVyKSxcbiAgICAgIHByZWNpc2lvbkJ1cm5lcjogQm9vbGVhbigodSBhcyBhbnkpLnByZWNpc2lvbkJ1cm5lciksXG4gICAgICBzZWNvbmRTdGF0aW9uOiBCb29sZWFuKCh1IGFzIGFueSkuc2Vjb25kU3RhdGlvbiksXG4gICAgICBwb2xpc2hDbG90aDogQm9vbGVhbigodSBhcyBhbnkpLnBvbGlzaENsb3RoKSxcbiAgICB9LFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGRhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBsb2NhbEZhbGxiYWNrU2V0KFNBVkVfS0VZLCBkYXRhKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXR0ZXI6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0dGVyKCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhcHRpY1RhcChtcyA9IDEyKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/Lihtcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSB1bnN1cHBvcnRlZCBwbGF0Zm9ybXNcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNhZmVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGNyZWF0ZUJlYWtlcixcbiAgZXZhbHVhdGVPcmRlcixcbiAgZ2VuZXJhdGVDdXN0b21lck9yZGVyLFxuICBnZXRTb2x1YmlsaXR5LFxuICBHUkFQSF9NQVhfR1JBTVMsXG4gIEdSQVBIX01BWF9URU1QLFxuICByZXNldEJlYWtlcixcbiAgc2Nvb3BTb2x1dGUsXG4gIFNPTFVURV9MSVNULFxuICBTT0xVVEVTLFxuICBzdGVwQmVha2VyLFxuICB0cmlnZ2VyTWFudWFsU3Rpcixcbn0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7XG4gIERFRkFVTFRfU0FWRSxcbiAgaGFwdGljVGFwLFxuICBwZXJzaXN0U2F2ZURhdGEsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG59IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIEJlYWtlclN0YXRlLFxuICBDdXN0b21lclNsb3QsXG4gIFNhdmVEYXRhLFxuICBTaGlmdFN1bW1hcnksXG4gIFNvbHV0ZUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNISUZUX0RVUkFUSU9OX1NFQyA9IDkwO1xuY29uc3QgTE9HSUNBTF9XID0gMTI4MDtcbmNvbnN0IExPR0lDQUxfSCA9IDcyMDtcblxuaW50ZXJmYWNlIEZsb2F0aW5nVG9hc3Qge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCZWFrZXJQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBiZWFrZXJJZHg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENhZmVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2F2ZSE6IFNhdmVEYXRhO1xuICBwcml2YXRlIHNoaWZ0VGltZUxlZnQgPSBTSElGVF9EVVJBVElPTl9TRUM7XG4gIHByaXZhdGUgc2hpZnRFbmRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvcmRlcnNTZXJ2ZWQgPSAwO1xuICBwcml2YXRlIHZpcHNTZXJ2ZWQgPSAwO1xuICBwcml2YXRlIHNwaWxsc0NyZWF0ZWQgPSAwO1xuICBwcml2YXRlIHNwaWxsc0NsZWFuZWQgPSAwO1xuICBwcml2YXRlIHNoaWZ0Q29pbnNFYXJuZWQgPSAwO1xuXG4gIHByaXZhdGUgYmVha2VyczogQmVha2VyU3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUJlYWtlcklkeCA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRTb2x1dGU6IFNvbHV0ZUlkID0gJ3N1Y3Jvc2UnO1xuXG4gIHByaXZhdGUgc2xvdHM6IEN1c3RvbWVyU2xvdFtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRTbG90SWR4ID0gMDtcbiAgcHJpdmF0ZSBzcGF3bkNvb2xkb3duID0gMS4wO1xuXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ3VpZGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGd1aWRlVmlzaWJsZSA9IGZhbHNlO1xuXG4gIC8vIER5bmFtaWMgZ3JhcGhpY3MgbGF5ZXJzIGluc2lkZSBzdGFnZSAoMTI4MHg3MjAgbG9naWNhbCBjb29yZGluYXRlcylcbiAgcHJpdmF0ZSBncmFwaEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWFrZXJMaXF1aWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZXFHbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhvdmVyVG9vbHRpcEJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBob3ZlclRvb2x0aXBUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBncmFwaFN0YXRlUGlsbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBncmFwaFN0YXRlUGlsbFR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRvcCBIVUQgZWxlbWVudHNcbiAgcHJpdmF0ZSBodWRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc2hpZnRUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aW1lclR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvaW5zVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2VydmVkVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEN1c3RvbWVyIHNlYXQgVUkgb2JqZWN0c1xuICBwcml2YXRlIHNlYXRWaWV3czoge1xuICAgIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgICBwb3J0cmFpdDogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgICBjYXJkQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gICAgdmlwQmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICB2aXBCYWRnZVR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgbmFtZVR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgc29sdXRlRG90OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICAgIHNvbHV0ZVR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgc3RhdGVCYWRnZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICAgIHN0YXRlQmFkZ2VUeHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHRlbXBUeHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHBhdGllbmNlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gICAgcGF0aWVuY2VGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICAgIHNwaWxsU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gICAgc3BpbGxMYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICAgIHNwaWxsTGFiZWxUeHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB9W10gPSBbXTtcblxuICAvLyBXb3JrYmVuY2ggVUkgb2JqZWN0c1xuICBwcml2YXRlIGphckNvbnRhaW5lcnM6IHtcbiAgICBzb2x1dGVJZDogU29sdXRlSWQ7XG4gICAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICAgIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gICAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB9W10gPSBbXTtcblxuICBwcml2YXRlIGJlYWtlclZpZXdzOiB7XG4gICAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICAgIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICAgIHNlbGVjdEJvcmRlcjogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICB0ZW1wUmVhZG91dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgZ3JhbXNSZWFkb3V0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBzdGF0ZVJlYWRvdXQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGF1dG9CYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgY3g6IG51bWJlcjtcbiAgICBjeTogbnVtYmVyO1xuICB9W10gPSBbXTtcblxuICBwcml2YXRlIHNlcnZlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNlcnZlQnRuVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RpckJ0blN1YlR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvYWNoQmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGNvYWNoQmFubmVyVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0b2FzdHM6IEZsb2F0aW5nVG9hc3RbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogQmVha2VyUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1DbG9jayA9IDA7XG5cbiAgLy8gR3JhcGggcmVjdCBpbiBsb2dpY2FsIDEyODB4NzIwIGNvb3JkaW5hdGVzXG4gIHByaXZhdGUgcmVhZG9ubHkgZ3JhcGhSZWN0ID0ge1xuICAgIHg6IDY4NSxcbiAgICB5OiA5NixcbiAgICB3OiA1NDAsXG4gICAgaDogMjQ4LFxuICAgIHBhZEw6IDUyLFxuICAgIHBhZFI6IDYyLFxuICAgIHBhZFQ6IDI2LFxuICAgIHBhZEI6IDM0LFxuICB9O1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZT86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgYWN0aXZlSG9sZE1vZGU6ICdpZGxlJyB8ICdoZWF0JyB8ICdzbG93X2Nvb2wnIHwgJ2Zhc3RfY29vbCcgPSAnaWRsZSc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDYWZlU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZScpIHx8IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2hpZnRUaW1lTGVmdCA9IFNISUZUX0RVUkFUSU9OX1NFQztcbiAgICB0aGlzLnNoaWZ0RW5kaW5nID0gZmFsc2U7XG4gICAgdGhpcy5vcmRlcnNTZXJ2ZWQgPSAwO1xuICAgIHRoaXMudmlwc1NlcnZlZCA9IDA7XG4gICAgdGhpcy5zcGlsbHNDcmVhdGVkID0gMDtcbiAgICB0aGlzLnNwaWxsc0NsZWFuZWQgPSAwO1xuICAgIHRoaXMuc2hpZnRDb2luc0Vhcm5lZCA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZFNvbHV0ZSA9ICdzdWNyb3NlJztcbiAgICB0aGlzLmFjdGl2ZUJlYWtlcklkeCA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZFNsb3RJZHggPSAwO1xuICAgIHRoaXMuc3Bhd25Db29sZG93biA9IDAuNjtcbiAgICB0aGlzLmd1aWRlVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMudG9hc3RzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnNlYXRWaWV3cyA9IFtdO1xuICAgIHRoaXMuamFyQ29udGFpbmVycyA9IFtdO1xuICAgIHRoaXMuYmVha2VyVmlld3MgPSBbXTtcbiAgICB0aGlzLmFuaW1DbG9jayA9IDA7XG4gICAgdGhpcy5hY3RpdmVIb2xkTW9kZSA9ICdpZGxlJztcblxuICAgIC8vIEluaXRpYWxpemUgMSBvciAyIGJlYWtlcnMgZGVwZW5kaW5nIG9uIHVwZ3JhZGVcbiAgICB0aGlzLmJlYWtlcnMgPSBbY3JlYXRlQmVha2VyKDApXTtcbiAgICBpZiAodGhpcy5zYXZlLnVwZ3JhZGVzLnNlY29uZFN0YXRpb24pIHtcbiAgICAgIHRoaXMuYmVha2Vycy5wdXNoKGNyZWF0ZUJlYWtlcigxKSk7XG4gICAgfVxuXG4gICAgLy8gSW5pdGlhbGl6ZSAzIGN1c3RvbWVyIGNvdW50ZXIgc2xvdHNcbiAgICB0aGlzLnNsb3RzID0gWzAsIDEsIDJdLm1hcCgoaWR4KSA9PiAoe1xuICAgICAgc2xvdEluZGV4OiBpZHgsXG4gICAgICBvY2N1cGllZDogZmFsc2UsXG4gICAgICBpc1ZpcDogZmFsc2UsXG4gICAgICBwb3J0cmFpdEZyYW1lOiAwLFxuICAgICAgY3VzdG9tZXJOYW1lOiAnJyxcbiAgICAgIG9yZGVyOiBudWxsLFxuICAgICAgcGF0aWVuY2U6IDEsXG4gICAgICBtYXhQYXRpZW5jZVNlYzogNTAsXG4gICAgICBoYXNTcGlsbDogZmFsc2UsXG4gICAgICBzcGlsbFNjcnVic0xlZnQ6IDAsXG4gICAgICBhcnJpdmFsQW5pbTogMCxcbiAgICAgIG1vb2Q6ICd3YWl0aW5nJyxcbiAgICB9KSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY2FmZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYWZlX2JnJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFnZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMuYnVpbGRDb3VudGVyQW5kU2VhdHMoKTtcbiAgICB0aGlzLmJ1aWxkU29sdWJpbGl0eUJhY2tib2FyZCgpO1xuICAgIHRoaXMuYnVpbGRXb3JrYmVuY2goKTtcbiAgICB0aGlzLmJ1aWxkVG9wSHVkKCk7XG4gICAgdGhpcy5idWlsZEd1aWRlTW9kYWwoKTtcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgLy8gU3Bhd24gMiBpbml0aWFsIGN1c3RvbWVycyBpbW1lZGlhdGVseSAoMSByZWd1bGFyICsgMSBWSVAgY3JpdGljISkgc28gZ2FtZXBsYXkgc3RhcnRzIGxpdmVseVxuICAgIHRoaXMuc3Bhd25DdXN0b21lckluU2xvdCgwLCBmYWxzZSk7XG4gICAgdGhpcy5zcGF3bkN1c3RvbWVySW5TbG90KDEsIHRydWUpO1xuICAgIHRoaXMuc2VsZWN0ZWRTbG90SWR4ID0gMDtcbiAgICB0aGlzLnN5bmNTZWxlY3RlZFNvbHV0ZVRvQ3VzdG9tZXIoMCk7XG5cbiAgICB0aGlzLnJlbGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLnJlbGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmUpO1xuXG4gICAgLy8gU3RvcCB0aGVybWFsIGhvbGQgaWYgcG9pbnRlciByZWxlYXNlZCBhbnl3aGVyZVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2V0SG9sZFRoZXJtYWwoJ2lkbGUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3BIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuXG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDQ4LCAweDFlMTIwYSwgMC45MilcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLCAweDliNmUzNSk7XG5cbiAgICB0aGlzLnNoaWZ0VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDY0LCAyNCwgYFNoaWZ0ICR7dGhpcy5zYXZlLnNoaWZ0fWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlNmI4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnRpbWVyVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDIwMCwgMjQsICcwMTozMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjOGNlNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmNvaW5zVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDMyMCwgMjQsIGBDb2luczogJHt0aGlzLnNhdmUuY29pbnN9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQyNWEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuc2VydmVkVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDQ3MCwgMjQsICdTZXJ2ZWQ6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2I5ZjBiZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgLy8gUXVpY2sgR3VpZGUgJz8nIGJ1dHRvblxuICAgIGNvbnN0IGd1aWRlQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAyNCwgOTYsIDMyLCAweDNiMjUxNilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4ZDRhNDVhKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBndWlkZUJ0blR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAyNCwgJz8gR3VpZGUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZTZiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGd1aWRlQnRuQmcuc2V0TmFtZSgnZ3VpZGVCdG5CZycpO1xuICAgIGd1aWRlQnRuVHh0LnNldE5hbWUoJ2d1aWRlQnRuVHh0Jyk7XG4gICAgZ3VpZGVCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjYWZlQXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMudG9nZ2xlR3VpZGUoIXRoaXMuZ3VpZGVWaXNpYmxlKTtcbiAgICB9KTtcblxuICAgIC8vIEF1ZGlvIG11dGUgYnV0dG9uXG4gICAgY29uc3QgbXV0ZUJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMjQsIDg2LCAzMiwgMHgzYjI1MTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGQ0YTQ1YSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDI0LCBjYWZlQXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNyBPZmYnIDogJ1x1RDgzRFx1REQwQSBPbicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlNmI4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgbXV0ZUJ0bkJnLnNldE5hbWUoJ211dGVCdG5CZycpO1xuICAgIHRoaXMubXV0ZUJ0blR4dC5zZXROYW1lKCdtdXRlQnRuVHh0Jyk7XG4gICAgbXV0ZUJ0bkJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gY2FmZUF1ZGlvLnRvZ2dsZU11dGUodGhpcyk7XG4gICAgICB0aGlzLnNhdmUubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5tdXRlQnRuVHh0LnNldFRleHQobXV0ZWQgPyAnXHVEODNEXHVERDA3IE9mZicgOiAnXHVEODNEXHVERDBBIE9uJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRCZyxcbiAgICAgIHRoaXMuc2hpZnRUeHQsXG4gICAgICB0aGlzLnRpbWVyVHh0LFxuICAgICAgdGhpcy5jb2luc1R4dCxcbiAgICAgIHRoaXMuc2VydmVkVHh0LFxuICAgICAgZ3VpZGVCdG5CZyxcbiAgICAgIGd1aWRlQnRuVHh0LFxuICAgICAgbXV0ZUJ0bkJnLFxuICAgICAgdGhpcy5tdXRlQnRuVHh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvdW50ZXJBbmRTZWF0cygpOiB2b2lkIHtcbiAgICAvLyBTdWJ0bGUgZGFyay13b29kIGJhY2tpbmcgYmVoaW5kIGN1c3RvbWVyIHNlYXRzIHNvIG9yZGVyIGNhcmRzIHBvcCBjbGVhbmx5XG4gICAgY29uc3Qgc2VhdFhzID0gWzEzMiwgMzM2LCA1NDBdO1xuICAgIGNvbnN0IHNlYXRZID0gMzY1O1xuXG4gICAgc2VhdFhzLmZvckVhY2goKHN4LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzeCwgc2VhdFkpO1xuXG4gICAgICAvLyBDdXN0b21lciBwb3J0cmFpdCAoYW5jaG9yZWQgYXQgYm90dG9tLWNlbnRlciBiZWhpbmQgY291bnRlcilcbiAgICAgIGNvbnN0IHBvcnRyYWl0ID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZSgwLCAxMiwgJ2N1c3RvbWVycycsIGlkeCAlIDQpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgcG9ydHJhaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5vbkNsaWNrU2VhdChpZHgpKTtcblxuICAgICAgLy8gT3JkZXIgY2FyZCBkaXJlY3RseSBhYm92ZSBwb3J0cmFpdFxuICAgICAgY29uc3QgY2FyZFkgPSAtMjA1O1xuICAgICAgY29uc3QgY2FyZEJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCBjYXJkWSwgMTg2LCAxMjQsIDB4MjYxNzBlLCAwLjk0KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhiODg5NDgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBjYXJkQmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5vbkNsaWNrU2VhdChpZHgpKTtcblxuICAgICAgY29uc3QgdmlwQmFkZ2VCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgY2FyZFkgLSA2MiwgMTA4LCAyMiwgMHg5YjVhMTQpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4ZmZlNDg0KTtcbiAgICAgIGNvbnN0IHZpcEJhZGdlVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY2FyZFkgLSA2MiwgJ1x1MjYwNSBWSVAgQ1JJVElDJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0YzInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IG5hbWVUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCBjYXJkWSAtIDQwLCAnQ3VzdG9tZXInLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y5ZTNiNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc29sdXRlRG90ID0gdGhpcy5hZGQuY2lyY2xlKC03NCwgY2FyZFkgLSAxNCwgNywgMHhmZmI4NGQpO1xuICAgICAgY29uc3Qgc29sdXRlVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoLTYwLCBjYXJkWSAtIDE0LCAnUm9jayBTdWdhcicsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmMmQ2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBjb25zdCBzdGF0ZUJhZGdlQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIGNhcmRZICsgMTQsIDE2NiwgMjQsIDB4M2IyNjE4KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMSwgMHg4YzYzMzQpO1xuICAgICAgY29uc3Qgc3RhdGVCYWRnZVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIGNhcmRZICsgMTQsICdTQVRVUkFURUQnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZDQ3MCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdGVtcFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIGNhcmRZICsgMzgsICdUYXJnZXQ6IDYwXHUwMEIwQycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjYzllOGZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBwYXRpZW5jZUJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIGNhcmRZICsgNTUsIDE2NiwgOCwgMHgxNjBkMDgpO1xuICAgICAgY29uc3QgcGF0aWVuY2VGaWxsID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgtODMsIGNhcmRZICsgNTUsIDE2NiwgOCwgMHg2MmQ0NzgpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgLy8gU3RpY2t5IHNwaWxsIGhhemFyZCBzcHJpdGUgKHNob3duIHdoZW4gVklQL2N1c3RvbWVyIHN0b3JtcyBvdXQpXG4gICAgICBjb25zdCBzcGlsbFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAtMTQsICdzcGlsbCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0U2NhbGUoMC42OClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBzcGlsbFNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnNjcnViU3BpbGwoaWR4KSk7XG5cbiAgICAgIGNvbnN0IHNwaWxsTGFiZWxCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgLTY4LCAxMzgsIDMwLCAweDZlMWYxNCwgMC45NilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmZhMDdhKVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHNwaWxsTGFiZWxCZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnNjcnViU3BpbGwoaWR4KSk7XG5cbiAgICAgIGNvbnN0IHNwaWxsTGFiZWxUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtNjgsICdTQ1JVQiBTUElMTCAoMyknLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTVkNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgICBwb3J0cmFpdCxcbiAgICAgICAgY2FyZEJnLFxuICAgICAgICB2aXBCYWRnZUJnLFxuICAgICAgICB2aXBCYWRnZVR4dCxcbiAgICAgICAgbmFtZVR4dCxcbiAgICAgICAgc29sdXRlRG90LFxuICAgICAgICBzb2x1dGVUeHQsXG4gICAgICAgIHN0YXRlQmFkZ2VCZyxcbiAgICAgICAgc3RhdGVCYWRnZVR4dCxcbiAgICAgICAgdGVtcFR4dCxcbiAgICAgICAgcGF0aWVuY2VCZyxcbiAgICAgICAgcGF0aWVuY2VGaWxsLFxuICAgICAgICBzcGlsbFNwcml0ZSxcbiAgICAgICAgc3BpbGxMYWJlbEJnLFxuICAgICAgICBzcGlsbExhYmVsVHh0LFxuICAgICAgXSk7XG5cbiAgICAgIHRoaXMuc3RhZ2UuYWRkKGNvbnRhaW5lcik7XG4gICAgICB0aGlzLnNlYXRWaWV3cy5wdXNoKHtcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBwb3J0cmFpdCxcbiAgICAgICAgY2FyZEJnLFxuICAgICAgICB2aXBCYWRnZUJnLFxuICAgICAgICB2aXBCYWRnZVR4dCxcbiAgICAgICAgbmFtZVR4dCxcbiAgICAgICAgc29sdXRlRG90LFxuICAgICAgICBzb2x1dGVUeHQsXG4gICAgICAgIHN0YXRlQmFkZ2VCZyxcbiAgICAgICAgc3RhdGVCYWRnZVR4dCxcbiAgICAgICAgdGVtcFR4dCxcbiAgICAgICAgcGF0aWVuY2VCZyxcbiAgICAgICAgcGF0aWVuY2VGaWxsLFxuICAgICAgICBzcGlsbFNwcml0ZSxcbiAgICAgICAgc3BpbGxMYWJlbEJnLFxuICAgICAgICBzcGlsbExhYmVsVHh0LFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU29sdWJpbGl0eUJhY2tib2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ncmFwaFJlY3Q7XG5cbiAgICAvLyBPcm5hdGUgd2FsbnV0ICYgYnJhc3MgY2hhbGtib2FyZCBmcmFtZVxuICAgIGNvbnN0IGZyYW1lT3V0ZXIgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShnLnggKyBnLncgLyAyLCBnLnkgKyBnLmggLyAyIC0gOCwgZy53ICsgMjAsIGcuaCArIDQ0LCAweDNiMjMxMywgMC45OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGQ0YTQ1YSk7XG4gICAgY29uc3QgYm9hcmRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGcueCArIGcudyAvIDIsIGcueSArIGcuaCAvIDIgLSA0LCBnLncgKyA0LCBnLmggKyAyOCwgMHgxMzFiMjEsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDVjNzU4NSk7XG5cbiAgICBjb25zdCBoZWFkZXJUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoZy54ICsgMTIsIGcueSAtIDE2LCAnU29sdWJpbGl0eSBDdXJ2ZSAgKGcgc29sdXRlIC8gMTAwZyBIXHUyMDgyTyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbFRpdGxlLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y5ZTNiNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5ncmFwaFN0YXRlUGlsbEJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoZy54ICsgZy53IC0gNzgsIGcueSAtIDE2LCAxNTIsIDI0LCAweDI2MzU0MClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4OGNkOWZmKTtcbiAgICB0aGlzLmdyYXBoU3RhdGVQaWxsVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGcueCArIGcudyAtIDc4LCBnLnkgLSAxNiwgJ0VNUFRZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNkNGYwZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZ3JhcGhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gQXhpcyB0aWNrIGxhYmVscyAoc3RhdGljLCBjcmlzcClcbiAgICBjb25zdCBwbG90WCA9IGcueCArIGcucGFkTDtcbiAgICBjb25zdCBwbG90WSA9IGcueSArIGcucGFkVDtcbiAgICBjb25zdCBwbG90VyA9IGcudyAtIGcucGFkTCAtIGcucGFkUjtcbiAgICBjb25zdCBwbG90SCA9IGcuaCAtIGcucGFkVCAtIGcucGFkQjtcblxuICAgIGNvbnN0IGF4aXNMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgICBmb3IgKGxldCB0ID0gMDsgdCA8PSAxMDA7IHQgKz0gMjApIHtcbiAgICAgIGNvbnN0IHB4ID0gcGxvdFggKyAodCAvIEdSQVBIX01BWF9URU1QKSAqIHBsb3RXO1xuICAgICAgYXhpc0xhYmVscy5wdXNoKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHB4LCBwbG90WSArIHBsb3RIICsgMTQsIGAke3R9XHUwMEIwQ2AsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjYjdjOWQ0JyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgKTtcbiAgICB9XG4gICAgZm9yIChsZXQgZ3IgPSAwOyBnciA8PSAyMDA7IGdyICs9IDUwKSB7XG4gICAgICBjb25zdCBweSA9IHBsb3RZICsgcGxvdEggLSAoZ3IgLyBHUkFQSF9NQVhfR1JBTVMpICogcGxvdEg7XG4gICAgICBheGlzTGFiZWxzLnB1c2goXG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQocGxvdFggLSA4LCBweSwgYCR7Z3J9Z2AsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjYjdjOWQ0JyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBDdXJ2ZSBlbmQgbGFiZWxzIG9uIHRoZSByaWdodCBtYXJnaW5cbiAgICBTT0xVVEVfTElTVC5mb3JFYWNoKChzb2wpID0+IHtcbiAgICAgIGNvbnN0IHMxMDAgPSBnZXRTb2x1YmlsaXR5KHNvbC5pZCwgMTAwKTtcbiAgICAgIGNvbnN0IHB5ID0gcGxvdFkgKyBwbG90SCAtIChzMTAwIC8gR1JBUEhfTUFYX0dSQU1TKSAqIHBsb3RIO1xuICAgICAgLy8gT2Zmc2V0IFN1Z2FyICYgS05PMyBzbGlnaHRseSBzaW5jZSBib3RoIGFyZSBuZWFyIDE5NS0xOTlnIGF0IDEwMFx1MDBCMENcbiAgICAgIGNvbnN0IHlPZmYgPSBzb2wuaWQgPT09ICdrbm8zJyA/IC05IDogc29sLmlkID09PSAnc3Vjcm9zZScgPyA5IDogMDtcbiAgICAgIGF4aXNMYWJlbHMucHVzaChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChwbG90WCArIHBsb3RXICsgNiwgcHkgKyB5T2ZmLCBzb2wuc2hvcnROYW1lLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICAgIGNvbG9yOiBzb2wuY29sb3JIZXgsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBob3Zlci90YXAgem9uZSBvdmVyIHBsb3QgYXJlYSB0byByZWFkIGV4YWN0IGN1cnZlIHZhbHVlc1xuICAgIGNvbnN0IGhvdmVyWm9uZSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHBsb3RYICsgcGxvdFcgLyAyLCBwbG90WSArIHBsb3RIIC8gMiwgcGxvdFcsIHBsb3RILCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmhvdmVyVG9vbHRpcEJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUocGxvdFggKyA4MCwgcGxvdFkgKyAxOCwgMTc4LCAyNCwgMHgxZTJjMzYsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMSwgMHg5OWQ5ZmYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ob3ZlclRvb2x0aXBUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGxvdFggKyA4MCwgcGxvdFkgKyAxOCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZWVmOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IHVwZGF0ZUhvdmVyID0gKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGNvbnN0IGxvY2FsID0gdGhpcy5zdGFnZS5nZXRMb2NhbFBvaW50KHB0ci54LCBwdHIueSk7XG4gICAgICBjb25zdCBub3JtWCA9IFBoYXNlci5NYXRoLkNsYW1wKChsb2NhbC54IC0gcGxvdFgpIC8gcGxvdFcsIDAsIDEpO1xuICAgICAgY29uc3QgdEMgPSBNYXRoLnJvdW5kKG5vcm1YICogR1JBUEhfTUFYX1RFTVApO1xuICAgICAgY29uc3Qgc29sSWQgPSB0aGlzLmdldEFjdGl2ZUJlYWtlcigpLnNvbHV0ZUlkIHx8IHRoaXMuc2VsZWN0ZWRTb2x1dGU7XG4gICAgICBjb25zdCBzYXQgPSBNYXRoLnJvdW5kKGdldFNvbHViaWxpdHkoc29sSWQsIHRDKSk7XG4gICAgICB0aGlzLmhvdmVyVG9vbHRpcFR4dC5zZXRUZXh0KGAke3RDfVx1MDBCMEMgXHUyMTkyICR7U09MVVRFU1tzb2xJZF0uc2hvcnROYW1lfTogJHtzYXR9Z2ApO1xuICAgICAgY29uc3QgdHggPSBQaGFzZXIuTWF0aC5DbGFtcChsb2NhbC54LCBwbG90WCArIDkwLCBwbG90WCArIHBsb3RXIC0gOTApO1xuICAgICAgdGhpcy5ob3ZlclRvb2x0aXBCZy5zZXRQb3NpdGlvbih0eCwgcGxvdFkgKyAxNCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuaG92ZXJUb29sdGlwVHh0LnNldFBvc2l0aW9uKHR4LCBwbG90WSArIDE0KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH07XG5cbiAgICBob3ZlclpvbmUub24oJ3BvaW50ZXJtb3ZlJywgdXBkYXRlSG92ZXIpO1xuICAgIGhvdmVyWm9uZS5vbigncG9pbnRlcmRvd24nLCB1cGRhdGVIb3Zlcik7XG4gICAgaG92ZXJab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlclRvb2x0aXBCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuaG92ZXJUb29sdGlwVHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdGFnZS5hZGQoW1xuICAgICAgZnJhbWVPdXRlcixcbiAgICAgIGJvYXJkQmcsXG4gICAgICBoZWFkZXJUeHQsXG4gICAgICB0aGlzLmdyYXBoU3RhdGVQaWxsQmcsXG4gICAgICB0aGlzLmdyYXBoU3RhdGVQaWxsVHh0LFxuICAgICAgdGhpcy5ncmFwaEdmeCxcbiAgICAgIC4uLmF4aXNMYWJlbHMsXG4gICAgICBob3ZlclpvbmUsXG4gICAgICB0aGlzLmhvdmVyVG9vbHRpcEJnLFxuICAgICAgdGhpcy5ob3ZlclRvb2x0aXBUeHQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkV29ya2JlbmNoKCk6IHZvaWQge1xuICAgIC8vIFJpY2ggd2FybSB3YWxudXQgY291bnRlcnRvcCBwYW5lbCBhY3Jvc3MgbG93ZXIgaGFsZiAoeTogMzc0Li43MDQpXG4gICAgY29uc3QgY291bnRlckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoNjQwLCA1NDAsIDEyMzYsIDMxNiwgMHgyNjE2MGQsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhhODc4M2MpO1xuXG4gICAgLy8gR2xvd2luZyBlcXVpbGlicml1bSBib3JkZXIgZ3JhcGhpY3MgKGRyYXduIGR5bmFtaWNhbGx5IHdoZW4gaW4gZXF1aWxpYnJpdW0hKVxuICAgIHRoaXMuZXFHbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIFN1YnRsZSBjb2x1bW4gZGl2aWRlcnNcbiAgICBjb25zdCBkaXYxID0gdGhpcy5hZGQucmVjdGFuZ2xlKDQxMiwgNTQwLCAyLCAyODYsIDB4NmI0ODI2LCAwLjcpO1xuICAgIGNvbnN0IGRpdjIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoODUwLCA1NDAsIDIsIDI4NiwgMHg2YjQ4MjYsIDAuNyk7XG5cbiAgICAvLyBDb2FjaCBiYW5uZXIgYWxvbmcgdG9wIGVkZ2Ugb2Ygd29ya2JlbmNoXG4gICAgdGhpcy5jb2FjaEJhbm5lckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoNjQwLCAzODYsIDc2MCwgMjYsIDB4M2EyNDE1LCAwLjk2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4ZDRhNDVhKTtcbiAgICB0aGlzLmNvYWNoQmFubmVyVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICA2NDAsXG4gICAgICAgIDM4NixcbiAgICAgICAgJzEuIFBpY2sgYSBDcnlzdGFsIEphciAmIHNjb29wIHNvbHV0ZSAgIFx1MjAyMiAgIDIuIEhlYXQgLyBTbG93LUNvb2wgdG8gdGFyZ2V0ICAgXHUyMDIyICAgMy4gU2VydmUhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmOWRmYWEnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YWdlLmFkZChbY291bnRlckJnLCB0aGlzLmVxR2xvd0dmeCwgZGl2MSwgZGl2MiwgdGhpcy5jb2FjaEJhbm5lckJnLCB0aGlzLmNvYWNoQmFubmVyVHh0XSk7XG5cbiAgICAvLyAtLS0gTEVGVCBDT0xVTU46IDMgU2hpbW1lcmluZyBDcnlzdGFsIEphcnMgKyBTY29vcCBCdXR0b25zIC0tLVxuICAgIGNvbnN0IGxlZnRUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyMTYsIDQxMiwgJ0NyeXN0YWwgSmFycyAmIFNjb29wcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlNmI4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFnZS5hZGQobGVmdFRpdGxlKTtcblxuICAgIFNPTFVURV9MSVNULmZvckVhY2goKHNvbCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBqeCA9IDk4ICsgaWR4ICogMTE4O1xuICAgICAgY29uc3QgankgPSA0OTI7XG5cbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGp4LCBqeSArIDQsIDEwNCwgMTIyLCAweDM5MjQxNiwgMC45KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgc29sLmNvbG9ySW50KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKGp4LCBqeSAtIDgsICdqYXJzJywgc29sLmphckZyYW1lKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFNjYWxlKDAuMzUpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoangsIGp5ICsgNDgsIHNvbC5zaG9ydE5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6IHNvbC5jb2xvckhleCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzZWxlY3RGbiA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFNvbHV0ZSA9IHNvbC5pZDtcbiAgICAgICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgICAgIGhhcHRpY1RhcCg4KTtcbiAgICAgICAgdGhpcy5yZWZyZXNoSmFyU2VsZWN0aW9uKCk7XG4gICAgICB9O1xuICAgICAgcmluZy5vbigncG9pbnRlcmRvd24nLCBzZWxlY3RGbik7XG4gICAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgc2VsZWN0Rm4pO1xuXG4gICAgICB0aGlzLnN0YWdlLmFkZChbcmluZywgc3ByaXRlLCBsYWJlbF0pO1xuICAgICAgdGhpcy5qYXJDb250YWluZXJzLnB1c2goeyBzb2x1dGVJZDogc29sLmlkLCBzcHJpdGUsIHJpbmcsIGxhYmVsIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gU2Nvb3AgZ3JhbSBidXR0b25zICgrNWcsICsxNWcsICszMGcpICsgUmluc2VcbiAgICBjb25zdCBzY29vcFZhbHVlcyA9IFs1LCAxNSwgMzBdO1xuICAgIHNjb29wVmFsdWVzLmZvckVhY2goKGdyYW1zLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0gODYgKyBpZHggKiA5MjtcbiAgICAgIGNvbnN0IGJ5ID0gNjAwO1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShieCwgYnksIDgyLCA0NiwgMHg0YjMwMWMpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGQ0YTQ1YSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGJ4LCBieSwgYCske2dyYW1zfWdgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjBjYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgYnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGJ0bi5zZXRGaWxsU3R5bGUoMHg2MzNmMjQpKTtcbiAgICAgIGJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGJ0bi5zZXRGaWxsU3R5bGUoMHg0YjMwMWMpKTtcbiAgICAgIGJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmRvU2Nvb3AoZ3JhbXMpKTtcbiAgICAgIHRoaXMuc3RhZ2UuYWRkKFtidG4sIHR4dF0pO1xuICAgIH0pO1xuXG4gICAgY29uc3Qgcmluc2VCdG4gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgzNjIsIDYwMCwgNzQsIDQ2LCAweDVjMjYyMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGU4OGE3ZClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3Qgcmluc2VUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMzYyLCA2MDAsICdSaW5zZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkY2Q2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcmluc2VCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gcmluc2VCdG4uc2V0RmlsbFN0eWxlKDB4NzgzMjJhKSk7XG4gICAgcmluc2VCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiByaW5zZUJ0bi5zZXRGaWxsU3R5bGUoMHg1YzI2MjApKTtcbiAgICByaW5zZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmRvUmluc2UoKSk7XG4gICAgdGhpcy5zdGFnZS5hZGQoW3JpbnNlQnRuLCByaW5zZVR4dF0pO1xuXG4gICAgY29uc3Qgc2Nvb3BIaW50ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDIxNiwgNjUwLCAnVGFwIGEgamFyLCB0aGVuIHNjb29wIHNvbHV0ZSBpbnRvIDEwMGcgSFx1MjA4Mk8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2M5YWY4NycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhZ2UuYWRkKHNjb29wSGludCk7XG5cbiAgICAvLyAtLS0gQ0VOVEVSIENPTFVNTjogR2xhc3MgQnJld2luZyBCZWFrZXIocykgLS0tXG4gICAgY29uc3QgY2VudGVyVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNjMxLCA0MTIsIHRoaXMuYmVha2Vycy5sZW5ndGggPiAxID8gJ0JyZXcgU3RhdGlvbnMgKFRhcCB0byBTd2l0Y2gpJyA6ICdCcmV3aW5nIEJlYWtlciAoMTAwZyBIXHUyMDgyTyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbFRpdGxlLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZTZiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhZ2UuYWRkKGNlbnRlclRpdGxlKTtcblxuICAgIHRoaXMuYmVha2VyTGlxdWlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YWdlLmFkZCh0aGlzLmJlYWtlckxpcXVpZEdmeCk7XG5cbiAgICBjb25zdCBiZWFrZXJYcyA9IHRoaXMuYmVha2Vycy5sZW5ndGggPiAxID8gWzUzMiwgNzMwXSA6IFs2MzFdO1xuICAgIGJlYWtlclhzLmZvckVhY2goKGJ4LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ5ID0gNTI4O1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGJ4LCBieSk7XG5cbiAgICAgIGNvbnN0IHNlbGVjdEJvcmRlciA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMTIsIHRoaXMuYmVha2Vycy5sZW5ndGggPiAxID8gMTg0IDogMjYwLCAyMjQsIDB4MzIxZjEzLCAwLjQ1KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCBpZHggPT09IDAgPyAweGZmZDI1YSA6IDB4NmI0YTJiKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBzZWxlY3RCb3JkZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmFjdGl2ZUJlYWtlcklkeCA9IGlkeDtcbiAgICAgICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNDUpO1xuICAgICAgICB0aGlzLnJlZnJlc2hCZWFrZXJTZWxlY3Rpb24oKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgLTE0LCAnYmVha2VyJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRTY2FsZSgwLjY0KTtcblxuICAgICAgY29uc3QgYXV0b0JhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTkwLCAnXHUyNjk5IEFVVE8tU1RJUicsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjYTNmNWIyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRoaXMuc2F2ZS51cGdyYWRlcy5hdXRvU3RpcnJlcik7XG5cbiAgICAgIGNvbnN0IHRlbXBSZWFkb3V0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgNzIsICcyNVx1MDBCMEMnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIxcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZjZTZiOCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgZ3JhbXNSZWFkb3V0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgOTUsICcwZyBkaXNzb2x2ZWQnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Q5YzI5YycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3RhdGVSZWFkb3V0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMTE1LCAnRU1QVFknLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzllYzVkNicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbXG4gICAgICAgIHNlbGVjdEJvcmRlcixcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBhdXRvQmFkZ2UsXG4gICAgICAgIHRlbXBSZWFkb3V0LFxuICAgICAgICBncmFtc1JlYWRvdXQsXG4gICAgICAgIHN0YXRlUmVhZG91dCxcbiAgICAgIF0pO1xuICAgICAgdGhpcy5zdGFnZS5hZGQoY29udGFpbmVyKTtcblxuICAgICAgdGhpcy5iZWFrZXJWaWV3cy5wdXNoKHtcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNlbGVjdEJvcmRlcixcbiAgICAgICAgdGVtcFJlYWRvdXQsXG4gICAgICAgIGdyYW1zUmVhZG91dCxcbiAgICAgICAgc3RhdGVSZWFkb3V0LFxuICAgICAgICBhdXRvQmFkZ2UsXG4gICAgICAgIGN4OiBieCxcbiAgICAgICAgY3k6IGJ5LFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZWVwIGxpcXVpZCwgYnViYmxlcywgc3RpcnJlciBwYWRkbGUsIGNyeXN0YWxzLCBhbmQgZmxhbWUgZWZmZWN0cyB2aXNpYmx5IGxheWVyZWQgb3ZlciB0aGUgZ2xhc3MgYmVha2VyXG4gICAgdGhpcy5zdGFnZS5icmluZ1RvVG9wKHRoaXMuYmVha2VyTGlxdWlkR2Z4KTtcblxuICAgIC8vIC0tLSBSSUdIVCBDT0xVTU46IFRoZXJtYWwsIFN0aXIgJiBTZXJ2ZSBDb250cm9scyAtLS1cbiAgICBjb25zdCByaWdodFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDEwNTQsIDQxMiwgJ1RoZXJtYWwgJiBTZXJ2aW5nIENvbnRyb2xzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxUaXRsZSwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNmY2U2YjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YWdlLmFkZChyaWdodFRpdGxlKTtcblxuICAgIGNvbnN0IG1ha2VIb2xkQnRuID0gKFxuICAgICAgeDogbnVtYmVyLFxuICAgICAgeTogbnVtYmVyLFxuICAgICAgdzogbnVtYmVyLFxuICAgICAgaDogbnVtYmVyLFxuICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgIHN1Yjogc3RyaW5nLFxuICAgICAgZmlsbDogbnVtYmVyLFxuICAgICAgc3Ryb2tlOiBudW1iZXIsXG4gICAgICBtb2RlOiAnaGVhdCcgfCAnc2xvd19jb29sJyB8ICdmYXN0X2Nvb2wnXG4gICAgKSA9PiB7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoeCwgeSwgdywgaCwgZmlsbClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIHN0cm9rZSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IHQxID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgeSAtIDksIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjZlNicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHQyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgeSArIDEyLCBzdWIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTVkNGJlJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBiZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0SG9sZFRoZXJtYWwobW9kZSk7XG4gICAgICAgIGNhZmVBdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfYnViYmxlJywgMC40NSk7XG4gICAgICAgIGhhcHRpY1RhcCg4KTtcbiAgICAgICAgLy8gQWxzbyBhcHBseSBhIHNtYWxsIGltbWVkaWF0ZSB0YXAgbnVkZ2Ugc28gc2luZ2xlIGNsaWNrcyBmZWVsIHJlc3BvbnNpdmUhXG4gICAgICAgIHRoaXMuYXBwbHlUaGVybWFsTnVkZ2UobW9kZSk7XG4gICAgICB9KTtcbiAgICAgIGJnLm9uKCdwb2ludGVydXAnLCAoKSA9PiB0aGlzLnNldEhvbGRUaGVybWFsKCdpZGxlJykpO1xuICAgICAgYmcub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZUhvbGRNb2RlID09PSBtb2RlKSB0aGlzLnNldEhvbGRUaGVybWFsKCdpZGxlJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3RhZ2UuYWRkKFtiZywgdDEsIHQyXSk7XG4gICAgfTtcblxuICAgIG1ha2VIb2xkQnRuKDk1NiwgNDY2LCAxNzgsIDU0LCAnXHVEODNEXHVERDI1IEhFQVQgXHUyNUIyJywgJ0hvbGQgdG8gd2FybSB1cCcsIDB4N2QzMjFjLCAweGZmOWI2YSwgJ2hlYXQnKTtcbiAgICBtYWtlSG9sZEJ0bigxMTUwLCA0NjYsIDE3OCwgNTQsICdcdTI3MjggU0xPVyBDT09MIFx1MjVCQycsICdTYWZlIGZvciBSb2NrIENhbmR5JywgMHgyNDRhNjMsIDB4N2JlMGZmLCAnc2xvd19jb29sJyk7XG4gICAgbWFrZUhvbGRCdG4oOTU2LCA1MzQsIDE3OCwgNTQsICdcdTI3NDQgRkFTVCBDT09MJywgJ1F1aWNrIGNoaWxsIChjcmFzaGVzISknLCAweDFkMzQ1YywgMHg4MGFhZmYsICdmYXN0X2Nvb2wnKTtcblxuICAgIC8vIFN0aXIgYnV0dG9uXG4gICAgY29uc3Qgc3RpckJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMTE1MCwgNTM0LCAxNzgsIDU0LCAweDRhMzgyMilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGU4YzI3YSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3Qgc3RpckJ0blR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMTUwLCA1MjUsICdcdTIxQkIgU1RJUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGRjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGlyQnRuU3ViVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAxMTUwLFxuICAgICAgICA1NDYsXG4gICAgICAgIHRoaXMuc2F2ZS51cGdyYWRlcy5hdXRvU3RpcnJlciA/ICdBdXRvLVN0aXJyZXIgQWN0aXZlJyA6ICdEaXNzb2x2ZSBmYXN0ZXInLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiB0aGlzLnNhdmUudXBncmFkZXMuYXV0b1N0aXJyZXIgPyAnIzlmZjVhYycgOiAnI2RlYzdhMCcsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHN0aXJCdG5CZy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBzdGlyQnRuQmcuc2V0RmlsbFN0eWxlKDB4NjE0OTJkKSk7XG4gICAgc3RpckJ0bkJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gc3RpckJ0bkJnLnNldEZpbGxTdHlsZSgweDRhMzgyMikpO1xuICAgIHN0aXJCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmRvU3RpcigpKTtcbiAgICB0aGlzLnN0YWdlLmFkZChbc3RpckJ0bkJnLCBzdGlyQnRuVHh0LCB0aGlzLnN0aXJCdG5TdWJUeHRdKTtcblxuICAgIC8vIFNlcnZlIENUQSBidXR0b25cbiAgICB0aGlzLnNlcnZlQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgxMDUzLCA2MjIsIDM3MiwgNjIsIDB4MmY3ZDRhKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4OWVmMGI1KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnNlcnZlQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDEwNTMsIDYyMiwgJ1x1MjYwNSBTRVJWRSBEUklOSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnNlcnZlQnRuQmcub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5zZXJ2ZUJ0bkJnLnNldFNjYWxlKDEuMDIpKTtcbiAgICB0aGlzLnNlcnZlQnRuQmcub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB0aGlzLnNlcnZlQnRuQmcuc2V0U2NhbGUoMSkpO1xuICAgIHRoaXMuc2VydmVCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmRvU2VydmUoKSk7XG4gICAgdGhpcy5zdGFnZS5hZGQoW3RoaXMuc2VydmVCdG5CZywgdGhpcy5zZXJ2ZUJ0blR4dF0pO1xuXG4gICAgdGhpcy5yZWZyZXNoSmFyU2VsZWN0aW9uKCk7XG4gICAgdGhpcy5yZWZyZXNoQmVha2VyU2VsZWN0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR3VpZGVNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmd1aWRlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgwKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMjYwMCwgMTYwMCwgMHgwZjA4MDUsIDAuNzIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNjIwLCAzNjAsIDB4MjQxNjBlLCAwLjk4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZDRhNDVhKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNDIsICdCcmV3aW5nICYgU29sdWJpbGl0eSBDdXJ2ZSBHdWlkZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlNmI4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAtMTIsXG4gICAgICAgIFtcbiAgICAgICAgICAnXHUyMDIyIFVOU0FUVVJBVEVEIChCZWxvdyB0aGUgQ3VydmUpOiBTY29vcCBzb2x1dGUgYmVsb3cgdGhlIGdsb3dpbmcgbGluZScsXG4gICAgICAgICAgJyAgZm9yIHNtb290aCwgY2xlYXIgaG90IG9yIGljZWQgdG9uaWNzLicsXG4gICAgICAgICAgJycsXG4gICAgICAgICAgJ1x1MjAyMiBTQVRVUkFURUQgKE9uIHRoZSBDdXJ2ZSk6IERpc3NvbHZlIHJpZ2h0IHVwIHRvIHRoZSBsaW5lIHNvIGdlbnRsZScsXG4gICAgICAgICAgJyAgZXF1aWxpYnJpdW0gY3J5c3RhbHMgZm9ybS4gSGl0dGluZyBlcXVpbGlicml1bSBjaGltZXMgJiBnbG93cyEnLFxuICAgICAgICAgICcnLFxuICAgICAgICAgICdcdTIwMjIgU1VQRVJTQVRVUkFURUQgKEFib3ZlIHRoZSBDdXJ2ZSBcdTIwMTQgUm9jayBDYW5keSEpOicsXG4gICAgICAgICAgJyAgMSkgSGVhdCB3YXRlciBob3QgKDc1XHUyMDEzOTVcdTAwQjBDKSBhbmQgZGlzc29sdmUgYSBsYXJnZSBsb2FkIGNvbXBsZXRlbHkuJyxcbiAgICAgICAgICAnICAyKSBVc2UgU0xPVyBDT09MIChuZXZlciBGYXN0IENvb2whKSB0byBnbGlkZSBhYm92ZSB0aGUgY3VydmUuJyxcbiAgICAgICAgICAnICAzKSBEb25cXCd0IGFkZCBleHRyYSBjcnlzdGFscyBvciBzdGlyIGhhcmQgb25jZSBzdXBlcnNhdHVyYXRlZCwgb3IgaXQgY3Jhc2hlcyEnLFxuICAgICAgICAgICcnLFxuICAgICAgICAgICdcdTIwMjIgVklQIENSSVRJQ1M6IEhpZ2ggdGlwcyEgSWYgcGF0aWVuY2UgcnVucyBvdXQsIHRoZXkgbGVhdmUgYSBzdGlja3kgc3BpbGwuJyxcbiAgICAgICAgXS5qb2luKCdcXG4nKSxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlYmQ0YjAnLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDE0MCwgMTYwLCA0MCwgMHhkOThhMmIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZmUwOTYpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IGNsb3NlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDE0MCwgJ0dvdCBJdCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbFRpdGxlLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnIzIyMTIwNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY2xvc2VCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgICB0aGlzLnRvZ2dsZUd1aWRlKGZhbHNlKTtcbiAgICB9KTtcbiAgICBiYWNrZHJvcC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZUd1aWRlKGZhbHNlKSk7XG5cbiAgICB0aGlzLmd1aWRlQ29udGFpbmVyLmFkZChbYmFja2Ryb3AsIGNhcmQsIHRpdGxlLCBib2R5LCBjbG9zZUJ0biwgY2xvc2VUeHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlR3VpZGUoc2hvdzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVWaXNpYmxlID0gc2hvdztcbiAgICB0aGlzLmd1aWRlQ29udGFpbmVyLnNldFZpc2libGUoc2hvdyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKCFrYikgcmV0dXJuO1xuICAgIGtiLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTb2x1dGUgPSAnc3Vjcm9zZSc7XG4gICAgICB0aGlzLnJlZnJlc2hKYXJTZWxlY3Rpb24oKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNlbGVjdGVkU29sdXRlID0gJ2tubzMnO1xuICAgICAgdGhpcy5yZWZyZXNoSmFyU2VsZWN0aW9uKCk7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNlbGVjdGVkU29sdXRlID0gJ25hY2wnO1xuICAgICAgdGhpcy5yZWZyZXNoSmFyU2VsZWN0aW9uKCk7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tUScsICgpID0+IHRoaXMuZG9TY29vcCg1KSk7XG4gICAga2Iub24oJ2tleWRvd24tVycsICgpID0+IHRoaXMuZG9TY29vcCgxNSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUUnLCAoKSA9PiB0aGlzLmRvU2Nvb3AoMzApKTtcbiAgICBrYi5vbigna2V5ZG93bi1SJywgKCkgPT4gdGhpcy5kb1JpbnNlKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVMnLCAoKSA9PiB0aGlzLmRvU3RpcigpKTtcbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuZG9TdGlyKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5kb1NlcnZlKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVVQJywgKCkgPT4gdGhpcy5zZXRIb2xkVGhlcm1hbCgnaGVhdCcpKTtcbiAgICBrYi5vbigna2V5dXAtVVAnLCAoKSA9PiB0aGlzLnNldEhvbGRUaGVybWFsKCdpZGxlJykpO1xuICAgIGtiLm9uKCdrZXlkb3duLURPV04nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+XG4gICAgICB0aGlzLnNldEhvbGRUaGVybWFsKGV2LnNoaWZ0S2V5ID8gJ2Zhc3RfY29vbCcgOiAnc2xvd19jb29sJylcbiAgICApO1xuICAgIGtiLm9uKCdrZXl1cC1ET1dOJywgKCkgPT4gdGhpcy5zZXRIb2xkVGhlcm1hbCgnaWRsZScpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlQmVha2VyKCk6IEJlYWtlclN0YXRlIHtcbiAgICByZXR1cm4gdGhpcy5iZWFrZXJzW3RoaXMuYWN0aXZlQmVha2VySWR4XSB8fCB0aGlzLmJlYWtlcnNbMF07XG4gIH1cblxuICBwcml2YXRlIHNldEhvbGRUaGVybWFsKG1vZGU6ICdpZGxlJyB8ICdoZWF0JyB8ICdzbG93X2Nvb2wnIHwgJ2Zhc3RfY29vbCcpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUhvbGRNb2RlID0gbW9kZTtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRBY3RpdmVCZWFrZXIoKTtcbiAgICBiLnRoZXJtYWxNb2RlID0gbW9kZTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlUaGVybWFsTnVkZ2UobW9kZTogJ2hlYXQnIHwgJ3Nsb3dfY29vbCcgfCAnZmFzdF9jb29sJyk6IHZvaWQge1xuICAgIGNvbnN0IGIgPSB0aGlzLmdldEFjdGl2ZUJlYWtlcigpO1xuICAgIGlmIChtb2RlID09PSAnaGVhdCcpIHtcbiAgICAgIGIudGVtcEMgPSBNYXRoLm1pbihHUkFQSF9NQVhfVEVNUCwgYi50ZW1wQyArIDIuNSk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnc2xvd19jb29sJykge1xuICAgICAgYi50ZW1wQyA9IE1hdGgubWF4KDAsIGIudGVtcEMgLSAyLjApO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2Zhc3RfY29vbCcpIHtcbiAgICAgIGIudGVtcEMgPSBNYXRoLm1heCgwLCBiLnRlbXBDIC0gNC4wKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRvU2Nvb3AoZ3JhbXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmd1aWRlVmlzaWJsZSkgcmV0dXJuO1xuICAgIGNvbnN0IGIgPSB0aGlzLmdldEFjdGl2ZUJlYWtlcigpO1xuICAgIGNvbnN0IHJlcyA9IHNjb29wU29sdXRlKGIsIHRoaXMuc2VsZWN0ZWRTb2x1dGUsIGdyYW1zKTtcbiAgICBoYXB0aWNUYXAoMTApO1xuXG4gICAgaWYgKHJlcy5jcmFzaGVkKSB7XG4gICAgICBjYWZlQXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X2NyYXNoJywgMC43KTtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdCg2MzEsIDQ2MCwgJ1NlZWRlZCBDcnlzdGFsIENyYXNoIScsICcjZmY4YzdhJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNhZmVBdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfc2Nvb3AnLCAwLjYpO1xuICAgICAgY29uc3QgY29sID0gU09MVVRFU1t0aGlzLnNlbGVjdGVkU29sdXRlXS5jb2xvckhleDtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdChcbiAgICAgICAgdGhpcy5iZWFrZXJWaWV3c1t0aGlzLmFjdGl2ZUJlYWtlcklkeF0uY3gsXG4gICAgICAgIDQ0NixcbiAgICAgICAgYCske2dyYW1zfWcgJHtTT0xVVEVTW3RoaXMuc2VsZWN0ZWRTb2x1dGVdLnNob3J0TmFtZX1gLFxuICAgICAgICBjb2xcbiAgICAgICk7XG4gICAgICB0aGlzLmVtaXRCZWFrZXJTcGFya2xlcyh0aGlzLmFjdGl2ZUJlYWtlcklkeCwgU09MVVRFU1t0aGlzLnNlbGVjdGVkU29sdXRlXS5jb2xvckludCwgOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb1JpbnNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmd1aWRlVmlzaWJsZSkgcmV0dXJuO1xuICAgIGNvbnN0IGIgPSB0aGlzLmdldEFjdGl2ZUJlYWtlcigpO1xuICAgIHJlc2V0QmVha2VyKGIpO1xuICAgIGNhZmVBdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfcmluc2UnLCAwLjU1KTtcbiAgICBoYXB0aWNUYXAoOCk7XG4gICAgdGhpcy5zcGF3blRvYXN0KHRoaXMuYmVha2VyVmlld3NbdGhpcy5hY3RpdmVCZWFrZXJJZHhdLmN4LCA0NDYsICdCZWFrZXIgUmluc2VkJywgJyNhOGQ4ZmYnKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9TdGlyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmd1aWRlVmlzaWJsZSkgcmV0dXJuO1xuICAgIGNvbnN0IGIgPSB0aGlzLmdldEFjdGl2ZUJlYWtlcigpO1xuICAgIGNvbnN0IHJlcyA9IHRyaWdnZXJNYW51YWxTdGlyKGIpO1xuICAgIGlmIChyZXMuY3Jhc2hlZCkge1xuICAgICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9jcmFzaCcsIDAuNyk7XG4gICAgICB0aGlzLnNwYXduVG9hc3QodGhpcy5iZWFrZXJWaWV3c1t0aGlzLmFjdGl2ZUJlYWtlcklkeF0uY3gsIDQ0NiwgJ1N0aXJyZWQgdG9vIGhhcmQgXHUyMDE0IENyYXNoZWQhJywgJyNmZjhjN2EnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9zdGlyJywgMC41NSk7XG4gICAgICBoYXB0aWNUYXAoOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb1NlcnZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmd1aWRlVmlzaWJsZSkgcmV0dXJuO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3RoaXMuc2VsZWN0ZWRTbG90SWR4XTtcbiAgICBpZiAoIXNsb3QgfHwgIXNsb3Qub2NjdXBpZWQgfHwgIXNsb3Qub3JkZXIpIHtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdCgxMDUzLCA1NzUsICdTZWxlY3QgYSB3YWl0aW5nIGN1c3RvbWVyIGZpcnN0IScsICcjZmZkMjdhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgYiA9IHRoaXMuZ2V0QWN0aXZlQmVha2VyKCk7XG4gICAgY29uc3QgZXZhbFJlcyA9IGV2YWx1YXRlT3JkZXIoYiwgc2xvdC5vcmRlciwgc2xvdC5pc1ZpcCwgdGhpcy5zYXZlLnVwZ3JhZGVzKTtcblxuICAgIGlmICghZXZhbFJlcy5hY2NlcHRlZCkge1xuICAgICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLnNwYXduVG9hc3QoNjQwLCAzNTUsIGV2YWxSZXMuZmVlZGJhY2ssICcjZmY5YTg1Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU3VjY2VzcyFcbiAgICBjYWZlQXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X3NlcnZlX2dvb2QnLCAwLjcpO1xuICAgIGhhcHRpY1RhcCgyMCk7XG5cbiAgICAvLyBTbGlnaHQgdGlwIHBlbmFsdHkgaWYgYW55IHN0aWNreSBzcGlsbCBpcyBzaXR0aW5nIHVuY2xlYW5lZCBvbiB0aGUgY291bnRlclxuICAgIGNvbnN0IHNwaWxscyA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLmhhc1NwaWxsKS5sZW5ndGg7XG4gICAgY29uc3QgZmluYWxQYXkgPSBNYXRoLm1heCg1LCBldmFsUmVzLnBheW91dCAtIHNwaWxscyAqIDQpO1xuXG4gICAgdGhpcy5vcmRlcnNTZXJ2ZWQgKz0gMTtcbiAgICBpZiAoc2xvdC5pc1ZpcCkgdGhpcy52aXBzU2VydmVkICs9IDE7XG4gICAgdGhpcy5zaGlmdENvaW5zRWFybmVkICs9IGZpbmFsUGF5O1xuICAgIHRoaXMuc2F2ZS5jb2lucyArPSBmaW5hbFBheTtcbiAgICB0aGlzLnNhdmUuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTY29yZSwgdGhpcy5zYXZlLmNvaW5zKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcblxuICAgIGNvbnN0IHZpZXcgPSB0aGlzLnNlYXRWaWV3c1tzbG90LnNsb3RJbmRleF07XG4gICAgdGhpcy5zcGF3blRvYXN0KFxuICAgICAgdmlldy5jb250YWluZXIueCxcbiAgICAgIHZpZXcuY29udGFpbmVyLnkgLSAyNTAsXG4gICAgICBgJHtldmFsUmVzLmZlZWRiYWNrfSArJHtmaW5hbFBheX0gXHVEODNFXHVERTk5YCxcbiAgICAgIGV2YWxSZXMuZ3JhZGUgPT09ICdwZXJmZWN0JyA/ICcjZmZlMDY2JyA6ICcjYThmNWI0J1xuICAgICk7XG5cbiAgICAvLyBDbGVhciBjdXN0b21lciAmIHJlc2V0IGJlYWtlclxuICAgIHNsb3Qub2NjdXBpZWQgPSBmYWxzZTtcbiAgICBzbG90Lm9yZGVyID0gbnVsbDtcbiAgICByZXNldEJlYWtlcihiKTtcbiAgICB0aGlzLnNwYXduQ29vbGRvd24gPSBNYXRoLm1pbih0aGlzLnNwYXduQ29vbGRvd24sIDEuOCk7XG5cbiAgICAvLyBBdXRvLXNlbGVjdCBuZXh0IHdhaXRpbmcgY3VzdG9tZXJcbiAgICBjb25zdCBuZXh0SWR4ID0gdGhpcy5zbG90cy5maW5kSW5kZXgoKHMpID0+IHMub2NjdXBpZWQpO1xuICAgIGlmIChuZXh0SWR4ID49IDApIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTbG90SWR4ID0gbmV4dElkeDtcbiAgICAgIHRoaXMuc3luY1NlbGVjdGVkU29sdXRlVG9DdXN0b21lcihuZXh0SWR4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uQ2xpY2tTZWF0KGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ3VpZGVWaXNpYmxlKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbaWR4XTtcbiAgICBpZiAoc2xvdC5oYXNTcGlsbCkge1xuICAgICAgdGhpcy5zY3J1YlNwaWxsKGlkeCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICghc2xvdC5vY2N1cGllZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zZWxlY3RlZFNsb3RJZHggPSBpZHg7XG4gICAgdGhpcy5zeW5jU2VsZWN0ZWRTb2x1dGVUb0N1c3RvbWVyKGlkeCk7XG4gICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNDUpO1xuICAgIGhhcHRpY1RhcCg4KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1NlbGVjdGVkU29sdXRlVG9DdXN0b21lcihpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW2lkeF07XG4gICAgaWYgKHNsb3Q/Lm9jY3VwaWVkICYmIHNsb3Qub3JkZXIpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTb2x1dGUgPSBzbG90Lm9yZGVyLnNvbHV0ZUlkO1xuICAgICAgdGhpcy5yZWZyZXNoSmFyU2VsZWN0aW9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzY3J1YlNwaWxsKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbaWR4XTtcbiAgICBpZiAoIXNsb3QuaGFzU3BpbGwpIHJldHVybjtcblxuICAgIGNhZmVBdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfc2NydWInLCAwLjYpO1xuICAgIGhhcHRpY1RhcCgxMCk7XG5cbiAgICBjb25zdCBzdGVwID0gdGhpcy5zYXZlLnVwZ3JhZGVzLnBvbGlzaENsb3RoID8gMyA6IDE7XG4gICAgc2xvdC5zcGlsbFNjcnVic0xlZnQgPSBNYXRoLm1heCgwLCBzbG90LnNwaWxsU2NydWJzTGVmdCAtIHN0ZXApO1xuXG4gICAgY29uc3QgdmlldyA9IHRoaXMuc2VhdFZpZXdzW2lkeF07XG4gICAgaWYgKHNsb3Quc3BpbGxTY3J1YnNMZWZ0IDw9IDApIHtcbiAgICAgIHNsb3QuaGFzU3BpbGwgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3BpbGxzQ2xlYW5lZCArPSAxO1xuICAgICAgdGhpcy5zcGF3blRvYXN0KHZpZXcuY29udGFpbmVyLngsIHZpZXcuY29udGFpbmVyLnkgLSA5NSwgJ0NvdW50ZXIgU3BhcmtsaW5nIENsZWFuIScsICcjOWVmNWI4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHZpZXcuc3BpbGxTcHJpdGUsXG4gICAgICAgIHNjYWxlWDogMC41OCxcbiAgICAgICAgc2NhbGVZOiAwLjc0LFxuICAgICAgICBkdXJhdGlvbjogODAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3VzdG9tZXJJblNsb3QoaWR4OiBudW1iZXIsIGZvcmNlVmlwPzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW2lkeF07XG4gICAgaWYgKHNsb3Qub2NjdXBpZWQgfHwgc2xvdC5oYXNTcGlsbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdmlwQ2hhbmNlID0gTWF0aC5taW4oMC41NSwgMC4yOCArICh0aGlzLnNhdmUuc2hpZnQgLSAxKSAqIDAuMDgpO1xuICAgIGNvbnN0IGlzVmlwID0gZm9yY2VWaXAgIT09IHVuZGVmaW5lZCA/IGZvcmNlVmlwIDogTWF0aC5yYW5kb20oKSA8IHZpcENoYW5jZTtcbiAgICBjb25zdCBleGNsdWRlRnJhbWVzID0gdGhpcy5zbG90cy5maWx0ZXIoKHMpID0+IHMub2NjdXBpZWQpLm1hcCgocykgPT4gcy5wb3J0cmFpdEZyYW1lKTtcbiAgICBjb25zdCBleGNsdWRlTmFtZXMgPSB0aGlzLnNsb3RzLmZpbHRlcigocykgPT4gcy5vY2N1cGllZCkubWFwKChzKSA9PiBzLmN1c3RvbWVyTmFtZSk7XG4gICAgY29uc3QgZ2VuID0gZ2VuZXJhdGVDdXN0b21lck9yZGVyKHRoaXMuc2F2ZS5zaGlmdCwgaXNWaXAsIGV4Y2x1ZGVGcmFtZXMsIGV4Y2x1ZGVOYW1lcyk7XG5cbiAgICBzbG90Lm9jY3VwaWVkID0gdHJ1ZTtcbiAgICBzbG90LmlzVmlwID0gaXNWaXA7XG4gICAgc2xvdC5wb3J0cmFpdEZyYW1lID0gZ2VuLnBvcnRyYWl0RnJhbWU7XG4gICAgc2xvdC5jdXN0b21lck5hbWUgPSBnZW4uY3VzdG9tZXJOYW1lO1xuICAgIHNsb3Qub3JkZXIgPSBnZW4ub3JkZXI7XG4gICAgc2xvdC5wYXRpZW5jZSA9IDE7XG4gICAgc2xvdC5tYXhQYXRpZW5jZVNlYyA9IGdlbi5tYXhQYXRpZW5jZVNlYztcbiAgICBzbG90LmFycml2YWxBbmltID0gMDtcbiAgICBzbG90Lm1vb2QgPSAnd2FpdGluZyc7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hKYXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBqYyBvZiB0aGlzLmphckNvbnRhaW5lcnMpIHtcbiAgICAgIGNvbnN0IHNlbCA9IGpjLnNvbHV0ZUlkID09PSB0aGlzLnNlbGVjdGVkU29sdXRlO1xuICAgICAgamMucmluZy5zZXRGaWxsU3R5bGUoc2VsID8gMHg1NDM1MWUgOiAweDMyMWYxMywgMC45NCk7XG4gICAgICBqYy5yaW5nLnNldFN0cm9rZVN0eWxlKHNlbCA/IDMgOiAxLjUsIHNlbCA/IDB4ZmZlNDk0IDogU09MVVRFU1tqYy5zb2x1dGVJZF0uY29sb3JJbnQpO1xuICAgICAgamMuc3ByaXRlLnNldFNjYWxlKHNlbCA/IDAuMzkgOiAwLjM0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hCZWFrZXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5iZWFrZXJWaWV3cy5mb3JFYWNoKChidiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBhY3RpdmUgPSBpZHggPT09IHRoaXMuYWN0aXZlQmVha2VySWR4O1xuICAgICAgYnYuc2VsZWN0Qm9yZGVyLnNldFN0cm9rZVN0eWxlKGFjdGl2ZSA/IDMgOiAxLjUsIGFjdGl2ZSA/IDB4ZmZkODZiIDogMHg2YjRhMmIpO1xuICAgICAgYnYuc2VsZWN0Qm9yZGVyLnNldEZpbGxTdHlsZShhY3RpdmUgPyAweDNiMjUxNiA6IDB4MmIxYTEwLCAwLjU1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEJlYWtlclNwYXJrbGVzKGJlYWtlcklkeDogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYnYgPSB0aGlzLmJlYWtlclZpZXdzW2JlYWtlcklkeF07XG4gICAgaWYgKCFidikgcmV0dXJuO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGJ2LmN4ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yNiwgMjYpLFxuICAgICAgICB5OiBidi5jeSAtIDI2ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yNCwgMTgpLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xOCwgMTgpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC00NSwgLTE4KSxcbiAgICAgICAgcjogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIsIDQuNSksXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNDUsIDAuODUpLFxuICAgICAgICBiZWFrZXJJZHgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduVG9hc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMWQxMDA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YWdlLmFkZCh0eHQpO1xuICAgIHRoaXMudG9hc3RzLnB1c2goe1xuICAgICAgdGV4dDogdHh0LFxuICAgICAgdnk6IC0zNixcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAxLjQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFNoaWZ0VGltZUxlZnQoc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdFRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gIH1cblxuICBwdWJsaWMgc2ltU3RlcChzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDMwO1xuICAgIGxldCByZW0gPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtID4gMCkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW0pO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICByZW0gLT0gZHQ7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ3VpZGVWaXNpYmxlIHx8IHRoaXMuc2hpZnRFbmRpbmcpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltQ2xvY2sgKz0gZHQ7XG5cbiAgICAvLyBTaGlmdCB0aW1lclxuICAgIHRoaXMuc2hpZnRUaW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZnRUaW1lTGVmdCAtIGR0KTtcbiAgICBpZiAodGhpcy5zaGlmdFRpbWVMZWZ0IDw9IDAgJiYgIXRoaXMuc2hpZnRFbmRpbmcpIHtcbiAgICAgIHRoaXMuZmluaXNoU2hpZnQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTdGVwIGVhY2ggYmVha2VyJ3MgY2hlbWlzdHJ5IHNpbXVsYXRpb25cbiAgICB0aGlzLmJlYWtlcnMuZm9yRWFjaCgoYiwgaWR4KSA9PiB7XG4gICAgICAvLyBPbmx5IGFjdGl2ZSBiZWFrZXIgcmVjZWl2ZXMgbGl2ZSBwb2ludGVyIGhvbGQgdGhlcm1hbCBtb2RlXG4gICAgICBpZiAoaWR4ICE9PSB0aGlzLmFjdGl2ZUJlYWtlcklkeCkge1xuICAgICAgICBiLnRoZXJtYWxNb2RlID0gJ2lkbGUnO1xuICAgICAgfVxuICAgICAgc3RlcEJlYWtlcihiLCBkdCwgdGhpcy5zYXZlLnVwZ3JhZGVzKTtcblxuICAgICAgaWYgKGIuanVzdEhpdEVxdWlsaWJyaXVtKSB7XG4gICAgICAgIGNhZmVBdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfZXF1aWxpYnJpdW0nLCAwLjU4KTtcbiAgICAgICAgaGFwdGljVGFwKDE0KTtcbiAgICAgICAgY29uc3QgbGFiZWwgPVxuICAgICAgICAgIGIuc3RhdGUgPT09ICdzdXBlcnNhdHVyYXRlZCdcbiAgICAgICAgICAgID8gJ1x1MjcyNiBTdXBlcnNhdHVyYXRlZCBSb2NrIENhbmR5ISdcbiAgICAgICAgICAgIDogJ1x1MjYwNSBFcXVpbGlicml1bSBSZWFjaGVkISc7XG4gICAgICAgIHRoaXMuc3Bhd25Ub2FzdChcbiAgICAgICAgICB0aGlzLmJlYWtlclZpZXdzW2lkeF0uY3gsXG4gICAgICAgICAgNDQ2LFxuICAgICAgICAgIGxhYmVsLFxuICAgICAgICAgIGIuc3RhdGUgPT09ICdzdXBlcnNhdHVyYXRlZCcgPyAnI2ZmOWVlOCcgOiAnI2ZmZTA2NidcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5lbWl0QmVha2VyU3BhcmtsZXMoXG4gICAgICAgICAgaWR4LFxuICAgICAgICAgIGIuc3RhdGUgPT09ICdzdXBlcnNhdHVyYXRlZCcgPyAweGZmOWVlOCA6IDB4ZmZlMDY2LFxuICAgICAgICAgIDEyXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICBpZiAoYi5qdXN0Q3Jhc2hlZCkge1xuICAgICAgICBjYWZlQXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X2NyYXNoJywgMC42NSk7XG4gICAgICAgIHRoaXMuc3Bhd25Ub2FzdChcbiAgICAgICAgICB0aGlzLmJlYWtlclZpZXdzW2lkeF0uY3gsXG4gICAgICAgICAgNDQ2LFxuICAgICAgICAgICdGYXN0IENvb2wgQ3Jhc2hlZCBDcnlzdGFscyEnLFxuICAgICAgICAgICcjZmY4YTc1J1xuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICAvLyBBbWJpZW50IGhlYXRpbmcvY29vbGluZy9zdXBlcnNhdHVyYXRlZCBwYXJ0aWNsZXNcbiAgICAgIGlmIChiLnRoZXJtYWxNb2RlID09PSAnaGVhdCcgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMTQpIHtcbiAgICAgICAgdGhpcy5lbWl0QmVha2VyU3BhcmtsZXMoaWR4LCAweGZmZDlhMywgMSk7XG4gICAgICB9IGVsc2UgaWYgKGIuc3RhdGUgPT09ICdzdXBlcnNhdHVyYXRlZCcgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogOCkge1xuICAgICAgICB0aGlzLmVtaXRCZWFrZXJTcGFya2xlcyhpZHgsIDB4ZmZiM2YwLCAxKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEN1c3RvbWVyIHNwYXduaW5nICYgcGF0aWVuY2UgY291bnRkb3duXG4gICAgY29uc3Qgb2NjdXBpZWRDb3VudCA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLm9jY3VwaWVkKS5sZW5ndGg7XG4gICAgdGhpcy5zcGF3bkNvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLnNwYXduQ29vbGRvd24gPD0gMCAmJiBvY2N1cGllZENvdW50IDwgMykge1xuICAgICAgY29uc3Qgb3BlbklkeCA9IHRoaXMuc2xvdHMuZmluZEluZGV4KChzKSA9PiAhcy5vY2N1cGllZCAmJiAhcy5oYXNTcGlsbCk7XG4gICAgICBpZiAob3BlbklkeCA+PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DdXN0b21lckluU2xvdChvcGVuSWR4KTtcbiAgICAgICAgaWYgKG9jY3VwaWVkQ291bnQgPT09IDApIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkU2xvdElkeCA9IG9wZW5JZHg7XG4gICAgICAgICAgdGhpcy5zeW5jU2VsZWN0ZWRTb2x1dGVUb0N1c3RvbWVyKG9wZW5JZHgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3Bhd25Db29sZG93biA9IE1hdGgubWF4KDQuNSwgOS41IC0gdGhpcy5zYXZlLnNoaWZ0ICogMC44KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3Bhd25Db29sZG93biA9IDIuMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zbG90cykge1xuICAgICAgaWYgKCFzbG90Lm9jY3VwaWVkKSBjb250aW51ZTtcbiAgICAgIHNsb3QuYXJyaXZhbEFuaW0gPSBNYXRoLm1pbigxLCBzbG90LmFycml2YWxBbmltICsgZHQgKiAzLjUpO1xuICAgICAgc2xvdC5wYXRpZW5jZSAtPSBkdCAvIHNsb3QubWF4UGF0aWVuY2VTZWM7XG5cbiAgICAgIGlmIChzbG90LnBhdGllbmNlIDw9IDApIHtcbiAgICAgICAgLy8gT3JkZXIgY2FuY2VsbGVkISBWSVAgb3IgZnJ1c3RyYXRlZCBjdXN0b21lciBzdG9ybXMgb3V0IGxlYXZpbmcgYSBzdGlja3kgc3BpbGwhXG4gICAgICAgIHNsb3Qub2NjdXBpZWQgPSBmYWxzZTtcbiAgICAgICAgc2xvdC5vcmRlciA9IG51bGw7XG4gICAgICAgIHNsb3QuaGFzU3BpbGwgPSB0cnVlO1xuICAgICAgICBzbG90LnNwaWxsU2NydWJzTGVmdCA9IDM7XG4gICAgICAgIHRoaXMuc3BpbGxzQ3JlYXRlZCArPSAxO1xuICAgICAgICBjYWZlQXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X3NwaWxsJywgMC42NSk7XG4gICAgICAgIGhhcHRpY1RhcCgyNCk7XG5cbiAgICAgICAgY29uc3QgdmlldyA9IHRoaXMuc2VhdFZpZXdzW3Nsb3Quc2xvdEluZGV4XTtcbiAgICAgICAgdGhpcy5zcGF3blRvYXN0KFxuICAgICAgICAgIHZpZXcuY29udGFpbmVyLngsXG4gICAgICAgICAgdmlldy5jb250YWluZXIueSAtIDE3MCxcbiAgICAgICAgICBzbG90LmlzVmlwID8gJ1ZJUCBTdG9ybWVkIE91dCEgU3RpY2t5IFNwaWxsIScgOiAnT3JkZXIgQ2FuY2VsbGVkISBTdGlja3kgU3BpbGwhJyxcbiAgICAgICAgICAnI2ZmODU3MCdcbiAgICAgICAgKTtcblxuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFNsb3RJZHggPT09IHNsb3Quc2xvdEluZGV4KSB7XG4gICAgICAgICAgY29uc3QgbmV4dElkeCA9IHRoaXMuc2xvdHMuZmluZEluZGV4KChzKSA9PiBzLm9jY3VwaWVkKTtcbiAgICAgICAgICBpZiAobmV4dElkeCA+PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkU2xvdElkeCA9IG5leHRJZHg7XG4gICAgICAgICAgICB0aGlzLnN5bmNTZWxlY3RlZFNvbHV0ZVRvQ3VzdG9tZXIobmV4dElkeCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIHRvYXN0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnRvYXN0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdCA9IHRoaXMudG9hc3RzW2ldO1xuICAgICAgdC5saWZlICs9IGR0O1xuICAgICAgdC50ZXh0LnkgKz0gdC52eSAqIGR0O1xuICAgICAgdC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSB0LmxpZmUgLyB0Lm1heExpZmUpKTtcbiAgICAgIGlmICh0LmxpZmUgPj0gdC5tYXhMaWZlKSB7XG4gICAgICAgIHQudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMudG9hc3RzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIC8vIDEuIFVwZGF0ZSBUb3AgSFVEXG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IodGhpcy5zaGlmdFRpbWVMZWZ0IC8gNjApO1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLmZsb29yKHRoaXMuc2hpZnRUaW1lTGVmdCAlIDYwKTtcbiAgICB0aGlzLnRpbWVyVHh0LnNldFRleHQoXG4gICAgICBgXHUyM0YxICR7U3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHNlY3MpLnBhZFN0YXJ0KDIsICcwJyl9YFxuICAgICk7XG4gICAgdGhpcy50aW1lclR4dC5zZXRDb2xvcih0aGlzLnNoaWZ0VGltZUxlZnQgPD0gMTUgPyAnI2ZmOGI3OCcgOiAnIzhjZTZmZicpO1xuICAgIHRoaXMuY29pbnNUeHQuc2V0VGV4dChgXHVEODNFXHVERTk5ICR7dGhpcy5zYXZlLmNvaW5zfWApO1xuICAgIHRoaXMuc2VydmVkVHh0LnNldFRleHQoYFNlcnZlZDogJHt0aGlzLm9yZGVyc1NlcnZlZH1gKTtcblxuICAgIC8vIDIuIFVwZGF0ZSBDdXN0b21lciBTZWF0c1xuICAgIHRoaXMuc2xvdHMuZm9yRWFjaCgoc2xvdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB2ID0gdGhpcy5zZWF0Vmlld3NbaWR4XTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gaWR4ID09PSB0aGlzLnNlbGVjdGVkU2xvdElkeCAmJiBzbG90Lm9jY3VwaWVkO1xuXG4gICAgICBpZiAoc2xvdC5oYXNTcGlsbCkge1xuICAgICAgICB2LnBvcnRyYWl0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2LmNhcmRCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdi52aXBCYWRnZUJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2LnZpcEJhZGdlVHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2Lm5hbWVUeHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYuc29sdXRlRG90LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2LnNvbHV0ZVR4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdi5zdGF0ZUJhZGdlQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYuc3RhdGVCYWRnZVR4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdi50ZW1wVHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2LnBhdGllbmNlQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYucGF0aWVuY2VGaWxsLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICAgIHYuc3BpbGxTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdi5zcGlsbExhYmVsQmcuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdi5zcGlsbExhYmVsVHh0XG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgICAuc2V0VGV4dChgU0NSVUIgU1BJTEwgKCR7c2xvdC5zcGlsbFNjcnVic0xlZnR9KWApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHYuc3BpbGxTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB2LnNwaWxsTGFiZWxCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHYuc3BpbGxMYWJlbFR4dC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgaWYgKCFzbG90Lm9jY3VwaWVkIHx8ICFzbG90Lm9yZGVyKSB7XG4gICAgICAgIHYucG9ydHJhaXQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYuY2FyZEJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2LnZpcEJhZGdlQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYudmlwQmFkZ2VUeHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYubmFtZVR4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdi5zb2x1dGVEb3Quc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYuc29sdXRlVHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2LnN0YXRlQmFkZ2VCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdi5zdGF0ZUJhZGdlVHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB2LnRlbXBUeHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYucGF0aWVuY2VCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdi5wYXRpZW5jZUZpbGwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc29sID0gU09MVVRFU1tzbG90Lm9yZGVyLnNvbHV0ZUlkXTtcbiAgICAgIHYucG9ydHJhaXQuc2V0VmlzaWJsZSh0cnVlKS5zZXRGcmFtZShzbG90LnBvcnRyYWl0RnJhbWUpO1xuICAgICAgdi5wb3J0cmFpdC5zZXRZKDEyICsgKDEgLSBzbG90LmFycml2YWxBbmltKSAqIDQwKTtcbiAgICAgIHYucG9ydHJhaXQuc2V0QWxwaGEoc2xvdC5hcnJpdmFsQW5pbSk7XG5cbiAgICAgIHYuY2FyZEJnLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB2LmNhcmRCZy5zZXRTdHJva2VTdHlsZShzZWxlY3RlZCA/IDMuNSA6IDIsIHNlbGVjdGVkID8gMHhmZmU0ODQgOiBzbG90LmlzVmlwID8gMHhkOTliMzggOiAweDhkNjMzMik7XG4gICAgICB2LmNhcmRCZy5zZXRGaWxsU3R5bGUoc2VsZWN0ZWQgPyAweDM2MjAxMyA6IDB4MjYxNzBlLCAwLjk1KTtcblxuICAgICAgdi52aXBCYWRnZUJnLnNldFZpc2libGUoc2xvdC5pc1ZpcCk7XG4gICAgICB2LnZpcEJhZGdlVHh0LnNldFZpc2libGUoc2xvdC5pc1ZpcCk7XG5cbiAgICAgIHYubmFtZVR4dC5zZXRWaXNpYmxlKHRydWUpLnNldFRleHQoc2xvdC5jdXN0b21lck5hbWUpO1xuICAgICAgdi5zb2x1dGVEb3Quc2V0VmlzaWJsZSh0cnVlKS5zZXRGaWxsU3R5bGUoc29sLmNvbG9ySW50KTtcbiAgICAgIHYuc29sdXRlVHh0LnNldFZpc2libGUodHJ1ZSkuc2V0VGV4dChzb2wubmFtZSk7XG5cbiAgICAgIGNvbnN0IHN0YXRlQ29sb3JzOiBSZWNvcmQ8c3RyaW5nLCB7IGJnOiBudW1iZXI7IHR4dDogc3RyaW5nOyBsYWJlbDogc3RyaW5nIH0+ID0ge1xuICAgICAgICB1bnNhdHVyYXRlZDogeyBiZzogMHgxZDNiNGQsIHR4dDogJyM4Y2UwZmYnLCBsYWJlbDogJ1VOU0FUVVJBVEVEJyB9LFxuICAgICAgICBzYXR1cmF0ZWQ6IHsgYmc6IDB4NGYzOTE1LCB0eHQ6ICcjZmZkNDY2JywgbGFiZWw6ICdTQVRVUkFURUQgXHUyNjA1JyB9LFxuICAgICAgICBzdXBlcnNhdHVyYXRlZDogeyBiZzogMHg0YzFkNGYsIHR4dDogJyNmZjllZTgnLCBsYWJlbDogJ1NVUEVSU0FUVVJBVEVEIFx1MjcyNicgfSxcbiAgICAgIH07XG4gICAgICBjb25zdCBzYyA9IHN0YXRlQ29sb3JzW3Nsb3Qub3JkZXIudGFyZ2V0U3RhdGVdO1xuICAgICAgdi5zdGF0ZUJhZGdlQmcuc2V0VmlzaWJsZSh0cnVlKS5zZXRGaWxsU3R5bGUoc2MuYmcpO1xuICAgICAgdi5zdGF0ZUJhZGdlVHh0LnNldFZpc2libGUodHJ1ZSkuc2V0VGV4dChzYy5sYWJlbCkuc2V0Q29sb3Ioc2MudHh0KTtcbiAgICAgIHYudGVtcFR4dFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChgVGVtcDogJHtzbG90Lm9yZGVyLnRhcmdldFRlbXBDfVx1MDBCMEMgKFx1MDBCMSR7c2xvdC5vcmRlci50ZW1wVG9sZXJhbmNlQ31cdTAwQjApYCk7XG5cbiAgICAgIHYucGF0aWVuY2VCZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdi5wYXRpZW5jZUZpbGwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGNvbnN0IHBDbGFtcCA9IFBoYXNlci5NYXRoLkNsYW1wKHNsb3QucGF0aWVuY2UsIDAsIDEpO1xuICAgICAgdi5wYXRpZW5jZUZpbGwud2lkdGggPSAxNjYgKiBwQ2xhbXA7XG4gICAgICB2LnBhdGllbmNlRmlsbC5zZXRGaWxsU3R5bGUoXG4gICAgICAgIHBDbGFtcCA+IDAuNSA/IDB4NjJkNDc4IDogcENsYW1wID4gMC4yNSA/IDB4ZjJiNTQ0IDogMHhmMDVjNGZcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICAvLyAzLiBEcmF3IEludGVyYWN0aXZlIEdsb3dpbmcgU29sdWJpbGl0eSBDdXJ2ZSBHcmFwaFxuICAgIHRoaXMuZHJhd1NvbHViaWxpdHlHcmFwaCgpO1xuXG4gICAgLy8gNC4gRHJhdyBCZWFrZXIgTGlxdWlkcywgQ3J5c3RhbHMsIEF1dG8tU3RpcnJlciAmIEVxdWlsaWJyaXVtIEJvcmRlclxuICAgIHRoaXMuZHJhd0JlYWtlcnNBbmRHbG93KCk7XG5cbiAgICAvLyA1LiBVcGRhdGUgU2VydmUgQnV0dG9uIFJlYWRpbmVzcyAmIENvYWNoIFRpcFxuICAgIGNvbnN0IGFjdGl2ZUJlYWtlciA9IHRoaXMuZ2V0QWN0aXZlQmVha2VyKCk7XG4gICAgY29uc3Qgc2VsU2xvdCA9IHRoaXMuc2xvdHNbdGhpcy5zZWxlY3RlZFNsb3RJZHhdO1xuICAgIGNvbnN0IHJlYWR5VG9TZXJ2ZSA9XG4gICAgICBCb29sZWFuKHNlbFNsb3Q/Lm9jY3VwaWVkICYmIHNlbFNsb3Qub3JkZXIpICYmXG4gICAgICBldmFsdWF0ZU9yZGVyKGFjdGl2ZUJlYWtlciwgc2VsU2xvdC5vcmRlciEsIHNlbFNsb3QuaXNWaXAsIHRoaXMuc2F2ZS51cGdyYWRlcylcbiAgICAgICAgLmFjY2VwdGVkO1xuXG4gICAgaWYgKHJlYWR5VG9TZXJ2ZSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDYpO1xuICAgICAgdGhpcy5zZXJ2ZUJ0bkJnLnNldEZpbGxTdHlsZSgweDNiYTg2MCk7XG4gICAgICB0aGlzLnNlcnZlQnRuQmcuc2V0U3Ryb2tlU3R5bGUoMyArIHB1bHNlICogMS41LCAweGQ0ZmZkZik7XG4gICAgICB0aGlzLnNlcnZlQnRuVHh0LnNldFRleHQoJ1x1MjYwNSBSRUFEWSBcdTIwMTQgU0VSVkUgTk9XISBcdTI2MDUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZXJ2ZUJ0bkJnLnNldEZpbGxTdHlsZSgweDJkNjk0Mik7XG4gICAgICB0aGlzLnNlcnZlQnRuQmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHg4YWQ2OWYpO1xuICAgICAgdGhpcy5zZXJ2ZUJ0blR4dC5zZXRUZXh0KCdcdTI2MDUgU0VSVkUgRFJJTksnKTtcbiAgICB9XG5cbiAgICAvLyBEeW5hbWljIGNvbnRleHR1YWwgY29hY2ggdGlwXG4gICAgaWYgKHNlbFNsb3Q/Lm9jY3VwaWVkICYmIHNlbFNsb3Qub3JkZXIpIHtcbiAgICAgIGNvbnN0IG9yZCA9IHNlbFNsb3Qub3JkZXI7XG4gICAgICBjb25zdCBzb2xOYW1lID0gU09MVVRFU1tvcmQuc29sdXRlSWRdLm5hbWU7XG4gICAgICBpZiAob3JkLnRhcmdldFN0YXRlID09PSAnc3VwZXJzYXR1cmF0ZWQnKSB7XG4gICAgICAgIHRoaXMuY29hY2hCYW5uZXJUeHQuc2V0VGV4dChcbiAgICAgICAgICBgUm9jayBDYW5keSBUaXA6IEhlYXQgJHtzb2xOYW1lfSB0byB+ODVcdTAwQjBDLCBkaXNzb2x2ZSA+JHtNYXRoLnJvdW5kKFxuICAgICAgICAgICAgZ2V0U29sdWJpbGl0eShvcmQuc29sdXRlSWQsIG9yZC50YXJnZXRUZW1wQykgKyAyMFxuICAgICAgICAgICl9ZywgdGhlbiBTTE9XIENPT0wgdG8gJHtvcmQudGFyZ2V0VGVtcEN9XHUwMEIwQyFgXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKG9yZC50YXJnZXRTdGF0ZSA9PT0gJ3NhdHVyYXRlZCcpIHtcbiAgICAgICAgY29uc3Qgc2F0QXRUID0gTWF0aC5yb3VuZChnZXRTb2x1YmlsaXR5KG9yZC5zb2x1dGVJZCwgb3JkLnRhcmdldFRlbXBDKSk7XG4gICAgICAgIHRoaXMuY29hY2hCYW5uZXJUeHQuc2V0VGV4dChcbiAgICAgICAgICBgU2F0dXJhdGVkIFRpcDogU2V0ICR7b3JkLnRhcmdldFRlbXBDfVx1MDBCMEMgJiBzY29vcCB+JHtzYXRBdFR9ZyBvZiAke3NvbE5hbWV9IHJpZ2h0IG9udG8gdGhlIGN1cnZlIWBcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNhdEF0VCA9IE1hdGgucm91bmQoZ2V0U29sdWJpbGl0eShvcmQuc29sdXRlSWQsIG9yZC50YXJnZXRUZW1wQykpO1xuICAgICAgICB0aGlzLmNvYWNoQmFubmVyVHh0LnNldFRleHQoXG4gICAgICAgICAgYFVuc2F0dXJhdGVkIFRpcDogS2VlcCAke3NvbE5hbWV9IEJFTE9XICR7c2F0QXRUfWcgYXQgJHtvcmQudGFyZ2V0VGVtcEN9XHUwMEIwQyBmb3IgYSBzbW9vdGggdG9uaWMhYFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NvbHViaWxpdHlHcmFwaCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ncmFwaFJlY3Q7XG4gICAgY29uc3QgcGxvdFggPSBnLnggKyBnLnBhZEw7XG4gICAgY29uc3QgcGxvdFkgPSBnLnkgKyBnLnBhZFQ7XG4gICAgY29uc3QgcGxvdFcgPSBnLncgLSBnLnBhZEwgLSBnLnBhZFI7XG4gICAgY29uc3QgcGxvdEggPSBnLmggLSBnLnBhZFQgLSBnLnBhZEI7XG5cbiAgICBjb25zdCB0b1ggPSAodDogbnVtYmVyKSA9PiBwbG90WCArIChQaGFzZXIuTWF0aC5DbGFtcCh0LCAwLCBHUkFQSF9NQVhfVEVNUCkgLyBHUkFQSF9NQVhfVEVNUCkgKiBwbG90VztcbiAgICBjb25zdCB0b1kgPSAoZ3I6IG51bWJlcikgPT5cbiAgICAgIHBsb3RZICsgcGxvdEggLSAoUGhhc2VyLk1hdGguQ2xhbXAoZ3IsIDAsIEdSQVBIX01BWF9HUkFNUykgLyBHUkFQSF9NQVhfR1JBTVMpICogcGxvdEg7XG5cbiAgICBjb25zdCBnZnggPSB0aGlzLmdyYXBoR2Z4O1xuICAgIGdmeC5jbGVhcigpO1xuXG4gICAgLy8gU3VidGxlIGNoYWxrYm9hcmQgZ3JpZGxpbmVzXG4gICAgZ2Z4LmxpbmVTdHlsZSgxLCAweDJhM2I0NywgMC43NSk7XG4gICAgZm9yIChsZXQgdCA9IDA7IHQgPD0gMTAwOyB0ICs9IDIwKSB7XG4gICAgICBjb25zdCBweCA9IHRvWCh0KTtcbiAgICAgIGdmeC5saW5lQmV0d2VlbihweCwgcGxvdFksIHB4LCBwbG90WSArIHBsb3RIKTtcbiAgICB9XG4gICAgZm9yIChsZXQgZ3IgPSAwOyBnciA8PSAyMDA7IGdyICs9IDUwKSB7XG4gICAgICBjb25zdCBweSA9IHRvWShncik7XG4gICAgICBnZngubGluZUJldHdlZW4ocGxvdFgsIHB5LCBwbG90WCArIHBsb3RXLCBweSk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgYXhlc1xuICAgIGdmeC5saW5lU3R5bGUoMiwgMHg3YzllYjIsIDAuOSk7XG4gICAgZ2Z4LmxpbmVCZXR3ZWVuKHBsb3RYLCBwbG90WSwgcGxvdFgsIHBsb3RZICsgcGxvdEgpO1xuICAgIGdmeC5saW5lQmV0d2VlbihwbG90WCwgcGxvdFkgKyBwbG90SCwgcGxvdFggKyBwbG90VywgcGxvdFkgKyBwbG90SCk7XG5cbiAgICBjb25zdCBhY3RpdmVCZWFrZXIgPSB0aGlzLmdldEFjdGl2ZUJlYWtlcigpO1xuICAgIGNvbnN0IHNlbFNsb3QgPSB0aGlzLnNsb3RzW3RoaXMuc2VsZWN0ZWRTbG90SWR4XTtcbiAgICBjb25zdCBmb2N1c1NvbHV0ZTogU29sdXRlSWQgPVxuICAgICAgYWN0aXZlQmVha2VyLnNvbHV0ZUlkIHx8IHNlbFNsb3Q/Lm9yZGVyPy5zb2x1dGVJZCB8fCB0aGlzLnNlbGVjdGVkU29sdXRlO1xuXG4gICAgLy8gRHJhdyBzZWxlY3RlZCBjdXN0b21lciB0YXJnZXQgd2luZG93IG9uIHRoZSBncmFwaFxuICAgIGlmIChzZWxTbG90Py5vY2N1cGllZCAmJiBzZWxTbG90Lm9yZGVyKSB7XG4gICAgICBjb25zdCBvcmQgPSBzZWxTbG90Lm9yZGVyO1xuICAgICAgY29uc3QgdE1pbiA9IE1hdGgubWF4KDAsIG9yZC50YXJnZXRUZW1wQyAtIG9yZC50ZW1wVG9sZXJhbmNlQyk7XG4gICAgICBjb25zdCB0TWF4ID0gTWF0aC5taW4oMTAwLCBvcmQudGFyZ2V0VGVtcEMgKyBvcmQudGVtcFRvbGVyYW5jZUMpO1xuICAgICAgY29uc3QgeDEgPSB0b1godE1pbik7XG4gICAgICBjb25zdCB4MiA9IHRvWCh0TWF4KTtcbiAgICAgIGNvbnN0IHNhdEF0VGFyZ2V0ID0gZ2V0U29sdWJpbGl0eShvcmQuc29sdXRlSWQsIG9yZC50YXJnZXRUZW1wQyk7XG4gICAgICBjb25zdCB5Q3VydmUgPSB0b1koc2F0QXRUYXJnZXQpO1xuXG4gICAgICAvLyBWZXJ0aWNhbCB0ZW1wZXJhdHVyZSBiYW5kXG4gICAgICBnZnguZmlsbFN0eWxlKDB4ZmZlNjk5LCAwLjA4KTtcbiAgICAgIGdmeC5maWxsUmVjdCh4MSwgcGxvdFksIHgyIC0geDEsIHBsb3RIKTtcblxuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDUpO1xuXG4gICAgICBpZiAob3JkLnRhcmdldFN0YXRlID09PSAndW5zYXR1cmF0ZWQnKSB7XG4gICAgICAgIGdmeC5maWxsU3R5bGUoMHg2Y2U1ZmYsIDAuMTQgKyBwdWxzZSAqIDAuMDYpO1xuICAgICAgICBnZnguZmlsbFJlY3QoeDEsIHlDdXJ2ZSArIDYsIHgyIC0geDEsIHBsb3RZICsgcGxvdEggLSAoeUN1cnZlICsgNikpO1xuICAgICAgfSBlbHNlIGlmIChvcmQudGFyZ2V0U3RhdGUgPT09ICdzYXR1cmF0ZWQnKSB7XG4gICAgICAgIGdmeC5saW5lU3R5bGUoMi41LCAweGZmZTA2NiwgMC43ICsgcHVsc2UgKiAwLjMpO1xuICAgICAgICBnZnguc3Ryb2tlQ2lyY2xlKHRvWChvcmQudGFyZ2V0VGVtcEMpLCB5Q3VydmUsIDEwICsgcHVsc2UgKiAzKTtcbiAgICAgIH0gZWxzZSBpZiAob3JkLnRhcmdldFN0YXRlID09PSAnc3VwZXJzYXR1cmF0ZWQnKSB7XG4gICAgICAgIGNvbnN0IHN1cGVyWSA9IE1hdGgubWF4KHBsb3RZICsgMTQsIHlDdXJ2ZSAtIDM0KTtcbiAgICAgICAgZ2Z4LmZpbGxTdHlsZSgweGZmOWVlOCwgMC4xNiArIHB1bHNlICogMC4wOCk7XG4gICAgICAgIGdmeC5maWxsUmVjdCh4MSwgcGxvdFkgKyA0LCB4MiAtIHgxLCBNYXRoLm1heCgxMiwgeUN1cnZlIC0gcGxvdFkgLSAxMCkpO1xuICAgICAgICBnZngubGluZVN0eWxlKDIuNSwgMHhmZjllZTgsIDAuNzUgKyBwdWxzZSAqIDAuMjUpO1xuICAgICAgICBnZnguc3Ryb2tlQ2lyY2xlKHRvWChvcmQudGFyZ2V0VGVtcEMpLCBzdXBlclksIDkgKyBwdWxzZSAqIDMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgYWxsIDMgc29sdWJpbGl0eSBjdXJ2ZXMgKGdsb3cgcGFzcyArIGJyaWdodCBjb3JlIHBhc3MpXG4gICAgZm9yIChjb25zdCBzb2wgb2YgU09MVVRFX0xJU1QpIHtcbiAgICAgIGNvbnN0IGlzRm9jdXMgPSBzb2wuaWQgPT09IGZvY3VzU29sdXRlO1xuICAgICAgY29uc3QgZ2xvd0FscGhhID0gaXNGb2N1cyA/IDAuMzQgOiAwLjA4O1xuICAgICAgY29uc3QgY29yZUFscGhhID0gaXNGb2N1cyA/IDEuMCA6IDAuMzY7XG5cbiAgICAgIC8vIE91dGVyIGdsb3dcbiAgICAgIGdmeC5saW5lU3R5bGUoaXNGb2N1cyA/IDcgOiAzLCBzb2wuY29sb3JJbnQsIGdsb3dBbHBoYSk7XG4gICAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB0ID0gMDsgdCA8PSAxMDA7IHQgKz0gNCkge1xuICAgICAgICBjb25zdCBweCA9IHRvWCh0KTtcbiAgICAgICAgY29uc3QgcHkgPSB0b1koc29sLmN1cnZlRm4odCkpO1xuICAgICAgICBpZiAodCA9PT0gMCkgZ2Z4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGdmeC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIElubmVyIGJyaWdodCBsaW5lXG4gICAgICBnZngubGluZVN0eWxlKGlzRm9jdXMgPyAzIDogMS43NSwgc29sLmNvbG9ySW50LCBjb3JlQWxwaGEpO1xuICAgICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgdCA9IDA7IHQgPD0gMTAwOyB0ICs9IDQpIHtcbiAgICAgICAgY29uc3QgcHggPSB0b1godCk7XG4gICAgICAgIGNvbnN0IHB5ID0gdG9ZKHNvbC5jdXJ2ZUZuKHQpKTtcbiAgICAgICAgaWYgKHQgPT09IDApIGdmeC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBnZngubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBnZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFBsb3QgYWN0aXZlIGJlYWtlciBzdGF0ZSBvbiB0aGUgZ3JhcGghXG4gICAgY29uc3QgYnggPSB0b1goYWN0aXZlQmVha2VyLnRlbXBDKTtcbiAgICBjb25zdCBieURpc3NvbHZlZCA9IHRvWShhY3RpdmVCZWFrZXIuZGlzc29sdmVkR3JhbXMpO1xuICAgIGNvbnN0IGJ5QWRkZWQgPSB0b1koYWN0aXZlQmVha2VyLmFkZGVkR3JhbXMpO1xuXG4gICAgLy8gU3VidGxlIGNyb3NzaGFpciBndWlkZSBmb3IgY3VycmVudCB0ZW1wZXJhdHVyZVxuICAgIGdmeC5saW5lU3R5bGUoMSwgMHhmZmZmZmYsIDAuMjIpO1xuICAgIGdmeC5saW5lQmV0d2VlbihieCwgcGxvdFksIGJ4LCBwbG90WSArIHBsb3RIKTtcblxuICAgIC8vIElmIHVuZGlzc29sdmVkIGNyeXN0YWxzIGV4aXN0LCBzaG93IGhvbGxvdyBjaXJjbGUgYXQgYWRkZWRHcmFtcyArIGNvbm5lY3RpbmcgbGluZVxuICAgIGlmIChhY3RpdmVCZWFrZXIucHJlY2lwaXRhdGVHcmFtcyA+IDIpIHtcbiAgICAgIGdmeC5saW5lU3R5bGUoMS41LCAweGZmZDI3YSwgMC42KTtcbiAgICAgIGdmeC5saW5lQmV0d2VlbihieCwgYnlEaXNzb2x2ZWQsIGJ4LCBieUFkZGVkKTtcbiAgICAgIGdmeC5saW5lU3R5bGUoMiwgMHhmZmQyN2EsIDAuOSk7XG4gICAgICBnZnguc3Ryb2tlQ2lyY2xlKGJ4LCBieUFkZGVkLCA1KTtcbiAgICB9XG5cbiAgICAvLyBMaXZlIGdsb3dpbmcgYmVha2VyIGRvdFxuICAgIGNvbnN0IGRvdENvbG9yID1cbiAgICAgIGFjdGl2ZUJlYWtlci5zdGF0ZSA9PT0gJ3N1cGVyc2F0dXJhdGVkJ1xuICAgICAgICA/IDB4ZmY5ZWU4XG4gICAgICAgIDogYWN0aXZlQmVha2VyLnN0YXRlID09PSAnc2F0dXJhdGVkJ1xuICAgICAgICA/IDB4ZmZlMDY2XG4gICAgICAgIDogYWN0aXZlQmVha2VyLnN0YXRlID09PSAnY3Jhc2hlZCdcbiAgICAgICAgPyAweGZmNmI1Y1xuICAgICAgICA6IGFjdGl2ZUJlYWtlci5zb2x1dGVJZFxuICAgICAgICA/IFNPTFVURVNbYWN0aXZlQmVha2VyLnNvbHV0ZUlkXS5jb2xvckludFxuICAgICAgICA6IDB4ZmZmZmZmO1xuXG4gICAgY29uc3QgcHVsc2VSID0gOSArIDIuNSAqIE1hdGguc2luKHRoaXMuYW5pbUNsb2NrICogNik7XG4gICAgZ2Z4LmZpbGxTdHlsZShkb3RDb2xvciwgMC4yOCk7XG4gICAgZ2Z4LmZpbGxDaXJjbGUoYngsIGJ5RGlzc29sdmVkLCBwdWxzZVIpO1xuICAgIGdmeC5maWxsU3R5bGUoZG90Q29sb3IsIDEpO1xuICAgIGdmeC5maWxsQ2lyY2xlKGJ4LCBieURpc3NvbHZlZCwgNS41KTtcbiAgICBnZngubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICBnZnguc3Ryb2tlQ2lyY2xlKGJ4LCBieURpc3NvbHZlZCwgNS41KTtcblxuICAgIC8vIFVwZGF0ZSB0b3AtcmlnaHQgc3RhdGUgcGlsbCBvbiBiYWNrYm9hcmRcbiAgICBjb25zdCBwaWxsTWFwOiBSZWNvcmQ8c3RyaW5nLCB7IGxhYmVsOiBzdHJpbmc7IGJnOiBudW1iZXI7IHN0cm9rZTogbnVtYmVyOyB0eHQ6IHN0cmluZyB9PiA9IHtcbiAgICAgIGVtcHR5OiB7IGxhYmVsOiAnRU1QVFknLCBiZzogMHgyNjM1NDAsIHN0cm9rZTogMHg3YzllYjIsIHR4dDogJyNjOGRjZTgnIH0sXG4gICAgICB1bnNhdHVyYXRlZDogeyBsYWJlbDogJ1VOU0FUVVJBVEVEJywgYmc6IDB4MWEzYjRjLCBzdHJva2U6IDB4N2JlMGZmLCB0eHQ6ICcjYTZlZGZmJyB9LFxuICAgICAgc2F0dXJhdGVkOiB7IGxhYmVsOiAnU0FUVVJBVEVEIFx1MjYwNScsIGJnOiAweDRkMzgxNCwgc3Ryb2tlOiAweGZmZTA2NiwgdHh0OiAnI2ZmZTY4MCcgfSxcbiAgICAgIHN1cGVyc2F0dXJhdGVkOiB7IGxhYmVsOiAnU1VQRVJTQVRVUkFURUQgXHUyNzI2JywgYmc6IDB4NGYxZTU0LCBzdHJva2U6IDB4ZmY5ZWU4LCB0eHQ6ICcjZmZjMmYyJyB9LFxuICAgICAgY3Jhc2hlZDogeyBsYWJlbDogJ0NSWVNUQUwgQ1JBU0ghJywgYmc6IDB4NWMxZjFhLCBzdHJva2U6IDB4ZmY3YjZiLCB0eHQ6ICcjZmZiNGFhJyB9LFxuICAgIH07XG4gICAgY29uc3QgcG0gPSBwaWxsTWFwW2FjdGl2ZUJlYWtlci5zdGF0ZV07XG4gICAgdGhpcy5ncmFwaFN0YXRlUGlsbEJnLnNldEZpbGxTdHlsZShwbS5iZykuc2V0U3Ryb2tlU3R5bGUoMS41LCBwbS5zdHJva2UpO1xuICAgIHRoaXMuZ3JhcGhTdGF0ZVBpbGxUeHQuc2V0VGV4dChwbS5sYWJlbCkuc2V0Q29sb3IocG0udHh0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JlYWtlcnNBbmRHbG93KCk6IHZvaWQge1xuICAgIC8vIDEuIEdsb3dpbmcgZXF1aWxpYnJpdW0gYm9yZGVyIGFyb3VuZCB3b3JrYmVuY2ggd2hlbiBhY3RpdmUgYmVha2VyIGlzIGluIGVxdWlsaWJyaXVtIVxuICAgIGNvbnN0IGVxR2Z4ID0gdGhpcy5lcUdsb3dHZng7XG4gICAgZXFHZnguY2xlYXIoKTtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEFjdGl2ZUJlYWtlcigpO1xuICAgIGlmIChhY3RpdmUuZXF1aWxpYnJpdW1BY3RpdmUpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDQuNSk7XG4gICAgICBjb25zdCBnbG93Q29sID0gYWN0aXZlLnN0YXRlID09PSAnc3VwZXJzYXR1cmF0ZWQnID8gMHhmZjllZTggOiAweGZmZDg2NjtcbiAgICAgIGVxR2Z4LmxpbmVTdHlsZSgxMCwgZ2xvd0NvbCwgMC4xOCAqIHB1bHNlKTtcbiAgICAgIGVxR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDIyLCAzODIsIDEyMzYsIDMxNiwgOCk7XG4gICAgICBlcUdmeC5saW5lU3R5bGUoNCwgZ2xvd0NvbCwgMC42NSAqIHB1bHNlKTtcbiAgICAgIGVxR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDIyLCAzODIsIDEyMzYsIDMxNiwgOCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUmVuZGVyIGxpcXVpZCwgY3J5c3RhbHMsIHN0aXJyZXIgcGFkZGxlLCBhbmQgcGFydGljbGVzIGluc2lkZSBlYWNoIGJlYWtlclxuICAgIGNvbnN0IGxnID0gdGhpcy5iZWFrZXJMaXF1aWRHZng7XG4gICAgbGcuY2xlYXIoKTtcblxuICAgIHRoaXMuYmVha2Vycy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iZWFrZXJWaWV3c1tpZHhdO1xuICAgICAgaWYgKCFidikgcmV0dXJuO1xuXG4gICAgICBjb25zdCBjeCA9IGJ2LmN4O1xuICAgICAgY29uc3QgbGlxdWlkQm90dG9tWSA9IGJ2LmN5IC0gMTg7XG4gICAgICBjb25zdCBsaXF1aWRXID0gNjI7XG4gICAgICBjb25zdCBsaXF1aWRIID0gNTQ7XG5cbiAgICAgIC8vIEJ1cm5lciBmbGFtZSBnbG93IHVuZGVyIGJlYWtlciB3aGVuIGhlYXRpbmcsIGZyb3N0IGdsb3cgd2hlbiBjb29saW5nXG4gICAgICBpZiAoYi50aGVybWFsTW9kZSA9PT0gJ2hlYXQnKSB7XG4gICAgICAgIGNvbnN0IGZsaWNrZXIgPSAwLjcgKyAwLjMgKiBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDE4KTtcbiAgICAgICAgbGcuZmlsbFN0eWxlKDB4ZmY2YjJiLCAwLjU1ICogZmxpY2tlcik7XG4gICAgICAgIGxnLmZpbGxFbGxpcHNlKGN4LCBidi5jeSArIDM0LCA1MiwgMTgpO1xuICAgICAgICBsZy5maWxsU3R5bGUoMHhmZmQyNWEsIDAuNzUgKiBmbGlja2VyKTtcbiAgICAgICAgbGcuZmlsbEVsbGlwc2UoY3gsIGJ2LmN5ICsgMzIsIDI4LCAxMCk7XG4gICAgICB9IGVsc2UgaWYgKGIudGhlcm1hbE1vZGUgPT09ICdzbG93X2Nvb2wnIHx8IGIudGhlcm1hbE1vZGUgPT09ICdmYXN0X2Nvb2wnKSB7XG4gICAgICAgIGNvbnN0IGNoaWxsQ29sID0gYi50aGVybWFsTW9kZSA9PT0gJ2Zhc3RfY29vbCcgPyAweDVlYTZmZiA6IDB4N2JlOGZmO1xuICAgICAgICBsZy5maWxsU3R5bGUoY2hpbGxDb2wsIDAuNDIpO1xuICAgICAgICBsZy5maWxsRWxsaXBzZShjeCwgYnYuY3kgKyAzMywgNTQsIDE2KTtcbiAgICAgIH1cblxuICAgICAgLy8gV2F0ZXIgLyBzb2x1dGlvbiBmaWxsXG4gICAgICBjb25zdCBiYXNlQ29sb3IgPSBiLnNvbHV0ZUlkID8gU09MVVRFU1tiLnNvbHV0ZUlkXS5jb2xvckludCA6IDB4OGNkMmYwO1xuICAgICAgY29uc3QgZmlsbEFscGhhID0gYi5zb2x1dGVJZCA/IDAuNTIgKyBNYXRoLm1pbigwLjI4LCBiLmRpc3NvbHZlZEdyYW1zIC8gNDUwKSA6IDAuMjg7XG4gICAgICBsZy5maWxsU3R5bGUoYmFzZUNvbG9yLCBmaWxsQWxwaGEpO1xuICAgICAgbGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gbGlxdWlkVyAvIDIsIGxpcXVpZEJvdHRvbVkgLSBsaXF1aWRILCBsaXF1aWRXLCBsaXF1aWRILCA1KTtcblxuICAgICAgLy8gU3VyZmFjZSBtZW5pc2N1cyBoaWdobGlnaHRcbiAgICAgIGxnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4zNik7XG4gICAgICBsZy5maWxsRWxsaXBzZShjeCwgbGlxdWlkQm90dG9tWSAtIGxpcXVpZEggKyAyLCBsaXF1aWRXIC0gNCwgNyk7XG5cbiAgICAgIC8vIFJvdGF0aW5nIEF1dG8tU3RpcnJlciBicmFzcyBwYWRkbGUgKG9yIG1hbnVhbCBzdGlyIHN3aXJsISlcbiAgICAgIGlmICh0aGlzLnNhdmUudXBncmFkZXMuYXV0b1N0aXJyZXIgfHwgYi5zdGlyVmVsb2NpdHkgPiAwLjA4KSB7XG4gICAgICAgIGNvbnN0IHNwaW4gPSB0aGlzLmFuaW1DbG9jayAqICh0aGlzLnNhdmUudXBncmFkZXMuYXV0b1N0aXJyZXIgPyA3IDogMTIpO1xuICAgICAgICBjb25zdCBwYWRkbGVXID0gMTQgKyAxMCAqIE1hdGguYWJzKE1hdGguY29zKHNwaW4pKTtcbiAgICAgICAgbGcubGluZVN0eWxlKDMsIDB4ZThiYzZiLCAwLjg1KTtcbiAgICAgICAgbGcubGluZUJldHdlZW4oY3gsIGxpcXVpZEJvdHRvbVkgLSBsaXF1aWRIIC0gMTgsIGN4LCBsaXF1aWRCb3R0b21ZIC0gMTIpO1xuICAgICAgICBsZy5maWxsU3R5bGUoMHhkNGE0NWEsIDAuOSk7XG4gICAgICAgIGxnLmZpbGxSZWN0KGN4IC0gcGFkZGxlVywgbGlxdWlkQm90dG9tWSAtIDIyLCBwYWRkbGVXICogMiwgNik7XG4gICAgICB9XG5cbiAgICAgIC8vIFByZWNpcGl0YXRlIGNyeXN0YWxzIHNldHRsZWQgYXQgYm90dG9tIG9mIGJlYWtlclxuICAgICAgaWYgKGIucHJlY2lwaXRhdGVHcmFtcyA+IDEuNSAmJiBiLnNvbHV0ZUlkKSB7XG4gICAgICAgIGNvbnN0IHBpbGVIID0gTWF0aC5taW4oMjIsIDQgKyBiLnByZWNpcGl0YXRlR3JhbXMgKiAwLjIyKTtcbiAgICAgICAgbGcuZmlsbFN0eWxlKFNPTFVURVNbYi5zb2x1dGVJZF0uY29sb3JJbnQsIDAuOTIpO1xuICAgICAgICBsZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgICAgY3ggLSBsaXF1aWRXIC8gMiArIDQsXG4gICAgICAgICAgbGlxdWlkQm90dG9tWSAtIHBpbGVILFxuICAgICAgICAgIGxpcXVpZFcgLSA4LFxuICAgICAgICAgIHBpbGVILFxuICAgICAgICAgIDRcbiAgICAgICAgKTtcbiAgICAgICAgLy8gU3BhcmtsaW5nIGNyeXN0YWwgZmFjZXRzXG4gICAgICAgIGxnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC43KTtcbiAgICAgICAgZm9yIChsZXQgaSA9IC0yOyBpIDw9IDI7IGkrKykge1xuICAgICAgICAgIGxnLmZpbGxUcmlhbmdsZShcbiAgICAgICAgICAgIGN4ICsgaSAqIDExLFxuICAgICAgICAgICAgbGlxdWlkQm90dG9tWSAtIHBpbGVIIC0gMyxcbiAgICAgICAgICAgIGN4ICsgaSAqIDExIC0gNCxcbiAgICAgICAgICAgIGxpcXVpZEJvdHRvbVkgLSBwaWxlSCArIDQsXG4gICAgICAgICAgICBjeCArIGkgKiAxMSArIDQsXG4gICAgICAgICAgICBsaXF1aWRCb3R0b21ZIC0gcGlsZUggKyA0XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBTdXBlcnNhdHVyYXRlZCBzaGltbWVyaW5nIHJvY2sgY2FuZHkgY3J5c3RhbCBuZWVkbGVzIVxuICAgICAgaWYgKGIuc3RhdGUgPT09ICdzdXBlcnNhdHVyYXRlZCcpIHtcbiAgICAgICAgY29uc3Qgc2hpbW1lciA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5hbmltQ2xvY2sgKiA3KTtcbiAgICAgICAgbGcuZmlsbFN0eWxlKDB4ZmZjY2Y1LCBzaGltbWVyKTtcbiAgICAgICAgbGcuZmlsbFRyaWFuZ2xlKGN4LCBsaXF1aWRCb3R0b21ZIC0gbGlxdWlkSCArIDYsIGN4IC0gMTAsIGxpcXVpZEJvdHRvbVkgLSAxMCwgY3ggKyAxMCwgbGlxdWlkQm90dG9tWSAtIDEwKTtcbiAgICAgICAgbGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjc1ICogc2hpbW1lcik7XG4gICAgICAgIGxnLmZpbGxUcmlhbmdsZShjeCAtIDE0LCBsaXF1aWRCb3R0b21ZIC0gbGlxdWlkSCArIDIyLCBjeCAtIDIyLCBsaXF1aWRCb3R0b21ZIC0gOCwgY3ggLSA2LCBsaXF1aWRCb3R0b21ZIC0gOCk7XG4gICAgICAgIGxnLmZpbGxUcmlhbmdsZShjeCArIDE0LCBsaXF1aWRCb3R0b21ZIC0gbGlxdWlkSCArIDIwLCBjeCArIDYsIGxpcXVpZEJvdHRvbVkgLSA4LCBjeCArIDIyLCBsaXF1aWRCb3R0b21ZIC0gOCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSBiZWFrZXIgcmVhZG91dCB0ZXh0c1xuICAgICAgYnYudGVtcFJlYWRvdXQuc2V0VGV4dChgJHtNYXRoLnJvdW5kKGIudGVtcEMpfVx1MDBCMENgKTtcbiAgICAgIGNvbnN0IHByZWNpcFR4dCA9IGIucHJlY2lwaXRhdGVHcmFtcyA+PSAyID8gYCAoKyR7TWF0aC5yb3VuZChiLnByZWNpcGl0YXRlR3JhbXMpfWcgc29saWQpYCA6ICcnO1xuICAgICAgYnYuZ3JhbXNSZWFkb3V0LnNldFRleHQoYCR7TWF0aC5yb3VuZChiLmRpc3NvbHZlZEdyYW1zKX1nJHtwcmVjaXBUeHR9YCk7XG5cbiAgICAgIGNvbnN0IHN0YXRlVGV4dE1hcDogUmVjb3JkPHN0cmluZywgeyBsYWJlbDogc3RyaW5nOyBjb2xvcjogc3RyaW5nIH0+ID0ge1xuICAgICAgICBlbXB0eTogeyBsYWJlbDogJ0VNUFRZIFdBVEVSJywgY29sb3I6ICcjOWVjNWQ2JyB9LFxuICAgICAgICB1bnNhdHVyYXRlZDogeyBsYWJlbDogJ1VOU0FUVVJBVEVEJywgY29sb3I6ICcjOGNlMGZmJyB9LFxuICAgICAgICBzYXR1cmF0ZWQ6IHsgbGFiZWw6ICdTQVRVUkFURUQgXHUyNjA1JywgY29sb3I6ICcjZmZlMDY2JyB9LFxuICAgICAgICBzdXBlcnNhdHVyYXRlZDogeyBsYWJlbDogJ1NVUEVSU0FUVVJBVEVEIFx1MjcyNicsIGNvbG9yOiAnI2ZmOWVlOCcgfSxcbiAgICAgICAgY3Jhc2hlZDogeyBsYWJlbDogJ0NSWVNUQUwgQ1JBU0ghJywgY29sb3I6ICcjZmY4YTc1JyB9LFxuICAgICAgfTtcbiAgICAgIGNvbnN0IHN0ID0gc3RhdGVUZXh0TWFwW2Iuc3RhdGVdO1xuICAgICAgYnYuc3RhdGVSZWFkb3V0LnNldFRleHQoc3QubGFiZWwpLnNldENvbG9yKHN0LmNvbG9yKTtcbiAgICB9KTtcblxuICAgIC8vIERyYXcgZmxvYXRpbmcgYmVha2VyIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgbGcuZmlsbFN0eWxlKHAuY29sb3IsIHAuYWxwaGEpO1xuICAgICAgbGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuc2hpZnRFbmRpbmcgPSB0cnVlO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgIGNhZmVBdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfZXF1aWxpYnJpdW0nLCAwLjY1KTtcblxuICAgIGNvbnN0IHN1bW1hcnk6IFNoaWZ0U3VtbWFyeSA9IHtcbiAgICAgIHNoaWZ0OiB0aGlzLnNhdmUuc2hpZnQsXG4gICAgICBvcmRlcnNTZXJ2ZWQ6IHRoaXMub3JkZXJzU2VydmVkLFxuICAgICAgdmlwc1NlcnZlZDogdGhpcy52aXBzU2VydmVkLFxuICAgICAgc3BpbGxzQ3JlYXRlZDogdGhpcy5zcGlsbHNDcmVhdGVkLFxuICAgICAgc3BpbGxzQ2xlYW5lZDogdGhpcy5zcGlsbHNDbGVhbmVkLFxuICAgICAgY29pbnNFYXJuZWQ6IHRoaXMuc2hpZnRDb2luc0Vhcm5lZCxcbiAgICAgIHRvdGFsQ29pbnM6IHRoaXMuc2F2ZS5jb2lucyxcbiAgICB9O1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1Nob3BTY2VuZScsIHsgc3VtbWFyeSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBGdWxsLWJsZWVkIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBUb3AgSFVEIHNwYW5zIGZ1bGwgd2lkdGgsIGxlYXZpbmcgc2FmZSB0b3AtbGVmdCByb29tIGZvciBob3N0IFBsYXkgbWVudVxuICAgIGNvbnN0IGh1ZEggPSA0ODtcbiAgICB0aGlzLmh1ZEJnLnNldFNpemUodywgaHVkSCk7XG4gICAgY29uc3QgbGVmdFNhZmUgPSB3IDwgOTAwID8gNjQgOiAyNDtcbiAgICB0aGlzLnNoaWZ0VHh0LnNldFBvc2l0aW9uKGxlZnRTYWZlLCAyNCk7XG4gICAgY29uc3Qgc3BhY2luZyA9IE1hdGgubWluKDEzNSwgTWF0aC5tYXgoODgsICh3IC0gMjgwKSAvIDQpKTtcbiAgICB0aGlzLnRpbWVyVHh0LnNldFBvc2l0aW9uKGxlZnRTYWZlICsgc3BhY2luZyAqIDAuOSwgMjQpO1xuICAgIHRoaXMuY29pbnNUeHQuc2V0UG9zaXRpb24obGVmdFNhZmUgKyBzcGFjaW5nICogMS44NSwgMjQpO1xuICAgIHRoaXMuc2VydmVkVHh0LnNldFBvc2l0aW9uKGxlZnRTYWZlICsgc3BhY2luZyAqIDIuOCwgMjQpO1xuXG4gICAgY29uc3QgbXV0ZUJ0bkJnID0gdGhpcy5odWRDb250YWluZXIuZ2V0QnlOYW1lKCdtdXRlQnRuQmcnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlIHwgbnVsbDtcbiAgICBjb25zdCBtdXRlQnRuVHh0ID0gdGhpcy5odWRDb250YWluZXIuZ2V0QnlOYW1lKCdtdXRlQnRuVHh0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsO1xuICAgIGNvbnN0IGd1aWRlQnRuQmcgPSB0aGlzLmh1ZENvbnRhaW5lci5nZXRCeU5hbWUoJ2d1aWRlQnRuQmcnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlIHwgbnVsbDtcbiAgICBjb25zdCBndWlkZUJ0blR4dCA9IHRoaXMuaHVkQ29udGFpbmVyLmdldEJ5TmFtZSgnZ3VpZGVCdG5UeHQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGw7XG5cbiAgICBpZiAobXV0ZUJ0bkJnICYmIG11dGVCdG5UeHQpIHtcbiAgICAgIG11dGVCdG5CZy5zZXRQb3NpdGlvbih3IC0gNTgsIDI0KTtcbiAgICAgIG11dGVCdG5UeHQuc2V0UG9zaXRpb24odyAtIDU4LCAyNCk7XG4gICAgfVxuICAgIGlmIChndWlkZUJ0bkJnICYmIGd1aWRlQnRuVHh0KSB7XG4gICAgICBndWlkZUJ0bkJnLnNldFBvc2l0aW9uKHcgLSAxNTYsIDI0KTtcbiAgICAgIGd1aWRlQnRuVHh0LnNldFBvc2l0aW9uKHcgLSAxNTYsIDI0KTtcbiAgICB9XG5cbiAgICAvLyBGaXQgMTI4MHg2NzIgcGxheWFibGUgbG9naWNhbCBzdGFnZSBiZWxvdyB0aGUgNDhweCBIVUQgYmFyXG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjAwLCBoIC0gaHVkSCk7XG4gICAgY29uc3Qgc3RhZ2VTY2FsZSA9IE1hdGgubWluKHcgLyBMT0dJQ0FMX1csIGF2YWlsSCAvIChMT0dJQ0FMX0ggLSBodWRIKSk7XG4gICAgY29uc3Qgc3RhZ2VPZmZzZXRYID0gKHcgLSBMT0dJQ0FMX1cgKiBzdGFnZVNjYWxlKSAvIDI7XG4gICAgY29uc3Qgc3RhZ2VPZmZzZXRZID0gaHVkSCArIChhdmFpbEggLSAoTE9HSUNBTF9IIC0gaHVkSCkgKiBzdGFnZVNjYWxlKSAvIDIgLSBodWRIICogc3RhZ2VTY2FsZTtcbiAgICB0aGlzLnN0YWdlLnNldFBvc2l0aW9uKHN0YWdlT2Zmc2V0WCwgc3RhZ2VPZmZzZXRZKS5zZXRTY2FsZShzdGFnZVNjYWxlKTtcblxuICAgIC8vIEd1aWRlIG1vZGFsIGNlbnRlcmVkXG4gICAgY29uc3QgbW9kYWxTY2FsZSA9IE1hdGgubWluKCh3IC0gMjgpIC8gNjUwLCAoaCAtIDI4KSAvIDM5MCwgMS4wNSk7XG4gICAgdGhpcy5ndWlkZUNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKG1vZGFsU2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRBY3RpdmVCZWFrZXIoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNhdmUuY29pbnM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY29pbnMgPSB0aGlzLnNhdmUuY29pbnM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2hpZnQgPSB0aGlzLnNhdmUuc2hpZnQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudGltZUxlZnQgPSBNYXRoLnJvdW5kKHRoaXMuc2hpZnRUaW1lTGVmdCAqIDEwKSAvIDEwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNlcnZlZCA9IHRoaXMub3JkZXJzU2VydmVkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmN1c3RvbWVyc1dhaXRpbmcgPSB0aGlzLnNsb3RzLmZpbHRlcigocykgPT4gcy5vY2N1cGllZCkubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNwaWxsc0FjdGl2ZSA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLmhhc1NwaWxsKS5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYWN0aXZlQmVha2VyID0gYlxuICAgICAgPyB7XG4gICAgICAgICAgc29sdXRlSWQ6IGIuc29sdXRlSWQsXG4gICAgICAgICAgdGVtcEM6IE1hdGgucm91bmQoYi50ZW1wQyAqIDEwKSAvIDEwLFxuICAgICAgICAgIGFkZGVkR3JhbXM6IE1hdGgucm91bmQoYi5hZGRlZEdyYW1zKSxcbiAgICAgICAgICBkaXNzb2x2ZWRHcmFtczogTWF0aC5yb3VuZChiLmRpc3NvbHZlZEdyYW1zKSxcbiAgICAgICAgICBzdGF0ZTogYi5zdGF0ZSxcbiAgICAgICAgICBlcXVpbGlicml1bUFjdGl2ZTogYi5lcXVpbGlicml1bUFjdGl2ZSxcbiAgICAgICAgfVxuICAgICAgOiBudWxsO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQmVha2VyU3RhdGUsXG4gIEN1c3RvbWVyT3JkZXIsXG4gIE9yZGVyVGFyZ2V0U3RhdGUsXG4gIFNvbHV0ZURlZixcbiAgU29sdXRlSWQsXG4gIFVwZ3JhZGVEZWYsXG4gIFVwZ3JhZGVTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUkFQSF9NQVhfVEVNUCA9IDEwMDtcbmV4cG9ydCBjb25zdCBHUkFQSF9NQVhfR1JBTVMgPSAyMDA7XG5cbmV4cG9ydCBjb25zdCBTT0xVVEVTOiBSZWNvcmQ8U29sdXRlSWQsIFNvbHV0ZURlZj4gPSB7XG4gIHN1Y3Jvc2U6IHtcbiAgICBpZDogJ3N1Y3Jvc2UnLFxuICAgIG5hbWU6ICdSb2NrIFN1Z2FyJyxcbiAgICBmb3JtdWxhOiAnQ1x1MjA4MVx1MjA4MkhcdTIwODJcdTIwODJPXHUyMDgxXHUyMDgxJyxcbiAgICBzaG9ydE5hbWU6ICdTdWdhcicsXG4gICAgY29sb3JIZXg6ICcjZmZiODRkJyxcbiAgICBjb2xvckludDogMHhmZmI4NGQsXG4gICAgamFyRnJhbWU6IDAsXG4gICAgLy8gU3RhcnRzIGhpZ2ggKDc1ZyBhdCAwXHUwMEIwQykgYW5kIHJpc2VzIHN0ZWVwbHkgdG8gMTk1ZyBhdCAxMDBcdTAwQjBDXG4gICAgY3VydmVGbjogKHQ6IG51bWJlcikgPT4gNzUgKyAwLjY1ICogdCArIDAuMDA1NSAqIHQgKiB0LFxuICB9LFxuICBrbm8zOiB7XG4gICAgaWQ6ICdrbm8zJyxcbiAgICBuYW1lOiAnU3RhcmxpZ2h0IFNhbHQnLFxuICAgIGZvcm11bGE6ICdLTk9cdTIwODMnLFxuICAgIHNob3J0TmFtZTogJ0tOT1x1MjA4MycsXG4gICAgY29sb3JIZXg6ICcjNmNlNWZmJyxcbiAgICBjb2xvckludDogMHg2Y2U1ZmYsXG4gICAgamFyRnJhbWU6IDEsXG4gICAgLy8gQ2xhc3NpYyBzdGVlcCBLTk8zIGN1cnZlOiAxNGcgYXQgMFx1MDBCMEMgLT4gMTk5ZyBhdCAxMDBcdTAwQjBDXG4gICAgY3VydmVGbjogKHQ6IG51bWJlcikgPT4gMTQgKyAwLjM1ICogdCArIDAuMDE1ICogdCAqIHQsXG4gIH0sXG4gIG5hY2w6IHtcbiAgICBpZDogJ25hY2wnLFxuICAgIG5hbWU6ICdTZWEgU2FsdCcsXG4gICAgZm9ybXVsYTogJ05hQ2wnLFxuICAgIHNob3J0TmFtZTogJ05hQ2wnLFxuICAgIGNvbG9ySGV4OiAnI2ZmOTA4MCcsXG4gICAgY29sb3JJbnQ6IDB4ZmY5MDgwLFxuICAgIGphckZyYW1lOiAyLFxuICAgIC8vIENsYXNzaWMgbmVhcmx5LWZsYXQgTmFDbCBjdXJ2ZTogMzVnIGF0IDBcdTAwQjBDIC0+IDQwZyBhdCAxMDBcdTAwQjBDXG4gICAgY3VydmVGbjogKHQ6IG51bWJlcikgPT4gMzUgKyAwLjA1ICogdCxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTT0xVVEVfTElTVDogU29sdXRlRGVmW10gPSBbXG4gIFNPTFVURVMuc3Vjcm9zZSxcbiAgU09MVVRFUy5rbm8zLFxuICBTT0xVVEVTLm5hY2wsXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERVM6IFVwZ3JhZGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnYXV0b1N0aXJyZXInLFxuICAgIG5hbWU6ICdBdXRvLVN0aXJyZXIgUGFkZGxlJyxcbiAgICBjb3N0OiA2MCxcbiAgICBkZXNjcmlwdGlvbjogJ0JyYXNzIHBhZGRsZXMgc3RpciB5b3VyIGJlYWtlcnMgaGFuZHMtZnJlZSBmb3IgZmFzdCwgc21vb3RoIGRpc3NvbHZpbmcuJyxcbiAgICBiYWRnZTogJ0FVVE8nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwcmVjaXNpb25CdXJuZXInLFxuICAgIG5hbWU6ICdQcmVjaXNpb24gQnJhc3MgQnVybmVyJyxcbiAgICBjb3N0OiA4MCxcbiAgICBkZXNjcmlwdGlvbjogJ0Zhc3RlciBoZWF0aW5nICYgdWx0cmEtc3RlYWR5IFNsb3cgQ29vbCBmb3IgZWZmb3J0bGVzcyByb2NrIGNhbmR5LicsXG4gICAgYmFkZ2U6ICdURU1QKycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NlY29uZFN0YXRpb24nLFxuICAgIG5hbWU6ICdTZWNvbmQgQnJldyBTdGF0aW9uJyxcbiAgICBjb3N0OiAxMTAsXG4gICAgZGVzY3JpcHRpb246ICdBZGRzIGEgMm5kIGJlYWtlciBzbyB5b3UgY2FuIHNsb3ctY29vbCBjYW5keSB3aGlsZSBicmV3aW5nIHRvbmljcy4nLFxuICAgIGJhZGdlOiAnMlx1MDBENyBMQUInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb2xpc2hDbG90aCcsXG4gICAgbmFtZTogJ0NyeXN0YWwgUG9saXNoIENsb3RoJyxcbiAgICBjb3N0OiA3MCxcbiAgICBkZXNjcmlwdGlvbjogJzEtdGFwIGluc3RhbnQgc3BpbGwgY2xlYW51cCBhbmQgKzIwJSBib251cyB0aXBzIGZyb20gVklQIGNyaXRpY3MuJyxcbiAgICBiYWRnZTogJ1ZJUCsnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNvbHViaWxpdHkoc29sdXRlSWQ6IFNvbHV0ZUlkLCB0ZW1wQzogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEdSQVBIX01BWF9URU1QLCB0ZW1wQykpO1xuICByZXR1cm4gU09MVVRFU1tzb2x1dGVJZF0uY3VydmVGbihjbGFtcGVkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUJlYWtlcihpZDogbnVtYmVyKTogQmVha2VyU3RhdGUge1xuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIHNvbHV0ZUlkOiBudWxsLFxuICAgIHRlbXBDOiAyNSxcbiAgICBhZGRlZEdyYW1zOiAwLFxuICAgIGRpc3NvbHZlZEdyYW1zOiAwLFxuICAgIHByZWNpcGl0YXRlR3JhbXM6IDAsXG4gICAgc3RhdGU6ICdlbXB0eScsXG4gICAgc3RpclZlbG9jaXR5OiAwLFxuICAgIGVxdWlsaWJyaXVtVGltZXI6IDAsXG4gICAgZXF1aWxpYnJpdW1BY3RpdmU6IGZhbHNlLFxuICAgIGp1c3RIaXRFcXVpbGlicml1bTogZmFsc2UsXG4gICAganVzdENyYXNoZWQ6IGZhbHNlLFxuICAgIGNyYXNoRmxhc2hUaW1lcjogMCxcbiAgICB0aGVybWFsTW9kZTogJ2lkbGUnLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVzZXRCZWFrZXIoYmVha2VyOiBCZWFrZXJTdGF0ZSk6IHZvaWQge1xuICBiZWFrZXIuc29sdXRlSWQgPSBudWxsO1xuICBiZWFrZXIudGVtcEMgPSAyNTtcbiAgYmVha2VyLmFkZGVkR3JhbXMgPSAwO1xuICBiZWFrZXIuZGlzc29sdmVkR3JhbXMgPSAwO1xuICBiZWFrZXIucHJlY2lwaXRhdGVHcmFtcyA9IDA7XG4gIGJlYWtlci5zdGF0ZSA9ICdlbXB0eSc7XG4gIGJlYWtlci5zdGlyVmVsb2NpdHkgPSAwO1xuICBiZWFrZXIuZXF1aWxpYnJpdW1UaW1lciA9IDA7XG4gIGJlYWtlci5lcXVpbGlicml1bUFjdGl2ZSA9IGZhbHNlO1xuICBiZWFrZXIuanVzdEhpdEVxdWlsaWJyaXVtID0gZmFsc2U7XG4gIGJlYWtlci5qdXN0Q3Jhc2hlZCA9IGZhbHNlO1xuICBiZWFrZXIuY3Jhc2hGbGFzaFRpbWVyID0gMDtcbiAgYmVha2VyLnRoZXJtYWxNb2RlID0gJ2lkbGUnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2Nvb3BTb2x1dGUoXG4gIGJlYWtlcjogQmVha2VyU3RhdGUsXG4gIHNvbHV0ZUlkOiBTb2x1dGVJZCxcbiAgZ3JhbXM6IG51bWJlclxuKTogeyBzd2l0Y2hlZFNvbHV0ZTogYm9vbGVhbjsgY3Jhc2hlZDogYm9vbGVhbiB9IHtcbiAgbGV0IHN3aXRjaGVkU29sdXRlID0gZmFsc2U7XG4gIGxldCBjcmFzaGVkID0gZmFsc2U7XG5cbiAgaWYgKGJlYWtlci5zb2x1dGVJZCAhPT0gc29sdXRlSWQpIHtcbiAgICAvLyBTd2l0Y2hpbmcgc29sdXRlcyByaW5zZXMgdGhlIGJlYWtlciBmcmVzaCBhdCBjdXJyZW50IHRlbXBcbiAgICBiZWFrZXIuc29sdXRlSWQgPSBzb2x1dGVJZDtcbiAgICBiZWFrZXIuYWRkZWRHcmFtcyA9IDA7XG4gICAgYmVha2VyLmRpc3NvbHZlZEdyYW1zID0gMDtcbiAgICBiZWFrZXIucHJlY2lwaXRhdGVHcmFtcyA9IDA7XG4gICAgYmVha2VyLnN0YXRlID0gJ2VtcHR5JztcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1BY3RpdmUgPSBmYWxzZTtcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1UaW1lciA9IDA7XG4gICAgc3dpdGNoZWRTb2x1dGUgPSB0cnVlO1xuICB9XG5cbiAgLy8gU2VlZGluZyBhIHN1cGVyc2F0dXJhdGVkIHNvbHV0aW9uIHdpdGggc29saWQgY3J5c3RhbHMgdHJpZ2dlcnMgaW1tZWRpYXRlIGNyeXN0YWxsaXphdGlvbiBjcmFzaCFcbiAgaWYgKGJlYWtlci5zdGF0ZSA9PT0gJ3N1cGVyc2F0dXJhdGVkJykge1xuICAgIGNvbnN0IHNhdCA9IGdldFNvbHViaWxpdHkoc29sdXRlSWQsIGJlYWtlci50ZW1wQyk7XG4gICAgYmVha2VyLmFkZGVkR3JhbXMgPSBNYXRoLm1pbihHUkFQSF9NQVhfR1JBTVMsIGJlYWtlci5hZGRlZEdyYW1zICsgZ3JhbXMpO1xuICAgIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyA9IE1hdGgubWluKGJlYWtlci5hZGRlZEdyYW1zLCBzYXQpO1xuICAgIGJlYWtlci5wcmVjaXBpdGF0ZUdyYW1zID0gTWF0aC5tYXgoMCwgYmVha2VyLmFkZGVkR3JhbXMgLSBiZWFrZXIuZGlzc29sdmVkR3JhbXMpO1xuICAgIGJlYWtlci5zdGF0ZSA9ICdjcmFzaGVkJztcbiAgICBiZWFrZXIuanVzdENyYXNoZWQgPSB0cnVlO1xuICAgIGJlYWtlci5jcmFzaEZsYXNoVGltZXIgPSAxLjE7XG4gICAgYmVha2VyLmVxdWlsaWJyaXVtQWN0aXZlID0gZmFsc2U7XG4gICAgY3Jhc2hlZCA9IHRydWU7XG4gICAgcmV0dXJuIHsgc3dpdGNoZWRTb2x1dGUsIGNyYXNoZWQgfTtcbiAgfVxuXG4gIGJlYWtlci5hZGRlZEdyYW1zID0gTWF0aC5taW4oR1JBUEhfTUFYX0dSQU1TLCBiZWFrZXIuYWRkZWRHcmFtcyArIGdyYW1zKTtcbiAgLy8gSW5zdGFudCBwYXJ0aWFsIGRpc3NvbHZlIHNvIHBsYXllciBzZWVzIGltbWVkaWF0ZSBmZWVkYmFjayBvbiB0aGUgY3VydmVcbiAgY29uc3Qgc2F0ID0gZ2V0U29sdWJpbGl0eShzb2x1dGVJZCwgYmVha2VyLnRlbXBDKTtcbiAgY29uc3QgaW1tZWRpYXRlVGFyZ2V0ID0gTWF0aC5taW4oYmVha2VyLmFkZGVkR3JhbXMsIHNhdCk7XG4gIGlmIChiZWFrZXIuZGlzc29sdmVkR3JhbXMgPCBpbW1lZGlhdGVUYXJnZXQpIHtcbiAgICBiZWFrZXIuZGlzc29sdmVkR3JhbXMgPSBNYXRoLm1pbihcbiAgICAgIGltbWVkaWF0ZVRhcmdldCxcbiAgICAgIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyArIGdyYW1zICogMC41NVxuICAgICk7XG4gIH1cbiAgYmVha2VyLnByZWNpcGl0YXRlR3JhbXMgPSBNYXRoLm1heCgwLCBiZWFrZXIuYWRkZWRHcmFtcyAtIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyk7XG4gIHJldHVybiB7IHN3aXRjaGVkU29sdXRlLCBjcmFzaGVkIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmlnZ2VyTWFudWFsU3RpcihiZWFrZXI6IEJlYWtlclN0YXRlKTogeyBjcmFzaGVkOiBib29sZWFuIH0ge1xuICBiZWFrZXIuc3RpclZlbG9jaXR5ID0gTWF0aC5taW4oMSwgYmVha2VyLnN0aXJWZWxvY2l0eSArIDAuNzUpO1xuICAvLyBWaWdvcm91cyBzdGlycmluZyBvZiBhIHN1cGVyc2F0dXJhdGVkIHNvbHV0aW9uIGNhbiBkaXN0dXJiICYgY3Jhc2ggaXQgaWYgc2lnbmlmaWNhbnRseSBhYm92ZSBjdXJ2ZVxuICBpZiAoYmVha2VyLnNvbHV0ZUlkICYmIGJlYWtlci5zdGF0ZSA9PT0gJ3N1cGVyc2F0dXJhdGVkJykge1xuICAgIGNvbnN0IHNhdCA9IGdldFNvbHViaWxpdHkoYmVha2VyLnNvbHV0ZUlkLCBiZWFrZXIudGVtcEMpO1xuICAgIGlmIChiZWFrZXIuZGlzc29sdmVkR3JhbXMgPiBzYXQgKyAxMCkge1xuICAgICAgYmVha2VyLmRpc3NvbHZlZEdyYW1zID0gc2F0O1xuICAgICAgYmVha2VyLnByZWNpcGl0YXRlR3JhbXMgPSBNYXRoLm1heCgwLCBiZWFrZXIuYWRkZWRHcmFtcyAtIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyk7XG4gICAgICBiZWFrZXIuc3RhdGUgPSAnY3Jhc2hlZCc7XG4gICAgICBiZWFrZXIuanVzdENyYXNoZWQgPSB0cnVlO1xuICAgICAgYmVha2VyLmNyYXNoRmxhc2hUaW1lciA9IDEuMTtcbiAgICAgIGJlYWtlci5lcXVpbGlicml1bUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgcmV0dXJuIHsgY3Jhc2hlZDogdHJ1ZSB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4geyBjcmFzaGVkOiBmYWxzZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RlcEJlYWtlcihcbiAgYmVha2VyOiBCZWFrZXJTdGF0ZSxcbiAgZHQ6IG51bWJlcixcbiAgdXBncmFkZXM6IFVwZ3JhZGVTdGF0ZVxuKTogdm9pZCB7XG4gIGJlYWtlci5qdXN0SGl0RXF1aWxpYnJpdW0gPSBmYWxzZTtcbiAgYmVha2VyLmp1c3RDcmFzaGVkID0gZmFsc2U7XG5cbiAgaWYgKGJlYWtlci5jcmFzaEZsYXNoVGltZXIgPiAwKSB7XG4gICAgYmVha2VyLmNyYXNoRmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIGJlYWtlci5jcmFzaEZsYXNoVGltZXIgLSBkdCk7XG4gIH1cblxuICAvLyBBdXRvLXN0aXJyZXIgZ2VudGx5IGtlZXBzIHNvbHV0aW9ucyBtaXhpbmcgd2l0aG91dCBjcmFzaGluZyBzdXBlcnNhdHVyYXRlZCBvbmVzIVxuICBpZiAodXBncmFkZXMuYXV0b1N0aXJyZXIgJiYgYmVha2VyLnNvbHV0ZUlkICYmIGJlYWtlci5zdGF0ZSAhPT0gJ3N1cGVyc2F0dXJhdGVkJykge1xuICAgIGJlYWtlci5zdGlyVmVsb2NpdHkgPSBNYXRoLm1heChiZWFrZXIuc3RpclZlbG9jaXR5LCAwLjUyKTtcbiAgfSBlbHNlIHtcbiAgICBiZWFrZXIuc3RpclZlbG9jaXR5ID0gTWF0aC5tYXgoMCwgYmVha2VyLnN0aXJWZWxvY2l0eSAtIGR0ICogMC42NSk7XG4gIH1cblxuICAvLyBUZW1wZXJhdHVyZSB1cGRhdGUgYmFzZWQgb24gdGhlcm1hbE1vZGVcbiAgY29uc3QgaGVhdFJhdGUgPSB1cGdyYWRlcy5wcmVjaXNpb25CdXJuZXIgPyAyNiA6IDE5O1xuICBjb25zdCBzbG93Q29vbFJhdGUgPSB1cGdyYWRlcy5wcmVjaXNpb25CdXJuZXIgPyAxMSA6IDkuNTtcbiAgY29uc3QgZmFzdENvb2xSYXRlID0gdXBncmFkZXMucHJlY2lzaW9uQnVybmVyID8gMzQgOiAyODtcblxuICBpZiAoYmVha2VyLnRoZXJtYWxNb2RlID09PSAnaGVhdCcpIHtcbiAgICBiZWFrZXIudGVtcEMgPSBNYXRoLm1pbihHUkFQSF9NQVhfVEVNUCwgYmVha2VyLnRlbXBDICsgaGVhdFJhdGUgKiBkdCk7XG4gIH0gZWxzZSBpZiAoYmVha2VyLnRoZXJtYWxNb2RlID09PSAnc2xvd19jb29sJykge1xuICAgIGJlYWtlci50ZW1wQyA9IE1hdGgubWF4KDAsIGJlYWtlci50ZW1wQyAtIHNsb3dDb29sUmF0ZSAqIGR0KTtcbiAgfSBlbHNlIGlmIChiZWFrZXIudGhlcm1hbE1vZGUgPT09ICdmYXN0X2Nvb2wnKSB7XG4gICAgYmVha2VyLnRlbXBDID0gTWF0aC5tYXgoMCwgYmVha2VyLnRlbXBDIC0gZmFzdENvb2xSYXRlICogZHQpO1xuICB9XG5cbiAgaWYgKCFiZWFrZXIuc29sdXRlSWQgfHwgYmVha2VyLmFkZGVkR3JhbXMgPD0gMC4xKSB7XG4gICAgYmVha2VyLmRpc3NvbHZlZEdyYW1zID0gMDtcbiAgICBiZWFrZXIucHJlY2lwaXRhdGVHcmFtcyA9IDA7XG4gICAgYmVha2VyLnN0YXRlID0gJ2VtcHR5JztcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1BY3RpdmUgPSBmYWxzZTtcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1UaW1lciA9IDA7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgY29uc3Qgc2F0ID0gZ2V0U29sdWJpbGl0eShiZWFrZXIuc29sdXRlSWQsIGJlYWtlci50ZW1wQyk7XG4gIGNvbnN0IHByZXZFcSA9IGJlYWtlci5lcXVpbGlicml1bUFjdGl2ZTtcblxuICAvLyBEaXNzb2x1dGlvbiB3aGVuIGJlbG93IHNhdHVyYXRpb24gY3VydmVcbiAgaWYgKGJlYWtlci5kaXNzb2x2ZWRHcmFtcyA8IE1hdGgubWluKGJlYWtlci5hZGRlZEdyYW1zLCBzYXQpKSB7XG4gICAgY29uc3QgZGlzc29sdmVTcGVlZCA9IDE4ICsgYmVha2VyLnN0aXJWZWxvY2l0eSAqIDUyICsgKGJlYWtlci50ZW1wQyAqIDAuMjUpO1xuICAgIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyA9IE1hdGgubWluKFxuICAgICAgTWF0aC5taW4oYmVha2VyLmFkZGVkR3JhbXMsIHNhdCksXG4gICAgICBiZWFrZXIuZGlzc29sdmVkR3JhbXMgKyBkaXNzb2x2ZVNwZWVkICogZHRcbiAgICApO1xuICB9XG5cbiAgLy8gQ2hlY2sgaWYgZGlzc29sdmVkR3JhbXMgaXMgbm93IEFCT1ZFIHRoZSBzb2x1YmlsaXR5IGN1cnZlIChjb29saW5nIGRvd24gYSBob3QgZGlzc29sdmVkIHNvbHV0aW9uKVxuICBjb25zdCBleGNlc3NBYm92ZUN1cnZlID0gYmVha2VyLmRpc3NvbHZlZEdyYW1zIC0gc2F0O1xuICBpZiAoZXhjZXNzQWJvdmVDdXJ2ZSA+IDQuNSkge1xuICAgIC8vIElmIGNvb2xpbmcgZmFzdCBPUiBpZiB0aGVyZSBhcmUgYWxyZWFkeSB1bmRpc3NvbHZlZCBzZWVkIGNyeXN0YWxzIHByZXNlbnQsIGl0IGNyYXNoZXMgdG8gc2F0dXJhdGlvbiFcbiAgICBjb25zdCBoYXNTZWVkQ3J5c3RhbHMgPSBiZWFrZXIucHJlY2lwaXRhdGVHcmFtcyA+IDMuNTtcbiAgICBpZiAoYmVha2VyLnRoZXJtYWxNb2RlID09PSAnZmFzdF9jb29sJyB8fCBoYXNTZWVkQ3J5c3RhbHMpIHtcbiAgICAgIGlmIChiZWFrZXIuc3RhdGUgPT09ICdzdXBlcnNhdHVyYXRlZCcgfHwgZXhjZXNzQWJvdmVDdXJ2ZSA+IDkpIHtcbiAgICAgICAgYmVha2VyLmp1c3RDcmFzaGVkID0gdHJ1ZTtcbiAgICAgICAgYmVha2VyLmNyYXNoRmxhc2hUaW1lciA9IDEuMDtcbiAgICAgIH1cbiAgICAgIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyA9IE1hdGgubWF4KHNhdCwgYmVha2VyLmRpc3NvbHZlZEdyYW1zIC0gMTEwICogZHQpO1xuICAgICAgYmVha2VyLnByZWNpcGl0YXRlR3JhbXMgPSBNYXRoLm1heCgwLCBiZWFrZXIuYWRkZWRHcmFtcyAtIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyk7XG4gICAgICBiZWFrZXIuc3RhdGUgPSBiZWFrZXIuY3Jhc2hGbGFzaFRpbWVyID4gMC4yNSA/ICdjcmFzaGVkJyA6ICdzYXR1cmF0ZWQnO1xuICAgICAgYmVha2VyLmVxdWlsaWJyaXVtQWN0aXZlID0gZmFsc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2FyZWZ1bCBzbG93IGNvb2xpbmcgd2l0aCBubyBzZWVkIGNyeXN0YWxzID0+IGRlbGljYXRlIFNVUEVSU0FUVVJBVEVEIHJvY2sgY2FuZHkhXG4gICAgYmVha2VyLnByZWNpcGl0YXRlR3JhbXMgPSBNYXRoLm1heCgwLCBiZWFrZXIuYWRkZWRHcmFtcyAtIGJlYWtlci5kaXNzb2x2ZWRHcmFtcyk7XG4gICAgYmVha2VyLnN0YXRlID0gJ3N1cGVyc2F0dXJhdGVkJztcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1UaW1lciArPSBkdDtcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1BY3RpdmUgPSB0cnVlO1xuICAgIGlmICghcHJldkVxKSB7XG4gICAgICBiZWFrZXIuanVzdEhpdEVxdWlsaWJyaXVtID0gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gT3RoZXJ3aXNlIGF0IG9yIGJlbG93IHRoZSBjdXJ2ZVxuICBiZWFrZXIucHJlY2lwaXRhdGVHcmFtcyA9IE1hdGgubWF4KDAsIGJlYWtlci5hZGRlZEdyYW1zIC0gYmVha2VyLmRpc3NvbHZlZEdyYW1zKTtcblxuICAvLyBXaXRoaW4gXHUwMEIxNWcgb2Ygc2F0dXJhdGlvbiBjdXJ2ZSAob3IgaGFzIHByZWNpcGl0YXRlIHNpdHRpbmcgYXQgZXF1aWxpYnJpdW0gb24gY3VydmUpXG4gIGNvbnN0IG5lYXJDdXJ2ZSA9IE1hdGguYWJzKGJlYWtlci5kaXNzb2x2ZWRHcmFtcyAtIHNhdCkgPD0gNS41O1xuICBpZiAobmVhckN1cnZlICYmIChiZWFrZXIuYWRkZWRHcmFtcyA+PSBzYXQgLSA1LjUpKSB7XG4gICAgYmVha2VyLnN0YXRlID0gYmVha2VyLmNyYXNoRmxhc2hUaW1lciA+IDAuMzUgPyAnY3Jhc2hlZCcgOiAnc2F0dXJhdGVkJztcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1UaW1lciArPSBkdDtcbiAgICBiZWFrZXIuZXF1aWxpYnJpdW1BY3RpdmUgPSBiZWFrZXIuc3RhdGUgPT09ICdzYXR1cmF0ZWQnO1xuICAgIGlmIChiZWFrZXIuZXF1aWxpYnJpdW1BY3RpdmUgJiYgIXByZXZFcSkge1xuICAgICAgYmVha2VyLmp1c3RIaXRFcXVpbGlicml1bSA9IHRydWU7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGJlYWtlci5zdGF0ZSA9ICd1bnNhdHVyYXRlZCc7XG4gICAgYmVha2VyLmVxdWlsaWJyaXVtVGltZXIgPSAwO1xuICAgIGJlYWtlci5lcXVpbGlicml1bUFjdGl2ZSA9IGZhbHNlO1xuICB9XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2VydmVFdmFsdWF0aW9uIHtcbiAgYWNjZXB0ZWQ6IGJvb2xlYW47XG4gIGdyYWRlOiAncGVyZmVjdCcgfCAnZ29vZCcgfCAnZmFpbCc7XG4gIHBheW91dDogbnVtYmVyO1xuICBmZWVkYmFjazogc3RyaW5nO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVPcmRlcihcbiAgYmVha2VyOiBCZWFrZXJTdGF0ZSxcbiAgb3JkZXI6IEN1c3RvbWVyT3JkZXIsXG4gIGlzVmlwOiBib29sZWFuLFxuICB1cGdyYWRlczogVXBncmFkZVN0YXRlXG4pOiBTZXJ2ZUV2YWx1YXRpb24ge1xuICBpZiAoIWJlYWtlci5zb2x1dGVJZCB8fCBiZWFrZXIuc3RhdGUgPT09ICdlbXB0eScpIHtcbiAgICByZXR1cm4ge1xuICAgICAgYWNjZXB0ZWQ6IGZhbHNlLFxuICAgICAgZ3JhZGU6ICdmYWlsJyxcbiAgICAgIHBheW91dDogMCxcbiAgICAgIGZlZWRiYWNrOiAnQmVha2VyIGlzIGVtcHR5IScsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChiZWFrZXIuc29sdXRlSWQgIT09IG9yZGVyLnNvbHV0ZUlkKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFjY2VwdGVkOiBmYWxzZSxcbiAgICAgIGdyYWRlOiAnZmFpbCcsXG4gICAgICBwYXlvdXQ6IDAsXG4gICAgICBmZWVkYmFjazogYFdhbnRlZCAke1NPTFVURVNbb3JkZXIuc29sdXRlSWRdLm5hbWV9LCBub3QgJHtTT0xVVEVTW2JlYWtlci5zb2x1dGVJZF0ubmFtZX0hYCxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgdGVtcERpZmYgPSBNYXRoLmFicyhiZWFrZXIudGVtcEMgLSBvcmRlci50YXJnZXRUZW1wQyk7XG4gIGNvbnN0IHN0YXRlTWF0Y2ggPVxuICAgIGJlYWtlci5zdGF0ZSA9PT0gb3JkZXIudGFyZ2V0U3RhdGUgfHxcbiAgICAob3JkZXIudGFyZ2V0U3RhdGUgPT09ICdzYXR1cmF0ZWQnICYmIGJlYWtlci5zdGF0ZSA9PT0gJ2NyYXNoZWQnKTtcblxuICBpZiAoIXN0YXRlTWF0Y2gpIHtcbiAgICBjb25zdCBsYWJlbE1hcDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgICAgIHVuc2F0dXJhdGVkOiAnVW5zYXR1cmF0ZWQgKGJlbG93IGN1cnZlKScsXG4gICAgICBzYXR1cmF0ZWQ6ICdTYXR1cmF0ZWQgKG9uIGN1cnZlKScsXG4gICAgICBzdXBlcnNhdHVyYXRlZDogJ1N1cGVyc2F0dXJhdGVkIChhYm92ZSBjdXJ2ZSknLFxuICAgIH07XG4gICAgcmV0dXJuIHtcbiAgICAgIGFjY2VwdGVkOiBmYWxzZSxcbiAgICAgIGdyYWRlOiAnZmFpbCcsXG4gICAgICBwYXlvdXQ6IDAsXG4gICAgICBmZWVkYmFjazogYE5lZWRzICR7bGFiZWxNYXBbb3JkZXIudGFyZ2V0U3RhdGVdfSFgLFxuICAgIH07XG4gIH1cblxuICBpZiAodGVtcERpZmYgPiBvcmRlci50ZW1wVG9sZXJhbmNlQyArIDQpIHtcbiAgICBjb25zdCBkaXIgPSBiZWFrZXIudGVtcEMgPCBvcmRlci50YXJnZXRUZW1wQyA/ICd0b28gY29sZCcgOiAndG9vIGhvdCc7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFjY2VwdGVkOiBmYWxzZSxcbiAgICAgIGdyYWRlOiAnZmFpbCcsXG4gICAgICBwYXlvdXQ6IDAsXG4gICAgICBmZWVkYmFjazogYERyaW5rIGlzICR7ZGlyfSAoJHtNYXRoLnJvdW5kKGJlYWtlci50ZW1wQyl9XHUwMEIwQyB2cyAke29yZGVyLnRhcmdldFRlbXBDfVx1MDBCMEMpIWAsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IHZpcE11bHQgPSBpc1ZpcCAmJiB1cGdyYWRlcy5wb2xpc2hDbG90aCA/IDEuMiA6IDEuMDtcbiAgaWYgKHRlbXBEaWZmIDw9IG9yZGVyLnRlbXBUb2xlcmFuY2VDICogMC42KSB7XG4gICAgY29uc3QgcGF5b3V0ID0gTWF0aC5yb3VuZCgob3JkZXIuYmFzZVBheSArIG9yZGVyLnRpcEJvbnVzKSAqIHZpcE11bHQpO1xuICAgIHJldHVybiB7XG4gICAgICBhY2NlcHRlZDogdHJ1ZSxcbiAgICAgIGdyYWRlOiAncGVyZmVjdCcsXG4gICAgICBwYXlvdXQsXG4gICAgICBmZWVkYmFjazogaXNWaXAgPyAnVklQIEV4cXVpc2l0ZSEgSHVnZSBUaXAhJyA6ICdQZXJmZWN0IEVxdWlsaWJyaXVtIScsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IHBheW91dCA9IE1hdGgucm91bmQoKG9yZGVyLmJhc2VQYXkgKyBNYXRoLnJvdW5kKG9yZGVyLnRpcEJvbnVzICogMC40NSkpICogdmlwTXVsdCk7XG4gIHJldHVybiB7XG4gICAgYWNjZXB0ZWQ6IHRydWUsXG4gICAgZ3JhZGU6ICdnb29kJyxcbiAgICBwYXlvdXQsXG4gICAgZmVlZGJhY2s6ICdEZWxpY2lvdXMgQnJldyEnLFxuICB9O1xufVxuXG5sZXQgb3JkZXJTZXEgPSAxO1xuXG5jb25zdCBSRUdVTEFSX05BTUVTID0gWydQaXAnLCAnQ2xhcmEnLCAnTWlsbycsICdOb3JhJywgJ0JyYW0nLCAnSGF6ZWwnXTtcbmNvbnN0IFZJUF9OQU1FUyA9IFsnTG9yZCBBbGlzdGFpcicsICdEdWNoZXNzIENlbGVzdGUnLCAnQmFyb25lc3MgT3BhbCcsICdDcml0aWMgQXVyZWxpdXMnXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlQ3VzdG9tZXJPcmRlcihcbiAgc2hpZnQ6IG51bWJlcixcbiAgaXNWaXA6IGJvb2xlYW4sXG4gIGV4Y2x1ZGVGcmFtZXM6IG51bWJlcltdID0gW10sXG4gIGV4Y2x1ZGVOYW1lczogc3RyaW5nW10gPSBbXVxuKToge1xuICBjdXN0b21lck5hbWU6IHN0cmluZztcbiAgcG9ydHJhaXRGcmFtZTogbnVtYmVyO1xuICBvcmRlcjogQ3VzdG9tZXJPcmRlcjtcbiAgbWF4UGF0aWVuY2VTZWM6IG51bWJlcjtcbn0ge1xuICBjb25zdCBpZCA9IGBvcmRfJHtvcmRlclNlcSsrfWA7XG4gIGNvbnN0IGZyYW1lUG9vbCA9IGlzVmlwID8gWzIsIDNdIDogWzAsIDFdO1xuICBjb25zdCBhdmFpbEZyYW1lcyA9IGZyYW1lUG9vbC5maWx0ZXIoKGYpID0+ICFleGNsdWRlRnJhbWVzLmluY2x1ZGVzKGYpKTtcbiAgY29uc3QgcGlja0ZyYW1lUG9vbCA9IGF2YWlsRnJhbWVzLmxlbmd0aCA+IDAgPyBhdmFpbEZyYW1lcyA6IGZyYW1lUG9vbDtcbiAgY29uc3QgcG9ydHJhaXRGcmFtZSA9IHBpY2tGcmFtZVBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcGlja0ZyYW1lUG9vbC5sZW5ndGgpXTtcblxuICBjb25zdCBuYW1lUG9vbCA9IGlzVmlwID8gVklQX05BTUVTIDogUkVHVUxBUl9OQU1FUztcbiAgY29uc3QgYXZhaWxOYW1lcyA9IG5hbWVQb29sLmZpbHRlcigobikgPT4gIWV4Y2x1ZGVOYW1lcy5pbmNsdWRlcyhuKSk7XG4gIGNvbnN0IHBpY2tOYW1lUG9vbCA9IGF2YWlsTmFtZXMubGVuZ3RoID4gMCA/IGF2YWlsTmFtZXMgOiBuYW1lUG9vbDtcbiAgY29uc3QgY3VzdG9tZXJOYW1lID0gcGlja05hbWVQb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBpY2tOYW1lUG9vbC5sZW5ndGgpXTtcblxuICAvLyBQcm9ncmVzc2lvbjogU2hpZnQgMSBpbnRyb2R1Y2VzIFVuc2F0dXJhdGVkICYgU2F0dXJhdGVkIGZpcnN0LCB0aGVuIFN1cGVyc2F0dXJhdGVkIGZvciBWSVBzIC8gbGF0ZXIgb3JkZXJzXG4gIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpO1xuICBsZXQgdGFyZ2V0U3RhdGU6IE9yZGVyVGFyZ2V0U3RhdGUgPSAndW5zYXR1cmF0ZWQnO1xuICBsZXQgc29sdXRlSWQ6IFNvbHV0ZUlkID0gJ3N1Y3Jvc2UnO1xuICBsZXQgdGFyZ2V0VGVtcEMgPSA1MDtcbiAgbGV0IGRyaW5rTmFtZSA9ICdIb25leSBUb25pYyc7XG5cbiAgaWYgKGlzVmlwKSB7XG4gICAgaWYgKHNoaWZ0ID49IDIgfHwgcm9sbCA+IDAuMzUpIHtcbiAgICAgIHRhcmdldFN0YXRlID0gJ3N1cGVyc2F0dXJhdGVkJztcbiAgICAgIHNvbHV0ZUlkID0gTWF0aC5yYW5kb20oKSA8IDAuNTUgPyAnc3Vjcm9zZScgOiAna25vMyc7XG4gICAgICB0YXJnZXRUZW1wQyA9IHNvbHV0ZUlkID09PSAnc3Vjcm9zZScgPyAyNSA6IDMwO1xuICAgICAgZHJpbmtOYW1lID1cbiAgICAgICAgc29sdXRlSWQgPT09ICdzdWNyb3NlJ1xuICAgICAgICAgID8gJ1N1cGVyc2F0IFJvY2sgQ2FuZHknXG4gICAgICAgICAgOiAnU3RhcmxpZ2h0IENyeXN0YWwgU3RpY2snO1xuICAgIH0gZWxzZSB7XG4gICAgICB0YXJnZXRTdGF0ZSA9ICdzYXR1cmF0ZWQnO1xuICAgICAgc29sdXRlSWQgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ2tubzMnIDogJ3N1Y3Jvc2UnO1xuICAgICAgdGFyZ2V0VGVtcEMgPSA2NTtcbiAgICAgIGRyaW5rTmFtZSA9XG4gICAgICAgIHNvbHV0ZUlkID09PSAna25vMydcbiAgICAgICAgICA/ICdTYXR1cmF0ZWQgU3RhcmxpZ2h0IEJyZXcnXG4gICAgICAgICAgOiAnQ3J5c3RhbCBTdWdhciBJbmZ1c2lvbic7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGlmIChyb2xsIDwgMC40Mikge1xuICAgICAgdGFyZ2V0U3RhdGUgPSAndW5zYXR1cmF0ZWQnO1xuICAgICAgY29uc3QgY2hvaWNlczogU29sdXRlSWRbXSA9IFsna25vMycsICdzdWNyb3NlJywgJ25hY2wnXTtcbiAgICAgIHNvbHV0ZUlkID0gY2hvaWNlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjaG9pY2VzLmxlbmd0aCldO1xuICAgICAgdGFyZ2V0VGVtcEMgPSBzb2x1dGVJZCA9PT0gJ25hY2wnID8gMzUgOiAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IDYwIDogNDApO1xuICAgICAgZHJpbmtOYW1lID1cbiAgICAgICAgc29sdXRlSWQgPT09ICdrbm8zJ1xuICAgICAgICAgID8gJ1Ntb290aCBTdGFybGlnaHQgVG9uaWMnXG4gICAgICAgICAgOiBzb2x1dGVJZCA9PT0gJ3N1Y3Jvc2UnXG4gICAgICAgICAgPyAnQ2xlYXIgQW1iZXIgVGVhJ1xuICAgICAgICAgIDogJ0ljZWQgU2VhIFNhbHQgU3ByaXR6JztcbiAgICB9IGVsc2UgaWYgKHJvbGwgPCAwLjgyIHx8IHNoaWZ0ID09PSAxKSB7XG4gICAgICB0YXJnZXRTdGF0ZSA9ICdzYXR1cmF0ZWQnO1xuICAgICAgY29uc3QgY2hvaWNlczogU29sdXRlSWRbXSA9IFsnbmFjbCcsICdzdWNyb3NlJywgJ2tubzMnXTtcbiAgICAgIHNvbHV0ZUlkID0gY2hvaWNlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjaG9pY2VzLmxlbmd0aCldO1xuICAgICAgdGFyZ2V0VGVtcEMgPSBzb2x1dGVJZCA9PT0gJ25hY2wnID8gNTAgOiAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IDU1IDogNzApO1xuICAgICAgZHJpbmtOYW1lID1cbiAgICAgICAgc29sdXRlSWQgPT09ICduYWNsJ1xuICAgICAgICAgID8gJ1NhdHVyYXRlZCBCcmluZSBFbGl4aXInXG4gICAgICAgICAgOiBzb2x1dGVJZCA9PT0gJ3N1Y3Jvc2UnXG4gICAgICAgICAgPyAnU2F0dXJhdGVkIFN1Z2FyIFN5cnVwJ1xuICAgICAgICAgIDogJ1N0YXJsaWdodCBHZW9kZSBUZWEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0YXJnZXRTdGF0ZSA9ICdzdXBlcnNhdHVyYXRlZCc7XG4gICAgICBzb2x1dGVJZCA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAnc3Vjcm9zZScgOiAna25vMyc7XG4gICAgICB0YXJnZXRUZW1wQyA9IDI1O1xuICAgICAgZHJpbmtOYW1lID1cbiAgICAgICAgc29sdXRlSWQgPT09ICdzdWNyb3NlJyA/ICdSb2NrIENhbmR5IFNrZXdlcnMnIDogJ0Zyb3N0IFN0YXJsaWdodCBDYW5keSc7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYmFzZVBheSA9XG4gICAgdGFyZ2V0U3RhdGUgPT09ICdzdXBlcnNhdHVyYXRlZCcgPyA0MiA6IHRhcmdldFN0YXRlID09PSAnc2F0dXJhdGVkJyA/IDI2IDogMTg7XG4gIGNvbnN0IHRpcEJvbnVzID0gaXNWaXAgPyAyOCA6IDEwO1xuICBjb25zdCB0ZW1wVG9sZXJhbmNlQyA9IGlzVmlwID8gOCA6IDExO1xuICAvLyBHZW5lcm91cyBwYXRpZW5jZSBzbyBwbGF5ZXJzIGNhbiByZWFkIHRoZSBjdXJ2ZSB0aG91Z2h0ZnVsbHksIHRpZ2h0ZXIgZm9yIFZJUHNcbiAgY29uc3QgbWF4UGF0aWVuY2VTZWMgPSBpc1ZpcFxuICAgID8gTWF0aC5tYXgoMzYsIDUyIC0gc2hpZnQgKiAyKVxuICAgIDogTWF0aC5tYXgoNDQsIDYyIC0gc2hpZnQgKiAyKTtcblxuICByZXR1cm4ge1xuICAgIGN1c3RvbWVyTmFtZSxcbiAgICBwb3J0cmFpdEZyYW1lLFxuICAgIG1heFBhdGllbmNlU2VjLFxuICAgIG9yZGVyOiB7XG4gICAgICBpZCxcbiAgICAgIGRyaW5rTmFtZSxcbiAgICAgIHNvbHV0ZUlkLFxuICAgICAgdGFyZ2V0U3RhdGUsXG4gICAgICB0YXJnZXRUZW1wQyxcbiAgICAgIHRlbXBUb2xlcmFuY2VDLFxuICAgICAgYmFzZVBheSxcbiAgICAgIHRpcEJvbnVzLFxuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgY2FmZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgVVBHUkFERVMgfSBmcm9tICcuLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBoYXB0aWNUYXAsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IFNhdmVEYXRhLCBTaGlmdFN1bW1hcnksIFVwZ3JhZGVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFNob3BTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgX2NvbnRpbnVpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2aWduZXR0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcm9vdENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3VtbWFyeSE6IFNoaWZ0U3VtbWFyeTtcbiAgcHJpdmF0ZSBzYXZlITogU2F2ZURhdGE7XG4gIHByaXZhdGUgd2FsbGV0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU2hvcFNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgc3VtbWFyeT86IFNoaWZ0U3VtbWFyeSB9KTogdm9pZCB7XG4gICAgdGhpcy5fY29udGludWluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlJykgfHwgc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zdW1tYXJ5ID0gZGF0YT8uc3VtbWFyeSB8fCB7XG4gICAgICBzaGlmdDogdGhpcy5zYXZlLnNoaWZ0LFxuICAgICAgb3JkZXJzU2VydmVkOiAwLFxuICAgICAgdmlwc1NlcnZlZDogMCxcbiAgICAgIHNwaWxsc0NyZWF0ZWQ6IDAsXG4gICAgICBzcGlsbHNDbGVhbmVkOiAwLFxuICAgICAgY29pbnNFYXJuZWQ6IDAsXG4gICAgICB0b3RhbENvaW5zOiB0aGlzLnNhdmUuY29pbnMsXG4gICAgfTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NhZmVfYmcnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnZpZ25ldHRlID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDE2MGQwOCwgMC43Mikuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yb290Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5idWlsZFNob3BVSSgpO1xuXG4gICAgdGhpcy5yZWxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5yZWxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICdzaG9wJztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNvaW5zID0gdGhpcy5zYXZlLmNvaW5zO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2hpZnQgPSB0aGlzLnNhdmUuc2hpZnQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNob3BVSSgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3RDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgcGFuZWxXID0gNzgwO1xuICAgIGNvbnN0IHBhbmVsSCA9IDQ3MDtcbiAgICBjb25zdCBvdXRlciA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCBwYW5lbFcgKyAxMCwgcGFuZWxIICsgMTAsIDB4ZDRhNDVhLCAwLjk2KTtcbiAgICBjb25zdCBpbm5lciA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHBhbmVsVywgcGFuZWxILCAweDIzMTUwZCwgMC45NilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDhhNWUyZik7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE5OCwgYFNoaWZ0ICR7dGhpcy5zdW1tYXJ5LnNoaWZ0fSBDb21wbGV0ZSBcdTIwMTQgQ29uZmVjdGlvbmVyJ3MgU2hvcGAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlNmI4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0c0JhciA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIC0xNTIsIDcyMCwgMzgsIDB4MzUyMjE2LCAwLjk1KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4ODQ1ZDMyKTtcblxuICAgIGNvbnN0IHN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgLTEyMCxcbiAgICAgICAgLTE1MixcbiAgICAgICAgYFNlcnZlZDogJHt0aGlzLnN1bW1hcnkub3JkZXJzU2VydmVkfSAgIHwgICBWSVBzOiAke3RoaXMuc3VtbWFyeS52aXBzU2VydmVkfSAgIHwgICBTaGlmdCBUaXBzOiArJHt0aGlzLnN1bW1hcnkuY29pbnNFYXJuZWR9Z2AsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjNkOGE3JyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy53YWxsZXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDI2MCwgLTE1MiwgYFdhbGxldDogJHt0aGlzLnNhdmUuY29pbnN9IGNvaW5zYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxUaXRsZSwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQyNWEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQoW291dGVyLCBpbm5lciwgaGVhZGVyLCBzdGF0c0Jhciwgc3RhdHNUZXh0LCB0aGlzLndhbGxldFRleHRdKTtcblxuICAgIC8vIDJ4MiB1cGdyYWRlIGNhcmRzXG4gICAgVVBHUkFERVMuZm9yRWFjaCgodXBnLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbCA9IGlkeCAlIDI7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGlkeCAvIDIpO1xuICAgICAgY29uc3QgY3ggPSBjb2wgPT09IDAgPyAtMTgyIDogMTgyO1xuICAgICAgY29uc3QgY3kgPSByb3cgPT09IDAgPyAtNTIgOiA2NjtcbiAgICAgIGNvbnN0IG93bmVkID0gdGhpcy5zYXZlLnVwZ3JhZGVzW3VwZy5pZF07XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSB0aGlzLnNhdmUuY29pbnMgPj0gdXBnLmNvc3QgJiYgIW93bmVkO1xuXG4gICAgICBjb25zdCBjYXJkID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShjeCwgY3ksIDM0NCwgMTAyLCBvd25lZCA/IDB4MjYzNTI0IDogMHgzMjFmMTQsIDAuOTgpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBvd25lZCA/IDB4NzRjNjdhIDogY2FuQWZmb3JkID8gMHhlMGFhNTYgOiAweDZiNGIyYSk7XG5cbiAgICAgIGNvbnN0IGJhZGdlQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGN4IC0gMTI4LCBjeSAtIDI2LCA2NiwgMjQsIG93bmVkID8gMHgzZjdhNDQgOiAweDVjM2ExZSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIG93bmVkID8gMHg5ZWYwYTQgOiAweGQ0YTQ1YSk7XG4gICAgICBjb25zdCBiYWRnZVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4IC0gMTI4LCBjeSAtIDI2LCB1cGcuYmFkZ2UsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmMGNjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBuYW1lVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3ggLSA4NiwgY3kgLSAyNiwgdXBnLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxUaXRsZSwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmNlNmI4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBjb25zdCBkZXNjVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3ggLSAxNTgsIGN5ICsgMTIsIHVwZy5kZXNjcmlwdGlvbiwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNkOWJlOTQnLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAyMjIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBjb25zdCBidXlCdG4gPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAgIGN4ICsgMTE2LFxuICAgICAgICAgIGN5ICsgMTQsXG4gICAgICAgICAgOTQsXG4gICAgICAgICAgNDAsXG4gICAgICAgICAgb3duZWQgPyAweDM1NTkzOSA6IGNhbkFmZm9yZCA/IDB4ZDk4YTJiIDogMHg0YjM4MmFcbiAgICAgICAgKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgb3duZWQgPyAweDhiZTI5MSA6IGNhbkFmZm9yZCA/IDB4ZmZlMDk2IDogMHg3NTU5NDMpO1xuXG4gICAgICBjb25zdCBidXlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4ICsgMTE2LCBjeSArIDE0LCBvd25lZCA/ICdPV05FRCcgOiBgJHt1cGcuY29zdH0gXHVEODNFXHVERTk5YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogb3duZWQgPyAnI2M2ZjhjOScgOiBjYW5BZmZvcmQgPyAnIzIxMTIwNicgOiAnIzljODY3MicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgaWYgKGNhbkFmZm9yZCkge1xuICAgICAgICBidXlCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBidXlCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gYnV5QnRuLnNldEZpbGxTdHlsZSgweGYwYTEzYSkpO1xuICAgICAgICBidXlCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBidXlCdG4uc2V0RmlsbFN0eWxlKDB4ZDk4YTJiKSk7XG4gICAgICAgIGJ1eUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnB1cmNoYXNlVXBncmFkZSh1cGcuaWQsIHVwZy5jb3N0KSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQoW2NhcmQsIGJhZGdlQmcsIGJhZGdlVHh0LCBuYW1lVHh0LCBkZXNjVHh0LCBidXlCdG4sIGJ1eUxhYmVsXSk7XG4gICAgfSk7XG5cbiAgICAvLyBOZXh0IFNoaWZ0IENUQVxuICAgIGNvbnN0IG5leHRTaGlmdE51bSA9IHRoaXMuc3VtbWFyeS5zaGlmdCArIDE7XG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDE4MCwgMjcwLCA1MiwgMHgzZTliNWMpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhiY2Y1Y2MpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IG5leHRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTgwLCBgU3RhcnQgU2hpZnQgJHtuZXh0U2hpZnROdW19YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxUaXRsZSwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIG5leHRCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gbmV4dEJ0bi5zZXRGaWxsU3R5bGUoMHg0Y2I1NmQpKTtcbiAgICBuZXh0QnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gbmV4dEJ0bi5zZXRGaWxsU3R5bGUoMHgzZTliNWMpKTtcbiAgICBuZXh0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLl9jb250aW51aW5nKSByZXR1cm47XG4gICAgICB0aGlzLl9jb250aW51aW5nID0gdHJ1ZTtcbiAgICAgIGNhZmVBdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfY2xpY2snLCAwLjYpO1xuICAgICAgdGhpcy5zYXZlLnNoaWZ0ID0gbmV4dFNoaWZ0TnVtO1xuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmUnLCB0aGlzLnNhdmUpO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdDYWZlU2NlbmUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQoW25leHRCdG4sIG5leHRUeHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVyY2hhc2VVcGdyYWRlKGlkOiBVcGdyYWRlSWQsIGNvc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmUudXBncmFkZXNbaWRdIHx8IHRoaXMuc2F2ZS5jb2lucyA8IGNvc3QpIHJldHVybjtcbiAgICB0aGlzLnNhdmUuY29pbnMgLT0gY29zdDtcbiAgICB0aGlzLnNhdmUudXBncmFkZXNbaWRdID0gdHJ1ZTtcbiAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZScsIHRoaXMuc2F2ZSk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgY2FmZUF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9zZXJ2ZV9nb29kJywgMC42KTtcbiAgICBoYXB0aWNUYXAoMTYpO1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuY29pbnMgPSB0aGlzLnNhdmUuY29pbnM7XG4gICAgfVxuICAgIHRoaXMuYnVpbGRTaG9wVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy52aWduZXR0ZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG5cbiAgICBjb25zdCBzID0gTWF0aC5taW4oKHcgLSAyOCkgLyA4MTAsIChoIC0gMjgpIC8gNTAwLCAxLjEyKTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShzKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNhZmVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgcGVyc2lzdFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBfc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2aWduZXR0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgY2FyZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmFyaXN0YUltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBqYXJTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlczogeyBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLl9zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLmphclNwcml0ZXMgPSBbXTtcblxuICAgIGNvbnN0IHNhdmU6IFNhdmVEYXRhID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmUnKSB8fCBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2FmZV9iZycpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudmlnbmV0dGUgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MTYwZDA4LCAwLjU2KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEZsb2F0aW5nIHdhcm0gY3J5c3RhbCBkdXN0IHNwYXJrbGVzXG4gICAgY29uc3QgY29sb3JzID0gWzB4ZmZiODRkLCAweDZjZTVmZiwgMHhmZjkwODAsIDB4ZmZmMGMyXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFyYyA9IHRoaXMuYWRkLmNpcmNsZShcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig0MCwgTWF0aC5tYXgoMjAwLCB0aGlzLnNjYWxlLndpZHRoIC0gNDApKSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig0MCwgTWF0aC5tYXgoMjAwLCB0aGlzLnNjYWxlLmhlaWdodCAtIDQwKSksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMiwgNCksXG4gICAgICAgIGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIDAuNTVcbiAgICAgICk7XG4gICAgICB0aGlzLnNwYXJrbGVzLnB1c2goe1xuICAgICAgICBnZng6IGFyYyxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtOCwgOCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE2LCAtNiksXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNhcmRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyBXYXJtIHdhbG51dCAmIGJyYXNzIG1haW4gdGl0bGUgZnJhbWVcbiAgICBjb25zdCBwYW5lbFcgPSA2NjA7XG4gICAgY29uc3QgcGFuZWxIID0gMzgwO1xuICAgIGNvbnN0IG91dGVyRnJhbWUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBwYW5lbFcgKyAxMCwgcGFuZWxIICsgMTAsIDB4ZDRhNDVhLCAwLjk1KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGlubmVyQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBwYW5lbFcsIHBhbmVsSCwgMHgyNDE2MGUsIDAuOTQpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDhkNjMzMik7XG5cbiAgICB0aGlzLmJhcmlzdGFJbWcgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKC0yMTUsIDIyLCAnYmFyaXN0YScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTY2FsZSgwLjg0KTtcblxuICAgIC8vIFRocmVlIHRpbnkgc2hpbW1lcmluZyBqYXJzIGJlbG93IGJhcmlzdGFcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgamFyID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZSgtMjY1ICsgaSAqIDUwLCAxMzIsICdqYXJzJywgaSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI0KTtcbiAgICAgIHRoaXMuamFyU3ByaXRlcy5wdXNoKGphcik7XG4gICAgfVxuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDg1LCAtMTI0LCAnU29sdWJpbGl0eSBDdXJ2ZSBDYWZcdTAwRTknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbFRpdGxlLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZTZiOCcsXG4gICAgICAgIHN0cm9rZTogJyMzYzIxMGYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCg4NSwgLTc2LCAnQnJldyBjcnlzdGFsIHJvY2sgY2FuZHkgJiBzcGVjaWFsdHkgdG9uaWNzIG9uIGEgbGl2ZSBzb2x1YmlsaXR5IGN1cnZlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNlNmM5OWInLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA0MTAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyAzIGNvbmNpc2UgY2hlbWlzdHJ5IHN0YXRlIGxlZ2VuZCBjaGlwc1xuICAgIGNvbnN0IGxlZ2VuZEl0ZW1zID0gW1xuICAgICAgeyBsYWJlbDogJ0JlbG93IEN1cnZlICBcdTIxOTIgIFNtb290aCBVbnNhdHVyYXRlZCBUb25pYycsIGNvbG9yOiAnIzhjZDlmZicgfSxcbiAgICAgIHsgbGFiZWw6ICdPbiBDdXJ2ZSAgICAgICBcdTIxOTIgIFNhdHVyYXRlZCBFcXVpbGlicml1bSBDcnlzdGFscycsIGNvbG9yOiAnI2ZmZDQ3MCcgfSxcbiAgICAgIHsgbGFiZWw6ICdTbG93LUNvb2wgQWJvdmUgXHUyMTkyICBTdXBlcnNhdHVyYXRlZCBSb2NrIENhbmR5IScsIGNvbG9yOiAnI2ZmOWRlMicgfSxcbiAgICBdO1xuICAgIGNvbnN0IGxlZ2VuZE9ianM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgICBsZWdlbmRJdGVtcy5mb3JFYWNoKChpdGVtLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHkgPSAtMjIgKyBpZHggKiAzNDtcbiAgICAgIGNvbnN0IGNoaXBCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoODUsIHksIDQwNCwgMjgsIDB4MzUyMjE2LCAwLjk1KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMSwgMHg3YTU0MmQpO1xuICAgICAgY29uc3QgY2hpcFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDg1LCB5LCBpdGVtLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiBpdGVtLmNvbG9yLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBsZWdlbmRPYmpzLnB1c2goY2hpcEJnLCBjaGlwVHh0KTtcbiAgICB9KTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0bkxhYmVsID0gc2F2ZS5zaGlmdCA+IDEgPyBgQ29udGludWUgU2hpZnQgJHtzYXZlLnNoaWZ0fWAgOiAnT3BlbiBDYWZcdTAwRTknO1xuICAgIGNvbnN0IHN0YXJ0QnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSg4NSwgMTA4LCAyNTAsIDU0LCAweGQ5OGEyYilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZmZTQ5ZSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3Qgc3RhcnRCdG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoODUsIDEwOCwgYnRuTGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsVGl0bGUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNXB4JyxcbiAgICAgICAgY29sb3I6ICcjMjIxMjA2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBzdGFydEJ0bkJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIHN0YXJ0QnRuQmcuc2V0RmlsbFN0eWxlKDB4ZjBhMTNhKTtcbiAgICAgIHN0YXJ0QnRuQmcuc2V0U2NhbGUoMS4wMyk7XG4gICAgICBzdGFydEJ0blR4dC5zZXRTY2FsZSgxLjAzKTtcbiAgICB9KTtcbiAgICBzdGFydEJ0bkJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgc3RhcnRCdG5CZy5zZXRGaWxsU3R5bGUoMHhkOThhMmIpO1xuICAgICAgc3RhcnRCdG5CZy5zZXRTY2FsZSgxKTtcbiAgICAgIHN0YXJ0QnRuVHh0LnNldFNjYWxlKDEpO1xuICAgIH0pO1xuICAgIHN0YXJ0QnRuQmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydENhZmUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FyZENvbnRhaW5lci5hZGQoW1xuICAgICAgb3V0ZXJGcmFtZSxcbiAgICAgIGlubmVyQmcsXG4gICAgICB0aGlzLmJhcmlzdGFJbWcsXG4gICAgICAuLi50aGlzLmphclNwcml0ZXMsXG4gICAgICB0aXRsZVRleHQsXG4gICAgICBzdWJUZXh0LFxuICAgICAgLi4ubGVnZW5kT2JqcyxcbiAgICAgIHN0YXJ0QnRuQmcsXG4gICAgICBzdGFydEJ0blR4dCxcbiAgICBdKTtcblxuICAgIGlmIChzYXZlLnNoaWZ0ID4gMSB8fCBzYXZlLmNvaW5zID4gMCkge1xuICAgICAgY29uc3QgcmVzZXRUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCg4NSwgMTU0LCAnTmV3IEdhbWUgKFJlc2V0IFByb2dyZXNzKScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjY2JiMDhhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICByZXNldFR4dC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiByZXNldFR4dC5zZXRDb2xvcignI2ZmZTViNCcpKTtcbiAgICAgIHJlc2V0VHh0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4gcmVzZXRUeHQuc2V0Q29sb3IoJyNjYmIwOGEnKSk7XG4gICAgICByZXNldFR4dC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZyZXNoID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgICAgIGZyZXNoLm11dGVkID0gc2F2ZS5tdXRlZDtcbiAgICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmUnLCBmcmVzaCk7XG4gICAgICAgIHBlcnNpc3RTYXZlRGF0YShmcmVzaCk7XG4gICAgICAgIHRoaXMuc3RhcnRDYWZlKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2FyZENvbnRhaW5lci5hZGQocmVzZXRUeHQpO1xuICAgIH1cblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0IHRvIHN0YXJ0IGltbWVkaWF0ZWx5XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLnN0YXJ0Q2FmZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuc3RhcnRDYWZlKCkpO1xuXG4gICAgdGhpcy5yZWxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5yZWxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zaGlmdCA9IHNhdmUuc2hpZnQ7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jb2lucyA9IHNhdmUuY29pbnM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydENhZmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuX3N0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5fc3RhcnRpbmcgPSB0cnVlO1xuICAgIGNhZmVBdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBjYWZlQXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC42KTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdDYWZlU2NlbmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy52aWduZXR0ZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG5cbiAgICBjb25zdCBjYXJkU2NhbGUgPSBNYXRoLm1pbigodyAtIDMyKSAvIDY5MCwgKGggLSAzMikgLyA0MTAsIDEuMTUpO1xuICAgIHRoaXMuY2FyZENvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGNhcmRTY2FsZSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gZGVsdGEgLyAxMDAwO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBzLnBoYXNlICs9IGR0ICogMi4yO1xuICAgICAgcy5nZngueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLmdmeC55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMuZ2Z4LnNldEFscGhhKDAuMjggKyAwLjM1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHMucGhhc2UpKSk7XG4gICAgICBpZiAocy5nZngueSA8IC0xMCkge1xuICAgICAgICBzLmdmeC55ID0gaCArIDEwO1xuICAgICAgICBzLmdmeC54ID0gUGhhc2VyLk1hdGguQmV0d2VlbigyMCwgTWF0aC5tYXgoMTAwLCB3IC0gMjApKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDY25CLE1BQU0sbUJBQU4sTUFBdUI7QUFBQSxJQUNiLE1BQXFDO0FBQUEsSUFDckMsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBQ1gsZUFBZTtBQUFBLElBRXZCLFNBQVMsT0FBcUIsT0FBc0I7QUFDbEQsV0FBSyxRQUFRO0FBQ2IsWUFBTSxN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Q0wsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsY0FBYztBQUFBLE1BQ2Qsa0JBQWtCO0FBQUEsTUFDbEIsY0FBYztBQUFBLE1BQ2QsT0FBTztBQUFBLE1BQ1AsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUN2QjtBQUFBLElBQ0EsSUFBSSxTQUF1QjtBQUN6QixZQUFNLE9BQU8sV0FBVyxNQUFNLFNBQVMsV0FBVztBQUNsRCxVQUFJLFFBQVEsS0FBSyxNQUFNLFNBQVMsR0FBRztBQUNqQyxhQUFLLFFBQVEsT0FBTztBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBYztBQUNaLFlBQU0sU0FBUyxXQUFXLE1BQU0sVUFBVSxJQUFJO0FBQzlDLGlCQUFXLEtBQUssUUFBUTtBQUN0QixVQUFFLE1BQU0sTUFBTTtBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLElBQ0EsU0FBZTtBQUNiLFlBQU0sU0FBUyxXQUFXLE1BQU0sVUFBVSxLQUFLLEVBQUUsT0FBTyxDQUFDLE1BQU0sRUFBRSxNQUFNLFNBQVMsQ0FBQztBQUNqRixpQkFBVyxLQUFLLFFBQVE7QUFDdEIsVUFBRSxNQUFNLE9BQU87QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLGFBQWEsU0FBdUI7QUFDbEMsWUFBTSxPQUFPLFdBQVcsTUFBTSxTQUFTLFdBQVc7QUFDbEQsVUFBSSxRQUFRLEtBQUssTUFBTSxTQUFTLEdBQUc7QUFDakMsYUFBSyxpQkFBaUIsT0FBTztBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAic2F0IiwgInBheW91dCIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
