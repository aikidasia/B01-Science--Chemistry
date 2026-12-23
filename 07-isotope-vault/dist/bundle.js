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

  // ../tmp/pf-build-phaser-shim-J9t7vb/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-J9t7vb/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(360, width * 0.65);
      const barH = 14;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const bg = this.add.rectangle(cx, cy, barW + 8, barH + 8, 730413).setStrokeStyle(2, 13146699);
      const fill = this.add.rectangle(cx - barW / 2, cy, 2, barH, 3928319).setOrigin(0, 0.5);
      const label = this.add.text(cx, cy - 28, "CALIBRATING SPECTROMETER...", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: "#d8f6ff"
      }).setOrigin(0.5);
      this.load.on("progress", (p) => {
        fill.width = Math.max(2, barW * p);
      });
      this.load.on("complete", () => {
        bg.destroy();
        fill.destroy();
        label.destroy();
      });
      this.load.image("vault_lab_bg", "assets/backgrounds/vault_lab_bg.png");
      this.load.image("vault_door", "assets/sprites/vault_door.png");
      this.load.image("radiochemist", "assets/sprites/radiochemist.png");
      this.load.image("scale_base", "assets/sprites/scale_base.png");
      this.load.image("vial_cyan", "assets/sprites/vial_cyan.png");
      this.load.image("vial_amber", "assets/sprites/vial_amber.png");
      this.load.image("vial_magenta", "assets/sprites/vial_magenta.png");
      this.load.audio("vault_bgm", "assets/audio/vault_bgm.mp3");
      this.load.audio("dial_tick", "assets/audio/dial_tick.wav");
      this.load.audio("bubble_pop", "assets/audio/bubble_pop.wav");
      this.load.audio("steam_vent", "assets/audio/steam_vent.wav");
      this.load.audio("vault_unlock", "assets/audio/vault_unlock.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      const launch = () => {
        this.scene.start("VaultScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(launch);
      } else {
        launch();
      }
    }
  };

  // src/scenes/VaultScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    scene;
    bgm;
    muted = false;
    unlocked = false;
    lastTickTime = 0;
    lastBubbleTime = 0;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      if (this.unlocked) return;
      this.unlocked = true;
      const soundMgr = this.scene.sound;
      if (!soundMgr) return;
      if (soundMgr.locked) {
        soundMgr.once("unlocked", () => this.startBgmLoop());
      } else {
        this.startBgmLoop();
      }
    }
    startBgmLoop() {
      if (this.bgm) {
        if (!this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      if (!this.scene.cache.audio.exists("vault_bgm")) return;
      this.bgm = this.scene.sound.add("vault_bgm", {
        loop: true,
        volume: 0.34
      });
      if (!this.muted) {
        this.bgm.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (!this.muted) {
        this.unlockAndStartBgm();
      }
      return this.muted;
    }
    playDialTick() {
      if (this.muted || !this.unlocked) return;
      const now = this.scene.time.now;
      if (now - this.lastTickTime < 45) return;
      this.lastTickTime = now;
      if (this.scene.cache.audio.exists("dial_tick")) {
        this.scene.sound.play("dial_tick", { volume: 0.28, rate: 0.94 + Math.random() * 0.14 });
      }
    }
    playBubble(force = false) {
      if (this.muted || !this.unlocked) return;
      const now = this.scene.time.now;
      if (!force && now - this.lastBubbleTime < 220) return;
      this.lastBubbleTime = now;
      if (this.scene.cache.audio.exists("bubble_pop")) {
        this.scene.sound.play("bubble_pop", { volume: 0.22, rate: 0.85 + Math.random() * 0.35 });
      }
    }
    playUiClick() {
      if (this.muted || !this.unlocked) return;
      if (this.scene.cache.audio.exists("ui_click")) {
        this.scene.sound.play("ui_click", { volume: 0.36 });
      }
    }
    playSteamVent() {
      if (this.muted || !this.unlocked) return;
      if (this.scene.cache.audio.exists("steam_vent")) {
        this.scene.sound.play("steam_vent", { volume: 0.65 });
      }
    }
    playVaultUnlock() {
      if (this.muted || !this.unlocked) return;
      if (this.scene.cache.audio.exists("vault_unlock")) {
        this.scene.sound.play("vault_unlock", { volume: 0.72 });
      }
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
    }
  };

  // src/data/levels.ts
  var VAULT_LEVELS = [
    {
      id: 1,
      symbol: "C",
      name: "Carbon",
      atomicNumber: 6,
      targetMass: 12.011,
      tolerance: 0.03,
      isotopes: [
        {
          label: "Carbon-12",
          massNumber: 12,
          atomicMass: 12,
          naturalAbundance: 98.9,
          vialTexture: "vial_cyan",
          accentHex: 3928319,
          accentCss: "#3bf0ff"
        },
        {
          label: "Carbon-13",
          massNumber: 13,
          atomicMass: 13.003,
          naturalAbundance: 1.1,
          vialTexture: "vial_amber",
          accentHex: 16758843,
          accentCss: "#ffb83b"
        }
      ],
      initialAbundances: [50, 50],
      flavorNote: "Organic dating vault \u2014 mostly Carbon-12."
    },
    {
      id: 2,
      symbol: "B",
      name: "Boron",
      atomicNumber: 5,
      targetMass: 10.811,
      tolerance: 0.025,
      isotopes: [
        {
          label: "Boron-10",
          massNumber: 10,
          atomicMass: 10.013,
          naturalAbundance: 19.9,
          vialTexture: "vial_cyan",
          accentHex: 3928319,
          accentCss: "#3bf0ff"
        },
        {
          label: "Boron-11",
          massNumber: 11,
          atomicMass: 11.009,
          naturalAbundance: 80.1,
          vialTexture: "vial_amber",
          accentHex: 16758843,
          accentCss: "#ffb83b"
        }
      ],
      initialAbundances: [50, 50],
      flavorNote: "Borosilicate archive \u2014 leans heavily toward Boron-11."
    },
    {
      id: 3,
      symbol: "Cl",
      name: "Chlorine",
      atomicNumber: 17,
      targetMass: 35.453,
      tolerance: 0.025,
      isotopes: [
        {
          label: "Chlorine-35",
          massNumber: 35,
          atomicMass: 34.969,
          naturalAbundance: 75.8,
          vialTexture: "vial_cyan",
          accentHex: 3928319,
          accentCss: "#3bf0ff"
        },
        {
          label: "Chlorine-37",
          massNumber: 37,
          atomicMass: 36.966,
          naturalAbundance: 24.2,
          vialTexture: "vial_amber",
          accentHex: 16758843,
          accentCss: "#ffb83b"
        }
      ],
      initialAbundances: [45, 55],
      flavorNote: "Halogen chamber \u2014 roughly three parts Cl-35 to one part Cl-37."
    },
    {
      id: 4,
      symbol: "Cu",
      name: "Copper",
      atomicNumber: 29,
      targetMass: 63.546,
      tolerance: 0.02,
      isotopes: [
        {
          label: "Copper-63",
          massNumber: 63,
          atomicMass: 62.93,
          naturalAbundance: 69.2,
          vialTexture: "vial_cyan",
          accentHex: 3928319,
          accentCss: "#3bf0ff"
        },
        {
          label: "Copper-65",
          massNumber: 65,
          atomicMass: 64.928,
          naturalAbundance: 30.8,
          vialTexture: "vial_amber",
          accentHex: 16758843,
          accentCss: "#ffb83b"
        }
      ],
      initialAbundances: [40, 60],
      flavorNote: "Precision bronze vault \u2014 narrow tolerance window."
    },
    {
      id: 5,
      symbol: "Mg",
      name: "Magnesium",
      atomicNumber: 12,
      targetMass: 24.305,
      tolerance: 0.025,
      isotopes: [
        {
          label: "Magnesium-24",
          massNumber: 24,
          atomicMass: 23.985,
          naturalAbundance: 79,
          vialTexture: "vial_cyan",
          accentHex: 3928319,
          accentCss: "#3bf0ff"
        },
        {
          label: "Magnesium-25",
          massNumber: 25,
          atomicMass: 24.986,
          naturalAbundance: 10,
          vialTexture: "vial_amber",
          accentHex: 16758843,
          accentCss: "#ffb83b"
        },
        {
          label: "Magnesium-26",
          massNumber: 26,
          atomicMass: 25.983,
          naturalAbundance: 11,
          vialTexture: "vial_magenta",
          accentHex: 15100927,
          accentCss: "#e66bff"
        }
      ],
      initialAbundances: [34, 33, 33],
      flavorNote: "Triple-isotope mineral vault \u2014 balance all three vials."
    },
    {
      id: 6,
      symbol: "Si",
      name: "Silicon",
      atomicNumber: 14,
      targetMass: 28.086,
      tolerance: 0.02,
      isotopes: [
        {
          label: "Silicon-28",
          massNumber: 28,
          atomicMass: 27.977,
          naturalAbundance: 92.2,
          vialTexture: "vial_cyan",
          accentHex: 3928319,
          accentCss: "#3bf0ff"
        },
        {
          label: "Silicon-29",
          massNumber: 29,
          atomicMass: 28.976,
          naturalAbundance: 4.7,
          vialTexture: "vial_amber",
          accentHex: 16758843,
          accentCss: "#ffb83b"
        },
        {
          label: "Silicon-30",
          massNumber: 30,
          atomicMass: 29.974,
          naturalAbundance: 3.1,
          vialTexture: "vial_magenta",
          accentHex: 15100927,
          accentCss: "#e66bff"
        }
      ],
      initialAbundances: [34, 33, 33],
      flavorNote: "Master quartz vault \u2014 fine-tune three isotopes to 0.020 amu."
    }
  ];
  function computeAverageAtomicMass(level, abundances) {
    let sumPct = 0;
    let weighted = 0;
    for (let i = 0; i < level.isotopes.length; i++) {
      const pct = Math.max(0, abundances[i] ?? 0);
      sumPct += pct;
      weighted += pct * level.isotopes[i].atomicMass;
    }
    if (sumPct <= 0) {
      return level.isotopes[0].atomicMass;
    }
    return weighted / sumPct;
  }
  function rebalanceAbundances(current, changedIndex, newValue) {
    const n = current.length;
    const clamped = Math.round(Math.max(0, Math.min(100, newValue)) * 10) / 10;
    const next = [...current];
    next[changedIndex] = clamped;
    const remainder = Math.round((100 - clamped) * 10) / 10;
    if (n === 2) {
      const otherIdx = changedIndex === 0 ? 1 : 0;
      next[otherIdx] = Math.max(0, remainder);
      return next;
    }
    const otherIndices = [];
    let otherSum = 0;
    for (let i = 0; i < n; i++) {
      if (i !== changedIndex) {
        otherIndices.push(i);
        otherSum += Math.max(0, current[i]);
      }
    }
    let allocated = 0;
    for (let k = 0; k < otherIndices.length; k++) {
      const idx = otherIndices[k];
      if (k === otherIndices.length - 1) {
        next[idx] = Math.max(0, Math.round((remainder - allocated) * 10) / 10);
      } else {
        const share = otherSum > 1e-3 ? Math.max(0, current[idx]) / otherSum * remainder : remainder / otherIndices.length;
        const rounded = Math.round(share * 10) / 10;
        next[idx] = Math.max(0, rounded);
        allocated += next[idx];
      }
    }
    const total = next.reduce((a, b) => a + b, 0);
    const diff = Math.round((100 - total) * 10) / 10;
    if (Math.abs(diff) > 1e-3) {
      const fixIdx = otherIndices[otherIndices.length - 1];
      next[fixIdx] = Math.max(0, Math.round((next[fixIdx] + diff) * 10) / 10);
    }
    return next;
  }

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  async function loadHighScore() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const val = await Promise.race([
          storage.get("high_score", 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        return Number.isFinite(val) ? val : 0;
      }
      const raw = window.localStorage.getItem("isotope_vault_high_score");
      const parsed = raw ? Number(raw) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      const val = memoryFallback.get("high_score");
      return typeof val === "number" && Number.isFinite(val) ? val : 0;
    }
  }
  async function saveHighScore(score) {
    const safeScore = Math.max(0, Math.round(score));
    memoryFallback.set("high_score", safeScore);
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await storage.set("high_score", safeScore);
        return;
      }
      window.localStorage.setItem("isotope_vault_high_score", String(safeScore));
    } catch {
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)").matches ?? false;
    } catch {
      return false;
    }
  }

  // src/scenes/VaultScene.ts
  var VaultScene = class extends import_phaser2.default.Scene {
    // Game state
    screen = "title";
    levelIndex = 0;
    abundances = [];
    score = 0;
    bestScore = 0;
    mistakes = 0;
    levelMistakes = 0;
    victory = false;
    // Timers & physics
    elapsed = 0;
    beamAngle = 0;
    beamVelocity = 0;
    lockRemaining = 0;
    unlocking = false;
    unlockTimer = 0;
    activeSliderIndex = 0;
    draggingSliderIndex = -1;
    bubbleSpawnTimer = 0;
    steamSpawnTimer = 0;
    gamepadCooldown = 0;
    // Audio
    audio;
    // Background & Hero Stage Objects
    bgImage;
    bgVignette;
    radiochemist;
    visorGlow;
    // Periodic Vault Door
    doorContainer;
    doorSprite;
    doorRingGlow;
    doorAtomicNumText;
    doorSymbolText;
    doorNameText;
    doorTargetText;
    doorTolText;
    doorFlashOverlay;
    // Brass Balance Scale
    scaleContainer;
    scaleBase;
    scaleNeedle;
    scaleGraphics;
    leftPanContainer;
    leftWeightText;
    rightPanContainer;
    vialSprites = [];
    vialGlows = [];
    vialLabels = [];
    pivotLocalY = -115;
    beamHalfSpan = 135;
    // Top HUD
    hudContainer;
    hudBg;
    hudVaultText;
    hudElementText;
    hudScoreText;
    muteBtn;
    muteText;
    // Bottom Control Console
    consoleContainer;
    consoleBg;
    consoleTrim;
    sliderRows = [];
    readoutBox;
    readoutCurrentText;
    readoutTargetText;
    readoutDeltaText;
    readoutStatusText;
    calibrateBtn;
    calibrateBtnBg;
    calibrateBtnFill;
    calibrateBtnText;
    // Steam Lock Banner & Unlock Banner
    lockBanner;
    lockBannerBg;
    lockBannerTitle;
    lockBannerHint;
    lockProgressBar;
    unlockBanner;
    unlockBannerBg;
    unlockBannerTitle;
    unlockBannerSub;
    // Title & Victory Overlays
    titleOverlay;
    titleDim;
    titleCard;
    titleHeader;
    titleSub;
    titleDesc;
    titleHint;
    startBtn;
    victoryOverlay;
    victoryDim;
    victoryCard;
    victoryTitle;
    victoryStats;
    replayBtn;
    // Particles
    particleLayer;
    particles = [];
    // Cached layout geometry
    layoutW = 1280;
    layoutH = 720;
    consoleTop = 500;
    consoleH = 212;
    stageScale = 1;
    // Keyboard bindings
    cursors;
    constructor() {
      super({ key: "VaultScene" });
    }
    init() {
      this.screen = "title";
      this.levelIndex = 0;
      this.abundances = [...VAULT_LEVELS[0].initialAbundances];
      this.score = 0;
      this.mistakes = 0;
      this.levelMistakes = 0;
      this.victory = false;
      this.elapsed = 0;
      this.beamAngle = 0;
      this.beamVelocity = 0;
      this.lockRemaining = 0;
      this.unlocking = false;
      this.unlockTimer = 0;
      this.activeSliderIndex = 0;
      this.draggingSliderIndex = -1;
      this.bubbleSpawnTimer = 0;
      this.steamSpawnTimer = 0;
      this.particles = [];
      this.sliderRows = [];
      this.vialSprites = [];
      this.vialGlows = [];
      this.vialLabels = [];
    }
    create() {
      this.audio = new AudioManager(this);
      this.createParticleTextures();
      loadHighScore().then((val) => {
        this.bestScore = Math.max(this.bestScore, val);
        this.refreshHud();
      });
      this.buildBackground();
      this.buildHeroStage();
      this.buildParticlesLayer();
      this.buildTopHud();
      this.buildConsole();
      this.buildBanners();
      this.buildTitleOverlay();
      this.buildVictoryOverlay();
      this.loadLevel(0, false);
      this.layout(this.scale.width, this.scale.height);
      this.bindInputs();
      this.scale.on("resize", this.onResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
        this.audio.destroy();
      });
      this.syncWindowHandle();
    }
    createParticleTextures() {
      if (!this.textures.exists("particle_bubble")) {
        const tex = this.textures.createCanvas("particle_bubble", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(11, 11, 2, 16, 16, 14);
          grad.addColorStop(0, "rgba(255,255,255,0.95)");
          grad.addColorStop(0.55, "rgba(255,255,255,0.55)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(16, 16, 14, 0, Math.PI * 2);
          ctx.fill();
          tex.refresh();
        }
      }
      if (!this.textures.exists("particle_steam")) {
        const tex = this.textures.createCanvas("particle_steam", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 30);
          grad.addColorStop(0, "rgba(232,248,252,0.88)");
          grad.addColorStop(0.55, "rgba(180,224,232,0.45)");
          grad.addColorStop(1, "rgba(140,190,200,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(32, 32, 30, 0, Math.PI * 2);
          ctx.fill();
          tex.refresh();
        }
      }
    }
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "vault_lab_bg").setOrigin(0.5);
      this.bgVignette = this.add.rectangle(0, 0, 100, 100, 267032, 0.24).setOrigin(0.5);
    }
    buildHeroStage() {
      this.radiochemist = this.add.image(0, 0, "radiochemist").setOrigin(0.5, 1);
      this.visorGlow = this.add.circle(0, 0, 10, 3928319, 0.35).setBlendMode(import_phaser2.default.BlendModes.ADD);
      this.doorContainer = this.add.container(0, 0);
      this.doorRingGlow = this.add.circle(0, 0, 128, 3928319, 0.14).setBlendMode(import_phaser2.default.BlendModes.ADD);
      this.doorSprite = this.add.image(0, 0, "vault_door").setOrigin(0.5);
      const doorCenterBacking = this.add.circle(0, 0, 74, 399648, 0.92).setStrokeStyle(2.5, 3928319, 0.85);
      this.doorAtomicNumText = this.add.text(0, -48, "6", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#8de9f5"
      }).setOrigin(0.5);
      this.doorSymbolText = this.add.text(0, -14, "C", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "46px",
        color: "#ffffff",
        stroke: "#04141a",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.doorNameText = this.add.text(0, 20, "CARBON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#f2c97d"
      }).setOrigin(0.5);
      this.doorTargetText = this.add.text(0, 41, "12.011", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#3bf0ff"
      }).setOrigin(0.5);
      this.doorTolText = this.add.text(0, 58, "\xB10.030 amu", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#9ad6df"
      }).setOrigin(0.5);
      this.doorFlashOverlay = this.add.circle(0, 0, 130, 5439422, 0).setBlendMode(import_phaser2.default.BlendModes.ADD);
      this.doorContainer.add([
        this.doorRingGlow,
        this.doorSprite,
        doorCenterBacking,
        this.doorAtomicNumText,
        this.doorSymbolText,
        this.doorNameText,
        this.doorTargetText,
        this.doorTolText,
        this.doorFlashOverlay
      ]);
      this.scaleContainer = this.add.container(0, 0);
      this.scaleBase = this.add.image(0, 0, "scale_base").setOrigin(0.5, 1);
      this.scaleNeedle = this.add.rectangle(0, -18, 4, 34, 3928319).setOrigin(0.5, 1);
      this.scaleGraphics = this.add.graphics();
      this.leftPanContainer = this.add.container(-this.beamHalfSpan, -70);
      const weightPlate = this.add.rectangle(0, -24, 96, 44, 3812118).setStrokeStyle(2.5, 15054953);
      const weightCap = this.add.rectangle(0, -49, 44, 10, 13146699).setStrokeStyle(1.5, 16769180);
      const weightLbl = this.add.text(0, -34, "TARGET", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#f2c97d"
      }).setOrigin(0.5);
      this.leftWeightText = this.add.text(0, -16, "12.011", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.leftPanContainer.add([weightCap, weightPlate, weightLbl, this.leftWeightText]);
      this.rightPanContainer = this.add.container(this.beamHalfSpan, -70);
      this.scaleContainer.add([
        this.scaleBase,
        this.scaleNeedle,
        this.scaleGraphics,
        this.leftPanContainer,
        this.rightPanContainer
      ]);
    }
    buildParticlesLayer() {
      this.particleLayer = this.add.container(0, 0);
    }
    buildTopHud() {
      this.hudContainer = this.add.container(0, 0);
      this.hudBg = this.add.rectangle(0, 0, 1280, 46, 333083, 0.86).setOrigin(0, 0).setStrokeStyle(1.5, 2911610, 0.7);
      this.hudVaultText = this.add.text(80, 23, "VAULT 1 / 6", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        color: "#f2c97d"
      }).setOrigin(0, 0.5);
      this.hudElementText = this.add.text(640, 23, "CARBON (C) \u2022 TARGET 12.011 amu", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#d8f6ff"
      }).setOrigin(0.5, 0.5);
      this.hudScoreText = this.add.text(1180, 23, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#52ffbe"
      }).setOrigin(1, 0.5);
      this.muteBtn = this.add.container(1240, 23);
      const muteBg = this.add.rectangle(0, 0, 44, 32, 863543).setStrokeStyle(1.5, 13146699);
      this.muteText = this.add.text(0, 0, "SFX", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#f2c97d"
      }).setOrigin(0.5);
      this.muteBtn.add([muteBg, this.muteText]);
      this.muteBtn.setSize(44, 36);
      this.muteBtn.setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => {
        const muted = this.audio.toggleMute();
        this.muteText.setText(muted ? "OFF" : "SFX");
        this.muteText.setColor(muted ? "#ff7b7b" : "#f2c97d");
        if (!muted) this.audio.playUiClick();
      });
      this.hudContainer.add([
        this.hudBg,
        this.hudVaultText,
        this.hudElementText,
        this.hudScoreText,
        this.muteBtn
      ]);
    }
    buildConsole() {
      this.consoleContainer = this.add.container(0, 0);
      this.consoleBg = this.add.rectangle(0, 0, 1200, 200, 465441, 0.94).setOrigin(0, 0).setStrokeStyle(2, 12094275);
      this.consoleTrim = this.add.rectangle(0, 0, 1200, 5, 13146699, 0.85).setOrigin(0, 0);
      this.readoutBox = this.add.rectangle(0, 0, 320, 100, 266518, 0.96).setOrigin(0, 0).setStrokeStyle(1.5, 2915725);
      this.readoutCurrentText = this.add.text(0, 0, "MIX: 12.502 amu", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#ffffff"
      });
      this.readoutTargetText = this.add.text(0, 0, "TGT: 12.011 amu", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#9ad6df"
      });
      this.readoutDeltaText = this.add.text(0, 0, "\u0394 +0.491 amu", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#ffb83b"
      });
      this.readoutStatusText = this.add.text(0, 0, "ADJUST MIXTURE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#9ad6df"
      });
      this.calibrateBtn = this.add.container(0, 0);
      this.calibrateBtnBg = this.add.rectangle(0, 0, 300, 50, 1262157).setStrokeStyle(2.5, 15054953);
      this.calibrateBtnFill = this.add.rectangle(-150, 0, 0, 46, 12070446, 0.55).setOrigin(0, 0.5);
      this.calibrateBtnText = this.add.text(0, 0, "CALIBRATE VAULT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "19px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.calibrateBtn.add([
        this.calibrateBtnBg,
        this.calibrateBtnFill,
        this.calibrateBtnText
      ]);
      this.calibrateBtn.setSize(300, 50);
      this.calibrateBtn.setInteractive({ useHandCursor: true });
      this.calibrateBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.attemptCalibrate();
      });
      this.calibrateBtn.on("pointerover", () => {
        if (this.lockRemaining <= 0 && !this.unlocking) {
          this.calibrateBtnBg.setScale(1.02);
        }
      });
      this.calibrateBtn.on("pointerout", () => {
        this.calibrateBtnBg.setScale(1);
      });
      this.consoleContainer.add([
        this.consoleBg,
        this.consoleTrim,
        this.readoutBox,
        this.readoutCurrentText,
        this.readoutTargetText,
        this.readoutDeltaText,
        this.readoutStatusText,
        this.calibrateBtn
      ]);
    }
    buildBanners() {
      this.lockBanner = this.add.container(0, 0).setVisible(false);
      this.lockBannerBg = this.add.rectangle(0, 0, 460, 68, 3870740, 0.94).setStrokeStyle(2.5, 16734810);
      this.lockBannerTitle = this.add.text(0, -14, "STEAM OVERPRESSURE \u2014 DIALS LOCKED 3.0s", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: "#ffd1d1"
      }).setOrigin(0.5);
      this.lockBannerHint = this.add.text(0, 10, "MIXTURE TOO HEAVY \u2014 INCREASE LIGHTER ISOTOPE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#ffb870"
      }).setOrigin(0.5);
      this.lockProgressBar = this.add.rectangle(-210, 27, 420, 5, 16734810).setOrigin(0, 0.5);
      this.lockBanner.add([
        this.lockBannerBg,
        this.lockBannerTitle,
        this.lockBannerHint,
        this.lockProgressBar
      ]);
      this.unlockBanner = this.add.container(0, 0).setVisible(false);
      this.unlockBannerBg = this.add.rectangle(0, 0, 420, 74, 469800, 0.95).setStrokeStyle(2.5, 5439422);
      this.unlockBannerTitle = this.add.text(0, -13, "VAULT CALIBRATED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "24px",
        color: "#52ffbe"
      }).setOrigin(0.5);
      this.unlockBannerSub = this.add.text(0, 16, "+1000 PTS \u2022 UNLOCKING NEXT CHAMBER...", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#d8f6ff"
      }).setOrigin(0.5);
      this.unlockBanner.add([
        this.unlockBannerBg,
        this.unlockBannerTitle,
        this.unlockBannerSub
      ]);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0);
      this.titleDim = this.add.rectangle(0, 0, 1280, 720, 200725, 0.62).setOrigin(0, 0).setInteractive();
      this.titleCard = this.add.rectangle(0, 0, 560, 286, 466213, 0.95).setStrokeStyle(3, 14198869);
      this.titleHeader = this.add.text(0, -88, "ISOTOPE VAULT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "44px",
        color: "#f8e3b0",
        stroke: "#041217",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.titleSub = this.add.text(0, -42, "MASS SPECTROMETER CALIBRATION", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#3bf0ff"
      }).setOrigin(0.5);
      this.titleDesc = this.add.text(
        0,
        6,
        "Mix natural isotope abundances to match the exact\naverage atomic mass printed on each periodic vault door.",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "16px",
          color: "#d8f6ff",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const coarse = isCoarsePointer();
      this.titleHint = this.add.text(
        0,
        112,
        coarse ? "Drag abundance sliders \u2022 Tap CALIBRATE VAULT" : "Drag sliders or use Arrow Keys \u2022 Press ENTER to Calibrate",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#95c7d1"
        }
      ).setOrigin(0.5);
      this.startBtn = this.add.container(0, 68);
      const btnBg = this.add.rectangle(0, 0, 260, 52, 1133657).setStrokeStyle(2.5, 5439422);
      const btnTxt = this.add.text(0, 0, "OPEN VAULT LAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "21px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.startBtn.add([btnBg, btnTxt]);
      this.startBtn.setSize(260, 52);
      this.startBtn.setInteractive({ useHandCursor: true });
      const triggerStart = () => {
        if (this.screen !== "title") return;
        this.startGame();
      };
      this.startBtn.on("pointerdown", triggerStart);
      this.titleDim.on("pointerdown", triggerStart);
      this.titleOverlay.add([
        this.titleDim,
        this.titleCard,
        this.titleHeader,
        this.titleSub,
        this.titleDesc,
        this.startBtn,
        this.titleHint
      ]);
    }
    buildVictoryOverlay() {
      this.victoryOverlay = this.add.container(0, 0).setVisible(false);
      this.victoryDim = this.add.rectangle(0, 0, 1280, 720, 200725, 0.72).setOrigin(0, 0).setInteractive();
      this.victoryCard = this.add.rectangle(0, 0, 540, 290, 466213, 0.96).setStrokeStyle(3, 5439422);
      this.victoryTitle = this.add.text(0, -86, "ALL VAULTS CALIBRATED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "34px",
        color: "#52ffbe",
        stroke: "#041217",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.victoryStats = this.add.text(0, -4, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#e6f9ff",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      this.replayBtn = this.add.container(0, 92);
      const btnBg = this.add.rectangle(0, 0, 240, 50, 1133657).setStrokeStyle(2.5, 15911293);
      const btnTxt = this.add.text(0, 0, "CALIBRATE AGAIN", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.replayBtn.add([btnBg, btnTxt]);
      this.replayBtn.setSize(240, 50);
      this.replayBtn.setInteractive({ useHandCursor: true });
      const restart = () => {
        if (this.screen !== "gameover") return;
        this.audio.playUiClick();
        this.startGame();
      };
      this.replayBtn.on("pointerdown", restart);
      this.victoryOverlay.add([
        this.victoryDim,
        this.victoryCard,
        this.victoryTitle,
        this.victoryStats,
        this.replayBtn
      ]);
    }
    bindInputs() {
      this.input.on("pointermove", (pointer) => {
        if (this.draggingSliderIndex >= 0 && pointer.isDown) {
          this.updateSliderFromPointer(this.draggingSliderIndex, pointer.x);
        }
      });
      this.input.on("pointerup", () => {
        this.draggingSliderIndex = -1;
      });
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        kb.on("keydown-ENTER", () => this.handleActionKey());
        kb.on("keydown-SPACE", () => this.handleActionKey());
        kb.on("keydown-UP", () => this.cycleActiveSlider(-1));
        kb.on("keydown-DOWN", () => this.cycleActiveSlider(1));
        kb.on("keydown-W", () => this.cycleActiveSlider(-1));
        kb.on("keydown-S", () => this.cycleActiveSlider(1));
        kb.on("keydown-M", () => {
          const muted = this.audio.toggleMute();
          this.muteText.setText(muted ? "OFF" : "SFX");
          this.muteText.setColor(muted ? "#ff7b7b" : "#f2c97d");
        });
      }
    }
    handleActionKey() {
      this.audio.unlockAndStartBgm();
      if (this.screen === "title" || this.screen === "gameover") {
        this.startGame();
      } else if (this.screen === "playing") {
        if (this.unlocking) {
          this.advanceToNextLevel();
        } else {
          this.attemptCalibrate();
        }
      }
    }
    cycleActiveSlider(dir) {
      if (this.screen !== "playing" || this.lockRemaining > 0 || this.unlocking) return;
      const count = this.getCurrentLevel().isotopes.length;
      this.activeSliderIndex = (this.activeSliderIndex + dir + count) % count;
      this.audio.playDialTick();
      this.refreshSliderVisuals();
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.screen = "playing";
      this.score = 0;
      this.mistakes = 0;
      this.victory = false;
      this.titleOverlay.setVisible(false);
      this.victoryOverlay.setVisible(false);
      this.loadLevel(0, true);
      this.syncWindowHandle();
    }
    getCurrentLevel() {
      return VAULT_LEVELS[Math.min(this.levelIndex, VAULT_LEVELS.length - 1)];
    }
    loadLevel(index, resetAngle) {
      this.levelIndex = index;
      const level = this.getCurrentLevel();
      this.abundances = [...level.initialAbundances];
      this.levelMistakes = 0;
      this.lockRemaining = 0;
      this.unlocking = false;
      this.unlockTimer = 0;
      this.activeSliderIndex = 0;
      this.draggingSliderIndex = -1;
      this.lockBanner.setVisible(false);
      this.unlockBanner.setVisible(false);
      this.doorSprite.setAngle(0);
      this.doorFlashOverlay.setAlpha(0);
      if (resetAngle) {
        this.beamAngle = 0;
        this.beamVelocity = 0;
      }
      this.doorAtomicNumText.setText(String(level.atomicNumber));
      this.doorSymbolText.setText(level.symbol);
      this.doorNameText.setText(level.name.toUpperCase());
      this.doorTargetText.setText(level.targetMass.toFixed(3));
      this.doorTolText.setText(`\xB1${level.tolerance.toFixed(3)} amu`);
      this.leftWeightText.setText(level.targetMass.toFixed(3));
      this.rebuildVials(level);
      this.rebuildSliders(level);
      this.layoutConsole(this.layoutW, this.layoutH);
      this.refreshAllReadouts();
      this.syncWindowHandle();
    }
    rebuildVials(level) {
      this.rightPanContainer.removeAll(true);
      this.vialSprites = [];
      this.vialGlows = [];
      this.vialLabels = [];
      const count = level.isotopes.length;
      const spacing = count === 2 ? 56 : 42;
      const startX = -((count - 1) * spacing) / 2;
      for (let i = 0; i < count; i++) {
        const iso = level.isotopes[i];
        const vx = startX + i * spacing;
        const glow = this.add.circle(vx, -44, 28, iso.accentHex, 0.22).setBlendMode(import_phaser2.default.BlendModes.ADD);
        const sprite = this.add.image(vx, -4, iso.vialTexture).setOrigin(0.5, 1).setScale(0.24);
        const lbl = this.add.text(vx, 10, `${level.symbol}-${iso.massNumber}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: iso.accentCss,
          stroke: "#041217",
          strokeThickness: 3
        }).setOrigin(0.5, 0);
        this.rightPanContainer.add([glow, sprite, lbl]);
        this.vialGlows.push(glow);
        this.vialSprites.push(sprite);
        this.vialLabels.push(lbl);
      }
    }
    rebuildSliders(level) {
      for (const row of this.sliderRows) {
        row.container.destroy(true);
      }
      this.sliderRows = [];
      for (let i = 0; i < level.isotopes.length; i++) {
        const iso = level.isotopes[i];
        const container = this.add.container(0, 0);
        const dot = this.add.circle(0, 0, 6, iso.accentHex);
        const nameText = this.add.text(14, 0, `${iso.label} (${iso.atomicMass.toFixed(3)})`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          color: "#e4f8ff"
        }).setOrigin(0, 0.5);
        const trackBg = this.add.rectangle(0, 0, 220, 12, 928307).setOrigin(0, 0.5).setStrokeStyle(1.5, 3894906);
        const trackFill = this.add.rectangle(0, 0, 110, 10, iso.accentHex, 0.85).setOrigin(0, 0.5);
        const knob = this.add.circle(0, 0, 13, 14198869).setStrokeStyle(2.5, 16773314);
        const knobInner = this.add.circle(0, 0, 5, iso.accentHex);
        const pctText = this.add.text(0, 0, "50.0%", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "15px",
          color: iso.accentCss
        }).setOrigin(1, 0.5);
        const minusBtn = this.createNudgeButton("-", () => this.nudgeSlider(i, -0.5));
        const plusBtn = this.createNudgeButton("+", () => this.nudgeSlider(i, 0.5));
        const hitZone = this.add.zone(0, 0, 240, 44).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", (pointer) => {
          if (this.screen !== "playing" || this.lockRemaining > 0 || this.unlocking) return;
          this.audio.unlockAndStartBgm();
          this.activeSliderIndex = i;
          this.draggingSliderIndex = i;
          this.updateSliderFromPointer(i, pointer.x);
        });
        container.add([
          dot,
          nameText,
          trackBg,
          trackFill,
          knob,
          knobInner,
          minusBtn,
          plusBtn,
          pctText,
          hitZone
        ]);
        this.consoleContainer.add(container);
        this.sliderRows.push({
          index: i,
          container,
          dot,
          nameText,
          trackBg,
          trackFill,
          knob,
          knobInner,
          pctText,
          minusBtn,
          plusBtn,
          hitZone,
          trackX: 0,
          trackW: 200
        });
      }
    }
    createNudgeButton(label, onPress) {
      const btn = this.add.container(0, 0);
      const bg = this.add.rectangle(0, 0, 30, 30, 995901).setStrokeStyle(1.5, 13146699);
      const txt = this.add.text(0, -1, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "17px",
        color: "#f2c97d"
      }).setOrigin(0.5);
      btn.add([bg, txt]);
      btn.setSize(36, 36);
      btn.setInteractive({ useHandCursor: true });
      btn.on("pointerdown", () => {
        if (this.screen !== "playing" || this.lockRemaining > 0 || this.unlocking) return;
        this.audio.unlockAndStartBgm();
        onPress();
      });
      return btn;
    }
    updateSliderFromPointer(index, pointerX) {
      const row = this.sliderRows[index];
      if (!row) return;
      const localX = pointerX - this.consoleContainer.x - row.container.x;
      const t = import_phaser2.default.Math.Clamp((localX - row.trackX) / Math.max(1, row.trackW), 0, 1);
      const newVal = Math.round(t * 1e3) / 10;
      this.applySliderChange(index, newVal);
    }
    nudgeSlider(index, delta) {
      this.activeSliderIndex = index;
      const current = this.abundances[index] ?? 0;
      this.applySliderChange(index, current + delta);
    }
    applySliderChange(index, newValue) {
      const prev = this.abundances[index];
      const next = rebalanceAbundances(this.abundances, index, newValue);
      if (Math.abs((next[index] ?? 0) - prev) < 0.05) return;
      this.abundances = next;
      this.audio.playDialTick();
      if (Math.random() < 0.28) {
        this.audio.playBubble();
        this.spawnVialBubble(index, 1);
      }
      this.refreshAllReadouts();
      this.syncWindowHandle();
    }
    setAbundancesDirect(values) {
      const level = this.getCurrentLevel();
      if (values.length !== level.isotopes.length) return;
      this.abundances = values.map((v) => Math.max(0, Math.min(100, Math.round(v * 10) / 10)));
      this.refreshAllReadouts();
      this.syncWindowHandle();
    }
    attemptCalibrate() {
      if (this.screen !== "playing" || this.lockRemaining > 0 || this.unlocking) return;
      const level = this.getCurrentLevel();
      const avg = computeAverageAtomicMass(level, this.abundances);
      const diff = avg - level.targetMass;
      if (Math.abs(diff) <= level.tolerance) {
        this.triggerVaultUnlock(Math.abs(diff), level);
      } else {
        this.triggerSteamLockout(diff);
      }
      this.syncWindowHandle();
    }
    triggerVaultUnlock(absErr, level) {
      this.unlocking = true;
      this.unlockTimer = 1.75;
      this.draggingSliderIndex = -1;
      const accuracyBonus = Math.round((1 - absErr / Math.max(1e-3, level.tolerance)) * 400);
      const cleanBonus = this.levelMistakes === 0 ? 250 : 0;
      const gained = 1e3 + accuracyBonus + cleanBonus;
      this.score += gained;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveHighScore(this.bestScore);
      }
      this.audio.playVaultUnlock();
      this.audio.playBubble(true);
      for (let i = 0; i < level.isotopes.length; i++) {
        this.spawnVialBubble(i, 12, true);
      }
      this.doorFlashOverlay.setAlpha(0.75);
      this.tweens.add({
        targets: this.doorFlashOverlay,
        alpha: 0,
        duration: 900,
        ease: "Cubic.easeOut"
      });
      this.tweens.add({
        targets: this.doorSprite,
        angle: 120,
        duration: 1200,
        ease: "Back.easeOut"
      });
      this.unlockBannerTitle.setText(`${level.name.toUpperCase()} VAULT UNLOCKED!`);
      this.unlockBannerSub.setText(
        `+${gained} PTS \u2022 ${this.levelIndex + 1 < VAULT_LEVELS.length ? "PREPARING NEXT VAULT..." : "FINAL CALIBRATION COMPLETE!"}`
      );
      this.unlockBanner.setVisible(true);
      this.refreshHud();
      this.refreshCalibrateButton();
    }
    triggerSteamLockout(diff) {
      this.lockRemaining = 3;
      this.mistakes += 1;
      this.levelMistakes += 1;
      this.draggingSliderIndex = -1;
      this.steamSpawnTimer = 0;
      this.audio.playSteamVent();
      this.cameras.main.shake(220, 9e-3);
      const hint = diff > 0 ? "MIXTURE TOO HEAVY \u2014 INCREASE LIGHTER ISOTOPE" : "MIXTURE TOO LIGHT \u2014 INCREASE HEAVIER ISOTOPE";
      this.lockBannerHint.setText(hint);
      this.lockBanner.setVisible(true);
      this.spawnSteamBurst(18);
      this.refreshCalibrateButton();
    }
    advanceToNextLevel() {
      this.unlocking = false;
      this.unlockBanner.setVisible(false);
      if (this.levelIndex + 1 < VAULT_LEVELS.length) {
        this.loadLevel(this.levelIndex + 1, false);
      } else {
        this.screen = "gameover";
        this.victory = true;
        this.showVictoryOverlay();
        this.syncWindowHandle();
      }
    }
    showVictoryOverlay() {
      const rating = this.mistakes === 0 ? "MASTER RADIOCHEMIST" : this.mistakes <= 2 ? "SENIOR ANALYST" : "CERTIFIED CALIBRATOR";
      this.victoryStats.setText(
        [
          `FINAL SCORE: ${this.score}`,
          `BEST SCORE:  ${this.bestScore}`,
          `VAULTS OPENED: ${VAULT_LEVELS.length} / ${VAULT_LEVELS.length}`,
          `STEAM VENTS: ${this.mistakes}`,
          `RANK: ${rating}`
        ].join("\n")
      );
      this.victoryOverlay.setVisible(true);
    }
    refreshAllReadouts() {
      this.refreshHud();
      this.refreshSliderVisuals();
      this.refreshSpectrometerReadout();
      this.refreshVialVisuals();
      this.refreshCalibrateButton();
    }
    refreshHud() {
      const level = this.getCurrentLevel();
      this.hudVaultText.setText(`VAULT ${this.levelIndex + 1} / ${VAULT_LEVELS.length}`);
      this.hudElementText.setText(
        `${level.name.toUpperCase()} (${level.symbol}) \u2022 TARGET ${level.targetMass.toFixed(3)} amu`
      );
      this.hudScoreText.setText(`SCORE ${this.score}`);
    }
    refreshSliderVisuals() {
      const locked = this.lockRemaining > 0 || this.unlocking;
      for (const row of this.sliderRows) {
        const pct = this.abundances[row.index] ?? 0;
        const frac = import_phaser2.default.Math.Clamp(pct / 100, 0, 1);
        const fillW = Math.max(2, row.trackW * frac);
        row.trackFill.width = fillW;
        row.knob.x = row.trackX + row.trackW * frac;
        row.knobInner.x = row.knob.x;
        row.pctText.setText(`${pct.toFixed(1)}%`);
        const isActive = row.index === this.activeSliderIndex && !locked;
        row.knob.setStrokeStyle(isActive ? 3 : 2, isActive ? 5439422 : 16773314);
        row.container.setAlpha(locked ? 0.52 : 1);
      }
    }
    refreshSpectrometerReadout() {
      const level = this.getCurrentLevel();
      const avg = computeAverageAtomicMass(level, this.abundances);
      const diff = avg - level.targetMass;
      const ok = Math.abs(diff) <= level.tolerance;
      this.readoutCurrentText.setText(`MIX: ${avg.toFixed(3)} amu`);
      this.readoutTargetText.setText(`TGT: ${level.targetMass.toFixed(3)} \xB1${level.tolerance.toFixed(3)}`);
      const sign = diff >= 0 ? "+" : "";
      this.readoutDeltaText.setText(`\u0394 ${sign}${diff.toFixed(3)} amu`);
      this.readoutDeltaText.setColor(ok ? "#52ffbe" : Math.abs(diff) < level.tolerance * 3 ? "#ffb83b" : "#ff7b7b");
      if (this.lockRemaining > 0) {
        this.readoutStatusText.setText("PRESSURE VENTING \u2014 LOCKED");
        this.readoutStatusText.setColor("#ff7b7b");
      } else if (ok) {
        this.readoutStatusText.setText("RESONANCE LOCKED \u2014 READY!");
        this.readoutStatusText.setColor("#52ffbe");
      } else if (diff > 0) {
        this.readoutStatusText.setText("TOO HEAVY \u2014 SHIFT LIGHTER");
        this.readoutStatusText.setColor("#ffb83b");
      } else {
        this.readoutStatusText.setText("TOO LIGHT \u2014 SHIFT HEAVIER");
        this.readoutStatusText.setColor("#3bf0ff");
      }
    }
    refreshVialVisuals() {
      const level = this.getCurrentLevel();
      const baseScale = level.isotopes.length === 2 ? 0.24 : 0.21;
      for (let i = 0; i < this.vialSprites.length; i++) {
        const pct = this.abundances[i] ?? 0;
        const frac = import_phaser2.default.Math.Clamp(pct / 100, 0, 1);
        const s = baseScale * (0.76 + 0.34 * frac);
        this.vialSprites[i].setScale(s);
        this.vialSprites[i].setAlpha(0.58 + 0.42 * frac);
        this.vialGlows[i].setAlpha(0.1 + 0.35 * frac);
        this.vialGlows[i].setScale(0.7 + 0.55 * frac);
      }
    }
    refreshCalibrateButton() {
      const level = this.getCurrentLevel();
      const avg = computeAverageAtomicMass(level, this.abundances);
      const ok = Math.abs(avg - level.targetMass) <= level.tolerance;
      const btnW = this.calibrateBtnBg.width;
      if (this.unlocking) {
        this.calibrateBtnBg.setFillStyle(872253).setStrokeStyle(2.5, 5439422);
        this.calibrateBtnFill.width = 0;
        this.calibrateBtnText.setText("VAULT UNLOCKED");
        this.calibrateBtnText.setColor("#52ffbe");
      } else if (this.lockRemaining > 0) {
        this.calibrateBtnBg.setFillStyle(3805975).setStrokeStyle(2.5, 16734810);
        this.calibrateBtnFill.x = -btnW / 2;
        this.calibrateBtnFill.width = btnW * (this.lockRemaining / 3);
        this.calibrateBtnText.setText(`LOCKED ${this.lockRemaining.toFixed(1)}s`);
        this.calibrateBtnText.setColor("#ffd1d1");
      } else if (ok) {
        this.calibrateBtnBg.setFillStyle(940614).setStrokeStyle(3, 5439422);
        this.calibrateBtnFill.width = 0;
        this.calibrateBtnText.setText("UNLOCK VAULT");
        this.calibrateBtnText.setColor("#e8fff6");
      } else {
        this.calibrateBtnBg.setFillStyle(1262157).setStrokeStyle(2.5, 15054953);
        this.calibrateBtnFill.width = 0;
        this.calibrateBtnText.setText("CALIBRATE VAULT");
        this.calibrateBtnText.setColor("#ffffff");
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollContinuousControls(dt);
      this.stepSimulation(dt);
    }
    pollContinuousControls(dt) {
      if (this.screen !== "playing" || this.lockRemaining > 0 || this.unlocking) return;
      const kb = this.input.keyboard;
      if (this.cursors) {
        const shiftHeld = kb ? kb.checkDown(kb.addKey("SHIFT"), 999999) : false;
        const speed = shiftHeld ? 12 : 34;
        if (this.cursors.left.isDown) {
          this.applySliderChange(this.activeSliderIndex, (this.abundances[this.activeSliderIndex] ?? 0) - speed * dt);
        } else if (this.cursors.right.isDown) {
          this.applySliderChange(this.activeSliderIndex, (this.abundances[this.activeSliderIndex] ?? 0) + speed * dt);
        }
      }
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const axisX = pad.axes[0] ?? 0;
        if (Math.abs(axisX) > 0.25) {
          this.applySliderChange(this.activeSliderIndex, (this.abundances[this.activeSliderIndex] ?? 0) + axisX * 32 * dt);
        }
        if (this.gamepadCooldown <= 0) {
          if (pad.buttons[12]?.pressed) {
            this.cycleActiveSlider(-1);
            this.gamepadCooldown = 0.22;
          } else if (pad.buttons[13]?.pressed) {
            this.cycleActiveSlider(1);
            this.gamepadCooldown = 0.22;
          } else if (pad.buttons[0]?.pressed) {
            this.attemptCalibrate();
            this.gamepadCooldown = 0.35;
          }
        }
      }
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.lockRemaining > 0) {
        this.lockRemaining = Math.max(0, this.lockRemaining - dt);
        this.lockBannerTitle.setText(
          `STEAM OVERPRESSURE \u2014 DIALS LOCKED ${this.lockRemaining.toFixed(1)}s`
        );
        this.lockProgressBar.width = 420 * (this.lockRemaining / 3);
        this.steamSpawnTimer -= dt;
        if (this.steamSpawnTimer <= 0 && this.lockRemaining > 0.35) {
          this.spawnSteamBurst(3);
          this.steamSpawnTimer = 0.14;
        }
        if (this.lockRemaining <= 0) {
          this.lockBanner.setVisible(false);
          this.refreshAllReadouts();
        } else {
          this.refreshCalibrateButton();
        }
      }
      if (this.unlocking) {
        this.unlockTimer -= dt;
        if (this.unlockTimer <= 0) {
          this.advanceToNextLevel();
        }
      }
      const level = this.getCurrentLevel();
      const avg = computeAverageAtomicMass(level, this.abundances);
      const diff = avg - level.targetMass;
      const withinTolerance = Math.abs(diff) <= level.tolerance;
      const maxSpanMass = Math.max(
        0.6,
        (level.isotopes[level.isotopes.length - 1].atomicMass - level.isotopes[0].atomicMass) * 0.45
      );
      const normalizedDiff = import_phaser2.default.Math.Clamp(diff / maxSpanMass, -1, 1);
      const idleSway = this.screen === "title" ? Math.sin(this.elapsed * 1.4) * 0.08 : Math.sin(this.elapsed * 2.2) * 8e-3;
      const targetAngle = this.screen === "title" ? idleSway : normalizedDiff * 0.28 + idleSway;
      const stiffness = 36;
      const damping = 8.5;
      const accel = (targetAngle - this.beamAngle) * stiffness - this.beamVelocity * damping;
      this.beamVelocity += accel * dt;
      this.beamAngle += this.beamVelocity * dt;
      this.renderBalanceMechanism(withinTolerance);
      this.radiochemist.y = this.consoleTop + 10 + Math.sin(this.elapsed * 1.9) * 2.5;
      this.visorGlow.setPosition(
        this.radiochemist.x - 14 * this.radiochemist.scaleX,
        this.radiochemist.y - this.radiochemist.displayHeight * 0.78
      );
      this.visorGlow.setAlpha(withinTolerance ? 0.55 + Math.sin(this.elapsed * 8) * 0.25 : 0.25 + Math.sin(this.elapsed * 3) * 0.1);
      const doorPulse = withinTolerance ? 0.34 + Math.sin(this.elapsed * 7) * 0.14 : 0.12 + Math.sin(this.elapsed * 2.5) * 0.05;
      this.doorRingGlow.setFillStyle(withinTolerance ? 5439422 : 3928319, doorPulse);
      this.bubbleSpawnTimer -= dt;
      if (this.bubbleSpawnTimer <= 0) {
        const idx = Math.floor(Math.random() * level.isotopes.length);
        if ((this.abundances[idx] ?? 0) > 4) {
          this.spawnVialBubble(idx, 1);
        }
        this.bubbleSpawnTimer = withinTolerance ? 0.16 : 0.34;
      }
      this.updateParticles(dt);
    }
    renderBalanceMechanism(withinTolerance) {
      const g = this.scaleGraphics;
      g.clear();
      const pivotY = this.pivotLocalY;
      const span = this.beamHalfSpan;
      const cos = Math.cos(this.beamAngle);
      const sin = Math.sin(this.beamAngle);
      const leftX = -span * cos;
      const leftY = pivotY - span * sin;
      const rightX = span * cos;
      const rightY = pivotY + span * sin;
      this.scaleNeedle.rotation = import_phaser2.default.Math.Clamp(this.beamAngle * 2.4, -0.9, 0.9);
      this.scaleNeedle.setFillStyle(withinTolerance ? 5439422 : 3928319);
      const chainLen = 88;
      const panHalfW = 54;
      const leftPanY = leftY + chainLen;
      const rightPanY = rightY + chainLen;
      g.lineStyle(2.2, 13146699, 0.95);
      g.lineBetween(leftX, leftY, leftX - panHalfW + 8, leftPanY);
      g.lineBetween(leftX, leftY, leftX + panHalfW - 8, leftPanY);
      g.lineBetween(rightX, rightY, rightX - panHalfW + 8, rightPanY);
      g.lineBetween(rightX, rightY, rightX + panHalfW - 8, rightPanY);
      g.fillStyle(7228961, 1);
      g.lineStyle(2.5, 15911293, 1);
      g.fillRoundedRect(leftX - panHalfW, leftPanY - 4, panHalfW * 2, 10, 4);
      g.strokeRoundedRect(leftX - panHalfW, leftPanY - 4, panHalfW * 2, 10, 4);
      const rightPanW = this.getCurrentLevel().isotopes.length === 3 ? 74 : 62;
      g.fillRoundedRect(rightX - rightPanW, rightPanY - 4, rightPanW * 2, 10, 4);
      g.strokeRoundedRect(rightX - rightPanW, rightPanY - 4, rightPanW * 2, 10, 4);
      g.lineStyle(11, 7359775, 1);
      g.lineBetween(leftX, leftY, rightX, rightY);
      g.lineStyle(6, 15054953, 1);
      g.lineBetween(leftX, leftY, rightX, rightY);
      g.lineStyle(2, 16773572, 0.85);
      g.lineBetween(leftX, leftY - 1.5, rightX, rightY - 1.5);
      if (withinTolerance) {
        g.lineStyle(3, 5439422, 0.85);
        g.lineBetween(leftX * 0.85, leftY * 0.85 + pivotY * 0.15, rightX * 0.85, rightY * 0.85 + pivotY * 0.15);
      }
      g.fillStyle(15911293, 1);
      g.fillCircle(leftX, leftY, 6);
      g.fillCircle(rightX, rightY, 6);
      g.fillStyle(withinTolerance ? 5439422 : 3928319, 1);
      g.lineStyle(3, 15911293, 1);
      g.fillCircle(0, pivotY, 9);
      g.strokeCircle(0, pivotY, 9);
      this.leftPanContainer.setPosition(leftX, leftPanY - 4);
      this.rightPanContainer.setPosition(rightX, rightPanY - 4);
    }
    spawnVialBubble(vialIndex, count, burst = false) {
      const level = this.getCurrentLevel();
      const iso = level.isotopes[vialIndex];
      const vial = this.vialSprites[vialIndex];
      if (!iso || !vial) return;
      const worldX = this.scaleContainer.x + (this.rightPanContainer.x + vial.x) * this.scaleContainer.scaleX;
      const worldY = this.scaleContainer.y + (this.rightPanContainer.y + vial.y - vial.displayHeight * 0.72) * this.scaleContainer.scaleY;
      for (let i = 0; i < count; i++) {
        const sprite = this.add.image(
          worldX + (Math.random() - 0.5) * 18,
          worldY + (Math.random() - 0.5) * 10,
          "particle_bubble"
        ).setTint(iso.accentHex).setBlendMode(import_phaser2.default.BlendModes.ADD);
        this.particleLayer.add(sprite);
        this.particles.push({
          sprite,
          vx: (Math.random() - 0.5) * (burst ? 140 : 24),
          vy: -(burst ? 95 + Math.random() * 130 : 35 + Math.random() * 45),
          life: 0,
          maxLife: burst ? 0.75 + Math.random() * 0.45 : 0.8 + Math.random() * 0.5,
          startScale: burst ? 0.35 + Math.random() * 0.35 : 0.22 + Math.random() * 0.18,
          endScale: burst ? 0.08 : 0.04,
          alphaStart: burst ? 0.95 : 0.75
        });
      }
    }
    spawnSteamBurst(count) {
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        const startX = fromLeft ? this.layoutW * 0.08 : this.layoutW * 0.92;
        const startY = this.consoleTop - 20 + (Math.random() - 0.5) * 110;
        const sprite = this.add.image(startX, startY, "particle_steam").setTint(14218488);
        this.particleLayer.add(sprite);
        this.particles.push({
          sprite,
          vx: (fromLeft ? 1 : -1) * (170 + Math.random() * 240),
          vy: -45 - Math.random() * 75,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.55,
          startScale: 0.7 + Math.random() * 0.5,
          endScale: 2.2 + Math.random() * 1.1,
          alphaStart: 0.78
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.sprite.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        p.sprite.x += p.vx * dt;
        p.sprite.y += p.vy * dt;
        p.vx *= 1 - Math.min(0.9, dt * 1.6);
        const scale = import_phaser2.default.Math.Linear(p.startScale, p.endScale, t);
        p.sprite.setScale(scale);
        p.sprite.setAlpha(p.alphaStart * (1 - t));
      }
    }
    onResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      this.layoutW = Math.max(320, w);
      this.layoutH = Math.max(300, h);
      const W = this.layoutW;
      const H = this.layoutH;
      const bgScale = Math.max(W / 2048, H / 1024);
      this.bgImage.setPosition(W * 0.5, H * 0.5).setScale(bgScale);
      this.bgVignette.setPosition(W * 0.5, H * 0.5).setSize(W, H);
      const hudH = H < 440 ? 38 : 46;
      this.hudBg.setSize(W, hudH);
      const hudMidY = hudH * 0.5;
      const leftSafe = W < 620 ? 64 : 74;
      this.hudVaultText.setPosition(leftSafe, hudMidY).setFontSize(H < 440 ? "14px" : "17px");
      this.hudElementText.setPosition(W * 0.5, hudMidY).setFontSize(W < 700 ? "12px" : "15px").setVisible(W >= 540);
      this.hudScoreText.setPosition(W - 68, hudMidY).setFontSize(H < 440 ? "14px" : "16px");
      this.muteBtn.setPosition(W - 34, hudMidY);
      const isShort = H < 460;
      const numSliders = this.getCurrentLevel().isotopes.length;
      this.consoleH = isShort ? Math.min(168, Math.max(134, H * 0.42)) : Math.min(218, Math.max(176, H * 0.31 + (numSliders === 3 ? 16 : 0)));
      this.consoleTop = H - this.consoleH - 8;
      const stageTop = hudH + 8;
      const stageH = Math.max(120, this.consoleTop - stageTop);
      const stageMidY = stageTop + stageH * 0.5;
      this.stageScale = import_phaser2.default.Math.Clamp(Math.min(stageH / 340, W / 1100), 0.48, 1.15);
      const showChemist = W >= 600;
      this.radiochemist.setVisible(showChemist);
      this.visorGlow.setVisible(showChemist);
      if (showChemist) {
        const chemScale = import_phaser2.default.Math.Clamp(stageH * 0.88 / 512, 0.36, 0.78);
        this.radiochemist.setScale(chemScale).setPosition(W * 0.095, this.consoleTop + 10);
      }
      const doorX = showChemist ? W * 0.31 : W * 0.26;
      const doorScale = import_phaser2.default.Math.Clamp(stageH * 0.84 / 512, 0.34, 0.68);
      this.doorSprite.setScale(1);
      this.doorContainer.setPosition(doorX, stageMidY).setScale(doorScale * 1.45);
      this.doorSprite.setScale(0.56);
      const scaleX = showChemist ? W * 0.69 : W * 0.68;
      const scaleBaseScale = import_phaser2.default.Math.Clamp(Math.min(stageH * 0.94 / 315, W * 0.48 / 390), 0.52, 1.12);
      this.scaleBase.setScale(0.5);
      this.pivotLocalY = -152;
      this.beamHalfSpan = 134;
      this.scaleContainer.setPosition(scaleX, this.consoleTop - 4).setScale(scaleBaseScale);
      const bannerScale = import_phaser2.default.Math.Clamp(W / 960, 0.68, 1);
      this.lockBanner.setPosition(W * 0.5, stageTop + 38 * bannerScale).setScale(bannerScale);
      this.unlockBanner.setPosition(W * 0.5, stageTop + 42 * bannerScale).setScale(bannerScale);
      this.layoutConsole(W, H);
      this.titleDim.setSize(W, H);
      const cardScale = import_phaser2.default.Math.Clamp(Math.min((W - 32) / 580, (H - 32) / 310), 0.65, 1.05);
      this.titleCard.setPosition(W * 0.5, H * 0.5).setScale(cardScale);
      this.titleHeader.setPosition(W * 0.5, H * 0.5 - 88 * cardScale).setScale(cardScale);
      this.titleSub.setPosition(W * 0.5, H * 0.5 - 42 * cardScale).setScale(cardScale);
      this.titleDesc.setPosition(W * 0.5, H * 0.5 + 6 * cardScale).setScale(cardScale);
      this.startBtn.setPosition(W * 0.5, H * 0.5 + 68 * cardScale).setScale(cardScale);
      this.titleHint.setPosition(W * 0.5, H * 0.5 + 114 * cardScale).setScale(cardScale);
      this.victoryDim.setSize(W, H);
      this.victoryCard.setPosition(W * 0.5, H * 0.5).setScale(cardScale);
      this.victoryTitle.setPosition(W * 0.5, H * 0.5 - 86 * cardScale).setScale(cardScale);
      this.victoryStats.setPosition(W * 0.5, H * 0.5 - 4 * cardScale).setScale(cardScale);
      this.replayBtn.setPosition(W * 0.5, H * 0.5 + 94 * cardScale).setScale(cardScale);
    }
    layoutConsole(W, H) {
      const padX = Math.max(12, Math.min(28, W * 0.025));
      const consoleW = W - padX * 2;
      this.consoleContainer.setPosition(padX, this.consoleTop);
      this.consoleBg.setSize(consoleW, this.consoleH);
      this.consoleTrim.setSize(consoleW, 5);
      const compact = W < 780 || H < 450;
      const rightColW = Math.min(340, Math.max(220, consoleW * 0.34));
      const leftColW = consoleW - rightColW - 28;
      const count = this.sliderRows.length;
      const usableH = this.consoleH - 22;
      const rowStep = usableH / Math.max(1, count);
      for (let i = 0; i < count; i++) {
        const row = this.sliderRows[i];
        const ry = 14 + rowStep * (i + 0.5);
        row.container.setPosition(16, ry);
        const labelW = compact ? 132 : 185;
        const pctW = 58;
        const nudgeSpace = compact ? 80 : 90;
        const trackX = labelW;
        const trackW = Math.max(85, leftColW - labelW - pctW - nudgeSpace - 20);
        row.trackX = trackX;
        row.trackW = trackW;
        row.dot.setPosition(4, 0);
        row.nameText.setPosition(16, 0).setFontSize(compact ? "12px" : "15px");
        const iso = this.getCurrentLevel().isotopes[i];
        if (iso) {
          row.nameText.setText(
            compact ? `${this.getCurrentLevel().symbol}-${iso.massNumber} (${iso.atomicMass.toFixed(2)})` : `${iso.label} (${iso.atomicMass.toFixed(3)})`
          );
        }
        row.trackBg.setPosition(trackX, 0).setSize(trackW, compact ? 10 : 12);
        row.trackFill.setPosition(trackX, 0).setSize(trackW * 0.5, compact ? 8 : 10);
        row.hitZone.setPosition(trackX - 8, 0).setSize(trackW + 16, Math.max(38, rowStep * 0.9));
        const afterTrackX = trackX + trackW + 32;
        row.minusBtn.setPosition(afterTrackX, 0).setScale(compact ? 0.85 : 1);
        row.plusBtn.setPosition(afterTrackX + (compact ? 32 : 36), 0).setScale(compact ? 0.85 : 1);
        row.pctText.setPosition(leftColW - 4, 0).setFontSize(compact ? "13px" : "15px");
      }
      const rightX = leftColW + 20;
      const btnH = compact ? 42 : 48;
      const readoutH = Math.max(70, this.consoleH - btnH - 28);
      this.readoutBox.setPosition(rightX, 12).setSize(rightColW, readoutH);
      const fontBig = compact ? "15px" : "18px";
      const fontSmall = compact ? "12px" : "14px";
      this.readoutCurrentText.setPosition(rightX + 12, 18).setFontSize(fontBig);
      this.readoutTargetText.setPosition(rightX + 12, 18 + (compact ? 20 : 25)).setFontSize(fontSmall);
      this.readoutDeltaText.setPosition(rightX + 12, 18 + (compact ? 36 : 45)).setFontSize(fontSmall);
      this.readoutStatusText.setPosition(rightX + 12, 12 + readoutH - (compact ? 17 : 20)).setFontSize(compact ? "11px" : "12px");
      const btnY = 12 + readoutH + 8 + btnH * 0.5;
      this.calibrateBtn.setPosition(rightX + rightColW * 0.5, btnY);
      this.calibrateBtnBg.setSize(rightColW, btnH);
      this.calibrateBtnFill.setSize(0, btnH - 4);
      this.calibrateBtn.setSize(rightColW, btnH);
      this.calibrateBtnText.setFontSize(compact ? "16px" : "19px");
      this.refreshSliderVisuals();
      this.refreshCalibrateButton();
    }
    getStateSnapshot() {
      const level = this.getCurrentLevel();
      const currentMass = computeAverageAtomicMass(level, this.abundances);
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: 3,
        levelIndex: this.levelIndex,
        totalLevels: VAULT_LEVELS.length,
        elementName: level.name,
        elementSymbol: level.symbol,
        targetMass: level.targetMass,
        currentMass: Math.round(currentMass * 1e3) / 1e3,
        tolerance: level.tolerance,
        withinTolerance: Math.abs(currentMass - level.targetMass) <= level.tolerance,
        abundances: [...this.abundances],
        locked: this.lockRemaining > 0,
        lockRemaining: Math.round(this.lockRemaining * 100) / 100,
        mistakes: this.mistakes,
        victory: this.victory,
        player: {
          x: Math.round(this.radiochemist?.x ?? 0),
          y: Math.round(this.radiochemist?.y ?? 0)
        }
      };
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state = this.getStateSnapshot();
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#07191f",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, VaultScene]
  };
  var phaserGame = new import_phaser3.default.Game(config);
  function getVaultScene() {
    const sc = phaserGame.scene.getScene("VaultScene");
    if (sc && phaserGame.scene.isActive("VaultScene")) {
      return sc;
    }
    return null;
  }
  var handle = {
    get state() {
      const sc = getVaultScene();
      if (sc) return sc.getStateSnapshot();
      return {
        screen: "title",
        score: 0,
        bestScore: 0,
        lives: 3,
        levelIndex: 0,
        totalLevels: 6,
        elementName: "Carbon",
        elementSymbol: "C",
        targetMass: 12.011,
        currentMass: 12.502,
        tolerance: 0.03,
        withinTolerance: false,
        abundances: [50, 50],
        locked: false,
        lockRemaining: 0,
        mistakes: 0,
        victory: false,
        player: { x: 0, y: 0 }
      };
    },
    set state(_v) {
    },
    sim(seconds) {
      const sc = getVaultScene();
      if (!sc) return;
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        sc.stepSimulation(dt);
        remaining -= dt;
      }
    },
    pause() {
      const sc = getVaultScene();
      sc?.scene.pause();
    },
    resume() {
      const sc = getVaultScene();
      sc?.scene.resume();
    },
    startGame() {
      getVaultScene()?.startGame();
    },
    setAbundances(values) {
      getVaultScene()?.setAbundancesDirect(values);
    },
    calibrate() {
      getVaultScene()?.attemptCalibrate();
    }
  };
  window.game = handle;
  phaserGame.events.once("ready", () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUo5dDd2Yi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvVmF1bHRTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgVmF1bHRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1ZhdWx0U2NlbmUnO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMwNzE5MWYnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFZhdWx0U2NlbmVdLFxufTtcblxuY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG5mdW5jdGlvbiBnZXRWYXVsdFNjZW5lKCk6IFZhdWx0U2NlbmUgfCBudWxsIHtcbiAgY29uc3Qgc2MgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lKCdWYXVsdFNjZW5lJyk7XG4gIGlmIChzYyAmJiBwaGFzZXJHYW1lLnNjZW5lLmlzQWN0aXZlKCdWYXVsdFNjZW5lJykpIHtcbiAgICByZXR1cm4gc2MgYXMgVmF1bHRTY2VuZTtcbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICBnZXQgc3RhdGUoKSB7XG4gICAgY29uc3Qgc2MgPSBnZXRWYXVsdFNjZW5lKCk7XG4gICAgaWYgKHNjKSByZXR1cm4gc2MuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScgYXMgY29uc3QsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGJlc3RTY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGV2ZWxJbmRleDogMCxcbiAgICAgIHRvdGFsTGV2ZWxzOiA2LFxuICAgICAgZWxlbWVudE5hbWU6ICdDYXJib24nLFxuICAgICAgZWxlbWVudFN5bWJvbDogJ0MnLFxuICAgICAgdGFyZ2V0TWFzczogMTIuMDExLFxuICAgICAgY3VycmVudE1hc3M6IDEyLjUwMixcbiAgICAgIHRvbGVyYW5jZTogMC4wMyxcbiAgICAgIHdpdGhpblRvbGVyYW5jZTogZmFsc2UsXG4gICAgICBhYnVuZGFuY2VzOiBbNTAsIDUwXSxcbiAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICBsb2NrUmVtYWluaW5nOiAwLFxuICAgICAgbWlzdGFrZXM6IDAsXG4gICAgICB2aWN0b3J5OiBmYWxzZSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfTtcbiAgfSxcbiAgc2V0IHN0YXRlKF92KSB7XG4gICAgLy8gTGl2ZSBnZXR0ZXIgcmVhZHMgZnJvbSBWYXVsdFNjZW5lIGRpcmVjdGx5XG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICBjb25zdCBzYyA9IGdldFZhdWx0U2NlbmUoKTtcbiAgICBpZiAoIXNjKSByZXR1cm47XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgc2Muc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgY29uc3Qgc2MgPSBnZXRWYXVsdFNjZW5lKCk7XG4gICAgc2M/LnNjZW5lLnBhdXNlKCk7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBjb25zdCBzYyA9IGdldFZhdWx0U2NlbmUoKTtcbiAgICBzYz8uc2NlbmUucmVzdW1lKCk7XG4gIH0sXG4gIHN0YXJ0R2FtZSgpIHtcbiAgICBnZXRWYXVsdFNjZW5lKCk/LnN0YXJ0R2FtZSgpO1xuICB9LFxuICBzZXRBYnVuZGFuY2VzKHZhbHVlczogbnVtYmVyW10pIHtcbiAgICBnZXRWYXVsdFNjZW5lKCk/LnNldEFidW5kYW5jZXNEaXJlY3QodmFsdWVzKTtcbiAgfSxcbiAgY2FsaWJyYXRlKCkge1xuICAgIGdldFZhdWx0U2NlbmUoKT8uYXR0ZW1wdENhbGlicmF0ZSgpO1xuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxucGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59KTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzYwLCB3aWR0aCAqIDAuNjUpO1xuICAgIGNvbnN0IGJhckggPSAxNDtcbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0ICogMC41O1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5LCBiYXJXICsgOCwgYmFySCArIDgsIDB4MGIyNTJkKS5zZXRTdHJva2VTdHlsZSgyLCAweGM4OWE0Yik7XG4gICAgY29uc3QgZmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCAtIGJhclcgLyAyLCBjeSwgMiwgYmFySCwgMHgzYmYwZmYpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDI4LCAnQ0FMSUJSQVRJTkcgU1BFQ1RST01FVEVSLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNkOGY2ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAocDogbnVtYmVyKSA9PiB7XG4gICAgICBmaWxsLndpZHRoID0gTWF0aC5tYXgoMiwgYmFyVyAqIHApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJnLmRlc3Ryb3koKTtcbiAgICAgIGZpbGwuZGVzdHJveSgpO1xuICAgICAgbGFiZWwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gVmlzdWFsIGFzc2V0c1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmF1bHRfbGFiX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy92YXVsdF9sYWJfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2YXVsdF9kb29yJywgJ2Fzc2V0cy9zcHJpdGVzL3ZhdWx0X2Rvb3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyYWRpb2NoZW1pc3QnLCAnYXNzZXRzL3Nwcml0ZXMvcmFkaW9jaGVtaXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2NhbGVfYmFzZScsICdhc3NldHMvc3ByaXRlcy9zY2FsZV9iYXNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlhbF9jeWFuJywgJ2Fzc2V0cy9zcHJpdGVzL3ZpYWxfY3lhbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpYWxfYW1iZXInLCAnYXNzZXRzL3Nwcml0ZXMvdmlhbF9hbWJlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpYWxfbWFnZW50YScsICdhc3NldHMvc3ByaXRlcy92aWFsX21hZ2VudGEucG5nJyk7XG5cbiAgICAvLyBBdWRpbyBhc3NldHNcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3ZhdWx0X2JnbScsICdhc3NldHMvYXVkaW8vdmF1bHRfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnZGlhbF90aWNrJywgJ2Fzc2V0cy9hdWRpby9kaWFsX3RpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdidWJibGVfcG9wJywgJ2Fzc2V0cy9hdWRpby9idWJibGVfcG9wLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc3RlYW1fdmVudCcsICdhc3NldHMvYXVkaW8vc3RlYW1fdmVudC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3ZhdWx0X3VubG9jaycsICdhc3NldHMvYXVkaW8vdmF1bHRfdW5sb2NrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygndWlfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBsYXVuY2ggPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdWYXVsdFNjZW5lJyk7XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSkudGhlbihsYXVuY2gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBsYXVuY2goKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBWQVVMVF9MRVZFTFMsXG4gIGNvbXB1dGVBdmVyYWdlQXRvbWljTWFzcyxcbiAgcmViYWxhbmNlQWJ1bmRhbmNlcyxcbn0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgaXNDb2Fyc2VQb2ludGVyLCBsb2FkSGlnaFNjb3JlLCBzYXZlSGlnaFNjb3JlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZVNjcmVlbiwgR2FtZVN0YXRlU25hcHNob3QsIFZhdWx0TGV2ZWwgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTbGlkZXJSb3dVSSB7XG4gIGluZGV4OiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgZG90OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRyYWNrQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHRyYWNrRmlsbDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAga25vYjogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAga25vYklubmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwY3RUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbWludXNCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHBsdXNCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICB0cmFja1g6IG51bWJlcjtcbiAgdHJhY2tXOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1BhcnRpY2xlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzdGFydFNjYWxlOiBudW1iZXI7XG4gIGVuZFNjYWxlOiBudW1iZXI7XG4gIGFscGhhU3RhcnQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFZhdWx0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBhYnVuZGFuY2VzOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBsZXZlbE1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSB2aWN0b3J5ID0gZmFsc2U7XG5cbiAgLy8gVGltZXJzICYgcGh5c2ljc1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGJlYW1BbmdsZSA9IDA7XG4gIHByaXZhdGUgYmVhbVZlbG9jaXR5ID0gMDtcbiAgcHJpdmF0ZSBsb2NrUmVtYWluaW5nID0gMDtcbiAgcHJpdmF0ZSB1bmxvY2tpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgYWN0aXZlU2xpZGVySW5kZXggPSAwO1xuICBwcml2YXRlIGRyYWdnaW5nU2xpZGVySW5kZXggPSAtMTtcbiAgcHJpdmF0ZSBidWJibGVTcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdGVhbVNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgLy8gQXVkaW9cbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcblxuICAvLyBCYWNrZ3JvdW5kICYgSGVybyBTdGFnZSBPYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZ1ZpZ25ldHRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSByYWRpb2NoZW1pc3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmlzb3JHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcblxuICAvLyBQZXJpb2RpYyBWYXVsdCBEb29yXG4gIHByaXZhdGUgZG9vckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZG9vclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkb29yUmluZ0dsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGRvb3JBdG9taWNOdW1UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZG9vclN5bWJvbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkb29yTmFtZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkb29yVGFyZ2V0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRvb3JUb2xUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZG9vckZsYXNoT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG5cbiAgLy8gQnJhc3MgQmFsYW5jZSBTY2FsZVxuICBwcml2YXRlIHNjYWxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzY2FsZUJhc2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2NhbGVOZWVkbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNjYWxlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVmdFBhbkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVmdFdlaWdodFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByaWdodFBhbkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdmlhbFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgdmlhbEdsb3dzOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjW10gPSBbXTtcbiAgcHJpdmF0ZSB2aWFsTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgcGl2b3RMb2NhbFkgPSAtMTE1O1xuICBwcml2YXRlIGJlYW1IYWxmU3BhbiA9IDEzNTtcblxuICAvLyBUb3AgSFVEXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgaHVkVmF1bHRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkRWxlbWVudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEJvdHRvbSBDb250cm9sIENvbnNvbGVcbiAgcHJpdmF0ZSBjb25zb2xlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjb25zb2xlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGNvbnNvbGVUcmltITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzbGlkZXJSb3dzOiBTbGlkZXJSb3dVSVtdID0gW107XG4gIHByaXZhdGUgcmVhZG91dEJveCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcmVhZG91dEN1cnJlbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmVhZG91dFRhcmdldFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZWFkb3V0RGVsdGFUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmVhZG91dFN0YXR1c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjYWxpYnJhdGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNhbGlicmF0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBjYWxpYnJhdGVCdG5GaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBjYWxpYnJhdGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gU3RlYW0gTG9jayBCYW5uZXIgJiBVbmxvY2sgQmFubmVyXG4gIHByaXZhdGUgbG9ja0Jhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbG9ja0Jhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBsb2NrQmFubmVyVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsb2NrQmFubmVySGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxvY2tQcm9ncmVzc0JhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgcHJpdmF0ZSB1bmxvY2tCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHVubG9ja0Jhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB1bmxvY2tCYW5uZXJUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHVubG9ja0Jhbm5lclN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRpdGxlICYgVmljdG9yeSBPdmVybGF5c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVEaW0hOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRpdGxlQ2FyZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgdGl0bGVIZWFkZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlRGVzYyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlSGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJ0QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICBwcml2YXRlIHZpY3RvcnlPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB2aWN0b3J5RGltITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB2aWN0b3J5Q2FyZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgdmljdG9yeVRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdmljdG9yeVN0YXRzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmVwbGF5QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBQYXJ0aWNsZXNcbiAgcHJpdmF0ZSBwYXJ0aWNsZUxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIENhY2hlZCBsYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSBsYXlvdXRXID0gMTI4MDtcbiAgcHJpdmF0ZSBsYXlvdXRIID0gNzIwO1xuICBwcml2YXRlIGNvbnNvbGVUb3AgPSA1MDA7XG4gIHByaXZhdGUgY29uc29sZUggPSAyMTI7XG4gIHByaXZhdGUgc3RhZ2VTY2FsZSA9IDE7XG5cbiAgLy8gS2V5Ym9hcmQgYmluZGluZ3NcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdWYXVsdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuYWJ1bmRhbmNlcyA9IFsuLi5WQVVMVF9MRVZFTFNbMF0uaW5pdGlhbEFidW5kYW5jZXNdO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIHRoaXMubGV2ZWxNaXN0YWtlcyA9IDA7XG4gICAgdGhpcy52aWN0b3J5ID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmJlYW1BbmdsZSA9IDA7XG4gICAgdGhpcy5iZWFtVmVsb2NpdHkgPSAwO1xuICAgIHRoaXMubG9ja1JlbWFpbmluZyA9IDA7XG4gICAgdGhpcy51bmxvY2tpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnVubG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLmFjdGl2ZVNsaWRlckluZGV4ID0gMDtcbiAgICB0aGlzLmRyYWdnaW5nU2xpZGVySW5kZXggPSAtMTtcbiAgICB0aGlzLmJ1YmJsZVNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMuc3RlYW1TcGF3blRpbWVyID0gMDtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuc2xpZGVyUm93cyA9IFtdO1xuICAgIHRoaXMudmlhbFNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnZpYWxHbG93cyA9IFtdO1xuICAgIHRoaXMudmlhbExhYmVscyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcih0aGlzKTtcbiAgICB0aGlzLmNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTtcblxuICAgIC8vIEh5ZHJhdGUgYmVzdCBzY29yZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBsb2FkSGlnaFNjb3JlKCkudGhlbigodmFsKSA9PiB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCB2YWwpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1aWxkQmFja2dyb3VuZCgpO1xuICAgIHRoaXMuYnVpbGRIZXJvU3RhZ2UoKTtcbiAgICB0aGlzLmJ1aWxkUGFydGljbGVzTGF5ZXIoKTtcbiAgICB0aGlzLmJ1aWxkVG9wSHVkKCk7XG4gICAgdGhpcy5idWlsZENvbnNvbGUoKTtcbiAgICB0aGlzLmJ1aWxkQmFubmVycygpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkVmljdG9yeU92ZXJsYXkoKTtcblxuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5hdWRpby5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwYXJ0aWNsZV9idWJibGUnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3BhcnRpY2xlX2J1YmJsZScsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTEsIDExLCAyLCAxNiwgMTYsIDE0KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC45NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjU1LDI1NSwyNTUsMC41NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygxNiwgMTYsIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncGFydGljbGVfc3RlYW0nKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3BhcnRpY2xlX3N0ZWFtJywgNjQsIDY0KTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgzMiwgMzIsIDYsIDMyLCAzMiwgMzApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMzIsMjQ4LDI1MiwwLjg4KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCAncmdiYSgxODAsMjI0LDIzMiwwLjQ1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNDAsMTkwLDIwMCwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDMyLCAzMiwgMzAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndmF1bHRfbGFiX2JnJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5iZ1ZpZ25ldHRlID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDA0MTMxOCwgMC4yNCkuc2V0T3JpZ2luKDAuNSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSGVyb1N0YWdlKCk6IHZvaWQge1xuICAgIC8vIEZvcmVuc2ljIFJhZGlvY2hlbWlzdCBvbiB0aGUgbGVmdCBmbGFua1xuICAgIHRoaXMucmFkaW9jaGVtaXN0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JhZGlvY2hlbWlzdCcpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIHRoaXMudmlzb3JHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMTAsIDB4M2JmMGZmLCAwLjM1KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuXG4gICAgLy8gUGVyaW9kaWMgVmF1bHQgRG9vclxuICAgIHRoaXMuZG9vckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmRvb3JSaW5nR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDEyOCwgMHgzYmYwZmYsIDAuMTQpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgdGhpcy5kb29yU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZhdWx0X2Rvb3InKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGRvb3JDZW50ZXJCYWNraW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgNzQsIDB4MDYxOTIwLCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHgzYmYwZmYsIDAuODUpO1xuXG4gICAgdGhpcy5kb29yQXRvbWljTnVtVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDgsICc2Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyM4ZGU5ZjUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZG9vclN5bWJvbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE0LCAnQycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTQxYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmRvb3JOYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAyMCwgJ0NBUkJPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjJjOTdkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmRvb3JUYXJnZXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDQxLCAnMTIuMDExJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyMzYmYwZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZG9vclRvbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNTgsICdcdTAwQjEwLjAzMCBhbXUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzlhZDZkZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5kb29yRmxhc2hPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMTMwLCAweDUyZmZiZSwgMClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIHRoaXMuZG9vckNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5kb29yUmluZ0dsb3csXG4gICAgICB0aGlzLmRvb3JTcHJpdGUsXG4gICAgICBkb29yQ2VudGVyQmFja2luZyxcbiAgICAgIHRoaXMuZG9vckF0b21pY051bVRleHQsXG4gICAgICB0aGlzLmRvb3JTeW1ib2xUZXh0LFxuICAgICAgdGhpcy5kb29yTmFtZVRleHQsXG4gICAgICB0aGlzLmRvb3JUYXJnZXRUZXh0LFxuICAgICAgdGhpcy5kb29yVG9sVGV4dCxcbiAgICAgIHRoaXMuZG9vckZsYXNoT3ZlcmxheSxcbiAgICBdKTtcblxuICAgIC8vIEJyYXNzIEJhbGFuY2UgU2NhbGVcbiAgICB0aGlzLnNjYWxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc2NhbGVCYXNlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NjYWxlX2Jhc2UnKS5zZXRPcmlnaW4oMC41LCAxKTtcblxuICAgIC8vIEZ1bGNydW0gaW5kaWNhdG9yIG5lZWRsZSBpbnNpZGUgdGhlIGRpYWxcbiAgICB0aGlzLnNjYWxlTmVlZGxlID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIC0xOCwgNCwgMzQsIDB4M2JmMGZmKS5zZXRPcmlnaW4oMC41LCAxKTtcblxuICAgIC8vIER5bmFtaWMgYmVhbSwgY2hhaW5zLCBhbmQgcGFuIHBsYXRlcyBkcmF3biBlYWNoIGZyYW1lXG4gICAgdGhpcy5zY2FsZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIExlZnQgcGFuOiBSZWZlcmVuY2UgVGFyZ2V0IFdlaWdodFxuICAgIHRoaXMubGVmdFBhbkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigtdGhpcy5iZWFtSGFsZlNwYW4sIC03MCk7XG4gICAgY29uc3Qgd2VpZ2h0UGxhdGUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAtMjQsIDk2LCA0NCwgMHgzYTJiMTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGU1Yjg2OSk7XG4gICAgY29uc3Qgd2VpZ2h0Q2FwID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgLTQ5LCA0NCwgMTAsIDB4Yzg5YTRiKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmZmUwOWMpO1xuICAgIGNvbnN0IHdlaWdodExibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMzQsICdUQVJHRVQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyYzk3ZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubGVmdFdlaWdodFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE2LCAnMTIuMDExJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmxlZnRQYW5Db250YWluZXIuYWRkKFt3ZWlnaHRDYXAsIHdlaWdodFBsYXRlLCB3ZWlnaHRMYmwsIHRoaXMubGVmdFdlaWdodFRleHRdKTtcblxuICAgIC8vIFJpZ2h0IHBhbjogSXNvdG9wZSBWaWFscyBjcmFkbGVcbiAgICB0aGlzLnJpZ2h0UGFuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMuYmVhbUhhbGZTcGFuLCAtNzApO1xuXG4gICAgdGhpcy5zY2FsZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zY2FsZUJhc2UsXG4gICAgICB0aGlzLnNjYWxlTmVlZGxlLFxuICAgICAgdGhpcy5zY2FsZUdyYXBoaWNzLFxuICAgICAgdGhpcy5sZWZ0UGFuQ29udGFpbmVyLFxuICAgICAgdGhpcy5yaWdodFBhbkNvbnRhaW5lcixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQYXJ0aWNsZXNMYXllcigpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDQ2LCAweDA1MTUxYiwgMC44NilcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MmM2ZDdhLCAwLjcpO1xuXG4gICAgdGhpcy5odWRWYXVsdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoODAsIDIzLCAnVkFVTFQgMSAvIDYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyYzk3ZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5odWRFbGVtZW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCg2NDAsIDIzLCAnQ0FSQk9OIChDKSBcdTIwMjIgVEFSR0VUIDEyLjAxMSBhbXUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q4ZjZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMTgwLCAyMywgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnIzUyZmZiZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgLy8gTXV0ZSB0b2dnbGUgYnV0dG9uICg0NHgzNiBoaXQgYXJlYSlcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMTI0MCwgMjMpO1xuICAgIGNvbnN0IG11dGVCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ0LCAzMiwgMHgwZDJkMzcpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGM4OWE0Yik7XG4gICAgdGhpcy5tdXRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmMmM5N2QnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkKFttdXRlQmcsIHRoaXMubXV0ZVRleHRdKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0U2l6ZSg0NCwgMzYpO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVUZXh0LnNldFRleHQobXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICAgIHRoaXMubXV0ZVRleHQuc2V0Q29sb3IobXV0ZWQgPyAnI2ZmN2I3YicgOiAnI2YyYzk3ZCcpO1xuICAgICAgaWYgKCFtdXRlZCkgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkQmcsXG4gICAgICB0aGlzLmh1ZFZhdWx0VGV4dCxcbiAgICAgIHRoaXMuaHVkRWxlbWVudFRleHQsXG4gICAgICB0aGlzLmh1ZFNjb3JlVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb25zb2xlKCk6IHZvaWQge1xuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMuY29uc29sZUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTIwMCwgMjAwLCAweDA3MWEyMSwgMC45NClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGI4OGI0Myk7XG5cbiAgICB0aGlzLmNvbnNvbGVUcmltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTIwMCwgNSwgMHhjODlhNGIsIDAuODUpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgLy8gUmlnaHQtc2lkZSBTcGVjdHJvbWV0ZXIgUmVhZG91dCAmIENhbGlicmF0ZSBCdXR0b25cbiAgICB0aGlzLnJlYWRvdXRCb3ggPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAzMjAsIDEwMCwgMHgwNDExMTYsIDAuOTYpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDJjN2Q4ZCk7XG5cbiAgICB0aGlzLnJlYWRvdXRDdXJyZW50VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ01JWDogMTIuNTAyIGFtdScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICB9KTtcblxuICAgIHRoaXMucmVhZG91dFRhcmdldFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdUR1Q6IDEyLjAxMSBhbXUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnIzlhZDZkZicsXG4gICAgfSk7XG5cbiAgICB0aGlzLnJlYWRvdXREZWx0YVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTAzOTQgKzAuNDkxIGFtdScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZmZiODNiJyxcbiAgICB9KTtcblxuICAgIHRoaXMucmVhZG91dFN0YXR1c1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBREpVU1QgTUlYVFVSRScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjOWFkNmRmJyxcbiAgICB9KTtcblxuICAgIC8vIENhbGlicmF0ZSBidXR0b25cbiAgICB0aGlzLmNhbGlicmF0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmNhbGlicmF0ZUJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMzAwLCA1MCwgMHgxMzQyNGQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGU1Yjg2OSk7XG4gICAgdGhpcy5jYWxpYnJhdGVCdG5GaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoLTE1MCwgMCwgMCwgNDYsIDB4YjgyZTJlLCAwLjU1KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuY2FsaWJyYXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0FMSUJSQVRFIFZBVUxUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuY2FsaWJyYXRlQnRuLmFkZChbXG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0bkJnLFxuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5GaWxsLFxuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5UZXh0LFxuICAgIF0pO1xuICAgIHRoaXMuY2FsaWJyYXRlQnRuLnNldFNpemUoMzAwLCA1MCk7XG4gICAgdGhpcy5jYWxpYnJhdGVCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuY2FsaWJyYXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXR0ZW1wdENhbGlicmF0ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuY2FsaWJyYXRlQnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmxvY2tSZW1haW5pbmcgPD0gMCAmJiAhdGhpcy51bmxvY2tpbmcpIHtcbiAgICAgICAgdGhpcy5jYWxpYnJhdGVCdG5CZy5zZXRTY2FsZSgxLjAyKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmNhbGlicmF0ZUJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsaWJyYXRlQnRuQmcuc2V0U2NhbGUoMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuY29uc29sZUJnLFxuICAgICAgdGhpcy5jb25zb2xlVHJpbSxcbiAgICAgIHRoaXMucmVhZG91dEJveCxcbiAgICAgIHRoaXMucmVhZG91dEN1cnJlbnRUZXh0LFxuICAgICAgdGhpcy5yZWFkb3V0VGFyZ2V0VGV4dCxcbiAgICAgIHRoaXMucmVhZG91dERlbHRhVGV4dCxcbiAgICAgIHRoaXMucmVhZG91dFN0YXR1c1RleHQsXG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0bixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYW5uZXJzKCk6IHZvaWQge1xuICAgIC8vIFN0ZWFtIExvY2sgQmFubmVyIChzaG93biBkdXJpbmcgMy1zZWNvbmQgbWlzdGFrZSBsb2Nrb3V0KVxuICAgIHRoaXMubG9ja0Jhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxvY2tCYW5uZXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ2MCwgNjgsIDB4M2IxMDE0LCAwLjk0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhmZjVhNWEpO1xuICAgIHRoaXMubG9ja0Jhbm5lclRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNCwgJ1NURUFNIE9WRVJQUkVTU1VSRSBcdTIwMTQgRElBTFMgTE9DS0VEIDMuMHMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDFkMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubG9ja0Jhbm5lckhpbnQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTAsICdNSVhUVVJFIFRPTyBIRUFWWSBcdTIwMTQgSU5DUkVBU0UgTElHSFRFUiBJU09UT1BFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmI4NzAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmxvY2tQcm9ncmVzc0JhciA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKC0yMTAsIDI3LCA0MjAsIDUsIDB4ZmY1YTVhKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMubG9ja0Jhbm5lci5hZGQoW1xuICAgICAgdGhpcy5sb2NrQmFubmVyQmcsXG4gICAgICB0aGlzLmxvY2tCYW5uZXJUaXRsZSxcbiAgICAgIHRoaXMubG9ja0Jhbm5lckhpbnQsXG4gICAgICB0aGlzLmxvY2tQcm9ncmVzc0JhcixcbiAgICBdKTtcblxuICAgIC8vIFVubG9jayBDZWxlYnJhdG9yeSBCYW5uZXJcbiAgICB0aGlzLnVubG9ja0Jhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnVubG9ja0Jhbm5lckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDIwLCA3NCwgMHgwNzJiMjgsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDUyZmZiZSk7XG4gICAgdGhpcy51bmxvY2tCYW5uZXJUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTMsICdWQVVMVCBDQUxJQlJBVEVEIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgY29sb3I6ICcjNTJmZmJlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51bmxvY2tCYW5uZXJTdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTYsICcrMTAwMCBQVFMgXHUyMDIyIFVOTE9DS0lORyBORVhUIENIQU1CRVIuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q4ZjZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudW5sb2NrQmFubmVyLmFkZChbXG4gICAgICB0aGlzLnVubG9ja0Jhbm5lckJnLFxuICAgICAgdGhpcy51bmxvY2tCYW5uZXJUaXRsZSxcbiAgICAgIHRoaXMudW5sb2NrQmFubmVyU3ViLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMudGl0bGVEaW0gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MDMxMDE1LCAwLjYyKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICB0aGlzLnRpdGxlQ2FyZCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDU2MCwgMjg2LCAweDA3MWQyNSwgMC45NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGQ4YTg1NSk7XG5cbiAgICB0aGlzLnRpdGxlSGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC04OCwgJ0lTT1RPUEUgVkFVTFQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDRweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZTNiMCcsXG4gICAgICAgIHN0cm9rZTogJyMwNDEyMTcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZVN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDIsICdNQVNTIFNQRUNUUk9NRVRFUiBDQUxJQlJBVElPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjM2JmMGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlRGVzYyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgNixcbiAgICAgICAgJ01peCBuYXR1cmFsIGlzb3RvcGUgYWJ1bmRhbmNlcyB0byBtYXRjaCB0aGUgZXhhY3RcXG5hdmVyYWdlIGF0b21pYyBtYXNzIHByaW50ZWQgb24gZWFjaCBwZXJpb2RpYyB2YXVsdCBkb29yLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDhmNmZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDUsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGNvYXJzZSA9IGlzQ29hcnNlUG9pbnRlcigpO1xuICAgIHRoaXMudGl0bGVIaW50ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAxMTIsXG4gICAgICAgIGNvYXJzZVxuICAgICAgICAgID8gJ0RyYWcgYWJ1bmRhbmNlIHNsaWRlcnMgXHUyMDIyIFRhcCBDQUxJQlJBVEUgVkFVTFQnXG4gICAgICAgICAgOiAnRHJhZyBzbGlkZXJzIG9yIHVzZSBBcnJvdyBLZXlzIFx1MjAyMiBQcmVzcyBFTlRFUiB0byBDYWxpYnJhdGUnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzk1YzdkMScsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgNjgpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMjYwLCA1MiwgMHgxMTRjNTkpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDUyZmZiZSk7XG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPUEVOIFZBVUxUIExBQicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGQoW2J0bkJnLCBidG5UeHRdKTtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldFNpemUoMjYwLCA1Mik7XG4gICAgdGhpcy5zdGFydEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCB0cmlnZ2VyU3RhcnQgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHJldHVybjtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfTtcbiAgICB0aGlzLnN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsIHRyaWdnZXJTdGFydCk7XG4gICAgdGhpcy50aXRsZURpbS5vbigncG9pbnRlcmRvd24nLCB0cmlnZ2VyU3RhcnQpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtcbiAgICAgIHRoaXMudGl0bGVEaW0sXG4gICAgICB0aGlzLnRpdGxlQ2FyZCxcbiAgICAgIHRoaXMudGl0bGVIZWFkZXIsXG4gICAgICB0aGlzLnRpdGxlU3ViLFxuICAgICAgdGhpcy50aXRsZURlc2MsXG4gICAgICB0aGlzLnN0YXJ0QnRuLFxuICAgICAgdGhpcy50aXRsZUhpbnQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVmljdG9yeU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudmljdG9yeURpbSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwMzEwMTUsIDAuNzIpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcblxuICAgIHRoaXMudmljdG9yeUNhcmQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1NDAsIDI5MCwgMHgwNzFkMjUsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHg1MmZmYmUpO1xuXG4gICAgdGhpcy52aWN0b3J5VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTg2LCAnQUxMIFZBVUxUUyBDQUxJQlJBVEVEIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgICAgY29sb3I6ICcjNTJmZmJlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTIxNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnZpY3RvcnlTdGF0cyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZTZmOWZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnJlcGxheUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCA5Mik7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyNDAsIDUwLCAweDExNGM1OSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZjJjOTdkKTtcbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NBTElCUkFURSBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yZXBsYXlCdG4uYWRkKFtidG5CZywgYnRuVHh0XSk7XG4gICAgdGhpcy5yZXBsYXlCdG4uc2V0U2l6ZSgyNDAsIDUwKTtcbiAgICB0aGlzLnJlcGxheUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCByZXN0YXJ0ID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnZ2FtZW92ZXInKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH07XG4gICAgdGhpcy5yZXBsYXlCdG4ub24oJ3BvaW50ZXJkb3duJywgcmVzdGFydCk7XG5cbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmFkZChbXG4gICAgICB0aGlzLnZpY3RvcnlEaW0sXG4gICAgICB0aGlzLnZpY3RvcnlDYXJkLFxuICAgICAgdGhpcy52aWN0b3J5VGl0bGUsXG4gICAgICB0aGlzLnZpY3RvcnlTdGF0cyxcbiAgICAgIHRoaXMucmVwbGF5QnRuLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ1NsaWRlckluZGV4ID49IDAgJiYgcG9pbnRlci5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy51cGRhdGVTbGlkZXJGcm9tUG9pbnRlcih0aGlzLmRyYWdnaW5nU2xpZGVySW5kZXgsIHBvaW50ZXIueCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nU2xpZGVySW5kZXggPSAtMTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoa2IpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IGtiLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5oYW5kbGVBY3Rpb25LZXkoKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuaGFuZGxlQWN0aW9uS2V5KCkpO1xuICAgICAga2Iub24oJ2tleWRvd24tVVAnLCAoKSA9PiB0aGlzLmN5Y2xlQWN0aXZlU2xpZGVyKC0xKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1ET1dOJywgKCkgPT4gdGhpcy5jeWNsZUFjdGl2ZVNsaWRlcigxKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1XJywgKCkgPT4gdGhpcy5jeWNsZUFjdGl2ZVNsaWRlcigtMSkpO1xuICAgICAga2Iub24oJ2tleWRvd24tUycsICgpID0+IHRoaXMuY3ljbGVBY3RpdmVTbGlkZXIoMSkpO1xuICAgICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5tdXRlVGV4dC5zZXRUZXh0KG11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgICAgIHRoaXMubXV0ZVRleHQuc2V0Q29sb3IobXV0ZWQgPyAnI2ZmN2I3YicgOiAnI2YyYzk3ZCcpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVBY3Rpb25LZXkoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLnVubG9ja2luZykge1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRMZXZlbCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdHRlbXB0Q2FsaWJyYXRlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZUFjdGl2ZVNsaWRlcihkaXI6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubG9ja1JlbWFpbmluZyA+IDAgfHwgdGhpcy51bmxvY2tpbmcpIHJldHVybjtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCkuaXNvdG9wZXMubGVuZ3RoO1xuICAgIHRoaXMuYWN0aXZlU2xpZGVySW5kZXggPSAodGhpcy5hY3RpdmVTbGlkZXJJbmRleCArIGRpciArIGNvdW50KSAlIGNvdW50O1xuICAgIHRoaXMuYXVkaW8ucGxheURpYWxUaWNrKCk7XG4gICAgdGhpcy5yZWZyZXNoU2xpZGVyVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIHRoaXMudmljdG9yeSA9IGZhbHNlO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgdHJ1ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRMZXZlbCgpOiBWYXVsdExldmVsIHtcbiAgICByZXR1cm4gVkFVTFRfTEVWRUxTW01hdGgubWluKHRoaXMubGV2ZWxJbmRleCwgVkFVTFRfTEVWRUxTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIHJlc2V0QW5nbGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBpbmRleDtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5hYnVuZGFuY2VzID0gWy4uLmxldmVsLmluaXRpYWxBYnVuZGFuY2VzXTtcbiAgICB0aGlzLmxldmVsTWlzdGFrZXMgPSAwO1xuICAgIHRoaXMubG9ja1JlbWFpbmluZyA9IDA7XG4gICAgdGhpcy51bmxvY2tpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnVubG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLmFjdGl2ZVNsaWRlckluZGV4ID0gMDtcbiAgICB0aGlzLmRyYWdnaW5nU2xpZGVySW5kZXggPSAtMTtcbiAgICB0aGlzLmxvY2tCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy51bmxvY2tCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5kb29yU3ByaXRlLnNldEFuZ2xlKDApO1xuICAgIHRoaXMuZG9vckZsYXNoT3ZlcmxheS5zZXRBbHBoYSgwKTtcblxuICAgIGlmIChyZXNldEFuZ2xlKSB7XG4gICAgICB0aGlzLmJlYW1BbmdsZSA9IDA7XG4gICAgICB0aGlzLmJlYW1WZWxvY2l0eSA9IDA7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFZhdWx0IERvb3IgcGVyaW9kaWMgdGlsZVxuICAgIHRoaXMuZG9vckF0b21pY051bVRleHQuc2V0VGV4dChTdHJpbmcobGV2ZWwuYXRvbWljTnVtYmVyKSk7XG4gICAgdGhpcy5kb29yU3ltYm9sVGV4dC5zZXRUZXh0KGxldmVsLnN5bWJvbCk7XG4gICAgdGhpcy5kb29yTmFtZVRleHQuc2V0VGV4dChsZXZlbC5uYW1lLnRvVXBwZXJDYXNlKCkpO1xuICAgIHRoaXMuZG9vclRhcmdldFRleHQuc2V0VGV4dChsZXZlbC50YXJnZXRNYXNzLnRvRml4ZWQoMykpO1xuICAgIHRoaXMuZG9vclRvbFRleHQuc2V0VGV4dChgXHUwMEIxJHtsZXZlbC50b2xlcmFuY2UudG9GaXhlZCgzKX0gYW11YCk7XG4gICAgdGhpcy5sZWZ0V2VpZ2h0VGV4dC5zZXRUZXh0KGxldmVsLnRhcmdldE1hc3MudG9GaXhlZCgzKSk7XG5cbiAgICB0aGlzLnJlYnVpbGRWaWFscyhsZXZlbCk7XG4gICAgdGhpcy5yZWJ1aWxkU2xpZGVycyhsZXZlbCk7XG4gICAgdGhpcy5sYXlvdXRDb25zb2xlKHRoaXMubGF5b3V0VywgdGhpcy5sYXlvdXRIKTtcbiAgICB0aGlzLnJlZnJlc2hBbGxSZWFkb3V0cygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVmlhbHMobGV2ZWw6IFZhdWx0TGV2ZWwpOiB2b2lkIHtcbiAgICB0aGlzLnJpZ2h0UGFuQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnZpYWxTcHJpdGVzID0gW107XG4gICAgdGhpcy52aWFsR2xvd3MgPSBbXTtcbiAgICB0aGlzLnZpYWxMYWJlbHMgPSBbXTtcblxuICAgIGNvbnN0IGNvdW50ID0gbGV2ZWwuaXNvdG9wZXMubGVuZ3RoO1xuICAgIGNvbnN0IHNwYWNpbmcgPSBjb3VudCA9PT0gMiA/IDU2IDogNDI7XG4gICAgY29uc3Qgc3RhcnRYID0gLSgoY291bnQgLSAxKSAqIHNwYWNpbmcpIC8gMjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgaXNvID0gbGV2ZWwuaXNvdG9wZXNbaV07XG4gICAgICBjb25zdCB2eCA9IHN0YXJ0WCArIGkgKiBzcGFjaW5nO1xuXG4gICAgICBjb25zdCBnbG93ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSh2eCwgLTQ0LCAyOCwgaXNvLmFjY2VudEhleCwgMC4yMilcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UodngsIC00LCBpc28udmlhbFRleHR1cmUpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUoMC4yNCk7XG5cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHZ4LCAxMCwgYCR7bGV2ZWwuc3ltYm9sfS0ke2lzby5tYXNzTnVtYmVyfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6IGlzby5hY2NlbnRDc3MsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MTIxNycsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICAgIHRoaXMucmlnaHRQYW5Db250YWluZXIuYWRkKFtnbG93LCBzcHJpdGUsIGxibF0pO1xuICAgICAgdGhpcy52aWFsR2xvd3MucHVzaChnbG93KTtcbiAgICAgIHRoaXMudmlhbFNwcml0ZXMucHVzaChzcHJpdGUpO1xuICAgICAgdGhpcy52aWFsTGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRTbGlkZXJzKGxldmVsOiBWYXVsdExldmVsKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByb3cgb2YgdGhpcy5zbGlkZXJSb3dzKSB7XG4gICAgICByb3cuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMuc2xpZGVyUm93cyA9IFtdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZXZlbC5pc290b3Blcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgaXNvID0gbGV2ZWwuaXNvdG9wZXNbaV07XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA2LCBpc28uYWNjZW50SGV4KTtcbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMTQsIDAsIGAke2lzby5sYWJlbH0gKCR7aXNvLmF0b21pY01hc3MudG9GaXhlZCgzKX0pYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlNGY4ZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHRyYWNrQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDIyMCwgMTIsIDB4MGUyYTMzKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgzYjZlN2EpO1xuXG4gICAgICBjb25zdCB0cmFja0ZpbGwgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDExMCwgMTAsIGlzby5hY2NlbnRIZXgsIDAuODUpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3Qga25vYiA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoMCwgMCwgMTMsIDB4ZDhhODU1KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGZmZjBjMik7XG4gICAgICBjb25zdCBrbm9iSW5uZXIgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNSwgaXNvLmFjY2VudEhleCk7XG5cbiAgICAgIGNvbnN0IHBjdFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnNTAuMCUnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiBpc28uYWNjZW50Q3NzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICAgIC8vIEZpbmUtdHVuZSAtIGFuZCArIGJ1dHRvbnNcbiAgICAgIGNvbnN0IG1pbnVzQnRuID0gdGhpcy5jcmVhdGVOdWRnZUJ1dHRvbignLScsICgpID0+IHRoaXMubnVkZ2VTbGlkZXIoaSwgLTAuNSkpO1xuICAgICAgY29uc3QgcGx1c0J0biA9IHRoaXMuY3JlYXRlTnVkZ2VCdXR0b24oJysnLCAoKSA9PiB0aGlzLm51ZGdlU2xpZGVyKGksIDAuNSkpO1xuXG4gICAgICAvLyBHZW5lcm91cyBpbnZpc2libGUgaGl0IHpvbmUgY292ZXJpbmcgdGhlIHNsaWRlciB0cmFjayAoNDRweCB0YWxsIGZvciB0b3VjaClcbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDI0MCwgNDQpLnNldE9yaWdpbigwLCAwLjUpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubG9ja1JlbWFpbmluZyA+IDAgfHwgdGhpcy51bmxvY2tpbmcpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmFjdGl2ZVNsaWRlckluZGV4ID0gaTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1NsaWRlckluZGV4ID0gaTtcbiAgICAgICAgdGhpcy51cGRhdGVTbGlkZXJGcm9tUG9pbnRlcihpLCBwb2ludGVyLngpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgICBkb3QsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICB0cmFja0JnLFxuICAgICAgICB0cmFja0ZpbGwsXG4gICAgICAgIGtub2IsXG4gICAgICAgIGtub2JJbm5lcixcbiAgICAgICAgbWludXNCdG4sXG4gICAgICAgIHBsdXNCdG4sXG4gICAgICAgIHBjdFRleHQsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICBdKTtcbiAgICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5hZGQoY29udGFpbmVyKTtcblxuICAgICAgdGhpcy5zbGlkZXJSb3dzLnB1c2goe1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBkb3QsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICB0cmFja0JnLFxuICAgICAgICB0cmFja0ZpbGwsXG4gICAgICAgIGtub2IsXG4gICAgICAgIGtub2JJbm5lcixcbiAgICAgICAgcGN0VGV4dCxcbiAgICAgICAgbWludXNCdG4sXG4gICAgICAgIHBsdXNCdG4sXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIHRyYWNrWDogMCxcbiAgICAgICAgdHJhY2tXOiAyMDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU51ZGdlQnV0dG9uKGxhYmVsOiBzdHJpbmcsIG9uUHJlc3M6ICgpID0+IHZvaWQpOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBidG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAzMCwgMzAsIDB4MGYzMjNkKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhjODlhNGIpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjZjJjOTdkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgYnRuLmFkZChbYmcsIHR4dF0pO1xuICAgIGJ0bi5zZXRTaXplKDM2LCAzNik7XG4gICAgYnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5sb2NrUmVtYWluaW5nID4gMCB8fCB0aGlzLnVubG9ja2luZykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgb25QcmVzcygpO1xuICAgIH0pO1xuICAgIHJldHVybiBidG47XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNsaWRlckZyb21Qb2ludGVyKGluZGV4OiBudW1iZXIsIHBvaW50ZXJYOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByb3cgPSB0aGlzLnNsaWRlclJvd3NbaW5kZXhdO1xuICAgIGlmICghcm93KSByZXR1cm47XG4gICAgY29uc3QgbG9jYWxYID0gcG9pbnRlclggLSB0aGlzLmNvbnNvbGVDb250YWluZXIueCAtIHJvdy5jb250YWluZXIueDtcbiAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKGxvY2FsWCAtIHJvdy50cmFja1gpIC8gTWF0aC5tYXgoMSwgcm93LnRyYWNrVyksIDAsIDEpO1xuICAgIGNvbnN0IG5ld1ZhbCA9IE1hdGgucm91bmQodCAqIDEwMDApIC8gMTA7IC8vIDAuMSUgc3RlcHNcbiAgICB0aGlzLmFwcGx5U2xpZGVyQ2hhbmdlKGluZGV4LCBuZXdWYWwpO1xuICB9XG5cbiAgcHJpdmF0ZSBudWRnZVNsaWRlcihpbmRleDogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVTbGlkZXJJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLmFidW5kYW5jZXNbaW5kZXhdID8/IDA7XG4gICAgdGhpcy5hcHBseVNsaWRlckNoYW5nZShpbmRleCwgY3VycmVudCArIGRlbHRhKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlTbGlkZXJDaGFuZ2UoaW5kZXg6IG51bWJlciwgbmV3VmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmFidW5kYW5jZXNbaW5kZXhdO1xuICAgIGNvbnN0IG5leHQgPSByZWJhbGFuY2VBYnVuZGFuY2VzKHRoaXMuYWJ1bmRhbmNlcywgaW5kZXgsIG5ld1ZhbHVlKTtcbiAgICBpZiAoTWF0aC5hYnMoKG5leHRbaW5kZXhdID8/IDApIC0gcHJldikgPCAwLjA1KSByZXR1cm47XG5cbiAgICB0aGlzLmFidW5kYW5jZXMgPSBuZXh0O1xuICAgIHRoaXMuYXVkaW8ucGxheURpYWxUaWNrKCk7XG4gICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI4KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCdWJibGUoKTtcbiAgICAgIHRoaXMuc3Bhd25WaWFsQnViYmxlKGluZGV4LCAxKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoQWxsUmVhZG91dHMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBYnVuZGFuY2VzRGlyZWN0KHZhbHVlczogbnVtYmVyW10pOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgaWYgKHZhbHVlcy5sZW5ndGggIT09IGxldmVsLmlzb3RvcGVzLmxlbmd0aCkgcmV0dXJuO1xuICAgIHRoaXMuYWJ1bmRhbmNlcyA9IHZhbHVlcy5tYXAoKHYpID0+IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCh2ICogMTApIC8gMTApKSk7XG4gICAgdGhpcy5yZWZyZXNoQWxsUmVhZG91dHMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRlbXB0Q2FsaWJyYXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubG9ja1JlbWFpbmluZyA+IDAgfHwgdGhpcy51bmxvY2tpbmcpIHJldHVybjtcblxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBhdmcgPSBjb21wdXRlQXZlcmFnZUF0b21pY01hc3MobGV2ZWwsIHRoaXMuYWJ1bmRhbmNlcyk7XG4gICAgY29uc3QgZGlmZiA9IGF2ZyAtIGxldmVsLnRhcmdldE1hc3M7XG5cbiAgICBpZiAoTWF0aC5hYnMoZGlmZikgPD0gbGV2ZWwudG9sZXJhbmNlKSB7XG4gICAgICB0aGlzLnRyaWdnZXJWYXVsdFVubG9jayhNYXRoLmFicyhkaWZmKSwgbGV2ZWwpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyaWdnZXJTdGVhbUxvY2tvdXQoZGlmZik7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVmF1bHRVbmxvY2soYWJzRXJyOiBudW1iZXIsIGxldmVsOiBWYXVsdExldmVsKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tpbmcgPSB0cnVlO1xuICAgIHRoaXMudW5sb2NrVGltZXIgPSAxLjc1O1xuICAgIHRoaXMuZHJhZ2dpbmdTbGlkZXJJbmRleCA9IC0xO1xuXG4gICAgY29uc3QgYWNjdXJhY3lCb251cyA9IE1hdGgucm91bmQoKDEgLSBhYnNFcnIgLyBNYXRoLm1heCgwLjAwMSwgbGV2ZWwudG9sZXJhbmNlKSkgKiA0MDApO1xuICAgIGNvbnN0IGNsZWFuQm9udXMgPSB0aGlzLmxldmVsTWlzdGFrZXMgPT09IDAgPyAyNTAgOiAwO1xuICAgIGNvbnN0IGdhaW5lZCA9IDEwMDAgKyBhY2N1cmFjeUJvbnVzICsgY2xlYW5Cb251cztcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBzYXZlSGlnaFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlWYXVsdFVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheUJ1YmJsZSh0cnVlKTtcblxuICAgIC8vIENoZW1pY2FsIG5lb24gbHVtaW5lc2NlbmNlIGJ1cnN0IGZyb20gYWxsIHZpYWxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZXZlbC5pc290b3Blcy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blZpYWxCdWJibGUoaSwgMTIsIHRydWUpO1xuICAgIH1cblxuICAgIC8vIEZsYXNoIHZhdWx0IGRvb3IgbmVvbiBlbWVyYWxkXG4gICAgdGhpcy5kb29yRmxhc2hPdmVybGF5LnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmRvb3JGbGFzaE92ZXJsYXksXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA5MDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZG9vclNwcml0ZSxcbiAgICAgIGFuZ2xlOiAxMjAsXG4gICAgICBkdXJhdGlvbjogMTIwMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy51bmxvY2tCYW5uZXJUaXRsZS5zZXRUZXh0KGAke2xldmVsLm5hbWUudG9VcHBlckNhc2UoKX0gVkFVTFQgVU5MT0NLRUQhYCk7XG4gICAgdGhpcy51bmxvY2tCYW5uZXJTdWIuc2V0VGV4dChcbiAgICAgIGArJHtnYWluZWR9IFBUUyBcdTIwMjIgJHt0aGlzLmxldmVsSW5kZXggKyAxIDwgVkFVTFRfTEVWRUxTLmxlbmd0aCA/ICdQUkVQQVJJTkcgTkVYVCBWQVVMVC4uLicgOiAnRklOQUwgQ0FMSUJSQVRJT04gQ09NUExFVEUhJ31gXG4gICAgKTtcbiAgICB0aGlzLnVubG9ja0Jhbm5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIHRoaXMucmVmcmVzaENhbGlicmF0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU3RlYW1Mb2Nrb3V0KGRpZmY6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubG9ja1JlbWFpbmluZyA9IDMuMDtcbiAgICB0aGlzLm1pc3Rha2VzICs9IDE7XG4gICAgdGhpcy5sZXZlbE1pc3Rha2VzICs9IDE7XG4gICAgdGhpcy5kcmFnZ2luZ1NsaWRlckluZGV4ID0gLTE7XG4gICAgdGhpcy5zdGVhbVNwYXduVGltZXIgPSAwO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U3RlYW1WZW50KCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOSk7XG5cbiAgICBjb25zdCBoaW50ID1cbiAgICAgIGRpZmYgPiAwXG4gICAgICAgID8gJ01JWFRVUkUgVE9PIEhFQVZZIFx1MjAxNCBJTkNSRUFTRSBMSUdIVEVSIElTT1RPUEUnXG4gICAgICAgIDogJ01JWFRVUkUgVE9PIExJR0hUIFx1MjAxNCBJTkNSRUFTRSBIRUFWSUVSIElTT1RPUEUnO1xuICAgIHRoaXMubG9ja0Jhbm5lckhpbnQuc2V0VGV4dChoaW50KTtcbiAgICB0aGlzLmxvY2tCYW5uZXIuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIC8vIEltbWVkaWF0ZSBidXJzdCBvZiBwcmVzc3VyaXplZCBzdGVhbSBjbG91ZHMgYWNyb3NzIHRoZSBsYWJcbiAgICB0aGlzLnNwYXduU3RlYW1CdXJzdCgxOCk7XG4gICAgdGhpcy5yZWZyZXNoQ2FsaWJyYXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2luZyA9IGZhbHNlO1xuICAgIHRoaXMudW5sb2NrQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPCBWQVVMVF9MRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxLCBmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMudmljdG9yeSA9IHRydWU7XG4gICAgICB0aGlzLnNob3dWaWN0b3J5T3ZlcmxheSgpO1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VmljdG9yeU92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgcmF0aW5nID1cbiAgICAgIHRoaXMubWlzdGFrZXMgPT09IDBcbiAgICAgICAgPyAnTUFTVEVSIFJBRElPQ0hFTUlTVCdcbiAgICAgICAgOiB0aGlzLm1pc3Rha2VzIDw9IDJcbiAgICAgICAgICA/ICdTRU5JT1IgQU5BTFlTVCdcbiAgICAgICAgICA6ICdDRVJUSUZJRUQgQ0FMSUJSQVRPUic7XG5cbiAgICB0aGlzLnZpY3RvcnlTdGF0cy5zZXRUZXh0KFxuICAgICAgW1xuICAgICAgICBgRklOQUwgU0NPUkU6ICR7dGhpcy5zY29yZX1gLFxuICAgICAgICBgQkVTVCBTQ09SRTogICR7dGhpcy5iZXN0U2NvcmV9YCxcbiAgICAgICAgYFZBVUxUUyBPUEVORUQ6ICR7VkFVTFRfTEVWRUxTLmxlbmd0aH0gLyAke1ZBVUxUX0xFVkVMUy5sZW5ndGh9YCxcbiAgICAgICAgYFNURUFNIFZFTlRTOiAke3RoaXMubWlzdGFrZXN9YCxcbiAgICAgICAgYFJBTks6ICR7cmF0aW5nfWAsXG4gICAgICBdLmpvaW4oJ1xcbicpXG4gICAgKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hBbGxSZWFkb3V0cygpOiB2b2lkIHtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnJlZnJlc2hTbGlkZXJWaXN1YWxzKCk7XG4gICAgdGhpcy5yZWZyZXNoU3BlY3Ryb21ldGVyUmVhZG91dCgpO1xuICAgIHRoaXMucmVmcmVzaFZpYWxWaXN1YWxzKCk7XG4gICAgdGhpcy5yZWZyZXNoQ2FsaWJyYXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuaHVkVmF1bHRUZXh0LnNldFRleHQoYFZBVUxUICR7dGhpcy5sZXZlbEluZGV4ICsgMX0gLyAke1ZBVUxUX0xFVkVMUy5sZW5ndGh9YCk7XG4gICAgdGhpcy5odWRFbGVtZW50VGV4dC5zZXRUZXh0KFxuICAgICAgYCR7bGV2ZWwubmFtZS50b1VwcGVyQ2FzZSgpfSAoJHtsZXZlbC5zeW1ib2x9KSBcdTIwMjIgVEFSR0VUICR7bGV2ZWwudGFyZ2V0TWFzcy50b0ZpeGVkKDMpfSBhbXVgXG4gICAgKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hTbGlkZXJWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMubG9ja1JlbWFpbmluZyA+IDAgfHwgdGhpcy51bmxvY2tpbmc7XG4gICAgZm9yIChjb25zdCByb3cgb2YgdGhpcy5zbGlkZXJSb3dzKSB7XG4gICAgICBjb25zdCBwY3QgPSB0aGlzLmFidW5kYW5jZXNbcm93LmluZGV4XSA/PyAwO1xuICAgICAgY29uc3QgZnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKHBjdCAvIDEwMCwgMCwgMSk7XG4gICAgICBjb25zdCBmaWxsVyA9IE1hdGgubWF4KDIsIHJvdy50cmFja1cgKiBmcmFjKTtcbiAgICAgIHJvdy50cmFja0ZpbGwud2lkdGggPSBmaWxsVztcbiAgICAgIHJvdy5rbm9iLnggPSByb3cudHJhY2tYICsgcm93LnRyYWNrVyAqIGZyYWM7XG4gICAgICByb3cua25vYklubmVyLnggPSByb3cua25vYi54O1xuICAgICAgcm93LnBjdFRleHQuc2V0VGV4dChgJHtwY3QudG9GaXhlZCgxKX0lYCk7XG5cbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gcm93LmluZGV4ID09PSB0aGlzLmFjdGl2ZVNsaWRlckluZGV4ICYmICFsb2NrZWQ7XG4gICAgICByb3cua25vYi5zZXRTdHJva2VTdHlsZShpc0FjdGl2ZSA/IDMgOiAyLCBpc0FjdGl2ZSA/IDB4NTJmZmJlIDogMHhmZmYwYzIpO1xuICAgICAgcm93LmNvbnRhaW5lci5zZXRBbHBoYShsb2NrZWQgPyAwLjUyIDogMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoU3BlY3Ryb21ldGVyUmVhZG91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgYXZnID0gY29tcHV0ZUF2ZXJhZ2VBdG9taWNNYXNzKGxldmVsLCB0aGlzLmFidW5kYW5jZXMpO1xuICAgIGNvbnN0IGRpZmYgPSBhdmcgLSBsZXZlbC50YXJnZXRNYXNzO1xuICAgIGNvbnN0IG9rID0gTWF0aC5hYnMoZGlmZikgPD0gbGV2ZWwudG9sZXJhbmNlO1xuXG4gICAgdGhpcy5yZWFkb3V0Q3VycmVudFRleHQuc2V0VGV4dChgTUlYOiAke2F2Zy50b0ZpeGVkKDMpfSBhbXVgKTtcbiAgICB0aGlzLnJlYWRvdXRUYXJnZXRUZXh0LnNldFRleHQoYFRHVDogJHtsZXZlbC50YXJnZXRNYXNzLnRvRml4ZWQoMyl9IFx1MDBCMSR7bGV2ZWwudG9sZXJhbmNlLnRvRml4ZWQoMyl9YCk7XG5cbiAgICBjb25zdCBzaWduID0gZGlmZiA+PSAwID8gJysnIDogJyc7XG4gICAgdGhpcy5yZWFkb3V0RGVsdGFUZXh0LnNldFRleHQoYFx1MDM5NCAke3NpZ259JHtkaWZmLnRvRml4ZWQoMyl9IGFtdWApO1xuICAgIHRoaXMucmVhZG91dERlbHRhVGV4dC5zZXRDb2xvcihvayA/ICcjNTJmZmJlJyA6IE1hdGguYWJzKGRpZmYpIDwgbGV2ZWwudG9sZXJhbmNlICogMyA/ICcjZmZiODNiJyA6ICcjZmY3YjdiJyk7XG5cbiAgICBpZiAodGhpcy5sb2NrUmVtYWluaW5nID4gMCkge1xuICAgICAgdGhpcy5yZWFkb3V0U3RhdHVzVGV4dC5zZXRUZXh0KCdQUkVTU1VSRSBWRU5USU5HIFx1MjAxNCBMT0NLRUQnKTtcbiAgICAgIHRoaXMucmVhZG91dFN0YXR1c1RleHQuc2V0Q29sb3IoJyNmZjdiN2InKTtcbiAgICB9IGVsc2UgaWYgKG9rKSB7XG4gICAgICB0aGlzLnJlYWRvdXRTdGF0dXNUZXh0LnNldFRleHQoJ1JFU09OQU5DRSBMT0NLRUQgXHUyMDE0IFJFQURZIScpO1xuICAgICAgdGhpcy5yZWFkb3V0U3RhdHVzVGV4dC5zZXRDb2xvcignIzUyZmZiZScpO1xuICAgIH0gZWxzZSBpZiAoZGlmZiA+IDApIHtcbiAgICAgIHRoaXMucmVhZG91dFN0YXR1c1RleHQuc2V0VGV4dCgnVE9PIEhFQVZZIFx1MjAxNCBTSElGVCBMSUdIVEVSJyk7XG4gICAgICB0aGlzLnJlYWRvdXRTdGF0dXNUZXh0LnNldENvbG9yKCcjZmZiODNiJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVhZG91dFN0YXR1c1RleHQuc2V0VGV4dCgnVE9PIExJR0hUIFx1MjAxNCBTSElGVCBIRUFWSUVSJyk7XG4gICAgICB0aGlzLnJlYWRvdXRTdGF0dXNUZXh0LnNldENvbG9yKCcjM2JmMGZmJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVmlhbFZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IGxldmVsLmlzb3RvcGVzLmxlbmd0aCA9PT0gMiA/IDAuMjQgOiAwLjIxO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnZpYWxTcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwY3QgPSB0aGlzLmFidW5kYW5jZXNbaV0gPz8gMDtcbiAgICAgIGNvbnN0IGZyYWMgPSBQaGFzZXIuTWF0aC5DbGFtcChwY3QgLyAxMDAsIDAsIDEpO1xuICAgICAgLy8gU2NhbGUgdmlhbCBzbGlnaHRseSB3aXRoIGFidW5kYW5jZSBzbyBwbGF5ZXIgdmlzdWFsbHkgZmVlbHMgdGhlIHdlaWdodCBzaGlmdFxuICAgICAgY29uc3QgcyA9IGJhc2VTY2FsZSAqICgwLjc2ICsgMC4zNCAqIGZyYWMpO1xuICAgICAgdGhpcy52aWFsU3ByaXRlc1tpXS5zZXRTY2FsZShzKTtcbiAgICAgIHRoaXMudmlhbFNwcml0ZXNbaV0uc2V0QWxwaGEoMC41OCArIDAuNDIgKiBmcmFjKTtcbiAgICAgIHRoaXMudmlhbEdsb3dzW2ldLnNldEFscGhhKDAuMTAgKyAwLjM1ICogZnJhYyk7XG4gICAgICB0aGlzLnZpYWxHbG93c1tpXS5zZXRTY2FsZSgwLjcgKyAwLjU1ICogZnJhYyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQ2FsaWJyYXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBhdmcgPSBjb21wdXRlQXZlcmFnZUF0b21pY01hc3MobGV2ZWwsIHRoaXMuYWJ1bmRhbmNlcyk7XG4gICAgY29uc3Qgb2sgPSBNYXRoLmFicyhhdmcgLSBsZXZlbC50YXJnZXRNYXNzKSA8PSBsZXZlbC50b2xlcmFuY2U7XG4gICAgY29uc3QgYnRuVyA9IHRoaXMuY2FsaWJyYXRlQnRuQmcud2lkdGg7XG5cbiAgICBpZiAodGhpcy51bmxvY2tpbmcpIHtcbiAgICAgIHRoaXMuY2FsaWJyYXRlQnRuQmcuc2V0RmlsbFN0eWxlKDB4MGQ0ZjNkKS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4NTJmZmJlKTtcbiAgICAgIHRoaXMuY2FsaWJyYXRlQnRuRmlsbC53aWR0aCA9IDA7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0blRleHQuc2V0VGV4dCgnVkFVTFQgVU5MT0NLRUQnKTtcbiAgICAgIHRoaXMuY2FsaWJyYXRlQnRuVGV4dC5zZXRDb2xvcignIzUyZmZiZScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2NrUmVtYWluaW5nID4gMCkge1xuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5CZy5zZXRGaWxsU3R5bGUoMHgzYTEzMTcpLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhmZjVhNWEpO1xuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5GaWxsLnggPSAtYnRuVyAvIDI7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0bkZpbGwud2lkdGggPSBidG5XICogKHRoaXMubG9ja1JlbWFpbmluZyAvIDMuMCk7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0blRleHQuc2V0VGV4dChgTE9DS0VEICR7dGhpcy5sb2NrUmVtYWluaW5nLnRvRml4ZWQoMSl9c2ApO1xuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5UZXh0LnNldENvbG9yKCcjZmZkMWQxJyk7XG4gICAgfSBlbHNlIGlmIChvaykge1xuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5CZy5zZXRGaWxsU3R5bGUoMHgwZTVhNDYpLnNldFN0cm9rZVN0eWxlKDMsIDB4NTJmZmJlKTtcbiAgICAgIHRoaXMuY2FsaWJyYXRlQnRuRmlsbC53aWR0aCA9IDA7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0blRleHQuc2V0VGV4dCgnVU5MT0NLIFZBVUxUJyk7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0blRleHQuc2V0Q29sb3IoJyNlOGZmZjYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5CZy5zZXRGaWxsU3R5bGUoMHgxMzQyNGQpLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhlNWI4NjkpO1xuICAgICAgdGhpcy5jYWxpYnJhdGVCdG5GaWxsLndpZHRoID0gMDtcbiAgICAgIHRoaXMuY2FsaWJyYXRlQnRuVGV4dC5zZXRUZXh0KCdDQUxJQlJBVEUgVkFVTFQnKTtcbiAgICAgIHRoaXMuY2FsaWJyYXRlQnRuVGV4dC5zZXRDb2xvcignI2ZmZmZmZicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnBvbGxDb250aW51b3VzQ29udHJvbHMoZHQpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsQ29udGludW91c0NvbnRyb2xzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxvY2tSZW1haW5pbmcgPiAwIHx8IHRoaXMudW5sb2NraW5nKSByZXR1cm47XG5cbiAgICAvLyBLZXlib2FyZCBMZWZ0L1JpZ2h0IGZpbmUgYWRqdXN0bWVudFxuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAodGhpcy5jdXJzb3JzKSB7XG4gICAgICBjb25zdCBzaGlmdEhlbGQgPSBrYiA/IGtiLmNoZWNrRG93bihrYi5hZGRLZXkoJ1NISUZUJyksIDk5OTk5OSkgOiBmYWxzZTtcbiAgICAgIGNvbnN0IHNwZWVkID0gc2hpZnRIZWxkID8gMTIgOiAzNDsgLy8gJSBwZXIgc2Vjb25kXG4gICAgICBpZiAodGhpcy5jdXJzb3JzLmxlZnQuaXNEb3duKSB7XG4gICAgICAgIHRoaXMuYXBwbHlTbGlkZXJDaGFuZ2UodGhpcy5hY3RpdmVTbGlkZXJJbmRleCwgKHRoaXMuYWJ1bmRhbmNlc1t0aGlzLmFjdGl2ZVNsaWRlckluZGV4XSA/PyAwKSAtIHNwZWVkICogZHQpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmN1cnNvcnMucmlnaHQuaXNEb3duKSB7XG4gICAgICAgIHRoaXMuYXBwbHlTbGlkZXJDaGFuZ2UodGhpcy5hY3RpdmVTbGlkZXJJbmRleCwgKHRoaXMuYWJ1bmRhbmNlc1t0aGlzLmFjdGl2ZVNsaWRlckluZGV4XSA/PyAwKSArIHNwZWVkICogZHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIEdhbWVwYWQgc3VwcG9ydFxuICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhheGlzWCkgPiAwLjI1KSB7XG4gICAgICAgIHRoaXMuYXBwbHlTbGlkZXJDaGFuZ2UodGhpcy5hY3RpdmVTbGlkZXJJbmRleCwgKHRoaXMuYWJ1bmRhbmNlc1t0aGlzLmFjdGl2ZVNsaWRlckluZGV4XSA/PyAwKSArIGF4aXNYICogMzIgKiBkdCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPD0gMCkge1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgdGhpcy5jeWNsZUFjdGl2ZVNsaWRlcigtMSk7XG4gICAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkge1xuICAgICAgICAgIHRoaXMuY3ljbGVBY3RpdmVTbGlkZXIoMSk7XG4gICAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0Q2FsaWJyYXRlKCk7XG4gICAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyAxLiBVcGRhdGUgMy1zZWNvbmQgc3RlYW0gbG9ja291dCB0aW1lclxuICAgIGlmICh0aGlzLmxvY2tSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLmxvY2tSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmxvY2tSZW1haW5pbmcgLSBkdCk7XG4gICAgICB0aGlzLmxvY2tCYW5uZXJUaXRsZS5zZXRUZXh0KFxuICAgICAgICBgU1RFQU0gT1ZFUlBSRVNTVVJFIFx1MjAxNCBESUFMUyBMT0NLRUQgJHt0aGlzLmxvY2tSZW1haW5pbmcudG9GaXhlZCgxKX1zYFxuICAgICAgKTtcbiAgICAgIHRoaXMubG9ja1Byb2dyZXNzQmFyLndpZHRoID0gNDIwICogKHRoaXMubG9ja1JlbWFpbmluZyAvIDMuMCk7XG5cbiAgICAgIHRoaXMuc3RlYW1TcGF3blRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3RlYW1TcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5sb2NrUmVtYWluaW5nID4gMC4zNSkge1xuICAgICAgICB0aGlzLnNwYXduU3RlYW1CdXJzdCgzKTtcbiAgICAgICAgdGhpcy5zdGVhbVNwYXduVGltZXIgPSAwLjE0O1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5sb2NrUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5sb2NrQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLnJlZnJlc2hBbGxSZWFkb3V0cygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZWZyZXNoQ2FsaWJyYXRlQnV0dG9uKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gVXBkYXRlIGNlbGVicmF0b3J5IHVubG9jayB0cmFuc2l0aW9uIHRpbWVyXG4gICAgaWYgKHRoaXMudW5sb2NraW5nKSB7XG4gICAgICB0aGlzLnVubG9ja1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudW5sb2NrVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRMZXZlbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFNwcmluZy1kYW1wZWQgYmFsYW5jZSBiZWFtIHBoeXNpY3NcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgYXZnID0gY29tcHV0ZUF2ZXJhZ2VBdG9taWNNYXNzKGxldmVsLCB0aGlzLmFidW5kYW5jZXMpO1xuICAgIGNvbnN0IGRpZmYgPSBhdmcgLSBsZXZlbC50YXJnZXRNYXNzO1xuICAgIGNvbnN0IHdpdGhpblRvbGVyYW5jZSA9IE1hdGguYWJzKGRpZmYpIDw9IGxldmVsLnRvbGVyYW5jZTtcblxuICAgIC8vIE1hcCBtYXNzIGRlbHRhIHRvIGJlYW0gYW5nbGUgaW4gcmFkaWFucyAoLTAuMzAgdG8gKzAuMzAgcmFkKVxuICAgIGNvbnN0IG1heFNwYW5NYXNzID0gTWF0aC5tYXgoXG4gICAgICAwLjYsXG4gICAgICAobGV2ZWwuaXNvdG9wZXNbbGV2ZWwuaXNvdG9wZXMubGVuZ3RoIC0gMV0uYXRvbWljTWFzcyAtIGxldmVsLmlzb3RvcGVzWzBdLmF0b21pY01hc3MpICogMC40NVxuICAgICk7XG4gICAgY29uc3Qgbm9ybWFsaXplZERpZmYgPSBQaGFzZXIuTWF0aC5DbGFtcChkaWZmIC8gbWF4U3Bhbk1hc3MsIC0xLCAxKTtcbiAgICBjb25zdCBpZGxlU3dheSA9IHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40KSAqIDAuMDggOiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMC4wMDg7XG4gICAgY29uc3QgdGFyZ2V0QW5nbGUgPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IGlkbGVTd2F5IDogbm9ybWFsaXplZERpZmYgKiAwLjI4ICsgaWRsZVN3YXk7XG5cbiAgICBjb25zdCBzdGlmZm5lc3MgPSAzNjtcbiAgICBjb25zdCBkYW1waW5nID0gOC41O1xuICAgIGNvbnN0IGFjY2VsID0gKHRhcmdldEFuZ2xlIC0gdGhpcy5iZWFtQW5nbGUpICogc3RpZmZuZXNzIC0gdGhpcy5iZWFtVmVsb2NpdHkgKiBkYW1waW5nO1xuICAgIHRoaXMuYmVhbVZlbG9jaXR5ICs9IGFjY2VsICogZHQ7XG4gICAgdGhpcy5iZWFtQW5nbGUgKz0gdGhpcy5iZWFtVmVsb2NpdHkgKiBkdDtcblxuICAgIHRoaXMucmVuZGVyQmFsYW5jZU1lY2hhbmlzbSh3aXRoaW5Ub2xlcmFuY2UpO1xuXG4gICAgLy8gNC4gU3VidGxlIGxpdmluZyBhbmltYXRpb25zIChyYWRpb2NoZW1pc3QgYnJlYXRoaW5nLCB2aXNvciAmIGRvb3IgcHVsc2UsIGJ1YmJsaW5nIHZpYWxzKVxuICAgIHRoaXMucmFkaW9jaGVtaXN0LnkgPSB0aGlzLmNvbnNvbGVUb3AgKyAxMCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOSkgKiAyLjU7XG4gICAgdGhpcy52aXNvckdsb3cuc2V0UG9zaXRpb24oXG4gICAgICB0aGlzLnJhZGlvY2hlbWlzdC54IC0gMTQgKiB0aGlzLnJhZGlvY2hlbWlzdC5zY2FsZVgsXG4gICAgICB0aGlzLnJhZGlvY2hlbWlzdC55IC0gdGhpcy5yYWRpb2NoZW1pc3QuZGlzcGxheUhlaWdodCAqIDAuNzhcbiAgICApO1xuICAgIHRoaXMudmlzb3JHbG93LnNldEFscGhhKHdpdGhpblRvbGVyYW5jZSA/IDAuNTUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA4KSAqIDAuMjUgOiAwLjI1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMykgKiAwLjEpO1xuXG4gICAgY29uc3QgZG9vclB1bHNlID0gd2l0aGluVG9sZXJhbmNlID8gMC4zNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDcpICogMC4xNCA6IDAuMTIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjUpICogMC4wNTtcbiAgICB0aGlzLmRvb3JSaW5nR2xvdy5zZXRGaWxsU3R5bGUod2l0aGluVG9sZXJhbmNlID8gMHg1MmZmYmUgOiAweDNiZjBmZiwgZG9vclB1bHNlKTtcblxuICAgIC8vIEFtYmllbnQgbmVvbiBidWJibGVzIHJpc2luZyBmcm9tIHZpYWxzXG4gICAgdGhpcy5idWJibGVTcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmJ1YmJsZVNwYXduVGltZXIgPD0gMCkge1xuICAgICAgY29uc3QgaWR4ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogbGV2ZWwuaXNvdG9wZXMubGVuZ3RoKTtcbiAgICAgIGlmICgodGhpcy5hYnVuZGFuY2VzW2lkeF0gPz8gMCkgPiA0KSB7XG4gICAgICAgIHRoaXMuc3Bhd25WaWFsQnViYmxlKGlkeCwgMSk7XG4gICAgICB9XG4gICAgICB0aGlzLmJ1YmJsZVNwYXduVGltZXIgPSB3aXRoaW5Ub2xlcmFuY2UgPyAwLjE2IDogMC4zNDtcbiAgICB9XG5cbiAgICAvLyA1LiBTdGVwIGZsb2F0aW5nIHBhcnRpY2xlcyAoYnViYmxlcyAmIHN0ZWFtKVxuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmFsYW5jZU1lY2hhbmlzbSh3aXRoaW5Ub2xlcmFuY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zY2FsZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHBpdm90WSA9IHRoaXMucGl2b3RMb2NhbFk7XG4gICAgY29uc3Qgc3BhbiA9IHRoaXMuYmVhbUhhbGZTcGFuO1xuICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKHRoaXMuYmVhbUFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbih0aGlzLmJlYW1BbmdsZSk7XG5cbiAgICBjb25zdCBsZWZ0WCA9IC1zcGFuICogY29zO1xuICAgIGNvbnN0IGxlZnRZID0gcGl2b3RZIC0gc3BhbiAqIHNpbjtcbiAgICBjb25zdCByaWdodFggPSBzcGFuICogY29zO1xuICAgIGNvbnN0IHJpZ2h0WSA9IHBpdm90WSArIHNwYW4gKiBzaW47XG5cbiAgICAvLyBVcGRhdGUgZnVsY3J1bSBkaWFsIG5lZWRsZVxuICAgIHRoaXMuc2NhbGVOZWVkbGUucm90YXRpb24gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmJlYW1BbmdsZSAqIDIuNCwgLTAuOSwgMC45KTtcbiAgICB0aGlzLnNjYWxlTmVlZGxlLnNldEZpbGxTdHlsZSh3aXRoaW5Ub2xlcmFuY2UgPyAweDUyZmZiZSA6IDB4M2JmMGZmKTtcblxuICAgIC8vIEhhbmdpbmcgYnJhc3MgY2hhaW5zXG4gICAgY29uc3QgY2hhaW5MZW4gPSA4ODtcbiAgICBjb25zdCBwYW5IYWxmVyA9IDU0O1xuICAgIGNvbnN0IGxlZnRQYW5ZID0gbGVmdFkgKyBjaGFpbkxlbjtcbiAgICBjb25zdCByaWdodFBhblkgPSByaWdodFkgKyBjaGFpbkxlbjtcblxuICAgIGcubGluZVN0eWxlKDIuMiwgMHhjODlhNGIsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4obGVmdFgsIGxlZnRZLCBsZWZ0WCAtIHBhbkhhbGZXICsgOCwgbGVmdFBhblkpO1xuICAgIGcubGluZUJldHdlZW4obGVmdFgsIGxlZnRZLCBsZWZ0WCArIHBhbkhhbGZXIC0gOCwgbGVmdFBhblkpO1xuICAgIGcubGluZUJldHdlZW4ocmlnaHRYLCByaWdodFksIHJpZ2h0WCAtIHBhbkhhbGZXICsgOCwgcmlnaHRQYW5ZKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHJpZ2h0WCwgcmlnaHRZLCByaWdodFggKyBwYW5IYWxmVyAtIDgsIHJpZ2h0UGFuWSk7XG5cbiAgICAvLyBCcmFzcyBwYW5zXG4gICAgZy5maWxsU3R5bGUoMHg2ZTRlMjEsIDEpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHhmMmM5N2QsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnRYIC0gcGFuSGFsZlcsIGxlZnRQYW5ZIC0gNCwgcGFuSGFsZlcgKiAyLCAxMCwgNCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0WCAtIHBhbkhhbGZXLCBsZWZ0UGFuWSAtIDQsIHBhbkhhbGZXICogMiwgMTAsIDQpO1xuXG4gICAgY29uc3QgcmlnaHRQYW5XID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKS5pc290b3Blcy5sZW5ndGggPT09IDMgPyA3NCA6IDYyO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0WCAtIHJpZ2h0UGFuVywgcmlnaHRQYW5ZIC0gNCwgcmlnaHRQYW5XICogMiwgMTAsIDQpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYIC0gcmlnaHRQYW5XLCByaWdodFBhblkgLSA0LCByaWdodFBhblcgKiAyLCAxMCwgNCk7XG5cbiAgICAvLyBPcm5hdGUgYnJ1c2hlZC1icmFzcyBiYWxhbmNlIGJlYW1cbiAgICBnLmxpbmVTdHlsZSgxMSwgMHg3MDRkMWYsIDEpO1xuICAgIGcubGluZUJldHdlZW4obGVmdFgsIGxlZnRZLCByaWdodFgsIHJpZ2h0WSk7XG4gICAgZy5saW5lU3R5bGUoNiwgMHhlNWI4NjksIDEpO1xuICAgIGcubGluZUJldHdlZW4obGVmdFgsIGxlZnRZLCByaWdodFgsIHJpZ2h0WSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZmYxYzQsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4obGVmdFgsIGxlZnRZIC0gMS41LCByaWdodFgsIHJpZ2h0WSAtIDEuNSk7XG5cbiAgICAvLyBHbG93aW5nIHJlc29uYW5jZSBzdHJpcCBhbG9uZyB0aGUgYmVhbSB3aGVuIGluIHRvbGVyYW5jZVxuICAgIGlmICh3aXRoaW5Ub2xlcmFuY2UpIHtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4NTJmZmJlLCAwLjg1KTtcbiAgICAgIGcubGluZUJldHdlZW4obGVmdFggKiAwLjg1LCBsZWZ0WSAqIDAuODUgKyBwaXZvdFkgKiAwLjE1LCByaWdodFggKiAwLjg1LCByaWdodFkgKiAwLjg1ICsgcGl2b3RZICogMC4xNSk7XG4gICAgfVxuXG4gICAgLy8gRW5kIGZpbmlhbHMgJiBjZW50cmFsIGZ1bGNydW0gbWVkYWxsaW9uXG4gICAgZy5maWxsU3R5bGUoMHhmMmM5N2QsIDEpO1xuICAgIGcuZmlsbENpcmNsZShsZWZ0WCwgbGVmdFksIDYpO1xuICAgIGcuZmlsbENpcmNsZShyaWdodFgsIHJpZ2h0WSwgNik7XG4gICAgZy5maWxsU3R5bGUod2l0aGluVG9sZXJhbmNlID8gMHg1MmZmYmUgOiAweDNiZjBmZiwgMSk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhmMmM5N2QsIDEpO1xuICAgIGcuZmlsbENpcmNsZSgwLCBwaXZvdFksIDkpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIHBpdm90WSwgOSk7XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgaGFuZ2luZyBwYW4gY29udGFpbmVycyBjbGVhbmx5IG9uIHRvcCBvZiB0aGUgYnJhc3MgcGxhdGVzXG4gICAgdGhpcy5sZWZ0UGFuQ29udGFpbmVyLnNldFBvc2l0aW9uKGxlZnRYLCBsZWZ0UGFuWSAtIDQpO1xuICAgIHRoaXMucmlnaHRQYW5Db250YWluZXIuc2V0UG9zaXRpb24ocmlnaHRYLCByaWdodFBhblkgLSA0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25WaWFsQnViYmxlKHZpYWxJbmRleDogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBidXJzdCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGlzbyA9IGxldmVsLmlzb3RvcGVzW3ZpYWxJbmRleF07XG4gICAgY29uc3QgdmlhbCA9IHRoaXMudmlhbFNwcml0ZXNbdmlhbEluZGV4XTtcbiAgICBpZiAoIWlzbyB8fCAhdmlhbCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgd29ybGRYID0gdGhpcy5zY2FsZUNvbnRhaW5lci54ICsgKHRoaXMucmlnaHRQYW5Db250YWluZXIueCArIHZpYWwueCkgKiB0aGlzLnNjYWxlQ29udGFpbmVyLnNjYWxlWDtcbiAgICBjb25zdCB3b3JsZFkgPVxuICAgICAgdGhpcy5zY2FsZUNvbnRhaW5lci55ICtcbiAgICAgICh0aGlzLnJpZ2h0UGFuQ29udGFpbmVyLnkgKyB2aWFsLnkgLSB2aWFsLmRpc3BsYXlIZWlnaHQgKiAwLjcyKSAqIHRoaXMuc2NhbGVDb250YWluZXIuc2NhbGVZO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoXG4gICAgICAgICAgd29ybGRYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICAgICAgd29ybGRZICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgICAgJ3BhcnRpY2xlX2J1YmJsZSdcbiAgICAgICAgKVxuICAgICAgICAuc2V0VGludChpc28uYWNjZW50SGV4KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICAgIHRoaXMucGFydGljbGVMYXllci5hZGQoc3ByaXRlKTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAoYnVyc3QgPyAxNDAgOiAyNCksXG4gICAgICAgIHZ5OiAtKGJ1cnN0ID8gOTUgKyBNYXRoLnJhbmRvbSgpICogMTMwIDogMzUgKyBNYXRoLnJhbmRvbSgpICogNDUpLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBidXJzdCA/IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSA6IDAuOCArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgIHN0YXJ0U2NhbGU6IGJ1cnN0ID8gMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1IDogMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjE4LFxuICAgICAgICBlbmRTY2FsZTogYnVyc3QgPyAwLjA4IDogMC4wNCxcbiAgICAgICAgYWxwaGFTdGFydDogYnVyc3QgPyAwLjk1IDogMC43NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdGVhbUJ1cnN0KGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGZyb21MZWZ0ID0gaSAlIDIgPT09IDA7XG4gICAgICBjb25zdCBzdGFydFggPSBmcm9tTGVmdCA/IHRoaXMubGF5b3V0VyAqIDAuMDggOiB0aGlzLmxheW91dFcgKiAwLjkyO1xuICAgICAgY29uc3Qgc3RhcnRZID0gdGhpcy5jb25zb2xlVG9wIC0gMjAgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMTA7XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzdGFydFgsIHN0YXJ0WSwgJ3BhcnRpY2xlX3N0ZWFtJylcbiAgICAgICAgLnNldFRpbnQoMHhkOGY0ZjgpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUxheWVyLmFkZChzcHJpdGUpO1xuXG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB2eDogKGZyb21MZWZ0ID8gMSA6IC0xKSAqICgxNzAgKyBNYXRoLnJhbmRvbSgpICogMjQwKSxcbiAgICAgICAgdnk6IC00NSAtIE1hdGgucmFuZG9tKCkgKiA3NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIHN0YXJ0U2NhbGU6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgIGVuZFNjYWxlOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMS4xLFxuICAgICAgICBhbHBoYVN0YXJ0OiAwLjc4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgdCA9IHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHAuc3ByaXRlLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC5zcHJpdGUueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDEgLSBNYXRoLm1pbigwLjksIGR0ICogMS42KTtcbiAgICAgIGNvbnN0IHNjYWxlID0gUGhhc2VyLk1hdGguTGluZWFyKHAuc3RhcnRTY2FsZSwgcC5lbmRTY2FsZSwgdCk7XG4gICAgICBwLnNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgICBwLnNwcml0ZS5zZXRBbHBoYShwLmFscGhhU3RhcnQgKiAoMSAtIHQpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy5sYXlvdXRIID0gTWF0aC5tYXgoMzAwLCBoKTtcbiAgICBjb25zdCBXID0gdGhpcy5sYXlvdXRXO1xuICAgIGNvbnN0IEggPSB0aGlzLmxheW91dEg7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGNvdmVyXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KFcgLyAyMDQ4LCBIIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKFcgKiAwLjUsIEggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuYmdWaWduZXR0ZS5zZXRQb3NpdGlvbihXICogMC41LCBIICogMC41KS5zZXRTaXplKFcsIEgpO1xuXG4gICAgLy8gVG9wIEhVRFxuICAgIGNvbnN0IGh1ZEggPSBIIDwgNDQwID8gMzggOiA0NjtcbiAgICB0aGlzLmh1ZEJnLnNldFNpemUoVywgaHVkSCk7XG4gICAgY29uc3QgaHVkTWlkWSA9IGh1ZEggKiAwLjU7XG4gICAgY29uc3QgbGVmdFNhZmUgPSBXIDwgNjIwID8gNjQgOiA3NDtcbiAgICB0aGlzLmh1ZFZhdWx0VGV4dC5zZXRQb3NpdGlvbihsZWZ0U2FmZSwgaHVkTWlkWSkuc2V0Rm9udFNpemUoSCA8IDQ0MCA/ICcxNHB4JyA6ICcxN3B4Jyk7XG4gICAgdGhpcy5odWRFbGVtZW50VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKFcgKiAwLjUsIGh1ZE1pZFkpXG4gICAgICAuc2V0Rm9udFNpemUoVyA8IDcwMCA/ICcxMnB4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRWaXNpYmxlKFcgPj0gNTQwKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRQb3NpdGlvbihXIC0gNjgsIGh1ZE1pZFkpLnNldEZvbnRTaXplKEggPCA0NDAgPyAnMTRweCcgOiAnMTZweCcpO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbihXIC0gMzQsIGh1ZE1pZFkpO1xuXG4gICAgLy8gQ29uc29sZSBkaW1lbnNpb25zXG4gICAgY29uc3QgaXNTaG9ydCA9IEggPCA0NjA7XG4gICAgY29uc3QgbnVtU2xpZGVycyA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCkuaXNvdG9wZXMubGVuZ3RoO1xuICAgIHRoaXMuY29uc29sZUggPSBpc1Nob3J0XG4gICAgICA/IE1hdGgubWluKDE2OCwgTWF0aC5tYXgoMTM0LCBIICogMC40MikpXG4gICAgICA6IE1hdGgubWluKDIxOCwgTWF0aC5tYXgoMTc2LCBIICogMC4zMSArIChudW1TbGlkZXJzID09PSAzID8gMTYgOiAwKSkpO1xuICAgIHRoaXMuY29uc29sZVRvcCA9IEggLSB0aGlzLmNvbnNvbGVIIC0gODtcblxuICAgIGNvbnN0IHN0YWdlVG9wID0gaHVkSCArIDg7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTIwLCB0aGlzLmNvbnNvbGVUb3AgLSBzdGFnZVRvcCk7XG4gICAgY29uc3Qgc3RhZ2VNaWRZID0gc3RhZ2VUb3AgKyBzdGFnZUggKiAwLjU7XG4gICAgdGhpcy5zdGFnZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oc3RhZ2VIIC8gMzQwLCBXIC8gMTEwMCksIDAuNDgsIDEuMTUpO1xuXG4gICAgLy8gUmFkaW9jaGVtaXN0IChmYXIgbGVmdCwgY2xlYXIgb2YgVmF1bHQgRG9vcilcbiAgICBjb25zdCBzaG93Q2hlbWlzdCA9IFcgPj0gNjAwO1xuICAgIHRoaXMucmFkaW9jaGVtaXN0LnNldFZpc2libGUoc2hvd0NoZW1pc3QpO1xuICAgIHRoaXMudmlzb3JHbG93LnNldFZpc2libGUoc2hvd0NoZW1pc3QpO1xuICAgIGlmIChzaG93Q2hlbWlzdCkge1xuICAgICAgY29uc3QgY2hlbVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoKHN0YWdlSCAqIDAuODgpIC8gNTEyLCAwLjM2LCAwLjc4KTtcbiAgICAgIHRoaXMucmFkaW9jaGVtaXN0LnNldFNjYWxlKGNoZW1TY2FsZSkuc2V0UG9zaXRpb24oVyAqIDAuMDk1LCB0aGlzLmNvbnNvbGVUb3AgKyAxMCk7XG4gICAgfVxuXG4gICAgLy8gUGVyaW9kaWMgVmF1bHQgRG9vciAobGVmdC1jZW50ZXIpXG4gICAgY29uc3QgZG9vclggPSBzaG93Q2hlbWlzdCA/IFcgKiAwLjMxIDogVyAqIDAuMjY7XG4gICAgY29uc3QgZG9vclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoKHN0YWdlSCAqIDAuODQpIC8gNTEyLCAwLjM0LCAwLjY4KTtcbiAgICB0aGlzLmRvb3JTcHJpdGUuc2V0U2NhbGUoMSk7XG4gICAgdGhpcy5kb29yQ29udGFpbmVyLnNldFBvc2l0aW9uKGRvb3JYLCBzdGFnZU1pZFkpLnNldFNjYWxlKGRvb3JTY2FsZSAqIDEuNDUpO1xuICAgIC8vIEtlZXAgaW50ZXJuYWwgZG9vciBzcHJpdGUgc2l6ZWQgbmljZWx5IHJlbGF0aXZlIHRvIGNlbnRlciBwbGF0ZVxuICAgIHRoaXMuZG9vclNwcml0ZS5zZXRTY2FsZSgwLjU2KTtcblxuICAgIC8vIEJyYXNzIEJhbGFuY2UgU2NhbGUgKHJpZ2h0LWNlbnRlcilcbiAgICBjb25zdCBzY2FsZVggPSBzaG93Q2hlbWlzdCA/IFcgKiAwLjY5IDogVyAqIDAuNjg7XG4gICAgY29uc3Qgc2NhbGVCYXNlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbigoc3RhZ2VIICogMC45NCkgLyAzMTUsIChXICogMC40OCkgLyAzOTApLCAwLjUyLCAxLjEyKTtcbiAgICB0aGlzLnNjYWxlQmFzZS5zZXRTY2FsZSgwLjUwKTtcbiAgICB0aGlzLnBpdm90TG9jYWxZID0gLTE1MjtcbiAgICB0aGlzLmJlYW1IYWxmU3BhbiA9IDEzNDtcbiAgICB0aGlzLnNjYWxlQ29udGFpbmVyLnNldFBvc2l0aW9uKHNjYWxlWCwgdGhpcy5jb25zb2xlVG9wIC0gNCkuc2V0U2NhbGUoc2NhbGVCYXNlU2NhbGUpO1xuXG4gICAgLy8gQmFubmVycyBwb3NpdGlvbmVkIGNlbnRlcmVkIG5lYXIgdG9wIG9mIHN0YWdlXG4gICAgY29uc3QgYmFubmVyU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChXIC8gOTYwLCAwLjY4LCAxLjApO1xuICAgIHRoaXMubG9ja0Jhbm5lci5zZXRQb3NpdGlvbihXICogMC41LCBzdGFnZVRvcCArIDM4ICogYmFubmVyU2NhbGUpLnNldFNjYWxlKGJhbm5lclNjYWxlKTtcbiAgICB0aGlzLnVubG9ja0Jhbm5lci5zZXRQb3NpdGlvbihXICogMC41LCBzdGFnZVRvcCArIDQyICogYmFubmVyU2NhbGUpLnNldFNjYWxlKGJhbm5lclNjYWxlKTtcblxuICAgIC8vIENvbnNvbGUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRDb25zb2xlKFcsIEgpO1xuXG4gICAgLy8gT3ZlcmxheXNcbiAgICB0aGlzLnRpdGxlRGltLnNldFNpemUoVywgSCk7XG4gICAgY29uc3QgY2FyZFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oKFcgLSAzMikgLyA1ODAsIChIIC0gMzIpIC8gMzEwKSwgMC42NSwgMS4wNSk7XG4gICAgdGhpcy50aXRsZUNhcmQuc2V0UG9zaXRpb24oVyAqIDAuNSwgSCAqIDAuNSkuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICB0aGlzLnRpdGxlSGVhZGVyLnNldFBvc2l0aW9uKFcgKiAwLjUsIEggKiAwLjUgLSA4OCAqIGNhcmRTY2FsZSkuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICB0aGlzLnRpdGxlU3ViLnNldFBvc2l0aW9uKFcgKiAwLjUsIEggKiAwLjUgLSA0MiAqIGNhcmRTY2FsZSkuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICB0aGlzLnRpdGxlRGVzYy5zZXRQb3NpdGlvbihXICogMC41LCBIICogMC41ICsgNiAqIGNhcmRTY2FsZSkuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldFBvc2l0aW9uKFcgKiAwLjUsIEggKiAwLjUgKyA2OCAqIGNhcmRTY2FsZSkuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICB0aGlzLnRpdGxlSGludC5zZXRQb3NpdGlvbihXICogMC41LCBIICogMC41ICsgMTE0ICogY2FyZFNjYWxlKS5zZXRTY2FsZShjYXJkU2NhbGUpO1xuXG4gICAgdGhpcy52aWN0b3J5RGltLnNldFNpemUoVywgSCk7XG4gICAgdGhpcy52aWN0b3J5Q2FyZC5zZXRQb3NpdGlvbihXICogMC41LCBIICogMC41KS5zZXRTY2FsZShjYXJkU2NhbGUpO1xuICAgIHRoaXMudmljdG9yeVRpdGxlLnNldFBvc2l0aW9uKFcgKiAwLjUsIEggKiAwLjUgLSA4NiAqIGNhcmRTY2FsZSkuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICB0aGlzLnZpY3RvcnlTdGF0cy5zZXRQb3NpdGlvbihXICogMC41LCBIICogMC41IC0gNCAqIGNhcmRTY2FsZSkuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICB0aGlzLnJlcGxheUJ0bi5zZXRQb3NpdGlvbihXICogMC41LCBIICogMC41ICsgOTQgKiBjYXJkU2NhbGUpLnNldFNjYWxlKGNhcmRTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dENvbnNvbGUoVzogbnVtYmVyLCBIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKDI4LCBXICogMC4wMjUpKTtcbiAgICBjb25zdCBjb25zb2xlVyA9IFcgLSBwYWRYICogMjtcbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuc2V0UG9zaXRpb24ocGFkWCwgdGhpcy5jb25zb2xlVG9wKTtcbiAgICB0aGlzLmNvbnNvbGVCZy5zZXRTaXplKGNvbnNvbGVXLCB0aGlzLmNvbnNvbGVIKTtcbiAgICB0aGlzLmNvbnNvbGVUcmltLnNldFNpemUoY29uc29sZVcsIDUpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IFcgPCA3ODAgfHwgSCA8IDQ1MDtcbiAgICBjb25zdCByaWdodENvbFcgPSBNYXRoLm1pbigzNDAsIE1hdGgubWF4KDIyMCwgY29uc29sZVcgKiAwLjM0KSk7XG4gICAgY29uc3QgbGVmdENvbFcgPSBjb25zb2xlVyAtIHJpZ2h0Q29sVyAtIDI4O1xuXG4gICAgLy8gTGF5b3V0IGlzb3RvcGUgc2xpZGVyIHJvd3MgaW4gbGVmdCBjb2x1bW5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMuc2xpZGVyUm93cy5sZW5ndGg7XG4gICAgY29uc3QgdXNhYmxlSCA9IHRoaXMuY29uc29sZUggLSAyMjtcbiAgICBjb25zdCByb3dTdGVwID0gdXNhYmxlSCAvIE1hdGgubWF4KDEsIGNvdW50KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgcm93ID0gdGhpcy5zbGlkZXJSb3dzW2ldO1xuICAgICAgY29uc3QgcnkgPSAxNCArIHJvd1N0ZXAgKiAoaSArIDAuNSk7XG4gICAgICByb3cuY29udGFpbmVyLnNldFBvc2l0aW9uKDE2LCByeSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsVyA9IGNvbXBhY3QgPyAxMzIgOiAxODU7XG4gICAgICBjb25zdCBwY3RXID0gNTg7XG4gICAgICBjb25zdCBudWRnZVNwYWNlID0gY29tcGFjdCA/IDgwIDogOTA7XG4gICAgICBjb25zdCB0cmFja1ggPSBsYWJlbFc7XG4gICAgICBjb25zdCB0cmFja1cgPSBNYXRoLm1heCg4NSwgbGVmdENvbFcgLSBsYWJlbFcgLSBwY3RXIC0gbnVkZ2VTcGFjZSAtIDIwKTtcblxuICAgICAgcm93LnRyYWNrWCA9IHRyYWNrWDtcbiAgICAgIHJvdy50cmFja1cgPSB0cmFja1c7XG5cbiAgICAgIHJvdy5kb3Quc2V0UG9zaXRpb24oNCwgMCk7XG4gICAgICByb3cubmFtZVRleHQuc2V0UG9zaXRpb24oMTYsIDApLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpO1xuICAgICAgY29uc3QgaXNvID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKS5pc290b3Blc1tpXTtcbiAgICAgIGlmIChpc28pIHtcbiAgICAgICAgcm93Lm5hbWVUZXh0LnNldFRleHQoXG4gICAgICAgICAgY29tcGFjdFxuICAgICAgICAgICAgPyBgJHt0aGlzLmdldEN1cnJlbnRMZXZlbCgpLnN5bWJvbH0tJHtpc28ubWFzc051bWJlcn0gKCR7aXNvLmF0b21pY01hc3MudG9GaXhlZCgyKX0pYFxuICAgICAgICAgICAgOiBgJHtpc28ubGFiZWx9ICgke2lzby5hdG9taWNNYXNzLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgcm93LnRyYWNrQmcuc2V0UG9zaXRpb24odHJhY2tYLCAwKS5zZXRTaXplKHRyYWNrVywgY29tcGFjdCA/IDEwIDogMTIpO1xuICAgICAgcm93LnRyYWNrRmlsbC5zZXRQb3NpdGlvbih0cmFja1gsIDApLnNldFNpemUodHJhY2tXICogMC41LCBjb21wYWN0ID8gOCA6IDEwKTtcbiAgICAgIHJvdy5oaXRab25lLnNldFBvc2l0aW9uKHRyYWNrWCAtIDgsIDApLnNldFNpemUodHJhY2tXICsgMTYsIE1hdGgubWF4KDM4LCByb3dTdGVwICogMC45KSk7XG5cbiAgICAgIGNvbnN0IGFmdGVyVHJhY2tYID0gdHJhY2tYICsgdHJhY2tXICsgMzI7XG4gICAgICByb3cubWludXNCdG4uc2V0UG9zaXRpb24oYWZ0ZXJUcmFja1gsIDApLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg1IDogMSk7XG4gICAgICByb3cucGx1c0J0bi5zZXRQb3NpdGlvbihhZnRlclRyYWNrWCArIChjb21wYWN0ID8gMzIgOiAzNiksIDApLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg1IDogMSk7XG4gICAgICByb3cucGN0VGV4dC5zZXRQb3NpdGlvbihsZWZ0Q29sVyAtIDQsIDApLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuICAgIH1cblxuICAgIC8vIExheW91dCBTcGVjdHJvbWV0ZXIgUmVhZG91dCAmIENhbGlicmF0ZSBCdXR0b24gaW4gcmlnaHQgY29sdW1uXG4gICAgY29uc3QgcmlnaHRYID0gbGVmdENvbFcgKyAyMDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgY29uc3QgcmVhZG91dEggPSBNYXRoLm1heCg3MCwgdGhpcy5jb25zb2xlSCAtIGJ0bkggLSAyOCk7XG5cbiAgICB0aGlzLnJlYWRvdXRCb3guc2V0UG9zaXRpb24ocmlnaHRYLCAxMikuc2V0U2l6ZShyaWdodENvbFcsIHJlYWRvdXRIKTtcblxuICAgIGNvbnN0IGZvbnRCaWcgPSBjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnO1xuICAgIGNvbnN0IGZvbnRTbWFsbCA9IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCc7XG4gICAgdGhpcy5yZWFkb3V0Q3VycmVudFRleHQuc2V0UG9zaXRpb24ocmlnaHRYICsgMTIsIDE4KS5zZXRGb250U2l6ZShmb250QmlnKTtcbiAgICB0aGlzLnJlYWRvdXRUYXJnZXRUZXh0LnNldFBvc2l0aW9uKHJpZ2h0WCArIDEyLCAxOCArIChjb21wYWN0ID8gMjAgOiAyNSkpLnNldEZvbnRTaXplKGZvbnRTbWFsbCk7XG4gICAgdGhpcy5yZWFkb3V0RGVsdGFUZXh0LnNldFBvc2l0aW9uKHJpZ2h0WCArIDEyLCAxOCArIChjb21wYWN0ID8gMzYgOiA0NSkpLnNldEZvbnRTaXplKGZvbnRTbWFsbCk7XG4gICAgdGhpcy5yZWFkb3V0U3RhdHVzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIDEyLCAxMiArIHJlYWRvdXRIIC0gKGNvbXBhY3QgPyAxNyA6IDIwKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcblxuICAgIGNvbnN0IGJ0blkgPSAxMiArIHJlYWRvdXRIICsgOCArIGJ0bkggKiAwLjU7XG4gICAgdGhpcy5jYWxpYnJhdGVCdG4uc2V0UG9zaXRpb24ocmlnaHRYICsgcmlnaHRDb2xXICogMC41LCBidG5ZKTtcbiAgICB0aGlzLmNhbGlicmF0ZUJ0bkJnLnNldFNpemUocmlnaHRDb2xXLCBidG5IKTtcbiAgICB0aGlzLmNhbGlicmF0ZUJ0bkZpbGwuc2V0U2l6ZSgwLCBidG5IIC0gNCk7XG4gICAgdGhpcy5jYWxpYnJhdGVCdG4uc2V0U2l6ZShyaWdodENvbFcsIGJ0bkgpO1xuICAgIHRoaXMuY2FsaWJyYXRlQnRuVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE2cHgnIDogJzE5cHgnKTtcblxuICAgIHRoaXMucmVmcmVzaFNsaWRlclZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZnJlc2hDYWxpYnJhdGVCdXR0b24oKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgY3VycmVudE1hc3MgPSBjb21wdXRlQXZlcmFnZUF0b21pY01hc3MobGV2ZWwsIHRoaXMuYWJ1bmRhbmNlcyk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIHRvdGFsTGV2ZWxzOiBWQVVMVF9MRVZFTFMubGVuZ3RoLFxuICAgICAgZWxlbWVudE5hbWU6IGxldmVsLm5hbWUsXG4gICAgICBlbGVtZW50U3ltYm9sOiBsZXZlbC5zeW1ib2wsXG4gICAgICB0YXJnZXRNYXNzOiBsZXZlbC50YXJnZXRNYXNzLFxuICAgICAgY3VycmVudE1hc3M6IE1hdGgucm91bmQoY3VycmVudE1hc3MgKiAxMDAwKSAvIDEwMDAsXG4gICAgICB0b2xlcmFuY2U6IGxldmVsLnRvbGVyYW5jZSxcbiAgICAgIHdpdGhpblRvbGVyYW5jZTogTWF0aC5hYnMoY3VycmVudE1hc3MgLSBsZXZlbC50YXJnZXRNYXNzKSA8PSBsZXZlbC50b2xlcmFuY2UsXG4gICAgICBhYnVuZGFuY2VzOiBbLi4udGhpcy5hYnVuZGFuY2VzXSxcbiAgICAgIGxvY2tlZDogdGhpcy5sb2NrUmVtYWluaW5nID4gMCxcbiAgICAgIGxvY2tSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy5sb2NrUmVtYWluaW5nICogMTAwKSAvIDEwMCxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLm1pc3Rha2VzLFxuICAgICAgdmljdG9yeTogdGhpcy52aWN0b3J5LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5yYWRpb2NoZW1pc3Q/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5yYWRpb2NoZW1pc3Q/LnkgPz8gMCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFRpY2tUaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0QnViYmxlVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgY29uc3Qgc291bmRNZ3IgPSB0aGlzLnNjZW5lLnNvdW5kO1xuICAgIGlmICghc291bmRNZ3IpIHJldHVybjtcblxuICAgIGlmIChzb3VuZE1nci5sb2NrZWQpIHtcbiAgICAgIHNvdW5kTWdyLm9uY2UoJ3VubG9ja2VkJywgKCkgPT4gdGhpcy5zdGFydEJnbUxvb3AoKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhcnRCZ21Mb29wKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbUxvb3AoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICBpZiAoIXRoaXMuYmdtLmlzUGxheWluZyAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ3ZhdWx0X2JnbScpKSByZXR1cm47XG4gICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgndmF1bHRfYmdtJywge1xuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zNCxcbiAgICB9KTtcbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGlhbFRpY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLnNjZW5lLnRpbWUubm93O1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RUaWNrVGltZSA8IDQ1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0VGlja1RpbWUgPSBub3c7XG4gICAgaWYgKHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdkaWFsX3RpY2snKSkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KCdkaWFsX3RpY2snLCB7IHZvbHVtZTogMC4yOCwgcmF0ZTogMC45NCArIE1hdGgucmFuZG9tKCkgKiAwLjE0IH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5QnViYmxlKGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuc2NlbmUudGltZS5ub3c7XG4gICAgaWYgKCFmb3JjZSAmJiBub3cgLSB0aGlzLmxhc3RCdWJibGVUaW1lIDwgMjIwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0QnViYmxlVGltZSA9IG5vdztcbiAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2J1YmJsZV9wb3AnKSkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KCdidWJibGVfcG9wJywgeyB2b2x1bWU6IDAuMjIsIHJhdGU6IDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ3VpX2NsaWNrJykpIHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQucGxheSgndWlfY2xpY2snLCB7IHZvbHVtZTogMC4zNiB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVN0ZWFtVmVudCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnc3RlYW1fdmVudCcpKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoJ3N0ZWFtX3ZlbnQnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVZhdWx0VW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCd2YXVsdF91bmxvY2snKSkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KCd2YXVsdF91bmxvY2snLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFZhdWx0TGV2ZWwgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBWQVVMVF9MRVZFTFM6IFZhdWx0TGV2ZWxbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHN5bWJvbDogJ0MnLFxuICAgIG5hbWU6ICdDYXJib24nLFxuICAgIGF0b21pY051bWJlcjogNixcbiAgICB0YXJnZXRNYXNzOiAxMi4wMTEsXG4gICAgdG9sZXJhbmNlOiAwLjAzMCxcbiAgICBpc290b3BlczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ0NhcmJvbi0xMicsXG4gICAgICAgIG1hc3NOdW1iZXI6IDEyLFxuICAgICAgICBhdG9taWNNYXNzOiAxMi4wMDAsXG4gICAgICAgIG5hdHVyYWxBYnVuZGFuY2U6IDk4LjksXG4gICAgICAgIHZpYWxUZXh0dXJlOiAndmlhbF9jeWFuJyxcbiAgICAgICAgYWNjZW50SGV4OiAweDNiZjBmZixcbiAgICAgICAgYWNjZW50Q3NzOiAnIzNiZjBmZicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ0NhcmJvbi0xMycsXG4gICAgICAgIG1hc3NOdW1iZXI6IDEzLFxuICAgICAgICBhdG9taWNNYXNzOiAxMy4wMDMsXG4gICAgICAgIG5hdHVyYWxBYnVuZGFuY2U6IDEuMSxcbiAgICAgICAgdmlhbFRleHR1cmU6ICd2aWFsX2FtYmVyJyxcbiAgICAgICAgYWNjZW50SGV4OiAweGZmYjgzYixcbiAgICAgICAgYWNjZW50Q3NzOiAnI2ZmYjgzYicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5pdGlhbEFidW5kYW5jZXM6IFs1MC4wLCA1MC4wXSxcbiAgICBmbGF2b3JOb3RlOiAnT3JnYW5pYyBkYXRpbmcgdmF1bHQgXHUyMDE0IG1vc3RseSBDYXJib24tMTIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHN5bWJvbDogJ0InLFxuICAgIG5hbWU6ICdCb3JvbicsXG4gICAgYXRvbWljTnVtYmVyOiA1LFxuICAgIHRhcmdldE1hc3M6IDEwLjgxMSxcbiAgICB0b2xlcmFuY2U6IDAuMDI1LFxuICAgIGlzb3RvcGVzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQm9yb24tMTAnLFxuICAgICAgICBtYXNzTnVtYmVyOiAxMCxcbiAgICAgICAgYXRvbWljTWFzczogMTAuMDEzLFxuICAgICAgICBuYXR1cmFsQWJ1bmRhbmNlOiAxOS45LFxuICAgICAgICB2aWFsVGV4dHVyZTogJ3ZpYWxfY3lhbicsXG4gICAgICAgIGFjY2VudEhleDogMHgzYmYwZmYsXG4gICAgICAgIGFjY2VudENzczogJyMzYmYwZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdCb3Jvbi0xMScsXG4gICAgICAgIG1hc3NOdW1iZXI6IDExLFxuICAgICAgICBhdG9taWNNYXNzOiAxMS4wMDksXG4gICAgICAgIG5hdHVyYWxBYnVuZGFuY2U6IDgwLjEsXG4gICAgICAgIHZpYWxUZXh0dXJlOiAndmlhbF9hbWJlcicsXG4gICAgICAgIGFjY2VudEhleDogMHhmZmI4M2IsXG4gICAgICAgIGFjY2VudENzczogJyNmZmI4M2InLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGluaXRpYWxBYnVuZGFuY2VzOiBbNTAuMCwgNTAuMF0sXG4gICAgZmxhdm9yTm90ZTogJ0Jvcm9zaWxpY2F0ZSBhcmNoaXZlIFx1MjAxNCBsZWFucyBoZWF2aWx5IHRvd2FyZCBCb3Jvbi0xMS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgc3ltYm9sOiAnQ2wnLFxuICAgIG5hbWU6ICdDaGxvcmluZScsXG4gICAgYXRvbWljTnVtYmVyOiAxNyxcbiAgICB0YXJnZXRNYXNzOiAzNS40NTMsXG4gICAgdG9sZXJhbmNlOiAwLjAyNSxcbiAgICBpc290b3BlczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ0NobG9yaW5lLTM1JyxcbiAgICAgICAgbWFzc051bWJlcjogMzUsXG4gICAgICAgIGF0b21pY01hc3M6IDM0Ljk2OSxcbiAgICAgICAgbmF0dXJhbEFidW5kYW5jZTogNzUuOCxcbiAgICAgICAgdmlhbFRleHR1cmU6ICd2aWFsX2N5YW4nLFxuICAgICAgICBhY2NlbnRIZXg6IDB4M2JmMGZmLFxuICAgICAgICBhY2NlbnRDc3M6ICcjM2JmMGZmJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQ2hsb3JpbmUtMzcnLFxuICAgICAgICBtYXNzTnVtYmVyOiAzNyxcbiAgICAgICAgYXRvbWljTWFzczogMzYuOTY2LFxuICAgICAgICBuYXR1cmFsQWJ1bmRhbmNlOiAyNC4yLFxuICAgICAgICB2aWFsVGV4dHVyZTogJ3ZpYWxfYW1iZXInLFxuICAgICAgICBhY2NlbnRIZXg6IDB4ZmZiODNiLFxuICAgICAgICBhY2NlbnRDc3M6ICcjZmZiODNiJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsQWJ1bmRhbmNlczogWzQ1LjAsIDU1LjBdLFxuICAgIGZsYXZvck5vdGU6ICdIYWxvZ2VuIGNoYW1iZXIgXHUyMDE0IHJvdWdobHkgdGhyZWUgcGFydHMgQ2wtMzUgdG8gb25lIHBhcnQgQ2wtMzcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHN5bWJvbDogJ0N1JyxcbiAgICBuYW1lOiAnQ29wcGVyJyxcbiAgICBhdG9taWNOdW1iZXI6IDI5LFxuICAgIHRhcmdldE1hc3M6IDYzLjU0NixcbiAgICB0b2xlcmFuY2U6IDAuMDIwLFxuICAgIGlzb3RvcGVzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQ29wcGVyLTYzJyxcbiAgICAgICAgbWFzc051bWJlcjogNjMsXG4gICAgICAgIGF0b21pY01hc3M6IDYyLjkzMCxcbiAgICAgICAgbmF0dXJhbEFidW5kYW5jZTogNjkuMixcbiAgICAgICAgdmlhbFRleHR1cmU6ICd2aWFsX2N5YW4nLFxuICAgICAgICBhY2NlbnRIZXg6IDB4M2JmMGZmLFxuICAgICAgICBhY2NlbnRDc3M6ICcjM2JmMGZmJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQ29wcGVyLTY1JyxcbiAgICAgICAgbWFzc051bWJlcjogNjUsXG4gICAgICAgIGF0b21pY01hc3M6IDY0LjkyOCxcbiAgICAgICAgbmF0dXJhbEFidW5kYW5jZTogMzAuOCxcbiAgICAgICAgdmlhbFRleHR1cmU6ICd2aWFsX2FtYmVyJyxcbiAgICAgICAgYWNjZW50SGV4OiAweGZmYjgzYixcbiAgICAgICAgYWNjZW50Q3NzOiAnI2ZmYjgzYicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5pdGlhbEFidW5kYW5jZXM6IFs0MC4wLCA2MC4wXSxcbiAgICBmbGF2b3JOb3RlOiAnUHJlY2lzaW9uIGJyb256ZSB2YXVsdCBcdTIwMTQgbmFycm93IHRvbGVyYW5jZSB3aW5kb3cuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHN5bWJvbDogJ01nJyxcbiAgICBuYW1lOiAnTWFnbmVzaXVtJyxcbiAgICBhdG9taWNOdW1iZXI6IDEyLFxuICAgIHRhcmdldE1hc3M6IDI0LjMwNSxcbiAgICB0b2xlcmFuY2U6IDAuMDI1LFxuICAgIGlzb3RvcGVzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnTWFnbmVzaXVtLTI0JyxcbiAgICAgICAgbWFzc051bWJlcjogMjQsXG4gICAgICAgIGF0b21pY01hc3M6IDIzLjk4NSxcbiAgICAgICAgbmF0dXJhbEFidW5kYW5jZTogNzkuMCxcbiAgICAgICAgdmlhbFRleHR1cmU6ICd2aWFsX2N5YW4nLFxuICAgICAgICBhY2NlbnRIZXg6IDB4M2JmMGZmLFxuICAgICAgICBhY2NlbnRDc3M6ICcjM2JmMGZmJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnTWFnbmVzaXVtLTI1JyxcbiAgICAgICAgbWFzc051bWJlcjogMjUsXG4gICAgICAgIGF0b21pY01hc3M6IDI0Ljk4NixcbiAgICAgICAgbmF0dXJhbEFidW5kYW5jZTogMTAuMCxcbiAgICAgICAgdmlhbFRleHR1cmU6ICd2aWFsX2FtYmVyJyxcbiAgICAgICAgYWNjZW50SGV4OiAweGZmYjgzYixcbiAgICAgICAgYWNjZW50Q3NzOiAnI2ZmYjgzYicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ01hZ25lc2l1bS0yNicsXG4gICAgICAgIG1hc3NOdW1iZXI6IDI2LFxuICAgICAgICBhdG9taWNNYXNzOiAyNS45ODMsXG4gICAgICAgIG5hdHVyYWxBYnVuZGFuY2U6IDExLjAsXG4gICAgICAgIHZpYWxUZXh0dXJlOiAndmlhbF9tYWdlbnRhJyxcbiAgICAgICAgYWNjZW50SGV4OiAweGU2NmJmZixcbiAgICAgICAgYWNjZW50Q3NzOiAnI2U2NmJmZicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5pdGlhbEFidW5kYW5jZXM6IFszNC4wLCAzMy4wLCAzMy4wXSxcbiAgICBmbGF2b3JOb3RlOiAnVHJpcGxlLWlzb3RvcGUgbWluZXJhbCB2YXVsdCBcdTIwMTQgYmFsYW5jZSBhbGwgdGhyZWUgdmlhbHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHN5bWJvbDogJ1NpJyxcbiAgICBuYW1lOiAnU2lsaWNvbicsXG4gICAgYXRvbWljTnVtYmVyOiAxNCxcbiAgICB0YXJnZXRNYXNzOiAyOC4wODYsXG4gICAgdG9sZXJhbmNlOiAwLjAyMCxcbiAgICBpc290b3BlczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ1NpbGljb24tMjgnLFxuICAgICAgICBtYXNzTnVtYmVyOiAyOCxcbiAgICAgICAgYXRvbWljTWFzczogMjcuOTc3LFxuICAgICAgICBuYXR1cmFsQWJ1bmRhbmNlOiA5Mi4yLFxuICAgICAgICB2aWFsVGV4dHVyZTogJ3ZpYWxfY3lhbicsXG4gICAgICAgIGFjY2VudEhleDogMHgzYmYwZmYsXG4gICAgICAgIGFjY2VudENzczogJyMzYmYwZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTaWxpY29uLTI5JyxcbiAgICAgICAgbWFzc051bWJlcjogMjksXG4gICAgICAgIGF0b21pY01hc3M6IDI4Ljk3NixcbiAgICAgICAgbmF0dXJhbEFidW5kYW5jZTogNC43LFxuICAgICAgICB2aWFsVGV4dHVyZTogJ3ZpYWxfYW1iZXInLFxuICAgICAgICBhY2NlbnRIZXg6IDB4ZmZiODNiLFxuICAgICAgICBhY2NlbnRDc3M6ICcjZmZiODNiJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnU2lsaWNvbi0zMCcsXG4gICAgICAgIG1hc3NOdW1iZXI6IDMwLFxuICAgICAgICBhdG9taWNNYXNzOiAyOS45NzQsXG4gICAgICAgIG5hdHVyYWxBYnVuZGFuY2U6IDMuMSxcbiAgICAgICAgdmlhbFRleHR1cmU6ICd2aWFsX21hZ2VudGEnLFxuICAgICAgICBhY2NlbnRIZXg6IDB4ZTY2YmZmLFxuICAgICAgICBhY2NlbnRDc3M6ICcjZTY2YmZmJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsQWJ1bmRhbmNlczogWzM0LjAsIDMzLjAsIDMzLjBdLFxuICAgIGZsYXZvck5vdGU6ICdNYXN0ZXIgcXVhcnR6IHZhdWx0IFx1MjAxNCBmaW5lLXR1bmUgdGhyZWUgaXNvdG9wZXMgdG8gMC4wMjAgYW11LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUF2ZXJhZ2VBdG9taWNNYXNzKGxldmVsOiBWYXVsdExldmVsLCBhYnVuZGFuY2VzOiBudW1iZXJbXSk6IG51bWJlciB7XG4gIGxldCBzdW1QY3QgPSAwO1xuICBsZXQgd2VpZ2h0ZWQgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGxldmVsLmlzb3RvcGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgYWJ1bmRhbmNlc1tpXSA/PyAwKTtcbiAgICBzdW1QY3QgKz0gcGN0O1xuICAgIHdlaWdodGVkICs9IHBjdCAqIGxldmVsLmlzb3RvcGVzW2ldLmF0b21pY01hc3M7XG4gIH1cbiAgaWYgKHN1bVBjdCA8PSAwKSB7XG4gICAgcmV0dXJuIGxldmVsLmlzb3RvcGVzWzBdLmF0b21pY01hc3M7XG4gIH1cbiAgcmV0dXJuIHdlaWdodGVkIC8gc3VtUGN0O1xufVxuXG4vKipcbiAqIEFkanVzdHMgc2xpZGVyIGBjaGFuZ2VkSW5kZXhgIHRvIGBuZXdWYWx1ZWAgKDAuLjEwMCkgYW5kIHNtb290aGx5IHJlYmFsYW5jZXNcbiAqIHRoZSBvdGhlciBzbGlkZXJzIHNvIHRoZSB0b3RhbCBhYnVuZGFuY2UgYWx3YXlzIGVxdWFscyAxMDAuMCUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWJhbGFuY2VBYnVuZGFuY2VzKFxuICBjdXJyZW50OiBudW1iZXJbXSxcbiAgY2hhbmdlZEluZGV4OiBudW1iZXIsXG4gIG5ld1ZhbHVlOiBudW1iZXJcbik6IG51bWJlcltdIHtcbiAgY29uc3QgbiA9IGN1cnJlbnQubGVuZ3RoO1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIG5ld1ZhbHVlKSkgKiAxMCkgLyAxMDtcbiAgY29uc3QgbmV4dCA9IFsuLi5jdXJyZW50XTtcbiAgbmV4dFtjaGFuZ2VkSW5kZXhdID0gY2xhbXBlZDtcblxuICBjb25zdCByZW1haW5kZXIgPSBNYXRoLnJvdW5kKCgxMDAgLSBjbGFtcGVkKSAqIDEwKSAvIDEwO1xuICBpZiAobiA9PT0gMikge1xuICAgIGNvbnN0IG90aGVySWR4ID0gY2hhbmdlZEluZGV4ID09PSAwID8gMSA6IDA7XG4gICAgbmV4dFtvdGhlcklkeF0gPSBNYXRoLm1heCgwLCByZW1haW5kZXIpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgLy8gMysgaXNvdG9wZXM6IGRpc3RyaWJ1dGUgcmVtYWluZGVyIHByb3BvcnRpb25hbGx5IGFtb25nIG90aGVyIGluZGljZXNcbiAgY29uc3Qgb3RoZXJJbmRpY2VzOiBudW1iZXJbXSA9IFtdO1xuICBsZXQgb3RoZXJTdW0gPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGlmIChpICE9PSBjaGFuZ2VkSW5kZXgpIHtcbiAgICAgIG90aGVySW5kaWNlcy5wdXNoKGkpO1xuICAgICAgb3RoZXJTdW0gKz0gTWF0aC5tYXgoMCwgY3VycmVudFtpXSk7XG4gICAgfVxuICB9XG5cbiAgbGV0IGFsbG9jYXRlZCA9IDA7XG4gIGZvciAobGV0IGsgPSAwOyBrIDwgb3RoZXJJbmRpY2VzLmxlbmd0aDsgaysrKSB7XG4gICAgY29uc3QgaWR4ID0gb3RoZXJJbmRpY2VzW2tdO1xuICAgIGlmIChrID09PSBvdGhlckluZGljZXMubGVuZ3RoIC0gMSkge1xuICAgICAgbmV4dFtpZHhdID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgocmVtYWluZGVyIC0gYWxsb2NhdGVkKSAqIDEwKSAvIDEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc2hhcmUgPVxuICAgICAgICBvdGhlclN1bSA+IDAuMDAxXG4gICAgICAgICAgPyAoTWF0aC5tYXgoMCwgY3VycmVudFtpZHhdKSAvIG90aGVyU3VtKSAqIHJlbWFpbmRlclxuICAgICAgICAgIDogcmVtYWluZGVyIC8gb3RoZXJJbmRpY2VzLmxlbmd0aDtcbiAgICAgIGNvbnN0IHJvdW5kZWQgPSBNYXRoLnJvdW5kKHNoYXJlICogMTApIC8gMTA7XG4gICAgICBuZXh0W2lkeF0gPSBNYXRoLm1heCgwLCByb3VuZGVkKTtcbiAgICAgIGFsbG9jYXRlZCArPSBuZXh0W2lkeF07XG4gICAgfVxuICB9XG5cbiAgLy8gRmluYWwgcm91bmRpbmcgZ3VhcmQgc28gZXhhY3Qgc3VtIGlzIDEwMC4wXG4gIGNvbnN0IHRvdGFsID0gbmV4dC5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgY29uc3QgZGlmZiA9IE1hdGgucm91bmQoKDEwMCAtIHRvdGFsKSAqIDEwKSAvIDEwO1xuICBpZiAoTWF0aC5hYnMoZGlmZikgPiAwLjAwMSkge1xuICAgIGNvbnN0IGZpeElkeCA9IG90aGVySW5kaWNlc1tvdGhlckluZGljZXMubGVuZ3RoIC0gMV07XG4gICAgbmV4dFtmaXhJZHhdID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgobmV4dFtmaXhJZHhdICsgZGlmZikgKiAxMCkgLyAxMCk7XG4gIH1cblxuICByZXR1cm4gbmV4dDtcbn1cbiIsICJjb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEhpZ2hTY29yZSgpOiBQcm9taXNlPG51bWJlcj4ge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8bnVtYmVyPignaGlnaF9zY29yZScsIDApLFxuICAgICAgICBuZXcgUHJvbWlzZTxudW1iZXI+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoMCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHZhbCkgPyB2YWwgOiAwO1xuICAgIH1cbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oJ2lzb3RvcGVfdmF1bHRfaGlnaF9zY29yZScpO1xuICAgIGNvbnN0IHBhcnNlZCA9IHJhdyA/IE51bWJlcihyYXcpIDogMDtcbiAgICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgPyBwYXJzZWQgOiAwO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCB2YWwgPSBtZW1vcnlGYWxsYmFjay5nZXQoJ2hpZ2hfc2NvcmUnKTtcbiAgICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHZhbCkgPyB2YWwgOiAwO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlSGlnaFNjb3JlKHNjb3JlOiBudW1iZXIpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2FmZVNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChzY29yZSkpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoJ2hpZ2hfc2NvcmUnLCBzYWZlU2NvcmUpO1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoJ2hpZ2hfc2NvcmUnLCBzYWZlU2NvcmUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oJ2lzb3RvcGVfdmF1bHRfaGlnaF9zY29yZScsIFN0cmluZyhzYWZlU2NvcmUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IHBpbGxvd2ZvcnQuc3RvcmFnZSBcdTIwMTQgbWVtb3J5IGZhbGxiYWNrIGFscmVhZHkgdXBkYXRlZFxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0NvYXJzZVBvaW50ZXIoKTogYm9vbGVhbiB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFFWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixZQUFNLEVBQUUsT0FBTyxPQUFPLElBQUksS0FBSztBQUUvQixZQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQ3ZDLFlBQU0sT0FBTztBQUNiLFlBQU0sS0FBSyxRQUFRO0FBQ25CLFlBQU0sS0FBSyxTQUFTO0FBRXBCLFlBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxJQUFJLElBQUksT0FBTyxHQUFHLE9BQU8sR0FBRyxNQUFRLEVBQUUsZUFBZSxHQUFHLFFBQVE7QUFDOUYsWUFBTSxPQUFPLEtBQUssSUFBSSxVQUFVLEtBQUssT0FBTyxHQUFHLElBQUksR0FBRyxNQUFNLE9BQVEsRUFBRSxVQUFVLEdBQUcsR0FBRztBQUN0RixZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLElBQUksS0FBSyxJQUFJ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QUFBQSxNQUNmO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUNOLFlBQU0sS0FBSyxjQUFjO0FBQ3pCLFVBQUksTUFBTSxNQUFNO0FBQUEsSUFDbEI7QUFBQSxJQUNBLFNBQVM7QUFDUCxZQUFNLEtBQUssY0FBYztBQUN6QixVQUFJLE1BQU0sT0FBTztBQUFBLElBQ25CO0FBQUEsSUFDQSxZQUFZO0FBQ1Ysb0JBQWMsR0FBRyxVQUFVO0FBQUEsSUFDN0I7QUFBQSxJQUNBLGNBQWMsUUFBa0I7QUFDOUIsb0JBQWMsR0FBRyxvQkFBb0IsTUFBTTtBQUFBLElBQzdDO0FBQUEsSUFDQSxZQUFZO0FBQ1Ysb0JBQWMsR0FBRyxpQkFBaUI7QUFBQSxJQUNwQztBQUFBLEVBQ0Y7QUFFQSxTQUFPLE9BQU87QUFHZCxhQUFXLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDcEMsVUFBTSxTQUFTLFdBQVc7QUFDMUIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
