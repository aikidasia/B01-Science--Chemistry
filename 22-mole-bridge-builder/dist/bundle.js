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

  // ../tmp/pf-build-phaser-shim-jOLcjd/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jOLcjd/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    soundManager = null;
    bgm = null;
    muted = false;
    unlocked = false;
    bind(soundManager, initialMuted) {
      this.soundManager = soundManager;
      this.muted = initialMuted;
      this.soundManager.mute = initialMuted;
    }
    unlockAndStartBgm() {
      if (!this.soundManager) return;
      this.unlocked = true;
      const mgr = this.soundManager;
      if (mgr.context && mgr.context.state === "suspended") {
        void mgr.context.resume().catch(() => {
        });
      }
      if (!this.bgm && this.soundManager.game.cache.audio.exists("bgm_lab")) {
        this.bgm = this.soundManager.add("bgm_lab", {
          loop: true,
          volume: 0.28
        });
      }
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    playSfx(key, volume = 0.7) {
      if (!this.soundManager || this.muted) return;
      if (!this.unlocked) {
        this.unlockAndStartBgm();
      }
      if (this.soundManager.game.cache.audio.exists(key)) {
        try {
          this.soundManager.play(key, { volume });
        } catch {
        }
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.soundManager) {
        this.soundManager.mute = muted;
      }
      if (!muted && this.unlocked && this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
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
  var audioManager = new AudioManager();

  // src/platform.ts
  var STORAGE_KEY = "mole_bridge_save_v1";
  var memFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedLevels: [],
    currentLevelId: 1,
    score: 0,
    muted: false
  };
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
    const obj = raw;
    const completed = Array.isArray(obj.completedLevels) ? obj.completedLevels.filter((n) => typeof n === "number" && Number.isFinite(n) && n >= 1 && n <= 8) : [];
    const currentLevelId = typeof obj.currentLevelId === "number" && Number.isFinite(obj.currentLevelId) ? Math.max(1, Math.min(8, Math.round(obj.currentLevelId))) : 1;
    const score = typeof obj.score === "number" && Number.isFinite(obj.score) && obj.score >= 0 ? Math.round(obj.score) : 0;
    return {
      schemaVersion: 1,
      completedLevels: Array.from(new Set(completed)).sort((a, b) => a - b),
      currentLevelId,
      score,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        const raw = await Promise.race([
          pfStorage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return hydrateSave(raw);
      }
    } catch {
    }
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return hydrateSave(JSON.parse(stored));
      }
    } catch {
      const mem = memFallback.get(STORAGE_KEY);
      if (mem) {
        try {
          return hydrateSave(JSON.parse(mem));
        } catch {
        }
      }
    }
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
  function persistSaveData(data) {
    const clean = hydrateSave(data);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        void pfStorage.set(STORAGE_KEY, clean);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      memFallback.set(STORAGE_KEY, JSON.stringify(clean));
    }
  }
  function registerAutoSave(getData) {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.onAutoSave) {
        return pfStorage.onAutoSave(() => ({ [STORAGE_KEY]: hydrateSave(getData()) }), {
          intervalMs: 1e4
        });
      }
    } catch {
    }
    return () => {
    };
  }

  // src/state.ts
  var appState = {
    save: { ...DEFAULT_SAVE, completedLevels: [] },
    runtime: {
      screen: "title",
      score: 0,
      lives: 3,
      levelId: 1,
      completedLevels: [],
      phase: "building",
      player: {
        x: 0,
        y: 0,
        currentValue: 36,
        currentUnit: "g"
      }
    }
  };
  function applyLoadedSave(save) {
    appState.save = save;
    appState.runtime.score = save.score;
    appState.runtime.levelId = save.currentLevelId;
    appState.runtime.completedLevels = [...save.completedLevels];
  }
  function markLevelCompleted(levelId) {
    const isFirstClear = !appState.save.completedLevels.includes(levelId);
    const points = isFirstClear ? 100 : 25;
    if (isFirstClear) {
      appState.save.completedLevels = [...appState.save.completedLevels, levelId].sort((a, b) => a - b);
    }
    appState.save.score += points;
    appState.save.currentLevelId = Math.min(8, levelId + 1);
    appState.runtime.score = appState.save.score;
    appState.runtime.completedLevels = [...appState.save.completedLevels];
    persistSaveData(appState.save);
    return points;
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(360, width * 0.6);
      const barH = 14;
      const bx = (width - barW) / 2;
      const by = height / 2 + 20;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 725792);
      bg.setDepth(0);
      const titleText = this.add.text(width / 2, height / 2 - 22, "MOLE BRIDGE BUILDER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(0.5);
      const frame = this.add.graphics();
      frame.lineStyle(2, 3718648, 0.7);
      frame.strokeRoundedRect(bx, by, barW, barH, 6);
      const fill = this.add.graphics();
      this.load.on("progress", (val) => {
        fill.clear();
        fill.fillStyle(2282478, 1);
        fill.fillRoundedRect(bx + 2, by + 2, Math.max(4, (barW - 4) * val), barH - 4, 4);
      });
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("supply_depot", "assets/sprites/supply_depot.png");
      this.load.image("bridge_tile", "assets/sprites/bridge_tile_frame.png");
      this.load.image("robot_railcar", "assets/sprites/robot_railcar.png");
      this.load.spritesheet("reactor_states", "assets/sprites/reactor_states_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("robot_railcar_ride", "assets/sprites/robot_railcar_ride_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_lab", "assets/audio/bgm_lab.mp3");
      this.load.audio("sfx_snap", "assets/audio/sfx_snap.wav");
      this.load.audio("sfx_flip", "assets/audio/sfx_flip.wav");
      this.load.audio("sfx_cancel", "assets/audio/sfx_cancel.wav");
      this.load.audio("sfx_derail", "assets/audio/sfx_derail.wav");
      this.load.audio("sfx_reactor", "assets/audio/sfx_reactor.wav");
      this.load.audio("sfx_launch", "assets/audio/sfx_launch.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.once("complete", () => {
        titleText.setText("CALIBRATING REACTOR...");
      });
    }
    create() {
      this.createParticleTextures();
      if (!this.anims.exists("robot_ride")) {
        this.anims.create({
          key: "robot_ride",
          frames: this.anims.generateFrameNumbers("robot_railcar_ride", { start: 2, end: 17 }),
          frameRate: 12,
          repeat: -1
        });
      }
      const waitFonts = document.fonts ? document.fonts.ready : Promise.resolve();
      void Promise.all([loadSaveData(), waitFonts]).then(([save]) => {
        applyLoadedSave(save);
        audioManager.bind(this.sound, appState.save.muted);
        this.scene.start("TitleScene");
      });
    }
    createParticleTextures() {
      if (!this.textures.exists("particle_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 7);
        g.generateTexture("particle_dot", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("particle_spark")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        g.fillRoundedRect(0, 5, 18, 6, 3);
        g.generateTexture("particle_spark", 18, 16);
        g.destroy();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/data/levels.ts
  var AVOGADRO = 6022e20;
  var UNIT_COLORS = {
    g: {
      fill: 14251782,
      hex: "#f59e0b",
      border: 16639626,
      text: "#fffbeb",
      label: "g"
    },
    mol: {
      fill: 561586,
      hex: "#06b6d4",
      border: 10875900,
      text: "#ecfeff",
      label: "mol"
    },
    particles: {
      fill: 8141549,
      hex: "#a855f7",
      border: 15324671,
      text: "#faf5ff",
      label: "particles"
    }
  };
  var SUPERSCRIPTS = {
    "0": "\u2070",
    "1": "\xB9",
    "2": "\xB2",
    "3": "\xB3",
    "4": "\u2074",
    "5": "\u2075",
    "6": "\u2076",
    "7": "\u2077",
    "8": "\u2078",
    "9": "\u2079",
    "-": "\u207B",
    "+": ""
  };
  function toSuperscript(exp) {
    return String(exp).split("").map((ch) => SUPERSCRIPTS[ch] ?? ch).join("");
  }
  function formatSci(value) {
    if (!Number.isFinite(value)) return "0";
    const abs = Math.abs(value);
    if (abs === 0) return "0";
    if (abs >= 1e5 || abs < 1e-3) {
      const exp = Math.floor(Math.log10(abs));
      const mantissa = value / Math.pow(10, exp);
      const rounded = Number(mantissa.toFixed(3));
      if (Math.abs(rounded) >= 10) {
        return `${(rounded / 10).toFixed(3)} \xD7 10${toSuperscript(exp + 1)}`;
      }
      const str = rounded.toFixed(3).replace(/0$/, "");
      const finalMantissa = Math.abs(mantissa * 1e3 - Math.round(mantissa * 1e3)) < 0.05 && str.length <= 4 ? rounded.toFixed(3) : rounded.toFixed(3);
      return `${finalMantissa} \xD7 10${toSuperscript(exp)}`;
    }
    if (abs >= 100) return value.toFixed(1);
    if (abs >= 10) return value.toFixed(1);
    return value.toFixed(2);
  }
  function formatQuantity(value, unit) {
    return `${formatSci(value)} ${unit}`;
  }
  function makeMolarMassTile(id, molarMass, molarMassDisplay, startFlipped = false) {
    return {
      id,
      kind: "molar_mass",
      top: { value: molarMass, unit: "g", displayValue: molarMassDisplay },
      bottom: { value: 1, unit: "mol", displayValue: "1" },
      startFlipped
    };
  }
  function makeAvogadroTile(id, startFlipped = false) {
    return {
      id,
      kind: "avogadro",
      top: { value: AVOGADRO, unit: "particles", displayValue: "6.022 \xD7 10\xB2\xB3" },
      bottom: { value: 1, unit: "mol", displayValue: "1" },
      startFlipped
    };
  }
  function getEffectiveTerms(spec, flipped) {
    return flipped ? { num: spec.bottom, den: spec.top } : { num: spec.top, den: spec.bottom };
  }
  var LEVELS = [
    {
      id: 1,
      title: "Water Supply",
      subtitle: "1-Step: Grams \u2192 Moles",
      substanceFormula: "H\u2082O",
      substanceName: "Water",
      molarMass: 18,
      molarMassDisplay: "18.0",
      startValue: 36,
      startUnit: "g",
      startDisplay: "36.0",
      targetValue: 2,
      targetUnit: "mol",
      targetDisplay: "2.00",
      slotCount: 1,
      tiles: [makeMolarMassTile("l1_mm", 18, "18.0", false)],
      hint: 'Place the molar mass tile and FLIP it so "g" is on the bottom to cancel starting grams (36.0 g \xF7 18.0 g/mol = 2.00 mol).'
    },
    {
      id: 2,
      title: "Carbon Dioxide Flow",
      subtitle: "1-Step: Moles \u2192 Particles",
      substanceFormula: "CO\u2082",
      substanceName: "Carbon Dioxide",
      molarMass: 44,
      molarMassDisplay: "44.0",
      startValue: 2,
      startUnit: "mol",
      startDisplay: "2.00",
      targetValue: 12044e20,
      targetUnit: "particles",
      targetDisplay: "1.204 \xD7 10\xB2\u2074",
      slotCount: 1,
      tiles: [
        makeAvogadroTile("l2_avo", true),
        makeMolarMassTile("l2_mm", 44, "44.0", false)
      ],
      hint: 'Use Avogadro\u2019s number (6.022 \xD7 10\xB2\xB3 particles / 1 mol) with "mol" on the bottom to cancel moles.'
    },
    {
      id: 3,
      title: "Oxygen Reserve",
      subtitle: "1-Step: Moles \u2192 Grams",
      substanceFormula: "O\u2082",
      substanceName: "Oxygen Gas",
      molarMass: 32,
      molarMassDisplay: "32.0",
      startValue: 2.5,
      startUnit: "mol",
      startDisplay: "2.50",
      targetValue: 80,
      targetUnit: "g",
      targetDisplay: "80.0",
      slotCount: 1,
      tiles: [
        makeMolarMassTile("l3_mm", 32, "32.0", true),
        makeAvogadroTile("l3_avo", false)
      ],
      hint: 'To go from moles to grams, put "1 mol" on the bottom and "32.0 g" on top (2.50 \xD7 32.0 = 80.0 g).'
    },
    {
      id: 4,
      title: "Salt Crystals",
      subtitle: "1-Step: Particles \u2192 Moles",
      substanceFormula: "NaCl",
      substanceName: "Sodium Chloride",
      molarMass: 58.4,
      molarMassDisplay: "58.4",
      startValue: 18066e20,
      startUnit: "particles",
      startDisplay: "1.807 \xD7 10\xB2\u2074",
      targetValue: 3,
      targetUnit: "mol",
      targetDisplay: "3.00",
      slotCount: 1,
      tiles: [
        makeAvogadroTile("l4_avo", false),
        makeMolarMassTile("l4_mm", 58.4, "58.4", false)
      ],
      hint: 'Put "6.022 \xD7 10\xB2\xB3 particles" on the bottom so particles cancel out, leaving moles on top.'
    },
    {
      id: 5,
      title: "Water Synthesis",
      subtitle: "2-Step: Grams \u2192 Moles \u2192 Particles",
      substanceFormula: "H\u2082O",
      substanceName: "Water",
      molarMass: 18,
      molarMassDisplay: "18.0",
      startValue: 54,
      startUnit: "g",
      startDisplay: "54.0",
      targetValue: 18066e20,
      targetUnit: "particles",
      targetDisplay: "1.807 \xD7 10\xB2\u2074",
      slotCount: 2,
      tiles: [
        makeMolarMassTile("l5_mm", 18, "18.0", false),
        makeAvogadroTile("l5_avo", true)
      ],
      hint: "Two-step bridge! Step 1: convert g \u2192 mol (1 mol / 18.0 g). Step 2: convert mol \u2192 particles (6.022 \xD7 10\xB2\xB3 particles / 1 mol)."
    },
    {
      id: 6,
      title: "Iron Core",
      subtitle: "2-Step: Particles \u2192 Moles \u2192 Grams",
      substanceFormula: "Fe",
      substanceName: "Iron",
      molarMass: 55.8,
      molarMassDisplay: "55.8",
      startValue: 12044e20,
      startUnit: "particles",
      startDisplay: "1.204 \xD7 10\xB2\u2074",
      targetValue: 111.6,
      targetUnit: "g",
      targetDisplay: "111.6",
      slotCount: 2,
      tiles: [
        makeAvogadroTile("l6_avo", false),
        makeMolarMassTile("l6_mm", 55.8, "55.8", true)
      ],
      hint: "Step 1: divide by Avogadro\u2019s number (1 mol / 6.022 \xD7 10\xB2\xB3 particles). Step 2: multiply by molar mass (55.8 g / 1 mol)."
    },
    {
      id: 7,
      title: "Carbon Capture",
      subtitle: "2-Step: Grams \u2192 Moles \u2192 Particles",
      substanceFormula: "CO\u2082",
      substanceName: "Carbon Dioxide",
      molarMass: 44,
      molarMassDisplay: "44.0",
      startValue: 110,
      startUnit: "g",
      startDisplay: "110.0",
      targetValue: 15055e20,
      targetUnit: "particles",
      targetDisplay: "1.506 \xD7 10\xB2\u2074",
      slotCount: 2,
      tiles: [
        makeAvogadroTile("l7_avo", true),
        makeMolarMassTile("l7_mm", 44, "44.0", false),
        makeMolarMassTile("l7_mm_extra", 44, "44.0", true)
      ],
      hint: "Cancel grams first (1 mol / 44.0 g \u2192 2.50 mol), then cancel moles (6.022 \xD7 10\xB2\xB3 particles / 1 mol \u2192 1.506 \xD7 10\xB2\u2074 particles)."
    },
    {
      id: 8,
      title: "Saline Reactor",
      subtitle: "2-Step: Particles \u2192 Moles \u2192 Grams",
      substanceFormula: "NaCl",
      substanceName: "Sodium Chloride",
      molarMass: 58.4,
      molarMassDisplay: "58.4",
      startValue: 3011e20,
      startUnit: "particles",
      startDisplay: "3.011 \xD7 10\xB2\xB3",
      targetValue: 29.2,
      targetUnit: "g",
      targetDisplay: "29.2",
      slotCount: 2,
      tiles: [
        makeMolarMassTile("l8_mm", 58.4, "58.4", true),
        makeAvogadroTile("l8_avo", false),
        makeAvogadroTile("l8_avo_extra", true)
      ],
      hint: "3.011 \xD7 10\xB2\xB3 particles is 0.50 mol! Cancel particles first, then multiply by 58.4 g / 1 mol to get 29.2 g."
    }
  ];
  function getLevelById(id) {
    return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
  }

  // src/ui/BridgeTile.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TILE_LOGICAL_W = 248;
  var TILE_LOGICAL_H = 128;
  var BridgeTile = class {
    spec;
    container;
    flipped;
    slotIndex = null;
    trayIndex;
    homeX = 0;
    homeY = 0;
    scene;
    frameSprite;
    innerGroup;
    highlightGfx;
    numBg;
    numValText;
    numUnitBg;
    numUnitText;
    divBar;
    denBg;
    denValText;
    denUnitBg;
    denUnitText;
    slashGfx;
    flipBtn;
    removeBtn;
    isDragging = false;
    dragMoved = false;
    dragStartX = 0;
    dragStartY = 0;
    callbacks;
    constructor(scene, spec, trayIndex, callbacks) {
      this.scene = scene;
      this.spec = spec;
      this.trayIndex = trayIndex;
      this.flipped = Boolean(spec.startFlipped);
      this.callbacks = callbacks;
      this.container = scene.add.container(0, 0);
      this.container.setSize(TILE_LOGICAL_W, TILE_LOGICAL_H);
      this.container.setDepth(20);
      this.highlightGfx = scene.add.graphics();
      this.container.add(this.highlightGfx);
      this.frameSprite = scene.add.image(0, 0, "bridge_tile");
      this.frameSprite.setOrigin(0.5, 177.5 / 256);
      const frameScale = TILE_LOGICAL_W / 288;
      this.frameSprite.setScale(frameScale);
      this.container.add(this.frameSprite);
      this.innerGroup = scene.add.container(-10, 4);
      this.container.add(this.innerGroup);
      this.numBg = scene.add.graphics();
      this.numValText = scene.add.text(0, -24, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5);
      this.numUnitBg = scene.add.graphics();
      this.numUnitText = scene.add.text(0, -24, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.divBar = scene.add.rectangle(0, 0, 174, 3, 3718648, 0.92).setOrigin(0.5);
      this.denBg = scene.add.graphics();
      this.denValText = scene.add.text(0, 24, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5);
      this.denUnitBg = scene.add.graphics();
      this.denUnitText = scene.add.text(0, 24, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.slashGfx = scene.add.graphics();
      this.innerGroup.add([
        this.numBg,
        this.numValText,
        this.numUnitBg,
        this.numUnitText,
        this.divBar,
        this.denBg,
        this.denValText,
        this.denUnitBg,
        this.denUnitText,
        this.slashGfx
      ]);
      this.flipBtn = this.createIconButton(92, 8, 30, 34, "\u21C5", 947344, 6809849, () => {
        this.callbacks.onFlip(this);
      });
      this.container.add(this.flipBtn);
      this.removeBtn = this.createIconButton(106, -42, 24, 24, "\xD7", 10033947, 16557477, () => {
        this.callbacks.onRemove(this);
      });
      this.removeBtn.setVisible(false);
      this.container.add(this.removeBtn);
      this.refreshVisuals();
      this.setupInteraction();
    }
    createIconButton(x, y, w, h, label, fillColor, strokeColor, onPress) {
      const c = this.scene.add.container(x, y);
      const bg = this.scene.add.graphics();
      bg.fillStyle(fillColor, 0.96);
      bg.lineStyle(2, strokeColor, 0.95);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      const txt = this.scene.add.text(0, -1, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: label === "\xD7" ? "18px" : "19px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(Math.max(48, w + 18), Math.max(48, h + 18));
      c.setInteractive({ useHandCursor: true });
      c.on("pointerdown", (pointer, _lx, _ly, event) => {
        event.stopPropagation();
        void pointer;
        onPress();
      });
      return c;
    }
    setupInteraction() {
      this.container.setInteractive({ useHandCursor: true, draggable: true });
      this.container.on("pointerover", () => {
        this.setHighlight("hover");
      });
      this.container.on("pointerout", () => {
        if (!this.isDragging) {
          this.setHighlight("none");
        }
      });
      this.container.on("dragstart", (pointer) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.container.setDepth(50);
        this.callbacks.onDragStart(this);
      });
      this.container.on("drag", (pointer, dragX, dragY) => {
        const dist = import_phaser2.default.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
        if (dist > 10) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          this.container.setPosition(dragX, dragY);
          this.callbacks.onDragMove(this, dragX, dragY);
        }
      });
      this.container.on("dragend", (pointer) => {
        this.isDragging = false;
        this.container.setDepth(this.slotIndex !== null ? 15 : 20);
        if (!this.dragMoved) {
          this.callbacks.onClick(this);
        } else {
          this.callbacks.onDragEnd(this, this.container.x, this.container.y);
        }
        void pointer;
      });
    }
    getTerms() {
      return getEffectiveTerms(this.spec, this.flipped);
    }
    flipAnimated() {
      this.flipped = !this.flipped;
      this.scene.tweens.killTweensOf(this.innerGroup);
      this.scene.tweens.add({
        targets: this.innerGroup,
        scaleY: 0.08,
        duration: 85,
        ease: "Quad.easeIn",
        onComplete: () => {
          this.refreshVisuals();
          this.scene.tweens.add({
            targets: this.innerGroup,
            scaleY: 1,
            duration: 105,
            ease: "Back.easeOut"
          });
        }
      });
    }
    refreshVisuals() {
      const { num, den } = this.getTerms();
      this.renderRow(num, -24, this.numBg, this.numValText, this.numUnitBg, this.numUnitText);
      this.renderRow(den, 24, this.denBg, this.denValText, this.denUnitBg, this.denUnitText);
      this.removeBtn.setVisible(this.slotIndex !== null);
    }
    renderRow(term, y, rowBg, valText, unitBg, unitText) {
      rowBg.clear();
      unitBg.clear();
      const style = UNIT_COLORS[term.unit];
      const isLong = term.displayValue.length > 6;
      valText.setFontSize(isLong ? "14px" : "18px");
      valText.setText(term.displayValue);
      const unitLabel = term.unit === "particles" ? "part." : term.unit;
      unitText.setText(unitLabel);
      unitText.setColor(style.text);
      const valW = valText.width;
      const pillW = Math.max(38, unitText.width + 16);
      const pillH = 24;
      const gap = 8;
      const totalW = valW + gap + pillW;
      const leftX = -totalW / 2;
      valText.setPosition(leftX + valW / 2, y);
      const pillCx = leftX + valW + gap + pillW / 2;
      unitBg.fillStyle(style.fill, 1);
      unitBg.lineStyle(1.5, style.border, 0.95);
      unitBg.fillRoundedRect(pillCx - pillW / 2, y - pillH / 2, pillW, pillH, 7);
      unitBg.strokeRoundedRect(pillCx - pillW / 2, y - pillH / 2, pillW, pillH, 7);
      unitText.setPosition(pillCx, y);
    }
    setHighlight(mode) {
      this.highlightGfx.clear();
      if (mode === "none") return;
      const colors = {
        hover: 3718648,
        selected: 2282478,
        match: 3462041,
        error: 16007006
      };
      const col = colors[mode] ?? 3718648;
      this.highlightGfx.lineStyle(mode === "hover" ? 3 : 4, col, 0.95);
      this.highlightGfx.strokeRoundedRect(
        -TILE_LOGICAL_W / 2 - 4,
        -TILE_LOGICAL_H / 2 - 2,
        TILE_LOGICAL_W + 8,
        TILE_LOGICAL_H + 4,
        12
      );
    }
    showCancelSlash(unit) {
      void unit;
      this.slashGfx.clear();
      this.slashGfx.lineStyle(4, 4906624, 1);
      const px = this.denUnitText.x;
      const py = this.denUnitText.y;
      const halfW = Math.max(22, this.denUnitText.width / 2 + 8);
      this.slashGfx.beginPath();
      this.slashGfx.moveTo(px - halfW, py + 12);
      this.slashGfx.lineTo(px + halfW, py - 12);
      this.slashGfx.strokePath();
      this.setHighlight("match");
    }
    clearCancelSlash() {
      this.slashGfx.clear();
      this.setHighlight("none");
    }
    setPlacedState(slotIndex) {
      this.slotIndex = slotIndex;
      this.removeBtn.setVisible(slotIndex !== null);
      this.container.setDepth(slotIndex !== null ? 15 : 20);
    }
    destroy() {
      this.container.destroy();
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser3.default.Scene {
    currentLevel;
    phase = "building";
    // Background & stage objects
    bgImage;
    bgDim;
    stageRailsGfx;
    depotSprite;
    reactorSprite;
    robotSprite;
    // In-world badges for Depot, Reactor, and Railcar cargo
    depotBadge;
    reactorBadge;
    cargoBadge;
    cargoBg;
    cargoText;
    // Slots & Tiles
    slots = [];
    multDots = [];
    tiles = [];
    selectedTile = null;
    // HUD
    topBarBg;
    levelPillBtn;
    levelPillText;
    substancePill;
    substanceText;
    scoreText;
    hintBtn;
    resetBtn;
    muteBtn;
    muteBtnText;
    // Bottom dock
    dockBg;
    dockHintText;
    launchBtn;
    launchBtnBg;
    launchBtnText;
    // Toast / feedback banner
    toastContainer;
    toastBg;
    toastText;
    toastTimer;
    // Overlays (Hint drawer, Level selector, Victory modal)
    hintOverlay = null;
    levelOverlay = null;
    victoryOverlay = null;
    // Layout metrics
    railY = 360;
    depotStartX = 160;
    reactorStopX = 1100;
    tileScale = 1;
    trayY = 600;
    runningValue = 0;
    runningUnit = "g";
    unsubAutoSave = null;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      const reqId = data?.levelId ?? appState.save.currentLevelId ?? 1;
      this.currentLevel = getLevelById(reqId);
      this.phase = "building";
      this.slots = [];
      this.multDots = [];
      this.tiles = [];
      this.selectedTile = null;
      this.hintOverlay = null;
      this.levelOverlay = null;
      this.victoryOverlay = null;
      appState.runtime.screen = "playing";
      appState.runtime.levelId = this.currentLevel.id;
      appState.runtime.phase = "building";
    }
    create() {
      this.bgImage = this.add.image(0, 0, "lab_bg").setOrigin(0.5).setDepth(0);
      this.bgDim = this.add.rectangle(0, 0, 100, 100, 462877, 0.32).setOrigin(0.5).setDepth(1);
      this.stageRailsGfx = this.add.graphics().setDepth(4);
      this.depotSprite = this.add.image(0, 0, "supply_depot").setOrigin(0.5, 1).setDepth(6);
      this.reactorSprite = this.add.sprite(0, 0, "reactor_states", 0).setOrigin(0.5, 1).setDepth(6);
      this.robotSprite = this.add.sprite(0, 0, "robot_railcar_ride", 0).setOrigin(0.5, 1).setDepth(25);
      this.depotBadge = this.add.container(0, 0).setDepth(28);
      this.reactorBadge = this.add.container(0, 0).setDepth(28);
      this.cargoBadge = this.add.container(0, 0).setDepth(32);
      this.cargoBg = this.add.graphics();
      this.cargoText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.cargoBadge.add([this.cargoBg, this.cargoText]);
      this.createTopHud();
      this.createBottomDock();
      this.createToastBanner();
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.victoryOverlay) {
          this.goNextLevel();
          return;
        }
        if (this.phase === "building" && !this.levelOverlay) {
          this.launchRailcar();
        }
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.phase !== "building") return;
        if (this.selectedTile) {
          this.handleTileFlip(this.selectedTile);
        } else {
          const lastPlaced = [...this.slots].reverse().find((s) => s.tile !== null)?.tile;
          if (lastPlaced) this.handleTileFlip(lastPlaced);
        }
      });
      this.input.on("pointerdown", () => {
        audioManager.unlockAndStartBgm();
      });
      this.unsubAutoSave = registerAutoSave(() => appState.save);
      this.buildLevel();
      const onResize = (size) => {
        this.layoutScene(size.width, size.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
        this.clearLevelObjects();
      });
    }
    createTopHud() {
      this.topBarBg = this.add.graphics().setDepth(35);
      this.levelPillBtn = this.makeHudButton(0, 0, 232, 38, "LVL 1/8 \xB7 Water Supply", 993602, 3718648, () => {
        audioManager.playSfx("sfx_click", 0.5);
        this.toggleLevelOverlay();
      });
      this.levelPillBtn.setDepth(36);
      this.levelPillText = this.levelPillBtn.getAt(1);
      this.substancePill = this.add.container(0, 0).setDepth(36);
      const subBg = this.add.graphics();
      this.substanceText = this.add.text(0, 0, "H\u2082O \xB7 18.0 g/mol", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fde68a"
      }).setOrigin(0.5);
      this.substancePill.add([subBg, this.substanceText]);
      this.scoreText = this.add.text(0, 0, "SCORE: 0", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#6ee7b7"
      }).setOrigin(1, 0.5).setDepth(36);
      this.hintBtn = this.makeHudButton(0, 0, 74, 36, "HINT", 1976635, 3718648, () => {
        audioManager.playSfx("sfx_click", 0.5);
        this.toggleHintOverlay();
      }).setDepth(36);
      this.resetBtn = this.makeHudButton(0, 0, 78, 36, "RESET", 1976635, 16096779, () => {
        audioManager.playSfx("sfx_click", 0.5);
        this.loadLevel(this.currentLevel.id);
      }).setDepth(36);
      const muteLabel = audioManager.isMuted() ? "MUTE" : "SFX";
      this.muteBtn = this.makeHudButton(0, 0, 68, 36, muteLabel, 1976635, 9741240, () => {
        const muted = audioManager.toggleMute();
        appState.save.muted = muted;
        persistSaveData(appState.save);
        this.muteBtnText.setText(muted ? "MUTE" : "SFX");
        if (!muted) audioManager.playSfx("sfx_click", 0.5);
      }).setDepth(36);
      this.muteBtnText = this.muteBtn.getAt(1);
    }
    createBottomDock() {
      this.dockBg = this.add.graphics().setDepth(12);
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.dockHintText = this.add.text(
        0,
        0,
        isCoarse ? "Tap a tile to snap into bridge \xB7 Tap placed tile to FLIP \u21C5" : "Click or drag tile into bridge slot \xB7 Click placed tile or press R to FLIP \u21C5",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          color: "#94a3b8"
        }
      ).setOrigin(0.5).setDepth(14);
      this.launchBtn = this.add.container(0, 0).setDepth(30);
      this.launchBtnBg = this.add.graphics();
      this.launchBtnText = this.add.text(0, 0, "LAUNCH RAILCAR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#042f2e"
      }).setOrigin(0.5);
      this.drawLaunchButton(false, true);
      this.launchBtn.add([this.launchBtnBg, this.launchBtnText]);
      this.launchBtn.setSize(206, 56);
      this.launchBtn.setInteractive({ useHandCursor: true });
      this.launchBtn.on("pointerover", () => {
        if (this.phase === "building") this.drawLaunchButton(true, true);
      });
      this.launchBtn.on("pointerout", () => {
        this.drawLaunchButton(false, this.phase === "building");
      });
      this.launchBtn.on("pointerdown", () => {
        this.launchRailcar();
      });
    }
    drawLaunchButton(hover, enabled) {
      this.launchBtnBg.clear();
      const fill = !enabled ? 3359061 : hover ? 3462041 : 1096065;
      const stroke = !enabled ? 6583435 : hover ? 13761253 : 7268279;
      this.launchBtnBg.fillStyle(fill, 1);
      this.launchBtnBg.lineStyle(3, stroke, 1);
      this.launchBtnBg.fillRoundedRect(-103, -28, 206, 56, 12);
      this.launchBtnBg.strokeRoundedRect(-103, -28, 206, 56, 12);
      if (this.launchBtnText && this.launchBtnText.active) {
        this.launchBtnText.setColor(enabled ? "#042f2e" : "#94a3b8");
      }
    }
    createToastBanner() {
      this.toastContainer = this.add.container(0, 0).setDepth(60).setVisible(false);
      this.toastBg = this.add.graphics();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff",
        align: "center"
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastBg, this.toastText]);
    }
    showToast(message, kind, durationMs = 2400) {
      if (this.toastTimer) {
        this.toastTimer.remove(false);
      }
      this.toastText.setText(message);
      const padX = 24;
      const w = Math.max(260, this.toastText.width + padX * 2);
      const h = 42;
      const colors = {
        info: { fill: 993602, stroke: 3718648 },
        error: { fill: 4524554, stroke: 16007006 },
        success: { fill: 413243, stroke: 3462041 }
      }[kind];
      this.toastBg.clear();
      this.toastBg.fillStyle(colors.fill, 0.96);
      this.toastBg.lineStyle(2.5, colors.stroke, 1);
      this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.toastContainer.setVisible(true).setAlpha(1).setScale(0.92);
      this.tweens.killTweensOf(this.toastContainer);
      this.tweens.add({
        targets: this.toastContainer,
        scale: 1,
        duration: 140,
        ease: "Back.easeOut"
      });
      this.toastTimer = this.time.delayedCall(durationMs, () => {
        this.tweens.add({
          targets: this.toastContainer,
          alpha: 0,
          duration: 240,
          onComplete: () => this.toastContainer.setVisible(false)
        });
      });
    }
    hideToast() {
      if (this.toastTimer) {
        this.toastTimer.remove(false);
        this.toastTimer = void 0;
      }
      this.tweens.killTweensOf(this.toastContainer);
      this.toastContainer.setVisible(false);
    }
    makeHudButton(x, y, w, h, label, fill, stroke, onClick) {
      const c = this.add.container(x, y);
      const bg = this.add.graphics();
      const draw = (hover) => {
        bg.clear();
        bg.fillStyle(hover ? import_phaser3.default.Display.Color.IntegerToColor(fill).lighten(18).color : fill, 0.95);
        bg.lineStyle(2, stroke, hover ? 1 : 0.8);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f1f5f9"
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => draw(true));
      c.on("pointerout", () => draw(false));
      c.on("pointerdown", () => onClick());
      return c;
    }
    loadLevel(levelId) {
      this.tweens.killAll();
      this.hideToast();
      this.closeAllOverlays();
      this.currentLevel = getLevelById(levelId);
      appState.runtime.levelId = this.currentLevel.id;
      this.phase = "building";
      appState.runtime.phase = "building";
      this.clearLevelObjects();
      this.buildLevel();
    }
    clearLevelObjects() {
      for (const s of this.slots) {
        s.gfx.destroy();
        s.label.destroy();
      }
      this.slots = [];
      for (const d of this.multDots) d.destroy();
      this.multDots = [];
      for (const t of this.tiles) t.destroy();
      this.tiles = [];
      this.selectedTile = null;
    }
    buildLevel() {
      const lvl = this.currentLevel;
      this.levelPillText.setText(`LVL ${lvl.id}/${LEVELS.length} \xB7 ${lvl.title}`);
      this.substanceText.setText(`${lvl.substanceFormula} (${lvl.substanceName}) \xB7 ${lvl.molarMassDisplay} g/mol`);
      const subBg = this.substancePill.getAt(0);
      const subW = Math.max(220, this.substanceText.width + 32);
      subBg.clear();
      subBg.fillStyle(1451062, 0.94);
      subBg.lineStyle(2, 16096779, 0.85);
      subBg.fillRoundedRect(-subW / 2, -19, subW, 38, 10);
      subBg.strokeRoundedRect(-subW / 2, -19, subW, 38, 10);
      this.scoreText.setText(`SCORE: ${appState.runtime.score}`);
      this.reactorSprite.setFrame(0);
      this.drawLaunchButton(false, true);
      this.buildStationBadge(
        this.depotBadge,
        "SUPPLY DEPOT",
        `${lvl.startDisplay} ${lvl.startUnit} ${lvl.substanceFormula}`,
        lvl.startUnit
      );
      this.buildStationBadge(
        this.reactorBadge,
        "TARGET REACTOR",
        `${lvl.targetDisplay} ${lvl.targetUnit} ${lvl.substanceFormula}`,
        lvl.targetUnit
      );
      for (let i = 0; i < lvl.slotCount; i++) {
        const gfx = this.add.graphics().setDepth(8);
        const label = this.add.text(0, 0, `STEP ${i + 1}
DROP RATIO TILE`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#67e8f9",
          align: "center"
        }).setOrigin(0.5).setDepth(9);
        this.slots.push({ index: i, x: 0, y: 0, w: TILE_LOGICAL_W, h: TILE_LOGICAL_H, gfx, label, tile: null });
        if (i > 0) {
          const dot = this.add.text(0, 0, "\xD7", {
            fontFamily: "ChakraPetch, sans-serif",
            fontSize: "28px",
            fontStyle: "bold",
            color: "#38bdf8"
          }).setOrigin(0.5).setDepth(10);
          this.multDots.push(dot);
        }
      }
      lvl.tiles.forEach((spec, idx) => {
        const tile = new BridgeTile(this, spec, idx, {
          onClick: (t) => this.handleTileClick(t),
          onFlip: (t) => this.handleTileFlip(t),
          onRemove: (t) => this.returnTileToTray(t),
          onDragStart: (t) => this.handleTileDragStart(t),
          onDragMove: (t, x, y) => this.handleTileDragMove(t, x, y),
          onDragEnd: (t, x, y) => this.handleTileDragEnd(t, x, y)
        });
        this.tiles.push(tile);
      });
      this.runningValue = lvl.startValue;
      this.runningUnit = lvl.startUnit;
      this.updateCargoBadge(this.runningValue, this.runningUnit);
      this.robotSprite.stop();
      this.robotSprite.setFrame(0);
      this.layoutScene(this.scale.width, this.scale.height);
    }
    buildStationBadge(container, heading, qtyText, unit) {
      container.removeAll(true);
      const style = UNIT_COLORS[unit];
      const hText = this.add.text(0, -14, heading, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#94a3b8",
        letterSpacing: 1
      }).setOrigin(0.5);
      const qText = this.add.text(0, 8, qtyText, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: style.text
      }).setOrigin(0.5);
      const w = Math.max(152, qText.width + 28);
      const h = 50;
      const bg = this.add.graphics();
      bg.fillStyle(726566, 0.94);
      bg.lineStyle(2.5, style.fill, 0.95);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.fillStyle(style.fill, 1);
      bg.fillRoundedRect(-w / 2 + 12, -h / 2, w - 24, 4, 2);
      container.add([bg, hText, qText]);
    }
    updateCargoBadge(value, unit) {
      const style = UNIT_COLORS[unit];
      const label = formatQuantity(value, unit);
      this.cargoText.setText(label);
      const w = Math.max(88, this.cargoText.width + 20);
      const h = 28;
      this.cargoBg.clear();
      this.cargoBg.fillStyle(style.fill, 0.96);
      this.cargoBg.lineStyle(2, style.border, 1);
      this.cargoBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.cargoBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      appState.runtime.player.currentValue = value;
      appState.runtime.player.currentUnit = unit;
    }
    layoutScene(w, h) {
      const cx = w / 2;
      const cy = h / 2;
      const isShort = h < 450;
      const isNarrow = w < 900;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(cx, cy).setScale(bgScale);
      this.bgDim.setPosition(cx, cy).setSize(w, h);
      const topH = isShort ? 48 : 56;
      const topY = topH / 2 + 4;
      this.topBarBg.clear();
      this.topBarBg.fillStyle(528670, 0.88);
      this.topBarBg.fillRect(0, 0, w, topH + 6);
      this.topBarBg.lineStyle(1.5, 1981023, 0.9);
      this.topBarBg.lineBetween(0, topH + 6, w, topH + 6);
      const safeLeft = isShort ? 54 : 18;
      const hudScale = isShort ? 0.82 : isNarrow ? 0.88 : 1;
      this.levelPillBtn.setScale(hudScale).setPosition(safeLeft + 116 * hudScale, topY);
      this.substancePill.setScale(hudScale).setPosition(cx, topY);
      const rightEdge = w - 16;
      this.muteBtn.setScale(hudScale).setPosition(rightEdge - 34 * hudScale, topY);
      this.resetBtn.setScale(hudScale).setPosition(this.muteBtn.x - 80 * hudScale, topY);
      this.hintBtn.setScale(hudScale).setPosition(this.resetBtn.x - 82 * hudScale, topY);
      const showScore = w >= 920;
      this.scoreText.setVisible(showScore).setScale(hudScale).setPosition(this.hintBtn.x - 50 * hudScale, topY);
      this.toastContainer.setPosition(cx, topH + 34).setScale(hudScale);
      const dockH = isShort ? 124 : 164;
      const dockTop = h - dockH;
      this.dockBg.clear();
      this.dockBg.fillStyle(528670, 0.92);
      this.dockBg.fillRect(0, dockTop, w, dockH);
      this.dockBg.lineStyle(2, 1981023, 0.95);
      this.dockBg.lineBetween(0, dockTop, w, dockTop);
      this.dockHintText.setPosition(cx, dockTop + (isShort ? 14 : 18)).setScale(isShort ? 0.85 : 1);
      const stageTop = topH + 12;
      const stageH = dockTop - stageTop;
      this.railY = stageTop + stageH * (isShort ? 0.52 : 0.62);
      const propScale = Math.min(0.42, Math.max(0.24, Math.min(w, stageH * 2.2) / 1100 * 0.44));
      const depotX = Math.max(w * 0.125, 92 * (propScale / 0.34));
      const reactorX = Math.min(w * 0.875, w - 92 * (propScale / 0.34));
      this.depotSprite.setPosition(depotX, this.railY + 68 * propScale).setScale(propScale);
      this.reactorSprite.setPosition(reactorX, this.railY + 42 * propScale).setScale(propScale);
      const badgeScale = Math.min(1, Math.max(0.72, w / 1120));
      const badgeY = Math.max(stageTop + 32, this.railY - 230 * propScale);
      this.depotBadge.setPosition(Math.max(depotX, 94 * badgeScale + 12), badgeY).setScale(badgeScale);
      this.reactorBadge.setPosition(Math.min(reactorX, w - 94 * badgeScale - 12), badgeY).setScale(badgeScale);
      const gapLeft = depotX + 112 * propScale;
      const gapRight = reactorX - 108 * propScale;
      const gapW = Math.max(220, gapRight - gapLeft);
      const slotCount = this.slots.length;
      const multSpace = slotCount > 1 ? 44 : 0;
      const maxSlotW = (gapW - multSpace * (slotCount - 1) - 24) / slotCount;
      const maxSlotH = Math.min(stageH * 0.42, isShort ? 82 : 128);
      this.tileScale = Math.min(1, maxSlotW / TILE_LOGICAL_W, maxSlotH / TILE_LOGICAL_H);
      const slotW = TILE_LOGICAL_W * this.tileScale;
      const slotH = TILE_LOGICAL_H * this.tileScale;
      const totalSlotsW = slotCount * slotW + (slotCount - 1) * multSpace;
      const startSlotX = cx - totalSlotsW / 2 + slotW / 2;
      const slotCenterY = this.railY + slotH * 0.46;
      this.stageRailsGfx.clear();
      this.stageRailsGfx.fillStyle(1976635, 0.95);
      this.stageRailsGfx.fillRect(depotX + 40 * propScale, this.railY - 4, startSlotX - slotW / 2 - (depotX + 40 * propScale), 12);
      this.stageRailsGfx.fillRect(startSlotX + totalSlotsW - slotW / 2, this.railY - 4, reactorX - 30 * propScale - (startSlotX + totalSlotsW - slotW / 2), 12);
      this.stageRailsGfx.fillStyle(2282478, 0.9);
      this.stageRailsGfx.fillRect(depotX + 40 * propScale, this.railY - 2, startSlotX - slotW / 2 - (depotX + 40 * propScale), 3);
      this.stageRailsGfx.fillRect(startSlotX + totalSlotsW - slotW / 2, this.railY - 2, reactorX - 30 * propScale - (startSlotX + totalSlotsW - slotW / 2), 3);
      this.slots.forEach((slot, i) => {
        slot.x = startSlotX + i * (slotW + multSpace);
        slot.y = slotCenterY;
        slot.w = slotW;
        slot.h = slotH;
        this.drawSlotOutline(slot, false);
        slot.label.setPosition(slot.x, slot.y).setScale(Math.max(0.75, this.tileScale));
        slot.label.setVisible(slot.tile === null);
        if (slot.tile) {
          slot.tile.container.setPosition(slot.x, slot.y).setScale(this.tileScale);
        }
        if (i > 0 && this.multDots[i - 1]) {
          this.multDots[i - 1].setPosition(slot.x - slotW / 2 - multSpace / 2, slot.y).setScale(this.tileScale);
        }
      });
      this.depotStartX = depotX + 86 * propScale;
      this.reactorStopX = reactorX - 78 * propScale;
      const robotScale = propScale * 0.66;
      this.robotSprite.setScale(robotScale);
      if (this.phase === "building") {
        this.robotSprite.setPosition(this.depotStartX, this.railY - 2);
        appState.runtime.player.x = this.robotSprite.x;
        appState.runtime.player.y = this.robotSprite.y;
      } else {
        this.robotSprite.y = this.railY - 2;
      }
      this.cargoBadge.setPosition(this.robotSprite.x, this.robotSprite.y - 160 * robotScale - 16).setScale(badgeScale).setVisible(this.phase === "running" || this.phase === "derailed");
      const launchScale = isShort ? 0.8 : isNarrow ? 0.88 : 1;
      const launchW = 206 * launchScale;
      const launchX = w - launchW / 2 - 20;
      const dockCenterY = dockTop + dockH * 0.57;
      this.launchBtn.setPosition(launchX, dockCenterY).setScale(launchScale);
      const trayAreaLeft = 20;
      const trayAreaRight = launchX - launchW / 2 - 20;
      const trayAreaW = Math.max(240, trayAreaRight - trayAreaLeft);
      const tileCount = Math.max(1, this.tiles.length);
      const trayScale = Math.min(
        this.tileScale,
        (dockH - (isShort ? 34 : 46)) / TILE_LOGICAL_H,
        (trayAreaW - (tileCount - 1) * 14) / (tileCount * TILE_LOGICAL_W)
      );
      const trayStep = TILE_LOGICAL_W * trayScale + 14;
      const totalTrayW = tileCount * TILE_LOGICAL_W * trayScale + (tileCount - 1) * 14;
      const trayStartX = trayAreaLeft + (trayAreaW - totalTrayW) / 2 + TILE_LOGICAL_W * trayScale / 2;
      this.trayY = dockCenterY;
      this.tiles.forEach((tile, idx) => {
        tile.homeX = trayStartX + idx * trayStep;
        tile.homeY = this.trayY;
        if (tile.slotIndex === null) {
          tile.container.setPosition(tile.homeX, tile.homeY).setScale(trayScale);
        }
      });
      if (this.hintOverlay) this.hintOverlay.setPosition(cx, cy).setScale(Math.min(1, w / 680, h / 420));
      if (this.levelOverlay) this.levelOverlay.setPosition(cx, cy).setScale(Math.min(1, w / 760, h / 480));
      if (this.victoryOverlay) this.victoryOverlay.setPosition(cx, cy).setScale(Math.min(1, w / 680, h / 420));
    }
    drawSlotOutline(slot, activeHover) {
      slot.gfx.clear();
      const x = slot.x - slot.w / 2;
      const y = slot.y - slot.h / 2;
      slot.gfx.fillStyle(activeHover ? 947344 : 726822, activeHover ? 0.45 : 0.72);
      slot.gfx.fillRoundedRect(x, y, slot.w, slot.h, 12);
      slot.gfx.lineStyle(activeHover ? 3 : 2, activeHover ? 6809849 : 3718648, activeHover ? 1 : 0.65);
      slot.gfx.strokeRoundedRect(x, y, slot.w, slot.h, 12);
    }
    // --- TILE INTERACTION ---
    handleTileClick(tile) {
      if (this.phase !== "building") return;
      audioManager.unlockAndStartBgm();
      if (tile.slotIndex !== null) {
        this.handleTileFlip(tile);
        return;
      }
      const emptySlot = this.slots.find((s) => s.tile === null);
      if (emptySlot) {
        this.snapTileToSlot(tile, emptySlot);
      } else {
        this.showToast("All bridge slots full \u2014 tap \xD7 on a tile to swap!", "info", 1800);
        audioManager.playSfx("sfx_click", 0.4);
      }
    }
    handleTileFlip(tile) {
      if (this.phase !== "building") return;
      audioManager.unlockAndStartBgm();
      audioManager.playSfx("sfx_flip", 0.65);
      this.selectedTile = tile;
      tile.flipAnimated();
    }
    handleTileDragStart(tile) {
      if (this.phase !== "building") return;
      audioManager.unlockAndStartBgm();
      this.selectedTile = tile;
    }
    handleTileDragMove(_tile, x, y) {
      if (this.phase !== "building") return;
      for (const slot of this.slots) {
        const over = Math.abs(x - slot.x) < slot.w * 0.6 && Math.abs(y - slot.y) < slot.h * 0.75;
        this.drawSlotOutline(slot, over);
      }
    }
    handleTileDragEnd(tile, x, y) {
      for (const slot of this.slots) {
        this.drawSlotOutline(slot, false);
      }
      if (this.phase !== "building") {
        this.returnTileToCurrentAnchor(tile);
        return;
      }
      let bestSlot = null;
      let bestDist = Infinity;
      for (const slot of this.slots) {
        const dx = Math.abs(x - slot.x);
        const dy = Math.abs(y - slot.y);
        if (dx < slot.w * 0.65 && dy < slot.h * 0.85) {
          const d = dx + dy;
          if (d < bestDist) {
            bestDist = d;
            bestSlot = slot;
          }
        }
      }
      if (bestSlot) {
        if (tile.slotIndex !== null && tile.slotIndex !== bestSlot.index) {
          const oldSlot = this.slots[tile.slotIndex];
          if (bestSlot.tile) {
            const other = bestSlot.tile;
            oldSlot.tile = other;
            other.setPlacedState(oldSlot.index);
            this.animateTileTo(other, oldSlot.x, oldSlot.y, this.tileScale);
          } else {
            oldSlot.tile = null;
            oldSlot.label.setVisible(true);
          }
        } else if (bestSlot.tile && bestSlot.tile !== tile) {
          this.returnTileToTray(bestSlot.tile, true);
        }
        this.snapTileToSlot(tile, bestSlot);
      } else if (tile.slotIndex !== null && y > this.railY + this.slots[0].h * 0.9) {
        this.returnTileToTray(tile);
      } else {
        this.returnTileToCurrentAnchor(tile);
      }
    }
    snapTileToSlot(tile, slot) {
      slot.tile = tile;
      slot.label.setVisible(false);
      tile.setPlacedState(slot.index);
      this.selectedTile = tile;
      audioManager.playSfx("sfx_snap", 0.7);
      this.animateTileTo(tile, slot.x, slot.y, this.tileScale, true);
    }
    returnTileToTray(tile, silent = false) {
      if (this.phase !== "building" && !silent) return;
      if (tile.slotIndex !== null) {
        const slot = this.slots[tile.slotIndex];
        if (slot && slot.tile === tile) {
          slot.tile = null;
          slot.label.setVisible(true);
        }
      }
      tile.setPlacedState(null);
      tile.clearCancelSlash();
      if (!silent) audioManager.playSfx("sfx_click", 0.45);
      const trayScale = this.computeTrayScale();
      this.animateTileTo(tile, tile.homeX, tile.homeY, trayScale);
    }
    returnTileToCurrentAnchor(tile) {
      if (tile.slotIndex !== null) {
        const slot = this.slots[tile.slotIndex];
        this.animateTileTo(tile, slot.x, slot.y, this.tileScale);
      } else {
        this.animateTileTo(tile, tile.homeX, tile.homeY, this.computeTrayScale());
      }
    }
    computeTrayScale() {
      const w = this.scale.width;
      const h = this.scale.height;
      const isShort = h < 450;
      const isNarrow = w < 900;
      const dockH = isShort ? 124 : 164;
      const launchScale = isShort ? 0.8 : isNarrow ? 0.88 : 1;
      const launchW = 206 * launchScale;
      const trayAreaW = Math.max(240, w - launchW - 60);
      const tileCount = Math.max(1, this.tiles.length);
      return Math.min(
        this.tileScale,
        (dockH - (isShort ? 34 : 46)) / TILE_LOGICAL_H,
        (trayAreaW - (tileCount - 1) * 14) / (tileCount * TILE_LOGICAL_W)
      );
    }
    animateTileTo(tile, x, y, scale, bounce = false) {
      this.tweens.killTweensOf(tile.container);
      this.tweens.add({
        targets: tile.container,
        x,
        y,
        scaleX: scale,
        scaleY: scale,
        duration: bounce ? 190 : 160,
        ease: bounce ? "Back.easeOut" : "Quad.easeOut"
      });
    }
    // --- PROGRAMMATIC HELPERS FOR WINDOW.GAME ---
    placeTrayTileByIndex(tileIndex, slotIndex) {
      if (this.phase !== "building") return false;
      const tile = this.tiles[tileIndex];
      if (!tile) return false;
      const slot = slotIndex !== void 0 ? this.slots[slotIndex] : this.slots.find((s) => s.tile === null);
      if (!slot) return false;
      if (slot.tile && slot.tile !== tile) {
        this.returnTileToTray(slot.tile, true);
      }
      this.snapTileToSlot(tile, slot);
      return true;
    }
    flipSlotTile(slotIndex) {
      if (this.phase !== "building") return false;
      const slot = this.slots[slotIndex];
      if (!slot || !slot.tile) return false;
      this.handleTileFlip(slot.tile);
      return true;
    }
    // --- RAILCAR LAUNCH & DIMENSIONAL ANALYSIS SIMULATION ---
    launchRailcar() {
      if (this.phase !== "building") return false;
      audioManager.unlockAndStartBgm();
      this.closeAllOverlays();
      const emptySlot = this.slots.find((s) => s.tile === null);
      if (emptySlot) {
        audioManager.playSfx("sfx_click", 0.5);
        this.showToast(`Fill Step ${emptySlot.index + 1} before launching the railcar!`, "info", 2e3);
        this.drawSlotOutline(emptySlot, true);
        this.time.delayedCall(450, () => this.drawSlotOutline(emptySlot, false));
        return false;
      }
      this.phase = "running";
      appState.runtime.phase = "running";
      this.drawLaunchButton(false, false);
      this.runningValue = this.currentLevel.startValue;
      this.runningUnit = this.currentLevel.startUnit;
      this.updateCargoBadge(this.runningValue, this.runningUnit);
      for (const s of this.slots) {
        s.tile?.clearCancelSlash();
      }
      audioManager.playSfx("sfx_launch", 0.7);
      this.robotSprite.play("robot_ride");
      this.advanceToSlot(0);
      return true;
    }
    advanceToSlot(slotIdx) {
      if (slotIdx >= this.slots.length) {
        this.driveToReactor();
        return;
      }
      const slot = this.slots[slotIdx];
      const targetX = slot.x;
      this.tweens.add({
        targets: this.robotSprite,
        x: targetX,
        duration: 620,
        ease: "Sine.easeInOut",
        onUpdate: () => {
          this.syncCargoToRobot();
        },
        onComplete: () => {
          this.evaluateSlot(slotIdx);
        }
      });
    }
    evaluateSlot(slotIdx) {
      const slot = this.slots[slotIdx];
      const tile = slot.tile;
      if (!tile) {
        this.triggerDerailment(slotIdx, "Bridge gap ahead!");
        return;
      }
      const { num, den } = tile.getTerms();
      if (this.runningUnit === den.unit) {
        const canceledUnit = this.runningUnit;
        const nextValue = this.runningValue * num.value / den.value;
        const nextUnit = num.unit;
        audioManager.playSfx("sfx_cancel", 0.75);
        tile.showCancelSlash(canceledUnit);
        this.spawnBurst(slot.x, this.railY - 12, 3462041, 18);
        const formattedNext = `${formatSci(nextValue)} ${nextUnit}`;
        this.spawnFloatingGreenNumber(slot.x, this.railY - 70, `${canceledUnit} canceled!`, `\u2192 ${formattedNext}`);
        this.runningValue = nextValue;
        this.runningUnit = nextUnit;
        this.updateCargoBadge(this.runningValue, this.runningUnit);
        this.time.delayedCall(520, () => {
          this.advanceToSlot(slotIdx + 1);
        });
      } else {
        const reason = `UNIT MISMATCH! "${this.runningUnit}" can't cancel "${den.unit}" \u2014 flip tile!`;
        this.triggerDerailment(slotIdx, reason);
      }
    }
    driveToReactor() {
      this.tweens.add({
        targets: this.robotSprite,
        x: this.reactorStopX,
        duration: 640,
        ease: "Sine.easeOut",
        onUpdate: () => {
          this.syncCargoToRobot();
        },
        onComplete: () => {
          this.evaluateReactorArrival();
        }
      });
    }
    evaluateReactorArrival() {
      const lvl = this.currentLevel;
      const relErr = Math.abs(this.runningValue - lvl.targetValue) / Math.max(1e-12, lvl.targetValue);
      if (this.runningUnit === lvl.targetUnit && relErr < 0.025) {
        this.phase = "complete";
        appState.runtime.phase = "complete";
        this.robotSprite.stop();
        this.robotSprite.setFrame(0);
        this.cargoBadge.setVisible(false);
        this.reactorSprite.setFrame(1);
        audioManager.playSfx("sfx_reactor", 0.85);
        this.spawnBurst(this.reactorSprite.x, this.reactorSprite.y - 75, 3462041, 32);
        this.spawnBurst(this.reactorSprite.x, this.reactorSprite.y - 95, 2282478, 20);
        const pts = markLevelCompleted(lvl.id);
        this.scoreText.setText(`SCORE: ${appState.runtime.score}`);
        this.time.delayedCall(550, () => {
          this.showVictoryOverlay(pts);
        });
      } else {
        const lastIdx = this.slots.length - 1;
        const reason = `WRONG OUTPUT! Reactor needs ${lvl.targetUnit}, got ${this.runningUnit} \u2014 tile cleared!`;
        this.triggerDerailment(lastIdx, reason);
      }
    }
    triggerDerailment(badSlotIdx, message) {
      this.phase = "derailed";
      appState.runtime.phase = "derailed";
      this.robotSprite.stop();
      audioManager.playSfx("sfx_derail", 0.8);
      this.cameras.main.shake(200, 8e-3);
      this.spawnBurst(this.robotSprite.x, this.railY - 10, 16007006, 24);
      this.spawnBurst(this.robotSprite.x, this.railY - 10, 16498468, 14);
      const badSlot = this.slots[badSlotIdx];
      const badTile = badSlot?.tile;
      if (badTile) {
        badTile.setHighlight("error");
      }
      this.showToast(message, "error", 2800);
      this.time.delayedCall(380, () => {
        if (badTile) {
          this.returnTileToTray(badTile, true);
        }
        for (const s of this.slots) {
          s.tile?.clearCancelSlash();
        }
        this.tweens.add({
          targets: this.robotSprite,
          x: this.depotStartX,
          duration: 420,
          ease: "Quad.easeOut",
          onUpdate: () => this.syncCargoToRobot(),
          onComplete: () => {
            this.runningValue = this.currentLevel.startValue;
            this.runningUnit = this.currentLevel.startUnit;
            this.updateCargoBadge(this.runningValue, this.runningUnit);
            this.cargoBadge.setVisible(false);
            this.robotSprite.setFrame(0);
            this.phase = "building";
            appState.runtime.phase = "building";
            this.drawLaunchButton(false, true);
          }
        });
      });
    }
    syncCargoToRobot() {
      const robotScale = this.robotSprite.scaleY;
      this.cargoBadge.setPosition(this.robotSprite.x, this.robotSprite.y - 160 * robotScale - 16);
      appState.runtime.player.x = Math.round(this.robotSprite.x);
      appState.runtime.player.y = Math.round(this.robotSprite.y);
    }
    spawnBurst(x, y, color, count) {
      const emitter = this.add.particles(x, y, "particle_spark", {
        speed: { min: 70, max: 240 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 320, max: 620 },
        tint: color,
        blendMode: "ADD",
        emitting: false
      });
      emitter.setDepth(45);
      emitter.explode(count);
      this.time.delayedCall(700, () => emitter.destroy());
    }
    spawnFloatingGreenNumber(x, y, subLabel, valueLabel) {
      const c = this.add.container(x, y).setDepth(52);
      const valTxt = this.add.text(0, 4, valueLabel, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#4ade80",
        stroke: "#052e16",
        strokeThickness: 5
      }).setOrigin(0.5);
      const subTxt = this.add.text(0, -18, subLabel, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#bbf7d0",
        stroke: "#052e16",
        strokeThickness: 3
      }).setOrigin(0.5);
      const bgW = Math.max(valTxt.width, subTxt.width) + 26;
      const bg = this.add.graphics();
      bg.fillStyle(413243, 0.9);
      bg.lineStyle(2, 4906624, 1);
      bg.fillRoundedRect(-bgW / 2, -32, bgW, 54, 10);
      bg.strokeRoundedRect(-bgW / 2, -32, bgW, 54, 10);
      c.add([bg, subTxt, valTxt]);
      c.setScale(0.6);
      this.tweens.add({
        targets: c,
        scale: 1.04,
        y: y - 34,
        duration: 240,
        ease: "Back.easeOut",
        onComplete: () => {
          this.tweens.add({
            targets: c,
            y: y - 62,
            alpha: 0,
            delay: 950,
            duration: 450,
            onComplete: () => c.destroy()
          });
        }
      });
    }
    // --- OVERLAYS: HINT, LEVEL SELECTOR, VICTORY ---
    closeAllOverlays() {
      if (this.hintOverlay) {
        this.hintOverlay.destroy();
        this.hintOverlay = null;
      }
      if (this.levelOverlay) {
        this.levelOverlay.destroy();
        this.levelOverlay = null;
      }
      if (this.victoryOverlay) {
        this.victoryOverlay.destroy();
        this.victoryOverlay = null;
      }
    }
    toggleHintOverlay() {
      if (this.hintOverlay) {
        this.hintOverlay.destroy();
        this.hintOverlay = null;
        return;
      }
      this.closeAllOverlays();
      const cx = this.scale.width / 2;
      const cy = this.scale.height / 2;
      const c = this.add.container(cx, cy).setDepth(70);
      const w = 540;
      const h = 250;
      const bg = this.add.graphics();
      bg.fillStyle(726566, 0.97);
      bg.lineStyle(3, 3718648, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      const title = this.add.text(0, -94, "MOLE CONVERSION MAP & HINT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5);
      const formula = this.add.text(0, -48, "Grams (g)  \u21C4  Moles (mol)  \u21C4  Particles (6.022 \xD7 10\xB2\xB3)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#fde68a"
      }).setOrigin(0.5);
      const rule = this.add.text(0, -18, "Put the unit you want to CANCEL in the DENOMINATOR (bottom).", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#94a3b8"
      }).setOrigin(0.5);
      const hintBody = this.add.text(0, 32, this.currentLevel.hint, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#f1f5f9",
        align: "center",
        wordWrap: { width: w - 56 }
      }).setOrigin(0.5);
      const closeBtn = this.makeHudButton(0, 92, 130, 38, "GOT IT", 947344, 6809849, () => {
        audioManager.playSfx("sfx_click", 0.5);
        this.closeAllOverlays();
      });
      c.add([bg, title, formula, rule, hintBody, closeBtn]);
      c.setScale(Math.min(1, this.scale.width / 620, this.scale.height / 360));
      this.hintOverlay = c;
    }
    toggleLevelOverlay() {
      if (this.levelOverlay) {
        this.levelOverlay.destroy();
        this.levelOverlay = null;
        return;
      }
      this.closeAllOverlays();
      const cx = this.scale.width / 2;
      const cy = this.scale.height / 2;
      const c = this.add.container(cx, cy).setDepth(70);
      const w = 640;
      const h = 340;
      const bg = this.add.graphics();
      bg.fillStyle(726566, 0.97);
      bg.lineStyle(3, 3718648, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      const title = this.add.text(0, -138, "SELECT CHEMISTRY LEVEL", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5);
      c.add([bg, title]);
      const cols = 2;
      const cardW = 276;
      const cardH = 48;
      const gapX = 18;
      const gapY = 12;
      const startX = -(cardW + gapX) / 2;
      const startY = -80;
      LEVELS.forEach((lvl, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = startX + col * (cardW + gapX);
        const y = startY + row * (cardH + gapY);
        const done = appState.save.completedLevels.includes(lvl.id);
        const isCurrent = lvl.id === this.currentLevel.id;
        const fill = isCurrent ? 947344 : done ? 413243 : 1451062;
        const stroke = isCurrent ? 6809849 : done ? 3462041 : 3359061;
        const check = done ? "\u2713 " : "";
        const btn = this.makeHudButton(
          x,
          y,
          cardW,
          cardH,
          `${check}L${lvl.id}: ${lvl.title} (${lvl.substanceFormula})`,
          fill,
          stroke,
          () => {
            audioManager.playSfx("sfx_click", 0.5);
            this.loadLevel(lvl.id);
          }
        );
        c.add(btn);
      });
      const closeBtn = this.makeHudButton(0, 134, 130, 38, "CLOSE", 1976635, 9741240, () => {
        audioManager.playSfx("sfx_click", 0.5);
        this.closeAllOverlays();
      });
      c.add(closeBtn);
      c.setScale(Math.min(1, this.scale.width / 720, this.scale.height / 420));
      this.levelOverlay = c;
    }
    showVictoryOverlay(pointsAwarded) {
      this.closeAllOverlays();
      const lvl = this.currentLevel;
      const cx = this.scale.width / 2;
      const cy = this.scale.height / 2;
      const c = this.add.container(cx, cy).setDepth(75);
      const w = 560;
      const h = 264;
      const bg = this.add.graphics();
      bg.fillStyle(401435, 0.97);
      bg.lineStyle(3, 3462041, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
      const heading = this.add.text(0, -96, "REACTOR FUELED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#4ade80"
      }).setOrigin(0.5);
      const sub = this.add.text(0, -58, `Level ${lvl.id} Complete \xB7 +${pointsAwarded} pts`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#a7f3d0"
      }).setOrigin(0.5);
      const factors = this.slots.map((s) => {
        if (!s.tile) return "";
        const { num, den } = s.tile.getTerms();
        return `\xD7 (${num.displayValue} ${num.unit} / ${den.displayValue} ${den.unit})`;
      }).join(" ");
      const eqStr = `${lvl.startDisplay} ${lvl.startUnit} ${factors}
= ${lvl.targetDisplay} ${lvl.targetUnit} ${lvl.substanceFormula}`;
      const eqBg = this.add.graphics();
      eqBg.fillStyle(726566, 0.92);
      eqBg.lineStyle(1.5, 3462041, 0.6);
      eqBg.fillRoundedRect(-w / 2 + 24, -34, w - 48, 78, 10);
      eqBg.strokeRoundedRect(-w / 2 + 24, -34, w - 48, 78, 10);
      const eqText = this.add.text(0, 5, eqStr, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fde68a",
        align: "center",
        wordWrap: { width: w - 68 }
      }).setOrigin(0.5);
      const hasNext = lvl.id < LEVELS.length;
      const nextLabel = hasNext ? `NEXT LEVEL (${lvl.id + 1}/${LEVELS.length})` : "ALL LEVELS CLEARED \xB7 REPLAY L1";
      const nextBtn = this.makeHudButton(0, 88, 280, 48, nextLabel, 1096065, 13761253, () => {
        audioManager.playSfx("sfx_click", 0.6);
        this.goNextLevel();
      });
      nextBtn.getAt(1).setColor("#042f2e").setFontSize("17px");
      c.add([bg, heading, sub, eqBg, eqText, nextBtn]);
      const targetScale = Math.min(1, this.scale.width / 640, this.scale.height / 360);
      c.setScale(targetScale * 0.85).setAlpha(0);
      this.tweens.add({
        targets: c,
        scale: targetScale,
        alpha: 1,
        duration: 220,
        ease: "Back.easeOut"
      });
      this.victoryOverlay = c;
    }
    goNextLevel() {
      const nextId = this.currentLevel.id < LEVELS.length ? this.currentLevel.id + 1 : 1;
      this.loadLevel(nextId);
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser4.default.Scene {
    bgImage;
    shade;
    railBeam;
    depotSprite;
    reactorSprite;
    robotSprite;
    titleGroup;
    playBtn;
    playBtnBg;
    playBtnText;
    hintText;
    starting = false;
    robotProgress = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.robotProgress = 0;
      appState.runtime.screen = "title";
    }
    create() {
      this.starting = false;
      this.bgImage = this.add.image(0, 0, "lab_bg").setOrigin(0.5);
      this.shade = this.add.rectangle(0, 0, 100, 100, 462877, 0.42).setOrigin(0.5);
      this.railBeam = this.add.graphics();
      this.depotSprite = this.add.image(0, 0, "supply_depot").setOrigin(0.5, 1);
      this.reactorSprite = this.add.sprite(0, 0, "reactor_states", 1).setOrigin(0.5, 1);
      this.robotSprite = this.add.sprite(0, 0, "robot_railcar_ride", 0).setOrigin(0.5, 1);
      this.robotSprite.play("robot_ride");
      this.titleGroup = this.add.container(0, 0);
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(992312, 0.92);
      badgeBg.lineStyle(2, 2282478, 0.85);
      badgeBg.fillRoundedRect(-175, -108, 350, 32, 16);
      badgeBg.strokeRoundedRect(-175, -108, 350, 32, 16);
      const badgeText = this.add.text(0, -92, "HS CHEMISTRY \xB7 DIMENSIONAL ANALYSIS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#67e8f9",
        letterSpacing: 1.2
      }).setOrigin(0.5);
      const titleShadow = this.add.text(3, -31, "MOLE BRIDGE BUILDER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "54px",
        fontStyle: "bold",
        color: "#030712"
      }).setOrigin(0.5);
      const titleMain = this.add.text(0, -34, "MOLE BRIDGE BUILDER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "54px",
        fontStyle: "bold",
        color: "#f8fafc",
        stroke: "#0e7490",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, 20, "Grams  \u21C4  Moles  \u21C4  Particles (6.022 \xD7 10\xB2\xB3)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fde68a",
        stroke: "#0b1320",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.titleGroup.add([badgeBg, badgeText, titleShadow, titleMain, subtitle]);
      this.playBtn = this.add.container(0, 0);
      this.playBtnBg = this.add.graphics();
      this.drawPlayButton(false);
      this.playBtnText = this.add.text(0, 0, "START BUILDING", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#042f2e"
      }).setOrigin(0.5);
      this.playBtn.add([this.playBtnBg, this.playBtnText]);
      this.playBtn.setSize(260, 62);
      this.playBtn.setInteractive({ useHandCursor: true });
      this.playBtn.on("pointerover", () => {
        this.drawPlayButton(true);
        this.tweens.add({ targets: this.playBtn, scale: 1.04, duration: 90 });
      });
      this.playBtn.on("pointerout", () => {
        this.drawPlayButton(false);
        this.tweens.add({ targets: this.playBtn, scale: 1, duration: 90 });
      });
      this.playBtn.on("pointerdown", () => this.startGame());
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.hintText = this.add.text(
        0,
        0,
        isCoarse ? "Tap START or anywhere to begin" : "Click START or press SPACE / ENTER to begin",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          color: "#cbd5e1",
          stroke: "#0b1320",
          strokeThickness: 3
        }
      ).setOrigin(0.5);
      this.input.on("pointerdown", () => {
        this.startGame();
      });
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (size) => {
        this.layoutScene(size.width, size.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
    }
    drawPlayButton(hover) {
      this.playBtnBg.clear();
      this.playBtnBg.fillStyle(hover ? 3462041 : 1096065, 1);
      this.playBtnBg.lineStyle(3, hover ? 13761253 : 7268279, 1);
      this.playBtnBg.fillRoundedRect(-130, -31, 260, 62, 14);
      this.playBtnBg.strokeRoundedRect(-130, -31, 260, 62, 14);
    }
    startGame(levelId) {
      if (this.starting) return;
      this.starting = true;
      audioManager.unlockAndStartBgm();
      audioManager.playSfx("sfx_click", 0.6);
      const targetLevel = levelId ?? appState.save.currentLevelId ?? 1;
      this.scene.start("GameScene", { levelId: targetLevel });
    }
    layoutScene(w, h) {
      const cx = w / 2;
      const cy = h / 2;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(cx, cy).setScale(bgScale);
      this.shade.setPosition(cx, cy).setSize(w, h);
      const uiScale = Math.min(1, Math.min(w / 960, h / 600));
      const isShort = h < 460;
      const railY = isShort ? h * 0.78 : h * 0.76;
      const propScale = Math.min(0.46, Math.max(0.26, Math.min(w, h * 1.65) / 1100 * 0.45));
      const depotX = Math.max(w * 0.14, 95);
      const reactorX = Math.min(w * 0.86, w - 95);
      this.depotSprite.setPosition(depotX, railY + 26 * propScale).setScale(propScale);
      this.reactorSprite.setPosition(reactorX, railY + 26 * propScale).setScale(propScale);
      this.railBeam.clear();
      this.railBeam.fillStyle(1976635, 0.95);
      this.railBeam.fillRect(depotX + 30, railY - 6, reactorX - depotX - 60, 14);
      this.railBeam.fillStyle(2282478, 0.85);
      this.railBeam.fillRect(depotX + 30, railY - 4, reactorX - depotX - 60, 4);
      const robotScale = propScale * 0.52;
      this.robotSprite.setScale(robotScale);
      this.robotSprite.y = railY - 4;
      this.titleGroup.setPosition(cx, isShort ? h * 0.3 : h * 0.28).setScale(Math.max(0.62, uiScale));
      const btnY = isShort ? h * 0.56 : h * 0.52;
      this.playBtn.setPosition(cx, btnY).setScale(Math.max(0.75, uiScale));
      this.hintText.setPosition(cx, btnY + 52 * Math.max(0.75, uiScale)).setScale(Math.max(0.8, uiScale));
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.robotProgress = (this.robotProgress + dt * 0.22) % 1;
      const w = this.scale.width;
      const startX = Math.max(w * 0.24, 150);
      const endX = Math.min(w * 0.76, w - 150);
      this.robotSprite.x = import_phaser4.default.Math.Linear(startX, endX, this.robotProgress);
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#0b1320",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, TitleScene, GameScene]
  };
  var game = new import_phaser5.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  var handle = {
    state: appState.runtime,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds * 1e3 / steps;
      for (let i = 0; i < steps; i++) {
        game.step(performance.now() + i * dt, dt);
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    },
    startGame(levelId) {
      const title = game.scene.getScene("TitleScene");
      if (title && title.scene.isActive()) {
        title.startGame(levelId);
        return;
      }
      const gs = game.scene.getScene("GameScene");
      if (gs && gs.scene.isActive()) {
        gs.loadLevel(levelId ?? appState.runtime.levelId);
      }
    },
    loadLevel(levelId) {
      const gs = game.scene.getScene("GameScene");
      if (gs && gs.scene.isActive()) {
        gs.loadLevel(levelId);
      }
    },
    placeTile(tileIndex, slotIndex) {
      const gs = game.scene.getScene("GameScene");
      if (gs && gs.scene.isActive()) {
        return gs.placeTrayTileByIndex(tileIndex, slotIndex);
      }
      return false;
    },
    flipSlot(slotIndex) {
      const gs = game.scene.getScene("GameScene");
      if (gs && gs.scene.isActive()) {
        return gs.flipSlotTile(slotIndex);
      }
      return false;
    },
    launch() {
      const gs = game.scene.getScene("GameScene");
      if (gs && gs.scene.isActive()) {
        return gs.launchRailcar();
      }
      return false;
    }
  };
  window.game = handle;
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpPTGNqZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3N0YXRlLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2xldmVscy50cyIsICIuLi9zcmMvdWkvQnJpZGdlVGlsZS50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBUaXRsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGl0bGVTY2VuZSc7XG5pbXBvcnQgeyBhcHBTdGF0ZSB9IGZyb20gJy4vc3RhdGUnO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMwYjEzMjAnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIEdhbWVTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59KTtcblxuLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvc3RhdGUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RpbmdcbmNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgc3RhdGU6IGFwcFN0YXRlLnJ1bnRpbWUsXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSAoc2Vjb25kcyAqIDEwMDApIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBnYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyBpICogZHQsIGR0KTtcbiAgICB9XG4gIH0sXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIGdhbWUubG9vcC5zbGVlcCgpO1xuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgZ2FtZS5sb29wLndha2UoKTtcbiAgfSxcbiAgc3RhcnRHYW1lKGxldmVsSWQ/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0aXRsZSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1RpdGxlU2NlbmUnKSBhcyBUaXRsZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmICh0aXRsZSAmJiB0aXRsZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICB0aXRsZS5zdGFydEdhbWUobGV2ZWxJZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGdzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChncyAmJiBncy5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBncy5sb2FkTGV2ZWwobGV2ZWxJZCA/PyBhcHBTdGF0ZS5ydW50aW1lLmxldmVsSWQpO1xuICAgIH1cbiAgfSxcbiAgbG9hZExldmVsKGxldmVsSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGdzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChncyAmJiBncy5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBncy5sb2FkTGV2ZWwobGV2ZWxJZCk7XG4gICAgfVxuICB9LFxuICBwbGFjZVRpbGUodGlsZUluZGV4OiBudW1iZXIsIHNsb3RJbmRleD86IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGdzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChncyAmJiBncy5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICByZXR1cm4gZ3MucGxhY2VUcmF5VGlsZUJ5SW5kZXgodGlsZUluZGV4LCBzbG90SW5kZXgpO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH0sXG4gIGZsaXBTbG90KHNsb3RJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZ3MgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGdzICYmIGdzLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIHJldHVybiBncy5mbGlwU2xvdFRpbGUoc2xvdEluZGV4KTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9LFxuICBsYXVuY2goKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZ3MgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGdzICYmIGdzLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIHJldHVybiBncy5sYXVuY2hSYWlsY2FyKCk7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfSxcbn07XG5cbndpbmRvdy5nYW1lID0gaGFuZGxlO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IGFwcGx5TG9hZGVkU2F2ZSwgYXBwU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM2MCwgd2lkdGggKiAwLjYpO1xuICAgIGNvbnN0IGJhckggPSAxNDtcbiAgICBjb25zdCBieCA9ICh3aWR0aCAtIGJhclcpIC8gMjtcbiAgICBjb25zdCBieSA9IGhlaWdodCAvIDIgKyAyMDtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgd2lkdGgsIGhlaWdodCwgMHgwYjEzMjApO1xuICAgIGJnLnNldERlcHRoKDApO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiAtIDIyLCAnTU9MRSBCUklER0UgQlVJTERFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZnJhbWUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGZyYW1lLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC43KTtcbiAgICBmcmFtZS5zdHJva2VSb3VuZGVkUmVjdChieCwgYnksIGJhclcsIGJhckgsIDYpO1xuXG4gICAgY29uc3QgZmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgZmlsbC5jbGVhcigpO1xuICAgICAgZmlsbC5maWxsU3R5bGUoMHgyMmQzZWUsIDEpO1xuICAgICAgZmlsbC5maWxsUm91bmRlZFJlY3QoYnggKyAyLCBieSArIDIsIE1hdGgubWF4KDQsIChiYXJXIC0gNCkgKiB2YWwpLCBiYXJIIC0gNCwgNCk7XG4gICAgfSk7XG5cbiAgICAvLyBWaXN1YWwgYXNzZXRzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1cHBseV9kZXBvdCcsICdhc3NldHMvc3ByaXRlcy9zdXBwbHlfZGVwb3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdicmlkZ2VfdGlsZScsICdhc3NldHMvc3ByaXRlcy9icmlkZ2VfdGlsZV9mcmFtZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvYm90X3JhaWxjYXInLCAnYXNzZXRzL3Nwcml0ZXMvcm9ib3RfcmFpbGNhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3JlYWN0b3Jfc3RhdGVzJywgJ2Fzc2V0cy9zcHJpdGVzL3JlYWN0b3Jfc3RhdGVzXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncm9ib3RfcmFpbGNhcl9yaWRlJywgJ2Fzc2V0cy9zcHJpdGVzL3JvYm90X3JhaWxjYXJfcmlkZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIC8vIEF1ZGlvIGFzc2V0c1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX2xhYicsICdhc3NldHMvYXVkaW8vYmdtX2xhYi5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zbmFwJywgJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9mbGlwJywgJ2Fzc2V0cy9hdWRpby9zZnhfZmxpcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jYW5jZWwnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jYW5jZWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZGVyYWlsJywgJ2Fzc2V0cy9hdWRpby9zZnhfZGVyYWlsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3JlYWN0b3InLCAnYXNzZXRzL2F1ZGlvL3NmeF9yZWFjdG9yLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2xhdW5jaCcsICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicpO1xuXG4gICAgdGhpcy5sb2FkLm9uY2UoJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgdGl0bGVUZXh0LnNldFRleHQoJ0NBTElCUkFUSU5HIFJFQUNUT1IuLi4nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVQYXJ0aWNsZVRleHR1cmVzKCk7XG5cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdyb2JvdF9yaWRlJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAncm9ib3RfcmlkZScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygncm9ib3RfcmFpbGNhcl9yaWRlJywgeyBzdGFydDogMiwgZW5kOiAxNyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHdhaXRGb250cyA9IGRvY3VtZW50LmZvbnRzID8gZG9jdW1lbnQuZm9udHMucmVhZHkgOiBQcm9taXNlLnJlc29sdmUoKTtcbiAgICB2b2lkIFByb21pc2UuYWxsKFtsb2FkU2F2ZURhdGEoKSwgd2FpdEZvbnRzXSkudGhlbigoW3NhdmVdKSA9PiB7XG4gICAgICBhcHBseUxvYWRlZFNhdmUoc2F2ZSk7XG4gICAgICBhdWRpb01hbmFnZXIuYmluZCh0aGlzLnNvdW5kLCBhcHBTdGF0ZS5zYXZlLm11dGVkKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwYXJ0aWNsZV9kb3QnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSwgZmFsc2UpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDgsIDgsIDcpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3BhcnRpY2xlX2RvdCcsIDE2LCAxNik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncGFydGljbGVfc3BhcmsnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSwgZmFsc2UpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoMCwgNSwgMTgsIDYsIDMpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3BhcnRpY2xlX3NwYXJrJywgMTgsIDE2KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2Z4X3NuYXAnXG4gIHwgJ3NmeF9mbGlwJ1xuICB8ICdzZnhfY2FuY2VsJ1xuICB8ICdzZnhfZGVyYWlsJ1xuICB8ICdzZnhfcmVhY3RvcidcbiAgfCAnc2Z4X2xhdW5jaCdcbiAgfCAnc2Z4X2NsaWNrJztcblxuY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzb3VuZE1hbmFnZXI6IFBoYXNlci5Tb3VuZC5CYXNlU291bmRNYW5hZ2VyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBiaW5kKHNvdW5kTWFuYWdlcjogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXIsIGluaXRpYWxNdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc291bmRNYW5hZ2VyID0gc291bmRNYW5hZ2VyO1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgdGhpcy5zb3VuZE1hbmFnZXIubXV0ZSA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc291bmRNYW5hZ2VyKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgY29uc3QgbWdyID0gdGhpcy5zb3VuZE1hbmFnZXIgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyO1xuICAgIGlmIChtZ3IuY29udGV4dCAmJiBtZ3IuY29udGV4dC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgbWdyLmNvbnRleHQucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtICYmIHRoaXMuc291bmRNYW5hZ2VyLmdhbWUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fbGFiJykpIHtcbiAgICAgIHRoaXMuYmdtID0gdGhpcy5zb3VuZE1hbmFnZXIuYWRkKCdiZ21fbGFiJywge1xuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAuMjgsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBBdXRvcGxheSBwb2xpY3kgd2lsbCBhbGxvdyBvbiBuZXh0IGdlc3R1cmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC43KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNvdW5kTWFuYWdlciB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNvdW5kTWFuYWdlci5nYW1lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnNvdW5kTWFuYWdlci5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuc291bmRNYW5hZ2VyKSB7XG4gICAgICB0aGlzLnNvdW5kTWFuYWdlci5tdXRlID0gbXV0ZWQ7XG4gICAgfVxuICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW9NYW5hZ2VyID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ21vbGVfYnJpZGdlX3NhdmVfdjEnO1xuY29uc3QgbWVtRmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbiAgY3VycmVudExldmVsSWQ6IDEsXG4gIHNjb3JlOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRMZXZlbHM6IFtdIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICBjb25zdCBjb21wbGV0ZWQgPSBBcnJheS5pc0FycmF5KG9iai5jb21wbGV0ZWRMZXZlbHMpXG4gICAgPyBvYmouY29tcGxldGVkTGV2ZWxzLmZpbHRlcigobik6IG4gaXMgbnVtYmVyID0+IHR5cGVvZiBuID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUobikgJiYgbiA+PSAxICYmIG4gPD0gOClcbiAgICA6IFtdO1xuICBjb25zdCBjdXJyZW50TGV2ZWxJZCA9XG4gICAgdHlwZW9mIG9iai5jdXJyZW50TGV2ZWxJZCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5jdXJyZW50TGV2ZWxJZClcbiAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oOCwgTWF0aC5yb3VuZChvYmouY3VycmVudExldmVsSWQpKSlcbiAgICAgIDogMTtcbiAgY29uc3Qgc2NvcmUgPVxuICAgIHR5cGVvZiBvYmouc2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouc2NvcmUpICYmIG9iai5zY29yZSA+PSAwXG4gICAgICA/IE1hdGgucm91bmQob2JqLnNjb3JlKVxuICAgICAgOiAwO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5mcm9tKG5ldyBTZXQoY29tcGxldGVkKSkuc29ydCgoYSwgYikgPT4gYSAtIGIpLFxuICAgIGN1cnJlbnRMZXZlbElkLFxuICAgIHNjb3JlLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXQ8dW5rbm93bj4oU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIGh5ZHJhdGVTYXZlKHJhdyk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWwvbWVtb3J5IGZhbGxiYWNrXG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHN0b3JlZCA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHN0b3JlZCkge1xuICAgICAgcmV0dXJuIGh5ZHJhdGVTYXZlKEpTT04ucGFyc2Uoc3RvcmVkKSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1GYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIGlmIChtZW0pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiBoeWRyYXRlU2F2ZShKU09OLnBhcnNlKG1lbSkpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZExldmVsczogW10gfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IGh5ZHJhdGVTYXZlKGRhdGEpO1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgIHZvaWQgcGZTdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gZmFsbGJhY2tcbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtRmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShjbGVhbikpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldERhdGE6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgICAgcmV0dXJuIHBmU3RvcmFnZS5vbkF1dG9TYXZlKCgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGh5ZHJhdGVTYXZlKGdldERhdGEoKSkgfSksIHtcbiAgICAgICAgaW50ZXJ2YWxNczogMTAwMDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgeyBERUZBVUxUX1NBVkUsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgUnVudGltZUdhbWVTdGF0ZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IGFwcFN0YXRlOiB7XG4gIHNhdmU6IFNhdmVEYXRhO1xuICBydW50aW1lOiBSdW50aW1lR2FtZVN0YXRlO1xufSA9IHtcbiAgc2F2ZTogeyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZExldmVsczogW10gfSxcbiAgcnVudGltZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICBsZXZlbElkOiAxLFxuICAgIGNvbXBsZXRlZExldmVsczogW10sXG4gICAgcGhhc2U6ICdidWlsZGluZycsXG4gICAgcGxheWVyOiB7XG4gICAgICB4OiAwLFxuICAgICAgeTogMCxcbiAgICAgIGN1cnJlbnRWYWx1ZTogMzYsXG4gICAgICBjdXJyZW50VW5pdDogJ2cnLFxuICAgIH0sXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlMb2FkZWRTYXZlKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGFwcFN0YXRlLnNhdmUgPSBzYXZlO1xuICBhcHBTdGF0ZS5ydW50aW1lLnNjb3JlID0gc2F2ZS5zY29yZTtcbiAgYXBwU3RhdGUucnVudGltZS5sZXZlbElkID0gc2F2ZS5jdXJyZW50TGV2ZWxJZDtcbiAgYXBwU3RhdGUucnVudGltZS5jb21wbGV0ZWRMZXZlbHMgPSBbLi4uc2F2ZS5jb21wbGV0ZWRMZXZlbHNdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWFya0xldmVsQ29tcGxldGVkKGxldmVsSWQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGlzRmlyc3RDbGVhciA9ICFhcHBTdGF0ZS5zYXZlLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsZXZlbElkKTtcbiAgY29uc3QgcG9pbnRzID0gaXNGaXJzdENsZWFyID8gMTAwIDogMjU7XG4gIGlmIChpc0ZpcnN0Q2xlYXIpIHtcbiAgICBhcHBTdGF0ZS5zYXZlLmNvbXBsZXRlZExldmVscyA9IFsuLi5hcHBTdGF0ZS5zYXZlLmNvbXBsZXRlZExldmVscywgbGV2ZWxJZF0uc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICB9XG4gIGFwcFN0YXRlLnNhdmUuc2NvcmUgKz0gcG9pbnRzO1xuICBhcHBTdGF0ZS5zYXZlLmN1cnJlbnRMZXZlbElkID0gTWF0aC5taW4oOCwgbGV2ZWxJZCArIDEpO1xuICBhcHBTdGF0ZS5ydW50aW1lLnNjb3JlID0gYXBwU3RhdGUuc2F2ZS5zY29yZTtcbiAgYXBwU3RhdGUucnVudGltZS5jb21wbGV0ZWRMZXZlbHMgPSBbLi4uYXBwU3RhdGUuc2F2ZS5jb21wbGV0ZWRMZXZlbHNdO1xuICBwZXJzaXN0U2F2ZURhdGEoYXBwU3RhdGUuc2F2ZSk7XG4gIHJldHVybiBwb2ludHM7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgZm9ybWF0UXVhbnRpdHksXG4gIGZvcm1hdFNjaSxcbiAgZ2V0TGV2ZWxCeUlkLFxuICBMRVZFTFMsXG4gIFVOSVRfQ09MT1JTLFxufSBmcm9tICcuLi9kYXRhL2xldmVscyc7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBhcHBTdGF0ZSwgbWFya0xldmVsQ29tcGxldGVkIH0gZnJvbSAnLi4vc3RhdGUnO1xuaW1wb3J0IHsgQ2hlbVVuaXQsIExldmVsRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgQnJpZGdlVGlsZSwgVElMRV9MT0dJQ0FMX0gsIFRJTEVfTE9HSUNBTF9XIH0gZnJvbSAnLi4vdWkvQnJpZGdlVGlsZSc7XG5cbmludGVyZmFjZSBTbG90VmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0aWxlOiBCcmlkZ2VUaWxlIHwgbnVsbDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY3VycmVudExldmVsITogTGV2ZWxEZWY7XG4gIHByaXZhdGUgcGhhc2U6ICdidWlsZGluZycgfCAncnVubmluZycgfCAnZGVyYWlsZWQnIHwgJ2NvbXBsZXRlJyA9ICdidWlsZGluZyc7XG5cbiAgLy8gQmFja2dyb3VuZCAmIHN0YWdlIG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnRGltITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdGFnZVJhaWxzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRlcG90U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJlYWN0b3JTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHJvYm90U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcblxuICAvLyBJbi13b3JsZCBiYWRnZXMgZm9yIERlcG90LCBSZWFjdG9yLCBhbmQgUmFpbGNhciBjYXJnb1xuICBwcml2YXRlIGRlcG90QmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlYWN0b3JCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2FyZ29CYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2FyZ29CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYXJnb1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBTbG90cyAmIFRpbGVzXG4gIHByaXZhdGUgc2xvdHM6IFNsb3RWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIG11bHREb3RzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgdGlsZXM6IEJyaWRnZVRpbGVbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkVGlsZTogQnJpZGdlVGlsZSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIHRvcEJhckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxldmVsUGlsbEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGV2ZWxQaWxsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YnN0YW5jZVBpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN1YnN0YW5jZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZXNldEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0b20gZG9ja1xuICBwcml2YXRlIGRvY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkb2NrSGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYXVuY2hCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxhdW5jaEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhdW5jaEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUb2FzdCAvIGZlZWRiYWNrIGJhbm5lclxuICBwcml2YXRlIHRvYXN0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b2FzdEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRvYXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvYXN0VGltZXI/OiBQaGFzZXIuVGltZS5UaW1lckV2ZW50O1xuXG4gIC8vIE92ZXJsYXlzIChIaW50IGRyYXdlciwgTGV2ZWwgc2VsZWN0b3IsIFZpY3RvcnkgbW9kYWwpXG4gIHByaXZhdGUgaGludE92ZXJsYXk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsZXZlbE92ZXJsYXk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB2aWN0b3J5T3ZlcmxheTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgcmFpbFkgPSAzNjA7XG4gIHByaXZhdGUgZGVwb3RTdGFydFggPSAxNjA7XG4gIHByaXZhdGUgcmVhY3RvclN0b3BYID0gMTEwMDtcbiAgcHJpdmF0ZSB0aWxlU2NhbGUgPSAxO1xuICBwcml2YXRlIHRyYXlZID0gNjAwO1xuICBwcml2YXRlIHJ1bm5pbmdWYWx1ZSA9IDA7XG4gIHByaXZhdGUgcnVubmluZ1VuaXQ6IENoZW1Vbml0ID0gJ2cnO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiB7IGxldmVsSWQ/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGNvbnN0IHJlcUlkID0gZGF0YT8ubGV2ZWxJZCA/PyBhcHBTdGF0ZS5zYXZlLmN1cnJlbnRMZXZlbElkID8/IDE7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBnZXRMZXZlbEJ5SWQocmVxSWQpO1xuICAgIHRoaXMucGhhc2UgPSAnYnVpbGRpbmcnO1xuICAgIHRoaXMuc2xvdHMgPSBbXTtcbiAgICB0aGlzLm11bHREb3RzID0gW107XG4gICAgdGhpcy50aWxlcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gbnVsbDtcbiAgICB0aGlzLmhpbnRPdmVybGF5ID0gbnVsbDtcbiAgICB0aGlzLmxldmVsT3ZlcmxheSA9IG51bGw7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheSA9IG51bGw7XG4gICAgYXBwU3RhdGUucnVudGltZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgYXBwU3RhdGUucnVudGltZS5sZXZlbElkID0gdGhpcy5jdXJyZW50TGV2ZWwuaWQ7XG4gICAgYXBwU3RhdGUucnVudGltZS5waGFzZSA9ICdidWlsZGluZyc7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2JnJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ0RpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwNzEwMWQsIDAuMzIpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEpO1xuXG4gICAgdGhpcy5zdGFnZVJhaWxzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIFN0YWdlIHByb3BzXG4gICAgdGhpcy5kZXBvdFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdXBwbHlfZGVwb3QnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnJlYWN0b3JTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3JlYWN0b3Jfc3RhdGVzJywgMCkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5yb2JvdFNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAncm9ib3RfcmFpbGNhcl9yaWRlJywgMCkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMjUpO1xuXG4gICAgLy8gRGVwb3QgJiBSZWFjdG9yIGJhZGdlc1xuICAgIHRoaXMuZGVwb3RCYWRnZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyOCk7XG4gICAgdGhpcy5yZWFjdG9yQmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjgpO1xuXG4gICAgLy8gTGl2ZSBmbG9hdGluZyBjYXJnbyBiYWRnZSBhYm92ZSByb2JvdFxuICAgIHRoaXMuY2FyZ29CYWRnZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5jYXJnb0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNhcmdvVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jYXJnb0JhZGdlLmFkZChbdGhpcy5jYXJnb0JnLCB0aGlzLmNhcmdvVGV4dF0pO1xuXG4gICAgLy8gVG9wIEhVRCAmIEJvdHRvbSBEb2NrXG4gICAgdGhpcy5jcmVhdGVUb3BIdWQoKTtcbiAgICB0aGlzLmNyZWF0ZUJvdHRvbURvY2soKTtcbiAgICB0aGlzLmNyZWF0ZVRvYXN0QmFubmVyKCk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnZpY3RvcnlPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuZ29OZXh0TGV2ZWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdidWlsZGluZycgJiYgIXRoaXMubGV2ZWxPdmVybGF5KSB7XG4gICAgICAgIHRoaXMubGF1bmNoUmFpbGNhcigpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkaW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRUaWxlKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlVGlsZUZsaXAodGhpcy5zZWxlY3RlZFRpbGUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgbGFzdFBsYWNlZCA9IFsuLi50aGlzLnNsb3RzXS5yZXZlcnNlKCkuZmluZCgocykgPT4gcy50aWxlICE9PSBudWxsKT8udGlsZTtcbiAgICAgICAgaWYgKGxhc3RQbGFjZWQpIHRoaXMuaGFuZGxlVGlsZUZsaXAobGFzdFBsYWNlZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgcG9pbnRlciBkb3duIGFueXdoZXJlIGluIHNjZW5lXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9KTtcblxuICAgIC8vIFJlZ2lzdGVyIGF1dG8tc2F2ZVxuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gYXBwU3RhdGUuc2F2ZSk7XG5cbiAgICAvLyBCdWlsZCBsZXZlbCBlbGVtZW50cyBhbmQgbGF5IG91dFxuICAgIHRoaXMuYnVpbGRMZXZlbCgpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICBpZiAodGhpcy51bnN1YkF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgICAgdGhpcy5jbGVhckxldmVsT2JqZWN0cygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUb3BIdWQoKTogdm9pZCB7XG4gICAgdGhpcy50b3BCYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzUpO1xuXG4gICAgLy8gTGV2ZWwgc2VsZWN0b3IgcGlsbCBidXR0b25cbiAgICB0aGlzLmxldmVsUGlsbEJ0biA9IHRoaXMubWFrZUh1ZEJ1dHRvbigwLCAwLCAyMzIsIDM4LCAnTFZMIDEvOCBcdTAwQjcgV2F0ZXIgU3VwcGx5JywgMHgwZjI5NDIsIDB4MzhiZGY4LCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCgnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMudG9nZ2xlTGV2ZWxPdmVybGF5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5sZXZlbFBpbGxCdG4uc2V0RGVwdGgoMzYpO1xuICAgIHRoaXMubGV2ZWxQaWxsVGV4dCA9IHRoaXMubGV2ZWxQaWxsQnRuLmdldEF0KDEpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gICAgLy8gU3Vic3RhbmNlICYgTW9sYXIgTWFzcyByZWZlcmVuY2UgcGlsbFxuICAgIHRoaXMuc3Vic3RhbmNlUGlsbCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzNik7XG4gICAgY29uc3Qgc3ViQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3Vic3RhbmNlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSFx1MjA4Mk8gXHUwMEI3IDE4LjAgZy9tb2wnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN1YnN0YW5jZVBpbGwuYWRkKFtzdWJCZywgdGhpcy5zdWJzdGFuY2VUZXh0XSk7XG5cbiAgICAvLyBTY29yZSByZWFkb3V0XG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNik7XG5cbiAgICAvLyBBY3Rpb24gYnV0dG9ucyAoSGludCwgUmVzZXQsIE11dGUpXG4gICAgdGhpcy5oaW50QnRuID0gdGhpcy5tYWtlSHVkQnV0dG9uKDAsIDAsIDc0LCAzNiwgJ0hJTlQnLCAweDFlMjkzYiwgMHgzOGJkZjgsICgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjUpO1xuICAgICAgdGhpcy50b2dnbGVIaW50T3ZlcmxheSgpO1xuICAgIH0pLnNldERlcHRoKDM2KTtcblxuICAgIHRoaXMucmVzZXRCdG4gPSB0aGlzLm1ha2VIdWRCdXR0b24oMCwgMCwgNzgsIDM2LCAnUkVTRVQnLCAweDFlMjkzYiwgMHhmNTllMGIsICgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjUpO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5jdXJyZW50TGV2ZWwuaWQpO1xuICAgIH0pLnNldERlcHRoKDM2KTtcblxuICAgIGNvbnN0IG11dGVMYWJlbCA9IGF1ZGlvTWFuYWdlci5pc011dGVkKCkgPyAnTVVURScgOiAnU0ZYJztcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLm1ha2VIdWRCdXR0b24oMCwgMCwgNjgsIDM2LCBtdXRlTGFiZWwsIDB4MWUyOTNiLCAweDk0YTNiOCwgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpb01hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgICAgYXBwU3RhdGUuc2F2ZS5tdXRlZCA9IG11dGVkO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKGFwcFN0YXRlLnNhdmUpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgICAgaWYgKCFtdXRlZCkgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgfSkuc2V0RGVwdGgoMzYpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLm11dGVCdG4uZ2V0QXQoMSkgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJvdHRvbURvY2soKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIGNvbnN0IGlzQ29hcnNlID0gdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuZG9ja0hpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICBpc0NvYXJzZVxuICAgICAgICAgID8gJ1RhcCBhIHRpbGUgdG8gc25hcCBpbnRvIGJyaWRnZSBcdTAwQjcgVGFwIHBsYWNlZCB0aWxlIHRvIEZMSVAgXHUyMUM1J1xuICAgICAgICAgIDogJ0NsaWNrIG9yIGRyYWcgdGlsZSBpbnRvIGJyaWRnZSBzbG90IFx1MDBCNyBDbGljayBwbGFjZWQgdGlsZSBvciBwcmVzcyBSIHRvIEZMSVAgXHUyMUM1JyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyBCaWcgTEFVTkNIIFJBSUxDQVIgQ1RBIGJ1dHRvblxuICAgIHRoaXMubGF1bmNoQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMwKTtcbiAgICB0aGlzLmxhdW5jaEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxhdW5jaEJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xBVU5DSCBSQUlMQ0FSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDQyZjJlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5kcmF3TGF1bmNoQnV0dG9uKGZhbHNlLCB0cnVlKTtcblxuICAgIHRoaXMubGF1bmNoQnRuLmFkZChbdGhpcy5sYXVuY2hCdG5CZywgdGhpcy5sYXVuY2hCdG5UZXh0XSk7XG4gICAgdGhpcy5sYXVuY2hCdG4uc2V0U2l6ZSgyMDYsIDU2KTtcbiAgICB0aGlzLmxhdW5jaEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmxhdW5jaEJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2J1aWxkaW5nJykgdGhpcy5kcmF3TGF1bmNoQnV0dG9uKHRydWUsIHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMubGF1bmNoQnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmF3TGF1bmNoQnV0dG9uKGZhbHNlLCB0aGlzLnBoYXNlID09PSAnYnVpbGRpbmcnKTtcbiAgICB9KTtcbiAgICB0aGlzLmxhdW5jaEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmxhdW5jaFJhaWxjYXIoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xhdW5jaEJ1dHRvbihob3ZlcjogYm9vbGVhbiwgZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGF1bmNoQnRuQmcuY2xlYXIoKTtcbiAgICBjb25zdCBmaWxsID0gIWVuYWJsZWQgPyAweDMzNDE1NSA6IGhvdmVyID8gMHgzNGQzOTkgOiAweDEwYjk4MTtcbiAgICBjb25zdCBzdHJva2UgPSAhZW5hYmxlZCA/IDB4NjQ3NDhiIDogaG92ZXIgPyAweGQxZmFlNSA6IDB4NmVlN2I3O1xuICAgIHRoaXMubGF1bmNoQnRuQmcuZmlsbFN0eWxlKGZpbGwsIDEpO1xuICAgIHRoaXMubGF1bmNoQnRuQmcubGluZVN0eWxlKDMsIHN0cm9rZSwgMSk7XG4gICAgdGhpcy5sYXVuY2hCdG5CZy5maWxsUm91bmRlZFJlY3QoLTEwMywgLTI4LCAyMDYsIDU2LCAxMik7XG4gICAgdGhpcy5sYXVuY2hCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTAzLCAtMjgsIDIwNiwgNTYsIDEyKTtcbiAgICBpZiAodGhpcy5sYXVuY2hCdG5UZXh0ICYmIHRoaXMubGF1bmNoQnRuVGV4dC5hY3RpdmUpIHtcbiAgICAgIHRoaXMubGF1bmNoQnRuVGV4dC5zZXRDb2xvcihlbmFibGVkID8gJyMwNDJmMmUnIDogJyM5NGEzYjgnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRvYXN0QmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudG9hc3RCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50b2FzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5hZGQoW3RoaXMudG9hc3RCZywgdGhpcy50b2FzdFRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywga2luZDogJ2luZm8nIHwgJ2Vycm9yJyB8ICdzdWNjZXNzJywgZHVyYXRpb25NcyA9IDI0MDApOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIucmVtb3ZlKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRleHQuc2V0VGV4dChtZXNzYWdlKTtcbiAgICBjb25zdCBwYWRYID0gMjQ7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDI2MCwgdGhpcy50b2FzdFRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgaCA9IDQyO1xuICAgIGNvbnN0IGNvbG9ycyA9IHtcbiAgICAgIGluZm86IHsgZmlsbDogMHgwZjI5NDIsIHN0cm9rZTogMHgzOGJkZjggfSxcbiAgICAgIGVycm9yOiB7IGZpbGw6IDB4NDUwYTBhLCBzdHJva2U6IDB4ZjQzZjVlIH0sXG4gICAgICBzdWNjZXNzOiB7IGZpbGw6IDB4MDY0ZTNiLCBzdHJva2U6IDB4MzRkMzk5IH0sXG4gICAgfVtraW5kXTtcblxuICAgIHRoaXMudG9hc3RCZy5jbGVhcigpO1xuICAgIHRoaXMudG9hc3RCZy5maWxsU3R5bGUoY29sb3JzLmZpbGwsIDAuOTYpO1xuICAgIHRoaXMudG9hc3RCZy5saW5lU3R5bGUoMi41LCBjb2xvcnMuc3Ryb2tlLCAxKTtcbiAgICB0aGlzLnRvYXN0QmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgdGhpcy50b2FzdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG5cbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSkuc2V0U2NhbGUoMC45Mik7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMudG9hc3RDb250YWluZXIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnRvYXN0Q29udGFpbmVyLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB0aGlzLnRpbWUuZGVsYXllZENhbGwoZHVyYXRpb25NcywgKCkgPT4ge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy50b2FzdENvbnRhaW5lcixcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMudG9hc3RDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSksXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZVRvYXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIpIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lci5yZW1vdmUoZmFsc2UpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy50b2FzdENvbnRhaW5lcik7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZUh1ZEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsOiBudW1iZXIsXG4gICAgc3Ryb2tlOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3ID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgYmcuZmlsbFN0eWxlKGhvdmVyID8gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZWdlclRvQ29sb3IoZmlsbCkubGlnaHRlbigxOCkuY29sb3IgOiBmaWxsLCAwLjk1KTtcbiAgICAgIGJnLmxpbmVTdHlsZSgyLCBzdHJva2UsIGhvdmVyID8gMSA6IDAuOCk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDkpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDkpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2YxZjVmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICBjLnNldFNpemUodywgaCk7XG4gICAgYy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3KHRydWUpKTtcbiAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhdyhmYWxzZSkpO1xuICAgIGMub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gb25DbGljaygpKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwobGV2ZWxJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50d2VlbnMua2lsbEFsbCgpO1xuICAgIHRoaXMuaGlkZVRvYXN0KCk7XG4gICAgdGhpcy5jbG9zZUFsbE92ZXJsYXlzKCk7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBnZXRMZXZlbEJ5SWQobGV2ZWxJZCk7XG4gICAgYXBwU3RhdGUucnVudGltZS5sZXZlbElkID0gdGhpcy5jdXJyZW50TGV2ZWwuaWQ7XG4gICAgdGhpcy5waGFzZSA9ICdidWlsZGluZyc7XG4gICAgYXBwU3RhdGUucnVudGltZS5waGFzZSA9ICdidWlsZGluZyc7XG4gICAgdGhpcy5jbGVhckxldmVsT2JqZWN0cygpO1xuICAgIHRoaXMuYnVpbGRMZXZlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckxldmVsT2JqZWN0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgcy5nZnguZGVzdHJveSgpO1xuICAgICAgcy5sYWJlbC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc2xvdHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5tdWx0RG90cykgZC5kZXN0cm95KCk7XG4gICAgdGhpcy5tdWx0RG90cyA9IFtdO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRpbGVzKSB0LmRlc3Ryb3koKTtcbiAgICB0aGlzLnRpbGVzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFRpbGUgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZExldmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuXG4gICAgLy8gVXBkYXRlIEhVRCB0ZXh0XG4gICAgdGhpcy5sZXZlbFBpbGxUZXh0LnNldFRleHQoYExWTCAke2x2bC5pZH0vJHtMRVZFTFMubGVuZ3RofSBcdTAwQjcgJHtsdmwudGl0bGV9YCk7XG4gICAgdGhpcy5zdWJzdGFuY2VUZXh0LnNldFRleHQoYCR7bHZsLnN1YnN0YW5jZUZvcm11bGF9ICgke2x2bC5zdWJzdGFuY2VOYW1lfSkgXHUwMEI3ICR7bHZsLm1vbGFyTWFzc0Rpc3BsYXl9IGcvbW9sYCk7XG4gICAgY29uc3Qgc3ViQmcgPSB0aGlzLnN1YnN0YW5jZVBpbGwuZ2V0QXQoMCkgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGNvbnN0IHN1YlcgPSBNYXRoLm1heCgyMjAsIHRoaXMuc3Vic3RhbmNlVGV4dC53aWR0aCArIDMyKTtcbiAgICBzdWJCZy5jbGVhcigpO1xuICAgIHN1YkJnLmZpbGxTdHlsZSgweDE2MjQzNiwgMC45NCk7XG4gICAgc3ViQmcubGluZVN0eWxlKDIsIDB4ZjU5ZTBiLCAwLjg1KTtcbiAgICBzdWJCZy5maWxsUm91bmRlZFJlY3QoLXN1YlcgLyAyLCAtMTksIHN1YlcsIDM4LCAxMCk7XG4gICAgc3ViQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXN1YlcgLyAyLCAtMTksIHN1YlcsIDM4LCAxMCk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRTogJHthcHBTdGF0ZS5ydW50aW1lLnNjb3JlfWApO1xuXG4gICAgLy8gUmVzZXQgcmVhY3RvciB0byBkb3JtYW50IHN0YXRlXG4gICAgdGhpcy5yZWFjdG9yU3ByaXRlLnNldEZyYW1lKDApO1xuICAgIHRoaXMuZHJhd0xhdW5jaEJ1dHRvbihmYWxzZSwgdHJ1ZSk7XG5cbiAgICAvLyBCdWlsZCBEZXBvdCAmIFJlYWN0b3IgYmFkZ2VzXG4gICAgdGhpcy5idWlsZFN0YXRpb25CYWRnZShcbiAgICAgIHRoaXMuZGVwb3RCYWRnZSxcbiAgICAgICdTVVBQTFkgREVQT1QnLFxuICAgICAgYCR7bHZsLnN0YXJ0RGlzcGxheX0gJHtsdmwuc3RhcnRVbml0fSAke2x2bC5zdWJzdGFuY2VGb3JtdWxhfWAsXG4gICAgICBsdmwuc3RhcnRVbml0XG4gICAgKTtcbiAgICB0aGlzLmJ1aWxkU3RhdGlvbkJhZGdlKFxuICAgICAgdGhpcy5yZWFjdG9yQmFkZ2UsXG4gICAgICAnVEFSR0VUIFJFQUNUT1InLFxuICAgICAgYCR7bHZsLnRhcmdldERpc3BsYXl9ICR7bHZsLnRhcmdldFVuaXR9ICR7bHZsLnN1YnN0YW5jZUZvcm11bGF9YCxcbiAgICAgIGx2bC50YXJnZXRVbml0XG4gICAgKTtcblxuICAgIC8vIENyZWF0ZSBCcmlkZ2UgU2xvdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGx2bC5zbG90Q291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYFNURVAgJHtpICsgMX1cXG5EUk9QIFJBVElPIFRJTEVgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDkpO1xuICAgICAgdGhpcy5zbG90cy5wdXNoKHsgaW5kZXg6IGksIHg6IDAsIHk6IDAsIHc6IFRJTEVfTE9HSUNBTF9XLCBoOiBUSUxFX0xPR0lDQUxfSCwgZ2Z4LCBsYWJlbCwgdGlsZTogbnVsbCB9KTtcblxuICAgICAgaWYgKGkgPiAwKSB7XG4gICAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwgJ1x1MDBENycsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICAgICAgdGhpcy5tdWx0RG90cy5wdXNoKGRvdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIENvbnZlcnNpb24gVGlsZXMgaW4gVHJheVxuICAgIGx2bC50aWxlcy5mb3JFYWNoKChzcGVjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHRpbGUgPSBuZXcgQnJpZGdlVGlsZSh0aGlzLCBzcGVjLCBpZHgsIHtcbiAgICAgICAgb25DbGljazogKHQpID0+IHRoaXMuaGFuZGxlVGlsZUNsaWNrKHQpLFxuICAgICAgICBvbkZsaXA6ICh0KSA9PiB0aGlzLmhhbmRsZVRpbGVGbGlwKHQpLFxuICAgICAgICBvblJlbW92ZTogKHQpID0+IHRoaXMucmV0dXJuVGlsZVRvVHJheSh0KSxcbiAgICAgICAgb25EcmFnU3RhcnQ6ICh0KSA9PiB0aGlzLmhhbmRsZVRpbGVEcmFnU3RhcnQodCksXG4gICAgICAgIG9uRHJhZ01vdmU6ICh0LCB4LCB5KSA9PiB0aGlzLmhhbmRsZVRpbGVEcmFnTW92ZSh0LCB4LCB5KSxcbiAgICAgICAgb25EcmFnRW5kOiAodCwgeCwgeSkgPT4gdGhpcy5oYW5kbGVUaWxlRHJhZ0VuZCh0LCB4LCB5KSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy50aWxlcy5wdXNoKHRpbGUpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzZXQgcm9ib3QgJiBjYXJnbyByZWFkb3V0XG4gICAgdGhpcy5ydW5uaW5nVmFsdWUgPSBsdmwuc3RhcnRWYWx1ZTtcbiAgICB0aGlzLnJ1bm5pbmdVbml0ID0gbHZsLnN0YXJ0VW5pdDtcbiAgICB0aGlzLnVwZGF0ZUNhcmdvQmFkZ2UodGhpcy5ydW5uaW5nVmFsdWUsIHRoaXMucnVubmluZ1VuaXQpO1xuICAgIHRoaXMucm9ib3RTcHJpdGUuc3RvcCgpO1xuICAgIHRoaXMucm9ib3RTcHJpdGUuc2V0RnJhbWUoMCk7XG5cbiAgICAvLyBMYXlvdXQgZXZlcnl0aGluZyByZXNwb25zaXZlbHlcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0aW9uQmFkZ2UoXG4gICAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyLFxuICAgIGhlYWRpbmc6IHN0cmluZyxcbiAgICBxdHlUZXh0OiBzdHJpbmcsXG4gICAgdW5pdDogQ2hlbVVuaXRcbiAgKTogdm9pZCB7XG4gICAgY29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBzdHlsZSA9IFVOSVRfQ09MT1JTW3VuaXRdO1xuXG4gICAgY29uc3QgaFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE0LCBoZWFkaW5nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDgsIHF0eVRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBzdHlsZS50ZXh0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxNTIsIHFUZXh0LndpZHRoICsgMjgpO1xuICAgIGNvbnN0IGggPSA1MDtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MGIxNjI2LCAwLjk0KTtcbiAgICBiZy5saW5lU3R5bGUoMi41LCBzdHlsZS5maWxsLCAwLjk1KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuXG4gICAgLy8gQ29sb3JlZCB0b3AgYWNjZW50IGJhclxuICAgIGJnLmZpbGxTdHlsZShzdHlsZS5maWxsLCAxKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyICsgMTIsIC1oIC8gMiwgdyAtIDI0LCA0LCAyKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBoVGV4dCwgcVRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FyZ29CYWRnZSh2YWx1ZTogbnVtYmVyLCB1bml0OiBDaGVtVW5pdCk6IHZvaWQge1xuICAgIGNvbnN0IHN0eWxlID0gVU5JVF9DT0xPUlNbdW5pdF07XG4gICAgY29uc3QgbGFiZWwgPSBmb3JtYXRRdWFudGl0eSh2YWx1ZSwgdW5pdCk7XG4gICAgdGhpcy5jYXJnb1RleHQuc2V0VGV4dChsYWJlbCk7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDg4LCB0aGlzLmNhcmdvVGV4dC53aWR0aCArIDIwKTtcbiAgICBjb25zdCBoID0gMjg7XG4gICAgdGhpcy5jYXJnb0JnLmNsZWFyKCk7XG4gICAgdGhpcy5jYXJnb0JnLmZpbGxTdHlsZShzdHlsZS5maWxsLCAwLjk2KTtcbiAgICB0aGlzLmNhcmdvQmcubGluZVN0eWxlKDIsIHN0eWxlLmJvcmRlciwgMSk7XG4gICAgdGhpcy5jYXJnb0JnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgdGhpcy5jYXJnb0JnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcblxuICAgIGFwcFN0YXRlLnJ1bnRpbWUucGxheWVyLmN1cnJlbnRWYWx1ZSA9IHZhbHVlO1xuICAgIGFwcFN0YXRlLnJ1bnRpbWUucGxheWVyLmN1cnJlbnRVbml0ID0gdW5pdDtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0NTA7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB3IDwgOTAwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuYmdEaW0uc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTaXplKHcsIGgpO1xuXG4gICAgLy8gLS0tIFRPUCBIVUQgQkFSIC0tLVxuICAgIGNvbnN0IHRvcEggPSBpc1Nob3J0ID8gNDggOiA1NjtcbiAgICBjb25zdCB0b3BZID0gdG9wSCAvIDIgKyA0O1xuICAgIHRoaXMudG9wQmFyQmcuY2xlYXIoKTtcbiAgICB0aGlzLnRvcEJhckJnLmZpbGxTdHlsZSgweDA4MTExZSwgMC44OCk7XG4gICAgdGhpcy50b3BCYXJCZy5maWxsUmVjdCgwLCAwLCB3LCB0b3BIICsgNik7XG4gICAgdGhpcy50b3BCYXJCZy5saW5lU3R5bGUoMS41LCAweDFlM2E1ZiwgMC45KTtcbiAgICB0aGlzLnRvcEJhckJnLmxpbmVCZXR3ZWVuKDAsIHRvcEggKyA2LCB3LCB0b3BIICsgNik7XG5cbiAgICAvLyBMZWF2ZSBzYWZlIG1hcmdpbiBvbiBsZWZ0IChleHRyYSBvbiBwaG9uZSBmb3IgaG9zdCBtZW51KVxuICAgIGNvbnN0IHNhZmVMZWZ0ID0gaXNTaG9ydCA/IDU0IDogMTg7XG4gICAgY29uc3QgaHVkU2NhbGUgPSBpc1Nob3J0ID8gMC44MiA6IGlzTmFycm93ID8gMC44OCA6IDE7XG5cbiAgICB0aGlzLmxldmVsUGlsbEJ0bi5zZXRTY2FsZShodWRTY2FsZSkuc2V0UG9zaXRpb24oc2FmZUxlZnQgKyAxMTYgKiBodWRTY2FsZSwgdG9wWSk7XG4gICAgdGhpcy5zdWJzdGFuY2VQaWxsLnNldFNjYWxlKGh1ZFNjYWxlKS5zZXRQb3NpdGlvbihjeCwgdG9wWSk7XG5cbiAgICBjb25zdCByaWdodEVkZ2UgPSB3IC0gMTY7XG4gICAgdGhpcy5tdXRlQnRuLnNldFNjYWxlKGh1ZFNjYWxlKS5zZXRQb3NpdGlvbihyaWdodEVkZ2UgLSAzNCAqIGh1ZFNjYWxlLCB0b3BZKTtcbiAgICB0aGlzLnJlc2V0QnRuLnNldFNjYWxlKGh1ZFNjYWxlKS5zZXRQb3NpdGlvbih0aGlzLm11dGVCdG4ueCAtIDgwICogaHVkU2NhbGUsIHRvcFkpO1xuICAgIHRoaXMuaGludEJ0bi5zZXRTY2FsZShodWRTY2FsZSkuc2V0UG9zaXRpb24odGhpcy5yZXNldEJ0bi54IC0gODIgKiBodWRTY2FsZSwgdG9wWSk7XG5cbiAgICBjb25zdCBzaG93U2NvcmUgPSB3ID49IDkyMDtcbiAgICB0aGlzLnNjb3JlVGV4dFxuICAgICAgLnNldFZpc2libGUoc2hvd1Njb3JlKVxuICAgICAgLnNldFNjYWxlKGh1ZFNjYWxlKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuaGludEJ0bi54IC0gNTAgKiBodWRTY2FsZSwgdG9wWSk7XG5cbiAgICAvLyBUb2FzdCBiZWxvdyB0b3AgYmFyXG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgdG9wSCArIDM0KS5zZXRTY2FsZShodWRTY2FsZSk7XG5cbiAgICAvLyAtLS0gQk9UVE9NIERPQ0sgLS0tXG4gICAgY29uc3QgZG9ja0ggPSBpc1Nob3J0ID8gMTI0IDogMTY0O1xuICAgIGNvbnN0IGRvY2tUb3AgPSBoIC0gZG9ja0g7XG4gICAgdGhpcy5kb2NrQmcuY2xlYXIoKTtcbiAgICB0aGlzLmRvY2tCZy5maWxsU3R5bGUoMHgwODExMWUsIDAuOTIpO1xuICAgIHRoaXMuZG9ja0JnLmZpbGxSZWN0KDAsIGRvY2tUb3AsIHcsIGRvY2tIKTtcbiAgICB0aGlzLmRvY2tCZy5saW5lU3R5bGUoMiwgMHgxZTNhNWYsIDAuOTUpO1xuICAgIHRoaXMuZG9ja0JnLmxpbmVCZXR3ZWVuKDAsIGRvY2tUb3AsIHcsIGRvY2tUb3ApO1xuXG4gICAgdGhpcy5kb2NrSGludFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgZG9ja1RvcCArIChpc1Nob3J0ID8gMTQgOiAxOCkpXG4gICAgICAuc2V0U2NhbGUoaXNTaG9ydCA/IDAuODUgOiAxKTtcblxuICAgIC8vIC0tLSBQTEFZRklFTEQgU1RBR0UgKGJldHdlZW4gdG9wSCBhbmQgZG9ja1RvcCkgLS0tXG4gICAgY29uc3Qgc3RhZ2VUb3AgPSB0b3BIICsgMTI7XG4gICAgY29uc3Qgc3RhZ2VIID0gZG9ja1RvcCAtIHN0YWdlVG9wO1xuICAgIHRoaXMucmFpbFkgPSBzdGFnZVRvcCArIHN0YWdlSCAqIChpc1Nob3J0ID8gMC41MiA6IDAuNjIpO1xuXG4gICAgY29uc3QgcHJvcFNjYWxlID0gTWF0aC5taW4oMC40MiwgTWF0aC5tYXgoMC4yNCwgKE1hdGgubWluKHcsIHN0YWdlSCAqIDIuMikgLyAxMTAwKSAqIDAuNDQpKTtcbiAgICBjb25zdCBkZXBvdFggPSBNYXRoLm1heCh3ICogMC4xMjUsIDkyICogKHByb3BTY2FsZSAvIDAuMzQpKTtcbiAgICBjb25zdCByZWFjdG9yWCA9IE1hdGgubWluKHcgKiAwLjg3NSwgdyAtIDkyICogKHByb3BTY2FsZSAvIDAuMzQpKTtcblxuICAgIC8vIEFsaWduIGRlcG90ICYgcmVhY3RvciBib3R0b20gc28gdGhlaXIgcmFpbCBkZWNrcyBtZWV0IHJhaWxZXG4gICAgdGhpcy5kZXBvdFNwcml0ZS5zZXRQb3NpdGlvbihkZXBvdFgsIHRoaXMucmFpbFkgKyA2OCAqIHByb3BTY2FsZSkuc2V0U2NhbGUocHJvcFNjYWxlKTtcbiAgICB0aGlzLnJlYWN0b3JTcHJpdGUuc2V0UG9zaXRpb24ocmVhY3RvclgsIHRoaXMucmFpbFkgKyA0MiAqIHByb3BTY2FsZSkuc2V0U2NhbGUocHJvcFNjYWxlKTtcblxuICAgIC8vIFN0YXRpb24gYmFkZ2VzIGNsZWFubHkgcG9zaXRpb25lZCB3ZWxsIGFib3ZlIGRlcG90ICYgcmVhY3RvclxuICAgIGNvbnN0IGJhZGdlU2NhbGUgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLjcyLCB3IC8gMTEyMCkpO1xuICAgIGNvbnN0IGJhZGdlWSA9IE1hdGgubWF4KHN0YWdlVG9wICsgMzIsIHRoaXMucmFpbFkgLSAyMzAgKiBwcm9wU2NhbGUpO1xuICAgIHRoaXMuZGVwb3RCYWRnZS5zZXRQb3NpdGlvbihNYXRoLm1heChkZXBvdFgsIDk0ICogYmFkZ2VTY2FsZSArIDEyKSwgYmFkZ2VZKS5zZXRTY2FsZShiYWRnZVNjYWxlKTtcbiAgICB0aGlzLnJlYWN0b3JCYWRnZS5zZXRQb3NpdGlvbihNYXRoLm1pbihyZWFjdG9yWCwgdyAtIDk0ICogYmFkZ2VTY2FsZSAtIDEyKSwgYmFkZ2VZKS5zZXRTY2FsZShiYWRnZVNjYWxlKTtcblxuICAgIC8vIEJyaWRnZSBnYXAgYmV0d2VlbiBkZXBvdCByaWdodCBkZWNrIGFuZCByZWFjdG9yIGxlZnQgZGVja1xuICAgIGNvbnN0IGdhcExlZnQgPSBkZXBvdFggKyAxMTIgKiBwcm9wU2NhbGU7XG4gICAgY29uc3QgZ2FwUmlnaHQgPSByZWFjdG9yWCAtIDEwOCAqIHByb3BTY2FsZTtcbiAgICBjb25zdCBnYXBXID0gTWF0aC5tYXgoMjIwLCBnYXBSaWdodCAtIGdhcExlZnQpO1xuXG4gICAgLy8gQ29tcHV0ZSBicmlkZ2UgdGlsZSBzY2FsZSBzbyBzbG90cyBmaXQgY29tZm9ydGFibHkgd2l0aCBzcGFjaW5nXG4gICAgY29uc3Qgc2xvdENvdW50ID0gdGhpcy5zbG90cy5sZW5ndGg7XG4gICAgY29uc3QgbXVsdFNwYWNlID0gc2xvdENvdW50ID4gMSA/IDQ0IDogMDtcbiAgICBjb25zdCBtYXhTbG90VyA9IChnYXBXIC0gbXVsdFNwYWNlICogKHNsb3RDb3VudCAtIDEpIC0gMjQpIC8gc2xvdENvdW50O1xuICAgIGNvbnN0IG1heFNsb3RIID0gTWF0aC5taW4oc3RhZ2VIICogMC40MiwgaXNTaG9ydCA/IDgyIDogMTI4KTtcbiAgICB0aGlzLnRpbGVTY2FsZSA9IE1hdGgubWluKDEsIG1heFNsb3RXIC8gVElMRV9MT0dJQ0FMX1csIG1heFNsb3RIIC8gVElMRV9MT0dJQ0FMX0gpO1xuICAgIGNvbnN0IHNsb3RXID0gVElMRV9MT0dJQ0FMX1cgKiB0aGlzLnRpbGVTY2FsZTtcbiAgICBjb25zdCBzbG90SCA9IFRJTEVfTE9HSUNBTF9IICogdGhpcy50aWxlU2NhbGU7XG5cbiAgICAvLyBQb3NpdGlvbiBicmlkZ2Ugc2xvdHMgY2VudGVyZWQgaW4gdGhlIGNoYXNtLCB0b3AgcmFpbCBhbGlnbmVkIHRvIHJhaWxZXG4gICAgY29uc3QgdG90YWxTbG90c1cgPSBzbG90Q291bnQgKiBzbG90VyArIChzbG90Q291bnQgLSAxKSAqIG11bHRTcGFjZTtcbiAgICBjb25zdCBzdGFydFNsb3RYID0gY3ggLSB0b3RhbFNsb3RzVyAvIDIgKyBzbG90VyAvIDI7XG4gICAgY29uc3Qgc2xvdENlbnRlclkgPSB0aGlzLnJhaWxZICsgc2xvdEggKiAwLjQ2O1xuXG4gICAgLy8gRHJhdyBzdHJ1Y3R1cmFsIHN1cHBvcnQgcGllcnMgYW5kIGRlcG90L3JlYWN0b3IgY29ubmVjdG9yIHJhaWxzXG4gICAgdGhpcy5zdGFnZVJhaWxzR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5zdGFnZVJhaWxzR2Z4LmZpbGxTdHlsZSgweDFlMjkzYiwgMC45NSk7XG4gICAgdGhpcy5zdGFnZVJhaWxzR2Z4LmZpbGxSZWN0KGRlcG90WCArIDQwICogcHJvcFNjYWxlLCB0aGlzLnJhaWxZIC0gNCwgc3RhcnRTbG90WCAtIHNsb3RXIC8gMiAtIChkZXBvdFggKyA0MCAqIHByb3BTY2FsZSksIDEyKTtcbiAgICB0aGlzLnN0YWdlUmFpbHNHZnguZmlsbFJlY3Qoc3RhcnRTbG90WCArIHRvdGFsU2xvdHNXIC0gc2xvdFcgLyAyLCB0aGlzLnJhaWxZIC0gNCwgKHJlYWN0b3JYIC0gMzAgKiBwcm9wU2NhbGUpIC0gKHN0YXJ0U2xvdFggKyB0b3RhbFNsb3RzVyAtIHNsb3RXIC8gMiksIDEyKTtcbiAgICB0aGlzLnN0YWdlUmFpbHNHZnguZmlsbFN0eWxlKDB4MjJkM2VlLCAwLjkpO1xuICAgIHRoaXMuc3RhZ2VSYWlsc0dmeC5maWxsUmVjdChkZXBvdFggKyA0MCAqIHByb3BTY2FsZSwgdGhpcy5yYWlsWSAtIDIsIHN0YXJ0U2xvdFggLSBzbG90VyAvIDIgLSAoZGVwb3RYICsgNDAgKiBwcm9wU2NhbGUpLCAzKTtcbiAgICB0aGlzLnN0YWdlUmFpbHNHZnguZmlsbFJlY3Qoc3RhcnRTbG90WCArIHRvdGFsU2xvdHNXIC0gc2xvdFcgLyAyLCB0aGlzLnJhaWxZIC0gMiwgKHJlYWN0b3JYIC0gMzAgKiBwcm9wU2NhbGUpIC0gKHN0YXJ0U2xvdFggKyB0b3RhbFNsb3RzVyAtIHNsb3RXIC8gMiksIDMpO1xuXG4gICAgdGhpcy5zbG90cy5mb3JFYWNoKChzbG90LCBpKSA9PiB7XG4gICAgICBzbG90LnggPSBzdGFydFNsb3RYICsgaSAqIChzbG90VyArIG11bHRTcGFjZSk7XG4gICAgICBzbG90LnkgPSBzbG90Q2VudGVyWTtcbiAgICAgIHNsb3QudyA9IHNsb3RXO1xuICAgICAgc2xvdC5oID0gc2xvdEg7XG4gICAgICB0aGlzLmRyYXdTbG90T3V0bGluZShzbG90LCBmYWxzZSk7XG4gICAgICBzbG90LmxhYmVsLnNldFBvc2l0aW9uKHNsb3QueCwgc2xvdC55KS5zZXRTY2FsZShNYXRoLm1heCgwLjc1LCB0aGlzLnRpbGVTY2FsZSkpO1xuICAgICAgc2xvdC5sYWJlbC5zZXRWaXNpYmxlKHNsb3QudGlsZSA9PT0gbnVsbCk7XG5cbiAgICAgIGlmIChzbG90LnRpbGUpIHtcbiAgICAgICAgc2xvdC50aWxlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSkuc2V0U2NhbGUodGhpcy50aWxlU2NhbGUpO1xuICAgICAgfVxuXG4gICAgICBpZiAoaSA+IDAgJiYgdGhpcy5tdWx0RG90c1tpIC0gMV0pIHtcbiAgICAgICAgdGhpcy5tdWx0RG90c1tpIC0gMV0uc2V0UG9zaXRpb24oc2xvdC54IC0gc2xvdFcgLyAyIC0gbXVsdFNwYWNlIC8gMiwgc2xvdC55KS5zZXRTY2FsZSh0aGlzLnRpbGVTY2FsZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSb2JvdCBzdGFydCAmIHN0b3AgcG9zaXRpb25zXG4gICAgdGhpcy5kZXBvdFN0YXJ0WCA9IGRlcG90WCArIDg2ICogcHJvcFNjYWxlO1xuICAgIHRoaXMucmVhY3RvclN0b3BYID0gcmVhY3RvclggLSA3OCAqIHByb3BTY2FsZTtcbiAgICBjb25zdCByb2JvdFNjYWxlID0gcHJvcFNjYWxlICogMC42NjtcbiAgICB0aGlzLnJvYm90U3ByaXRlLnNldFNjYWxlKHJvYm90U2NhbGUpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYnVpbGRpbmcnKSB7XG4gICAgICB0aGlzLnJvYm90U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuZGVwb3RTdGFydFgsIHRoaXMucmFpbFkgLSAyKTtcbiAgICAgIGFwcFN0YXRlLnJ1bnRpbWUucGxheWVyLnggPSB0aGlzLnJvYm90U3ByaXRlLng7XG4gICAgICBhcHBTdGF0ZS5ydW50aW1lLnBsYXllci55ID0gdGhpcy5yb2JvdFNwcml0ZS55O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJvYm90U3ByaXRlLnkgPSB0aGlzLnJhaWxZIC0gMjtcbiAgICB9XG4gICAgdGhpcy5jYXJnb0JhZGdlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5yb2JvdFNwcml0ZS54LCB0aGlzLnJvYm90U3ByaXRlLnkgLSAxNjAgKiByb2JvdFNjYWxlIC0gMTYpXG4gICAgICAuc2V0U2NhbGUoYmFkZ2VTY2FsZSlcbiAgICAgIC5zZXRWaXNpYmxlKHRoaXMucGhhc2UgPT09ICdydW5uaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnZGVyYWlsZWQnKTtcblxuICAgIC8vIC0tLSBUUkFZIFRJTEVTICYgTEFVTkNIIEJVVFRPTiAtLS1cbiAgICBjb25zdCBsYXVuY2hTY2FsZSA9IGlzU2hvcnQgPyAwLjggOiBpc05hcnJvdyA/IDAuODggOiAxO1xuICAgIGNvbnN0IGxhdW5jaFcgPSAyMDYgKiBsYXVuY2hTY2FsZTtcbiAgICBjb25zdCBsYXVuY2hYID0gdyAtIGxhdW5jaFcgLyAyIC0gMjA7XG4gICAgY29uc3QgZG9ja0NlbnRlclkgPSBkb2NrVG9wICsgZG9ja0ggKiAwLjU3O1xuICAgIHRoaXMubGF1bmNoQnRuLnNldFBvc2l0aW9uKGxhdW5jaFgsIGRvY2tDZW50ZXJZKS5zZXRTY2FsZShsYXVuY2hTY2FsZSk7XG5cbiAgICAvLyBUcmF5IGFyZWEgc3BhbnMgbGVmdCBlZGdlIHRvIGxhdW5jaCBidXR0b24gbGVmdCBlZGdlXG4gICAgY29uc3QgdHJheUFyZWFMZWZ0ID0gMjA7XG4gICAgY29uc3QgdHJheUFyZWFSaWdodCA9IGxhdW5jaFggLSBsYXVuY2hXIC8gMiAtIDIwO1xuICAgIGNvbnN0IHRyYXlBcmVhVyA9IE1hdGgubWF4KDI0MCwgdHJheUFyZWFSaWdodCAtIHRyYXlBcmVhTGVmdCk7XG4gICAgY29uc3QgdGlsZUNvdW50ID0gTWF0aC5tYXgoMSwgdGhpcy50aWxlcy5sZW5ndGgpO1xuICAgIGNvbnN0IHRyYXlTY2FsZSA9IE1hdGgubWluKFxuICAgICAgdGhpcy50aWxlU2NhbGUsXG4gICAgICAoZG9ja0ggLSAoaXNTaG9ydCA/IDM0IDogNDYpKSAvIFRJTEVfTE9HSUNBTF9ILFxuICAgICAgKHRyYXlBcmVhVyAtICh0aWxlQ291bnQgLSAxKSAqIDE0KSAvICh0aWxlQ291bnQgKiBUSUxFX0xPR0lDQUxfVylcbiAgICApO1xuICAgIGNvbnN0IHRyYXlTdGVwID0gVElMRV9MT0dJQ0FMX1cgKiB0cmF5U2NhbGUgKyAxNDtcbiAgICBjb25zdCB0b3RhbFRyYXlXID0gdGlsZUNvdW50ICogVElMRV9MT0dJQ0FMX1cgKiB0cmF5U2NhbGUgKyAodGlsZUNvdW50IC0gMSkgKiAxNDtcbiAgICBjb25zdCB0cmF5U3RhcnRYID0gdHJheUFyZWFMZWZ0ICsgKHRyYXlBcmVhVyAtIHRvdGFsVHJheVcpIC8gMiArIChUSUxFX0xPR0lDQUxfVyAqIHRyYXlTY2FsZSkgLyAyO1xuICAgIHRoaXMudHJheVkgPSBkb2NrQ2VudGVyWTtcblxuICAgIHRoaXMudGlsZXMuZm9yRWFjaCgodGlsZSwgaWR4KSA9PiB7XG4gICAgICB0aWxlLmhvbWVYID0gdHJheVN0YXJ0WCArIGlkeCAqIHRyYXlTdGVwO1xuICAgICAgdGlsZS5ob21lWSA9IHRoaXMudHJheVk7XG4gICAgICBpZiAodGlsZS5zbG90SW5kZXggPT09IG51bGwpIHtcbiAgICAgICAgdGlsZS5jb250YWluZXIuc2V0UG9zaXRpb24odGlsZS5ob21lWCwgdGlsZS5ob21lWSkuc2V0U2NhbGUodHJheVNjYWxlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlLWNlbnRlciBhbnkgYWN0aXZlIG1vZGFsIG92ZXJsYXlzXG4gICAgaWYgKHRoaXMuaGludE92ZXJsYXkpIHRoaXMuaGludE92ZXJsYXkuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShNYXRoLm1pbigxLCB3IC8gNjgwLCBoIC8gNDIwKSk7XG4gICAgaWYgKHRoaXMubGV2ZWxPdmVybGF5KSB0aGlzLmxldmVsT3ZlcmxheS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKE1hdGgubWluKDEsIHcgLyA3NjAsIGggLyA0ODApKTtcbiAgICBpZiAodGhpcy52aWN0b3J5T3ZlcmxheSkgdGhpcy52aWN0b3J5T3ZlcmxheS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKE1hdGgubWluKDEsIHcgLyA2ODAsIGggLyA0MjApKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Nsb3RPdXRsaW5lKHNsb3Q6IFNsb3RWaXN1YWwsIGFjdGl2ZUhvdmVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgc2xvdC5nZnguY2xlYXIoKTtcbiAgICBjb25zdCB4ID0gc2xvdC54IC0gc2xvdC53IC8gMjtcbiAgICBjb25zdCB5ID0gc2xvdC55IC0gc2xvdC5oIC8gMjtcbiAgICBzbG90LmdmeC5maWxsU3R5bGUoYWN0aXZlSG92ZXIgPyAweDBlNzQ5MCA6IDB4MGIxNzI2LCBhY3RpdmVIb3ZlciA/IDAuNDUgOiAwLjcyKTtcbiAgICBzbG90LmdmeC5maWxsUm91bmRlZFJlY3QoeCwgeSwgc2xvdC53LCBzbG90LmgsIDEyKTtcbiAgICBzbG90LmdmeC5saW5lU3R5bGUoYWN0aXZlSG92ZXIgPyAzIDogMiwgYWN0aXZlSG92ZXIgPyAweDY3ZThmOSA6IDB4MzhiZGY4LCBhY3RpdmVIb3ZlciA/IDEgOiAwLjY1KTtcbiAgICBzbG90LmdmeC5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCBzbG90LncsIHNsb3QuaCwgMTIpO1xuICB9XG5cbiAgLy8gLS0tIFRJTEUgSU5URVJBQ1RJT04gLS0tXG5cbiAgcHJpdmF0ZSBoYW5kbGVUaWxlQ2xpY2sodGlsZTogQnJpZGdlVGlsZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGRpbmcnKSByZXR1cm47XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAodGlsZS5zbG90SW5kZXggIT09IG51bGwpIHtcbiAgICAgIC8vIENsaWNraW5nIGEgcGxhY2VkIHRpbGUgZmxpcHMgaXQhXG4gICAgICB0aGlzLmhhbmRsZVRpbGVGbGlwKHRpbGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENsaWNraW5nIGEgdHJheSB0aWxlIHNuYXBzIGl0IGludG8gdGhlIGZpcnN0IGVtcHR5IHNsb3RcbiAgICBjb25zdCBlbXB0eVNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMudGlsZSA9PT0gbnVsbCk7XG4gICAgaWYgKGVtcHR5U2xvdCkge1xuICAgICAgdGhpcy5zbmFwVGlsZVRvU2xvdCh0aWxlLCBlbXB0eVNsb3QpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQWxsIGJyaWRnZSBzbG90cyBmdWxsIFx1MjAxNCB0YXAgXHUwMEQ3IG9uIGEgdGlsZSB0byBzd2FwIScsICdpbmZvJywgMTgwMCk7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCgnc2Z4X2NsaWNrJywgMC40KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRpbGVGbGlwKHRpbGU6IEJyaWRnZVRpbGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkaW5nJykgcmV0dXJuO1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfZmxpcCcsIDAuNjUpO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gdGlsZTtcbiAgICB0aWxlLmZsaXBBbmltYXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUaWxlRHJhZ1N0YXJ0KHRpbGU6IEJyaWRnZVRpbGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkaW5nJykgcmV0dXJuO1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gdGlsZTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGlsZURyYWdNb3ZlKF90aWxlOiBCcmlkZ2VUaWxlLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGRpbmcnKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGNvbnN0IG92ZXIgPSBNYXRoLmFicyh4IC0gc2xvdC54KSA8IHNsb3QudyAqIDAuNiAmJiBNYXRoLmFicyh5IC0gc2xvdC55KSA8IHNsb3QuaCAqIDAuNzU7XG4gICAgICB0aGlzLmRyYXdTbG90T3V0bGluZShzbG90LCBvdmVyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRpbGVEcmFnRW5kKHRpbGU6IEJyaWRnZVRpbGUsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIHRoaXMuZHJhd1Nsb3RPdXRsaW5lKHNsb3QsIGZhbHNlKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdidWlsZGluZycpIHtcbiAgICAgIHRoaXMucmV0dXJuVGlsZVRvQ3VycmVudEFuY2hvcih0aWxlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBkcm9wcGVkIG92ZXIgYSBicmlkZ2Ugc2xvdFxuICAgIGxldCBiZXN0U2xvdDogU2xvdFZpc3VhbCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHggLSBzbG90LngpO1xuICAgICAgY29uc3QgZHkgPSBNYXRoLmFicyh5IC0gc2xvdC55KTtcbiAgICAgIGlmIChkeCA8IHNsb3QudyAqIDAuNjUgJiYgZHkgPCBzbG90LmggKiAwLjg1KSB7XG4gICAgICAgIGNvbnN0IGQgPSBkeCArIGR5O1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3RTbG90ID0gc2xvdDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChiZXN0U2xvdCkge1xuICAgICAgLy8gSWYgdGlsZSB3YXMgaW4gYW5vdGhlciBzbG90LCB2YWNhdGUgb2xkIHNsb3RcbiAgICAgIGlmICh0aWxlLnNsb3RJbmRleCAhPT0gbnVsbCAmJiB0aWxlLnNsb3RJbmRleCAhPT0gYmVzdFNsb3QuaW5kZXgpIHtcbiAgICAgICAgY29uc3Qgb2xkU2xvdCA9IHRoaXMuc2xvdHNbdGlsZS5zbG90SW5kZXhdO1xuICAgICAgICBpZiAoYmVzdFNsb3QudGlsZSkge1xuICAgICAgICAgIC8vIFN3YXAgdGlsZXMhXG4gICAgICAgICAgY29uc3Qgb3RoZXIgPSBiZXN0U2xvdC50aWxlO1xuICAgICAgICAgIG9sZFNsb3QudGlsZSA9IG90aGVyO1xuICAgICAgICAgIG90aGVyLnNldFBsYWNlZFN0YXRlKG9sZFNsb3QuaW5kZXgpO1xuICAgICAgICAgIHRoaXMuYW5pbWF0ZVRpbGVUbyhvdGhlciwgb2xkU2xvdC54LCBvbGRTbG90LnksIHRoaXMudGlsZVNjYWxlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBvbGRTbG90LnRpbGUgPSBudWxsO1xuICAgICAgICAgIG9sZFNsb3QubGFiZWwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChiZXN0U2xvdC50aWxlICYmIGJlc3RTbG90LnRpbGUgIT09IHRpbGUpIHtcbiAgICAgICAgLy8gQnVtcCBleGlzdGluZyB0aWxlIGJhY2sgdG8gdHJheVxuICAgICAgICB0aGlzLnJldHVyblRpbGVUb1RyYXkoYmVzdFNsb3QudGlsZSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNuYXBUaWxlVG9TbG90KHRpbGUsIGJlc3RTbG90KTtcbiAgICB9IGVsc2UgaWYgKHRpbGUuc2xvdEluZGV4ICE9PSBudWxsICYmIHkgPiB0aGlzLnJhaWxZICsgdGhpcy5zbG90c1swXS5oICogMC45KSB7XG4gICAgICAvLyBEcmFnZ2VkIGRvd24gdG8gdHJheSAtPiByZW1vdmUgZnJvbSBzbG90XG4gICAgICB0aGlzLnJldHVyblRpbGVUb1RyYXkodGlsZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmV0dXJuVGlsZVRvQ3VycmVudEFuY2hvcih0aWxlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNuYXBUaWxlVG9TbG90KHRpbGU6IEJyaWRnZVRpbGUsIHNsb3Q6IFNsb3RWaXN1YWwpOiB2b2lkIHtcbiAgICBzbG90LnRpbGUgPSB0aWxlO1xuICAgIHNsb3QubGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGlsZS5zZXRQbGFjZWRTdGF0ZShzbG90LmluZGV4KTtcbiAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IHRpbGU7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3NmeF9zbmFwJywgMC43KTtcbiAgICB0aGlzLmFuaW1hdGVUaWxlVG8odGlsZSwgc2xvdC54LCBzbG90LnksIHRoaXMudGlsZVNjYWxlLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuVGlsZVRvVHJheSh0aWxlOiBCcmlkZ2VUaWxlLCBzaWxlbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGRpbmcnICYmICFzaWxlbnQpIHJldHVybjtcbiAgICBpZiAodGlsZS5zbG90SW5kZXggIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3RpbGUuc2xvdEluZGV4XTtcbiAgICAgIGlmIChzbG90ICYmIHNsb3QudGlsZSA9PT0gdGlsZSkge1xuICAgICAgICBzbG90LnRpbGUgPSBudWxsO1xuICAgICAgICBzbG90LmxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRpbGUuc2V0UGxhY2VkU3RhdGUobnVsbCk7XG4gICAgdGlsZS5jbGVhckNhbmNlbFNsYXNoKCk7XG4gICAgaWYgKCFzaWxlbnQpIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjQ1KTtcbiAgICBjb25zdCB0cmF5U2NhbGUgPSB0aGlzLmNvbXB1dGVUcmF5U2NhbGUoKTtcbiAgICB0aGlzLmFuaW1hdGVUaWxlVG8odGlsZSwgdGlsZS5ob21lWCwgdGlsZS5ob21lWSwgdHJheVNjYWxlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuVGlsZVRvQ3VycmVudEFuY2hvcih0aWxlOiBCcmlkZ2VUaWxlKTogdm9pZCB7XG4gICAgaWYgKHRpbGUuc2xvdEluZGV4ICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1t0aWxlLnNsb3RJbmRleF07XG4gICAgICB0aGlzLmFuaW1hdGVUaWxlVG8odGlsZSwgc2xvdC54LCBzbG90LnksIHRoaXMudGlsZVNjYWxlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbmltYXRlVGlsZVRvKHRpbGUsIHRpbGUuaG9tZVgsIHRpbGUuaG9tZVksIHRoaXMuY29tcHV0ZVRyYXlTY2FsZSgpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVUcmF5U2NhbGUoKTogbnVtYmVyIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0NTA7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB3IDwgOTAwO1xuICAgIGNvbnN0IGRvY2tIID0gaXNTaG9ydCA/IDEyNCA6IDE2NDtcbiAgICBjb25zdCBsYXVuY2hTY2FsZSA9IGlzU2hvcnQgPyAwLjggOiBpc05hcnJvdyA/IDAuODggOiAxO1xuICAgIGNvbnN0IGxhdW5jaFcgPSAyMDYgKiBsYXVuY2hTY2FsZTtcbiAgICBjb25zdCB0cmF5QXJlYVcgPSBNYXRoLm1heCgyNDAsIHcgLSBsYXVuY2hXIC0gNjApO1xuICAgIGNvbnN0IHRpbGVDb3VudCA9IE1hdGgubWF4KDEsIHRoaXMudGlsZXMubGVuZ3RoKTtcbiAgICByZXR1cm4gTWF0aC5taW4oXG4gICAgICB0aGlzLnRpbGVTY2FsZSxcbiAgICAgIChkb2NrSCAtIChpc1Nob3J0ID8gMzQgOiA0NikpIC8gVElMRV9MT0dJQ0FMX0gsXG4gICAgICAodHJheUFyZWFXIC0gKHRpbGVDb3VudCAtIDEpICogMTQpIC8gKHRpbGVDb3VudCAqIFRJTEVfTE9HSUNBTF9XKVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGFuaW1hdGVUaWxlVG8oXG4gICAgdGlsZTogQnJpZGdlVGlsZSxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHNjYWxlOiBudW1iZXIsXG4gICAgYm91bmNlID0gZmFsc2VcbiAgKTogdm9pZCB7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRpbGUuY29udGFpbmVyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGlsZS5jb250YWluZXIsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHNjYWxlWDogc2NhbGUsXG4gICAgICBzY2FsZVk6IHNjYWxlLFxuICAgICAgZHVyYXRpb246IGJvdW5jZSA/IDE5MCA6IDE2MCxcbiAgICAgIGVhc2U6IGJvdW5jZSA/ICdCYWNrLmVhc2VPdXQnIDogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICAvLyAtLS0gUFJPR1JBTU1BVElDIEhFTFBFUlMgRk9SIFdJTkRPVy5HQU1FIC0tLVxuXG4gIHB1YmxpYyBwbGFjZVRyYXlUaWxlQnlJbmRleCh0aWxlSW5kZXg6IG51bWJlciwgc2xvdEluZGV4PzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdidWlsZGluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB0aWxlID0gdGhpcy50aWxlc1t0aWxlSW5kZXhdO1xuICAgIGlmICghdGlsZSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNsb3QgPVxuICAgICAgc2xvdEluZGV4ICE9PSB1bmRlZmluZWQgPyB0aGlzLnNsb3RzW3Nsb3RJbmRleF0gOiB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMudGlsZSA9PT0gbnVsbCk7XG4gICAgaWYgKCFzbG90KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHNsb3QudGlsZSAmJiBzbG90LnRpbGUgIT09IHRpbGUpIHtcbiAgICAgIHRoaXMucmV0dXJuVGlsZVRvVHJheShzbG90LnRpbGUsIHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnNuYXBUaWxlVG9TbG90KHRpbGUsIHNsb3QpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGZsaXBTbG90VGlsZShzbG90SW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGRpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoIXNsb3QgfHwgIXNsb3QudGlsZSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuaGFuZGxlVGlsZUZsaXAoc2xvdC50aWxlKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8vIC0tLSBSQUlMQ0FSIExBVU5DSCAmIERJTUVOU0lPTkFMIEFOQUxZU0lTIFNJTVVMQVRJT04gLS0tXG5cbiAgcHVibGljIGxhdW5jaFJhaWxjYXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdidWlsZGluZycpIHJldHVybiBmYWxzZTtcbiAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmNsb3NlQWxsT3ZlcmxheXMoKTtcblxuICAgIC8vIEVuc3VyZSBldmVyeSBicmlkZ2Ugc2xvdCBoYXMgYSB0aWxlXG4gICAgY29uc3QgZW1wdHlTbG90ID0gdGhpcy5zbG90cy5maW5kKChzKSA9PiBzLnRpbGUgPT09IG51bGwpO1xuICAgIGlmIChlbXB0eVNsb3QpIHtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjUpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYEZpbGwgU3RlcCAke2VtcHR5U2xvdC5pbmRleCArIDF9IGJlZm9yZSBsYXVuY2hpbmcgdGhlIHJhaWxjYXIhYCwgJ2luZm8nLCAyMDAwKTtcbiAgICAgIHRoaXMuZHJhd1Nsb3RPdXRsaW5lKGVtcHR5U2xvdCwgdHJ1ZSk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNDUwLCAoKSA9PiB0aGlzLmRyYXdTbG90T3V0bGluZShlbXB0eVNsb3QsIGZhbHNlKSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdydW5uaW5nJztcbiAgICBhcHBTdGF0ZS5ydW50aW1lLnBoYXNlID0gJ3J1bm5pbmcnO1xuICAgIHRoaXMuZHJhd0xhdW5jaEJ1dHRvbihmYWxzZSwgZmFsc2UpO1xuXG4gICAgLy8gUmVzZXQgcnVubmluZyBkaW1lbnNpb25hbCB2YWx1ZVxuICAgIHRoaXMucnVubmluZ1ZhbHVlID0gdGhpcy5jdXJyZW50TGV2ZWwuc3RhcnRWYWx1ZTtcbiAgICB0aGlzLnJ1bm5pbmdVbml0ID0gdGhpcy5jdXJyZW50TGV2ZWwuc3RhcnRVbml0O1xuICAgIHRoaXMudXBkYXRlQ2FyZ29CYWRnZSh0aGlzLnJ1bm5pbmdWYWx1ZSwgdGhpcy5ydW5uaW5nVW5pdCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIHMudGlsZT8uY2xlYXJDYW5jZWxTbGFzaCgpO1xuICAgIH1cblxuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfbGF1bmNoJywgMC43KTtcbiAgICB0aGlzLnJvYm90U3ByaXRlLnBsYXkoJ3JvYm90X3JpZGUnKTtcblxuICAgIHRoaXMuYWR2YW5jZVRvU2xvdCgwKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvU2xvdChzbG90SWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoc2xvdElkeCA+PSB0aGlzLnNsb3RzLmxlbmd0aCkge1xuICAgICAgdGhpcy5kcml2ZVRvUmVhY3RvcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3Nsb3RJZHhdO1xuICAgIGNvbnN0IHRhcmdldFggPSBzbG90Lng7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5yb2JvdFNwcml0ZSxcbiAgICAgIHg6IHRhcmdldFgsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgIG9uVXBkYXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3luY0NhcmdvVG9Sb2JvdCgpO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5ldmFsdWF0ZVNsb3Qoc2xvdElkeCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZVNsb3Qoc2xvdElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbc2xvdElkeF07XG4gICAgY29uc3QgdGlsZSA9IHNsb3QudGlsZTtcbiAgICBpZiAoIXRpbGUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckRlcmFpbG1lbnQoc2xvdElkeCwgJ0JyaWRnZSBnYXAgYWhlYWQhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgeyBudW0sIGRlbiB9ID0gdGlsZS5nZXRUZXJtcygpO1xuXG4gICAgaWYgKHRoaXMucnVubmluZ1VuaXQgPT09IGRlbi51bml0KSB7XG4gICAgICAvLyBTVUNDRVNTRlVMIFVOSVQgQ0FOQ0VMTEFUSU9OIVxuICAgICAgY29uc3QgY2FuY2VsZWRVbml0ID0gdGhpcy5ydW5uaW5nVW5pdDtcbiAgICAgIGNvbnN0IG5leHRWYWx1ZSA9ICh0aGlzLnJ1bm5pbmdWYWx1ZSAqIG51bS52YWx1ZSkgLyBkZW4udmFsdWU7XG4gICAgICBjb25zdCBuZXh0VW5pdCA9IG51bS51bml0O1xuXG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCgnc2Z4X2NhbmNlbCcsIDAuNzUpO1xuICAgICAgdGlsZS5zaG93Q2FuY2VsU2xhc2goY2FuY2VsZWRVbml0KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChzbG90LngsIHRoaXMucmFpbFkgLSAxMiwgMHgzNGQzOTksIDE4KTtcblxuICAgICAgLy8gRmxhc2ggYnJpZ2h0IGdyZWVuIGRpbWVuc2lvbmFsIG51bWJlciBmbG9hdGluZyBhYm92ZSB0aGUgYnJpZGdlIVxuICAgICAgY29uc3QgZm9ybWF0dGVkTmV4dCA9IGAke2Zvcm1hdFNjaShuZXh0VmFsdWUpfSAke25leHRVbml0fWA7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdHcmVlbk51bWJlcihzbG90LngsIHRoaXMucmFpbFkgLSA3MCwgYCR7Y2FuY2VsZWRVbml0fSBjYW5jZWxlZCFgLCBgXHUyMTkyICR7Zm9ybWF0dGVkTmV4dH1gKTtcblxuICAgICAgdGhpcy5ydW5uaW5nVmFsdWUgPSBuZXh0VmFsdWU7XG4gICAgICB0aGlzLnJ1bm5pbmdVbml0ID0gbmV4dFVuaXQ7XG4gICAgICB0aGlzLnVwZGF0ZUNhcmdvQmFkZ2UodGhpcy5ydW5uaW5nVmFsdWUsIHRoaXMucnVubmluZ1VuaXQpO1xuXG4gICAgICAvLyBCcmllZiBjcmlzcCBiZWF0IHRvIGxldCB0aGUgc3R1ZGVudCByZWFkIHRoZSBjYW5jZWxsYXRpb25cbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg1MjAsICgpID0+IHtcbiAgICAgICAgdGhpcy5hZHZhbmNlVG9TbG90KHNsb3RJZHggKyAxKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBVTklUIE1JU01BVENIIERFUkFJTE1FTlQhXG4gICAgICBjb25zdCByZWFzb24gPSBgVU5JVCBNSVNNQVRDSCEgXCIke3RoaXMucnVubmluZ1VuaXR9XCIgY2FuJ3QgY2FuY2VsIFwiJHtkZW4udW5pdH1cIiBcdTIwMTQgZmxpcCB0aWxlIWA7XG4gICAgICB0aGlzLnRyaWdnZXJEZXJhaWxtZW50KHNsb3RJZHgsIHJlYXNvbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcml2ZVRvUmVhY3RvcigpOiB2b2lkIHtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5yb2JvdFNwcml0ZSxcbiAgICAgIHg6IHRoaXMucmVhY3RvclN0b3BYLFxuICAgICAgZHVyYXRpb246IDY0MCxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zeW5jQ2FyZ29Ub1JvYm90KCk7XG4gICAgICB9LFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmV2YWx1YXRlUmVhY3RvckFycml2YWwoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlUmVhY3RvckFycml2YWwoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3QgcmVsRXJyID0gTWF0aC5hYnModGhpcy5ydW5uaW5nVmFsdWUgLSBsdmwudGFyZ2V0VmFsdWUpIC8gTWF0aC5tYXgoMWUtMTIsIGx2bC50YXJnZXRWYWx1ZSk7XG5cbiAgICBpZiAodGhpcy5ydW5uaW5nVW5pdCA9PT0gbHZsLnRhcmdldFVuaXQgJiYgcmVsRXJyIDwgMC4wMjUpIHtcbiAgICAgIC8vIFJFQUNUT1IgRlVFTEVEIVxuICAgICAgdGhpcy5waGFzZSA9ICdjb21wbGV0ZSc7XG4gICAgICBhcHBTdGF0ZS5ydW50aW1lLnBoYXNlID0gJ2NvbXBsZXRlJztcbiAgICAgIHRoaXMucm9ib3RTcHJpdGUuc3RvcCgpO1xuICAgICAgdGhpcy5yb2JvdFNwcml0ZS5zZXRGcmFtZSgwKTtcbiAgICAgIHRoaXMuY2FyZ29CYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucmVhY3RvclNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfcmVhY3RvcicsIDAuODUpO1xuXG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5yZWFjdG9yU3ByaXRlLngsIHRoaXMucmVhY3RvclNwcml0ZS55IC0gNzUsIDB4MzRkMzk5LCAzMik7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5yZWFjdG9yU3ByaXRlLngsIHRoaXMucmVhY3RvclNwcml0ZS55IC0gOTUsIDB4MjJkM2VlLCAyMCk7XG5cbiAgICAgIGNvbnN0IHB0cyA9IG1hcmtMZXZlbENvbXBsZXRlZChsdmwuaWQpO1xuICAgICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkU6ICR7YXBwU3RhdGUucnVudGltZS5zY29yZX1gKTtcblxuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDU1MCwgKCkgPT4ge1xuICAgICAgICB0aGlzLnNob3dWaWN0b3J5T3ZlcmxheShwdHMpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFdyb25nIG91dHB1dCB1bml0IGF0IHJlYWN0b3IgLT4gY2xlYXIgbGFzdCB0aWxlIGFuZCByZXRyeVxuICAgICAgY29uc3QgbGFzdElkeCA9IHRoaXMuc2xvdHMubGVuZ3RoIC0gMTtcbiAgICAgIGNvbnN0IHJlYXNvbiA9IGBXUk9ORyBPVVRQVVQhIFJlYWN0b3IgbmVlZHMgJHtsdmwudGFyZ2V0VW5pdH0sIGdvdCAke3RoaXMucnVubmluZ1VuaXR9IFx1MjAxNCB0aWxlIGNsZWFyZWQhYDtcbiAgICAgIHRoaXMudHJpZ2dlckRlcmFpbG1lbnQobGFzdElkeCwgcmVhc29uKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJEZXJhaWxtZW50KGJhZFNsb3RJZHg6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdkZXJhaWxlZCc7XG4gICAgYXBwU3RhdGUucnVudGltZS5waGFzZSA9ICdkZXJhaWxlZCc7XG4gICAgdGhpcy5yb2JvdFNwcml0ZS5zdG9wKCk7XG5cbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCgnc2Z4X2RlcmFpbCcsIDAuOCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjAwLCAwLjAwOCk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMucm9ib3RTcHJpdGUueCwgdGhpcy5yYWlsWSAtIDEwLCAweGY0M2Y1ZSwgMjQpO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnJvYm90U3ByaXRlLngsIHRoaXMucmFpbFkgLSAxMCwgMHhmYmJmMjQsIDE0KTtcblxuICAgIGNvbnN0IGJhZFNsb3QgPSB0aGlzLnNsb3RzW2JhZFNsb3RJZHhdO1xuICAgIGNvbnN0IGJhZFRpbGUgPSBiYWRTbG90Py50aWxlO1xuICAgIGlmIChiYWRUaWxlKSB7XG4gICAgICBiYWRUaWxlLnNldEhpZ2hsaWdodCgnZXJyb3InKTtcbiAgICB9XG5cbiAgICB0aGlzLnNob3dUb2FzdChtZXNzYWdlLCAnZXJyb3InLCAyODAwKTtcblxuICAgIC8vIEluc3RhbnQgY2xlYXIgb2YgdGhlIGJyb2tlbiB0aWxlIHNvIHRoZSBwbGF5ZXIgY2FuIHJldHJ5IHJpZ2h0IGF3YXlcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMzgwLCAoKSA9PiB7XG4gICAgICBpZiAoYmFkVGlsZSkge1xuICAgICAgICB0aGlzLnJldHVyblRpbGVUb1RyYXkoYmFkVGlsZSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgICAvLyBDbGVhciBhbnkgcHJldmlvdXMgZ3JlZW4gc2xhc2hlcyBzbyBuZXh0IGF0dGVtcHQgc3RhcnRzIGZyZXNoXG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgICBzLnRpbGU/LmNsZWFyQ2FuY2VsU2xhc2goKTtcbiAgICAgIH1cbiAgICAgIC8vIEdsaWRlIHJvYm90IHNtb290aGx5IGJhY2sgdG8gU3VwcGx5IERlcG90XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnJvYm90U3ByaXRlLFxuICAgICAgICB4OiB0aGlzLmRlcG90U3RhcnRYLFxuICAgICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25VcGRhdGU6ICgpID0+IHRoaXMuc3luY0NhcmdvVG9Sb2JvdCgpLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5ydW5uaW5nVmFsdWUgPSB0aGlzLmN1cnJlbnRMZXZlbC5zdGFydFZhbHVlO1xuICAgICAgICAgIHRoaXMucnVubmluZ1VuaXQgPSB0aGlzLmN1cnJlbnRMZXZlbC5zdGFydFVuaXQ7XG4gICAgICAgICAgdGhpcy51cGRhdGVDYXJnb0JhZGdlKHRoaXMucnVubmluZ1ZhbHVlLCB0aGlzLnJ1bm5pbmdVbml0KTtcbiAgICAgICAgICB0aGlzLmNhcmdvQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgdGhpcy5yb2JvdFNwcml0ZS5zZXRGcmFtZSgwKTtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ2J1aWxkaW5nJztcbiAgICAgICAgICBhcHBTdGF0ZS5ydW50aW1lLnBoYXNlID0gJ2J1aWxkaW5nJztcbiAgICAgICAgICB0aGlzLmRyYXdMYXVuY2hCdXR0b24oZmFsc2UsIHRydWUpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYXJnb1RvUm9ib3QoKTogdm9pZCB7XG4gICAgY29uc3Qgcm9ib3RTY2FsZSA9IHRoaXMucm9ib3RTcHJpdGUuc2NhbGVZO1xuICAgIHRoaXMuY2FyZ29CYWRnZS5zZXRQb3NpdGlvbih0aGlzLnJvYm90U3ByaXRlLngsIHRoaXMucm9ib3RTcHJpdGUueSAtIDE2MCAqIHJvYm90U2NhbGUgLSAxNik7XG4gICAgYXBwU3RhdGUucnVudGltZS5wbGF5ZXIueCA9IE1hdGgucm91bmQodGhpcy5yb2JvdFNwcml0ZS54KTtcbiAgICBhcHBTdGF0ZS5ydW50aW1lLnBsYXllci55ID0gTWF0aC5yb3VuZCh0aGlzLnJvYm90U3ByaXRlLnkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyh4LCB5LCAncGFydGljbGVfc3BhcmsnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDcwLCBtYXg6IDI0MCB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuOSwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDMyMCwgbWF4OiA2MjAgfSxcbiAgICAgIHRpbnQ6IGNvbG9yLFxuICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBlbWl0dGVyLnNldERlcHRoKDQ1KTtcbiAgICBlbWl0dGVyLmV4cGxvZGUoY291bnQpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg3MDAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ0dyZWVuTnVtYmVyKHg6IG51bWJlciwgeTogbnVtYmVyLCBzdWJMYWJlbDogc3RyaW5nLCB2YWx1ZUxhYmVsOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpLnNldERlcHRoKDUyKTtcblxuICAgIGNvbnN0IHZhbFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA0LCB2YWx1ZUxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM0YWRlODAnLFxuICAgICAgICBzdHJva2U6ICcjMDUyZTE2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YlR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTgsIHN1YkxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiYmY3ZDAnLFxuICAgICAgICBzdHJva2U6ICcjMDUyZTE2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJnVyA9IE1hdGgubWF4KHZhbFR4dC53aWR0aCwgc3ViVHh0LndpZHRoKSArIDI2O1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwNjRlM2IsIDAuOSk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4NGFkZTgwLCAxKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLWJnVyAvIDIsIC0zMiwgYmdXLCA1NCwgMTApO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1iZ1cgLyAyLCAtMzIsIGJnVywgNTQsIDEwKTtcblxuICAgIGMuYWRkKFtiZywgc3ViVHh0LCB2YWxUeHRdKTtcbiAgICBjLnNldFNjYWxlKDAuNik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYyxcbiAgICAgIHNjYWxlOiAxLjA0LFxuICAgICAgeTogeSAtIDM0LFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGMsXG4gICAgICAgICAgeTogeSAtIDYyLFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGRlbGF5OiA5NTAsXG4gICAgICAgICAgZHVyYXRpb246IDQ1MCxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBjLmRlc3Ryb3koKSxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tIE9WRVJMQVlTOiBISU5ULCBMRVZFTCBTRUxFQ1RPUiwgVklDVE9SWSAtLS1cblxuICBwcml2YXRlIGNsb3NlQWxsT3ZlcmxheXMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaGludE92ZXJsYXkpIHtcbiAgICAgIHRoaXMuaGludE92ZXJsYXkuZGVzdHJveSgpO1xuICAgICAgdGhpcy5oaW50T3ZlcmxheSA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmxldmVsT3ZlcmxheSkge1xuICAgICAgdGhpcy5sZXZlbE92ZXJsYXkuZGVzdHJveSgpO1xuICAgICAgdGhpcy5sZXZlbE92ZXJsYXkgPSBudWxsO1xuICAgIH1cbiAgICBpZiAodGhpcy52aWN0b3J5T3ZlcmxheSkge1xuICAgICAgdGhpcy52aWN0b3J5T3ZlcmxheS5kZXN0cm95KCk7XG4gICAgICB0aGlzLnZpY3RvcnlPdmVybGF5ID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUhpbnRPdmVybGF5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmhpbnRPdmVybGF5KSB7XG4gICAgICB0aGlzLmhpbnRPdmVybGF5LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuaGludE92ZXJsYXkgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmNsb3NlQWxsT3ZlcmxheXMoKTtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy5zY2FsZS53aWR0aCAvIDI7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAvIDI7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpLnNldERlcHRoKDcwKTtcbiAgICBjb25zdCB3ID0gNTQwO1xuICAgIGNvbnN0IGggPSAyNTA7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MGIxNjI2LCAwLjk3KTtcbiAgICBiZy5saW5lU3R5bGUoMywgMHgzOGJkZjgsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtOTQsICdNT0xFIENPTlZFUlNJT04gTUFQICYgSElOVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZm9ybXVsYSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDgsICdHcmFtcyAoZykgIFx1MjFDNCAgTW9sZXMgKG1vbCkgIFx1MjFDNCAgUGFydGljbGVzICg2LjAyMiBcdTAwRDcgMTBcdTAwQjJcdTAwQjMpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBydWxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xOCwgJ1B1dCB0aGUgdW5pdCB5b3Ugd2FudCB0byBDQU5DRUwgaW4gdGhlIERFTk9NSU5BVE9SIChib3R0b20pLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoaW50Qm9keSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAzMiwgdGhpcy5jdXJyZW50TGV2ZWwuaGludCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmMWY1ZjknLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiB3IC0gNTYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMubWFrZUh1ZEJ1dHRvbigwLCA5MiwgMTMwLCAzOCwgJ0dPVCBJVCcsIDB4MGU3NDkwLCAweDY3ZThmOSwgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgICB0aGlzLmNsb3NlQWxsT3ZlcmxheXMoKTtcbiAgICB9KTtcblxuICAgIGMuYWRkKFtiZywgdGl0bGUsIGZvcm11bGEsIHJ1bGUsIGhpbnRCb2R5LCBjbG9zZUJ0bl0pO1xuICAgIGMuc2V0U2NhbGUoTWF0aC5taW4oMSwgdGhpcy5zY2FsZS53aWR0aCAvIDYyMCwgdGhpcy5zY2FsZS5oZWlnaHQgLyAzNjApKTtcbiAgICB0aGlzLmhpbnRPdmVybGF5ID0gYztcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTGV2ZWxPdmVybGF5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxldmVsT3ZlcmxheSkge1xuICAgICAgdGhpcy5sZXZlbE92ZXJsYXkuZGVzdHJveSgpO1xuICAgICAgdGhpcy5sZXZlbE92ZXJsYXkgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmNsb3NlQWxsT3ZlcmxheXMoKTtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy5zY2FsZS53aWR0aCAvIDI7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAvIDI7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpLnNldERlcHRoKDcwKTtcbiAgICBjb25zdCB3ID0gNjQwO1xuICAgIGNvbnN0IGggPSAzNDA7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MGIxNjI2LCAwLjk3KTtcbiAgICBiZy5saW5lU3R5bGUoMywgMHgzOGJkZjgsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTM4LCAnU0VMRUNUIENIRU1JU1RSWSBMRVZFTCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2JnLCB0aXRsZV0pO1xuXG4gICAgY29uc3QgY29scyA9IDI7XG4gICAgY29uc3QgY2FyZFcgPSAyNzY7XG4gICAgY29uc3QgY2FyZEggPSA0ODtcbiAgICBjb25zdCBnYXBYID0gMTg7XG4gICAgY29uc3QgZ2FwWSA9IDEyO1xuICAgIGNvbnN0IHN0YXJ0WCA9IC0oY2FyZFcgKyBnYXBYKSAvIDI7XG4gICAgY29uc3Qgc3RhcnRZID0gLTgwO1xuXG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSBjb2xzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgIGNvbnN0IHggPSBzdGFydFggKyBjb2wgKiAoY2FyZFcgKyBnYXBYKTtcbiAgICAgIGNvbnN0IHkgPSBzdGFydFkgKyByb3cgKiAoY2FyZEggKyBnYXBZKTtcbiAgICAgIGNvbnN0IGRvbmUgPSBhcHBTdGF0ZS5zYXZlLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpO1xuICAgICAgY29uc3QgaXNDdXJyZW50ID0gbHZsLmlkID09PSB0aGlzLmN1cnJlbnRMZXZlbC5pZDtcbiAgICAgIGNvbnN0IGZpbGwgPSBpc0N1cnJlbnQgPyAweDBlNzQ5MCA6IGRvbmUgPyAweDA2NGUzYiA6IDB4MTYyNDM2O1xuICAgICAgY29uc3Qgc3Ryb2tlID0gaXNDdXJyZW50ID8gMHg2N2U4ZjkgOiBkb25lID8gMHgzNGQzOTkgOiAweDMzNDE1NTtcbiAgICAgIGNvbnN0IGNoZWNrID0gZG9uZSA/ICdcdTI3MTMgJyA6ICcnO1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5tYWtlSHVkQnV0dG9uKFxuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICBjYXJkVyxcbiAgICAgICAgY2FyZEgsXG4gICAgICAgIGAke2NoZWNrfUwke2x2bC5pZH06ICR7bHZsLnRpdGxlfSAoJHtsdmwuc3Vic3RhbmNlRm9ybXVsYX0pYCxcbiAgICAgICAgZmlsbCxcbiAgICAgICAgc3Ryb2tlLFxuICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgICAgICAgdGhpcy5sb2FkTGV2ZWwobHZsLmlkKTtcbiAgICAgICAgfVxuICAgICAgKTtcbiAgICAgIGMuYWRkKGJ0bik7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMubWFrZUh1ZEJ1dHRvbigwLCAxMzQsIDEzMCwgMzgsICdDTE9TRScsIDB4MWUyOTNiLCAweDk0YTNiOCwgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgICB0aGlzLmNsb3NlQWxsT3ZlcmxheXMoKTtcbiAgICB9KTtcbiAgICBjLmFkZChjbG9zZUJ0bik7XG5cbiAgICBjLnNldFNjYWxlKE1hdGgubWluKDEsIHRoaXMuc2NhbGUud2lkdGggLyA3MjAsIHRoaXMuc2NhbGUuaGVpZ2h0IC8gNDIwKSk7XG4gICAgdGhpcy5sZXZlbE92ZXJsYXkgPSBjO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VmljdG9yeU92ZXJsYXkocG9pbnRzQXdhcmRlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbG9zZUFsbE92ZXJsYXlzKCk7XG5cbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5zY2FsZS5oZWlnaHQgLyAyO1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGN5KS5zZXREZXB0aCg3NSk7XG4gICAgY29uc3QgdyA9IDU2MDtcbiAgICBjb25zdCBoID0gMjY0O1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDA2MjAxYiwgMC45Nyk7XG4gICAgYmcubGluZVN0eWxlKDMsIDB4MzRkMzk5LCAxKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE2KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTYpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtOTYsICdSRUFDVE9SIEZVRUxFRCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM0YWRlODAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNTgsIGBMZXZlbCAke2x2bC5pZH0gQ29tcGxldGUgXHUwMEI3ICske3BvaW50c0F3YXJkZWR9IHB0c2AsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2E3ZjNkMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gQnVpbGQgZXF1YXRpb24gcmVjYXAgc3RyaW5nXG4gICAgY29uc3QgZmFjdG9ycyA9IHRoaXMuc2xvdHNcbiAgICAgIC5tYXAoKHMpID0+IHtcbiAgICAgICAgaWYgKCFzLnRpbGUpIHJldHVybiAnJztcbiAgICAgICAgY29uc3QgeyBudW0sIGRlbiB9ID0gcy50aWxlLmdldFRlcm1zKCk7XG4gICAgICAgIHJldHVybiBgXHUwMEQ3ICgke251bS5kaXNwbGF5VmFsdWV9ICR7bnVtLnVuaXR9IC8gJHtkZW4uZGlzcGxheVZhbHVlfSAke2Rlbi51bml0fSlgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcgJyk7XG4gICAgY29uc3QgZXFTdHIgPSBgJHtsdmwuc3RhcnREaXNwbGF5fSAke2x2bC5zdGFydFVuaXR9ICR7ZmFjdG9yc31cXG49ICR7bHZsLnRhcmdldERpc3BsYXl9ICR7bHZsLnRhcmdldFVuaXR9ICR7bHZsLnN1YnN0YW5jZUZvcm11bGF9YDtcblxuICAgIGNvbnN0IGVxQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGVxQmcuZmlsbFN0eWxlKDB4MGIxNjI2LCAwLjkyKTtcbiAgICBlcUJnLmxpbmVTdHlsZSgxLjUsIDB4MzRkMzk5LCAwLjYpO1xuICAgIGVxQmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDI0LCAtMzQsIHcgLSA0OCwgNzgsIDEwKTtcbiAgICBlcUJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDI0LCAtMzQsIHcgLSA0OCwgNzgsIDEwKTtcblxuICAgIGNvbnN0IGVxVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA1LCBlcVN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogdyAtIDY4IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGFzTmV4dCA9IGx2bC5pZCA8IExFVkVMUy5sZW5ndGg7XG4gICAgY29uc3QgbmV4dExhYmVsID0gaGFzTmV4dCA/IGBORVhUIExFVkVMICgke2x2bC5pZCArIDF9LyR7TEVWRUxTLmxlbmd0aH0pYCA6ICdBTEwgTEVWRUxTIENMRUFSRUQgXHUwMEI3IFJFUExBWSBMMSc7XG5cbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5tYWtlSHVkQnV0dG9uKDAsIDg4LCAyODAsIDQ4LCBuZXh0TGFiZWwsIDB4MTBiOTgxLCAweGQxZmFlNSwgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLmdvTmV4dExldmVsKCk7XG4gICAgfSk7XG4gICAgKG5leHRCdG4uZ2V0QXQoMSkgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQpLnNldENvbG9yKCcjMDQyZjJlJykuc2V0Rm9udFNpemUoJzE3cHgnKTtcblxuICAgIGMuYWRkKFtiZywgaGVhZGluZywgc3ViLCBlcUJnLCBlcVRleHQsIG5leHRCdG5dKTtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IE1hdGgubWluKDEsIHRoaXMuc2NhbGUud2lkdGggLyA2NDAsIHRoaXMuc2NhbGUuaGVpZ2h0IC8gMzYwKTtcbiAgICBjLnNldFNjYWxlKHRhcmdldFNjYWxlICogMC44NSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGMsXG4gICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMudmljdG9yeU92ZXJsYXkgPSBjO1xuICB9XG5cbiAgcHJpdmF0ZSBnb05leHRMZXZlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0SWQgPSB0aGlzLmN1cnJlbnRMZXZlbC5pZCA8IExFVkVMUy5sZW5ndGggPyB0aGlzLmN1cnJlbnRMZXZlbC5pZCArIDEgOiAxO1xuICAgIHRoaXMubG9hZExldmVsKG5leHRJZCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDaGVtVW5pdCwgTGV2ZWxEZWYsIFF1YW50aXR5VGVybSwgVGlsZVNwZWMgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBVk9HQURSTyA9IDYuMDIyZTIzO1xuXG5leHBvcnQgY29uc3QgVU5JVF9DT0xPUlM6IFJlY29yZDxDaGVtVW5pdCwgeyBmaWxsOiBudW1iZXI7IGhleDogc3RyaW5nOyBib3JkZXI6IG51bWJlcjsgdGV4dDogc3RyaW5nOyBsYWJlbDogc3RyaW5nIH0+ID0ge1xuICBnOiB7XG4gICAgZmlsbDogMHhkOTc3MDYsXG4gICAgaGV4OiAnI2Y1OWUwYicsXG4gICAgYm9yZGVyOiAweGZkZTY4YSxcbiAgICB0ZXh0OiAnI2ZmZmJlYicsXG4gICAgbGFiZWw6ICdnJyxcbiAgfSxcbiAgbW9sOiB7XG4gICAgZmlsbDogMHgwODkxYjIsXG4gICAgaGV4OiAnIzA2YjZkNCcsXG4gICAgYm9yZGVyOiAweGE1ZjNmYyxcbiAgICB0ZXh0OiAnI2VjZmVmZicsXG4gICAgbGFiZWw6ICdtb2wnLFxuICB9LFxuICBwYXJ0aWNsZXM6IHtcbiAgICBmaWxsOiAweDdjM2FlZCxcbiAgICBoZXg6ICcjYTg1NWY3JyxcbiAgICBib3JkZXI6IDB4ZTlkNWZmLFxuICAgIHRleHQ6ICcjZmFmNWZmJyxcbiAgICBsYWJlbDogJ3BhcnRpY2xlcycsXG4gIH0sXG59O1xuXG5jb25zdCBTVVBFUlNDUklQVFM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICcwJzogJ1x1MjA3MCcsXG4gICcxJzogJ1x1MDBCOScsXG4gICcyJzogJ1x1MDBCMicsXG4gICczJzogJ1x1MDBCMycsXG4gICc0JzogJ1x1MjA3NCcsXG4gICc1JzogJ1x1MjA3NScsXG4gICc2JzogJ1x1MjA3NicsXG4gICc3JzogJ1x1MjA3NycsXG4gICc4JzogJ1x1MjA3OCcsXG4gICc5JzogJ1x1MjA3OScsXG4gICctJzogJ1x1MjA3QicsXG4gICcrJzogJycsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gdG9TdXBlcnNjcmlwdChleHA6IG51bWJlcik6IHN0cmluZyB7XG4gIHJldHVybiBTdHJpbmcoZXhwKVxuICAgIC5zcGxpdCgnJylcbiAgICAubWFwKChjaCkgPT4gU1VQRVJTQ1JJUFRTW2NoXSA/PyBjaClcbiAgICAuam9pbignJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRTY2kodmFsdWU6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICghTnVtYmVyLmlzRmluaXRlKHZhbHVlKSkgcmV0dXJuICcwJztcbiAgY29uc3QgYWJzID0gTWF0aC5hYnModmFsdWUpO1xuICBpZiAoYWJzID09PSAwKSByZXR1cm4gJzAnO1xuICBpZiAoYWJzID49IDFlNSB8fCBhYnMgPCAxZS0zKSB7XG4gICAgY29uc3QgZXhwID0gTWF0aC5mbG9vcihNYXRoLmxvZzEwKGFicykpO1xuICAgIGNvbnN0IG1hbnRpc3NhID0gdmFsdWUgLyBNYXRoLnBvdygxMCwgZXhwKTtcbiAgICAvLyBLZWVwIDMgZGVjaW1hbCBwbGFjZXMgZm9yIEF2b2dhZHJvLWxpa2UgbnVtYmVycyAoZS5nLiwgNi4wMjIsIDEuMjA0LCAxLjgwNylcbiAgICBjb25zdCByb3VuZGVkID0gTnVtYmVyKG1hbnRpc3NhLnRvRml4ZWQoMykpO1xuICAgIGlmIChNYXRoLmFicyhyb3VuZGVkKSA+PSAxMCkge1xuICAgICAgcmV0dXJuIGAkeyhyb3VuZGVkIC8gMTApLnRvRml4ZWQoMyl9IFx1MDBENyAxMCR7dG9TdXBlcnNjcmlwdChleHAgKyAxKX1gO1xuICAgIH1cbiAgICBjb25zdCBzdHIgPSByb3VuZGVkLnRvRml4ZWQoMykucmVwbGFjZSgvMCQvLCAnJyk7XG4gICAgLy8gUHJlZmVyIDMgZGVjaW1hbHMgaWYgY2xvc2UgdG8gQXZvZ2Fkcm8gbXVsdGlwbGVzIGxpa2UgNi4wMjIgb3IgMS4yMDRcbiAgICBjb25zdCBmaW5hbE1hbnRpc3NhID0gTWF0aC5hYnMobWFudGlzc2EgKiAxMDAwIC0gTWF0aC5yb3VuZChtYW50aXNzYSAqIDEwMDApKSA8IDAuMDUgJiYgc3RyLmxlbmd0aCA8PSA0XG4gICAgICA/IHJvdW5kZWQudG9GaXhlZCgzKVxuICAgICAgOiByb3VuZGVkLnRvRml4ZWQoMyk7XG4gICAgcmV0dXJuIGAke2ZpbmFsTWFudGlzc2F9IFx1MDBENyAxMCR7dG9TdXBlcnNjcmlwdChleHApfWA7XG4gIH1cbiAgaWYgKGFicyA+PSAxMDApIHJldHVybiB2YWx1ZS50b0ZpeGVkKDEpO1xuICBpZiAoYWJzID49IDEwKSByZXR1cm4gdmFsdWUudG9GaXhlZCgxKTtcbiAgcmV0dXJuIHZhbHVlLnRvRml4ZWQoMik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRRdWFudGl0eSh2YWx1ZTogbnVtYmVyLCB1bml0OiBDaGVtVW5pdCk6IHN0cmluZyB7XG4gIHJldHVybiBgJHtmb3JtYXRTY2kodmFsdWUpfSAke3VuaXR9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VNb2xhck1hc3NUaWxlKFxuICBpZDogc3RyaW5nLFxuICBtb2xhck1hc3M6IG51bWJlcixcbiAgbW9sYXJNYXNzRGlzcGxheTogc3RyaW5nLFxuICBzdGFydEZsaXBwZWQgPSBmYWxzZVxuKTogVGlsZVNwZWMge1xuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIGtpbmQ6ICdtb2xhcl9tYXNzJyxcbiAgICB0b3A6IHsgdmFsdWU6IG1vbGFyTWFzcywgdW5pdDogJ2cnLCBkaXNwbGF5VmFsdWU6IG1vbGFyTWFzc0Rpc3BsYXkgfSxcbiAgICBib3R0b206IHsgdmFsdWU6IDEsIHVuaXQ6ICdtb2wnLCBkaXNwbGF5VmFsdWU6ICcxJyB9LFxuICAgIHN0YXJ0RmxpcHBlZCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VBdm9nYWRyb1RpbGUoaWQ6IHN0cmluZywgc3RhcnRGbGlwcGVkID0gZmFsc2UpOiBUaWxlU3BlYyB7XG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAga2luZDogJ2F2b2dhZHJvJyxcbiAgICB0b3A6IHsgdmFsdWU6IEFWT0dBRFJPLCB1bml0OiAncGFydGljbGVzJywgZGlzcGxheVZhbHVlOiAnNi4wMjIgXHUwMEQ3IDEwXHUwMEIyXHUwMEIzJyB9LFxuICAgIGJvdHRvbTogeyB2YWx1ZTogMSwgdW5pdDogJ21vbCcsIGRpc3BsYXlWYWx1ZTogJzEnIH0sXG4gICAgc3RhcnRGbGlwcGVkLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RWZmZWN0aXZlVGVybXMoc3BlYzogVGlsZVNwZWMsIGZsaXBwZWQ6IGJvb2xlYW4pOiB7IG51bTogUXVhbnRpdHlUZXJtOyBkZW46IFF1YW50aXR5VGVybSB9IHtcbiAgcmV0dXJuIGZsaXBwZWRcbiAgICA/IHsgbnVtOiBzcGVjLmJvdHRvbSwgZGVuOiBzcGVjLnRvcCB9XG4gICAgOiB7IG51bTogc3BlYy50b3AsIGRlbjogc3BlYy5ib3R0b20gfTtcbn1cblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnV2F0ZXIgU3VwcGx5JyxcbiAgICBzdWJ0aXRsZTogJzEtU3RlcDogR3JhbXMgXHUyMTkyIE1vbGVzJyxcbiAgICBzdWJzdGFuY2VGb3JtdWxhOiAnSFx1MjA4Mk8nLFxuICAgIHN1YnN0YW5jZU5hbWU6ICdXYXRlcicsXG4gICAgbW9sYXJNYXNzOiAxOC4wLFxuICAgIG1vbGFyTWFzc0Rpc3BsYXk6ICcxOC4wJyxcbiAgICBzdGFydFZhbHVlOiAzNi4wLFxuICAgIHN0YXJ0VW5pdDogJ2cnLFxuICAgIHN0YXJ0RGlzcGxheTogJzM2LjAnLFxuICAgIHRhcmdldFZhbHVlOiAyLjAsXG4gICAgdGFyZ2V0VW5pdDogJ21vbCcsXG4gICAgdGFyZ2V0RGlzcGxheTogJzIuMDAnLFxuICAgIHNsb3RDb3VudDogMSxcbiAgICB0aWxlczogW21ha2VNb2xhck1hc3NUaWxlKCdsMV9tbScsIDE4LjAsICcxOC4wJywgZmFsc2UpXSxcbiAgICBoaW50OiAnUGxhY2UgdGhlIG1vbGFyIG1hc3MgdGlsZSBhbmQgRkxJUCBpdCBzbyBcImdcIiBpcyBvbiB0aGUgYm90dG9tIHRvIGNhbmNlbCBzdGFydGluZyBncmFtcyAoMzYuMCBnIFx1MDBGNyAxOC4wIGcvbW9sID0gMi4wMCBtb2wpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0NhcmJvbiBEaW94aWRlIEZsb3cnLFxuICAgIHN1YnRpdGxlOiAnMS1TdGVwOiBNb2xlcyBcdTIxOTIgUGFydGljbGVzJyxcbiAgICBzdWJzdGFuY2VGb3JtdWxhOiAnQ09cdTIwODInLFxuICAgIHN1YnN0YW5jZU5hbWU6ICdDYXJib24gRGlveGlkZScsXG4gICAgbW9sYXJNYXNzOiA0NC4wLFxuICAgIG1vbGFyTWFzc0Rpc3BsYXk6ICc0NC4wJyxcbiAgICBzdGFydFZhbHVlOiAyLjAsXG4gICAgc3RhcnRVbml0OiAnbW9sJyxcbiAgICBzdGFydERpc3BsYXk6ICcyLjAwJyxcbiAgICB0YXJnZXRWYWx1ZTogMS4yMDQ0ZTI0LFxuICAgIHRhcmdldFVuaXQ6ICdwYXJ0aWNsZXMnLFxuICAgIHRhcmdldERpc3BsYXk6ICcxLjIwNCBcdTAwRDcgMTBcdTAwQjJcdTIwNzQnLFxuICAgIHNsb3RDb3VudDogMSxcbiAgICB0aWxlczogW1xuICAgICAgbWFrZUF2b2dhZHJvVGlsZSgnbDJfYXZvJywgdHJ1ZSksXG4gICAgICBtYWtlTW9sYXJNYXNzVGlsZSgnbDJfbW0nLCA0NC4wLCAnNDQuMCcsIGZhbHNlKSxcbiAgICBdLFxuICAgIGhpbnQ6ICdVc2UgQXZvZ2Fkcm9cdTIwMTlzIG51bWJlciAoNi4wMjIgXHUwMEQ3IDEwXHUwMEIyXHUwMEIzIHBhcnRpY2xlcyAvIDEgbW9sKSB3aXRoIFwibW9sXCIgb24gdGhlIGJvdHRvbSB0byBjYW5jZWwgbW9sZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnT3h5Z2VuIFJlc2VydmUnLFxuICAgIHN1YnRpdGxlOiAnMS1TdGVwOiBNb2xlcyBcdTIxOTIgR3JhbXMnLFxuICAgIHN1YnN0YW5jZUZvcm11bGE6ICdPXHUyMDgyJyxcbiAgICBzdWJzdGFuY2VOYW1lOiAnT3h5Z2VuIEdhcycsXG4gICAgbW9sYXJNYXNzOiAzMi4wLFxuICAgIG1vbGFyTWFzc0Rpc3BsYXk6ICczMi4wJyxcbiAgICBzdGFydFZhbHVlOiAyLjUsXG4gICAgc3RhcnRVbml0OiAnbW9sJyxcbiAgICBzdGFydERpc3BsYXk6ICcyLjUwJyxcbiAgICB0YXJnZXRWYWx1ZTogODAuMCxcbiAgICB0YXJnZXRVbml0OiAnZycsXG4gICAgdGFyZ2V0RGlzcGxheTogJzgwLjAnLFxuICAgIHNsb3RDb3VudDogMSxcbiAgICB0aWxlczogW1xuICAgICAgbWFrZU1vbGFyTWFzc1RpbGUoJ2wzX21tJywgMzIuMCwgJzMyLjAnLCB0cnVlKSxcbiAgICAgIG1ha2VBdm9nYWRyb1RpbGUoJ2wzX2F2bycsIGZhbHNlKSxcbiAgICBdLFxuICAgIGhpbnQ6ICdUbyBnbyBmcm9tIG1vbGVzIHRvIGdyYW1zLCBwdXQgXCIxIG1vbFwiIG9uIHRoZSBib3R0b20gYW5kIFwiMzIuMCBnXCIgb24gdG9wICgyLjUwIFx1MDBENyAzMi4wID0gODAuMCBnKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdTYWx0IENyeXN0YWxzJyxcbiAgICBzdWJ0aXRsZTogJzEtU3RlcDogUGFydGljbGVzIFx1MjE5MiBNb2xlcycsXG4gICAgc3Vic3RhbmNlRm9ybXVsYTogJ05hQ2wnLFxuICAgIHN1YnN0YW5jZU5hbWU6ICdTb2RpdW0gQ2hsb3JpZGUnLFxuICAgIG1vbGFyTWFzczogNTguNCxcbiAgICBtb2xhck1hc3NEaXNwbGF5OiAnNTguNCcsXG4gICAgc3RhcnRWYWx1ZTogMS44MDY2ZTI0LFxuICAgIHN0YXJ0VW5pdDogJ3BhcnRpY2xlcycsXG4gICAgc3RhcnREaXNwbGF5OiAnMS44MDcgXHUwMEQ3IDEwXHUwMEIyXHUyMDc0JyxcbiAgICB0YXJnZXRWYWx1ZTogMy4wLFxuICAgIHRhcmdldFVuaXQ6ICdtb2wnLFxuICAgIHRhcmdldERpc3BsYXk6ICczLjAwJyxcbiAgICBzbG90Q291bnQ6IDEsXG4gICAgdGlsZXM6IFtcbiAgICAgIG1ha2VBdm9nYWRyb1RpbGUoJ2w0X2F2bycsIGZhbHNlKSxcbiAgICAgIG1ha2VNb2xhck1hc3NUaWxlKCdsNF9tbScsIDU4LjQsICc1OC40JywgZmFsc2UpLFxuICAgIF0sXG4gICAgaGludDogJ1B1dCBcIjYuMDIyIFx1MDBENyAxMFx1MDBCMlx1MDBCMyBwYXJ0aWNsZXNcIiBvbiB0aGUgYm90dG9tIHNvIHBhcnRpY2xlcyBjYW5jZWwgb3V0LCBsZWF2aW5nIG1vbGVzIG9uIHRvcC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdXYXRlciBTeW50aGVzaXMnLFxuICAgIHN1YnRpdGxlOiAnMi1TdGVwOiBHcmFtcyBcdTIxOTIgTW9sZXMgXHUyMTkyIFBhcnRpY2xlcycsXG4gICAgc3Vic3RhbmNlRm9ybXVsYTogJ0hcdTIwODJPJyxcbiAgICBzdWJzdGFuY2VOYW1lOiAnV2F0ZXInLFxuICAgIG1vbGFyTWFzczogMTguMCxcbiAgICBtb2xhck1hc3NEaXNwbGF5OiAnMTguMCcsXG4gICAgc3RhcnRWYWx1ZTogNTQuMCxcbiAgICBzdGFydFVuaXQ6ICdnJyxcbiAgICBzdGFydERpc3BsYXk6ICc1NC4wJyxcbiAgICB0YXJnZXRWYWx1ZTogMS44MDY2ZTI0LFxuICAgIHRhcmdldFVuaXQ6ICdwYXJ0aWNsZXMnLFxuICAgIHRhcmdldERpc3BsYXk6ICcxLjgwNyBcdTAwRDcgMTBcdTAwQjJcdTIwNzQnLFxuICAgIHNsb3RDb3VudDogMixcbiAgICB0aWxlczogW1xuICAgICAgbWFrZU1vbGFyTWFzc1RpbGUoJ2w1X21tJywgMTguMCwgJzE4LjAnLCBmYWxzZSksXG4gICAgICBtYWtlQXZvZ2Fkcm9UaWxlKCdsNV9hdm8nLCB0cnVlKSxcbiAgICBdLFxuICAgIGhpbnQ6ICdUd28tc3RlcCBicmlkZ2UhIFN0ZXAgMTogY29udmVydCBnIFx1MjE5MiBtb2wgKDEgbW9sIC8gMTguMCBnKS4gU3RlcCAyOiBjb252ZXJ0IG1vbCBcdTIxOTIgcGFydGljbGVzICg2LjAyMiBcdTAwRDcgMTBcdTAwQjJcdTAwQjMgcGFydGljbGVzIC8gMSBtb2wpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICB0aXRsZTogJ0lyb24gQ29yZScsXG4gICAgc3VidGl0bGU6ICcyLVN0ZXA6IFBhcnRpY2xlcyBcdTIxOTIgTW9sZXMgXHUyMTkyIEdyYW1zJyxcbiAgICBzdWJzdGFuY2VGb3JtdWxhOiAnRmUnLFxuICAgIHN1YnN0YW5jZU5hbWU6ICdJcm9uJyxcbiAgICBtb2xhck1hc3M6IDU1LjgsXG4gICAgbW9sYXJNYXNzRGlzcGxheTogJzU1LjgnLFxuICAgIHN0YXJ0VmFsdWU6IDEuMjA0NGUyNCxcbiAgICBzdGFydFVuaXQ6ICdwYXJ0aWNsZXMnLFxuICAgIHN0YXJ0RGlzcGxheTogJzEuMjA0IFx1MDBENyAxMFx1MDBCMlx1MjA3NCcsXG4gICAgdGFyZ2V0VmFsdWU6IDExMS42LFxuICAgIHRhcmdldFVuaXQ6ICdnJyxcbiAgICB0YXJnZXREaXNwbGF5OiAnMTExLjYnLFxuICAgIHNsb3RDb3VudDogMixcbiAgICB0aWxlczogW1xuICAgICAgbWFrZUF2b2dhZHJvVGlsZSgnbDZfYXZvJywgZmFsc2UpLFxuICAgICAgbWFrZU1vbGFyTWFzc1RpbGUoJ2w2X21tJywgNTUuOCwgJzU1LjgnLCB0cnVlKSxcbiAgICBdLFxuICAgIGhpbnQ6ICdTdGVwIDE6IGRpdmlkZSBieSBBdm9nYWRyb1x1MjAxOXMgbnVtYmVyICgxIG1vbCAvIDYuMDIyIFx1MDBENyAxMFx1MDBCMlx1MDBCMyBwYXJ0aWNsZXMpLiBTdGVwIDI6IG11bHRpcGx5IGJ5IG1vbGFyIG1hc3MgKDU1LjggZyAvIDEgbW9sKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgdGl0bGU6ICdDYXJib24gQ2FwdHVyZScsXG4gICAgc3VidGl0bGU6ICcyLVN0ZXA6IEdyYW1zIFx1MjE5MiBNb2xlcyBcdTIxOTIgUGFydGljbGVzJyxcbiAgICBzdWJzdGFuY2VGb3JtdWxhOiAnQ09cdTIwODInLFxuICAgIHN1YnN0YW5jZU5hbWU6ICdDYXJib24gRGlveGlkZScsXG4gICAgbW9sYXJNYXNzOiA0NC4wLFxuICAgIG1vbGFyTWFzc0Rpc3BsYXk6ICc0NC4wJyxcbiAgICBzdGFydFZhbHVlOiAxMTAuMCxcbiAgICBzdGFydFVuaXQ6ICdnJyxcbiAgICBzdGFydERpc3BsYXk6ICcxMTAuMCcsXG4gICAgdGFyZ2V0VmFsdWU6IDEuNTA1NWUyNCxcbiAgICB0YXJnZXRVbml0OiAncGFydGljbGVzJyxcbiAgICB0YXJnZXREaXNwbGF5OiAnMS41MDYgXHUwMEQ3IDEwXHUwMEIyXHUyMDc0JyxcbiAgICBzbG90Q291bnQ6IDIsXG4gICAgdGlsZXM6IFtcbiAgICAgIG1ha2VBdm9nYWRyb1RpbGUoJ2w3X2F2bycsIHRydWUpLFxuICAgICAgbWFrZU1vbGFyTWFzc1RpbGUoJ2w3X21tJywgNDQuMCwgJzQ0LjAnLCBmYWxzZSksXG4gICAgICBtYWtlTW9sYXJNYXNzVGlsZSgnbDdfbW1fZXh0cmEnLCA0NC4wLCAnNDQuMCcsIHRydWUpLFxuICAgIF0sXG4gICAgaGludDogJ0NhbmNlbCBncmFtcyBmaXJzdCAoMSBtb2wgLyA0NC4wIGcgXHUyMTkyIDIuNTAgbW9sKSwgdGhlbiBjYW5jZWwgbW9sZXMgKDYuMDIyIFx1MDBENyAxMFx1MDBCMlx1MDBCMyBwYXJ0aWNsZXMgLyAxIG1vbCBcdTIxOTIgMS41MDYgXHUwMEQ3IDEwXHUwMEIyXHUyMDc0IHBhcnRpY2xlcykuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIHRpdGxlOiAnU2FsaW5lIFJlYWN0b3InLFxuICAgIHN1YnRpdGxlOiAnMi1TdGVwOiBQYXJ0aWNsZXMgXHUyMTkyIE1vbGVzIFx1MjE5MiBHcmFtcycsXG4gICAgc3Vic3RhbmNlRm9ybXVsYTogJ05hQ2wnLFxuICAgIHN1YnN0YW5jZU5hbWU6ICdTb2RpdW0gQ2hsb3JpZGUnLFxuICAgIG1vbGFyTWFzczogNTguNCxcbiAgICBtb2xhck1hc3NEaXNwbGF5OiAnNTguNCcsXG4gICAgc3RhcnRWYWx1ZTogMy4wMTFlMjMsXG4gICAgc3RhcnRVbml0OiAncGFydGljbGVzJyxcbiAgICBzdGFydERpc3BsYXk6ICczLjAxMSBcdTAwRDcgMTBcdTAwQjJcdTAwQjMnLFxuICAgIHRhcmdldFZhbHVlOiAyOS4yLFxuICAgIHRhcmdldFVuaXQ6ICdnJyxcbiAgICB0YXJnZXREaXNwbGF5OiAnMjkuMicsXG4gICAgc2xvdENvdW50OiAyLFxuICAgIHRpbGVzOiBbXG4gICAgICBtYWtlTW9sYXJNYXNzVGlsZSgnbDhfbW0nLCA1OC40LCAnNTguNCcsIHRydWUpLFxuICAgICAgbWFrZUF2b2dhZHJvVGlsZSgnbDhfYXZvJywgZmFsc2UpLFxuICAgICAgbWFrZUF2b2dhZHJvVGlsZSgnbDhfYXZvX2V4dHJhJywgdHJ1ZSksXG4gICAgXSxcbiAgICBoaW50OiAnMy4wMTEgXHUwMEQ3IDEwXHUwMEIyXHUwMEIzIHBhcnRpY2xlcyBpcyAwLjUwIG1vbCEgQ2FuY2VsIHBhcnRpY2xlcyBmaXJzdCwgdGhlbiBtdWx0aXBseSBieSA1OC40IGcgLyAxIG1vbCB0byBnZXQgMjkuMiBnLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGV2ZWxCeUlkKGlkOiBudW1iZXIpOiBMZXZlbERlZiB7XG4gIHJldHVybiBMRVZFTFMuZmluZCgobCkgPT4gbC5pZCA9PT0gaWQpID8/IExFVkVMU1swXTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnZXRFZmZlY3RpdmVUZXJtcywgVU5JVF9DT0xPUlMgfSBmcm9tICcuLi9kYXRhL2xldmVscyc7XG5pbXBvcnQgeyBDaGVtVW5pdCwgUXVhbnRpdHlUZXJtLCBUaWxlU3BlYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBCcmlkZ2VUaWxlQ2FsbGJhY2tzIHtcbiAgb25DbGljazogKHRpbGU6IEJyaWRnZVRpbGUpID0+IHZvaWQ7XG4gIG9uRmxpcDogKHRpbGU6IEJyaWRnZVRpbGUpID0+IHZvaWQ7XG4gIG9uUmVtb3ZlOiAodGlsZTogQnJpZGdlVGlsZSkgPT4gdm9pZDtcbiAgb25EcmFnU3RhcnQ6ICh0aWxlOiBCcmlkZ2VUaWxlKSA9PiB2b2lkO1xuICBvbkRyYWdNb3ZlOiAodGlsZTogQnJpZGdlVGlsZSwgeDogbnVtYmVyLCB5OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRHJhZ0VuZDogKHRpbGU6IEJyaWRnZVRpbGUsIHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgVElMRV9MT0dJQ0FMX1cgPSAyNDg7XG5leHBvcnQgY29uc3QgVElMRV9MT0dJQ0FMX0ggPSAxMjg7XG5cbmV4cG9ydCBjbGFzcyBCcmlkZ2VUaWxlIHtcbiAgcHVibGljIHJlYWRvbmx5IHNwZWM6IFRpbGVTcGVjO1xuICBwdWJsaWMgcmVhZG9ubHkgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwdWJsaWMgZmxpcHBlZDogYm9vbGVhbjtcbiAgcHVibGljIHNsb3RJbmRleDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyB0cmF5SW5kZXg6IG51bWJlcjtcbiAgcHVibGljIGhvbWVYID0gMDtcbiAgcHVibGljIGhvbWVZID0gMDtcblxuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgZnJhbWVTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBpbm5lckdyb3VwOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhpZ2hsaWdodEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG51bUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbnVtVmFsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbnVtVW5pdEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbnVtVW5pdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRpdkJhcjogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBkZW5CZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRlblZhbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRlblVuaXRCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRlblVuaXRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzbGFzaEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgZmxpcEJ0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZW1vdmVCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGNhbGxiYWNrczogQnJpZGdlVGlsZUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzY2VuZTogUGhhc2VyLlNjZW5lLFxuICAgIHNwZWM6IFRpbGVTcGVjLFxuICAgIHRyYXlJbmRleDogbnVtYmVyLFxuICAgIGNhbGxiYWNrczogQnJpZGdlVGlsZUNhbGxiYWNrc1xuICApIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5zcGVjID0gc3BlYztcbiAgICB0aGlzLnRyYXlJbmRleCA9IHRyYXlJbmRleDtcbiAgICB0aGlzLmZsaXBwZWQgPSBCb29sZWFuKHNwZWMuc3RhcnRGbGlwcGVkKTtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuY29udGFpbmVyID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmNvbnRhaW5lci5zZXRTaXplKFRJTEVfTE9HSUNBTF9XLCBUSUxFX0xPR0lDQUxfSCk7XG4gICAgdGhpcy5jb250YWluZXIuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gSGlnaGxpZ2h0IHJpbmcgYmVoaW5kL2Fyb3VuZCB0aWxlXG4gICAgdGhpcy5oaWdobGlnaHRHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNvbnRhaW5lci5hZGQodGhpcy5oaWdobGlnaHRHZngpO1xuXG4gICAgLy8gUmFzdGVyIGJyaWRnZSB0aWxlIGZyYW1lIChvcGFxdWUgYm9keSBpcyAyODh4MTQ3IGNlbnRlcmVkIGF0ICgyNTYsIDE3Ny41KSBpbiA1MTJ4MjU2KVxuICAgIHRoaXMuZnJhbWVTcHJpdGUgPSBzY2VuZS5hZGQuaW1hZ2UoMCwgMCwgJ2JyaWRnZV90aWxlJyk7XG4gICAgdGhpcy5mcmFtZVNwcml0ZS5zZXRPcmlnaW4oMC41LCAxNzcuNSAvIDI1Nik7XG4gICAgY29uc3QgZnJhbWVTY2FsZSA9IFRJTEVfTE9HSUNBTF9XIC8gMjg4O1xuICAgIHRoaXMuZnJhbWVTcHJpdGUuc2V0U2NhbGUoZnJhbWVTY2FsZSk7XG4gICAgdGhpcy5jb250YWluZXIuYWRkKHRoaXMuZnJhbWVTcHJpdGUpO1xuXG4gICAgLy8gSW5uZXIgY29udGVudCBjb250YWluZXIgKGZsaXBzIGNsZWFubHkgb24gc2NhbGVZKVxuICAgIHRoaXMuaW5uZXJHcm91cCA9IHNjZW5lLmFkZC5jb250YWluZXIoLTEwLCA0KTtcbiAgICB0aGlzLmNvbnRhaW5lci5hZGQodGhpcy5pbm5lckdyb3VwKTtcblxuICAgIC8vIE51bWVyYXRvciByb3cgKHkgPSAtMjQpXG4gICAgdGhpcy5udW1CZyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubnVtVmFsVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTI0LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5udW1Vbml0QmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm51bVVuaXRUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAtMjQsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEZyYWN0aW9uIGJhclxuICAgIHRoaXMuZGl2QmFyID0gc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCAxNzQsIDMsIDB4MzhiZGY4LCAwLjkyKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIERlbm9taW5hdG9yIHJvdyAoeSA9ICsyNClcbiAgICB0aGlzLmRlbkJnID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kZW5WYWxUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAyNCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZGVuVW5pdEJnID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kZW5Vbml0VGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMjQsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFNsYXNoIG92ZXJsYXkgZm9yIHVuaXQgY2FuY2VsbGF0aW9uXG4gICAgdGhpcy5zbGFzaEdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5pbm5lckdyb3VwLmFkZChbXG4gICAgICB0aGlzLm51bUJnLFxuICAgICAgdGhpcy5udW1WYWxUZXh0LFxuICAgICAgdGhpcy5udW1Vbml0QmcsXG4gICAgICB0aGlzLm51bVVuaXRUZXh0LFxuICAgICAgdGhpcy5kaXZCYXIsXG4gICAgICB0aGlzLmRlbkJnLFxuICAgICAgdGhpcy5kZW5WYWxUZXh0LFxuICAgICAgdGhpcy5kZW5Vbml0QmcsXG4gICAgICB0aGlzLmRlblVuaXRUZXh0LFxuICAgICAgdGhpcy5zbGFzaEdmeCxcbiAgICBdKTtcblxuICAgIC8vIERlZGljYXRlZCBGbGlwIGJ1dHRvbiBvbiByaWdodCBlZGdlIG9mIHRpbGVcbiAgICB0aGlzLmZsaXBCdG4gPSB0aGlzLmNyZWF0ZUljb25CdXR0b24oOTIsIDgsIDMwLCAzNCwgJ1x1MjFDNScsIDB4MGU3NDkwLCAweDY3ZThmOSwgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GbGlwKHRoaXMpO1xuICAgIH0pO1xuICAgIHRoaXMuY29udGFpbmVyLmFkZCh0aGlzLmZsaXBCdG4pO1xuXG4gICAgLy8gUmVtb3ZlIGJ1dHRvbiBhdCB0b3AtcmlnaHQgKHZpc2libGUgb25seSB3aGVuIHBsYWNlZCBpbiBhIHNsb3QpXG4gICAgdGhpcy5yZW1vdmVCdG4gPSB0aGlzLmNyZWF0ZUljb25CdXR0b24oMTA2LCAtNDIsIDI0LCAyNCwgJ1x1MDBENycsIDB4OTkxYjFiLCAweGZjYTVhNSwgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZW1vdmUodGhpcyk7XG4gICAgfSk7XG4gICAgdGhpcy5yZW1vdmVCdG4uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb250YWluZXIuYWRkKHRoaXMucmVtb3ZlQnRuKTtcblxuICAgIHRoaXMucmVmcmVzaFZpc3VhbHMoKTtcbiAgICB0aGlzLnNldHVwSW50ZXJhY3Rpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSWNvbkJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBzdHJva2VDb2xvcjogbnVtYmVyLFxuICAgIG9uUHJlc3M6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBiZyA9IHRoaXMuc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMC45Nik7XG4gICAgYmcubGluZVN0eWxlKDIsIHN0cm9rZUNvbG9yLCAwLjk1KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGxhYmVsID09PSAnXHUwMEQ3JyA/ICcxOHB4JyA6ICcxOXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICBjLnNldFNpemUoTWF0aC5tYXgoNDgsIHcgKyAxOCksIE1hdGgubWF4KDQ4LCBoICsgMTgpKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2x4OiBudW1iZXIsIF9seTogbnVtYmVyLCBldmVudDogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB2b2lkIHBvaW50ZXI7XG4gICAgICBvblByZXNzKCk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW50ZXJhY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5jb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG5cbiAgICB0aGlzLmNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldEhpZ2hsaWdodCgnaG92ZXInKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgdGhpcy5zZXRIaWdobGlnaHQoJ25vbmUnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY29udGFpbmVyLm9uKCdkcmFnc3RhcnQnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5jb250YWluZXIuc2V0RGVwdGgoNTApO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25EcmFnU3RhcnQodGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbnRhaW5lci5vbignZHJhZycsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5kcmFnU3RhcnRYLCB0aGlzLmRyYWdTdGFydFksIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChkaXN0ID4gMTApIHtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICAgIHRoaXMuY29udGFpbmVyLnNldFBvc2l0aW9uKGRyYWdYLCBkcmFnWSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRHJhZ01vdmUodGhpcywgZHJhZ1gsIGRyYWdZKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY29udGFpbmVyLm9uKCdkcmFnZW5kJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuY29udGFpbmVyLnNldERlcHRoKHRoaXMuc2xvdEluZGV4ICE9PSBudWxsID8gMTUgOiAyMCk7XG4gICAgICBpZiAoIXRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2sodGhpcyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkRyYWdFbmQodGhpcywgdGhpcy5jb250YWluZXIueCwgdGhpcy5jb250YWluZXIueSk7XG4gICAgICB9XG4gICAgICB2b2lkIHBvaW50ZXI7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0VGVybXMoKTogeyBudW06IFF1YW50aXR5VGVybTsgZGVuOiBRdWFudGl0eVRlcm0gfSB7XG4gICAgcmV0dXJuIGdldEVmZmVjdGl2ZVRlcm1zKHRoaXMuc3BlYywgdGhpcy5mbGlwcGVkKTtcbiAgfVxuXG4gIHB1YmxpYyBmbGlwQW5pbWF0ZWQoKTogdm9pZCB7XG4gICAgdGhpcy5mbGlwcGVkID0gIXRoaXMuZmxpcHBlZDtcbiAgICB0aGlzLnNjZW5lLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5pbm5lckdyb3VwKTtcbiAgICB0aGlzLnNjZW5lLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5pbm5lckdyb3VwLFxuICAgICAgc2NhbGVZOiAwLjA4LFxuICAgICAgZHVyYXRpb246IDg1LFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZUluJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5yZWZyZXNoVmlzdWFscygpO1xuICAgICAgICB0aGlzLnNjZW5lLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuaW5uZXJHcm91cCxcbiAgICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgICAgZHVyYXRpb246IDEwNSxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHJlZnJlc2hWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgbnVtLCBkZW4gfSA9IHRoaXMuZ2V0VGVybXMoKTtcbiAgICB0aGlzLnJlbmRlclJvdyhudW0sIC0yNCwgdGhpcy5udW1CZywgdGhpcy5udW1WYWxUZXh0LCB0aGlzLm51bVVuaXRCZywgdGhpcy5udW1Vbml0VGV4dCk7XG4gICAgdGhpcy5yZW5kZXJSb3coZGVuLCAyNCwgdGhpcy5kZW5CZywgdGhpcy5kZW5WYWxUZXh0LCB0aGlzLmRlblVuaXRCZywgdGhpcy5kZW5Vbml0VGV4dCk7XG4gICAgdGhpcy5yZW1vdmVCdG4uc2V0VmlzaWJsZSh0aGlzLnNsb3RJbmRleCAhPT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJvdyhcbiAgICB0ZXJtOiBRdWFudGl0eVRlcm0sXG4gICAgeTogbnVtYmVyLFxuICAgIHJvd0JnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdmFsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQsXG4gICAgdW5pdEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdW5pdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0XG4gICk6IHZvaWQge1xuICAgIHJvd0JnLmNsZWFyKCk7XG4gICAgdW5pdEJnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzdHlsZSA9IFVOSVRfQ09MT1JTW3Rlcm0udW5pdF07XG4gICAgY29uc3QgaXNMb25nID0gdGVybS5kaXNwbGF5VmFsdWUubGVuZ3RoID4gNjtcbiAgICB2YWxUZXh0LnNldEZvbnRTaXplKGlzTG9uZyA/ICcxNHB4JyA6ICcxOHB4Jyk7XG4gICAgdmFsVGV4dC5zZXRUZXh0KHRlcm0uZGlzcGxheVZhbHVlKTtcblxuICAgIGNvbnN0IHVuaXRMYWJlbCA9IHRlcm0udW5pdCA9PT0gJ3BhcnRpY2xlcycgPyAncGFydC4nIDogdGVybS51bml0O1xuICAgIHVuaXRUZXh0LnNldFRleHQodW5pdExhYmVsKTtcbiAgICB1bml0VGV4dC5zZXRDb2xvcihzdHlsZS50ZXh0KTtcblxuICAgIGNvbnN0IHZhbFcgPSB2YWxUZXh0LndpZHRoO1xuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5tYXgoMzgsIHVuaXRUZXh0LndpZHRoICsgMTYpO1xuICAgIGNvbnN0IHBpbGxIID0gMjQ7XG4gICAgY29uc3QgZ2FwID0gODtcbiAgICBjb25zdCB0b3RhbFcgPSB2YWxXICsgZ2FwICsgcGlsbFc7XG4gICAgY29uc3QgbGVmdFggPSAtdG90YWxXIC8gMjtcblxuICAgIHZhbFRleHQuc2V0UG9zaXRpb24obGVmdFggKyB2YWxXIC8gMiwgeSk7XG5cbiAgICBjb25zdCBwaWxsQ3ggPSBsZWZ0WCArIHZhbFcgKyBnYXAgKyBwaWxsVyAvIDI7XG4gICAgdW5pdEJnLmZpbGxTdHlsZShzdHlsZS5maWxsLCAxKTtcbiAgICB1bml0QmcubGluZVN0eWxlKDEuNSwgc3R5bGUuYm9yZGVyLCAwLjk1KTtcbiAgICB1bml0QmcuZmlsbFJvdW5kZWRSZWN0KHBpbGxDeCAtIHBpbGxXIC8gMiwgeSAtIHBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA3KTtcbiAgICB1bml0Qmcuc3Ryb2tlUm91bmRlZFJlY3QocGlsbEN4IC0gcGlsbFcgLyAyLCB5IC0gcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDcpO1xuICAgIHVuaXRUZXh0LnNldFBvc2l0aW9uKHBpbGxDeCwgeSk7XG4gIH1cblxuICBwdWJsaWMgc2V0SGlnaGxpZ2h0KG1vZGU6ICdub25lJyB8ICdob3ZlcicgfCAnc2VsZWN0ZWQnIHwgJ21hdGNoJyB8ICdlcnJvcicpOiB2b2lkIHtcbiAgICB0aGlzLmhpZ2hsaWdodEdmeC5jbGVhcigpO1xuICAgIGlmIChtb2RlID09PSAnbm9uZScpIHJldHVybjtcbiAgICBjb25zdCBjb2xvcnM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7XG4gICAgICBob3ZlcjogMHgzOGJkZjgsXG4gICAgICBzZWxlY3RlZDogMHgyMmQzZWUsXG4gICAgICBtYXRjaDogMHgzNGQzOTksXG4gICAgICBlcnJvcjogMHhmNDNmNWUsXG4gICAgfTtcbiAgICBjb25zdCBjb2wgPSBjb2xvcnNbbW9kZV0gPz8gMHgzOGJkZjg7XG4gICAgdGhpcy5oaWdobGlnaHRHZngubGluZVN0eWxlKG1vZGUgPT09ICdob3ZlcicgPyAzIDogNCwgY29sLCAwLjk1KTtcbiAgICB0aGlzLmhpZ2hsaWdodEdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIC1USUxFX0xPR0lDQUxfVyAvIDIgLSA0LFxuICAgICAgLVRJTEVfTE9HSUNBTF9IIC8gMiAtIDIsXG4gICAgICBUSUxFX0xPR0lDQUxfVyArIDgsXG4gICAgICBUSUxFX0xPR0lDQUxfSCArIDQsXG4gICAgICAxMlxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0NhbmNlbFNsYXNoKHVuaXQ6IENoZW1Vbml0KTogdm9pZCB7XG4gICAgdm9pZCB1bml0O1xuICAgIHRoaXMuc2xhc2hHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNsYXNoR2Z4LmxpbmVTdHlsZSg0LCAweDRhZGU4MCwgMSk7XG4gICAgY29uc3QgcHggPSB0aGlzLmRlblVuaXRUZXh0Lng7XG4gICAgY29uc3QgcHkgPSB0aGlzLmRlblVuaXRUZXh0Lnk7XG4gICAgY29uc3QgaGFsZlcgPSBNYXRoLm1heCgyMiwgdGhpcy5kZW5Vbml0VGV4dC53aWR0aCAvIDIgKyA4KTtcbiAgICB0aGlzLnNsYXNoR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuc2xhc2hHZngubW92ZVRvKHB4IC0gaGFsZlcsIHB5ICsgMTIpO1xuICAgIHRoaXMuc2xhc2hHZngubGluZVRvKHB4ICsgaGFsZlcsIHB5IC0gMTIpO1xuICAgIHRoaXMuc2xhc2hHZnguc3Ryb2tlUGF0aCgpO1xuICAgIHRoaXMuc2V0SGlnaGxpZ2h0KCdtYXRjaCcpO1xuICB9XG5cbiAgcHVibGljIGNsZWFyQ2FuY2VsU2xhc2goKTogdm9pZCB7XG4gICAgdGhpcy5zbGFzaEdmeC5jbGVhcigpO1xuICAgIHRoaXMuc2V0SGlnaGxpZ2h0KCdub25lJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGxhY2VkU3RhdGUoc2xvdEluZGV4OiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zbG90SW5kZXggPSBzbG90SW5kZXg7XG4gICAgdGhpcy5yZW1vdmVCdG4uc2V0VmlzaWJsZShzbG90SW5kZXggIT09IG51bGwpO1xuICAgIHRoaXMuY29udGFpbmVyLnNldERlcHRoKHNsb3RJbmRleCAhPT0gbnVsbCA/IDE1IDogMjApO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgdGhpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgYXBwU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNoYWRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSByYWlsQmVhbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkZXBvdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByZWFjdG9yU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSByb2JvdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgdGl0bGVHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGxheUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGxheUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsYXlCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHJvYm90UHJvZ3Jlc3MgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5yb2JvdFByb2dyZXNzID0gMDtcbiAgICBhcHBTdGF0ZS5ydW50aW1lLnNjcmVlbiA9ICd0aXRsZSc7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2JnJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zaGFkZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwNzEwMWQsIDAuNDIpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5yYWlsQmVhbSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmRlcG90U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1cHBseV9kZXBvdCcpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIHRoaXMucmVhY3RvclNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAncmVhY3Rvcl9zdGF0ZXMnLCAxKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICB0aGlzLnJvYm90U3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdyb2JvdF9yYWlsY2FyX3JpZGUnLCAwKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICB0aGlzLnJvYm90U3ByaXRlLnBsYXkoJ3JvYm90X3JpZGUnKTtcblxuICAgIC8vIFRpdGxlIGxvY2t1cCBjb250YWluZXJcbiAgICB0aGlzLnRpdGxlR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWRnZUJnLmZpbGxTdHlsZSgweDBmMjQzOCwgMC45Mik7XG4gICAgYmFkZ2VCZy5saW5lU3R5bGUoMiwgMHgyMmQzZWUsIDAuODUpO1xuICAgIGJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KC0xNzUsIC0xMDgsIDM1MCwgMzIsIDE2KTtcbiAgICBiYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xNzUsIC0xMDgsIDM1MCwgMzIsIDE2KTtcblxuICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtOTIsICdIUyBDSEVNSVNUUlkgXHUwMEI3IERJTUVOU0lPTkFMIEFOQUxZU0lTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMS4yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlU2hhZG93ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDMsIC0zMSwgJ01PTEUgQlJJREdFIEJVSUxERVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwMzA3MTInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlTWFpbiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMzQsICdNT0xFIEJSSURHRSBCVUlMREVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzU0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBlNzQ5MCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAyMCwgJ0dyYW1zICBcdTIxQzQgIE1vbGVzICBcdTIxQzQgIFBhcnRpY2xlcyAoNi4wMjIgXHUwMEQ3IDEwXHUwMEIyXHUwMEIzKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICAgIHN0cm9rZTogJyMwYjEzMjAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZUdyb3VwLmFkZChbYmFkZ2VCZywgYmFkZ2VUZXh0LCB0aXRsZVNoYWRvdywgdGl0bGVNYWluLCBzdWJ0aXRsZV0pO1xuXG4gICAgLy8gVGFjdGlsZSBQTEFZIENUQSBidXR0b25cbiAgICB0aGlzLnBsYXlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5wbGF5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd1BsYXlCdXR0b24oZmFsc2UpO1xuXG4gICAgdGhpcy5wbGF5QnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBUlQgQlVJTERJTkcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwNDJmMmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucGxheUJ0bi5hZGQoW3RoaXMucGxheUJ0bkJnLCB0aGlzLnBsYXlCdG5UZXh0XSk7XG4gICAgdGhpcy5wbGF5QnRuLnNldFNpemUoMjYwLCA2Mik7XG4gICAgdGhpcy5wbGF5QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMucGxheUJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdQbGF5QnV0dG9uKHRydWUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdGhpcy5wbGF5QnRuLCBzY2FsZTogMS4wNCwgZHVyYXRpb246IDkwIH0pO1xuICAgIH0pO1xuICAgIHRoaXMucGxheUJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhd1BsYXlCdXR0b24oZmFsc2UpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdGhpcy5wbGF5QnRuLCBzY2FsZTogMS4wLCBkdXJhdGlvbjogOTAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5wbGF5QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgY29uc3QgaXNDb2Fyc2UgPSB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5oaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgaXNDb2Fyc2VcbiAgICAgICAgICA/ICdUYXAgU1RBUlQgb3IgYW55d2hlcmUgdG8gYmVnaW4nXG4gICAgICAgICAgOiAnQ2xpY2sgU1RBUlQgb3IgcHJlc3MgU1BBQ0UgLyBFTlRFUiB0byBiZWdpbicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgICAgICBzdHJva2U6ICcjMGIxMzIwJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gY2FudmFzIHRvIHN0YXJ0IChhZnRlciBzaG9ydCBkZWJvdW5jZSlcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKHNpemUud2lkdGgsIHNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGF5QnV0dG9uKGhvdmVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnBsYXlCdG5CZy5maWxsU3R5bGUoaG92ZXIgPyAweDM0ZDM5OSA6IDB4MTBiOTgxLCAxKTtcbiAgICB0aGlzLnBsYXlCdG5CZy5saW5lU3R5bGUoMywgaG92ZXIgPyAweGQxZmFlNSA6IDB4NmVlN2I3LCAxKTtcbiAgICB0aGlzLnBsYXlCdG5CZy5maWxsUm91bmRlZFJlY3QoLTEzMCwgLTMxLCAyNjAsIDYyLCAxNCk7XG4gICAgdGhpcy5wbGF5QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTEzMCwgLTMxLCAyNjAsIDYyLCAxNCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKGxldmVsSWQ/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjYpO1xuICAgIGNvbnN0IHRhcmdldExldmVsID0gbGV2ZWxJZCA/PyBhcHBTdGF0ZS5zYXZlLmN1cnJlbnRMZXZlbElkID8/IDE7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJywgeyBsZXZlbElkOiB0YXJnZXRMZXZlbCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy5zaGFkZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNpemUodywgaCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHNjYWxlIGZhY3RvclxuICAgIGNvbnN0IHVpU2NhbGUgPSBNYXRoLm1pbigxLCBNYXRoLm1pbih3IC8gOTYwLCBoIC8gNjAwKSk7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0NjA7XG5cbiAgICAvLyBSYWlsIGxpbmUgbmVhciBsb3dlci1taWRkbGVcbiAgICBjb25zdCByYWlsWSA9IGlzU2hvcnQgPyBoICogMC43OCA6IGggKiAwLjc2O1xuICAgIGNvbnN0IHByb3BTY2FsZSA9IE1hdGgubWluKDAuNDYsIE1hdGgubWF4KDAuMjYsIChNYXRoLm1pbih3LCBoICogMS42NSkgLyAxMTAwKSAqIDAuNDUpKTtcblxuICAgIGNvbnN0IGRlcG90WCA9IE1hdGgubWF4KHcgKiAwLjE0LCA5NSk7XG4gICAgY29uc3QgcmVhY3RvclggPSBNYXRoLm1pbih3ICogMC44NiwgdyAtIDk1KTtcblxuICAgIHRoaXMuZGVwb3RTcHJpdGUuc2V0UG9zaXRpb24oZGVwb3RYLCByYWlsWSArIDI2ICogcHJvcFNjYWxlKS5zZXRTY2FsZShwcm9wU2NhbGUpO1xuICAgIHRoaXMucmVhY3RvclNwcml0ZS5zZXRQb3NpdGlvbihyZWFjdG9yWCwgcmFpbFkgKyAyNiAqIHByb3BTY2FsZSkuc2V0U2NhbGUocHJvcFNjYWxlKTtcblxuICAgIC8vIERyYXcgZ2xvd2luZyBwcmV2aWV3IHJhaWwgYmV0d2VlbiBkZXBvdCBhbmQgcmVhY3RvclxuICAgIHRoaXMucmFpbEJlYW0uY2xlYXIoKTtcbiAgICB0aGlzLnJhaWxCZWFtLmZpbGxTdHlsZSgweDFlMjkzYiwgMC45NSk7XG4gICAgdGhpcy5yYWlsQmVhbS5maWxsUmVjdChkZXBvdFggKyAzMCwgcmFpbFkgLSA2LCByZWFjdG9yWCAtIGRlcG90WCAtIDYwLCAxNCk7XG4gICAgdGhpcy5yYWlsQmVhbS5maWxsU3R5bGUoMHgyMmQzZWUsIDAuODUpO1xuICAgIHRoaXMucmFpbEJlYW0uZmlsbFJlY3QoZGVwb3RYICsgMzAsIHJhaWxZIC0gNCwgcmVhY3RvclggLSBkZXBvdFggLSA2MCwgNCk7XG5cbiAgICAvLyBSb2JvdCBzaXRzIG9uIHJhaWxcbiAgICBjb25zdCByb2JvdFNjYWxlID0gcHJvcFNjYWxlICogMC41MjtcbiAgICB0aGlzLnJvYm90U3ByaXRlLnNldFNjYWxlKHJvYm90U2NhbGUpO1xuICAgIHRoaXMucm9ib3RTcHJpdGUueSA9IHJhaWxZIC0gNDtcblxuICAgIC8vIFRpdGxlIGxvY2t1cFxuICAgIHRoaXMudGl0bGVHcm91cC5zZXRQb3NpdGlvbihjeCwgaXNTaG9ydCA/IGggKiAwLjMgOiBoICogMC4yOCkuc2V0U2NhbGUoTWF0aC5tYXgoMC42MiwgdWlTY2FsZSkpO1xuXG4gICAgLy8gUGxheSBDVEFcbiAgICBjb25zdCBidG5ZID0gaXNTaG9ydCA/IGggKiAwLjU2IDogaCAqIDAuNTI7XG4gICAgdGhpcy5wbGF5QnRuLnNldFBvc2l0aW9uKGN4LCBidG5ZKS5zZXRTY2FsZShNYXRoLm1heCgwLjc1LCB1aVNjYWxlKSk7XG4gICAgdGhpcy5oaW50VGV4dC5zZXRQb3NpdGlvbihjeCwgYnRuWSArIDUyICogTWF0aC5tYXgoMC43NSwgdWlTY2FsZSkpLnNldFNjYWxlKE1hdGgubWF4KDAuOCwgdWlTY2FsZSkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLnJvYm90UHJvZ3Jlc3MgPSAodGhpcy5yb2JvdFByb2dyZXNzICsgZHQgKiAwLjIyKSAlIDE7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3Qgc3RhcnRYID0gTWF0aC5tYXgodyAqIDAuMjQsIDE1MCk7XG4gICAgY29uc3QgZW5kWCA9IE1hdGgubWluKHcgKiAwLjc2LCB3IC0gMTUwKTtcbiAgICB0aGlzLnJvYm90U3ByaXRlLnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRYLCBlbmRYLCB0aGlzLnJvYm90UHJvZ3Jlc3MpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1duQixNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNULGVBQXFEO0FBQUEsSUFDckQsTUFBcUM7QUFBQSxJQUNyQyxRQUFRO0FBQUEsSUFDUixXQUFXO0FBQUEsSUFFWixLQUFLLGNBQTZDLGNBQTZCO0FBQ3BGLFdBQUssZUFBZTtBQUNwQixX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R0FBRyxNQUFNLFNBQVMsR0FBRztBQUM3QixXQUFHLFVBQVUsV0FBVyxTQUFTLFFBQVEsT0FBTztBQUFBLE1BQ2xEO0FBQUEsSUFDRjtBQUFBLElBQ0EsVUFBVSxTQUF1QjtBQUMvQixZQUFNLEtBQUssS0FBSyxNQUFNLFNBQVMsV0FBVztBQUMxQyxVQUFJLE1BQU0sR0FBRyxNQUFNLFNBQVMsR0FBRztBQUM3QixXQUFHLFVBQVUsT0FBTztBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUFBLElBQ0EsVUFBVSxXQUFtQixXQUE2QjtBQUN4RCxZQUFNLEtBQUssS0FBSyxNQUFNLFNBQVMsV0FBVztBQUMxQyxVQUFJLE1BQU0sR0FBRyxNQUFNLFNBQVMsR0FBRztBQUM3QixlQUFPLEdBQUcscUJBQXFCLFdBQVcsU0FBUztBQUFBLE1BQ3JEO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUNBLFNBQVMsV0FBNEI7QUFDbkMsWUFBTSxLQUFLLEtBQUssTUFBTSxTQUFTLFdBQVc7QUFDMUMsVUFBSSxNQUFNLEdBQUcsTUFBTSxTQUFTLEdBQUc7QUFDN0IsZUFBTyxHQUFHLGFBQWEsU0FBUztBQUFBLE1BQ2xDO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUNBLFNBQWtCO0FBQ2hCLFlBQU0sS0FBSyxLQUFLLE1BQU0sU0FBUyxXQUFXO0FBQzFDLFVBQUksTUFBTSxHQUFHLE1BQU0sU0FBUyxHQUFHO0FBQzdCLGVBQU8sR0FBRyxjQUFjO0FBQUEsTUFDMUI7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxTQUFPLE9BQU87IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
