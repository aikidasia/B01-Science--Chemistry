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

  // ../tmp/pf-build-phaser-shim-Uy3psQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Uy3psQ/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "molecular_courier_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    starsByLevel: {},
    bestScore: 0,
    muted: false
  };
  var cachedSave = { ...DEFAULT_SAVE, starsByLevel: {} };
  function getSaveData() {
    return cachedSave;
  }
  async function loadSaveData() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        const data = await Promise.race([
          pfStorage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (data && typeof data === "object") {
          cachedSave = {
            starsByLevel: { ...data.starsByLevel || {} },
            bestScore: Number(data.bestScore) || 0,
            muted: Boolean(data.muted)
          };
          return cachedSave;
        }
      } else {
        let raw = null;
        try {
          raw = window.localStorage.getItem(STORAGE_KEY);
        } catch {
          raw = memoryFallback.get(STORAGE_KEY) ?? null;
        }
        if (raw) {
          const parsed = JSON.parse(raw);
          cachedSave = {
            starsByLevel: { ...parsed.starsByLevel || {} },
            bestScore: Number(parsed.bestScore) || 0,
            muted: Boolean(parsed.muted)
          };
        }
      }
    } catch {
    }
    return cachedSave;
  }
  async function persistSaveData(patch) {
    cachedSave = {
      ...cachedSave,
      ...patch,
      starsByLevel: {
        ...cachedSave.starsByLevel,
        ...patch.starsByLevel || {}
      }
    };
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        await pfStorage.set(STORAGE_KEY, cachedSave);
      } else {
        const serialized = JSON.stringify(cachedSave);
        try {
          window.localStorage.setItem(STORAGE_KEY, serialized);
        } catch {
          memoryFallback.set(STORAGE_KEY, serialized);
        }
      }
    } catch {
    }
  }
  function setTouchGamepad(active) {
    try {
      if (!window.pillowfort?.gamepad?.setControls) return;
      if (!active) {
        window.pillowfort.gamepad.setControls(null);
        return;
      }
      window.pillowfort.gamepad.setControls({
        dpad: "arrows",
        a: { label: "Jump", key: "Space" },
        b: { label: "Solvent", key: "KeyF" },
        x: { label: "Swap", key: "KeyE" }
      });
    } catch {
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    } catch {
      return false;
    }
  }

  // src/audio.ts
  var AudioManager = class {
    bgm = null;
    muted = false;
    unlocked = false;
    lastSizzleAt = 0;
    initFromSave() {
      this.muted = getSaveData().muted;
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      const ctx = scene.sound?.context;
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      scene.sound.mute = this.muted;
      if (!this.bgm || !this.bgm.manager) {
        if (scene.cache.audio.exists("lab_bgm")) {
          this.bgm = scene.sound.add("lab_bgm", { loop: true, volume: 0.34 });
          this.bgm.play();
        }
      } else if (!this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
    }
    toggleMute(scene) {
      this.muted = !this.muted;
      scene.sound.mute = this.muted;
      if (!this.muted && this.unlocked) {
        this.unlockAndStartBgm(scene);
      }
      void persistSaveData({ muted: this.muted });
      return this.muted;
    }
    playSfx(scene, key, volume = 0.6, rate = 1) {
      if (this.muted || !this.unlocked) return;
      if (!scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    playJump(scene, isWallJump = false) {
      this.playSfx(scene, "sfx_jump", 0.52, isWallJump ? 1.18 : 1);
    }
    playCling(scene) {
      this.playSfx(scene, "sfx_cling", 0.45, 1);
    }
    playSwap(scene, coating) {
      const key = coating === "alkane" ? "sfx_swap_alkane" : coating === "ketone" ? "sfx_swap_ketone" : "sfx_swap_water";
      this.playSfx(scene, key, 0.55, 1);
    }
    playPerfectChime(scene) {
      this.playSfx(scene, "sfx_perfect_chime", 0.65, 1);
    }
    playSizzle(scene, nowMs) {
      if (nowMs - this.lastSizzleAt < 380) return;
      this.lastSizzleAt = nowMs;
      this.playSfx(scene, "sfx_sizzle", 0.36, 0.95 + Math.random() * 0.15);
    }
    playFreeze(scene) {
      this.playSfx(scene, "sfx_freeze", 0.62, 1);
    }
    playMelt(scene) {
      this.playSfx(scene, "sfx_melt", 0.62, 1);
    }
    playCapsule(scene) {
      this.playSfx(scene, "sfx_capsule", 0.55, 1);
    }
    playEnzyme(scene) {
      this.playSfx(scene, "sfx_enzyme", 0.62, 1);
    }
    playWarning(scene) {
      this.playSfx(scene, "sfx_warning", 0.52, 1);
    }
    playWin(scene) {
      this.playSfx(scene, "sfx_win", 0.65, 1);
    }
    playEvaporate(scene) {
      this.playSfx(scene, "sfx_evaporate", 0.58, 1);
    }
    playClick(scene) {
      this.playSfx(scene, "sfx_click", 0.45, 1);
    }
  };
  var audio = new AudioManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    fontsReady = false;
    saveReady = false;
    assetsReady = false;
    launched = false;
    constructor() {
      super("BootScene");
    }
    init() {
      this.fontsReady = false;
      this.saveReady = false;
      this.assetsReady = false;
      this.launched = false;
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#f5ebd6");
      const barW = Math.min(320, width * 0.6);
      const barH = 18;
      const bx = width / 2 - barW / 2;
      const by = height / 2 + 12;
      const label = this.add.text(width / 2, height / 2 - 22, "Preparing Lab Glassware...", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "26px",
        color: "#4b3626"
      }).setOrigin(0.5);
      const frame = this.add.graphics();
      frame.lineStyle(3, 7031861, 1);
      frame.fillStyle(16775660, 1);
      frame.fillRoundedRect(bx, by, barW, barH, 9);
      frame.strokeRoundedRect(bx, by, barW, barH, 9);
      const fill = this.add.graphics();
      this.load.on("progress", (val) => {
        fill.clear();
        fill.fillStyle(2861273, 1);
        fill.fillRoundedRect(bx + 3, by + 3, Math.max(8, (barW - 6) * val), barH - 6, 6);
      });
      this.load.on("complete", () => {
        label.setText("Ready!");
      });
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("courier_water", "assets/sprites/courier_water.png");
      this.load.image("courier_alkane", "assets/sprites/courier_alkane.png");
      this.load.image("courier_ketone", "assets/sprites/courier_ketone.png");
      this.load.image("courier_frozen", "assets/sprites/courier_frozen.png");
      this.load.spritesheet("courier_hop", "assets/sprites/courier_hop_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("goal_flask", "assets/sprites/goal_flask.png");
      this.load.image("enzyme_flask", "assets/sprites/enzyme_flask.png");
      this.load.image("solvent_capsule", "assets/sprites/solvent_capsule.png");
      this.load.image("bunsen_vent", "assets/sprites/bunsen_vent.png");
      this.load.image("cryo_nozzle", "assets/sprites/cryo_nozzle.png");
      this.load.image("tile_bench", "assets/sprites/tile_bench.png");
      this.load.image("tile_glass_wall", "assets/sprites/tile_glass_wall.png");
      this.load.image("tile_wax_slide", "assets/sprites/tile_wax_slide.png");
      this.load.image("tile_polar_panel", "assets/sprites/tile_polar_panel.png");
      this.load.audio("lab_bgm", "assets/audio/lab_bgm.mp3");
      this.load.audio("sfx_jump", "assets/audio/sfx_jump.wav");
      this.load.audio("sfx_cling", "assets/audio/sfx_cling.wav");
      this.load.audio("sfx_swap_alkane", "assets/audio/sfx_swap_alkane.wav");
      this.load.audio("sfx_swap_ketone", "assets/audio/sfx_swap_ketone.wav");
      this.load.audio("sfx_swap_water", "assets/audio/sfx_swap_water.wav");
      this.load.audio("sfx_perfect_chime", "assets/audio/sfx_perfect_chime.wav");
      this.load.audio("sfx_sizzle", "assets/audio/sfx_sizzle.wav");
      this.load.audio("sfx_freeze", "assets/audio/sfx_freeze.wav");
      this.load.audio("sfx_melt", "assets/audio/sfx_melt.wav");
      this.load.audio("sfx_capsule", "assets/audio/sfx_capsule.wav");
      this.load.audio("sfx_enzyme", "assets/audio/sfx_enzyme.wav");
      this.load.audio("sfx_warning", "assets/audio/sfx_warning.wav");
      this.load.audio("sfx_win", "assets/audio/sfx_win.wav");
      this.load.audio("sfx_evaporate", "assets/audio/sfx_evaporate.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      const fontPromise = document.fonts ? document.fonts.ready : Promise.resolve();
      Promise.race([fontPromise, new Promise((r) => setTimeout(r, 900))]).then(() => {
        this.fontsReady = true;
        this.tryLaunch();
      });
      loadSaveData().then(() => {
        audio.initFromSave();
        this.saveReady = true;
        this.tryLaunch();
      });
    }
    create() {
      if (!this.textures.exists("soft_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 14);
        g.generateTexture("soft_dot", 32, 32);
        g.destroy();
      }
      if (!this.anims.exists("courier_water_hop")) {
        this.anims.create({
          key: "courier_water_hop",
          frames: this.anims.generateFrameNumbers("courier_hop", { start: 2, end: 13 }),
          frameRate: 12,
          repeat: -1
        });
      }
      this.assetsReady = true;
      this.tryLaunch();
    }
    tryLaunch() {
      if (this.launched || !this.assetsReady || !this.fontsReady || !this.saveReady) return;
      this.launched = true;
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "Lab 1: The Warm Bench",
      subtitle: "Dispersion Speed vs. Hydrogen-Bond Heat Shield",
      chemistryTip: "Hydrogen bonds between water/alcohol molecules require far more energy to break than weak London dispersion forces in alkanes\u2014giving H-bonded droplets a much higher boiling point!",
      worldWidth: 2350,
      worldHeight: 920,
      spawn: { x: 110, y: 740 },
      goal: { x: 2170, y: 270 },
      startCoating: "alkane",
      parSwaps3Star: 5,
      parSwaps2Star: 9,
      surge: {
        enabled: true,
        intervalSec: 16,
        warningSec: 2.6,
        activeSec: 3.6
      },
      platforms: [
        // Starting lab bench
        { x: 0, y: 800, w: 420, h: 64, surface: "bench" },
        // Waxy nonpolar speed runway (Alkane zooms across!)
        { x: 420, y: 800, w: 380, h: 48, surface: "wax" },
        // Gap jump onto bench after wax boost
        { x: 950, y: 760, w: 320, h: 56, surface: "bench" },
        // Step-up bench over Bunsen vent
        { x: 1160, y: 650, w: 180, h: 44, surface: "bench" },
        // Landing bench before glass chimney
        { x: 1360, y: 740, w: 280, h: 56, surface: "bench" },
        // Vertical Hydrophilic Glass Chimney (Left & Right walls, 165px gap)
        { x: 1470, y: 310, w: 40, h: 350, surface: "glass" },
        { x: 1675, y: 340, w: 40, h: 420, surface: "glass" },
        // Upper ledge after climbing glass chimney
        { x: 1715, y: 340, w: 220, h: 48, surface: "bench" },
        // Final goal bench
        { x: 2010, y: 340, w: 310, h: 56, surface: "bench" },
        // Lower safety bench under chimney/right side
        { x: 1640, y: 800, w: 420, h: 64, surface: "bench" }
      ],
      heatZones: [
        // Bunsen heat column between wax runway and mid bench
        { x: 1025, y: 540, w: 96, h: 220, burnerY: 760 },
        // Bunsen heat column guarding the final bridge
        { x: 1850, y: 150, w: 100, h: 190, burnerY: 340 }
      ],
      cryoZones: [],
      enzymes: [
        { x: 640, y: 735 },
        { x: 1590, y: 470 }
      ],
      checkpoints: [{ x: 1410, y: 690 }],
      signposts: [
        { x: 470, y: 742, text: "Nonpolar Wax: [1] Alkane slides fast!" },
        { x: 1020, y: 702, text: "Boiling Vent! Swap to [3] H-Bond!" },
        { x: 1580, y: 682, text: "Hydrophilic Glass: Cling & Wall-Jump with [3]!" }
      ]
    },
    {
      id: 2,
      title: "Lab 2: Cryo Column",
      subtitle: "Dipole Grip, Freezing Patches & Solvent Shields",
      chemistryTip: "In sub-zero cooling zones, water\u2019s strong hydrogen bonds lock into a rigid ice crystal lattice. Polar ketones (dipole-dipole) and solvent shields disrupt that lattice so you keep moving!",
      worldWidth: 2550,
      worldHeight: 980,
      spawn: { x: 110, y: 790 },
      goal: { x: 2380, y: 260 },
      startCoating: "water",
      parSwaps3Star: 7,
      parSwaps2Star: 12,
      surge: {
        enabled: true,
        intervalSec: 15,
        warningSec: 2.5,
        activeSec: 3.8
      },
      platforms: [
        // Start bench
        { x: 0, y: 850, w: 380, h: 64, surface: "bench" },
        // Mid bench with cryo zone
        { x: 460, y: 820, w: 360, h: 56, surface: "bench" },
        // Polar ceramic vertical climb shaft (Ketone excels here!)
        { x: 840, y: 420, w: 46, h: 330, surface: "polar" },
        { x: 1046, y: 460, w: 46, h: 380, surface: "polar" },
        // Mid-upper bridge after polar shaft
        { x: 1092, y: 460, w: 320, h: 50, surface: "bench" },
        // Wax speed bridge over heat gap
        { x: 1460, y: 460, w: 290, h: 44, surface: "wax" },
        // Cryo + Glass climb staging bench
        { x: 1850, y: 520, w: 280, h: 52, surface: "bench" },
        // Hydrophilic glass wall to goal tier
        { x: 2090, y: 240, w: 40, h: 280, surface: "glass" },
        { x: 1910, y: 200, w: 40, h: 230, surface: "glass" },
        // Goal platform
        { x: 2130, y: 330, w: 380, h: 56, surface: "bench" },
        // Lower catch bench
        { x: 820, y: 860, w: 500, h: 64, surface: "bench" }
      ],
      heatZones: [
        { x: 1210, y: 260, w: 96, h: 200, burnerY: 460 },
        { x: 1960, y: 330, w: 90, h: 190, burnerY: 520 }
      ],
      cryoZones: [
        { x: 560, y: 690, w: 145, h: 130, nozzleSide: "top" },
        { x: 1290, y: 335, w: 120, h: 125, nozzleSide: "top" },
        { x: 2190, y: 200, w: 125, h: 130, nozzleSide: "top" }
      ],
      enzymes: [
        { x: 760, y: 760 },
        { x: 1590, y: 395 },
        { x: 2010, y: 300 }
      ],
      checkpoints: [{ x: 1140, y: 410 }],
      signposts: [
        { x: 510, y: 760, text: "Cryo Patch freezes H-Bonds! Press [F] for Solvent Capsule!" },
        { x: 920, y: 795, text: "Polar Ceramic Wall: [2] Ketone grips best!" }
      ]
    },
    {
      id: 3,
      title: "Lab 3: Boiling Tower",
      subtitle: "Master All Three Intermolecular Forces",
      chemistryTip: "Real chemical engineers tune solvent polarity and intermolecular forces continuously: dispersion for waxy glides, dipole-dipole for polar ceramics, and H-bonding to survive boiling surges!",
      worldWidth: 2700,
      worldHeight: 1120,
      spawn: { x: 100, y: 940 },
      goal: { x: 2510, y: 220 },
      startCoating: "alkane",
      parSwaps3Star: 9,
      parSwaps2Star: 15,
      surge: {
        enabled: true,
        intervalSec: 13.5,
        warningSec: 2.4,
        activeSec: 4
      },
      platforms: [
        // Start bench + wax launch
        { x: 0, y: 1e3, w: 320, h: 64, surface: "bench" },
        { x: 320, y: 1e3, w: 340, h: 48, surface: "wax" },
        // Island bench across wide gap
        { x: 820, y: 950, w: 280, h: 56, surface: "bench" },
        // First vertical tower: Hydrophilic glass chimney
        { x: 1050, y: 510, w: 40, h: 370, surface: "glass" },
        { x: 1255, y: 550, w: 40, h: 430, surface: "glass" },
        // Mid-tower staging platform
        { x: 1295, y: 560, w: 330, h: 52, surface: "bench" },
        // Second wax dash
        { x: 1625, y: 560, w: 270, h: 44, surface: "wax" },
        // Upper-right staging bench
        { x: 1990, y: 600, w: 280, h: 52, surface: "bench" },
        // Final mixed Polar + Glass vertical shaft to top flask
        { x: 2040, y: 220, w: 46, h: 310, surface: "polar" },
        { x: 2245, y: 290, w: 40, h: 340, surface: "glass" },
        // Summit goal bench
        { x: 2285, y: 290, w: 380, h: 56, surface: "bench" },
        // Lower safety floor
        { x: 1020, y: 1020, w: 400, h: 64, surface: "bench" }
      ],
      heatZones: [
        { x: 890, y: 740, w: 96, h: 210, burnerY: 950 },
        { x: 1410, y: 350, w: 100, h: 210, burnerY: 560 },
        { x: 2100, y: 400, w: 96, h: 200, burnerY: 600 }
      ],
      cryoZones: [
        { x: 1120, y: 730, w: 120, h: 120, nozzleSide: "top" },
        { x: 1510, y: 435, w: 115, h: 125, nozzleSide: "top" },
        { x: 2335, y: 160, w: 125, h: 130, nozzleSide: "top" }
      ],
      enzymes: [
        { x: 520, y: 935 },
        { x: 1165, y: 620 },
        { x: 1750, y: 495 },
        { x: 2150, y: 340 }
      ],
      checkpoints: [
        { x: 1340, y: 510 },
        { x: 2020, y: 550 }
      ],
      signposts: [
        { x: 380, y: 940, text: "Thermal Surges hit faster here\u2014watch the warning!" },
        { x: 1345, y: 500, text: "Grab Enzyme Flasks for instant coating swaps!" }
      ]
    }
  ];

  // src/types.ts
  var COATINGS = {
    alkane: {
      id: "alkane",
      keyNum: "1",
      label: "Nonpolar Alkane",
      shortLabel: "Alkane",
      forceName: "London Dispersion",
      color: 15114544,
      hexColor: "#e6a130",
      accentHex: "#fff0c2",
      textureKey: "courier_alkane",
      baseScaleFactor: 248 / 425,
      ventHeatRate: 82,
      surgeHeatRate: 64,
      glassSlideSpeed: 360,
      polarSlideSpeed: 320,
      canClingGlass: false,
      canClingPolar: false,
      waxSpeedMult: 1.52,
      freezesInCryo: false
    },
    ketone: {
      id: "ketone",
      keyNum: "2",
      label: "Polar Ketone",
      shortLabel: "Ketone",
      forceName: "Dipole-Dipole",
      color: 10769604,
      hexColor: "#a454c4",
      accentHex: "#f1d6ff",
      textureKey: "courier_ketone",
      baseScaleFactor: 248 / 411,
      ventHeatRate: 36,
      surgeHeatRate: 28,
      glassSlideSpeed: 155,
      polarSlideSpeed: 38,
      canClingGlass: true,
      canClingPolar: true,
      waxSpeedMult: 0.96,
      freezesInCryo: false
    },
    water: {
      id: "water",
      keyNum: "3",
      label: "Water / Alcohol",
      shortLabel: "H-Bond",
      forceName: "Hydrogen Bonding",
      color: 2861273,
      hexColor: "#2ba8d9",
      accentHex: "#d2f4ff",
      textureKey: "courier_water",
      baseScaleFactor: 1,
      ventHeatRate: 0,
      surgeHeatRate: 3,
      glassSlideSpeed: 32,
      polarSlideSpeed: 72,
      canClingGlass: true,
      canClingPolar: true,
      waxSpeedMult: 0.78,
      freezesInCryo: true
    }
  };
  var COATING_ORDER = ["alkane", "ketone", "water"];

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bgTile;
    benchSprite;
    demoCourier;
    uiRoot;
    bubbles = [];
    selectedLevel = 0;
    starting = false;
    demoCoatingIdx = 2;
    demoSwapTimer = 0;
    demoBounceTime = 0;
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.bubbles = [];
      this.demoCoatingIdx = 2;
      this.demoSwapTimer = 0;
      this.demoBounceTime = 0;
    }
    create() {
      setTouchGamepad(false);
      this.cameras.main.setBackgroundColor("#f5ebd6");
      const { width, height } = this.scale;
      this.bgTile = this.add.tileSprite(width / 2, height / 2, width, height, "lab_bg");
      this.bgTile.setDepth(0);
      const wash = this.add.rectangle(width / 2, height / 2, width, height, 16775402, 0.32);
      wash.setDepth(1);
      wash.setName("wash");
      const bubbleColors = [2861273, 15114544, 10769604, 5686392];
      for (let i = 0; i < 16; i++) {
        const r = 8 + Math.random() * 16;
        const b = this.add.circle(
          Math.random() * width,
          Math.random() * height,
          r,
          bubbleColors[i % bubbleColors.length],
          0.22
        );
        b.setStrokeStyle(1.5, 16777215, 0.55);
        b.setDepth(2);
        this.bubbles.push({
          g: b,
          vy: 14 + Math.random() * 20,
          sway: 10 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.benchSprite = this.add.image(width * 0.5, height * 0.84, "tile_bench").setDepth(4);
      this.demoCourier = this.add.sprite(width * 0.5, height * 0.84 - 22, "courier_water").setOrigin(0.5, 1).setDepth(5);
      this.uiRoot = this.add.container(0, 0).setDepth(10);
      this.buildLayout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.launchGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.launchGame());
      this.updateWindowGameHandle();
    }
    handleResize(gameSize) {
      if (!this.scene.isActive()) return;
      this.buildLayout(gameSize.width, gameSize.height);
    }
    buildLayout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgTile.setPosition(w / 2, h / 2);
      this.bgTile.setSize(w / bgScale, h / bgScale);
      this.bgTile.setScale(bgScale);
      const wash = this.children.getByName("wash");
      if (wash) {
        wash.setPosition(w / 2, h / 2);
        wash.setSize(w, h);
      }
      const compact = h < 500 || w < 700;
      const benchY = h - (compact ? 30 : 48);
      this.benchSprite.setPosition(w * 0.17, benchY);
      this.benchSprite.setScale(compact ? 0.72 : 1);
      this.demoCourier.setPosition(w * 0.17, benchY - (compact ? 18 : 26));
      this.applyDemoCoatingVisual(COATING_ORDER[this.demoCoatingIdx], compact ? 0.25 : 0.34);
      this.uiRoot.removeAll(true);
      const cx = w / 2;
      const topY = compact ? 18 : Math.max(36, h * 0.08);
      const panelW = Math.min(w - 32, compact ? 580 : 660);
      const panelH = compact ? Math.min(h - 24, 345) : Math.min(h - 72, 430);
      const panelY = h / 2;
      const panel = this.add.graphics();
      panel.fillStyle(16775920, 0.92);
      panel.lineStyle(3.5, 7031861, 0.9);
      panel.fillRoundedRect(cx - panelW / 2, panelY - panelH / 2, panelW, panelH, 24);
      panel.strokeRoundedRect(cx - panelW / 2, panelY - panelH / 2, panelW, panelH, 24);
      panel.fillStyle(13825279, 0.38);
      panel.fillRoundedRect(cx - panelW / 2 + 10, panelY - panelH / 2 + 10, panelW - 20, compact ? 64 : 92, 16);
      this.uiRoot.add(panel);
      const titleSize = compact ? "34px" : "50px";
      const titleY = panelY - panelH / 2 + (compact ? 34 : 46);
      const title = this.add.text(cx, titleY, "MOLECULAR COURIER", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: titleSize,
        color: "#2c4a66",
        stroke: "#fffaf0",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.uiRoot.add(title);
      const sub = this.add.text(cx, titleY + (compact ? 26 : 38), "Tune Intermolecular Forces  \u2022  Deliver Cargo Droplets", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? "13px" : "16px",
        color: "#5a4332"
      }).setOrigin(0.5);
      this.uiRoot.add(sub);
      const cardY = titleY + (compact ? 72 : 112);
      const cardGap = 12;
      const cardW = Math.min(185, (panelW - 56 - cardGap * 2) / 3);
      const cardH = compact ? 64 : 84;
      const coatingBlurbs = {
        alkane: "Wax Speed\nLow Boil Pt",
        ketone: "Polar Grip\nMid Boil Pt",
        water: "Glass Cling\nHeat Shield"
      };
      COATING_ORDER.forEach((cid, idx) => {
        const spec = COATINGS[cid];
        const x = cx + (idx - 1) * (cardW + cardGap);
        const bg = this.add.graphics();
        bg.fillStyle(16777215, 0.88);
        bg.lineStyle(2.5, spec.color, 0.95);
        bg.fillRoundedRect(x - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);
        bg.strokeRoundedRect(x - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);
        this.uiRoot.add(bg);
        const badge = this.add.text(x, cardY - cardH / 2 + (compact ? 14 : 18), `[${spec.keyNum}] ${spec.shortLabel}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? "14px" : "16px",
          color: spec.hexColor
        }).setOrigin(0.5);
        this.uiRoot.add(badge);
        const desc = this.add.text(x, cardY + (compact ? 10 : 12), coatingBlurbs[cid], {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "11px" : "13px",
          color: "#4b3626",
          align: "center",
          lineSpacing: 2
        }).setOrigin(0.5);
        this.uiRoot.add(desc);
      });
      const save = getSaveData();
      const lvlY = cardY + (compact ? 64 : 96);
      const lvlGap = 12;
      const lvlW = Math.min(185, (panelW - 56 - lvlGap * 2) / 3);
      const lvlH = compact ? 48 : 58;
      LEVELS.forEach((lvl, idx) => {
        const lx = cx + (idx - 1) * (lvlW + lvlGap);
        const isSelected = idx === this.selectedLevel;
        const stars = save.starsByLevel[lvl.id] ?? 0;
        const btnContainer = this.add.container(lx, lvlY);
        const g = this.add.graphics();
        g.fillStyle(isSelected ? 14742780 : 16248540, 1);
        g.lineStyle(isSelected ? 3 : 2, isSelected ? 2861273 : 10256484, 1);
        g.fillRoundedRect(-lvlW / 2, -lvlH / 2, lvlW, lvlH, 12);
        g.strokeRoundedRect(-lvlW / 2, -lvlH / 2, lvlW, lvlH, 12);
        const starStr = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
        const t1 = this.add.text(0, -9, `Lab ${lvl.id}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? "15px" : "17px",
          color: isSelected ? "#1a5f7a" : "#5a4332"
        }).setOrigin(0.5);
        const t2 = this.add.text(0, 11, starStr, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "13px" : "15px",
          color: stars > 0 ? "#d98a18" : "#a8947d"
        }).setOrigin(0.5);
        btnContainer.add([g, t1, t2]);
        const hit = this.add.zone(0, 0, lvlW, lvlH).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
          audio.unlockAndStartBgm(this);
          audio.playClick(this);
          this.selectedLevel = idx;
          this.buildLayout(this.scale.width, this.scale.height);
        });
        btnContainer.add(hit);
        this.uiRoot.add(btnContainer);
      });
      const playY = lvlY + (compact ? 64 : 90);
      const playW = compact ? 210 : 250;
      const playH = compact ? 48 : 58;
      const playBtn = this.add.container(cx, playY);
      const playBg = this.add.graphics();
      const drawPlayBg = (hover) => {
        playBg.clear();
        playBg.fillStyle(hover ? 2266564 : 2861273, 1);
        playBg.lineStyle(3.5, 1793144, 1);
        playBg.fillRoundedRect(-playW / 2, -playH / 2, playW, playH, 18);
        playBg.strokeRoundedRect(-playW / 2, -playH / 2, playW, playH, 18);
      };
      drawPlayBg(false);
      const playLabel = this.add.text(0, 0, "START DELIVERY", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? "21px" : "25px",
        color: "#ffffff",
        stroke: "#1b5c78",
        strokeThickness: 4
      }).setOrigin(0.5);
      const playHit = this.add.zone(0, 0, playW, playH).setInteractive({ useHandCursor: true }).on("pointerover", () => drawPlayBg(true)).on("pointerout", () => drawPlayBg(false)).on("pointerdown", () => this.launchGame());
      playBtn.add([playBg, playLabel, playHit]);
      this.uiRoot.add(playBtn);
      const hintStr = isCoarsePointer() ? "Touch D-Pad to move  \u2022  Jump / Swap / Solvent buttons  \u2022  Tap coating pills" : "A/D or Arrows: Move  \u2022  Space/W: Jump  \u2022  1/2/3 or Q/E: Swap Coating  \u2022  F/Shift: Solvent Capsule";
      const hint = this.add.text(cx, playY + (compact ? 38 : 50), hintStr, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? "11px" : "13px",
        color: "#6b5340",
        align: "center",
        wordWrap: { width: panelW - 36 }
      }).setOrigin(0.5);
      this.uiRoot.add(hint);
    }
    applyDemoCoatingVisual(c, baseScale) {
      const spec = COATINGS[c];
      this.demoCourier.setTexture(spec.textureKey);
      const s = baseScale * spec.baseScaleFactor;
      this.demoCourier.setScale(s, s);
    }
    launchGame() {
      if (this.starting) return;
      this.starting = true;
      audio.unlockAndStartBgm(this);
      audio.playClick(this);
      this.scene.start("GameScene", { levelIndex: this.selectedLevel });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.bgTile.tilePositionX += 18 * dt;
      const { width, height } = this.scale;
      for (const b of this.bubbles) {
        b.phase += dt * 1.4;
        b.g.y -= b.vy * dt;
        b.g.x += Math.sin(b.phase) * b.sway * dt;
        if (b.g.y < -30) {
          b.g.y = height + 30;
          b.g.x = Math.random() * width;
        }
      }
      this.demoBounceTime += dt * 4.2;
      this.demoSwapTimer += dt;
      const compact = height < 500 || width < 700;
      const baseScale = compact ? 0.25 : 0.34;
      if (this.demoSwapTimer > 2.2) {
        this.demoSwapTimer = 0;
        this.demoCoatingIdx = (this.demoCoatingIdx + 1) % COATING_ORDER.length;
        this.applyDemoCoatingVisual(COATING_ORDER[this.demoCoatingIdx], baseScale);
      }
      const spec = COATINGS[COATING_ORDER[this.demoCoatingIdx]];
      const s = baseScale * spec.baseScaleFactor;
      const sq = Math.sin(this.demoBounceTime) * 0.08;
      this.demoCourier.setScale(s * (1 - sq), s * (1 + sq));
    }
    updateWindowGameHandle() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 3,
          levelIndex: this.selectedLevel,
          coating: "water",
          swapsUsed: 0,
          perfectSwaps: 0,
          heat: 0,
          frozen: false,
          enzymeTimer: 0,
          surgePhase: "idle",
          player: null
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.update(this.time.now + i * 16.67, 16.67);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startLevel: (idx) => {
          this.selectedLevel = import_phaser2.default.Math.Clamp(idx, 0, LEVELS.length - 1);
          this.launchGame();
        }
      };
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var PLAYER_BODY_W = 34;
  var PLAYER_BODY_H = 42;
  var VISUAL_BASE_SCALE = 58 / 248;
  var FROZEN_VISUAL_SCALE = 72 / 740;
  var BASE_MOVE_SPEED = 270;
  var JUMP_VY = -590;
  var WALL_JUMP_VX = 325;
  var WALL_JUMP_VY = -565;
  var GameScene = class extends import_phaser3.default.Scene {
    levelIndex = 0;
    level;
    // World & parallax
    bgTile;
    uiCamera;
    platforms;
    platformDefs = [];
    // Player physics anchor + decoupled visual sprite
    playerAnchor;
    playerBody;
    playerSprite;
    playerAura;
    playerShine;
    // Goal
    goalSprite;
    goalHalo;
    // Entities
    heatZones = [];
    cryoZones = [];
    enzymes = [];
    checkpoints = [];
    capsules = [];
    particles = [];
    // Gameplay state
    screenState = "playing";
    coating = "water";
    facing = 1;
    score = 0;
    lives = 3;
    swapsUsed = 0;
    perfectSwaps = 0;
    swapCooldown = 0;
    capsuleCooldown = 0;
    enzymeTimer = 0;
    heat = 0;
    frozen = false;
    freezeThawProgress = 0;
    invulnTimer = 0;
    spawnPos = { x: 100, y: 700 };
    // Movement feel
    coyoteTimer = 0;
    jumpBufferTimer = 0;
    wallClingDir = 0;
    // -1 left wall, 1 right wall, 0 none
    wallClingSurface = null;
    groundSurface = "bench";
    wasGrounded = false;
    wasClinging = false;
    wallJumpLockTimer = 0;
    squashX = 1;
    squashY = 1;
    // Thermal surge state
    surgeTimer = 0;
    surgePhase = "idle";
    surgeOverlay;
    // Input
    cursors;
    keys;
    prevGamepadButtons = [];
    // HUD (screen-space, scrollFactor 0)
    hudRoot;
    levelBadgeText;
    scoreText;
    livesText;
    swapsText;
    heatBarBg;
    heatBarFill;
    heatBarLabel;
    surgeBanner;
    surgeBannerText;
    enzymeBanner;
    frozenPrompt;
    coatingPills = /* @__PURE__ */ new Map();
    solventPill;
    muteBtnText;
    modalRoot;
    // Resize tracking
    hudHeatRect = { x: 0, y: 0, w: 180, h: 14 };
    constructor() {
      super("GameScene");
    }
    init(data) {
      this.levelIndex = import_phaser3.default.Math.Clamp(data?.levelIndex ?? 0, 0, LEVELS.length - 1);
      this.level = LEVELS[this.levelIndex];
      this.screenState = "playing";
      this.coating = this.level.startCoating;
      this.facing = 1;
      this.score = data?.score ?? 0;
      this.lives = 3;
      this.swapsUsed = 0;
      this.perfectSwaps = 0;
      this.swapCooldown = 0;
      this.capsuleCooldown = 0;
      this.enzymeTimer = 0;
      this.heat = 0;
      this.frozen = false;
      this.freezeThawProgress = 0;
      this.invulnTimer = 0;
      this.spawnPos = { ...this.level.spawn };
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.wallClingDir = 0;
      this.wallClingSurface = null;
      this.groundSurface = "bench";
      this.wasGrounded = false;
      this.wasClinging = false;
      this.wallJumpLockTimer = 0;
      this.squashX = 1;
      this.squashY = 1;
      this.surgeTimer = 0;
      this.surgePhase = "idle";
      this.platformDefs = [];
      this.heatZones = [];
      this.cryoZones = [];
      this.enzymes = [];
      this.checkpoints = [];
      this.capsules = [];
      this.particles = [];
      this.coatingPills = /* @__PURE__ */ new Map();
      this.prevGamepadButtons = [];
    }
    create() {
      setTouchGamepad(true);
      this.cameras.main.setBackgroundColor("#f5ebd6");
      this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight + 220);
      const { width, height } = this.scale;
      this.bgTile = this.add.tileSprite(width / 2, height / 2, width, height, "lab_bg").setScrollFactor(0).setDepth(0);
      this.platforms = this.physics.add.staticGroup();
      this.buildPlatforms();
      this.buildSignposts();
      this.buildHeatZones();
      this.buildCryoZones();
      this.buildEnzymes();
      this.buildCheckpoints();
      this.buildGoal();
      this.buildPlayer();
      this.surgeOverlay = this.add.rectangle(width / 2, height / 2, width, height, 16743209, 0).setScrollFactor(0).setDepth(45);
      this.physics.add.collider(this.playerAnchor, this.platforms);
      this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
      this.cameras.main.startFollow(this.playerAnchor, true, 0.11, 0.11, 0, 24);
      this.setupInputs();
      this.hudRoot = this.add.container(0, 0).setDepth(60);
      this.modalRoot = this.add.container(0, 0).setDepth(80);
      this.uiCamera = this.cameras.add(0, 0, width, height);
      this.uiCamera.setScroll(0, 0);
      this.uiCamera.setZoom(1);
      const uiObjects = /* @__PURE__ */ new Set([
        this.surgeOverlay,
        this.hudRoot,
        this.modalRoot
      ]);
      this.cameras.main.ignore([this.surgeOverlay, this.hudRoot, this.modalRoot]);
      for (const child of this.children.list) {
        if (!uiObjects.has(child)) {
          this.uiCamera.ignore(child);
        }
      }
      this.buildHud(width, height);
      this.applyCameraAndBgLayout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        setTouchGamepad(false);
      });
      this.input.once("pointerdown", () => audio.unlockAndStartBgm(this));
      this.input.keyboard?.once("keydown", () => audio.unlockAndStartBgm(this));
      this.syncWindowGameHandle();
    }
    setupInputs() {
      const kb = this.input.keyboard;
      this.cursors = kb.createCursorKeys();
      this.keys = {
        A: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A),
        D: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D),
        W: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W),
        SPACE: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE),
        ONE: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.ONE),
        TWO: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.TWO),
        THREE: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.THREE),
        Q: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.Q),
        E: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.E),
        TAB: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.TAB),
        F: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.F),
        SHIFT: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SHIFT),
        R: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.R)
      };
      kb.on("keydown-TAB", (e) => {
        e.preventDefault();
        this.cycleCoating(1);
      });
      kb.on("keydown-ONE", () => this.trySwapCoating("alkane"));
      kb.on("keydown-TWO", () => this.trySwapCoating("ketone"));
      kb.on("keydown-THREE", () => this.trySwapCoating("water"));
      kb.on("keydown-Q", () => this.cycleCoating(-1));
      kb.on("keydown-E", () => this.cycleCoating(1));
      kb.on("keydown-F", () => this.dropSolventCapsule());
      kb.on("keydown-SHIFT", () => this.dropSolventCapsule());
      kb.on("keydown-R", () => {
        if (this.screenState === "playing") {
          audio.playClick(this);
          this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
        }
      });
      kb.on("keydown-SPACE", () => this.onJumpPressed());
      kb.on("keydown-W", () => this.onJumpPressed());
      kb.on("keydown-UP", () => this.onJumpPressed());
    }
    buildPlatforms() {
      for (const p of this.level.platforms) {
        const rect = new import_phaser3.default.Geom.Rectangle(p.x, p.y, p.w, p.h);
        this.platformDefs.push({ rect, surface: p.surface });
        const physRect = this.add.rectangle(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, 0, 0);
        this.platforms.add(physRect);
        const body = physRect.body;
        body.setSize(p.w, p.h);
        body.updateFromGameObject();
        physRect.setData("surface", p.surface);
        const texKey = p.surface === "bench" ? "tile_bench" : p.surface === "wax" ? "tile_wax_slide" : p.surface === "polar" ? "tile_polar_panel" : "tile_glass_wall";
        if (p.surface === "glass" || p.surface === "polar") {
          const fillCol = p.surface === "glass" ? 13825279 : 15324407;
          const rimCol = p.surface === "glass" ? 2861273 : 10769604;
          const base = this.add.graphics().setDepth(9);
          base.fillStyle(fillCol, 0.72);
          base.fillRoundedRect(p.x, p.y, p.w, p.h, 6);
          const tileImg = this.add.tileSprite(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, texKey).setDepth(10);
          if (p.surface === "polar") {
            const sx = p.w / 137;
            tileImg.setTileScale(sx, sx);
            tileImg.setTilePosition(59, 0);
          } else {
            const sx = p.w / 33;
            tileImg.setTileScale(sx, sx);
            tileImg.setTilePosition(15, 0);
          }
          const rim = this.add.graphics().setDepth(11);
          rim.lineStyle(2.5, rimCol, 0.78);
          rim.strokeRoundedRect(p.x, p.y, p.w, p.h, 6);
        } else {
          if (p.surface === "wax") {
            const waxBase = this.add.graphics().setDepth(9);
            waxBase.fillStyle(16507555, 0.92);
            waxBase.fillRoundedRect(p.x, p.y, p.w, p.h, 6);
          }
          const tileImg = this.add.tileSprite(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, texKey).setDepth(10);
          const src = this.textures.get(texKey).getSourceImage();
          if (p.surface === "wax") {
            const sy = p.h / 71;
            tileImg.setTileScale(sy, sy);
            tileImg.setTilePosition(0, 52);
            const sheen = this.add.graphics().setDepth(11);
            sheen.lineStyle(2.5, 15114544, 0.85);
            sheen.strokeRoundedRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2, 6);
          } else if (src && src.height > 0) {
            const s = p.h / src.height;
            tileImg.setTileScale(s, s);
          }
        }
      }
    }
    buildSignposts() {
      for (const s of this.level.signposts) {
        const container2 = this.add.container(s.x, s.y).setDepth(8);
        const txt = this.add.text(0, 0, s.text, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "13px",
          color: "#4b3626",
          align: "center",
          wordWrap: { width: 220 }
        }).setOrigin(0.5);
        const padX = 12;
        const padY = 6;
        const bw = txt.width + padX * 2;
        const bh = txt.height + padY * 2;
        const bg = this.add.graphics();
        bg.fillStyle(16775920, 0.9);
        bg.lineStyle(2, 9399888, 0.85);
        bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        container2.add([bg, txt]);
      }
    }
    buildHeatZones() {
      for (const hz of this.level.heatZones) {
        const gfx = this.add.graphics().setDepth(12);
        const burner = this.add.image(hz.x + hz.w / 2, hz.burnerY, "bunsen_vent").setOrigin(0.5, 1).setScale(0.28).setDepth(14);
        this.heatZones.push({
          ...hz,
          gfx,
          burner,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    buildCryoZones() {
      for (const cz of this.level.cryoZones) {
        const gfx = this.add.graphics().setDepth(12);
        const nozzle = this.add.image(cz.x + cz.w / 2, cz.y + 8, "cryo_nozzle").setOrigin(0.5, 0.5).setScale(0.22).setAngle(90).setDepth(14);
        const label = this.add.text(cz.x + cz.w / 2, cz.y + 34, "CRYO", {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: "12px",
          color: "#1b6485",
          stroke: "#eaf9ff",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(15);
        this.cryoZones.push({
          ...cz,
          meltedTimer: 0,
          gfx,
          nozzle,
          label,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    buildEnzymes() {
      for (const ez of this.level.enzymes) {
        const halo = this.add.circle(ez.x, ez.y, 26, 5686392, 0.24).setStrokeStyle(2, 5686392, 0.55).setDepth(15);
        const sprite = this.add.image(ez.x, ez.y, "enzyme_flask").setScale(0.22).setDepth(16);
        this.enzymes.push({
          x: ez.x,
          y: ez.y,
          collected: false,
          sprite,
          halo,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    buildCheckpoints() {
      for (const cp of this.level.checkpoints) {
        const flag = this.add.graphics().setDepth(13);
        this.drawCheckpointFlag(flag, cp.x, cp.y, false);
        this.checkpoints.push({
          x: cp.x,
          y: cp.y,
          activated: false,
          flag
        });
      }
    }
    drawCheckpointFlag(g, x, y, active) {
      g.clear();
      g.lineStyle(3, 7031861, 1);
      g.lineBetween(x, y + 50, x, y - 6);
      g.fillStyle(active ? 2861273 : 13351069, 1);
      g.fillTriangle(x, y - 6, x + 28, y + 5, x, y + 16);
      g.lineStyle(2, 4929062, 0.8);
      g.strokeTriangle(x, y - 6, x + 28, y + 5, x, y + 16);
    }
    buildGoal() {
      const { x, y } = this.level.goal;
      this.goalHalo = this.add.circle(x, y + 10, 52, 15911244, 0.22).setStrokeStyle(2.5, 2861273, 0.55).setDepth(14);
      this.goalSprite = this.add.image(x, y + 66, "goal_flask").setOrigin(0.5, 1).setScale(0.46).setDepth(16);
      this.add.text(x, y - 54, "DELIVERY FLASK", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "14px",
        color: "#2c4a66",
        stroke: "#fffaf0",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(17);
    }
    buildPlayer() {
      this.playerAnchor = this.add.rectangle(
        this.spawnPos.x,
        this.spawnPos.y,
        PLAYER_BODY_W,
        PLAYER_BODY_H,
        0,
        0
      );
      this.physics.add.existing(this.playerAnchor);
      this.playerBody = this.playerAnchor.body;
      this.playerBody.setSize(PLAYER_BODY_W, PLAYER_BODY_H);
      this.playerBody.setCollideWorldBounds(true);
      this.playerBody.setMaxVelocity(520, 780);
      this.playerAura = this.add.circle(this.spawnPos.x, this.spawnPos.y, 32, COATINGS[this.coating].color, 0.16).setDepth(19);
      this.playerSprite = this.add.sprite(this.spawnPos.x, this.spawnPos.y + PLAYER_BODY_H / 2, COATINGS[this.coating].textureKey).setOrigin(0.5, 1).setDepth(20);
      this.playerShine = this.add.ellipse(this.spawnPos.x + 6, this.spawnPos.y - 8, 12, 7, 16777215, 0.55).setAngle(-28).setDepth(21);
      this.applyPlayerTexture();
    }
    applyPlayerTexture() {
      if (this.frozen) {
        this.playerSprite.stop();
        this.playerSprite.setTexture("courier_frozen");
        this.playerAura.setFillStyle(9167615, 0.3);
        return;
      }
      const spec = COATINGS[this.coating];
      this.playerAura.setFillStyle(spec.color, this.enzymeTimer > 0 ? 0.32 : 0.16);
      if (this.coating === "water" && Math.abs(this.playerBody.velocity.x) > 35 && this.playerBody.blocked.down) {
        if (this.playerSprite.anims.currentAnim?.key !== "courier_water_hop") {
          this.playerSprite.play("courier_water_hop");
        }
      } else {
        this.playerSprite.stop();
        this.playerSprite.setTexture(spec.textureKey);
      }
    }
    buildHud(w, h) {
      this.hudRoot.removeAll(true);
      this.coatingPills.clear();
      const compact = h < 500 || w < 720;
      const pad = compact ? 12 : 16;
      const leftSafe = isCoarsePointer() ? 58 : pad;
      const tlW = compact ? 225 : 275;
      const tlH = compact ? 54 : 64;
      const tlBg = this.add.graphics();
      tlBg.fillStyle(16775920, 0.92);
      tlBg.lineStyle(2.5, 7031861, 0.85);
      tlBg.fillRoundedRect(leftSafe, pad, tlW, tlH, 14);
      tlBg.strokeRoundedRect(leftSafe, pad, tlW, tlH, 14);
      this.hudRoot.add(tlBg);
      this.levelBadgeText = this.add.text(leftSafe + 12, pad + 7, this.level.title, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? "14px" : "16px",
        color: "#2c4a66"
      });
      this.livesText = this.add.text(leftSafe + 12, pad + (compact ? 28 : 34), "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? "13px" : "15px",
        color: "#1b6485"
      });
      this.scoreText = this.add.text(leftSafe + tlW - 12, pad + (compact ? 28 : 34), "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? "14px" : "16px",
        color: "#5a4332"
      }).setOrigin(1, 0);
      this.hudRoot.add([this.levelBadgeText, this.livesText, this.scoreText]);
      const heatW = compact ? 140 : 190;
      const heatH = 14;
      const heatX = w / 2 - heatW / 2;
      const heatY = pad + 26;
      this.hudHeatRect = { x: heatX, y: heatY, w: heatW, h: heatH };
      const heatPlate = this.add.graphics();
      heatPlate.fillStyle(16775920, 0.9);
      heatPlate.lineStyle(2, 9399888, 0.8);
      heatPlate.fillRoundedRect(heatX - 10, pad, heatW + 20, 48, 12);
      heatPlate.strokeRoundedRect(heatX - 10, pad, heatW + 20, 48, 12);
      this.hudRoot.add(heatPlate);
      this.heatBarLabel = this.add.text(w / 2, pad + 11, "THERMAL HEAT", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "12px",
        color: "#8f4722"
      }).setOrigin(0.5);
      this.heatBarBg = this.add.graphics();
      this.heatBarBg.fillStyle(15260872, 1);
      this.heatBarBg.fillRoundedRect(heatX, heatY, heatW, heatH, 7);
      this.heatBarFill = this.add.graphics();
      this.hudRoot.add([this.heatBarLabel, this.heatBarBg, this.heatBarFill]);
      const trW = compact ? 200 : 240;
      const trH = compact ? 54 : 64;
      const trX = w - pad - trW;
      const trBg = this.add.graphics();
      trBg.fillStyle(16775920, 0.92);
      trBg.lineStyle(2.5, 7031861, 0.85);
      trBg.fillRoundedRect(trX, pad, trW, trH, 14);
      trBg.strokeRoundedRect(trX, pad, trW, trH, 14);
      this.hudRoot.add(trBg);
      this.swapsText = this.add.text(trX + 12, pad + 7, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? "13px" : "15px",
        color: "#4b3626"
      });
      this.hudRoot.add(this.swapsText);
      const btnY = pad + (compact ? 38 : 44);
      const makeSmallBtn = (bx, label, onClick) => {
        const bw = compact ? 54 : 64;
        const bh = 24;
        const c = this.add.container(bx, btnY);
        const g = this.add.graphics();
        g.fillStyle(15918800, 1);
        g.lineStyle(1.8, 9399888, 1);
        g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
        g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
        const t = this.add.text(0, 0, label, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "11px",
          color: "#4b3626"
        }).setOrigin(0.5);
        const z = this.add.zone(0, 0, bw, bh).setInteractive({ useHandCursor: true }).setScrollFactor(0).on("pointerdown", () => {
          audio.unlockAndStartBgm(this);
          audio.playClick(this);
          onClick();
        });
        c.add([g, t, z]);
        this.hudRoot.add(c);
        return t;
      };
      this.muteBtnText = makeSmallBtn(
        trX + (compact ? 36 : 42),
        audio.isMuted() ? "Muted" : "Sound",
        () => {
          const m = audio.toggleMute(this);
          this.muteBtnText.setText(m ? "Muted" : "Sound");
        }
      );
      makeSmallBtn(trX + trW / 2, "Reset", () => {
        this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
      });
      makeSmallBtn(trX + trW - (compact ? 36 : 42), "Menu", () => {
        this.scene.start("TitleScene");
      });
      this.surgeBanner = this.add.container(w / 2, pad + 72).setVisible(false);
      const sbBg = this.add.graphics();
      sbBg.fillStyle(14240542, 0.94);
      sbBg.lineStyle(2.5, 16773314, 1);
      sbBg.fillRoundedRect(-195, -18, 390, 36, 12);
      sbBg.strokeRoundedRect(-195, -18, 390, 36, 12);
      this.surgeBannerText = this.add.text(0, 0, "THERMAL SURGE! Switch to [3] H-Bond!", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? "14px" : "16px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.surgeBanner.add([sbBg, this.surgeBannerText]);
      this.hudRoot.add(this.surgeBanner);
      this.enzymeBanner = this.add.text(w / 2, pad + 108, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "15px",
        color: "#1d7a3e",
        stroke: "#fffaf0",
        strokeThickness: 4
      }).setOrigin(0.5).setVisible(false);
      this.hudRoot.add(this.enzymeBanner);
      this.frozenPrompt = this.add.text(w / 2, h / 2 - 70, "FROZEN! Press [F] / [Shift] for Solvent Capsule!", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? "16px" : "20px",
        color: "#1b5c78",
        stroke: "#ffffff",
        strokeThickness: 5
      }).setOrigin(0.5).setVisible(false);
      this.hudRoot.add(this.frozenPrompt);
      const pillH = compact ? 44 : 52;
      const pillW = compact ? 84 : 114;
      const gap = compact ? 6 : 10;
      const totalW = pillW * 4 + gap * 3;
      const startX = w / 2 - totalW / 2 + pillW / 2;
      const pillY = h - pad - pillH / 2;
      COATING_ORDER.forEach((cid, idx) => {
        const spec = COATINGS[cid];
        const px = startX + idx * (pillW + gap);
        const c = this.add.container(px, pillY);
        const bg = this.add.graphics();
        const title = this.add.text(0, -8, `[${spec.keyNum}] ${spec.shortLabel}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? "12px" : "14px",
          color: spec.hexColor
        }).setOrigin(0.5);
        const sub = this.add.text(0, 10, compact ? spec.forceName.split(" ")[0] : spec.forceName, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "9px" : "10px",
          color: "#5a4332"
        }).setOrigin(0.5);
        const hit = this.add.zone(0, 0, pillW, pillH).setInteractive({ useHandCursor: true }).setScrollFactor(0).on("pointerdown", () => {
          audio.unlockAndStartBgm(this);
          this.trySwapCoating(cid);
        });
        c.add([bg, title, sub, hit]);
        this.hudRoot.add(c);
        this.coatingPills.set(cid, { container: c, bg, w: pillW, h: pillH });
      });
      const sx = startX + 3 * (pillW + gap);
      const sc = this.add.container(sx, pillY);
      const sbg = this.add.graphics();
      const stitle = this.add.text(0, -8, "[F] Solvent", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? "12px" : "14px",
        color: "#c9522e"
      }).setOrigin(0.5);
      const ssub = this.add.text(0, 10, "Melt Ice", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? "9px" : "10px",
        color: "#5a4332"
      }).setOrigin(0.5);
      const shit = this.add.zone(0, 0, pillW, pillH).setInteractive({ useHandCursor: true }).setScrollFactor(0).on("pointerdown", () => {
        audio.unlockAndStartBgm(this);
        this.dropSolventCapsule();
      });
      sc.add([sbg, stitle, ssub, shit]);
      this.hudRoot.add(sc);
      this.solventPill = { container: sc, bg: sbg, label: ssub, w: pillW, h: pillH };
      this.hudRoot.setScrollFactor(0, 0, true);
      this.refreshHudVisuals();
    }
    refreshHudVisuals() {
      const drops = "\u{1F4A7}".repeat(Math.max(0, this.lives)) + "\u25CB".repeat(Math.max(0, 3 - this.lives));
      this.livesText.setText(`Cargo: ${drops}`);
      this.scoreText.setText(`${this.score} pts`);
      const starTarget = this.swapsUsed <= this.level.parSwaps3Star ? "\u2605\u2605\u2605" : this.swapsUsed <= this.level.parSwaps2Star ? "\u2605\u2605\u2606" : "\u2605\u2606\u2606";
      this.swapsText.setText(`Swaps: ${this.swapsUsed}  ${starTarget}`);
      this.heatBarFill.clear();
      const ratio = import_phaser3.default.Math.Clamp(this.heat / 100, 0, 1);
      if (ratio > 0.01) {
        const col = ratio > 0.7 ? 14235678 : ratio > 0.35 ? 15108654 : 15907147;
        this.heatBarFill.fillStyle(col, 1);
        this.heatBarFill.fillRoundedRect(
          this.hudHeatRect.x + 2,
          this.hudHeatRect.y + 2,
          Math.max(6, (this.hudHeatRect.w - 4) * ratio),
          this.hudHeatRect.h - 4,
          5
        );
      }
      for (const [cid, pill] of this.coatingPills.entries()) {
        const spec = COATINGS[cid];
        const active = cid === this.coating;
        pill.bg.clear();
        pill.bg.fillStyle(active ? 16777215 : 16248540, active ? 0.98 : 0.85);
        pill.bg.lineStyle(active ? 3.5 : 2, active ? spec.color : 10718066, 1);
        pill.bg.fillRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 12);
        pill.bg.strokeRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 12);
        pill.container.setScale(active ? 1.06 : 0.96);
      }
      if (this.solventPill) {
        const ready = this.capsuleCooldown <= 0;
        this.solventPill.bg.clear();
        this.solventPill.bg.fillStyle(ready ? 16774123 : 15063752, 0.94);
        this.solventPill.bg.lineStyle(ready ? 3 : 2, ready ? 14245686 : 10061686, 1);
        this.solventPill.bg.fillRoundedRect(
          -this.solventPill.w / 2,
          -this.solventPill.h / 2,
          this.solventPill.w,
          this.solventPill.h,
          12
        );
        this.solventPill.bg.strokeRoundedRect(
          -this.solventPill.w / 2,
          -this.solventPill.h / 2,
          this.solventPill.w,
          this.solventPill.h,
          12
        );
        this.solventPill.label.setText(ready ? "Ready!" : `${this.capsuleCooldown.toFixed(1)}s`);
      }
    }
    handleResize(gameSize) {
      if (!this.scene.isActive()) return;
      this.applyCameraAndBgLayout(gameSize.width, gameSize.height);
      this.buildHud(gameSize.width, gameSize.height);
      if (this.screenState !== "playing") {
        this.modalRoot.removeAll(true);
        if (this.screenState === "levelcomplete") {
          this.showLevelCompleteModal();
        } else if (this.screenState === "gameover") {
          this.showGameOverModal();
        }
      }
    }
    applyCameraAndBgLayout(w, h) {
      const zoom = import_phaser3.default.Math.Clamp(Math.min(w / 1080, h / 620), 0.72, 1.15);
      this.cameras.main.setZoom(zoom);
      if (this.uiCamera) {
        this.uiCamera.setSize(w, h);
        this.uiCamera.setScroll(0, 0);
        this.uiCamera.setZoom(1);
      }
      const viewW = w / zoom;
      const viewH = h / zoom;
      const bgScale = Math.max(viewW / 2048, viewH / 1024);
      this.bgTile.setPosition(w / 2, h / 2);
      this.bgTile.setSize(viewW / bgScale + 4, viewH / bgScale + 4);
      this.bgTile.setScale(bgScale);
      this.surgeOverlay.setPosition(w / 2, h / 2);
      this.surgeOverlay.setSize(w, h);
    }
    cycleCoating(delta) {
      const idx = COATING_ORDER.indexOf(this.coating);
      const next = COATING_ORDER[(idx + delta + COATING_ORDER.length) % COATING_ORDER.length];
      this.trySwapCoating(next);
    }
    trySwapCoating(target) {
      if (this.screenState !== "playing" || target === this.coating) return;
      if (this.frozen) {
        this.spawnFloatingText(this.playerAnchor.x, this.playerAnchor.y - 36, "Thaw First [F]!", "#1b6485");
        return;
      }
      if (this.swapCooldown > 0 && this.enzymeTimer <= 0) return;
      const prev = this.coating;
      this.coating = target;
      this.swapCooldown = this.enzymeTimer > 0 ? 0.05 : 0.36;
      const isPerfect = this.evaluatePerfectSwap(prev, target);
      if (isPerfect) {
        this.perfectSwaps += 1;
        this.score += 150;
        audio.playPerfectChime(this);
        this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, COATINGS[target].color, true);
        this.spawnFloatingText(this.playerAnchor.x, this.playerAnchor.y - 44, "PERFECT SWAP! +150", COATINGS[target].hexColor);
      } else {
        this.swapsUsed += 1;
        audio.playSwap(this, target);
        this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, COATINGS[target].color, false);
      }
      this.squashX = 1.24;
      this.squashY = 0.78;
      this.applyPlayerTexture();
      this.refreshHudVisuals();
    }
    evaluatePerfectSwap(_prev, target) {
      const px = this.playerAnchor.x;
      const py = this.playerAnchor.y;
      if (target === "water") {
        if (this.surgePhase === "warning" || this.surgePhase === "active") return true;
        for (const hz of this.heatZones) {
          if (px >= hz.x - 55 && px <= hz.x + hz.w + 55 && py >= hz.y - 30 && py <= hz.y + hz.h + 30) {
            return true;
          }
        }
        if (this.wallClingSurface === "glass") return true;
      }
      if (target === "alkane" && this.groundSurface === "wax") return true;
      if (target === "ketone") {
        if (this.wallClingSurface === "polar") return true;
        for (const cz of this.cryoZones) {
          if (cz.meltedTimer <= 0 && px >= cz.x - 50 && px <= cz.x + cz.w + 50 && py >= cz.y - 30 && py <= cz.y + cz.h + 30) {
            return true;
          }
        }
      }
      return false;
    }
    dropSolventCapsule() {
      if (this.screenState !== "playing") return;
      if (this.capsuleCooldown > 0) return;
      this.capsuleCooldown = this.enzymeTimer > 0 ? 0.85 : 2.1;
      audio.playCapsule(this);
      if (this.frozen) {
        this.thawPlayer(true);
        for (const cz of this.cryoZones) {
          const dx = this.playerAnchor.x - (cz.x + cz.w / 2);
          const dy = this.playerAnchor.y - (cz.y + cz.h / 2);
          if (Math.hypot(dx, dy) < 160) {
            this.meltCryoZone(cz);
          }
        }
        this.refreshHudVisuals();
        return;
      }
      const spr = this.add.image(this.playerAnchor.x + this.facing * 18, this.playerAnchor.y - 4, "solvent_capsule").setScale(0.14).setDepth(22);
      this.uiCamera?.ignore(spr);
      this.capsules.push({
        sprite: spr,
        vx: this.facing * 240 + this.playerBody.velocity.x * 0.25,
        vy: -150,
        life: 1.5
      });
      this.refreshHudVisuals();
    }
    onJumpPressed() {
      if (this.screenState !== "playing") return;
      if (this.frozen) {
        this.freezeThawProgress += 0.36;
        this.squashX = 1.12;
        this.squashY = 0.9;
        if (this.freezeThawProgress >= 1) {
          this.thawPlayer(false);
        }
        return;
      }
      this.jumpBufferTimer = 0.13;
    }
    thawPlayer(fromSolvent) {
      this.frozen = false;
      this.freezeThawProgress = 0;
      this.frozenPrompt.setVisible(false);
      audio.playMelt(this);
      this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, fromSolvent ? 15232067 : 6476543, true);
      if (fromSolvent) {
        this.score += 100;
        this.spawnFloatingText(this.playerAnchor.x, this.playerAnchor.y - 40, "MELTED! +100", "#d95f36");
      }
      this.applyPlayerTexture();
    }
    meltCryoZone(cz) {
      cz.meltedTimer = 6.5;
      audio.playMelt(this);
      this.spawnWatercolorRipple(cz.x + cz.w / 2, cz.y + cz.h / 2, 15232067, true);
      this.score += 100;
      this.spawnFloatingText(cz.x + cz.w / 2, cz.y + 20, "ICE MELTED! +100", "#d95f36");
    }
    spawnWatercolorRipple(x, y, color, large) {
      const ring = this.add.circle(x, y, 14, color, 0.25).setStrokeStyle(large ? 4.5 : 3, color, 0.9).setDepth(28);
      this.uiCamera?.ignore(ring);
      this.tweens.add({
        targets: ring,
        radius: large ? 88 : 50,
        alpha: 0,
        duration: large ? 480 : 300,
        ease: "Cubic.Out",
        onComplete: () => ring.destroy()
      });
      const count = large ? 12 : 6;
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = (large ? 110 : 70) + Math.random() * 80;
        this.spawnParticle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd - 30, color, large ? 6 : 4, 0.45);
      }
    }
    spawnParticle(x, y, vx, vy, color, radius, life) {
      if (this.particles.length > 75) return;
      const g = this.add.circle(x, y, radius, color, 0.72).setDepth(24);
      this.uiCamera?.ignore(g);
      this.particles.push({ g, vx, vy, life, maxLife: life, grow: 0.4 });
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "16px",
        color,
        stroke: "#fffaf0",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(35);
      this.uiCamera?.ignore(txt);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 850,
        ease: "Quad.Out",
        onComplete: () => txt.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.bgTile.tilePositionX = this.cameras.main.scrollX * 0.25;
      this.updateParticles(dt);
      if (this.screenState !== "playing") return;
      this.pollHardwareGamepad();
      if (this.swapCooldown > 0) this.swapCooldown = Math.max(0, this.swapCooldown - dt);
      if (this.capsuleCooldown > 0) this.capsuleCooldown = Math.max(0, this.capsuleCooldown - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.wallJumpLockTimer > 0) this.wallJumpLockTimer = Math.max(0, this.wallJumpLockTimer - dt);
      if (this.enzymeTimer > 0) {
        this.enzymeTimer = Math.max(0, this.enzymeTimer - dt);
        this.enzymeBanner.setVisible(this.enzymeTimer > 0);
        if (this.enzymeTimer > 0) {
          this.enzymeBanner.setText(`ENZYME CATALYST! Instant Swaps (${this.enzymeTimer.toFixed(1)}s)`);
        }
      }
      this.detectSurroundingSurfaces();
      this.updatePlayerMovement(dt);
      this.updateThermalSurge(dt);
      this.updateHeatZones(dt);
      this.updateCryoZones(dt);
      this.updateCapsules(dt);
      this.updateEnzymes(dt);
      this.updateCheckpoints();
      this.checkGoalReached();
      if (this.playerAnchor.y > this.level.worldHeight + 110) {
        this.handleEvaporateOrFall("Fell off the lab bench!");
      }
      this.updatePlayerVisuals(dt);
      this.refreshHudVisuals();
      this.syncWindowGameHandle();
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const gp = pads[0];
      if (!gp) return;
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (justPressed(0)) this.onJumpPressed();
      if (justPressed(1) || justPressed(2)) this.dropSolventCapsule();
      if (justPressed(4)) this.cycleCoating(-1);
      if (justPressed(5)) this.cycleCoating(1);
      this.prevGamepadButtons = gp.buttons.map((b) => b.pressed);
    }
    detectSurroundingSurfaces() {
      const px = this.playerAnchor.x;
      const py = this.playerAnchor.y;
      const halfW = PLAYER_BODY_W / 2;
      const halfH = PLAYER_BODY_H / 2;
      this.groundSurface = "bench";
      this.wallClingDir = 0;
      this.wallClingSurface = null;
      for (const p of this.platformDefs) {
        const r = p.rect;
        if (this.playerBody.blocked.down && px + halfW - 4 > r.left && px - halfW + 4 < r.right && Math.abs(py + halfH - r.top) < 12) {
          this.groundSurface = p.surface;
        }
        if (py + halfH - 6 > r.top && py - halfH + 6 < r.bottom) {
          if (Math.abs(px - halfW - r.right) < 8) {
            this.wallClingDir = -1;
            this.wallClingSurface = p.surface;
          } else if (Math.abs(px + halfW - r.left) < 8) {
            this.wallClingDir = 1;
            this.wallClingSurface = p.surface;
          }
        }
      }
    }
    updatePlayerMovement(dt) {
      if (this.frozen) {
        this.playerBody.setVelocity(0, Math.min(this.playerBody.velocity.y, 0));
        this.playerBody.setAllowGravity(false);
        return;
      }
      this.playerBody.setAllowGravity(true);
      const spec = COATINGS[this.coating];
      const grounded = this.playerBody.blocked.down;
      if (grounded) {
        if (!this.wasGrounded) {
          this.squashX = 1.24;
          this.squashY = 0.78;
        }
        this.coyoteTimer = 0.11;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }
      this.wasGrounded = grounded;
      if (this.jumpBufferTimer > 0) {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }
      let moveX = 0;
      if (this.cursors.left.isDown || this.keys.A.isDown) moveX -= 1;
      if (this.cursors.right.isDown || this.keys.D.isDown) moveX += 1;
      const gp = navigator.getGamepads?.()?.[0];
      if (gp && Math.abs(gp.axes[0] || 0) > 0.25) {
        moveX = Math.sign(gp.axes[0]);
      }
      if (moveX !== 0) this.facing = moveX;
      let speed = BASE_MOVE_SPEED;
      if (grounded && this.groundSurface === "wax") {
        speed *= spec.waxSpeedMult;
        if (this.coating === "alkane" && Math.abs(this.playerBody.velocity.x) > 120 && Math.random() < 0.35) {
          this.spawnParticle(
            this.playerAnchor.x - this.facing * 12,
            this.playerAnchor.y + PLAYER_BODY_H / 2 - 4,
            -this.facing * 40,
            -20,
            15114544,
            4,
            0.3
          );
        }
      }
      if (this.enzymeTimer > 0) speed *= 1.18;
      if (this.wallJumpLockTimer <= 0) {
        const targetVx = moveX * speed;
        const accel = grounded && this.groundSurface === "wax" && this.coating === "alkane" ? 5.5 : 16;
        const newVx = import_phaser3.default.Math.Linear(this.playerBody.velocity.x, targetVx, Math.min(1, accel * dt));
        this.playerBody.setVelocityX(Math.abs(newVx) < 4 && moveX === 0 ? 0 : newVx);
      }
      let isClinging = false;
      let canWallJump = false;
      if (!grounded && this.wallClingDir !== 0 && this.wallClingSurface) {
        if (this.wallClingSurface === "glass") {
          canWallJump = spec.canClingGlass;
          if (this.playerBody.velocity.y > spec.glassSlideSpeed) {
            this.playerBody.setVelocityY(spec.glassSlideSpeed);
          }
          isClinging = spec.canClingGlass;
        } else if (this.wallClingSurface === "polar") {
          canWallJump = spec.canClingPolar;
          if (this.playerBody.velocity.y > spec.polarSlideSpeed) {
            this.playerBody.setVelocityY(spec.polarSlideSpeed);
          }
          isClinging = spec.canClingPolar;
        }
      }
      if (isClinging && !this.wasClinging) {
        audio.playCling(this);
        this.squashX = 0.84;
        this.squashY = 1.16;
      }
      this.wasClinging = isClinging;
      if (this.jumpBufferTimer > 0) {
        if (this.coyoteTimer > 0) {
          this.playerBody.setVelocityY(JUMP_VY);
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.squashX = 0.78;
          this.squashY = 1.26;
          audio.playJump(this, false);
          this.spawnParticle(this.playerAnchor.x, this.playerAnchor.y + 18, -35, 10, spec.color, 4, 0.28);
          this.spawnParticle(this.playerAnchor.x, this.playerAnchor.y + 18, 35, 10, spec.color, 4, 0.28);
        } else if (canWallJump && this.wallClingDir !== 0) {
          this.playerBody.setVelocityY(WALL_JUMP_VY);
          this.playerBody.setVelocityX(-this.wallClingDir * WALL_JUMP_VX);
          this.facing = -this.wallClingDir;
          this.wallJumpLockTimer = 0.16;
          this.jumpBufferTimer = 0;
          this.squashX = 0.76;
          this.squashY = 1.28;
          audio.playJump(this, true);
          this.spawnWatercolorRipple(this.playerAnchor.x + this.wallClingDir * 14, this.playerAnchor.y, spec.color, false);
        }
      }
    }
    updateThermalSurge(dt) {
      if (!this.level.surge.enabled) return;
      this.surgeTimer += dt;
      const { intervalSec, warningSec, activeSec } = this.level.surge;
      const cycleTotal = intervalSec + warningSec + activeSec;
      const t = this.surgeTimer % cycleTotal;
      const prevPhase = this.surgePhase;
      if (t < intervalSec) {
        this.surgePhase = "idle";
        this.surgeBanner.setVisible(false);
        this.surgeOverlay.setAlpha(0);
      } else if (t < intervalSec + warningSec) {
        this.surgePhase = "warning";
        if (prevPhase !== "warning") {
          audio.playWarning(this);
        }
        const rem = (intervalSec + warningSec - t).toFixed(1);
        this.surgeBanner.setVisible(true);
        this.surgeBannerText.setText(`THERMAL SURGE in ${rem}s! Swap to [3] H-Bond!`);
        this.surgeOverlay.setAlpha(0.08 + 0.06 * Math.sin(t * 14));
      } else {
        this.surgePhase = "active";
        this.surgeBanner.setVisible(true);
        this.surgeBannerText.setText("THERMAL SURGE ACTIVE! H-Bonding Shields Heat!");
        this.surgeOverlay.setAlpha(0.18 + 0.05 * Math.sin(t * 18));
        const rate = COATINGS[this.coating].surgeHeatRate;
        if (rate > 10 && this.invulnTimer <= 0) {
          this.heat = Math.min(100, this.heat + rate * dt);
          audio.playSizzle(this, this.time.now);
          if (Math.random() < 0.4) {
            this.spawnParticle(this.playerAnchor.x + (Math.random() - 0.5) * 24, this.playerAnchor.y - 10, 0, -65, 16751943, 5, 0.4);
          }
        } else {
          this.heat = Math.max(0, this.heat + rate * dt);
        }
      }
    }
    updateHeatZones(dt) {
      const px = this.playerAnchor.x;
      const py = this.playerAnchor.y;
      let inHeat = false;
      for (const hz of this.heatZones) {
        hz.phase += dt * 4.5;
        hz.gfx.clear();
        hz.gfx.fillStyle(16747576, 0.16 + 0.05 * Math.sin(hz.phase));
        hz.gfx.fillRoundedRect(hz.x, hz.y, hz.w, hz.h, 14);
        hz.gfx.fillStyle(16734751, 0.12);
        hz.gfx.fillRoundedRect(hz.x + 12, hz.y + 18, hz.w - 24, hz.h - 18, 10);
        hz.gfx.lineStyle(2.5, 16743209, 0.55);
        for (let i = 0; i < 3; i++) {
          const baseX = hz.x + hz.w * (0.25 + i * 0.25);
          hz.gfx.beginPath();
          for (let step = 0; step <= 8; step++) {
            const sy = hz.y + hz.h - step / 8 * hz.h;
            const sx = baseX + Math.sin(hz.phase + step * 0.9 + i * 2) * 8;
            if (step === 0) hz.gfx.moveTo(sx, sy);
            else hz.gfx.lineTo(sx, sy);
          }
          hz.gfx.strokePath();
        }
        if (px >= hz.x && px <= hz.x + hz.w && py >= hz.y && py <= hz.y + hz.h) {
          inHeat = true;
        }
      }
      if (inHeat && this.invulnTimer <= 0) {
        const rate = COATINGS[this.coating].ventHeatRate;
        if (rate > 0) {
          this.heat = Math.min(100, this.heat + rate * dt);
          audio.playSizzle(this, this.time.now);
          if (Math.random() < 0.45) {
            this.spawnParticle(px + (Math.random() - 0.5) * 20, py - 12, 0, -75, 16777215, 5, 0.35);
          }
        }
      } else if (this.surgePhase !== "active") {
        this.heat = Math.max(0, this.heat - 32 * dt);
      }
      if (this.heat >= 100 && this.invulnTimer <= 0) {
        this.handleEvaporateOrFall("Evaporated! Use [3] H-Bond in heat!");
      }
    }
    updateCryoZones(dt) {
      const px = this.playerAnchor.x;
      const py = this.playerAnchor.y;
      for (const cz of this.cryoZones) {
        cz.phase += dt * 3.2;
        if (cz.meltedTimer > 0) {
          cz.meltedTimer = Math.max(0, cz.meltedTimer - dt);
        }
        cz.gfx.clear();
        if (cz.meltedTimer > 0) {
          cz.gfx.fillStyle(15895646, 0.14);
          cz.gfx.fillRoundedRect(cz.x, cz.y, cz.w, cz.h, 14);
          cz.label.setText(`MELTED ${cz.meltedTimer.toFixed(0)}s`);
          cz.label.setColor("#c9522e");
          continue;
        }
        cz.gfx.fillStyle(8182015, 0.24 + 0.06 * Math.sin(cz.phase));
        cz.gfx.fillRoundedRect(cz.x, cz.y, cz.w, cz.h, 14);
        cz.gfx.lineStyle(2.5, 4040921, 0.65);
        cz.gfx.strokeRoundedRect(cz.x, cz.y, cz.w, cz.h, 14);
        cz.label.setText("FREEZING");
        cz.label.setColor("#1b6485");
        if (!this.frozen && this.invulnTimer <= 0 && COATINGS[this.coating].freezesInCryo && px >= cz.x && px <= cz.x + cz.w && py >= cz.y && py <= cz.y + cz.h) {
          this.frozen = true;
          this.freezeThawProgress = 0;
          this.frozenPrompt.setVisible(true);
          audio.playFreeze(this);
          this.applyPlayerTexture();
          this.spawnWatercolorRipple(px, py, 8182015, false);
        }
      }
    }
    updateCapsules(dt) {
      for (let i = this.capsules.length - 1; i >= 0; i--) {
        const cap = this.capsules[i];
        cap.life -= dt;
        cap.vy += 680 * dt;
        cap.sprite.x += cap.vx * dt;
        cap.sprite.y += cap.vy * dt;
        cap.sprite.angle += 260 * dt;
        let hit = false;
        for (const cz of this.cryoZones) {
          if (cz.meltedTimer <= 0 && cap.sprite.x >= cz.x - 16 && cap.sprite.x <= cz.x + cz.w + 16 && cap.sprite.y >= cz.y - 16 && cap.sprite.y <= cz.y + cz.h + 16) {
            this.meltCryoZone(cz);
            hit = true;
            break;
          }
        }
        if (!hit) {
          for (const p of this.platformDefs) {
            if (p.rect.contains(cap.sprite.x, cap.sprite.y)) {
              this.spawnWatercolorRipple(cap.sprite.x, cap.sprite.y, 15232067, false);
              hit = true;
              break;
            }
          }
        }
        if (hit || cap.life <= 0) {
          cap.sprite.destroy();
          this.capsules.splice(i, 1);
        }
      }
    }
    updateEnzymes(dt) {
      const px = this.playerAnchor.x;
      const py = this.playerAnchor.y;
      for (const ez of this.enzymes) {
        if (ez.collected) continue;
        ez.phase += dt * 3.5;
        const bobY = ez.y + Math.sin(ez.phase) * 6;
        ez.sprite.setY(bobY);
        ez.halo.setY(bobY);
        ez.halo.setScale(1 + 0.1 * Math.sin(ez.phase * 1.4));
        if (Math.hypot(px - ez.x, py - bobY) < 42) {
          ez.collected = true;
          ez.sprite.setVisible(false);
          ez.halo.setVisible(false);
          this.enzymeTimer = 8;
          this.swapCooldown = 0;
          this.score += 200;
          audio.playEnzyme(this);
          this.spawnWatercolorRipple(ez.x, bobY, 5686392, true);
          this.spawnFloatingText(ez.x, bobY - 24, "ENZYME BOOST! +200", "#1d7a3e");
        }
      }
    }
    updateCheckpoints() {
      const px = this.playerAnchor.x;
      const py = this.playerAnchor.y;
      for (const cp of this.checkpoints) {
        if (cp.activated) continue;
        if (Math.hypot(px - cp.x, py - cp.y) < 56) {
          cp.activated = true;
          this.spawnPos = { x: cp.x, y: cp.y };
          this.drawCheckpointFlag(cp.flag, cp.x, cp.y, true);
          audio.playPerfectChime(this);
          this.spawnFloatingText(cp.x, cp.y - 26, "CHECKPOINT!", "#2ba8d9");
        }
      }
    }
    checkGoalReached() {
      const { x, y } = this.level.goal;
      this.goalHalo.setScale(1 + 0.08 * Math.sin(this.time.now * 4e-3));
      if (Math.hypot(this.playerAnchor.x - x, this.playerAnchor.y - (y + 18)) < 62) {
        this.onLevelComplete();
      }
    }
    handleEvaporateOrFall(reason) {
      audio.playEvaporate(this);
      this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, 16751943, true);
      this.lives -= 1;
      this.heat = 0;
      this.frozen = false;
      this.frozenPrompt.setVisible(false);
      if (this.lives <= 0) {
        this.screenState = "gameover";
        this.playerBody.setVelocity(0, 0);
        this.playerBody.setAllowGravity(false);
        setTouchGamepad(false);
        this.showGameOverModal();
        this.syncWindowGameHandle();
        return;
      }
      this.playerAnchor.setPosition(this.spawnPos.x, this.spawnPos.y);
      this.playerBody.setVelocity(0, 0);
      this.invulnTimer = 1.6;
      this.applyPlayerTexture();
      this.spawnFloatingText(this.spawnPos.x, this.spawnPos.y - 44, reason, "#c94524");
    }
    updatePlayerVisuals(dt) {
      this.squashX = import_phaser3.default.Math.Linear(this.squashX, 1, Math.min(1, 12 * dt));
      this.squashY = import_phaser3.default.Math.Linear(this.squashY, 1, Math.min(1, 12 * dt));
      const bx = this.playerAnchor.x;
      const by = this.playerAnchor.y;
      const feetY = by + PLAYER_BODY_H / 2 + 2;
      this.playerAura.setPosition(bx, by);
      this.playerAura.setScale(1 + 0.08 * Math.sin(this.time.now * 8e-3));
      this.playerSprite.setPosition(bx, feetY);
      this.playerSprite.setFlipX(this.facing < 0);
      let scale = VISUAL_BASE_SCALE;
      if (this.frozen) {
        scale = FROZEN_VISUAL_SCALE;
      } else if (this.playerSprite.anims.isPlaying) {
        scale = VISUAL_BASE_SCALE * (248 / 252);
      } else {
        scale = VISUAL_BASE_SCALE * COATINGS[this.coating].baseScaleFactor;
      }
      this.playerSprite.setScale(scale * this.squashX, scale * this.squashY);
      this.playerSprite.setAlpha(this.invulnTimer > 0 && Math.floor(this.time.now / 90) % 2 === 0 ? 0.45 : 1);
      this.playerShine.setVisible(!this.frozen);
      this.playerShine.setPosition(bx + this.facing * 6, by - 9);
      this.playerShine.setAlpha(0.45 + 0.25 * Math.sin(this.time.now * 7e-3));
      if (!this.frozen && this.coating === "water") {
        const running = Math.abs(this.playerBody.velocity.x) > 35 && this.playerBody.blocked.down;
        if (running && this.playerSprite.anims.currentAnim?.key !== "courier_water_hop") {
          this.playerSprite.play("courier_water_hop");
        } else if (!running && this.playerSprite.anims.isPlaying) {
          this.playerSprite.stop();
          this.playerSprite.setTexture("courier_water");
        }
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          p.g.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        p.g.x += p.vx * dt;
        p.g.y += p.vy * dt;
        p.g.setAlpha(p.life / p.maxLife * 0.72);
      }
    }
    computeStars() {
      if (this.swapsUsed <= this.level.parSwaps3Star) return 3;
      if (this.swapsUsed <= this.level.parSwaps2Star) return 2;
      return 1;
    }
    onLevelComplete() {
      this.screenState = "levelcomplete";
      this.playerBody.setVelocity(0, 0);
      this.playerBody.setAllowGravity(false);
      setTouchGamepad(false);
      audio.playWin(this);
      const stars = this.computeStars();
      const purityBonus = stars * 300;
      this.score += 500 + purityBonus;
      for (const col of [2861273, 15114544, 10769604, 5686392]) {
        this.spawnWatercolorRipple(this.level.goal.x, this.level.goal.y, col, true);
      }
      const save = getSaveData();
      const prevStars = save.starsByLevel[this.level.id] ?? 0;
      void persistSaveData({
        starsByLevel: { [this.level.id]: Math.max(prevStars, stars) },
        bestScore: Math.max(save.bestScore, this.score)
      });
      this.showLevelCompleteModal();
      this.syncWindowGameHandle();
    }
    showLevelCompleteModal() {
      this.modalRoot.removeAll(true);
      const { width: w, height: h } = this.scale;
      const compact = h < 500 || w < 700;
      const dim = this.add.rectangle(w / 2, h / 2, w, h, 2892056, 0.45);
      this.modalRoot.add(dim);
      const pw = Math.min(w - 32, compact ? 480 : 540);
      const ph = Math.min(h - 32, compact ? 330 : 410);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(16775920, 0.98);
      card.lineStyle(4, 2861273, 1);
      card.fillRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
      card.strokeRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
      this.modalRoot.add(card);
      const stars = this.computeStars();
      const starText = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      this.modalRoot.add(
        this.add.text(cx, cy - ph / 2 + (compact ? 30 : 40), "CARGO DELIVERED!", {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? "26px" : "34px",
          color: "#2c4a66"
        }).setOrigin(0.5)
      );
      this.modalRoot.add(
        this.add.text(cx, cy - ph / 2 + (compact ? 68 : 88), starText, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "34px" : "44px",
          color: "#e09619"
        }).setOrigin(0.5)
      );
      this.modalRoot.add(
        this.add.text(
          cx,
          cy - ph / 2 + (compact ? 104 : 132),
          `Chemical Purity: ${stars}/3 Stars  \u2022  Swaps: ${this.swapsUsed} (Par \u2264 ${this.level.parSwaps3Star})  \u2022  Score: ${this.score}`,
          {
            fontFamily: '"Varela Round", sans-serif',
            fontSize: compact ? "12px" : "14px",
            color: "#4b3626",
            align: "center",
            wordWrap: { width: pw - 40 }
          }
        ).setOrigin(0.5)
      );
      const tipY = cy + (compact ? 16 : 22);
      const tipBg = this.add.graphics();
      tipBg.fillStyle(15267580, 0.9);
      tipBg.lineStyle(2, 8112099, 1);
      tipBg.fillRoundedRect(cx - pw / 2 + 22, tipY - 40, pw - 44, compact ? 74 : 88, 12);
      tipBg.strokeRoundedRect(cx - pw / 2 + 22, tipY - 40, pw - 44, compact ? 74 : 88, 12);
      this.modalRoot.add(tipBg);
      this.modalRoot.add(
        this.add.text(cx, tipY - 3, this.level.chemistryTip, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "11px" : "13px",
          color: "#234a5e",
          align: "center",
          wordWrap: { width: pw - 68 },
          lineSpacing: 3
        }).setOrigin(0.5)
      );
      const hasNext = this.levelIndex < LEVELS.length - 1;
      const btnY = cy + ph / 2 - (compact ? 38 : 48);
      this.addModalButton(cx - (hasNext ? 95 : 80), btnY, 145, 44, "Replay", 15918800, "#4b3626", () => {
        this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
      });
      if (hasNext) {
        this.addModalButton(cx + 95, btnY, 165, 44, "Next Lab \u2192", 2861273, "#ffffff", () => {
          this.scene.restart({ levelIndex: this.levelIndex + 1, score: this.score });
        });
      } else {
        this.addModalButton(cx + 80, btnY, 145, 44, "Title Menu", 2861273, "#ffffff", () => {
          this.scene.start("TitleScene");
        });
      }
      this.modalRoot.setScrollFactor(0, 0, true);
    }
    showGameOverModal() {
      this.modalRoot.removeAll(true);
      const { width: w, height: h } = this.scale;
      const compact = h < 500 || w < 700;
      this.modalRoot.add(this.add.rectangle(w / 2, h / 2, w, h, 2892056, 0.5));
      const pw = Math.min(w - 32, 440);
      const ph = Math.min(h - 32, 270);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(16775920, 0.98);
      card.lineStyle(4, 14245686, 1);
      card.fillRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
      card.strokeRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
      this.modalRoot.add(card);
      this.modalRoot.add(
        this.add.text(cx, cy - 72, "DROPLET EVAPORATED!", {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? "26px" : "32px",
          color: "#b8421e"
        }).setOrigin(0.5)
      );
      this.modalRoot.add(
        this.add.text(
          cx,
          cy - 14,
          "Switch to [3] Hydrogen Bonding in heat vents and thermal surges to keep your droplet from boiling away!",
          {
            fontFamily: '"Varela Round", sans-serif',
            fontSize: "14px",
            color: "#4b3626",
            align: "center",
            wordWrap: { width: pw - 48 }
          }
        ).setOrigin(0.5)
      );
      this.addModalButton(cx - 86, cy + 72, 150, 44, "Try Again", 2861273, "#ffffff", () => {
        this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
      });
      this.addModalButton(cx + 86, cy + 72, 140, 44, "Title Menu", 15918800, "#4b3626", () => {
        this.scene.start("TitleScene");
      });
      this.modalRoot.setScrollFactor(0, 0, true);
    }
    addModalButton(x, y, w, h, label, fillColor, textColor, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(fillColor, 1);
      g.lineStyle(2.5, 5915442, 0.9);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      const t = this.add.text(0, 0, label, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: textColor
      }).setOrigin(0.5);
      const z = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true }).setScrollFactor(0).on("pointerdown", () => {
        audio.playClick(this);
        onClick();
      });
      c.add([g, t, z]);
      this.modalRoot.add(c);
    }
    syncWindowGameHandle() {
      window.game = {
        state: {
          screen: this.screenState,
          score: this.score,
          lives: this.lives,
          levelIndex: this.levelIndex,
          coating: this.coating,
          swapsUsed: this.swapsUsed,
          perfectSwaps: this.perfectSwaps,
          heat: Math.round(this.heat),
          frozen: this.frozen,
          enzymeTimer: Number(this.enzymeTimer.toFixed(2)),
          surgePhase: this.surgePhase,
          player: this.playerAnchor ? {
            x: Math.round(this.playerAnchor.x),
            y: Math.round(this.playerAnchor.y),
            vx: Math.round(this.playerBody.velocity.x),
            vy: Math.round(this.playerBody.velocity.y),
            grounded: this.playerBody.blocked.down
          } : null
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.physics.world.step(1 / 60);
            this.stepSimulation(1 / 60);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startLevel: (idx) => {
          this.scene.restart({ levelIndex: import_phaser3.default.Math.Clamp(idx, 0, LEVELS.length - 1), score: 0 });
        },
        setCoating: (c) => this.trySwapCoating(c)
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser4.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser4.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var container = document.getElementById("game-container") ?? document.body;
  var config = {
    type: import_phaser4.default.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#f5ebd6",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 1280 },
        debug: false
      }
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        if (game.canvas) {
          game.canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, TitleScene, GameScene]
  };
  new import_phaser4.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVV5M3BzUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBUaXRsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGl0bGVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSA/PyBkb2N1bWVudC5ib2R5O1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnI2Y1ZWJkNicsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgfSxcbiAgcGh5c2ljczoge1xuICAgIGRlZmF1bHQ6ICdhcmNhZGUnLFxuICAgIGFyY2FkZToge1xuICAgICAgZ3Jhdml0eTogeyB4OiAwLCB5OiAxMjgwIH0sXG4gICAgICBkZWJ1ZzogZmFsc2UsXG4gICAgfSxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgaWYgKGdhbWUuY2FudmFzKSB7XG4gICAgICAgIGdhbWUuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIEdhbWVTY2VuZV0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZm9udHNSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHNhdmVSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGFzc2V0c1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgbGF1bmNoZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLmZvbnRzUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLnNhdmVSZWFkeSA9IGZhbHNlO1xuICAgIHRoaXMuYXNzZXRzUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLmxhdW5jaGVkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjZjVlYmQ2Jyk7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzIwLCB3aWR0aCAqIDAuNik7XG4gICAgY29uc3QgYmFySCA9IDE4O1xuICAgIGNvbnN0IGJ4ID0gd2lkdGggLyAyIC0gYmFyVyAvIDI7XG4gICAgY29uc3QgYnkgPSBoZWlnaHQgLyAyICsgMTI7XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAyMiwgJ1ByZXBhcmluZyBMYWIgR2xhc3N3YXJlLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyM0YjM2MjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmcmFtZS5saW5lU3R5bGUoMywgMHg2YjRjMzUsIDEpO1xuICAgIGZyYW1lLmZpbGxTdHlsZSgweGZmZjllYywgMSk7XG4gICAgZnJhbWUuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVywgYmFySCwgOSk7XG4gICAgZnJhbWUuc3Ryb2tlUm91bmRlZFJlY3QoYngsIGJ5LCBiYXJXLCBiYXJILCA5KTtcblxuICAgIGNvbnN0IGZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGZpbGwuY2xlYXIoKTtcbiAgICAgIGZpbGwuZmlsbFN0eWxlKDB4MmJhOGQ5LCAxKTtcbiAgICAgIGZpbGwuZmlsbFJvdW5kZWRSZWN0KGJ4ICsgMywgYnkgKyAzLCBNYXRoLm1heCg4LCAoYmFyVyAtIDYpICogdmFsKSwgYmFySCAtIDYsIDYpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxhYmVsLnNldFRleHQoJ1JlYWR5IScpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfYmcucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3VyaWVyX3dhdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2NvdXJpZXJfd2F0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3VyaWVyX2Fsa2FuZScsICdhc3NldHMvc3ByaXRlcy9jb3VyaWVyX2Fsa2FuZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvdXJpZXJfa2V0b25lJywgJ2Fzc2V0cy9zcHJpdGVzL2NvdXJpZXJfa2V0b25lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY291cmllcl9mcm96ZW4nLCAnYXNzZXRzL3Nwcml0ZXMvY291cmllcl9mcm96ZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjb3VyaWVyX2hvcCcsICdhc3NldHMvc3ByaXRlcy9jb3VyaWVyX2hvcF84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnZ29hbF9mbGFzaycsICdhc3NldHMvc3ByaXRlcy9nb2FsX2ZsYXNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW56eW1lX2ZsYXNrJywgJ2Fzc2V0cy9zcHJpdGVzL2VuenltZV9mbGFzay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvbHZlbnRfY2Fwc3VsZScsICdhc3NldHMvc3ByaXRlcy9zb2x2ZW50X2NhcHN1bGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidW5zZW5fdmVudCcsICdhc3NldHMvc3ByaXRlcy9idW5zZW5fdmVudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyeW9fbm96emxlJywgJ2Fzc2V0cy9zcHJpdGVzL2NyeW9fbm96emxlLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aWxlX2JlbmNoJywgJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfYmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aWxlX2dsYXNzX3dhbGwnLCAnYXNzZXRzL3Nwcml0ZXMvdGlsZV9nbGFzc193YWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGlsZV93YXhfc2xpZGUnLCAnYXNzZXRzL3Nwcml0ZXMvdGlsZV93YXhfc2xpZGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aWxlX3BvbGFyX3BhbmVsJywgJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfcG9sYXJfcGFuZWwucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnbGFiX2JnbScsICdhc3NldHMvYXVkaW8vbGFiX2JnbS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9qdW1wJywgJ2Fzc2V0cy9hdWRpby9zZnhfanVtcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jbGluZycsICdhc3NldHMvYXVkaW8vc2Z4X2NsaW5nLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3N3YXBfYWxrYW5lJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3dhcF9hbGthbmUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc3dhcF9rZXRvbmUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zd2FwX2tldG9uZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zd2FwX3dhdGVyJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3dhcF93YXRlci53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9wZXJmZWN0X2NoaW1lJywgJ2Fzc2V0cy9hdWRpby9zZnhfcGVyZmVjdF9jaGltZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zaXp6bGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zaXp6bGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZnJlZXplJywgJ2Fzc2V0cy9hdWRpby9zZnhfZnJlZXplLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X21lbHQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9tZWx0LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NhcHN1bGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jYXBzdWxlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2VuenltZScsICdhc3NldHMvYXVkaW8vc2Z4X2VuenltZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93YXJuaW5nJywgJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93aW4nLCAnYXNzZXRzL2F1ZGlvL3NmeF93aW4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZXZhcG9yYXRlJywgJ2Fzc2V0cy9hdWRpby9zZnhfZXZhcG9yYXRlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG5cbiAgICAvLyBBc3luYyBmb250cyAmIHNhdmUgaHlkcmF0aW9uXG4gICAgY29uc3QgZm9udFByb21pc2UgPSBkb2N1bWVudC5mb250cyA/IGRvY3VtZW50LmZvbnRzLnJlYWR5IDogUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgUHJvbWlzZS5yYWNlKFtmb250UHJvbWlzZSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgOTAwKSldKS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMuZm9udHNSZWFkeSA9IHRydWU7XG4gICAgICB0aGlzLnRyeUxhdW5jaCgpO1xuICAgIH0pO1xuXG4gICAgbG9hZFNhdmVEYXRhKCkudGhlbigoKSA9PiB7XG4gICAgICBhdWRpby5pbml0RnJvbVNhdmUoKTtcbiAgICAgIHRoaXMuc2F2ZVJlYWR5ID0gdHJ1ZTtcbiAgICAgIHRoaXMudHJ5TGF1bmNoKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIENyZWF0ZSBzaGFyZWQgcHJvY2VkdXJhbCBwYXJ0aWNsZSB0ZXh0dXJlIGlmIG5vdCBhbHJlYWR5IHByZXNlbnRcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb2Z0X2RvdCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9LCBmYWxzZSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTYsIDE2LCAxNCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnc29mdF9kb3QnLCAzMiwgMzIpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnY291cmllcl93YXRlcl9ob3AnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdjb3VyaWVyX3dhdGVyX2hvcCcsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnY291cmllcl9ob3AnLCB7IHN0YXJ0OiAyLCBlbmQ6IDEzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5hc3NldHNSZWFkeSA9IHRydWU7XG4gICAgdGhpcy50cnlMYXVuY2goKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5TGF1bmNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxhdW5jaGVkIHx8ICF0aGlzLmFzc2V0c1JlYWR5IHx8ICF0aGlzLmZvbnRzUmVhZHkgfHwgIXRoaXMuc2F2ZVJlYWR5KSByZXR1cm47XG4gICAgdGhpcy5sYXVuY2hlZCA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnbW9sZWN1bGFyX2NvdXJpZXJfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHN0YXJzQnlMZXZlbDoge30sXG4gIGJlc3RTY29yZTogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxubGV0IGNhY2hlZFNhdmU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUsIHN0YXJzQnlMZXZlbDoge30gfTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNhdmVEYXRhKCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBwZlN0b3JhZ2UuZ2V0PFNhdmVEYXRhPihTVE9SQUdFX0tFWSwgREVGQVVMVF9TQVZFKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChkYXRhICYmIHR5cGVvZiBkYXRhID09PSAnb2JqZWN0Jykge1xuICAgICAgICBjYWNoZWRTYXZlID0ge1xuICAgICAgICAgIHN0YXJzQnlMZXZlbDogeyAuLi4oZGF0YS5zdGFyc0J5TGV2ZWwgfHwge30pIH0sXG4gICAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIoZGF0YS5iZXN0U2NvcmUpIHx8IDAsXG4gICAgICAgICAgbXV0ZWQ6IEJvb2xlYW4oZGF0YS5tdXRlZCksXG4gICAgICAgIH07XG4gICAgICAgIHJldHVybiBjYWNoZWRTYXZlO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3ID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSA/PyBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKHJhdykge1xuICAgICAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gICAgICAgIGNhY2hlZFNhdmUgPSB7XG4gICAgICAgICAgc3RhcnNCeUxldmVsOiB7IC4uLihwYXJzZWQuc3RhcnNCeUxldmVsIHx8IHt9KSB9LFxuICAgICAgICAgIGJlc3RTY29yZTogTnVtYmVyKHBhcnNlZC5iZXN0U2NvcmUpIHx8IDAsXG4gICAgICAgICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9ycyBhbmQga2VlcCBkZWZhdWx0c1xuICB9XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKHBhdGNoOiBQYXJ0aWFsPFNhdmVEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuICBjYWNoZWRTYXZlID0ge1xuICAgIC4uLmNhY2hlZFNhdmUsXG4gICAgLi4ucGF0Y2gsXG4gICAgc3RhcnNCeUxldmVsOiB7XG4gICAgICAuLi5jYWNoZWRTYXZlLnN0YXJzQnlMZXZlbCxcbiAgICAgIC4uLihwYXRjaC5zdGFyc0J5TGV2ZWwgfHwge30pLFxuICAgIH0sXG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZSkge1xuICAgICAgYXdhaXQgcGZTdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY2FjaGVkU2F2ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShjYWNoZWRTYXZlKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgbWVtb3J5RmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHdyaXRlIGVycm9yc1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaEdhbWVwYWQoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKCF3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMpIHJldHVybjtcbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgd2luZG93LnBpbGxvd2ZvcnQuZ2FtZXBhZC5zZXRDb250cm9scyhudWxsKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgd2luZG93LnBpbGxvd2ZvcnQuZ2FtZXBhZC5zZXRDb250cm9scyh7XG4gICAgICBkcGFkOiAnYXJyb3dzJyxcbiAgICAgIGE6IHsgbGFiZWw6ICdKdW1wJywga2V5OiAnU3BhY2UnIH0sXG4gICAgICBiOiB7IGxhYmVsOiAnU29sdmVudCcsIGtleTogJ0tleUYnIH0sXG4gICAgICB4OiB7IGxhYmVsOiAnU3dhcCcsIGtleTogJ0tleUUnIH0sXG4gICAgfSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhZmUgZmFsbGJhY2sgaWYgZ2FtZXBhZCBBUEkgdW5hdmFpbGFibGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID8/IGZhbHNlO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDb2F0aW5nVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0U2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuXG5jbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U2l6emxlQXQgPSAwO1xuXG4gIHB1YmxpYyBpbml0RnJvbVNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IGdldFNhdmVEYXRhKCkubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgY29uc3QgY3R4ID0gKHNjZW5lLnNvdW5kIGFzIGFueSk/LmNvbnRleHQgYXMgQXVkaW9Db250ZXh0IHwgdW5kZWZpbmVkO1xuICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG5cbiAgICBpZiAoIXRoaXMuYmdtIHx8ICEodGhpcy5iZ20gYXMgYW55KS5tYW5hZ2VyKSB7XG4gICAgICBpZiAoc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdsYWJfYmdtJykpIHtcbiAgICAgICAgdGhpcy5iZ20gPSBzY2VuZS5zb3VuZC5hZGQoJ2xhYl9iZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCB9KTtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtLmlzUGxheWluZyAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oc2NlbmUpO1xuICAgIH1cbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh7IG11dGVkOiB0aGlzLm11dGVkIH0pO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U2Z4KHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nLCB2b2x1bWUgPSAwLjYsIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICghc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lLCByYXRlIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXVkaW8gZGVjb2RlIG9yIHBsYXliYWNrIGd1YXJkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlKdW1wKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGlzV2FsbEp1bXAgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeChzY2VuZSwgJ3NmeF9qdW1wJywgMC41MiwgaXNXYWxsSnVtcCA/IDEuMTggOiAxLjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGluZyhzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KHNjZW5lLCAnc2Z4X2NsaW5nJywgMC40NSwgMS4wKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3dhcChzY2VuZTogUGhhc2VyLlNjZW5lLCBjb2F0aW5nOiBDb2F0aW5nVHlwZSk6IHZvaWQge1xuICAgIGNvbnN0IGtleSA9XG4gICAgICBjb2F0aW5nID09PSAnYWxrYW5lJ1xuICAgICAgICA/ICdzZnhfc3dhcF9hbGthbmUnXG4gICAgICAgIDogY29hdGluZyA9PT0gJ2tldG9uZSdcbiAgICAgICAgICA/ICdzZnhfc3dhcF9rZXRvbmUnXG4gICAgICAgICAgOiAnc2Z4X3N3YXBfd2F0ZXInO1xuICAgIHRoaXMucGxheVNmeChzY2VuZSwga2V5LCAwLjU1LCAxLjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlQZXJmZWN0Q2hpbWUoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeChzY2VuZSwgJ3NmeF9wZXJmZWN0X2NoaW1lJywgMC42NSwgMS4wKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2l6emxlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIG5vd01zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3RTaXp6bGVBdCA8IDM4MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFNpenpsZUF0ID0gbm93TXM7XG4gICAgdGhpcy5wbGF5U2Z4KHNjZW5lLCAnc2Z4X3NpenpsZScsIDAuMzYsIDAuOTUgKyBNYXRoLnJhbmRvbSgpICogMC4xNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZyZWV6ZShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KHNjZW5lLCAnc2Z4X2ZyZWV6ZScsIDAuNjIsIDEuMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheU1lbHQoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeChzY2VuZSwgJ3NmeF9tZWx0JywgMC42MiwgMS4wKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2Fwc3VsZShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KHNjZW5lLCAnc2Z4X2NhcHN1bGUnLCAwLjU1LCAxLjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlFbnp5bWUoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeChzY2VuZSwgJ3NmeF9lbnp5bWUnLCAwLjYyLCAxLjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXJuaW5nKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoc2NlbmUsICdzZnhfd2FybmluZycsIDAuNTIsIDEuMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdpbihzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KHNjZW5lLCAnc2Z4X3dpbicsIDAuNjUsIDEuMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUV2YXBvcmF0ZShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KHNjZW5lLCAnc2Z4X2V2YXBvcmF0ZScsIDAuNTgsIDEuMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoc2NlbmUsICdzZnhfY2xpY2snLCAwLjQ1LCAxLjApO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgQ09BVElOR1MsIENPQVRJTkdfT1JERVIsIENvYXRpbmdUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0U2F2ZURhdGEsIHNldFRvdWNoR2FtZXBhZCwgaXNDb2Fyc2VQb2ludGVyIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZW5jaFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkZW1vQ291cmllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgdWlSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBidWJibGVzOiBBcnJheTx7IGc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7IHZ5OiBudW1iZXI7IHN3YXk6IG51bWJlcjsgcGhhc2U6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkTGV2ZWwgPSAwO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZGVtb0NvYXRpbmdJZHggPSAyO1xuICBwcml2YXRlIGRlbW9Td2FwVGltZXIgPSAwO1xuICBwcml2YXRlIGRlbW9Cb3VuY2VUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignVGl0bGVTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIHRoaXMuZGVtb0NvYXRpbmdJZHggPSAyO1xuICAgIHRoaXMuZGVtb1N3YXBUaW1lciA9IDA7XG4gICAgdGhpcy5kZW1vQm91bmNlVGltZSA9IDA7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHNldFRvdWNoR2FtZXBhZChmYWxzZSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjZjVlYmQ2Jyk7XG5cbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICAvLyBMaXZlIGFuaW1hdGVkIHdhdGVyY29sb3IgbGFiIGJhY2tncm91bmRcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAnbGFiX2JnJyk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBXYXJtIHBhcGVyIHZpZ25ldHRlIG92ZXJsYXkgZm9yIHRpdGxlIHJlYWRhYmlsaXR5XG4gICAgY29uc3Qgd2FzaCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIHdpZHRoLCBoZWlnaHQsIDB4ZmZmOGVhLCAwLjMyKTtcbiAgICB3YXNoLnNldERlcHRoKDEpO1xuICAgIHdhc2guc2V0TmFtZSgnd2FzaCcpO1xuXG4gICAgLy8gRmxvYXRpbmcgZ2xpc3RlbmluZyB3YXRlcmNvbG9yIGJ1YmJsZXNcbiAgICBjb25zdCBidWJibGVDb2xvcnMgPSBbMHgyYmE4ZDksIDB4ZTZhMTMwLCAweGE0NTRjNCwgMHg1NmM0NzhdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgciA9IDggKyBNYXRoLnJhbmRvbSgpICogMTY7XG4gICAgICBjb25zdCBiID0gdGhpcy5hZGQuY2lyY2xlKFxuICAgICAgICBNYXRoLnJhbmRvbSgpICogd2lkdGgsXG4gICAgICAgIE1hdGgucmFuZG9tKCkgKiBoZWlnaHQsXG4gICAgICAgIHIsXG4gICAgICAgIGJ1YmJsZUNvbG9yc1tpICUgYnViYmxlQ29sb3JzLmxlbmd0aF0sXG4gICAgICAgIDAuMjIsXG4gICAgICApO1xuICAgICAgYi5zZXRTdHJva2VTdHlsZSgxLjUsIDB4ZmZmZmZmLCAwLjU1KTtcbiAgICAgIGIuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgIGc6IGIsXG4gICAgICAgIHZ5OiAxNCArIE1hdGgucmFuZG9tKCkgKiAyMCxcbiAgICAgICAgc3dheTogMTAgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBMaXZlIGZvcmVncm91bmQgZGVtbyBiZW5jaCArIGJvdW5jeSBjb3VyaWVyIGRyb3BsZXRcbiAgICB0aGlzLmJlbmNoU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2Uod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuODQsICd0aWxlX2JlbmNoJykuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5kZW1vQ291cmllciA9IHRoaXMuYWRkLnNwcml0ZSh3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC44NCAtIDIyLCAnY291cmllcl93YXRlcicpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy51aVJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuYnVpbGRMYXlvdXQod2lkdGgsIGhlaWdodCk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgcXVpY2stc3RhcnRcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMubGF1bmNoR2FtZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMubGF1bmNoR2FtZSgpKTtcblxuICAgIHRoaXMudXBkYXRlV2luZG93R2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIHRoaXMuYnVpbGRMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHcgLyBiZ1NjYWxlLCBoIC8gYmdTY2FsZSk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCB3YXNoID0gdGhpcy5jaGlsZHJlbi5nZXRCeU5hbWUoJ3dhc2gnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlIHwgbnVsbDtcbiAgICBpZiAod2FzaCkge1xuICAgICAgd2FzaC5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgICAgd2FzaC5zZXRTaXplKHcsIGgpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA3MDA7XG5cbiAgICAvLyBQb3NpdGlvbiBkZW1vIGJlbmNoICsgZHJvcGxldCBuaWNlbHkgYXQgYm90dG9tLWxlZnQgb3IgYm90dG9tLWNlbnRlclxuICAgIGNvbnN0IGJlbmNoWSA9IGggLSAoY29tcGFjdCA/IDMwIDogNDgpO1xuICAgIHRoaXMuYmVuY2hTcHJpdGUuc2V0UG9zaXRpb24odyAqIDAuMTcsIGJlbmNoWSk7XG4gICAgdGhpcy5iZW5jaFNwcml0ZS5zZXRTY2FsZShjb21wYWN0ID8gMC43MiA6IDEuMCk7XG4gICAgdGhpcy5kZW1vQ291cmllci5zZXRQb3NpdGlvbih3ICogMC4xNywgYmVuY2hZIC0gKGNvbXBhY3QgPyAxOCA6IDI2KSk7XG4gICAgdGhpcy5hcHBseURlbW9Db2F0aW5nVmlzdWFsKENPQVRJTkdfT1JERVJbdGhpcy5kZW1vQ29hdGluZ0lkeF0sIGNvbXBhY3QgPyAwLjI1IDogMC4zNCk7XG5cbiAgICAvLyBSZWJ1aWxkIFVJIGNsZWFubHlcbiAgICB0aGlzLnVpUm9vdC5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IHRvcFkgPSBjb21wYWN0ID8gMTggOiBNYXRoLm1heCgzNiwgaCAqIDAuMDgpO1xuXG4gICAgLy8gV2F0ZXJjb2xvciB0aXRsZSBwYXJjaG1lbnQgYmFja2luZ1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDU4MCA6IDY2MCk7XG4gICAgY29uc3QgcGFuZWxIID0gY29tcGFjdCA/IE1hdGgubWluKGggLSAyNCwgMzQ1KSA6IE1hdGgubWluKGggLSA3MiwgNDMwKTtcbiAgICBjb25zdCBwYW5lbFkgPSBoIC8gMjtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHhmZmZhZjAsIDAuOTIpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLjUsIDB4NmI0YzM1LCAwLjkpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIHBhbmVsWSAtIHBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAyNCk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyLCBwYW5lbFkgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMjQpO1xuICAgIC8vIERlY29yYXRpdmUgaW5uZXIgd2F0ZXJjb2xvciB3YXNoIGFjY2VudFxuICAgIHBhbmVsLmZpbGxTdHlsZSgweGQyZjRmZiwgMC4zOCk7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KGN4IC0gcGFuZWxXIC8gMiArIDEwLCBwYW5lbFkgLSBwYW5lbEggLyAyICsgMTAsIHBhbmVsVyAtIDIwLCBjb21wYWN0ID8gNjQgOiA5MiwgMTYpO1xuICAgIHRoaXMudWlSb290LmFkZChwYW5lbCk7XG5cbiAgICAvLyBUaXRsZVxuICAgIGNvbnN0IHRpdGxlU2l6ZSA9IGNvbXBhY3QgPyAnMzRweCcgOiAnNTBweCc7XG4gICAgY29uc3QgdGl0bGVZID0gcGFuZWxZIC0gcGFuZWxIIC8gMiArIChjb21wYWN0ID8gMzQgOiA0Nik7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHRpdGxlWSwgJ01PTEVDVUxBUiBDT1VSSUVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdGl0bGVTaXplLFxuICAgICAgICBjb2xvcjogJyMyYzRhNjYnLFxuICAgICAgICBzdHJva2U6ICcjZmZmYWYwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQodGl0bGUpO1xuXG4gICAgY29uc3Qgc3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0aXRsZVkgKyAoY29tcGFjdCA/IDI2IDogMzgpLCAnVHVuZSBJbnRlcm1vbGVjdWxhciBGb3JjZXMgIFx1MjAyMiAgRGVsaXZlciBDYXJnbyBEcm9wbGV0cycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjNWE0MzMyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aVJvb3QuYWRkKHN1Yik7XG5cbiAgICAvLyAzIE1vbGVjdWxhciBDb2F0aW5ncyBtaW5pLWxlZ2VuZFxuICAgIGNvbnN0IGNhcmRZID0gdGl0bGVZICsgKGNvbXBhY3QgPyA3MiA6IDExMik7XG4gICAgY29uc3QgY2FyZEdhcCA9IDEyO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oMTg1LCAocGFuZWxXIC0gNTYgLSBjYXJkR2FwICogMikgLyAzKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyA2NCA6IDg0O1xuICAgIGNvbnN0IGNvYXRpbmdCbHVyYnM6IFJlY29yZDxDb2F0aW5nVHlwZSwgc3RyaW5nPiA9IHtcbiAgICAgIGFsa2FuZTogJ1dheCBTcGVlZFxcbkxvdyBCb2lsIFB0JyxcbiAgICAgIGtldG9uZTogJ1BvbGFyIEdyaXBcXG5NaWQgQm9pbCBQdCcsXG4gICAgICB3YXRlcjogJ0dsYXNzIENsaW5nXFxuSGVhdCBTaGllbGQnLFxuICAgIH07XG5cbiAgICBDT0FUSU5HX09SREVSLmZvckVhY2goKGNpZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzcGVjID0gQ09BVElOR1NbY2lkXTtcbiAgICAgIGNvbnN0IHggPSBjeCArIChpZHggLSAxKSAqIChjYXJkVyArIGNhcmRHYXApO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjg4KTtcbiAgICAgIGJnLmxpbmVTdHlsZSgyLjUsIHNwZWMuY29sb3IsIDAuOTUpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KHggLSBjYXJkVyAvIDIsIGNhcmRZIC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KHggLSBjYXJkVyAvIDIsIGNhcmRZIC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICAgIHRoaXMudWlSb290LmFkZChiZyk7XG5cbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgY2FyZFkgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDE0IDogMTgpLCBgWyR7c3BlYy5rZXlOdW19XSAke3NwZWMuc2hvcnRMYWJlbH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogc3BlYy5oZXhDb2xvcixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy51aVJvb3QuYWRkKGJhZGdlKTtcblxuICAgICAgY29uc3QgZGVzYyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHgsIGNhcmRZICsgKGNvbXBhY3QgPyAxMCA6IDEyKSwgY29hdGluZ0JsdXJic1tjaWRdLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzRiMzYyNicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiAyLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLnVpUm9vdC5hZGQoZGVzYyk7XG4gICAgfSk7XG5cbiAgICAvLyBMZXZlbCBTZWxlY3RvciBQaWxsc1xuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlRGF0YSgpO1xuICAgIGNvbnN0IGx2bFkgPSBjYXJkWSArIChjb21wYWN0ID8gNjQgOiA5Nik7XG4gICAgY29uc3QgbHZsR2FwID0gMTI7XG4gICAgY29uc3QgbHZsVyA9IE1hdGgubWluKDE4NSwgKHBhbmVsVyAtIDU2IC0gbHZsR2FwICogMikgLyAzKTtcbiAgICBjb25zdCBsdmxIID0gY29tcGFjdCA/IDQ4IDogNTg7XG5cbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGx4ID0gY3ggKyAoaWR4IC0gMSkgKiAobHZsVyArIGx2bEdhcCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gaWR4ID09PSB0aGlzLnNlbGVjdGVkTGV2ZWw7XG4gICAgICBjb25zdCBzdGFycyA9IHNhdmUuc3RhcnNCeUxldmVsW2x2bC5pZF0gPz8gMDtcblxuICAgICAgY29uc3QgYnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGx4LCBsdmxZKTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoaXNTZWxlY3RlZCA/IDB4ZTBmNGZjIDogMHhmN2VlZGMsIDEpO1xuICAgICAgZy5saW5lU3R5bGUoaXNTZWxlY3RlZCA/IDMgOiAyLCBpc1NlbGVjdGVkID8gMHgyYmE4ZDkgOiAweDljODA2NCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtbHZsVyAvIDIsIC1sdmxIIC8gMiwgbHZsVywgbHZsSCwgMTIpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtbHZsVyAvIDIsIC1sdmxIIC8gMiwgbHZsVywgbHZsSCwgMTIpO1xuXG4gICAgICBjb25zdCBzdGFyU3RyID0gJ1x1MjYwNScucmVwZWF0KHN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gc3RhcnMpO1xuICAgICAgY29uc3QgdDEgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtOSwgYExhYiAke2x2bC5pZH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxN3B4JyxcbiAgICAgICAgICBjb2xvcjogaXNTZWxlY3RlZCA/ICcjMWE1ZjdhJyA6ICcjNWE0MzMyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgdDIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAxMSwgc3RhclN0ciwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogc3RhcnMgPiAwID8gJyNkOThhMTgnIDogJyNhODk0N2QnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGJ0bkNvbnRhaW5lci5hZGQoW2csIHQxLCB0Ml0pO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgbHZsVywgbHZsSClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICAgIGF1ZGlvLnBsYXlDbGljayh0aGlzKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkTGV2ZWwgPSBpZHg7XG4gICAgICAgICAgdGhpcy5idWlsZExheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgICAgIH0pO1xuICAgICAgYnRuQ29udGFpbmVyLmFkZChoaXQpO1xuICAgICAgdGhpcy51aVJvb3QuYWRkKGJ0bkNvbnRhaW5lcik7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IC8gUGxheSBCdXR0b25cbiAgICBjb25zdCBwbGF5WSA9IGx2bFkgKyAoY29tcGFjdCA/IDY0IDogOTApO1xuICAgIGNvbnN0IHBsYXlXID0gY29tcGFjdCA/IDIxMCA6IDI1MDtcbiAgICBjb25zdCBwbGF5SCA9IGNvbXBhY3QgPyA0OCA6IDU4O1xuICAgIGNvbnN0IHBsYXlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIHBsYXlZKTtcbiAgICBjb25zdCBwbGF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdQbGF5QmcgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIHBsYXlCZy5jbGVhcigpO1xuICAgICAgcGxheUJnLmZpbGxTdHlsZShob3ZlciA/IDB4MjI5NWM0IDogMHgyYmE4ZDksIDEpO1xuICAgICAgcGxheUJnLmxpbmVTdHlsZSgzLjUsIDB4MWI1Yzc4LCAxKTtcbiAgICAgIHBsYXlCZy5maWxsUm91bmRlZFJlY3QoLXBsYXlXIC8gMiwgLXBsYXlIIC8gMiwgcGxheVcsIHBsYXlILCAxOCk7XG4gICAgICBwbGF5Qmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXlXIC8gMiwgLXBsYXlIIC8gMiwgcGxheVcsIHBsYXlILCAxOCk7XG4gICAgfTtcbiAgICBkcmF3UGxheUJnKGZhbHNlKTtcbiAgICBjb25zdCBwbGF5TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVJUIERFTElWRVJZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMXB4JyA6ICcyNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiNWM3OCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgcGxheUhpdCA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCBwbGF5VywgcGxheUgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd1BsYXlCZyh0cnVlKSlcbiAgICAgIC5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdQbGF5QmcoZmFsc2UpKVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMubGF1bmNoR2FtZSgpKTtcbiAgICBwbGF5QnRuLmFkZChbcGxheUJnLCBwbGF5TGFiZWwsIHBsYXlIaXRdKTtcbiAgICB0aGlzLnVpUm9vdC5hZGQocGxheUJ0bik7XG5cbiAgICAvLyBDb250cm9scyBoaW50IChkZXZpY2UtYXdhcmUpXG4gICAgY29uc3QgaGludFN0ciA9IGlzQ29hcnNlUG9pbnRlcigpXG4gICAgICA/ICdUb3VjaCBELVBhZCB0byBtb3ZlICBcdTIwMjIgIEp1bXAgLyBTd2FwIC8gU29sdmVudCBidXR0b25zICBcdTIwMjIgIFRhcCBjb2F0aW5nIHBpbGxzJ1xuICAgICAgOiAnQS9EIG9yIEFycm93czogTW92ZSAgXHUyMDIyICBTcGFjZS9XOiBKdW1wICBcdTIwMjIgIDEvMi8zIG9yIFEvRTogU3dhcCBDb2F0aW5nICBcdTIwMjIgIEYvU2hpZnQ6IFNvbHZlbnQgQ2Fwc3VsZSc7XG4gICAgY29uc3QgaGludCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgcGxheVkgKyAoY29tcGFjdCA/IDM4IDogNTApLCBoaW50U3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzZiNTM0MCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHBhbmVsVyAtIDM2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlSb290LmFkZChoaW50KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlEZW1vQ29hdGluZ1Zpc3VhbChjOiBDb2F0aW5nVHlwZSwgYmFzZVNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjID0gQ09BVElOR1NbY107XG4gICAgdGhpcy5kZW1vQ291cmllci5zZXRUZXh0dXJlKHNwZWMudGV4dHVyZUtleSk7XG4gICAgY29uc3QgcyA9IGJhc2VTY2FsZSAqIHNwZWMuYmFzZVNjYWxlRmFjdG9yO1xuICAgIHRoaXMuZGVtb0NvdXJpZXIuc2V0U2NhbGUocywgcyk7XG4gIH1cblxuICBwcml2YXRlIGxhdW5jaEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBhdWRpby5wbGF5Q2xpY2sodGhpcyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJywgeyBsZXZlbEluZGV4OiB0aGlzLnNlbGVjdGVkTGV2ZWwgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSAxOCAqIGR0O1xuXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1YmJsZXMpIHtcbiAgICAgIGIucGhhc2UgKz0gZHQgKiAxLjQ7XG4gICAgICBiLmcueSAtPSBiLnZ5ICogZHQ7XG4gICAgICBiLmcueCArPSBNYXRoLnNpbihiLnBoYXNlKSAqIGIuc3dheSAqIGR0O1xuICAgICAgaWYgKGIuZy55IDwgLTMwKSB7XG4gICAgICAgIGIuZy55ID0gaGVpZ2h0ICsgMzA7XG4gICAgICAgIGIuZy54ID0gTWF0aC5yYW5kb20oKSAqIHdpZHRoO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBsYXlmdWwgYm91bmNlICYgcGVyaW9kaWMgY29hdGluZyBzaG93Y2FzZSBvbiB0aXRsZSBkcm9wbGV0XG4gICAgdGhpcy5kZW1vQm91bmNlVGltZSArPSBkdCAqIDQuMjtcbiAgICB0aGlzLmRlbW9Td2FwVGltZXIgKz0gZHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDUwMCB8fCB3aWR0aCA8IDcwMDtcbiAgICBjb25zdCBiYXNlU2NhbGUgPSBjb21wYWN0ID8gMC4yNSA6IDAuMzQ7XG4gICAgaWYgKHRoaXMuZGVtb1N3YXBUaW1lciA+IDIuMikge1xuICAgICAgdGhpcy5kZW1vU3dhcFRpbWVyID0gMDtcbiAgICAgIHRoaXMuZGVtb0NvYXRpbmdJZHggPSAodGhpcy5kZW1vQ29hdGluZ0lkeCArIDEpICUgQ09BVElOR19PUkRFUi5sZW5ndGg7XG4gICAgICB0aGlzLmFwcGx5RGVtb0NvYXRpbmdWaXN1YWwoQ09BVElOR19PUkRFUlt0aGlzLmRlbW9Db2F0aW5nSWR4XSwgYmFzZVNjYWxlKTtcbiAgICB9XG4gICAgY29uc3Qgc3BlYyA9IENPQVRJTkdTW0NPQVRJTkdfT1JERVJbdGhpcy5kZW1vQ29hdGluZ0lkeF1dO1xuICAgIGNvbnN0IHMgPSBiYXNlU2NhbGUgKiBzcGVjLmJhc2VTY2FsZUZhY3RvcjtcbiAgICBjb25zdCBzcSA9IE1hdGguc2luKHRoaXMuZGVtb0JvdW5jZVRpbWUpICogMC4wODtcbiAgICB0aGlzLmRlbW9Db3VyaWVyLnNldFNjYWxlKHMgKiAoMSAtIHNxKSwgcyAqICgxICsgc3EpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2luZG93R2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBsZXZlbEluZGV4OiB0aGlzLnNlbGVjdGVkTGV2ZWwsXG4gICAgICAgIGNvYXRpbmc6ICd3YXRlcicsXG4gICAgICAgIHN3YXBzVXNlZDogMCxcbiAgICAgICAgcGVyZmVjdFN3YXBzOiAwLFxuICAgICAgICBoZWF0OiAwLFxuICAgICAgICBmcm96ZW46IGZhbHNlLFxuICAgICAgICBlbnp5bWVUaW1lcjogMCxcbiAgICAgICAgc3VyZ2VQaGFzZTogJ2lkbGUnLFxuICAgICAgICBwbGF5ZXI6IG51bGwsXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy51cGRhdGUodGhpcy50aW1lLm5vdyArIGkgKiAxNi42NywgMTYuNjcpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMuc2NlbmUucGF1c2UoKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5zY2VuZS5yZXN1bWUoKSxcbiAgICAgIHN0YXJ0TGV2ZWw6IChpZHg6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdGVkTGV2ZWwgPSBQaGFzZXIuTWF0aC5DbGFtcChpZHgsIDAsIExFVkVMUy5sZW5ndGggLSAxKTtcbiAgICAgICAgdGhpcy5sYXVuY2hHYW1lKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMZXZlbERlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdMYWIgMTogVGhlIFdhcm0gQmVuY2gnLFxuICAgIHN1YnRpdGxlOiAnRGlzcGVyc2lvbiBTcGVlZCB2cy4gSHlkcm9nZW4tQm9uZCBIZWF0IFNoaWVsZCcsXG4gICAgY2hlbWlzdHJ5VGlwOlxuICAgICAgJ0h5ZHJvZ2VuIGJvbmRzIGJldHdlZW4gd2F0ZXIvYWxjb2hvbCBtb2xlY3VsZXMgcmVxdWlyZSBmYXIgbW9yZSBlbmVyZ3kgdG8gYnJlYWsgdGhhbiB3ZWFrIExvbmRvbiBkaXNwZXJzaW9uIGZvcmNlcyBpbiBhbGthbmVzXHUyMDE0Z2l2aW5nIEgtYm9uZGVkIGRyb3BsZXRzIGEgbXVjaCBoaWdoZXIgYm9pbGluZyBwb2ludCEnLFxuICAgIHdvcmxkV2lkdGg6IDIzNTAsXG4gICAgd29ybGRIZWlnaHQ6IDkyMCxcbiAgICBzcGF3bjogeyB4OiAxMTAsIHk6IDc0MCB9LFxuICAgIGdvYWw6IHsgeDogMjE3MCwgeTogMjcwIH0sXG4gICAgc3RhcnRDb2F0aW5nOiAnYWxrYW5lJyxcbiAgICBwYXJTd2FwczNTdGFyOiA1LFxuICAgIHBhclN3YXBzMlN0YXI6IDksXG4gICAgc3VyZ2U6IHtcbiAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgICBpbnRlcnZhbFNlYzogMTYsXG4gICAgICB3YXJuaW5nU2VjOiAyLjYsXG4gICAgICBhY3RpdmVTZWM6IDMuNixcbiAgICB9LFxuICAgIHBsYXRmb3JtczogW1xuICAgICAgLy8gU3RhcnRpbmcgbGFiIGJlbmNoXG4gICAgICB7IHg6IDAsIHk6IDgwMCwgdzogNDIwLCBoOiA2NCwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgICAgLy8gV2F4eSBub25wb2xhciBzcGVlZCBydW53YXkgKEFsa2FuZSB6b29tcyBhY3Jvc3MhKVxuICAgICAgeyB4OiA0MjAsIHk6IDgwMCwgdzogMzgwLCBoOiA0OCwgc3VyZmFjZTogJ3dheCcgfSxcbiAgICAgIC8vIEdhcCBqdW1wIG9udG8gYmVuY2ggYWZ0ZXIgd2F4IGJvb3N0XG4gICAgICB7IHg6IDk1MCwgeTogNzYwLCB3OiAzMjAsIGg6IDU2LCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBTdGVwLXVwIGJlbmNoIG92ZXIgQnVuc2VuIHZlbnRcbiAgICAgIHsgeDogMTE2MCwgeTogNjUwLCB3OiAxODAsIGg6IDQ0LCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBMYW5kaW5nIGJlbmNoIGJlZm9yZSBnbGFzcyBjaGltbmV5XG4gICAgICB7IHg6IDEzNjAsIHk6IDc0MCwgdzogMjgwLCBoOiA1Niwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgICAgLy8gVmVydGljYWwgSHlkcm9waGlsaWMgR2xhc3MgQ2hpbW5leSAoTGVmdCAmIFJpZ2h0IHdhbGxzLCAxNjVweCBnYXApXG4gICAgICB7IHg6IDE0NzAsIHk6IDMxMCwgdzogNDAsIGg6IDM1MCwgc3VyZmFjZTogJ2dsYXNzJyB9LFxuICAgICAgeyB4OiAxNjc1LCB5OiAzNDAsIHc6IDQwLCBoOiA0MjAsIHN1cmZhY2U6ICdnbGFzcycgfSxcbiAgICAgIC8vIFVwcGVyIGxlZGdlIGFmdGVyIGNsaW1iaW5nIGdsYXNzIGNoaW1uZXlcbiAgICAgIHsgeDogMTcxNSwgeTogMzQwLCB3OiAyMjAsIGg6IDQ4LCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBGaW5hbCBnb2FsIGJlbmNoXG4gICAgICB7IHg6IDIwMTAsIHk6IDM0MCwgdzogMzEwLCBoOiA1Niwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgICAgLy8gTG93ZXIgc2FmZXR5IGJlbmNoIHVuZGVyIGNoaW1uZXkvcmlnaHQgc2lkZVxuICAgICAgeyB4OiAxNjQwLCB5OiA4MDAsIHc6IDQyMCwgaDogNjQsIHN1cmZhY2U6ICdiZW5jaCcgfSxcbiAgICBdLFxuICAgIGhlYXRab25lczogW1xuICAgICAgLy8gQnVuc2VuIGhlYXQgY29sdW1uIGJldHdlZW4gd2F4IHJ1bndheSBhbmQgbWlkIGJlbmNoXG4gICAgICB7IHg6IDEwMjUsIHk6IDU0MCwgdzogOTYsIGg6IDIyMCwgYnVybmVyWTogNzYwIH0sXG4gICAgICAvLyBCdW5zZW4gaGVhdCBjb2x1bW4gZ3VhcmRpbmcgdGhlIGZpbmFsIGJyaWRnZVxuICAgICAgeyB4OiAxODUwLCB5OiAxNTAsIHc6IDEwMCwgaDogMTkwLCBidXJuZXJZOiAzNDAgfSxcbiAgICBdLFxuICAgIGNyeW9ab25lczogW10sXG4gICAgZW56eW1lczogW1xuICAgICAgeyB4OiA2NDAsIHk6IDczNSB9LFxuICAgICAgeyB4OiAxNTkwLCB5OiA0NzAgfSxcbiAgICBdLFxuICAgIGNoZWNrcG9pbnRzOiBbeyB4OiAxNDEwLCB5OiA2OTAgfV0sXG4gICAgc2lnbnBvc3RzOiBbXG4gICAgICB7IHg6IDQ3MCwgeTogNzQyLCB0ZXh0OiAnTm9ucG9sYXIgV2F4OiBbMV0gQWxrYW5lIHNsaWRlcyBmYXN0IScgfSxcbiAgICAgIHsgeDogMTAyMCwgeTogNzAyLCB0ZXh0OiAnQm9pbGluZyBWZW50ISBTd2FwIHRvIFszXSBILUJvbmQhJyB9LFxuICAgICAgeyB4OiAxNTgwLCB5OiA2ODIsIHRleHQ6ICdIeWRyb3BoaWxpYyBHbGFzczogQ2xpbmcgJiBXYWxsLUp1bXAgd2l0aCBbM10hJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0xhYiAyOiBDcnlvIENvbHVtbicsXG4gICAgc3VidGl0bGU6ICdEaXBvbGUgR3JpcCwgRnJlZXppbmcgUGF0Y2hlcyAmIFNvbHZlbnQgU2hpZWxkcycsXG4gICAgY2hlbWlzdHJ5VGlwOlxuICAgICAgJ0luIHN1Yi16ZXJvIGNvb2xpbmcgem9uZXMsIHdhdGVyXHUyMDE5cyBzdHJvbmcgaHlkcm9nZW4gYm9uZHMgbG9jayBpbnRvIGEgcmlnaWQgaWNlIGNyeXN0YWwgbGF0dGljZS4gUG9sYXIga2V0b25lcyAoZGlwb2xlLWRpcG9sZSkgYW5kIHNvbHZlbnQgc2hpZWxkcyBkaXNydXB0IHRoYXQgbGF0dGljZSBzbyB5b3Uga2VlcCBtb3ZpbmchJyxcbiAgICB3b3JsZFdpZHRoOiAyNTUwLFxuICAgIHdvcmxkSGVpZ2h0OiA5ODAsXG4gICAgc3Bhd246IHsgeDogMTEwLCB5OiA3OTAgfSxcbiAgICBnb2FsOiB7IHg6IDIzODAsIHk6IDI2MCB9LFxuICAgIHN0YXJ0Q29hdGluZzogJ3dhdGVyJyxcbiAgICBwYXJTd2FwczNTdGFyOiA3LFxuICAgIHBhclN3YXBzMlN0YXI6IDEyLFxuICAgIHN1cmdlOiB7XG4gICAgICBlbmFibGVkOiB0cnVlLFxuICAgICAgaW50ZXJ2YWxTZWM6IDE1LFxuICAgICAgd2FybmluZ1NlYzogMi41LFxuICAgICAgYWN0aXZlU2VjOiAzLjgsXG4gICAgfSxcbiAgICBwbGF0Zm9ybXM6IFtcbiAgICAgIC8vIFN0YXJ0IGJlbmNoXG4gICAgICB7IHg6IDAsIHk6IDg1MCwgdzogMzgwLCBoOiA2NCwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgICAgLy8gTWlkIGJlbmNoIHdpdGggY3J5byB6b25lXG4gICAgICB7IHg6IDQ2MCwgeTogODIwLCB3OiAzNjAsIGg6IDU2LCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBQb2xhciBjZXJhbWljIHZlcnRpY2FsIGNsaW1iIHNoYWZ0IChLZXRvbmUgZXhjZWxzIGhlcmUhKVxuICAgICAgeyB4OiA4NDAsIHk6IDQyMCwgdzogNDYsIGg6IDMzMCwgc3VyZmFjZTogJ3BvbGFyJyB9LFxuICAgICAgeyB4OiAxMDQ2LCB5OiA0NjAsIHc6IDQ2LCBoOiAzODAsIHN1cmZhY2U6ICdwb2xhcicgfSxcbiAgICAgIC8vIE1pZC11cHBlciBicmlkZ2UgYWZ0ZXIgcG9sYXIgc2hhZnRcbiAgICAgIHsgeDogMTA5MiwgeTogNDYwLCB3OiAzMjAsIGg6IDUwLCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBXYXggc3BlZWQgYnJpZGdlIG92ZXIgaGVhdCBnYXBcbiAgICAgIHsgeDogMTQ2MCwgeTogNDYwLCB3OiAyOTAsIGg6IDQ0LCBzdXJmYWNlOiAnd2F4JyB9LFxuICAgICAgLy8gQ3J5byArIEdsYXNzIGNsaW1iIHN0YWdpbmcgYmVuY2hcbiAgICAgIHsgeDogMTg1MCwgeTogNTIwLCB3OiAyODAsIGg6IDUyLCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBIeWRyb3BoaWxpYyBnbGFzcyB3YWxsIHRvIGdvYWwgdGllclxuICAgICAgeyB4OiAyMDkwLCB5OiAyNDAsIHc6IDQwLCBoOiAyODAsIHN1cmZhY2U6ICdnbGFzcycgfSxcbiAgICAgIHsgeDogMTkxMCwgeTogMjAwLCB3OiA0MCwgaDogMjMwLCBzdXJmYWNlOiAnZ2xhc3MnIH0sXG4gICAgICAvLyBHb2FsIHBsYXRmb3JtXG4gICAgICB7IHg6IDIxMzAsIHk6IDMzMCwgdzogMzgwLCBoOiA1Niwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgICAgLy8gTG93ZXIgY2F0Y2ggYmVuY2hcbiAgICAgIHsgeDogODIwLCB5OiA4NjAsIHc6IDUwMCwgaDogNjQsIHN1cmZhY2U6ICdiZW5jaCcgfSxcbiAgICBdLFxuICAgIGhlYXRab25lczogW1xuICAgICAgeyB4OiAxMjEwLCB5OiAyNjAsIHc6IDk2LCBoOiAyMDAsIGJ1cm5lclk6IDQ2MCB9LFxuICAgICAgeyB4OiAxOTYwLCB5OiAzMzAsIHc6IDkwLCBoOiAxOTAsIGJ1cm5lclk6IDUyMCB9LFxuICAgIF0sXG4gICAgY3J5b1pvbmVzOiBbXG4gICAgICB7IHg6IDU2MCwgeTogNjkwLCB3OiAxNDUsIGg6IDEzMCwgbm96emxlU2lkZTogJ3RvcCcgfSxcbiAgICAgIHsgeDogMTI5MCwgeTogMzM1LCB3OiAxMjAsIGg6IDEyNSwgbm96emxlU2lkZTogJ3RvcCcgfSxcbiAgICAgIHsgeDogMjE5MCwgeTogMjAwLCB3OiAxMjUsIGg6IDEzMCwgbm96emxlU2lkZTogJ3RvcCcgfSxcbiAgICBdLFxuICAgIGVuenltZXM6IFtcbiAgICAgIHsgeDogNzYwLCB5OiA3NjAgfSxcbiAgICAgIHsgeDogMTU5MCwgeTogMzk1IH0sXG4gICAgICB7IHg6IDIwMTAsIHk6IDMwMCB9LFxuICAgIF0sXG4gICAgY2hlY2twb2ludHM6IFt7IHg6IDExNDAsIHk6IDQxMCB9XSxcbiAgICBzaWducG9zdHM6IFtcbiAgICAgIHsgeDogNTEwLCB5OiA3NjAsIHRleHQ6ICdDcnlvIFBhdGNoIGZyZWV6ZXMgSC1Cb25kcyEgUHJlc3MgW0ZdIGZvciBTb2x2ZW50IENhcHN1bGUhJyB9LFxuICAgICAgeyB4OiA5MjAsIHk6IDc5NSwgdGV4dDogJ1BvbGFyIENlcmFtaWMgV2FsbDogWzJdIEtldG9uZSBncmlwcyBiZXN0IScgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdMYWIgMzogQm9pbGluZyBUb3dlcicsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXIgQWxsIFRocmVlIEludGVybW9sZWN1bGFyIEZvcmNlcycsXG4gICAgY2hlbWlzdHJ5VGlwOlxuICAgICAgJ1JlYWwgY2hlbWljYWwgZW5naW5lZXJzIHR1bmUgc29sdmVudCBwb2xhcml0eSBhbmQgaW50ZXJtb2xlY3VsYXIgZm9yY2VzIGNvbnRpbnVvdXNseTogZGlzcGVyc2lvbiBmb3Igd2F4eSBnbGlkZXMsIGRpcG9sZS1kaXBvbGUgZm9yIHBvbGFyIGNlcmFtaWNzLCBhbmQgSC1ib25kaW5nIHRvIHN1cnZpdmUgYm9pbGluZyBzdXJnZXMhJyxcbiAgICB3b3JsZFdpZHRoOiAyNzAwLFxuICAgIHdvcmxkSGVpZ2h0OiAxMTIwLFxuICAgIHNwYXduOiB7IHg6IDEwMCwgeTogOTQwIH0sXG4gICAgZ29hbDogeyB4OiAyNTEwLCB5OiAyMjAgfSxcbiAgICBzdGFydENvYXRpbmc6ICdhbGthbmUnLFxuICAgIHBhclN3YXBzM1N0YXI6IDksXG4gICAgcGFyU3dhcHMyU3RhcjogMTUsXG4gICAgc3VyZ2U6IHtcbiAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgICBpbnRlcnZhbFNlYzogMTMuNSxcbiAgICAgIHdhcm5pbmdTZWM6IDIuNCxcbiAgICAgIGFjdGl2ZVNlYzogNC4wLFxuICAgIH0sXG4gICAgcGxhdGZvcm1zOiBbXG4gICAgICAvLyBTdGFydCBiZW5jaCArIHdheCBsYXVuY2hcbiAgICAgIHsgeDogMCwgeTogMTAwMCwgdzogMzIwLCBoOiA2NCwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgICAgeyB4OiAzMjAsIHk6IDEwMDAsIHc6IDM0MCwgaDogNDgsIHN1cmZhY2U6ICd3YXgnIH0sXG4gICAgICAvLyBJc2xhbmQgYmVuY2ggYWNyb3NzIHdpZGUgZ2FwXG4gICAgICB7IHg6IDgyMCwgeTogOTUwLCB3OiAyODAsIGg6IDU2LCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBGaXJzdCB2ZXJ0aWNhbCB0b3dlcjogSHlkcm9waGlsaWMgZ2xhc3MgY2hpbW5leVxuICAgICAgeyB4OiAxMDUwLCB5OiA1MTAsIHc6IDQwLCBoOiAzNzAsIHN1cmZhY2U6ICdnbGFzcycgfSxcbiAgICAgIHsgeDogMTI1NSwgeTogNTUwLCB3OiA0MCwgaDogNDMwLCBzdXJmYWNlOiAnZ2xhc3MnIH0sXG4gICAgICAvLyBNaWQtdG93ZXIgc3RhZ2luZyBwbGF0Zm9ybVxuICAgICAgeyB4OiAxMjk1LCB5OiA1NjAsIHc6IDMzMCwgaDogNTIsIHN1cmZhY2U6ICdiZW5jaCcgfSxcbiAgICAgIC8vIFNlY29uZCB3YXggZGFzaFxuICAgICAgeyB4OiAxNjI1LCB5OiA1NjAsIHc6IDI3MCwgaDogNDQsIHN1cmZhY2U6ICd3YXgnIH0sXG4gICAgICAvLyBVcHBlci1yaWdodCBzdGFnaW5nIGJlbmNoXG4gICAgICB7IHg6IDE5OTAsIHk6IDYwMCwgdzogMjgwLCBoOiA1Miwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgICAgLy8gRmluYWwgbWl4ZWQgUG9sYXIgKyBHbGFzcyB2ZXJ0aWNhbCBzaGFmdCB0byB0b3AgZmxhc2tcbiAgICAgIHsgeDogMjA0MCwgeTogMjIwLCB3OiA0NiwgaDogMzEwLCBzdXJmYWNlOiAncG9sYXInIH0sXG4gICAgICB7IHg6IDIyNDUsIHk6IDI5MCwgdzogNDAsIGg6IDM0MCwgc3VyZmFjZTogJ2dsYXNzJyB9LFxuICAgICAgLy8gU3VtbWl0IGdvYWwgYmVuY2hcbiAgICAgIHsgeDogMjI4NSwgeTogMjkwLCB3OiAzODAsIGg6IDU2LCBzdXJmYWNlOiAnYmVuY2gnIH0sXG4gICAgICAvLyBMb3dlciBzYWZldHkgZmxvb3JcbiAgICAgIHsgeDogMTAyMCwgeTogMTAyMCwgdzogNDAwLCBoOiA2NCwgc3VyZmFjZTogJ2JlbmNoJyB9LFxuICAgIF0sXG4gICAgaGVhdFpvbmVzOiBbXG4gICAgICB7IHg6IDg5MCwgeTogNzQwLCB3OiA5NiwgaDogMjEwLCBidXJuZXJZOiA5NTAgfSxcbiAgICAgIHsgeDogMTQxMCwgeTogMzUwLCB3OiAxMDAsIGg6IDIxMCwgYnVybmVyWTogNTYwIH0sXG4gICAgICB7IHg6IDIxMDAsIHk6IDQwMCwgdzogOTYsIGg6IDIwMCwgYnVybmVyWTogNjAwIH0sXG4gICAgXSxcbiAgICBjcnlvWm9uZXM6IFtcbiAgICAgIHsgeDogMTEyMCwgeTogNzMwLCB3OiAxMjAsIGg6IDEyMCwgbm96emxlU2lkZTogJ3RvcCcgfSxcbiAgICAgIHsgeDogMTUxMCwgeTogNDM1LCB3OiAxMTUsIGg6IDEyNSwgbm96emxlU2lkZTogJ3RvcCcgfSxcbiAgICAgIHsgeDogMjMzNSwgeTogMTYwLCB3OiAxMjUsIGg6IDEzMCwgbm96emxlU2lkZTogJ3RvcCcgfSxcbiAgICBdLFxuICAgIGVuenltZXM6IFtcbiAgICAgIHsgeDogNTIwLCB5OiA5MzUgfSxcbiAgICAgIHsgeDogMTE2NSwgeTogNjIwIH0sXG4gICAgICB7IHg6IDE3NTAsIHk6IDQ5NSB9LFxuICAgICAgeyB4OiAyMTUwLCB5OiAzNDAgfSxcbiAgICBdLFxuICAgIGNoZWNrcG9pbnRzOiBbXG4gICAgICB7IHg6IDEzNDAsIHk6IDUxMCB9LFxuICAgICAgeyB4OiAyMDIwLCB5OiA1NTAgfSxcbiAgICBdLFxuICAgIHNpZ25wb3N0czogW1xuICAgICAgeyB4OiAzODAsIHk6IDk0MCwgdGV4dDogJ1RoZXJtYWwgU3VyZ2VzIGhpdCBmYXN0ZXIgaGVyZVx1MjAxNHdhdGNoIHRoZSB3YXJuaW5nIScgfSxcbiAgICAgIHsgeDogMTM0NSwgeTogNTAwLCB0ZXh0OiAnR3JhYiBFbnp5bWUgRmxhc2tzIGZvciBpbnN0YW50IGNvYXRpbmcgc3dhcHMhJyB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImV4cG9ydCB0eXBlIENvYXRpbmdUeXBlID0gJ2Fsa2FuZScgfCAna2V0b25lJyB8ICd3YXRlcic7XG5cbmV4cG9ydCB0eXBlIFN1cmZhY2VUeXBlID0gJ2JlbmNoJyB8ICd3YXgnIHwgJ3BvbGFyJyB8ICdnbGFzcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29hdGluZ1NwZWMge1xuICBpZDogQ29hdGluZ1R5cGU7XG4gIGtleU51bTogc3RyaW5nO1xuICBsYWJlbDogc3RyaW5nO1xuICBzaG9ydExhYmVsOiBzdHJpbmc7XG4gIGZvcmNlTmFtZTogc3RyaW5nO1xuICBjb2xvcjogbnVtYmVyO1xuICBoZXhDb2xvcjogc3RyaW5nO1xuICBhY2NlbnRIZXg6IHN0cmluZztcbiAgdGV4dHVyZUtleTogc3RyaW5nO1xuICAvKiogVmlzdWFsIHNjYWxlIHJlbGF0aXZlIHRvIGJhc2UgY291cmllcl93YXRlciBoZWlnaHQgKDI0OHB4IG9wYXF1ZSkgKi9cbiAgYmFzZVNjYWxlRmFjdG9yOiBudW1iZXI7XG4gIC8qKiBIZWF0IGdhaW5lZCBwZXIgc2Vjb25kIGluIGEgQnVuc2VuIGhlYXQgdmVudCAqL1xuICB2ZW50SGVhdFJhdGU6IG51bWJlcjtcbiAgLyoqIEhlYXQgZ2FpbmVkIHBlciBzZWNvbmQgZHVyaW5nIGEgVGhlcm1hbCBTdXJnZSAqL1xuICBzdXJnZUhlYXRSYXRlOiBudW1iZXI7XG4gIC8qKiBNYXggZG93bndhcmQgc2xpZGUgc3BlZWQgKHB4L3MpIHdoZW4gY2xpbmdpbmcgdG8gYSBoeWRyb3BoaWxpYyBnbGFzcyB3YWxsICovXG4gIGdsYXNzU2xpZGVTcGVlZDogbnVtYmVyO1xuICAvKiogTWF4IGRvd253YXJkIHNsaWRlIHNwZWVkIChweC9zKSB3aGVuIGNsaW5naW5nIHRvIGEgcG9sYXIgY2VyYW1pYyB3YWxsICovXG4gIHBvbGFyU2xpZGVTcGVlZDogbnVtYmVyO1xuICAvKiogV2hldGhlciB0aGlzIGNvYXRpbmcgY2FuIHdhbGwtanVtcCBvZmYgZ2xhc3Mgd2FsbHMgKi9cbiAgY2FuQ2xpbmdHbGFzczogYm9vbGVhbjtcbiAgLyoqIFdoZXRoZXIgdGhpcyBjb2F0aW5nIGNhbiB3YWxsLWp1bXAgb2ZmIHBvbGFyIHdhbGxzICovXG4gIGNhbkNsaW5nUG9sYXI6IGJvb2xlYW47XG4gIC8qKiBTcGVlZCBtdWx0aXBsaWVyIG9uIG5vbnBvbGFyIHdheCBzdXJmYWNlcyAqL1xuICB3YXhTcGVlZE11bHQ6IG51bWJlcjtcbiAgLyoqIFdoZXRoZXIgZnJlZXppbmcgcGF0Y2hlcyBsb2NrIHRoaXMgY29hdGluZyBpbiBpY2UgKi9cbiAgZnJlZXplc0luQ3J5bzogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNvbnN0IENPQVRJTkdTOiBSZWNvcmQ8Q29hdGluZ1R5cGUsIENvYXRpbmdTcGVjPiA9IHtcbiAgYWxrYW5lOiB7XG4gICAgaWQ6ICdhbGthbmUnLFxuICAgIGtleU51bTogJzEnLFxuICAgIGxhYmVsOiAnTm9ucG9sYXIgQWxrYW5lJyxcbiAgICBzaG9ydExhYmVsOiAnQWxrYW5lJyxcbiAgICBmb3JjZU5hbWU6ICdMb25kb24gRGlzcGVyc2lvbicsXG4gICAgY29sb3I6IDB4ZTZhMTMwLFxuICAgIGhleENvbG9yOiAnI2U2YTEzMCcsXG4gICAgYWNjZW50SGV4OiAnI2ZmZjBjMicsXG4gICAgdGV4dHVyZUtleTogJ2NvdXJpZXJfYWxrYW5lJyxcbiAgICBiYXNlU2NhbGVGYWN0b3I6IDI0OCAvIDQyNSxcbiAgICB2ZW50SGVhdFJhdGU6IDgyLFxuICAgIHN1cmdlSGVhdFJhdGU6IDY0LFxuICAgIGdsYXNzU2xpZGVTcGVlZDogMzYwLFxuICAgIHBvbGFyU2xpZGVTcGVlZDogMzIwLFxuICAgIGNhbkNsaW5nR2xhc3M6IGZhbHNlLFxuICAgIGNhbkNsaW5nUG9sYXI6IGZhbHNlLFxuICAgIHdheFNwZWVkTXVsdDogMS41MixcbiAgICBmcmVlemVzSW5DcnlvOiBmYWxzZSxcbiAgfSxcbiAga2V0b25lOiB7XG4gICAgaWQ6ICdrZXRvbmUnLFxuICAgIGtleU51bTogJzInLFxuICAgIGxhYmVsOiAnUG9sYXIgS2V0b25lJyxcbiAgICBzaG9ydExhYmVsOiAnS2V0b25lJyxcbiAgICBmb3JjZU5hbWU6ICdEaXBvbGUtRGlwb2xlJyxcbiAgICBjb2xvcjogMHhhNDU0YzQsXG4gICAgaGV4Q29sb3I6ICcjYTQ1NGM0JyxcbiAgICBhY2NlbnRIZXg6ICcjZjFkNmZmJyxcbiAgICB0ZXh0dXJlS2V5OiAnY291cmllcl9rZXRvbmUnLFxuICAgIGJhc2VTY2FsZUZhY3RvcjogMjQ4IC8gNDExLFxuICAgIHZlbnRIZWF0UmF0ZTogMzYsXG4gICAgc3VyZ2VIZWF0UmF0ZTogMjgsXG4gICAgZ2xhc3NTbGlkZVNwZWVkOiAxNTUsXG4gICAgcG9sYXJTbGlkZVNwZWVkOiAzOCxcbiAgICBjYW5DbGluZ0dsYXNzOiB0cnVlLFxuICAgIGNhbkNsaW5nUG9sYXI6IHRydWUsXG4gICAgd2F4U3BlZWRNdWx0OiAwLjk2LFxuICAgIGZyZWV6ZXNJbkNyeW86IGZhbHNlLFxuICB9LFxuICB3YXRlcjoge1xuICAgIGlkOiAnd2F0ZXInLFxuICAgIGtleU51bTogJzMnLFxuICAgIGxhYmVsOiAnV2F0ZXIgLyBBbGNvaG9sJyxcbiAgICBzaG9ydExhYmVsOiAnSC1Cb25kJyxcbiAgICBmb3JjZU5hbWU6ICdIeWRyb2dlbiBCb25kaW5nJyxcbiAgICBjb2xvcjogMHgyYmE4ZDksXG4gICAgaGV4Q29sb3I6ICcjMmJhOGQ5JyxcbiAgICBhY2NlbnRIZXg6ICcjZDJmNGZmJyxcbiAgICB0ZXh0dXJlS2V5OiAnY291cmllcl93YXRlcicsXG4gICAgYmFzZVNjYWxlRmFjdG9yOiAxLjAsXG4gICAgdmVudEhlYXRSYXRlOiAwLFxuICAgIHN1cmdlSGVhdFJhdGU6IDMsXG4gICAgZ2xhc3NTbGlkZVNwZWVkOiAzMixcbiAgICBwb2xhclNsaWRlU3BlZWQ6IDcyLFxuICAgIGNhbkNsaW5nR2xhc3M6IHRydWUsXG4gICAgY2FuQ2xpbmdQb2xhcjogdHJ1ZSxcbiAgICB3YXhTcGVlZE11bHQ6IDAuNzgsXG4gICAgZnJlZXplc0luQ3J5bzogdHJ1ZSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDT0FUSU5HX09SREVSOiBDb2F0aW5nVHlwZVtdID0gWydhbGthbmUnLCAna2V0b25lJywgJ3dhdGVyJ107XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGxhdGZvcm1EZWYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIHN1cmZhY2U6IFN1cmZhY2VUeXBlO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEhlYXRab25lRGVmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICAvKiogWSBwb3NpdGlvbiBvZiB0aGUgQnVuc2VuIGJ1cm5lciBub3p6bGUgYXQgdGhlIGJvdHRvbSBvZiB0aGUgaGVhdCBjb2x1bW4gKi9cbiAgYnVybmVyWTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENyeW9ab25lRGVmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBub3p6bGVTaWRlOiAnbGVmdCcgfCAncmlnaHQnIHwgJ3RvcCc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRW56eW1lRGVmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2hlY2twb2ludERlZiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN1cmdlQ29uZmlnIHtcbiAgZW5hYmxlZDogYm9vbGVhbjtcbiAgaW50ZXJ2YWxTZWM6IG51bWJlcjtcbiAgd2FybmluZ1NlYzogbnVtYmVyO1xuICBhY3RpdmVTZWM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMZXZlbERlZiB7XG4gIGlkOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIGNoZW1pc3RyeVRpcDogc3RyaW5nO1xuICB3b3JsZFdpZHRoOiBudW1iZXI7XG4gIHdvcmxkSGVpZ2h0OiBudW1iZXI7XG4gIHNwYXduOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIGdvYWw6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgc3RhcnRDb2F0aW5nOiBDb2F0aW5nVHlwZTtcbiAgcGFyU3dhcHMzU3RhcjogbnVtYmVyO1xuICBwYXJTd2FwczJTdGFyOiBudW1iZXI7XG4gIHBsYXRmb3JtczogUGxhdGZvcm1EZWZbXTtcbiAgaGVhdFpvbmVzOiBIZWF0Wm9uZURlZltdO1xuICBjcnlvWm9uZXM6IENyeW9ab25lRGVmW107XG4gIGVuenltZXM6IEVuenltZURlZltdO1xuICBjaGVja3BvaW50czogQ2hlY2twb2ludERlZltdO1xuICBzdXJnZTogU3VyZ2VDb25maWc7XG4gIHNpZ25wb3N0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdGV4dDogc3RyaW5nIH0+O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgc3RhcnNCeUxldmVsOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+O1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnbGV2ZWxjb21wbGV0ZScgfCAnZ2FtZW92ZXInO1xuICBzY29yZTogbnVtYmVyO1xuICBsaXZlczogbnVtYmVyO1xuICBsZXZlbEluZGV4OiBudW1iZXI7XG4gIGNvYXRpbmc6IENvYXRpbmdUeXBlO1xuICBzd2Fwc1VzZWQ6IG51bWJlcjtcbiAgcGVyZmVjdFN3YXBzOiBudW1iZXI7XG4gIGhlYXQ6IG51bWJlcjtcbiAgZnJvemVuOiBib29sZWFuO1xuICBlbnp5bWVUaW1lcjogbnVtYmVyO1xuICBzdXJnZVBoYXNlOiAnaWRsZScgfCAnd2FybmluZycgfCAnYWN0aXZlJztcbiAgcGxheWVyOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBncm91bmRlZDogYm9vbGVhbiB9IHwgbnVsbDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHN0YXJ0TGV2ZWw/KGluZGV4OiBudW1iZXIpOiB2b2lkO1xuICBzZXRDb2F0aW5nPyhjOiBDb2F0aW5nVHlwZSk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gICAgcGlsbG93Zm9ydD86IHtcbiAgICAgIHN0b3JhZ2U/OiB7XG4gICAgICAgIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgICAgICAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gICAgICAgIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gICAgICAgIGNsZWFyKCk6IFByb21pc2U8dm9pZD47XG4gICAgICAgIGtleXMoKTogUHJvbWlzZTxzdHJpbmdbXT47XG4gICAgICB9O1xuICAgICAgZ2FtZXBhZD86IHtcbiAgICAgICAgc2V0Q29udHJvbHMoY29udHJvbHM6IHtcbiAgICAgICAgICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICAgICAgICAgIGE/OiB0cnVlIHwgc3RyaW5nIHwgeyBsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZyB9O1xuICAgICAgICAgIGI/OiB0cnVlIHwgc3RyaW5nIHwgeyBsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZyB9O1xuICAgICAgICAgIHk/OiB0cnVlIHwgc3RyaW5nIHwgeyBsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZyB9O1xuICAgICAgICAgIHg/OiB0cnVlIHwgc3RyaW5nIHwgeyBsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZyB9O1xuICAgICAgICB9IHwgbnVsbCk6IHZvaWQ7XG4gICAgICB9O1xuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgQ09BVElOR1MsXG4gIENPQVRJTkdfT1JERVIsXG4gIENvYXRpbmdUeXBlLFxuICBMZXZlbERlZixcbiAgU3VyZmFjZVR5cGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGdldFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEsIHNldFRvdWNoR2FtZXBhZCwgaXNDb2Fyc2VQb2ludGVyIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmludGVyZmFjZSBSdW50aW1lSGVhdFpvbmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGJ1cm5lclk6IG51bWJlcjtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJ1cm5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUnVudGltZUNyeW9ab25lIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBtZWx0ZWRUaW1lcjogbnVtYmVyO1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbm96emxlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJ1bnRpbWVFbnp5bWUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgY29sbGVjdGVkOiBib29sZWFuO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJ1bnRpbWVDYXBzdWxlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJ1bnRpbWVDaGVja3BvaW50IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFjdGl2YXRlZDogYm9vbGVhbjtcbiAgZmxhZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgV2F0ZXJjb2xvclBhcnRpY2xlIHtcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGdyb3c6IG51bWJlcjtcbn1cblxuY29uc3QgUExBWUVSX0JPRFlfVyA9IDM0O1xuY29uc3QgUExBWUVSX0JPRFlfSCA9IDQyO1xuY29uc3QgVklTVUFMX0JBU0VfU0NBTEUgPSA1OCAvIDI0ODsgLy8gfjU4cHggd29ybGQgaGVpZ2h0IGZvciBiYXNlIDI0OHB4IG9wYXF1ZSB3YXRlciBkcm9wbGV0XG5jb25zdCBGUk9aRU5fVklTVUFMX1NDQUxFID0gNzIgLyA3NDA7XG5jb25zdCBCQVNFX01PVkVfU1BFRUQgPSAyNzA7XG5jb25zdCBKVU1QX1ZZID0gLTU5MDtcbmNvbnN0IFdBTExfSlVNUF9WWCA9IDMyNTtcbmNvbnN0IFdBTExfSlVNUF9WWSA9IC01NjU7XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIGxldmVsITogTGV2ZWxEZWY7XG5cbiAgLy8gV29ybGQgJiBwYXJhbGxheFxuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHVpQ2FtZXJhITogUGhhc2VyLkNhbWVyYXMuU2NlbmUyRC5DYW1lcmE7XG4gIHByaXZhdGUgcGxhdGZvcm1zITogUGhhc2VyLlBoeXNpY3MuQXJjYWRlLlN0YXRpY0dyb3VwO1xuICBwcml2YXRlIHBsYXRmb3JtRGVmczogQXJyYXk8eyByZWN0OiBQaGFzZXIuR2VvbS5SZWN0YW5nbGU7IHN1cmZhY2U6IFN1cmZhY2VUeXBlIH0+ID0gW107XG5cbiAgLy8gUGxheWVyIHBoeXNpY3MgYW5jaG9yICsgZGVjb3VwbGVkIHZpc3VhbCBzcHJpdGVcbiAgcHJpdmF0ZSBwbGF5ZXJBbmNob3IhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHBsYXllckJvZHkhOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgcHJpdmF0ZSBwbGF5ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHBsYXllckF1cmEhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHBsYXllclNoaW5lITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG5cbiAgLy8gR29hbFxuICBwcml2YXRlIGdvYWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ29hbEhhbG8hOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgaGVhdFpvbmVzOiBSdW50aW1lSGVhdFpvbmVbXSA9IFtdO1xuICBwcml2YXRlIGNyeW9ab25lczogUnVudGltZUNyeW9ab25lW10gPSBbXTtcbiAgcHJpdmF0ZSBlbnp5bWVzOiBSdW50aW1lRW56eW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBjaGVja3BvaW50czogUnVudGltZUNoZWNrcG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIGNhcHN1bGVzOiBSdW50aW1lQ2Fwc3VsZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBXYXRlcmNvbG9yUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIEdhbWVwbGF5IHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6ICdwbGF5aW5nJyB8ICdsZXZlbGNvbXBsZXRlJyB8ICdnYW1lb3ZlcicgPSAncGxheWluZyc7XG4gIHByaXZhdGUgY29hdGluZzogQ29hdGluZ1R5cGUgPSAnd2F0ZXInO1xuICBwcml2YXRlIGZhY2luZyA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzd2Fwc1VzZWQgPSAwO1xuICBwcml2YXRlIHBlcmZlY3RTd2FwcyA9IDA7XG4gIHByaXZhdGUgc3dhcENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBjYXBzdWxlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGVuenltZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBoZWF0ID0gMDtcbiAgcHJpdmF0ZSBmcm96ZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBmcmVlemVUaGF3UHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIGludnVsblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzcGF3blBvcyA9IHsgeDogMTAwLCB5OiA3MDAgfTtcblxuICAvLyBNb3ZlbWVudCBmZWVsXG4gIHByaXZhdGUgY295b3RlVGltZXIgPSAwO1xuICBwcml2YXRlIGp1bXBCdWZmZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgd2FsbENsaW5nRGlyID0gMDsgLy8gLTEgbGVmdCB3YWxsLCAxIHJpZ2h0IHdhbGwsIDAgbm9uZVxuICBwcml2YXRlIHdhbGxDbGluZ1N1cmZhY2U6IFN1cmZhY2VUeXBlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZ3JvdW5kU3VyZmFjZTogU3VyZmFjZVR5cGUgPSAnYmVuY2gnO1xuICBwcml2YXRlIHdhc0dyb3VuZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgd2FzQ2xpbmdpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3YWxsSnVtcExvY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgc3F1YXNoWCA9IDE7XG4gIHByaXZhdGUgc3F1YXNoWSA9IDE7XG5cbiAgLy8gVGhlcm1hbCBzdXJnZSBzdGF0ZVxuICBwcml2YXRlIHN1cmdlVGltZXIgPSAwO1xuICBwcml2YXRlIHN1cmdlUGhhc2U6ICdpZGxlJyB8ICd3YXJuaW5nJyB8ICdhY3RpdmUnID0gJ2lkbGUnO1xuICBwcml2YXRlIHN1cmdlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgLy8gSW5wdXRcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBPTkU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgVFdPOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFRIUkVFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBUQUI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTSElGVDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBSOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gSFVEIChzY3JlZW4tc3BhY2UsIHNjcm9sbEZhY3RvciAwKVxuICBwcml2YXRlIGh1ZFJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxldmVsQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3dhcHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVhdEJhckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhlYXRCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhlYXRCYXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1cmdlQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdXJnZUJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbnp5bWVCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmcm96ZW5Qcm9tcHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb2F0aW5nUGlsbHM6IE1hcDxcbiAgICBDb2F0aW5nVHlwZSxcbiAgICB7IGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjsgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljczsgdzogbnVtYmVyOyBoOiBudW1iZXIgfVxuICA+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHNvbHZlbnRQaWxsIToge1xuICAgIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB3OiBudW1iZXI7XG4gICAgaDogbnVtYmVyO1xuICB9O1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9kYWxSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBSZXNpemUgdHJhY2tpbmdcbiAgcHJpdmF0ZSBodWRIZWF0UmVjdCA9IHsgeDogMCwgeTogMCwgdzogMTgwLCBoOiAxNCB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiB7IGxldmVsSW5kZXg/OiBudW1iZXI7IHNjb3JlPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChkYXRhPy5sZXZlbEluZGV4ID8/IDAsIDAsIExFVkVMUy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmNvYXRpbmcgPSB0aGlzLmxldmVsLnN0YXJ0Q29hdGluZztcbiAgICB0aGlzLmZhY2luZyA9IDE7XG4gICAgdGhpcy5zY29yZSA9IGRhdGE/LnNjb3JlID8/IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zd2Fwc1VzZWQgPSAwO1xuICAgIHRoaXMucGVyZmVjdFN3YXBzID0gMDtcbiAgICB0aGlzLnN3YXBDb29sZG93biA9IDA7XG4gICAgdGhpcy5jYXBzdWxlQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuZW56eW1lVGltZXIgPSAwO1xuICAgIHRoaXMuaGVhdCA9IDA7XG4gICAgdGhpcy5mcm96ZW4gPSBmYWxzZTtcbiAgICB0aGlzLmZyZWV6ZVRoYXdQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDA7XG4gICAgdGhpcy5zcGF3blBvcyA9IHsgLi4udGhpcy5sZXZlbC5zcGF3biB9O1xuXG4gICAgdGhpcy5jb3lvdGVUaW1lciA9IDA7XG4gICAgdGhpcy5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgIHRoaXMud2FsbENsaW5nRGlyID0gMDtcbiAgICB0aGlzLndhbGxDbGluZ1N1cmZhY2UgPSBudWxsO1xuICAgIHRoaXMuZ3JvdW5kU3VyZmFjZSA9ICdiZW5jaCc7XG4gICAgdGhpcy53YXNHcm91bmRlZCA9IGZhbHNlO1xuICAgIHRoaXMud2FzQ2xpbmdpbmcgPSBmYWxzZTtcbiAgICB0aGlzLndhbGxKdW1wTG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLnNxdWFzaFggPSAxO1xuICAgIHRoaXMuc3F1YXNoWSA9IDE7XG5cbiAgICB0aGlzLnN1cmdlVGltZXIgPSAwO1xuICAgIHRoaXMuc3VyZ2VQaGFzZSA9ICdpZGxlJztcbiAgICB0aGlzLnBsYXRmb3JtRGVmcyA9IFtdO1xuICAgIHRoaXMuaGVhdFpvbmVzID0gW107XG4gICAgdGhpcy5jcnlvWm9uZXMgPSBbXTtcbiAgICB0aGlzLmVuenltZXMgPSBbXTtcbiAgICB0aGlzLmNoZWNrcG9pbnRzID0gW107XG4gICAgdGhpcy5jYXBzdWxlcyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5jb2F0aW5nUGlsbHMgPSBuZXcgTWFwKCk7XG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgc2V0VG91Y2hHYW1lcGFkKHRydWUpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignI2Y1ZWJkNicpO1xuICAgIHRoaXMucGh5c2ljcy53b3JsZC5zZXRCb3VuZHMoMCwgMCwgdGhpcy5sZXZlbC53b3JsZFdpZHRoLCB0aGlzLmxldmVsLndvcmxkSGVpZ2h0ICsgMjIwKTtcblxuICAgIC8vIFBhcmFsbGF4IHdhdGVyY29sb3IgbGFiIGJhY2tncm91bmQgKHNjcm9sbEZhY3RvciAwLCBzY3JvbGxlZCBtYW51YWxseSBieSBjYW1lcmEuc2Nyb2xsWClcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAnbGFiX2JnJylcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIEJ1aWxkIGxldmVsIHBsYXRmb3Jtc1xuICAgIHRoaXMucGxhdGZvcm1zID0gdGhpcy5waHlzaWNzLmFkZC5zdGF0aWNHcm91cCgpO1xuICAgIHRoaXMuYnVpbGRQbGF0Zm9ybXMoKTtcbiAgICB0aGlzLmJ1aWxkU2lnbnBvc3RzKCk7XG4gICAgdGhpcy5idWlsZEhlYXRab25lcygpO1xuICAgIHRoaXMuYnVpbGRDcnlvWm9uZXMoKTtcbiAgICB0aGlzLmJ1aWxkRW56eW1lcygpO1xuICAgIHRoaXMuYnVpbGRDaGVja3BvaW50cygpO1xuICAgIHRoaXMuYnVpbGRHb2FsKCk7XG4gICAgdGhpcy5idWlsZFBsYXllcigpO1xuXG4gICAgLy8gVGhlcm1hbCBzdXJnZSBmdWxsLXNjcmVlbiB3YXRlcmNvbG9yIGhlYXQgd2FzaFxuICAgIHRoaXMuc3VyZ2VPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAweGZmN2IyOSwgMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCg0NSk7XG5cbiAgICAvLyBDb2xsaXNpb25zXG4gICAgdGhpcy5waHlzaWNzLmFkZC5jb2xsaWRlcih0aGlzLnBsYXllckFuY2hvciwgdGhpcy5wbGF0Zm9ybXMpO1xuXG4gICAgLy8gQ2FtZXJhIHNldHVwXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIHRoaXMubGV2ZWwud29ybGRXaWR0aCwgdGhpcy5sZXZlbC53b3JsZEhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc3RhcnRGb2xsb3codGhpcy5wbGF5ZXJBbmNob3IsIHRydWUsIDAuMTEsIDAuMTEsIDAsIDI0KTtcblxuICAgIC8vIEtleWJvYXJkIGlucHV0XG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuXG4gICAgLy8gSFVEICYgTW9kYWxzIHJlbmRlcmVkIG9uIGRlZGljYXRlZCB6b29tPTEuMCBVSSBjYW1lcmEgc28gbWFpbiBjYW1lcmEgem9vbSBuZXZlciBjbGlwcyBIVURcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuICAgIHRoaXMubW9kYWxSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgwKTtcbiAgICB0aGlzLnVpQ2FtZXJhID0gdGhpcy5jYW1lcmFzLmFkZCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLnVpQ2FtZXJhLnNldFNjcm9sbCgwLCAwKTtcbiAgICB0aGlzLnVpQ2FtZXJhLnNldFpvb20oMSk7XG5cbiAgICBjb25zdCB1aU9iamVjdHMgPSBuZXcgU2V0PFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0PihbXG4gICAgICB0aGlzLnN1cmdlT3ZlcmxheSxcbiAgICAgIHRoaXMuaHVkUm9vdCxcbiAgICAgIHRoaXMubW9kYWxSb290LFxuICAgIF0pO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmlnbm9yZShbdGhpcy5zdXJnZU92ZXJsYXksIHRoaXMuaHVkUm9vdCwgdGhpcy5tb2RhbFJvb3RdKTtcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIHRoaXMuY2hpbGRyZW4ubGlzdCkge1xuICAgICAgaWYgKCF1aU9iamVjdHMuaGFzKGNoaWxkKSkge1xuICAgICAgICB0aGlzLnVpQ2FtZXJhLmlnbm9yZShjaGlsZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZEh1ZCh3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLmFwcGx5Q2FtZXJhQW5kQmdMYXlvdXQod2lkdGgsIGhlaWdodCk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgc2V0VG91Y2hHYW1lcGFkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleSBpbnRlcmFjdGlvbiBpbnNpZGUgZ2FtZVxuICAgIHRoaXMuaW5wdXQub25jZSgncG9pbnRlcmRvd24nLCAoKSA9PiBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub25jZSgna2V5ZG93bicsICgpID0+IGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpKTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dHMoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkITtcbiAgICB0aGlzLmN1cnNvcnMgPSBrYi5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgdGhpcy5rZXlzID0ge1xuICAgICAgQToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgIEQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICBXOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgU1BBQ0U6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgT05FOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk9ORSksXG4gICAgICBUV086IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVFdPKSxcbiAgICAgIFRIUkVFOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRIUkVFKSxcbiAgICAgIFE6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUSksXG4gICAgICBFOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgVEFCOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRBQiksXG4gICAgICBGOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkYpLFxuICAgICAgU0hJRlQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU0hJRlQpLFxuICAgICAgUjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICB9O1xuXG4gICAga2Iub24oJ2tleWRvd24tVEFCJywgKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY3ljbGVDb2F0aW5nKDEpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHRoaXMudHJ5U3dhcENvYXRpbmcoJ2Fsa2FuZScpKTtcbiAgICBrYi5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB0aGlzLnRyeVN3YXBDb2F0aW5nKCdrZXRvbmUnKSk7XG4gICAga2Iub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB0aGlzLnRyeVN3YXBDb2F0aW5nKCd3YXRlcicpKTtcbiAgICBrYi5vbigna2V5ZG93bi1RJywgKCkgPT4gdGhpcy5jeWNsZUNvYXRpbmcoLTEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1FJywgKCkgPT4gdGhpcy5jeWNsZUNvYXRpbmcoMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUYnLCAoKSA9PiB0aGlzLmRyb3BTb2x2ZW50Q2Fwc3VsZSgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1TSElGVCcsICgpID0+IHRoaXMuZHJvcFNvbHZlbnRDYXBzdWxlKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGF1ZGlvLnBsYXlDbGljayh0aGlzKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LCBzY29yZTogMCB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMub25KdW1wUHJlc3NlZCgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1XJywgKCkgPT4gdGhpcy5vbkp1bXBQcmVzc2VkKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVVQJywgKCkgPT4gdGhpcy5vbkp1bXBQcmVzc2VkKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBsYXRmb3JtcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5sZXZlbC5wbGF0Zm9ybXMpIHtcbiAgICAgIGNvbnN0IHJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKHAueCwgcC55LCBwLncsIHAuaCk7XG4gICAgICB0aGlzLnBsYXRmb3JtRGVmcy5wdXNoKHsgcmVjdCwgc3VyZmFjZTogcC5zdXJmYWNlIH0pO1xuXG4gICAgICAvLyBQaHlzaWNzIHN0YXRpYyBib2R5IHJlY3RhbmdsZVxuICAgICAgY29uc3QgcGh5c1JlY3QgPSB0aGlzLmFkZC5yZWN0YW5nbGUocC54ICsgcC53IC8gMiwgcC55ICsgcC5oIC8gMiwgcC53LCBwLmgsIDB4MDAwMDAwLCAwKTtcbiAgICAgIHRoaXMucGxhdGZvcm1zLmFkZChwaHlzUmVjdCk7XG4gICAgICBjb25zdCBib2R5ID0gcGh5c1JlY3QuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3RhdGljQm9keTtcbiAgICAgIGJvZHkuc2V0U2l6ZShwLncsIHAuaCk7XG4gICAgICBib2R5LnVwZGF0ZUZyb21HYW1lT2JqZWN0KCk7XG4gICAgICBwaHlzUmVjdC5zZXREYXRhKCdzdXJmYWNlJywgcC5zdXJmYWNlKTtcblxuICAgICAgLy8gVmlzdWFsIHdhdGVyY29sb3IgdGlsZSBhcnR3b3JrXG4gICAgICBjb25zdCB0ZXhLZXkgPVxuICAgICAgICBwLnN1cmZhY2UgPT09ICdiZW5jaCdcbiAgICAgICAgICA/ICd0aWxlX2JlbmNoJ1xuICAgICAgICAgIDogcC5zdXJmYWNlID09PSAnd2F4J1xuICAgICAgICAgICAgPyAndGlsZV93YXhfc2xpZGUnXG4gICAgICAgICAgICA6IHAuc3VyZmFjZSA9PT0gJ3BvbGFyJ1xuICAgICAgICAgICAgICA/ICd0aWxlX3BvbGFyX3BhbmVsJ1xuICAgICAgICAgICAgICA6ICd0aWxlX2dsYXNzX3dhbGwnO1xuXG4gICAgICBpZiAocC5zdXJmYWNlID09PSAnZ2xhc3MnIHx8IHAuc3VyZmFjZSA9PT0gJ3BvbGFyJykge1xuICAgICAgICBjb25zdCBmaWxsQ29sID0gcC5zdXJmYWNlID09PSAnZ2xhc3MnID8gMHhkMmY0ZmYgOiAweGU5ZDRmNztcbiAgICAgICAgY29uc3QgcmltQ29sID0gcC5zdXJmYWNlID09PSAnZ2xhc3MnID8gMHgyYmE4ZDkgOiAweGE0NTRjNDtcbiAgICAgICAgY29uc3QgYmFzZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgICAgIGJhc2UuZmlsbFN0eWxlKGZpbGxDb2wsIDAuNzIpO1xuICAgICAgICBiYXNlLmZpbGxSb3VuZGVkUmVjdChwLngsIHAueSwgcC53LCBwLmgsIDYpO1xuXG4gICAgICAgIGNvbnN0IHRpbGVJbWcgPSB0aGlzLmFkZFxuICAgICAgICAgIC50aWxlU3ByaXRlKHAueCArIHAudyAvIDIsIHAueSArIHAuaCAvIDIsIHAudywgcC5oLCB0ZXhLZXkpXG4gICAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICAgICAgaWYgKHAuc3VyZmFjZSA9PT0gJ3BvbGFyJykge1xuICAgICAgICAgIC8vIHRpbGVfcG9sYXJfcGFuZWwgb3BhcXVlIGJvZHkgaXMgMTM3cHggd2lkZSBjZW50ZXJlZCBpbiAyNTZweFxuICAgICAgICAgIGNvbnN0IHN4ID0gcC53IC8gMTM3O1xuICAgICAgICAgIHRpbGVJbWcuc2V0VGlsZVNjYWxlKHN4LCBzeCk7XG4gICAgICAgICAgdGlsZUltZy5zZXRUaWxlUG9zaXRpb24oNTksIDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIHRpbGVfZ2xhc3Nfd2FsbCBvcGFxdWUgYm9keSBpcyAzM3B4IHdpZGUgY2VudGVyZWQgaW4gNjRweFxuICAgICAgICAgIGNvbnN0IHN4ID0gcC53IC8gMzM7XG4gICAgICAgICAgdGlsZUltZy5zZXRUaWxlU2NhbGUoc3gsIHN4KTtcbiAgICAgICAgICB0aWxlSW1nLnNldFRpbGVQb3NpdGlvbigxNSwgMCk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgcmltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG4gICAgICAgIHJpbS5saW5lU3R5bGUoMi41LCByaW1Db2wsIDAuNzgpO1xuICAgICAgICByaW0uc3Ryb2tlUm91bmRlZFJlY3QocC54LCBwLnksIHAudywgcC5oLCA2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChwLnN1cmZhY2UgPT09ICd3YXgnKSB7XG4gICAgICAgICAgY29uc3Qgd2F4QmFzZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgICAgICAgd2F4QmFzZS5maWxsU3R5bGUoMHhmYmUyYTMsIDAuOTIpO1xuICAgICAgICAgIHdheEJhc2UuZmlsbFJvdW5kZWRSZWN0KHAueCwgcC55LCBwLncsIHAuaCwgNik7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgdGlsZUltZyA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRpbGVTcHJpdGUocC54ICsgcC53IC8gMiwgcC55ICsgcC5oIC8gMiwgcC53LCBwLmgsIHRleEtleSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTApO1xuICAgICAgICBjb25zdCBzcmMgPSB0aGlzLnRleHR1cmVzLmdldCh0ZXhLZXkpLmdldFNvdXJjZUltYWdlKCkgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgICAgICAgaWYgKHAuc3VyZmFjZSA9PT0gJ3dheCcpIHtcbiAgICAgICAgICAvLyB0aWxlX3dheF9zbGlkZSBvcGFxdWUgYm9keSBzdGFydHMgYXQgeT01MiwgaGVpZ2h0PTcxIGluc2lkZSAyNTZ4MTI4XG4gICAgICAgICAgY29uc3Qgc3kgPSBwLmggLyA3MTtcbiAgICAgICAgICB0aWxlSW1nLnNldFRpbGVTY2FsZShzeSwgc3kpO1xuICAgICAgICAgIHRpbGVJbWcuc2V0VGlsZVBvc2l0aW9uKDAsIDUyKTtcbiAgICAgICAgICBjb25zdCBzaGVlbiA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuICAgICAgICAgIHNoZWVuLmxpbmVTdHlsZSgyLjUsIDB4ZTZhMTMwLCAwLjg1KTtcbiAgICAgICAgICBzaGVlbi5zdHJva2VSb3VuZGVkUmVjdChwLnggKyAxLCBwLnkgKyAxLCBwLncgLSAyLCBwLmggLSAyLCA2KTtcbiAgICAgICAgfSBlbHNlIGlmIChzcmMgJiYgc3JjLmhlaWdodCA+IDApIHtcbiAgICAgICAgICBjb25zdCBzID0gcC5oIC8gc3JjLmhlaWdodDtcbiAgICAgICAgICB0aWxlSW1nLnNldFRpbGVTY2FsZShzLCBzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTaWducG9zdHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMubGV2ZWwuc2lnbnBvc3RzKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocy54LCBzLnkpLnNldERlcHRoKDgpO1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgcy50ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjNGIzNjI2JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDIyMCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBwYWRYID0gMTI7XG4gICAgICBjb25zdCBwYWRZID0gNjtcbiAgICAgIGNvbnN0IGJ3ID0gdHh0LndpZHRoICsgcGFkWCAqIDI7XG4gICAgICBjb25zdCBiaCA9IHR4dC5oZWlnaHQgKyBwYWRZICogMjtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJnLmZpbGxTdHlsZSgweGZmZmFmMCwgMC45KTtcbiAgICAgIGJnLmxpbmVTdHlsZSgyLCAweDhmNmU1MCwgMC44NSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcbiAgICAgIGNvbnRhaW5lci5hZGQoW2JnLCB0eHRdKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSGVhdFpvbmVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgaHogb2YgdGhpcy5sZXZlbC5oZWF0Wm9uZXMpIHtcbiAgICAgIGNvbnN0IGdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgICAgY29uc3QgYnVybmVyID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGh6LnggKyBoei53IC8gMiwgaHouYnVybmVyWSwgJ2J1bnNlbl92ZW50JylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI4KVxuICAgICAgICAuc2V0RGVwdGgoMTQpO1xuICAgICAgdGhpcy5oZWF0Wm9uZXMucHVzaCh7XG4gICAgICAgIC4uLmh6LFxuICAgICAgICBnZngsXG4gICAgICAgIGJ1cm5lcixcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDcnlvWm9uZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjeiBvZiB0aGlzLmxldmVsLmNyeW9ab25lcykge1xuICAgICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgICBjb25zdCBub3p6bGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY3oueCArIGN6LncgLyAyLCBjei55ICsgOCwgJ2NyeW9fbm96emxlJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldFNjYWxlKDAuMjIpXG4gICAgICAgIC5zZXRBbmdsZSg5MClcbiAgICAgICAgLnNldERlcHRoKDE0KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3oueCArIGN6LncgLyAyLCBjei55ICsgMzQsICdDUllPJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMxYjY0ODUnLFxuICAgICAgICAgIHN0cm9rZTogJyNlYWY5ZmYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgICB0aGlzLmNyeW9ab25lcy5wdXNoKHtcbiAgICAgICAgLi4uY3osXG4gICAgICAgIG1lbHRlZFRpbWVyOiAwLFxuICAgICAgICBnZngsXG4gICAgICAgIG5venpsZSxcbiAgICAgICAgbGFiZWwsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRW56eW1lcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGV6IG9mIHRoaXMubGV2ZWwuZW56eW1lcykge1xuICAgICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoZXoueCwgZXoueSwgMjYsIDB4NTZjNDc4LCAwLjI0KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHg1NmM0NzgsIDAuNTUpXG4gICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoZXoueCwgZXoueSwgJ2VuenltZV9mbGFzaycpXG4gICAgICAgIC5zZXRTY2FsZSgwLjIyKVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgdGhpcy5lbnp5bWVzLnB1c2goe1xuICAgICAgICB4OiBlei54LFxuICAgICAgICB5OiBlei55LFxuICAgICAgICBjb2xsZWN0ZWQ6IGZhbHNlLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGhhbG8sXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ2hlY2twb2ludHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjcCBvZiB0aGlzLmxldmVsLmNoZWNrcG9pbnRzKSB7XG4gICAgICBjb25zdCBmbGFnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMyk7XG4gICAgICB0aGlzLmRyYXdDaGVja3BvaW50RmxhZyhmbGFnLCBjcC54LCBjcC55LCBmYWxzZSk7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRzLnB1c2goe1xuICAgICAgICB4OiBjcC54LFxuICAgICAgICB5OiBjcC55LFxuICAgICAgICBhY3RpdmF0ZWQ6IGZhbHNlLFxuICAgICAgICBmbGFnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2hlY2twb2ludEZsYWcoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgYWN0aXZlOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHg2YjRjMzUsIDEpO1xuICAgIGcubGluZUJldHdlZW4oeCwgeSArIDUwLCB4LCB5IC0gNik7XG4gICAgZy5maWxsU3R5bGUoYWN0aXZlID8gMHgyYmE4ZDkgOiAweGNiYjg5ZCwgMSk7XG4gICAgZy5maWxsVHJpYW5nbGUoeCwgeSAtIDYsIHggKyAyOCwgeSArIDUsIHgsIHkgKyAxNik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHg0YjM2MjYsIDAuOCk7XG4gICAgZy5zdHJva2VUcmlhbmdsZSh4LCB5IC0gNiwgeCArIDI4LCB5ICsgNSwgeCwgeSArIDE2KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHb2FsKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5sZXZlbC5nb2FsO1xuICAgIHRoaXMuZ29hbEhhbG8gPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSh4LCB5ICsgMTAsIDUyLCAweGYyYzk0YywgMC4yMilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4MmJhOGQ5LCAwLjU1KVxuICAgICAgLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmdvYWxTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHkgKyA2NiwgJ2dvYWxfZmxhc2snKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0U2NhbGUoMC40NilcbiAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHkgLSA1NCwgJ0RFTElWRVJZIEZMQVNLJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyMyYzRhNjYnLFxuICAgICAgICBzdHJva2U6ICcjZmZmYWYwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE3KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQbGF5ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5ZXJBbmNob3IgPSB0aGlzLmFkZC5yZWN0YW5nbGUoXG4gICAgICB0aGlzLnNwYXduUG9zLngsXG4gICAgICB0aGlzLnNwYXduUG9zLnksXG4gICAgICBQTEFZRVJfQk9EWV9XLFxuICAgICAgUExBWUVSX0JPRFlfSCxcbiAgICAgIDB4MDAwMDAwLFxuICAgICAgMCxcbiAgICApO1xuICAgIHRoaXMucGh5c2ljcy5hZGQuZXhpc3RpbmcodGhpcy5wbGF5ZXJBbmNob3IpO1xuICAgIHRoaXMucGxheWVyQm9keSA9IHRoaXMucGxheWVyQW5jaG9yLmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgdGhpcy5wbGF5ZXJCb2R5LnNldFNpemUoUExBWUVSX0JPRFlfVywgUExBWUVSX0JPRFlfSCk7XG4gICAgdGhpcy5wbGF5ZXJCb2R5LnNldENvbGxpZGVXb3JsZEJvdW5kcyh0cnVlKTtcbiAgICB0aGlzLnBsYXllckJvZHkuc2V0TWF4VmVsb2NpdHkoNTIwLCA3ODApO1xuXG4gICAgdGhpcy5wbGF5ZXJBdXJhID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUodGhpcy5zcGF3blBvcy54LCB0aGlzLnNwYXduUG9zLnksIDMyLCBDT0FUSU5HU1t0aGlzLmNvYXRpbmddLmNvbG9yLCAwLjE2KVxuICAgICAgLnNldERlcHRoKDE5KTtcbiAgICB0aGlzLnBsYXllclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHRoaXMuc3Bhd25Qb3MueCwgdGhpcy5zcGF3blBvcy55ICsgUExBWUVSX0JPRFlfSCAvIDIsIENPQVRJTkdTW3RoaXMuY29hdGluZ10udGV4dHVyZUtleSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnBsYXllclNoaW5lID0gdGhpcy5hZGRcbiAgICAgIC5lbGxpcHNlKHRoaXMuc3Bhd25Qb3MueCArIDYsIHRoaXMuc3Bhd25Qb3MueSAtIDgsIDEyLCA3LCAweGZmZmZmZiwgMC41NSlcbiAgICAgIC5zZXRBbmdsZSgtMjgpXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5hcHBseVBsYXllclRleHR1cmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQbGF5ZXJUZXh0dXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZyb3plbikge1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc3RvcCgpO1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0VGV4dHVyZSgnY291cmllcl9mcm96ZW4nKTtcbiAgICAgIHRoaXMucGxheWVyQXVyYS5zZXRGaWxsU3R5bGUoMHg4YmUyZmYsIDAuMyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNwZWMgPSBDT0FUSU5HU1t0aGlzLmNvYXRpbmddO1xuICAgIHRoaXMucGxheWVyQXVyYS5zZXRGaWxsU3R5bGUoc3BlYy5jb2xvciwgdGhpcy5lbnp5bWVUaW1lciA+IDAgPyAwLjMyIDogMC4xNik7XG4gICAgaWYgKHRoaXMuY29hdGluZyA9PT0gJ3dhdGVyJyAmJiBNYXRoLmFicyh0aGlzLnBsYXllckJvZHkudmVsb2NpdHkueCkgPiAzNSAmJiB0aGlzLnBsYXllckJvZHkuYmxvY2tlZC5kb3duKSB7XG4gICAgICBpZiAodGhpcy5wbGF5ZXJTcHJpdGUuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gJ2NvdXJpZXJfd2F0ZXJfaG9wJykge1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5wbGF5KCdjb3VyaWVyX3dhdGVyX2hvcCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5zdG9wKCk7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRUZXh0dXJlKHNwZWMudGV4dHVyZUtleSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkUm9vdC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5jb2F0aW5nUGlsbHMuY2xlYXIoKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA3MjA7XG4gICAgY29uc3QgcGFkID0gY29tcGFjdCA/IDEyIDogMTY7XG4gICAgY29uc3QgbGVmdFNhZmUgPSBpc0NvYXJzZVBvaW50ZXIoKSA/IDU4IDogcGFkOyAvLyBDbGVhciB0b3AtbGVmdCBob3N0IG1lbnUgb24gcGhvbmVzXG5cbiAgICAvLyBUb3AtbGVmdCBjYXJkOiBMZXZlbCArIExpdmVzICsgU2NvcmVcbiAgICBjb25zdCB0bFcgPSBjb21wYWN0ID8gMjI1IDogMjc1O1xuICAgIGNvbnN0IHRsSCA9IGNvbXBhY3QgPyA1NCA6IDY0O1xuICAgIGNvbnN0IHRsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRsQmcuZmlsbFN0eWxlKDB4ZmZmYWYwLCAwLjkyKTtcbiAgICB0bEJnLmxpbmVTdHlsZSgyLjUsIDB4NmI0YzM1LCAwLjg1KTtcbiAgICB0bEJnLmZpbGxSb3VuZGVkUmVjdChsZWZ0U2FmZSwgcGFkLCB0bFcsIHRsSCwgMTQpO1xuICAgIHRsQmcuc3Ryb2tlUm91bmRlZFJlY3QobGVmdFNhZmUsIHBhZCwgdGxXLCB0bEgsIDE0KTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKHRsQmcpO1xuXG4gICAgdGhpcy5sZXZlbEJhZGdlVGV4dCA9IHRoaXMuYWRkLnRleHQobGVmdFNhZmUgKyAxMiwgcGFkICsgNywgdGhpcy5sZXZlbC50aXRsZSwge1xuICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgY29sb3I6ICcjMmM0YTY2JyxcbiAgICB9KTtcbiAgICB0aGlzLmxpdmVzVGV4dCA9IHRoaXMuYWRkLnRleHQobGVmdFNhZmUgKyAxMiwgcGFkICsgKGNvbXBhY3QgPyAyOCA6IDM0KSwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjMWI2NDg1JyxcbiAgICB9KTtcbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQobGVmdFNhZmUgKyB0bFcgLSAxMiwgcGFkICsgKGNvbXBhY3QgPyAyOCA6IDM0KSwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgIGNvbG9yOiAnIzVhNDMzMicsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDApO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQoW3RoaXMubGV2ZWxCYWRnZVRleHQsIHRoaXMubGl2ZXNUZXh0LCB0aGlzLnNjb3JlVGV4dF0pO1xuXG4gICAgLy8gVG9wLWNlbnRlcjogSGVhdCAvIEV2YXBvcmF0aW9uIE1ldGVyXG4gICAgY29uc3QgaGVhdFcgPSBjb21wYWN0ID8gMTQwIDogMTkwO1xuICAgIGNvbnN0IGhlYXRIID0gMTQ7XG4gICAgY29uc3QgaGVhdFggPSB3IC8gMiAtIGhlYXRXIC8gMjtcbiAgICBjb25zdCBoZWF0WSA9IHBhZCArIDI2O1xuICAgIHRoaXMuaHVkSGVhdFJlY3QgPSB7IHg6IGhlYXRYLCB5OiBoZWF0WSwgdzogaGVhdFcsIGg6IGhlYXRIIH07XG5cbiAgICBjb25zdCBoZWF0UGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGhlYXRQbGF0ZS5maWxsU3R5bGUoMHhmZmZhZjAsIDAuOSk7XG4gICAgaGVhdFBsYXRlLmxpbmVTdHlsZSgyLCAweDhmNmU1MCwgMC44KTtcbiAgICBoZWF0UGxhdGUuZmlsbFJvdW5kZWRSZWN0KGhlYXRYIC0gMTAsIHBhZCwgaGVhdFcgKyAyMCwgNDgsIDEyKTtcbiAgICBoZWF0UGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoaGVhdFggLSAxMCwgcGFkLCBoZWF0VyArIDIwLCA0OCwgMTIpO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQoaGVhdFBsYXRlKTtcblxuICAgIHRoaXMuaGVhdEJhckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBwYWQgKyAxMSwgJ1RIRVJNQUwgSEVBVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOGY0NzIyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5oZWF0QmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaGVhdEJhckJnLmZpbGxTdHlsZSgweGU4ZGNjOCwgMSk7XG4gICAgdGhpcy5oZWF0QmFyQmcuZmlsbFJvdW5kZWRSZWN0KGhlYXRYLCBoZWF0WSwgaGVhdFcsIGhlYXRILCA3KTtcbiAgICB0aGlzLmhlYXRCYXJGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKFt0aGlzLmhlYXRCYXJMYWJlbCwgdGhpcy5oZWF0QmFyQmcsIHRoaXMuaGVhdEJhckZpbGxdKTtcblxuICAgIC8vIFRvcC1yaWdodDogUHVyaXR5IFN3YXBzICsgQXVkaW8vUmVzdGFydC9NZW51IGJ1dHRvbnNcbiAgICBjb25zdCB0clcgPSBjb21wYWN0ID8gMjAwIDogMjQwO1xuICAgIGNvbnN0IHRySCA9IGNvbXBhY3QgPyA1NCA6IDY0O1xuICAgIGNvbnN0IHRyWCA9IHcgLSBwYWQgLSB0clc7XG4gICAgY29uc3QgdHJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdHJCZy5maWxsU3R5bGUoMHhmZmZhZjAsIDAuOTIpO1xuICAgIHRyQmcubGluZVN0eWxlKDIuNSwgMHg2YjRjMzUsIDAuODUpO1xuICAgIHRyQmcuZmlsbFJvdW5kZWRSZWN0KHRyWCwgcGFkLCB0clcsIHRySCwgMTQpO1xuICAgIHRyQmcuc3Ryb2tlUm91bmRlZFJlY3QodHJYLCBwYWQsIHRyVywgdHJILCAxNCk7XG4gICAgdGhpcy5odWRSb290LmFkZCh0ckJnKTtcblxuICAgIHRoaXMuc3dhcHNUZXh0ID0gdGhpcy5hZGQudGV4dCh0clggKyAxMiwgcGFkICsgNywgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnIzRiMzYyNicsXG4gICAgfSk7XG4gICAgdGhpcy5odWRSb290LmFkZCh0aGlzLnN3YXBzVGV4dCk7XG5cbiAgICBjb25zdCBidG5ZID0gcGFkICsgKGNvbXBhY3QgPyAzOCA6IDQ0KTtcbiAgICBjb25zdCBtYWtlU21hbGxCdG4gPSAoYng6IG51bWJlciwgbGFiZWw6IHN0cmluZywgb25DbGljazogKCkgPT4gdm9pZCkgPT4ge1xuICAgICAgY29uc3QgYncgPSBjb21wYWN0ID8gNTQgOiA2NDtcbiAgICAgIGNvbnN0IGJoID0gMjQ7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKGJ4LCBidG5ZKTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmMmU2ZDAsIDEpO1xuICAgICAgZy5saW5lU3R5bGUoMS44LCAweDhmNmU1MCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDgpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDgpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjNGIzNjI2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgeiA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKDAsIDAsIGJ3LCBiaClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICAgICAgYXVkaW8ucGxheUNsaWNrKHRoaXMpO1xuICAgICAgICAgIG9uQ2xpY2soKTtcbiAgICAgICAgfSk7XG4gICAgICBjLmFkZChbZywgdCwgel0pO1xuICAgICAgdGhpcy5odWRSb290LmFkZChjKTtcbiAgICAgIHJldHVybiB0O1xuICAgIH07XG5cbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gbWFrZVNtYWxsQnRuKFxuICAgICAgdHJYICsgKGNvbXBhY3QgPyAzNiA6IDQyKSxcbiAgICAgIGF1ZGlvLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQnLFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjb25zdCBtID0gYXVkaW8udG9nZ2xlTXV0ZSh0aGlzKTtcbiAgICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG0gPyAnTXV0ZWQnIDogJ1NvdW5kJyk7XG4gICAgICB9LFxuICAgICk7XG4gICAgbWFrZVNtYWxsQnRuKHRyWCArIHRyVyAvIDIsICdSZXNldCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCwgc2NvcmU6IDAgfSk7XG4gICAgfSk7XG4gICAgbWFrZVNtYWxsQnRuKHRyWCArIHRyVyAtIChjb21wYWN0ID8gMzYgOiA0MiksICdNZW51JywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgIH0pO1xuXG4gICAgLy8gVGhlcm1hbCBTdXJnZSB3YXJuaW5nIGJhbm5lciAoYmVsb3cgdG9wLWNlbnRlciBoZWF0IG1ldGVyKVxuICAgIHRoaXMuc3VyZ2VCYW5uZXIgPSB0aGlzLmFkZC5jb250YWluZXIodyAvIDIsIHBhZCArIDcyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBzYkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzYkJnLmZpbGxTdHlsZSgweGQ5NGIxZSwgMC45NCk7XG4gICAgc2JCZy5saW5lU3R5bGUoMi41LCAweGZmZjBjMiwgMSk7XG4gICAgc2JCZy5maWxsUm91bmRlZFJlY3QoLTE5NSwgLTE4LCAzOTAsIDM2LCAxMik7XG4gICAgc2JCZy5zdHJva2VSb3VuZGVkUmVjdCgtMTk1LCAtMTgsIDM5MCwgMzYsIDEyKTtcbiAgICB0aGlzLnN1cmdlQmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVEhFUk1BTCBTVVJHRSEgU3dpdGNoIHRvIFszXSBILUJvbmQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdXJnZUJhbm5lci5hZGQoW3NiQmcsIHRoaXMuc3VyZ2VCYW5uZXJUZXh0XSk7XG4gICAgdGhpcy5odWRSb290LmFkZCh0aGlzLnN1cmdlQmFubmVyKTtcblxuICAgIC8vIEVuenltZSBib29zdCBiYW5uZXJcbiAgICB0aGlzLmVuenltZUJhbm5lciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgcGFkICsgMTA4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyMxZDdhM2UnLFxuICAgICAgICBzdHJva2U6ICcjZmZmYWYwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQodGhpcy5lbnp5bWVCYW5uZXIpO1xuXG4gICAgLy8gRnJvemVuIHRoYXcgcHJvbXB0XG4gICAgdGhpcy5mcm96ZW5Qcm9tcHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGggLyAyIC0gNzAsICdGUk9aRU4hIFByZXNzIFtGXSAvIFtTaGlmdF0gZm9yIFNvbHZlbnQgQ2Fwc3VsZSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE2cHgnIDogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyMxYjVjNzgnLFxuICAgICAgICBzdHJva2U6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQodGhpcy5mcm96ZW5Qcm9tcHQpO1xuXG4gICAgLy8gQm90dG9tLWNlbnRlciBNb2xlY3VsYXIgQ29hdGluZyBTZWxlY3RvciArIFNvbHZlbnQgQ2Fwc3VsZSBCYXJcbiAgICAvLyBLZWVwIGNsZWFyIG9mIGJvdHRvbS1sZWZ0ICYgYm90dG9tLXJpZ2h0IHRvdWNoIGdhbWVwYWQgY29ybmVycyFcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyA0NCA6IDUyO1xuICAgIGNvbnN0IHBpbGxXID0gY29tcGFjdCA/IDg0IDogMTE0O1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyA2IDogMTA7XG4gICAgY29uc3QgdG90YWxXID0gcGlsbFcgKiA0ICsgZ2FwICogMztcbiAgICBjb25zdCBzdGFydFggPSB3IC8gMiAtIHRvdGFsVyAvIDIgKyBwaWxsVyAvIDI7XG4gICAgY29uc3QgcGlsbFkgPSBoIC0gcGFkIC0gcGlsbEggLyAyO1xuXG4gICAgQ09BVElOR19PUkRFUi5mb3JFYWNoKChjaWQsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3BlYyA9IENPQVRJTkdTW2NpZF07XG4gICAgICBjb25zdCBweCA9IHN0YXJ0WCArIGlkeCAqIChwaWxsVyArIGdhcCk7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHB4LCBwaWxsWSk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC04LCBgWyR7c3BlYy5rZXlOdW19XSAke3NwZWMuc2hvcnRMYWJlbH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogc3BlYy5oZXhDb2xvcixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3Qgc3ViID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMTAsIGNvbXBhY3QgPyBzcGVjLmZvcmNlTmFtZS5zcGxpdCgnICcpWzBdIDogc3BlYy5mb3JjZU5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM1YTQzMzInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCBwaWxsVywgcGlsbEgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICAgIHRoaXMudHJ5U3dhcENvYXRpbmcoY2lkKTtcbiAgICAgICAgfSk7XG4gICAgICBjLmFkZChbYmcsIHRpdGxlLCBzdWIsIGhpdF0pO1xuICAgICAgdGhpcy5odWRSb290LmFkZChjKTtcbiAgICAgIHRoaXMuY29hdGluZ1BpbGxzLnNldChjaWQsIHsgY29udGFpbmVyOiBjLCBiZywgdzogcGlsbFcsIGg6IHBpbGxIIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gU29sdmVudCBDYXBzdWxlIGJ1dHRvbiBwaWxsXG4gICAgY29uc3Qgc3ggPSBzdGFydFggKyAzICogKHBpbGxXICsgZ2FwKTtcbiAgICBjb25zdCBzYyA9IHRoaXMuYWRkLmNvbnRhaW5lcihzeCwgcGlsbFkpO1xuICAgIGNvbnN0IHNiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3Qgc3RpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC04LCAnW0ZdIFNvbHZlbnQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNjOTUyMmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBzc3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwLCAnTWVsdCBJY2UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjNWE0MzMyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3Qgc2hpdCA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCBwaWxsVywgcGlsbEgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgICAgdGhpcy5kcm9wU29sdmVudENhcHN1bGUoKTtcbiAgICAgIH0pO1xuICAgIHNjLmFkZChbc2JnLCBzdGl0bGUsIHNzdWIsIHNoaXRdKTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKHNjKTtcbiAgICB0aGlzLnNvbHZlbnRQaWxsID0geyBjb250YWluZXI6IHNjLCBiZzogc2JnLCBsYWJlbDogc3N1YiwgdzogcGlsbFcsIGg6IHBpbGxIIH07XG5cbiAgICB0aGlzLmh1ZFJvb3Quc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZFZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgZHJvcHMgPSAnXHVEODNEXHVEQ0E3Jy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5saXZlcykpICsgJ1x1MjVDQicucmVwZWF0KE1hdGgubWF4KDAsIDMgLSB0aGlzLmxpdmVzKSk7XG4gICAgdGhpcy5saXZlc1RleHQuc2V0VGV4dChgQ2FyZ286ICR7ZHJvcHN9YCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgJHt0aGlzLnNjb3JlfSBwdHNgKTtcblxuICAgIGNvbnN0IHN0YXJUYXJnZXQgPVxuICAgICAgdGhpcy5zd2Fwc1VzZWQgPD0gdGhpcy5sZXZlbC5wYXJTd2FwczNTdGFyXG4gICAgICAgID8gJ1x1MjYwNVx1MjYwNVx1MjYwNSdcbiAgICAgICAgOiB0aGlzLnN3YXBzVXNlZCA8PSB0aGlzLmxldmVsLnBhclN3YXBzMlN0YXJcbiAgICAgICAgICA/ICdcdTI2MDVcdTI2MDVcdTI2MDYnXG4gICAgICAgICAgOiAnXHUyNjA1XHUyNjA2XHUyNjA2JztcbiAgICB0aGlzLnN3YXBzVGV4dC5zZXRUZXh0KGBTd2FwczogJHt0aGlzLnN3YXBzVXNlZH0gICR7c3RhclRhcmdldH1gKTtcblxuICAgIC8vIEhlYXQgYmFyIGZpbGxcbiAgICB0aGlzLmhlYXRCYXJGaWxsLmNsZWFyKCk7XG4gICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmhlYXQgLyAxMDAsIDAsIDEpO1xuICAgIGlmIChyYXRpbyA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IGNvbCA9IHJhdGlvID4gMC43ID8gMHhkOTM4MWUgOiByYXRpbyA+IDAuMzUgPyAweGU2OGEyZSA6IDB4ZjJiOTRiO1xuICAgICAgdGhpcy5oZWF0QmFyRmlsbC5maWxsU3R5bGUoY29sLCAxKTtcbiAgICAgIHRoaXMuaGVhdEJhckZpbGwuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICB0aGlzLmh1ZEhlYXRSZWN0LnggKyAyLFxuICAgICAgICB0aGlzLmh1ZEhlYXRSZWN0LnkgKyAyLFxuICAgICAgICBNYXRoLm1heCg2LCAodGhpcy5odWRIZWF0UmVjdC53IC0gNCkgKiByYXRpbyksXG4gICAgICAgIHRoaXMuaHVkSGVhdFJlY3QuaCAtIDQsXG4gICAgICAgIDUsXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIENvYXRpbmcgcGlsbHMgaGlnaGxpZ2h0XG4gICAgZm9yIChjb25zdCBbY2lkLCBwaWxsXSBvZiB0aGlzLmNvYXRpbmdQaWxscy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBDT0FUSU5HU1tjaWRdO1xuICAgICAgY29uc3QgYWN0aXZlID0gY2lkID09PSB0aGlzLmNvYXRpbmc7XG4gICAgICBwaWxsLmJnLmNsZWFyKCk7XG4gICAgICBwaWxsLmJnLmZpbGxTdHlsZShhY3RpdmUgPyAweGZmZmZmZiA6IDB4ZjdlZWRjLCBhY3RpdmUgPyAwLjk4IDogMC44NSk7XG4gICAgICBwaWxsLmJnLmxpbmVTdHlsZShhY3RpdmUgPyAzLjUgOiAyLCBhY3RpdmUgPyBzcGVjLmNvbG9yIDogMHhhMzhiNzIsIDEpO1xuICAgICAgcGlsbC5iZy5maWxsUm91bmRlZFJlY3QoLXBpbGwudyAvIDIsIC1waWxsLmggLyAyLCBwaWxsLncsIHBpbGwuaCwgMTIpO1xuICAgICAgcGlsbC5iZy5zdHJva2VSb3VuZGVkUmVjdCgtcGlsbC53IC8gMiwgLXBpbGwuaCAvIDIsIHBpbGwudywgcGlsbC5oLCAxMik7XG4gICAgICBwaWxsLmNvbnRhaW5lci5zZXRTY2FsZShhY3RpdmUgPyAxLjA2IDogMC45Nik7XG4gICAgfVxuXG4gICAgLy8gU29sdmVudCBwaWxsXG4gICAgaWYgKHRoaXMuc29sdmVudFBpbGwpIHtcbiAgICAgIGNvbnN0IHJlYWR5ID0gdGhpcy5jYXBzdWxlQ29vbGRvd24gPD0gMDtcbiAgICAgIHRoaXMuc29sdmVudFBpbGwuYmcuY2xlYXIoKTtcbiAgICAgIHRoaXMuc29sdmVudFBpbGwuYmcuZmlsbFN0eWxlKHJlYWR5ID8gMHhmZmYzZWIgOiAweGU1ZGFjOCwgMC45NCk7XG4gICAgICB0aGlzLnNvbHZlbnRQaWxsLmJnLmxpbmVTdHlsZShyZWFkeSA/IDMgOiAyLCByZWFkeSA/IDB4ZDk1ZjM2IDogMHg5OTg3NzYsIDEpO1xuICAgICAgdGhpcy5zb2x2ZW50UGlsbC5iZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgIC10aGlzLnNvbHZlbnRQaWxsLncgLyAyLFxuICAgICAgICAtdGhpcy5zb2x2ZW50UGlsbC5oIC8gMixcbiAgICAgICAgdGhpcy5zb2x2ZW50UGlsbC53LFxuICAgICAgICB0aGlzLnNvbHZlbnRQaWxsLmgsXG4gICAgICAgIDEyLFxuICAgICAgKTtcbiAgICAgIHRoaXMuc29sdmVudFBpbGwuYmcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgIC10aGlzLnNvbHZlbnRQaWxsLncgLyAyLFxuICAgICAgICAtdGhpcy5zb2x2ZW50UGlsbC5oIC8gMixcbiAgICAgICAgdGhpcy5zb2x2ZW50UGlsbC53LFxuICAgICAgICB0aGlzLnNvbHZlbnRQaWxsLmgsXG4gICAgICAgIDEyLFxuICAgICAgKTtcbiAgICAgIHRoaXMuc29sdmVudFBpbGwubGFiZWwuc2V0VGV4dChyZWFkeSA/ICdSZWFkeSEnIDogYCR7dGhpcy5jYXBzdWxlQ29vbGRvd24udG9GaXhlZCgxKX1zYCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIHRoaXMuYXBwbHlDYW1lcmFBbmRCZ0xheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB0aGlzLmJ1aWxkSHVkKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMubW9kYWxSb290LnJlbW92ZUFsbCh0cnVlKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnbGV2ZWxjb21wbGV0ZScpIHtcbiAgICAgICAgdGhpcy5zaG93TGV2ZWxDb21wbGV0ZU1vZGFsKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zaG93R2FtZU92ZXJNb2RhbCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlDYW1lcmFBbmRCZ0xheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFJlc3BvbnNpdmUgem9vbSBzbyBib3RoIGRlc2t0b3AgYW5kIG1vYmlsZSBzZWUgZ2VuZXJvdXMgdmVydGljYWwgJiBob3Jpem9udGFsIGNvbnRleHRcbiAgICBjb25zdCB6b29tID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odyAvIDEwODAsIGggLyA2MjApLCAwLjcyLCAxLjE1KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKHpvb20pO1xuXG4gICAgaWYgKHRoaXMudWlDYW1lcmEpIHtcbiAgICAgIHRoaXMudWlDYW1lcmEuc2V0U2l6ZSh3LCBoKTtcbiAgICAgIHRoaXMudWlDYW1lcmEuc2V0U2Nyb2xsKDAsIDApO1xuICAgICAgdGhpcy51aUNhbWVyYS5zZXRab29tKDEpO1xuICAgIH1cblxuICAgIC8vIENvdmVyIGVudGlyZSB6b29tZWQgbWFpbi1jYW1lcmEgdmlld3BvcnQgd2l0aCB0aGUgd2F0ZXJjb2xvciBsYWIgYmFja2dyb3VuZFxuICAgIGNvbnN0IHZpZXdXID0gdyAvIHpvb207XG4gICAgY29uc3Qgdmlld0ggPSBoIC8gem9vbTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodmlld1cgLyAyMDQ4LCB2aWV3SCAvIDEwMjQpO1xuICAgIHRoaXMuYmdUaWxlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh2aWV3VyAvIGJnU2NhbGUgKyA0LCB2aWV3SCAvIGJnU2NhbGUgKyA0KTtcbiAgICB0aGlzLmJnVGlsZS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIHRoaXMuc3VyZ2VPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy5zdXJnZU92ZXJsYXkuc2V0U2l6ZSh3LCBoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3ljbGVDb2F0aW5nKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBDT0FUSU5HX09SREVSLmluZGV4T2YodGhpcy5jb2F0aW5nKTtcbiAgICBjb25zdCBuZXh0ID0gQ09BVElOR19PUkRFUlsoaWR4ICsgZGVsdGEgKyBDT0FUSU5HX09SREVSLmxlbmd0aCkgJSBDT0FUSU5HX09SREVSLmxlbmd0aF07XG4gICAgdGhpcy50cnlTd2FwQ29hdGluZyhuZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5U3dhcENvYXRpbmcodGFyZ2V0OiBDb2F0aW5nVHlwZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGFyZ2V0ID09PSB0aGlzLmNvYXRpbmcpIHJldHVybjtcbiAgICBpZiAodGhpcy5mcm96ZW4pIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5wbGF5ZXJBbmNob3IueCwgdGhpcy5wbGF5ZXJBbmNob3IueSAtIDM2LCAnVGhhdyBGaXJzdCBbRl0hJywgJyMxYjY0ODUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3dhcENvb2xkb3duID4gMCAmJiB0aGlzLmVuenltZVRpbWVyIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IHByZXYgPSB0aGlzLmNvYXRpbmc7XG4gICAgdGhpcy5jb2F0aW5nID0gdGFyZ2V0O1xuICAgIHRoaXMuc3dhcENvb2xkb3duID0gdGhpcy5lbnp5bWVUaW1lciA+IDAgPyAwLjA1IDogMC4zNjtcblxuICAgIC8vIENoZWNrIGlmIHRoaXMgaXMgYSBcIlBlcmZlY3QgQ29hdGluZyBTd2FwXCIhXG4gICAgY29uc3QgaXNQZXJmZWN0ID0gdGhpcy5ldmFsdWF0ZVBlcmZlY3RTd2FwKHByZXYsIHRhcmdldCk7XG4gICAgaWYgKGlzUGVyZmVjdCkge1xuICAgICAgdGhpcy5wZXJmZWN0U3dhcHMgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgYXVkaW8ucGxheVBlcmZlY3RDaGltZSh0aGlzKTtcbiAgICAgIHRoaXMuc3Bhd25XYXRlcmNvbG9yUmlwcGxlKHRoaXMucGxheWVyQW5jaG9yLngsIHRoaXMucGxheWVyQW5jaG9yLnksIENPQVRJTkdTW3RhcmdldF0uY29sb3IsIHRydWUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllckFuY2hvci54LCB0aGlzLnBsYXllckFuY2hvci55IC0gNDQsICdQRVJGRUNUIFNXQVAhICsxNTAnLCBDT0FUSU5HU1t0YXJnZXRdLmhleENvbG9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zd2Fwc1VzZWQgKz0gMTtcbiAgICAgIGF1ZGlvLnBsYXlTd2FwKHRoaXMsIHRhcmdldCk7XG4gICAgICB0aGlzLnNwYXduV2F0ZXJjb2xvclJpcHBsZSh0aGlzLnBsYXllckFuY2hvci54LCB0aGlzLnBsYXllckFuY2hvci55LCBDT0FUSU5HU1t0YXJnZXRdLmNvbG9yLCBmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gU3F1aXNoIGZlZWRiYWNrXG4gICAgdGhpcy5zcXVhc2hYID0gMS4yNDtcbiAgICB0aGlzLnNxdWFzaFkgPSAwLjc4O1xuICAgIHRoaXMuYXBwbHlQbGF5ZXJUZXh0dXJlKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZVBlcmZlY3RTd2FwKF9wcmV2OiBDb2F0aW5nVHlwZSwgdGFyZ2V0OiBDb2F0aW5nVHlwZSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHB4ID0gdGhpcy5wbGF5ZXJBbmNob3IueDtcbiAgICBjb25zdCBweSA9IHRoaXMucGxheWVyQW5jaG9yLnk7XG5cbiAgICAvLyAxLiBTd2FwcGluZyB0byBILUJvbmQgcmlnaHQgYmVmb3JlL2R1cmluZyBhIFRoZXJtYWwgU3VyZ2Ugb3IgaW5zaWRlL25lYXIgYSBCdW5zZW4gaGVhdCB2ZW50XG4gICAgaWYgKHRhcmdldCA9PT0gJ3dhdGVyJykge1xuICAgICAgaWYgKHRoaXMuc3VyZ2VQaGFzZSA9PT0gJ3dhcm5pbmcnIHx8IHRoaXMuc3VyZ2VQaGFzZSA9PT0gJ2FjdGl2ZScpIHJldHVybiB0cnVlO1xuICAgICAgZm9yIChjb25zdCBoeiBvZiB0aGlzLmhlYXRab25lcykge1xuICAgICAgICBpZiAocHggPj0gaHoueCAtIDU1ICYmIHB4IDw9IGh6LnggKyBoei53ICsgNTUgJiYgcHkgPj0gaHoueSAtIDMwICYmIHB5IDw9IGh6LnkgKyBoei5oICsgMzApIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHRoaXMud2FsbENsaW5nU3VyZmFjZSA9PT0gJ2dsYXNzJykgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gMi4gU3dhcHBpbmcgdG8gQWxrYW5lIG9uL2FwcHJvYWNoaW5nIGEgbm9ucG9sYXIgd2F4IHN1cmZhY2VcbiAgICBpZiAodGFyZ2V0ID09PSAnYWxrYW5lJyAmJiB0aGlzLmdyb3VuZFN1cmZhY2UgPT09ICd3YXgnKSByZXR1cm4gdHJ1ZTtcblxuICAgIC8vIDMuIFN3YXBwaW5nIHRvIEtldG9uZSBvbiBhIHBvbGFyIHdhbGwgb3IgbmVhciBhIGNyeW8gcGF0Y2ggdG8gYXZvaWQgZnJlZXppbmdcbiAgICBpZiAodGFyZ2V0ID09PSAna2V0b25lJykge1xuICAgICAgaWYgKHRoaXMud2FsbENsaW5nU3VyZmFjZSA9PT0gJ3BvbGFyJykgcmV0dXJuIHRydWU7XG4gICAgICBmb3IgKGNvbnN0IGN6IG9mIHRoaXMuY3J5b1pvbmVzKSB7XG4gICAgICAgIGlmIChjei5tZWx0ZWRUaW1lciA8PSAwICYmIHB4ID49IGN6LnggLSA1MCAmJiBweCA8PSBjei54ICsgY3oudyArIDUwICYmIHB5ID49IGN6LnkgLSAzMCAmJiBweSA8PSBjei55ICsgY3ouaCArIDMwKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBkcm9wU29sdmVudENhcHN1bGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmNhcHN1bGVDb29sZG93biA+IDApIHJldHVybjtcblxuICAgIHRoaXMuY2Fwc3VsZUNvb2xkb3duID0gdGhpcy5lbnp5bWVUaW1lciA+IDAgPyAwLjg1IDogMi4xO1xuICAgIGF1ZGlvLnBsYXlDYXBzdWxlKHRoaXMpO1xuXG4gICAgLy8gSWYgY3VycmVudGx5IGZyb3plbiwgaW1tZWRpYXRlbHkgYnVyc3QgdGhlIHNvbHZlbnQgc2hpZWxkIG9uIHNlbGYgdG8gbWVsdCFcbiAgICBpZiAodGhpcy5mcm96ZW4pIHtcbiAgICAgIHRoaXMudGhhd1BsYXllcih0cnVlKTtcbiAgICAgIGZvciAoY29uc3QgY3ogb2YgdGhpcy5jcnlvWm9uZXMpIHtcbiAgICAgICAgY29uc3QgZHggPSB0aGlzLnBsYXllckFuY2hvci54IC0gKGN6LnggKyBjei53IC8gMik7XG4gICAgICAgIGNvbnN0IGR5ID0gdGhpcy5wbGF5ZXJBbmNob3IueSAtIChjei55ICsgY3ouaCAvIDIpO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpIDwgMTYwKSB7XG4gICAgICAgICAgdGhpcy5tZWx0Q3J5b1pvbmUoY3opO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnJlZnJlc2hIdWRWaXN1YWxzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnBsYXllckFuY2hvci54ICsgdGhpcy5mYWNpbmcgKiAxOCwgdGhpcy5wbGF5ZXJBbmNob3IueSAtIDQsICdzb2x2ZW50X2NhcHN1bGUnKVxuICAgICAgLnNldFNjYWxlKDAuMTQpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuICAgIHRoaXMudWlDYW1lcmE/Lmlnbm9yZShzcHIpO1xuICAgIHRoaXMuY2Fwc3VsZXMucHVzaCh7XG4gICAgICBzcHJpdGU6IHNwcixcbiAgICAgIHZ4OiB0aGlzLmZhY2luZyAqIDI0MCArIHRoaXMucGxheWVyQm9keS52ZWxvY2l0eS54ICogMC4yNSxcbiAgICAgIHZ5OiAtMTUwLFxuICAgICAgbGlmZTogMS41LFxuICAgIH0pO1xuICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25KdW1wUHJlc3NlZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZnJvemVuKSB7XG4gICAgICAvLyBNYXNoaW5nIGp1bXAgYWxzbyBjaGlwcyBhd2F5IGF0IHRoZSBpY2UhXG4gICAgICB0aGlzLmZyZWV6ZVRoYXdQcm9ncmVzcyArPSAwLjM2O1xuICAgICAgdGhpcy5zcXVhc2hYID0gMS4xMjtcbiAgICAgIHRoaXMuc3F1YXNoWSA9IDAuOTtcbiAgICAgIGlmICh0aGlzLmZyZWV6ZVRoYXdQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMudGhhd1BsYXllcihmYWxzZSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuanVtcEJ1ZmZlclRpbWVyID0gMC4xMztcbiAgfVxuXG4gIHByaXZhdGUgdGhhd1BsYXllcihmcm9tU29sdmVudDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZnJvemVuID0gZmFsc2U7XG4gICAgdGhpcy5mcmVlemVUaGF3UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuZnJvemVuUHJvbXB0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIGF1ZGlvLnBsYXlNZWx0KHRoaXMpO1xuICAgIHRoaXMuc3Bhd25XYXRlcmNvbG9yUmlwcGxlKHRoaXMucGxheWVyQW5jaG9yLngsIHRoaXMucGxheWVyQW5jaG9yLnksIGZyb21Tb2x2ZW50ID8gMHhlODZjNDMgOiAweDYyZDJmZiwgdHJ1ZSk7XG4gICAgaWYgKGZyb21Tb2x2ZW50KSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5wbGF5ZXJBbmNob3IueCwgdGhpcy5wbGF5ZXJBbmNob3IueSAtIDQwLCAnTUVMVEVEISArMTAwJywgJyNkOTVmMzYnKTtcbiAgICB9XG4gICAgdGhpcy5hcHBseVBsYXllclRleHR1cmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbWVsdENyeW9ab25lKGN6OiBSdW50aW1lQ3J5b1pvbmUpOiB2b2lkIHtcbiAgICBjei5tZWx0ZWRUaW1lciA9IDYuNTtcbiAgICBhdWRpby5wbGF5TWVsdCh0aGlzKTtcbiAgICB0aGlzLnNwYXduV2F0ZXJjb2xvclJpcHBsZShjei54ICsgY3oudyAvIDIsIGN6LnkgKyBjei5oIC8gMiwgMHhlODZjNDMsIHRydWUpO1xuICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY3oueCArIGN6LncgLyAyLCBjei55ICsgMjAsICdJQ0UgTUVMVEVEISArMTAwJywgJyNkOTVmMzYnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25XYXRlcmNvbG9yUmlwcGxlKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBsYXJnZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMTQsIGNvbG9yLCAwLjI1KS5zZXRTdHJva2VTdHlsZShsYXJnZSA/IDQuNSA6IDMsIGNvbG9yLCAwLjkpLnNldERlcHRoKDI4KTtcbiAgICB0aGlzLnVpQ2FtZXJhPy5pZ25vcmUocmluZyk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICByYWRpdXM6IGxhcmdlID8gODggOiA1MCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IGxhcmdlID8gNDgwIDogMzAwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGNvdW50ID0gbGFyZ2UgPyAxMiA6IDY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IChsYXJnZSA/IDExMCA6IDcwKSArIE1hdGgucmFuZG9tKCkgKiA4MDtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZSh4LCB5LCBNYXRoLmNvcyhhbmcpICogc3BkLCBNYXRoLnNpbihhbmcpICogc3BkIC0gMzAsIGNvbG9yLCBsYXJnZSA/IDYgOiA0LCAwLjQ1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGUoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB2eDogbnVtYmVyLFxuICAgIHZ5OiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBsaWZlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPiA3NSkgcmV0dXJuO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgcmFkaXVzLCBjb2xvciwgMC43Mikuc2V0RGVwdGgoMjQpO1xuICAgIHRoaXMudWlDYW1lcmE/Lmlnbm9yZShnKTtcbiAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHsgZywgdngsIHZ5LCBsaWZlLCBtYXhMaWZlOiBsaWZlLCBncm93OiAwLjQgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyNmZmZhZjAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzUpO1xuICAgIHRoaXMudWlDYW1lcmE/Lmlnbm9yZSh0eHQpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA4NTAsXG4gICAgICBlYXNlOiAnUXVhZC5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNjcm9sbCBiYWNrZ3JvdW5kIGdlbnRseSB3aXRoIGNhbWVyYVxuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYICogMC4yNTtcblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXMgZXZlbiBvbiBtb2RhbHNcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoKTtcblxuICAgIC8vIFRpbWVyc1xuICAgIGlmICh0aGlzLnN3YXBDb29sZG93biA+IDApIHRoaXMuc3dhcENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zd2FwQ29vbGRvd24gLSBkdCk7XG4gICAgaWYgKHRoaXMuY2Fwc3VsZUNvb2xkb3duID4gMCkgdGhpcy5jYXBzdWxlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmNhcHN1bGVDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA+IDApIHRoaXMuaW52dWxuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmludnVsblRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLndhbGxKdW1wTG9ja1RpbWVyID4gMCkgdGhpcy53YWxsSnVtcExvY2tUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMud2FsbEp1bXBMb2NrVGltZXIgLSBkdCk7XG5cbiAgICBpZiAodGhpcy5lbnp5bWVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZW56eW1lVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmVuenltZVRpbWVyIC0gZHQpO1xuICAgICAgdGhpcy5lbnp5bWVCYW5uZXIuc2V0VmlzaWJsZSh0aGlzLmVuenltZVRpbWVyID4gMCk7XG4gICAgICBpZiAodGhpcy5lbnp5bWVUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5lbnp5bWVCYW5uZXIuc2V0VGV4dChgRU5aWU1FIENBVEFMWVNUISBJbnN0YW50IFN3YXBzICgke3RoaXMuZW56eW1lVGltZXIudG9GaXhlZCgxKX1zKWApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERldGVjdCBzdXJmYWNlcyB1bmRlciBmZWV0ICYgYWdhaW5zdCB3YWxsc1xuICAgIHRoaXMuZGV0ZWN0U3Vycm91bmRpbmdTdXJmYWNlcygpO1xuXG4gICAgLy8gTW92ZW1lbnQgJiBKdW1waW5nXG4gICAgdGhpcy51cGRhdGVQbGF5ZXJNb3ZlbWVudChkdCk7XG5cbiAgICAvLyBUaGVybWFsIFN1cmdlIGN5Y2xlXG4gICAgdGhpcy51cGRhdGVUaGVybWFsU3VyZ2UoZHQpO1xuXG4gICAgLy8gSGVhdCB6b25lcywgQ3J5byB6b25lcywgQ2Fwc3VsZXMsIEVuenltZXMsIENoZWNrcG9pbnRzLCBHb2FsXG4gICAgdGhpcy51cGRhdGVIZWF0Wm9uZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlQ3J5b1pvbmVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNhcHN1bGVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUVuenltZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlQ2hlY2twb2ludHMoKTtcbiAgICB0aGlzLmNoZWNrR29hbFJlYWNoZWQoKTtcblxuICAgIC8vIFBpdGZhbGwgY2hlY2tcbiAgICBpZiAodGhpcy5wbGF5ZXJBbmNob3IueSA+IHRoaXMubGV2ZWwud29ybGRIZWlnaHQgKyAxMTApIHtcbiAgICAgIHRoaXMuaGFuZGxlRXZhcG9yYXRlT3JGYWxsKCdGZWxsIG9mZiB0aGUgbGFiIGJlbmNoIScpO1xuICAgIH1cblxuICAgIC8vIFN5bmMgZGVjb3VwbGVkIHZpc3VhbCBkcm9wbGV0IHNwcml0ZSArIHNxdWFzaC1hbmQtc3RyZXRjaCArIHNwZWN1bGFyIGhpZ2hsaWdodFxuICAgIHRoaXMudXBkYXRlUGxheWVyVmlzdWFscyhkdCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBncCA9IHBhZHNbMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihncC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF07XG5cbiAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMub25KdW1wUHJlc3NlZCgpOyAvLyBBID0gSnVtcFxuICAgIGlmIChqdXN0UHJlc3NlZCgxKSB8fCBqdXN0UHJlc3NlZCgyKSkgdGhpcy5kcm9wU29sdmVudENhcHN1bGUoKTsgLy8gQi9YID0gU29sdmVudFxuICAgIGlmIChqdXN0UHJlc3NlZCg0KSkgdGhpcy5jeWNsZUNvYXRpbmcoLTEpOyAvLyBMQlxuICAgIGlmIChqdXN0UHJlc3NlZCg1KSkgdGhpcy5jeWNsZUNvYXRpbmcoMSk7IC8vIFJCXG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IGdwLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXRlY3RTdXJyb3VuZGluZ1N1cmZhY2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IHB4ID0gdGhpcy5wbGF5ZXJBbmNob3IueDtcbiAgICBjb25zdCBweSA9IHRoaXMucGxheWVyQW5jaG9yLnk7XG4gICAgY29uc3QgaGFsZlcgPSBQTEFZRVJfQk9EWV9XIC8gMjtcbiAgICBjb25zdCBoYWxmSCA9IFBMQVlFUl9CT0RZX0ggLyAyO1xuXG4gICAgdGhpcy5ncm91bmRTdXJmYWNlID0gJ2JlbmNoJztcbiAgICB0aGlzLndhbGxDbGluZ0RpciA9IDA7XG4gICAgdGhpcy53YWxsQ2xpbmdTdXJmYWNlID0gbnVsbDtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXRmb3JtRGVmcykge1xuICAgICAgY29uc3QgciA9IHAucmVjdDtcbiAgICAgIC8vIFVuZGVyIGZlZXRcbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5wbGF5ZXJCb2R5LmJsb2NrZWQuZG93biAmJlxuICAgICAgICBweCArIGhhbGZXIC0gNCA+IHIubGVmdCAmJlxuICAgICAgICBweCAtIGhhbGZXICsgNCA8IHIucmlnaHQgJiZcbiAgICAgICAgTWF0aC5hYnMocHkgKyBoYWxmSCAtIHIudG9wKSA8IDEyXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5ncm91bmRTdXJmYWNlID0gcC5zdXJmYWNlO1xuICAgICAgfVxuXG4gICAgICAvLyBWZXJ0aWNhbCBvdmVybGFwIGZvciB3YWxsIGNsaW5nXG4gICAgICBpZiAocHkgKyBoYWxmSCAtIDYgPiByLnRvcCAmJiBweSAtIGhhbGZIICsgNiA8IHIuYm90dG9tKSB7XG4gICAgICAgIGlmIChNYXRoLmFicyhweCAtIGhhbGZXIC0gci5yaWdodCkgPCA4KSB7XG4gICAgICAgICAgdGhpcy53YWxsQ2xpbmdEaXIgPSAtMTtcbiAgICAgICAgICB0aGlzLndhbGxDbGluZ1N1cmZhY2UgPSBwLnN1cmZhY2U7XG4gICAgICAgIH0gZWxzZSBpZiAoTWF0aC5hYnMocHggKyBoYWxmVyAtIHIubGVmdCkgPCA4KSB7XG4gICAgICAgICAgdGhpcy53YWxsQ2xpbmdEaXIgPSAxO1xuICAgICAgICAgIHRoaXMud2FsbENsaW5nU3VyZmFjZSA9IHAuc3VyZmFjZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxheWVyTW92ZW1lbnQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmZyb3plbikge1xuICAgICAgdGhpcy5wbGF5ZXJCb2R5LnNldFZlbG9jaXR5KDAsIE1hdGgubWluKHRoaXMucGxheWVyQm9keS52ZWxvY2l0eS55LCAwKSk7XG4gICAgICB0aGlzLnBsYXllckJvZHkuc2V0QWxsb3dHcmF2aXR5KGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5wbGF5ZXJCb2R5LnNldEFsbG93R3Jhdml0eSh0cnVlKTtcblxuICAgIGNvbnN0IHNwZWMgPSBDT0FUSU5HU1t0aGlzLmNvYXRpbmddO1xuICAgIGNvbnN0IGdyb3VuZGVkID0gdGhpcy5wbGF5ZXJCb2R5LmJsb2NrZWQuZG93bjtcblxuICAgIGlmIChncm91bmRlZCkge1xuICAgICAgaWYgKCF0aGlzLndhc0dyb3VuZGVkKSB7XG4gICAgICAgIC8vIExhbmRpbmcgc3F1YXNoXG4gICAgICAgIHRoaXMuc3F1YXNoWCA9IDEuMjQ7XG4gICAgICAgIHRoaXMuc3F1YXNoWSA9IDAuNzg7XG4gICAgICB9XG4gICAgICB0aGlzLmNveW90ZVRpbWVyID0gMC4xMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb3lvdGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY295b3RlVGltZXIgLSBkdCk7XG4gICAgfVxuICAgIHRoaXMud2FzR3JvdW5kZWQgPSBncm91bmRlZDtcblxuICAgIGlmICh0aGlzLmp1bXBCdWZmZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuanVtcEJ1ZmZlclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5qdW1wQnVmZmVyVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gSG9yaXpvbnRhbCBpbnB1dCAoa2V5Ym9hcmQgKyBoYXJkd2FyZSBnYW1lcGFkIGF4aXMpXG4gICAgbGV0IG1vdmVYID0gMDtcbiAgICBpZiAodGhpcy5jdXJzb3JzLmxlZnQuaXNEb3duIHx8IHRoaXMua2V5cy5BLmlzRG93bikgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXMuRC5pc0Rvd24pIG1vdmVYICs9IDE7XG4gICAgY29uc3QgZ3AgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpPy5bMF07XG4gICAgaWYgKGdwICYmIE1hdGguYWJzKGdwLmF4ZXNbMF0gfHwgMCkgPiAwLjI1KSB7XG4gICAgICBtb3ZlWCA9IE1hdGguc2lnbihncC5heGVzWzBdKTtcbiAgICB9XG5cbiAgICBpZiAobW92ZVggIT09IDApIHRoaXMuZmFjaW5nID0gbW92ZVg7XG5cbiAgICAvLyBTcGVlZCBtb2RpZmllcnMgKFdheCBzbGlkZSArIEVuenltZSBib29zdClcbiAgICBsZXQgc3BlZWQgPSBCQVNFX01PVkVfU1BFRUQ7XG4gICAgaWYgKGdyb3VuZGVkICYmIHRoaXMuZ3JvdW5kU3VyZmFjZSA9PT0gJ3dheCcpIHtcbiAgICAgIHNwZWVkICo9IHNwZWMud2F4U3BlZWRNdWx0O1xuICAgICAgaWYgKHRoaXMuY29hdGluZyA9PT0gJ2Fsa2FuZScgJiYgTWF0aC5hYnModGhpcy5wbGF5ZXJCb2R5LnZlbG9jaXR5LngpID4gMTIwICYmIE1hdGgucmFuZG9tKCkgPCAwLjM1KSB7XG4gICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShcbiAgICAgICAgICB0aGlzLnBsYXllckFuY2hvci54IC0gdGhpcy5mYWNpbmcgKiAxMixcbiAgICAgICAgICB0aGlzLnBsYXllckFuY2hvci55ICsgUExBWUVSX0JPRFlfSCAvIDIgLSA0LFxuICAgICAgICAgIC10aGlzLmZhY2luZyAqIDQwLFxuICAgICAgICAgIC0yMCxcbiAgICAgICAgICAweGU2YTEzMCxcbiAgICAgICAgICA0LFxuICAgICAgICAgIDAuMyxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuZW56eW1lVGltZXIgPiAwKSBzcGVlZCAqPSAxLjE4O1xuXG4gICAgaWYgKHRoaXMud2FsbEp1bXBMb2NrVGltZXIgPD0gMCkge1xuICAgICAgY29uc3QgdGFyZ2V0VnggPSBtb3ZlWCAqIHNwZWVkO1xuICAgICAgY29uc3QgYWNjZWwgPSBncm91bmRlZCAmJiB0aGlzLmdyb3VuZFN1cmZhY2UgPT09ICd3YXgnICYmIHRoaXMuY29hdGluZyA9PT0gJ2Fsa2FuZScgPyA1LjUgOiAxNjtcbiAgICAgIGNvbnN0IG5ld1Z4ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucGxheWVyQm9keS52ZWxvY2l0eS54LCB0YXJnZXRWeCwgTWF0aC5taW4oMSwgYWNjZWwgKiBkdCkpO1xuICAgICAgdGhpcy5wbGF5ZXJCb2R5LnNldFZlbG9jaXR5WChNYXRoLmFicyhuZXdWeCkgPCA0ICYmIG1vdmVYID09PSAwID8gMCA6IG5ld1Z4KTtcbiAgICB9XG5cbiAgICAvLyBXYWxsIGNsaW5naW5nIChJbnRlcm1vbGVjdWxhciBBZGhlc2lvbiEpXG4gICAgbGV0IGlzQ2xpbmdpbmcgPSBmYWxzZTtcbiAgICBsZXQgY2FuV2FsbEp1bXAgPSBmYWxzZTtcbiAgICBpZiAoIWdyb3VuZGVkICYmIHRoaXMud2FsbENsaW5nRGlyICE9PSAwICYmIHRoaXMud2FsbENsaW5nU3VyZmFjZSkge1xuICAgICAgaWYgKHRoaXMud2FsbENsaW5nU3VyZmFjZSA9PT0gJ2dsYXNzJykge1xuICAgICAgICBjYW5XYWxsSnVtcCA9IHNwZWMuY2FuQ2xpbmdHbGFzcztcbiAgICAgICAgaWYgKHRoaXMucGxheWVyQm9keS52ZWxvY2l0eS55ID4gc3BlYy5nbGFzc1NsaWRlU3BlZWQpIHtcbiAgICAgICAgICB0aGlzLnBsYXllckJvZHkuc2V0VmVsb2NpdHlZKHNwZWMuZ2xhc3NTbGlkZVNwZWVkKTtcbiAgICAgICAgfVxuICAgICAgICBpc0NsaW5naW5nID0gc3BlYy5jYW5DbGluZ0dsYXNzO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLndhbGxDbGluZ1N1cmZhY2UgPT09ICdwb2xhcicpIHtcbiAgICAgICAgY2FuV2FsbEp1bXAgPSBzcGVjLmNhbkNsaW5nUG9sYXI7XG4gICAgICAgIGlmICh0aGlzLnBsYXllckJvZHkudmVsb2NpdHkueSA+IHNwZWMucG9sYXJTbGlkZVNwZWVkKSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJCb2R5LnNldFZlbG9jaXR5WShzcGVjLnBvbGFyU2xpZGVTcGVlZCk7XG4gICAgICAgIH1cbiAgICAgICAgaXNDbGluZ2luZyA9IHNwZWMuY2FuQ2xpbmdQb2xhcjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoaXNDbGluZ2luZyAmJiAhdGhpcy53YXNDbGluZ2luZykge1xuICAgICAgYXVkaW8ucGxheUNsaW5nKHRoaXMpO1xuICAgICAgdGhpcy5zcXVhc2hYID0gMC44NDtcbiAgICAgIHRoaXMuc3F1YXNoWSA9IDEuMTY7XG4gICAgfVxuICAgIHRoaXMud2FzQ2xpbmdpbmcgPSBpc0NsaW5naW5nO1xuXG4gICAgLy8gRXhlY3V0ZSBidWZmZXJlZCBqdW1wIG9yIHdhbGwtanVtcFxuICAgIGlmICh0aGlzLmp1bXBCdWZmZXJUaW1lciA+IDApIHtcbiAgICAgIGlmICh0aGlzLmNveW90ZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnBsYXllckJvZHkuc2V0VmVsb2NpdHlZKEpVTVBfVlkpO1xuICAgICAgICB0aGlzLmNveW90ZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnNxdWFzaFggPSAwLjc4O1xuICAgICAgICB0aGlzLnNxdWFzaFkgPSAxLjI2O1xuICAgICAgICBhdWRpby5wbGF5SnVtcCh0aGlzLCBmYWxzZSk7XG4gICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZSh0aGlzLnBsYXllckFuY2hvci54LCB0aGlzLnBsYXllckFuY2hvci55ICsgMTgsIC0zNSwgMTAsIHNwZWMuY29sb3IsIDQsIDAuMjgpO1xuICAgICAgICB0aGlzLnNwYXduUGFydGljbGUodGhpcy5wbGF5ZXJBbmNob3IueCwgdGhpcy5wbGF5ZXJBbmNob3IueSArIDE4LCAzNSwgMTAsIHNwZWMuY29sb3IsIDQsIDAuMjgpO1xuICAgICAgfSBlbHNlIGlmIChjYW5XYWxsSnVtcCAmJiB0aGlzLndhbGxDbGluZ0RpciAhPT0gMCkge1xuICAgICAgICB0aGlzLnBsYXllckJvZHkuc2V0VmVsb2NpdHlZKFdBTExfSlVNUF9WWSk7XG4gICAgICAgIHRoaXMucGxheWVyQm9keS5zZXRWZWxvY2l0eVgoLXRoaXMud2FsbENsaW5nRGlyICogV0FMTF9KVU1QX1ZYKTtcbiAgICAgICAgdGhpcy5mYWNpbmcgPSAtdGhpcy53YWxsQ2xpbmdEaXI7XG4gICAgICAgIHRoaXMud2FsbEp1bXBMb2NrVGltZXIgPSAwLjE2O1xuICAgICAgICB0aGlzLmp1bXBCdWZmZXJUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc3F1YXNoWCA9IDAuNzY7XG4gICAgICAgIHRoaXMuc3F1YXNoWSA9IDEuMjg7XG4gICAgICAgIGF1ZGlvLnBsYXlKdW1wKHRoaXMsIHRydWUpO1xuICAgICAgICB0aGlzLnNwYXduV2F0ZXJjb2xvclJpcHBsZSh0aGlzLnBsYXllckFuY2hvci54ICsgdGhpcy53YWxsQ2xpbmdEaXIgKiAxNCwgdGhpcy5wbGF5ZXJBbmNob3IueSwgc3BlYy5jb2xvciwgZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGhlcm1hbFN1cmdlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGV2ZWwuc3VyZ2UuZW5hYmxlZCkgcmV0dXJuO1xuICAgIHRoaXMuc3VyZ2VUaW1lciArPSBkdDtcbiAgICBjb25zdCB7IGludGVydmFsU2VjLCB3YXJuaW5nU2VjLCBhY3RpdmVTZWMgfSA9IHRoaXMubGV2ZWwuc3VyZ2U7XG4gICAgY29uc3QgY3ljbGVUb3RhbCA9IGludGVydmFsU2VjICsgd2FybmluZ1NlYyArIGFjdGl2ZVNlYztcbiAgICBjb25zdCB0ID0gdGhpcy5zdXJnZVRpbWVyICUgY3ljbGVUb3RhbDtcblxuICAgIGNvbnN0IHByZXZQaGFzZSA9IHRoaXMuc3VyZ2VQaGFzZTtcbiAgICBpZiAodCA8IGludGVydmFsU2VjKSB7XG4gICAgICB0aGlzLnN1cmdlUGhhc2UgPSAnaWRsZSc7XG4gICAgICB0aGlzLnN1cmdlQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5zdXJnZU92ZXJsYXkuc2V0QWxwaGEoMCk7XG4gICAgfSBlbHNlIGlmICh0IDwgaW50ZXJ2YWxTZWMgKyB3YXJuaW5nU2VjKSB7XG4gICAgICB0aGlzLnN1cmdlUGhhc2UgPSAnd2FybmluZyc7XG4gICAgICBpZiAocHJldlBoYXNlICE9PSAnd2FybmluZycpIHtcbiAgICAgICAgYXVkaW8ucGxheVdhcm5pbmcodGhpcyk7XG4gICAgICB9XG4gICAgICBjb25zdCByZW0gPSAoaW50ZXJ2YWxTZWMgKyB3YXJuaW5nU2VjIC0gdCkudG9GaXhlZCgxKTtcbiAgICAgIHRoaXMuc3VyZ2VCYW5uZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuc3VyZ2VCYW5uZXJUZXh0LnNldFRleHQoYFRIRVJNQUwgU1VSR0UgaW4gJHtyZW19cyEgU3dhcCB0byBbM10gSC1Cb25kIWApO1xuICAgICAgdGhpcy5zdXJnZU92ZXJsYXkuc2V0QWxwaGEoMC4wOCArIDAuMDYgKiBNYXRoLnNpbih0ICogMTQpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdXJnZVBoYXNlID0gJ2FjdGl2ZSc7XG4gICAgICB0aGlzLnN1cmdlQmFubmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnN1cmdlQmFubmVyVGV4dC5zZXRUZXh0KCdUSEVSTUFMIFNVUkdFIEFDVElWRSEgSC1Cb25kaW5nIFNoaWVsZHMgSGVhdCEnKTtcbiAgICAgIHRoaXMuc3VyZ2VPdmVybGF5LnNldEFscGhhKDAuMTggKyAwLjA1ICogTWF0aC5zaW4odCAqIDE4KSk7XG5cbiAgICAgIGNvbnN0IHJhdGUgPSBDT0FUSU5HU1t0aGlzLmNvYXRpbmddLnN1cmdlSGVhdFJhdGU7XG4gICAgICBpZiAocmF0ZSA+IDEwICYmIHRoaXMuaW52dWxuVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmhlYXQgPSBNYXRoLm1pbigxMDAsIHRoaXMuaGVhdCArIHJhdGUgKiBkdCk7XG4gICAgICAgIGF1ZGlvLnBsYXlTaXp6bGUodGhpcywgdGhpcy50aW1lLm5vdyk7XG4gICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC40KSB7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKHRoaXMucGxheWVyQW5jaG9yLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCwgdGhpcy5wbGF5ZXJBbmNob3IueSAtIDEwLCAwLCAtNjUsIDB4ZmY5ZDQ3LCA1LCAwLjQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhlYXQgPSBNYXRoLm1heCgwLCB0aGlzLmhlYXQgKyByYXRlICogZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGVhdFpvbmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBweCA9IHRoaXMucGxheWVyQW5jaG9yLng7XG4gICAgY29uc3QgcHkgPSB0aGlzLnBsYXllckFuY2hvci55O1xuICAgIGxldCBpbkhlYXQgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3QgaHogb2YgdGhpcy5oZWF0Wm9uZXMpIHtcbiAgICAgIGh6LnBoYXNlICs9IGR0ICogNC41O1xuICAgICAgaHouZ2Z4LmNsZWFyKCk7XG5cbiAgICAgIC8vIFNvZnQgdHJhbnNsdWNlbnQgd2F0ZXJjb2xvciByaXNpbmcgaGVhdCBjb2x1bW5cbiAgICAgIGh6LmdmeC5maWxsU3R5bGUoMHhmZjhjMzgsIDAuMTYgKyAwLjA1ICogTWF0aC5zaW4oaHoucGhhc2UpKTtcbiAgICAgIGh6LmdmeC5maWxsUm91bmRlZFJlY3QoaHoueCwgaHoueSwgaHoudywgaHouaCwgMTQpO1xuICAgICAgaHouZ2Z4LmZpbGxTdHlsZSgweGZmNWExZiwgMC4xMik7XG4gICAgICBoei5nZnguZmlsbFJvdW5kZWRSZWN0KGh6LnggKyAxMiwgaHoueSArIDE4LCBoei53IC0gMjQsIGh6LmggLSAxOCwgMTApO1xuXG4gICAgICAvLyBXYXZ5IHJpc2luZyBoZWF0IHJpYmJvbnNcbiAgICAgIGh6LmdmeC5saW5lU3R5bGUoMi41LCAweGZmN2IyOSwgMC41NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCBiYXNlWCA9IGh6LnggKyBoei53ICogKDAuMjUgKyBpICogMC4yNSk7XG4gICAgICAgIGh6LmdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChsZXQgc3RlcCA9IDA7IHN0ZXAgPD0gODsgc3RlcCsrKSB7XG4gICAgICAgICAgY29uc3Qgc3kgPSBoei55ICsgaHouaCAtIChzdGVwIC8gOCkgKiBoei5oO1xuICAgICAgICAgIGNvbnN0IHN4ID0gYmFzZVggKyBNYXRoLnNpbihoei5waGFzZSArIHN0ZXAgKiAwLjkgKyBpICogMikgKiA4O1xuICAgICAgICAgIGlmIChzdGVwID09PSAwKSBoei5nZngubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgICAgZWxzZSBoei5nZngubGluZVRvKHN4LCBzeSk7XG4gICAgICAgIH1cbiAgICAgICAgaHouZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHB4ID49IGh6LnggJiYgcHggPD0gaHoueCArIGh6LncgJiYgcHkgPj0gaHoueSAmJiBweSA8PSBoei55ICsgaHouaCkge1xuICAgICAgICBpbkhlYXQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChpbkhlYXQgJiYgdGhpcy5pbnZ1bG5UaW1lciA8PSAwKSB7XG4gICAgICBjb25zdCByYXRlID0gQ09BVElOR1NbdGhpcy5jb2F0aW5nXS52ZW50SGVhdFJhdGU7XG4gICAgICBpZiAocmF0ZSA+IDApIHtcbiAgICAgICAgdGhpcy5oZWF0ID0gTWF0aC5taW4oMTAwLCB0aGlzLmhlYXQgKyByYXRlICogZHQpO1xuICAgICAgICBhdWRpby5wbGF5U2l6emxlKHRoaXMsIHRoaXMudGltZS5ub3cpO1xuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNDUpIHtcbiAgICAgICAgICB0aGlzLnNwYXduUGFydGljbGUocHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCwgcHkgLSAxMiwgMCwgLTc1LCAweGZmZmZmZiwgNSwgMC4zNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc3VyZ2VQaGFzZSAhPT0gJ2FjdGl2ZScpIHtcbiAgICAgIC8vIENvb2wgZG93biBuYXR1cmFsbHkgd2hlbiBvdXQgb2YgaGVhdFxuICAgICAgdGhpcy5oZWF0ID0gTWF0aC5tYXgoMCwgdGhpcy5oZWF0IC0gMzIgKiBkdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaGVhdCA+PSAxMDAgJiYgdGhpcy5pbnZ1bG5UaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmhhbmRsZUV2YXBvcmF0ZU9yRmFsbCgnRXZhcG9yYXRlZCEgVXNlIFszXSBILUJvbmQgaW4gaGVhdCEnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNyeW9ab25lcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHggPSB0aGlzLnBsYXllckFuY2hvci54O1xuICAgIGNvbnN0IHB5ID0gdGhpcy5wbGF5ZXJBbmNob3IueTtcblxuICAgIGZvciAoY29uc3QgY3ogb2YgdGhpcy5jcnlvWm9uZXMpIHtcbiAgICAgIGN6LnBoYXNlICs9IGR0ICogMy4yO1xuICAgICAgaWYgKGN6Lm1lbHRlZFRpbWVyID4gMCkge1xuICAgICAgICBjei5tZWx0ZWRUaW1lciA9IE1hdGgubWF4KDAsIGN6Lm1lbHRlZFRpbWVyIC0gZHQpO1xuICAgICAgfVxuXG4gICAgICBjei5nZnguY2xlYXIoKTtcbiAgICAgIGlmIChjei5tZWx0ZWRUaW1lciA+IDApIHtcbiAgICAgICAgLy8gV2FybSBtZWx0ZWQgc29sdmVudCBtaXN0XG4gICAgICAgIGN6LmdmeC5maWxsU3R5bGUoMHhmMjhjNWUsIDAuMTQpO1xuICAgICAgICBjei5nZnguZmlsbFJvdW5kZWRSZWN0KGN6LngsIGN6LnksIGN6LncsIGN6LmgsIDE0KTtcbiAgICAgICAgY3oubGFiZWwuc2V0VGV4dChgTUVMVEVEICR7Y3oubWVsdGVkVGltZXIudG9GaXhlZCgwKX1zYCk7XG4gICAgICAgIGN6LmxhYmVsLnNldENvbG9yKCcjYzk1MjJlJyk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBBY3RpdmUgZnJlZXppbmcgcGF0Y2hcbiAgICAgIGN6LmdmeC5maWxsU3R5bGUoMHg3Y2Q4ZmYsIDAuMjQgKyAwLjA2ICogTWF0aC5zaW4oY3oucGhhc2UpKTtcbiAgICAgIGN6LmdmeC5maWxsUm91bmRlZFJlY3QoY3oueCwgY3oueSwgY3oudywgY3ouaCwgMTQpO1xuICAgICAgY3ouZ2Z4LmxpbmVTdHlsZSgyLjUsIDB4M2RhOGQ5LCAwLjY1KTtcbiAgICAgIGN6LmdmeC5zdHJva2VSb3VuZGVkUmVjdChjei54LCBjei55LCBjei53LCBjei5oLCAxNCk7XG4gICAgICBjei5sYWJlbC5zZXRUZXh0KCdGUkVFWklORycpO1xuICAgICAgY3oubGFiZWwuc2V0Q29sb3IoJyMxYjY0ODUnKTtcblxuICAgICAgLy8gQ2hlY2sgZnJlZXplIGxvY2sgb24gSC1Cb25kZWQgZHJvcGxldFxuICAgICAgaWYgKFxuICAgICAgICAhdGhpcy5mcm96ZW4gJiZcbiAgICAgICAgdGhpcy5pbnZ1bG5UaW1lciA8PSAwICYmXG4gICAgICAgIENPQVRJTkdTW3RoaXMuY29hdGluZ10uZnJlZXplc0luQ3J5byAmJlxuICAgICAgICBweCA+PSBjei54ICYmXG4gICAgICAgIHB4IDw9IGN6LnggKyBjei53ICYmXG4gICAgICAgIHB5ID49IGN6LnkgJiZcbiAgICAgICAgcHkgPD0gY3oueSArIGN6LmhcbiAgICAgICkge1xuICAgICAgICB0aGlzLmZyb3plbiA9IHRydWU7XG4gICAgICAgIHRoaXMuZnJlZXplVGhhd1Byb2dyZXNzID0gMDtcbiAgICAgICAgdGhpcy5mcm96ZW5Qcm9tcHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgYXVkaW8ucGxheUZyZWV6ZSh0aGlzKTtcbiAgICAgICAgdGhpcy5hcHBseVBsYXllclRleHR1cmUoKTtcbiAgICAgICAgdGhpcy5zcGF3bldhdGVyY29sb3JSaXBwbGUocHgsIHB5LCAweDdjZDhmZiwgZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2Fwc3VsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhcHN1bGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjYXAgPSB0aGlzLmNhcHN1bGVzW2ldO1xuICAgICAgY2FwLmxpZmUgLT0gZHQ7XG4gICAgICBjYXAudnkgKz0gNjgwICogZHQ7XG4gICAgICBjYXAuc3ByaXRlLnggKz0gY2FwLnZ4ICogZHQ7XG4gICAgICBjYXAuc3ByaXRlLnkgKz0gY2FwLnZ5ICogZHQ7XG4gICAgICBjYXAuc3ByaXRlLmFuZ2xlICs9IDI2MCAqIGR0O1xuXG4gICAgICBsZXQgaGl0ID0gZmFsc2U7XG4gICAgICBmb3IgKGNvbnN0IGN6IG9mIHRoaXMuY3J5b1pvbmVzKSB7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBjei5tZWx0ZWRUaW1lciA8PSAwICYmXG4gICAgICAgICAgY2FwLnNwcml0ZS54ID49IGN6LnggLSAxNiAmJlxuICAgICAgICAgIGNhcC5zcHJpdGUueCA8PSBjei54ICsgY3oudyArIDE2ICYmXG4gICAgICAgICAgY2FwLnNwcml0ZS55ID49IGN6LnkgLSAxNiAmJlxuICAgICAgICAgIGNhcC5zcHJpdGUueSA8PSBjei55ICsgY3ouaCArIDE2XG4gICAgICAgICkge1xuICAgICAgICAgIHRoaXMubWVsdENyeW9ab25lKGN6KTtcbiAgICAgICAgICBoaXQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghaGl0KSB7XG4gICAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXRmb3JtRGVmcykge1xuICAgICAgICAgIGlmIChwLnJlY3QuY29udGFpbnMoY2FwLnNwcml0ZS54LCBjYXAuc3ByaXRlLnkpKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduV2F0ZXJjb2xvclJpcHBsZShjYXAuc3ByaXRlLngsIGNhcC5zcHJpdGUueSwgMHhlODZjNDMsIGZhbHNlKTtcbiAgICAgICAgICAgIGhpdCA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGhpdCB8fCBjYXAubGlmZSA8PSAwKSB7XG4gICAgICAgIGNhcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNhcHN1bGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVuenltZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHB4ID0gdGhpcy5wbGF5ZXJBbmNob3IueDtcbiAgICBjb25zdCBweSA9IHRoaXMucGxheWVyQW5jaG9yLnk7XG5cbiAgICBmb3IgKGNvbnN0IGV6IG9mIHRoaXMuZW56eW1lcykge1xuICAgICAgaWYgKGV6LmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICBlei5waGFzZSArPSBkdCAqIDMuNTtcbiAgICAgIGNvbnN0IGJvYlkgPSBlei55ICsgTWF0aC5zaW4oZXoucGhhc2UpICogNjtcbiAgICAgIGV6LnNwcml0ZS5zZXRZKGJvYlkpO1xuICAgICAgZXouaGFsby5zZXRZKGJvYlkpO1xuICAgICAgZXouaGFsby5zZXRTY2FsZSgxICsgMC4xICogTWF0aC5zaW4oZXoucGhhc2UgKiAxLjQpKTtcblxuICAgICAgaWYgKE1hdGguaHlwb3QocHggLSBlei54LCBweSAtIGJvYlkpIDwgNDIpIHtcbiAgICAgICAgZXouY29sbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgZXouc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBlei5oYWxvLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmVuenltZVRpbWVyID0gOC4wO1xuICAgICAgICB0aGlzLnN3YXBDb29sZG93biA9IDA7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMjAwO1xuICAgICAgICBhdWRpby5wbGF5RW56eW1lKHRoaXMpO1xuICAgICAgICB0aGlzLnNwYXduV2F0ZXJjb2xvclJpcHBsZShlei54LCBib2JZLCAweDU2YzQ3OCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZXoueCwgYm9iWSAtIDI0LCAnRU5aWU1FIEJPT1NUISArMjAwJywgJyMxZDdhM2UnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNoZWNrcG9pbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHB4ID0gdGhpcy5wbGF5ZXJBbmNob3IueDtcbiAgICBjb25zdCBweSA9IHRoaXMucGxheWVyQW5jaG9yLnk7XG4gICAgZm9yIChjb25zdCBjcCBvZiB0aGlzLmNoZWNrcG9pbnRzKSB7XG4gICAgICBpZiAoY3AuYWN0aXZhdGVkKSBjb250aW51ZTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHB4IC0gY3AueCwgcHkgLSBjcC55KSA8IDU2KSB7XG4gICAgICAgIGNwLmFjdGl2YXRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3Bhd25Qb3MgPSB7IHg6IGNwLngsIHk6IGNwLnkgfTtcbiAgICAgICAgdGhpcy5kcmF3Q2hlY2twb2ludEZsYWcoY3AuZmxhZywgY3AueCwgY3AueSwgdHJ1ZSk7XG4gICAgICAgIGF1ZGlvLnBsYXlQZXJmZWN0Q2hpbWUodGhpcyk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY3AueCwgY3AueSAtIDI2LCAnQ0hFQ0tQT0lOVCEnLCAnIzJiYThkOScpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tHb2FsUmVhY2hlZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMubGV2ZWwuZ29hbDtcbiAgICB0aGlzLmdvYWxIYWxvLnNldFNjYWxlKDEgKyAwLjA4ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA0KSk7XG4gICAgaWYgKE1hdGguaHlwb3QodGhpcy5wbGF5ZXJBbmNob3IueCAtIHgsIHRoaXMucGxheWVyQW5jaG9yLnkgLSAoeSArIDE4KSkgPCA2Mikge1xuICAgICAgdGhpcy5vbkxldmVsQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUV2YXBvcmF0ZU9yRmFsbChyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGF1ZGlvLnBsYXlFdmFwb3JhdGUodGhpcyk7XG4gICAgdGhpcy5zcGF3bldhdGVyY29sb3JSaXBwbGUodGhpcy5wbGF5ZXJBbmNob3IueCwgdGhpcy5wbGF5ZXJBbmNob3IueSwgMHhmZjlkNDcsIHRydWUpO1xuICAgIHRoaXMubGl2ZXMgLT0gMTtcbiAgICB0aGlzLmhlYXQgPSAwO1xuICAgIHRoaXMuZnJvemVuID0gZmFsc2U7XG4gICAgdGhpcy5mcm96ZW5Qcm9tcHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMucGxheWVyQm9keS5zZXRWZWxvY2l0eSgwLCAwKTtcbiAgICAgIHRoaXMucGxheWVyQm9keS5zZXRBbGxvd0dyYXZpdHkoZmFsc2UpO1xuICAgICAgc2V0VG91Y2hHYW1lcGFkKGZhbHNlKTtcbiAgICAgIHRoaXMuc2hvd0dhbWVPdmVyTW9kYWwoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0dhbWVIYW5kbGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBSZXNwYXduIGNsZWFubHkgYXQgY2hlY2twb2ludFxuICAgIHRoaXMucGxheWVyQW5jaG9yLnNldFBvc2l0aW9uKHRoaXMuc3Bhd25Qb3MueCwgdGhpcy5zcGF3blBvcy55KTtcbiAgICB0aGlzLnBsYXllckJvZHkuc2V0VmVsb2NpdHkoMCwgMCk7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDEuNjtcbiAgICB0aGlzLmFwcGx5UGxheWVyVGV4dHVyZSgpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5zcGF3blBvcy54LCB0aGlzLnNwYXduUG9zLnkgLSA0NCwgcmVhc29uLCAnI2M5NDUyNCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF5ZXJWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBSZWNvdmVyIHNxdWFzaCAmIHN0cmV0Y2ggc21vb3RobHlcbiAgICB0aGlzLnNxdWFzaFggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zcXVhc2hYLCAxLCBNYXRoLm1pbigxLCAxMiAqIGR0KSk7XG4gICAgdGhpcy5zcXVhc2hZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc3F1YXNoWSwgMSwgTWF0aC5taW4oMSwgMTIgKiBkdCkpO1xuXG4gICAgY29uc3QgYnggPSB0aGlzLnBsYXllckFuY2hvci54O1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5wbGF5ZXJBbmNob3IueTtcbiAgICBjb25zdCBmZWV0WSA9IGJ5ICsgUExBWUVSX0JPRFlfSCAvIDIgKyAyO1xuXG4gICAgdGhpcy5wbGF5ZXJBdXJhLnNldFBvc2l0aW9uKGJ4LCBieSk7XG4gICAgdGhpcy5wbGF5ZXJBdXJhLnNldFNjYWxlKDEgKyAwLjA4ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA4KSk7XG5cbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRQb3NpdGlvbihieCwgZmVldFkpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldEZsaXBYKHRoaXMuZmFjaW5nIDwgMCk7XG5cbiAgICAvLyBNYWludGFpbiAxOjEgdmlzdWFsIHNjYWxlIGFjcm9zcyB3YXRlci9hbGthbmUva2V0b25lL2Zyb3plbi9ob3AgYXNzZXRzXG4gICAgbGV0IHNjYWxlID0gVklTVUFMX0JBU0VfU0NBTEU7XG4gICAgaWYgKHRoaXMuZnJvemVuKSB7XG4gICAgICBzY2FsZSA9IEZST1pFTl9WSVNVQUxfU0NBTEU7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBsYXllclNwcml0ZS5hbmltcy5pc1BsYXlpbmcpIHtcbiAgICAgIHNjYWxlID0gVklTVUFMX0JBU0VfU0NBTEUgKiAoMjQ4IC8gMjUyKTsgLy8gaG9wIHNoZWV0IGZyYW1lIDAgaXMgMjUycHggb3BhcXVlIGhlaWdodFxuICAgIH0gZWxzZSB7XG4gICAgICBzY2FsZSA9IFZJU1VBTF9CQVNFX1NDQUxFICogQ09BVElOR1NbdGhpcy5jb2F0aW5nXS5iYXNlU2NhbGVGYWN0b3I7XG4gICAgfVxuXG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0U2NhbGUoc2NhbGUgKiB0aGlzLnNxdWFzaFgsIHNjYWxlICogdGhpcy5zcXVhc2hZKTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRBbHBoYSh0aGlzLmludnVsblRpbWVyID4gMCAmJiBNYXRoLmZsb29yKHRoaXMudGltZS5ub3cgLyA5MCkgJSAyID09PSAwID8gMC40NSA6IDEpO1xuXG4gICAgLy8gR2xpc3RlbmluZyBzdXJmYWNlLXRlbnNpb24gaGlnaGxpZ2h0IG9uIGRyb3BsZXQgc2hvdWxkZXJcbiAgICB0aGlzLnBsYXllclNoaW5lLnNldFZpc2libGUoIXRoaXMuZnJvemVuKTtcbiAgICB0aGlzLnBsYXllclNoaW5lLnNldFBvc2l0aW9uKGJ4ICsgdGhpcy5mYWNpbmcgKiA2LCBieSAtIDkpO1xuICAgIHRoaXMucGxheWVyU2hpbmUuc2V0QWxwaGEoMC40NSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDcpKTtcblxuICAgIC8vIFRvZ2dsZSBob3AgYW5pbWF0aW9uIHdoZW4gcnVubmluZyBvbiBncm91bmQgaW4gd2F0ZXIgY29hdGluZ1xuICAgIGlmICghdGhpcy5mcm96ZW4gJiYgdGhpcy5jb2F0aW5nID09PSAnd2F0ZXInKSB7XG4gICAgICBjb25zdCBydW5uaW5nID0gTWF0aC5hYnModGhpcy5wbGF5ZXJCb2R5LnZlbG9jaXR5LngpID4gMzUgJiYgdGhpcy5wbGF5ZXJCb2R5LmJsb2NrZWQuZG93bjtcbiAgICAgIGlmIChydW5uaW5nICYmIHRoaXMucGxheWVyU3ByaXRlLmFuaW1zLmN1cnJlbnRBbmltPy5rZXkgIT09ICdjb3VyaWVyX3dhdGVyX2hvcCcpIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUucGxheSgnY291cmllcl93YXRlcl9ob3AnKTtcbiAgICAgIH0gZWxzZSBpZiAoIXJ1bm5pbmcgJiYgdGhpcy5wbGF5ZXJTcHJpdGUuYW5pbXMuaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnN0b3AoKTtcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0VGV4dHVyZSgnY291cmllcl93YXRlcicpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICBwLmcuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC5nLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC5nLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5nLnNldEFscGhhKChwLmxpZmUgLyBwLm1heExpZmUpICogMC43Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlU3RhcnMoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5zd2Fwc1VzZWQgPD0gdGhpcy5sZXZlbC5wYXJTd2FwczNTdGFyKSByZXR1cm4gMztcbiAgICBpZiAodGhpcy5zd2Fwc1VzZWQgPD0gdGhpcy5sZXZlbC5wYXJTd2FwczJTdGFyKSByZXR1cm4gMjtcbiAgICByZXR1cm4gMTtcbiAgfVxuXG4gIHByaXZhdGUgb25MZXZlbENvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnbGV2ZWxjb21wbGV0ZSc7XG4gICAgdGhpcy5wbGF5ZXJCb2R5LnNldFZlbG9jaXR5KDAsIDApO1xuICAgIHRoaXMucGxheWVyQm9keS5zZXRBbGxvd0dyYXZpdHkoZmFsc2UpO1xuICAgIHNldFRvdWNoR2FtZXBhZChmYWxzZSk7XG4gICAgYXVkaW8ucGxheVdpbih0aGlzKTtcblxuICAgIGNvbnN0IHN0YXJzID0gdGhpcy5jb21wdXRlU3RhcnMoKTtcbiAgICBjb25zdCBwdXJpdHlCb251cyA9IHN0YXJzICogMzAwO1xuICAgIHRoaXMuc2NvcmUgKz0gNTAwICsgcHVyaXR5Qm9udXM7XG5cbiAgICAvLyBDZWxlYnJhdGlvbiB3YXRlcmNvbG9yIHNwbGFzaCBidXJzdFxuICAgIGZvciAoY29uc3QgY29sIG9mIFsweDJiYThkOSwgMHhlNmExMzAsIDB4YTQ1NGM0LCAweDU2YzQ3OF0pIHtcbiAgICAgIHRoaXMuc3Bhd25XYXRlcmNvbG9yUmlwcGxlKHRoaXMubGV2ZWwuZ29hbC54LCB0aGlzLmxldmVsLmdvYWwueSwgY29sLCB0cnVlKTtcbiAgICB9XG5cbiAgICAvLyBQZXJzaXN0IGJlc3Qgc3RhcnMgJiBzY29yZVxuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlRGF0YSgpO1xuICAgIGNvbnN0IHByZXZTdGFycyA9IHNhdmUuc3RhcnNCeUxldmVsW3RoaXMubGV2ZWwuaWRdID8/IDA7XG4gICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEoe1xuICAgICAgc3RhcnNCeUxldmVsOiB7IFt0aGlzLmxldmVsLmlkXTogTWF0aC5tYXgocHJldlN0YXJzLCBzdGFycykgfSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgoc2F2ZS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zaG93TGV2ZWxDb21wbGV0ZU1vZGFsKCk7XG4gICAgdGhpcy5zeW5jV2luZG93R2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TGV2ZWxDb21wbGV0ZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxSb290LnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHdpZHRoOiB3LCBoZWlnaHQ6IGggfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA1MDAgfHwgdyA8IDcwMDtcblxuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MmMyMTE4LCAwLjQ1KTtcbiAgICB0aGlzLm1vZGFsUm9vdC5hZGQoZGltKTtcblxuICAgIGNvbnN0IHB3ID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNDgwIDogNTQwKTtcbiAgICBjb25zdCBwaCA9IE1hdGgubWluKGggLSAzMiwgY29tcGFjdCA/IDMzMCA6IDQxMCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHhmZmZhZjAsIDAuOTgpO1xuICAgIGNhcmQubGluZVN0eWxlKDQsIDB4MmJhOGQ5LCAxKTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIHB3IC8gMiwgY3kgLSBwaCAvIDIsIHB3LCBwaCwgMjIpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwdyAvIDIsIGN5IC0gcGggLyAyLCBwdywgcGgsIDIyKTtcbiAgICB0aGlzLm1vZGFsUm9vdC5hZGQoY2FyZCk7XG5cbiAgICBjb25zdCBzdGFycyA9IHRoaXMuY29tcHV0ZVN0YXJzKCk7XG4gICAgY29uc3Qgc3RhclRleHQgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG5cbiAgICB0aGlzLm1vZGFsUm9vdC5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgLSBwaCAvIDIgKyAoY29tcGFjdCA/IDMwIDogNDApLCAnQ0FSR08gREVMSVZFUkVEIScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI2cHgnIDogJzM0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzJjNGE2NicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICApO1xuXG4gICAgdGhpcy5tb2RhbFJvb3QuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIGN5IC0gcGggLyAyICsgKGNvbXBhY3QgPyA2OCA6IDg4KSwgc3RhclRleHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzRweCcgOiAnNDRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTA5NjE5JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICB0aGlzLm1vZGFsUm9vdC5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICBjeCxcbiAgICAgICAgICBjeSAtIHBoIC8gMiArIChjb21wYWN0ID8gMTA0IDogMTMyKSxcbiAgICAgICAgICBgQ2hlbWljYWwgUHVyaXR5OiAke3N0YXJzfS8zIFN0YXJzICBcdTIwMjIgIFN3YXBzOiAke3RoaXMuc3dhcHNVc2VkfSAoUGFyIFx1MjI2NCAke3RoaXMubGV2ZWwucGFyU3dhcHMzU3Rhcn0pICBcdTIwMjIgIFNjb3JlOiAke3RoaXMuc2NvcmV9YCxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzRiMzYyNicsXG4gICAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogcHcgLSA0MCB9LFxuICAgICAgICAgIH0sXG4gICAgICAgIClcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICAvLyBDaGVtaXN0cnkgdGFrZWF3YXkgYm94XG4gICAgY29uc3QgdGlwWSA9IGN5ICsgKGNvbXBhY3QgPyAxNiA6IDIyKTtcbiAgICBjb25zdCB0aXBCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGlwQmcuZmlsbFN0eWxlKDB4ZThmNmZjLCAwLjkpO1xuICAgIHRpcEJnLmxpbmVTdHlsZSgyLCAweDdiYzdlMywgMSk7XG4gICAgdGlwQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gcHcgLyAyICsgMjIsIHRpcFkgLSA0MCwgcHcgLSA0NCwgY29tcGFjdCA/IDc0IDogODgsIDEyKTtcbiAgICB0aXBCZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHB3IC8gMiArIDIyLCB0aXBZIC0gNDAsIHB3IC0gNDQsIGNvbXBhY3QgPyA3NCA6IDg4LCAxMik7XG4gICAgdGhpcy5tb2RhbFJvb3QuYWRkKHRpcEJnKTtcblxuICAgIHRoaXMubW9kYWxSb290LmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCB0aXBZIC0gMywgdGhpcy5sZXZlbC5jaGVtaXN0cnlUaXAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjMjM0YTVlJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHB3IC0gNjggfSxcbiAgICAgICAgICBsaW5lU3BhY2luZzogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICBjb25zdCBoYXNOZXh0ID0gdGhpcy5sZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgcGggLyAyIC0gKGNvbXBhY3QgPyAzOCA6IDQ4KTtcblxuICAgIHRoaXMuYWRkTW9kYWxCdXR0b24oY3ggLSAoaGFzTmV4dCA/IDk1IDogODApLCBidG5ZLCAxNDUsIDQ0LCAnUmVwbGF5JywgMHhmMmU2ZDAsICcjNGIzNjI2JywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LCBzY29yZTogMCB9KTtcbiAgICB9KTtcblxuICAgIGlmIChoYXNOZXh0KSB7XG4gICAgICB0aGlzLmFkZE1vZGFsQnV0dG9uKGN4ICsgOTUsIGJ0blksIDE2NSwgNDQsICdOZXh0IExhYiBcdTIxOTInLCAweDJiYThkOSwgJyNmZmZmZmYnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCArIDEsIHNjb3JlOiB0aGlzLnNjb3JlIH0pO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWRkTW9kYWxCdXR0b24oY3ggKyA4MCwgYnRuWSwgMTQ1LCA0NCwgJ1RpdGxlIE1lbnUnLCAweDJiYThkOSwgJyNmZmZmZmYnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxSb290LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFJvb3QucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHsgd2lkdGg6IHcsIGhlaWdodDogaCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDUwMCB8fCB3IDwgNzAwO1xuXG4gICAgdGhpcy5tb2RhbFJvb3QuYWRkKHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MmMyMTE4LCAwLjUpKTtcblxuICAgIGNvbnN0IHB3ID0gTWF0aC5taW4odyAtIDMyLCA0NDApO1xuICAgIGNvbnN0IHBoID0gTWF0aC5taW4oaCAtIDMyLCAyNzApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4ZmZmYWYwLCAwLjk4KTtcbiAgICBjYXJkLmxpbmVTdHlsZSg0LCAweGQ5NWYzNiwgMSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBwdyAvIDIsIGN5IC0gcGggLyAyLCBwdywgcGgsIDIyKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gcHcgLyAyLCBjeSAtIHBoIC8gMiwgcHcsIHBoLCAyMik7XG4gICAgdGhpcy5tb2RhbFJvb3QuYWRkKGNhcmQpO1xuXG4gICAgdGhpcy5tb2RhbFJvb3QuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIGN5IC0gNzIsICdEUk9QTEVUIEVWQVBPUkFURUQhJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjZweCcgOiAnMzJweCcsXG4gICAgICAgICAgY29sb3I6ICcjYjg0MjFlJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICB0aGlzLm1vZGFsUm9vdC5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICBjeCxcbiAgICAgICAgICBjeSAtIDE0LFxuICAgICAgICAgICdTd2l0Y2ggdG8gWzNdIEh5ZHJvZ2VuIEJvbmRpbmcgaW4gaGVhdCB2ZW50cyBhbmQgdGhlcm1hbCBzdXJnZXMgdG8ga2VlcCB5b3VyIGRyb3BsZXQgZnJvbSBib2lsaW5nIGF3YXkhJyxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjNGIzNjI2JyxcbiAgICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBwdyAtIDQ4IH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgKTtcblxuICAgIHRoaXMuYWRkTW9kYWxCdXR0b24oY3ggLSA4NiwgY3kgKyA3MiwgMTUwLCA0NCwgJ1RyeSBBZ2FpbicsIDB4MmJhOGQ5LCAnI2ZmZmZmZicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCwgc2NvcmU6IDAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5hZGRNb2RhbEJ1dHRvbihjeCArIDg2LCBjeSArIDcyLCAxNDAsIDQ0LCAnVGl0bGUgTWVudScsIDB4ZjJlNmQwLCAnIzRiMzYyNicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxSb290LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkTW9kYWxCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgdGV4dENvbG9yOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHg1YTQzMzIsIDAuOSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNCk7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCB6ID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIHcsIGgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2sodGhpcyk7XG4gICAgICAgIG9uQ2xpY2soKTtcbiAgICAgIH0pO1xuICAgIGMuYWRkKFtnLCB0LCB6XSk7XG4gICAgdGhpcy5tb2RhbFJvb3QuYWRkKGMpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93R2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICAgIGNvYXRpbmc6IHRoaXMuY29hdGluZyxcbiAgICAgICAgc3dhcHNVc2VkOiB0aGlzLnN3YXBzVXNlZCxcbiAgICAgICAgcGVyZmVjdFN3YXBzOiB0aGlzLnBlcmZlY3RTd2FwcyxcbiAgICAgICAgaGVhdDogTWF0aC5yb3VuZCh0aGlzLmhlYXQpLFxuICAgICAgICBmcm96ZW46IHRoaXMuZnJvemVuLFxuICAgICAgICBlbnp5bWVUaW1lcjogTnVtYmVyKHRoaXMuZW56eW1lVGltZXIudG9GaXhlZCgyKSksXG4gICAgICAgIHN1cmdlUGhhc2U6IHRoaXMuc3VyZ2VQaGFzZSxcbiAgICAgICAgcGxheWVyOiB0aGlzLnBsYXllckFuY2hvclxuICAgICAgICAgID8ge1xuICAgICAgICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyQW5jaG9yLngpLFxuICAgICAgICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyQW5jaG9yLnkpLFxuICAgICAgICAgICAgICB2eDogTWF0aC5yb3VuZCh0aGlzLnBsYXllckJvZHkudmVsb2NpdHkueCksXG4gICAgICAgICAgICAgIHZ5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyQm9keS52ZWxvY2l0eS55KSxcbiAgICAgICAgICAgICAgZ3JvdW5kZWQ6IHRoaXMucGxheWVyQm9keS5ibG9ja2VkLmRvd24sXG4gICAgICAgICAgICB9XG4gICAgICAgICAgOiBudWxsLFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMucGh5c2ljcy53b3JsZC5zdGVwKDEgLyA2MCk7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbigxIC8gNjApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMuc2NlbmUucGF1c2UoKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5zY2VuZS5yZXN1bWUoKSxcbiAgICAgIHN0YXJ0TGV2ZWw6IChpZHg6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbEluZGV4OiBQaGFzZXIuTWF0aC5DbGFtcChpZHgsIDAsIExFVkVMUy5sZW5ndGggLSAxKSwgc2NvcmU6IDAgfSk7XG4gICAgICB9LFxuICAgICAgc2V0Q29hdGluZzogKGM6IENvYXRpbmdUeXBlKSA9PiB0aGlzLnRyeVN3YXBDb2F0aW5nKGMpLFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRW5CLE1BQU0sY0FBYztBQUNwQixNQUFNLGlCQUFpQixvQkFBSSxJQUFvQjtBQUUvQyxNQUFNLGVBQXlCO0FBQUEsSUFDN0IsY0FBYyxDQUFDO0FBQUEsSUFDZixXQUFXO0FBQUEsSUFDWCxPQUFPO0FBQUEsRUFDVDtBQUVBLE1BQUksYUFBdUIsRUFBRSxHQUFHLGNBQWMsY0FBYyxDQUFDLEVBQUU7QUFFeEQsV0FBUyxjQUF3QjtBQUN0QyxXQUFPO0FBQUEsRUFDVDtBQUVBLGlCQUFzQixlQUFrQztBQUN0RCxRQUFJO0FBQ0YsWUFBTSxZQUFZLE9BQU8sWUFBWTtBQUNyQyxVQUFJLFdBQVc7QUFDYixjQUFNLE9BQU8sTUFBTSxRQUFRLEtBQUs7QUFBQSxVQUM5QixVQUFVLElBQWMsYUFBYSxZQUFZO0FBQUEsVUFDakQsSUFBSSxRQUFjLENBQUMsWUFBWSxXQUFXLE1BQU0sUUFBUSxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDckUsQ0FBQztBQUNELFlBQUksUUFBUSxPQUFPLFNBQVMsVUFBVTtBQUNwQyx1QkFBYTtBQUFBLFlBQ1gsY0FBYyxFQUFFLEdBQUksS0FBSyxnQkFBZ0IsQ0FBQyxFQUFHO0FBQUEsWUFDN0MsV0FBVyxPQUFPLEtBQUssU0FBUyxLQUFLO0FBQUEsWUFDckMsT0FBTyxRQUFRLEtBQUssS0FBSztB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
