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

  // ../tmp/pf-build-phaser-shim-4FSxO4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-4FSxO4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_URLS = {
    bellows: "assets/audio/sfx_bellows.wav",
    sizzle: "assets/audio/sfx_sizzle.wav",
    pop: "assets/audio/sfx_pop.wav",
    squirt: "assets/audio/sfx_squirt.wav",
    raccoon: "assets/audio/sfx_raccoon.wav",
    recall: "assets/audio/sfx_recall.wav",
    chime: "assets/audio/sfx_chime.wav",
    success: "assets/audio/sfx_success.wav",
    error: "assets/audio/sfx_error.wav"
  };
  var SoundManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    muted = false;
    unlocked = false;
    loadingStarted = false;
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
        if (this.bgmEl && !this.muted && this.bgmEl.paused) {
          void this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            void this.ctx.resume();
          }
        }
      } catch {
        this.ctx = null;
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadBuffers();
      }
      if (!this.bgmEl) {
        const el = new Audio("assets/audio/campfire_bgm.mp3");
        el.loop = true;
        el.volume = 0.34;
        this.bgmEl = el;
      }
      if (!this.muted) {
        void this.bgmEl.play().catch(() => {
        });
      }
    }
    async preloadBuffers() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_URLS);
      await Promise.all(
        entries.map(async ([key, url]) => {
          try {
            const res = await fetch(url);
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(key, decoded);
          } catch {
          }
        })
      );
    }
    playSfx(key, volume = 0.72) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        if (this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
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
    setMuted(mute) {
      this.muted = mute;
      if (this.bgmEl) {
        if (mute) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          void this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };

  // src/platform.ts
  var memStore = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "calorimeter_campfire_progress_v1";
  async function loadProgress() {
    const fallback = { starsByChallenge: {}, bestScore: 0 };
    try {
      if (window.pillowfort?.storage) {
        const data = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, fallback),
          new Promise((resolve) => setTimeout(() => resolve(fallback), 800))
        ]);
        if (data && typeof data === "object") {
          return {
            starsByChallenge: data.starsByChallenge ?? {},
            bestScore: typeof data.bestScore === "number" ? data.bestScore : 0
          };
        }
        return fallback;
      }
      const raw = window.localStorage.getItem(STORAGE_KEY) ?? memStore.get(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        starsByChallenge: parsed.starsByChallenge ?? {},
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0
      };
    } catch {
      const raw = memStore.get(STORAGE_KEY);
      if (!raw) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    }
  }
  async function saveProgress(progress) {
    const serialized = JSON.stringify(progress);
    memStore.set(STORAGE_KEY, serialized);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(STORAGE_KEY, progress);
        return;
      }
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }

  // src/scenes/CampsiteScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics/calorimetry.ts
  var WATER_SPECIFIC_HEAT = 4.184;
  var AMBIENT_TEMP_C = 20;
  var MATERIALS = {
    water: {
      id: "water",
      name: "Water Capsule",
      symbol: "H\u2082O",
      specificHeat: 4.184,
      baseTint: 16777215,
      spriteKey: "water_flask",
      description: "Sealed thermal water reference flask (c = 4.184 J/g\xB0C)."
    },
    aluminum: {
      id: "aluminum",
      name: "Aluminum",
      symbol: "Al",
      specificHeat: 0.897,
      baseTint: 14213866,
      spriteKey: "ingot_raw",
      description: "Lightweight silvery metal with high specific heat (0.897 J/g\xB0C)."
    },
    iron: {
      id: "iron",
      name: "Iron",
      symbol: "Fe",
      specificHeat: 0.449,
      baseTint: 10133672,
      spriteKey: "ingot_raw",
      description: "Dense forged dark-gray metal with moderate specific heat (0.449 J/g\xB0C)."
    },
    copper: {
      id: "copper",
      name: "Copper",
      symbol: "Cu",
      specificHeat: 0.385,
      baseTint: 14261112,
      spriteKey: "ingot_raw",
      description: "Conductive reddish-bronze metal with low specific heat (0.385 J/g\xB0C)."
    }
  };
  var CHALLENGES = [
    {
      id: 1,
      title: "Sample #1: Unknown Light Ingot",
      mode: "identify",
      subtitle: "Heat this 200 g mystery ore, drop it into 100 g water, and deduce its specific heat (c).",
      materialId: "aluminum",
      blockMassG: 200,
      waterMassG: 100,
      waterInitialC: 20
    },
    {
      id: 2,
      title: "Bath #1: Warm Mineral Soak",
      mode: "thermal_bath",
      subtitle: "Brew a 35.0\xB0C bath (\xB12.0\xB0C; 3\u2605 within \xB10.8\xB0C) using 150 g Aluminum in 120 g water.",
      materialId: "aluminum",
      blockMassG: 150,
      waterMassG: 120,
      waterInitialC: 20,
      targetTempC: 35,
      toleranceC: 2,
      perfectToleranceC: 0.8
    },
    {
      id: 3,
      title: "Sample #2: Heavy Forge Ore",
      mode: "identify",
      subtitle: "Identify this 250 g unknown ingot by measuring T_eq in 100 g water at 20.0\xB0C.",
      materialId: "iron",
      blockMassG: 250,
      waterMassG: 100,
      waterInitialC: 20
    },
    {
      id: 4,
      title: "Bath #2: Copper Tempering Bath",
      mode: "thermal_bath",
      subtitle: "Brew a 32.0\xB0C bath (\xB11.8\xB0C; 3\u2605 within \xB10.7\xB0C) using 200 g Copper in 100 g water.",
      materialId: "copper",
      blockMassG: 200,
      waterMassG: 100,
      waterInitialC: 20,
      targetTempC: 32,
      toleranceC: 1.8,
      perfectToleranceC: 0.7
    },
    {
      id: 5,
      title: "Sample #3: Riverbed Ingot",
      mode: "identify",
      subtitle: "Test this 220 g mystery ore in 100 g water. Watch out for curious raccoons!",
      materialId: "copper",
      blockMassG: 220,
      waterMassG: 100,
      waterInitialC: 20
    },
    {
      id: 6,
      title: "Bath #3: Reference Water Bath",
      mode: "thermal_bath",
      subtitle: "Brew a 44.0\xB0C bath (\xB11.5\xB0C; 3\u2605 within \xB10.6\xB0C) using the 100 g Water Capsule in 150 g water.",
      materialId: "water",
      blockMassG: 100,
      waterMassG: 150,
      waterInitialC: 20,
      targetTempC: 44,
      toleranceC: 1.5,
      perfectToleranceC: 0.6
    }
  ];
  function computeEquilibriumTemp(mBlockG, cBlock, tBlockInitialC, mWaterG, tWaterInitialC) {
    const num = mBlockG * cBlock * tBlockInitialC + mWaterG * WATER_SPECIFIC_HEAT * tWaterInitialC;
    const den = mBlockG * cBlock + mWaterG * WATER_SPECIFIC_HEAT;
    return num / den;
  }
  function computeWaterHeatJ(mWaterG, tWaterInitialC, tWaterCurrentC) {
    return mWaterG * WATER_SPECIFIC_HEAT * (tWaterCurrentC - tWaterInitialC);
  }
  function deduceSpecificHeat(mWaterG, tWaterInitialC, tEqC, mBlockG, tBlockInitialC) {
    const dTBlock = tBlockInitialC - tEqC;
    const dTWater = tEqC - tWaterInitialC;
    if (dTBlock <= 1 || dTWater <= 0.2) return null;
    return mWaterG * WATER_SPECIFIC_HEAT * dTWater / (mBlockG * dTBlock);
  }
  function computeRequiredBlockTemp(mBlockG, cBlock, mWaterG, tWaterInitialC, targetEqC) {
    return targetEqC + mWaterG * WATER_SPECIFIC_HEAT * (targetEqC - tWaterInitialC) / (mBlockG * cBlock);
  }
  function computeHeatTint(tempC, baseTint, isMystery) {
    const neutralBase = isMystery ? 12765391 : baseTint;
    if (tempC <= 40) return neutralBase;
    const t = Math.min(1, Math.max(0, (tempC - 40) / 170));
    const r0 = neutralBase >> 16 & 255;
    const g0 = neutralBase >> 8 & 255;
    const b0 = neutralBase & 255;
    const r1 = 255;
    const g1 = Math.round(92 + 78 * t);
    const b1 = Math.round(16 + 24 * t * t);
    const r = Math.round(r0 + (r1 - r0) * t);
    const g = Math.round(g0 + (g1 - g0) * t);
    const b = Math.round(b0 + (b1 - b0) * t);
    return r << 16 | g << 8 | b;
  }

  // src/scenes/CampsiteScene.ts
  var CampsiteScene = class extends import_phaser.default.Scene {
    soundMgr;
    callbacks;
    progress = { starsByChallenge: {}, bestScore: 0 };
    // Layout anchors (computed dynamically on resize)
    worldW = 1280;
    worldH = 720;
    benchTopY = 500;
    fireGratePos = { x: 250, y: 490 };
    benchPadPos = { x: 520, y: 470 };
    calPos = { x: 640, y: 455 };
    calDropZone = new import_phaser.default.Geom.Rectangle(0, 0, 120, 160);
    fireDropZone = new import_phaser.default.Geom.Rectangle(0, 0, 180, 150);
    trayDropZone = new import_phaser.default.Geom.Rectangle(0, 0, 130, 100);
    tongsHomePos = { x: 750, y: 475 };
    trayPos = { x: 840, y: 475 };
    squirtPos = { x: 430, y: 460 };
    bellowsPos = { x: 115, y: 545 };
    // Display objects
    bg;
    fireGlow;
    metallurgist;
    campfireHearth;
    bellows;
    workbench;
    calorimeter;
    sampleSprite;
    sampleGlow;
    sampleLabel;
    sortingTray;
    labTongs;
    squirtBottle;
    raccoon;
    raccoonBubble;
    // Diegetic meters & labels drawn in canvas
    meterGfx;
    thermoText;
    fireHeatText;
    bellowsPrompt;
    trayPrompt;
    // Particles & scattered ores
    particles = [];
    scatteredSamples = [];
    // Core simulation state
    screen = "title";
    challengeIndex = 0;
    challenge = CHALLENGES[0];
    sampleLocation = "bench";
    blockTempC = AMBIENT_TEMP_C;
    blockDropTempC = null;
    waterTempC = AMBIENT_TEMP_C;
    waterInitialC = AMBIENT_TEMP_C;
    targetEqTempC = null;
    equilibrating = false;
    equilibrated = false;
    eqElapsed = 0;
    fireHeat = 32;
    // 0..100
    pressure = 0;
    // 0..100
    curve = [];
    curveSampleAccum = 0;
    // Campsite event state
    raccoonActive = false;
    raccoonFleeing = false;
    raccoonTimer = 17;
    raccoonXRatio = 0.86;
    raccoonBobT = 0;
    mistakes = 0;
    score = 0;
    idleAnimT = 0;
    emberAccum = 0;
    steamAccum = 0;
    telemetryAccum = 0;
    isPaused = false;
    draggingTongs = false;
    bathEvaluated = false;
    // Resize listener ref for clean teardown
    boundResizeHandler;
    constructor() {
      super({ key: "CampsiteScene" });
    }
    configure(soundMgr, callbacks, progress) {
      this.soundMgr = soundMgr;
      this.callbacks = callbacks;
      this.progress = progress;
      this.score = progress.bestScore || 0;
    }
    preload() {
      this.load.image("campsite_bg", "assets/backgrounds/campsite_bg.png");
      this.load.image("metallurgist", "assets/sprites/metallurgist.png");
      this.load.image("campfire_hearth", "assets/sprites/campfire_hearth.png");
      this.load.image("bellows", "assets/sprites/bellows.png");
      this.load.image("workbench", "assets/sprites/workbench.png");
      this.load.image("calorimeter", "assets/sprites/calorimeter.png");
      this.load.image("ingot_raw", "assets/sprites/ingot_raw.png");
      this.load.image("water_flask", "assets/sprites/water_flask.png");
      this.load.image("squirt_bottle", "assets/sprites/squirt_bottle.png");
      this.load.image("sorting_tray", "assets/sprites/sorting_tray.png");
      this.load.image("lab_tongs", "assets/sprites/lab_tongs.png");
      this.load.image("raccoon", "assets/sprites/raccoon.png");
    }
    create() {
      this.particles = [];
      this.scatteredSamples = [];
      this.isPaused = false;
      this.draggingTongs = false;
      this.bg = this.add.image(0, 0, "campsite_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.fireGlow = this.add.circle(0, 0, 120, 16743209, 0.28).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(2);
      this.metallurgist = this.add.image(0, 0, "metallurgist").setOrigin(0.5, 1).setDepth(4);
      this.campfireHearth = this.add.image(0, 0, "campfire_hearth").setOrigin(0.5, 0.82).setDepth(6);
      this.bellows = this.add.image(0, 0, "bellows").setOrigin(0.5, 0.5).setDepth(10).setInteractive({ useHandCursor: true });
      this.workbench = this.add.image(0, 0, "workbench").setOrigin(0.5, 0.22).setDepth(8);
      this.calorimeter = this.add.image(0, 0, "calorimeter").setOrigin(0.5, 0.88).setDepth(12).setInteractive({ useHandCursor: true });
      this.squirtBottle = this.add.image(0, 0, "squirt_bottle").setOrigin(0.5, 0.88).setFlipX(true).setDepth(13).setInteractive({ useHandCursor: true });
      this.sortingTray = this.add.image(0, 0, "sorting_tray").setOrigin(0.5, 0.82).setDepth(11).setInteractive({ useHandCursor: true });
      this.labTongs = this.add.image(0, 0, "lab_tongs").setOrigin(0.5, 0.5).setDepth(14).setInteractive({ useHandCursor: true, draggable: true });
      this.sampleGlow = this.add.circle(0, 0, 44, 16739866, 0).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(14);
      this.sampleSprite = this.add.image(0, 0, "ingot_raw").setOrigin(0.5, 0.65).setDepth(15).setInteractive({ useHandCursor: true, draggable: true });
      this.sampleLabel = this.add.text(0, 0, "20.0\xB0C", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#fff6e3",
        backgroundColor: "rgba(42, 24, 14, 0.86)",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 1).setDepth(22);
      this.raccoon = this.add.image(0, 0, "raccoon").setOrigin(0.5, 0.88).setDepth(16).setVisible(false).setInteractive({ useHandCursor: true });
      this.raccoonBubble = this.add.text(0, 0, "!", {
        fontFamily: "Spectral, serif",
        fontSize: "22px",
        color: "#ffe074",
        stroke: "#3a1a08",
        strokeThickness: 4
      }).setOrigin(0.5, 1).setDepth(23).setVisible(false);
      this.meterGfx = this.add.graphics().setDepth(18);
      this.thermoText = this.add.text(0, 0, "20.0\xB0C", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#d9f7ff",
        backgroundColor: "rgba(22, 34, 42, 0.86)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 1).setDepth(21);
      this.fireHeatText = this.add.text(0, 0, "Coals 32%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#ffd49c",
        backgroundColor: "rgba(45, 22, 12, 0.84)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 0).setDepth(21);
      this.bellowsPrompt = this.add.text(0, 0, "Pump Bellows", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#ffe5b4",
        backgroundColor: "rgba(45, 26, 15, 0.82)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0).setDepth(21);
      this.trayPrompt = this.add.text(0, 0, "Sorting Tray", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#ffe5b4",
        backgroundColor: "rgba(45, 26, 15, 0.82)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0).setDepth(21);
      this.setupInteractions();
      this.layoutScene(this.scale.width, this.scale.height);
      this.boundResizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
        }
      });
      this.loadChallenge(0, false);
      this.emitTelemetry();
    }
    setupInteractions() {
      this.input.on("pointerdown", () => {
        this.soundMgr?.unlock();
      });
      this.bellows.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.pumpBellows();
      });
      this.input.keyboard?.on("keydown-B", () => {
        if (this.screen === "playing") this.pumpBellows();
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "playing") this.pumpBellows();
      });
      this.squirtBottle.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.spraySquirtBottle();
      });
      this.raccoon.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.spraySquirtBottle();
      });
      this.sortingTray.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        if (this.scatteredSamples.length > 0) {
          this.recallSamples();
        }
      });
      this.input.on(
        "dragstart",
        (_pointer, obj) => {
          if (this.screen !== "playing") return;
          this.soundMgr?.unlock();
          if (obj === this.sampleSprite && !this.equilibrating) {
            this.sampleLocation = "dragging";
            this.sampleSprite.setDepth(24);
            this.soundMgr?.playSfx("chime", 0.45);
          } else if (obj === this.labTongs) {
            this.draggingTongs = true;
            this.labTongs.setDepth(24);
            this.soundMgr?.playSfx("chime", 0.4);
          }
        }
      );
      this.input.on(
        "drag",
        (_pointer, obj, dragX, dragY) => {
          if (this.screen !== "playing") return;
          if (obj === this.sampleSprite && this.sampleLocation === "dragging") {
            this.sampleSprite.setPosition(dragX, dragY);
          } else if (obj === this.labTongs && this.draggingTongs) {
            this.labTongs.setPosition(dragX, dragY);
          }
        }
      );
      this.input.on(
        "dragend",
        (_pointer, obj) => {
          if (this.screen !== "playing") return;
          if (obj === this.sampleSprite && this.sampleLocation === "dragging") {
            this.sampleSprite.setDepth(15);
            const x = this.sampleSprite.x;
            const y = this.sampleSprite.y;
            if (import_phaser.default.Geom.Rectangle.Contains(this.calDropZone, x, y)) {
              this.dropSampleInCalorimeter();
            } else if (import_phaser.default.Geom.Rectangle.Contains(this.fireDropZone, x, y)) {
              this.moveSampleToFire();
            } else {
              this.sampleLocation = "bench";
              this.snapSampleToCurrentAnchor();
              this.soundMgr?.playSfx("chime", 0.35);
            }
            this.emitTelemetry();
          } else if (obj === this.labTongs && this.draggingTongs) {
            this.draggingTongs = false;
            this.labTongs.setDepth(14);
            const x = this.labTongs.x;
            const y = this.labTongs.y;
            if (import_phaser.default.Geom.Rectangle.Contains(this.trayDropZone, x, y)) {
              this.recallSamples();
            }
            this.tweens.add({
              targets: this.labTongs,
              x: this.tongsHomePos.x,
              y: this.tongsHomePos.y,
              duration: 220,
              ease: "Back.easeOut"
            });
          }
        }
      );
    }
    layoutScene(w, h) {
      this.worldW = Math.max(320, w);
      this.worldH = Math.max(240, h);
      const notebookReserve = w >= 920 ? 318 : w >= 720 ? 270 : 0;
      const playW = Math.max(460, w - notebookReserve);
      const scaleU = Math.min(playW / 940, h / 700);
      const bgTex = this.textures.get("campsite_bg").getSourceImage();
      const bgScale = Math.max(w / bgTex.width, h / bgTex.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const groundY = h * 0.84;
      this.benchTopY = groundY - 118 * scaleU;
      const hearthX = playW * 0.22;
      const hearthY = groundY + 8 * scaleU;
      this.campfireHearth.setPosition(hearthX, hearthY).setScale(0.52 * scaleU);
      this.fireGlow.setPosition(hearthX, hearthY - 46 * scaleU).setRadius(110 * scaleU);
      this.fireGratePos = { x: hearthX, y: hearthY - 82 * scaleU };
      this.fireDropZone.setTo(
        hearthX - 110 * scaleU,
        hearthY - 175 * scaleU,
        220 * scaleU,
        180 * scaleU
      );
      this.bellowsPos = { x: Math.max(58 * scaleU, playW * 0.085), y: hearthY - 18 * scaleU };
      this.bellows.setPosition(this.bellowsPos.x, this.bellowsPos.y).setScale(0.28 * scaleU);
      this.bellowsPrompt.setPosition(this.bellowsPos.x, this.bellowsPos.y + 42 * scaleU);
      this.fireHeatText.setPosition(hearthX, hearthY + 26 * scaleU);
      const benchX = playW * 0.65;
      this.workbench.setPosition(benchX, this.benchTopY).setScale(0.95 * scaleU, 0.78 * scaleU);
      this.metallurgist.setPosition(benchX - 145 * scaleU, this.benchTopY + 55 * scaleU).setScale(0.52 * scaleU);
      const propY = this.benchTopY + 12 * scaleU;
      this.squirtPos = { x: benchX - 190 * scaleU, y: propY + 4 * scaleU };
      this.squirtBottle.setPosition(this.squirtPos.x, this.squirtPos.y).setScale(0.32 * scaleU);
      this.benchPadPos = { x: benchX - 96 * scaleU, y: propY + 4 * scaleU };
      this.calPos = { x: benchX + 18 * scaleU, y: propY + 8 * scaleU };
      this.calorimeter.setPosition(this.calPos.x, this.calPos.y).setScale(0.38 * scaleU);
      this.calDropZone.setTo(
        this.calPos.x - 75 * scaleU,
        this.calPos.y - 175 * scaleU,
        150 * scaleU,
        185 * scaleU
      );
      this.tongsHomePos = { x: benchX + 128 * scaleU, y: propY - 16 * scaleU };
      if (!this.draggingTongs) {
        this.labTongs.setPosition(this.tongsHomePos.x, this.tongsHomePos.y).setScale(0.34 * scaleU);
      }
      this.trayPos = { x: benchX + 195 * scaleU, y: propY + 10 * scaleU };
      this.sortingTray.setPosition(this.trayPos.x, this.trayPos.y).setScale(0.24 * scaleU);
      this.trayDropZone.setTo(
        this.trayPos.x - 70 * scaleU,
        this.trayPos.y - 60 * scaleU,
        140 * scaleU,
        100 * scaleU
      );
      this.trayPrompt.setPosition(this.trayPos.x, this.trayPos.y + 24 * scaleU);
      const sampleScale = this.challenge.materialId === "water" ? 0.27 * scaleU : 0.28 * scaleU;
      this.sampleSprite.setScale(sampleScale);
      this.sampleGlow.setRadius(44 * scaleU);
      this.snapSampleToCurrentAnchor();
      this.raccoon.setScale(0.34 * scaleU);
      if (this.raccoonActive) {
        this.raccoon.setPosition(playW * this.raccoonXRatio, propY + 8 * scaleU);
      }
      for (const s of this.scatteredSamples) {
        if (!s.recalling) {
          s.sprite.setPosition(playW * s.baseXRatio, h * s.baseYRatio).setScale(0.15 * scaleU);
        }
      }
      this.drawDiegeticMeters();
    }
    startGame() {
      this.soundMgr?.unlock();
      this.soundMgr?.playSfx("chime", 0.65);
      this.screen = "playing";
      this.loadChallenge(this.challengeIndex, true);
    }
    loadChallenge(index, playChime = true) {
      this.challengeIndex = (index % CHALLENGES.length + CHALLENGES.length) % CHALLENGES.length;
      this.challenge = CHALLENGES[this.challengeIndex];
      this.sampleLocation = "bench";
      this.blockTempC = AMBIENT_TEMP_C;
      this.blockDropTempC = null;
      this.waterInitialC = this.challenge.waterInitialC;
      this.waterTempC = this.challenge.waterInitialC;
      this.targetEqTempC = null;
      this.equilibrating = false;
      this.equilibrated = false;
      this.eqElapsed = 0;
      this.fireHeat = 35;
      this.pressure = 0;
      this.curve = [];
      this.curveSampleAccum = 0;
      this.mistakes = 0;
      this.bathEvaluated = false;
      this.raccoonActive = false;
      this.raccoonFleeing = false;
      this.raccoon.setVisible(false);
      this.raccoonBubble.setVisible(false);
      this.raccoonTimer = 15 + this.challengeIndex % 3 * 3;
      this.clearScatteredSamples();
      const mat = MATERIALS[this.challenge.materialId];
      this.sampleSprite.setTexture(mat.spriteKey);
      this.sampleSprite.setAlpha(1);
      this.updateSampleVisuals();
      this.layoutScene(this.worldW, this.worldH);
      if (playChime) {
        this.soundMgr?.playSfx("chime", 0.55);
      }
      this.emitTelemetry();
    }
    resetWaterAndSample() {
      if (this.screen !== "playing") return;
      this.soundMgr?.playSfx("chime", 0.5);
      this.sampleLocation = "bench";
      this.blockTempC = AMBIENT_TEMP_C;
      this.blockDropTempC = null;
      this.waterTempC = this.challenge.waterInitialC;
      this.targetEqTempC = null;
      this.equilibrating = false;
      this.equilibrated = false;
      this.eqElapsed = 0;
      this.pressure = 0;
      this.curve = [];
      this.bathEvaluated = false;
      this.sampleSprite.setAlpha(1);
      this.snapSampleToCurrentAnchor();
      this.updateSampleVisuals();
      this.emitTelemetry();
    }
    pumpBellows() {
      this.soundMgr?.unlock();
      this.fireHeat = Math.min(100, this.fireHeat + 26);
      this.soundMgr?.playSfx("bellows", 0.78);
      this.tweens.killTweensOf(this.bellows);
      const baseSX = this.bellows.scaleX;
      const baseSY = this.bellows.scaleY;
      this.tweens.add({
        targets: this.bellows,
        scaleY: baseSY * 0.72,
        scaleX: baseSX * 1.12,
        duration: 95,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      for (let i = 0; i < 8; i++) {
        this.spawnParticle(
          this.bellowsPos.x + 42,
          this.bellowsPos.y + import_phaser.default.Math.Between(-8, 8),
          import_phaser.default.Math.Between(140, 240),
          import_phaser.default.Math.Between(-35, 20),
          16773332,
          import_phaser.default.Math.Between(4, 7),
          0.35,
          0.5
        );
      }
      for (let i = 0; i < 7; i++) {
        this.spawnParticle(
          this.fireGratePos.x + import_phaser.default.Math.Between(-35, 35),
          this.fireGratePos.y + 35,
          import_phaser.default.Math.Between(-35, 35),
          import_phaser.default.Math.Between(-130, -65),
          i % 2 === 0 ? 16754224 : 16734751,
          import_phaser.default.Math.Between(3, 6),
          0.75,
          -0.3
        );
      }
      this.emitTelemetry();
    }
    moveSampleToFire() {
      if (this.equilibrating) return;
      this.sampleLocation = "fire";
      this.snapSampleToCurrentAnchor();
      this.soundMgr?.playSfx("chime", 0.5);
      this.emitTelemetry();
    }
    dropSampleInCalorimeter() {
      if (this.equilibrating) return;
      const mat = MATERIALS[this.challenge.materialId];
      this.sampleLocation = "calorimeter";
      this.blockDropTempC = this.blockTempC;
      this.waterInitialC = this.waterTempC;
      this.targetEqTempC = computeEquilibriumTemp(
        this.challenge.blockMassG,
        mat.specificHeat,
        this.blockTempC,
        this.challenge.waterMassG,
        this.waterInitialC
      );
      this.equilibrating = true;
      this.equilibrated = false;
      this.eqElapsed = 0;
      this.curve = [{ t: 0, blockC: this.blockTempC, waterC: this.waterTempC }];
      this.curveSampleAccum = 0;
      this.bathEvaluated = false;
      this.snapSampleToCurrentAnchor();
      this.soundMgr?.playSfx("sizzle", this.blockTempC > 45 ? 0.85 : 0.45);
      const dT = Math.max(0, this.blockTempC - this.waterTempC);
      const burstCount = Math.min(18, Math.max(4, Math.floor(dT / 12)));
      for (let i = 0; i < burstCount; i++) {
        this.spawnParticle(
          this.calPos.x + import_phaser.default.Math.Between(-24, 24),
          this.calPos.y - 68,
          import_phaser.default.Math.Between(-22, 22),
          import_phaser.default.Math.Between(-85, -40),
          15398911,
          import_phaser.default.Math.Between(7, 13),
          1.1,
          1.4
        );
      }
      this.tweens.add({
        targets: this.metallurgist,
        y: this.metallurgist.y - 8,
        duration: 130,
        yoyo: true,
        ease: "Sine.easeOut"
      });
      this.emitTelemetry();
    }
    triggerPressurePop() {
      this.soundMgr?.playSfx("pop", 0.9);
      this.pressure = 0;
      this.mistakes += 1;
      this.blockTempC = Math.min(this.blockTempC, 210);
      this.sampleLocation = "bench";
      this.snapSampleToCurrentAnchor();
      this.cameras.main.shake(220, 8e-3);
      for (let i = 0; i < 16; i++) {
        this.spawnParticle(
          this.fireGratePos.x,
          this.fireGratePos.y,
          import_phaser.default.Math.Between(-180, 180),
          import_phaser.default.Math.Between(-200, -40),
          i % 2 === 0 ? 16742178 : 16769692,
          import_phaser.default.Math.Between(4, 9),
          0.8,
          -0.4
        );
      }
      this.spawnScatteredOres(3);
      this.emitTelemetry();
    }
    spawnScatteredOres(count) {
      const spots = [
        { xr: 0.14, yr: 0.72 },
        { xr: 0.34, yr: 0.87 },
        { xr: 0.56, yr: 0.9 },
        { xr: 0.74, yr: 0.88 }
      ];
      const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
      const playW = Math.max(460, this.worldW - notebookReserve);
      const scaleU = Math.min(playW / 940, this.worldH / 700);
      for (let i = 0; i < count; i++) {
        if (this.scatteredSamples.length >= 4) break;
        const spot = spots[this.scatteredSamples.length % spots.length];
        const sprite = this.add.image(this.fireGratePos.x, this.fireGratePos.y, "ingot_raw").setScale(0.15 * scaleU).setTint(13146740).setDepth(17).setAngle(import_phaser.default.Math.Between(-25, 25));
        const targetX = playW * spot.xr;
        const targetY = this.worldH * spot.yr;
        this.tweens.add({
          targets: sprite,
          x: targetX,
          y: targetY,
          angle: import_phaser.default.Math.Between(-40, 40),
          duration: 420 + i * 70,
          ease: "Bounce.easeOut"
        });
        this.scatteredSamples.push({
          sprite,
          baseXRatio: spot.xr,
          baseYRatio: spot.yr,
          recalling: false
        });
      }
    }
    recallSamples() {
      if (this.scatteredSamples.length === 0) {
        this.soundMgr?.playSfx("chime", 0.45);
        return;
      }
      this.soundMgr?.playSfx("recall", 0.82);
      const toRecall = [...this.scatteredSamples];
      this.scatteredSamples = [];
      for (let i = 0; i < toRecall.length; i++) {
        const item = toRecall[i];
        item.recalling = true;
        this.tweens.add({
          targets: item.sprite,
          x: this.trayPos.x + import_phaser.default.Math.Between(-16, 16),
          y: this.trayPos.y - 8,
          scale: item.sprite.scale * 0.45,
          alpha: 0,
          duration: 360 + i * 60,
          ease: "Back.easeIn",
          onComplete: () => {
            item.sprite.destroy();
          }
        });
      }
      for (let i = 0; i < 10; i++) {
        this.spawnParticle(
          this.trayPos.x + import_phaser.default.Math.Between(-24, 24),
          this.trayPos.y - 10,
          import_phaser.default.Math.Between(-45, 45),
          import_phaser.default.Math.Between(-95, -30),
          16768115,
          import_phaser.default.Math.Between(3, 6),
          0.65,
          -0.2
        );
      }
      this.emitTelemetry();
    }
    clearScatteredSamples() {
      for (const s of this.scatteredSamples) {
        s.sprite.destroy();
      }
      this.scatteredSamples = [];
    }
    spawnRaccoon() {
      if (this.raccoonActive) return;
      this.raccoonActive = true;
      this.raccoonFleeing = false;
      this.raccoonXRatio = 0.92;
      this.raccoonBobT = 0;
      const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
      const playW = Math.max(460, this.worldW - notebookReserve);
      const scaleU = Math.min(playW / 940, this.worldH / 700);
      this.raccoon.setFlipX(false).setPosition(playW * this.raccoonXRatio, this.benchTopY + 20 * scaleU).setVisible(true);
      this.raccoonBubble.setVisible(false);
      this.soundMgr?.playSfx("raccoon", 0.72);
      this.emitTelemetry();
    }
    spraySquirtBottle() {
      this.soundMgr?.unlock();
      this.soundMgr?.playSfx("squirt", 0.8);
      this.tweens.killTweensOf(this.squirtBottle);
      this.tweens.add({
        targets: this.squirtBottle,
        angle: 12,
        duration: 85,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      const targetX = this.raccoonActive ? this.raccoon.x : this.squirtPos.x + 190;
      const targetY = this.raccoonActive ? this.raccoon.y - 26 : this.squirtPos.y - 30;
      const dx = targetX - this.squirtPos.x;
      const dy = targetY - (this.squirtPos.y - 35);
      for (let i = 0; i < 11; i++) {
        const f = 0.75 + Math.random() * 0.5;
        this.spawnParticle(
          this.squirtPos.x + 12,
          this.squirtPos.y - 38,
          dx * 1.9 * f + import_phaser.default.Math.Between(-25, 25),
          dy * 1.9 * f + import_phaser.default.Math.Between(-45, 10),
          8120575,
          import_phaser.default.Math.Between(3, 6),
          0.42,
          0.2
        );
      }
      if (this.raccoonActive && !this.raccoonFleeing) {
        this.raccoonFleeing = true;
        this.raccoon.setFlipX(true);
        this.raccoonBubble.setText("!").setPosition(this.raccoon.x, this.raccoon.y - 54).setVisible(true);
        this.soundMgr?.playSfx("raccoon", 0.6);
        this.score += 50;
        this.emitTelemetry();
      }
    }
    submitIdentification(guess) {
      if (this.screen !== "playing" || this.challenge.mode !== "identify") return;
      const trueMat = MATERIALS[this.challenge.materialId];
      const guessMat = MATERIALS[guess];
      if (guess === this.challenge.materialId) {
        const stars = Math.max(1, 3 - this.mistakes - (this.scatteredSamples.length > 0 ? 1 : 0));
        this.completeChallenge(stars, [
          `Identified: ${trueMat.name} (${trueMat.symbol})`,
          `True Specific Heat: ${trueMat.specificHeat.toFixed(3)} J/g\xB0C`,
          `Measured T_eq: ${this.waterTempC.toFixed(1)}\xB0C`,
          `Efficiency Bonus: ${stars === 3 ? "Flawless Lab Work!" : "Solid Deduction"}`
        ]);
      } else {
        this.mistakes += 1;
        this.soundMgr?.playSfx("error", 0.75);
        this.cameras.main.shake(150, 5e-3);
        this.emitTelemetry();
        this.callbacks.onTelemetry({
          ...this.buildTelemetry(),
          hintText: `Not ${guessMat.name} (${guessMat.specificHeat} J/g\xB0C) \u2014 compare your deduced c in the Lab Notebook!`,
          hintAlert: true
        });
      }
    }
    evaluateThermalBath() {
      if (this.bathEvaluated || this.challenge.mode !== "thermal_bath") return;
      this.bathEvaluated = true;
      const target = this.challenge.targetTempC ?? 35;
      const tol = this.challenge.toleranceC ?? 2;
      const perfTol = this.challenge.perfectToleranceC ?? 0.8;
      const diff = Math.abs(this.waterTempC - target);
      if (diff <= tol) {
        let stars = diff <= perfTol ? 3 : 2;
        if (this.mistakes > 0 || this.scatteredSamples.length > 0) {
          stars = Math.max(1, stars - 1);
        }
        this.completeChallenge(stars, [
          `Target Bath: ${target.toFixed(1)}\xB0C (\xB1${tol.toFixed(1)}\xB0C)`,
          `Your Bath T_eq: ${this.waterTempC.toFixed(1)}\xB0C (\u0394 = ${diff.toFixed(2)}\xB0C)`,
          `Heat Transferred: ${Math.round(
            computeWaterHeatJ(this.challenge.waterMassG, this.waterInitialC, this.waterTempC)
          )} J`,
          `Precision: ${diff <= perfTol ? "Master Metallurgist!" : "Within Tolerance"}`
        ]);
      } else {
        this.mistakes += 1;
        this.soundMgr?.playSfx("error", 0.72);
        this.callbacks.onTelemetry({
          ...this.buildTelemetry(),
          hintText: `Bath reached ${this.waterTempC.toFixed(1)}\xB0C (Goal: ${target.toFixed(1)}\xB0C \xB1${tol.toFixed(1)}\xB0C). Click Reset Water to try again!`,
          hintAlert: true
        });
      }
    }
    completeChallenge(stars, breakdownLines) {
      this.screen = "result";
      this.soundMgr?.playSfx("success", 0.85);
      const prev = this.progress.starsByChallenge[this.challenge.id] ?? 0;
      this.progress.starsByChallenge[this.challenge.id] = Math.max(prev, stars);
      this.score += stars * 150 + 100;
      this.progress.bestScore = Math.max(this.progress.bestScore, this.score);
      void saveProgress(this.progress);
      this.emitTelemetry();
      this.callbacks.onChallengeFinished({
        passed: true,
        stars,
        title: `${this.challenge.title} \u2014 Complete!`,
        breakdownLines,
        isLastLevel: this.challengeIndex === CHALLENGES.length - 1
      });
    }
    pauseSim() {
      this.isPaused = true;
    }
    resumeSim() {
      this.isPaused = false;
    }
    update(_time, deltaMs) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.idleAnimT += dt;
      const heatNorm = this.fireHeat / 100;
      const flicker = 0.92 + 0.08 * Math.sin(this.idleAnimT * 11.5) + 0.04 * Math.cos(this.idleAnimT * 23);
      this.fireGlow.setAlpha((0.18 + 0.34 * heatNorm) * flicker);
      this.fireGlow.setScale(0.88 + 0.25 * heatNorm * flicker);
      const baseMetScale = this.metallurgist.scaleX;
      this.metallurgist.setScale(baseMetScale, baseMetScale * (1 + 8e-3 * Math.sin(this.idleAnimT * 2.4)));
      this.emberAccum += dt * (2.5 + 8 * heatNorm);
      while (this.emberAccum >= 1) {
        this.emberAccum -= 1;
        this.spawnParticle(
          this.fireGratePos.x + import_phaser.default.Math.Between(-36, 36),
          this.fireGratePos.y + 38,
          import_phaser.default.Math.Between(-16, 16),
          import_phaser.default.Math.Between(-75, -35),
          Math.random() > 0.4 ? 16752184 : 16734751,
          import_phaser.default.Math.Between(2, 4),
          0.95,
          -0.25
        );
      }
      if (this.screen === "playing") {
        if (this.fireHeat > 28) {
          this.fireHeat = Math.max(28, this.fireHeat - 7.5 * dt);
        }
        if (this.sampleLocation === "fire") {
          const mat = MATERIALS[this.challenge.materialId];
          const cFactor = Math.min(1.6, Math.max(0.55, 0.9 / mat.specificHeat));
          const rate = (12 + 44 * heatNorm) * cFactor;
          this.blockTempC = Math.min(315, this.blockTempC + rate * dt);
          if (this.blockTempC > 255) {
            this.pressure = Math.min(100, this.pressure + (this.blockTempC - 250) * 0.65 * dt);
            if (this.pressure >= 100 || this.blockTempC >= 308) {
              this.triggerPressurePop();
            }
          } else {
            this.pressure = Math.max(0, this.pressure - 25 * dt);
          }
        } else if (this.sampleLocation === "bench") {
          if (this.blockTempC > AMBIENT_TEMP_C) {
            this.blockTempC = Math.max(
              AMBIENT_TEMP_C,
              this.blockTempC - (this.blockTempC - AMBIENT_TEMP_C) * 0.045 * dt
            );
          }
          this.pressure = Math.max(0, this.pressure - 35 * dt);
        } else if (this.sampleLocation === "calorimeter" && this.equilibrating && this.targetEqTempC !== null) {
          this.eqElapsed += dt;
          const k = 1.15;
          const expFactor = Math.exp(-k * this.eqElapsed);
          const tb0 = this.blockDropTempC ?? this.blockTempC;
          const eq = this.targetEqTempC;
          this.blockTempC = eq + (tb0 - eq) * expFactor;
          this.waterTempC = eq - (eq - this.waterInitialC) * expFactor;
          this.curveSampleAccum += dt;
          if (this.curveSampleAccum >= 0.09) {
            this.curveSampleAccum = 0;
            this.curve.push({ t: this.eqElapsed, blockC: this.blockTempC, waterC: this.waterTempC });
          }
          const deltaT = Math.abs(this.blockTempC - this.waterTempC);
          this.steamAccum += dt * Math.min(10, 1.5 + deltaT * 0.09);
          while (this.steamAccum >= 1) {
            this.steamAccum -= 1;
            this.spawnParticle(
              this.calPos.x + import_phaser.default.Math.Between(-18, 18),
              this.calPos.y - 68,
              import_phaser.default.Math.Between(-12, 12),
              import_phaser.default.Math.Between(-55, -28),
              15398911,
              import_phaser.default.Math.Between(6, 10),
              1.15,
              1.2
            );
          }
          if (this.eqElapsed >= 4.2 || Math.abs(this.blockTempC - eq) < 0.08) {
            this.blockTempC = eq;
            this.waterTempC = eq;
            this.equilibrating = false;
            this.equilibrated = true;
            this.curve.push({ t: this.eqElapsed, blockC: eq, waterC: eq });
            this.soundMgr?.playSfx("chime", 0.65);
            if (this.challenge.mode === "thermal_bath") {
              this.evaluateThermalBath();
            }
            this.emitTelemetry();
          }
        }
        if (!this.raccoonActive) {
          this.raccoonTimer -= dt;
          if (this.raccoonTimer <= 0) {
            this.spawnRaccoon();
          }
        } else {
          this.raccoonBobT += dt;
          const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
          const playW = Math.max(460, this.worldW - notebookReserve);
          const scaleU = Math.min(playW / 940, this.worldH / 700);
          const baseY = this.benchTopY + 20 * scaleU;
          if (this.raccoonFleeing) {
            this.raccoonXRatio += 0.42 * dt;
            this.raccoon.setPosition(
              playW * this.raccoonXRatio,
              baseY - Math.abs(Math.sin(this.raccoonBobT * 14)) * 18 * scaleU
            );
            this.raccoonBubble.setPosition(this.raccoon.x, this.raccoon.y - 54 * scaleU);
            if (this.raccoonXRatio > 1.08) {
              this.raccoonActive = false;
              this.raccoonFleeing = false;
              this.raccoon.setVisible(false);
              this.raccoonBubble.setVisible(false);
              this.raccoonTimer = 20 + Math.random() * 8;
              this.emitTelemetry();
            }
          } else {
            this.raccoonXRatio -= 0.068 * dt;
            this.raccoon.setPosition(
              playW * this.raccoonXRatio,
              baseY - Math.abs(Math.sin(this.raccoonBobT * 9)) * 7 * scaleU
            );
            if (this.raccoonXRatio <= 0.54) {
              this.raccoonFleeing = true;
              this.raccoon.setFlipX(true);
              this.mistakes += 1;
              this.soundMgr?.playSfx("error", 0.65);
              this.spawnScatteredOres(2);
              this.emitTelemetry();
            }
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.gfx.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        const frac = 1 - p.life / p.maxLife;
        p.gfx.setAlpha(frac * 0.85);
        p.gfx.setScale(Math.max(0.2, 1 + (1 - frac) * p.grow));
      }
      this.updateSampleVisuals();
      this.drawDiegeticMeters();
      this.telemetryAccum += dt;
      if (this.telemetryAccum >= 0.1) {
        this.telemetryAccum = 0;
        this.emitTelemetry();
      }
    }
    snapSampleToCurrentAnchor() {
      const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
      const playW = Math.max(460, this.worldW - notebookReserve);
      const scaleU = Math.min(playW / 940, this.worldH / 700);
      const baseScale = this.challenge.materialId === "water" ? 0.27 * scaleU : 0.28 * scaleU;
      if (this.sampleLocation === "bench") {
        this.sampleSprite.setPosition(this.benchPadPos.x, this.benchPadPos.y).setScale(baseScale).setAlpha(1);
      } else if (this.sampleLocation === "fire") {
        this.sampleSprite.setPosition(this.fireGratePos.x, this.fireGratePos.y).setScale(baseScale).setAlpha(1);
      } else if (this.sampleLocation === "calorimeter") {
        this.sampleSprite.setPosition(this.calPos.x, this.calPos.y - 26 * scaleU).setScale(baseScale * 0.56).setAlpha(0.86);
      }
    }
    updateSampleVisuals() {
      const mat = MATERIALS[this.challenge.materialId];
      const isMystery = this.challenge.mode === "identify";
      const tint = this.challenge.materialId === "water" ? 16777215 : computeHeatTint(this.blockTempC, mat.baseTint, isMystery);
      this.sampleSprite.setTint(tint);
      const heatAlpha = Math.max(0, Math.min(0.75, (this.blockTempC - 55) / 220));
      this.sampleGlow.setPosition(this.sampleSprite.x, this.sampleSprite.y - 8).setAlpha(heatAlpha);
      const tag = isMystery ? `??? \u2022 ${this.blockTempC.toFixed(1)}\xB0C` : `${mat.symbol} \u2022 ${this.blockTempC.toFixed(1)}\xB0C`;
      this.sampleLabel.setText(tag).setPosition(this.sampleSprite.x, this.sampleSprite.y - 36);
    }
    drawDiegeticMeters() {
      const g = this.meterGfx;
      g.clear();
      const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
      const playW = Math.max(460, this.worldW - notebookReserve);
      const scaleU = Math.min(playW / 940, this.worldH / 700);
      const barX = this.calPos.x + 56 * scaleU;
      const barW = 14 * scaleU;
      const barH = 118 * scaleU;
      const barTop = this.calPos.y - 132 * scaleU;
      g.fillStyle(2627600, 0.92);
      g.fillRoundedRect(barX - 4, barTop - 4, barW + 8, barH + 8, 6);
      g.lineStyle(2, 13211221, 1);
      g.strokeRoundedRect(barX - 4, barTop - 4, barW + 8, barH + 8, 6);
      g.fillStyle(1451052, 1);
      g.fillRoundedRect(barX, barTop, barW, barH, 4);
      const minT = 15;
      const maxT = 75;
      const tempToY = (t) => {
        const n = Math.max(0, Math.min(1, (t - minT) / (maxT - minT)));
        return barTop + barH * (1 - n);
      };
      if (this.challenge.mode === "thermal_bath" && this.challenge.targetTempC !== void 0) {
        const tc = this.challenge.targetTempC;
        const tol = this.challenge.toleranceC ?? 2;
        const y1 = tempToY(tc + tol);
        const y2 = tempToY(tc - tol);
        g.fillStyle(5431420, 0.45);
        g.fillRect(barX - 2, y1, barW + 4, Math.max(4, y2 - y1));
      }
      const fillY = tempToY(this.waterTempC);
      const fillColor = this.waterTempC > 45 ? 16742456 : this.waterTempC > 30 ? 16758861 : 5101311;
      g.fillStyle(fillColor, 1);
      g.fillRoundedRect(barX + 2, fillY, barW - 4, Math.max(3, barTop + barH - fillY), 3);
      this.thermoText.setText(`${this.waterTempC.toFixed(1)}\xB0C`).setPosition(barX + barW * 0.5, barTop - 8);
      const fhW = 104 * scaleU;
      const fhH = 10 * scaleU;
      const fhX = this.fireGratePos.x - fhW * 0.5;
      const fhY = this.fireHeatText.y - 16 * scaleU;
      g.fillStyle(2627085, 0.9);
      g.fillRoundedRect(fhX - 2, fhY - 2, fhW + 4, fhH + 4, 4);
      g.fillStyle(this.pressure > 20 ? 16726815 : 16749102, 1);
      g.fillRoundedRect(fhX, fhY, fhW * (this.fireHeat / 100), fhH, 3);
      this.fireHeatText.setText(
        this.pressure > 15 ? `PRESSURE ${Math.round(this.pressure)}%` : `Coals ${Math.round(this.fireHeat)}%`
      );
      if (this.scatteredSamples.length > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(this.idleAnimT * 8);
        g.lineStyle(3, 16766814, 0.5 + 0.5 * pulse);
        g.strokeRoundedRect(
          this.trayPos.x - 56 * scaleU,
          this.trayPos.y - 36 * scaleU,
          112 * scaleU,
          66 * scaleU,
          10
        );
      }
    }
    spawnParticle(x, y, vx, vy, color, radius, maxLife, grow) {
      if (this.particles.length > 90) return;
      const gfx = this.add.circle(x, y, radius, color, 0.85).setDepth(19);
      this.particles.push({ gfx, vx, vy, life: 0, maxLife, grow });
    }
    getTotalStars() {
      return Object.values(this.progress.starsByChallenge).reduce((acc, v) => acc + v, 0);
    }
    buildTelemetry() {
      const heatJ = computeWaterHeatJ(
        this.challenge.waterMassG,
        this.waterInitialC,
        this.waterTempC
      );
      const deducedC = this.equilibrated && this.blockDropTempC !== null ? deduceSpecificHeat(
        this.challenge.waterMassG,
        this.waterInitialC,
        this.waterTempC,
        this.challenge.blockMassG,
        this.blockDropTempC
      ) : null;
      let hintText = "Drag the sample onto the campfire grate and pump the bellows to heat it!";
      let hintAlert = false;
      if (this.raccoonActive && !this.raccoonFleeing) {
        hintText = "Curious raccoon on the workbench! Click the Squirt Bottle to spray water!";
        hintAlert = true;
      } else if (this.scatteredSamples.length > 0) {
        hintText = "Ore samples scattered! Drag the Tongs onto the Sorting Tray (or click Tray) to recall them!";
        hintAlert = true;
      } else if (this.pressure > 25) {
        hintText = "High heat pressure! Lift the sample off the campfire before it pops!";
        hintAlert = true;
      } else if (this.sampleLocation === "fire") {
        hintText = "Heating on the coals \u2014 pump the bellows for faster heat, then drag into the calorimeter!";
      } else if (this.equilibrating) {
        hintText = "Equilibrating... Watch the live q_lost = -q_gained temperature curves converge!";
      } else if (this.equilibrated && this.challenge.mode === "identify") {
        hintText = "Equilibrium reached! Compare deduced c in the Lab Notebook and pick the metal.";
      }
      return {
        challengeIndex: this.challengeIndex,
        challenge: this.challenge,
        sampleLocation: this.sampleLocation,
        blockTempC: this.blockTempC,
        blockDropTempC: this.blockDropTempC,
        waterTempC: this.waterTempC,
        waterInitialC: this.waterInitialC,
        targetEqTempC: this.targetEqTempC,
        equilibrating: this.equilibrating,
        equilibrated: this.equilibrated,
        fireHeat: this.fireHeat,
        pressure: this.pressure,
        heatTransferredJ: heatJ,
        deducedC,
        curve: this.curve,
        scatteredCount: this.scatteredSamples.length,
        raccoonActive: this.raccoonActive,
        mistakes: this.mistakes,
        starsEarnedTotal: this.getTotalStars(),
        score: this.score,
        screen: this.screen,
        hintText,
        hintAlert
      };
    }
    emitTelemetry() {
      if (!this.callbacks) return;
      this.callbacks.onTelemetry(this.buildTelemetry());
    }
  };

  // src/ui/HudOverlay.ts
  var HudOverlay = class {
    callbacks;
    titleOverlay;
    resultOverlay;
    missionTitle;
    missionSub;
    hudStars;
    hudScore;
    notebookPanel;
    btnMute;
    btnToggleNotebook;
    btnHint;
    btnResetWater;
    eqCanvas;
    eqCtx;
    graphEqLabel;
    roBlock;
    roWater;
    roTemps;
    roHeat;
    deduceLine1;
    deduceLine2;
    identifyBtnsWrap;
    metalBtns;
    hintToast;
    resultTitle;
    resultStars;
    resultBreakdown;
    btnNextLevel;
    showFormulaHint = false;
    lastChallengeId = -1;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.resultOverlay = document.getElementById("result-overlay");
      this.missionTitle = document.getElementById("mission-title");
      this.missionSub = document.getElementById("mission-sub");
      this.hudStars = document.getElementById("hud-stars");
      this.hudScore = document.getElementById("hud-score");
      this.notebookPanel = document.getElementById("notebook-panel");
      this.btnMute = document.getElementById("btn-mute");
      this.btnToggleNotebook = document.getElementById("btn-toggle-notebook");
      this.btnHint = document.getElementById("btn-hint");
      this.btnResetWater = document.getElementById("btn-reset-water");
      this.eqCanvas = document.getElementById("eq-graph");
      this.eqCtx = this.eqCanvas.getContext("2d");
      this.graphEqLabel = document.getElementById("graph-eq-label");
      this.roBlock = document.getElementById("ro-block");
      this.roWater = document.getElementById("ro-water");
      this.roTemps = document.getElementById("ro-temps");
      this.roHeat = document.getElementById("ro-heat");
      this.deduceLine1 = document.getElementById("deduce-line1");
      this.deduceLine2 = document.getElementById("deduce-line2");
      this.identifyBtnsWrap = document.getElementById("identify-btns");
      this.metalBtns = Array.from(
        this.identifyBtnsWrap.querySelectorAll("button[data-metal]")
      );
      this.hintToast = document.getElementById("hint-toast");
      this.resultTitle = document.getElementById("result-title");
      this.resultStars = document.getElementById("result-stars");
      this.resultBreakdown = document.getElementById("result-breakdown");
      this.btnNextLevel = document.getElementById("btn-next-level");
      this.bindEvents();
      this.setTitleVisible(true);
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start-game");
      startBtn.addEventListener("click", () => {
        this.callbacks.onStartGame();
      });
      this.btnToggleNotebook.addEventListener("click", () => {
        this.notebookPanel.classList.toggle("collapsed");
        const hidden = this.notebookPanel.classList.contains("collapsed");
        this.btnToggleNotebook.textContent = hidden ? "Notebook \u25B8" : "Notebook";
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      this.btnHint.addEventListener("click", () => {
        this.showFormulaHint = !this.showFormulaHint;
        this.btnHint.textContent = this.showFormulaHint ? "Hide Hint" : "Formula Hint";
      });
      this.btnResetWater.addEventListener("click", () => {
        this.callbacks.onResetWater();
      });
      for (const btn of this.metalBtns) {
        btn.addEventListener("click", () => {
          const m = btn.dataset.metal;
          if (m) this.callbacks.onSelectMetal(m);
        });
      }
      document.getElementById("btn-retry-level").addEventListener("click", () => {
        this.hideResult();
        this.callbacks.onRetryLevel();
      });
      this.btnNextLevel.addEventListener("click", () => {
        this.hideResult();
        this.callbacks.onNextLevel();
      });
    }
    setTitleVisible(visible) {
      this.titleOverlay.classList.toggle("hidden", !visible);
      const hudRoot = document.getElementById("hud-root");
      if (hudRoot) {
        hudRoot.style.visibility = visible ? "hidden" : "visible";
      }
    }
    showResult(opts) {
      this.resultTitle.textContent = opts.title;
      const filled = "\u2605".repeat(Math.max(0, Math.min(3, opts.stars)));
      const empty = "\u2606".repeat(3 - Math.max(0, Math.min(3, opts.stars)));
      this.resultStars.textContent = opts.passed ? `${filled}${empty}` : "\u2606\u2606\u2606";
      this.resultBreakdown.innerHTML = opts.breakdownLines.map((l) => `<div>${l}</div>`).join("");
      this.btnNextLevel.textContent = opts.isLastLevel ? "Replay From #1" : "Next Assignment";
      this.btnNextLevel.style.display = opts.passed ? "inline-block" : "none";
      this.resultOverlay.classList.remove("hidden");
    }
    hideResult() {
      this.resultOverlay.classList.add("hidden");
    }
    update(t) {
      const ch = t.challenge;
      if (ch.id !== this.lastChallengeId) {
        this.lastChallengeId = ch.id;
        this.showFormulaHint = false;
        this.btnHint.textContent = "Formula Hint";
      }
      const modeBadge = ch.mode === "identify" ? "IDENTIFY" : "THERMAL BATH";
      this.missionTitle.textContent = `[${ch.id}/${CHALLENGES.length}] ${ch.title}`;
      this.missionSub.textContent = `${modeBadge}: ${ch.subtitle}`;
      this.hudStars.textContent = `\u2605 ${t.starsEarnedTotal}/${CHALLENGES.length * 3}`;
      this.hudScore.textContent = `${t.score} pts`;
      this.roBlock.textContent = `${ch.blockMassG}g | ${t.blockTempC.toFixed(1)}\xB0C`;
      this.roWater.textContent = `${ch.waterMassG}g | ${t.waterTempC.toFixed(1)}\xB0C`;
      if (t.blockDropTempC !== null) {
        const eqStr = t.equilibrated ? `${t.waterTempC.toFixed(1)}\xB0C` : "...";
        this.roTemps.textContent = `${t.blockDropTempC.toFixed(0)}\xB0C \u2192 ${eqStr}`;
      } else {
        this.roTemps.textContent = `-- \u2192 --`;
      }
      this.roHeat.textContent = `${Math.round(t.heatTransferredJ)} J`;
      this.graphEqLabel.innerHTML = t.equilibrated ? `T<sub>eq</sub>: ${t.waterTempC.toFixed(1)}\xB0C` : t.equilibrating ? `T<sub>w</sub>: ${t.waterTempC.toFixed(1)}\xB0C` : `T<sub>eq</sub>: --`;
      if (ch.mode === "identify") {
        this.identifyBtnsWrap.style.display = "grid";
        const canIdentify = t.equilibrated && t.deducedC !== null;
        for (const b of this.metalBtns) {
          b.disabled = !canIdentify;
        }
        if (t.deducedC !== null && t.equilibrated) {
          this.deduceLine1.innerHTML = `c = q / (m<sub>b</sub>\xB7\u0394T<sub>b</sub>) = ${Math.round(
            t.heatTransferredJ
          )} / (${ch.blockMassG}\xB7${((t.blockDropTempC ?? t.waterTempC) - t.waterTempC).toFixed(1)})`;
          this.deduceLine2.textContent = `Deduced c = ${t.deducedC.toFixed(3)} J/g\xB0C \u2192 Pick metal below!`;
        } else if (this.showFormulaHint) {
          this.deduceLine1.innerHTML = `Formula: c<sub>b</sub> = [m<sub>w</sub>\xB74.184\xB7(T<sub>eq</sub> \u2212 T<sub>w,0</sub>)] / [m<sub>b</sub>\xB7(T<sub>b,0</sub> \u2212 T<sub>eq</sub>)]`;
          this.deduceLine2.textContent = `Heat ingot past 120\xB0C & drop into calorimeter.`;
        } else {
          this.deduceLine1.innerHTML = `Drop heated mystery ingot into the calorimeter to measure T<sub>eq</sub>.`;
          this.deduceLine2.textContent = "";
        }
      } else {
        this.identifyBtnsWrap.style.display = "none";
        const mat = MATERIALS[ch.materialId];
        const targetC = ch.targetTempC ?? 35;
        const tolC = ch.toleranceC ?? 2;
        const reqBlockC = computeRequiredBlockTemp(
          ch.blockMassG,
          mat.specificHeat,
          ch.waterMassG,
          ch.waterInitialC,
          targetC
        );
        if (this.showFormulaHint) {
          this.deduceLine1.innerHTML = `Target ${targetC.toFixed(1)}\xB0C (\xB1${tolC.toFixed(1)}\xB0C) with ${mat.name} (c=${mat.specificHeat}):`;
          this.deduceLine2.textContent = `Heat sample to \u2248 ${reqBlockC.toFixed(1)}\xB0C before dropping!`;
        } else {
          const qNeeded = Math.round(ch.waterMassG * WATER_SPECIFIC_HEAT * (targetC - ch.waterInitialC));
          this.deduceLine1.innerHTML = `Goal: T<sub>eq</sub> = ${targetC.toFixed(1)}\xB0C (\xB1${tolC.toFixed(1)}\xB0C) \u2022 Need q = ${qNeeded} J`;
          this.deduceLine2.textContent = `Material: ${mat.name} (c = ${mat.specificHeat} J/g\xB0C)`;
        }
      }
      this.hintToast.textContent = t.hintText;
      this.hintToast.classList.toggle("alert", t.hintAlert);
      this.drawEquilibriumCurve(t);
    }
    drawEquilibriumCurve(t) {
      const ctx = this.eqCtx;
      if (!ctx) return;
      const w = this.eqCanvas.width;
      const h = this.eqCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#1d1511";
      ctx.fillRect(0, 0, w, h);
      const padL = 28;
      const padR = 8;
      const padT = 8;
      const padB = 16;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      ctx.strokeStyle = "rgba(230, 198, 154, 0.16)";
      ctx.lineWidth = 1;
      const maxTemp = Math.max(
        100,
        Math.ceil(((t.blockDropTempC ?? t.blockTempC) + 20) / 50) * 50
      );
      const minTemp = 0;
      const toY = (temp) => {
        const norm = Math.max(0, Math.min(1, (temp - minTemp) / (maxTemp - minTemp)));
        return padT + plotH * (1 - norm);
      };
      ctx.fillStyle = "#cbb396";
      ctx.font = "10px SpaceMono, monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const frac of [0, 0.5, 1]) {
        const val = Math.round(minTemp + (maxTemp - minTemp) * frac);
        const y = toY(val);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.fillText(`${val}\xB0`, padL - 3, y);
      }
      if (t.challenge.mode === "thermal_bath" && t.challenge.targetTempC !== void 0) {
        const tc = t.challenge.targetTempC;
        const tol = t.challenge.toleranceC ?? 2;
        const yTop = toY(tc + tol);
        const yBot = toY(tc - tol);
        ctx.fillStyle = "rgba(92, 214, 128, 0.25)";
        ctx.fillRect(padL, yTop, plotW, Math.max(4, yBot - yTop));
        ctx.strokeStyle = "rgba(92, 214, 128, 0.85)";
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(padL, toY(tc));
        ctx.lineTo(w - padR, toY(tc));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = "rgba(235, 205, 165, 0.45)";
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, h - padB);
      ctx.lineTo(w - padR, h - padB);
      ctx.stroke();
      ctx.fillStyle = "#b49a7c";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("Time (s)", padL + plotW / 2, h - 12);
      if (t.curve.length < 2) {
        ctx.fillStyle = "rgba(235, 210, 175, 0.55)";
        ctx.font = "11px VarelaRound, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Awaiting calorimeter drop...", padL + plotW / 2, padT + plotH / 2);
        return;
      }
      const maxT = Math.max(4.5, t.curve[t.curve.length - 1].t);
      const toX = (sec) => padL + sec / maxT * plotW;
      if (t.targetEqTempC !== null) {
        const yEq = toY(t.targetEqTempC);
        ctx.strokeStyle = "rgba(255, 215, 120, 0.65)";
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(padL, yEq);
        ctx.lineTo(w - padR, yEq);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = "#ff8438";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      t.curve.forEach((pt, idx) => {
        const x = toX(pt.t);
        const y = toY(pt.blockC);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.strokeStyle = "#4dd6ff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      t.curve.forEach((pt, idx) => {
        const x = toX(pt.t);
        const y = toY(pt.waterC);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const progress = await loadProgress();
    const soundMgr = new SoundManager();
    const scene = new CampsiteScene();
    let latestTelemetry = null;
    const hud = new HudOverlay({
      onStartGame: () => {
        hud.setTitleVisible(false);
        scene.startGame();
      },
      onSelectMetal: (metal) => {
        scene.submitIdentification(metal);
      },
      onResetWater: () => {
        scene.resetWaterAndSample();
      },
      onToggleMute: () => soundMgr.toggleMute(),
      onRetryLevel: () => {
        scene.loadChallenge(latestTelemetry?.challengeIndex ?? 0, true);
        scene.startGame();
      },
      onNextLevel: () => {
        const nextIdx = (latestTelemetry?.challengeIndex ?? 0) + 1;
        scene.loadChallenge(nextIdx, true);
        scene.startGame();
      }
    });
    scene.configure(
      soundMgr,
      {
        onTelemetry: (t) => {
          latestTelemetry = t;
          hud.update(t);
          syncWindowGameState(t);
        },
        onChallengeFinished: (opts) => {
          hud.showResult(opts);
        }
      },
      progress
    );
    const gameConfig = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1a1412",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [scene]
    };
    const phaserGame = new import_phaser2.default.Game(gameConfig);
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const stateObj = {
      screen: "title",
      score: progress.bestScore || 0,
      lives: 3,
      challengeIndex: 0,
      starsTotal: 0,
      blockTempC: 20,
      waterTempC: 20,
      equilibrated: false,
      raccoonActive: false,
      scatteredCount: 0,
      player: { x: 420, y: 420 }
    };
    function syncWindowGameState(t) {
      stateObj.screen = t.screen;
      stateObj.score = t.score;
      stateObj.lives = Math.max(1, 3 - t.mistakes);
      stateObj.challengeIndex = t.challengeIndex;
      stateObj.starsTotal = t.starsEarnedTotal;
      stateObj.blockTempC = Number(t.blockTempC.toFixed(2));
      stateObj.waterTempC = Number(t.waterTempC.toFixed(2));
      stateObj.equilibrated = t.equilibrated;
      stateObj.raccoonActive = t.raccoonActive;
      stateObj.scatteredCount = t.scatteredCount;
    }
    window.game = {
      state: stateObj,
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.pauseSim();
      },
      resume() {
        scene.resumeSim();
      },
      startGame() {
        hud.setTitleVisible(false);
        scene.startGame();
      },
      startChallenge(idx) {
        hud.setTitleVisible(false);
        hud.hideResult();
        scene.loadChallenge(idx, false);
        scene.startGame();
      },
      pumpBellows() {
        scene.pumpBellows();
      },
      moveSampleToFire() {
        scene.moveSampleToFire();
      },
      dropSampleInCalorimeter() {
        scene.dropSampleInCalorimeter();
      },
      spawnRaccoon() {
        scene.spawnRaccoon();
      },
      spraySquirtBottle() {
        scene.spraySquirtBottle();
      },
      triggerPressurePop() {
        scene.triggerPressurePop();
      },
      recallSamples() {
        scene.recallSamples();
      },
      submitIdentification(m) {
        scene.submitIdentification(m);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTRGU3hPNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9DYW1wc2l0ZVNjZW5lLnRzIiwgIi4uL3NyYy9waHlzaWNzL2NhbG9yaW1ldHJ5LnRzIiwgIi4uL3NyYy91aS9IdWRPdmVybGF5LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFByb2dyZXNzIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDYW1wc2l0ZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2FtcHNpdGVTY2VuZSc7XG5pbXBvcnQgeyBMaXZlVGVsZW1ldHJ5LCBNYXRlcmlhbElkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRPdmVybGF5IH0gZnJvbSAnLi91aS9IdWRPdmVybGF5JztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIGNvbnN0IHByb2dyZXNzID0gYXdhaXQgbG9hZFByb2dyZXNzKCk7XG4gIGNvbnN0IHNvdW5kTWdyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuICBjb25zdCBzY2VuZSA9IG5ldyBDYW1wc2l0ZVNjZW5lKCk7XG5cbiAgbGV0IGxhdGVzdFRlbGVtZXRyeTogTGl2ZVRlbGVtZXRyeSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRPdmVybGF5KHtcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4ge1xuICAgICAgaHVkLnNldFRpdGxlVmlzaWJsZShmYWxzZSk7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIG9uU2VsZWN0TWV0YWw6IChtZXRhbDogTWF0ZXJpYWxJZCkgPT4ge1xuICAgICAgc2NlbmUuc3VibWl0SWRlbnRpZmljYXRpb24obWV0YWwpO1xuICAgIH0sXG4gICAgb25SZXNldFdhdGVyOiAoKSA9PiB7XG4gICAgICBzY2VuZS5yZXNldFdhdGVyQW5kU2FtcGxlKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHNvdW5kTWdyLnRvZ2dsZU11dGUoKSxcbiAgICBvblJldHJ5TGV2ZWw6ICgpID0+IHtcbiAgICAgIHNjZW5lLmxvYWRDaGFsbGVuZ2UobGF0ZXN0VGVsZW1ldHJ5Py5jaGFsbGVuZ2VJbmRleCA/PyAwLCB0cnVlKTtcbiAgICAgIHNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgb25OZXh0TGV2ZWw6ICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAobGF0ZXN0VGVsZW1ldHJ5Py5jaGFsbGVuZ2VJbmRleCA/PyAwKSArIDE7XG4gICAgICBzY2VuZS5sb2FkQ2hhbGxlbmdlKG5leHRJZHgsIHRydWUpO1xuICAgICAgc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgc2NlbmUuY29uZmlndXJlKFxuICAgIHNvdW5kTWdyLFxuICAgIHtcbiAgICAgIG9uVGVsZW1ldHJ5OiAodDogTGl2ZVRlbGVtZXRyeSkgPT4ge1xuICAgICAgICBsYXRlc3RUZWxlbWV0cnkgPSB0O1xuICAgICAgICBodWQudXBkYXRlKHQpO1xuICAgICAgICBzeW5jV2luZG93R2FtZVN0YXRlKHQpO1xuICAgICAgfSxcbiAgICAgIG9uQ2hhbGxlbmdlRmluaXNoZWQ6IChvcHRzKSA9PiB7XG4gICAgICAgIGh1ZC5zaG93UmVzdWx0KG9wdHMpO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHByb2dyZXNzXG4gICk7XG5cbiAgY29uc3QgZ2FtZUNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMTQxMicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShnYW1lQ29uZmlnKTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgcmVzaWxpZW5jZVxuICBwaGFzZXJHYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3Qgc3RhdGVPYmogPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnIGFzICd0aXRsZScgfCAncGxheWluZycgfCAncmVzdWx0JyB8ICdnYW1lb3ZlcicsXG4gICAgc2NvcmU6IHByb2dyZXNzLmJlc3RTY29yZSB8fCAwLFxuICAgIGxpdmVzOiAzLFxuICAgIGNoYWxsZW5nZUluZGV4OiAwLFxuICAgIHN0YXJzVG90YWw6IDAsXG4gICAgYmxvY2tUZW1wQzogMjAsXG4gICAgd2F0ZXJUZW1wQzogMjAsXG4gICAgZXF1aWxpYnJhdGVkOiBmYWxzZSxcbiAgICByYWNjb29uQWN0aXZlOiBmYWxzZSxcbiAgICBzY2F0dGVyZWRDb3VudDogMCxcbiAgICBwbGF5ZXI6IHsgeDogNDIwLCB5OiA0MjAgfSxcbiAgfTtcblxuICBmdW5jdGlvbiBzeW5jV2luZG93R2FtZVN0YXRlKHQ6IExpdmVUZWxlbWV0cnkpOiB2b2lkIHtcbiAgICBzdGF0ZU9iai5zY3JlZW4gPSB0LnNjcmVlbjtcbiAgICBzdGF0ZU9iai5zY29yZSA9IHQuc2NvcmU7XG4gICAgc3RhdGVPYmoubGl2ZXMgPSBNYXRoLm1heCgxLCAzIC0gdC5taXN0YWtlcyk7XG4gICAgc3RhdGVPYmouY2hhbGxlbmdlSW5kZXggPSB0LmNoYWxsZW5nZUluZGV4O1xuICAgIHN0YXRlT2JqLnN0YXJzVG90YWwgPSB0LnN0YXJzRWFybmVkVG90YWw7XG4gICAgc3RhdGVPYmouYmxvY2tUZW1wQyA9IE51bWJlcih0LmJsb2NrVGVtcEMudG9GaXhlZCgyKSk7XG4gICAgc3RhdGVPYmoud2F0ZXJUZW1wQyA9IE51bWJlcih0LndhdGVyVGVtcEMudG9GaXhlZCgyKSk7XG4gICAgc3RhdGVPYmouZXF1aWxpYnJhdGVkID0gdC5lcXVpbGlicmF0ZWQ7XG4gICAgc3RhdGVPYmoucmFjY29vbkFjdGl2ZSA9IHQucmFjY29vbkFjdGl2ZTtcbiAgICBzdGF0ZU9iai5zY2F0dGVyZWRDb3VudCA9IHQuc2NhdHRlcmVkQ291bnQ7XG4gIH1cblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogc3RhdGVPYmosXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBzY2VuZS5wYXVzZVNpbSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgc2NlbmUucmVzdW1lU2ltKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICBodWQuc2V0VGl0bGVWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgc3RhcnRDaGFsbGVuZ2UoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGh1ZC5zZXRUaXRsZVZpc2libGUoZmFsc2UpO1xuICAgICAgaHVkLmhpZGVSZXN1bHQoKTtcbiAgICAgIHNjZW5lLmxvYWRDaGFsbGVuZ2UoaWR4LCBmYWxzZSk7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHB1bXBCZWxsb3dzKCk6IHZvaWQge1xuICAgICAgc2NlbmUucHVtcEJlbGxvd3MoKTtcbiAgICB9LFxuICAgIG1vdmVTYW1wbGVUb0ZpcmUoKTogdm9pZCB7XG4gICAgICBzY2VuZS5tb3ZlU2FtcGxlVG9GaXJlKCk7XG4gICAgfSxcbiAgICBkcm9wU2FtcGxlSW5DYWxvcmltZXRlcigpOiB2b2lkIHtcbiAgICAgIHNjZW5lLmRyb3BTYW1wbGVJbkNhbG9yaW1ldGVyKCk7XG4gICAgfSxcbiAgICBzcGF3blJhY2Nvb24oKTogdm9pZCB7XG4gICAgICBzY2VuZS5zcGF3blJhY2Nvb24oKTtcbiAgICB9LFxuICAgIHNwcmF5U3F1aXJ0Qm90dGxlKCk6IHZvaWQge1xuICAgICAgc2NlbmUuc3ByYXlTcXVpcnRCb3R0bGUoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJQcmVzc3VyZVBvcCgpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnRyaWdnZXJQcmVzc3VyZVBvcCgpO1xuICAgIH0sXG4gICAgcmVjYWxsU2FtcGxlcygpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnJlY2FsbFNhbXBsZXMoKTtcbiAgICB9LFxuICAgIHN1Ym1pdElkZW50aWZpY2F0aW9uKG06IE1hdGVyaWFsSWQpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnN1Ym1pdElkZW50aWZpY2F0aW9uKG0pO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2JlbGxvd3MnXG4gIHwgJ3NpenpsZSdcbiAgfCAncG9wJ1xuICB8ICdzcXVpcnQnXG4gIHwgJ3JhY2Nvb24nXG4gIHwgJ3JlY2FsbCdcbiAgfCAnY2hpbWUnXG4gIHwgJ3N1Y2Nlc3MnXG4gIHwgJ2Vycm9yJztcblxuY29uc3QgU0ZYX1VSTFM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIGJlbGxvd3M6ICdhc3NldHMvYXVkaW8vc2Z4X2JlbGxvd3Mud2F2JyxcbiAgc2l6emxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaXp6bGUud2F2JyxcbiAgcG9wOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3Aud2F2JyxcbiAgc3F1aXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zcXVpcnQud2F2JyxcbiAgcmFjY29vbjogJ2Fzc2V0cy9hdWRpby9zZnhfcmFjY29vbi53YXYnLFxuICByZWNhbGw6ICdhc3NldHMvYXVkaW8vc2Z4X3JlY2FsbC53YXYnLFxuICBjaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2hpbWUud2F2JyxcbiAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnLFxuICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbUVsICYmICF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMubG9hZGluZ1N0YXJ0ZWQpIHtcbiAgICAgIHRoaXMubG9hZGluZ1N0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWRCdWZmZXJzKCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJnbUVsKSB7XG4gICAgICBjb25zdCBlbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2NhbXBmaXJlX2JnbS5tcDMnKTtcbiAgICAgIGVsLmxvb3AgPSB0cnVlO1xuICAgICAgZWwudm9sdW1lID0gMC4zNDtcbiAgICAgIHRoaXMuYmdtRWwgPSBlbDtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB2b2lkIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWRCdWZmZXJzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX1VSTFMpIGFzIFtTZnhLZXksIHN0cmluZ11bXTtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIGVudHJpZXMubWFwKGFzeW5jIChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChrZXksIGRlY29kZWQpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjcyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoMCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgcGxheWJhY2sgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgaWYgKG11dGUpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cbiIsICJjb25zdCBtZW1TdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIHN0YXJzQnlDaGFsbGVuZ2U6IFJlY29yZDxudW1iZXIsIG51bWJlcj47XG4gIGJlc3RTY29yZTogbnVtYmVyO1xufVxuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdjYWxvcmltZXRlcl9jYW1wZmlyZV9wcm9ncmVzc192MSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIGNvbnN0IGZhbGxiYWNrOiBTYXZlZFByb2dyZXNzID0geyBzdGFyc0J5Q2hhbGxlbmdlOiB7fSwgYmVzdFNjb3JlOiAwIH07XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQ8U2F2ZWRQcm9ncmVzcz4oU1RPUkFHRV9LRVksIGZhbGxiYWNrKSxcbiAgICAgICAgbmV3IFByb21pc2U8U2F2ZWRQcm9ncmVzcz4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShmYWxsYmFjayksIDgwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAoZGF0YSAmJiB0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzdGFyc0J5Q2hhbGxlbmdlOiBkYXRhLnN0YXJzQnlDaGFsbGVuZ2UgPz8ge30sXG4gICAgICAgICAgYmVzdFNjb3JlOiB0eXBlb2YgZGF0YS5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gZGF0YS5iZXN0U2NvcmUgOiAwLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIGZhbGxiYWNrO1xuICAgIH1cbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpID8/IG1lbVN0b3JlLmdldChTVE9SQUdFX0tFWSk7XG4gICAgaWYgKCFyYXcpIHJldHVybiBmYWxsYmFjaztcbiAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgU2F2ZWRQcm9ncmVzcztcbiAgICByZXR1cm4ge1xuICAgICAgc3RhcnNCeUNoYWxsZW5nZTogcGFyc2VkLnN0YXJzQnlDaGFsbGVuZ2UgPz8ge30sXG4gICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0U2NvcmUgOiAwLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IHJhdyA9IG1lbVN0b3JlLmdldChTVE9SQUdFX0tFWSk7XG4gICAgaWYgKCFyYXcpIHJldHVybiBmYWxsYmFjaztcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBTYXZlZFByb2dyZXNzO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIGZhbGxiYWNrO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKHByb2dyZXNzOiBTYXZlZFByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShwcm9ncmVzcyk7XG4gIG1lbVN0b3JlLnNldChTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgcHJvZ3Jlc3MpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgcGxhdGZvcm0gc3RvcmFnZToga2VlcCBpbi1tZW1vcnkgY29weVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQU1CSUVOVF9URU1QX0MsXG4gIENIQUxMRU5HRVMsXG4gIE1BVEVSSUFMUyxcbiAgY29tcHV0ZUVxdWlsaWJyaXVtVGVtcCxcbiAgY29tcHV0ZUhlYXRUaW50LFxuICBjb21wdXRlV2F0ZXJIZWF0SixcbiAgZGVkdWNlU3BlY2lmaWNIZWF0LFxufSBmcm9tICcuLi9waHlzaWNzL2NhbG9yaW1ldHJ5JztcbmltcG9ydCB7IFNhdmVkUHJvZ3Jlc3MsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIENoYWxsZW5nZUNvbmZpZyxcbiAgQ3VydmVQb2ludCxcbiAgTGl2ZVRlbGVtZXRyeSxcbiAgTWF0ZXJpYWxJZCxcbiAgU2FtcGxlTG9jYXRpb24sXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFNjYXR0ZXJlZFNhbXBsZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXNlWFJhdGlvOiBudW1iZXI7XG4gIGJhc2VZUmF0aW86IG51bWJlcjtcbiAgcmVjYWxsaW5nOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGdyb3c6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZUNhbGxiYWNrcyB7XG4gIG9uVGVsZW1ldHJ5OiAodDogTGl2ZVRlbGVtZXRyeSkgPT4gdm9pZDtcbiAgb25DaGFsbGVuZ2VGaW5pc2hlZDogKG9wdHM6IHtcbiAgICBwYXNzZWQ6IGJvb2xlYW47XG4gICAgc3RhcnM6IG51bWJlcjtcbiAgICB0aXRsZTogc3RyaW5nO1xuICAgIGJyZWFrZG93bkxpbmVzOiBzdHJpbmdbXTtcbiAgICBpc0xhc3RMZXZlbDogYm9vbGVhbjtcbiAgfSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIENhbXBzaXRlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNvdW5kTWdyITogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIGNhbGxiYWNrcyE6IFNjZW5lQ2FsbGJhY2tzO1xuICBwcml2YXRlIHByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0geyBzdGFyc0J5Q2hhbGxlbmdlOiB7fSwgYmVzdFNjb3JlOiAwIH07XG5cbiAgLy8gTGF5b3V0IGFuY2hvcnMgKGNvbXB1dGVkIGR5bmFtaWNhbGx5IG9uIHJlc2l6ZSlcbiAgcHJpdmF0ZSB3b3JsZFcgPSAxMjgwO1xuICBwcml2YXRlIHdvcmxkSCA9IDcyMDtcbiAgcHJpdmF0ZSBiZW5jaFRvcFkgPSA1MDA7XG4gIHByaXZhdGUgZmlyZUdyYXRlUG9zID0geyB4OiAyNTAsIHk6IDQ5MCB9O1xuICBwcml2YXRlIGJlbmNoUGFkUG9zID0geyB4OiA1MjAsIHk6IDQ3MCB9O1xuICBwcml2YXRlIGNhbFBvcyA9IHsgeDogNjQwLCB5OiA0NTUgfTtcbiAgcHJpdmF0ZSBjYWxEcm9wWm9uZSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgMCwgMTIwLCAxNjApO1xuICBwcml2YXRlIGZpcmVEcm9wWm9uZSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgMCwgMTgwLCAxNTApO1xuICBwcml2YXRlIHRyYXlEcm9wWm9uZSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgMCwgMTMwLCAxMDApO1xuICBwcml2YXRlIHRvbmdzSG9tZVBvcyA9IHsgeDogNzUwLCB5OiA0NzUgfTtcbiAgcHJpdmF0ZSB0cmF5UG9zID0geyB4OiA4NDAsIHk6IDQ3NSB9O1xuICBwcml2YXRlIHNxdWlydFBvcyA9IHsgeDogNDMwLCB5OiA0NjAgfTtcbiAgcHJpdmF0ZSBiZWxsb3dzUG9zID0geyB4OiAxMTUsIHk6IDU0NSB9O1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZpcmVHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBtZXRhbGx1cmdpc3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FtcGZpcmVIZWFydGghOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVsbG93cyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3b3JrYmVuY2ghOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2Fsb3JpbWV0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2FtcGxlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNhbXBsZUdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHNhbXBsZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc29ydGluZ1RyYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFiVG9uZ3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3F1aXJ0Qm90dGxlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJhY2Nvb24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmFjY29vbkJ1YmJsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIERpZWdldGljIG1ldGVycyAmIGxhYmVscyBkcmF3biBpbiBjYW52YXNcbiAgcHJpdmF0ZSBtZXRlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aGVybW9UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmlyZUhlYXRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmVsbG93c1Byb21wdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRyYXlQcm9tcHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBQYXJ0aWNsZXMgJiBzY2F0dGVyZWQgb3Jlc1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc2NhdHRlcmVkU2FtcGxlczogU2NhdHRlcmVkU2FtcGxlW10gPSBbXTtcblxuICAvLyBDb3JlIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAncmVzdWx0JyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIGNoYWxsZW5nZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjaGFsbGVuZ2U6IENoYWxsZW5nZUNvbmZpZyA9IENIQUxMRU5HRVNbMF07XG4gIHByaXZhdGUgc2FtcGxlTG9jYXRpb246IFNhbXBsZUxvY2F0aW9uID0gJ2JlbmNoJztcbiAgcHJpdmF0ZSBibG9ja1RlbXBDID0gQU1CSUVOVF9URU1QX0M7XG4gIHByaXZhdGUgYmxvY2tEcm9wVGVtcEM6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdhdGVyVGVtcEMgPSBBTUJJRU5UX1RFTVBfQztcbiAgcHJpdmF0ZSB3YXRlckluaXRpYWxDID0gQU1CSUVOVF9URU1QX0M7XG4gIHByaXZhdGUgdGFyZ2V0RXFUZW1wQzogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZXF1aWxpYnJhdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGVxdWlsaWJyYXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGVxRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgZmlyZUhlYXQgPSAzMjsgLy8gMC4uMTAwXG4gIHByaXZhdGUgcHJlc3N1cmUgPSAwOyAvLyAwLi4xMDBcbiAgcHJpdmF0ZSBjdXJ2ZTogQ3VydmVQb2ludFtdID0gW107XG4gIHByaXZhdGUgY3VydmVTYW1wbGVBY2N1bSA9IDA7XG5cbiAgLy8gQ2FtcHNpdGUgZXZlbnQgc3RhdGVcbiAgcHJpdmF0ZSByYWNjb29uQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcmFjY29vbkZsZWVpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWNjb29uVGltZXIgPSAxNztcbiAgcHJpdmF0ZSByYWNjb29uWFJhdGlvID0gMC44NjtcbiAgcHJpdmF0ZSByYWNjb29uQm9iVCA9IDA7XG4gIHByaXZhdGUgbWlzdGFrZXMgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBpZGxlQW5pbVQgPSAwO1xuICBwcml2YXRlIGVtYmVyQWNjdW0gPSAwO1xuICBwcml2YXRlIHN0ZWFtQWNjdW0gPSAwO1xuICBwcml2YXRlIHRlbGVtZXRyeUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdnaW5nVG9uZ3MgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiYXRoRXZhbHVhdGVkID0gZmFsc2U7XG5cbiAgLy8gUmVzaXplIGxpc3RlbmVyIHJlZiBmb3IgY2xlYW4gdGVhcmRvd25cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDYW1wc2l0ZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoXG4gICAgc291bmRNZ3I6IFNvdW5kTWFuYWdlcixcbiAgICBjYWxsYmFja3M6IFNjZW5lQ2FsbGJhY2tzLFxuICAgIHByb2dyZXNzOiBTYXZlZFByb2dyZXNzXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc291bmRNZ3IgPSBzb3VuZE1ncjtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnByb2dyZXNzID0gcHJvZ3Jlc3M7XG4gICAgdGhpcy5zY29yZSA9IHByb2dyZXNzLmJlc3RTY29yZSB8fCAwO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW1wc2l0ZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY2FtcHNpdGVfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtZXRhbGx1cmdpc3QnLCAnYXNzZXRzL3Nwcml0ZXMvbWV0YWxsdXJnaXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FtcGZpcmVfaGVhcnRoJywgJ2Fzc2V0cy9zcHJpdGVzL2NhbXBmaXJlX2hlYXJ0aC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlbGxvd3MnLCAnYXNzZXRzL3Nwcml0ZXMvYmVsbG93cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dvcmtiZW5jaCcsICdhc3NldHMvc3ByaXRlcy93b3JrYmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYWxvcmltZXRlcicsICdhc3NldHMvc3ByaXRlcy9jYWxvcmltZXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2luZ290X3JhdycsICdhc3NldHMvc3ByaXRlcy9pbmdvdF9yYXcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRlcl9mbGFzaycsICdhc3NldHMvc3ByaXRlcy93YXRlcl9mbGFzay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NxdWlydF9ib3R0bGUnLCAnYXNzZXRzL3Nwcml0ZXMvc3F1aXJ0X2JvdHRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvcnRpbmdfdHJheScsICdhc3NldHMvc3ByaXRlcy9zb3J0aW5nX3RyYXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfdG9uZ3MnLCAnYXNzZXRzL3Nwcml0ZXMvbGFiX3RvbmdzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmFjY29vbicsICdhc3NldHMvc3ByaXRlcy9yYWNjb29uLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHkgb24gc2NlbmUgY3JlYXRlL3Jlc3RhcnRcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuc2NhdHRlcmVkU2FtcGxlcyA9IFtdO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdnaW5nVG9uZ3MgPSBmYWxzZTtcblxuICAgIC8vIDEuIEJhY2tncm91bmRcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NhbXBzaXRlX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFdhcm0gY2FtcGZpcmUgZ3JvdW5kIGdsb3dcbiAgICB0aGlzLmZpcmVHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMTIwLCAweGZmN2IyOSwgMC4yOClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMy4gTWV0YWxsdXJnaXN0IHN0YW5kaW5nIHdhcm1seSBiZWhpbmQgdGhlIHdvcmtiZW5jaFxuICAgIHRoaXMubWV0YWxsdXJnaXN0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21ldGFsbHVyZ2lzdCcpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gNC4gQ2FtcGZpcmUgSGVhcnRoICYgQmVsbG93c1xuICAgIHRoaXMuY2FtcGZpcmVIZWFydGggPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2FtcGZpcmVfaGVhcnRoJykuc2V0T3JpZ2luKDAuNSwgMC44Mikuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5iZWxsb3dzID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnYmVsbG93cycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIC8vIDUuIFdvcmtiZW5jaCBmb3JlZ3JvdW5kXG4gICAgdGhpcy53b3JrYmVuY2ggPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd29ya2JlbmNoJykuc2V0T3JpZ2luKDAuNSwgMC4yMikuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA2LiBDYWxvcmltZXRlclxuICAgIHRoaXMuY2Fsb3JpbWV0ZXIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdjYWxvcmltZXRlcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44OClcbiAgICAgIC5zZXREZXB0aCgxMilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAvLyA3LiBTcXVpcnQgQm90dGxlIChmbGlwcGVkIHRvIHBvaW50IHJpZ2h0IGFjcm9zcyB0aGUgd29ya2JlbmNoIHRvd2FyZCByYWNjb29ucylcbiAgICB0aGlzLnNxdWlydEJvdHRsZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NxdWlydF9ib3R0bGUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuODgpXG4gICAgICAuc2V0RmxpcFgodHJ1ZSlcbiAgICAgIC5zZXREZXB0aCgxMylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAvLyA4LiBTb3J0aW5nIFRyYXkgJiBMYWIgVG9uZ3NcbiAgICB0aGlzLnNvcnRpbmdUcmF5ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc29ydGluZ190cmF5JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjgyKVxuICAgICAgLnNldERlcHRoKDExKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMubGFiVG9uZ3MgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdsYWJfdG9uZ3MnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcblxuICAgIC8vIDkuIEFjdGl2ZSBTYW1wbGUgKEluZ290IG9yIFdhdGVyIEZsYXNrKSArIEdsb3cgKyBUZW1wIFRhZ1xuICAgIHRoaXMuc2FtcGxlR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDQ0LCAweGZmNmUxYSwgMClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMuc2FtcGxlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnaW5nb3RfcmF3JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjY1KVxuICAgICAgLnNldERlcHRoKDE1KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSwgZHJhZ2dhYmxlOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5zYW1wbGVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMjAuMFx1MDBCMEMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlMycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNDIsIDI0LCAxNCwgMC44NiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICAvLyAxMC4gQ3VyaW91cyBSYWNjb29uXG4gICAgdGhpcy5yYWNjb29uID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncmFjY29vbicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44OClcbiAgICAgIC5zZXREZXB0aCgxNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMucmFjY29vbkJ1YmJsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA3NCcsXG4gICAgICAgIHN0cm9rZTogJyMzYTFhMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMjMpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyAxMS4gRGllZ2V0aWMgVGhlcm1vbWV0ZXIgQmFyICYgRmlyZSBIZWF0IEdyYXBoaWNzXG4gICAgdGhpcy5tZXRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMudGhlcm1vVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMjAuMFx1MDBCMEMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5ZjdmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjIsIDM0LCA0MiwgMC44NiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgyMSk7XG5cbiAgICB0aGlzLmZpcmVIZWF0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ29hbHMgMzIlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQ0OWMnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDQ1LCAyMiwgMTIsIDAuODQpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5iZWxsb3dzUHJvbXB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQdW1wIEJlbGxvd3MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTViNCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNDUsIDI2LCAxNSwgMC44MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCgyMSk7XG5cbiAgICB0aGlzLnRyYXlQcm9tcHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NvcnRpbmcgVHJheScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlNWI0JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg0NSwgMjYsIDE1LCAwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIxKTtcblxuICAgIHRoaXMuc2V0dXBJbnRlcmFjdGlvbnMoKTtcblxuICAgIC8vIEluaXRpYWwgbGF5b3V0ICsgcmVzaXplIHN1YnNjcmlwdGlvbiB3aXRoIGNsZWFuIHNodXRkb3duIGNsZWFudXBcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkQ2hhbGxlbmdlKDAsIGZhbHNlKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnRlcmFjdGlvbnMoKTogdm9pZCB7XG4gICAgLy8gVW5sb2NrIGF1ZGlvIG9uIGFueSBwb2ludGVyIGRvd25cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3I/LnVubG9jaygpO1xuICAgIH0pO1xuXG4gICAgLy8gQmVsbG93cyBjbGljay90YXBcbiAgICB0aGlzLmJlbGxvd3Mub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMucHVtcEJlbGxvd3MoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0IEIgb3IgU3BhY2UgdG8gcHVtcCBiZWxsb3dzXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tQicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnB1bXBCZWxsb3dzKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5wdW1wQmVsbG93cygpO1xuICAgIH0pO1xuXG4gICAgLy8gU3F1aXJ0IGJvdHRsZSBjbGljayBPUiBjbGlja2luZyByYWNjb29uIGRpcmVjdGx5IHNwcmF5cyB3YXRlclxuICAgIHRoaXMuc3F1aXJ0Qm90dGxlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnNwcmF5U3F1aXJ0Qm90dGxlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yYWNjb29uLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnNwcmF5U3F1aXJ0Qm90dGxlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBTb3J0aW5nIHRyYXkgY2xpY2sgYWxzbyByZWNhbGxzIGlmIHBsYXllciB0YXBzIHRyYXkgd2hpbGUgc2FtcGxlcyBzY2F0dGVyZWRcbiAgICB0aGlzLnNvcnRpbmdUcmF5Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zY2F0dGVyZWRTYW1wbGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5yZWNhbGxTYW1wbGVzKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBEcmFnZ2luZyBzYW1wbGUgaW5nb3QvZmxhc2sgJiBsYWIgdG9uZ3NcbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ2RyYWdzdGFydCcsXG4gICAgICAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0KSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuc291bmRNZ3I/LnVubG9jaygpO1xuICAgICAgICBpZiAob2JqID09PSB0aGlzLnNhbXBsZVNwcml0ZSAmJiAhdGhpcy5lcXVpbGlicmF0aW5nKSB7XG4gICAgICAgICAgdGhpcy5zYW1wbGVMb2NhdGlvbiA9ICdkcmFnZ2luZyc7XG4gICAgICAgICAgdGhpcy5zYW1wbGVTcHJpdGUuc2V0RGVwdGgoMjQpO1xuICAgICAgICAgIHRoaXMuc291bmRNZ3I/LnBsYXlTZngoJ2NoaW1lJywgMC40NSk7XG4gICAgICAgIH0gZWxzZSBpZiAob2JqID09PSB0aGlzLmxhYlRvbmdzKSB7XG4gICAgICAgICAgdGhpcy5kcmFnZ2luZ1RvbmdzID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmxhYlRvbmdzLnNldERlcHRoKDI0KTtcbiAgICAgICAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2Z4KCdjaGltZScsIDAuNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICdkcmFnJyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgaWYgKG9iaiA9PT0gdGhpcy5zYW1wbGVTcHJpdGUgJiYgdGhpcy5zYW1wbGVMb2NhdGlvbiA9PT0gJ2RyYWdnaW5nJykge1xuICAgICAgICAgIHRoaXMuc2FtcGxlU3ByaXRlLnNldFBvc2l0aW9uKGRyYWdYLCBkcmFnWSk7XG4gICAgICAgIH0gZWxzZSBpZiAob2JqID09PSB0aGlzLmxhYlRvbmdzICYmIHRoaXMuZHJhZ2dpbmdUb25ncykge1xuICAgICAgICAgIHRoaXMubGFiVG9uZ3Muc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ2RyYWdlbmQnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBpZiAob2JqID09PSB0aGlzLnNhbXBsZVNwcml0ZSAmJiB0aGlzLnNhbXBsZUxvY2F0aW9uID09PSAnZHJhZ2dpbmcnKSB7XG4gICAgICAgICAgdGhpcy5zYW1wbGVTcHJpdGUuc2V0RGVwdGgoMTUpO1xuICAgICAgICAgIGNvbnN0IHggPSB0aGlzLnNhbXBsZVNwcml0ZS54O1xuICAgICAgICAgIGNvbnN0IHkgPSB0aGlzLnNhbXBsZVNwcml0ZS55O1xuXG4gICAgICAgICAgaWYgKFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyh0aGlzLmNhbERyb3Bab25lLCB4LCB5KSkge1xuICAgICAgICAgICAgdGhpcy5kcm9wU2FtcGxlSW5DYWxvcmltZXRlcigpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKHRoaXMuZmlyZURyb3Bab25lLCB4LCB5KSkge1xuICAgICAgICAgICAgdGhpcy5tb3ZlU2FtcGxlVG9GaXJlKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuc2FtcGxlTG9jYXRpb24gPSAnYmVuY2gnO1xuICAgICAgICAgICAgdGhpcy5zbmFwU2FtcGxlVG9DdXJyZW50QW5jaG9yKCk7XG4gICAgICAgICAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2Z4KCdjaGltZScsIDAuMzUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgICAgfSBlbHNlIGlmIChvYmogPT09IHRoaXMubGFiVG9uZ3MgJiYgdGhpcy5kcmFnZ2luZ1RvbmdzKSB7XG4gICAgICAgICAgdGhpcy5kcmFnZ2luZ1RvbmdzID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5sYWJUb25ncy5zZXREZXB0aCgxNCk7XG4gICAgICAgICAgY29uc3QgeCA9IHRoaXMubGFiVG9uZ3MueDtcbiAgICAgICAgICBjb25zdCB5ID0gdGhpcy5sYWJUb25ncy55O1xuICAgICAgICAgIGlmIChQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnModGhpcy50cmF5RHJvcFpvbmUsIHgsIHkpKSB7XG4gICAgICAgICAgICB0aGlzLnJlY2FsbFNhbXBsZXMoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IHRoaXMubGFiVG9uZ3MsXG4gICAgICAgICAgICB4OiB0aGlzLnRvbmdzSG9tZVBvcy54LFxuICAgICAgICAgICAgeTogdGhpcy50b25nc0hvbWVQb3MueSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndvcmxkVyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy53b3JsZEggPSBNYXRoLm1heCgyNDAsIGgpO1xuXG4gICAgLy8gTGVhdmUgcmlnaHQtc2lkZSBicmVhdGhpbmcgcm9vbSBvbiB3aWRlIHNjcmVlbnMgZm9yIHRoZSBMYWIgTm90ZWJvb2sgcGFuZWxcbiAgICBjb25zdCBub3RlYm9va1Jlc2VydmUgPSB3ID49IDkyMCA/IDMxOCA6IHcgPj0gNzIwID8gMjcwIDogMDtcbiAgICBjb25zdCBwbGF5VyA9IE1hdGgubWF4KDQ2MCwgdyAtIG5vdGVib29rUmVzZXJ2ZSk7XG4gICAgY29uc3Qgc2NhbGVVID0gTWF0aC5taW4ocGxheVcgLyA5NDAsIGggLyA3MDApO1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlciBmaXRcbiAgICBjb25zdCBiZ1RleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdjYW1wc2l0ZV9iZycpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyBiZ1RleC53aWR0aCwgaCAvIGJnVGV4LmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIEdyb3VuZCAvIHdvcmtiZW5jaCBiYXNlbGluZVxuICAgIGNvbnN0IGdyb3VuZFkgPSBoICogMC44NDtcbiAgICB0aGlzLmJlbmNoVG9wWSA9IGdyb3VuZFkgLSAxMTggKiBzY2FsZVU7XG5cbiAgICAvLyBDYW1wZmlyZSBIZWFydGggKGxlZnQgY2xlYXJpbmcpXG4gICAgY29uc3QgaGVhcnRoWCA9IHBsYXlXICogMC4yMjtcbiAgICBjb25zdCBoZWFydGhZID0gZ3JvdW5kWSArIDggKiBzY2FsZVU7XG4gICAgdGhpcy5jYW1wZmlyZUhlYXJ0aC5zZXRQb3NpdGlvbihoZWFydGhYLCBoZWFydGhZKS5zZXRTY2FsZSgwLjUyICogc2NhbGVVKTtcbiAgICB0aGlzLmZpcmVHbG93LnNldFBvc2l0aW9uKGhlYXJ0aFgsIGhlYXJ0aFkgLSA0NiAqIHNjYWxlVSkuc2V0UmFkaXVzKDExMCAqIHNjYWxlVSk7XG4gICAgdGhpcy5maXJlR3JhdGVQb3MgPSB7IHg6IGhlYXJ0aFgsIHk6IGhlYXJ0aFkgLSA4MiAqIHNjYWxlVSB9O1xuICAgIHRoaXMuZmlyZURyb3Bab25lLnNldFRvKFxuICAgICAgaGVhcnRoWCAtIDExMCAqIHNjYWxlVSxcbiAgICAgIGhlYXJ0aFkgLSAxNzUgKiBzY2FsZVUsXG4gICAgICAyMjAgKiBzY2FsZVUsXG4gICAgICAxODAgKiBzY2FsZVVcbiAgICApO1xuXG4gICAgLy8gQmVsbG93cyAoZmFyIGxlZnQgcG9pbnRpbmcgYXQgY2FtcGZpcmUpXG4gICAgdGhpcy5iZWxsb3dzUG9zID0geyB4OiBNYXRoLm1heCg1OCAqIHNjYWxlVSwgcGxheVcgKiAwLjA4NSksIHk6IGhlYXJ0aFkgLSAxOCAqIHNjYWxlVSB9O1xuICAgIHRoaXMuYmVsbG93cy5zZXRQb3NpdGlvbih0aGlzLmJlbGxvd3NQb3MueCwgdGhpcy5iZWxsb3dzUG9zLnkpLnNldFNjYWxlKDAuMjggKiBzY2FsZVUpO1xuICAgIHRoaXMuYmVsbG93c1Byb21wdC5zZXRQb3NpdGlvbih0aGlzLmJlbGxvd3NQb3MueCwgdGhpcy5iZWxsb3dzUG9zLnkgKyA0MiAqIHNjYWxlVSk7XG4gICAgdGhpcy5maXJlSGVhdFRleHQuc2V0UG9zaXRpb24oaGVhcnRoWCwgaGVhcnRoWSArIDI2ICogc2NhbGVVKTtcblxuICAgIC8vIFdvb2RlbiBXb3JrYmVuY2ggKGNlbnRlci1yaWdodCBvZiBwbGF5YWJsZSBhcmVhKVxuICAgIGNvbnN0IGJlbmNoWCA9IHBsYXlXICogMC42NTtcbiAgICB0aGlzLndvcmtiZW5jaC5zZXRQb3NpdGlvbihiZW5jaFgsIHRoaXMuYmVuY2hUb3BZKS5zZXRTY2FsZSgwLjk1ICogc2NhbGVVLCAwLjc4ICogc2NhbGVVKTtcblxuICAgIC8vIE1ldGFsbHVyZ2lzdCBzdGFuZGluZyBiZWhpbmQgbGVmdC1jZW50ZXIgb2Ygd29ya2JlbmNoXG4gICAgdGhpcy5tZXRhbGx1cmdpc3RcbiAgICAgIC5zZXRQb3NpdGlvbihiZW5jaFggLSAxNDUgKiBzY2FsZVUsIHRoaXMuYmVuY2hUb3BZICsgNTUgKiBzY2FsZVUpXG4gICAgICAuc2V0U2NhbGUoMC41MiAqIHNjYWxlVSk7XG5cbiAgICAvLyBQcm9wcyBvbiB0b3Agb2Ygd29ya2JlbmNoXG4gICAgY29uc3QgcHJvcFkgPSB0aGlzLmJlbmNoVG9wWSArIDEyICogc2NhbGVVO1xuICAgIHRoaXMuc3F1aXJ0UG9zID0geyB4OiBiZW5jaFggLSAxOTAgKiBzY2FsZVUsIHk6IHByb3BZICsgNCAqIHNjYWxlVSB9O1xuICAgIHRoaXMuc3F1aXJ0Qm90dGxlLnNldFBvc2l0aW9uKHRoaXMuc3F1aXJ0UG9zLngsIHRoaXMuc3F1aXJ0UG9zLnkpLnNldFNjYWxlKDAuMzIgKiBzY2FsZVUpO1xuXG4gICAgdGhpcy5iZW5jaFBhZFBvcyA9IHsgeDogYmVuY2hYIC0gOTYgKiBzY2FsZVUsIHk6IHByb3BZICsgNCAqIHNjYWxlVSB9O1xuXG4gICAgdGhpcy5jYWxQb3MgPSB7IHg6IGJlbmNoWCArIDE4ICogc2NhbGVVLCB5OiBwcm9wWSArIDggKiBzY2FsZVUgfTtcbiAgICB0aGlzLmNhbG9yaW1ldGVyLnNldFBvc2l0aW9uKHRoaXMuY2FsUG9zLngsIHRoaXMuY2FsUG9zLnkpLnNldFNjYWxlKDAuMzggKiBzY2FsZVUpO1xuICAgIHRoaXMuY2FsRHJvcFpvbmUuc2V0VG8oXG4gICAgICB0aGlzLmNhbFBvcy54IC0gNzUgKiBzY2FsZVUsXG4gICAgICB0aGlzLmNhbFBvcy55IC0gMTc1ICogc2NhbGVVLFxuICAgICAgMTUwICogc2NhbGVVLFxuICAgICAgMTg1ICogc2NhbGVVXG4gICAgKTtcblxuICAgIHRoaXMudG9uZ3NIb21lUG9zID0geyB4OiBiZW5jaFggKyAxMjggKiBzY2FsZVUsIHk6IHByb3BZIC0gMTYgKiBzY2FsZVUgfTtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdUb25ncykge1xuICAgICAgdGhpcy5sYWJUb25ncy5zZXRQb3NpdGlvbih0aGlzLnRvbmdzSG9tZVBvcy54LCB0aGlzLnRvbmdzSG9tZVBvcy55KS5zZXRTY2FsZSgwLjM0ICogc2NhbGVVKTtcbiAgICB9XG5cbiAgICB0aGlzLnRyYXlQb3MgPSB7IHg6IGJlbmNoWCArIDE5NSAqIHNjYWxlVSwgeTogcHJvcFkgKyAxMCAqIHNjYWxlVSB9O1xuICAgIHRoaXMuc29ydGluZ1RyYXkuc2V0UG9zaXRpb24odGhpcy50cmF5UG9zLngsIHRoaXMudHJheVBvcy55KS5zZXRTY2FsZSgwLjI0ICogc2NhbGVVKTtcbiAgICB0aGlzLnRyYXlEcm9wWm9uZS5zZXRUbyhcbiAgICAgIHRoaXMudHJheVBvcy54IC0gNzAgKiBzY2FsZVUsXG4gICAgICB0aGlzLnRyYXlQb3MueSAtIDYwICogc2NhbGVVLFxuICAgICAgMTQwICogc2NhbGVVLFxuICAgICAgMTAwICogc2NhbGVVXG4gICAgKTtcbiAgICB0aGlzLnRyYXlQcm9tcHQuc2V0UG9zaXRpb24odGhpcy50cmF5UG9zLngsIHRoaXMudHJheVBvcy55ICsgMjQgKiBzY2FsZVUpO1xuXG4gICAgLy8gU2FtcGxlIHNwcml0ZSBzY2FsaW5nXG4gICAgY29uc3Qgc2FtcGxlU2NhbGUgPSB0aGlzLmNoYWxsZW5nZS5tYXRlcmlhbElkID09PSAnd2F0ZXInID8gMC4yNyAqIHNjYWxlVSA6IDAuMjggKiBzY2FsZVU7XG4gICAgdGhpcy5zYW1wbGVTcHJpdGUuc2V0U2NhbGUoc2FtcGxlU2NhbGUpO1xuICAgIHRoaXMuc2FtcGxlR2xvdy5zZXRSYWRpdXMoNDQgKiBzY2FsZVUpO1xuICAgIHRoaXMuc25hcFNhbXBsZVRvQ3VycmVudEFuY2hvcigpO1xuXG4gICAgLy8gUmFjY29vbiBzY2FsaW5nICYgcGxhY2VtZW50XG4gICAgdGhpcy5yYWNjb29uLnNldFNjYWxlKDAuMzQgKiBzY2FsZVUpO1xuICAgIGlmICh0aGlzLnJhY2Nvb25BY3RpdmUpIHtcbiAgICAgIHRoaXMucmFjY29vbi5zZXRQb3NpdGlvbihwbGF5VyAqIHRoaXMucmFjY29vblhSYXRpbywgcHJvcFkgKyA4ICogc2NhbGVVKTtcbiAgICB9XG5cbiAgICAvLyBSZXBvc2l0aW9uIHNjYXR0ZXJlZCBvcmUgc2FtcGxlc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNjYXR0ZXJlZFNhbXBsZXMpIHtcbiAgICAgIGlmICghcy5yZWNhbGxpbmcpIHtcbiAgICAgICAgcy5zcHJpdGUuc2V0UG9zaXRpb24ocGxheVcgKiBzLmJhc2VYUmF0aW8sIGggKiBzLmJhc2VZUmF0aW8pLnNldFNjYWxlKDAuMTUgKiBzY2FsZVUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd0RpZWdldGljTWV0ZXJzKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmRNZ3I/LnVubG9jaygpO1xuICAgIHRoaXMuc291bmRNZ3I/LnBsYXlTZngoJ2NoaW1lJywgMC42NSk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkQ2hhbGxlbmdlKHRoaXMuY2hhbGxlbmdlSW5kZXgsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIGxvYWRDaGFsbGVuZ2UoaW5kZXg6IG51bWJlciwgcGxheUNoaW1lID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuY2hhbGxlbmdlSW5kZXggPSAoKGluZGV4ICUgQ0hBTExFTkdFUy5sZW5ndGgpICsgQ0hBTExFTkdFUy5sZW5ndGgpICUgQ0hBTExFTkdFUy5sZW5ndGg7XG4gICAgdGhpcy5jaGFsbGVuZ2UgPSBDSEFMTEVOR0VTW3RoaXMuY2hhbGxlbmdlSW5kZXhdO1xuXG4gICAgdGhpcy5zYW1wbGVMb2NhdGlvbiA9ICdiZW5jaCc7XG4gICAgdGhpcy5ibG9ja1RlbXBDID0gQU1CSUVOVF9URU1QX0M7XG4gICAgdGhpcy5ibG9ja0Ryb3BUZW1wQyA9IG51bGw7XG4gICAgdGhpcy53YXRlckluaXRpYWxDID0gdGhpcy5jaGFsbGVuZ2Uud2F0ZXJJbml0aWFsQztcbiAgICB0aGlzLndhdGVyVGVtcEMgPSB0aGlzLmNoYWxsZW5nZS53YXRlckluaXRpYWxDO1xuICAgIHRoaXMudGFyZ2V0RXFUZW1wQyA9IG51bGw7XG4gICAgdGhpcy5lcXVpbGlicmF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lcXVpbGlicmF0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVxRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5maXJlSGVhdCA9IDM1O1xuICAgIHRoaXMucHJlc3N1cmUgPSAwO1xuICAgIHRoaXMuY3VydmUgPSBbXTtcbiAgICB0aGlzLmN1cnZlU2FtcGxlQWNjdW0gPSAwO1xuICAgIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuYmF0aEV2YWx1YXRlZCA9IGZhbHNlO1xuXG4gICAgLy8gQ2xlYXIgcmFjY29vbiAmIHNjYXR0ZXJlZCBzYW1wbGVzXG4gICAgdGhpcy5yYWNjb29uQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5yYWNjb29uRmxlZWluZyA9IGZhbHNlO1xuICAgIHRoaXMucmFjY29vbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJhY2Nvb25CdWJibGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5yYWNjb29uVGltZXIgPSAxNSArICh0aGlzLmNoYWxsZW5nZUluZGV4ICUgMykgKiAzO1xuICAgIHRoaXMuY2xlYXJTY2F0dGVyZWRTYW1wbGVzKCk7XG5cbiAgICBjb25zdCBtYXQgPSBNQVRFUklBTFNbdGhpcy5jaGFsbGVuZ2UubWF0ZXJpYWxJZF07XG4gICAgdGhpcy5zYW1wbGVTcHJpdGUuc2V0VGV4dHVyZShtYXQuc3ByaXRlS2V5KTtcbiAgICB0aGlzLnNhbXBsZVNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnVwZGF0ZVNhbXBsZVZpc3VhbHMoKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMud29ybGRXLCB0aGlzLndvcmxkSCk7XG5cbiAgICBpZiAocGxheUNoaW1lKSB7XG4gICAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2Z4KCdjaGltZScsIDAuNTUpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFdhdGVyQW5kU2FtcGxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZE1ncj8ucGxheVNmeCgnY2hpbWUnLCAwLjUpO1xuICAgIHRoaXMuc2FtcGxlTG9jYXRpb24gPSAnYmVuY2gnO1xuICAgIHRoaXMuYmxvY2tUZW1wQyA9IEFNQklFTlRfVEVNUF9DO1xuICAgIHRoaXMuYmxvY2tEcm9wVGVtcEMgPSBudWxsO1xuICAgIHRoaXMud2F0ZXJUZW1wQyA9IHRoaXMuY2hhbGxlbmdlLndhdGVySW5pdGlhbEM7XG4gICAgdGhpcy50YXJnZXRFcVRlbXBDID0gbnVsbDtcbiAgICB0aGlzLmVxdWlsaWJyYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmVxdWlsaWJyYXRlZCA9IGZhbHNlO1xuICAgIHRoaXMuZXFFbGFwc2VkID0gMDtcbiAgICB0aGlzLnByZXNzdXJlID0gMDtcbiAgICB0aGlzLmN1cnZlID0gW107XG4gICAgdGhpcy5iYXRoRXZhbHVhdGVkID0gZmFsc2U7XG4gICAgdGhpcy5zYW1wbGVTcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy5zbmFwU2FtcGxlVG9DdXJyZW50QW5jaG9yKCk7XG4gICAgdGhpcy51cGRhdGVTYW1wbGVWaXN1YWxzKCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgcHVtcEJlbGxvd3MoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1ncj8udW5sb2NrKCk7XG4gICAgdGhpcy5maXJlSGVhdCA9IE1hdGgubWluKDEwMCwgdGhpcy5maXJlSGVhdCArIDI2KTtcbiAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2Z4KCdiZWxsb3dzJywgMC43OCk7XG5cbiAgICAvLyBUYWN0aWxlIHNxdWFzaC1hbmQtc3RyZXRjaCBwdW1wIHR3ZWVuXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuYmVsbG93cyk7XG4gICAgY29uc3QgYmFzZVNYID0gdGhpcy5iZWxsb3dzLnNjYWxlWDtcbiAgICBjb25zdCBiYXNlU1kgPSB0aGlzLmJlbGxvd3Muc2NhbGVZO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmJlbGxvd3MsXG4gICAgICBzY2FsZVk6IGJhc2VTWSAqIDAuNzIsXG4gICAgICBzY2FsZVg6IGJhc2VTWCAqIDEuMTIsXG4gICAgICBkdXJhdGlvbjogOTUsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBQdWZmIG9mIGFpciAmIGVtYmVyIGJ1cnN0XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShcbiAgICAgICAgdGhpcy5iZWxsb3dzUG9zLnggKyA0MixcbiAgICAgICAgdGhpcy5iZWxsb3dzUG9zLnkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC04LCA4KSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigxNDAsIDI0MCksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oLTM1LCAyMCksXG4gICAgICAgIDB4ZmZmMGQ0LFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDQsIDcpLFxuICAgICAgICAwLjM1LFxuICAgICAgICAwLjVcbiAgICAgICk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgIHRoaXMuZmlyZUdyYXRlUG9zLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0zNSwgMzUpLFxuICAgICAgICB0aGlzLmZpcmVHcmF0ZVBvcy55ICsgMzUsXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oLTM1LCAzNSksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oLTEzMCwgLTY1KSxcbiAgICAgICAgaSAlIDIgPT09IDAgPyAweGZmYTYzMCA6IDB4ZmY1YTFmLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDMsIDYpLFxuICAgICAgICAwLjc1LFxuICAgICAgICAtMC4zXG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3ZlU2FtcGxlVG9GaXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmVxdWlsaWJyYXRpbmcpIHJldHVybjtcbiAgICB0aGlzLnNhbXBsZUxvY2F0aW9uID0gJ2ZpcmUnO1xuICAgIHRoaXMuc25hcFNhbXBsZVRvQ3VycmVudEFuY2hvcigpO1xuICAgIHRoaXMuc291bmRNZ3I/LnBsYXlTZngoJ2NoaW1lJywgMC41KTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBkcm9wU2FtcGxlSW5DYWxvcmltZXRlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lcXVpbGlicmF0aW5nKSByZXR1cm47XG4gICAgY29uc3QgbWF0ID0gTUFURVJJQUxTW3RoaXMuY2hhbGxlbmdlLm1hdGVyaWFsSWRdO1xuICAgIHRoaXMuc2FtcGxlTG9jYXRpb24gPSAnY2Fsb3JpbWV0ZXInO1xuICAgIHRoaXMuYmxvY2tEcm9wVGVtcEMgPSB0aGlzLmJsb2NrVGVtcEM7XG4gICAgdGhpcy53YXRlckluaXRpYWxDID0gdGhpcy53YXRlclRlbXBDO1xuICAgIHRoaXMudGFyZ2V0RXFUZW1wQyA9IGNvbXB1dGVFcXVpbGlicml1bVRlbXAoXG4gICAgICB0aGlzLmNoYWxsZW5nZS5ibG9ja01hc3NHLFxuICAgICAgbWF0LnNwZWNpZmljSGVhdCxcbiAgICAgIHRoaXMuYmxvY2tUZW1wQyxcbiAgICAgIHRoaXMuY2hhbGxlbmdlLndhdGVyTWFzc0csXG4gICAgICB0aGlzLndhdGVySW5pdGlhbENcbiAgICApO1xuICAgIHRoaXMuZXF1aWxpYnJhdGluZyA9IHRydWU7XG4gICAgdGhpcy5lcXVpbGlicmF0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVxRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5jdXJ2ZSA9IFt7IHQ6IDAsIGJsb2NrQzogdGhpcy5ibG9ja1RlbXBDLCB3YXRlckM6IHRoaXMud2F0ZXJUZW1wQyB9XTtcbiAgICB0aGlzLmN1cnZlU2FtcGxlQWNjdW0gPSAwO1xuICAgIHRoaXMuYmF0aEV2YWx1YXRlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zbmFwU2FtcGxlVG9DdXJyZW50QW5jaG9yKCk7XG4gICAgdGhpcy5zb3VuZE1ncj8ucGxheVNmeCgnc2l6emxlJywgdGhpcy5ibG9ja1RlbXBDID4gNDUgPyAwLjg1IDogMC40NSk7XG5cbiAgICAvLyBCdXJzdCBvZiByaXNpbmcgc3RlYW0gY3VybHMgc2NhbGVkIGJ5IFx1MDM5NFRcbiAgICBjb25zdCBkVCA9IE1hdGgubWF4KDAsIHRoaXMuYmxvY2tUZW1wQyAtIHRoaXMud2F0ZXJUZW1wQyk7XG4gICAgY29uc3QgYnVyc3RDb3VudCA9IE1hdGgubWluKDE4LCBNYXRoLm1heCg0LCBNYXRoLmZsb29yKGRUIC8gMTIpKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidXJzdENvdW50OyBpKyspIHtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShcbiAgICAgICAgdGhpcy5jYWxQb3MueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTI0LCAyNCksXG4gICAgICAgIHRoaXMuY2FsUG9zLnkgLSA2OCxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtMjIsIDIyKSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtODUsIC00MCksXG4gICAgICAgIDB4ZWFmN2ZmLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDcsIDEzKSxcbiAgICAgICAgMS4xLFxuICAgICAgICAxLjRcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gQ2hlZXJmdWwgcmVhY3Rpb24gYm91bmNlIG9uIG1ldGFsbHVyZ2lzdFxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLm1ldGFsbHVyZ2lzdCxcbiAgICAgIHk6IHRoaXMubWV0YWxsdXJnaXN0LnkgLSA4LFxuICAgICAgZHVyYXRpb246IDEzMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJQcmVzc3VyZVBvcCgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2Z4KCdwb3AnLCAwLjkpO1xuICAgIHRoaXMucHJlc3N1cmUgPSAwO1xuICAgIHRoaXMubWlzdGFrZXMgKz0gMTtcblxuICAgIC8vIENvb2wgaW5nb3Qgc2xpZ2h0bHkgYW5kIGJvdW5jZSBpdCBiYWNrIHRvIHdvcmtiZW5jaFxuICAgIHRoaXMuYmxvY2tUZW1wQyA9IE1hdGgubWluKHRoaXMuYmxvY2tUZW1wQywgMjEwKTtcbiAgICB0aGlzLnNhbXBsZUxvY2F0aW9uID0gJ2JlbmNoJztcbiAgICB0aGlzLnNuYXBTYW1wbGVUb0N1cnJlbnRBbmNob3IoKTtcblxuICAgIC8vIENhbWVyYSBtaWNyby1zaGFrZSArIGVtYmVyIGJ1cnN0XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgIHRoaXMuZmlyZUdyYXRlUG9zLngsXG4gICAgICAgIHRoaXMuZmlyZUdyYXRlUG9zLnksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4MCwgMTgwKSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtMjAwLCAtNDApLFxuICAgICAgICBpICUgMiA9PT0gMCA/IDB4ZmY3NzIyIDogMHhmZmUyOWMsXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNCwgOSksXG4gICAgICAgIDAuOCxcbiAgICAgICAgLTAuNFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBTY2F0dGVyIDMgbG9vc2Ugb3JlIHNhbXBsZXMgYWNyb3NzIHRoZSBjYW1wc2l0ZVxuICAgIHRoaXMuc3Bhd25TY2F0dGVyZWRPcmVzKDMpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNjYXR0ZXJlZE9yZXMoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwb3RzID0gW1xuICAgICAgeyB4cjogMC4xNCwgeXI6IDAuNzIgfSxcbiAgICAgIHsgeHI6IDAuMzQsIHlyOiAwLjg3IH0sXG4gICAgICB7IHhyOiAwLjU2LCB5cjogMC45MCB9LFxuICAgICAgeyB4cjogMC43NCwgeXI6IDAuODggfSxcbiAgICBdO1xuICAgIGNvbnN0IG5vdGVib29rUmVzZXJ2ZSA9IHRoaXMud29ybGRXID49IDkyMCA/IDMxOCA6IHRoaXMud29ybGRXID49IDcyMCA/IDI3MCA6IDA7XG4gICAgY29uc3QgcGxheVcgPSBNYXRoLm1heCg0NjAsIHRoaXMud29ybGRXIC0gbm90ZWJvb2tSZXNlcnZlKTtcbiAgICBjb25zdCBzY2FsZVUgPSBNYXRoLm1pbihwbGF5VyAvIDk0MCwgdGhpcy53b3JsZEggLyA3MDApO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zY2F0dGVyZWRTYW1wbGVzLmxlbmd0aCA+PSA0KSBicmVhaztcbiAgICAgIGNvbnN0IHNwb3QgPSBzcG90c1t0aGlzLnNjYXR0ZXJlZFNhbXBsZXMubGVuZ3RoICUgc3BvdHMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh0aGlzLmZpcmVHcmF0ZVBvcy54LCB0aGlzLmZpcmVHcmF0ZVBvcy55LCAnaW5nb3RfcmF3JylcbiAgICAgICAgLnNldFNjYWxlKDAuMTUgKiBzY2FsZVUpXG4gICAgICAgIC5zZXRUaW50KDB4Yzg5YTc0KVxuICAgICAgICAuc2V0RGVwdGgoMTcpXG4gICAgICAgIC5zZXRBbmdsZShQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yNSwgMjUpKTtcblxuICAgICAgY29uc3QgdGFyZ2V0WCA9IHBsYXlXICogc3BvdC54cjtcbiAgICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLndvcmxkSCAqIHNwb3QueXI7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcHJpdGUsXG4gICAgICAgIHg6IHRhcmdldFgsXG4gICAgICAgIHk6IHRhcmdldFksXG4gICAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC00MCwgNDApLFxuICAgICAgICBkdXJhdGlvbjogNDIwICsgaSAqIDcwLFxuICAgICAgICBlYXNlOiAnQm91bmNlLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc2NhdHRlcmVkU2FtcGxlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBiYXNlWFJhdGlvOiBzcG90LnhyLFxuICAgICAgICBiYXNlWVJhdGlvOiBzcG90LnlyLFxuICAgICAgICByZWNhbGxpbmc6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlY2FsbFNhbXBsZXMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NhdHRlcmVkU2FtcGxlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuc291bmRNZ3I/LnBsYXlTZngoJ2NoaW1lJywgMC40NSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc291bmRNZ3I/LnBsYXlTZngoJ3JlY2FsbCcsIDAuODIpO1xuXG4gICAgY29uc3QgdG9SZWNhbGwgPSBbLi4udGhpcy5zY2F0dGVyZWRTYW1wbGVzXTtcbiAgICB0aGlzLnNjYXR0ZXJlZFNhbXBsZXMgPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG9SZWNhbGwubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGl0ZW0gPSB0b1JlY2FsbFtpXTtcbiAgICAgIGl0ZW0ucmVjYWxsaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGl0ZW0uc3ByaXRlLFxuICAgICAgICB4OiB0aGlzLnRyYXlQb3MueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE2LCAxNiksXG4gICAgICAgIHk6IHRoaXMudHJheVBvcy55IC0gOCxcbiAgICAgICAgc2NhbGU6IGl0ZW0uc3ByaXRlLnNjYWxlICogMC40NSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAzNjAgKyBpICogNjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VJbicsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBpdGVtLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBHb2xkZW4gc3BhcmtsZSBvdmVyIHNvcnRpbmcgdHJheVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICB0aGlzLnRyYXlQb3MueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTI0LCAyNCksXG4gICAgICAgIHRoaXMudHJheVBvcy55IC0gMTAsXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oLTQ1LCA0NSksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oLTk1LCAtMzApLFxuICAgICAgICAweGZmZGM3MyxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigzLCA2KSxcbiAgICAgICAgMC42NSxcbiAgICAgICAgLTAuMlxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTY2F0dGVyZWRTYW1wbGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNjYXR0ZXJlZFNhbXBsZXMpIHtcbiAgICAgIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5zY2F0dGVyZWRTYW1wbGVzID0gW107XG4gIH1cblxuICBwdWJsaWMgc3Bhd25SYWNjb29uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJhY2Nvb25BY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnJhY2Nvb25BY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMucmFjY29vbkZsZWVpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnJhY2Nvb25YUmF0aW8gPSAwLjkyO1xuICAgIHRoaXMucmFjY29vbkJvYlQgPSAwO1xuXG4gICAgY29uc3Qgbm90ZWJvb2tSZXNlcnZlID0gdGhpcy53b3JsZFcgPj0gOTIwID8gMzE4IDogdGhpcy53b3JsZFcgPj0gNzIwID8gMjcwIDogMDtcbiAgICBjb25zdCBwbGF5VyA9IE1hdGgubWF4KDQ2MCwgdGhpcy53b3JsZFcgLSBub3RlYm9va1Jlc2VydmUpO1xuICAgIGNvbnN0IHNjYWxlVSA9IE1hdGgubWluKHBsYXlXIC8gOTQwLCB0aGlzLndvcmxkSCAvIDcwMCk7XG5cbiAgICB0aGlzLnJhY2Nvb25cbiAgICAgIC5zZXRGbGlwWChmYWxzZSlcbiAgICAgIC5zZXRQb3NpdGlvbihwbGF5VyAqIHRoaXMucmFjY29vblhSYXRpbywgdGhpcy5iZW5jaFRvcFkgKyAyMCAqIHNjYWxlVSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucmFjY29vbkJ1YmJsZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2Z4KCdyYWNjb29uJywgMC43Mik7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgc3ByYXlTcXVpcnRCb3R0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1ncj8udW5sb2NrKCk7XG4gICAgdGhpcy5zb3VuZE1ncj8ucGxheVNmeCgnc3F1aXJ0JywgMC44KTtcblxuICAgIC8vIEJvdHRsZSByZWNvaWwgdHdlZW5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5zcXVpcnRCb3R0bGUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNxdWlydEJvdHRsZSxcbiAgICAgIGFuZ2xlOiAxMixcbiAgICAgIGR1cmF0aW9uOiA4NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIFdhdGVyIGRyb3BsZXRzIGFyYyB0b3dhcmQgcmFjY29vbiAob3IgcmlnaHQgYWNyb3NzIHRhYmxlKVxuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLnJhY2Nvb25BY3RpdmUgPyB0aGlzLnJhY2Nvb24ueCA6IHRoaXMuc3F1aXJ0UG9zLnggKyAxOTA7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMucmFjY29vbkFjdGl2ZSA/IHRoaXMucmFjY29vbi55IC0gMjYgOiB0aGlzLnNxdWlydFBvcy55IC0gMzA7XG4gICAgY29uc3QgZHggPSB0YXJnZXRYIC0gdGhpcy5zcXVpcnRQb3MueDtcbiAgICBjb25zdCBkeSA9IHRhcmdldFkgLSAodGhpcy5zcXVpcnRQb3MueSAtIDM1KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTE7IGkrKykge1xuICAgICAgY29uc3QgZiA9IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC41O1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICB0aGlzLnNxdWlydFBvcy54ICsgMTIsXG4gICAgICAgIHRoaXMuc3F1aXJ0UG9zLnkgLSAzOCxcbiAgICAgICAgZHggKiAxLjkgKiBmICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjUsIDI1KSxcbiAgICAgICAgZHkgKiAxLjkgKiBmICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNDUsIDEwKSxcbiAgICAgICAgMHg3YmU4ZmYsXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMywgNiksXG4gICAgICAgIDAuNDIsXG4gICAgICAgIDAuMlxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5yYWNjb29uQWN0aXZlICYmICF0aGlzLnJhY2Nvb25GbGVlaW5nKSB7XG4gICAgICB0aGlzLnJhY2Nvb25GbGVlaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMucmFjY29vbi5zZXRGbGlwWCh0cnVlKTtcbiAgICAgIHRoaXMucmFjY29vbkJ1YmJsZVxuICAgICAgICAuc2V0VGV4dCgnIScpXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnJhY2Nvb24ueCwgdGhpcy5yYWNjb29uLnkgLSA1NClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2Z4KCdyYWNjb29uJywgMC42KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3VibWl0SWRlbnRpZmljYXRpb24oZ3Vlc3M6IE1hdGVyaWFsSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNoYWxsZW5nZS5tb2RlICE9PSAnaWRlbnRpZnknKSByZXR1cm47XG4gICAgY29uc3QgdHJ1ZU1hdCA9IE1BVEVSSUFMU1t0aGlzLmNoYWxsZW5nZS5tYXRlcmlhbElkXTtcbiAgICBjb25zdCBndWVzc01hdCA9IE1BVEVSSUFMU1tndWVzc107XG5cbiAgICBpZiAoZ3Vlc3MgPT09IHRoaXMuY2hhbGxlbmdlLm1hdGVyaWFsSWQpIHtcbiAgICAgIGNvbnN0IHN0YXJzID0gTWF0aC5tYXgoMSwgMyAtIHRoaXMubWlzdGFrZXMgLSAodGhpcy5zY2F0dGVyZWRTYW1wbGVzLmxlbmd0aCA+IDAgPyAxIDogMCkpO1xuICAgICAgdGhpcy5jb21wbGV0ZUNoYWxsZW5nZShzdGFycywgW1xuICAgICAgICBgSWRlbnRpZmllZDogJHt0cnVlTWF0Lm5hbWV9ICgke3RydWVNYXQuc3ltYm9sfSlgLFxuICAgICAgICBgVHJ1ZSBTcGVjaWZpYyBIZWF0OiAke3RydWVNYXQuc3BlY2lmaWNIZWF0LnRvRml4ZWQoMyl9IEovZ1x1MDBCMENgLFxuICAgICAgICBgTWVhc3VyZWQgVF9lcTogJHt0aGlzLndhdGVyVGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYCxcbiAgICAgICAgYEVmZmljaWVuY3kgQm9udXM6ICR7c3RhcnMgPT09IDMgPyAnRmxhd2xlc3MgTGFiIFdvcmshJyA6ICdTb2xpZCBEZWR1Y3Rpb24nfWAsXG4gICAgICBdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taXN0YWtlcyArPSAxO1xuICAgICAgdGhpcy5zb3VuZE1ncj8ucGxheVNmeCgnZXJyb3InLCAwLjc1KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgMC4wMDUpO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgICAvLyBHaXZlIGNsZWFyIGltbWVkaWF0ZSBmZWVkYmFjayBpbiBoaW50IHRvYXN0IHZpYSB0ZWxlbWV0cnlcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVGVsZW1ldHJ5KHtcbiAgICAgICAgLi4udGhpcy5idWlsZFRlbGVtZXRyeSgpLFxuICAgICAgICBoaW50VGV4dDogYE5vdCAke2d1ZXNzTWF0Lm5hbWV9ICgke2d1ZXNzTWF0LnNwZWNpZmljSGVhdH0gSi9nXHUwMEIwQykgXHUyMDE0IGNvbXBhcmUgeW91ciBkZWR1Y2VkIGMgaW4gdGhlIExhYiBOb3RlYm9vayFgLFxuICAgICAgICBoaW50QWxlcnQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlVGhlcm1hbEJhdGgoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmF0aEV2YWx1YXRlZCB8fCB0aGlzLmNoYWxsZW5nZS5tb2RlICE9PSAndGhlcm1hbF9iYXRoJykgcmV0dXJuO1xuICAgIHRoaXMuYmF0aEV2YWx1YXRlZCA9IHRydWU7XG5cbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmNoYWxsZW5nZS50YXJnZXRUZW1wQyA/PyAzNS4wO1xuICAgIGNvbnN0IHRvbCA9IHRoaXMuY2hhbGxlbmdlLnRvbGVyYW5jZUMgPz8gMi4wO1xuICAgIGNvbnN0IHBlcmZUb2wgPSB0aGlzLmNoYWxsZW5nZS5wZXJmZWN0VG9sZXJhbmNlQyA/PyAwLjg7XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHRoaXMud2F0ZXJUZW1wQyAtIHRhcmdldCk7XG5cbiAgICBpZiAoZGlmZiA8PSB0b2wpIHtcbiAgICAgIGxldCBzdGFycyA9IGRpZmYgPD0gcGVyZlRvbCA/IDMgOiAyO1xuICAgICAgaWYgKHRoaXMubWlzdGFrZXMgPiAwIHx8IHRoaXMuc2NhdHRlcmVkU2FtcGxlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHN0YXJzID0gTWF0aC5tYXgoMSwgc3RhcnMgLSAxKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY29tcGxldGVDaGFsbGVuZ2Uoc3RhcnMsIFtcbiAgICAgICAgYFRhcmdldCBCYXRoOiAke3RhcmdldC50b0ZpeGVkKDEpfVx1MDBCMEMgKFx1MDBCMSR7dG9sLnRvRml4ZWQoMSl9XHUwMEIwQylgLFxuICAgICAgICBgWW91ciBCYXRoIFRfZXE6ICR7dGhpcy53YXRlclRlbXBDLnRvRml4ZWQoMSl9XHUwMEIwQyAoXHUwMzk0ID0gJHtkaWZmLnRvRml4ZWQoMil9XHUwMEIwQylgLFxuICAgICAgICBgSGVhdCBUcmFuc2ZlcnJlZDogJHtNYXRoLnJvdW5kKFxuICAgICAgICAgIGNvbXB1dGVXYXRlckhlYXRKKHRoaXMuY2hhbGxlbmdlLndhdGVyTWFzc0csIHRoaXMud2F0ZXJJbml0aWFsQywgdGhpcy53YXRlclRlbXBDKVxuICAgICAgICApfSBKYCxcbiAgICAgICAgYFByZWNpc2lvbjogJHtkaWZmIDw9IHBlcmZUb2wgPyAnTWFzdGVyIE1ldGFsbHVyZ2lzdCEnIDogJ1dpdGhpbiBUb2xlcmFuY2UnfWAsXG4gICAgICBdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taXN0YWtlcyArPSAxO1xuICAgICAgdGhpcy5zb3VuZE1ncj8ucGxheVNmeCgnZXJyb3InLCAwLjcyKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVGVsZW1ldHJ5KHtcbiAgICAgICAgLi4udGhpcy5idWlsZFRlbGVtZXRyeSgpLFxuICAgICAgICBoaW50VGV4dDogYEJhdGggcmVhY2hlZCAke3RoaXMud2F0ZXJUZW1wQy50b0ZpeGVkKDEpfVx1MDBCMEMgKEdvYWw6ICR7dGFyZ2V0LnRvRml4ZWQoMSl9XHUwMEIwQyBcdTAwQjEke3RvbC50b0ZpeGVkKDEpfVx1MDBCMEMpLiBDbGljayBSZXNldCBXYXRlciB0byB0cnkgYWdhaW4hYCxcbiAgICAgICAgaGludEFsZXJ0OiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUNoYWxsZW5nZShzdGFyczogbnVtYmVyLCBicmVha2Rvd25MaW5lczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdyZXN1bHQnO1xuICAgIHRoaXMuc291bmRNZ3I/LnBsYXlTZngoJ3N1Y2Nlc3MnLCAwLjg1KTtcblxuICAgIGNvbnN0IHByZXYgPSB0aGlzLnByb2dyZXNzLnN0YXJzQnlDaGFsbGVuZ2VbdGhpcy5jaGFsbGVuZ2UuaWRdID8/IDA7XG4gICAgdGhpcy5wcm9ncmVzcy5zdGFyc0J5Q2hhbGxlbmdlW3RoaXMuY2hhbGxlbmdlLmlkXSA9IE1hdGgubWF4KHByZXYsIHN0YXJzKTtcbiAgICB0aGlzLnNjb3JlICs9IHN0YXJzICogMTUwICsgMTAwO1xuICAgIHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5wcm9ncmVzcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMucHJvZ3Jlc3MpO1xuXG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25DaGFsbGVuZ2VGaW5pc2hlZCh7XG4gICAgICBwYXNzZWQ6IHRydWUsXG4gICAgICBzdGFycyxcbiAgICAgIHRpdGxlOiBgJHt0aGlzLmNoYWxsZW5nZS50aXRsZX0gXHUyMDE0IENvbXBsZXRlIWAsXG4gICAgICBicmVha2Rvd25MaW5lcyxcbiAgICAgIGlzTGFzdExldmVsOiB0aGlzLmNoYWxsZW5nZUluZGV4ID09PSBDSEFMTEVOR0VTLmxlbmd0aCAtIDEsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGF1c2VTaW0oKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lU2ltKCk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pZGxlQW5pbVQgKz0gZHQ7XG5cbiAgICAvLyAxLiBBbWJpZW50IGNhbXBmaXJlIGdsb3cgcHVsc2UgJiByaXNpbmcgZW1iZXJzXG4gICAgY29uc3QgaGVhdE5vcm0gPSB0aGlzLmZpcmVIZWF0IC8gMTAwO1xuICAgIGNvbnN0IGZsaWNrZXIgPSAwLjkyICsgMC4wOCAqIE1hdGguc2luKHRoaXMuaWRsZUFuaW1UICogMTEuNSkgKyAwLjA0ICogTWF0aC5jb3ModGhpcy5pZGxlQW5pbVQgKiAyMyk7XG4gICAgdGhpcy5maXJlR2xvdy5zZXRBbHBoYSgoMC4xOCArIDAuMzQgKiBoZWF0Tm9ybSkgKiBmbGlja2VyKTtcbiAgICB0aGlzLmZpcmVHbG93LnNldFNjYWxlKDAuODggKyAwLjI1ICogaGVhdE5vcm0gKiBmbGlja2VyKTtcblxuICAgIC8vIFN1YnRsZSBtZXRhbGx1cmdpc3QgYnJlYXRoaW5nXG4gICAgY29uc3QgYmFzZU1ldFNjYWxlID0gdGhpcy5tZXRhbGx1cmdpc3Quc2NhbGVYO1xuICAgIHRoaXMubWV0YWxsdXJnaXN0LnNldFNjYWxlKGJhc2VNZXRTY2FsZSwgYmFzZU1ldFNjYWxlICogKDEgKyAwLjAwOCAqIE1hdGguc2luKHRoaXMuaWRsZUFuaW1UICogMi40KSkpO1xuXG4gICAgdGhpcy5lbWJlckFjY3VtICs9IGR0ICogKDIuNSArIDggKiBoZWF0Tm9ybSk7XG4gICAgd2hpbGUgKHRoaXMuZW1iZXJBY2N1bSA+PSAxKSB7XG4gICAgICB0aGlzLmVtYmVyQWNjdW0gLT0gMTtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShcbiAgICAgICAgdGhpcy5maXJlR3JhdGVQb3MueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTM2LCAzNiksXG4gICAgICAgIHRoaXMuZmlyZUdyYXRlUG9zLnkgKyAzOCxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtMTYsIDE2KSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtNzUsIC0zNSksXG4gICAgICAgIE1hdGgucmFuZG9tKCkgPiAwLjQgPyAweGZmOWUzOCA6IDB4ZmY1YTFmLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIsIDQpLFxuICAgICAgICAwLjk1LFxuICAgICAgICAtMC4yNVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyAyLiBBY3RpdmUgZ2FtZXBsYXkgcGh5c2ljc1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyBDYW1wZmlyZSBoZWF0IGRlY2F5cyBnZW50bHkgdG93YXJkIHdhcm0gYmFzZWxpbmUgKDI4JSlcbiAgICAgIGlmICh0aGlzLmZpcmVIZWF0ID4gMjgpIHtcbiAgICAgICAgdGhpcy5maXJlSGVhdCA9IE1hdGgubWF4KDI4LCB0aGlzLmZpcmVIZWF0IC0gNy41ICogZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBIZWF0aW5nIG9uIGNhbXBmaXJlIGdyYXRlXG4gICAgICBpZiAodGhpcy5zYW1wbGVMb2NhdGlvbiA9PT0gJ2ZpcmUnKSB7XG4gICAgICAgIGNvbnN0IG1hdCA9IE1BVEVSSUFMU1t0aGlzLmNoYWxsZW5nZS5tYXRlcmlhbElkXTtcbiAgICAgICAgLy8gTG93ZXIgc3BlY2lmaWMgaGVhdCB3YXJtcyB1cCBzbGlnaHRseSBmYXN0ZXIsIHNjYWxlZCBieSBmaXJlSGVhdCFcbiAgICAgICAgY29uc3QgY0ZhY3RvciA9IE1hdGgubWluKDEuNiwgTWF0aC5tYXgoMC41NSwgMC45IC8gbWF0LnNwZWNpZmljSGVhdCkpO1xuICAgICAgICBjb25zdCByYXRlID0gKDEyICsgNDQgKiBoZWF0Tm9ybSkgKiBjRmFjdG9yO1xuICAgICAgICB0aGlzLmJsb2NrVGVtcEMgPSBNYXRoLm1pbigzMTUsIHRoaXMuYmxvY2tUZW1wQyArIHJhdGUgKiBkdCk7XG5cbiAgICAgICAgLy8gUHJlc3N1cmUgYnVpbGRzIGFib3ZlIDI1NVx1MDBCMENcbiAgICAgICAgaWYgKHRoaXMuYmxvY2tUZW1wQyA+IDI1NSkge1xuICAgICAgICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1pbigxMDAsIHRoaXMucHJlc3N1cmUgKyAodGhpcy5ibG9ja1RlbXBDIC0gMjUwKSAqIDAuNjUgKiBkdCk7XG4gICAgICAgICAgaWYgKHRoaXMucHJlc3N1cmUgPj0gMTAwIHx8IHRoaXMuYmxvY2tUZW1wQyA+PSAzMDgpIHtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlclByZXNzdXJlUG9wKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1heCgwLCB0aGlzLnByZXNzdXJlIC0gMjUgKiBkdCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zYW1wbGVMb2NhdGlvbiA9PT0gJ2JlbmNoJykge1xuICAgICAgICAvLyBHZW50bGUgYWlyIGNvb2xpbmcgb24gd29ya2JlbmNoXG4gICAgICAgIGlmICh0aGlzLmJsb2NrVGVtcEMgPiBBTUJJRU5UX1RFTVBfQykge1xuICAgICAgICAgIHRoaXMuYmxvY2tUZW1wQyA9IE1hdGgubWF4KFxuICAgICAgICAgICAgQU1CSUVOVF9URU1QX0MsXG4gICAgICAgICAgICB0aGlzLmJsb2NrVGVtcEMgLSAodGhpcy5ibG9ja1RlbXBDIC0gQU1CSUVOVF9URU1QX0MpICogMC4wNDUgKiBkdFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wcmVzc3VyZSA9IE1hdGgubWF4KDAsIHRoaXMucHJlc3N1cmUgLSAzNSAqIGR0KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zYW1wbGVMb2NhdGlvbiA9PT0gJ2NhbG9yaW1ldGVyJyAmJiB0aGlzLmVxdWlsaWJyYXRpbmcgJiYgdGhpcy50YXJnZXRFcVRlbXBDICE9PSBudWxsKSB7XG4gICAgICAgIC8vIEV4cG9uZW50aWFsIHRoZXJtYWwgZXF1aWxpYnJhdGlvbiBvYmV5aW5nIHFfbG9zdCh0KSA9IC1xX2dhaW5lZCh0KSBhdCBldmVyeSBpbnN0YW50XG4gICAgICAgIHRoaXMuZXFFbGFwc2VkICs9IGR0O1xuICAgICAgICBjb25zdCBrID0gMS4xNTsgLy8gZXF1aWxpYnJhdGlvbiByYXRlIGNvbnN0YW50ICh+NC4ycyB0byBzZXR0bGUpXG4gICAgICAgIGNvbnN0IGV4cEZhY3RvciA9IE1hdGguZXhwKC1rICogdGhpcy5lcUVsYXBzZWQpO1xuICAgICAgICBjb25zdCB0YjAgPSB0aGlzLmJsb2NrRHJvcFRlbXBDID8/IHRoaXMuYmxvY2tUZW1wQztcbiAgICAgICAgY29uc3QgZXEgPSB0aGlzLnRhcmdldEVxVGVtcEM7XG5cbiAgICAgICAgdGhpcy5ibG9ja1RlbXBDID0gZXEgKyAodGIwIC0gZXEpICogZXhwRmFjdG9yO1xuICAgICAgICB0aGlzLndhdGVyVGVtcEMgPSBlcSAtIChlcSAtIHRoaXMud2F0ZXJJbml0aWFsQykgKiBleHBGYWN0b3I7XG5cbiAgICAgICAgdGhpcy5jdXJ2ZVNhbXBsZUFjY3VtICs9IGR0O1xuICAgICAgICBpZiAodGhpcy5jdXJ2ZVNhbXBsZUFjY3VtID49IDAuMDkpIHtcbiAgICAgICAgICB0aGlzLmN1cnZlU2FtcGxlQWNjdW0gPSAwO1xuICAgICAgICAgIHRoaXMuY3VydmUucHVzaCh7IHQ6IHRoaXMuZXFFbGFwc2VkLCBibG9ja0M6IHRoaXMuYmxvY2tUZW1wQywgd2F0ZXJDOiB0aGlzLndhdGVyVGVtcEMgfSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSaXNpbmcgc3RlYW0gY3VybHMgd2hpbGUgXHUwMzk0VCBpcyBub3RpY2VhYmxlXG4gICAgICAgIGNvbnN0IGRlbHRhVCA9IE1hdGguYWJzKHRoaXMuYmxvY2tUZW1wQyAtIHRoaXMud2F0ZXJUZW1wQyk7XG4gICAgICAgIHRoaXMuc3RlYW1BY2N1bSArPSBkdCAqIE1hdGgubWluKDEwLCAxLjUgKyBkZWx0YVQgKiAwLjA5KTtcbiAgICAgICAgd2hpbGUgKHRoaXMuc3RlYW1BY2N1bSA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5zdGVhbUFjY3VtIC09IDE7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAgICAgdGhpcy5jYWxQb3MueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCksXG4gICAgICAgICAgICB0aGlzLmNhbFBvcy55IC0gNjgsXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMiwgMTIpLFxuICAgICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtNTUsIC0yOCksXG4gICAgICAgICAgICAweGVhZjdmZixcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNiwgMTApLFxuICAgICAgICAgICAgMS4xNSxcbiAgICAgICAgICAgIDEuMlxuICAgICAgICAgICk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGhpcy5lcUVsYXBzZWQgPj0gNC4yIHx8IE1hdGguYWJzKHRoaXMuYmxvY2tUZW1wQyAtIGVxKSA8IDAuMDgpIHtcbiAgICAgICAgICB0aGlzLmJsb2NrVGVtcEMgPSBlcTtcbiAgICAgICAgICB0aGlzLndhdGVyVGVtcEMgPSBlcTtcbiAgICAgICAgICB0aGlzLmVxdWlsaWJyYXRpbmcgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmVxdWlsaWJyYXRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5jdXJ2ZS5wdXNoKHsgdDogdGhpcy5lcUVsYXBzZWQsIGJsb2NrQzogZXEsIHdhdGVyQzogZXEgfSk7XG4gICAgICAgICAgdGhpcy5zb3VuZE1ncj8ucGxheVNmeCgnY2hpbWUnLCAwLjY1KTtcblxuICAgICAgICAgIGlmICh0aGlzLmNoYWxsZW5nZS5tb2RlID09PSAndGhlcm1hbF9iYXRoJykge1xuICAgICAgICAgICAgdGhpcy5ldmFsdWF0ZVRoZXJtYWxCYXRoKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIDMuIEN1cmlvdXMgUmFjY29vbiBldmVudCBsb29wXG4gICAgICBpZiAoIXRoaXMucmFjY29vbkFjdGl2ZSkge1xuICAgICAgICB0aGlzLnJhY2Nvb25UaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMucmFjY29vblRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnNwYXduUmFjY29vbigpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJhY2Nvb25Cb2JUICs9IGR0O1xuICAgICAgICBjb25zdCBub3RlYm9va1Jlc2VydmUgPSB0aGlzLndvcmxkVyA+PSA5MjAgPyAzMTggOiB0aGlzLndvcmxkVyA+PSA3MjAgPyAyNzAgOiAwO1xuICAgICAgICBjb25zdCBwbGF5VyA9IE1hdGgubWF4KDQ2MCwgdGhpcy53b3JsZFcgLSBub3RlYm9va1Jlc2VydmUpO1xuICAgICAgICBjb25zdCBzY2FsZVUgPSBNYXRoLm1pbihwbGF5VyAvIDk0MCwgdGhpcy53b3JsZEggLyA3MDApO1xuICAgICAgICBjb25zdCBiYXNlWSA9IHRoaXMuYmVuY2hUb3BZICsgMjAgKiBzY2FsZVU7XG5cbiAgICAgICAgaWYgKHRoaXMucmFjY29vbkZsZWVpbmcpIHtcbiAgICAgICAgICB0aGlzLnJhY2Nvb25YUmF0aW8gKz0gMC40MiAqIGR0O1xuICAgICAgICAgIHRoaXMucmFjY29vbi5zZXRQb3NpdGlvbihcbiAgICAgICAgICAgIHBsYXlXICogdGhpcy5yYWNjb29uWFJhdGlvLFxuICAgICAgICAgICAgYmFzZVkgLSBNYXRoLmFicyhNYXRoLnNpbih0aGlzLnJhY2Nvb25Cb2JUICogMTQpKSAqIDE4ICogc2NhbGVVXG4gICAgICAgICAgKTtcbiAgICAgICAgICB0aGlzLnJhY2Nvb25CdWJibGUuc2V0UG9zaXRpb24odGhpcy5yYWNjb29uLngsIHRoaXMucmFjY29vbi55IC0gNTQgKiBzY2FsZVUpO1xuICAgICAgICAgIGlmICh0aGlzLnJhY2Nvb25YUmF0aW8gPiAxLjA4KSB7XG4gICAgICAgICAgICB0aGlzLnJhY2Nvb25BY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMucmFjY29vbkZsZWVpbmcgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMucmFjY29vbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgIHRoaXMucmFjY29vbkJ1YmJsZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgIHRoaXMucmFjY29vblRpbWVyID0gMjAgKyBNYXRoLnJhbmRvbSgpICogODtcbiAgICAgICAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnJhY2Nvb25YUmF0aW8gLT0gMC4wNjggKiBkdDtcbiAgICAgICAgICB0aGlzLnJhY2Nvb24uc2V0UG9zaXRpb24oXG4gICAgICAgICAgICBwbGF5VyAqIHRoaXMucmFjY29vblhSYXRpbyxcbiAgICAgICAgICAgIGJhc2VZIC0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5yYWNjb29uQm9iVCAqIDkpKSAqIDcgKiBzY2FsZVVcbiAgICAgICAgICApO1xuICAgICAgICAgIC8vIFJlYWNoZWQgc2FtcGxlIGFyZWEhXG4gICAgICAgICAgaWYgKHRoaXMucmFjY29vblhSYXRpbyA8PSAwLjU0KSB7XG4gICAgICAgICAgICB0aGlzLnJhY2Nvb25GbGVlaW5nID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMucmFjY29vbi5zZXRGbGlwWCh0cnVlKTtcbiAgICAgICAgICAgIHRoaXMubWlzdGFrZXMgKz0gMTtcbiAgICAgICAgICAgIHRoaXMuc291bmRNZ3I/LnBsYXlTZngoJ2Vycm9yJywgMC42NSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduU2NhdHRlcmVkT3JlcygyKTtcbiAgICAgICAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHAuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAuZ2Z4LnggKz0gcC52eCAqIGR0O1xuICAgICAgcC5nZngueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBmcmFjID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHAuZ2Z4LnNldEFscGhhKGZyYWMgKiAwLjg1KTtcbiAgICAgIHAuZ2Z4LnNldFNjYWxlKE1hdGgubWF4KDAuMiwgMSArICgxIC0gZnJhYykgKiBwLmdyb3cpKTtcbiAgICB9XG5cbiAgICAvLyA1LiBWaXN1YWxzICYgcGVyaW9kaWMgdGVsZW1ldHJ5IHB1c2hcbiAgICB0aGlzLnVwZGF0ZVNhbXBsZVZpc3VhbHMoKTtcbiAgICB0aGlzLmRyYXdEaWVnZXRpY01ldGVycygpO1xuXG4gICAgdGhpcy50ZWxlbWV0cnlBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy50ZWxlbWV0cnlBY2N1bSA+PSAwLjEpIHtcbiAgICAgIHRoaXMudGVsZW1ldHJ5QWNjdW0gPSAwO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzbmFwU2FtcGxlVG9DdXJyZW50QW5jaG9yKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vdGVib29rUmVzZXJ2ZSA9IHRoaXMud29ybGRXID49IDkyMCA/IDMxOCA6IHRoaXMud29ybGRXID49IDcyMCA/IDI3MCA6IDA7XG4gICAgY29uc3QgcGxheVcgPSBNYXRoLm1heCg0NjAsIHRoaXMud29ybGRXIC0gbm90ZWJvb2tSZXNlcnZlKTtcbiAgICBjb25zdCBzY2FsZVUgPSBNYXRoLm1pbihwbGF5VyAvIDk0MCwgdGhpcy53b3JsZEggLyA3MDApO1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuY2hhbGxlbmdlLm1hdGVyaWFsSWQgPT09ICd3YXRlcicgPyAwLjI3ICogc2NhbGVVIDogMC4yOCAqIHNjYWxlVTtcblxuICAgIGlmICh0aGlzLnNhbXBsZUxvY2F0aW9uID09PSAnYmVuY2gnKSB7XG4gICAgICB0aGlzLnNhbXBsZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmJlbmNoUGFkUG9zLngsIHRoaXMuYmVuY2hQYWRQb3MueSkuc2V0U2NhbGUoYmFzZVNjYWxlKS5zZXRBbHBoYSgxKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2FtcGxlTG9jYXRpb24gPT09ICdmaXJlJykge1xuICAgICAgdGhpcy5zYW1wbGVTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5maXJlR3JhdGVQb3MueCwgdGhpcy5maXJlR3JhdGVQb3MueSkuc2V0U2NhbGUoYmFzZVNjYWxlKS5zZXRBbHBoYSgxKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2FtcGxlTG9jYXRpb24gPT09ICdjYWxvcmltZXRlcicpIHtcbiAgICAgIC8vIFNpdHMgbmVhdGx5IHN1Ym1lcmdlZCBpbnNpZGUgdGhlIGN1dGF3YXkgd2F0ZXIgd2luZG93IG9mIHRoZSBjYWxvcmltZXRlclxuICAgICAgdGhpcy5zYW1wbGVTcHJpdGVcbiAgICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY2FsUG9zLngsIHRoaXMuY2FsUG9zLnkgLSAyNiAqIHNjYWxlVSlcbiAgICAgICAgLnNldFNjYWxlKGJhc2VTY2FsZSAqIDAuNTYpXG4gICAgICAgIC5zZXRBbHBoYSgwLjg2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNhbXBsZVZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWF0ID0gTUFURVJJQUxTW3RoaXMuY2hhbGxlbmdlLm1hdGVyaWFsSWRdO1xuICAgIGNvbnN0IGlzTXlzdGVyeSA9IHRoaXMuY2hhbGxlbmdlLm1vZGUgPT09ICdpZGVudGlmeSc7XG4gICAgY29uc3QgdGludCA9XG4gICAgICB0aGlzLmNoYWxsZW5nZS5tYXRlcmlhbElkID09PSAnd2F0ZXInXG4gICAgICAgID8gMHhmZmZmZmZcbiAgICAgICAgOiBjb21wdXRlSGVhdFRpbnQodGhpcy5ibG9ja1RlbXBDLCBtYXQuYmFzZVRpbnQsIGlzTXlzdGVyeSk7XG4gICAgdGhpcy5zYW1wbGVTcHJpdGUuc2V0VGludCh0aW50KTtcblxuICAgIGNvbnN0IGhlYXRBbHBoYSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDAuNzUsICh0aGlzLmJsb2NrVGVtcEMgLSA1NSkgLyAyMjApKTtcbiAgICB0aGlzLnNhbXBsZUdsb3cuc2V0UG9zaXRpb24odGhpcy5zYW1wbGVTcHJpdGUueCwgdGhpcy5zYW1wbGVTcHJpdGUueSAtIDgpLnNldEFscGhhKGhlYXRBbHBoYSk7XG5cbiAgICBjb25zdCB0YWcgPVxuICAgICAgaXNNeXN0ZXJ5XG4gICAgICAgID8gYD8/PyBcdTIwMjIgJHt0aGlzLmJsb2NrVGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYFxuICAgICAgICA6IGAke21hdC5zeW1ib2x9IFx1MjAyMiAke3RoaXMuYmxvY2tUZW1wQy50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgIHRoaXMuc2FtcGxlTGFiZWxcbiAgICAgIC5zZXRUZXh0KHRhZylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnNhbXBsZVNwcml0ZS54LCB0aGlzLnNhbXBsZVNwcml0ZS55IC0gMzYpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGllZ2V0aWNNZXRlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMubWV0ZXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgbm90ZWJvb2tSZXNlcnZlID0gdGhpcy53b3JsZFcgPj0gOTIwID8gMzE4IDogdGhpcy53b3JsZFcgPj0gNzIwID8gMjcwIDogMDtcbiAgICBjb25zdCBwbGF5VyA9IE1hdGgubWF4KDQ2MCwgdGhpcy53b3JsZFcgLSBub3RlYm9va1Jlc2VydmUpO1xuICAgIGNvbnN0IHNjYWxlVSA9IE1hdGgubWluKHBsYXlXIC8gOTQwLCB0aGlzLndvcmxkSCAvIDcwMCk7XG5cbiAgICAvLyAxLiBDcmlzcCBWZXJ0aWNhbCBUaGVybW9tZXRlciBCYXIgYmVzaWRlIHRoZSBDYWxvcmltZXRlclxuICAgIGNvbnN0IGJhclggPSB0aGlzLmNhbFBvcy54ICsgNTYgKiBzY2FsZVU7XG4gICAgY29uc3QgYmFyVyA9IDE0ICogc2NhbGVVO1xuICAgIGNvbnN0IGJhckggPSAxMTggKiBzY2FsZVU7XG4gICAgY29uc3QgYmFyVG9wID0gdGhpcy5jYWxQb3MueSAtIDEzMiAqIHNjYWxlVTtcblxuICAgIC8vIFdvb2RlbiBiYWNraW5nIGZyYW1lXG4gICAgZy5maWxsU3R5bGUoMHgyODE4MTAsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJhclggLSA0LCBiYXJUb3AgLSA0LCBiYXJXICsgOCwgYmFySCArIDgsIDYpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4Yzk5NjU1LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGJhclggLSA0LCBiYXJUb3AgLSA0LCBiYXJXICsgOCwgYmFySCArIDgsIDYpO1xuXG4gICAgLy8gSW5uZXIgZ2xhc3MgdHViZVxuICAgIGcuZmlsbFN0eWxlKDB4MTYyNDJjLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJUb3AsIGJhclcsIGJhckgsIDQpO1xuXG4gICAgLy8gVGFyZ2V0IHRlbXBlcmF0dXJlIGdyZWVuIHdpbmRvdyBpbiBUaGVybWFsIEJhdGggbW9kZVxuICAgIGNvbnN0IG1pblQgPSAxNTtcbiAgICBjb25zdCBtYXhUID0gNzU7XG4gICAgY29uc3QgdGVtcFRvWSA9ICh0OiBudW1iZXIpOiBudW1iZXIgPT4ge1xuICAgICAgY29uc3QgbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh0IC0gbWluVCkgLyAobWF4VCAtIG1pblQpKSk7XG4gICAgICByZXR1cm4gYmFyVG9wICsgYmFySCAqICgxIC0gbik7XG4gICAgfTtcblxuICAgIGlmICh0aGlzLmNoYWxsZW5nZS5tb2RlID09PSAndGhlcm1hbF9iYXRoJyAmJiB0aGlzLmNoYWxsZW5nZS50YXJnZXRUZW1wQyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjb25zdCB0YyA9IHRoaXMuY2hhbGxlbmdlLnRhcmdldFRlbXBDO1xuICAgICAgY29uc3QgdG9sID0gdGhpcy5jaGFsbGVuZ2UudG9sZXJhbmNlQyA/PyAyLjA7XG4gICAgICBjb25zdCB5MSA9IHRlbXBUb1kodGMgKyB0b2wpO1xuICAgICAgY29uc3QgeTIgPSB0ZW1wVG9ZKHRjIC0gdG9sKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NTJlMDdjLCAwLjQ1KTtcbiAgICAgIGcuZmlsbFJlY3QoYmFyWCAtIDIsIHkxLCBiYXJXICsgNCwgTWF0aC5tYXgoNCwgeTIgLSB5MSkpO1xuICAgIH1cblxuICAgIC8vIE1lcmN1cnkgLyB0aGVybWFsIGxpcXVpZCBmaWxsXG4gICAgY29uc3QgZmlsbFkgPSB0ZW1wVG9ZKHRoaXMud2F0ZXJUZW1wQyk7XG4gICAgY29uc3QgZmlsbENvbG9yID0gdGhpcy53YXRlclRlbXBDID4gNDUgPyAweGZmNzgzOCA6IHRoaXMud2F0ZXJUZW1wQyA+IDMwID8gMHhmZmI4NGQgOiAweDRkZDZmZjtcbiAgICBnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJhclggKyAyLCBmaWxsWSwgYmFyVyAtIDQsIE1hdGgubWF4KDMsIGJhclRvcCArIGJhckggLSBmaWxsWSksIDMpO1xuXG4gICAgdGhpcy50aGVybW9UZXh0XG4gICAgICAuc2V0VGV4dChgJHt0aGlzLndhdGVyVGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYClcbiAgICAgIC5zZXRQb3NpdGlvbihiYXJYICsgYmFyVyAqIDAuNSwgYmFyVG9wIC0gOCk7XG5cbiAgICAvLyAyLiBDYW1wZmlyZSBIZWF0ICYgT3ZlcmhlYXQgUHJlc3N1cmUgQmFyXG4gICAgY29uc3QgZmhXID0gMTA0ICogc2NhbGVVO1xuICAgIGNvbnN0IGZoSCA9IDEwICogc2NhbGVVO1xuICAgIGNvbnN0IGZoWCA9IHRoaXMuZmlyZUdyYXRlUG9zLnggLSBmaFcgKiAwLjU7XG4gICAgY29uc3QgZmhZID0gdGhpcy5maXJlSGVhdFRleHQueSAtIDE2ICogc2NhbGVVO1xuXG4gICAgZy5maWxsU3R5bGUoMHgyODE2MGQsIDAuOSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZmhYIC0gMiwgZmhZIC0gMiwgZmhXICsgNCwgZmhIICsgNCwgNCk7XG4gICAgZy5maWxsU3R5bGUodGhpcy5wcmVzc3VyZSA+IDIwID8gMHhmZjNiMWYgOiAweGZmOTIyZSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZmhYLCBmaFksIGZoVyAqICh0aGlzLmZpcmVIZWF0IC8gMTAwKSwgZmhILCAzKTtcblxuICAgIHRoaXMuZmlyZUhlYXRUZXh0LnNldFRleHQoXG4gICAgICB0aGlzLnByZXNzdXJlID4gMTVcbiAgICAgICAgPyBgUFJFU1NVUkUgJHtNYXRoLnJvdW5kKHRoaXMucHJlc3N1cmUpfSVgXG4gICAgICAgIDogYENvYWxzICR7TWF0aC5yb3VuZCh0aGlzLmZpcmVIZWF0KX0lYFxuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgaGlnaGxpZ2h0IHJpbmcgb24gU29ydGluZyBUcmF5IHdoZW4gc2FtcGxlcyBhcmUgc2NhdHRlcmVkXG4gICAgaWYgKHRoaXMuc2NhdHRlcmVkU2FtcGxlcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuaWRsZUFuaW1UICogOCk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGZmZDc1ZSwgMC41ICsgMC41ICogcHVsc2UpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgdGhpcy50cmF5UG9zLnggLSA1NiAqIHNjYWxlVSxcbiAgICAgICAgdGhpcy50cmF5UG9zLnkgLSAzNiAqIHNjYWxlVSxcbiAgICAgICAgMTEyICogc2NhbGVVLFxuICAgICAgICA2NiAqIHNjYWxlVSxcbiAgICAgICAgMTBcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhcnRpY2xlKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdng6IG51bWJlcixcbiAgICB2eTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgbWF4TGlmZTogbnVtYmVyLFxuICAgIGdyb3c6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gOTApIHJldHVybjtcbiAgICBjb25zdCBnZnggPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgcmFkaXVzLCBjb2xvciwgMC44NSkuc2V0RGVwdGgoMTkpO1xuICAgIHRoaXMucGFydGljbGVzLnB1c2goeyBnZngsIHZ4LCB2eSwgbGlmZTogMCwgbWF4TGlmZSwgZ3JvdyB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VG90YWxTdGFycygpOiBudW1iZXIge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKHRoaXMucHJvZ3Jlc3Muc3RhcnNCeUNoYWxsZW5nZSkucmVkdWNlKChhY2MsIHYpID0+IGFjYyArIHYsIDApO1xuICB9XG5cbiAgcHVibGljIGJ1aWxkVGVsZW1ldHJ5KCk6IExpdmVUZWxlbWV0cnkge1xuICAgIGNvbnN0IGhlYXRKID0gY29tcHV0ZVdhdGVySGVhdEooXG4gICAgICB0aGlzLmNoYWxsZW5nZS53YXRlck1hc3NHLFxuICAgICAgdGhpcy53YXRlckluaXRpYWxDLFxuICAgICAgdGhpcy53YXRlclRlbXBDXG4gICAgKTtcbiAgICBjb25zdCBkZWR1Y2VkQyA9XG4gICAgICB0aGlzLmVxdWlsaWJyYXRlZCAmJiB0aGlzLmJsb2NrRHJvcFRlbXBDICE9PSBudWxsXG4gICAgICAgID8gZGVkdWNlU3BlY2lmaWNIZWF0KFxuICAgICAgICAgICAgdGhpcy5jaGFsbGVuZ2Uud2F0ZXJNYXNzRyxcbiAgICAgICAgICAgIHRoaXMud2F0ZXJJbml0aWFsQyxcbiAgICAgICAgICAgIHRoaXMud2F0ZXJUZW1wQyxcbiAgICAgICAgICAgIHRoaXMuY2hhbGxlbmdlLmJsb2NrTWFzc0csXG4gICAgICAgICAgICB0aGlzLmJsb2NrRHJvcFRlbXBDXG4gICAgICAgICAgKVxuICAgICAgICA6IG51bGw7XG5cbiAgICBsZXQgaGludFRleHQgPSAnRHJhZyB0aGUgc2FtcGxlIG9udG8gdGhlIGNhbXBmaXJlIGdyYXRlIGFuZCBwdW1wIHRoZSBiZWxsb3dzIHRvIGhlYXQgaXQhJztcbiAgICBsZXQgaGludEFsZXJ0ID0gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5yYWNjb29uQWN0aXZlICYmICF0aGlzLnJhY2Nvb25GbGVlaW5nKSB7XG4gICAgICBoaW50VGV4dCA9ICdDdXJpb3VzIHJhY2Nvb24gb24gdGhlIHdvcmtiZW5jaCEgQ2xpY2sgdGhlIFNxdWlydCBCb3R0bGUgdG8gc3ByYXkgd2F0ZXIhJztcbiAgICAgIGhpbnRBbGVydCA9IHRydWU7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjYXR0ZXJlZFNhbXBsZXMubGVuZ3RoID4gMCkge1xuICAgICAgaGludFRleHQgPSAnT3JlIHNhbXBsZXMgc2NhdHRlcmVkISBEcmFnIHRoZSBUb25ncyBvbnRvIHRoZSBTb3J0aW5nIFRyYXkgKG9yIGNsaWNrIFRyYXkpIHRvIHJlY2FsbCB0aGVtISc7XG4gICAgICBoaW50QWxlcnQgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wcmVzc3VyZSA+IDI1KSB7XG4gICAgICBoaW50VGV4dCA9ICdIaWdoIGhlYXQgcHJlc3N1cmUhIExpZnQgdGhlIHNhbXBsZSBvZmYgdGhlIGNhbXBmaXJlIGJlZm9yZSBpdCBwb3BzISc7XG4gICAgICBoaW50QWxlcnQgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zYW1wbGVMb2NhdGlvbiA9PT0gJ2ZpcmUnKSB7XG4gICAgICBoaW50VGV4dCA9ICdIZWF0aW5nIG9uIHRoZSBjb2FscyBcdTIwMTQgcHVtcCB0aGUgYmVsbG93cyBmb3IgZmFzdGVyIGhlYXQsIHRoZW4gZHJhZyBpbnRvIHRoZSBjYWxvcmltZXRlciEnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5lcXVpbGlicmF0aW5nKSB7XG4gICAgICBoaW50VGV4dCA9ICdFcXVpbGlicmF0aW5nLi4uIFdhdGNoIHRoZSBsaXZlIHFfbG9zdCA9IC1xX2dhaW5lZCB0ZW1wZXJhdHVyZSBjdXJ2ZXMgY29udmVyZ2UhJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuZXF1aWxpYnJhdGVkICYmIHRoaXMuY2hhbGxlbmdlLm1vZGUgPT09ICdpZGVudGlmeScpIHtcbiAgICAgIGhpbnRUZXh0ID0gJ0VxdWlsaWJyaXVtIHJlYWNoZWQhIENvbXBhcmUgZGVkdWNlZCBjIGluIHRoZSBMYWIgTm90ZWJvb2sgYW5kIHBpY2sgdGhlIG1ldGFsLic7XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIGNoYWxsZW5nZUluZGV4OiB0aGlzLmNoYWxsZW5nZUluZGV4LFxuICAgICAgY2hhbGxlbmdlOiB0aGlzLmNoYWxsZW5nZSxcbiAgICAgIHNhbXBsZUxvY2F0aW9uOiB0aGlzLnNhbXBsZUxvY2F0aW9uLFxuICAgICAgYmxvY2tUZW1wQzogdGhpcy5ibG9ja1RlbXBDLFxuICAgICAgYmxvY2tEcm9wVGVtcEM6IHRoaXMuYmxvY2tEcm9wVGVtcEMsXG4gICAgICB3YXRlclRlbXBDOiB0aGlzLndhdGVyVGVtcEMsXG4gICAgICB3YXRlckluaXRpYWxDOiB0aGlzLndhdGVySW5pdGlhbEMsXG4gICAgICB0YXJnZXRFcVRlbXBDOiB0aGlzLnRhcmdldEVxVGVtcEMsXG4gICAgICBlcXVpbGlicmF0aW5nOiB0aGlzLmVxdWlsaWJyYXRpbmcsXG4gICAgICBlcXVpbGlicmF0ZWQ6IHRoaXMuZXF1aWxpYnJhdGVkLFxuICAgICAgZmlyZUhlYXQ6IHRoaXMuZmlyZUhlYXQsXG4gICAgICBwcmVzc3VyZTogdGhpcy5wcmVzc3VyZSxcbiAgICAgIGhlYXRUcmFuc2ZlcnJlZEo6IGhlYXRKLFxuICAgICAgZGVkdWNlZEMsXG4gICAgICBjdXJ2ZTogdGhpcy5jdXJ2ZSxcbiAgICAgIHNjYXR0ZXJlZENvdW50OiB0aGlzLnNjYXR0ZXJlZFNhbXBsZXMubGVuZ3RoLFxuICAgICAgcmFjY29vbkFjdGl2ZTogdGhpcy5yYWNjb29uQWN0aXZlLFxuICAgICAgbWlzdGFrZXM6IHRoaXMubWlzdGFrZXMsXG4gICAgICBzdGFyc0Vhcm5lZFRvdGFsOiB0aGlzLmdldFRvdGFsU3RhcnMoKSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIGhpbnRUZXh0LFxuICAgICAgaGludEFsZXJ0LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbGxiYWNrcykgcmV0dXJuO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uVGVsZW1ldHJ5KHRoaXMuYnVpbGRUZWxlbWV0cnkoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDaGFsbGVuZ2VDb25maWcsIE1hdGVyaWFsSWQsIE1hdGVyaWFsU3BlYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdBVEVSX1NQRUNJRklDX0hFQVQgPSA0LjE4NDsgLy8gSiAvIChnICogXHUwMEIwQylcbmV4cG9ydCBjb25zdCBBTUJJRU5UX1RFTVBfQyA9IDIwLjA7XG5cbmV4cG9ydCBjb25zdCBNQVRFUklBTFM6IFJlY29yZDxNYXRlcmlhbElkLCBNYXRlcmlhbFNwZWM+ID0ge1xuICB3YXRlcjoge1xuICAgIGlkOiAnd2F0ZXInLFxuICAgIG5hbWU6ICdXYXRlciBDYXBzdWxlJyxcbiAgICBzeW1ib2w6ICdIXHUyMDgyTycsXG4gICAgc3BlY2lmaWNIZWF0OiA0LjE4NCxcbiAgICBiYXNlVGludDogMHhmZmZmZmYsXG4gICAgc3ByaXRlS2V5OiAnd2F0ZXJfZmxhc2snLFxuICAgIGRlc2NyaXB0aW9uOiAnU2VhbGVkIHRoZXJtYWwgd2F0ZXIgcmVmZXJlbmNlIGZsYXNrIChjID0gNC4xODQgSi9nXHUwMEIwQykuJyxcbiAgfSxcbiAgYWx1bWludW06IHtcbiAgICBpZDogJ2FsdW1pbnVtJyxcbiAgICBuYW1lOiAnQWx1bWludW0nLFxuICAgIHN5bWJvbDogJ0FsJyxcbiAgICBzcGVjaWZpY0hlYXQ6IDAuODk3LFxuICAgIGJhc2VUaW50OiAweGQ4ZTJlYSxcbiAgICBzcHJpdGVLZXk6ICdpbmdvdF9yYXcnLFxuICAgIGRlc2NyaXB0aW9uOiAnTGlnaHR3ZWlnaHQgc2lsdmVyeSBtZXRhbCB3aXRoIGhpZ2ggc3BlY2lmaWMgaGVhdCAoMC44OTcgSi9nXHUwMEIwQykuJyxcbiAgfSxcbiAgaXJvbjoge1xuICAgIGlkOiAnaXJvbicsXG4gICAgbmFtZTogJ0lyb24nLFxuICAgIHN5bWJvbDogJ0ZlJyxcbiAgICBzcGVjaWZpY0hlYXQ6IDAuNDQ5LFxuICAgIGJhc2VUaW50OiAweDlhYTBhOCxcbiAgICBzcHJpdGVLZXk6ICdpbmdvdF9yYXcnLFxuICAgIGRlc2NyaXB0aW9uOiAnRGVuc2UgZm9yZ2VkIGRhcmstZ3JheSBtZXRhbCB3aXRoIG1vZGVyYXRlIHNwZWNpZmljIGhlYXQgKDAuNDQ5IEovZ1x1MDBCMEMpLicsXG4gIH0sXG4gIGNvcHBlcjoge1xuICAgIGlkOiAnY29wcGVyJyxcbiAgICBuYW1lOiAnQ29wcGVyJyxcbiAgICBzeW1ib2w6ICdDdScsXG4gICAgc3BlY2lmaWNIZWF0OiAwLjM4NSxcbiAgICBiYXNlVGludDogMHhkOTliNzgsXG4gICAgc3ByaXRlS2V5OiAnaW5nb3RfcmF3JyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbmR1Y3RpdmUgcmVkZGlzaC1icm9uemUgbWV0YWwgd2l0aCBsb3cgc3BlY2lmaWMgaGVhdCAoMC4zODUgSi9nXHUwMEIwQykuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDSEFMTEVOR0VTOiBDaGFsbGVuZ2VDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnU2FtcGxlICMxOiBVbmtub3duIExpZ2h0IEluZ290JyxcbiAgICBtb2RlOiAnaWRlbnRpZnknLFxuICAgIHN1YnRpdGxlOiAnSGVhdCB0aGlzIDIwMCBnIG15c3Rlcnkgb3JlLCBkcm9wIGl0IGludG8gMTAwIGcgd2F0ZXIsIGFuZCBkZWR1Y2UgaXRzIHNwZWNpZmljIGhlYXQgKGMpLicsXG4gICAgbWF0ZXJpYWxJZDogJ2FsdW1pbnVtJyxcbiAgICBibG9ja01hc3NHOiAyMDAsXG4gICAgd2F0ZXJNYXNzRzogMTAwLFxuICAgIHdhdGVySW5pdGlhbEM6IDIwLjAsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0JhdGggIzE6IFdhcm0gTWluZXJhbCBTb2FrJyxcbiAgICBtb2RlOiAndGhlcm1hbF9iYXRoJyxcbiAgICBzdWJ0aXRsZTogJ0JyZXcgYSAzNS4wXHUwMEIwQyBiYXRoIChcdTAwQjEyLjBcdTAwQjBDOyAzXHUyNjA1IHdpdGhpbiBcdTAwQjEwLjhcdTAwQjBDKSB1c2luZyAxNTAgZyBBbHVtaW51bSBpbiAxMjAgZyB3YXRlci4nLFxuICAgIG1hdGVyaWFsSWQ6ICdhbHVtaW51bScsXG4gICAgYmxvY2tNYXNzRzogMTUwLFxuICAgIHdhdGVyTWFzc0c6IDEyMCxcbiAgICB3YXRlckluaXRpYWxDOiAyMC4wLFxuICAgIHRhcmdldFRlbXBDOiAzNS4wLFxuICAgIHRvbGVyYW5jZUM6IDIuMCxcbiAgICBwZXJmZWN0VG9sZXJhbmNlQzogMC44LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdTYW1wbGUgIzI6IEhlYXZ5IEZvcmdlIE9yZScsXG4gICAgbW9kZTogJ2lkZW50aWZ5JyxcbiAgICBzdWJ0aXRsZTogJ0lkZW50aWZ5IHRoaXMgMjUwIGcgdW5rbm93biBpbmdvdCBieSBtZWFzdXJpbmcgVF9lcSBpbiAxMDAgZyB3YXRlciBhdCAyMC4wXHUwMEIwQy4nLFxuICAgIG1hdGVyaWFsSWQ6ICdpcm9uJyxcbiAgICBibG9ja01hc3NHOiAyNTAsXG4gICAgd2F0ZXJNYXNzRzogMTAwLFxuICAgIHdhdGVySW5pdGlhbEM6IDIwLjAsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ0JhdGggIzI6IENvcHBlciBUZW1wZXJpbmcgQmF0aCcsXG4gICAgbW9kZTogJ3RoZXJtYWxfYmF0aCcsXG4gICAgc3VidGl0bGU6ICdCcmV3IGEgMzIuMFx1MDBCMEMgYmF0aCAoXHUwMEIxMS44XHUwMEIwQzsgM1x1MjYwNSB3aXRoaW4gXHUwMEIxMC43XHUwMEIwQykgdXNpbmcgMjAwIGcgQ29wcGVyIGluIDEwMCBnIHdhdGVyLicsXG4gICAgbWF0ZXJpYWxJZDogJ2NvcHBlcicsXG4gICAgYmxvY2tNYXNzRzogMjAwLFxuICAgIHdhdGVyTWFzc0c6IDEwMCxcbiAgICB3YXRlckluaXRpYWxDOiAyMC4wLFxuICAgIHRhcmdldFRlbXBDOiAzMi4wLFxuICAgIHRvbGVyYW5jZUM6IDEuOCxcbiAgICBwZXJmZWN0VG9sZXJhbmNlQzogMC43LFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdTYW1wbGUgIzM6IFJpdmVyYmVkIEluZ290JyxcbiAgICBtb2RlOiAnaWRlbnRpZnknLFxuICAgIHN1YnRpdGxlOiAnVGVzdCB0aGlzIDIyMCBnIG15c3Rlcnkgb3JlIGluIDEwMCBnIHdhdGVyLiBXYXRjaCBvdXQgZm9yIGN1cmlvdXMgcmFjY29vbnMhJyxcbiAgICBtYXRlcmlhbElkOiAnY29wcGVyJyxcbiAgICBibG9ja01hc3NHOiAyMjAsXG4gICAgd2F0ZXJNYXNzRzogMTAwLFxuICAgIHdhdGVySW5pdGlhbEM6IDIwLjAsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICB0aXRsZTogJ0JhdGggIzM6IFJlZmVyZW5jZSBXYXRlciBCYXRoJyxcbiAgICBtb2RlOiAndGhlcm1hbF9iYXRoJyxcbiAgICBzdWJ0aXRsZTogJ0JyZXcgYSA0NC4wXHUwMEIwQyBiYXRoIChcdTAwQjExLjVcdTAwQjBDOyAzXHUyNjA1IHdpdGhpbiBcdTAwQjEwLjZcdTAwQjBDKSB1c2luZyB0aGUgMTAwIGcgV2F0ZXIgQ2Fwc3VsZSBpbiAxNTAgZyB3YXRlci4nLFxuICAgIG1hdGVyaWFsSWQ6ICd3YXRlcicsXG4gICAgYmxvY2tNYXNzRzogMTAwLFxuICAgIHdhdGVyTWFzc0c6IDE1MCxcbiAgICB3YXRlckluaXRpYWxDOiAyMC4wLFxuICAgIHRhcmdldFRlbXBDOiA0NC4wLFxuICAgIHRvbGVyYW5jZUM6IDEuNSxcbiAgICBwZXJmZWN0VG9sZXJhbmNlQzogMC42LFxuICB9LFxuXTtcblxuLyoqXG4gKiBFeGFjdCB0aGVybWFsIGVxdWlsaWJyaXVtIHRlbXBlcmF0dXJlIG9iZXlpbmcgcV9sb3N0ID0gLXFfZ2FpbmVkOlxuICogbV9iICogY19iICogKFRfYiAtIFRfZXEpID0gbV93ICogY193ICogKFRfZXEgLSBUX3cpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlRXF1aWxpYnJpdW1UZW1wKFxuICBtQmxvY2tHOiBudW1iZXIsXG4gIGNCbG9jazogbnVtYmVyLFxuICB0QmxvY2tJbml0aWFsQzogbnVtYmVyLFxuICBtV2F0ZXJHOiBudW1iZXIsXG4gIHRXYXRlckluaXRpYWxDOiBudW1iZXJcbik6IG51bWJlciB7XG4gIGNvbnN0IG51bSA9IG1CbG9ja0cgKiBjQmxvY2sgKiB0QmxvY2tJbml0aWFsQyArIG1XYXRlckcgKiBXQVRFUl9TUEVDSUZJQ19IRUFUICogdFdhdGVySW5pdGlhbEM7XG4gIGNvbnN0IGRlbiA9IG1CbG9ja0cgKiBjQmxvY2sgKyBtV2F0ZXJHICogV0FURVJfU1BFQ0lGSUNfSEVBVDtcbiAgcmV0dXJuIG51bSAvIGRlbjtcbn1cblxuLyoqXG4gKiBIZWF0IGdhaW5lZCBieSB3YXRlcjogcSA9IG1fdyAqIGNfdyAqIChUX3cgLSBUX3cwKVxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVdhdGVySGVhdEooXG4gIG1XYXRlckc6IG51bWJlcixcbiAgdFdhdGVySW5pdGlhbEM6IG51bWJlcixcbiAgdFdhdGVyQ3VycmVudEM6IG51bWJlclxuKTogbnVtYmVyIHtcbiAgcmV0dXJuIG1XYXRlckcgKiBXQVRFUl9TUEVDSUZJQ19IRUFUICogKHRXYXRlckN1cnJlbnRDIC0gdFdhdGVySW5pdGlhbEMpO1xufVxuXG4vKipcbiAqIERlZHVjZSBzcGVjaWZpYyBoZWF0IG9mIHRoZSBibG9jayBmcm9tIG1lYXN1cmVkIGVxdWlsaWJyaXVtOlxuICogY19iID0gKG1fdyAqIGNfdyAqIChUX2VxIC0gVF93MCkpIC8gKG1fYiAqIChUX2IwIC0gVF9lcSkpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkZWR1Y2VTcGVjaWZpY0hlYXQoXG4gIG1XYXRlckc6IG51bWJlcixcbiAgdFdhdGVySW5pdGlhbEM6IG51bWJlcixcbiAgdEVxQzogbnVtYmVyLFxuICBtQmxvY2tHOiBudW1iZXIsXG4gIHRCbG9ja0luaXRpYWxDOiBudW1iZXJcbik6IG51bWJlciB8IG51bGwge1xuICBjb25zdCBkVEJsb2NrID0gdEJsb2NrSW5pdGlhbEMgLSB0RXFDO1xuICBjb25zdCBkVFdhdGVyID0gdEVxQyAtIHRXYXRlckluaXRpYWxDO1xuICBpZiAoZFRCbG9jayA8PSAxLjAgfHwgZFRXYXRlciA8PSAwLjIpIHJldHVybiBudWxsO1xuICByZXR1cm4gKG1XYXRlckcgKiBXQVRFUl9TUEVDSUZJQ19IRUFUICogZFRXYXRlcikgLyAobUJsb2NrRyAqIGRUQmxvY2spO1xufVxuXG4vKipcbiAqIFJlcXVpcmVkIGluaXRpYWwgYmxvY2sgdGVtcGVyYXR1cmUgdG8gcmVhY2ggdGFyZ2V0RXFDIGluIHRoZXJtYWwgYmF0aCBtb2RlOlxuICogVF9iMCA9IFRfdGFyZ2V0ICsgKG1fdyAqIGNfdyAqIChUX3RhcmdldCAtIFRfdzApKSAvIChtX2IgKiBjX2IpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUmVxdWlyZWRCbG9ja1RlbXAoXG4gIG1CbG9ja0c6IG51bWJlcixcbiAgY0Jsb2NrOiBudW1iZXIsXG4gIG1XYXRlckc6IG51bWJlcixcbiAgdFdhdGVySW5pdGlhbEM6IG51bWJlcixcbiAgdGFyZ2V0RXFDOiBudW1iZXJcbik6IG51bWJlciB7XG4gIHJldHVybiB0YXJnZXRFcUMgKyAobVdhdGVyRyAqIFdBVEVSX1NQRUNJRklDX0hFQVQgKiAodGFyZ2V0RXFDIC0gdFdhdGVySW5pdGlhbEMpKSAvIChtQmxvY2tHICogY0Jsb2NrKTtcbn1cblxuLyoqXG4gKiBDb21wdXRlIGdsb3dpbmcgY29sb3IgdGludCBmb3IgYSBoZWF0ZWQgbWV0YWwgaW5nb3QgYXMgYSBmdW5jdGlvbiBvZiB0ZW1wZXJhdHVyZSAoXHUwMEIwQykuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlSGVhdFRpbnQodGVtcEM6IG51bWJlciwgYmFzZVRpbnQ6IG51bWJlciwgaXNNeXN0ZXJ5OiBib29sZWFuKTogbnVtYmVyIHtcbiAgY29uc3QgbmV1dHJhbEJhc2UgPSBpc015c3RlcnkgPyAweGMyYzhjZiA6IGJhc2VUaW50O1xuICBpZiAodGVtcEMgPD0gNDApIHJldHVybiBuZXV0cmFsQmFzZTtcbiAgY29uc3QgdCA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsICh0ZW1wQyAtIDQwKSAvIDE3MCkpO1xuICBjb25zdCByMCA9IChuZXV0cmFsQmFzZSA+PiAxNikgJiAweGZmO1xuICBjb25zdCBnMCA9IChuZXV0cmFsQmFzZSA+PiA4KSAmIDB4ZmY7XG4gIGNvbnN0IGIwID0gbmV1dHJhbEJhc2UgJiAweGZmO1xuXG4gIC8vIFZpdmlkIGluY2FuZGVzY2VudCBhbWJlci1vcmFuZ2UgZ2xvdyAoMHhmZjZhMTQgLT4gMHhmZmE2MzggYXQgcGVhaylcbiAgY29uc3QgcjEgPSAyNTU7XG4gIGNvbnN0IGcxID0gTWF0aC5yb3VuZCg5MiArIDc4ICogdCk7XG4gIGNvbnN0IGIxID0gTWF0aC5yb3VuZCgxNiArIDI0ICogdCAqIHQpO1xuXG4gIGNvbnN0IHIgPSBNYXRoLnJvdW5kKHIwICsgKHIxIC0gcjApICogdCk7XG4gIGNvbnN0IGcgPSBNYXRoLnJvdW5kKGcwICsgKGcxIC0gZzApICogdCk7XG4gIGNvbnN0IGIgPSBNYXRoLnJvdW5kKGIwICsgKGIxIC0gYjApICogdCk7XG4gIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGI7XG59XG4iLCAiaW1wb3J0IHtcbiAgQ0hBTExFTkdFUyxcbiAgTUFURVJJQUxTLFxuICBXQVRFUl9TUEVDSUZJQ19IRUFULFxuICBjb21wdXRlUmVxdWlyZWRCbG9ja1RlbXAsXG59IGZyb20gJy4uL3BoeXNpY3MvY2Fsb3JpbWV0cnknO1xuaW1wb3J0IHsgTGl2ZVRlbGVtZXRyeSwgTWF0ZXJpYWxJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RNZXRhbDogKG1ldGFsOiBNYXRlcmlhbElkKSA9PiB2b2lkO1xuICBvblJlc2V0V2F0ZXI6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25SZXRyeUxldmVsOiAoKSA9PiB2b2lkO1xuICBvbk5leHRMZXZlbDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZE92ZXJsYXkge1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0T3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlzc2lvblRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uU3ViOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdGFyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG5vdGVib29rUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRvZ2dsZU5vdGVib29rOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IaW50OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldFdhdGVyOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlcUNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZXFDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCB8IG51bGw7XG4gIHByaXZhdGUgZ3JhcGhFcUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb0Jsb2NrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb1dhdGVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb1RlbXBzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb0hlYXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlZHVjZUxpbmUxOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWR1Y2VMaW5lMjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaWRlbnRpZnlCdG5zV3JhcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWV0YWxCdG5zOiBIVE1MQnV0dG9uRWxlbWVudFtdO1xuICBwcml2YXRlIGhpbnRUb2FzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFN0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRCcmVha2Rvd246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRMZXZlbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzaG93Rm9ybXVsYUhpbnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0Q2hhbGxlbmdlSWQgPSAtMTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1vdmVybGF5JykhO1xuICAgIHRoaXMubWlzc2lvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tdGl0bGUnKSE7XG4gICAgdGhpcy5taXNzaW9uU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tc3ViJykhO1xuICAgIHRoaXMuaHVkU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXJzJykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMubm90ZWJvb2tQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub3RlYm9vay1wYW5lbCcpITtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blRvZ2dsZU5vdGVib29rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtbm90ZWJvb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc2V0V2F0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0LXdhdGVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lcUNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcS1ncmFwaCcpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuZXFDdHggPSB0aGlzLmVxQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgdGhpcy5ncmFwaEVxTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhcGgtZXEtbGFiZWwnKSE7XG4gICAgdGhpcy5yb0Jsb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvLWJsb2NrJykhO1xuICAgIHRoaXMucm9XYXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyby13YXRlcicpITtcbiAgICB0aGlzLnJvVGVtcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm8tdGVtcHMnKSE7XG4gICAgdGhpcy5yb0hlYXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm8taGVhdCcpITtcbiAgICB0aGlzLmRlZHVjZUxpbmUxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZHVjZS1saW5lMScpITtcbiAgICB0aGlzLmRlZHVjZUxpbmUyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZHVjZS1saW5lMicpITtcbiAgICB0aGlzLmlkZW50aWZ5QnRuc1dyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaWRlbnRpZnktYnRucycpITtcbiAgICB0aGlzLm1ldGFsQnRucyA9IEFycmF5LmZyb20oXG4gICAgICB0aGlzLmlkZW50aWZ5QnRuc1dyYXAucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J1dHRvbltkYXRhLW1ldGFsXScpXG4gICAgKTtcbiAgICB0aGlzLmhpbnRUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXRvYXN0JykhO1xuICAgIHRoaXMucmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICAgIHRoaXMucmVzdWx0U3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN0YXJzJykhO1xuICAgIHRoaXMucmVzdWx0QnJlYWtkb3duID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1icmVha2Rvd24nKSE7XG4gICAgdGhpcy5idG5OZXh0TGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuc2V0VGl0bGVWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVG9nZ2xlTm90ZWJvb2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm5vdGVib29rUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnY29sbGFwc2VkJyk7XG4gICAgICBjb25zdCBoaWRkZW4gPSB0aGlzLm5vdGVib29rUGFuZWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdjb2xsYXBzZWQnKTtcbiAgICAgIHRoaXMuYnRuVG9nZ2xlTm90ZWJvb2sudGV4dENvbnRlbnQgPSBoaWRkZW4gPyAnTm90ZWJvb2sgXHUyNUI4JyA6ICdOb3RlYm9vayc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2hvd0Zvcm11bGFIaW50ID0gIXRoaXMuc2hvd0Zvcm11bGFIaW50O1xuICAgICAgdGhpcy5idG5IaW50LnRleHRDb250ZW50ID0gdGhpcy5zaG93Rm9ybXVsYUhpbnQgPyAnSGlkZSBIaW50JyA6ICdGb3JtdWxhIEhpbnQnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXNldFdhdGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXNldFdhdGVyKCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLm1ldGFsQnRucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBtID0gYnRuLmRhdGFzZXQubWV0YWwgYXMgTWF0ZXJpYWxJZDtcbiAgICAgICAgaWYgKG0pIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0TWV0YWwobSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LWxldmVsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlUmVzdWx0KCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJldHJ5TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlUmVzdWx0KCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk5leHRMZXZlbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpc2libGUpO1xuICAgIGNvbnN0IGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKTtcbiAgICBpZiAoaHVkUm9vdCkge1xuICAgICAgaHVkUm9vdC5zdHlsZS52aXNpYmlsaXR5ID0gdmlzaWJsZSA/ICdoaWRkZW4nIDogJ3Zpc2libGUnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVzdWx0KG9wdHM6IHtcbiAgICBwYXNzZWQ6IGJvb2xlYW47XG4gICAgc3RhcnM6IG51bWJlcjtcbiAgICB0aXRsZTogc3RyaW5nO1xuICAgIGJyZWFrZG93bkxpbmVzOiBzdHJpbmdbXTtcbiAgICBpc0xhc3RMZXZlbDogYm9vbGVhbjtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSBvcHRzLnRpdGxlO1xuICAgIGNvbnN0IGZpbGxlZCA9ICdcdTI2MDUnLnJlcGVhdChNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBvcHRzLnN0YXJzKSkpO1xuICAgIGNvbnN0IGVtcHR5ID0gJ1x1MjYwNicucmVwZWF0KDMgLSBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBvcHRzLnN0YXJzKSkpO1xuICAgIHRoaXMucmVzdWx0U3RhcnMudGV4dENvbnRlbnQgPSBvcHRzLnBhc3NlZCA/IGAke2ZpbGxlZH0ke2VtcHR5fWAgOiAnXHUyNjA2XHUyNjA2XHUyNjA2JztcbiAgICB0aGlzLnJlc3VsdEJyZWFrZG93bi5pbm5lckhUTUwgPSBvcHRzLmJyZWFrZG93bkxpbmVzLm1hcCgobCkgPT4gYDxkaXY+JHtsfTwvZGl2PmApLmpvaW4oJycpO1xuICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID0gb3B0cy5pc0xhc3RMZXZlbCA/ICdSZXBsYXkgRnJvbSAjMScgOiAnTmV4dCBBc3NpZ25tZW50JztcbiAgICB0aGlzLmJ0bk5leHRMZXZlbC5zdHlsZS5kaXNwbGF5ID0gb3B0cy5wYXNzZWQgPyAnaW5saW5lLWJsb2NrJyA6ICdub25lJztcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZVJlc3VsdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKHQ6IExpdmVUZWxlbWV0cnkpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IHQuY2hhbGxlbmdlO1xuICAgIGlmIChjaC5pZCAhPT0gdGhpcy5sYXN0Q2hhbGxlbmdlSWQpIHtcbiAgICAgIHRoaXMubGFzdENoYWxsZW5nZUlkID0gY2guaWQ7XG4gICAgICB0aGlzLnNob3dGb3JtdWxhSGludCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5IaW50LnRleHRDb250ZW50ID0gJ0Zvcm11bGEgSGludCc7XG4gICAgfVxuXG4gICAgY29uc3QgbW9kZUJhZGdlID0gY2gubW9kZSA9PT0gJ2lkZW50aWZ5JyA/ICdJREVOVElGWScgOiAnVEhFUk1BTCBCQVRIJztcbiAgICB0aGlzLm1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9IGBbJHtjaC5pZH0vJHtDSEFMTEVOR0VTLmxlbmd0aH1dICR7Y2gudGl0bGV9YDtcbiAgICB0aGlzLm1pc3Npb25TdWIudGV4dENvbnRlbnQgPSBgJHttb2RlQmFkZ2V9OiAke2NoLnN1YnRpdGxlfWA7XG5cbiAgICB0aGlzLmh1ZFN0YXJzLnRleHRDb250ZW50ID0gYFx1MjYwNSAke3Quc3RhcnNFYXJuZWRUb3RhbH0vJHtDSEFMTEVOR0VTLmxlbmd0aCAqIDN9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7dC5zY29yZX0gcHRzYDtcblxuICAgIC8vIFJlYWRvdXRzXG4gICAgdGhpcy5yb0Jsb2NrLnRleHRDb250ZW50ID0gYCR7Y2guYmxvY2tNYXNzR31nIHwgJHt0LmJsb2NrVGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYDtcbiAgICB0aGlzLnJvV2F0ZXIudGV4dENvbnRlbnQgPSBgJHtjaC53YXRlck1hc3NHfWcgfCAke3Qud2F0ZXJUZW1wQy50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgIGlmICh0LmJsb2NrRHJvcFRlbXBDICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBlcVN0ciA9IHQuZXF1aWxpYnJhdGVkID8gYCR7dC53YXRlclRlbXBDLnRvRml4ZWQoMSl9XHUwMEIwQ2AgOiAnLi4uJztcbiAgICAgIHRoaXMucm9UZW1wcy50ZXh0Q29udGVudCA9IGAke3QuYmxvY2tEcm9wVGVtcEMudG9GaXhlZCgwKX1cdTAwQjBDIFx1MjE5MiAke2VxU3RyfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm9UZW1wcy50ZXh0Q29udGVudCA9IGAtLSBcdTIxOTIgLS1gO1xuICAgIH1cbiAgICB0aGlzLnJvSGVhdC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodC5oZWF0VHJhbnNmZXJyZWRKKX0gSmA7XG5cbiAgICB0aGlzLmdyYXBoRXFMYWJlbC5pbm5lckhUTUwgPSB0LmVxdWlsaWJyYXRlZFxuICAgICAgPyBgVDxzdWI+ZXE8L3N1Yj46ICR7dC53YXRlclRlbXBDLnRvRml4ZWQoMSl9XHUwMEIwQ2BcbiAgICAgIDogdC5lcXVpbGlicmF0aW5nXG4gICAgICA/IGBUPHN1Yj53PC9zdWI+OiAke3Qud2F0ZXJUZW1wQy50b0ZpeGVkKDEpfVx1MDBCMENgXG4gICAgICA6IGBUPHN1Yj5lcTwvc3ViPjogLS1gO1xuXG4gICAgLy8gSWRlbnRpZnkgdnMgVGhlcm1hbCBCYXRoIGNvbnRyb2xzXG4gICAgaWYgKGNoLm1vZGUgPT09ICdpZGVudGlmeScpIHtcbiAgICAgIHRoaXMuaWRlbnRpZnlCdG5zV3JhcC5zdHlsZS5kaXNwbGF5ID0gJ2dyaWQnO1xuICAgICAgY29uc3QgY2FuSWRlbnRpZnkgPSB0LmVxdWlsaWJyYXRlZCAmJiB0LmRlZHVjZWRDICE9PSBudWxsO1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMubWV0YWxCdG5zKSB7XG4gICAgICAgIGIuZGlzYWJsZWQgPSAhY2FuSWRlbnRpZnk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0LmRlZHVjZWRDICE9PSBudWxsICYmIHQuZXF1aWxpYnJhdGVkKSB7XG4gICAgICAgIHRoaXMuZGVkdWNlTGluZTEuaW5uZXJIVE1MID0gYGMgPSBxIC8gKG08c3ViPmI8L3N1Yj5cdTAwQjdcdTAzOTRUPHN1Yj5iPC9zdWI+KSA9ICR7TWF0aC5yb3VuZChcbiAgICAgICAgICB0LmhlYXRUcmFuc2ZlcnJlZEpcbiAgICAgICAgKX0gLyAoJHtjaC5ibG9ja01hc3NHfVx1MDBCNyR7KCh0LmJsb2NrRHJvcFRlbXBDID8/IHQud2F0ZXJUZW1wQykgLSB0LndhdGVyVGVtcEMpLnRvRml4ZWQoMSl9KWA7XG4gICAgICAgIHRoaXMuZGVkdWNlTGluZTIudGV4dENvbnRlbnQgPSBgRGVkdWNlZCBjID0gJHt0LmRlZHVjZWRDLnRvRml4ZWQoMyl9IEovZ1x1MDBCMEMgXHUyMTkyIFBpY2sgbWV0YWwgYmVsb3chYDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zaG93Rm9ybXVsYUhpbnQpIHtcbiAgICAgICAgdGhpcy5kZWR1Y2VMaW5lMS5pbm5lckhUTUwgPSBgRm9ybXVsYTogYzxzdWI+Yjwvc3ViPiA9IFttPHN1Yj53PC9zdWI+XHUwMEI3NC4xODRcdTAwQjcoVDxzdWI+ZXE8L3N1Yj4gXHUyMjEyIFQ8c3ViPncsMDwvc3ViPildIC8gW208c3ViPmI8L3N1Yj5cdTAwQjcoVDxzdWI+YiwwPC9zdWI+IFx1MjIxMiBUPHN1Yj5lcTwvc3ViPildYDtcbiAgICAgICAgdGhpcy5kZWR1Y2VMaW5lMi50ZXh0Q29udGVudCA9IGBIZWF0IGluZ290IHBhc3QgMTIwXHUwMEIwQyAmIGRyb3AgaW50byBjYWxvcmltZXRlci5gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kZWR1Y2VMaW5lMS5pbm5lckhUTUwgPSBgRHJvcCBoZWF0ZWQgbXlzdGVyeSBpbmdvdCBpbnRvIHRoZSBjYWxvcmltZXRlciB0byBtZWFzdXJlIFQ8c3ViPmVxPC9zdWI+LmA7XG4gICAgICAgIHRoaXMuZGVkdWNlTGluZTIudGV4dENvbnRlbnQgPSAnJztcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5pZGVudGlmeUJ0bnNXcmFwLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICBjb25zdCBtYXQgPSBNQVRFUklBTFNbY2gubWF0ZXJpYWxJZF07XG4gICAgICBjb25zdCB0YXJnZXRDID0gY2gudGFyZ2V0VGVtcEMgPz8gMzUuMDtcbiAgICAgIGNvbnN0IHRvbEMgPSBjaC50b2xlcmFuY2VDID8/IDIuMDtcbiAgICAgIGNvbnN0IHJlcUJsb2NrQyA9IGNvbXB1dGVSZXF1aXJlZEJsb2NrVGVtcChcbiAgICAgICAgY2guYmxvY2tNYXNzRyxcbiAgICAgICAgbWF0LnNwZWNpZmljSGVhdCxcbiAgICAgICAgY2gud2F0ZXJNYXNzRyxcbiAgICAgICAgY2gud2F0ZXJJbml0aWFsQyxcbiAgICAgICAgdGFyZ2V0Q1xuICAgICAgKTtcblxuICAgICAgaWYgKHRoaXMuc2hvd0Zvcm11bGFIaW50KSB7XG4gICAgICAgIHRoaXMuZGVkdWNlTGluZTEuaW5uZXJIVE1MID0gYFRhcmdldCAke3RhcmdldEMudG9GaXhlZCgxKX1cdTAwQjBDIChcdTAwQjEke3RvbEMudG9GaXhlZCgxKX1cdTAwQjBDKSB3aXRoICR7bWF0Lm5hbWV9IChjPSR7bWF0LnNwZWNpZmljSGVhdH0pOmA7XG4gICAgICAgIHRoaXMuZGVkdWNlTGluZTIudGV4dENvbnRlbnQgPSBgSGVhdCBzYW1wbGUgdG8gXHUyMjQ4ICR7cmVxQmxvY2tDLnRvRml4ZWQoMSl9XHUwMEIwQyBiZWZvcmUgZHJvcHBpbmchYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHFOZWVkZWQgPSBNYXRoLnJvdW5kKGNoLndhdGVyTWFzc0cgKiBXQVRFUl9TUEVDSUZJQ19IRUFUICogKHRhcmdldEMgLSBjaC53YXRlckluaXRpYWxDKSk7XG4gICAgICAgIHRoaXMuZGVkdWNlTGluZTEuaW5uZXJIVE1MID0gYEdvYWw6IFQ8c3ViPmVxPC9zdWI+ID0gJHt0YXJnZXRDLnRvRml4ZWQoMSl9XHUwMEIwQyAoXHUwMEIxJHt0b2xDLnRvRml4ZWQoMSl9XHUwMEIwQykgXHUyMDIyIE5lZWQgcSA9ICR7cU5lZWRlZH0gSmA7XG4gICAgICAgIHRoaXMuZGVkdWNlTGluZTIudGV4dENvbnRlbnQgPSBgTWF0ZXJpYWw6ICR7bWF0Lm5hbWV9IChjID0gJHttYXQuc3BlY2lmaWNIZWF0fSBKL2dcdTAwQjBDKWA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQm90dG9tIGhpbnQgdG9hc3RcbiAgICB0aGlzLmhpbnRUb2FzdC50ZXh0Q29udGVudCA9IHQuaGludFRleHQ7XG4gICAgdGhpcy5oaW50VG9hc3QuY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQnLCB0LmhpbnRBbGVydCk7XG5cbiAgICB0aGlzLmRyYXdFcXVpbGlicml1bUN1cnZlKHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RXF1aWxpYnJpdW1DdXJ2ZSh0OiBMaXZlVGVsZW1ldHJ5KTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5lcUN0eDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLmVxQ2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmVxQ2FudmFzLmhlaWdodDtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMWQxNTExJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjb25zdCBwYWRMID0gMjg7XG4gICAgY29uc3QgcGFkUiA9IDg7XG4gICAgY29uc3QgcGFkVCA9IDg7XG4gICAgY29uc3QgcGFkQiA9IDE2O1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgLy8gR3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzMCwgMTk4LCAxNTQsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBtYXhUZW1wID0gTWF0aC5tYXgoXG4gICAgICAxMDAsXG4gICAgICBNYXRoLmNlaWwoKCh0LmJsb2NrRHJvcFRlbXBDID8/IHQuYmxvY2tUZW1wQykgKyAyMCkgLyA1MCkgKiA1MFxuICAgICk7XG4gICAgY29uc3QgbWluVGVtcCA9IDA7XG5cbiAgICBjb25zdCB0b1kgPSAodGVtcDogbnVtYmVyKTogbnVtYmVyID0+IHtcbiAgICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAodGVtcCAtIG1pblRlbXApIC8gKG1heFRlbXAgLSBtaW5UZW1wKSkpO1xuICAgICAgcmV0dXJuIHBhZFQgKyBwbG90SCAqICgxIC0gbm9ybSk7XG4gICAgfTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiYjM5Nic7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgZm9yIChjb25zdCBmcmFjIG9mIFswLCAwLjUsIDFdKSB7XG4gICAgICBjb25zdCB2YWwgPSBNYXRoLnJvdW5kKG1pblRlbXAgKyAobWF4VGVtcCAtIG1pblRlbXApICogZnJhYyk7XG4gICAgICBjb25zdCB5ID0gdG9ZKHZhbCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dmFsfVx1MDBCMGAsIHBhZEwgLSAzLCB5KTtcbiAgICB9XG5cbiAgICAvLyBUaGVybWFsIGJhdGggdGFyZ2V0IGJhbmRcbiAgICBpZiAodC5jaGFsbGVuZ2UubW9kZSA9PT0gJ3RoZXJtYWxfYmF0aCcgJiYgdC5jaGFsbGVuZ2UudGFyZ2V0VGVtcEMgIT09IHVuZGVmaW5lZCkge1xuICAgICAgY29uc3QgdGMgPSB0LmNoYWxsZW5nZS50YXJnZXRUZW1wQztcbiAgICAgIGNvbnN0IHRvbCA9IHQuY2hhbGxlbmdlLnRvbGVyYW5jZUMgPz8gMi4wO1xuICAgICAgY29uc3QgeVRvcCA9IHRvWSh0YyArIHRvbCk7XG4gICAgICBjb25zdCB5Qm90ID0gdG9ZKHRjIC0gdG9sKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg5MiwgMjE0LCAxMjgsIDAuMjUpJztcbiAgICAgIGN0eC5maWxsUmVjdChwYWRMLCB5VG9wLCBwbG90VywgTWF0aC5tYXgoNCwgeUJvdCAtIHlUb3ApKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDkyLCAyMTQsIDEyOCwgMC44NSknO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFszLCAzXSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHRvWSh0YykpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgdG9ZKHRjKSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIEF4ZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMzUsIDIwNSwgMTY1LCAwLjQ1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkTCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhwYWRMLCBoIC0gcGFkQik7XG4gICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgaCAtIHBhZEIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRpbWUgYXhpcyBsYWJlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2I0OWE3Yyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoJ1RpbWUgKHMpJywgcGFkTCArIHBsb3RXIC8gMiwgaCAtIDEyKTtcblxuICAgIGlmICh0LmN1cnZlLmxlbmd0aCA8IDIpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMzUsIDIxMCwgMTc1LCAwLjU1KSc7XG4gICAgICBjdHguZm9udCA9ICcxMXB4IFZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnQXdhaXRpbmcgY2Fsb3JpbWV0ZXIgZHJvcC4uLicsIHBhZEwgKyBwbG90VyAvIDIsIHBhZFQgKyBwbG90SCAvIDIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG1heFQgPSBNYXRoLm1heCg0LjUsIHQuY3VydmVbdC5jdXJ2ZS5sZW5ndGggLSAxXS50KTtcbiAgICBjb25zdCB0b1ggPSAoc2VjOiBudW1iZXIpOiBudW1iZXIgPT4gcGFkTCArIChzZWMgLyBtYXhUKSAqIHBsb3RXO1xuXG4gICAgLy8gRXF1aWxpYnJpdW0gZGFzaGVkIGxpbmVcbiAgICBpZiAodC50YXJnZXRFcVRlbXBDICE9PSBudWxsKSB7XG4gICAgICBjb25zdCB5RXEgPSB0b1kodC50YXJnZXRFcVRlbXBDKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjE1LCAxMjAsIDAuNjUpJztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwYWRMLCB5RXEpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgeUVxKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuXG4gICAgLy8gQmxvY2sgY3VydmUgKGdsb3dpbmcgb3JhbmdlKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmY4NDM4JztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICB0LmN1cnZlLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHggPSB0b1gocHQudCk7XG4gICAgICBjb25zdCB5ID0gdG9ZKHB0LmJsb2NrQyk7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH0pO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFdhdGVyIGN1cnZlIChjeWFuIGJsdWUpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0ZGQ2ZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHQuY3VydmUuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IHRvWChwdC50KTtcbiAgICAgIGNvbnN0IHkgPSB0b1kocHQud2F0ZXJDKTtcbiAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ1duQixNQUFNLFdBQW1DO0FBQUEsSUFDdkMsU0FBUztBQUFBLElBQ1QsUUFBUTtBQUFBLElBQ1IsS0FBSztBQUFBLElBQ0wsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsUUFBUTtBQUFBLElBQ1IsT0FBTztBQUFBLElBQ1AsU0FBUztBQUFBLElBQ1QsT0FBTztBQUFBLEVBQ1Q7QUFFTyxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQixNQUEyQjtBQUFBLElBQzNCLFVBQVUsb0JBQUksSUFBeUI7QUFBQSxJQUN2QyxRQUFpQztBQUFBLElBQ2pDLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUNYLGlCQUFpQjtBQUFBLElBRWxCLFNBQWU7QUFDcEIsVUFBSSxLQUFLLFVBQVU7QUFDakIsWUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUM5QyxlQUFLLEtBQUssSUFBSSxPQUFPO0FBQUEsUUFDdkI7QUFDQSxZQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssU0FBUyxLQUFLLE1BQU0sUUFBUTtBQUNsRCxlQUFLLEtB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NUIsZUFBUyxhQUFhLEVBQUU7QUFDeEIsZUFBUyxhQUFhLE9BQU8sRUFBRSxXQUFXLFFBQVEsQ0FBQyxDQUFDO0FBQ3BELGVBQVMsYUFBYSxPQUFPLEVBQUUsV0FBVyxRQUFRLENBQUMsQ0FBQztBQUNwRCxlQUFTLGVBQWUsRUFBRTtBQUMxQixlQUFTLGdCQUFnQixFQUFFO0FBQzNCLGVBQVMsaUJBQWlCLEVBQUU7QUFBQSxJQUM5QjtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsSUFBSSxTQUF1QjtBQUN6QixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixnQkFBTSxlQUFlLEVBQUU7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQWM7QUFDWixjQUFNLFNBQVM7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsU0FBZTtBQUNiLGNBQU0sVUFBVTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxZQUFrQjtBQUNoQixZQUFJLGdCQUFnQixLQUFLO0FBQ3pCLGNBQU0sVUFBVTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxlQUFlLEtBQW1CO0FBQ2hDLFlBQUksZ0JBQWdCLEtBQUs7QUFDekIsWUFBSSxXQUFXO0FBQ2YsY0FBTSxjQUFjLEtBQUssS0FBSztBQUM5QixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsY0FBb0I7QUFDbEIsY0FBTSxZQUFZO0FBQUEsTUFDcEI7QUFBQSxNQUNBLG1CQUF5QjtBQUN2QixjQUFNLGlCQUFpQjtBQUFBLE1BQ3pCO0FBQUEsTUFDQSwwQkFBZ0M7QUFDOUIsY0FBTSx3QkFBd0I7QUFBQSxNQUNoQztBQUFBLE1BQ0EsZUFBcUI7QUFDbkIsY0FBTSxhQUFhO0FBQUEsTUFDckI7QUFBQSxNQUNBLG9CQUEwQjtBQUN4QixjQUFNLGtCQUFrQjtBQUFBLE1BQzFCO0FBQUEsTUFDQSxxQkFBMkI7QUFDekIsY0FBTSxtQkFBbUI7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsZ0JBQXNCO0FBQ3BCLGNBQU0sY0FBYztBQUFBLE1BQ3RCO0FBQUEsTUFDQSxxQkFBcUIsR0FBcUI7QUFDeEMsY0FBTSxxQkFBcUIsQ0FBQztBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
