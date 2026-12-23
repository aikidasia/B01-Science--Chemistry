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

  // ../tmp/pf-build-phaser-shim-Z49wUB/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Z49wUB/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const loadingText = this.add.text(width / 2, height / 2, "PREPARING APOTHECARY...", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "18px",
        color: "#f5deb3"
      }).setOrigin(0.5);
      this.load.on("complete", () => {
        loadingText.destroy();
      });
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.spritesheet("apprentice", "assets/sprites/apprentice_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("tool_magnet", "assets/sprites/tool_magnet.png");
      this.load.image("tool_sieve", "assets/sprites/tool_sieve.png");
      this.load.image("tool_filter", "assets/sprites/tool_filter.png");
      this.load.image("tool_burner", "assets/sprites/tool_burner.png");
      this.load.image("jar_base", "assets/sprites/jar_base.png");
      this.load.image("crystal_reward", "assets/sprites/crystal_reward.png");
      this.load.image("wax_seal", "assets/sprites/wax_seal.png");
      this.load.image("royal_bell", "assets/sprites/royal_bell.png");
      this.load.audio("workshop_bgm", "assets/audio/workshop_bgm.mp3");
      const sfxList = [
        "clink",
        "magnet",
        "sieve",
        "filter",
        "burner",
        "draft",
        "relight",
        "backfire",
        "crystal",
        "bell",
        "wax_seal",
        "click"
      ];
      for (const sfx of sfxList) {
        this.load.audio(sfx, `assets/audio/${sfx}.wav`);
      }
    }
    create() {
      this.ensureParticleTextures();
      this.scene.start("WorkshopScene");
    }
    ensureParticleTextures() {
      if (!this.textures.exists("px_spark")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillRect(2, 0, 4, 8);
        g.fillRect(0, 2, 8, 4);
        g.generateTexture("px_spark", 8, 8);
        g.destroy();
      }
      if (!this.textures.exists("px_smoke")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillCircle(10, 10, 9);
        g.generateTexture("px_smoke", 20, 20);
        g.destroy();
      }
      if (!this.textures.exists("px_wind")) {
        const g = this.add.graphics();
        g.fillStyle(14678527, 1);
        g.fillRoundedRect(0, 1, 28, 4, 2);
        g.generateTexture("px_wind", 28, 6);
        g.destroy();
      }
    }
  };

  // src/scenes/WorkshopScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var AudioManager = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
      if (this.scene.sound) {
        this.scene.sound.mute = this.muted;
      }
    }
    unlockAndStartBgm() {
      if (!this.scene.sound) return;
      this.unlocked = true;
      this.scene.sound.mute = this.muted;
      if (this.scene.sound.locked) {
        this.scene.sound.once(import_phaser2.default.Sound.Events.UNLOCKED, () => {
          this.startBgmInternal();
        });
      } else {
        this.startBgmInternal();
      }
    }
    startBgmInternal() {
      if (!this.scene.cache.audio.exists("workshop_bgm")) return;
      if (this.bgm && this.bgm.isPlaying) return;
      try {
        this.bgm = this.scene.sound.add("workshop_bgm", {
          loop: true,
          volume: 0.28
        });
        this.bgm.play();
      } catch {
      }
    }
    playSfx(key, volume = 0.65) {
      if (this.muted || !this.scene.sound) return;
      if (!this.unlocked) {
        this.unlocked = true;
      }
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.scene.sound) {
        this.scene.sound.mute = muted;
      }
      if (!muted && this.unlocked) {
        this.startBgmInternal();
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/config.ts
  var ROUND_DURATION_SECONDS = 90;
  var CONTAMINANTS = {
    iron: {
      id: "iron",
      label: "Iron Filings",
      shortLabel: "IRON",
      color: 4937059,
      hex: "#64748b",
      textHex: "#f1f5f9"
    },
    pebbles: {
      id: "pebbles",
      label: "Pebbles",
      shortLabel: "PEBBLES",
      color: 10124124,
      hex: "#a6835c",
      textHex: "#fffbeb"
    },
    sand: {
      id: "sand",
      label: "Fine Sand",
      shortLabel: "SAND",
      color: 15119708,
      hex: "#e6b55c",
      textHex: "#2b180a"
    },
    salt: {
      id: "salt",
      label: "Salt Water",
      shortLabel: "SALT",
      color: 5690592,
      hex: "#56d4e0",
      textHex: "#0d2930"
    }
  };
  var TOOLS = [
    {
      id: "magnet",
      keyNum: 1,
      label: "MAGNET WAND",
      shortLabel: "MAGNET",
      target: "iron",
      textureKey: "tool_magnet",
      actionVerb: "Iron Pulled!",
      accentColor: 14239816,
      accentHex: "#ef5b5b"
    },
    {
      id: "sieve",
      keyNum: 2,
      label: "MESH SIEVE",
      shortLabel: "SIEVE",
      target: "pebbles",
      textureKey: "tool_sieve",
      actionVerb: "Pebbles Sifted!",
      accentColor: 13933387,
      accentHex: "#e6b15c"
    },
    {
      id: "filter",
      keyNum: 3,
      label: "PAPER FILTER",
      shortLabel: "FILTER",
      target: "sand",
      textureKey: "tool_filter",
      actionVerb: "Sand Filtered!",
      accentColor: 15920089,
      accentHex: "#f7f1e1"
    },
    {
      id: "burner",
      keyNum: 4,
      label: "EVAP. BURNER",
      shortLabel: "BURNER",
      target: "salt",
      textureKey: "tool_burner",
      actionVerb: "Salt Crystallized!",
      accentColor: 4575720,
      accentHex: "#5ce1f6"
    }
  ];
  var TOOL_BY_ID = {
    magnet: TOOLS[0],
    sieve: TOOLS[1],
    filter: TOOLS[2],
    burner: TOOLS[3]
  };
  var POTION_NAMES = [
    "Moondew Brine",
    "Starlight Saline",
    "Amber Elixir Base",
    "Sunbeam Crystal",
    "Gilded Tincture",
    "Misty Quartz Draft",
    "Royal Sea Salt",
    "Lantern Dew Mix",
    "Hearthstone Brine",
    "Cobalt Salt Essence"
  ];
  function evaluateSeparation(remaining, toolId, burnerHeat) {
    const hasIron = remaining.includes("iron");
    const hasPebbles = remaining.includes("pebbles");
    const hasSand = remaining.includes("sand");
    const hasSalt = remaining.includes("salt");
    if (toolId === "magnet") {
      if (!hasIron) {
        return {
          ok: false,
          reason: "No iron filings in this jar!",
          shortTip: "NO IRON!"
        };
      }
      return { ok: true, reason: "Iron filings extracted cleanly!", shortTip: "IRON REMOVED!" };
    }
    if (toolId === "sieve") {
      if (!hasPebbles) {
        return {
          ok: false,
          reason: "No pebbles to sift here!",
          shortTip: "NO PEBBLES!"
        };
      }
      if (hasIron) {
        return {
          ok: false,
          reason: "Iron filings clung to the brass mesh! Use Magnet first!",
          shortTip: "MAGNET FIRST!"
        };
      }
      return { ok: true, reason: "Coarse pebbles sifted out!", shortTip: "PEBBLES SIFTED!" };
    }
    if (toolId === "filter") {
      if (!hasSand) {
        return {
          ok: false,
          reason: "No fine sand to filter!",
          shortTip: "NO SAND!"
        };
      }
      if (hasIron) {
        return {
          ok: false,
          reason: "Iron filings tore the paper filter! Use Magnet first!",
          shortTip: "FILTER CLOGGED!"
        };
      }
      if (hasPebbles) {
        return {
          ok: false,
          reason: "Pebbles clogged the paper filter! Use Sieve first!",
          shortTip: "FILTER CLOGGED!"
        };
      }
      return { ok: true, reason: "Fine sand trapped by paper filter!", shortTip: "SAND FILTERED!" };
    }
    if (!hasSalt) {
      return {
        ok: false,
        reason: "No dissolved salt water left!",
        shortTip: "NO SALT!"
      };
    }
    if (hasIron || hasPebbles || hasSand) {
      const culprit = hasIron ? "Iron" : hasPebbles ? "Pebbles" : "Sand";
      return {
        ok: false,
        reason: `${culprit} baked into the salt crystals! Remove solids first!`,
        shortTip: "SOLIDS TRAPPED!"
      };
    }
    if (burnerHeat < 40) {
      return {
        ok: false,
        reason: "Draft cooled the burner! Tap the burner to relight!",
        shortTip: "BURNER COLD!"
      };
    }
    return { ok: true, reason: "Water evaporated \u2014 pure crystals!", shortTip: "PURE CRYSTALS!" };
  }
  function generateJarContaminants(orderIndex) {
    const presets = [
      ["iron", "salt"],
      ["pebbles", "sand", "salt"],
      ["iron", "pebbles", "salt"],
      ["iron", "sand", "salt"],
      ["iron", "pebbles", "sand", "salt"]
    ];
    if (orderIndex < presets.length) {
      return [...presets[orderIndex]];
    }
    const solids = ["iron", "pebbles", "sand"];
    const pickAll = orderIndex % 2 === 1 || Math.random() < 0.55;
    if (pickAll) {
      return ["iron", "pebbles", "sand", "salt"];
    }
    const omitIdx = Math.floor(Math.random() * solids.length);
    const chosen = solids.filter((_, i) => i !== omitIdx);
    chosen.push("salt");
    return chosen;
  }
  function getRoyalRank(score) {
    if (score >= 1600) return { grade: "S", title: "ROYAL GRAND ALCHEMIST", color: "#ffd86b" };
    if (score >= 1050) return { grade: "A", title: "MASTER APOTHECARY", color: "#7be3f5" };
    if (score >= 600) return { grade: "B", title: "SKILLED MIXER", color: "#9ee88e" };
    return { grade: "C", title: "EAGER APPRENTICE", color: "#f2c18d" };
  }

  // src/jarVisual.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var JarVisual = class extends import_phaser3.default.GameObjects.Container {
    contentsGfx;
    jarSprite;
    pillContainer;
    remaining = [];
    animTime = 0;
    constructor(scene, x, y) {
      super(scene, x, y);
      this.jarSprite = scene.add.image(0, 0, "jar_base").setOrigin(0.5, 0.5);
      this.jarSprite.setScale(0.54);
      this.contentsGfx = scene.add.graphics();
      this.pillContainer = scene.add.container(0, 76);
      this.add([this.jarSprite, this.contentsGfx, this.pillContainer]);
      scene.add.existing(this);
    }
    setContaminants(remaining) {
      this.remaining = [...remaining];
      this.rebuildPills();
      this.redrawContents();
    }
    updateVisual(dt) {
      this.animTime += dt;
      this.redrawContents();
    }
    rebuildPills() {
      this.pillContainer.removeAll(true);
      if (this.remaining.length === 0) return;
      const pillH = 22;
      const gap = 6;
      const items = [];
      for (const id of this.remaining) {
        const meta = CONTAMINANTS[id];
        const w = Math.max(54, meta.shortLabel.length * 10 + 14);
        items.push({
          label: meta.shortLabel,
          bg: meta.color,
          textHex: meta.textHex,
          w
        });
      }
      const totalW = items.reduce((acc, it) => acc + it.w, 0) + gap * (items.length - 1);
      let cursorX = -totalW / 2;
      for (const it of items) {
        const cx = cursorX + it.w / 2;
        const bg = this.scene.add.graphics();
        bg.fillStyle(2036492, 0.92);
        bg.fillRoundedRect(cx - it.w / 2 - 2, -pillH / 2 - 2, it.w + 4, pillH + 4, 5);
        bg.fillStyle(it.bg, 1);
        bg.fillRoundedRect(cx - it.w / 2, -pillH / 2, it.w, pillH, 4);
        const txt = this.scene.add.text(cx, 0, it.label, {
          fontFamily: "Silkscreen, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: it.textHex
        }).setOrigin(0.5, 0.5);
        this.pillContainer.add([bg, txt]);
        cursorX += it.w + gap;
      }
    }
    redrawContents() {
      const g = this.contentsGfx;
      g.clear();
      const hasSalt = this.remaining.includes("salt");
      const hasSand = this.remaining.includes("sand");
      const hasPebbles = this.remaining.includes("pebbles");
      const hasIron = this.remaining.includes("iron");
      const innerLeft = -27;
      const innerW = 54;
      const bottomY = 54;
      if (hasSalt) {
        const wave = Math.sin(this.animTime * 3.5) * 1.5;
        g.fillStyle(2668748, 0.62);
        g.fillRoundedRect(innerLeft, -4 + wave, innerW, bottomY - (-4 + wave), 10);
        g.fillStyle(10482684, 0.78);
        g.fillEllipse(0, -2 + wave, innerW - 2, 10);
        g.fillStyle(16777215, 0.9);
        for (let i = 0; i < 6; i++) {
          const bx = -18 + (i * 17 + 5) % 36;
          const phase = (this.animTime * 0.7 + i * 0.37) % 1;
          const by = bottomY - 10 - phase * 42;
          const r = i % 2 === 0 ? 2.2 : 1.5;
          g.fillCircle(bx, by, r);
        }
      }
      if (hasSand) {
        g.fillStyle(14261820, 0.95);
        g.fillRoundedRect(innerLeft + 1, bottomY - 21, innerW - 2, 21, 8);
        g.fillStyle(16175999, 0.95);
        for (let i = 0; i < 14; i++) {
          const sx = innerLeft + 5 + i * 15 % (innerW - 10);
          const sy = bottomY - 17 + i * 11 % 13;
          g.fillRect(sx, sy, 3, 2);
        }
      }
      if (hasPebbles) {
        const pebbleCoords = [
          [-14, bottomY - 13, 14, 10, 9138006],
          [4, bottomY - 11, 15, 11, 7297607],
          [15, bottomY - 16, 12, 9, 10716521],
          [-3, bottomY - 21, 13, 9, 8086867],
          [-17, bottomY - 22, 11, 8, 10058850]
        ];
        for (const [px, py, pw, ph, col] of pebbleCoords) {
          g.fillStyle(2759442, 0.9);
          g.fillEllipse(px, py, pw + 3, ph + 3);
          g.fillStyle(col, 1);
          g.fillEllipse(px, py, pw, ph);
          g.fillStyle(13152923, 0.65);
          g.fillEllipse(px - 2, py - 2, pw * 0.45, ph * 0.35);
        }
      }
      if (hasIron) {
        const ironCoords = [
          [-17, 14],
          [-6, 23],
          [9, 16],
          [17, 27],
          [-12, 35],
          [2, 31],
          [14, 40],
          [-2, 11],
          [-19, 28],
          [10, 7],
          [-9, 43],
          [7, 44]
        ];
        for (let i = 0; i < ironCoords.length; i++) {
          const [ix, iy] = ironCoords[i];
          const shimmer = Math.sin(this.animTime * 5 + i * 1.4) > 0.3;
          g.fillStyle(1581100, 1);
          g.fillRect(ix - 3, iy - 1, 7, 3);
          g.fillRect(ix - 1, iy - 3, 3, 7);
          if (shimmer) {
            g.fillStyle(14870768, 0.95);
            g.fillRect(ix - 1, iy - 1, 2, 2);
          }
        }
      }
      g.fillStyle(16777215, 0.28);
      g.fillRoundedRect(-22, 2, 5, 44, 2);
      g.fillStyle(16777215, 0.16);
      g.fillRoundedRect(16, 6, 3, 36, 1);
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "alchemist_sift_brew_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestCrystals: 0,
    totalJarsPurified: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback() {
    try {
      const raw = window.localStorage?.getItem(STORAGE_KEY) ?? memoryFallback.get(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY);
      if (!mem) return null;
      try {
        return JSON.parse(mem);
      } catch {
        return null;
      }
    }
  }
  function writeLocalFallback(data) {
    const serialized = JSON.stringify(data);
    memoryFallback.set(STORAGE_KEY, serialized);
    try {
      window.localStorage?.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      bestCrystals: Number.isFinite(obj.bestCrystals) ? Math.max(0, Number(obj.bestCrystals)) : 0,
      totalJarsPurified: Number.isFinite(obj.totalJarsPurified) ? Math.max(0, Number(obj.totalJarsPurified)) : 0,
      muted: typeof obj.muted === "boolean" ? obj.muted : false
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const result = await Promise.race([
          storage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result) return sanitizeSave(result);
      } catch {
      }
    }
    return sanitizeSave(readLocalFallback());
  }
  function saveProgress(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, clean).catch(() => {
      });
    } else {
      writeLocalFallback(clean);
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeSave(getData()) }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }

  // src/scenes/WorkshopScene.ts
  var WorkshopScene = class extends import_phaser4.default.Scene {
    audio;
    saveData = {
      schemaVersion: 1,
      highScore: 0,
      bestCrystals: 0,
      totalJarsPurified: 0,
      muted: false
    };
    unsubscribeAutoSave = null;
    // Game state
    screen = "title";
    paused = false;
    score = 0;
    crystals = 0;
    jarsCompleted = 0;
    streak = 0;
    bestStreak = 0;
    timeLeft = ROUND_DURATION_SECONDS;
    burnerHeat = 100;
    draftActive = false;
    draftTimer = 15;
    draftVisualTimer = 0;
    currentJar = null;
    jarCounter = 0;
    busyRouting = false;
    firstMoveDone = false;
    // Apprentice state
    apprenticePose = "idle";
    poseTimer = 0;
    animClock = 0;
    // Gamepad navigation
    selectedToolIndex = 0;
    lastGamepadButtons = [];
    // Visuals
    bgImage;
    lanternGlows = [];
    apprentice;
    royalBell;
    intakeTray;
    intakeLabel;
    dragHintText;
    stations = {};
    jarVisual;
    jarHomeX = 0;
    jarHomeY = 0;
    isDraggingJar = false;
    hoveredTool = null;
    // HUD
    hudContainer;
    hudBg;
    timerText;
    scoreText;
    streakText;
    crystalText;
    crystalIcon;
    orderText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    feedbackBanner;
    feedbackBg;
    feedbackText;
    feedbackTimer = 0;
    // Overlays
    titleOverlay;
    gameoverOverlay;
    gameoverSeal = null;
    resizeHandler;
    constructor() {
      super({ key: "WorkshopScene" });
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.score = 0;
      this.crystals = 0;
      this.jarsCompleted = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.timeLeft = ROUND_DURATION_SECONDS;
      this.burnerHeat = 100;
      this.draftActive = false;
      this.draftTimer = 15;
      this.draftVisualTimer = 0;
      this.currentJar = null;
      this.jarCounter = 0;
      this.busyRouting = false;
      this.firstMoveDone = false;
      this.apprenticePose = "idle";
      this.poseTimer = 0;
      this.isDraggingJar = false;
      this.hoveredTool = null;
      this.lanternGlows = [];
    }
    create() {
      this.audio = new AudioManager(this, this.saveData.muted);
      loadSaveData().then((loaded) => {
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.refreshMuteLabel();
        this.syncPublicState();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.bgImage = this.add.image(0, 0, "workshop_bg").setOrigin(0.5, 0.5).setDepth(0);
      for (let i = 0; i < 4; i++) {
        const glow = this.add.circle(0, 0, 56, 16757575, 0.16).setBlendMode(import_phaser4.default.BlendModes.ADD).setDepth(1);
        this.lanternGlows.push(glow);
      }
      this.apprentice = this.add.sprite(0, 0, "apprentice", 0).setOrigin(0.5, 1).setDepth(4);
      this.royalBell = this.add.image(0, 0, "royal_bell").setOrigin(0.5, 0.5).setDepth(4);
      this.intakeTray = this.add.graphics().setDepth(3);
      this.intakeLabel = this.add.text(0, 0, "ACTIVE MIXTURE", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5deb3"
      }).setOrigin(0.5).setDepth(5);
      this.dragHintText = this.add.text(0, 0, "DRAG JAR TO A TOOL (OR TAP TOOL)", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        color: "#ffe49e",
        stroke: "#26160c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);
      this.createToolStations();
      this.jarVisual = new JarVisual(this, 0, 0);
      this.jarVisual.setDepth(20);
      this.jarVisual.setSize(120, 150);
      this.jarVisual.setInteractive({ useHandCursor: true, draggable: true });
      this.input.setDraggable(this.jarVisual);
      this.bindDragAndKeyboard();
      this.createHud();
      this.createFeedbackBanner();
      this.createTitleOverlay();
      this.createGameOverOverlay();
      this.spawnNextJar(false);
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.registerWindowHandle();
      this.syncPublicState();
      this.events.once(import_phaser4.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
        this.audio.destroy();
      });
    }
    createToolStations() {
      for (const tool of TOOLS) {
        const container = this.add.container(0, 0).setDepth(8);
        const coaster = this.add.graphics();
        const sprite = this.add.image(0, -14, tool.textureKey).setOrigin(0.5, 0.5).setScale(0.46);
        const plateBg = this.add.graphics();
        const nameText = this.add.text(0, 48, `${tool.keyNum}. ${tool.shortLabel}`, {
          fontFamily: "Silkscreen, monospace",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#fff6e0"
        }).setOrigin(0.5, 0.5);
        const subText = this.add.text(0, 64, CONTAMINANTS[tool.target].shortLabel, {
          fontFamily: "Silkscreen, monospace",
          fontSize: "10px",
          color: tool.accentHex
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, 8, 132, 136).setInteractive({ useHandCursor: true });
        container.add([coaster, sprite, plateBg, nameText, subText, hitZone]);
        const station = {
          id: tool.id,
          container,
          coaster,
          sprite,
          plateBg,
          nameText,
          subText,
          hitZone,
          baseX: 0,
          baseY: 0
        };
        if (tool.id === "burner") {
          station.flameGlow = this.add.circle(0, -4, 34, 16751413, 0.25).setBlendMode(import_phaser4.default.BlendModes.ADD);
          station.heatBg = this.add.graphics();
          station.heatFill = this.add.graphics();
          station.coldPrompt = this.add.text(0, -76, "COLD! TAP TO RELIGHT", {
            fontFamily: "Silkscreen, monospace",
            fontSize: "11px",
            fontStyle: "bold",
            color: "#e0f7ff",
            backgroundColor: "#1d4ed8",
            padding: { x: 6, y: 3 }
          }).setOrigin(0.5, 0.5).setVisible(false);
          container.add([station.flameGlow, station.heatBg, station.heatFill, station.coldPrompt]);
        }
        hitZone.on("pointerdown", () => {
          this.audio.unlockAndStartBgm();
          if (this.screen !== "playing" || this.paused) return;
          if (tool.id === "burner" && this.burnerHeat < 65) {
            this.relightBurner();
            return;
          }
          this.routeJarToTool(tool.id);
        });
        hitZone.on("pointerover", () => {
          if (this.screen === "playing" && !this.isDraggingJar) {
            this.drawToolCoaster(station, true, false);
          }
        });
        hitZone.on("pointerout", () => {
          if (!this.isDraggingJar) {
            this.drawToolCoaster(station, false, false);
          }
        });
        this.stations[tool.id] = station;
      }
    }
    drawToolCoaster(station, highlight, selected) {
      const tool = TOOL_BY_ID[station.id];
      const g = station.coaster;
      g.clear();
      g.fillStyle(1576456, 0.45);
      g.fillEllipse(0, 26, 114, 44);
      const ringColor = highlight ? 16769126 : selected ? 8119285 : 10251323;
      const ringAlpha = highlight ? 0.95 : selected ? 0.85 : 0.72;
      g.lineStyle(highlight ? 4 : 2.5, ringColor, ringAlpha);
      g.fillStyle(highlight ? tool.accentColor : 3875862, highlight ? 0.34 : 0.55);
      g.fillEllipse(0, 22, 108, 40);
      g.strokeEllipse(0, 22, 108, 40);
      const p = station.plateBg;
      p.clear();
      p.fillStyle(2167821, 0.9);
      p.lineStyle(2, highlight ? 16769126 : 11764296, 0.95);
      p.fillRoundedRect(-58, 36, 116, 38, 6);
      p.strokeRoundedRect(-58, 36, 116, 38, 6);
    }
    drawBurnerHeatBar() {
      const burner = this.stations.burner;
      if (!burner || !burner.heatBg || !burner.heatFill) return;
      const barW = 92;
      const barH = 10;
      const bx = -barW / 2;
      const by = -62;
      burner.heatBg.clear();
      burner.heatBg.fillStyle(1708299, 0.92);
      burner.heatBg.lineStyle(1.5, 13935705, 0.9);
      burner.heatBg.fillRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);
      burner.heatBg.strokeRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);
      burner.heatFill.clear();
      const frac = import_phaser4.default.Math.Clamp(this.burnerHeat / 100, 0, 1);
      const col = this.burnerHeat < 40 ? 3718648 : this.burnerHeat < 75 ? 16096779 : 16739115;
      burner.heatFill.fillStyle(col, 1);
      if (frac > 0.02) {
        burner.heatFill.fillRoundedRect(bx, by, Math.max(4, barW * frac), barH, 3);
      }
      if (burner.flameGlow) {
        burner.flameGlow.setAlpha(0.06 + frac * 0.26);
        burner.flameGlow.setFillStyle(this.burnerHeat < 40 ? 3718648 : 16751413);
      }
      if (burner.coldPrompt) {
        const showCold = this.screen === "playing" && this.burnerHeat < 50;
        burner.coldPrompt.setVisible(showCold);
      }
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(40);
      this.hudBg = this.add.graphics();
      this.timerText = this.add.text(0, 0, "1:30", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffe49e"
      });
      this.scoreText = this.add.text(0, 0, "PURITY 0", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fff6e0"
      });
      this.streakText = this.add.text(0, 0, "", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#9ee88e"
      });
      this.crystalIcon = this.add.image(0, 0, "crystal_reward").setScale(0.14);
      this.crystalText = this.add.text(0, 0, "0", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#7be3f5"
      });
      this.orderText = this.add.text(0, 0, "JAR #1", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "13px",
        color: "#f5deb3"
      }).setOrigin(0.5, 0.5);
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffe49e"
      }).setOrigin(0.5, 0.5);
      const muteZone = this.add.zone(0, 0, 82, 34).setInteractive({ useHandCursor: true });
      muteZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        saveProgress(this.saveData);
        this.refreshMuteLabel();
        if (!muted) this.audio.playSfx("click", 0.45);
        this.syncPublicState();
      });
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteZone]);
      this.hudContainer.add([
        this.hudBg,
        this.timerText,
        this.scoreText,
        this.streakText,
        this.crystalIcon,
        this.crystalText,
        this.orderText,
        this.muteBtnContainer
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.refreshMuteLabel();
    }
    refreshMuteLabel() {
      if (!this.muteBtnText || !this.muteBtnBg) return;
      const muted = this.audio ? this.audio.isMuted() : this.saveData.muted;
      this.muteBtnText.setText(muted ? "MUTED" : "SOUND");
      this.muteBtnText.setColor(muted ? "#f87171" : "#ffe49e");
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(2364942, 0.92);
      this.muteBtnBg.lineStyle(2, muted ? 15680580 : 12750665, 0.9);
      this.muteBtnBg.fillRoundedRect(-40, -16, 80, 32, 6);
      this.muteBtnBg.strokeRoundedRect(-40, -16, 80, 32, 6);
    }
    createFeedbackBanner() {
      this.feedbackBanner = this.add.container(0, 0).setDepth(45).setAlpha(0);
      this.feedbackBg = this.add.graphics();
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fff8e7",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.feedbackBanner.add([this.feedbackBg, this.feedbackText]);
    }
    showBanner(message, kind = "info") {
      const palette = {
        good: { bg: 1458733, border: 7268279, text: "#ecfdf5" },
        bad: { bg: 6035737, border: 16557477, text: "#fef2f2" },
        info: { bg: 1979730, border: 8246268, text: "#f0f9ff" }
      }[kind];
      this.feedbackText.setText(message);
      this.feedbackText.setColor(palette.text);
      const padX = 18;
      const padY = 10;
      const bw = Math.max(240, this.feedbackText.width + padX * 2);
      const bh = Math.max(36, this.feedbackText.height + padY * 2);
      this.feedbackBg.clear();
      this.feedbackBg.fillStyle(palette.bg, 0.94);
      this.feedbackBg.lineStyle(2.5, palette.border, 1);
      this.feedbackBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      this.feedbackBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      this.feedbackBanner.setAlpha(1);
      this.feedbackBanner.setScale(0.92);
      this.tweens.killTweensOf(this.feedbackBanner);
      this.tweens.add({
        targets: this.feedbackBanner,
        scale: 1,
        duration: 140,
        ease: "Back.easeOut"
      });
      this.feedbackTimer = kind === "bad" ? 2.4 : 1.7;
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(60);
      const scrim = this.add.rectangle(0, 0, 2e3, 1200, 1313799, 0.52);
      scrim.setInteractive();
      const panel = this.add.graphics();
      panel.fillStyle(2759184, 0.96);
      panel.lineStyle(4, 14263628, 1);
      panel.fillRoundedRect(-290, -172, 580, 344, 14);
      panel.strokeRoundedRect(-290, -172, 580, 344, 14);
      panel.lineStyle(1.5, 7030565, 0.9);
      panel.strokeRoundedRect(-280, -162, 560, 324, 10);
      const badge = this.add.text(0, -136, "POTION FILTER PANTRY", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#7be3f5"
      }).setOrigin(0.5);
      const title = this.add.text(0, -96, "ALCHEMIST SIFT & BREW", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#ffe08a",
        stroke: "#1b0f07",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subtitle = this.add.text(
        0,
        -46,
        "Purify mixed jars in the right order\nbefore the Royal Inspection Bell rings!",
        {
          fontFamily: "Silkscreen, monospace",
          fontSize: "13px",
          color: "#f5e6cc",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      const legendBg = this.add.graphics();
      legendBg.fillStyle(1773578, 0.85);
      legendBg.lineStyle(1.5, 9200185, 0.85);
      legendBg.fillRoundedRect(-256, -8, 512, 66, 8);
      legendBg.strokeRoundedRect(-256, -8, 512, 66, 8);
      const stepItems = [
        { key: "tool_magnet", txt: "1. MAGNET\nIron" },
        { key: "tool_sieve", txt: "2. SIEVE\nPebbles" },
        { key: "tool_filter", txt: "3. FILTER\nSand" },
        { key: "tool_burner", txt: "4. BURNER\nSalt" }
      ];
      const stepNodes = [];
      stepItems.forEach((st, idx) => {
        const sx = -190 + idx * 126;
        const icon = this.add.image(sx - 34, 25, st.key).setScale(0.18);
        const label = this.add.text(sx + 16, 25, st.txt, {
          fontFamily: "Silkscreen, monospace",
          fontSize: "10px",
          color: "#fcebd2",
          align: "center"
        }).setOrigin(0.5);
        stepNodes.push(icon, label);
      });
      const btnBg = this.add.graphics();
      const drawStartBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 3907171 : 2915661, 1);
        btnBg.lineStyle(3, 16769162, 1);
        btnBg.fillRoundedRect(-130, 86, 260, 56, 10);
        btnBg.strokeRoundedRect(-130, 86, 260, 56, 10);
      };
      drawStartBtn(false);
      const btnText = this.add.text(0, 114, "START BREWING", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "19px",
        fontStyle: "bold",
        color: "#fffbeb"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(0, 114, 268, 64).setInteractive({ useHandCursor: true });
      btnZone.on("pointerover", () => drawStartBtn(true));
      btnZone.on("pointerout", () => drawStartBtn(false));
      btnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click", 0.6);
        this.startGame();
      });
      this.titleOverlay.add([
        scrim,
        panel,
        badge,
        title,
        subtitle,
        legendBg,
        ...stepNodes,
        btnBg,
        btnText,
        btnZone
      ]);
    }
    createGameOverOverlay() {
      this.gameoverOverlay = this.add.container(0, 0).setDepth(70).setVisible(false);
    }
    showGameOverSheet() {
      this.gameoverOverlay.removeAll(true);
      this.gameoverOverlay.setVisible(true);
      const rank = getRoyalRank(this.score);
      const scrim = this.add.rectangle(0, 0, 2e3, 1200, 1182213, 0.68);
      scrim.setInteractive();
      const sheet = this.add.graphics();
      sheet.fillStyle(15918022, 1);
      sheet.lineStyle(5, 7029286, 1);
      sheet.fillRoundedRect(-270, -184, 540, 368, 12);
      sheet.strokeRoundedRect(-270, -184, 540, 368, 12);
      sheet.lineStyle(2, 12094282, 0.9);
      sheet.strokeRoundedRect(-258, -172, 516, 344, 8);
      const header = this.add.text(0, -142, "ROYAL INSPECTION REPORT", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "21px",
        fontStyle: "bold",
        color: "#4a2511"
      }).setOrigin(0.5);
      const divider = this.add.graphics();
      divider.lineStyle(2, 11041861, 0.8);
      divider.lineBetween(-220, -116, 220, -116);
      const statsLines = [
        `PURITY SCORE:   ${this.score}`,
        `JARS PURIFIED:  ${this.jarsCompleted}`,
        `CRYSTALS:       ${this.crystals}`,
        `BEST STREAK:    x${this.bestStreak}`,
        `HIGH SCORE:     ${this.saveData.highScore}`
      ];
      const statsText = this.add.text(-210, -96, statsLines.join("\n"), {
        fontFamily: "Silkscreen, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#3b2010",
        lineSpacing: 11
      }).setOrigin(0, 0);
      const rankLabel = this.add.text(138, -88, `RANK ${rank.grade}`, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#8c1d18"
      }).setOrigin(0.5);
      const rankTitle = this.add.text(138, 66, rank.title, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#5c2e14",
        align: "center",
        wordWrap: { width: 170 }
      }).setOrigin(0.5);
      if (this.gameoverSeal) {
        this.gameoverSeal.destroy();
        this.gameoverSeal = null;
      }
      const overlayScale = this.gameoverOverlay.scaleX || 1;
      const sealX = this.gameoverOverlay.x + 146 * overlayScale;
      const sealY = this.gameoverOverlay.y - 8 * overlayScale;
      const seal = this.add.image(sealX, sealY, "wax_seal").setOrigin(0.5, 0.5).setDepth(75).setScale(1.6 * overlayScale).setAlpha(0);
      this.gameoverSeal = seal;
      this.tweens.add({
        targets: seal,
        scale: 0.44 * overlayScale,
        alpha: 1,
        duration: 260,
        delay: 140,
        ease: "Cubic.easeIn",
        onComplete: () => {
          this.audio.playSfx("wax_seal", 0.85);
          this.cameras.main.shake(180, 9e-3);
        }
      });
      const btnBg = this.add.graphics();
      const drawReplay = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 3907171 : 2915661, 1);
        btnBg.lineStyle(3, 4859153, 1);
        btnBg.fillRoundedRect(-124, 108, 248, 52, 9);
        btnBg.strokeRoundedRect(-124, 108, 248, 52, 9);
      };
      drawReplay(false);
      const btnTxt = this.add.text(0, 134, "BREW AGAIN", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fffbeb"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(0, 134, 254, 58).setInteractive({ useHandCursor: true });
      btnZone.on("pointerover", () => drawReplay(true));
      btnZone.on("pointerout", () => drawReplay(false));
      btnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click", 0.6);
        this.startGame();
      });
      this.gameoverOverlay.add([
        scrim,
        sheet,
        header,
        divider,
        statsText,
        rankLabel,
        rankTitle,
        btnBg,
        btnTxt,
        btnZone
      ]);
    }
    bindDragAndKeyboard() {
      this.input.on("dragstart", (_pointer, obj) => {
        if (obj !== this.jarVisual || this.screen !== "playing" || this.paused || this.busyRouting) {
          return;
        }
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("clink", 0.5);
        this.isDraggingJar = true;
        this.tweens.killTweensOf(this.jarVisual);
        this.jarVisual.setScale(this.getJarBaseScale() * 1.08);
        this.setApprenticePose("working", 0);
      });
      this.input.on(
        "drag",
        (_pointer, obj, dragX, dragY) => {
          if (!this.isDraggingJar || obj !== this.jarVisual) return;
          this.jarVisual.setPosition(dragX, dragY);
          this.hoveredTool = this.findNearestTool(dragX, dragY, 115 * this.getWorldScale());
          for (const tool of TOOLS) {
            this.drawToolCoaster(this.stations[tool.id], this.hoveredTool === tool.id, false);
          }
        }
      );
      this.input.on("dragend", (_pointer, obj) => {
        if (!this.isDraggingJar || obj !== this.jarVisual) return;
        this.isDraggingJar = false;
        const target = this.hoveredTool;
        this.hoveredTool = null;
        for (const tool of TOOLS) {
          this.drawToolCoaster(this.stations[tool.id], false, false);
        }
        if (target) {
          this.routeJarToTool(target);
        } else {
          this.returnJarHome();
          if (this.apprenticePose === "working") {
            this.setApprenticePose("idle", 0);
          }
        }
      });
      this.input.keyboard?.on("keydown", (event) => {
        this.audio.unlockAndStartBgm();
        if (this.screen === "title" && (event.code === "Enter" || event.code === "Space")) {
          this.audio.playSfx("click", 0.6);
          this.startGame();
          return;
        }
        if (this.screen === "gameover" && (event.code === "Enter" || event.code === "Space")) {
          this.audio.playSfx("click", 0.6);
          this.startGame();
          return;
        }
        if (this.screen !== "playing" || this.paused) return;
        if (event.key === "1") this.routeJarToTool("magnet");
        else if (event.key === "2") this.routeJarToTool("sieve");
        else if (event.key === "3") this.routeJarToTool("filter");
        else if (event.key === "4") this.routeJarToTool("burner");
        else if (event.code === "KeyR" || event.code === "Space") {
          if (this.burnerHeat < 75) {
            this.relightBurner();
          }
        }
      });
    }
    findNearestTool(x, y, maxDist) {
      let best = null;
      let bestDist = maxDist;
      for (const tool of TOOLS) {
        const st = this.stations[tool.id];
        const d = import_phaser4.default.Math.Distance.Between(x, y, st.baseX, st.baseY);
        if (d < bestDist) {
          bestDist = d;
          best = tool.id;
        }
      }
      return best;
    }
    startGame() {
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.crystals = 0;
      this.jarsCompleted = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.timeLeft = ROUND_DURATION_SECONDS;
      this.burnerHeat = 100;
      this.draftActive = false;
      this.draftTimer = 15;
      this.draftVisualTimer = 0;
      this.jarCounter = 0;
      this.busyRouting = false;
      this.firstMoveDone = false;
      this.isDraggingJar = false;
      this.titleOverlay.setVisible(false);
      this.gameoverOverlay.setVisible(false);
      this.dragHintText.setVisible(true);
      this.setApprenticePose("idle", 0);
      this.spawnNextJar(true);
      this.drawBurnerHeatBar();
      this.refreshHud();
      this.showBanner("PURIFY EACH JAR: MAGNET > SIEVE > FILTER > BURNER", "info");
      this.syncPublicState();
    }
    spawnNextJar(animate) {
      const contaminants = generateJarContaminants(this.jarCounter);
      const name = POTION_NAMES[this.jarCounter % POTION_NAMES.length];
      this.jarCounter += 1;
      this.currentJar = {
        id: this.jarCounter,
        name,
        contaminants: [...contaminants],
        remaining: [...contaminants],
        hadMistake: false
      };
      this.jarVisual.setContaminants(this.currentJar.remaining);
      const baseScale = this.getJarBaseScale();
      this.jarVisual.setAlpha(1);
      this.jarVisual.setScale(baseScale);
      if (animate) {
        this.jarVisual.setPosition(this.jarHomeX, this.jarHomeY + 90);
        this.tweens.add({
          targets: this.jarVisual,
          x: this.jarHomeX,
          y: this.jarHomeY,
          duration: 240,
          ease: "Back.easeOut"
        });
      } else {
        this.jarVisual.setPosition(this.jarHomeX, this.jarHomeY);
      }
      this.refreshHud();
      this.syncPublicState();
    }
    routeJarToTool(toolId) {
      if (this.screen !== "playing" || this.paused || this.busyRouting || !this.currentJar) {
        return { ok: false, reason: "Not ready" };
      }
      const check = evaluateSeparation(this.currentJar.remaining, toolId, this.burnerHeat);
      const station = this.stations[toolId];
      this.busyRouting = true;
      this.firstMoveDone = true;
      this.dragHintText.setVisible(false);
      this.tweens.killTweensOf(this.jarVisual);
      this.tweens.add({
        targets: this.jarVisual,
        x: station.baseX,
        y: station.baseY - 22 * this.getWorldScale(),
        scale: this.getJarBaseScale() * 0.9,
        duration: 150,
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (check.ok) {
            this.handleCleanSeparation(toolId, station, check.shortTip);
          } else {
            this.handleBackfire(toolId, station, check.reason, check.shortTip);
          }
        }
      });
      return { ok: check.ok, reason: check.reason };
    }
    handleCleanSeparation(toolId, station, shortTip) {
      if (!this.currentJar) {
        this.busyRouting = false;
        return;
      }
      const tool = TOOL_BY_ID[toolId];
      this.audio.playSfx(toolId, 0.72);
      if (navigator.vibrate) navigator.vibrate(14);
      this.currentJar.remaining = this.currentJar.remaining.filter((c) => c !== tool.target);
      this.jarVisual.setContaminants(this.currentJar.remaining);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const stepPoints = 50 + Math.min(this.streak - 1, 6) * 15;
      this.score += stepPoints;
      this.tweens.add({
        targets: station.sprite,
        scaleY: station.sprite.scaleY * 1.18,
        scaleX: station.sprite.scaleX * 0.92,
        yoyo: true,
        duration: 110,
        ease: "Quad.easeOut"
      });
      this.spawnSparkles(station.baseX, station.baseY - 20, tool.accentColor, 14);
      this.spawnFloatingText(station.baseX, station.baseY - 64, `+${stepPoints} ${shortTip}`, "#a7f3d0");
      this.setApprenticePose("happy", 1.1);
      if (this.currentJar.remaining.length === 0) {
        this.completeCurrentJar(station);
      } else {
        this.showBanner(TOOL_BY_ID[toolId].actionVerb, "good");
        this.time.delayedCall(220, () => {
          this.returnJarHome();
          this.busyRouting = false;
        });
      }
      this.refreshHud();
      this.syncPublicState();
    }
    completeCurrentJar(station) {
      const cleanBonus = this.currentJar && !this.currentJar.hadMistake ? 150 : 75;
      const crystalGain = this.currentJar && !this.currentJar.hadMistake ? 2 : 1;
      this.score += cleanBonus;
      this.crystals += crystalGain;
      this.jarsCompleted += 1;
      this.timeLeft = Math.min(ROUND_DURATION_SECONDS, this.timeLeft + 4);
      let dirty = false;
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
        dirty = true;
      }
      if (this.crystals > this.saveData.bestCrystals) {
        this.saveData.bestCrystals = this.crystals;
        dirty = true;
      }
      this.saveData.totalJarsPurified += 1;
      dirty = true;
      if (dirty) saveProgress(this.saveData);
      this.audio.playSfx("crystal", 0.78);
      this.setApprenticePose("happy", 1.5);
      this.showBanner(
        cleanBonus >= 150 ? `PURE BATCH! +${cleanBonus} & +${crystalGain} CRYSTALS!` : `JAR PURIFIED! +${cleanBonus} & +${crystalGain} CRYSTAL`,
        "good"
      );
      const crystal = this.add.image(station.baseX, station.baseY - 24, "crystal_reward").setScale(0.32 * this.getWorldScale()).setDepth(50);
      this.spawnSparkles(station.baseX, station.baseY - 24, 8119285, 22);
      this.tweens.add({
        targets: this.jarVisual,
        alpha: 0,
        scale: this.getJarBaseScale() * 0.4,
        duration: 200
      });
      this.tweens.add({
        targets: crystal,
        x: this.crystalIcon.x,
        y: this.crystalIcon.y,
        scale: 0.14,
        duration: 520,
        ease: "Cubic.easeInOut",
        onComplete: () => {
          crystal.destroy();
          this.tweens.add({
            targets: this.crystalIcon,
            scale: 0.2,
            yoyo: true,
            duration: 110
          });
        }
      });
      this.time.delayedCall(420, () => {
        if (this.screen === "playing") {
          this.spawnNextJar(true);
        }
        this.busyRouting = false;
      });
    }
    handleBackfire(toolId, station, reason, shortTip) {
      if (this.currentJar) {
        this.currentJar.hadMistake = true;
      }
      this.streak = 0;
      this.score = Math.max(0, this.score - 35);
      this.timeLeft = Math.max(0, this.timeLeft - 3);
      this.audio.playSfx("backfire", 0.78);
      if (navigator.vibrate) navigator.vibrate([25, 30, 25]);
      this.cameras.main.shake(200, 7e-3);
      this.spawnSmokePuff(station.baseX, station.baseY - 24);
      this.spawnSparkles(station.baseX, station.baseY - 20, 16749107, 12);
      this.spawnFloatingText(station.baseX, station.baseY - 68, `${shortTip} -3s`, "#fca5a5");
      this.setApprenticePose("sooty", 1.45);
      this.showBanner(reason, "bad");
      station.sprite.setTint(16752762).setTintMode(import_phaser4.default.TintModes.FILL);
      this.time.delayedCall(160, () => {
        station.sprite.clearTint().setTintMode(import_phaser4.default.TintModes.MULTIPLY);
      });
      if (toolId === "burner" && this.burnerHeat < 40) {
        this.drawBurnerHeatBar();
      }
      this.time.delayedCall(280, () => {
        this.returnJarHome();
        this.busyRouting = false;
      });
      this.refreshHud();
      this.syncPublicState();
    }
    returnJarHome() {
      this.tweens.killTweensOf(this.jarVisual);
      this.tweens.add({
        targets: this.jarVisual,
        x: this.jarHomeX,
        y: this.jarHomeY,
        scale: this.getJarBaseScale(),
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    triggerDraft() {
      if (this.screen !== "playing") return;
      this.draftActive = true;
      this.draftVisualTimer = 2.6;
      this.burnerHeat = Math.max(12, this.burnerHeat - 78);
      this.audio.playSfx("draft", 0.65);
      this.drawBurnerHeatBar();
      this.showBanner("SUDDEN DRAFT! TAP THE BURNER TO RELIGHT!", "info");
      this.spawnDraftWindStreaks();
      this.syncPublicState();
    }
    relightBurner() {
      if (this.screen !== "playing" || this.paused) return false;
      this.burnerHeat = 100;
      this.draftActive = false;
      this.audio.playSfx("relight", 0.72);
      const burner = this.stations.burner;
      this.spawnSparkles(burner.baseX, burner.baseY - 10, 16751413, 16);
      this.spawnFloatingText(burner.baseX, burner.baseY - 66, "FLAME RELIT!", "#fde68a");
      this.drawBurnerHeatBar();
      this.syncPublicState();
      return true;
    }
    finishInspectionRound() {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      this.timeLeft = 0;
      this.busyRouting = false;
      this.isDraggingJar = false;
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
      }
      if (this.crystals > this.saveData.bestCrystals) {
        this.saveData.bestCrystals = this.crystals;
      }
      saveProgress(this.saveData);
      this.audio.playSfx("bell", 0.82);
      this.tweens.add({
        targets: this.royalBell,
        angle: { from: -14, to: 14 },
        duration: 65,
        yoyo: true,
        repeat: 5,
        onComplete: () => this.royalBell.setAngle(0)
      });
      this.refreshHud();
      this.showGameOverSheet();
      this.syncPublicState();
    }
    setApprenticePose(pose, duration) {
      this.apprenticePose = pose;
      this.poseTimer = duration;
      const frameMap = { idle: 0, happy: 1, sooty: 2, working: 3 };
      this.apprentice.setFrame(frameMap[pose]);
    }
    spawnSparkles(x, y, tint, count) {
      const emitter = this.add.particles(x, y, "px_spark", {
        speed: { min: 45, max: 145 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.3, end: 0 },
        lifespan: { min: 280, max: 520 },
        tint,
        emitting: false
      });
      emitter.setDepth(48);
      emitter.explode(count);
      this.time.delayedCall(600, () => emitter.destroy());
    }
    spawnSmokePuff(x, y) {
      const emitter = this.add.particles(x, y, "px_smoke", {
        speed: { min: 25, max: 85 },
        angle: { min: 200, max: 340 },
        scale: { start: 0.9, end: 2.1 },
        alpha: { start: 0.85, end: 0 },
        lifespan: { min: 450, max: 750 },
        tint: [5395035, 7434618, 4144966],
        emitting: false
      });
      emitter.setDepth(47);
      emitter.explode(14);
      this.time.delayedCall(820, () => emitter.destroy());
    }
    spawnDraftWindStreaks() {
      const { width, height } = this.scale;
      const burner = this.stations.burner;
      for (let i = 0; i < 8; i++) {
        const startX = width + 30 + i * 28;
        const startY = height * 0.22 + i * 26;
        const streak = this.add.image(startX, startY, "px_wind").setScale(1.8 + i % 3 * 0.5, 1.3).setAlpha(0.75).setDepth(46);
        this.tweens.add({
          targets: streak,
          x: burner.baseX - 180 - i * 20,
          y: burner.baseY + (i % 2 === 0 ? -24 : 18),
          alpha: 0,
          duration: 750 + i * 70,
          delay: i * 55,
          ease: "Sine.easeInOut",
          onComplete: () => streak.destroy()
        });
      }
    }
    spawnFloatingText(x, y, text, color) {
      const label = this.add.text(x, y, text, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#1c1008",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(52);
      this.tweens.add({
        targets: label,
        y: y - 42,
        alpha: 0,
        duration: 850,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
      this.pollHardwareGamepad();
    }
    stepSimulation(dt) {
      this.animClock += dt;
      this.lanternGlows.forEach((glow, idx) => {
        glow.setAlpha(0.13 + Math.sin(this.animClock * 3.1 + idx * 1.7) * 0.045);
      });
      if (this.apprentice) {
        const baseScale = this.getApprenticeScale();
        const bob = Math.sin(this.animClock * 3.2) * 0.018;
        this.apprentice.setScale(baseScale, baseScale * (1 + bob));
      }
      this.jarVisual.updateVisual(dt);
      if (this.paused) return;
      if (this.poseTimer > 0) {
        this.poseTimer -= dt;
        if (this.poseTimer <= 0 && !this.isDraggingJar) {
          this.setApprenticePose("idle", 0);
        }
      }
      if (this.feedbackTimer > 0) {
        this.feedbackTimer -= dt;
        if (this.feedbackTimer <= 0) {
          this.tweens.add({
            targets: this.feedbackBanner,
            alpha: 0,
            duration: 240
          });
        }
      }
      if (this.screen !== "playing") return;
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this.finishInspectionRound();
        return;
      }
      this.draftTimer -= dt;
      if (this.draftTimer <= 0) {
        this.draftTimer = 18 + this.jarCounter % 3 * 3;
        this.triggerDraft();
      }
      if (this.draftVisualTimer > 0) {
        this.draftVisualTimer -= dt;
        if (this.draftVisualTimer <= 0) {
          this.draftActive = false;
        }
      }
      if (this.burnerHeat < 100) {
        this.burnerHeat = Math.min(100, this.burnerHeat + dt * 11);
        this.drawBurnerHeatBar();
      }
      if (!this.firstMoveDone && this.dragHintText.visible) {
        this.dragHintText.setAlpha(0.68 + Math.sin(this.animClock * 4.5) * 0.3);
      }
      this.refreshHud();
      this.syncPublicState();
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.lastGamepadButtons[idx];
      if (this.screen === "title" || this.screen === "gameover") {
        if (justPressed(0) || justPressed(9)) {
          this.audio.unlockAndStartBgm();
          this.startGame();
        }
      } else if (this.screen === "playing" && !this.paused) {
        if (justPressed(14) || justPressed(4)) {
          this.selectedToolIndex = (this.selectedToolIndex + TOOLS.length - 1) % TOOLS.length;
          this.updateGamepadSelectionHighlight();
        } else if (justPressed(15) || justPressed(5)) {
          this.selectedToolIndex = (this.selectedToolIndex + 1) % TOOLS.length;
          this.updateGamepadSelectionHighlight();
        } else if (justPressed(0)) {
          this.routeJarToTool(TOOLS[this.selectedToolIndex].id);
        } else if (justPressed(2)) {
          this.relightBurner();
        }
      }
      this.lastGamepadButtons = pad.buttons.map((b) => b.pressed);
    }
    updateGamepadSelectionHighlight() {
      TOOLS.forEach((t, idx) => {
        this.drawToolCoaster(this.stations[t.id], false, idx === this.selectedToolIndex);
      });
    }
    refreshHud() {
      const secs = Math.ceil(this.timeLeft);
      const mins = Math.floor(secs / 60);
      const rem = secs % 60;
      this.timerText.setText(`${mins}:${rem < 10 ? "0" : ""}${rem}`);
      this.timerText.setColor(secs <= 15 ? "#ff7b7b" : "#ffe49e");
      this.scoreText.setText(`PURITY ${this.score}`);
      this.streakText.setText(this.streak >= 2 ? `x${this.streak}` : "");
      this.crystalText.setText(`${this.crystals}`);
      if (this.currentJar) {
        this.orderText.setText(`#${this.currentJar.id} ${this.currentJar.name.toUpperCase()}`);
      }
    }
    getWorldScale() {
      const { width, height } = this.scale;
      return import_phaser4.default.Math.Clamp(Math.min(width / 1280, height / 720), 0.56, 1.15);
    }
    getJarBaseScale() {
      return this.getWorldScale() * 1;
    }
    getApprenticeScale() {
      return this.getWorldScale() * 0.5;
    }
    layout(width, height) {
      const s = this.getWorldScale();
      const isCompact = width < 920 || height < 460;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);
      const lanternNorms = [
        [0.05, 0.36],
        [0.28, 0.16],
        [0.61, 0.1],
        [0.92, 0.32]
      ];
      this.lanternGlows.forEach((g, idx) => {
        const [nx, ny] = lanternNorms[idx];
        const lx = width / 2 + (nx - 0.5) * 2048 * bgScale;
        const ly = height / 2 + (ny - 0.5) * 1024 * bgScale;
        g.setPosition(lx, ly).setRadius(54 * bgScale);
      });
      const hudPadX = isCompact ? 58 : 20;
      const hudH = isCompact ? 46 : 54;
      const hudTop = isCompact ? 8 : 14;
      const hudW = width - hudPadX - 16;
      this.hudBg.clear();
      this.hudBg.fillStyle(2036492, 0.88);
      this.hudBg.lineStyle(2, 12750665, 0.92);
      this.hudBg.fillRoundedRect(hudPadX, hudTop, hudW, hudH, 10);
      this.hudBg.strokeRoundedRect(hudPadX, hudTop, hudW, hudH, 10);
      const hudMidY = hudTop + hudH / 2;
      this.timerText.setFontSize(isCompact ? "16px" : "21px").setOrigin(0, 0.5).setPosition(hudPadX + 16, hudMidY);
      this.scoreText.setFontSize(isCompact ? "14px" : "17px").setOrigin(0, 0.5).setPosition(hudPadX + (isCompact ? 92 : 122), hudMidY);
      this.streakText.setFontSize(isCompact ? "12px" : "14px").setOrigin(0, 0.5).setPosition(hudPadX + (isCompact ? 215 : 276), hudMidY);
      this.orderText.setFontSize(isCompact ? "11px" : "13px").setPosition(hudPadX + hudW * 0.54, hudMidY).setVisible(width >= 680);
      this.muteBtnContainer.setPosition(hudPadX + hudW - 50, hudMidY).setScale(isCompact ? 0.86 : 1);
      const crysX = hudPadX + hudW - (isCompact ? 132 : 158);
      this.crystalIcon.setPosition(crysX, hudMidY).setScale(isCompact ? 0.12 : 0.15);
      this.crystalText.setFontSize(isCompact ? "14px" : "18px").setOrigin(0, 0.5).setPosition(crysX + 20, hudMidY);
      this.feedbackBanner.setPosition(width / 2, hudTop + hudH + (isCompact ? 24 : 30));
      const stationY = height * (isCompact ? 0.48 : 0.47);
      const arcOffsets = [0.02, -0.03, -0.03, 0.02];
      const startX = width * (isCompact ? 0.22 : 0.25);
      const endX = width * (isCompact ? 0.84 : 0.81);
      const spanX = endX - startX;
      TOOLS.forEach((tool, idx) => {
        const st = this.stations[tool.id];
        const frac = idx / (TOOLS.length - 1);
        st.baseX = startX + spanX * frac;
        st.baseY = stationY + height * arcOffsets[idx];
        st.container.setPosition(st.baseX, st.baseY).setScale(s);
        this.drawToolCoaster(st, this.hoveredTool === tool.id, false);
      });
      this.drawBurnerHeatBar();
      this.apprentice.setPosition(width * (isCompact ? 0.09 : 0.11), height * 0.78);
      this.apprentice.setScale(this.getApprenticeScale());
      this.royalBell.setPosition(width * 0.92, height * 0.72).setScale(0.32 * s);
      this.jarHomeX = width * 0.51;
      this.jarHomeY = height * (isCompact ? 0.75 : 0.77);
      this.intakeTray.clear();
      const trayW = 240 * s;
      const trayH = 82 * s;
      this.intakeTray.fillStyle(2824206, 0.68);
      this.intakeTray.lineStyle(3, 13079112, 0.85);
      this.intakeTray.fillEllipse(this.jarHomeX, this.jarHomeY + 34 * s, trayW, trayH);
      this.intakeTray.strokeEllipse(this.jarHomeX, this.jarHomeY + 34 * s, trayW, trayH);
      this.intakeLabel.setFontSize(isCompact ? "10px" : "12px").setPosition(this.jarHomeX, this.jarHomeY - 76 * s);
      this.dragHintText.setFontSize(isCompact ? "11px" : "13px").setPosition(this.jarHomeX, Math.min(height - 16, this.jarHomeY + 106 * s));
      if (!this.isDraggingJar && !this.busyRouting) {
        this.jarVisual.setPosition(this.jarHomeX, this.jarHomeY);
        this.jarVisual.setScale(this.getJarBaseScale());
      }
      const overlayScale = import_phaser4.default.Math.Clamp(Math.min((width - 32) / 620, (height - 28) / 390), 0.58, 1.05);
      this.titleOverlay.setPosition(width / 2, height / 2).setScale(overlayScale);
      this.gameoverOverlay.setPosition(width / 2, height / 2).setScale(overlayScale);
      if (this.gameoverSeal) {
        this.gameoverSeal.setPosition(width / 2 + 146 * overlayScale, height / 2 - 8 * overlayScale).setScale(0.44 * overlayScale);
      }
    }
    getPublicState() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 1,
        crystals: this.crystals,
        jarsCompleted: this.jarsCompleted,
        streak: this.streak,
        bestStreak: this.bestStreak,
        timeLeft: Math.round(this.timeLeft * 10) / 10,
        burnerHeat: Math.round(this.burnerHeat),
        draftActive: this.draftActive,
        muted: this.audio ? this.audio.isMuted() : this.saveData.muted,
        highScore: this.saveData.highScore,
        currentJar: this.currentJar ? {
          name: this.currentJar.name,
          remaining: [...this.currentJar.remaining]
        } : null,
        player: {
          pose: this.apprenticePose
        }
      };
    }
    syncPublicState() {
      if (window.game) {
        window.game.state = this.getPublicState();
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.getPublicState(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.syncPublicState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => this.startGame(),
        routeToTool: (toolId) => this.routeJarToTool(toolId),
        relightBurner: () => this.relightBurner(),
        triggerDraft: () => this.triggerDraft()
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 800))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser5.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1b120c",
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      scale: {
        mode: import_phaser5.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      scene: [BootScene, WorkshopScene],
      callbacks: {
        postBoot: (game) => {
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (ev) => {
              ev.preventDefault();
            });
          }
        }
      }
    };
    new import_phaser5.default.Game(config);
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVo0OXdVQi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvV29ya3Nob3BTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvamFyVmlzdWFsLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgV29ya3Nob3BTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1dvcmtzaG9wU2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDgwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udCBpZiBuZWVkZWRcbiAgICB9XG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxYjEyMGMnLFxuICAgIHBpeGVsQXJ0OiB0cnVlLFxuICAgIGFudGlhbGlhczogZmFsc2UsXG4gICAgcm91bmRQaXhlbHM6IHRydWUsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBXb3Jrc2hvcFNjZW5lXSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0sXG4gIH07XG5cbiAgbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBsb2FkaW5nVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdQUkVQQVJJTkcgQVBPVEhFQ0FSWS4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1ZGViMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxvYWRpbmdUZXh0LmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmQgJiBTcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b3Jrc2hvcF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvd29ya3Nob3BfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdhcHByZW50aWNlJywgJ2Fzc2V0cy9zcHJpdGVzL2FwcHJlbnRpY2Vfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0b29sX21hZ25ldCcsICdhc3NldHMvc3ByaXRlcy90b29sX21hZ25ldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rvb2xfc2lldmUnLCAnYXNzZXRzL3Nwcml0ZXMvdG9vbF9zaWV2ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rvb2xfZmlsdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3Rvb2xfZmlsdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndG9vbF9idXJuZXInLCAnYXNzZXRzL3Nwcml0ZXMvdG9vbF9idXJuZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdqYXJfYmFzZScsICdhc3NldHMvc3ByaXRlcy9qYXJfYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyeXN0YWxfcmV3YXJkJywgJ2Fzc2V0cy9zcHJpdGVzL2NyeXN0YWxfcmV3YXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F4X3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvd2F4X3NlYWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb3lhbF9iZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3JveWFsX2JlbGwucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnd29ya3Nob3BfYmdtJywgJ2Fzc2V0cy9hdWRpby93b3Jrc2hvcF9iZ20ubXAzJyk7XG4gICAgY29uc3Qgc2Z4TGlzdCA9IFtcbiAgICAgICdjbGluaycsXG4gICAgICAnbWFnbmV0JyxcbiAgICAgICdzaWV2ZScsXG4gICAgICAnZmlsdGVyJyxcbiAgICAgICdidXJuZXInLFxuICAgICAgJ2RyYWZ0JyxcbiAgICAgICdyZWxpZ2h0JyxcbiAgICAgICdiYWNrZmlyZScsXG4gICAgICAnY3J5c3RhbCcsXG4gICAgICAnYmVsbCcsXG4gICAgICAnd2F4X3NlYWwnLFxuICAgICAgJ2NsaWNrJyxcbiAgICBdO1xuICAgIGZvciAoY29uc3Qgc2Z4IG9mIHNmeExpc3QpIHtcbiAgICAgIHRoaXMubG9hZC5hdWRpbyhzZngsIGBhc3NldHMvYXVkaW8vJHtzZnh9LndhdmApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbnN1cmVQYXJ0aWNsZVRleHR1cmVzKCk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnV29ya3Nob3BTY2VuZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVQYXJ0aWNsZVRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3B4X3NwYXJrJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsUmVjdCgyLCAwLCA0LCA4KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMiwgOCwgNCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncHhfc3BhcmsnLCA4LCA4KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdweF9zbW9rZScpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSgxMCwgMTAsIDkpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3B4X3Ntb2tlJywgMjAsIDIwKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdweF93aW5kJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhkZmY5ZmYsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoMCwgMSwgMjgsIDQsIDIpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3B4X3dpbmQnLCAyOCwgNik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDT05UQU1JTkFOVFMsXG4gIFBPVElPTl9OQU1FUyxcbiAgUk9VTkRfRFVSQVRJT05fU0VDT05EUyxcbiAgVE9PTF9CWV9JRCxcbiAgVE9PTFMsXG4gIGV2YWx1YXRlU2VwYXJhdGlvbixcbiAgZ2VuZXJhdGVKYXJDb250YW1pbmFudHMsXG4gIGdldFJveWFsUmFuayxcbn0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IEphclZpc3VhbCB9IGZyb20gJy4uL2phclZpc3VhbCc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgR2FtZVB1YmxpY1N0YXRlLCBHYW1lU2NyZWVuLCBKYXJPcmRlciwgU2F2ZURhdGEsIFRvb2xJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFRvb2xTdGF0aW9uVmlldyB7XG4gIGlkOiBUb29sSWQ7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgY29hc3RlcjogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcGxhdGVCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN1YlRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgLy8gQnVybmVyLXNwZWNpZmljIFVJXG4gIGhlYXRCZz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgaGVhdEZpbGw/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGNvbGRQcm9tcHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZmxhbWVHbG93PzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuZXhwb3J0IGNsYXNzIFdvcmtzaG9wU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogMCxcbiAgICBiZXN0Q3J5c3RhbHM6IDAsXG4gICAgdG90YWxKYXJzUHVyaWZpZWQ6IDAsXG4gICAgbXV0ZWQ6IGZhbHNlLFxuICB9O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjcnlzdGFscyA9IDA7XG4gIHByaXZhdGUgamFyc0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB0aW1lTGVmdCA9IFJPVU5EX0RVUkFUSU9OX1NFQ09ORFM7XG4gIHByaXZhdGUgYnVybmVySGVhdCA9IDEwMDtcbiAgcHJpdmF0ZSBkcmFmdEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWZ0VGltZXIgPSAxNTtcbiAgcHJpdmF0ZSBkcmFmdFZpc3VhbFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50SmFyOiBKYXJPcmRlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGphckNvdW50ZXIgPSAwO1xuICBwcml2YXRlIGJ1c3lSb3V0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZmlyc3RNb3ZlRG9uZSA9IGZhbHNlO1xuXG4gIC8vIEFwcHJlbnRpY2Ugc3RhdGVcbiAgcHJpdmF0ZSBhcHByZW50aWNlUG9zZTogJ2lkbGUnIHwgJ2hhcHB5JyB8ICdzb290eScgfCAnd29ya2luZycgPSAnaWRsZSc7XG4gIHByaXZhdGUgcG9zZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBhbmltQ2xvY2sgPSAwO1xuXG4gIC8vIEdhbWVwYWQgbmF2aWdhdGlvblxuICBwcml2YXRlIHNlbGVjdGVkVG9vbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIC8vIFZpc3VhbHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxhbnRlcm5HbG93czogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG4gIHByaXZhdGUgYXBwcmVudGljZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcm95YWxCZWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGludGFrZVRyYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaW50YWtlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkcmFnSGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGF0aW9uczogUmVjb3JkPFRvb2xJZCwgVG9vbFN0YXRpb25WaWV3PiA9IHt9IGFzIFJlY29yZDxUb29sSWQsIFRvb2xTdGF0aW9uVmlldz47XG4gIHByaXZhdGUgamFyVmlzdWFsITogSmFyVmlzdWFsO1xuICBwcml2YXRlIGphckhvbWVYID0gMDtcbiAgcHJpdmF0ZSBqYXJIb21lWSA9IDA7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ0phciA9IGZhbHNlO1xuICBwcml2YXRlIGhvdmVyZWRUb29sOiBUb29sSWQgfCBudWxsID0gbnVsbDtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjcnlzdGFsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNyeXN0YWxJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG9yZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZlZWRiYWNrQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmZWVkYmFja0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZlZWRiYWNrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZlZWRiYWNrVGltZXIgPSAwO1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdhbWVvdmVyU2VhbDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1dvcmtzaG9wU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5jcnlzdGFscyA9IDA7XG4gICAgdGhpcy5qYXJzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnRpbWVMZWZ0ID0gUk9VTkRfRFVSQVRJT05fU0VDT05EUztcbiAgICB0aGlzLmJ1cm5lckhlYXQgPSAxMDA7XG4gICAgdGhpcy5kcmFmdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZnRUaW1lciA9IDE1O1xuICAgIHRoaXMuZHJhZnRWaXN1YWxUaW1lciA9IDA7XG4gICAgdGhpcy5jdXJyZW50SmFyID0gbnVsbDtcbiAgICB0aGlzLmphckNvdW50ZXIgPSAwO1xuICAgIHRoaXMuYnVzeVJvdXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmZpcnN0TW92ZURvbmUgPSBmYWxzZTtcbiAgICB0aGlzLmFwcHJlbnRpY2VQb3NlID0gJ2lkbGUnO1xuICAgIHRoaXMucG9zZVRpbWVyID0gMDtcbiAgICB0aGlzLmlzRHJhZ2dpbmdKYXIgPSBmYWxzZTtcbiAgICB0aGlzLmhvdmVyZWRUb29sID0gbnVsbDtcbiAgICB0aGlzLmxhbnRlcm5HbG93cyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcih0aGlzLCB0aGlzLnNhdmVEYXRhLm11dGVkKTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3MgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBzdGFydHVwXG4gICAgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gbG9hZGVkO1xuICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZChsb2FkZWQubXV0ZWQpO1xuICAgICAgdGhpcy5yZWZyZXNoTXV0ZUxhYmVsKCk7XG4gICAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kICsgY296eSBsYW50ZXJuIGdsb3dzXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmtzaG9wX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoMCwgMCwgNTYsIDB4ZmZiMzQ3LCAwLjE2KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldERlcHRoKDEpO1xuICAgICAgdGhpcy5sYW50ZXJuR2xvd3MucHVzaChnbG93KTtcbiAgICB9XG5cbiAgICAvLyAyLiBBcHByZW50aWNlIEFwb3RoZWNhcnlcbiAgICB0aGlzLmFwcHJlbnRpY2UgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCAwLCAnYXBwcmVudGljZScsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMS4wKVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgLy8gMy4gUm95YWwgSW5zcGVjdGlvbiBCZWxsIG9uIHRoZSB3b3JrYmVuY2ggcmlnaHQgZWRnZVxuICAgIHRoaXMucm95YWxCZWxsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncm95YWxfYmVsbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgLy8gNC4gSW50YWtlIFRyYXkgb24gdGhlIGZvcmVncm91bmQgd29ya2JlbmNoXG4gICAgdGhpcy5pbnRha2VUcmF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLmludGFrZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBQ1RJVkUgTUlYVFVSRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNWRlYjMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZHJhZ0hpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdEUkFHIEpBUiBUTyBBIFRPT0wgKE9SIFRBUCBUT09MKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTQ5ZScsXG4gICAgICAgIHN0cm9rZTogJyMyNjE2MGMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gNS4gRm91ciBJc29tZXRyaWMgVG9vbCBTdGF0aW9uc1xuICAgIHRoaXMuY3JlYXRlVG9vbFN0YXRpb25zKCk7XG5cbiAgICAvLyA2LiBBY3RpdmUgTWl4ZWQgSmFyIChkcmFnZ2FibGUpXG4gICAgdGhpcy5qYXJWaXN1YWwgPSBuZXcgSmFyVmlzdWFsKHRoaXMsIDAsIDApO1xuICAgIHRoaXMuamFyVmlzdWFsLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmphclZpc3VhbC5zZXRTaXplKDEyMCwgMTUwKTtcbiAgICB0aGlzLmphclZpc3VhbC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcbiAgICB0aGlzLmlucHV0LnNldERyYWdnYWJsZSh0aGlzLmphclZpc3VhbCk7XG5cbiAgICB0aGlzLmJpbmREcmFnQW5kS2V5Ym9hcmQoKTtcblxuICAgIC8vIDcuIFRvcCBIVUQgJiBGZWVkYmFjayBCYW5uZXJcbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuICAgIHRoaXMuY3JlYXRlRmVlZGJhY2tCYW5uZXIoKTtcblxuICAgIC8vIDguIFRpdGxlICYgR2FtZSBPdmVyIE92ZXJsYXlzXG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZUdhbWVPdmVyT3ZlcmxheSgpO1xuXG4gICAgLy8gU3Bhd24gYSBwcmV2aWV3IGphciBvbiB0aGUgd29ya2JlbmNoIHNvIHRoZSBsaXZlIHRpdGxlIHdvcmxkIGxvb2tzIGFsaXZlXG4gICAgdGhpcy5zcGF3bk5leHRKYXIoZmFsc2UpO1xuXG4gICAgLy8gTGF5b3V0IGZvciBjdXJyZW50IHZpZXdwb3J0ICYgc3Vic2NyaWJlIHRvIHJlc2l6ZXNcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgLy8gUmVnaXN0ZXIgd2luZG93LmdhbWUgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG5cbiAgICAvLyBDbGVhbiBzaHV0ZG93blxuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVG9vbFN0YXRpb25zKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdG9vbCBvZiBUT09MUykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgpO1xuICAgICAgY29uc3QgY29hc3RlciA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAtMTQsIHRvb2wudGV4dHVyZUtleSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRTY2FsZSgwLjQ2KTtcbiAgICAgIGNvbnN0IHBsYXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICBjb25zdCBuYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDQ4LCBgJHt0b29sLmtleU51bX0uICR7dG9vbC5zaG9ydExhYmVsfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgNjQsIENPTlRBTUlOQU5UU1t0b29sLnRhcmdldF0uc2hvcnRMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6IHRvb2wuYWNjZW50SGV4LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgOCwgMTMyLCAxMzYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbY29hc3Rlciwgc3ByaXRlLCBwbGF0ZUJnLCBuYW1lVGV4dCwgc3ViVGV4dCwgaGl0Wm9uZV0pO1xuXG4gICAgICBjb25zdCBzdGF0aW9uOiBUb29sU3RhdGlvblZpZXcgPSB7XG4gICAgICAgIGlkOiB0b29sLmlkLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGNvYXN0ZXIsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcGxhdGVCZyxcbiAgICAgICAgbmFtZVRleHQsXG4gICAgICAgIHN1YlRleHQsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIGJhc2VYOiAwLFxuICAgICAgICBiYXNlWTogMCxcbiAgICAgIH07XG5cbiAgICAgIGlmICh0b29sLmlkID09PSAnYnVybmVyJykge1xuICAgICAgICBzdGF0aW9uLmZsYW1lR2xvdyA9IHRoaXMuYWRkXG4gICAgICAgICAgLmNpcmNsZSgwLCAtNCwgMzQsIDB4ZmY5YjM1LCAwLjI1KVxuICAgICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICAgICAgc3RhdGlvbi5oZWF0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBzdGF0aW9uLmhlYXRGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgc3RhdGlvbi5jb2xkUHJvbXB0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAtNzYsICdDT0xEISBUQVAgVE8gUkVMSUdIVCcsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZTBmN2ZmJyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxZDRlZDgnLFxuICAgICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY29udGFpbmVyLmFkZChbc3RhdGlvbi5mbGFtZUdsb3csIHN0YXRpb24uaGVhdEJnLCBzdGF0aW9uLmhlYXRGaWxsLCBzdGF0aW9uLmNvbGRQcm9tcHRdKTtcbiAgICAgIH1cblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgICAgaWYgKHRvb2wuaWQgPT09ICdidXJuZXInICYmIHRoaXMuYnVybmVySGVhdCA8IDY1KSB7XG4gICAgICAgICAgdGhpcy5yZWxpZ2h0QnVybmVyKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucm91dGVKYXJUb1Rvb2wodG9vbC5pZCk7XG4gICAgICB9KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzRHJhZ2dpbmdKYXIpIHtcbiAgICAgICAgICB0aGlzLmRyYXdUb29sQ29hc3RlcihzdGF0aW9uLCB0cnVlLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ0phcikge1xuICAgICAgICAgIHRoaXMuZHJhd1Rvb2xDb2FzdGVyKHN0YXRpb24sIGZhbHNlLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnN0YXRpb25zW3Rvb2wuaWRdID0gc3RhdGlvbjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUb29sQ29hc3RlcihzdGF0aW9uOiBUb29sU3RhdGlvblZpZXcsIGhpZ2hsaWdodDogYm9vbGVhbiwgc2VsZWN0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB0b29sID0gVE9PTF9CWV9JRFtzdGF0aW9uLmlkXTtcbiAgICBjb25zdCBnID0gc3RhdGlvbi5jb2FzdGVyO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFNvZnQgZHJvcCBzaGFkb3dcbiAgICBnLmZpbGxTdHlsZSgweDE4MGUwOCwgMC40NSk7XG4gICAgZy5maWxsRWxsaXBzZSgwLCAyNiwgMTE0LCA0NCk7XG5cbiAgICAvLyBCcmFzcyBjb2FzdGVyIHJpbmdcbiAgICBjb25zdCByaW5nQ29sb3IgPSBoaWdobGlnaHQgPyAweGZmZTA2NiA6IHNlbGVjdGVkID8gMHg3YmUzZjUgOiAweDljNmMzYjtcbiAgICBjb25zdCByaW5nQWxwaGEgPSBoaWdobGlnaHQgPyAwLjk1IDogc2VsZWN0ZWQgPyAwLjg1IDogMC43MjtcbiAgICBnLmxpbmVTdHlsZShoaWdobGlnaHQgPyA0IDogMi41LCByaW5nQ29sb3IsIHJpbmdBbHBoYSk7XG4gICAgZy5maWxsU3R5bGUoaGlnaGxpZ2h0ID8gdG9vbC5hY2NlbnRDb2xvciA6IDB4M2IyNDE2LCBoaWdobGlnaHQgPyAwLjM0IDogMC41NSk7XG4gICAgZy5maWxsRWxsaXBzZSgwLCAyMiwgMTA4LCA0MCk7XG4gICAgZy5zdHJva2VFbGxpcHNlKDAsIDIyLCAxMDgsIDQwKTtcblxuICAgIC8vIE5hbWVwbGF0ZSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgcCA9IHN0YXRpb24ucGxhdGVCZztcbiAgICBwLmNsZWFyKCk7XG4gICAgcC5maWxsU3R5bGUoMHgyMTE0MGQsIDAuOSk7XG4gICAgcC5saW5lU3R5bGUoMiwgaGlnaGxpZ2h0ID8gMHhmZmUwNjYgOiAweGIzODI0OCwgMC45NSk7XG4gICAgcC5maWxsUm91bmRlZFJlY3QoLTU4LCAzNiwgMTE2LCAzOCwgNik7XG4gICAgcC5zdHJva2VSb3VuZGVkUmVjdCgtNTgsIDM2LCAxMTYsIDM4LCA2KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0J1cm5lckhlYXRCYXIoKTogdm9pZCB7XG4gICAgY29uc3QgYnVybmVyID0gdGhpcy5zdGF0aW9ucy5idXJuZXI7XG4gICAgaWYgKCFidXJuZXIgfHwgIWJ1cm5lci5oZWF0QmcgfHwgIWJ1cm5lci5oZWF0RmlsbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYmFyVyA9IDkyO1xuICAgIGNvbnN0IGJhckggPSAxMDtcbiAgICBjb25zdCBieCA9IC1iYXJXIC8gMjtcbiAgICBjb25zdCBieSA9IC02MjtcblxuICAgIGJ1cm5lci5oZWF0QmcuY2xlYXIoKTtcbiAgICBidXJuZXIuaGVhdEJnLmZpbGxTdHlsZSgweDFhMTEwYiwgMC45Mik7XG4gICAgYnVybmVyLmhlYXRCZy5saW5lU3R5bGUoMS41LCAweGQ0YTQ1OSwgMC45KTtcbiAgICBidXJuZXIuaGVhdEJnLmZpbGxSb3VuZGVkUmVjdChieCAtIDIsIGJ5IC0gMiwgYmFyVyArIDQsIGJhckggKyA0LCA0KTtcbiAgICBidXJuZXIuaGVhdEJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gMiwgYnkgLSAyLCBiYXJXICsgNCwgYmFySCArIDQsIDQpO1xuXG4gICAgYnVybmVyLmhlYXRGaWxsLmNsZWFyKCk7XG4gICAgY29uc3QgZnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYnVybmVySGVhdCAvIDEwMCwgMCwgMSk7XG4gICAgY29uc3QgY29sID0gdGhpcy5idXJuZXJIZWF0IDwgNDAgPyAweDM4YmRmOCA6IHRoaXMuYnVybmVySGVhdCA8IDc1ID8gMHhmNTllMGIgOiAweGZmNmIyYjtcbiAgICBidXJuZXIuaGVhdEZpbGwuZmlsbFN0eWxlKGNvbCwgMSk7XG4gICAgaWYgKGZyYWMgPiAwLjAyKSB7XG4gICAgICBidXJuZXIuaGVhdEZpbGwuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgTWF0aC5tYXgoNCwgYmFyVyAqIGZyYWMpLCBiYXJILCAzKTtcbiAgICB9XG5cbiAgICBpZiAoYnVybmVyLmZsYW1lR2xvdykge1xuICAgICAgYnVybmVyLmZsYW1lR2xvdy5zZXRBbHBoYSgwLjA2ICsgZnJhYyAqIDAuMjYpO1xuICAgICAgYnVybmVyLmZsYW1lR2xvdy5zZXRGaWxsU3R5bGUodGhpcy5idXJuZXJIZWF0IDwgNDAgPyAweDM4YmRmOCA6IDB4ZmY5YjM1KTtcbiAgICB9XG4gICAgaWYgKGJ1cm5lci5jb2xkUHJvbXB0KSB7XG4gICAgICBjb25zdCBzaG93Q29sZCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5idXJuZXJIZWF0IDwgNTA7XG4gICAgICBidXJuZXIuY29sZFByb21wdC5zZXRWaXNpYmxlKHNob3dDb2xkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnRpbWVyVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzE6MzAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZTQ5ZScsXG4gICAgfSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BVUklUWSAwJywge1xuICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zdHJlYWtUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM5ZWU4OGUnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5jcnlzdGFsSWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjcnlzdGFsX3Jld2FyZCcpLnNldFNjYWxlKDAuMTQpO1xuICAgIHRoaXMuY3J5c3RhbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcwJywge1xuICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM3YmUzZjUnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5vcmRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0pBUiAjMScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1ZGViMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBNdXRlIHRvZ2dsZSBidXR0b25cbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmU0OWUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IG11dGVab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA4MiwgMzQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBtdXRlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy5yZWZyZXNoTXV0ZUxhYmVsKCk7XG4gICAgICBpZiAoIW11dGVkKSB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5hZGQoW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UZXh0LCBtdXRlWm9uZV0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkQmcsXG4gICAgICB0aGlzLnRpbWVyVGV4dCxcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgICAgdGhpcy5zdHJlYWtUZXh0LFxuICAgICAgdGhpcy5jcnlzdGFsSWNvbixcbiAgICAgIHRoaXMuY3J5c3RhbFRleHQsXG4gICAgICB0aGlzLm9yZGVyVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lcixcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy5yZWZyZXNoTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm11dGVCdG5UZXh0IHx8ICF0aGlzLm11dGVCdG5CZykgcmV0dXJuO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpbyA/IHRoaXMuYXVkaW8uaXNNdXRlZCgpIDogdGhpcy5zYXZlRGF0YS5tdXRlZDtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnTVVURUQnIDogJ1NPVU5EJyk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRDb2xvcihtdXRlZCA/ICcjZjg3MTcxJyA6ICcjZmZlNDllJyk7XG4gICAgdGhpcy5tdXRlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsU3R5bGUoMHgyNDE2MGUsIDAuOTIpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmxpbmVTdHlsZSgyLCBtdXRlZCA/IDB4ZWY0NDQ0IDogMHhjMjhmNDksIDAuOSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC00MCwgLTE2LCA4MCwgMzIsIDYpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC00MCwgLTE2LCA4MCwgMzIsIDYpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVGZWVkYmFja0Jhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQ1KS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLmZlZWRiYWNrQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmOGU3JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuYWRkKFt0aGlzLmZlZWRiYWNrQmcsIHRoaXMuZmVlZGJhY2tUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIobWVzc2FnZTogc3RyaW5nLCBraW5kOiAnZ29vZCcgfCAnYmFkJyB8ICdpbmZvJyA9ICdpbmZvJyk6IHZvaWQge1xuICAgIGNvbnN0IHBhbGV0dGUgPSB7XG4gICAgICBnb29kOiB7IGJnOiAweDE2NDIyZCwgYm9yZGVyOiAweDZlZTdiNywgdGV4dDogJyNlY2ZkZjUnIH0sXG4gICAgICBiYWQ6IHsgYmc6IDB4NWMxOTE5LCBib3JkZXI6IDB4ZmNhNWE1LCB0ZXh0OiAnI2ZlZjJmMicgfSxcbiAgICAgIGluZm86IHsgYmc6IDB4MWUzNTUyLCBib3JkZXI6IDB4N2RkM2ZjLCB0ZXh0OiAnI2YwZjlmZicgfSxcbiAgICB9W2tpbmRdO1xuXG4gICAgdGhpcy5mZWVkYmFja1RleHQuc2V0VGV4dChtZXNzYWdlKTtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dC5zZXRDb2xvcihwYWxldHRlLnRleHQpO1xuICAgIGNvbnN0IHBhZFggPSAxODtcbiAgICBjb25zdCBwYWRZID0gMTA7XG4gICAgY29uc3QgYncgPSBNYXRoLm1heCgyNDAsIHRoaXMuZmVlZGJhY2tUZXh0LndpZHRoICsgcGFkWCAqIDIpO1xuICAgIGNvbnN0IGJoID0gTWF0aC5tYXgoMzYsIHRoaXMuZmVlZGJhY2tUZXh0LmhlaWdodCArIHBhZFkgKiAyKTtcblxuICAgIHRoaXMuZmVlZGJhY2tCZy5jbGVhcigpO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5maWxsU3R5bGUocGFsZXR0ZS5iZywgMC45NCk7XG4gICAgdGhpcy5mZWVkYmFja0JnLmxpbmVTdHlsZSgyLjUsIHBhbGV0dGUuYm9yZGVyLCAxKTtcbiAgICB0aGlzLmZlZWRiYWNrQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgdGhpcy5mZWVkYmFja0JnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG5cbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLnNldEFscGhhKDEpO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuc2V0U2NhbGUoMC45Mik7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuZmVlZGJhY2tCYW5uZXIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmZlZWRiYWNrQmFubmVyLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0ga2luZCA9PT0gJ2JhZCcgPyAyLjQgOiAxLjc7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyMDAwLCAxMjAwLCAweDE0MGMwNywgMC41Mik7XG4gICAgc2NyaW0uc2V0SW50ZXJhY3RpdmUoKTsgLy8gY2FwdHVyZXMgc3RyYXkgY2xpY2tzIGNsZWFubHlcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgyYTFhMTAsIDAuOTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSg0LCAweGQ5YTU0YywgMSk7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KC0yOTAsIC0xNzIsIDU4MCwgMzQ0LCAxNCk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoLTI5MCwgLTE3MiwgNTgwLCAzNDQsIDE0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMS41LCAweDZiNDcyNSwgMC45KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdCgtMjgwLCAtMTYyLCA1NjAsIDMyNCwgMTApO1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEzNiwgJ1BPVElPTiBGSUxURVIgUEFOVFJZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdiZTNmNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTk2LCAnQUxDSEVNSVNUIFNJRlQgJiBCUkVXJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA4YScsXG4gICAgICAgIHN0cm9rZTogJyMxYjBmMDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC00NixcbiAgICAgICAgJ1B1cmlmeSBtaXhlZCBqYXJzIGluIHRoZSByaWdodCBvcmRlclxcbmJlZm9yZSB0aGUgUm95YWwgSW5zcGVjdGlvbiBCZWxsIHJpbmdzIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y1ZTZjYycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyA0LXN0ZXAgb3JkZXIgbGVnZW5kIHJvd1xuICAgIGNvbnN0IGxlZ2VuZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBsZWdlbmRCZy5maWxsU3R5bGUoMHgxYjEwMGEsIDAuODUpO1xuICAgIGxlZ2VuZEJnLmxpbmVTdHlsZSgxLjUsIDB4OGM2MjM5LCAwLjg1KTtcbiAgICBsZWdlbmRCZy5maWxsUm91bmRlZFJlY3QoLTI1NiwgLTgsIDUxMiwgNjYsIDgpO1xuICAgIGxlZ2VuZEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNTYsIC04LCA1MTIsIDY2LCA4KTtcblxuICAgIGNvbnN0IHN0ZXBJdGVtcyA9IFtcbiAgICAgIHsga2V5OiAndG9vbF9tYWduZXQnLCB0eHQ6ICcxLiBNQUdORVRcXG5Jcm9uJyB9LFxuICAgICAgeyBrZXk6ICd0b29sX3NpZXZlJywgdHh0OiAnMi4gU0lFVkVcXG5QZWJibGVzJyB9LFxuICAgICAgeyBrZXk6ICd0b29sX2ZpbHRlcicsIHR4dDogJzMuIEZJTFRFUlxcblNhbmQnIH0sXG4gICAgICB7IGtleTogJ3Rvb2xfYnVybmVyJywgdHh0OiAnNC4gQlVSTkVSXFxuU2FsdCcgfSxcbiAgICBdO1xuICAgIGNvbnN0IHN0ZXBOb2RlczogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICAgIHN0ZXBJdGVtcy5mb3JFYWNoKChzdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzeCA9IC0xOTAgKyBpZHggKiAxMjY7XG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuaW1hZ2Uoc3ggLSAzNCwgMjUsIHN0LmtleSkuc2V0U2NhbGUoMC4xOCk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHN4ICsgMTYsIDI1LCBzdC50eHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZjZWJkMicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBzdGVwTm9kZXMucHVzaChpY29uLCBsYWJlbCk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IENUQSBidXR0b25cbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd1N0YXJ0QnRuID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKGhvdmVyID8gMHgzYjllNjMgOiAweDJjN2Q0ZCwgMSk7XG4gICAgICBidG5CZy5saW5lU3R5bGUoMywgMHhmZmUwOGEsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0xMzAsIDg2LCAyNjAsIDU2LCAxMCk7XG4gICAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTMwLCA4NiwgMjYwLCA1NiwgMTApO1xuICAgIH07XG4gICAgZHJhd1N0YXJ0QnRuKGZhbHNlKTtcblxuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTE0LCAnU1RBUlQgQlJFV0lORycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZiZWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDExNCwgMjY4LCA2NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd1N0YXJ0QnRuKHRydWUpKTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhd1N0YXJ0QnRuKGZhbHNlKSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW1xuICAgICAgc2NyaW0sXG4gICAgICBwYW5lbCxcbiAgICAgIGJhZGdlLFxuICAgICAgdGl0bGUsXG4gICAgICBzdWJ0aXRsZSxcbiAgICAgIGxlZ2VuZEJnLFxuICAgICAgLi4uc3RlcE5vZGVzLFxuICAgICAgYnRuQmcsXG4gICAgICBidG5UZXh0LFxuICAgICAgYnRuWm9uZSxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlR2FtZU92ZXJPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDcwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyU2hlZXQoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICBjb25zdCByYW5rID0gZ2V0Um95YWxSYW5rKHRoaXMuc2NvcmUpO1xuXG4gICAgY29uc3Qgc2NyaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjAwMCwgMTIwMCwgMHgxMjBhMDUsIDAuNjgpO1xuICAgIHNjcmltLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICAvLyBQYXJjaG1lbnQgUm95YWwgSW5zcGVjdGlvbiBTY29yZSBTaGVldFxuICAgIGNvbnN0IHNoZWV0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzaGVldC5maWxsU3R5bGUoMHhmMmUzYzYsIDEpO1xuICAgIHNoZWV0LmxpbmVTdHlsZSg1LCAweDZiNDIyNiwgMSk7XG4gICAgc2hlZXQuZmlsbFJvdW5kZWRSZWN0KC0yNzAsIC0xODQsIDU0MCwgMzY4LCAxMik7XG4gICAgc2hlZXQuc3Ryb2tlUm91bmRlZFJlY3QoLTI3MCwgLTE4NCwgNTQwLCAzNjgsIDEyKTtcbiAgICBzaGVldC5saW5lU3R5bGUoMiwgMHhiODhiNGEsIDAuOSk7XG4gICAgc2hlZXQuc3Ryb2tlUm91bmRlZFJlY3QoLTI1OCwgLTE3MiwgNTE2LCAzNDQsIDgpO1xuXG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNDIsICdST1lBTCBJTlNQRUNUSU9OIFJFUE9SVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMjFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM0YTI1MTEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGRpdmlkZXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRpdmlkZXIubGluZVN0eWxlKDIsIDB4YTg3YzQ1LCAwLjgpO1xuICAgIGRpdmlkZXIubGluZUJldHdlZW4oLTIyMCwgLTExNiwgMjIwLCAtMTE2KTtcblxuICAgIGNvbnN0IHN0YXRzTGluZXMgPSBbXG4gICAgICBgUFVSSVRZIFNDT1JFOiAgICR7dGhpcy5zY29yZX1gLFxuICAgICAgYEpBUlMgUFVSSUZJRUQ6ICAke3RoaXMuamFyc0NvbXBsZXRlZH1gLFxuICAgICAgYENSWVNUQUxTOiAgICAgICAke3RoaXMuY3J5c3RhbHN9YCxcbiAgICAgIGBCRVNUIFNUUkVBSzogICAgeCR7dGhpcy5iZXN0U3RyZWFrfWAsXG4gICAgICBgSElHSCBTQ09SRTogICAgICR7dGhpcy5zYXZlRGF0YS5oaWdoU2NvcmV9YCxcbiAgICBdO1xuXG4gICAgY29uc3Qgc3RhdHNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC0yMTAsIC05Niwgc3RhdHNMaW5lcy5qb2luKCdcXG4nKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMjAxMCcsXG4gICAgICAgIGxpbmVTcGFjaW5nOiAxMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgcmFua0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDEzOCwgLTg4LCBgUkFOSyAke3JhbmsuZ3JhZGV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzhjMWQxOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcmFua1RpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDEzOCwgNjYsIHJhbmsudGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM1YzJlMTQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAxNzAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBIZWF2eSBDcmltc29uIFdheCBTZWFsIHN0YW1waW5nIGRvd24gY2xlYW5seSBhdCB0b3AtbGV2ZWwgZGVwdGhcbiAgICBpZiAodGhpcy5nYW1lb3ZlclNlYWwpIHtcbiAgICAgIHRoaXMuZ2FtZW92ZXJTZWFsLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJTZWFsID0gbnVsbDtcbiAgICB9XG4gICAgY29uc3Qgb3ZlcmxheVNjYWxlID0gdGhpcy5nYW1lb3Zlck92ZXJsYXkuc2NhbGVYIHx8IDE7XG4gICAgY29uc3Qgc2VhbFggPSB0aGlzLmdhbWVvdmVyT3ZlcmxheS54ICsgMTQ2ICogb3ZlcmxheVNjYWxlO1xuICAgIGNvbnN0IHNlYWxZID0gdGhpcy5nYW1lb3Zlck92ZXJsYXkueSAtIDggKiBvdmVybGF5U2NhbGU7XG4gICAgY29uc3Qgc2VhbCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc2VhbFgsIHNlYWxZLCAnd2F4X3NlYWwnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3NSlcbiAgICAgIC5zZXRTY2FsZSgxLjYgKiBvdmVybGF5U2NhbGUpXG4gICAgICAuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5nYW1lb3ZlclNlYWwgPSBzZWFsO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNlYWwsXG4gICAgICBzY2FsZTogMC40NCAqIG92ZXJsYXlTY2FsZSxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgIGRlbGF5OiAxNDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXhfc2VhbCcsIDAuODUpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA5KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBQbGF5IEFnYWluIENUQVxuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3UmVwbGF5ID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKGhvdmVyID8gMHgzYjllNjMgOiAweDJjN2Q0ZCwgMSk7XG4gICAgICBidG5CZy5saW5lU3R5bGUoMywgMHg0YTI1MTEsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0xMjQsIDEwOCwgMjQ4LCA1MiwgOSk7XG4gICAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTI0LCAxMDgsIDI0OCwgNTIsIDkpO1xuICAgIH07XG4gICAgZHJhd1JlcGxheShmYWxzZSk7XG5cbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTM0LCAnQlJFVyBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZiZWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDEzNCwgMjU0LCA1OCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd1JlcGxheSh0cnVlKSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdSZXBsYXkoZmFsc2UpKTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCAwLjYpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmFkZChbXG4gICAgICBzY3JpbSxcbiAgICAgIHNoZWV0LFxuICAgICAgaGVhZGVyLFxuICAgICAgZGl2aWRlcixcbiAgICAgIHN0YXRzVGV4dCxcbiAgICAgIHJhbmtMYWJlbCxcbiAgICAgIHJhbmtUaXRsZSxcbiAgICAgIGJ0bkJnLFxuICAgICAgYnRuVHh0LFxuICAgICAgYnRuWm9uZSxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERyYWdBbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdkcmFnc3RhcnQnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0KSA9PiB7XG4gICAgICBpZiAob2JqICE9PSB0aGlzLmphclZpc3VhbCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMuYnVzeVJvdXRpbmcpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGluaycsIDAuNSk7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdKYXIgPSB0cnVlO1xuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuamFyVmlzdWFsKTtcbiAgICAgIHRoaXMuamFyVmlzdWFsLnNldFNjYWxlKHRoaXMuZ2V0SmFyQmFzZVNjYWxlKCkgKiAxLjA4KTtcbiAgICAgIHRoaXMuc2V0QXBwcmVudGljZVBvc2UoJ3dvcmtpbmcnLCAwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnZHJhZycsXG4gICAgICAoXG4gICAgICAgIF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcixcbiAgICAgICAgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCxcbiAgICAgICAgZHJhZ1g6IG51bWJlcixcbiAgICAgICAgZHJhZ1k6IG51bWJlclxuICAgICAgKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nSmFyIHx8IG9iaiAhPT0gdGhpcy5qYXJWaXN1YWwpIHJldHVybjtcbiAgICAgICAgdGhpcy5qYXJWaXN1YWwuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgICAgdGhpcy5ob3ZlcmVkVG9vbCA9IHRoaXMuZmluZE5lYXJlc3RUb29sKGRyYWdYLCBkcmFnWSwgMTE1ICogdGhpcy5nZXRXb3JsZFNjYWxlKCkpO1xuICAgICAgICBmb3IgKGNvbnN0IHRvb2wgb2YgVE9PTFMpIHtcbiAgICAgICAgICB0aGlzLmRyYXdUb29sQ29hc3Rlcih0aGlzLnN0YXRpb25zW3Rvb2wuaWRdLCB0aGlzLmhvdmVyZWRUb29sID09PSB0b29sLmlkLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy5pbnB1dC5vbignZHJhZ2VuZCcsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nSmFyIHx8IG9iaiAhPT0gdGhpcy5qYXJWaXN1YWwpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0phciA9IGZhbHNlO1xuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5ob3ZlcmVkVG9vbDtcbiAgICAgIHRoaXMuaG92ZXJlZFRvb2wgPSBudWxsO1xuICAgICAgZm9yIChjb25zdCB0b29sIG9mIFRPT0xTKSB7XG4gICAgICAgIHRoaXMuZHJhd1Rvb2xDb2FzdGVyKHRoaXMuc3RhdGlvbnNbdG9vbC5pZF0sIGZhbHNlLCBmYWxzZSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgdGhpcy5yb3V0ZUphclRvVG9vbCh0YXJnZXQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXR1cm5KYXJIb21lKCk7XG4gICAgICAgIGlmICh0aGlzLmFwcHJlbnRpY2VQb3NlID09PSAnd29ya2luZycpIHtcbiAgICAgICAgICB0aGlzLnNldEFwcHJlbnRpY2VQb3NlKCdpZGxlJywgMCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoMS00IHRvb2xzLCBSL1NwYWNlIHJlbGlnaHQgb3Igc3RhcnQsIEVudGVyIHN0YXJ0L3Jlc3RhcnQpXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXZlbnQ6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZXZlbnQuY29kZSA9PT0gJ0VudGVyJyB8fCBldmVudC5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC42KTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChldmVudC5jb2RlID09PSAnRW50ZXInIHx8IGV2ZW50LmNvZGUgPT09ICdTcGFjZScpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCAwLjYpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgICBpZiAoZXZlbnQua2V5ID09PSAnMScpIHRoaXMucm91dGVKYXJUb1Rvb2woJ21hZ25ldCcpO1xuICAgICAgZWxzZSBpZiAoZXZlbnQua2V5ID09PSAnMicpIHRoaXMucm91dGVKYXJUb1Rvb2woJ3NpZXZlJyk7XG4gICAgICBlbHNlIGlmIChldmVudC5rZXkgPT09ICczJykgdGhpcy5yb3V0ZUphclRvVG9vbCgnZmlsdGVyJyk7XG4gICAgICBlbHNlIGlmIChldmVudC5rZXkgPT09ICc0JykgdGhpcy5yb3V0ZUphclRvVG9vbCgnYnVybmVyJyk7XG4gICAgICBlbHNlIGlmIChldmVudC5jb2RlID09PSAnS2V5UicgfHwgZXZlbnQuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBpZiAodGhpcy5idXJuZXJIZWF0IDwgNzUpIHtcbiAgICAgICAgICB0aGlzLnJlbGlnaHRCdXJuZXIoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdFRvb2woeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heERpc3Q6IG51bWJlcik6IFRvb2xJZCB8IG51bGwge1xuICAgIGxldCBiZXN0OiBUb29sSWQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBtYXhEaXN0O1xuICAgIGZvciAoY29uc3QgdG9vbCBvZiBUT09MUykge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnN0YXRpb25zW3Rvb2wuaWRdO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgc3QuYmFzZVgsIHN0LmJhc2VZKTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gdG9vbC5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5jcnlzdGFscyA9IDA7XG4gICAgdGhpcy5qYXJzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnRpbWVMZWZ0ID0gUk9VTkRfRFVSQVRJT05fU0VDT05EUztcbiAgICB0aGlzLmJ1cm5lckhlYXQgPSAxMDA7XG4gICAgdGhpcy5kcmFmdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZnRUaW1lciA9IDE1O1xuICAgIHRoaXMuZHJhZnRWaXN1YWxUaW1lciA9IDA7XG4gICAgdGhpcy5qYXJDb3VudGVyID0gMDtcbiAgICB0aGlzLmJ1c3lSb3V0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5maXJzdE1vdmVEb25lID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nSmFyID0gZmFsc2U7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmRyYWdIaW50VGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuc2V0QXBwcmVudGljZVBvc2UoJ2lkbGUnLCAwKTtcblxuICAgIHRoaXMuc3Bhd25OZXh0SmFyKHRydWUpO1xuICAgIHRoaXMuZHJhd0J1cm5lckhlYXRCYXIoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnNob3dCYW5uZXIoJ1BVUklGWSBFQUNIIEpBUjogTUFHTkVUID4gU0lFVkUgPiBGSUxURVIgPiBCVVJORVInLCAnaW5mbycpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTmV4dEphcihhbmltYXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFtaW5hbnRzID0gZ2VuZXJhdGVKYXJDb250YW1pbmFudHModGhpcy5qYXJDb3VudGVyKTtcbiAgICBjb25zdCBuYW1lID0gUE9USU9OX05BTUVTW3RoaXMuamFyQ291bnRlciAlIFBPVElPTl9OQU1FUy5sZW5ndGhdO1xuICAgIHRoaXMuamFyQ291bnRlciArPSAxO1xuXG4gICAgdGhpcy5jdXJyZW50SmFyID0ge1xuICAgICAgaWQ6IHRoaXMuamFyQ291bnRlcixcbiAgICAgIG5hbWUsXG4gICAgICBjb250YW1pbmFudHM6IFsuLi5jb250YW1pbmFudHNdLFxuICAgICAgcmVtYWluaW5nOiBbLi4uY29udGFtaW5hbnRzXSxcbiAgICAgIGhhZE1pc3Rha2U6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLmphclZpc3VhbC5zZXRDb250YW1pbmFudHModGhpcy5jdXJyZW50SmFyLnJlbWFpbmluZyk7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gdGhpcy5nZXRKYXJCYXNlU2NhbGUoKTtcbiAgICB0aGlzLmphclZpc3VhbC5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLmphclZpc3VhbC5zZXRTY2FsZShiYXNlU2NhbGUpO1xuXG4gICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgIHRoaXMuamFyVmlzdWFsLnNldFBvc2l0aW9uKHRoaXMuamFySG9tZVgsIHRoaXMuamFySG9tZVkgKyA5MCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmphclZpc3VhbCxcbiAgICAgICAgeDogdGhpcy5qYXJIb21lWCxcbiAgICAgICAgeTogdGhpcy5qYXJIb21lWSxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5qYXJWaXN1YWwuc2V0UG9zaXRpb24odGhpcy5qYXJIb21lWCwgdGhpcy5qYXJIb21lWSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByb3V0ZUphclRvVG9vbCh0b29sSWQ6IFRvb2xJZCk6IHsgb2s6IGJvb2xlYW47IHJlYXNvbjogc3RyaW5nIH0ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMuYnVzeVJvdXRpbmcgfHwgIXRoaXMuY3VycmVudEphcikge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdOb3QgcmVhZHknIH07XG4gICAgfVxuXG4gICAgY29uc3QgY2hlY2sgPSBldmFsdWF0ZVNlcGFyYXRpb24odGhpcy5jdXJyZW50SmFyLnJlbWFpbmluZywgdG9vbElkLCB0aGlzLmJ1cm5lckhlYXQpO1xuICAgIGNvbnN0IHN0YXRpb24gPSB0aGlzLnN0YXRpb25zW3Rvb2xJZF07XG4gICAgdGhpcy5idXN5Um91dGluZyA9IHRydWU7XG4gICAgdGhpcy5maXJzdE1vdmVEb25lID0gdHJ1ZTtcbiAgICB0aGlzLmRyYWdIaW50VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFNtb290aGx5IGFyYyBqYXIgb250byB0aGUgY2hvc2VuIHRvb2wgc3RhdGlvbiwgdGhlbiByZXNvbHZlXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuamFyVmlzdWFsKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5qYXJWaXN1YWwsXG4gICAgICB4OiBzdGF0aW9uLmJhc2VYLFxuICAgICAgeTogc3RhdGlvbi5iYXNlWSAtIDIyICogdGhpcy5nZXRXb3JsZFNjYWxlKCksXG4gICAgICBzY2FsZTogdGhpcy5nZXRKYXJCYXNlU2NhbGUoKSAqIDAuOSxcbiAgICAgIGR1cmF0aW9uOiAxNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGlmIChjaGVjay5vaykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlQ2xlYW5TZXBhcmF0aW9uKHRvb2xJZCwgc3RhdGlvbiwgY2hlY2suc2hvcnRUaXApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuaGFuZGxlQmFja2ZpcmUodG9vbElkLCBzdGF0aW9uLCBjaGVjay5yZWFzb24sIGNoZWNrLnNob3J0VGlwKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHJldHVybiB7IG9rOiBjaGVjay5vaywgcmVhc29uOiBjaGVjay5yZWFzb24gfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2xlYW5TZXBhcmF0aW9uKHRvb2xJZDogVG9vbElkLCBzdGF0aW9uOiBUb29sU3RhdGlvblZpZXcsIHNob3J0VGlwOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudEphcikge1xuICAgICAgdGhpcy5idXN5Um91dGluZyA9IGZhbHNlO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHRvb2wgPSBUT09MX0JZX0lEW3Rvb2xJZF07XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KHRvb2xJZCwgMC43Mik7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxNCk7XG5cbiAgICAvLyBSZW1vdmUgdGhlIHNlcGFyYXRlZCBjb250YW1pbmFudFxuICAgIHRoaXMuY3VycmVudEphci5yZW1haW5pbmcgPSB0aGlzLmN1cnJlbnRKYXIucmVtYWluaW5nLmZpbHRlcigoYykgPT4gYyAhPT0gdG9vbC50YXJnZXQpO1xuICAgIHRoaXMuamFyVmlzdWFsLnNldENvbnRhbWluYW50cyh0aGlzLmN1cnJlbnRKYXIucmVtYWluaW5nKTtcblxuICAgIC8vIFNjb3JlICYgc3RyZWFrXG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICBjb25zdCBzdGVwUG9pbnRzID0gNTAgKyBNYXRoLm1pbih0aGlzLnN0cmVhayAtIDEsIDYpICogMTU7XG4gICAgdGhpcy5zY29yZSArPSBzdGVwUG9pbnRzO1xuXG4gICAgLy8gU3RhdGlvbiBib3VuY2UgJiB0aGVtZWQgc2VwYXJhdGlvbiBwYXJ0aWNsZXNcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc3RhdGlvbi5zcHJpdGUsXG4gICAgICBzY2FsZVk6IHN0YXRpb24uc3ByaXRlLnNjYWxlWSAqIDEuMTgsXG4gICAgICBzY2FsZVg6IHN0YXRpb24uc3ByaXRlLnNjYWxlWCAqIDAuOTIsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zcGF3blNwYXJrbGVzKHN0YXRpb24uYmFzZVgsIHN0YXRpb24uYmFzZVkgLSAyMCwgdG9vbC5hY2NlbnRDb2xvciwgMTQpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoc3RhdGlvbi5iYXNlWCwgc3RhdGlvbi5iYXNlWSAtIDY0LCBgKyR7c3RlcFBvaW50c30gJHtzaG9ydFRpcH1gLCAnI2E3ZjNkMCcpO1xuICAgIHRoaXMuc2V0QXBwcmVudGljZVBvc2UoJ2hhcHB5JywgMS4xKTtcblxuICAgIC8vIENoZWNrIGlmIHRoZSBqYXIgaXMgY29tcGxldGVseSBwdXJpZmllZCFcbiAgICBpZiAodGhpcy5jdXJyZW50SmFyLnJlbWFpbmluZy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuY29tcGxldGVDdXJyZW50SmFyKHN0YXRpb24pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoVE9PTF9CWV9JRFt0b29sSWRdLmFjdGlvblZlcmIsICdnb29kJyk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjIwLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucmV0dXJuSmFySG9tZSgpO1xuICAgICAgICB0aGlzLmJ1c3lSb3V0aW5nID0gZmFsc2U7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUN1cnJlbnRKYXIoc3RhdGlvbjogVG9vbFN0YXRpb25WaWV3KTogdm9pZCB7XG4gICAgY29uc3QgY2xlYW5Cb251cyA9IHRoaXMuY3VycmVudEphciAmJiAhdGhpcy5jdXJyZW50SmFyLmhhZE1pc3Rha2UgPyAxNTAgOiA3NTtcbiAgICBjb25zdCBjcnlzdGFsR2FpbiA9IHRoaXMuY3VycmVudEphciAmJiAhdGhpcy5jdXJyZW50SmFyLmhhZE1pc3Rha2UgPyAyIDogMTtcblxuICAgIHRoaXMuc2NvcmUgKz0gY2xlYW5Cb251cztcbiAgICB0aGlzLmNyeXN0YWxzICs9IGNyeXN0YWxHYWluO1xuICAgIHRoaXMuamFyc0NvbXBsZXRlZCArPSAxO1xuICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1pbihST1VORF9EVVJBVElPTl9TRUNPTkRTLCB0aGlzLnRpbWVMZWZ0ICsgNCk7XG5cbiAgICAvLyBVcGRhdGUgcGVyc2lzdGVudCBoaWdoIHNjb3JlIGltbWVkaWF0ZWx5IG9uIG1pbGVzdG9uZVxuICAgIGxldCBkaXJ0eSA9IGZhbHNlO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIGRpcnR5ID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY3J5c3RhbHMgPiB0aGlzLnNhdmVEYXRhLmJlc3RDcnlzdGFscykge1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0Q3J5c3RhbHMgPSB0aGlzLmNyeXN0YWxzO1xuICAgICAgZGlydHkgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLnNhdmVEYXRhLnRvdGFsSmFyc1B1cmlmaWVkICs9IDE7XG4gICAgZGlydHkgPSB0cnVlO1xuICAgIGlmIChkaXJ0eSkgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjcnlzdGFsJywgMC43OCk7XG4gICAgdGhpcy5zZXRBcHByZW50aWNlUG9zZSgnaGFwcHknLCAxLjUpO1xuICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgIGNsZWFuQm9udXMgPj0gMTUwXG4gICAgICAgID8gYFBVUkUgQkFUQ0ghICske2NsZWFuQm9udXN9ICYgKyR7Y3J5c3RhbEdhaW59IENSWVNUQUxTIWBcbiAgICAgICAgOiBgSkFSIFBVUklGSUVEISArJHtjbGVhbkJvbnVzfSAmICske2NyeXN0YWxHYWlufSBDUllTVEFMYCxcbiAgICAgICdnb29kJ1xuICAgICk7XG5cbiAgICAvLyBTcGF3biBzcGFya2xpbmcgY3J5c3RhbCByZXdhcmQgZmx5aW5nIHVwIGZyb20gdGhlIHN0YXRpb24gdG8gdGhlIEhVRCBjcnlzdGFsIGNvdW50ZXJcbiAgICBjb25zdCBjcnlzdGFsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzdGF0aW9uLmJhc2VYLCBzdGF0aW9uLmJhc2VZIC0gMjQsICdjcnlzdGFsX3Jld2FyZCcpXG4gICAgICAuc2V0U2NhbGUoMC4zMiAqIHRoaXMuZ2V0V29ybGRTY2FsZSgpKVxuICAgICAgLnNldERlcHRoKDUwKTtcblxuICAgIHRoaXMuc3Bhd25TcGFya2xlcyhzdGF0aW9uLmJhc2VYLCBzdGF0aW9uLmJhc2VZIC0gMjQsIDB4N2JlM2Y1LCAyMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuamFyVmlzdWFsLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZTogdGhpcy5nZXRKYXJCYXNlU2NhbGUoKSAqIDAuNCxcbiAgICAgIGR1cmF0aW9uOiAyMDAsXG4gICAgfSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY3J5c3RhbCxcbiAgICAgIHg6IHRoaXMuY3J5c3RhbEljb24ueCxcbiAgICAgIHk6IHRoaXMuY3J5c3RhbEljb24ueSxcbiAgICAgIHNjYWxlOiAwLjE0LFxuICAgICAgZHVyYXRpb246IDUyMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBjcnlzdGFsLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLmNyeXN0YWxJY29uLFxuICAgICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNDIwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNwYXduTmV4dEphcih0cnVlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYnVzeVJvdXRpbmcgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQmFja2ZpcmUoXG4gICAgdG9vbElkOiBUb29sSWQsXG4gICAgc3RhdGlvbjogVG9vbFN0YXRpb25WaWV3LFxuICAgIHJlYXNvbjogc3RyaW5nLFxuICAgIHNob3J0VGlwOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudEphcikge1xuICAgICAgdGhpcy5jdXJyZW50SmFyLmhhZE1pc3Rha2UgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAzNSk7XG4gICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMudGltZUxlZnQgLSAzKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmFja2ZpcmUnLCAwLjc4KTtcbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKFsyNSwgMzAsIDI1XSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjAwLCAwLjAwNyk7XG5cbiAgICAvLyBIYXJtbGVzcyBwdWZmIG9mIGRhcmsgc29vdCBzbW9rZSArIG9yYW5nZSBzcGFya3NcbiAgICB0aGlzLnNwYXduU21va2VQdWZmKHN0YXRpb24uYmFzZVgsIHN0YXRpb24uYmFzZVkgLSAyNCk7XG4gICAgdGhpcy5zcGF3blNwYXJrbGVzKHN0YXRpb24uYmFzZVgsIHN0YXRpb24uYmFzZVkgLSAyMCwgMHhmZjkyMzMsIDEyKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN0YXRpb24uYmFzZVgsIHN0YXRpb24uYmFzZVkgLSA2OCwgYCR7c2hvcnRUaXB9IC0zc2AsICcjZmNhNWE1Jyk7XG4gICAgdGhpcy5zZXRBcHByZW50aWNlUG9zZSgnc29vdHknLCAxLjQ1KTtcbiAgICB0aGlzLnNob3dCYW5uZXIocmVhc29uLCAnYmFkJyk7XG5cbiAgICAvLyBTbGlnaHQgZmxhc2ggb24gdGhlIHN0YXRpb24gc3ByaXRlXG4gICAgc3RhdGlvbi5zcHJpdGUuc2V0VGludCgweGZmYTA3YSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTYwLCAoKSA9PiB7XG4gICAgICBzdGF0aW9uLnNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB9KTtcblxuICAgIC8vIElmIGJ1cm5lciB3YXMgY29sZCwgbnVkZ2UgcGxheWVyIHRvIHRhcCBpdFxuICAgIGlmICh0b29sSWQgPT09ICdidXJuZXInICYmIHRoaXMuYnVybmVySGVhdCA8IDQwKSB7XG4gICAgICB0aGlzLmRyYXdCdXJuZXJIZWF0QmFyKCk7XG4gICAgfVxuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI4MCwgKCkgPT4ge1xuICAgICAgdGhpcy5yZXR1cm5KYXJIb21lKCk7XG4gICAgICB0aGlzLmJ1c3lSb3V0aW5nID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5KYXJIb21lKCk6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmphclZpc3VhbCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuamFyVmlzdWFsLFxuICAgICAgeDogdGhpcy5qYXJIb21lWCxcbiAgICAgIHk6IHRoaXMuamFySG9tZVksXG4gICAgICBzY2FsZTogdGhpcy5nZXRKYXJCYXNlU2NhbGUoKSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRHJhZnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmRyYWZ0QWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLmRyYWZ0VmlzdWFsVGltZXIgPSAyLjY7XG4gICAgdGhpcy5idXJuZXJIZWF0ID0gTWF0aC5tYXgoMTIsIHRoaXMuYnVybmVySGVhdCAtIDc4KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2RyYWZ0JywgMC42NSk7XG4gICAgdGhpcy5kcmF3QnVybmVySGVhdEJhcigpO1xuICAgIHRoaXMuc2hvd0Jhbm5lcignU1VEREVOIERSQUZUISBUQVAgVEhFIEJVUk5FUiBUTyBSRUxJR0hUIScsICdpbmZvJyk7XG4gICAgdGhpcy5zcGF3bkRyYWZ0V2luZFN0cmVha3MoKTtcbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlbGlnaHRCdXJuZXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmJ1cm5lckhlYXQgPSAxMDA7XG4gICAgdGhpcy5kcmFmdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVsaWdodCcsIDAuNzIpO1xuICAgIGNvbnN0IGJ1cm5lciA9IHRoaXMuc3RhdGlvbnMuYnVybmVyO1xuICAgIHRoaXMuc3Bhd25TcGFya2xlcyhidXJuZXIuYmFzZVgsIGJ1cm5lci5iYXNlWSAtIDEwLCAweGZmOWIzNSwgMTYpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoYnVybmVyLmJhc2VYLCBidXJuZXIuYmFzZVkgLSA2NiwgJ0ZMQU1FIFJFTElUIScsICcjZmRlNjhhJyk7XG4gICAgdGhpcy5kcmF3QnVybmVySGVhdEJhcigpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaEluc3BlY3Rpb25Sb3VuZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy50aW1lTGVmdCA9IDA7XG4gICAgdGhpcy5idXN5Um91dGluZyA9IGZhbHNlO1xuICAgIHRoaXMuaXNEcmFnZ2luZ0phciA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICBpZiAodGhpcy5jcnlzdGFscyA+IHRoaXMuc2F2ZURhdGEuYmVzdENyeXN0YWxzKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RDcnlzdGFscyA9IHRoaXMuY3J5c3RhbHM7XG4gICAgfVxuICAgIHNhdmVQcm9ncmVzcyh0aGlzLnNhdmVEYXRhKTtcblxuICAgIC8vIFJpbmcgdGhlIHJveWFsIGluc3BlY3Rpb24gYmVsbCFcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JlbGwnLCAwLjgyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5yb3lhbEJlbGwsXG4gICAgICBhbmdsZTogeyBmcm9tOiAtMTQsIHRvOiAxNCB9LFxuICAgICAgZHVyYXRpb246IDY1LFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogNSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMucm95YWxCZWxsLnNldEFuZ2xlKDApLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5zaG93R2FtZU92ZXJTaGVldCgpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNldEFwcHJlbnRpY2VQb3NlKHBvc2U6ICdpZGxlJyB8ICdoYXBweScgfCAnc29vdHknIHwgJ3dvcmtpbmcnLCBkdXJhdGlvbjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hcHByZW50aWNlUG9zZSA9IHBvc2U7XG4gICAgdGhpcy5wb3NlVGltZXIgPSBkdXJhdGlvbjtcbiAgICBjb25zdCBmcmFtZU1hcCA9IHsgaWRsZTogMCwgaGFwcHk6IDEsIHNvb3R5OiAyLCB3b3JraW5nOiAzIH07XG4gICAgdGhpcy5hcHByZW50aWNlLnNldEZyYW1lKGZyYW1lTWFwW3Bvc2VdKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgdGludDogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyh4LCB5LCAncHhfc3BhcmsnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDQ1LCBtYXg6IDE0NSB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDEuMywgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDI4MCwgbWF4OiA1MjAgfSxcbiAgICAgIHRpbnQsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgZW1pdHRlci5zZXREZXB0aCg0OCk7XG4gICAgZW1pdHRlci5leHBsb2RlKGNvdW50KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjAwLCAoKSA9PiBlbWl0dGVyLmRlc3Ryb3koKSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU21va2VQdWZmKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyh4LCB5LCAncHhfc21va2UnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDI1LCBtYXg6IDg1IH0sXG4gICAgICBhbmdsZTogeyBtaW46IDIwMCwgbWF4OiAzNDAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjksIGVuZDogMi4xIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC44NSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDQ1MCwgbWF4OiA3NTAgfSxcbiAgICAgIHRpbnQ6IFsweDUyNTI1YiwgMHg3MTcxN2EsIDB4M2YzZjQ2XSxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBlbWl0dGVyLnNldERlcHRoKDQ3KTtcbiAgICBlbWl0dGVyLmV4cGxvZGUoMTQpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg4MjAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EcmFmdFdpbmRTdHJlYWtzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBidXJuZXIgPSB0aGlzLnN0YXRpb25zLmJ1cm5lcjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3Qgc3RhcnRYID0gd2lkdGggKyAzMCArIGkgKiAyODtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IGhlaWdodCAqIDAuMjIgKyBpICogMjY7XG4gICAgICBjb25zdCBzdHJlYWsgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3RhcnRYLCBzdGFydFksICdweF93aW5kJylcbiAgICAgICAgLnNldFNjYWxlKDEuOCArIChpICUgMykgKiAwLjUsIDEuMylcbiAgICAgICAgLnNldEFscGhhKDAuNzUpXG4gICAgICAgIC5zZXREZXB0aCg0Nik7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHN0cmVhayxcbiAgICAgICAgeDogYnVybmVyLmJhc2VYIC0gMTgwIC0gaSAqIDIwLFxuICAgICAgICB5OiBidXJuZXIuYmFzZVkgKyAoaSAlIDIgPT09IDAgPyAtMjQgOiAxOCksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogNzUwICsgaSAqIDcwLFxuICAgICAgICBkZWxheTogaSAqIDU1LFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzdHJlYWsuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMWMxMDA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDUyKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBsYWJlbCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDg1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGxhYmVsLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltQ2xvY2sgKz0gZHQ7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBsYW50ZXJuIGZsaWNrZXJcbiAgICB0aGlzLmxhbnRlcm5HbG93cy5mb3JFYWNoKChnbG93LCBpZHgpID0+IHtcbiAgICAgIGdsb3cuc2V0QWxwaGEoMC4xMyArIE1hdGguc2luKHRoaXMuYW5pbUNsb2NrICogMy4xICsgaWR4ICogMS43KSAqIDAuMDQ1KTtcbiAgICB9KTtcblxuICAgIC8vIEdlbnRsZSBicmVhdGhpbmcgYm9iIG9uIGFwcHJlbnRpY2VcbiAgICBpZiAodGhpcy5hcHByZW50aWNlKSB7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLmdldEFwcHJlbnRpY2VTY2FsZSgpO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5hbmltQ2xvY2sgKiAzLjIpICogMC4wMTg7XG4gICAgICB0aGlzLmFwcHJlbnRpY2Uuc2V0U2NhbGUoYmFzZVNjYWxlLCBiYXNlU2NhbGUgKiAoMSArIGJvYikpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhbmltYXRlZCBsaXF1aWQgJiBpcm9uIHNoaW1tZXIgaW5zaWRlIGFjdGl2ZSBqYXJcbiAgICB0aGlzLmphclZpc3VhbC51cGRhdGVWaXN1YWwoZHQpO1xuXG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAvLyBBcHByZW50aWNlIHJlYWN0aW9uIHBvc2UgdGltZXJcbiAgICBpZiAodGhpcy5wb3NlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnBvc2VUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnBvc2VUaW1lciA8PSAwICYmICF0aGlzLmlzRHJhZ2dpbmdKYXIpIHtcbiAgICAgICAgdGhpcy5zZXRBcHByZW50aWNlUG9zZSgnaWRsZScsIDApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZlZWRiYWNrIGJhbm5lciBmYWRlLW91dFxuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLmZlZWRiYWNrQmFubmVyLFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBSb3lhbCBJbnNwZWN0aW9uIGNvdW50ZG93blxuICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0IC0gZHQpO1xuICAgIGlmICh0aGlzLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgIHRoaXMuZmluaXNoSW5zcGVjdGlvblJvdW5kKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU3VkZGVuIERyYWZ0IHNjaGVkdWxpbmdcbiAgICB0aGlzLmRyYWZ0VGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuZHJhZnRUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmRyYWZ0VGltZXIgPSAxOCArICh0aGlzLmphckNvdW50ZXIgJSAzKSAqIDM7XG4gICAgICB0aGlzLnRyaWdnZXJEcmFmdCgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmRyYWZ0VmlzdWFsVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmRyYWZ0VmlzdWFsVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5kcmFmdFZpc3VhbFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5kcmFmdEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJ1cm5lciBzbG93bHkgc2VsZi1yZWhlYXRzIHNvIHBsYXllciBpcyBuZXZlciBzb2Z0LWxvY2tlZFxuICAgIGlmICh0aGlzLmJ1cm5lckhlYXQgPCAxMDApIHtcbiAgICAgIHRoaXMuYnVybmVySGVhdCA9IE1hdGgubWluKDEwMCwgdGhpcy5idXJuZXJIZWF0ICsgZHQgKiAxMSk7XG4gICAgICB0aGlzLmRyYXdCdXJuZXJIZWF0QmFyKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhZyBoaW50IHN1YnRsZSBwdWxzZVxuICAgIGlmICghdGhpcy5maXJzdE1vdmVEb25lICYmIHRoaXMuZHJhZ0hpbnRUZXh0LnZpc2libGUpIHtcbiAgICAgIHRoaXMuZHJhZ0hpbnRUZXh0LnNldEFscGhhKDAuNjggKyBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDQuNSkgKiAwLjMpO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMubGFzdEdhbWVwYWRCdXR0b25zW2lkeF07XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDE0KSB8fCBqdXN0UHJlc3NlZCg0KSkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkVG9vbEluZGV4ID0gKHRoaXMuc2VsZWN0ZWRUb29sSW5kZXggKyBUT09MUy5sZW5ndGggLSAxKSAlIFRPT0xTLmxlbmd0aDtcbiAgICAgICAgdGhpcy51cGRhdGVHYW1lcGFkU2VsZWN0aW9uSGlnaGxpZ2h0KCk7XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDE1KSB8fCBqdXN0UHJlc3NlZCg1KSkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkVG9vbEluZGV4ID0gKHRoaXMuc2VsZWN0ZWRUb29sSW5kZXggKyAxKSAlIFRPT0xTLmxlbmd0aDtcbiAgICAgICAgdGhpcy51cGRhdGVHYW1lcGFkU2VsZWN0aW9uSGlnaGxpZ2h0KCk7XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgIHRoaXMucm91dGVKYXJUb1Rvb2woVE9PTFNbdGhpcy5zZWxlY3RlZFRvb2xJbmRleF0uaWQpO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgyKSkge1xuICAgICAgICB0aGlzLnJlbGlnaHRCdXJuZXIoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2FtZXBhZFNlbGVjdGlvbkhpZ2hsaWdodCgpOiB2b2lkIHtcbiAgICBUT09MUy5mb3JFYWNoKCh0LCBpZHgpID0+IHtcbiAgICAgIHRoaXMuZHJhd1Rvb2xDb2FzdGVyKHRoaXMuc3RhdGlvbnNbdC5pZF0sIGZhbHNlLCBpZHggPT09IHRoaXMuc2VsZWN0ZWRUb29sSW5kZXgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCk7XG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3Ioc2VjcyAvIDYwKTtcbiAgICBjb25zdCByZW0gPSBzZWNzICUgNjA7XG4gICAgdGhpcy50aW1lclRleHQuc2V0VGV4dChgJHttaW5zfToke3JlbSA8IDEwID8gJzAnIDogJyd9JHtyZW19YCk7XG4gICAgdGhpcy50aW1lclRleHQuc2V0Q29sb3Ioc2VjcyA8PSAxNSA/ICcjZmY3YjdiJyA6ICcjZmZlNDllJyk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBQVVJJVFkgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRUZXh0KHRoaXMuc3RyZWFrID49IDIgPyBgeCR7dGhpcy5zdHJlYWt9YCA6ICcnKTtcbiAgICB0aGlzLmNyeXN0YWxUZXh0LnNldFRleHQoYCR7dGhpcy5jcnlzdGFsc31gKTtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRKYXIpIHtcbiAgICAgIHRoaXMub3JkZXJUZXh0LnNldFRleHQoYCMke3RoaXMuY3VycmVudEphci5pZH0gJHt0aGlzLmN1cnJlbnRKYXIubmFtZS50b1VwcGVyQ2FzZSgpfWApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0V29ybGRTY2FsZSgpOiBudW1iZXIge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICByZXR1cm4gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4od2lkdGggLyAxMjgwLCBoZWlnaHQgLyA3MjApLCAwLjU2LCAxLjE1KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0SmFyQmFzZVNjYWxlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuZ2V0V29ybGRTY2FsZSgpICogMS4wO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBcHByZW50aWNlU2NhbGUoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5nZXRXb3JsZFNjYWxlKCkgKiAwLjU7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldFdvcmxkU2NhbGUoKTtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3aWR0aCA8IDkyMCB8fCBoZWlnaHQgPCA0NjA7XG5cbiAgICAvLyAxLiBDb3Zlci1maXQgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gYW1iaWVudCBsYW50ZXJuIGdsb3dzIG92ZXIgdGhlIDQgd29ya3Nob3AgbGFudGVybnNcbiAgICBjb25zdCBsYW50ZXJuTm9ybXM6IFtudW1iZXIsIG51bWJlcl1bXSA9IFtcbiAgICAgIFswLjA1LCAwLjM2XSxcbiAgICAgIFswLjI4LCAwLjE2XSxcbiAgICAgIFswLjYxLCAwLjEwXSxcbiAgICAgIFswLjkyLCAwLjMyXSxcbiAgICBdO1xuICAgIHRoaXMubGFudGVybkdsb3dzLmZvckVhY2goKGcsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgW254LCBueV0gPSBsYW50ZXJuTm9ybXNbaWR4XTtcbiAgICAgIGNvbnN0IGx4ID0gd2lkdGggLyAyICsgKG54IC0gMC41KSAqIDIwNDggKiBiZ1NjYWxlO1xuICAgICAgY29uc3QgbHkgPSBoZWlnaHQgLyAyICsgKG55IC0gMC41KSAqIDEwMjQgKiBiZ1NjYWxlO1xuICAgICAgZy5zZXRQb3NpdGlvbihseCwgbHkpLnNldFJhZGl1cyg1NCAqIGJnU2NhbGUpO1xuICAgIH0pO1xuXG4gICAgLy8gMi4gVG9wIEhVRCBCYXIgKHdpdGggc2FmZSBtYXJnaW5zICYgbGVmdCBjbGVhcmFuY2Ugb24gY29tcGFjdC9tb2JpbGUgdmlld3BvcnRzKVxuICAgIGNvbnN0IGh1ZFBhZFggPSBpc0NvbXBhY3QgPyA1OCA6IDIwO1xuICAgIGNvbnN0IGh1ZEggPSBpc0NvbXBhY3QgPyA0NiA6IDU0O1xuICAgIGNvbnN0IGh1ZFRvcCA9IGlzQ29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBodWRXID0gd2lkdGggLSBodWRQYWRYIC0gMTY7XG5cbiAgICB0aGlzLmh1ZEJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRCZy5maWxsU3R5bGUoMHgxZjEzMGMsIDAuODgpO1xuICAgIHRoaXMuaHVkQmcubGluZVN0eWxlKDIsIDB4YzI4ZjQ5LCAwLjkyKTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxSb3VuZGVkUmVjdChodWRQYWRYLCBodWRUb3AsIGh1ZFcsIGh1ZEgsIDEwKTtcbiAgICB0aGlzLmh1ZEJnLnN0cm9rZVJvdW5kZWRSZWN0KGh1ZFBhZFgsIGh1ZFRvcCwgaHVkVywgaHVkSCwgMTApO1xuXG4gICAgY29uc3QgaHVkTWlkWSA9IGh1ZFRvcCArIGh1ZEggLyAyO1xuICAgIHRoaXMudGltZXJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE2cHgnIDogJzIxcHgnKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0UG9zaXRpb24oaHVkUGFkWCArIDE2LCBodWRNaWRZKTtcblxuICAgIHRoaXMuc2NvcmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0UG9zaXRpb24oaHVkUGFkWCArIChpc0NvbXBhY3QgPyA5MiA6IDEyMiksIGh1ZE1pZFkpO1xuXG4gICAgdGhpcy5zdHJlYWtUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0UG9zaXRpb24oaHVkUGFkWCArIChpc0NvbXBhY3QgPyAyMTUgOiAyNzYpLCBodWRNaWRZKTtcblxuICAgIHRoaXMub3JkZXJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGh1ZFBhZFggKyBodWRXICogMC41NCwgaHVkTWlkWSlcbiAgICAgIC5zZXRWaXNpYmxlKHdpZHRoID49IDY4MCk7XG5cbiAgICB0aGlzLm11dGVCdG5Db250YWluZXJcbiAgICAgIC5zZXRQb3NpdGlvbihodWRQYWRYICsgaHVkVyAtIDUwLCBodWRNaWRZKVxuICAgICAgLnNldFNjYWxlKGlzQ29tcGFjdCA/IDAuODYgOiAxKTtcblxuICAgIGNvbnN0IGNyeXNYID0gaHVkUGFkWCArIGh1ZFcgLSAoaXNDb21wYWN0ID8gMTMyIDogMTU4KTtcbiAgICB0aGlzLmNyeXN0YWxJY29uLnNldFBvc2l0aW9uKGNyeXNYLCBodWRNaWRZKS5zZXRTY2FsZShpc0NvbXBhY3QgPyAwLjEyIDogMC4xNSk7XG4gICAgdGhpcy5jcnlzdGFsVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFBvc2l0aW9uKGNyeXNYICsgMjAsIGh1ZE1pZFkpO1xuXG4gICAgLy8gRmVlZGJhY2sgYmFubmVyIGNsZWFubHkgYmVsb3cgSFVEIGJhclxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuc2V0UG9zaXRpb24od2lkdGggLyAyLCBodWRUb3AgKyBodWRIICsgKGlzQ29tcGFjdCA/IDI0IDogMzApKTtcblxuICAgIC8vIDMuIFdvcmtiZW5jaCBUb29sIFN0YXRpb25zIGFycmFuZ2VkIGFjcm9zcyB0aGUgd29vZGVuIHRhYmxlIHN1cmZhY2VcbiAgICBjb25zdCBzdGF0aW9uWSA9IGhlaWdodCAqIChpc0NvbXBhY3QgPyAwLjQ4IDogMC40Nyk7XG4gICAgY29uc3QgYXJjT2Zmc2V0cyA9IFswLjAyLCAtMC4wMywgLTAuMDMsIDAuMDJdO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHdpZHRoICogKGlzQ29tcGFjdCA/IDAuMjIgOiAwLjI1KTtcbiAgICBjb25zdCBlbmRYID0gd2lkdGggKiAoaXNDb21wYWN0ID8gMC44NCA6IDAuODEpO1xuICAgIGNvbnN0IHNwYW5YID0gZW5kWCAtIHN0YXJ0WDtcblxuICAgIFRPT0xTLmZvckVhY2goKHRvb2wsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnN0YXRpb25zW3Rvb2wuaWRdO1xuICAgICAgY29uc3QgZnJhYyA9IGlkeCAvIChUT09MUy5sZW5ndGggLSAxKTtcbiAgICAgIHN0LmJhc2VYID0gc3RhcnRYICsgc3BhblggKiBmcmFjO1xuICAgICAgc3QuYmFzZVkgPSBzdGF0aW9uWSArIGhlaWdodCAqIGFyY09mZnNldHNbaWR4XTtcbiAgICAgIHN0LmNvbnRhaW5lci5zZXRQb3NpdGlvbihzdC5iYXNlWCwgc3QuYmFzZVkpLnNldFNjYWxlKHMpO1xuICAgICAgdGhpcy5kcmF3VG9vbENvYXN0ZXIoc3QsIHRoaXMuaG92ZXJlZFRvb2wgPT09IHRvb2wuaWQsIGZhbHNlKTtcbiAgICB9KTtcbiAgICB0aGlzLmRyYXdCdXJuZXJIZWF0QmFyKCk7XG5cbiAgICAvLyA0LiBBcHByZW50aWNlIEFwb3RoZWNhcnkgc3RhbmRpbmcgb24gbGVmdCBzaWRlIG9mIHdvcmtiZW5jaFxuICAgIHRoaXMuYXBwcmVudGljZS5zZXRQb3NpdGlvbih3aWR0aCAqIChpc0NvbXBhY3QgPyAwLjA5IDogMC4xMSksIGhlaWdodCAqIDAuNzgpO1xuICAgIHRoaXMuYXBwcmVudGljZS5zZXRTY2FsZSh0aGlzLmdldEFwcHJlbnRpY2VTY2FsZSgpKTtcblxuICAgIC8vIDUuIFJveWFsIEluc3BlY3Rpb24gQmVsbCBvbiB0aGUgcmlnaHQgc2lkZSBvZiB0aGUgd29ya2JlbmNoXG4gICAgdGhpcy5yb3lhbEJlbGxcbiAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuOTIsIGhlaWdodCAqIDAuNzIpXG4gICAgICAuc2V0U2NhbGUoMC4zMiAqIHMpO1xuXG4gICAgLy8gNi4gQWN0aXZlIEphciBJbnRha2UgVHJheSAoZm9yZWdyb3VuZCBjZW50ZXItYm90dG9tKVxuICAgIHRoaXMuamFySG9tZVggPSB3aWR0aCAqIDAuNTE7XG4gICAgdGhpcy5qYXJIb21lWSA9IGhlaWdodCAqIChpc0NvbXBhY3QgPyAwLjc1IDogMC43Nyk7XG5cbiAgICB0aGlzLmludGFrZVRyYXkuY2xlYXIoKTtcbiAgICBjb25zdCB0cmF5VyA9IDI0MCAqIHM7XG4gICAgY29uc3QgdHJheUggPSA4MiAqIHM7XG4gICAgdGhpcy5pbnRha2VUcmF5LmZpbGxTdHlsZSgweDJiMTgwZSwgMC42OCk7XG4gICAgdGhpcy5pbnRha2VUcmF5LmxpbmVTdHlsZSgzLCAweGM3OTI0OCwgMC44NSk7XG4gICAgdGhpcy5pbnRha2VUcmF5LmZpbGxFbGxpcHNlKHRoaXMuamFySG9tZVgsIHRoaXMuamFySG9tZVkgKyAzNCAqIHMsIHRyYXlXLCB0cmF5SCk7XG4gICAgdGhpcy5pbnRha2VUcmF5LnN0cm9rZUVsbGlwc2UodGhpcy5qYXJIb21lWCwgdGhpcy5qYXJIb21lWSArIDM0ICogcywgdHJheVcsIHRyYXlIKTtcblxuICAgIHRoaXMuaW50YWtlTGFiZWxcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5qYXJIb21lWCwgdGhpcy5qYXJIb21lWSAtIDc2ICogcyk7XG5cbiAgICB0aGlzLmRyYWdIaW50VGV4dFxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmphckhvbWVYLCBNYXRoLm1pbihoZWlnaHQgLSAxNiwgdGhpcy5qYXJIb21lWSArIDEwNiAqIHMpKTtcblxuICAgIGlmICghdGhpcy5pc0RyYWdnaW5nSmFyICYmICF0aGlzLmJ1c3lSb3V0aW5nKSB7XG4gICAgICB0aGlzLmphclZpc3VhbC5zZXRQb3NpdGlvbih0aGlzLmphckhvbWVYLCB0aGlzLmphckhvbWVZKTtcbiAgICAgIHRoaXMuamFyVmlzdWFsLnNldFNjYWxlKHRoaXMuZ2V0SmFyQmFzZVNjYWxlKCkpO1xuICAgIH1cblxuICAgIC8vIDcuIENlbnRlciBvdmVybGF5cyB3aXRoIHNhZmUgc2NhbGluZyBzbyB0aGV5IG5ldmVyIGNsaXAgb24gcGhvbmVzXG4gICAgY29uc3Qgb3ZlcmxheVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oKHdpZHRoIC0gMzIpIC8gNjIwLCAoaGVpZ2h0IC0gMjgpIC8gMzkwKSwgMC41OCwgMS4wNSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLyAyKS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUob3ZlcmxheVNjYWxlKTtcbiAgICBpZiAodGhpcy5nYW1lb3ZlclNlYWwpIHtcbiAgICAgIHRoaXMuZ2FtZW92ZXJTZWFsXG4gICAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAvIDIgKyAxNDYgKiBvdmVybGF5U2NhbGUsIGhlaWdodCAvIDIgLSA4ICogb3ZlcmxheVNjYWxlKVxuICAgICAgICAuc2V0U2NhbGUoMC40NCAqIG92ZXJsYXlTY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQdWJsaWNTdGF0ZSgpOiBHYW1lUHVibGljU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMSxcbiAgICAgIGNyeXN0YWxzOiB0aGlzLmNyeXN0YWxzLFxuICAgICAgamFyc0NvbXBsZXRlZDogdGhpcy5qYXJzQ29tcGxldGVkLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHRpbWVMZWZ0OiBNYXRoLnJvdW5kKHRoaXMudGltZUxlZnQgKiAxMCkgLyAxMCxcbiAgICAgIGJ1cm5lckhlYXQ6IE1hdGgucm91bmQodGhpcy5idXJuZXJIZWF0KSxcbiAgICAgIGRyYWZ0QWN0aXZlOiB0aGlzLmRyYWZ0QWN0aXZlLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8gPyB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA6IHRoaXMuc2F2ZURhdGEubXV0ZWQsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLFxuICAgICAgY3VycmVudEphcjogdGhpcy5jdXJyZW50SmFyXG4gICAgICAgID8ge1xuICAgICAgICAgICAgbmFtZTogdGhpcy5jdXJyZW50SmFyLm5hbWUsXG4gICAgICAgICAgICByZW1haW5pbmc6IFsuLi50aGlzLmN1cnJlbnRKYXIucmVtYWluaW5nXSxcbiAgICAgICAgICB9XG4gICAgICAgIDogbnVsbCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBwb3NlOiB0aGlzLmFwcHJlbnRpY2VQb3NlLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUHVibGljU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuZ2V0UHVibGljU3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuZ2V0UHVibGljU3RhdGUoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIHJvdXRlVG9Ub29sOiAodG9vbElkOiBUb29sSWQpID0+IHRoaXMucm91dGVKYXJUb1Rvb2wodG9vbElkKSxcbiAgICAgIHJlbGlnaHRCdXJuZXI6ICgpID0+IHRoaXMucmVsaWdodEJ1cm5lcigpLFxuICAgICAgdHJpZ2dlckRyYWZ0OiAoKSA9PiB0aGlzLnRyaWdnZXJEcmFmdCgpLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaW5rJ1xuICB8ICdtYWduZXQnXG4gIHwgJ3NpZXZlJ1xuICB8ICdmaWx0ZXInXG4gIHwgJ2J1cm5lcidcbiAgfCAnZHJhZnQnXG4gIHwgJ3JlbGlnaHQnXG4gIHwgJ2JhY2tmaXJlJ1xuICB8ICdjcnlzdGFsJ1xuICB8ICdiZWxsJ1xuICB8ICd3YXhfc2VhbCdcbiAgfCAnY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIGlmICh0aGlzLnNjZW5lLnNvdW5kKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmUuc291bmQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLnNjZW5lLnNvdW5kLmxvY2tlZCkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5vbmNlKFBoYXNlci5Tb3VuZC5FdmVudHMuVU5MT0NLRUQsICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydEJnbUludGVybmFsKCk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydEJnbUludGVybmFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbUludGVybmFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ3dvcmtzaG9wX2JnbScpKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYmdtICYmIHRoaXMuYmdtLmlzUGxheWluZykgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmJnbSA9IHRoaXMuc2NlbmUuc291bmQuYWRkKCd3b3Jrc2hvcF9iZ20nLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IGJsb2NrcyB1bnRpbCBuZXh0IHVzZXIgZ2VzdHVyZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuc2NlbmUuc291bmQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgcGxheWJhY2sgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLnNjZW5lLnNvdW5kKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgICB9XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnN0YXJ0QmdtSW50ZXJuYWwoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29udGFtaW5hbnRJZCwgQ29udGFtaW5hbnRNZXRhLCBUb29sRGVmaW5pdGlvbiwgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBST1VORF9EVVJBVElPTl9TRUNPTkRTID0gOTA7XG5cbmV4cG9ydCBjb25zdCBDT05UQU1JTkFOVF9PUkRFUjogQ29udGFtaW5hbnRJZFtdID0gWydpcm9uJywgJ3BlYmJsZXMnLCAnc2FuZCcsICdzYWx0J107XG5cbmV4cG9ydCBjb25zdCBDT05UQU1JTkFOVFM6IFJlY29yZDxDb250YW1pbmFudElkLCBDb250YW1pbmFudE1ldGE+ID0ge1xuICBpcm9uOiB7XG4gICAgaWQ6ICdpcm9uJyxcbiAgICBsYWJlbDogJ0lyb24gRmlsaW5ncycsXG4gICAgc2hvcnRMYWJlbDogJ0lST04nLFxuICAgIGNvbG9yOiAweDRiNTU2MyxcbiAgICBoZXg6ICcjNjQ3NDhiJyxcbiAgICB0ZXh0SGV4OiAnI2YxZjVmOScsXG4gIH0sXG4gIHBlYmJsZXM6IHtcbiAgICBpZDogJ3BlYmJsZXMnLFxuICAgIGxhYmVsOiAnUGViYmxlcycsXG4gICAgc2hvcnRMYWJlbDogJ1BFQkJMRVMnLFxuICAgIGNvbG9yOiAweDlhN2I1YyxcbiAgICBoZXg6ICcjYTY4MzVjJyxcbiAgICB0ZXh0SGV4OiAnI2ZmZmJlYicsXG4gIH0sXG4gIHNhbmQ6IHtcbiAgICBpZDogJ3NhbmQnLFxuICAgIGxhYmVsOiAnRmluZSBTYW5kJyxcbiAgICBzaG9ydExhYmVsOiAnU0FORCcsXG4gICAgY29sb3I6IDB4ZTZiNTVjLFxuICAgIGhleDogJyNlNmI1NWMnLFxuICAgIHRleHRIZXg6ICcjMmIxODBhJyxcbiAgfSxcbiAgc2FsdDoge1xuICAgIGlkOiAnc2FsdCcsXG4gICAgbGFiZWw6ICdTYWx0IFdhdGVyJyxcbiAgICBzaG9ydExhYmVsOiAnU0FMVCcsXG4gICAgY29sb3I6IDB4NTZkNGUwLFxuICAgIGhleDogJyM1NmQ0ZTAnLFxuICAgIHRleHRIZXg6ICcjMGQyOTMwJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUT09MUzogVG9vbERlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAnbWFnbmV0JyxcbiAgICBrZXlOdW06IDEsXG4gICAgbGFiZWw6ICdNQUdORVQgV0FORCcsXG4gICAgc2hvcnRMYWJlbDogJ01BR05FVCcsXG4gICAgdGFyZ2V0OiAnaXJvbicsXG4gICAgdGV4dHVyZUtleTogJ3Rvb2xfbWFnbmV0JyxcbiAgICBhY3Rpb25WZXJiOiAnSXJvbiBQdWxsZWQhJyxcbiAgICBhY2NlbnRDb2xvcjogMHhkOTQ4NDgsXG4gICAgYWNjZW50SGV4OiAnI2VmNWI1YicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NpZXZlJyxcbiAgICBrZXlOdW06IDIsXG4gICAgbGFiZWw6ICdNRVNIIFNJRVZFJyxcbiAgICBzaG9ydExhYmVsOiAnU0lFVkUnLFxuICAgIHRhcmdldDogJ3BlYmJsZXMnLFxuICAgIHRleHR1cmVLZXk6ICd0b29sX3NpZXZlJyxcbiAgICBhY3Rpb25WZXJiOiAnUGViYmxlcyBTaWZ0ZWQhJyxcbiAgICBhY2NlbnRDb2xvcjogMHhkNDliNGIsXG4gICAgYWNjZW50SGV4OiAnI2U2YjE1YycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZpbHRlcicsXG4gICAga2V5TnVtOiAzLFxuICAgIGxhYmVsOiAnUEFQRVIgRklMVEVSJyxcbiAgICBzaG9ydExhYmVsOiAnRklMVEVSJyxcbiAgICB0YXJnZXQ6ICdzYW5kJyxcbiAgICB0ZXh0dXJlS2V5OiAndG9vbF9maWx0ZXInLFxuICAgIGFjdGlvblZlcmI6ICdTYW5kIEZpbHRlcmVkIScsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjJlYmQ5LFxuICAgIGFjY2VudEhleDogJyNmN2YxZTEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdidXJuZXInLFxuICAgIGtleU51bTogNCxcbiAgICBsYWJlbDogJ0VWQVAuIEJVUk5FUicsXG4gICAgc2hvcnRMYWJlbDogJ0JVUk5FUicsXG4gICAgdGFyZ2V0OiAnc2FsdCcsXG4gICAgdGV4dHVyZUtleTogJ3Rvb2xfYnVybmVyJyxcbiAgICBhY3Rpb25WZXJiOiAnU2FsdCBDcnlzdGFsbGl6ZWQhJyxcbiAgICBhY2NlbnRDb2xvcjogMHg0NWQxZTgsXG4gICAgYWNjZW50SGV4OiAnIzVjZTFmNicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVE9PTF9CWV9JRDogUmVjb3JkPFRvb2xJZCwgVG9vbERlZmluaXRpb24+ID0ge1xuICBtYWduZXQ6IFRPT0xTWzBdLFxuICBzaWV2ZTogVE9PTFNbMV0sXG4gIGZpbHRlcjogVE9PTFNbMl0sXG4gIGJ1cm5lcjogVE9PTFNbM10sXG59O1xuXG5leHBvcnQgY29uc3QgUE9USU9OX05BTUVTOiBzdHJpbmdbXSA9IFtcbiAgJ01vb25kZXcgQnJpbmUnLFxuICAnU3RhcmxpZ2h0IFNhbGluZScsXG4gICdBbWJlciBFbGl4aXIgQmFzZScsXG4gICdTdW5iZWFtIENyeXN0YWwnLFxuICAnR2lsZGVkIFRpbmN0dXJlJyxcbiAgJ01pc3R5IFF1YXJ0eiBEcmFmdCcsXG4gICdSb3lhbCBTZWEgU2FsdCcsXG4gICdMYW50ZXJuIERldyBNaXgnLFxuICAnSGVhcnRoc3RvbmUgQnJpbmUnLFxuICAnQ29iYWx0IFNhbHQgRXNzZW5jZScsXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNlcGFyYXRpb25DaGVjayB7XG4gIG9rOiBib29sZWFuO1xuICByZWFzb246IHN0cmluZztcbiAgc2hvcnRUaXA6IHN0cmluZztcbn1cblxuLyoqXG4gKiBWYWxpZGF0ZXMgdGhlIHNjaWVuY2Ugb3JkZXIgb2Ygc2VwYXJhdGluZyBtaXh0dXJlczpcbiAqIDEuIE1hZ25ldCBXYW5kIC0+IHJlbW92ZXMgSXJvbiBGaWxpbmdzIChtdXN0IGNvbWUgYmVmb3JlIHNpZXZlL2ZpbHRlci9idXJuZXIgaWYgaXJvbiBpcyBwcmVzZW50KVxuICogMi4gTWVzaCBTaWV2ZSAgLT4gcmVtb3ZlcyBQZWJibGVzIChtdXN0IGNvbWUgYmVmb3JlIGZpbHRlci9idXJuZXIgaWYgcGViYmxlcyBhcmUgcHJlc2VudClcbiAqIDMuIFBhcGVyIEZpbHRlciAtPiByZW1vdmVzIEZpbmUgU2FuZCAobXVzdCBjb21lIGJlZm9yZSBidXJuZXIgaWYgc2FuZCBpcyBwcmVzZW50KVxuICogNC4gRXZhcG9yYXRpb24gQnVybmVyIC0+IGV2YXBvcmF0ZXMgd2F0ZXIgdG8gbGVhdmUgcHVyZSBTYWx0IENyeXN0YWxzIChsYXN0IHN0ZXAhKVxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVTZXBhcmF0aW9uKFxuICByZW1haW5pbmc6IENvbnRhbWluYW50SWRbXSxcbiAgdG9vbElkOiBUb29sSWQsXG4gIGJ1cm5lckhlYXQ6IG51bWJlclxuKTogU2VwYXJhdGlvbkNoZWNrIHtcbiAgY29uc3QgaGFzSXJvbiA9IHJlbWFpbmluZy5pbmNsdWRlcygnaXJvbicpO1xuICBjb25zdCBoYXNQZWJibGVzID0gcmVtYWluaW5nLmluY2x1ZGVzKCdwZWJibGVzJyk7XG4gIGNvbnN0IGhhc1NhbmQgPSByZW1haW5pbmcuaW5jbHVkZXMoJ3NhbmQnKTtcbiAgY29uc3QgaGFzU2FsdCA9IHJlbWFpbmluZy5pbmNsdWRlcygnc2FsdCcpO1xuXG4gIGlmICh0b29sSWQgPT09ICdtYWduZXQnKSB7XG4gICAgaWYgKCFoYXNJcm9uKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ05vIGlyb24gZmlsaW5ncyBpbiB0aGlzIGphciEnLFxuICAgICAgICBzaG9ydFRpcDogJ05PIElST04hJyxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7IG9rOiB0cnVlLCByZWFzb246ICdJcm9uIGZpbGluZ3MgZXh0cmFjdGVkIGNsZWFubHkhJywgc2hvcnRUaXA6ICdJUk9OIFJFTU9WRUQhJyB9O1xuICB9XG5cbiAgaWYgKHRvb2xJZCA9PT0gJ3NpZXZlJykge1xuICAgIGlmICghaGFzUGViYmxlcykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdObyBwZWJibGVzIHRvIHNpZnQgaGVyZSEnLFxuICAgICAgICBzaG9ydFRpcDogJ05PIFBFQkJMRVMhJyxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChoYXNJcm9uKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ0lyb24gZmlsaW5ncyBjbHVuZyB0byB0aGUgYnJhc3MgbWVzaCEgVXNlIE1hZ25ldCBmaXJzdCEnLFxuICAgICAgICBzaG9ydFRpcDogJ01BR05FVCBGSVJTVCEnLFxuICAgICAgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgb2s6IHRydWUsIHJlYXNvbjogJ0NvYXJzZSBwZWJibGVzIHNpZnRlZCBvdXQhJywgc2hvcnRUaXA6ICdQRUJCTEVTIFNJRlRFRCEnIH07XG4gIH1cblxuICBpZiAodG9vbElkID09PSAnZmlsdGVyJykge1xuICAgIGlmICghaGFzU2FuZCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdObyBmaW5lIHNhbmQgdG8gZmlsdGVyIScsXG4gICAgICAgIHNob3J0VGlwOiAnTk8gU0FORCEnLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKGhhc0lyb24pIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnSXJvbiBmaWxpbmdzIHRvcmUgdGhlIHBhcGVyIGZpbHRlciEgVXNlIE1hZ25ldCBmaXJzdCEnLFxuICAgICAgICBzaG9ydFRpcDogJ0ZJTFRFUiBDTE9HR0VEIScsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAoaGFzUGViYmxlcykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdQZWJibGVzIGNsb2dnZWQgdGhlIHBhcGVyIGZpbHRlciEgVXNlIFNpZXZlIGZpcnN0IScsXG4gICAgICAgIHNob3J0VGlwOiAnRklMVEVSIENMT0dHRUQhJyxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7IG9rOiB0cnVlLCByZWFzb246ICdGaW5lIHNhbmQgdHJhcHBlZCBieSBwYXBlciBmaWx0ZXIhJywgc2hvcnRUaXA6ICdTQU5EIEZJTFRFUkVEIScgfTtcbiAgfVxuXG4gIC8vIHRvb2xJZCA9PT0gJ2J1cm5lcidcbiAgaWYgKCFoYXNTYWx0KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogJ05vIGRpc3NvbHZlZCBzYWx0IHdhdGVyIGxlZnQhJyxcbiAgICAgIHNob3J0VGlwOiAnTk8gU0FMVCEnLFxuICAgIH07XG4gIH1cbiAgaWYgKGhhc0lyb24gfHwgaGFzUGViYmxlcyB8fCBoYXNTYW5kKSB7XG4gICAgY29uc3QgY3VscHJpdCA9IGhhc0lyb24gPyAnSXJvbicgOiBoYXNQZWJibGVzID8gJ1BlYmJsZXMnIDogJ1NhbmQnO1xuICAgIHJldHVybiB7XG4gICAgICBvazogZmFsc2UsXG4gICAgICByZWFzb246IGAke2N1bHByaXR9IGJha2VkIGludG8gdGhlIHNhbHQgY3J5c3RhbHMhIFJlbW92ZSBzb2xpZHMgZmlyc3QhYCxcbiAgICAgIHNob3J0VGlwOiAnU09MSURTIFRSQVBQRUQhJyxcbiAgICB9O1xuICB9XG4gIGlmIChidXJuZXJIZWF0IDwgNDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgb2s6IGZhbHNlLFxuICAgICAgcmVhc29uOiAnRHJhZnQgY29vbGVkIHRoZSBidXJuZXIhIFRhcCB0aGUgYnVybmVyIHRvIHJlbGlnaHQhJyxcbiAgICAgIHNob3J0VGlwOiAnQlVSTkVSIENPTEQhJyxcbiAgICB9O1xuICB9XG4gIHJldHVybiB7IG9rOiB0cnVlLCByZWFzb246ICdXYXRlciBldmFwb3JhdGVkIFx1MjAxNCBwdXJlIGNyeXN0YWxzIScsIHNob3J0VGlwOiAnUFVSRSBDUllTVEFMUyEnIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUphckNvbnRhbWluYW50cyhvcmRlckluZGV4OiBudW1iZXIpOiBDb250YW1pbmFudElkW10ge1xuICAvLyBQcm9ncmVzc2l2ZSBkaWZmaWN1bHR5IHNvIGVhcmx5IGphcnMgdGVhY2ggdGhlIHNlcXVlbmNlIGNsZWFubHlcbiAgY29uc3QgcHJlc2V0czogQ29udGFtaW5hbnRJZFtdW10gPSBbXG4gICAgWydpcm9uJywgJ3NhbHQnXSxcbiAgICBbJ3BlYmJsZXMnLCAnc2FuZCcsICdzYWx0J10sXG4gICAgWydpcm9uJywgJ3BlYmJsZXMnLCAnc2FsdCddLFxuICAgIFsnaXJvbicsICdzYW5kJywgJ3NhbHQnXSxcbiAgICBbJ2lyb24nLCAncGViYmxlcycsICdzYW5kJywgJ3NhbHQnXSxcbiAgXTtcbiAgaWYgKG9yZGVySW5kZXggPCBwcmVzZXRzLmxlbmd0aCkge1xuICAgIHJldHVybiBbLi4ucHJlc2V0c1tvcmRlckluZGV4XV07XG4gIH1cbiAgLy8gU3Vic2VxdWVudCBvcmRlcnM6IG1peCBvZiAzIGFuZCA0IGNvbnRhbWluYW50cywgYWx3YXlzIGVuZGluZyBpbiBkaXNzb2x2ZWQgc2FsdFxuICBjb25zdCBzb2xpZHM6IENvbnRhbWluYW50SWRbXSA9IFsnaXJvbicsICdwZWJibGVzJywgJ3NhbmQnXTtcbiAgY29uc3QgcGlja0FsbCA9IG9yZGVySW5kZXggJSAyID09PSAxIHx8IE1hdGgucmFuZG9tKCkgPCAwLjU1O1xuICBpZiAocGlja0FsbCkge1xuICAgIHJldHVybiBbJ2lyb24nLCAncGViYmxlcycsICdzYW5kJywgJ3NhbHQnXTtcbiAgfVxuICBjb25zdCBvbWl0SWR4ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogc29saWRzLmxlbmd0aCk7XG4gIGNvbnN0IGNob3NlbiA9IHNvbGlkcy5maWx0ZXIoKF8sIGkpID0+IGkgIT09IG9taXRJZHgpO1xuICBjaG9zZW4ucHVzaCgnc2FsdCcpO1xuICByZXR1cm4gY2hvc2VuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Um95YWxSYW5rKHNjb3JlOiBudW1iZXIpOiB7IGdyYWRlOiBzdHJpbmc7IHRpdGxlOiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfSB7XG4gIGlmIChzY29yZSA+PSAxNjAwKSByZXR1cm4geyBncmFkZTogJ1MnLCB0aXRsZTogJ1JPWUFMIEdSQU5EIEFMQ0hFTUlTVCcsIGNvbG9yOiAnI2ZmZDg2YicgfTtcbiAgaWYgKHNjb3JlID49IDEwNTApIHJldHVybiB7IGdyYWRlOiAnQScsIHRpdGxlOiAnTUFTVEVSIEFQT1RIRUNBUlknLCBjb2xvcjogJyM3YmUzZjUnIH07XG4gIGlmIChzY29yZSA+PSA2MDApIHJldHVybiB7IGdyYWRlOiAnQicsIHRpdGxlOiAnU0tJTExFRCBNSVhFUicsIGNvbG9yOiAnIzllZTg4ZScgfTtcbiAgcmV0dXJuIHsgZ3JhZGU6ICdDJywgdGl0bGU6ICdFQUdFUiBBUFBSRU5USUNFJywgY29sb3I6ICcjZjJjMThkJyB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTlRBTUlOQU5UUyB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB0eXBlIHsgQ29udGFtaW5hbnRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIElzb21ldHJpYyBhcG90aGVjYXJ5IGdsYXNzIGphciBjb250YWluZXIgd2l0aCBsYXllcmVkIHZpc3VhbCBjb250ZW50c1xuICogKGRpc3NvbHZlZCBzYWx0IHdhdGVyICsgYnViYmxlcywgZ29sZGVuIHNhbmQsIGNodW5reSBwZWJibGVzLCBtZXRhbGxpYyBpcm9uIGZpbGluZ3MpXG4gKiBhbmQgY3Jpc3AgY29sb3ItY29kZWQgY29udGFtaW5hbnQgcGlsbHMgdW5kZXJuZWF0aCBmb3IgaW5zdGFudCByZWFkYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGNsYXNzIEphclZpc3VhbCBleHRlbmRzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICBwcml2YXRlIGNvbnRlbnRzR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgamFyU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGlsbENvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZW1haW5pbmc6IENvbnRhbWluYW50SWRbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCB4OiBudW1iZXIsIHk6IG51bWJlcikge1xuICAgIHN1cGVyKHNjZW5lLCB4LCB5KTtcblxuICAgIHRoaXMuamFyU3ByaXRlID0gc2NlbmUuYWRkLmltYWdlKDAsIDAsICdqYXJfYmFzZScpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgLy8gS2VlcCBqYXJfYmFzZSBjcmlzcCBhdCB+MTM2cHggZGlzcGxheSBoZWlnaHQgKHNvdXJjZSBpcyAyNTZ4MjU2KVxuICAgIHRoaXMuamFyU3ByaXRlLnNldFNjYWxlKDAuNTQpO1xuICAgIHRoaXMuY29udGVudHNHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMucGlsbENvbnRhaW5lciA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgNzYpO1xuXG4gICAgLy8gRHJhdyBqYXIgYmFzZSwgdGhlbiB2aXZpZCBpbnRlcmlvciBjb250ZW50cyArIGdsYXNzIHNwZWN1bGFyIHNoZWVuLCB0aGVuIGNvbnRhbWluYW50IHBpbGxzXG4gICAgdGhpcy5hZGQoW3RoaXMuamFyU3ByaXRlLCB0aGlzLmNvbnRlbnRzR2Z4LCB0aGlzLnBpbGxDb250YWluZXJdKTtcbiAgICBzY2VuZS5hZGQuZXhpc3RpbmcodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q29udGFtaW5hbnRzKHJlbWFpbmluZzogQ29udGFtaW5hbnRJZFtdKTogdm9pZCB7XG4gICAgdGhpcy5yZW1haW5pbmcgPSBbLi4ucmVtYWluaW5nXTtcbiAgICB0aGlzLnJlYnVpbGRQaWxscygpO1xuICAgIHRoaXMucmVkcmF3Q29udGVudHMoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVWaXN1YWwoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5yZWRyYXdDb250ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUGlsbHMoKTogdm9pZCB7XG4gICAgdGhpcy5waWxsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBpZiAodGhpcy5yZW1haW5pbmcubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBwaWxsSCA9IDIyO1xuICAgIGNvbnN0IGdhcCA9IDY7XG4gICAgY29uc3QgaXRlbXM6IHsgbGFiZWw6IHN0cmluZzsgYmc6IG51bWJlcjsgdGV4dEhleDogc3RyaW5nOyB3OiBudW1iZXIgfVtdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIHRoaXMucmVtYWluaW5nKSB7XG4gICAgICBjb25zdCBtZXRhID0gQ09OVEFNSU5BTlRTW2lkXTtcbiAgICAgIGNvbnN0IHcgPSBNYXRoLm1heCg1NCwgbWV0YS5zaG9ydExhYmVsLmxlbmd0aCAqIDEwICsgMTQpO1xuICAgICAgaXRlbXMucHVzaCh7XG4gICAgICAgIGxhYmVsOiBtZXRhLnNob3J0TGFiZWwsXG4gICAgICAgIGJnOiBtZXRhLmNvbG9yLFxuICAgICAgICB0ZXh0SGV4OiBtZXRhLnRleHRIZXgsXG4gICAgICAgIHcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbFcgPSBpdGVtcy5yZWR1Y2UoKGFjYywgaXQpID0+IGFjYyArIGl0LncsIDApICsgZ2FwICogKGl0ZW1zLmxlbmd0aCAtIDEpO1xuICAgIGxldCBjdXJzb3JYID0gLXRvdGFsVyAvIDI7XG5cbiAgICBmb3IgKGNvbnN0IGl0IG9mIGl0ZW1zKSB7XG4gICAgICBjb25zdCBjeCA9IGN1cnNvclggKyBpdC53IC8gMjtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5zY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJnLmZpbGxTdHlsZSgweDFmMTMwYywgMC45Mik7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoY3ggLSBpdC53IC8gMiAtIDIsIC1waWxsSCAvIDIgLSAyLCBpdC53ICsgNCwgcGlsbEggKyA0LCA1KTtcbiAgICAgIGJnLmZpbGxTdHlsZShpdC5iZywgMSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoY3ggLSBpdC53IC8gMiwgLXBpbGxIIC8gMiwgaXQudywgcGlsbEgsIDQpO1xuXG4gICAgICBjb25zdCB0eHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAudGV4dChjeCwgMCwgaXQubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBpdC50ZXh0SGV4LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgdGhpcy5waWxsQ29udGFpbmVyLmFkZChbYmcsIHR4dF0pO1xuICAgICAgY3Vyc29yWCArPSBpdC53ICsgZ2FwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3Q29udGVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29udGVudHNHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgaGFzU2FsdCA9IHRoaXMucmVtYWluaW5nLmluY2x1ZGVzKCdzYWx0Jyk7XG4gICAgY29uc3QgaGFzU2FuZCA9IHRoaXMucmVtYWluaW5nLmluY2x1ZGVzKCdzYW5kJyk7XG4gICAgY29uc3QgaGFzUGViYmxlcyA9IHRoaXMucmVtYWluaW5nLmluY2x1ZGVzKCdwZWJibGVzJyk7XG4gICAgY29uc3QgaGFzSXJvbiA9IHRoaXMucmVtYWluaW5nLmluY2x1ZGVzKCdpcm9uJyk7XG5cbiAgICAvLyBJbnRlcmlvciBib3VuZHMgbmVhdGx5IGZyYW1lZCBpbnNpZGUgamFyX2Jhc2UgZ2xhc3MgYm9keSBhdCBzY2FsZSAwLjU0XG4gICAgY29uc3QgaW5uZXJMZWZ0ID0gLTI3O1xuICAgIGNvbnN0IGlubmVyVyA9IDU0O1xuICAgIGNvbnN0IGJvdHRvbVkgPSA1NDtcblxuICAgIC8vIDEuIERpc3NvbHZlZCBzYWx0IHdhdGVyIGZpbGwgKHNoaW1tZXJpbmcgY3lhbi1hcXVhIGxpcXVpZCB3aXRoIGdlbnRsZSB3YXZlICYgYnViYmxlcylcbiAgICBpZiAoaGFzU2FsdCkge1xuICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzLjUpICogMS41O1xuICAgICAgZy5maWxsU3R5bGUoMHgyOGI4Y2MsIDAuNjIpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoaW5uZXJMZWZ0LCAtNCArIHdhdmUsIGlubmVyVywgYm90dG9tWSAtICgtNCArIHdhdmUpLCAxMCk7XG4gICAgICAvLyBMaXF1aWQgbWVuaXNjdXMgaGlnaGxpZ2h0XG4gICAgICBnLmZpbGxTdHlsZSgweDlmZjNmYywgMC43OCk7XG4gICAgICBnLmZpbGxFbGxpcHNlKDAsIC0yICsgd2F2ZSwgaW5uZXJXIC0gMiwgMTApO1xuXG4gICAgICAvLyBGbG9hdGluZyBkaXNzb2x2ZWQgc2FsdCBzcGFya2xlcyAmIHJpc2luZyBidWJibGVzXG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGJ4ID0gLTE4ICsgKChpICogMTcgKyA1KSAlIDM2KTtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAodGhpcy5hbmltVGltZSAqIDAuNyArIGkgKiAwLjM3KSAlIDE7XG4gICAgICAgIGNvbnN0IGJ5ID0gYm90dG9tWSAtIDEwIC0gcGhhc2UgKiA0MjtcbiAgICAgICAgY29uc3QgciA9IGkgJSAyID09PSAwID8gMi4yIDogMS41O1xuICAgICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCByKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBGaW5lIGdvbGRlbiBzYW5kIGxheWVyIHNldHRsZWQgbmVhciBib3R0b21cbiAgICBpZiAoaGFzU2FuZCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhkOTllM2MsIDAuOTUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoaW5uZXJMZWZ0ICsgMSwgYm90dG9tWSAtIDIxLCBpbm5lclcgLSAyLCAyMSwgOCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGY2ZDM3ZiwgMC45NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3ggPSBpbm5lckxlZnQgKyA1ICsgKChpICogMTUpICUgKGlubmVyVyAtIDEwKSk7XG4gICAgICAgIGNvbnN0IHN5ID0gYm90dG9tWSAtIDE3ICsgKChpICogMTEpICUgMTMpO1xuICAgICAgICBnLmZpbGxSZWN0KHN4LCBzeSwgMywgMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQ2h1bmt5IHBlYmJsZXMgcmVzdGluZyBpbnNpZGVcbiAgICBpZiAoaGFzUGViYmxlcykge1xuICAgICAgY29uc3QgcGViYmxlQ29vcmRzOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdW10gPSBbXG4gICAgICAgIFstMTQsIGJvdHRvbVkgLSAxMywgMTQsIDEwLCAweDhiNmY1Nl0sXG4gICAgICAgIFs0LCBib3R0b21ZIC0gMTEsIDE1LCAxMSwgMHg2ZjVhNDddLFxuICAgICAgICBbMTUsIGJvdHRvbVkgLSAxNiwgMTIsIDksIDB4YTM4NTY5XSxcbiAgICAgICAgWy0zLCBib3R0b21ZIC0gMjEsIDEzLCA5LCAweDdiNjU1M10sXG4gICAgICAgIFstMTcsIGJvdHRvbVkgLSAyMiwgMTEsIDgsIDB4OTk3YzYyXSxcbiAgICAgIF07XG4gICAgICBmb3IgKGNvbnN0IFtweCwgcHksIHB3LCBwaCwgY29sXSBvZiBwZWJibGVDb29yZHMpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgyYTFiMTIsIDAuOSk7XG4gICAgICAgIGcuZmlsbEVsbGlwc2UocHgsIHB5LCBwdyArIDMsIHBoICsgMyk7XG4gICAgICAgIGcuZmlsbFN0eWxlKGNvbCwgMSk7XG4gICAgICAgIGcuZmlsbEVsbGlwc2UocHgsIHB5LCBwdywgcGgpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGM4YjI5YiwgMC42NSk7XG4gICAgICAgIGcuZmlsbEVsbGlwc2UocHggLSAyLCBweSAtIDIsIHB3ICogMC40NSwgcGggKiAwLjM1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBEYXJrIG1ldGFsbGljIGlyb24gZmlsaW5ncyAoamFnZ2VkIGRhcmstc2xhdGUgc2hhcmRzIHdpdGggc2lsdmVyIGdsaW50KVxuICAgIGlmIChoYXNJcm9uKSB7XG4gICAgICBjb25zdCBpcm9uQ29vcmRzOiBbbnVtYmVyLCBudW1iZXJdW10gPSBbXG4gICAgICAgIFstMTcsIDE0XSwgWy02LCAyM10sIFs5LCAxNl0sIFsxNywgMjddLFxuICAgICAgICBbLTEyLCAzNV0sIFsyLCAzMV0sIFsxNCwgNDBdLCBbLTIsIDExXSxcbiAgICAgICAgWy0xOSwgMjhdLCBbMTAsIDddLCBbLTksIDQzXSwgWzcsIDQ0XSxcbiAgICAgIF07XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGlyb25Db29yZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgW2l4LCBpeV0gPSBpcm9uQ29vcmRzW2ldO1xuICAgICAgICBjb25zdCBzaGltbWVyID0gTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDUgKyBpICogMS40KSA+IDAuMztcbiAgICAgICAgZy5maWxsU3R5bGUoMHgxODIwMmMsIDEpO1xuICAgICAgICBnLmZpbGxSZWN0KGl4IC0gMywgaXkgLSAxLCA3LCAzKTtcbiAgICAgICAgZy5maWxsUmVjdChpeCAtIDEsIGl5IC0gMywgMywgNyk7XG4gICAgICAgIGlmIChzaGltbWVyKSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHhlMmU4ZjAsIDAuOTUpO1xuICAgICAgICAgIGcuZmlsbFJlY3QoaXggLSAxLCBpeSAtIDEsIDIsIDIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQ3Jpc3AgdHJhbnNsdWNlbnQgZ2xhc3MgaGlnaGxpZ2h0IHZlcnRpY2FsIHNoZWVuIG92ZXIgY29udGVudHNcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4yOCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTIyLCAyLCA1LCA0NCwgMik7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KDE2LCA2LCAzLCAzNiwgMSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2FsY2hlbWlzdF9zaWZ0X2JyZXdfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdENyeXN0YWxzOiAwLFxuICB0b3RhbEphcnNQdXJpZmllZDogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjaygpOiBTYXZlRGF0YSB8IG51bGwge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oU1RPUkFHRV9LRVkpID8/IG1lbW9yeUZhbGxiYWNrLmdldChTVE9SQUdFX0tFWSk7XG4gICAgaWYgKCFyYXcpIHJldHVybiBudWxsO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgU2F2ZURhdGE7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IG1lbSA9IG1lbW9yeUZhbGxiYWNrLmdldChTVE9SQUdFX0tFWSk7XG4gICAgaWYgKCFtZW0pIHJldHVybiBudWxsO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gSlNPTi5wYXJzZShtZW0pIGFzIFNhdmVEYXRhO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxGYWxsYmFjayhkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoZGF0YSk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZT8uc2V0SXRlbShTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IGtlZXAgaW4tbWVtb3J5IGZhbGxiYWNrIHNpbGVudGx5XG4gIH1cbn1cblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RDcnlzdGFsczogTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0Q3J5c3RhbHMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5iZXN0Q3J5c3RhbHMpKSA6IDAsXG4gICAgdG90YWxKYXJzUHVyaWZpZWQ6IE51bWJlci5pc0Zpbml0ZShvYmoudG90YWxKYXJzUHVyaWZpZWQpXG4gICAgICA/IE1hdGgubWF4KDAsIE51bWJlcihvYmoudG90YWxKYXJzUHVyaWZpZWQpKVxuICAgICAgOiAwLFxuICAgIG11dGVkOiB0eXBlb2Ygb2JqLm11dGVkID09PSAnYm9vbGVhbicgPyBvYmoubXV0ZWQgOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8U2F2ZURhdGE+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1NBVkUpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCkgcmV0dXJuIHNhbml0aXplU2F2ZShyZXN1bHQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGRlZmF1bHRcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHNhbml0aXplU2F2ZShyZWFkTG9jYWxGYWxsYmFjaygpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbikuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHdyaXRlTG9jYWxGYWxsYmFjayhjbGVhbik7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0RGF0YTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU1RPUkFHRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0RGF0YSgpKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjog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
