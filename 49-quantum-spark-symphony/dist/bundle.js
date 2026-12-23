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

  // ../tmp/pf-build-phaser-shim-LN5rGE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-LN5rGE/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/chemistry.ts
  var METAL_SALTS = [
    {
      id: "Li",
      symbol: "Li",
      name: "Lithium",
      colorName: "Crimson",
      wavelengthNm: 650,
      hex: "#ff2454",
      colorNum: 16720980,
      accentNum: 16744603,
      quantumJump: "n=3 -> n=2",
      deltaEv: "1.91 eV",
      spectralLines: [671, 610, 497, 460],
      keyBind: "1",
      actUnlocked: 1
    },
    {
      id: "Na",
      symbol: "Na",
      name: "Sodium",
      colorName: "Yellow",
      wavelengthNm: 589,
      hex: "#ffd93b",
      colorNum: 16767291,
      accentNum: 16773798,
      quantumJump: "3p -> 3s",
      deltaEv: "2.11 eV",
      spectralLines: [589, 589.6, 569, 616],
      keyBind: "2",
      actUnlocked: 1
    },
    {
      id: "K",
      symbol: "K",
      name: "Potassium",
      colorName: "Violet",
      wavelengthNm: 405,
      hex: "#b96bff",
      colorNum: 12151807,
      accentNum: 14728703,
      quantumJump: "n=5 -> n=4",
      deltaEv: "3.06 eV",
      spectralLines: [404, 405, 580, 694],
      keyBind: "3",
      actUnlocked: 1
    },
    {
      id: "Ca",
      symbol: "Ca",
      name: "Calcium",
      colorName: "Orange-Red",
      wavelengthNm: 622,
      hex: "#ff6d28",
      colorNum: 16739624,
      accentNum: 16756869,
      quantumJump: "n=4 -> n=3",
      deltaEv: "1.99 eV",
      spectralLines: [622, 616, 559, 423],
      keyBind: "4",
      actUnlocked: 2
    },
    {
      id: "Cu",
      symbol: "Cu",
      name: "Copper",
      colorName: "Emerald",
      wavelengthNm: 515,
      hex: "#14e89c",
      colorNum: 1370268,
      accentNum: 9240533,
      quantumJump: "n=4 -> n=2",
      deltaEv: "2.41 eV",
      spectralLines: [515, 510, 522, 578],
      keyBind: "5",
      actUnlocked: 1
    },
    {
      id: "Ba",
      symbol: "Ba",
      name: "Barium",
      colorName: "Apple Green",
      wavelengthNm: 525,
      hex: "#92ff2a",
      colorNum: 9633578,
      accentNum: 13631380,
      quantumJump: "n=5 -> n=3",
      deltaEv: "2.36 eV",
      spectralLines: [524, 513, 553, 455],
      keyBind: "6",
      actUnlocked: 2
    },
    {
      id: "Sr",
      symbol: "Sr",
      name: "Strontium",
      colorName: "Deep Red",
      wavelengthNm: 671,
      hex: "#e6002e",
      colorNum: 15073326,
      accentNum: 16735354,
      quantumJump: "n=4 -> n=2",
      deltaEv: "1.85 eV",
      spectralLines: [671, 641, 606, 461],
      keyBind: "7",
      actUnlocked: 3
    }
  ];
  var SALT_MAP = METAL_SALTS.reduce(
    (acc, salt) => {
      acc[salt.id] = salt;
      return acc;
    },
    {}
  );
  var FESTIVAL_ACTS = [
    {
      actNumber: 1,
      title: "ACT I: OPENING OVERTURE",
      subtitle: "Master Li, Na, K & Cu Flame Emissions",
      salts: ["Li", "Na", "K", "Cu"],
      cueCount: 10,
      baseIntervalSec: 3.1,
      travelTimeSec: 5.2,
      windChance: 0.35,
      windIntervalSec: 13,
      doubleShellChance: 0
    },
    {
      actNumber: 2,
      title: "ACT II: CHROMATIC CRESCENDO",
      subtitle: "Introducing Calcium & Barium + Harbor Gusts",
      salts: ["Li", "Na", "K", "Ca", "Cu", "Ba"],
      cueCount: 12,
      baseIntervalSec: 2.65,
      travelTimeSec: 4.6,
      windChance: 0.55,
      windIntervalSec: 10.5,
      doubleShellChance: 0.25
    },
    {
      actNumber: 3,
      title: "ACT III: QUANTUM GRAND FINALE",
      subtitle: "All 7 Metal Salts \u2022 High Tempo Finale!",
      salts: ["Li", "Na", "K", "Ca", "Cu", "Ba", "Sr"],
      cueCount: 14,
      baseIntervalSec: 2.25,
      travelTimeSec: 4.1,
      windChance: 0.72,
      windIntervalSec: 8.5,
      doubleShellChance: 0.35
    }
  ];
  function wavelengthToColorNum(nm) {
    let r = 0;
    let g = 0;
    let b = 0;
    if (nm >= 380 && nm < 440) {
      r = -(nm - 440) / (440 - 380);
      g = 0;
      b = 1;
    } else if (nm >= 440 && nm < 490) {
      r = 0;
      g = (nm - 440) / (490 - 440);
      b = 1;
    } else if (nm >= 490 && nm < 510) {
      r = 0;
      g = 1;
      b = -(nm - 510) / (510 - 490);
    } else if (nm >= 510 && nm < 580) {
      r = (nm - 510) / (580 - 510);
      g = 1;
      b = 0;
    } else if (nm >= 580 && nm < 645) {
      r = 1;
      g = -(nm - 645) / (645 - 580);
      b = 0;
    } else if (nm >= 645 && nm <= 740) {
      r = 1;
      g = 0;
      b = 0;
    }
    const ri = Math.round(Math.min(1, Math.max(0, r)) * 255);
    const gi = Math.round(Math.min(1, Math.max(0, g)) * 255);
    const bi = Math.round(Math.min(1, Math.max(0, b)) * 255);
    return ri << 16 | gi << 8 | bi;
  }
  function computeTrophyTier(score, accuracy, completedShow) {
    if (completedShow && (score >= 9500 || accuracy >= 88)) {
      return "GOLD";
    }
    if (score >= 5200 || accuracy >= 72) {
      return "SILVER";
    }
    if (score >= 2200 || accuracy >= 50) {
      return "BRONZE";
    }
    return "PARTICIPANT";
  }
  function trophyRankValue(tier) {
    switch (tier) {
      case "GOLD":
        return 3;
      case "SILVER":
        return 2;
      case "BRONZE":
        return 1;
      default:
        return 0;
    }
  }

  // src/platform.ts
  var STORAGE_KEY = "qss_lifetime_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestAccuracy: 0,
    bestTrophy: "PARTICIPANT",
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  var cachedSave = { ...DEFAULT_SAVE };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    const validTrophies = ["GOLD", "SILVER", "BRONZE", "PARTICIPANT"];
    const trophy = validTrophies.includes(obj.bestTrophy) ? obj.bestTrophy : DEFAULT_SAVE.bestTrophy;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      bestAccuracy: Number.isFinite(obj.bestAccuracy) ? Math.min(100, Math.max(0, Number(obj.bestAccuracy))) : 0,
      bestTrophy: trophy,
      muted: Boolean(obj.muted)
    };
  }
  function getCachedSave() {
    return cachedSave;
  }
  async function hydrateSave() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
        cachedSave = sanitizeSave(raw);
        return cachedSave;
      } catch {
        return cachedSave;
      }
    }
    try {
      const rawStr = window.localStorage.getItem(STORAGE_KEY);
      if (rawStr) {
        cachedSave = sanitizeSave(JSON.parse(rawStr));
      }
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY);
      if (mem) cachedSave = sanitizeSave(mem);
    }
    return cachedSave;
  }
  async function persistSave(update) {
    const next = {
      ...cachedSave,
      ...update,
      highScore: Math.max(cachedSave.highScore, update.highScore ?? 0),
      bestAccuracy: Math.max(cachedSave.bestAccuracy, update.bestAccuracy ?? 0),
      bestTrophy: update.bestTrophy && trophyRankValue(update.bestTrophy) > trophyRankValue(cachedSave.bestTrophy) ? update.bestTrophy : cachedSave.bestTrophy
    };
    cachedSave = next;
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(STORAGE_KEY, next);
      } catch {
      }
      return next;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      memoryFallback.set(STORAGE_KEY, next);
    }
    return next;
  }
  function hidePlatformGamepad() {
    try {
      window.pillowfort?.gamepad?.hide?.();
    } catch {
    }
  }

  // src/audio.ts
  var AudioController = class {
    bgm = null;
    muted = false;
    unlocked = false;
    initFromSave() {
      this.muted = getCachedSave().muted;
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      const soundMgr = scene.sound;
      if (!soundMgr) return;
      try {
        if ("context" in soundMgr && soundMgr.context?.state === "suspended") {
          soundMgr.context.resume().catch(() => {
          });
        }
      } catch {
      }
      soundMgr.mute = this.muted;
      if (this.bgm && this.bgm.isPlaying) {
        return;
      }
      if (scene.cache.audio.exists("festival_bgm")) {
        if (this.bgm) {
          try {
            this.bgm.destroy();
          } catch {
          }
        }
        this.bgm = soundMgr.add("festival_bgm", {
          loop: true,
          volume: 0.36
        });
        this.bgm.play();
      }
    }
    setOverloadRate(active) {
      if (!this.bgm) return;
      if ("setRate" in this.bgm && typeof this.bgm.setRate === "function") {
        this.bgm.setRate(active ? 0.78 : 1);
      }
    }
    playSfx(scene, key, volume = 0.65, detune = 0) {
      if (this.muted || !this.unlocked) return;
      if (!scene.sound || !scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume, detune });
      } catch {
      }
    }
    toggleMute(scene) {
      this.muted = !this.muted;
      if (scene.sound) {
        scene.sound.mute = this.muted;
      }
      void persistSave({ muted: this.muted });
      return this.muted;
    }
  };
  var audio = new AudioController();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(340, width * 0.65);
      const barH = 12;
      const bx = width * 0.5 - barW * 0.5;
      const by = height * 0.54;
      const titleTxt = this.add.text(width * 0.5, height * 0.44, "QUANTUM SPARK SYMPHONY", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "26px",
        fontStyle: "bold",
        color: "#ffd966"
      }).setOrigin(0.5);
      const bgBar = this.add.graphics();
      bgBar.fillStyle(1449274, 1);
      bgBar.fillRoundedRect(bx, by, barW, barH, 6);
      bgBar.lineStyle(1.5, 4938910, 0.8);
      bgBar.strokeRoundedRect(bx, by, barW, barH, 6);
      const fillBar = this.add.graphics();
      this.load.on("progress", (val) => {
        fillBar.clear();
        fillBar.fillStyle(16763213, 1);
        fillBar.fillRoundedRect(bx + 2, by + 2, Math.max(4, (barW - 4) * val), barH - 4, 4);
      });
      this.load.once("complete", () => {
        titleTxt.destroy();
        bgBar.destroy();
        fillBar.destroy();
      });
      this.load.image("midnight_harbor", "assets/backgrounds/midnight_harbor.png");
      this.load.image("barge_deck", "assets/sprites/barge_deck.png");
      this.load.image("mortar_tube", "assets/sprites/mortar_tube.png");
      this.load.image("golden_trophy", "assets/sprites/golden_trophy.png");
      this.load.spritesheet("pyro_sheet", "assets/sprites/pyro_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("festival_bgm", "assets/audio/festival_bgm.mp3");
      this.load.audio("sfx_pack", "assets/audio/sfx_pack.wav");
      this.load.audio("sfx_launch", "assets/audio/sfx_launch.wav");
      this.load.audio("sfx_boom", "assets/audio/sfx_boom.wav");
      this.load.audio("sfx_miss", "assets/audio/sfx_miss.wav");
      this.load.audio("sfx_combo", "assets/audio/sfx_combo.wav");
      this.load.audio("sfx_wind", "assets/audio/sfx_wind.wav");
      this.load.audio("sfx_shield", "assets/audio/sfx_shield.wav");
      this.load.audio("sfx_overload", "assets/audio/sfx_overload.wav");
      this.load.audio("sfx_trophy", "assets/audio/sfx_trophy.wav");
    }
    create() {
      this.ensureParticleTextures();
      void hydrateSave().then(() => {
        audio.initFromSave();
      });
      this.scene.start("TitleScene");
    }
    ensureParticleTextures() {
      if (!this.textures.exists("spark_glow")) {
        const tex = this.textures.createCanvas("spark_glow", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.28, "rgba(255,255,255,0.85)");
          grad.addColorStop(0.6, "rgba(255,255,255,0.28)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
        }
      }
      if (!this.textures.exists("spark_star")) {
        const tex = this.textures.createCanvas("spark_star", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 32, 32);
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.4, "rgba(255,255,255,0.75)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(16, 16, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(15, 4, 2, 24);
          ctx.fillRect(4, 15, 24, 2);
          tex.refresh();
        }
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/stateBridge.ts
  var currentSnapshot = {
    screen: "title",
    score: 0,
    lives: 5,
    combo: 0,
    multiplier: 1,
    act: 1,
    packedSalt: "Li",
    shieldActive: false,
    shieldCooldown: 0,
    overloadActive: false,
    overloadCharge: 0,
    windActive: false,
    cuesResolved: 0,
    cuesTotal: 36,
    accuracy: 100,
    player: { x: 0, y: 0, pose: "idle" }
  };
  var simCallback = null;
  var pauseCallback = null;
  var resumeCallback = null;
  function syncWindowGameState(next) {
    currentSnapshot = {
      ...currentSnapshot,
      ...next
    };
    if (window.game) {
      window.game.state = currentSnapshot;
    }
  }
  function registerSimHooks(hooks) {
    simCallback = hooks.sim;
    pauseCallback = hooks.pause;
    resumeCallback = hooks.resume;
  }
  function installWindowGameHandle() {
    window.game = {
      state: currentSnapshot,
      sim(seconds) {
        if (simCallback) {
          simCallback(seconds);
        }
      },
      pause() {
        if (pauseCallback) {
          pauseCallback();
        }
      },
      resume() {
        if (resumeCallback) {
          resumeCallback();
        }
      }
    };
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bgTile;
    barge;
    pyro;
    mortar;
    titleGroup;
    startBtn;
    startBtnBg;
    startBtnLabel;
    titleText;
    subtitleText;
    badgeText;
    hintText;
    spectrumBar;
    ambientSparks = [];
    nextAmbientBurst = 0.6;
    elapsed = 0;
    _starting = false;
    resizeHandler;
    constructor() {
      super("TitleScene");
    }
    init() {
      this._starting = false;
      this.ambientSparks = [];
      this.nextAmbientBurst = 0.5;
      this.elapsed = 0;
    }
    create() {
      hidePlatformGamepad();
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "midnight_harbor");
      this.bgTile.setOrigin(0, 0);
      this.barge = this.add.image(0, 0, "barge_deck").setOrigin(0.5, 0.85);
      this.mortar = this.add.image(0, 0, "mortar_tube").setOrigin(0.5, 0.9);
      this.pyro = this.add.sprite(0, 0, "pyro_sheet", 0).setOrigin(0.5, 0.96);
      this.titleGroup = this.add.container(0, 0);
      this.spectrumBar = this.add.graphics();
      this.titleText = this.add.text(0, 0, "QUANTUM SPARK SYMPHONY", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "48px",
        fontStyle: "bold",
        color: "#fff6d6",
        stroke: "#12183b",
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 4, color: "#050817", blur: 12, fill: true, stroke: true },
        align: "center"
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "Pack Metal Salts  \u2022  Launch on the Beat  \u2022  Master Atomic Emission Spectra", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#b8d4ff",
        stroke: "#090d24",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5);
      const save = getCachedSave();
      const badgeStr = save.highScore > 0 ? `BEST SHOW: ${save.highScore.toLocaleString()} PTS  \u2022  ${save.bestAccuracy}% ACCURACY` : "FLAME TEST CHEMISTRY  \u2022  3 FESTIVAL ACTS  \u2022  GOLDEN SPARKLER TROPHY";
      this.badgeText = this.add.text(0, 0, badgeStr, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd966",
        backgroundColor: "#0e1636cc",
        padding: { x: 14, y: 6 },
        align: "center"
      }).setOrigin(0.5);
      this.startBtn = this.add.container(0, 0);
      this.startBtnBg = this.add.graphics();
      this.drawStartBtn(false);
      this.startBtnLabel = this.add.text(0, 0, "START SHOW", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "24px",
        fontStyle: "bold",
        color: "#130e04"
      }).setOrigin(0.5);
      this.startBtn.add([this.startBtnBg, this.startBtnLabel]);
      this.startBtn.setSize(240, 58);
      this.startBtn.setInteractive({ useHandCursor: true });
      this.startBtn.on("pointerover", () => {
        this.drawStartBtn(true);
        this.startBtn.setScale(1.04);
      });
      this.startBtn.on("pointerout", () => {
        this.drawStartBtn(false);
        this.startBtn.setScale(1);
      });
      this.startBtn.on("pointerdown", () => {
        this.startGame();
      });
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
      const hintStr = isTouch ? "Tap Salt Jars to Pack  \u2022  Tap LAUNCH on the Beat  \u2022  Deploy Shield vs Wind" : "Keys 1-7 Pack Salts  \u2022  SPACE Launches  \u2022  Q Shield  \u2022  E Spectra Overload";
      this.hintText = this.add.text(0, 0, hintStr, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#c4dcff",
        backgroundColor: "#090f28cc",
        padding: { x: 14, y: 5 },
        align: "center"
      }).setOrigin(0.5);
      this.titleGroup.add([
        this.spectrumBar,
        this.titleText,
        this.subtitleText,
        this.badgeText,
        this.startBtn,
        this.hintText
      ]);
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
      this.layoutScene();
      this.resizeHandler = () => this.layoutScene();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.ambientSparks = [];
      });
      syncWindowGameState({
        screen: "title",
        score: 0,
        lives: 5,
        combo: 0,
        multiplier: 1,
        act: 1,
        packedSalt: "Li",
        shieldActive: false,
        shieldCooldown: 0,
        overloadActive: false,
        overloadCharge: 0,
        windActive: false,
        cuesResolved: 0,
        cuesTotal: 36,
        accuracy: 100,
        player: { x: this.pyro.x, y: this.pyro.y, pose: "idle" }
      });
    }
    drawStartBtn(hovered) {
      const w = 240;
      const h = 58;
      this.startBtnBg.clear();
      this.startBtnBg.fillStyle(hovered ? 16770181 : 16762941, 1);
      this.startBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      this.startBtnBg.lineStyle(3, 16775388, 0.95);
      this.startBtnBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 720;
      const texScale = Math.max(h / 1024, 0.5);
      this.bgTile.setSize(w, h);
      this.bgTile.setTileScale(texScale, texScale);
      const bargeScale = import_phaser2.default.Math.Clamp(w / 1050, 0.55, 1.15) * (compact ? 0.82 : 1);
      const bargeY = h * (compact ? 0.91 : 0.89);
      const bargeX = w * 0.24;
      this.barge.setPosition(bargeX, bargeY).setScale(bargeScale);
      this.pyro.setPosition(bargeX - 42 * bargeScale, bargeY - 58 * bargeScale).setScale(0.35 * bargeScale);
      this.mortar.setPosition(bargeX + 92 * bargeScale, bargeY - 54 * bargeScale).setScale(0.38 * bargeScale);
      this.titleGroup.setPosition(w * 0.5, 0);
      const titleSize = compact ? Math.max(26, Math.round(w * 0.045)) : Math.min(52, Math.round(w * 0.044));
      this.titleText.setFontSize(`${titleSize}px`);
      this.titleText.setPosition(0, h * (compact ? 0.2 : 0.22));
      const barW = Math.min(w * 0.6, 480);
      const barY = this.titleText.y + titleSize * 0.65;
      this.spectrumBar.clear();
      const segW = barW / METAL_SALTS.length;
      METAL_SALTS.forEach((salt, i) => {
        this.spectrumBar.fillStyle(salt.colorNum, 0.92);
        this.spectrumBar.fillRoundedRect(-barW / 2 + i * segW + 2, barY, segW - 4, 5, 2);
      });
      this.subtitleText.setFontSize(compact ? "13px" : "18px");
      this.subtitleText.setWordWrapWidth(w * 0.86);
      this.subtitleText.setPosition(0, barY + (compact ? 22 : 28));
      this.badgeText.setFontSize(compact ? "11px" : "13px");
      this.badgeText.setPosition(0, this.subtitleText.y + (compact ? 28 : 38));
      this.startBtn.setPosition(0, h * (compact ? 0.66 : 0.6));
      this.startBtn.setScale(compact ? 0.88 : 1);
      this.hintText.setFontSize(compact ? "12px" : "14px");
      this.hintText.setWordWrapWidth(w * 0.88);
      this.hintText.setPosition(0, this.startBtn.y + (compact ? 48 : 58));
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.elapsed += dt;
      this.bgTile.tilePositionX += 14 * dt;
      const bob = Math.sin(this.elapsed * 1.9) * 3.5;
      this.barge.y += bob - Math.sin((this.elapsed - dt) * 1.9) * 3.5;
      this.pyro.y += bob - Math.sin((this.elapsed - dt) * 1.9) * 3.5;
      this.mortar.y += bob - Math.sin((this.elapsed - dt) * 1.9) * 3.5;
      this.nextAmbientBurst -= dt;
      if (this.nextAmbientBurst <= 0) {
        this.nextAmbientBurst = import_phaser2.default.Math.FloatBetween(1.4, 2.5);
        this.spawnAmbientFirework();
      }
      for (let i = this.ambientSparks.length - 1; i >= 0; i--) {
        const s = this.ambientSparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.sprite.destroy();
          this.ambientSparks.splice(i, 1);
          continue;
        }
        s.vy += 88 * dt;
        s.vx *= 0.985;
        s.vy *= 0.985;
        s.sprite.x += s.vx * dt;
        s.sprite.y += s.vy * dt;
        const t = s.life / s.maxLife;
        s.sprite.setAlpha((1 - t) * 0.85);
        s.sprite.setScale((1 - t * 0.5) * 0.34);
      }
    }
    spawnAmbientFirework() {
      const w = this.scale.width;
      const h = this.scale.height;
      const cx = import_phaser2.default.Math.FloatBetween(w * 0.14, w * 0.86);
      const cy = import_phaser2.default.Math.FloatBetween(h * 0.12, h * 0.45);
      const salt = METAL_SALTS[Math.floor(Math.random() * METAL_SALTS.length)];
      const count = 20;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser2.default.Math.FloatBetween(-0.1, 0.1);
        const speed = import_phaser2.default.Math.FloatBetween(55, 135);
        const sp = this.add.image(cx, cy, "spark_glow").setTint(salt.colorNum).setBlendMode(import_phaser2.default.BlendModes.ADD).setScale(0.32).setDepth(1);
        this.ambientSparks.push({
          sprite: sp,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          life: 0,
          maxLife: import_phaser2.default.Math.FloatBetween(0.9, 1.45)
        });
      }
      this.titleGroup.setDepth(10);
      this.barge.setDepth(4);
      this.mortar.setDepth(5);
      this.pyro.setDepth(6);
    }
    startGame() {
      if (this._starting) return;
      this._starting = true;
      audio.unlockAndStartBgm(this);
      audio.playSfx(this, "sfx_combo", 0.6);
      this.scene.start("GameScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser3.default.Scene {
    // World visuals
    bgTile;
    barge;
    pyro;
    mortar;
    packedGlow;
    packedLabel;
    shieldGfx;
    windGfx;
    overloadGfx;
    flashRect;
    // Rhythm track visuals
    trackGfx;
    cueLayer;
    cueVisuals = /* @__PURE__ */ new Map();
    // HUD
    topHudGfx;
    actText;
    progressText;
    scoreText;
    comboText;
    hypeText;
    windBanner;
    actBanner;
    feedbackText;
    // Top-right buttons
    keyBtn;
    muteBtn;
    muteBtnLabel;
    // Bottom workbench
    workbenchBg;
    jarButtons = [];
    launchBtn;
    launchBtnBg;
    launchBtnText;
    shieldBtn;
    shieldBtnBg;
    shieldBtnText;
    overloadBtn;
    overloadBtnBg;
    overloadBtnText;
    // Reference overlay
    refOverlay;
    refOpen = false;
    // Simulation state
    simTime = 0;
    realTime = 0;
    paused = false;
    ended = false;
    actIndex = 0;
    actTransitionTimer = 0;
    packedSalt = "Li";
    poseTimer = 0;
    currentPose = "idle";
    score = 0;
    lives = 5;
    combo = 0;
    maxCombo = 0;
    perfectCount = 0;
    greatCount = 0;
    goodCount = 0;
    missCount = 0;
    totalCuesResolved = 0;
    totalCuesPlanned = 36;
    cues = [];
    nextCueId = 1;
    actCuesSpawned = 0;
    actCuesResolved = 0;
    nextSpawnTime = 1.6;
    // Powers & Hazards
    windActive = false;
    windWarning = false;
    windTimer = 0;
    nextWindTime = 10;
    windStreaks = [];
    shieldActive = false;
    shieldTimer = 0;
    shieldCooldown = 0;
    overloadActive = false;
    overloadTimer = 0;
    overloadCharge = 35;
    // Start with partial prism charge for immediate tactile progression
    // Dynamic entities
    rockets = [];
    sparks = [];
    callouts = [];
    // Layout metrics
    layout = {
      w: 1280,
      h: 720,
      compact: false,
      trackY: 400,
      targetX: 290,
      spawnX: 1240,
      bargeX: 280,
      bargeY: 590,
      bargeScale: 0.9,
      mortarX: 365,
      mortarY: 535,
      workbenchH: 88
    };
    // Gamepad edge detection
    prevPadButtons = [];
    resizeHandler;
    constructor() {
      super("GameScene");
    }
    init() {
      this.simTime = 0;
      this.realTime = 0;
      this.paused = false;
      this.ended = false;
      this.refOpen = false;
      this.actIndex = 0;
      this.actTransitionTimer = 0;
      this.packedSalt = "Li";
      this.poseTimer = 0;
      this.currentPose = "idle";
      this.score = 0;
      this.lives = 5;
      this.combo = 0;
      this.maxCombo = 0;
      this.perfectCount = 0;
      this.greatCount = 0;
      this.goodCount = 0;
      this.missCount = 0;
      this.totalCuesResolved = 0;
      this.totalCuesPlanned = FESTIVAL_ACTS.reduce((acc, a) => acc + a.cueCount, 0);
      this.cues = [];
      this.nextCueId = 1;
      this.actCuesSpawned = 0;
      this.actCuesResolved = 0;
      this.nextSpawnTime = 1.4;
      this.windActive = false;
      this.windWarning = false;
      this.windTimer = 0;
      this.nextWindTime = 10.5;
      this.windStreaks = [];
      this.shieldActive = false;
      this.shieldTimer = 0;
      this.shieldCooldown = 0;
      this.overloadActive = false;
      this.overloadTimer = 0;
      this.overloadCharge = 35;
      this.rockets = [];
      this.sparks = [];
      this.callouts = [];
      this.cueVisuals.clear();
      this.jarButtons = [];
      this.prevPadButtons = [];
    }
    create() {
      hidePlatformGamepad();
      audio.unlockAndStartBgm(this);
      audio.setOverloadRate(false);
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "midnight_harbor");
      this.bgTile.setOrigin(0, 0).setDepth(0);
      this.overloadGfx = this.add.graphics().setDepth(2);
      this.windGfx = this.add.graphics().setDepth(12);
      this.barge = this.add.image(0, 0, "barge_deck").setOrigin(0.5, 0.86).setDepth(6);
      this.mortar = this.add.image(0, 0, "mortar_tube").setOrigin(0.5, 0.92).setDepth(7);
      this.pyro = this.add.sprite(0, 0, "pyro_sheet", 0).setOrigin(0.5, 0.96).setDepth(8);
      this.packedGlow = this.add.image(0, 0, "spark_glow").setBlendMode(import_phaser3.default.BlendModes.ADD).setDepth(9).setScale(0.75);
      this.packedLabel = this.add.text(0, 0, "Li \xB7 650nm", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#0b1230dd",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5).setDepth(10);
      this.shieldGfx = this.add.graphics().setDepth(11);
      this.trackGfx = this.add.graphics().setDepth(14);
      this.cueLayer = this.add.container(0, 0).setDepth(15);
      this.flashRect = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 16777215, 0).setOrigin(0, 0).setBlendMode(import_phaser3.default.BlendModes.ADD).setDepth(16);
      this.topHudGfx = this.add.graphics().setDepth(20);
      this.actText = this.add.text(0, 0, "ACT I / III", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffd966"
      }).setOrigin(0, 0.5).setDepth(21);
      this.progressText = this.add.text(0, 0, "0 / 10", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#bcd4ff"
      }).setOrigin(0, 0.5).setDepth(21);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.comboText = this.add.text(0, 0, "x1", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffd966"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.hypeText = this.add.text(0, 0, "HYPE \u2605\u2605\u2605\u2605\u2605", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffcf54"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.createTopButtons();
      this.windBanner = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#0e3c66dd",
        padding: { x: 14, y: 5 }
      }).setOrigin(0.5).setDepth(24).setVisible(false);
      this.actBanner = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "26px",
        fontStyle: "bold",
        color: "#fff2bd",
        stroke: "#0d1438",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5).setDepth(25).setAlpha(0);
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#090e26",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0.5).setDepth(25).setAlpha(0);
      this.workbenchBg = this.add.graphics().setDepth(20);
      this.createWorkbenchControls();
      this.createReferenceOverlay();
      this.bindInputs();
      this.layoutAll();
      this.selectSalt("Li", true);
      this.showActBanner(FESTIVAL_ACTS[0].title, FESTIVAL_ACTS[0].subtitle);
      this.resizeHandler = () => this.layoutAll();
      this.scale.on("resize", this.resizeHandler);
      registerSimHooks({
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        }
      });
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        audio.setOverloadRate(false);
      });
      this.pushStateSnapshot();
    }
    createTopButtons() {
      this.keyBtn = this.add.container(0, 0).setDepth(22);
      const kBg = this.add.graphics();
      kBg.fillStyle(1779538, 0.94);
      kBg.fillRoundedRect(-44, -17, 88, 34, 8);
      kBg.lineStyle(1.5, 8431359, 0.85);
      kBg.strokeRoundedRect(-44, -17, 88, 34, 8);
      const kTxt = this.add.text(0, 0, "KEY [H]", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e5f0ff"
      }).setOrigin(0.5);
      this.keyBtn.add([kBg, kTxt]);
      this.keyBtn.setSize(88, 34);
      this.keyBtn.setInteractive({ useHandCursor: true });
      this.keyBtn.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.toggleReferenceOverlay();
      });
      this.muteBtn = this.add.container(0, 0).setDepth(22);
      const mBg = this.add.graphics();
      mBg.fillStyle(1779538, 0.94);
      mBg.fillRoundedRect(-36, -17, 72, 34, 8);
      mBg.lineStyle(1.5, 8431359, 0.85);
      mBg.strokeRoundedRect(-36, -17, 72, 34, 8);
      this.muteBtnLabel = this.add.text(0, 0, audio.isMuted() ? "MUTE" : "SFX", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e5f0ff"
      }).setOrigin(0.5);
      this.muteBtn.add([mBg, this.muteBtnLabel]);
      this.muteBtn.setSize(72, 34);
      this.muteBtn.setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        const muted = audio.toggleMute(this);
        this.muteBtnLabel.setText(muted ? "MUTE" : "SFX");
      });
    }
    createWorkbenchControls() {
      for (const salt of METAL_SALTS) {
        const container = this.add.container(0, 0).setDepth(22);
        const bg = this.add.graphics();
        const symbolTxt = this.add.text(0, -10, salt.symbol, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "20px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#070b1c",
          strokeThickness: 3
        }).setOrigin(0.5);
        const colorTxt = this.add.text(0, 12, salt.colorName, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "11px",
          fontStyle: "bold",
          color: "#e3ecff"
        }).setOrigin(0.5);
        const keyTxt = this.add.text(0, -24, salt.keyBind, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "10px",
          color: "#a3badf"
        }).setOrigin(0.5);
        container.add([bg, symbolTxt, colorTxt, keyTxt]);
        const jar = {
          salt,
          container,
          bg,
          symbolTxt,
          colorTxt,
          keyTxt,
          w: 76,
          h: 64
        };
        this.jarButtons.push(jar);
        container.setSize(76, 64);
        container.setInteractive({ useHandCursor: true });
        container.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          if (this.refOpen) return;
          this.selectSalt(salt.id, false);
        });
      }
      this.launchBtn = this.add.container(0, 0).setDepth(22);
      this.launchBtnBg = this.add.graphics();
      this.launchBtnText = this.add.text(0, 0, "LAUNCH\n[SPACE]", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#140d03",
        align: "center"
      }).setOrigin(0.5);
      this.launchBtn.add([this.launchBtnBg, this.launchBtnText]);
      this.launchBtn.setSize(120, 64);
      this.launchBtn.setInteractive({ useHandCursor: true });
      this.launchBtn.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        if (this.refOpen) return;
        this.tryLaunchRocket();
      });
      this.shieldBtn = this.add.container(0, 0).setDepth(22);
      this.shieldBtnBg = this.add.graphics();
      this.shieldBtnText = this.add.text(0, 0, "SHIELD\n[Q]", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#dff8ff",
        align: "center"
      }).setOrigin(0.5);
      this.shieldBtn.add([this.shieldBtnBg, this.shieldBtnText]);
      this.shieldBtn.setSize(96, 64);
      this.shieldBtn.setInteractive({ useHandCursor: true });
      this.shieldBtn.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        if (this.refOpen) return;
        this.tryActivateShield();
      });
      this.overloadBtn = this.add.container(0, 0).setDepth(22);
      this.overloadBtnBg = this.add.graphics();
      this.overloadBtnText = this.add.text(0, 0, "OVERLOAD\n35%", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5dcff",
        align: "center"
      }).setOrigin(0.5);
      this.overloadBtn.add([this.overloadBtnBg, this.overloadBtnText]);
      this.overloadBtn.setSize(96, 64);
      this.overloadBtn.setInteractive({ useHandCursor: true });
      this.overloadBtn.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        if (this.refOpen) return;
        this.tryActivateOverload();
      });
    }
    createReferenceOverlay() {
      this.refOverlay = this.add.container(0, 0).setDepth(40).setVisible(false);
      const panelW = 560;
      const panelH = 344;
      const bg = this.add.graphics();
      bg.fillStyle(593704, 0.96);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      bg.lineStyle(2, 16765530, 0.88);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      const header = this.add.text(0, -panelH / 2 + 24, "ATOMIC EMISSION FLAME TEST KEY  (\u0394E = hf)", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffd966"
      }).setOrigin(0.5);
      this.refOverlay.add([bg, header]);
      METAL_SALTS.forEach((salt, idx) => {
        const ry = -panelH / 2 + 64 + idx * 36;
        const rowGfx = this.add.graphics();
        rowGfx.fillStyle(1252677, 0.9);
        rowGfx.fillRoundedRect(-panelW / 2 + 18, ry - 14, panelW - 36, 28, 6);
        rowGfx.fillStyle(salt.colorNum, 1);
        rowGfx.fillCircle(-panelW / 2 + 36, ry, 7);
        const bx = 115;
        const bw = 140;
        rowGfx.fillStyle(329490, 1);
        rowGfx.fillRect(bx, ry - 9, bw, 18);
        for (const nm of salt.spectralLines) {
          const frac = import_phaser3.default.Math.Clamp((nm - 390) / 310, 0.02, 0.98);
          rowGfx.fillStyle(wavelengthToColorNum(nm), 1);
          rowGfx.fillRect(bx + frac * bw - 1.5, ry - 8, 3, 16);
        }
        rowGfx.lineStyle(1, 4544906, 0.7);
        rowGfx.strokeRect(bx, ry - 9, bw, 18);
        const label = this.add.text(
          -panelW / 2 + 52,
          ry,
          `[${salt.keyBind}] ${salt.symbol.padEnd(2, " ")} ${salt.name.padEnd(9, " ")}  ${salt.colorName.padEnd(11, " ")} ${salt.wavelengthNm}nm   ${salt.quantumJump}`,
          {
            fontFamily: '"Space Mono", monospace',
            fontSize: "11.5px",
            color: "#e4eeff"
          }
        ).setOrigin(0, 0.5);
        this.refOverlay.add([rowGfx, label]);
      });
      const closeTxt = this.add.text(0, panelH / 2 - 18, "Click anywhere or press [H] / [ESC] to resume show", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#9db7e8"
      }).setOrigin(0.5);
      this.refOverlay.add(closeTxt);
      this.refOverlay.setSize(panelW, panelH);
      this.refOverlay.setInteractive({ useHandCursor: true });
      this.refOverlay.on("pointerdown", () => this.toggleReferenceOverlay());
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        const keyMap = [
          ["ONE", "Li"],
          ["TWO", "Na"],
          ["THREE", "K"],
          ["FOUR", "Ca"],
          ["FIVE", "Cu"],
          ["SIX", "Ba"],
          ["SEVEN", "Sr"]
        ];
        for (const [keyName, saltId] of keyMap) {
          kb.on(`keydown-${keyName}`, () => {
            if (!this.refOpen && !this.ended) {
              this.selectSalt(saltId, false);
            }
          });
        }
        kb.on("keydown-SPACE", () => {
          if (this.refOpen) {
            this.toggleReferenceOverlay();
          } else if (!this.ended) {
            this.tryLaunchRocket();
          }
        });
        kb.on("keydown-ENTER", () => {
          if (!this.refOpen && !this.ended) {
            this.tryLaunchRocket();
          }
        });
        kb.on("keydown-Q", () => {
          if (!this.refOpen && !this.ended) this.tryActivateShield();
        });
        kb.on("keydown-SHIFT", () => {
          if (!this.refOpen && !this.ended) this.tryActivateShield();
        });
        kb.on("keydown-E", () => {
          if (!this.refOpen && !this.ended) this.tryActivateOverload();
        });
        kb.on("keydown-H", () => this.toggleReferenceOverlay());
        kb.on("keydown-ESC", () => {
          if (this.refOpen) this.toggleReferenceOverlay();
        });
        kb.on("keydown-M", () => {
          const muted = audio.toggleMute(this);
          this.muteBtnLabel.setText(muted ? "MUTE" : "SFX");
        });
      }
      this.input.on("pointerdown", (pointer) => {
        audio.unlockAndStartBgm(this);
        if (this.refOpen) {
          this.toggleReferenceOverlay();
          return;
        }
        if (!this.ended && pointer.y > 60 && pointer.y < this.layout.h - this.layout.workbenchH - 8) {
          this.tryLaunchRocket();
        }
      });
    }
    toggleReferenceOverlay() {
      this.refOpen = !this.refOpen;
      this.refOverlay.setVisible(this.refOpen);
    }
    layoutAll() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 780;
      const workbenchH = compact ? 74 : 92;
      this.layout = {
        w,
        h,
        compact,
        trackY: compact ? h * 0.48 : h * 0.54,
        targetX: Math.max(150, w * 0.24),
        spawnX: w + 70,
        bargeX: Math.max(150, w * 0.22),
        bargeY: h - workbenchH - (compact ? 4 : 10),
        bargeScale: import_phaser3.default.Math.Clamp(w / 1180, 0.5, 0.98) * (compact ? 0.78 : 1),
        mortarX: 0,
        mortarY: 0,
        workbenchH
      };
      const texScale = Math.max(h / 1024, 0.5);
      this.bgTile.setSize(w, h);
      this.bgTile.setTileScale(texScale, texScale);
      this.flashRect.setSize(w, h);
      const bs = this.layout.bargeScale;
      this.barge.setPosition(this.layout.bargeX, this.layout.bargeY).setScale(bs);
      this.pyro.setPosition(this.layout.bargeX - 46 * bs, this.layout.bargeY - 56 * bs).setScale(0.32 * bs);
      this.layout.mortarX = this.layout.bargeX + 86 * bs;
      this.layout.mortarY = this.layout.bargeY - 50 * bs;
      this.mortar.setPosition(this.layout.mortarX, this.layout.mortarY).setScale(0.35 * bs);
      this.packedGlow.setPosition(this.layout.mortarX, this.layout.mortarY - 76 * bs);
      this.packedLabel.setPosition(this.layout.mortarX, this.layout.mortarY - 102 * bs);
      const hudH = compact ? 42 : 48;
      const leftPad = compact ? 52 : 18;
      this.topHudGfx.clear();
      this.topHudGfx.fillStyle(527910, 0.82);
      this.topHudGfx.fillRect(0, 0, w, hudH);
      this.topHudGfx.lineStyle(1, 3886988, 0.7);
      this.topHudGfx.lineBetween(0, hudH, w, hudH);
      this.actText.setFontSize(compact ? "13px" : "15px").setPosition(leftPad, hudH * 0.35);
      this.progressText.setFontSize(compact ? "11px" : "12px").setPosition(leftPad, hudH * 0.74);
      this.scoreText.setFontSize(compact ? "15px" : "18px").setPosition(w * 0.44, hudH * 0.5);
      this.comboText.setFontSize(compact ? "13px" : "15px").setPosition(w * 0.58, hudH * 0.5);
      this.hypeText.setFontSize(compact ? "12px" : "14px").setPosition(w * 0.71, hudH * 0.5);
      const btnScale = compact ? 0.84 : 1;
      this.muteBtn.setPosition(w - 46 * btnScale, hudH * 0.5).setScale(btnScale);
      this.keyBtn.setPosition(w - 134 * btnScale, hudH * 0.5).setScale(btnScale);
      this.windBanner.setPosition(w * 0.5, hudH + (compact ? 22 : 28));
      this.actBanner.setPosition(w * 0.5, h * 0.3);
      this.feedbackText.setPosition(this.layout.targetX + 20, this.layout.trackY - (compact ? 42 : 52));
      const refScale = Math.min((w - 28) / 560, (h - 28) / 344, 1.05);
      this.refOverlay.setPosition(w * 0.5, h * 0.5).setScale(refScale);
      const wbY = h - workbenchH;
      this.workbenchBg.clear();
      this.workbenchBg.fillStyle(593704, 0.94);
      this.workbenchBg.fillRect(0, wbY, w, workbenchH);
      this.workbenchBg.lineStyle(2, 13212738, 0.75);
      this.workbenchBg.lineBetween(0, wbY, w, wbY);
      const rightZoneW = compact ? Math.min(270, w * 0.35) : Math.min(340, w * 0.3);
      const jarZoneW = w - rightZoneW - 20;
      const gap = compact ? 5 : 8;
      const jarW = Math.max(46, Math.min(92, (jarZoneW - gap * 8) / 7));
      const jarH = workbenchH - (compact ? 14 : 20);
      const startX = 12 + jarW * 0.5;
      const centerY = wbY + workbenchH * 0.5;
      this.jarButtons.forEach((jb, i) => {
        jb.w = jarW;
        jb.h = jarH;
        jb.container.setPosition(startX + i * (jarW + gap), centerY);
        jb.container.setSize(jarW, jarH);
        jb.symbolTxt.setFontSize(compact ? "16px" : "20px").setPosition(0, compact ? -7 : -9);
        jb.colorTxt.setFontSize(compact ? "9.5px" : "11px").setPosition(0, compact ? 13 : 15).setText(jarW < 62 ? jb.salt.colorName.split("-")[0].slice(0, 6) : jb.salt.colorName);
        jb.keyTxt.setVisible(!compact && jarW >= 58).setPosition(jarW * 0.34, -jarH * 0.34);
      });
      this.redrawSaltJars();
      const actionAreaStart = w - rightZoneW + 6;
      const actGap = compact ? 6 : 10;
      const launchW = Math.round(rightZoneW * 0.38);
      const powerW = Math.round((rightZoneW - launchW - actGap * 3 - 10) * 0.5);
      const btnH = jarH;
      this.launchBtn.setPosition(actionAreaStart + launchW * 0.5, centerY);
      this.launchBtn.setSize(launchW, btnH);
      this.launchBtnText.setFontSize(compact ? "12px" : "14px");
      this.shieldBtn.setPosition(actionAreaStart + launchW + actGap + powerW * 0.5, centerY);
      this.shieldBtn.setSize(powerW, btnH);
      this.shieldBtnText.setFontSize(compact ? "11px" : "12px");
      this.overloadBtn.setPosition(
        actionAreaStart + launchW + actGap * 2 + powerW * 1.5,
        centerY
      );
      this.overloadBtn.setSize(powerW, btnH);
      this.overloadBtnText.setFontSize(compact ? "10.5px" : "12px");
      this.redrawActionButtons(launchW, powerW, btnH);
      this.drawRhythmTrack();
    }
    redrawSaltJars() {
      const activeSalts = FESTIVAL_ACTS[this.actIndex]?.salts ?? [];
      for (const jb of this.jarButtons) {
        const selected = jb.salt.id === this.packedSalt;
        const inCurrentAct = activeSalts.includes(jb.salt.id);
        const hw = jb.w / 2;
        const hh = jb.h / 2;
        jb.bg.clear();
        jb.bg.fillStyle(selected ? 2043233 : 1120829, inCurrentAct ? 0.96 : 0.65);
        jb.bg.fillRoundedRect(-hw, -hh, jb.w, jb.h, 10);
        jb.bg.fillStyle(jb.salt.colorNum, inCurrentAct ? 1 : 0.55);
        jb.bg.fillRoundedRect(-hw + 4, -hh + 4, jb.w - 8, 7, 4);
        if (selected) {
          jb.bg.lineStyle(2.5, 16769126, 1);
          jb.bg.strokeRoundedRect(-hw, -hh, jb.w, jb.h, 10);
        } else {
          jb.bg.lineStyle(1.5, jb.salt.colorNum, inCurrentAct ? 0.65 : 0.25);
          jb.bg.strokeRoundedRect(-hw, -hh, jb.w, jb.h, 10);
        }
        jb.container.setAlpha(inCurrentAct || selected ? 1 : 0.72);
      }
    }
    redrawActionButtons(launchW, powerW, btnH) {
      const lw = launchW ?? this.launchBtn.width;
      const pw = powerW ?? this.shieldBtn.width;
      const bh = btnH ?? this.launchBtn.height;
      const cueInWindow = this.findNearestCueInWindow() !== null;
      this.launchBtnBg.clear();
      this.launchBtnBg.fillStyle(cueInWindow ? 16769126 : 16760371, 1);
      this.launchBtnBg.fillRoundedRect(-lw / 2, -bh / 2, lw, bh, 11);
      this.launchBtnBg.lineStyle(cueInWindow ? 3 : 2, 16775388, 0.95);
      this.launchBtnBg.strokeRoundedRect(-lw / 2, -bh / 2, lw, bh, 11);
      this.shieldBtnBg.clear();
      const shieldReady = !this.shieldActive && this.shieldCooldown <= 0;
      this.shieldBtnBg.fillStyle(
        this.shieldActive ? 1615574 : shieldReady ? 1460856 : 1450562,
        0.95
      );
      this.shieldBtnBg.fillRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);
      this.shieldBtnBg.lineStyle(2, this.shieldActive ? 10416383 : shieldReady ? 5032447 : 4610176, 0.9);
      this.shieldBtnBg.strokeRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);
      if (this.shieldActive) {
        this.shieldBtnText.setText(`SHIELD
${this.shieldTimer.toFixed(1)}s`);
      } else if (this.shieldCooldown > 0) {
        this.shieldBtnText.setText(`SHIELD
${Math.ceil(this.shieldCooldown)}s`);
      } else {
        this.shieldBtnText.setText(this.windWarning || this.windActive ? "SHIELD!\n[Q]" : "SHIELD\n[Q]");
      }
      this.overloadBtnBg.clear();
      const ovReady = !this.overloadActive && this.overloadCharge >= 50;
      this.overloadBtnBg.fillStyle(
        this.overloadActive ? 9382880 : ovReady ? 4922752 : 1906491,
        0.95
      );
      this.overloadBtnBg.fillRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);
      const fillFrac = this.overloadActive ? import_phaser3.default.Math.Clamp(this.overloadTimer / 6, 0, 1) : import_phaser3.default.Math.Clamp(this.overloadCharge / 100, 0, 1);
      this.overloadBtnBg.fillStyle(this.overloadActive ? 16749816 : 12610559, 0.85);
      this.overloadBtnBg.fillRoundedRect(-pw / 2 + 4, bh / 2 - 9, (pw - 8) * fillFrac, 5, 3);
      this.overloadBtnBg.lineStyle(2, this.overloadActive ? 16764159 : ovReady ? 14257407 : 5588864, 0.9);
      this.overloadBtnBg.strokeRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);
      if (this.overloadActive) {
        this.overloadBtnText.setText(`SLOW
${this.overloadTimer.toFixed(1)}s`);
      } else {
        this.overloadBtnText.setText(ovReady ? `OVERLOAD
[E] ${Math.floor(this.overloadCharge)}%` : `PRISM
${Math.floor(this.overloadCharge)}%`);
      }
    }
    drawRhythmTrack() {
      const { w, trackY, targetX, compact } = this.layout;
      const railH = compact ? 38 : 48;
      const g = this.trackGfx;
      g.clear();
      g.fillStyle(659760, 0.56);
      g.fillRoundedRect(targetX - 42, trackY - railH / 2, w - (targetX - 42) + 20, railH, 22);
      g.lineStyle(1.5, 4940710, 0.55);
      g.strokeRoundedRect(targetX - 42, trackY - railH / 2, w - (targetX - 42) + 20, railH, 22);
      g.lineStyle(1, 7112916, 0.25);
      g.lineBetween(targetX, trackY, w, trackY);
      const cueInWindow = this.findNearestCueInWindow() !== null;
      const pulse = 1 + Math.sin(this.realTime * 7.5) * 0.08;
      const radius = (compact ? 22 : 27) * (cueInWindow ? pulse : 1);
      g.fillStyle(cueInWindow ? 16765517 : 1450570, cueInWindow ? 0.28 : 0.75);
      g.fillCircle(targetX, trackY, radius);
      g.lineStyle(cueInWindow ? 3.5 : 2.5, cueInWindow ? 16770170 : 9021685, 0.95);
      g.strokeCircle(targetX, trackY, radius);
      g.lineStyle(1.5, 16777215, 0.5);
      g.strokeCircle(targetX, trackY, radius * 0.55);
    }
    selectSalt(saltId, silent) {
      this.packedSalt = saltId;
      const salt = SALT_MAP[saltId];
      this.packedGlow.setTint(salt.colorNum);
      this.packedLabel.setText(`${salt.symbol} \xB7 ${salt.wavelengthNm}nm`);
      this.packedLabel.setColor(salt.hex);
      this.redrawSaltJars();
      if (!silent) {
        this.setPyroPose(1, "pack", 0.35);
        audio.playSfx(this, "sfx_pack", 0.55, (METAL_SALTS.indexOf(salt) - 3) * 65);
      }
      this.pushStateSnapshot();
    }
    setPyroPose(frame, poseName, duration) {
      this.pyro.setFrame(frame);
      this.currentPose = poseName;
      this.poseTimer = duration;
    }
    tryActivateShield() {
      if (this.shieldActive || this.shieldCooldown > 0) return;
      this.shieldActive = true;
      this.shieldTimer = 5.2;
      this.shieldCooldown = 10;
      audio.playSfx(this, "sfx_shield", 0.68);
      this.showFeedback("ATMOSPHERIC SHIELD ACTIVE!", "#7cebff");
      this.redrawActionButtons();
      this.pushStateSnapshot();
    }
    tryActivateOverload() {
      if (this.overloadActive || this.overloadCharge < 50) return;
      this.overloadActive = true;
      this.overloadTimer = 6;
      this.overloadCharge = Math.max(0, this.overloadCharge - 50);
      audio.playSfx(this, "sfx_overload", 0.72);
      audio.setOverloadRate(true);
      this.showFeedback("SPECTRA OVERLOAD! TIME SLOWED", "#f0a6ff");
      this.redrawActionButtons();
      this.pushStateSnapshot();
    }
    findNearestCueInWindow() {
      let best = null;
      let bestDist = Infinity;
      for (const cue of this.cues) {
        if (cue.resolved) continue;
        const dist = Math.abs(cue.targetTime - this.simTime);
        if (dist <= 0.65 && dist < bestDist) {
          best = cue;
          bestDist = dist;
        }
      }
      return best;
    }
    tryLaunchRocket() {
      const salt = SALT_MAP[this.packedSalt];
      const cue = this.findNearestCueInWindow();
      this.setPyroPose(2, "launch", 0.42);
      audio.playSfx(this, "sfx_launch", 0.65);
      this.tweens.add({
        targets: this.mortar,
        scaleY: this.mortar.scaleY * 0.86,
        duration: 75,
        yoyo: true
      });
      if (!cue) {
        this.spawnRocket(salt, "GOOD", false);
        this.showFeedback(`${salt.symbol} TEST LAUNCH (${salt.wavelengthNm}nm)`, salt.hex);
        return;
      }
      cue.resolved = true;
      this.actCuesResolved++;
      this.totalCuesResolved++;
      this.removeCueVisual(cue.id);
      const diff = Math.abs(cue.targetTime - this.simTime);
      const isCorrectSalt = cue.saltId === this.packedSalt;
      const isDrifted = this.windActive && !this.shieldActive;
      if (!isCorrectSalt) {
        const expected = SALT_MAP[cue.saltId];
        cue.result = "WRONG";
        this.combo = 0;
        this.missCount++;
        this.lives = Math.max(0, this.lives - 1);
        audio.playSfx(this, "sfx_miss", 0.62);
        this.spawnRocket(salt, "WRONG", isDrifted);
        this.showFeedback(
          `WRONG SALT! Needed ${expected.symbol} (${expected.colorName} ${expected.wavelengthNm}nm)`,
          "#ff6b7a"
        );
        this.checkGameOverOrActAdvance();
        this.updateHudTexts();
        this.pushStateSnapshot();
        return;
      }
      let grade = "GOOD";
      let basePts = 140;
      if (diff <= 0.18) {
        grade = "PERFECT";
        basePts = 300;
        this.perfectCount++;
        this.setPyroPose(3, "celebrate", 0.55);
      } else if (diff <= 0.38) {
        grade = "GREAT";
        basePts = 220;
        this.greatCount++;
      } else {
        grade = "GOOD";
        basePts = 150;
        this.goodCount++;
      }
      if (isDrifted) {
        grade = "DRIFTED";
        basePts = Math.round(basePts * 0.45);
        this.combo = 0;
      } else {
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.overloadCharge = Math.min(100, this.overloadCharge + (grade === "PERFECT" ? 16 : 11));
        if (this.combo > 0 && this.combo % 3 === 0) {
          audio.playSfx(this, "sfx_combo", 0.6);
        }
      }
      const mult = this.getMultiplier();
      const shieldBonus = this.windActive && this.shieldActive ? 60 : 0;
      const overloadBonus = this.overloadActive ? 1.5 : 1;
      const gained = Math.round((basePts * mult + shieldBonus) * overloadBonus);
      this.score += gained;
      cue.result = grade;
      this.spawnRocket(salt, grade, isDrifted);
      if (isDrifted) {
        this.showFeedback(`WIND DRIFT! +${gained}  (Deploy Shield [Q])`, "#8ad8ff");
      } else {
        const shieldTag = shieldBonus > 0 ? " +SHIELD" : "";
        this.showFeedback(`${grade}! +${gained}${shieldTag}`, salt.hex);
      }
      this.checkGameOverOrActAdvance();
      this.updateHudTexts();
      this.pushStateSnapshot();
    }
    getMultiplier() {
      return Math.min(5, 1 + Math.floor(this.combo / 3));
    }
    spawnRocket(salt, grade, drifted) {
      const startX = this.layout.mortarX;
      const startY = this.layout.mortarY - 68 * this.layout.bargeScale;
      const targetY = import_phaser3.default.Math.FloatBetween(
        this.layout.h * 0.16,
        this.layout.h * 0.34
      );
      const maxAge = 0.56;
      const targetX = drifted ? Math.min(this.layout.w - 80, startX + import_phaser3.default.Math.FloatBetween(260, 390)) : import_phaser3.default.Math.FloatBetween(this.layout.w * 0.28, this.layout.w * 0.68);
      const vx = (targetX - startX) / maxAge;
      const vy = (targetY - startY) / maxAge;
      const sprite = this.add.image(startX, startY, "spark_star").setTint(salt.colorNum).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.95).setDepth(13);
      this.rockets.push({
        salt,
        x: startX,
        y: startY,
        vx,
        vy,
        targetY,
        age: 0,
        maxAge,
        drifted,
        grade,
        sprite,
        trailTimer: 0
      });
    }
    detonateRocket(rocket) {
      const { x, y, salt, grade, drifted } = rocket;
      const isStrong = grade === "PERFECT" || grade === "GREAT";
      const outerCount = grade === "WRONG" ? 20 : isStrong ? 48 : 34;
      const innerCount = grade === "WRONG" ? 10 : 20;
      audio.playSfx(this, "sfx_boom", grade === "WRONG" ? 0.35 : 0.72, import_phaser3.default.Math.Between(-90, 90));
      if (this.actBanner.alpha > 0.1) {
        this.tweens.killTweensOf(this.actBanner);
        this.tweens.add({ targets: this.actBanner, alpha: 0, duration: 240 });
      }
      this.flashRect.setFillStyle(salt.colorNum, grade === "WRONG" ? 0.08 : 0.2);
      this.tweens.add({
        targets: this.flashRect,
        alpha: 0,
        duration: 320
      });
      const coreHalo = this.add.image(x, y, "spark_glow").setTint(salt.colorNum).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(isStrong ? 2.4 : 1.8).setAlpha(0.85).setDepth(12);
      this.tweens.add({
        targets: coreHalo,
        scale: isStrong ? 4.2 : 3.2,
        alpha: 0,
        duration: 620,
        ease: "Cubic.easeOut",
        onComplete: () => coreHalo.destroy()
      });
      if (isStrong) {
        this.cameras.main.shake(110, 3e-3);
      }
      for (let i = 0; i < outerCount; i++) {
        const angle = Math.PI * 2 * i / outerCount + import_phaser3.default.Math.FloatBetween(-0.08, 0.08);
        const speed = import_phaser3.default.Math.FloatBetween(isStrong ? 125 : 95, isStrong ? 245 : 185);
        const sp = this.add.image(x, y, i % 3 === 0 ? "spark_star" : "spark_glow").setTint(i % 4 === 0 ? salt.accentNum : salt.colorNum).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(isStrong ? 0.62 : 0.52).setDepth(13);
        this.sparks.push({
          sprite: sp,
          vx: Math.cos(angle) * speed + (drifted ? 65 : 0),
          vy: Math.sin(angle) * speed - 22,
          gravity: 78,
          drag: 0.982,
          life: 0,
          maxLife: import_phaser3.default.Math.FloatBetween(1.4, 2.2),
          baseScale: isStrong ? 0.62 : 0.52,
          twinkle: i % 2 === 0
        });
      }
      for (let i = 0; i < innerCount; i++) {
        const angle = Math.PI * 2 * i / innerCount;
        const speed = import_phaser3.default.Math.FloatBetween(40, 105);
        const sp = this.add.image(x, y, "spark_star").setTint(16777215).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.46).setDepth(14);
        this.sparks.push({
          sprite: sp,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 36,
          drag: 0.97,
          life: 0,
          maxLife: import_phaser3.default.Math.FloatBetween(0.75, 1.15),
          baseScale: 0.46,
          twinkle: true
        });
      }
      this.spawnSpectralCallout(x, y, salt);
    }
    spawnSpectralCallout(burstX, burstY, salt) {
      const maxCallouts = this.layout.compact ? 1 : 2;
      while (this.callouts.length >= maxCallouts) {
        const oldest = this.callouts.shift();
        oldest?.container.destroy();
      }
      const cardW = this.layout.compact ? 236 : 272;
      const cardH = this.layout.compact ? 74 : 84;
      const cx = import_phaser3.default.Math.Clamp(burstX + 60, cardW * 0.5 + 16, this.layout.w - cardW * 0.5 - 16);
      const cy = import_phaser3.default.Math.Clamp(
        burstY,
        (this.layout.compact ? 58 : 66) + cardH * 0.5,
        this.layout.trackY - cardH * 0.5 - 26
      );
      const cont = this.add.container(cx, cy).setDepth(18);
      const bg = this.add.graphics();
      bg.fillStyle(462116, 0.9);
      bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      bg.lineStyle(1.8, salt.colorNum, 0.92);
      bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      const title = this.add.text(-cardW / 2 + 12, -cardH / 2 + 9, `${salt.symbol} \xB7 ${salt.colorName.toUpperCase()} (${salt.wavelengthNm} nm)`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: this.layout.compact ? "12px" : "13.5px",
        fontStyle: "bold",
        color: salt.hex
      }).setOrigin(0, 0);
      const jump = this.add.text(-cardW / 2 + 12, -cardH / 2 + (this.layout.compact ? 26 : 29), `\u0394E = hf | ${salt.quantumJump} (${salt.deltaEv})`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: this.layout.compact ? "10px" : "11px",
        color: "#dbe8ff"
      }).setOrigin(0, 0);
      const barW = cardW - 24;
      const barH = this.layout.compact ? 16 : 20;
      const barX = -cardW / 2 + 12;
      const barY = cardH / 2 - barH - 9;
      bg.fillStyle(197901, 1);
      bg.fillRect(barX, barY, barW, barH);
      bg.lineStyle(1, 3886461, 0.8);
      bg.strokeRect(barX, barY, barW, barH);
      for (const nm of salt.spectralLines) {
        const frac = import_phaser3.default.Math.Clamp((nm - 390) / 310, 0.03, 0.97);
        const lx = barX + frac * barW;
        const col = wavelengthToColorNum(nm);
        bg.fillStyle(col, 0.38);
        bg.fillRect(lx - 4, barY + 1, 8, barH - 2);
        bg.fillStyle(col, 1);
        bg.fillRect(lx - 1.5, barY + 1, 3, barH - 2);
      }
      cont.add([bg, title, jump]);
      cont.setScale(0.86);
      this.tweens.add({
        targets: cont,
        scale: 1,
        duration: 160,
        ease: "Back.easeOut"
      });
      this.callouts.push({ container: cont, age: 0, maxAge: 3.1 });
    }
    spawnNextCue() {
      const act = FESTIVAL_ACTS[this.actIndex];
      if (!act || this.actCuesSpawned >= act.cueCount) return;
      const saltId = act.salts[Math.floor(Math.random() * act.salts.length)];
      const cue = {
        id: this.nextCueId++,
        saltId,
        spawnTime: this.simTime,
        targetTime: this.simTime + act.travelTimeSec,
        resolved: false,
        isFinale: this.actIndex === FESTIVAL_ACTS.length - 1 && this.actCuesSpawned === act.cueCount - 1
      };
      this.cues.push(cue);
      this.actCuesSpawned++;
      this.createCueVisual(cue);
      if (this.actCuesSpawned < act.cueCount && Math.random() < act.doubleShellChance) {
        this.nextSpawnTime = this.simTime + act.baseIntervalSec * 0.62;
      } else {
        this.nextSpawnTime = this.simTime + act.baseIntervalSec;
      }
    }
    createCueVisual(cue) {
      const salt = SALT_MAP[cue.saltId];
      const compact = this.layout.compact;
      const pw = compact ? 108 : 130;
      const ph = compact ? 36 : 44;
      const cont = this.add.container(this.layout.spawnX, this.layout.trackY);
      const bg = this.add.graphics();
      bg.fillStyle(857917, 0.96);
      bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, ph / 2);
      bg.lineStyle(2.2, salt.colorNum, 0.98);
      bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, ph / 2);
      bg.fillStyle(salt.colorNum, 1);
      bg.fillCircle(-pw / 2 + 18, 0, compact ? 9 : 11);
      bg.fillStyle(16777215, 0.55);
      bg.fillCircle(-pw / 2 + 15, -3, compact ? 3 : 3.5);
      const colorLabel = this.add.text(-pw / 2 + 34, compact ? -6 : -8, salt.colorName.toUpperCase(), {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "10.5px" : "12px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0, 0.5);
      const nmLabel = this.add.text(-pw / 2 + 34, compact ? 7 : 9, `${salt.wavelengthNm} nm`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "9.5px" : "11px",
        color: salt.hex
      }).setOrigin(0, 0.5);
      cont.add([bg, colorLabel, nmLabel]);
      this.cueLayer.add(cont);
      this.cueVisuals.set(cue.id, cont);
    }
    removeCueVisual(cueId) {
      const vis = this.cueVisuals.get(cueId);
      if (vis) {
        vis.destroy();
        this.cueVisuals.delete(cueId);
      }
    }
    showFeedback(msg, colorHex) {
      this.feedbackText.setText(msg);
      this.feedbackText.setColor(colorHex);
      this.feedbackText.setAlpha(1);
      this.feedbackText.setY(this.layout.trackY - (this.layout.compact ? 42 : 54));
      this.tweens.killTweensOf(this.feedbackText);
      this.tweens.add({
        targets: this.feedbackText,
        y: this.feedbackText.y - 18,
        alpha: 0,
        duration: 1250,
        ease: "Cubic.easeOut"
      });
    }
    showActBanner(title, subtitle) {
      this.actBanner.setText(`${title}
${subtitle}`);
      this.actBanner.setAlpha(1);
      this.tweens.killTweensOf(this.actBanner);
      this.tweens.add({
        targets: this.actBanner,
        alpha: 0,
        delay: 1900,
        duration: 700
      });
    }
    updateHudTexts() {
      const act = FESTIVAL_ACTS[this.actIndex] ?? FESTIVAL_ACTS[FESTIVAL_ACTS.length - 1];
      const roman = ["I", "II", "III"][this.actIndex] ?? "III";
      this.actText.setText(`ACT ${roman} / III`);
      this.progressText.setText(`${this.actCuesResolved} / ${act.cueCount} SHELLS`);
      this.scoreText.setText(`SCORE ${this.score.toLocaleString()}`);
      const mult = this.getMultiplier();
      this.comboText.setText(this.combo >= 2 ? `COMBO ${this.combo} (x${mult})` : `x${mult}`);
      this.comboText.setColor(mult >= 4 ? "#ff80f5" : mult >= 2 ? "#ffd94d" : "#a8c0eb");
      const filled = "\u2605".repeat(Math.max(0, this.lives));
      const empty = "\u2606".repeat(Math.max(0, 5 - this.lives));
      this.hypeText.setText(`HYPE ${filled}${empty}`);
      this.hypeText.setColor(this.lives <= 1 ? "#ff5468" : "#ffd95a");
    }
    checkGameOverOrActAdvance() {
      if (this.ended) return;
      if (this.lives <= 0) {
        this.finishShow(false);
        return;
      }
      const act = FESTIVAL_ACTS[this.actIndex];
      if (act && this.actCuesResolved >= act.cueCount) {
        if (this.actIndex + 1 < FESTIVAL_ACTS.length) {
          this.actIndex++;
          this.actCuesSpawned = 0;
          this.actCuesResolved = 0;
          this.actTransitionTimer = 2.4;
          this.nextSpawnTime = this.simTime + 2.6;
          this.nextWindTime = this.simTime + FESTIVAL_ACTS[this.actIndex].windIntervalSec * 0.75;
          this.lives = Math.min(5, this.lives + 1);
          this.setPyroPose(3, "celebrate", 0.9);
          audio.playSfx(this, "sfx_combo", 0.75);
          this.redrawSaltJars();
          this.showActBanner(
            FESTIVAL_ACTS[this.actIndex].title,
            FESTIVAL_ACTS[this.actIndex].subtitle
          );
        } else {
          this.ended = true;
          this.time.delayedCall(1600, () => this.finishShow(true));
        }
      }
    }
    finishShow(completedShow) {
      this.ended = true;
      audio.setOverloadRate(false);
      const totalAttempted = Math.max(1, this.totalCuesResolved);
      const hits = this.perfectCount + this.greatCount + this.goodCount;
      const accuracy = Math.round(hits / totalAttempted * 100);
      const trophy = computeTrophyTier(this.score, accuracy, completedShow);
      const prevHigh = getCachedSave().highScore;
      const finalHigh = Math.max(prevHigh, this.score);
      void persistSave({
        highScore: finalHigh,
        bestAccuracy: accuracy,
        bestTrophy: trophy
      });
      const summary = {
        score: this.score,
        highScore: finalHigh,
        accuracy,
        maxCombo: this.maxCombo,
        perfectCount: this.perfectCount,
        greatCount: this.greatCount,
        goodCount: this.goodCount,
        missCount: this.missCount,
        totalCues: this.totalCuesResolved,
        actsCompleted: completedShow ? FESTIVAL_ACTS.length : this.actIndex,
        completedShow,
        trophy
      };
      this.scene.start("SummaryScene", summary);
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.pollHardwareGamepad();
      this.stepSimulation(dt);
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevPadButtons[idx];
      if (!this.refOpen && !this.ended) {
        if (justPressed(0)) this.tryLaunchRocket();
        if (justPressed(1) || justPressed(2)) this.tryActivateShield();
        if (justPressed(3)) this.tryActivateOverload();
        if (justPressed(4) || justPressed(14)) {
          const cur = METAL_SALTS.findIndex((s) => s.id === this.packedSalt);
          const next = (cur - 1 + METAL_SALTS.length) % METAL_SALTS.length;
          this.selectSalt(METAL_SALTS[next].id, false);
        }
        if (justPressed(5) || justPressed(15)) {
          const cur = METAL_SALTS.findIndex((s) => s.id === this.packedSalt);
          const next = (cur + 1) % METAL_SALTS.length;
          this.selectSalt(METAL_SALTS[next].id, false);
        }
      }
      this.prevPadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    stepSimulation(dt) {
      if (this.paused || this.refOpen) return;
      this.realTime += dt;
      const timeScale = this.overloadActive ? 0.45 : 1;
      const scaledDt = dt * timeScale;
      this.simTime += scaledDt;
      this.bgTile.tilePositionX += (this.windActive ? 42 : 16) * scaledDt;
      const bobDelta = Math.sin(this.realTime * 2.1) * 3 - Math.sin((this.realTime - dt) * 2.1) * 3;
      this.barge.y += bobDelta;
      this.pyro.y += bobDelta;
      this.mortar.y += bobDelta;
      this.packedGlow.y += bobDelta;
      this.packedLabel.y += bobDelta;
      this.packedGlow.setAlpha(0.55 + Math.sin(this.realTime * 6) * 0.2);
      if (this.poseTimer > 0) {
        this.poseTimer -= dt;
        if (this.poseTimer <= 0) {
          this.pyro.setFrame(0);
          this.currentPose = "idle";
        }
      }
      if (this.shieldActive) {
        this.shieldTimer -= dt;
        if (this.shieldTimer <= 0) {
          this.shieldActive = false;
          this.shieldTimer = 0;
        }
      } else if (this.shieldCooldown > 0) {
        this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
      }
      if (this.overloadActive) {
        this.overloadTimer -= dt;
        if (this.overloadTimer <= 0) {
          this.overloadActive = false;
          this.overloadTimer = 0;
          audio.setOverloadRate(false);
        }
      }
      if (!this.ended) {
        const act2 = FESTIVAL_ACTS[this.actIndex];
        if (!this.windActive && !this.windWarning && this.simTime >= this.nextWindTime) {
          if (Math.random() < act2.windChance) {
            this.windWarning = true;
            this.windTimer = 1.65;
            this.windBanner.setText("HARBOR WIND GUST INCOMING \u2014 DEPLOY SHIELD [Q]!");
            this.windBanner.setVisible(true);
          } else {
            this.nextWindTime = this.simTime + act2.windIntervalSec * 0.7;
          }
        } else if (this.windWarning) {
          this.windTimer -= dt;
          if (this.windTimer <= 0) {
            this.windWarning = false;
            this.windActive = true;
            this.windTimer = 4.6;
            audio.playSfx(this, "sfx_wind", 0.55);
            this.windBanner.setText(
              this.shieldActive ? "WIND GUST DEFLECTED BY ATMOSPHERIC SHIELD!" : "WIND GUST ACTIVE \u2014 ROCKETS WILL DRIFT!"
            );
            this.seedWindStreaks();
          }
        } else if (this.windActive) {
          this.windTimer -= dt;
          this.windBanner.setText(
            this.shieldActive ? "WIND GUST DEFLECTED BY ATMOSPHERIC SHIELD!" : "WIND GUST ACTIVE \u2014 DEPLOY SHIELD [Q]!"
          );
          if (this.windTimer <= 0) {
            this.windActive = false;
            this.windBanner.setVisible(false);
            this.windStreaks = [];
            this.nextWindTime = this.simTime + act2.windIntervalSec;
          }
        }
      }
      if (!this.ended) {
        if (this.actTransitionTimer > 0) {
          this.actTransitionTimer -= dt;
        } else if (this.simTime >= this.nextSpawnTime) {
          this.spawnNextCue();
        }
      }
      const act = FESTIVAL_ACTS[this.actIndex] ?? FESTIVAL_ACTS[0];
      const spanX = this.layout.spawnX - this.layout.targetX;
      for (const cue of this.cues) {
        if (cue.resolved) continue;
        const timeLeft = cue.targetTime - this.simTime;
        const progress = 1 - timeLeft / act.travelTimeSec;
        const x = this.layout.spawnX - progress * spanX;
        const vis = this.cueVisuals.get(cue.id);
        if (vis) {
          vis.setPosition(x, this.layout.trackY);
          const inWindow = Math.abs(timeLeft) <= 0.45;
          vis.setScale(inWindow ? 1.08 + Math.sin(this.realTime * 14) * 0.04 : 1);
        }
        if (timeLeft < -0.68) {
          cue.resolved = true;
          cue.result = "MISSED";
          this.actCuesResolved++;
          this.totalCuesResolved++;
          this.missCount++;
          this.combo = 0;
          this.lives = Math.max(0, this.lives - 1);
          this.removeCueVisual(cue.id);
          audio.playSfx(this, "sfx_miss", 0.5);
          const expected = SALT_MAP[cue.saltId];
          this.showFeedback(`MISSED! ${expected.symbol} = ${expected.colorName}`, "#ff6b7a");
          this.checkGameOverOrActAdvance();
        }
      }
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.age += dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.sprite.setPosition(r.x, r.y);
        r.sprite.setAngle(r.age * 420);
        r.trailTimer -= dt;
        if (r.trailTimer <= 0) {
          r.trailTimer = 0.028;
          const tsp = this.add.image(r.x, r.y, "spark_glow").setTint(r.salt.accentNum).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.24).setDepth(12);
          this.sparks.push({
            sprite: tsp,
            vx: import_phaser3.default.Math.FloatBetween(-18, 18),
            vy: import_phaser3.default.Math.FloatBetween(15, 45),
            gravity: 30,
            drag: 0.94,
            life: 0,
            maxLife: 0.3,
            baseScale: 0.24,
            twinkle: false
          });
        }
        if (r.age >= r.maxAge) {
          r.sprite.destroy();
          this.rockets.splice(i, 1);
          this.detonateRocket(r);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.sprite.destroy();
          this.sparks.splice(i, 1);
          continue;
        }
        s.vy += s.gravity * dt;
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.sprite.x += s.vx * dt;
        s.sprite.y += s.vy * dt;
        const frac = s.life / s.maxLife;
        const twinkleAlpha = s.twinkle ? 0.72 + Math.sin(this.realTime * 28 + i) * 0.28 : 1;
        s.sprite.setAlpha((1 - frac) * twinkleAlpha);
        s.sprite.setScale(s.baseScale * (1 - frac * 0.55));
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.age += dt;
        if (c.age >= c.maxAge) {
          c.container.destroy();
          this.callouts.splice(i, 1);
          continue;
        }
        if (c.age > c.maxAge - 0.55) {
          c.container.setAlpha((c.maxAge - c.age) / 0.55);
        }
      }
      this.drawRhythmTrack();
      this.drawShieldAndWind(dt);
      this.drawOverloadVignette();
      this.redrawActionButtons();
      this.updateHudTexts();
      this.pushStateSnapshot();
    }
    seedWindStreaks() {
      this.windStreaks = [];
      for (let i = 0; i < 16; i++) {
        this.windStreaks.push({
          x: import_phaser3.default.Math.FloatBetween(0, this.layout.w),
          y: import_phaser3.default.Math.FloatBetween(64, this.layout.h - this.layout.workbenchH - 40),
          len: import_phaser3.default.Math.FloatBetween(70, 170),
          speed: import_phaser3.default.Math.FloatBetween(460, 740),
          alpha: import_phaser3.default.Math.FloatBetween(0.28, 0.62)
        });
      }
    }
    drawShieldAndWind(dt) {
      this.shieldGfx.clear();
      if (this.shieldActive) {
        const cx = this.layout.bargeX + 24 * this.layout.bargeScale;
        const cy = this.layout.bargeY - 10;
        const rx = 185 * this.layout.bargeScale;
        const ry = 215 * this.layout.bargeScale;
        const pulse = 0.22 + Math.sin(this.realTime * 6) * 0.06;
        this.shieldGfx.fillStyle(4577791, pulse * 0.65);
        this.shieldGfx.slice(cx, cy, rx, Math.PI, 0, false);
        this.shieldGfx.fillPath();
        this.shieldGfx.lineStyle(3, 9368319, 0.88);
        this.shieldGfx.beginPath();
        this.shieldGfx.arc(cx, cy, rx, Math.PI, 0, false);
        this.shieldGfx.strokePath();
        this.shieldGfx.lineStyle(1.5, 16770181, 0.55);
        this.shieldGfx.beginPath();
        this.shieldGfx.arc(cx, cy, rx * 0.92, Math.PI, 0, false);
        this.shieldGfx.strokePath();
        this.shieldGfx.lineStyle(2, 7137535, 0.3);
        this.shieldGfx.lineBetween(cx - rx * 0.45, cy - ry * 0.7, cx - rx * 0.45, 58);
        this.shieldGfx.lineBetween(cx + rx * 0.55, cy - ry * 0.7, cx + rx * 0.55, 58);
      }
      this.windGfx.clear();
      if (this.windActive) {
        for (const st of this.windStreaks) {
          st.x += st.speed * dt;
          if (st.x - st.len > this.layout.w) {
            st.x = -20;
            st.y = import_phaser3.default.Math.FloatBetween(64, this.layout.h - this.layout.workbenchH - 40);
          }
          this.windGfx.lineStyle(2.2, this.shieldActive ? 10416383 : 14085887, st.alpha);
          this.windGfx.lineBetween(st.x - st.len, st.y, st.x, st.y - 6);
        }
      }
    }
    drawOverloadVignette() {
      this.overloadGfx.clear();
      if (!this.overloadActive) return;
      const { w, h } = this.layout;
      const pulse = 0.14 + Math.sin(this.realTime * 5) * 0.05;
      this.overloadGfx.lineStyle(10, 13925887, pulse + 0.18);
      this.overloadGfx.strokeRect(5, 5, w - 10, h - 10);
      this.overloadGfx.fillStyle(7151554, pulse * 0.55);
      this.overloadGfx.fillRect(0, 0, w, h);
    }
    pushStateSnapshot() {
      const totalAttempted = Math.max(1, this.totalCuesResolved);
      const hits = this.perfectCount + this.greatCount + this.goodCount;
      const accuracy = this.totalCuesResolved === 0 ? 100 : Math.round(hits / totalAttempted * 100);
      syncWindowGameState({
        screen: this.ended ? "gameover" : "playing",
        score: this.score,
        lives: this.lives,
        combo: this.combo,
        multiplier: this.getMultiplier(),
        act: this.actIndex + 1,
        packedSalt: this.packedSalt,
        shieldActive: this.shieldActive,
        shieldCooldown: Math.round(this.shieldCooldown * 10) / 10,
        overloadActive: this.overloadActive,
        overloadCharge: Math.round(this.overloadCharge),
        windActive: this.windActive,
        cuesResolved: this.totalCuesResolved,
        cuesTotal: this.totalCuesPlanned,
        accuracy,
        player: {
          x: Math.round(this.pyro.x),
          y: Math.round(this.pyro.y),
          pose: this.currentPose
        }
      });
    }
  };

  // src/scenes/SummaryScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var SummaryScene = class extends import_phaser4.default.Scene {
    bgTile;
    cardGroup;
    cardBg;
    trophyImg;
    trophyGlow;
    headingText;
    tierText;
    statsText;
    encoreBtn;
    titleBtn;
    summary;
    elapsed = 0;
    _transitioning = false;
    resizeHandler;
    constructor() {
      super("SummaryScene");
    }
    init(data) {
      this._transitioning = false;
      this.elapsed = 0;
      const raw = data && typeof data === "object" ? data : {};
      this.summary = {
        score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
        highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
        accuracy: Number.isFinite(raw.accuracy) ? Number(raw.accuracy) : 0,
        maxCombo: Number.isFinite(raw.maxCombo) ? Number(raw.maxCombo) : 0,
        perfectCount: Number.isFinite(raw.perfectCount) ? Number(raw.perfectCount) : 0,
        greatCount: Number.isFinite(raw.greatCount) ? Number(raw.greatCount) : 0,
        goodCount: Number.isFinite(raw.goodCount) ? Number(raw.goodCount) : 0,
        missCount: Number.isFinite(raw.missCount) ? Number(raw.missCount) : 0,
        totalCues: Number.isFinite(raw.totalCues) ? Number(raw.totalCues) : 36,
        actsCompleted: Number.isFinite(raw.actsCompleted) ? Number(raw.actsCompleted) : 0,
        completedShow: Boolean(raw.completedShow),
        trophy: raw.trophy ?? "PARTICIPANT"
      };
    }
    create() {
      hidePlatformGamepad();
      audio.setOverloadRate(false);
      audio.playSfx(this, "sfx_trophy", 0.72);
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "midnight_harbor");
      this.bgTile.setOrigin(0, 0);
      this.cardGroup = this.add.container(0, 0);
      this.cardBg = this.add.graphics();
      this.trophyGlow = this.add.image(0, 0, "spark_glow").setBlendMode(import_phaser4.default.BlendModes.ADD).setTint(16765530).setAlpha(0.75);
      this.trophyImg = this.add.image(0, 0, "golden_trophy").setOrigin(0.5);
      if (this.summary.trophy === "SILVER") {
        this.trophyImg.setTint(14477567);
        this.trophyGlow.setTint(10209535);
      } else if (this.summary.trophy === "BRONZE") {
        this.trophyImg.setTint(14718558);
        this.trophyGlow.setTint(16749645);
      } else if (this.summary.trophy === "PARTICIPANT") {
        this.trophyImg.setTint(8952251);
        this.trophyGlow.setTint(6715306).setAlpha(0.35);
      }
      const heading = this.summary.completedShow ? "FESTIVAL FINALE COMPLETE!" : "SHOW CONCLUDED";
      this.headingText = this.add.text(0, 0, heading, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "34px",
        fontStyle: "bold",
        color: "#fff4cf",
        stroke: "#101638",
        strokeThickness: 6
      }).setOrigin(0.5);
      const tierLabels = {
        GOLD: "GOLDEN SPARKLER FESTIVAL TROPHY",
        SILVER: "SILVER STARBURST AWARD",
        BRONZE: "BRONZE FLAME TEST MEDAL",
        PARTICIPANT: "APPRENTICE PYROTECHNICIAN"
      };
      const tierColors = {
        GOLD: "#ffd94d",
        SILVER: "#d4e6ff",
        BRONZE: "#ffa66b",
        PARTICIPANT: "#9db5e0"
      };
      this.tierText = this.add.text(0, 0, tierLabels[this.summary.trophy], {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        fontStyle: "bold",
        color: tierColors[this.summary.trophy]
      }).setOrigin(0.5);
      const statsLines = [
        `FINAL SCORE:  ${this.summary.score.toLocaleString()}   |   BEST: ${this.summary.highScore.toLocaleString()}`,
        `ACCURACY:     ${this.summary.accuracy}%   |   MAX COMBO: x${Math.min(5, 1 + Math.floor(this.summary.maxCombo / 3))} (${this.summary.maxCombo} streak)`,
        `PERFECT: ${this.summary.perfectCount}   GREAT: ${this.summary.greatCount}   GOOD: ${this.summary.goodCount}   MISSED: ${this.summary.missCount}`
      ].join("\n");
      this.statsText = this.add.text(0, 0, statsLines, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#dbe8ff",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      this.encoreBtn = this.makeButton("ENCORE SHOW", 16762941, "#120d04", () => this.restartShow());
      this.titleBtn = this.makeButton("TITLE", 2437731, "#e8f0ff", () => this.goTitle());
      this.cardGroup.add([
        this.cardBg,
        this.trophyGlow,
        this.trophyImg,
        this.headingText,
        this.tierText,
        this.statsText,
        this.encoreBtn,
        this.titleBtn
      ]);
      this.input.keyboard?.on("keydown-SPACE", () => this.restartShow());
      this.input.keyboard?.on("keydown-ENTER", () => this.restartShow());
      this.layoutScene();
      this.resizeHandler = () => this.layoutScene();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      syncWindowGameState({
        screen: "gameover",
        score: this.summary.score,
        lives: this.summary.completedShow ? 5 : 0,
        combo: this.summary.maxCombo,
        multiplier: 1,
        act: Math.max(1, this.summary.actsCompleted),
        packedSalt: "Li",
        shieldActive: false,
        shieldCooldown: 0,
        overloadActive: false,
        overloadCharge: 0,
        windActive: false,
        cuesResolved: this.summary.totalCues,
        cuesTotal: this.summary.totalCues,
        accuracy: this.summary.accuracy,
        player: { x: 0, y: 0, pose: "celebrate" }
      });
    }
    makeButton(label, fillColor, textColor, onClick) {
      const w = 186;
      const h = 48;
      const cont = this.add.container(0, 0);
      const bg = this.add.graphics();
      const draw = (bright) => {
        bg.clear();
        bg.fillStyle(fillColor, bright ? 1 : 0.92);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 11);
        bg.lineStyle(2, 16774614, bright ? 1 : 0.6);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 11);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: textColor
      }).setOrigin(0.5);
      cont.add([bg, txt]);
      cont.setSize(w, h);
      cont.setInteractive({ useHandCursor: true });
      cont.on("pointerover", () => {
        draw(true);
        cont.setScale(1.04);
      });
      cont.on("pointerout", () => {
        draw(false);
        cont.setScale(1);
      });
      cont.on("pointerdown", onClick);
      return cont;
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const texScale = Math.max(h / 1024, 0.5);
      this.bgTile.setSize(w, h);
      this.bgTile.setTileScale(texScale, texScale);
      const cardW = Math.min(w - 32, compact ? 580 : 660);
      const cardH = Math.min(h - 24, compact ? 340 : 490);
      this.cardGroup.setPosition(w * 0.5, h * 0.5);
      this.cardBg.clear();
      this.cardBg.fillStyle(725550, 0.92);
      this.cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
      this.cardBg.lineStyle(2.5, 16765530, 0.78);
      this.cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
      const barW = cardW - 44;
      const segW = barW / METAL_SALTS.length;
      METAL_SALTS.forEach((s, i) => {
        this.cardBg.fillStyle(s.colorNum, 0.9);
        this.cardBg.fillRect(-barW / 2 + i * segW, -cardH / 2 + 10, segW - 2, 4);
      });
      const trophyScale = compact ? 0.36 : 0.58;
      const trophyY = -cardH * 0.25;
      this.trophyImg.setPosition(0, trophyY).setScale(trophyScale);
      this.trophyGlow.setPosition(0, trophyY).setScale(compact ? 1.8 : 2.8);
      this.headingText.setFontSize(compact ? "22px" : "32px");
      this.headingText.setPosition(0, trophyY + (compact ? 60 : 92));
      this.tierText.setFontSize(compact ? "15px" : "19px");
      this.tierText.setPosition(0, this.headingText.y + (compact ? 26 : 34));
      this.statsText.setFontSize(compact ? "11px" : "13px");
      this.statsText.setPosition(0, this.tierText.y + (compact ? 48 : 66));
      const btnY = cardH * 0.5 - (compact ? 36 : 44);
      const btnScale = compact ? 0.85 : 1;
      this.encoreBtn.setPosition(-102 * btnScale, btnY).setScale(btnScale);
      this.titleBtn.setPosition(102 * btnScale, btnY).setScale(btnScale);
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.elapsed += dt;
      this.bgTile.tilePositionX += 10 * dt;
      this.trophyGlow.setAlpha(0.55 + Math.sin(this.elapsed * 3.2) * 0.22);
      this.trophyImg.setAngle(Math.sin(this.elapsed * 2.1) * 3.2);
    }
    restartShow() {
      if (this._transitioning) return;
      this._transitioning = true;
      audio.unlockAndStartBgm(this);
      audio.playSfx(this, "sfx_combo", 0.55);
      this.scene.start("GameScene");
    }
    goTitle() {
      if (this._transitioning) return;
      this._transitioning = true;
      this.scene.start("TitleScene");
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser5.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser5.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  function boot() {
    installWindowGameHandle();
    const parent = document.getElementById("game-root") ?? document.body;
    const config = {
      type: import_phaser5.default.AUTO,
      parent,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#060919",
      scale: {
        mode: import_phaser5.default.Scale.RESIZE,
        autoCenter: import_phaser5.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (ev) => {
              ev.preventDefault();
            });
          }
        }
      },
      scene: [BootScene, TitleScene, GameScene, SummaryScene]
    };
    new import_phaser5.default.Game(config);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot).catch(boot);
  } else {
    boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUxONXJHRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3N0YXRlQnJpZGdlLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3VtbWFyeVNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBUaXRsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGl0bGVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHsgU3VtbWFyeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3VtbWFyeVNjZW5lJztcbmltcG9ydCB7IGluc3RhbGxXaW5kb3dHYW1lSGFuZGxlIH0gZnJvbSAnLi9zdGF0ZUJyaWRnZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuOiBzdHJpbmcpID0+IGFueSB9IH0pXG4gICAgPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5mdW5jdGlvbiBib290KCk6IHZvaWQge1xuICBpbnN0YWxsV2luZG93R2FtZUhhbmRsZSgpO1xuXG4gIGNvbnN0IHBhcmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLXJvb3QnKSA/PyBkb2N1bWVudC5ib2R5O1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjA5MTknLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgR2FtZVNjZW5lLCBTdW1tYXJ5U2NlbmVdLFxuICB9O1xuXG4gIG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xufVxuXG5pZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihib290KS5jYXRjaChib290KTtcbn0gZWxzZSB7XG4gIGJvb3QoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGh5ZHJhdGVTYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjY1KTtcbiAgICBjb25zdCBiYXJIID0gMTI7XG4gICAgY29uc3QgYnggPSB3aWR0aCAqIDAuNSAtIGJhclcgKiAwLjU7XG4gICAgY29uc3QgYnkgPSBoZWlnaHQgKiAwLjU0O1xuXG4gICAgY29uc3QgdGl0bGVUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNDQsICdRVUFOVFVNIFNQQVJLIFNZTVBIT05ZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmQ5NjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJnQmFyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZ0Jhci5maWxsU3R5bGUoMHgxNjFkM2EsIDEpO1xuICAgIGJnQmFyLmZpbGxSb3VuZGVkUmVjdChieCwgYnksIGJhclcsIGJhckgsIDYpO1xuICAgIGJnQmFyLmxpbmVTdHlsZSgxLjUsIDB4NGI1YzllLCAwLjgpO1xuICAgIGJnQmFyLnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVywgYmFySCwgNik7XG5cbiAgICBjb25zdCBmaWxsQmFyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGZpbGxCYXIuY2xlYXIoKTtcbiAgICAgIGZpbGxCYXIuZmlsbFN0eWxlKDB4ZmZjOTRkLCAxKTtcbiAgICAgIGZpbGxCYXIuZmlsbFJvdW5kZWRSZWN0KGJ4ICsgMiwgYnkgKyAyLCBNYXRoLm1heCg0LCAoYmFyVyAtIDQpICogdmFsKSwgYmFySCAtIDQsIDQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uY2UoJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgdGl0bGVUeHQuZGVzdHJveSgpO1xuICAgICAgYmdCYXIuZGVzdHJveSgpO1xuICAgICAgZmlsbEJhci5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBWaXN1YWwgcmFzdGVyIGFzc2V0c1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWlkbmlnaHRfaGFyYm9yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9taWRuaWdodF9oYXJib3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYXJnZV9kZWNrJywgJ2Fzc2V0cy9zcHJpdGVzL2JhcmdlX2RlY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb3J0YXJfdHViZScsICdhc3NldHMvc3ByaXRlcy9tb3J0YXJfdHViZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvbGRlbl90cm9waHknLCAnYXNzZXRzL3Nwcml0ZXMvZ29sZGVuX3Ryb3BoeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3B5cm9fc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvcHlyb19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIC8vIEF1ZGlvIGFzc2V0c1xuICAgIHRoaXMubG9hZC5hdWRpbygnZmVzdGl2YWxfYmdtJywgJ2Fzc2V0cy9hdWRpby9mZXN0aXZhbF9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcGFjaycsICdhc3NldHMvYXVkaW8vc2Z4X3BhY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfbGF1bmNoJywgJ2Fzc2V0cy9hdWRpby9zZnhfbGF1bmNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2Jvb20nLCAnYXNzZXRzL2F1ZGlvL3NmeF9ib29tLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X21pc3MnLCAnYXNzZXRzL2F1ZGlvL3NmeF9taXNzLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NvbWJvJywgJ2Fzc2V0cy9hdWRpby9zZnhfY29tYm8ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2luZCcsICdhc3NldHMvYXVkaW8vc2Z4X3dpbmQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc2hpZWxkJywgJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X292ZXJsb2FkJywgJ2Fzc2V0cy9hdWRpby9zZnhfb3ZlcmxvYWQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdHJvcGh5JywgJ2Fzc2V0cy9hdWRpby9zZnhfdHJvcGh5LndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVuc3VyZVBhcnRpY2xlVGV4dHVyZXMoKTtcbiAgICB2b2lkIGh5ZHJhdGVTYXZlKCkudGhlbigoKSA9PiB7XG4gICAgICBhdWRpby5pbml0RnJvbVNhdmUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfZ2xvdycpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3BhcmtfZ2xvdycsIDY0LCA2NCk7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMzIsIDMyLCAyLCAzMiwgMzIsIDMwKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDI1NSwyNTUsMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4yOCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC44NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgyNTUsMjU1LDI1NSwwLjI4KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMjU1LDI1NSwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDY0LCA2NCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3Bhcmtfc3RhcicpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3Bhcmtfc3RhcicsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxNiwgMTYsIDEsIDE2LCAxNiwgMTUpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQsICdyZ2JhKDI1NSwyNTUsMjU1LDAuNzUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMTYsIDE2LCAxNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5maWxsUmVjdCgxNSwgNCwgMiwgMjQpO1xuICAgICAgICBjdHguZmlsbFJlY3QoNCwgMTUsIDI0LCAyKTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBBY3RDb25maWcsIE1ldGFsU2FsdCwgU2FsdElkLCBUcm9waHlUaWVyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNRVRBTF9TQUxUUzogcmVhZG9ubHkgTWV0YWxTYWx0W10gPSBbXG4gIHtcbiAgICBpZDogJ0xpJyxcbiAgICBzeW1ib2w6ICdMaScsXG4gICAgbmFtZTogJ0xpdGhpdW0nLFxuICAgIGNvbG9yTmFtZTogJ0NyaW1zb24nLFxuICAgIHdhdmVsZW5ndGhObTogNjUwLFxuICAgIGhleDogJyNmZjI0NTQnLFxuICAgIGNvbG9yTnVtOiAweGZmMjQ1NCxcbiAgICBhY2NlbnROdW06IDB4ZmY4MDliLFxuICAgIHF1YW50dW1KdW1wOiAnbj0zIC0+IG49MicsXG4gICAgZGVsdGFFdjogJzEuOTEgZVYnLFxuICAgIHNwZWN0cmFsTGluZXM6IFs2NzEsIDYxMCwgNDk3LCA0NjBdLFxuICAgIGtleUJpbmQ6ICcxJyxcbiAgICBhY3RVbmxvY2tlZDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnTmEnLFxuICAgIHN5bWJvbDogJ05hJyxcbiAgICBuYW1lOiAnU29kaXVtJyxcbiAgICBjb2xvck5hbWU6ICdZZWxsb3cnLFxuICAgIHdhdmVsZW5ndGhObTogNTg5LFxuICAgIGhleDogJyNmZmQ5M2InLFxuICAgIGNvbG9yTnVtOiAweGZmZDkzYixcbiAgICBhY2NlbnROdW06IDB4ZmZmMmE2LFxuICAgIHF1YW50dW1KdW1wOiAnM3AgLT4gM3MnLFxuICAgIGRlbHRhRXY6ICcyLjExIGVWJyxcbiAgICBzcGVjdHJhbExpbmVzOiBbNTg5LCA1ODkuNiwgNTY5LCA2MTZdLFxuICAgIGtleUJpbmQ6ICcyJyxcbiAgICBhY3RVbmxvY2tlZDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnSycsXG4gICAgc3ltYm9sOiAnSycsXG4gICAgbmFtZTogJ1BvdGFzc2l1bScsXG4gICAgY29sb3JOYW1lOiAnVmlvbGV0JyxcbiAgICB3YXZlbGVuZ3RoTm06IDQwNSxcbiAgICBoZXg6ICcjYjk2YmZmJyxcbiAgICBjb2xvck51bTogMHhiOTZiZmYsXG4gICAgYWNjZW50TnVtOiAweGUwYmRmZixcbiAgICBxdWFudHVtSnVtcDogJ249NSAtPiBuPTQnLFxuICAgIGRlbHRhRXY6ICczLjA2IGVWJyxcbiAgICBzcGVjdHJhbExpbmVzOiBbNDA0LCA0MDUsIDU4MCwgNjk0XSxcbiAgICBrZXlCaW5kOiAnMycsXG4gICAgYWN0VW5sb2NrZWQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ0NhJyxcbiAgICBzeW1ib2w6ICdDYScsXG4gICAgbmFtZTogJ0NhbGNpdW0nLFxuICAgIGNvbG9yTmFtZTogJ09yYW5nZS1SZWQnLFxuICAgIHdhdmVsZW5ndGhObTogNjIyLFxuICAgIGhleDogJyNmZjZkMjgnLFxuICAgIGNvbG9yTnVtOiAweGZmNmQyOCxcbiAgICBhY2NlbnROdW06IDB4ZmZiMDg1LFxuICAgIHF1YW50dW1KdW1wOiAnbj00IC0+IG49MycsXG4gICAgZGVsdGFFdjogJzEuOTkgZVYnLFxuICAgIHNwZWN0cmFsTGluZXM6IFs2MjIsIDYxNiwgNTU5LCA0MjNdLFxuICAgIGtleUJpbmQ6ICc0JyxcbiAgICBhY3RVbmxvY2tlZDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnQ3UnLFxuICAgIHN5bWJvbDogJ0N1JyxcbiAgICBuYW1lOiAnQ29wcGVyJyxcbiAgICBjb2xvck5hbWU6ICdFbWVyYWxkJyxcbiAgICB3YXZlbGVuZ3RoTm06IDUxNSxcbiAgICBoZXg6ICcjMTRlODljJyxcbiAgICBjb2xvck51bTogMHgxNGU4OWMsXG4gICAgYWNjZW50TnVtOiAweDhjZmZkNSxcbiAgICBxdWFudHVtSnVtcDogJ249NCAtPiBuPTInLFxuICAgIGRlbHRhRXY6ICcyLjQxIGVWJyxcbiAgICBzcGVjdHJhbExpbmVzOiBbNTE1LCA1MTAsIDUyMiwgNTc4XSxcbiAgICBrZXlCaW5kOiAnNScsXG4gICAgYWN0VW5sb2NrZWQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ0JhJyxcbiAgICBzeW1ib2w6ICdCYScsXG4gICAgbmFtZTogJ0Jhcml1bScsXG4gICAgY29sb3JOYW1lOiAnQXBwbGUgR3JlZW4nLFxuICAgIHdhdmVsZW5ndGhObTogNTI1LFxuICAgIGhleDogJyM5MmZmMmEnLFxuICAgIGNvbG9yTnVtOiAweDkyZmYyYSxcbiAgICBhY2NlbnROdW06IDB4Y2ZmZjk0LFxuICAgIHF1YW50dW1KdW1wOiAnbj01IC0+IG49MycsXG4gICAgZGVsdGFFdjogJzIuMzYgZVYnLFxuICAgIHNwZWN0cmFsTGluZXM6IFs1MjQsIDUxMywgNTUzLCA0NTVdLFxuICAgIGtleUJpbmQ6ICc2JyxcbiAgICBhY3RVbmxvY2tlZDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnU3InLFxuICAgIHN5bWJvbDogJ1NyJyxcbiAgICBuYW1lOiAnU3Ryb250aXVtJyxcbiAgICBjb2xvck5hbWU6ICdEZWVwIFJlZCcsXG4gICAgd2F2ZWxlbmd0aE5tOiA2NzEsXG4gICAgaGV4OiAnI2U2MDAyZScsXG4gICAgY29sb3JOdW06IDB4ZTYwMDJlLFxuICAgIGFjY2VudE51bTogMHhmZjVjN2EsXG4gICAgcXVhbnR1bUp1bXA6ICduPTQgLT4gbj0yJyxcbiAgICBkZWx0YUV2OiAnMS44NSBlVicsXG4gICAgc3BlY3RyYWxMaW5lczogWzY3MSwgNjQxLCA2MDYsIDQ2MV0sXG4gICAga2V5QmluZDogJzcnLFxuICAgIGFjdFVubG9ja2VkOiAzLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNBTFRfTUFQOiBSZWNvcmQ8U2FsdElkLCBNZXRhbFNhbHQ+ID0gTUVUQUxfU0FMVFMucmVkdWNlKFxuICAoYWNjLCBzYWx0KSA9PiB7XG4gICAgYWNjW3NhbHQuaWRdID0gc2FsdDtcbiAgICByZXR1cm4gYWNjO1xuICB9LFxuICB7fSBhcyBSZWNvcmQ8U2FsdElkLCBNZXRhbFNhbHQ+XG4pO1xuXG5leHBvcnQgY29uc3QgRkVTVElWQUxfQUNUUzogcmVhZG9ubHkgQWN0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBhY3ROdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdBQ1QgSTogT1BFTklORyBPVkVSVFVSRScsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXIgTGksIE5hLCBLICYgQ3UgRmxhbWUgRW1pc3Npb25zJyxcbiAgICBzYWx0czogWydMaScsICdOYScsICdLJywgJ0N1J10sXG4gICAgY3VlQ291bnQ6IDEwLFxuICAgIGJhc2VJbnRlcnZhbFNlYzogMy4xLFxuICAgIHRyYXZlbFRpbWVTZWM6IDUuMixcbiAgICB3aW5kQ2hhbmNlOiAwLjM1LFxuICAgIHdpbmRJbnRlcnZhbFNlYzogMTMuMCxcbiAgICBkb3VibGVTaGVsbENoYW5jZTogMC4wLFxuICB9LFxuICB7XG4gICAgYWN0TnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnQUNUIElJOiBDSFJPTUFUSUMgQ1JFU0NFTkRPJyxcbiAgICBzdWJ0aXRsZTogJ0ludHJvZHVjaW5nIENhbGNpdW0gJiBCYXJpdW0gKyBIYXJib3IgR3VzdHMnLFxuICAgIHNhbHRzOiBbJ0xpJywgJ05hJywgJ0snLCAnQ2EnLCAnQ3UnLCAnQmEnXSxcbiAgICBjdWVDb3VudDogMTIsXG4gICAgYmFzZUludGVydmFsU2VjOiAyLjY1LFxuICAgIHRyYXZlbFRpbWVTZWM6IDQuNixcbiAgICB3aW5kQ2hhbmNlOiAwLjU1LFxuICAgIHdpbmRJbnRlcnZhbFNlYzogMTAuNSxcbiAgICBkb3VibGVTaGVsbENoYW5jZTogMC4yNSxcbiAgfSxcbiAge1xuICAgIGFjdE51bWJlcjogMyxcbiAgICB0aXRsZTogJ0FDVCBJSUk6IFFVQU5UVU0gR1JBTkQgRklOQUxFJyxcbiAgICBzdWJ0aXRsZTogJ0FsbCA3IE1ldGFsIFNhbHRzIFx1MjAyMiBIaWdoIFRlbXBvIEZpbmFsZSEnLFxuICAgIHNhbHRzOiBbJ0xpJywgJ05hJywgJ0snLCAnQ2EnLCAnQ3UnLCAnQmEnLCAnU3InXSxcbiAgICBjdWVDb3VudDogMTQsXG4gICAgYmFzZUludGVydmFsU2VjOiAyLjI1LFxuICAgIHRyYXZlbFRpbWVTZWM6IDQuMSxcbiAgICB3aW5kQ2hhbmNlOiAwLjcyLFxuICAgIHdpbmRJbnRlcnZhbFNlYzogOC41LFxuICAgIGRvdWJsZVNoZWxsQ2hhbmNlOiAwLjM1LFxuICB9LFxuXTtcblxuLyoqXG4gKiBDb252ZXJ0cyBhIHZpc2libGUgbGlnaHQgd2F2ZWxlbmd0aCAoMzgwbm0gLSA3MjBubSkgaW50byBhbiBSR0IgaGV4IG51bWJlclxuICogZm9yIHJlbmRlcmluZyBhdXRoZW50aWMgc3BlY3RyYWwgYmFyY29kZSBsaW5lcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHdhdmVsZW5ndGhUb0NvbG9yTnVtKG5tOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgciA9IDA7XG4gIGxldCBnID0gMDtcbiAgbGV0IGIgPSAwO1xuXG4gIGlmIChubSA+PSAzODAgJiYgbm0gPCA0NDApIHtcbiAgICByID0gLShubSAtIDQ0MCkgLyAoNDQwIC0gMzgwKTtcbiAgICBnID0gMDtcbiAgICBiID0gMTtcbiAgfSBlbHNlIGlmIChubSA+PSA0NDAgJiYgbm0gPCA0OTApIHtcbiAgICByID0gMDtcbiAgICBnID0gKG5tIC0gNDQwKSAvICg0OTAgLSA0NDApO1xuICAgIGIgPSAxO1xuICB9IGVsc2UgaWYgKG5tID49IDQ5MCAmJiBubSA8IDUxMCkge1xuICAgIHIgPSAwO1xuICAgIGcgPSAxO1xuICAgIGIgPSAtKG5tIC0gNTEwKSAvICg1MTAgLSA0OTApO1xuICB9IGVsc2UgaWYgKG5tID49IDUxMCAmJiBubSA8IDU4MCkge1xuICAgIHIgPSAobm0gLSA1MTApIC8gKDU4MCAtIDUxMCk7XG4gICAgZyA9IDE7XG4gICAgYiA9IDA7XG4gIH0gZWxzZSBpZiAobm0gPj0gNTgwICYmIG5tIDwgNjQ1KSB7XG4gICAgciA9IDE7XG4gICAgZyA9IC0obm0gLSA2NDUpIC8gKDY0NSAtIDU4MCk7XG4gICAgYiA9IDA7XG4gIH0gZWxzZSBpZiAobm0gPj0gNjQ1ICYmIG5tIDw9IDc0MCkge1xuICAgIHIgPSAxO1xuICAgIGcgPSAwO1xuICAgIGIgPSAwO1xuICB9XG5cbiAgY29uc3QgcmkgPSBNYXRoLnJvdW5kKE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHIpKSAqIDI1NSk7XG4gIGNvbnN0IGdpID0gTWF0aC5yb3VuZChNYXRoLm1pbigxLCBNYXRoLm1heCgwLCBnKSkgKiAyNTUpO1xuICBjb25zdCBiaSA9IE1hdGgucm91bmQoTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgYikpICogMjU1KTtcbiAgcmV0dXJuIChyaSA8PCAxNikgfCAoZ2kgPDwgOCkgfCBiaTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUcm9waHlUaWVyKHNjb3JlOiBudW1iZXIsIGFjY3VyYWN5OiBudW1iZXIsIGNvbXBsZXRlZFNob3c6IGJvb2xlYW4pOiBUcm9waHlUaWVyIHtcbiAgaWYgKGNvbXBsZXRlZFNob3cgJiYgKHNjb3JlID49IDk1MDAgfHwgYWNjdXJhY3kgPj0gODgpKSB7XG4gICAgcmV0dXJuICdHT0xEJztcbiAgfVxuICBpZiAoc2NvcmUgPj0gNTIwMCB8fCBhY2N1cmFjeSA+PSA3Mikge1xuICAgIHJldHVybiAnU0lMVkVSJztcbiAgfVxuICBpZiAoc2NvcmUgPj0gMjIwMCB8fCBhY2N1cmFjeSA+PSA1MCkge1xuICAgIHJldHVybiAnQlJPTlpFJztcbiAgfVxuICByZXR1cm4gJ1BBUlRJQ0lQQU5UJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyb3BoeVJhbmtWYWx1ZSh0aWVyOiBUcm9waHlUaWVyKTogbnVtYmVyIHtcbiAgc3dpdGNoICh0aWVyKSB7XG4gICAgY2FzZSAnR09MRCc6XG4gICAgICByZXR1cm4gMztcbiAgICBjYXNlICdTSUxWRVInOlxuICAgICAgcmV0dXJuIDI7XG4gICAgY2FzZSAnQlJPTlpFJzpcbiAgICAgIHJldHVybiAxO1xuICAgIGRlZmF1bHQ6XG4gICAgICByZXR1cm4gMDtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhLCBUcm9waHlUaWVyIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyB0cm9waHlSYW5rVmFsdWUgfSBmcm9tICcuL2NoZW1pc3RyeSc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3Fzc19saWZldGltZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdEFjY3VyYWN5OiAwLFxuICBiZXN0VHJvcGh5OiAnUEFSVElDSVBBTlQnLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5sZXQgY2FjaGVkU2F2ZTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgdmFsaWRUcm9waGllczogVHJvcGh5VGllcltdID0gWydHT0xEJywgJ1NJTFZFUicsICdCUk9OWkUnLCAnUEFSVElDSVBBTlQnXTtcbiAgY29uc3QgdHJvcGh5ID0gdmFsaWRUcm9waGllcy5pbmNsdWRlcyhvYmouYmVzdFRyb3BoeSBhcyBUcm9waHlUaWVyKVxuICAgID8gKG9iai5iZXN0VHJvcGh5IGFzIFRyb3BoeVRpZXIpXG4gICAgOiBERUZBVUxUX1NBVkUuYmVzdFRyb3BoeTtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmhpZ2hTY29yZSkpIDogMCxcbiAgICBiZXN0QWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdEFjY3VyYWN5KVxuICAgICAgPyBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdEFjY3VyYWN5KSkpXG4gICAgICA6IDAsXG4gICAgYmVzdFRyb3BoeTogdHJvcGh5LFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDYWNoZWRTYXZlKCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA4MDApKSxcbiAgICAgIF0pO1xuICAgICAgY2FjaGVkU2F2ZSA9IHNhbml0aXplU2F2ZShyYXcpO1xuICAgICAgcmV0dXJuIGNhY2hlZFNhdmU7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhd1N0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhd1N0cikge1xuICAgICAgY2FjaGVkU2F2ZSA9IHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKTtcbiAgICBpZiAobWVtKSBjYWNoZWRTYXZlID0gc2FuaXRpemVTYXZlKG1lbSk7XG4gIH1cbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZSh1cGRhdGU6IFBhcnRpYWw8U2F2ZURhdGE+KTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBuZXh0OiBTYXZlRGF0YSA9IHtcbiAgICAuLi5jYWNoZWRTYXZlLFxuICAgIC4uLnVwZGF0ZSxcbiAgICBoaWdoU2NvcmU6IE1hdGgubWF4KGNhY2hlZFNhdmUuaGlnaFNjb3JlLCB1cGRhdGUuaGlnaFNjb3JlID8/IDApLFxuICAgIGJlc3RBY2N1cmFjeTogTWF0aC5tYXgoY2FjaGVkU2F2ZS5iZXN0QWNjdXJhY3ksIHVwZGF0ZS5iZXN0QWNjdXJhY3kgPz8gMCksXG4gICAgYmVzdFRyb3BoeTpcbiAgICAgIHVwZGF0ZS5iZXN0VHJvcGh5ICYmIHRyb3BoeVJhbmtWYWx1ZSh1cGRhdGUuYmVzdFRyb3BoeSkgPiB0cm9waHlSYW5rVmFsdWUoY2FjaGVkU2F2ZS5iZXN0VHJvcGh5KVxuICAgICAgICA/IHVwZGF0ZS5iZXN0VHJvcGh5XG4gICAgICAgIDogY2FjaGVkU2F2ZS5iZXN0VHJvcGh5LFxuICB9O1xuICBjYWNoZWRTYXZlID0gbmV4dDtcblxuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBuZXh0KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkobmV4dCkpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIG5leHQpO1xuICB9XG4gIHJldHVybiBuZXh0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGlkZVBsYXRmb3JtR2FtZXBhZCgpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZD8uaGlkZT8uKCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vLW9wIG91dHNpZGUgcGxhdGZvcm1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9wYWNrJ1xuICB8ICdzZnhfbGF1bmNoJ1xuICB8ICdzZnhfYm9vbSdcbiAgfCAnc2Z4X21pc3MnXG4gIHwgJ3NmeF9jb21ibydcbiAgfCAnc2Z4X3dpbmQnXG4gIHwgJ3NmeF9zaGllbGQnXG4gIHwgJ3NmeF9vdmVybG9hZCdcbiAgfCAnc2Z4X3Ryb3BoeSc7XG5cbmNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpbml0RnJvbVNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IGdldENhY2hlZFNhdmUoKS5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBjb25zdCBzb3VuZE1nciA9IHNjZW5lLnNvdW5kO1xuICAgIGlmICghc291bmRNZ3IpIHJldHVybjtcblxuICAgIHRyeSB7XG4gICAgICBpZiAoJ2NvbnRleHQnIGluIHNvdW5kTWdyICYmIChzb3VuZE1nciBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXIpLmNvbnRleHQ/LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAoc291bmRNZ3IgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyKS5jb250ZXh0LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBjb250ZXh0IHJlc3VtZSBlcnJvcnNcbiAgICB9XG5cbiAgICBzb3VuZE1nci5tdXRlID0gdGhpcy5tdXRlZDtcblxuICAgIGlmICh0aGlzLmJnbSAmJiB0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdmZXN0aXZhbF9iZ20nKSkge1xuICAgICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBpZ25vcmVcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5iZ20gPSBzb3VuZE1nci5hZGQoJ2Zlc3RpdmFsX2JnbScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjM2LFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE92ZXJsb2FkUmF0ZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdtKSByZXR1cm47XG4gICAgaWYgKCdzZXRSYXRlJyBpbiB0aGlzLmJnbSAmJiB0eXBlb2YgKHRoaXMuYmdtIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kKS5zZXRSYXRlID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAodGhpcy5iZ20gYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmQpLnNldFJhdGUoYWN0aXZlID8gMC43OCA6IDEuMCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNjUsIGRldHVuZSA9IDApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICghc2NlbmUuc291bmQgfHwgIXNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgZGV0dW5lIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGVycm9ycyB3aGVuIGNvbnRleHQgaXMgbG9ja2VkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoc2NlbmU6IFBoYXNlci5TY2VuZSk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAoc2NlbmUuc291bmQpIHtcbiAgICAgIHNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIH1cbiAgICB2b2lkIHBlcnNpc3RTYXZlKHsgbXV0ZWQ6IHRoaXMubXV0ZWQgfSk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTUVUQUxfU0FMVFMgfSBmcm9tICcuLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSwgaGlkZVBsYXRmb3JtR2FtZXBhZCB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHN5bmNXaW5kb3dHYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZUJyaWRnZSc7XG5cbmludGVyZmFjZSBBbWJpZW50U3Bhcmsge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiYXJnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBweXJvITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBtb3J0YXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGl0bGVHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhcnRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0YXJ0QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhcnRCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YnRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BlY3RydW1CYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBhbWJpZW50U3BhcmtzOiBBbWJpZW50U3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIG5leHRBbWJpZW50QnVyc3QgPSAwLjY7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgX3N0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1RpdGxlU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuX3N0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5hbWJpZW50U3BhcmtzID0gW107XG4gICAgdGhpcy5uZXh0QW1iaWVudEJ1cnN0ID0gMC41O1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGhpZGVQbGF0Zm9ybUdhbWVwYWQoKTtcblxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgJ21pZG5pZ2h0X2hhcmJvcicpO1xuICAgIHRoaXMuYmdUaWxlLnNldE9yaWdpbigwLCAwKTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIGdyYWRpZW50IHZlaWwgYmVoaW5kIHRpdGxlIHRleHQgb25seSAoa2VlcHMgc2t5IHZpdmlkKVxuICAgIHRoaXMuYmFyZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFyZ2VfZGVjaycpLnNldE9yaWdpbigwLjUsIDAuODUpO1xuICAgIHRoaXMubW9ydGFyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21vcnRhcl90dWJlJykuc2V0T3JpZ2luKDAuNSwgMC45KTtcbiAgICB0aGlzLnB5cm8gPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3B5cm9fc2hlZXQnLCAwKS5zZXRPcmlnaW4oMC41LCAwLjk2KTtcblxuICAgIHRoaXMudGl0bGVHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMuc3BlY3RydW1CYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdRVUFOVFVNIFNQQVJLIFNZTVBIT05ZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDhweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZDYnLFxuICAgICAgICBzdHJva2U6ICcjMTIxODNiJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA4LFxuICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogNCwgY29sb3I6ICcjMDUwODE3JywgYmx1cjogMTIsIGZpbGw6IHRydWUsIHN0cm9rZTogdHJ1ZSB9LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BhY2sgTWV0YWwgU2FsdHMgIFx1MjAyMiAgTGF1bmNoIG9uIHRoZSBCZWF0ICBcdTIwMjIgIE1hc3RlciBBdG9taWMgRW1pc3Npb24gU3BlY3RyYScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjYjhkNGZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGQyNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgY29uc3QgYmFkZ2VTdHIgPVxuICAgICAgc2F2ZS5oaWdoU2NvcmUgPiAwXG4gICAgICAgID8gYEJFU1QgU0hPVzogJHtzYXZlLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfSBQVFMgIFx1MjAyMiAgJHtzYXZlLmJlc3RBY2N1cmFjeX0lIEFDQ1VSQUNZYFxuICAgICAgICA6ICdGTEFNRSBURVNUIENIRU1JU1RSWSAgXHUyMDIyICAzIEZFU1RJVkFMIEFDVFMgIFx1MjAyMiAgR09MREVOIFNQQVJLTEVSIFRST1BIWSc7XG5cbiAgICB0aGlzLmJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBiYWRnZVN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmQ5NjYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGUxNjM2Y2MnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDE0LCB5OiA2IH0sXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IFNob3cgYnV0dG9uXG4gICAgdGhpcy5zdGFydEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd1N0YXJ0QnRuKGZhbHNlKTtcbiAgICB0aGlzLnN0YXJ0QnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVJUIFNIT1cnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzEzMGUwNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkKFt0aGlzLnN0YXJ0QnRuQmcsIHRoaXMuc3RhcnRCdG5MYWJlbF0pO1xuICAgIHRoaXMuc3RhcnRCdG4uc2V0U2l6ZSgyNDAsIDU4KTtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmF3U3RhcnRCdG4odHJ1ZSk7XG4gICAgICB0aGlzLnN0YXJ0QnRuLnNldFNjYWxlKDEuMDQpO1xuICAgIH0pO1xuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdTdGFydEJ0bihmYWxzZSk7XG4gICAgICB0aGlzLnN0YXJ0QnRuLnNldFNjYWxlKDEuMCk7XG4gICAgfSk7XG4gICAgdGhpcy5zdGFydEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgY29uc3QgaGludFN0ciA9IGlzVG91Y2hcbiAgICAgID8gJ1RhcCBTYWx0IEphcnMgdG8gUGFjayAgXHUyMDIyICBUYXAgTEFVTkNIIG9uIHRoZSBCZWF0ICBcdTIwMjIgIERlcGxveSBTaGllbGQgdnMgV2luZCdcbiAgICAgIDogJ0tleXMgMS03IFBhY2sgU2FsdHMgIFx1MjAyMiAgU1BBQ0UgTGF1bmNoZXMgIFx1MjAyMiAgUSBTaGllbGQgIFx1MjAyMiAgRSBTcGVjdHJhIE92ZXJsb2FkJztcblxuICAgIHRoaXMuaGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgaGludFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2M0ZGNmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTBmMjhjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTQsIHk6IDUgfSxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVHcm91cC5hZGQoW1xuICAgICAgdGhpcy5zcGVjdHJ1bUJhcixcbiAgICAgIHRoaXMudGl0bGVUZXh0LFxuICAgICAgdGhpcy5zdWJ0aXRsZVRleHQsXG4gICAgICB0aGlzLmJhZGdlVGV4dCxcbiAgICAgIHRoaXMuc3RhcnRCdG4sXG4gICAgICB0aGlzLmhpbnRUZXh0LFxuICAgIF0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYW1iaWVudFNwYXJrcyA9IFtdO1xuICAgIH0pO1xuXG4gICAgc3luY1dpbmRvd0dhbWVTdGF0ZSh7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiA1LFxuICAgICAgY29tYm86IDAsXG4gICAgICBtdWx0aXBsaWVyOiAxLFxuICAgICAgYWN0OiAxLFxuICAgICAgcGFja2VkU2FsdDogJ0xpJyxcbiAgICAgIHNoaWVsZEFjdGl2ZTogZmFsc2UsXG4gICAgICBzaGllbGRDb29sZG93bjogMCxcbiAgICAgIG92ZXJsb2FkQWN0aXZlOiBmYWxzZSxcbiAgICAgIG92ZXJsb2FkQ2hhcmdlOiAwLFxuICAgICAgd2luZEFjdGl2ZTogZmFsc2UsXG4gICAgICBjdWVzUmVzb2x2ZWQ6IDAsXG4gICAgICBjdWVzVG90YWw6IDM2LFxuICAgICAgYWNjdXJhY3k6IDEwMCxcbiAgICAgIHBsYXllcjogeyB4OiB0aGlzLnB5cm8ueCwgeTogdGhpcy5weXJvLnksIHBvc2U6ICdpZGxlJyB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcnRCdG4oaG92ZXJlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSAyNDA7XG4gICAgY29uc3QgaCA9IDU4O1xuICAgIHRoaXMuc3RhcnRCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsU3R5bGUoaG92ZXJlZCA/IDB4ZmZlNDg1IDogMHhmZmM4M2QsIDEpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcubGluZVN0eWxlKDMsIDB4ZmZmOGRjLCAwLjk1KTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA3MjA7XG5cbiAgICAvLyBDb3ZlciBmdWxsIHZpZXdwb3J0IHByZXNlcnZpbmcgYXNwZWN0IHJhdGlvIG9uIFRpbGVTcHJpdGVcbiAgICBjb25zdCB0ZXhTY2FsZSA9IE1hdGgubWF4KGggLyAxMDI0LCAwLjUpO1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKHRleFNjYWxlLCB0ZXhTY2FsZSk7XG5cbiAgICAvLyBQb3NpdGlvbiBiYXJnZSwgcHlybywgYW5kIG1vcnRhciBhbG9uZyBsb3dlciB3YXRlciBob3Jpem9uXG4gICAgY29uc3QgYmFyZ2VTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHcgLyAxMDUwLCAwLjU1LCAxLjE1KSAqIChjb21wYWN0ID8gMC44MiA6IDEuMCk7XG4gICAgY29uc3QgYmFyZ2VZID0gaCAqIChjb21wYWN0ID8gMC45MSA6IDAuODkpO1xuICAgIGNvbnN0IGJhcmdlWCA9IHcgKiAwLjI0O1xuXG4gICAgdGhpcy5iYXJnZS5zZXRQb3NpdGlvbihiYXJnZVgsIGJhcmdlWSkuc2V0U2NhbGUoYmFyZ2VTY2FsZSk7XG4gICAgdGhpcy5weXJvLnNldFBvc2l0aW9uKGJhcmdlWCAtIDQyICogYmFyZ2VTY2FsZSwgYmFyZ2VZIC0gNTggKiBiYXJnZVNjYWxlKS5zZXRTY2FsZSgwLjM1ICogYmFyZ2VTY2FsZSk7XG4gICAgdGhpcy5tb3J0YXIuc2V0UG9zaXRpb24oYmFyZ2VYICsgOTIgKiBiYXJnZVNjYWxlLCBiYXJnZVkgLSA1NCAqIGJhcmdlU2NhbGUpLnNldFNjYWxlKDAuMzggKiBiYXJnZVNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIHRpdGxlIHN0YWNrIGNsZWFubHkgaW4gdXBwZXItY2VudGVyIHNreVxuICAgIHRoaXMudGl0bGVHcm91cC5zZXRQb3NpdGlvbih3ICogMC41LCAwKTtcblxuICAgIGNvbnN0IHRpdGxlU2l6ZSA9IGNvbXBhY3QgPyBNYXRoLm1heCgyNiwgTWF0aC5yb3VuZCh3ICogMC4wNDUpKSA6IE1hdGgubWluKDUyLCBNYXRoLnJvdW5kKHcgKiAwLjA0NCkpO1xuICAgIHRoaXMudGl0bGVUZXh0LnNldEZvbnRTaXplKGAke3RpdGxlU2l6ZX1weGApO1xuICAgIHRoaXMudGl0bGVUZXh0LnNldFBvc2l0aW9uKDAsIGggKiAoY29tcGFjdCA/IDAuMiA6IDAuMjIpKTtcblxuICAgIC8vIFJhaW5ib3cgc3BlY3RyYWwgYWNjZW50IGxpbmUgdW5kZXIgdGl0bGVcbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4odyAqIDAuNiwgNDgwKTtcbiAgICBjb25zdCBiYXJZID0gdGhpcy50aXRsZVRleHQueSArIHRpdGxlU2l6ZSAqIDAuNjU7XG4gICAgdGhpcy5zcGVjdHJ1bUJhci5jbGVhcigpO1xuICAgIGNvbnN0IHNlZ1cgPSBiYXJXIC8gTUVUQUxfU0FMVFMubGVuZ3RoO1xuICAgIE1FVEFMX1NBTFRTLmZvckVhY2goKHNhbHQsIGkpID0+IHtcbiAgICAgIHRoaXMuc3BlY3RydW1CYXIuZmlsbFN0eWxlKHNhbHQuY29sb3JOdW0sIDAuOTIpO1xuICAgICAgdGhpcy5zcGVjdHJ1bUJhci5maWxsUm91bmRlZFJlY3QoLWJhclcgLyAyICsgaSAqIHNlZ1cgKyAyLCBiYXJZLCBzZWdXIC0gNCwgNSwgMik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE4cHgnKTtcbiAgICB0aGlzLnN1YnRpdGxlVGV4dC5zZXRXb3JkV3JhcFdpZHRoKHcgKiAwLjg2KTtcbiAgICB0aGlzLnN1YnRpdGxlVGV4dC5zZXRQb3NpdGlvbigwLCBiYXJZICsgKGNvbXBhY3QgPyAyMiA6IDI4KSk7XG5cbiAgICB0aGlzLmJhZGdlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmJhZGdlVGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLnN1YnRpdGxlVGV4dC55ICsgKGNvbXBhY3QgPyAyOCA6IDM4KSk7XG5cbiAgICB0aGlzLnN0YXJ0QnRuLnNldFBvc2l0aW9uKDAsIGggKiAoY29tcGFjdCA/IDAuNjYgOiAwLjYpKTtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg4IDogMS4wKTtcblxuICAgIHRoaXMuaGludFRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgdGhpcy5oaW50VGV4dC5zZXRXb3JkV3JhcFdpZHRoKHcgKiAwLjg4KTtcbiAgICB0aGlzLmhpbnRUZXh0LnNldFBvc2l0aW9uKDAsIHRoaXMuc3RhcnRCdG4ueSArIChjb21wYWN0ID8gNDggOiA1OCkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc2lkZS1zY3JvbGxpbmcgbWlkbmlnaHQgc2t5ICYgYm9iYmluZyBiYXJnZVxuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gMTQgKiBkdDtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjkpICogMy41O1xuICAgIHRoaXMuYmFyZ2UueSArPSAoYm9iIC0gTWF0aC5zaW4oKHRoaXMuZWxhcHNlZCAtIGR0KSAqIDEuOSkgKiAzLjUpO1xuICAgIHRoaXMucHlyby55ICs9IChib2IgLSBNYXRoLnNpbigodGhpcy5lbGFwc2VkIC0gZHQpICogMS45KSAqIDMuNSk7XG4gICAgdGhpcy5tb3J0YXIueSArPSAoYm9iIC0gTWF0aC5zaW4oKHRoaXMuZWxhcHNlZCAtIGR0KSAqIDEuOSkgKiAzLjUpO1xuXG4gICAgLy8gT2NjYXNpb25hbCBhbWJpZW50IGZpcmV3b3JrcyBpbiBiYWNrZ3JvdW5kIHNreVxuICAgIHRoaXMubmV4dEFtYmllbnRCdXJzdCAtPSBkdDtcbiAgICBpZiAodGhpcy5uZXh0QW1iaWVudEJ1cnN0IDw9IDApIHtcbiAgICAgIHRoaXMubmV4dEFtYmllbnRCdXJzdCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDIuNSk7XG4gICAgICB0aGlzLnNwYXduQW1iaWVudEZpcmV3b3JrKCk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYW1iaWVudFNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuYW1iaWVudFNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5hbWJpZW50U3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnZ5ICs9IDg4ICogZHQ7XG4gICAgICBzLnZ4ICo9IDAuOTg1O1xuICAgICAgcy52eSAqPSAwLjk4NTtcbiAgICAgIHMuc3ByaXRlLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy5zcHJpdGUueSArPSBzLnZ5ICogZHQ7XG4gICAgICBjb25zdCB0ID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgcy5zcHJpdGUuc2V0QWxwaGEoKDEgLSB0KSAqIDAuODUpO1xuICAgICAgcy5zcHJpdGUuc2V0U2NhbGUoKDEgLSB0ICogMC41KSAqIDAuMzQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BbWJpZW50RmlyZXdvcmsoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGN4ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKHcgKiAwLjE0LCB3ICogMC44Nik7XG4gICAgY29uc3QgY3kgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oaCAqIDAuMTIsIGggKiAwLjQ1KTtcbiAgICBjb25zdCBzYWx0ID0gTUVUQUxfU0FMVFNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogTUVUQUxfU0FMVFMubGVuZ3RoKV07XG4gICAgY29uc3QgY291bnQgPSAyMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjEsIDAuMSk7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig1NSwgMTM1KTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGN4LCBjeSwgJ3NwYXJrX2dsb3cnKVxuICAgICAgICAuc2V0VGludChzYWx0LmNvbG9yTnVtKVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldFNjYWxlKDAuMzIpXG4gICAgICAgIC5zZXREZXB0aCgxKTtcbiAgICAgIHRoaXMuYW1iaWVudFNwYXJrcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAxOCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuOSwgMS40NSksXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy50aXRsZUdyb3VwLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmJhcmdlLnNldERlcHRoKDQpO1xuICAgIHRoaXMubW9ydGFyLnNldERlcHRoKDUpO1xuICAgIHRoaXMucHlyby5zZXREZXB0aCg2KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLl9zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuX3N0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBhdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfY29tYm8nLCAwLjYpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxubGV0IGN1cnJlbnRTbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QgPSB7XG4gIHNjcmVlbjogJ3RpdGxlJyxcbiAgc2NvcmU6IDAsXG4gIGxpdmVzOiA1LFxuICBjb21ibzogMCxcbiAgbXVsdGlwbGllcjogMSxcbiAgYWN0OiAxLFxuICBwYWNrZWRTYWx0OiAnTGknLFxuICBzaGllbGRBY3RpdmU6IGZhbHNlLFxuICBzaGllbGRDb29sZG93bjogMCxcbiAgb3ZlcmxvYWRBY3RpdmU6IGZhbHNlLFxuICBvdmVybG9hZENoYXJnZTogMCxcbiAgd2luZEFjdGl2ZTogZmFsc2UsXG4gIGN1ZXNSZXNvbHZlZDogMCxcbiAgY3Vlc1RvdGFsOiAzNixcbiAgYWNjdXJhY3k6IDEwMCxcbiAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHBvc2U6ICdpZGxlJyB9LFxufTtcblxubGV0IHNpbUNhbGxiYWNrOiAoKHNlY29uZHM6IG51bWJlcikgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbmxldCBwYXVzZUNhbGxiYWNrOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbmxldCByZXN1bWVDYWxsYmFjazogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzeW5jV2luZG93R2FtZVN0YXRlKG5leHQ6IFBhcnRpYWw8R2FtZVN0YXRlU25hcHNob3Q+KTogdm9pZCB7XG4gIGN1cnJlbnRTbmFwc2hvdCA9IHtcbiAgICAuLi5jdXJyZW50U25hcHNob3QsXG4gICAgLi4ubmV4dCxcbiAgfTtcbiAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSBjdXJyZW50U25hcHNob3Q7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyU2ltSG9va3MoaG9va3M6IHtcbiAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB2b2lkO1xuICBwYXVzZTogKCkgPT4gdm9pZDtcbiAgcmVzdW1lOiAoKSA9PiB2b2lkO1xufSk6IHZvaWQge1xuICBzaW1DYWxsYmFjayA9IGhvb2tzLnNpbTtcbiAgcGF1c2VDYWxsYmFjayA9IGhvb2tzLnBhdXNlO1xuICByZXN1bWVDYWxsYmFjayA9IGhvb2tzLnJlc3VtZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGluc3RhbGxXaW5kb3dHYW1lSGFuZGxlKCk6IHZvaWQge1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogY3VycmVudFNuYXBzaG90LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGlmIChzaW1DYWxsYmFjaykge1xuICAgICAgICBzaW1DYWxsYmFjayhzZWNvbmRzKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgaWYgKHBhdXNlQ2FsbGJhY2spIHtcbiAgICAgICAgcGF1c2VDYWxsYmFjaygpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgaWYgKHJlc3VtZUNhbGxiYWNrKSB7XG4gICAgICAgIHJlc3VtZUNhbGxiYWNrKCk7XG4gICAgICB9XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGNvbXB1dGVUcm9waHlUaWVyLFxuICBGRVNUSVZBTF9BQ1RTLFxuICBNRVRBTF9TQUxUUyxcbiAgU0FMVF9NQVAsXG4gIHdhdmVsZW5ndGhUb0NvbG9yTnVtLFxufSBmcm9tICcuLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSwgaGlkZVBsYXRmb3JtR2FtZXBhZCwgcGVyc2lzdFNhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyByZWdpc3RlclNpbUhvb2tzLCBzeW5jV2luZG93R2FtZVN0YXRlIH0gZnJvbSAnLi4vc3RhdGVCcmlkZ2UnO1xuaW1wb3J0IHsgRmVzdGl2YWxDdWUsIE1ldGFsU2FsdCwgU2FsdElkLCBTaG93U3VtbWFyeURhdGEsIFRpbWluZ0dyYWRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQWN0aXZlUm9ja2V0IHtcbiAgc2FsdDogTWV0YWxTYWx0O1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdGFyZ2V0WTogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgbWF4QWdlOiBudW1iZXI7XG4gIGRyaWZ0ZWQ6IGJvb2xlYW47XG4gIGdyYWRlOiBUaW1pbmdHcmFkZTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHRyYWlsVGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZpcmV3b3JrU3Bhcmsge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgZ3Jhdml0eTogbnVtYmVyO1xuICBkcmFnOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgdHdpbmtsZTogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFNwZWN0cmFsQ2FsbG91dCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2luZFN0cmVhayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNhbHRKYXJCdXR0b24ge1xuICBzYWx0OiBNZXRhbFNhbHQ7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3ltYm9sVHh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY29sb3JUeHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBrZXlUeHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIFdvcmxkIHZpc3VhbHNcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiYXJnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBweXJvITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBtb3J0YXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFja2VkR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYWNrZWRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNoaWVsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3aW5kR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsb2FkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsYXNoUmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgLy8gUmh5dGhtIHRyYWNrIHZpc3VhbHNcbiAgcHJpdmF0ZSB0cmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjdWVMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY3VlVmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyPigpO1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIHRvcEh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhY3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29tYm9UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHlwZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3aW5kQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYWN0QmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVG9wLXJpZ2h0IGJ1dHRvbnNcbiAgcHJpdmF0ZSBrZXlCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEJvdHRvbSB3b3JrYmVuY2hcbiAgcHJpdmF0ZSB3b3JrYmVuY2hCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBqYXJCdXR0b25zOiBTYWx0SmFyQnV0dG9uW10gPSBbXTtcbiAgcHJpdmF0ZSBsYXVuY2hCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxhdW5jaEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhdW5jaEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaGllbGRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNoaWVsZEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNoaWVsZEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvdmVybG9hZEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxvYWRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybG9hZEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBSZWZlcmVuY2Ugb3ZlcmxheVxuICBwcml2YXRlIHJlZk92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlZk9wZW4gPSBmYWxzZTtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcmVhbFRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGVuZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYWN0SW5kZXggPSAwO1xuICBwcml2YXRlIGFjdFRyYW5zaXRpb25UaW1lciA9IDA7XG4gIHByaXZhdGUgcGFja2VkU2FsdDogU2FsdElkID0gJ0xpJztcbiAgcHJpdmF0ZSBwb3NlVGltZXIgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRQb3NlID0gJ2lkbGUnO1xuXG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gNTtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgbWF4Q29tYm8gPSAwO1xuICBwcml2YXRlIHBlcmZlY3RDb3VudCA9IDA7XG4gIHByaXZhdGUgZ3JlYXRDb3VudCA9IDA7XG4gIHByaXZhdGUgZ29vZENvdW50ID0gMDtcbiAgcHJpdmF0ZSBtaXNzQ291bnQgPSAwO1xuICBwcml2YXRlIHRvdGFsQ3Vlc1Jlc29sdmVkID0gMDtcbiAgcHJpdmF0ZSB0b3RhbEN1ZXNQbGFubmVkID0gMzY7XG5cbiAgcHJpdmF0ZSBjdWVzOiBGZXN0aXZhbEN1ZVtdID0gW107XG4gIHByaXZhdGUgbmV4dEN1ZUlkID0gMTtcbiAgcHJpdmF0ZSBhY3RDdWVzU3Bhd25lZCA9IDA7XG4gIHByaXZhdGUgYWN0Q3Vlc1Jlc29sdmVkID0gMDtcbiAgcHJpdmF0ZSBuZXh0U3Bhd25UaW1lID0gMS42O1xuXG4gIC8vIFBvd2VycyAmIEhhemFyZHNcbiAgcHJpdmF0ZSB3aW5kQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgd2luZFdhcm5pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aW5kVGltZXIgPSAwO1xuICBwcml2YXRlIG5leHRXaW5kVGltZSA9IDEwLjA7XG4gIHByaXZhdGUgd2luZFN0cmVha3M6IFdpbmRTdHJlYWtbXSA9IFtdO1xuXG4gIHByaXZhdGUgc2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2hpZWxkVGltZXIgPSAwO1xuICBwcml2YXRlIHNoaWVsZENvb2xkb3duID0gMDtcblxuICBwcml2YXRlIG92ZXJsb2FkQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgb3ZlcmxvYWRUaW1lciA9IDA7XG4gIHByaXZhdGUgb3ZlcmxvYWRDaGFyZ2UgPSAzNTsgLy8gU3RhcnQgd2l0aCBwYXJ0aWFsIHByaXNtIGNoYXJnZSBmb3IgaW1tZWRpYXRlIHRhY3RpbGUgcHJvZ3Jlc3Npb25cblxuICAvLyBEeW5hbWljIGVudGl0aWVzXG4gIHByaXZhdGUgcm9ja2V0czogQWN0aXZlUm9ja2V0W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IEZpcmV3b3JrU3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBTcGVjdHJhbENhbGxvdXRbXSA9IFtdO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgbGF5b3V0ID0ge1xuICAgIHc6IDEyODAsXG4gICAgaDogNzIwLFxuICAgIGNvbXBhY3Q6IGZhbHNlLFxuICAgIHRyYWNrWTogNDAwLFxuICAgIHRhcmdldFg6IDI5MCxcbiAgICBzcGF3blg6IDEyNDAsXG4gICAgYmFyZ2VYOiAyODAsXG4gICAgYmFyZ2VZOiA1OTAsXG4gICAgYmFyZ2VTY2FsZTogMC45LFxuICAgIG1vcnRhclg6IDM2NSxcbiAgICBtb3J0YXJZOiA1MzUsXG4gICAgd29ya2JlbmNoSDogODgsXG4gIH07XG5cbiAgLy8gR2FtZXBhZCBlZGdlIGRldGVjdGlvblxuICBwcml2YXRlIHByZXZQYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignR2FtZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMucmVhbFRpbWUgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbmRlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVmT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuYWN0SW5kZXggPSAwO1xuICAgIHRoaXMuYWN0VHJhbnNpdGlvblRpbWVyID0gMDtcbiAgICB0aGlzLnBhY2tlZFNhbHQgPSAnTGknO1xuICAgIHRoaXMucG9zZVRpbWVyID0gMDtcbiAgICB0aGlzLmN1cnJlbnRQb3NlID0gJ2lkbGUnO1xuXG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDU7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5tYXhDb21ibyA9IDA7XG4gICAgdGhpcy5wZXJmZWN0Q291bnQgPSAwO1xuICAgIHRoaXMuZ3JlYXRDb3VudCA9IDA7XG4gICAgdGhpcy5nb29kQ291bnQgPSAwO1xuICAgIHRoaXMubWlzc0NvdW50ID0gMDtcbiAgICB0aGlzLnRvdGFsQ3Vlc1Jlc29sdmVkID0gMDtcbiAgICB0aGlzLnRvdGFsQ3Vlc1BsYW5uZWQgPSBGRVNUSVZBTF9BQ1RTLnJlZHVjZSgoYWNjLCBhKSA9PiBhY2MgKyBhLmN1ZUNvdW50LCAwKTtcblxuICAgIHRoaXMuY3VlcyA9IFtdO1xuICAgIHRoaXMubmV4dEN1ZUlkID0gMTtcbiAgICB0aGlzLmFjdEN1ZXNTcGF3bmVkID0gMDtcbiAgICB0aGlzLmFjdEN1ZXNSZXNvbHZlZCA9IDA7XG4gICAgdGhpcy5uZXh0U3Bhd25UaW1lID0gMS40O1xuXG4gICAgdGhpcy53aW5kQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy53aW5kV2FybmluZyA9IGZhbHNlO1xuICAgIHRoaXMud2luZFRpbWVyID0gMDtcbiAgICB0aGlzLm5leHRXaW5kVGltZSA9IDEwLjU7XG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuXG4gICAgdGhpcy5zaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNoaWVsZFRpbWVyID0gMDtcbiAgICB0aGlzLnNoaWVsZENvb2xkb3duID0gMDtcblxuICAgIHRoaXMub3ZlcmxvYWRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJsb2FkVGltZXIgPSAwO1xuICAgIHRoaXMub3ZlcmxvYWRDaGFyZ2UgPSAzNTtcblxuICAgIHRoaXMucm9ja2V0cyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuY3VlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuamFyQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMucHJldlBhZEJ1dHRvbnMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgaGlkZVBsYXRmb3JtR2FtZXBhZCgpO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGF1ZGlvLnNldE92ZXJsb2FkUmF0ZShmYWxzZSk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kICYgV29ybGRcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQsICdtaWRuaWdodF9oYXJib3InKTtcbiAgICB0aGlzLmJnVGlsZS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLm92ZXJsb2FkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLndpbmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuYmFyZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFyZ2VfZGVjaycpLnNldE9yaWdpbigwLjUsIDAuODYpLnNldERlcHRoKDYpO1xuICAgIHRoaXMubW9ydGFyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21vcnRhcl90dWJlJykuc2V0T3JpZ2luKDAuNSwgMC45Mikuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5weXJvID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdweXJvX3NoZWV0JywgMCkuc2V0T3JpZ2luKDAuNSwgMC45Nikuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnBhY2tlZEdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzcGFya19nbG93JylcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDkpXG4gICAgICAuc2V0U2NhbGUoMC43NSk7XG5cbiAgICB0aGlzLnBhY2tlZExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMaSBcdTAwQjcgNjUwbm0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjEyMzBkZCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuc2hpZWxkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyAyLiBSaHl0aG0gQ3VlIFRyYWNrXG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuY3VlTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gMy4gU2t5IEZsYXNoXG4gICAgdGhpcy5mbGFzaFJlY3QgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgMHhmZmZmZmYsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICAvLyA0LiBUb3AgSFVEXG4gICAgdGhpcy50b3BIdWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmFjdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FDVCBJIC8gSUlJJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmQ5NjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDIxKTtcblxuICAgIHRoaXMucHJvZ3Jlc3NUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwIC8gMTAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjYmNkNGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIxKTtcblxuICAgIHRoaXMuY29tYm9UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICd4MScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkOTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIxKTtcblxuICAgIHRoaXMuaHlwZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hZUEUgXHUyNjA1XHUyNjA1XHUyNjA1XHUyNjA1XHUyNjA1Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmNmNTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5jcmVhdGVUb3BCdXR0b25zKCk7XG5cbiAgICAvLyA1LiBDb250ZXh0dWFsIEJhbm5lcnNcbiAgICB0aGlzLndpbmRCYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBlM2M2NmRkJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxNCwgeTogNSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI0KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5hY3RCYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmMmJkJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBkMTQzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI1KVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgdGhpcy5mZWVkYmFja1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGUyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI1KVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgLy8gNi4gQm90dG9tIFdvcmtiZW5jaFxuICAgIHRoaXMud29ya2JlbmNoQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmNyZWF0ZVdvcmtiZW5jaENvbnRyb2xzKCk7XG5cbiAgICAvLyA3LiBRdWljay1SZWZlcmVuY2UgRmxhbWUgVGVzdCBLZXkgT3ZlcmxheVxuICAgIHRoaXMuY3JlYXRlUmVmZXJlbmNlT3ZlcmxheSgpO1xuXG4gICAgLy8gOC4gSW5wdXQgYmluZGluZ3NcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIDkuIExheW91dCAmIHJlc2l6ZSBsaXN0ZW5lclxuICAgIHRoaXMubGF5b3V0QWxsKCk7XG4gICAgdGhpcy5zZWxlY3RTYWx0KCdMaScsIHRydWUpO1xuICAgIHRoaXMuc2hvd0FjdEJhbm5lcihGRVNUSVZBTF9BQ1RTWzBdLnRpdGxlLCBGRVNUSVZBTF9BQ1RTWzBdLnN1YnRpdGxlKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0QWxsKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHJlZ2lzdGVyU2ltSG9va3Moe1xuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgYXVkaW8uc2V0T3ZlcmxvYWRSYXRlKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMucHVzaFN0YXRlU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVG9wQnV0dG9ucygpOiB2b2lkIHtcbiAgICAvLyBGbGFtZSBLZXkgdG9nZ2xlXG4gICAgdGhpcy5rZXlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjIpO1xuICAgIGNvbnN0IGtCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAga0JnLmZpbGxTdHlsZSgweDFiMjc1MiwgMC45NCk7XG4gICAga0JnLmZpbGxSb3VuZGVkUmVjdCgtNDQsIC0xNywgODgsIDM0LCA4KTtcbiAgICBrQmcubGluZVN0eWxlKDEuNSwgMHg4MGE2ZmYsIDAuODUpO1xuICAgIGtCZy5zdHJva2VSb3VuZGVkUmVjdCgtNDQsIC0xNywgODgsIDM0LCA4KTtcbiAgICBjb25zdCBrVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdLRVkgW0hdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlNWYwZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmtleUJ0bi5hZGQoW2tCZywga1R4dF0pO1xuICAgIHRoaXMua2V5QnRuLnNldFNpemUoODgsIDM0KTtcbiAgICB0aGlzLmtleUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5rZXlCdG4ub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMudG9nZ2xlUmVmZXJlbmNlT3ZlcmxheSgpO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSB0b2dnbGVcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjIpO1xuICAgIGNvbnN0IG1CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbUJnLmZpbGxTdHlsZSgweDFiMjc1MiwgMC45NCk7XG4gICAgbUJnLmZpbGxSb3VuZGVkUmVjdCgtMzYsIC0xNywgNzIsIDM0LCA4KTtcbiAgICBtQmcubGluZVN0eWxlKDEuNSwgMHg4MGE2ZmYsIDAuODUpO1xuICAgIG1CZy5zdHJva2VSb3VuZGVkUmVjdCgtMzYsIC0xNywgNzIsIDM0LCA4KTtcbiAgICB0aGlzLm11dGVCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBhdWRpby5pc011dGVkKCkgPyAnTVVURScgOiAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlNWYwZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkKFttQmcsIHRoaXMubXV0ZUJ0bkxhYmVsXSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldFNpemUoNzIsIDM0KTtcbiAgICB0aGlzLm11dGVCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKHRoaXMpO1xuICAgICAgdGhpcy5tdXRlQnRuTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlV29ya2JlbmNoQ29udHJvbHMoKTogdm9pZCB7XG4gICAgLy8gNyBNZXRhbCBTYWx0IEphcnNcbiAgICBmb3IgKGNvbnN0IHNhbHQgb2YgTUVUQUxfU0FMVFMpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMik7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBzeW1ib2xUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMTAsIHNhbHQuc3ltYm9sLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDcwYjFjJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgY29sb3JUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAxMiwgc2FsdC5jb2xvck5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNlM2VjZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGtleVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC0yNCwgc2FsdC5rZXlCaW5kLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6ICcjYTNiYWRmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgc3ltYm9sVHh0LCBjb2xvclR4dCwga2V5VHh0XSk7XG4gICAgICBjb25zdCBqYXI6IFNhbHRKYXJCdXR0b24gPSB7XG4gICAgICAgIHNhbHQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIHN5bWJvbFR4dCxcbiAgICAgICAgY29sb3JUeHQsXG4gICAgICAgIGtleVR4dCxcbiAgICAgICAgdzogNzYsXG4gICAgICAgIGg6IDY0LFxuICAgICAgfTtcbiAgICAgIHRoaXMuamFyQnV0dG9ucy5wdXNoKGphcik7XG5cbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKDc2LCA2NCk7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgaWYgKHRoaXMucmVmT3BlbikgcmV0dXJuO1xuICAgICAgICB0aGlzLnNlbGVjdFNhbHQoc2FsdC5pZCwgZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTEFVTkNIIGJ1dHRvblxuICAgIHRoaXMubGF1bmNoQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLmxhdW5jaEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxhdW5jaEJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xBVU5DSFxcbltTUEFDRV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzE0MGQwMycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5sYXVuY2hCdG4uYWRkKFt0aGlzLmxhdW5jaEJ0bkJnLCB0aGlzLmxhdW5jaEJ0blRleHRdKTtcbiAgICB0aGlzLmxhdW5jaEJ0bi5zZXRTaXplKDEyMCwgNjQpO1xuICAgIHRoaXMubGF1bmNoQnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmxhdW5jaEJ0bi5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgaWYgKHRoaXMucmVmT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy50cnlMYXVuY2hSb2NrZXQoKTtcbiAgICB9KTtcblxuICAgIC8vIFNISUVMRCBidXR0b25cbiAgICB0aGlzLnNoaWVsZEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMik7XG4gICAgdGhpcy5zaGllbGRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zaGllbGRCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTSElFTERcXG5bUV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2RmZjhmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zaGllbGRCdG4uYWRkKFt0aGlzLnNoaWVsZEJ0bkJnLCB0aGlzLnNoaWVsZEJ0blRleHRdKTtcbiAgICB0aGlzLnNoaWVsZEJ0bi5zZXRTaXplKDk2LCA2NCk7XG4gICAgdGhpcy5zaGllbGRCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuc2hpZWxkQnRuLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBpZiAodGhpcy5yZWZPcGVuKSByZXR1cm47XG4gICAgICB0aGlzLnRyeUFjdGl2YXRlU2hpZWxkKCk7XG4gICAgfSk7XG5cbiAgICAvLyBPVkVSTE9BRCBidXR0b25cbiAgICB0aGlzLm92ZXJsb2FkQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLm92ZXJsb2FkQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMub3ZlcmxvYWRCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPVkVSTE9BRFxcbjM1JScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjVkY2ZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm92ZXJsb2FkQnRuLmFkZChbdGhpcy5vdmVybG9hZEJ0bkJnLCB0aGlzLm92ZXJsb2FkQnRuVGV4dF0pO1xuICAgIHRoaXMub3ZlcmxvYWRCdG4uc2V0U2l6ZSg5NiwgNjQpO1xuICAgIHRoaXMub3ZlcmxvYWRCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMub3ZlcmxvYWRCdG4ub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGlmICh0aGlzLnJlZk9wZW4pIHJldHVybjtcbiAgICAgIHRoaXMudHJ5QWN0aXZhdGVPdmVybG9hZCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVSZWZlcmVuY2VPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMucmVmT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgcGFuZWxXID0gNTYwO1xuICAgIGNvbnN0IHBhbmVsSCA9IDM0NDtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwOTBmMjgsIDAuOTYpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNik7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4ZmZkMjVhLCAwLjg4KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNik7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLXBhbmVsSCAvIDIgKyAyNCwgJ0FUT01JQyBFTUlTU0lPTiBGTEFNRSBURVNUIEtFWSAgKFx1MDM5NEUgPSBoZiknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5yZWZPdmVybGF5LmFkZChbYmcsIGhlYWRlcl0pO1xuXG4gICAgTUVUQUxfU0FMVFMuZm9yRWFjaCgoc2FsdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCByeSA9IC1wYW5lbEggLyAyICsgNjQgKyBpZHggKiAzNjtcbiAgICAgIGNvbnN0IHJvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICByb3dHZnguZmlsbFN0eWxlKDB4MTMxZDQ1LCAwLjkpO1xuICAgICAgcm93R2Z4LmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiArIDE4LCByeSAtIDE0LCBwYW5lbFcgLSAzNiwgMjgsIDYpO1xuICAgICAgcm93R2Z4LmZpbGxTdHlsZShzYWx0LmNvbG9yTnVtLCAxKTtcbiAgICAgIHJvd0dmeC5maWxsQ2lyY2xlKC1wYW5lbFcgLyAyICsgMzYsIHJ5LCA3KTtcblxuICAgICAgLy8gTWluaSBzcGVjdHJvc2NvcGUgYmFyY29kZSBvbiByaWdodCBzaWRlIG9mIHJvd1xuICAgICAgY29uc3QgYnggPSAxMTU7XG4gICAgICBjb25zdCBidyA9IDE0MDtcbiAgICAgIHJvd0dmeC5maWxsU3R5bGUoMHgwNTA3MTIsIDEpO1xuICAgICAgcm93R2Z4LmZpbGxSZWN0KGJ4LCByeSAtIDksIGJ3LCAxOCk7XG4gICAgICBmb3IgKGNvbnN0IG5tIG9mIHNhbHQuc3BlY3RyYWxMaW5lcykge1xuICAgICAgICBjb25zdCBmcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAoKG5tIC0gMzkwKSAvIDMxMCwgMC4wMiwgMC45OCk7XG4gICAgICAgIHJvd0dmeC5maWxsU3R5bGUod2F2ZWxlbmd0aFRvQ29sb3JOdW0obm0pLCAxKTtcbiAgICAgICAgcm93R2Z4LmZpbGxSZWN0KGJ4ICsgZnJhYyAqIGJ3IC0gMS41LCByeSAtIDgsIDMsIDE2KTtcbiAgICAgIH1cbiAgICAgIHJvd0dmeC5saW5lU3R5bGUoMSwgMHg0NTU5OGEsIDAuNyk7XG4gICAgICByb3dHZnguc3Ryb2tlUmVjdChieCwgcnkgLSA5LCBidywgMTgpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KFxuICAgICAgICAgIC1wYW5lbFcgLyAyICsgNTIsXG4gICAgICAgICAgcnksXG4gICAgICAgICAgYFske3NhbHQua2V5QmluZH1dICR7c2FsdC5zeW1ib2wucGFkRW5kKDIsICcgJyl9ICR7c2FsdC5uYW1lLnBhZEVuZCg5LCAnICcpfSAgJHtzYWx0LmNvbG9yTmFtZS5wYWRFbmQoMTEsICcgJyl9ICR7c2FsdC53YXZlbGVuZ3RoTm19bm0gICAke3NhbHQucXVhbnR1bUp1bXB9YCxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExLjVweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNlNGVlZmYnLFxuICAgICAgICAgIH1cbiAgICAgICAgKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIHRoaXMucmVmT3ZlcmxheS5hZGQoW3Jvd0dmeCwgbGFiZWxdKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNsb3NlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIHBhbmVsSCAvIDIgLSAxOCwgJ0NsaWNrIGFueXdoZXJlIG9yIHByZXNzIFtIXSAvIFtFU0NdIHRvIHJlc3VtZSBzaG93Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzlkYjdlOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmVmT3ZlcmxheS5hZGQoY2xvc2VUeHQpO1xuXG4gICAgdGhpcy5yZWZPdmVybGF5LnNldFNpemUocGFuZWxXLCBwYW5lbEgpO1xuICAgIHRoaXMucmVmT3ZlcmxheS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5yZWZPdmVybGF5Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMudG9nZ2xlUmVmZXJlbmNlT3ZlcmxheSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKGtiKSB7XG4gICAgICBjb25zdCBrZXlNYXA6IEFycmF5PFtzdHJpbmcsIFNhbHRJZF0+ID0gW1xuICAgICAgICBbJ09ORScsICdMaSddLFxuICAgICAgICBbJ1RXTycsICdOYSddLFxuICAgICAgICBbJ1RIUkVFJywgJ0snXSxcbiAgICAgICAgWydGT1VSJywgJ0NhJ10sXG4gICAgICAgIFsnRklWRScsICdDdSddLFxuICAgICAgICBbJ1NJWCcsICdCYSddLFxuICAgICAgICBbJ1NFVkVOJywgJ1NyJ10sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBba2V5TmFtZSwgc2FsdElkXSBvZiBrZXlNYXApIHtcbiAgICAgICAga2Iub24oYGtleWRvd24tJHtrZXlOYW1lfWAsICgpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMucmVmT3BlbiAmJiAhdGhpcy5lbmRlZCkge1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RTYWx0KHNhbHRJZCwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5yZWZPcGVuKSB7XG4gICAgICAgICAgdGhpcy50b2dnbGVSZWZlcmVuY2VPdmVybGF5KCk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuZW5kZWQpIHtcbiAgICAgICAgICB0aGlzLnRyeUxhdW5jaFJvY2tldCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMucmVmT3BlbiAmJiAhdGhpcy5lbmRlZCkge1xuICAgICAgICAgIHRoaXMudHJ5TGF1bmNoUm9ja2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAga2Iub24oJ2tleWRvd24tUScsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLnJlZk9wZW4gJiYgIXRoaXMuZW5kZWQpIHRoaXMudHJ5QWN0aXZhdGVTaGllbGQoKTtcbiAgICAgIH0pO1xuICAgICAga2Iub24oJ2tleWRvd24tU0hJRlQnLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5yZWZPcGVuICYmICF0aGlzLmVuZGVkKSB0aGlzLnRyeUFjdGl2YXRlU2hpZWxkKCk7XG4gICAgICB9KTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLUUnLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5yZWZPcGVuICYmICF0aGlzLmVuZGVkKSB0aGlzLnRyeUFjdGl2YXRlT3ZlcmxvYWQoKTtcbiAgICAgIH0pO1xuICAgICAga2Iub24oJ2tleWRvd24tSCcsICgpID0+IHRoaXMudG9nZ2xlUmVmZXJlbmNlT3ZlcmxheSgpKTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLUVTQycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucmVmT3BlbikgdGhpcy50b2dnbGVSZWZlcmVuY2VPdmVybGF5KCk7XG4gICAgICB9KTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSh0aGlzKTtcbiAgICAgICAgdGhpcy5tdXRlQnRuTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFRhcHBpbmcgb3BlbiBza3kgYWxzbyBsYXVuY2hlcyByb2NrZXQgZm9yIHN1cGVyIGludHVpdGl2ZSBtb2JpbGUgcGxheVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgIGlmICh0aGlzLnJlZk9wZW4pIHtcbiAgICAgICAgdGhpcy50b2dnbGVSZWZlcmVuY2VPdmVybGF5KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChcbiAgICAgICAgIXRoaXMuZW5kZWQgJiZcbiAgICAgICAgcG9pbnRlci55ID4gNjAgJiZcbiAgICAgICAgcG9pbnRlci55IDwgdGhpcy5sYXlvdXQuaCAtIHRoaXMubGF5b3V0LndvcmtiZW5jaEggLSA4XG4gICAgICApIHtcbiAgICAgICAgdGhpcy50cnlMYXVuY2hSb2NrZXQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlUmVmZXJlbmNlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlZk9wZW4gPSAhdGhpcy5yZWZPcGVuO1xuICAgIHRoaXMucmVmT3ZlcmxheS5zZXRWaXNpYmxlKHRoaXMucmVmT3Blbik7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEFsbCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDc4MDtcbiAgICBjb25zdCB3b3JrYmVuY2hIID0gY29tcGFjdCA/IDc0IDogOTI7XG5cbiAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIHRyYWNrWTogY29tcGFjdCA/IGggKiAwLjQ4IDogaCAqIDAuNTQsXG4gICAgICB0YXJnZXRYOiBNYXRoLm1heCgxNTAsIHcgKiAwLjI0KSxcbiAgICAgIHNwYXduWDogdyArIDcwLFxuICAgICAgYmFyZ2VYOiBNYXRoLm1heCgxNTAsIHcgKiAwLjIyKSxcbiAgICAgIGJhcmdlWTogaCAtIHdvcmtiZW5jaEggLSAoY29tcGFjdCA/IDQgOiAxMCksXG4gICAgICBiYXJnZVNjYWxlOiBQaGFzZXIuTWF0aC5DbGFtcCh3IC8gMTE4MCwgMC41LCAwLjk4KSAqIChjb21wYWN0ID8gMC43OCA6IDEuMCksXG4gICAgICBtb3J0YXJYOiAwLFxuICAgICAgbW9ydGFyWTogMCxcbiAgICAgIHdvcmtiZW5jaEgsXG4gICAgfTtcblxuICAgIGNvbnN0IHRleFNjYWxlID0gTWF0aC5tYXgoaCAvIDEwMjQsIDAuNSk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUodGV4U2NhbGUsIHRleFNjYWxlKTtcbiAgICB0aGlzLmZsYXNoUmVjdC5zZXRTaXplKHcsIGgpO1xuXG4gICAgLy8gQmFyZ2UsIFB5cm8sIE1vcnRhclxuICAgIGNvbnN0IGJzID0gdGhpcy5sYXlvdXQuYmFyZ2VTY2FsZTtcbiAgICB0aGlzLmJhcmdlLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LmJhcmdlWCwgdGhpcy5sYXlvdXQuYmFyZ2VZKS5zZXRTY2FsZShicyk7XG4gICAgdGhpcy5weXJvXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQuYmFyZ2VYIC0gNDYgKiBicywgdGhpcy5sYXlvdXQuYmFyZ2VZIC0gNTYgKiBicylcbiAgICAgIC5zZXRTY2FsZSgwLjMyICogYnMpO1xuXG4gICAgdGhpcy5sYXlvdXQubW9ydGFyWCA9IHRoaXMubGF5b3V0LmJhcmdlWCArIDg2ICogYnM7XG4gICAgdGhpcy5sYXlvdXQubW9ydGFyWSA9IHRoaXMubGF5b3V0LmJhcmdlWSAtIDUwICogYnM7XG4gICAgdGhpcy5tb3J0YXIuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQubW9ydGFyWCwgdGhpcy5sYXlvdXQubW9ydGFyWSkuc2V0U2NhbGUoMC4zNSAqIGJzKTtcbiAgICB0aGlzLnBhY2tlZEdsb3cuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQubW9ydGFyWCwgdGhpcy5sYXlvdXQubW9ydGFyWSAtIDc2ICogYnMpO1xuICAgIHRoaXMucGFja2VkTGFiZWwuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQubW9ydGFyWCwgdGhpcy5sYXlvdXQubW9ydGFyWSAtIDEwMiAqIGJzKTtcblxuICAgIC8vIFRvcCBIVURcbiAgICBjb25zdCBodWRIID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgY29uc3QgbGVmdFBhZCA9IGNvbXBhY3QgPyA1MiA6IDE4OyAvLyBMZWF2ZSBicmVhdGhpbmcgcm9vbSBvbiB0b3AtbGVmdCBmb3IgbW9iaWxlIGhvc3QgbWVudVxuICAgIHRoaXMudG9wSHVkR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFN0eWxlKDB4MDgwZTI2LCAwLjgyKTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5maWxsUmVjdCgwLCAwLCB3LCBodWRIKTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5saW5lU3R5bGUoMSwgMHgzYjRmOGMsIDAuNyk7XG4gICAgdGhpcy50b3BIdWRHZngubGluZUJldHdlZW4oMCwgaHVkSCwgdywgaHVkSCk7XG5cbiAgICB0aGlzLmFjdFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRQYWQsIGh1ZEggKiAwLjM1KTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFBhZCwgaHVkSCAqIDAuNzQpO1xuXG4gICAgdGhpcy5zY29yZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjQ0LCBodWRIICogMC41KTtcbiAgICB0aGlzLmNvbWJvVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpXG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNTgsIGh1ZEggKiAwLjUpO1xuICAgIHRoaXMuaHlwZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjcxLCBodWRIICogMC41KTtcblxuICAgIGNvbnN0IGJ0blNjYWxlID0gY29tcGFjdCA/IDAuODQgOiAxLjA7XG4gICAgdGhpcy5tdXRlQnRuLnNldFBvc2l0aW9uKHcgLSA0NiAqIGJ0blNjYWxlLCBodWRIICogMC41KS5zZXRTY2FsZShidG5TY2FsZSk7XG4gICAgdGhpcy5rZXlCdG4uc2V0UG9zaXRpb24odyAtIDEzNCAqIGJ0blNjYWxlLCBodWRIICogMC41KS5zZXRTY2FsZShidG5TY2FsZSk7XG5cbiAgICAvLyBCYW5uZXJzXG4gICAgdGhpcy53aW5kQmFubmVyLnNldFBvc2l0aW9uKHcgKiAwLjUsIGh1ZEggKyAoY29tcGFjdCA/IDIyIDogMjgpKTtcbiAgICB0aGlzLmFjdEJhbm5lci5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC4zKTtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dC5zZXRQb3NpdGlvbih0aGlzLmxheW91dC50YXJnZXRYICsgMjAsIHRoaXMubGF5b3V0LnRyYWNrWSAtIChjb21wYWN0ID8gNDIgOiA1MikpO1xuXG4gICAgLy8gUmVmZXJlbmNlIG92ZXJsYXkgc2NhbGluZ1xuICAgIGNvbnN0IHJlZlNjYWxlID0gTWF0aC5taW4oKHcgLSAyOCkgLyA1NjAsIChoIC0gMjgpIC8gMzQ0LCAxLjA1KTtcbiAgICB0aGlzLnJlZk92ZXJsYXkuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUocmVmU2NhbGUpO1xuXG4gICAgLy8gQm90dG9tIFdvcmtiZW5jaFxuICAgIGNvbnN0IHdiWSA9IGggLSB3b3JrYmVuY2hIO1xuICAgIHRoaXMud29ya2JlbmNoQmcuY2xlYXIoKTtcbiAgICB0aGlzLndvcmtiZW5jaEJnLmZpbGxTdHlsZSgweDA5MGYyOCwgMC45NCk7XG4gICAgdGhpcy53b3JrYmVuY2hCZy5maWxsUmVjdCgwLCB3YlksIHcsIHdvcmtiZW5jaEgpO1xuICAgIHRoaXMud29ya2JlbmNoQmcubGluZVN0eWxlKDIsIDB4Yzk5YzQyLCAwLjc1KTtcbiAgICB0aGlzLndvcmtiZW5jaEJnLmxpbmVCZXR3ZWVuKDAsIHdiWSwgdywgd2JZKTtcblxuICAgIC8vIFJlc2VydmUgcmlnaHQgcG9ydGlvbiBmb3IgTEFVTkNIIC8gU0hJRUxEIC8gT1ZFUkxPQUQgYnV0dG9uc1xuICAgIGNvbnN0IHJpZ2h0Wm9uZVcgPSBjb21wYWN0ID8gTWF0aC5taW4oMjcwLCB3ICogMC4zNSkgOiBNYXRoLm1pbigzNDAsIHcgKiAwLjMpO1xuICAgIGNvbnN0IGphclpvbmVXID0gdyAtIHJpZ2h0Wm9uZVcgLSAyMDtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gNSA6IDg7XG4gICAgY29uc3QgamFyVyA9IE1hdGgubWF4KDQ2LCBNYXRoLm1pbig5MiwgKGphclpvbmVXIC0gZ2FwICogOCkgLyA3KSk7XG4gICAgY29uc3QgamFySCA9IHdvcmtiZW5jaEggLSAoY29tcGFjdCA/IDE0IDogMjApO1xuICAgIGNvbnN0IHN0YXJ0WCA9IDEyICsgamFyVyAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gd2JZICsgd29ya2JlbmNoSCAqIDAuNTtcblxuICAgIHRoaXMuamFyQnV0dG9ucy5mb3JFYWNoKChqYiwgaSkgPT4ge1xuICAgICAgamIudyA9IGphclc7XG4gICAgICBqYi5oID0gamFySDtcbiAgICAgIGpiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzdGFydFggKyBpICogKGphclcgKyBnYXApLCBjZW50ZXJZKTtcbiAgICAgIGpiLmNvbnRhaW5lci5zZXRTaXplKGphclcsIGphckgpO1xuICAgICAgamIuc3ltYm9sVHh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTZweCcgOiAnMjBweCcpLnNldFBvc2l0aW9uKDAsIGNvbXBhY3QgPyAtNyA6IC05KTtcbiAgICAgIGpiLmNvbG9yVHh0XG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzkuNXB4JyA6ICcxMXB4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKDAsIGNvbXBhY3QgPyAxMyA6IDE1KVxuICAgICAgICAuc2V0VGV4dChqYXJXIDwgNjIgPyBqYi5zYWx0LmNvbG9yTmFtZS5zcGxpdCgnLScpWzBdLnNsaWNlKDAsIDYpIDogamIuc2FsdC5jb2xvck5hbWUpO1xuICAgICAgamIua2V5VHh0LnNldFZpc2libGUoIWNvbXBhY3QgJiYgamFyVyA+PSA1OCkuc2V0UG9zaXRpb24oamFyVyAqIDAuMzQsIC1qYXJIICogMC4zNCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZWRyYXdTYWx0SmFycygpO1xuXG4gICAgLy8gUmlnaHQgYWN0aW9uIGJ1dHRvbnNcbiAgICBjb25zdCBhY3Rpb25BcmVhU3RhcnQgPSB3IC0gcmlnaHRab25lVyArIDY7XG4gICAgY29uc3QgYWN0R2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBsYXVuY2hXID0gTWF0aC5yb3VuZChyaWdodFpvbmVXICogMC4zOCk7XG4gICAgY29uc3QgcG93ZXJXID0gTWF0aC5yb3VuZCgocmlnaHRab25lVyAtIGxhdW5jaFcgLSBhY3RHYXAgKiAzIC0gMTApICogMC41KTtcbiAgICBjb25zdCBidG5IID0gamFySDtcblxuICAgIHRoaXMubGF1bmNoQnRuLnNldFBvc2l0aW9uKGFjdGlvbkFyZWFTdGFydCArIGxhdW5jaFcgKiAwLjUsIGNlbnRlclkpO1xuICAgIHRoaXMubGF1bmNoQnRuLnNldFNpemUobGF1bmNoVywgYnRuSCk7XG4gICAgdGhpcy5sYXVuY2hCdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgdGhpcy5zaGllbGRCdG4uc2V0UG9zaXRpb24oYWN0aW9uQXJlYVN0YXJ0ICsgbGF1bmNoVyArIGFjdEdhcCArIHBvd2VyVyAqIDAuNSwgY2VudGVyWSk7XG4gICAgdGhpcy5zaGllbGRCdG4uc2V0U2l6ZShwb3dlclcsIGJ0bkgpO1xuICAgIHRoaXMuc2hpZWxkQnRuVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcblxuICAgIHRoaXMub3ZlcmxvYWRCdG4uc2V0UG9zaXRpb24oXG4gICAgICBhY3Rpb25BcmVhU3RhcnQgKyBsYXVuY2hXICsgYWN0R2FwICogMiArIHBvd2VyVyAqIDEuNSxcbiAgICAgIGNlbnRlcllcbiAgICApO1xuICAgIHRoaXMub3ZlcmxvYWRCdG4uc2V0U2l6ZShwb3dlclcsIGJ0bkgpO1xuICAgIHRoaXMub3ZlcmxvYWRCdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTAuNXB4JyA6ICcxMnB4Jyk7XG5cbiAgICB0aGlzLnJlZHJhd0FjdGlvbkJ1dHRvbnMobGF1bmNoVywgcG93ZXJXLCBidG5IKTtcbiAgICB0aGlzLmRyYXdSaHl0aG1UcmFjaygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdTYWx0SmFycygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVTYWx0cyA9IEZFU1RJVkFMX0FDVFNbdGhpcy5hY3RJbmRleF0/LnNhbHRzID8/IFtdO1xuICAgIGZvciAoY29uc3QgamIgb2YgdGhpcy5qYXJCdXR0b25zKSB7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IGpiLnNhbHQuaWQgPT09IHRoaXMucGFja2VkU2FsdDtcbiAgICAgIGNvbnN0IGluQ3VycmVudEFjdCA9IGFjdGl2ZVNhbHRzLmluY2x1ZGVzKGpiLnNhbHQuaWQpO1xuICAgICAgY29uc3QgaHcgPSBqYi53IC8gMjtcbiAgICAgIGNvbnN0IGhoID0gamIuaCAvIDI7XG5cbiAgICAgIGpiLmJnLmNsZWFyKCk7XG4gICAgICBqYi5iZy5maWxsU3R5bGUoc2VsZWN0ZWQgPyAweDFmMmQ2MSA6IDB4MTExYTNkLCBpbkN1cnJlbnRBY3QgPyAwLjk2IDogMC42NSk7XG4gICAgICBqYi5iZy5maWxsUm91bmRlZFJlY3QoLWh3LCAtaGgsIGpiLncsIGpiLmgsIDEwKTtcblxuICAgICAgLy8gTHVtaW5vdXMgY29sb3Igc3RyaXAgYXQgdG9wIG9mIGphclxuICAgICAgamIuYmcuZmlsbFN0eWxlKGpiLnNhbHQuY29sb3JOdW0sIGluQ3VycmVudEFjdCA/IDEgOiAwLjU1KTtcbiAgICAgIGpiLmJnLmZpbGxSb3VuZGVkUmVjdCgtaHcgKyA0LCAtaGggKyA0LCBqYi53IC0gOCwgNywgNCk7XG5cbiAgICAgIGlmIChzZWxlY3RlZCkge1xuICAgICAgICBqYi5iZy5saW5lU3R5bGUoMi41LCAweGZmZTA2NiwgMSk7XG4gICAgICAgIGpiLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC1odywgLWhoLCBqYi53LCBqYi5oLCAxMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBqYi5iZy5saW5lU3R5bGUoMS41LCBqYi5zYWx0LmNvbG9yTnVtLCBpbkN1cnJlbnRBY3QgPyAwLjY1IDogMC4yNSk7XG4gICAgICAgIGpiLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC1odywgLWhoLCBqYi53LCBqYi5oLCAxMCk7XG4gICAgICB9XG4gICAgICBqYi5jb250YWluZXIuc2V0QWxwaGEoaW5DdXJyZW50QWN0IHx8IHNlbGVjdGVkID8gMSA6IDAuNzIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3QWN0aW9uQnV0dG9ucyhsYXVuY2hXPzogbnVtYmVyLCBwb3dlclc/OiBudW1iZXIsIGJ0bkg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsdyA9IGxhdW5jaFcgPz8gdGhpcy5sYXVuY2hCdG4ud2lkdGg7XG4gICAgY29uc3QgcHcgPSBwb3dlclcgPz8gdGhpcy5zaGllbGRCdG4ud2lkdGg7XG4gICAgY29uc3QgYmggPSBidG5IID8/IHRoaXMubGF1bmNoQnRuLmhlaWdodDtcblxuICAgIGNvbnN0IGN1ZUluV2luZG93ID0gdGhpcy5maW5kTmVhcmVzdEN1ZUluV2luZG93KCkgIT09IG51bGw7XG5cbiAgICAvLyBMQVVOQ0ggYnV0dG9uXG4gICAgdGhpcy5sYXVuY2hCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubGF1bmNoQnRuQmcuZmlsbFN0eWxlKGN1ZUluV2luZG93ID8gMHhmZmUwNjYgOiAweGZmYmUzMywgMSk7XG4gICAgdGhpcy5sYXVuY2hCdG5CZy5maWxsUm91bmRlZFJlY3QoLWx3IC8gMiwgLWJoIC8gMiwgbHcsIGJoLCAxMSk7XG4gICAgdGhpcy5sYXVuY2hCdG5CZy5saW5lU3R5bGUoY3VlSW5XaW5kb3cgPyAzIDogMiwgMHhmZmY4ZGMsIDAuOTUpO1xuICAgIHRoaXMubGF1bmNoQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWx3IC8gMiwgLWJoIC8gMiwgbHcsIGJoLCAxMSk7XG5cbiAgICAvLyBTSElFTEQgYnV0dG9uXG4gICAgdGhpcy5zaGllbGRCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IHNoaWVsZFJlYWR5ID0gIXRoaXMuc2hpZWxkQWN0aXZlICYmIHRoaXMuc2hpZWxkQ29vbGRvd24gPD0gMDtcbiAgICB0aGlzLnNoaWVsZEJ0bkJnLmZpbGxTdHlsZShcbiAgICAgIHRoaXMuc2hpZWxkQWN0aXZlID8gMHgxOGE2ZDYgOiBzaGllbGRSZWFkeSA/IDB4MTY0YTc4IDogMHgxNjIyNDIsXG4gICAgICAwLjk1XG4gICAgKTtcbiAgICB0aGlzLnNoaWVsZEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtcHcgLyAyLCAtYmggLyAyLCBwdywgYmgsIDEwKTtcbiAgICB0aGlzLnNoaWVsZEJ0bkJnLmxpbmVTdHlsZSgyLCB0aGlzLnNoaWVsZEFjdGl2ZSA/IDB4OWVmMGZmIDogc2hpZWxkUmVhZHkgPyAweDRjYzlmZiA6IDB4NDY1ODgwLCAwLjkpO1xuICAgIHRoaXMuc2hpZWxkQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXB3IC8gMiwgLWJoIC8gMiwgcHcsIGJoLCAxMCk7XG5cbiAgICBpZiAodGhpcy5zaGllbGRBY3RpdmUpIHtcbiAgICAgIHRoaXMuc2hpZWxkQnRuVGV4dC5zZXRUZXh0KGBTSElFTERcXG4ke3RoaXMuc2hpZWxkVGltZXIudG9GaXhlZCgxKX1zYCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNoaWVsZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5zaGllbGRCdG5UZXh0LnNldFRleHQoYFNISUVMRFxcbiR7TWF0aC5jZWlsKHRoaXMuc2hpZWxkQ29vbGRvd24pfXNgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaGllbGRCdG5UZXh0LnNldFRleHQodGhpcy53aW5kV2FybmluZyB8fCB0aGlzLndpbmRBY3RpdmUgPyAnU0hJRUxEIVxcbltRXScgOiAnU0hJRUxEXFxuW1FdJyk7XG4gICAgfVxuXG4gICAgLy8gT1ZFUkxPQUQgYnV0dG9uXG4gICAgdGhpcy5vdmVybG9hZEJ0bkJnLmNsZWFyKCk7XG4gICAgY29uc3Qgb3ZSZWFkeSA9ICF0aGlzLm92ZXJsb2FkQWN0aXZlICYmIHRoaXMub3ZlcmxvYWRDaGFyZ2UgPj0gNTA7XG4gICAgdGhpcy5vdmVybG9hZEJ0bkJnLmZpbGxTdHlsZShcbiAgICAgIHRoaXMub3ZlcmxvYWRBY3RpdmUgPyAweDhmMmJlMCA6IG92UmVhZHkgPyAweDRiMWQ4MCA6IDB4MWQxNzNiLFxuICAgICAgMC45NVxuICAgICk7XG4gICAgdGhpcy5vdmVybG9hZEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtcHcgLyAyLCAtYmggLyAyLCBwdywgYmgsIDEwKTtcblxuICAgIC8vIENoYXJnZSBiYXIgZmlsbCBhbG9uZyBib3R0b20gb2YgYnV0dG9uXG4gICAgY29uc3QgZmlsbEZyYWMgPSB0aGlzLm92ZXJsb2FkQWN0aXZlXG4gICAgICA/IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMub3ZlcmxvYWRUaW1lciAvIDYuMCwgMCwgMSlcbiAgICAgIDogUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5vdmVybG9hZENoYXJnZSAvIDEwMCwgMCwgMSk7XG4gICAgdGhpcy5vdmVybG9hZEJ0bkJnLmZpbGxTdHlsZSh0aGlzLm92ZXJsb2FkQWN0aXZlID8gMHhmZjk0ZjggOiAweGMwNmJmZiwgMC44NSk7XG4gICAgdGhpcy5vdmVybG9hZEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtcHcgLyAyICsgNCwgYmggLyAyIC0gOSwgKHB3IC0gOCkgKiBmaWxsRnJhYywgNSwgMyk7XG5cbiAgICB0aGlzLm92ZXJsb2FkQnRuQmcubGluZVN0eWxlKDIsIHRoaXMub3ZlcmxvYWRBY3RpdmUgPyAweGZmY2NmZiA6IG92UmVhZHkgPyAweGQ5OGNmZiA6IDB4NTU0NzgwLCAwLjkpO1xuICAgIHRoaXMub3ZlcmxvYWRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtcHcgLyAyLCAtYmggLyAyLCBwdywgYmgsIDEwKTtcblxuICAgIGlmICh0aGlzLm92ZXJsb2FkQWN0aXZlKSB7XG4gICAgICB0aGlzLm92ZXJsb2FkQnRuVGV4dC5zZXRUZXh0KGBTTE9XXFxuJHt0aGlzLm92ZXJsb2FkVGltZXIudG9GaXhlZCgxKX1zYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3ZlcmxvYWRCdG5UZXh0LnNldFRleHQob3ZSZWFkeSA/IGBPVkVSTE9BRFxcbltFXSAke01hdGguZmxvb3IodGhpcy5vdmVybG9hZENoYXJnZSl9JWAgOiBgUFJJU01cXG4ke01hdGguZmxvb3IodGhpcy5vdmVybG9hZENoYXJnZSl9JWApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JoeXRobVRyYWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgdHJhY2tZLCB0YXJnZXRYLCBjb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCByYWlsSCA9IGNvbXBhY3QgPyAzOCA6IDQ4O1xuICAgIGNvbnN0IGcgPSB0aGlzLnRyYWNrR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFRyYW5zbHVjZW50IG1pZG5pZ2h0IHJhaWxcbiAgICBnLmZpbGxTdHlsZSgweDBhMTEzMCwgMC41Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGFyZ2V0WCAtIDQyLCB0cmFja1kgLSByYWlsSCAvIDIsIHcgLSAodGFyZ2V0WCAtIDQyKSArIDIwLCByYWlsSCwgMjIpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHg0YjYzYTYsIDAuNTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGFyZ2V0WCAtIDQyLCB0cmFja1kgLSByYWlsSCAvIDIsIHcgLSAodGFyZ2V0WCAtIDQyKSArIDIwLCByYWlsSCwgMjIpO1xuXG4gICAgLy8gQ2VudGVyIHJoeXRobSBndWlkZSBsaW5lXG4gICAgZy5saW5lU3R5bGUoMSwgMHg2Yzg4ZDQsIDAuMjUpO1xuICAgIGcubGluZUJldHdlZW4odGFyZ2V0WCwgdHJhY2tZLCB3LCB0cmFja1kpO1xuXG4gICAgLy8gVGFyZ2V0IGxhdW5jaCByZXRpY2xlIHJpbmdcbiAgICBjb25zdCBjdWVJbldpbmRvdyA9IHRoaXMuZmluZE5lYXJlc3RDdWVJbldpbmRvdygpICE9PSBudWxsO1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMucmVhbFRpbWUgKiA3LjUpICogMC4wODtcbiAgICBjb25zdCByYWRpdXMgPSAoY29tcGFjdCA/IDIyIDogMjcpICogKGN1ZUluV2luZG93ID8gcHVsc2UgOiAxKTtcblxuICAgIGcuZmlsbFN0eWxlKGN1ZUluV2luZG93ID8gMHhmZmQyNGQgOiAweDE2MjI0YSwgY3VlSW5XaW5kb3cgPyAwLjI4IDogMC43NSk7XG4gICAgZy5maWxsQ2lyY2xlKHRhcmdldFgsIHRyYWNrWSwgcmFkaXVzKTtcbiAgICBnLmxpbmVTdHlsZShjdWVJbldpbmRvdyA/IDMuNSA6IDIuNSwgY3VlSW5XaW5kb3cgPyAweGZmZTQ3YSA6IDB4ODlhOGY1LCAwLjk1KTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0YXJnZXRYLCB0cmFja1ksIHJhZGl1cyk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGZmZmZmZiwgMC41KTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0YXJnZXRYLCB0cmFja1ksIHJhZGl1cyAqIDAuNTUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RTYWx0KHNhbHRJZDogU2FsdElkLCBzaWxlbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhY2tlZFNhbHQgPSBzYWx0SWQ7XG4gICAgY29uc3Qgc2FsdCA9IFNBTFRfTUFQW3NhbHRJZF07XG4gICAgdGhpcy5wYWNrZWRHbG93LnNldFRpbnQoc2FsdC5jb2xvck51bSk7XG4gICAgdGhpcy5wYWNrZWRMYWJlbC5zZXRUZXh0KGAke3NhbHQuc3ltYm9sfSBcdTAwQjcgJHtzYWx0LndhdmVsZW5ndGhObX1ubWApO1xuICAgIHRoaXMucGFja2VkTGFiZWwuc2V0Q29sb3Ioc2FsdC5oZXgpO1xuICAgIHRoaXMucmVkcmF3U2FsdEphcnMoKTtcblxuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLnNldFB5cm9Qb3NlKDEsICdwYWNrJywgMC4zNSk7XG4gICAgICBhdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfcGFjaycsIDAuNTUsIChNRVRBTF9TQUxUUy5pbmRleE9mKHNhbHQpIC0gMykgKiA2NSk7XG4gICAgfVxuICAgIHRoaXMucHVzaFN0YXRlU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0UHlyb1Bvc2UoZnJhbWU6IG51bWJlciwgcG9zZU5hbWU6IHN0cmluZywgZHVyYXRpb246IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHlyby5zZXRGcmFtZShmcmFtZSk7XG4gICAgdGhpcy5jdXJyZW50UG9zZSA9IHBvc2VOYW1lO1xuICAgIHRoaXMucG9zZVRpbWVyID0gZHVyYXRpb247XG4gIH1cblxuICBwcml2YXRlIHRyeUFjdGl2YXRlU2hpZWxkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNoaWVsZEFjdGl2ZSB8fCB0aGlzLnNoaWVsZENvb2xkb3duID4gMCkgcmV0dXJuO1xuICAgIHRoaXMuc2hpZWxkQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnNoaWVsZFRpbWVyID0gNS4yO1xuICAgIHRoaXMuc2hpZWxkQ29vbGRvd24gPSAxMC4wO1xuICAgIGF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9zaGllbGQnLCAwLjY4KTtcbiAgICB0aGlzLnNob3dGZWVkYmFjaygnQVRNT1NQSEVSSUMgU0hJRUxEIEFDVElWRSEnLCAnIzdjZWJmZicpO1xuICAgIHRoaXMucmVkcmF3QWN0aW9uQnV0dG9ucygpO1xuICAgIHRoaXMucHVzaFN0YXRlU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5QWN0aXZhdGVPdmVybG9hZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vdmVybG9hZEFjdGl2ZSB8fCB0aGlzLm92ZXJsb2FkQ2hhcmdlIDwgNTApIHJldHVybjtcbiAgICB0aGlzLm92ZXJsb2FkQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLm92ZXJsb2FkVGltZXIgPSA2LjA7XG4gICAgdGhpcy5vdmVybG9hZENoYXJnZSA9IE1hdGgubWF4KDAsIHRoaXMub3ZlcmxvYWRDaGFyZ2UgLSA1MCk7XG4gICAgYXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X292ZXJsb2FkJywgMC43Mik7XG4gICAgYXVkaW8uc2V0T3ZlcmxvYWRSYXRlKHRydWUpO1xuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdTUEVDVFJBIE9WRVJMT0FEISBUSU1FIFNMT1dFRCcsICcjZjBhNmZmJyk7XG4gICAgdGhpcy5yZWRyYXdBY3Rpb25CdXR0b25zKCk7XG4gICAgdGhpcy5wdXNoU3RhdGVTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdEN1ZUluV2luZG93KCk6IEZlc3RpdmFsQ3VlIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IEZlc3RpdmFsQ3VlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBjdWUgb2YgdGhpcy5jdWVzKSB7XG4gICAgICBpZiAoY3VlLnJlc29sdmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhjdWUudGFyZ2V0VGltZSAtIHRoaXMuc2ltVGltZSk7XG4gICAgICBpZiAoZGlzdCA8PSAwLjY1ICYmIGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0ID0gY3VlO1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlMYXVuY2hSb2NrZXQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2FsdCA9IFNBTFRfTUFQW3RoaXMucGFja2VkU2FsdF07XG4gICAgY29uc3QgY3VlID0gdGhpcy5maW5kTmVhcmVzdEN1ZUluV2luZG93KCk7XG5cbiAgICB0aGlzLnNldFB5cm9Qb3NlKDIsICdsYXVuY2gnLCAwLjQyKTtcbiAgICBhdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfbGF1bmNoJywgMC42NSk7XG5cbiAgICAvLyBSZWNvaWwgbW9ydGFyIHN1YnRseVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLm1vcnRhcixcbiAgICAgIHNjYWxlWTogdGhpcy5tb3J0YXIuc2NhbGVZICogMC44NixcbiAgICAgIGR1cmF0aW9uOiA3NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgfSk7XG5cbiAgICBpZiAoIWN1ZSkge1xuICAgICAgLy8gRnJlZXN0eWxlIGxhdW5jaCBpbnRvIG5pZ2h0IHNreSAoc3RpbGwgc2hvd3MgcmVhbCBmbGFtZSB0ZXN0ICYgc3BlY3RydW0hKVxuICAgICAgdGhpcy5zcGF3blJvY2tldChzYWx0LCAnR09PRCcsIGZhbHNlKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGAke3NhbHQuc3ltYm9sfSBURVNUIExBVU5DSCAoJHtzYWx0LndhdmVsZW5ndGhObX1ubSlgLCBzYWx0LmhleCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY3VlLnJlc29sdmVkID0gdHJ1ZTtcbiAgICB0aGlzLmFjdEN1ZXNSZXNvbHZlZCsrO1xuICAgIHRoaXMudG90YWxDdWVzUmVzb2x2ZWQrKztcbiAgICB0aGlzLnJlbW92ZUN1ZVZpc3VhbChjdWUuaWQpO1xuXG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKGN1ZS50YXJnZXRUaW1lIC0gdGhpcy5zaW1UaW1lKTtcbiAgICBjb25zdCBpc0NvcnJlY3RTYWx0ID0gY3VlLnNhbHRJZCA9PT0gdGhpcy5wYWNrZWRTYWx0O1xuICAgIGNvbnN0IGlzRHJpZnRlZCA9IHRoaXMud2luZEFjdGl2ZSAmJiAhdGhpcy5zaGllbGRBY3RpdmU7XG5cbiAgICBpZiAoIWlzQ29ycmVjdFNhbHQpIHtcbiAgICAgIGNvbnN0IGV4cGVjdGVkID0gU0FMVF9NQVBbY3VlLnNhbHRJZF07XG4gICAgICBjdWUucmVzdWx0ID0gJ1dST05HJztcbiAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgICAgdGhpcy5taXNzQ291bnQrKztcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICBhdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfbWlzcycsIDAuNjIpO1xuICAgICAgdGhpcy5zcGF3blJvY2tldChzYWx0LCAnV1JPTkcnLCBpc0RyaWZ0ZWQpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgIGBXUk9ORyBTQUxUISBOZWVkZWQgJHtleHBlY3RlZC5zeW1ib2x9ICgke2V4cGVjdGVkLmNvbG9yTmFtZX0gJHtleHBlY3RlZC53YXZlbGVuZ3RoTm19bm0pYCxcbiAgICAgICAgJyNmZjZiN2EnXG4gICAgICApO1xuICAgICAgdGhpcy5jaGVja0dhbWVPdmVyT3JBY3RBZHZhbmNlKCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgICB0aGlzLnB1c2hTdGF0ZVNuYXBzaG90KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgbGV0IGdyYWRlOiBUaW1pbmdHcmFkZSA9ICdHT09EJztcbiAgICBsZXQgYmFzZVB0cyA9IDE0MDtcbiAgICBpZiAoZGlmZiA8PSAwLjE4KSB7XG4gICAgICBncmFkZSA9ICdQRVJGRUNUJztcbiAgICAgIGJhc2VQdHMgPSAzMDA7XG4gICAgICB0aGlzLnBlcmZlY3RDb3VudCsrO1xuICAgICAgdGhpcy5zZXRQeXJvUG9zZSgzLCAnY2VsZWJyYXRlJywgMC41NSk7XG4gICAgfSBlbHNlIGlmIChkaWZmIDw9IDAuMzgpIHtcbiAgICAgIGdyYWRlID0gJ0dSRUFUJztcbiAgICAgIGJhc2VQdHMgPSAyMjA7XG4gICAgICB0aGlzLmdyZWF0Q291bnQrKztcbiAgICB9IGVsc2Uge1xuICAgICAgZ3JhZGUgPSAnR09PRCc7XG4gICAgICBiYXNlUHRzID0gMTUwO1xuICAgICAgdGhpcy5nb29kQ291bnQrKztcbiAgICB9XG5cbiAgICBpZiAoaXNEcmlmdGVkKSB7XG4gICAgICBncmFkZSA9ICdEUklGVEVEJztcbiAgICAgIGJhc2VQdHMgPSBNYXRoLnJvdW5kKGJhc2VQdHMgKiAwLjQ1KTtcbiAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbWJvKys7XG4gICAgICB0aGlzLm1heENvbWJvID0gTWF0aC5tYXgodGhpcy5tYXhDb21ibywgdGhpcy5jb21ibyk7XG4gICAgICB0aGlzLm92ZXJsb2FkQ2hhcmdlID0gTWF0aC5taW4oMTAwLCB0aGlzLm92ZXJsb2FkQ2hhcmdlICsgKGdyYWRlID09PSAnUEVSRkVDVCcgPyAxNiA6IDExKSk7XG4gICAgICBpZiAodGhpcy5jb21ibyA+IDAgJiYgdGhpcy5jb21ibyAlIDMgPT09IDApIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X2NvbWJvJywgMC42KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBtdWx0ID0gdGhpcy5nZXRNdWx0aXBsaWVyKCk7XG4gICAgY29uc3Qgc2hpZWxkQm9udXMgPSB0aGlzLndpbmRBY3RpdmUgJiYgdGhpcy5zaGllbGRBY3RpdmUgPyA2MCA6IDA7XG4gICAgY29uc3Qgb3ZlcmxvYWRCb251cyA9IHRoaXMub3ZlcmxvYWRBY3RpdmUgPyAxLjUgOiAxLjA7XG4gICAgY29uc3QgZ2FpbmVkID0gTWF0aC5yb3VuZCgoYmFzZVB0cyAqIG11bHQgKyBzaGllbGRCb251cykgKiBvdmVybG9hZEJvbnVzKTtcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcbiAgICBjdWUucmVzdWx0ID0gZ3JhZGU7XG5cbiAgICB0aGlzLnNwYXduUm9ja2V0KHNhbHQsIGdyYWRlLCBpc0RyaWZ0ZWQpO1xuXG4gICAgaWYgKGlzRHJpZnRlZCkge1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soYFdJTkQgRFJJRlQhICske2dhaW5lZH0gIChEZXBsb3kgU2hpZWxkIFtRXSlgLCAnIzhhZDhmZicpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzaGllbGRUYWcgPSBzaGllbGRCb251cyA+IDAgPyAnICtTSElFTEQnIDogJyc7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhgJHtncmFkZX0hICske2dhaW5lZH0ke3NoaWVsZFRhZ31gLCBzYWx0LmhleCk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja0dhbWVPdmVyT3JBY3RBZHZhbmNlKCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgIHRoaXMucHVzaFN0YXRlU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcih0aGlzLmNvbWJvIC8gMykpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJvY2tldChzYWx0OiBNZXRhbFNhbHQsIGdyYWRlOiBUaW1pbmdHcmFkZSwgZHJpZnRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMubGF5b3V0Lm1vcnRhclg7XG4gICAgY29uc3Qgc3RhcnRZID0gdGhpcy5sYXlvdXQubW9ydGFyWSAtIDY4ICogdGhpcy5sYXlvdXQuYmFyZ2VTY2FsZTtcbiAgICBjb25zdCB0YXJnZXRZID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKFxuICAgICAgdGhpcy5sYXlvdXQuaCAqIDAuMTYsXG4gICAgICB0aGlzLmxheW91dC5oICogMC4zNFxuICAgICk7XG4gICAgY29uc3QgbWF4QWdlID0gMC41NjtcbiAgICBjb25zdCB0YXJnZXRYID0gZHJpZnRlZFxuICAgICAgPyBNYXRoLm1pbih0aGlzLmxheW91dC53IC0gODAsIHN0YXJ0WCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyNjAsIDM5MCkpXG4gICAgICA6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih0aGlzLmxheW91dC53ICogMC4yOCwgdGhpcy5sYXlvdXQudyAqIDAuNjgpO1xuXG4gICAgY29uc3QgdnggPSAodGFyZ2V0WCAtIHN0YXJ0WCkgLyBtYXhBZ2U7XG4gICAgY29uc3QgdnkgPSAodGFyZ2V0WSAtIHN0YXJ0WSkgLyBtYXhBZ2U7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHN0YXJ0WCwgc3RhcnRZLCAnc3Bhcmtfc3RhcicpXG4gICAgICAuc2V0VGludChzYWx0LmNvbG9yTnVtKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0U2NhbGUoMC45NSlcbiAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICB0aGlzLnJvY2tldHMucHVzaCh7XG4gICAgICBzYWx0LFxuICAgICAgeDogc3RhcnRYLFxuICAgICAgeTogc3RhcnRZLFxuICAgICAgdngsXG4gICAgICB2eSxcbiAgICAgIHRhcmdldFksXG4gICAgICBhZ2U6IDAsXG4gICAgICBtYXhBZ2UsXG4gICAgICBkcmlmdGVkLFxuICAgICAgZ3JhZGUsXG4gICAgICBzcHJpdGUsXG4gICAgICB0cmFpbFRpbWVyOiAwLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXRvbmF0ZVJvY2tldChyb2NrZXQ6IEFjdGl2ZVJvY2tldCk6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgc2FsdCwgZ3JhZGUsIGRyaWZ0ZWQgfSA9IHJvY2tldDtcbiAgICBjb25zdCBpc1N0cm9uZyA9IGdyYWRlID09PSAnUEVSRkVDVCcgfHwgZ3JhZGUgPT09ICdHUkVBVCc7XG4gICAgY29uc3Qgb3V0ZXJDb3VudCA9IGdyYWRlID09PSAnV1JPTkcnID8gMjAgOiBpc1N0cm9uZyA/IDQ4IDogMzQ7XG4gICAgY29uc3QgaW5uZXJDb3VudCA9IGdyYWRlID09PSAnV1JPTkcnID8gMTAgOiAyMDtcblxuICAgIGF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9ib29tJywgZ3JhZGUgPT09ICdXUk9ORycgPyAwLjM1IDogMC43MiwgUGhhc2VyLk1hdGguQmV0d2VlbigtOTAsIDkwKSk7XG5cbiAgICAvLyBEaXNtaXNzIGFjdCBpbnRybyBiYW5uZXIgZWFybHkgaWYgcGxheWVyIHN0YXJ0cyBmaXJpbmcgcmlnaHQgYXdheVxuICAgIGlmICh0aGlzLmFjdEJhbm5lci5hbHBoYSA+IDAuMSkge1xuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuYWN0QmFubmVyKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IHRoaXMuYWN0QmFubmVyLCBhbHBoYTogMCwgZHVyYXRpb246IDI0MCB9KTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgc2t5IGZsYXNoICYgcmFkaWFudCBibG9vbSBoYWxvIGF0IGRldG9uYXRpb24gY2VudGVyXG4gICAgdGhpcy5mbGFzaFJlY3Quc2V0RmlsbFN0eWxlKHNhbHQuY29sb3JOdW0sIGdyYWRlID09PSAnV1JPTkcnID8gMC4wOCA6IDAuMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZmxhc2hSZWN0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMzIwLFxuICAgIH0pO1xuICAgIGNvbnN0IGNvcmVIYWxvID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4LCB5LCAnc3BhcmtfZ2xvdycpXG4gICAgICAuc2V0VGludChzYWx0LmNvbG9yTnVtKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0U2NhbGUoaXNTdHJvbmcgPyAyLjQgOiAxLjgpXG4gICAgICAuc2V0QWxwaGEoMC44NSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvcmVIYWxvLFxuICAgICAgc2NhbGU6IGlzU3Ryb25nID8gNC4yIDogMy4yLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gY29yZUhhbG8uZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgaWYgKGlzU3Ryb25nKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDAzKTtcbiAgICB9XG5cbiAgICAvLyBPdXRlciBjaHJ5c2FudGhlbXVtIHJpbmdcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG91dGVyQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIG91dGVyQ291bnQgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTAuMDgsIDAuMDgpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oaXNTdHJvbmcgPyAxMjUgOiA5NSwgaXNTdHJvbmcgPyAyNDUgOiAxODUpO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgaSAlIDMgPT09IDAgPyAnc3Bhcmtfc3RhcicgOiAnc3BhcmtfZ2xvdycpXG4gICAgICAgIC5zZXRUaW50KGkgJSA0ID09PSAwID8gc2FsdC5hY2NlbnROdW0gOiBzYWx0LmNvbG9yTnVtKVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldFNjYWxlKGlzU3Ryb25nID8gMC42MiA6IDAuNTIpXG4gICAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQgKyAoZHJpZnRlZCA/IDY1IDogMCksXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDIyLFxuICAgICAgICBncmF2aXR5OiA3OCxcbiAgICAgICAgZHJhZzogMC45ODIsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDIuMiksXG4gICAgICAgIGJhc2VTY2FsZTogaXNTdHJvbmcgPyAwLjYyIDogMC41MixcbiAgICAgICAgdHdpbmtsZTogaSAlIDIgPT09IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBJbm5lciBicmlnaHQgc3Ryb2JlIGNvcmVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGlubmVyQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGlubmVyQ291bnQ7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig0MCwgMTA1KTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksICdzcGFya19zdGFyJylcbiAgICAgICAgLnNldFRpbnQoMHhmZmZmZmYpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0U2NhbGUoMC40NilcbiAgICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBncmF2aXR5OiAzNixcbiAgICAgICAgZHJhZzogMC45NyxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNzUsIDEuMTUpLFxuICAgICAgICBiYXNlU2NhbGU6IDAuNDYsXG4gICAgICAgIHR3aW5rbGU6IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBRdWFudHVtIFNwZWN0cmFsIEJhcmNvZGUgQ2FsbG91dCBiZXNpZGUgdGhlIGJ1cnN0IVxuICAgIHRoaXMuc3Bhd25TcGVjdHJhbENhbGxvdXQoeCwgeSwgc2FsdCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BlY3RyYWxDYWxsb3V0KGJ1cnN0WDogbnVtYmVyLCBidXJzdFk6IG51bWJlciwgc2FsdDogTWV0YWxTYWx0KTogdm9pZCB7XG4gICAgLy8gS2VlcCAxIGNhbGxvdXQgb24gY29tcGFjdCBzY3JlZW5zLCBtYXggMiBjbGVhbmx5IHNlcGFyYXRlZCBvbiBkZXNrdG9wXG4gICAgY29uc3QgbWF4Q2FsbG91dHMgPSB0aGlzLmxheW91dC5jb21wYWN0ID8gMSA6IDI7XG4gICAgd2hpbGUgKHRoaXMuY2FsbG91dHMubGVuZ3RoID49IG1heENhbGxvdXRzKSB7XG4gICAgICBjb25zdCBvbGRlc3QgPSB0aGlzLmNhbGxvdXRzLnNoaWZ0KCk7XG4gICAgICBvbGRlc3Q/LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgY29uc3QgY2FyZFcgPSB0aGlzLmxheW91dC5jb21wYWN0ID8gMjM2IDogMjcyO1xuICAgIGNvbnN0IGNhcmRIID0gdGhpcy5sYXlvdXQuY29tcGFjdCA/IDc0IDogODQ7XG4gICAgY29uc3QgY3ggPSBQaGFzZXIuTWF0aC5DbGFtcChidXJzdFggKyA2MCwgY2FyZFcgKiAwLjUgKyAxNiwgdGhpcy5sYXlvdXQudyAtIGNhcmRXICogMC41IC0gMTYpO1xuICAgIGNvbnN0IGN5ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBidXJzdFksXG4gICAgICAodGhpcy5sYXlvdXQuY29tcGFjdCA/IDU4IDogNjYpICsgY2FyZEggKiAwLjUsXG4gICAgICB0aGlzLmxheW91dC50cmFja1kgLSBjYXJkSCAqIDAuNSAtIDI2XG4gICAgKTtcblxuICAgIGNvbnN0IGNvbnQgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGN5KS5zZXREZXB0aCgxOCk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDA3MGQyNCwgMC45KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDEuOCwgc2FsdC5jb2xvck51bSwgMC45Mik7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMCk7XG5cbiAgICAvLyBIZWFkZXI6IEVsZW1lbnQgKyBDb2xvciArIG5tXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLWNhcmRXIC8gMiArIDEyLCAtY2FyZEggLyAyICsgOSwgYCR7c2FsdC5zeW1ib2x9IFx1MDBCNyAke3NhbHQuY29sb3JOYW1lLnRvVXBwZXJDYXNlKCl9ICgke3NhbHQud2F2ZWxlbmd0aE5tfSBubSlgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAnMTJweCcgOiAnMTMuNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBzYWx0LmhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgLy8gUXVhbnR1bSBqdW1wIGVxdWF0aW9uIChmaXRzIGNvbWZvcnRhYmx5IGluc2lkZSBjYXJkVylcbiAgICBjb25zdCBqdW1wID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC1jYXJkVyAvIDIgKyAxMiwgLWNhcmRIIC8gMiArICh0aGlzLmxheW91dC5jb21wYWN0ID8gMjYgOiAyOSksIGBcdTAzOTRFID0gaGYgfCAke3NhbHQucXVhbnR1bUp1bXB9ICgke3NhbHQuZGVsdGFFdn0pYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiB0aGlzLmxheW91dC5jb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNkYmU4ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAvLyBTcGVjdHJhbCBCYXJjb2RlIFN0cmlwICg0MDBubSAtIDcwMG5tKVxuICAgIGNvbnN0IGJhclcgPSBjYXJkVyAtIDI0O1xuICAgIGNvbnN0IGJhckggPSB0aGlzLmxheW91dC5jb21wYWN0ID8gMTYgOiAyMDtcbiAgICBjb25zdCBiYXJYID0gLWNhcmRXIC8gMiArIDEyO1xuICAgIGNvbnN0IGJhclkgPSBjYXJkSCAvIDIgLSBiYXJIIC0gOTtcblxuICAgIGJnLmZpbGxTdHlsZSgweDAzMDUwZCwgMSk7XG4gICAgYmcuZmlsbFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCk7XG4gICAgYmcubGluZVN0eWxlKDEsIDB4M2I0ZDdkLCAwLjgpO1xuICAgIGJnLnN0cm9rZVJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCk7XG5cbiAgICAvLyBEcmF3IGVhY2ggY2hhcmFjdGVyaXN0aWMgZW1pc3Npb24gbGluZVxuICAgIGZvciAoY29uc3Qgbm0gb2Ygc2FsdC5zcGVjdHJhbExpbmVzKSB7XG4gICAgICBjb25zdCBmcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAoKG5tIC0gMzkwKSAvIDMxMCwgMC4wMywgMC45Nyk7XG4gICAgICBjb25zdCBseCA9IGJhclggKyBmcmFjICogYmFyVztcbiAgICAgIGNvbnN0IGNvbCA9IHdhdmVsZW5ndGhUb0NvbG9yTnVtKG5tKTtcbiAgICAgIGJnLmZpbGxTdHlsZShjb2wsIDAuMzgpO1xuICAgICAgYmcuZmlsbFJlY3QobHggLSA0LCBiYXJZICsgMSwgOCwgYmFySCAtIDIpO1xuICAgICAgYmcuZmlsbFN0eWxlKGNvbCwgMSk7XG4gICAgICBiZy5maWxsUmVjdChseCAtIDEuNSwgYmFyWSArIDEsIDMsIGJhckggLSAyKTtcbiAgICB9XG5cbiAgICBjb250LmFkZChbYmcsIHRpdGxlLCBqdW1wXSk7XG4gICAgY29udC5zZXRTY2FsZSgwLjg2KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY29udCxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDE2MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5jYWxsb3V0cy5wdXNoKHsgY29udGFpbmVyOiBjb250LCBhZ2U6IDAsIG1heEFnZTogMy4xIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5leHRDdWUoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0ID0gRkVTVElWQUxfQUNUU1t0aGlzLmFjdEluZGV4XTtcbiAgICBpZiAoIWFjdCB8fCB0aGlzLmFjdEN1ZXNTcGF3bmVkID49IGFjdC5jdWVDb3VudCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2FsdElkID0gYWN0LnNhbHRzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGFjdC5zYWx0cy5sZW5ndGgpXTtcbiAgICBjb25zdCBjdWU6IEZlc3RpdmFsQ3VlID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEN1ZUlkKyssXG4gICAgICBzYWx0SWQsXG4gICAgICBzcGF3blRpbWU6IHRoaXMuc2ltVGltZSxcbiAgICAgIHRhcmdldFRpbWU6IHRoaXMuc2ltVGltZSArIGFjdC50cmF2ZWxUaW1lU2VjLFxuICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgaXNGaW5hbGU6IHRoaXMuYWN0SW5kZXggPT09IEZFU1RJVkFMX0FDVFMubGVuZ3RoIC0gMSAmJiB0aGlzLmFjdEN1ZXNTcGF3bmVkID09PSBhY3QuY3VlQ291bnQgLSAxLFxuICAgIH07XG5cbiAgICB0aGlzLmN1ZXMucHVzaChjdWUpO1xuICAgIHRoaXMuYWN0Q3Vlc1NwYXduZWQrKztcbiAgICB0aGlzLmNyZWF0ZUN1ZVZpc3VhbChjdWUpO1xuXG4gICAgLy8gT2NjYXNpb25hbCBkb3VibGUtc2hlbGwgcmh5dGhtaWMgYnVyc3QgaW4gQWN0cyAyICYgM1xuICAgIGlmIChcbiAgICAgIHRoaXMuYWN0Q3Vlc1NwYXduZWQgPCBhY3QuY3VlQ291bnQgJiZcbiAgICAgIE1hdGgucmFuZG9tKCkgPCBhY3QuZG91YmxlU2hlbGxDaGFuY2VcbiAgICApIHtcbiAgICAgIHRoaXMubmV4dFNwYXduVGltZSA9IHRoaXMuc2ltVGltZSArIGFjdC5iYXNlSW50ZXJ2YWxTZWMgKiAwLjYyO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm5leHRTcGF3blRpbWUgPSB0aGlzLnNpbVRpbWUgKyBhY3QuYmFzZUludGVydmFsU2VjO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ3VlVmlzdWFsKGN1ZTogRmVzdGl2YWxDdWUpOiB2b2lkIHtcbiAgICBjb25zdCBzYWx0ID0gU0FMVF9NQVBbY3VlLnNhbHRJZF07XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMubGF5b3V0LmNvbXBhY3Q7XG4gICAgY29uc3QgcHcgPSBjb21wYWN0ID8gMTA4IDogMTMwO1xuICAgIGNvbnN0IHBoID0gY29tcGFjdCA/IDM2IDogNDQ7XG5cbiAgICBjb25zdCBjb250ID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMubGF5b3V0LnNwYXduWCwgdGhpcy5sYXlvdXQudHJhY2tZKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MGQxNzNkLCAwLjk2KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXB3IC8gMiwgLXBoIC8gMiwgcHcsIHBoLCBwaCAvIDIpO1xuICAgIGJnLmxpbmVTdHlsZSgyLjIsIHNhbHQuY29sb3JOdW0sIDAuOTgpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wdyAvIDIsIC1waCAvIDIsIHB3LCBwaCwgcGggLyAyKTtcblxuICAgIC8vIEdsb3dpbmcgY29sb3Igb3JiXG4gICAgYmcuZmlsbFN0eWxlKHNhbHQuY29sb3JOdW0sIDEpO1xuICAgIGJnLmZpbGxDaXJjbGUoLXB3IC8gMiArIDE4LCAwLCBjb21wYWN0ID8gOSA6IDExKTtcbiAgICBiZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNTUpO1xuICAgIGJnLmZpbGxDaXJjbGUoLXB3IC8gMiArIDE1LCAtMywgY29tcGFjdCA/IDMgOiAzLjUpO1xuXG4gICAgY29uc3QgY29sb3JMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtcHcgLyAyICsgMzQsIGNvbXBhY3QgPyAtNiA6IC04LCBzYWx0LmNvbG9yTmFtZS50b1VwcGVyQ2FzZSgpLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTAuNXB4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3Qgbm1MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtcHcgLyAyICsgMzQsIGNvbXBhY3QgPyA3IDogOSwgYCR7c2FsdC53YXZlbGVuZ3RoTm19IG5tYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzkuNXB4JyA6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IHNhbHQuaGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnQuYWRkKFtiZywgY29sb3JMYWJlbCwgbm1MYWJlbF0pO1xuICAgIHRoaXMuY3VlTGF5ZXIuYWRkKGNvbnQpO1xuICAgIHRoaXMuY3VlVmlzdWFscy5zZXQoY3VlLmlkLCBjb250KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlQ3VlVmlzdWFsKGN1ZUlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB2aXMgPSB0aGlzLmN1ZVZpc3VhbHMuZ2V0KGN1ZUlkKTtcbiAgICBpZiAodmlzKSB7XG4gICAgICB2aXMuZGVzdHJveSgpO1xuICAgICAgdGhpcy5jdWVWaXN1YWxzLmRlbGV0ZShjdWVJZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobXNnOiBzdHJpbmcsIGNvbG9ySGV4OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dC5zZXRUZXh0KG1zZyk7XG4gICAgdGhpcy5mZWVkYmFja1RleHQuc2V0Q29sb3IoY29sb3JIZXgpO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldEFscGhhKDEpO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldFkodGhpcy5sYXlvdXQudHJhY2tZIC0gKHRoaXMubGF5b3V0LmNvbXBhY3QgPyA0MiA6IDU0KSk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuZmVlZGJhY2tUZXh0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5mZWVkYmFja1RleHQsXG4gICAgICB5OiB0aGlzLmZlZWRiYWNrVGV4dC55IC0gMTgsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMjUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QWN0QmFubmVyKHRpdGxlOiBzdHJpbmcsIHN1YnRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmFjdEJhbm5lci5zZXRUZXh0KGAke3RpdGxlfVxcbiR7c3VidGl0bGV9YCk7XG4gICAgdGhpcy5hY3RCYW5uZXIuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuYWN0QmFubmVyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5hY3RCYW5uZXIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGRlbGF5OiAxOTAwLFxuICAgICAgZHVyYXRpb246IDcwMCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkVGV4dHMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0ID0gRkVTVElWQUxfQUNUU1t0aGlzLmFjdEluZGV4XSA/PyBGRVNUSVZBTF9BQ1RTW0ZFU1RJVkFMX0FDVFMubGVuZ3RoIC0gMV07XG4gICAgY29uc3Qgcm9tYW4gPSBbJ0knLCAnSUknLCAnSUlJJ11bdGhpcy5hY3RJbmRleF0gPz8gJ0lJSSc7XG4gICAgdGhpcy5hY3RUZXh0LnNldFRleHQoYEFDVCAke3JvbWFufSAvIElJSWApO1xuICAgIHRoaXMucHJvZ3Jlc3NUZXh0LnNldFRleHQoYCR7dGhpcy5hY3RDdWVzUmVzb2x2ZWR9IC8gJHthY3QuY3VlQ291bnR9IFNIRUxMU2ApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZS50b0xvY2FsZVN0cmluZygpfWApO1xuXG4gICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0TXVsdGlwbGllcigpO1xuICAgIHRoaXMuY29tYm9UZXh0LnNldFRleHQodGhpcy5jb21ibyA+PSAyID8gYENPTUJPICR7dGhpcy5jb21ib30gKHgke211bHR9KWAgOiBgeCR7bXVsdH1gKTtcbiAgICB0aGlzLmNvbWJvVGV4dC5zZXRDb2xvcihtdWx0ID49IDQgPyAnI2ZmODBmNScgOiBtdWx0ID49IDIgPyAnI2ZmZDk0ZCcgOiAnI2E4YzBlYicpO1xuXG4gICAgY29uc3QgZmlsbGVkID0gJ1x1MjYwNScucmVwZWF0KE1hdGgubWF4KDAsIHRoaXMubGl2ZXMpKTtcbiAgICBjb25zdCBlbXB0eSA9ICdcdTI2MDYnLnJlcGVhdChNYXRoLm1heCgwLCA1IC0gdGhpcy5saXZlcykpO1xuICAgIHRoaXMuaHlwZVRleHQuc2V0VGV4dChgSFlQRSAke2ZpbGxlZH0ke2VtcHR5fWApO1xuICAgIHRoaXMuaHlwZVRleHQuc2V0Q29sb3IodGhpcy5saXZlcyA8PSAxID8gJyNmZjU0NjgnIDogJyNmZmQ5NWEnKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tHYW1lT3Zlck9yQWN0QWR2YW5jZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lbmRlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hTaG93KGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBhY3QgPSBGRVNUSVZBTF9BQ1RTW3RoaXMuYWN0SW5kZXhdO1xuICAgIGlmIChhY3QgJiYgdGhpcy5hY3RDdWVzUmVzb2x2ZWQgPj0gYWN0LmN1ZUNvdW50KSB7XG4gICAgICBpZiAodGhpcy5hY3RJbmRleCArIDEgPCBGRVNUSVZBTF9BQ1RTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmFjdEluZGV4Kys7XG4gICAgICAgIHRoaXMuYWN0Q3Vlc1NwYXduZWQgPSAwO1xuICAgICAgICB0aGlzLmFjdEN1ZXNSZXNvbHZlZCA9IDA7XG4gICAgICAgIHRoaXMuYWN0VHJhbnNpdGlvblRpbWVyID0gMi40O1xuICAgICAgICB0aGlzLm5leHRTcGF3blRpbWUgPSB0aGlzLnNpbVRpbWUgKyAyLjY7XG4gICAgICAgIHRoaXMubmV4dFdpbmRUaW1lID0gdGhpcy5zaW1UaW1lICsgRkVTVElWQUxfQUNUU1t0aGlzLmFjdEluZGV4XS53aW5kSW50ZXJ2YWxTZWMgKiAwLjc1O1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5taW4oNSwgdGhpcy5saXZlcyArIDEpOyAvLyBSZXN0b3JlIDEgaHlwZSBzdGFyIGJldHdlZW4gYWN0c1xuICAgICAgICB0aGlzLnNldFB5cm9Qb3NlKDMsICdjZWxlYnJhdGUnLCAwLjkpO1xuICAgICAgICBhdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfY29tYm8nLCAwLjc1KTtcbiAgICAgICAgdGhpcy5yZWRyYXdTYWx0SmFycygpO1xuICAgICAgICB0aGlzLnNob3dBY3RCYW5uZXIoXG4gICAgICAgICAgRkVTVElWQUxfQUNUU1t0aGlzLmFjdEluZGV4XS50aXRsZSxcbiAgICAgICAgICBGRVNUSVZBTF9BQ1RTW3RoaXMuYWN0SW5kZXhdLnN1YnRpdGxlXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDb21wbGV0ZWQgYWxsIDMgYWN0cyEgQnJpZWYgZGVsYXkgdG8gZW5qb3kgZmluYWwgYnVyc3QgdGhlbiB0cmFuc2l0aW9uIHRvIFN1bW1hcnlTY2VuZVxuICAgICAgICB0aGlzLmVuZGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE2MDAsICgpID0+IHRoaXMuZmluaXNoU2hvdyh0cnVlKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTaG93KGNvbXBsZXRlZFNob3c6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmVuZGVkID0gdHJ1ZTtcbiAgICBhdWRpby5zZXRPdmVybG9hZFJhdGUoZmFsc2UpO1xuXG4gICAgY29uc3QgdG90YWxBdHRlbXB0ZWQgPSBNYXRoLm1heCgxLCB0aGlzLnRvdGFsQ3Vlc1Jlc29sdmVkKTtcbiAgICBjb25zdCBoaXRzID0gdGhpcy5wZXJmZWN0Q291bnQgKyB0aGlzLmdyZWF0Q291bnQgKyB0aGlzLmdvb2RDb3VudDtcbiAgICBjb25zdCBhY2N1cmFjeSA9IE1hdGgucm91bmQoKGhpdHMgLyB0b3RhbEF0dGVtcHRlZCkgKiAxMDApO1xuICAgIGNvbnN0IHRyb3BoeSA9IGNvbXB1dGVUcm9waHlUaWVyKHRoaXMuc2NvcmUsIGFjY3VyYWN5LCBjb21wbGV0ZWRTaG93KTtcblxuICAgIGNvbnN0IHByZXZIaWdoID0gZ2V0Q2FjaGVkU2F2ZSgpLmhpZ2hTY29yZTtcbiAgICBjb25zdCBmaW5hbEhpZ2ggPSBNYXRoLm1heChwcmV2SGlnaCwgdGhpcy5zY29yZSk7XG5cbiAgICB2b2lkIHBlcnNpc3RTYXZlKHtcbiAgICAgIGhpZ2hTY29yZTogZmluYWxIaWdoLFxuICAgICAgYmVzdEFjY3VyYWN5OiBhY2N1cmFjeSxcbiAgICAgIGJlc3RUcm9waHk6IHRyb3BoeSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHN1bW1hcnk6IFNob3dTdW1tYXJ5RGF0YSA9IHtcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBmaW5hbEhpZ2gsXG4gICAgICBhY2N1cmFjeSxcbiAgICAgIG1heENvbWJvOiB0aGlzLm1heENvbWJvLFxuICAgICAgcGVyZmVjdENvdW50OiB0aGlzLnBlcmZlY3RDb3VudCxcbiAgICAgIGdyZWF0Q291bnQ6IHRoaXMuZ3JlYXRDb3VudCxcbiAgICAgIGdvb2RDb3VudDogdGhpcy5nb29kQ291bnQsXG4gICAgICBtaXNzQ291bnQ6IHRoaXMubWlzc0NvdW50LFxuICAgICAgdG90YWxDdWVzOiB0aGlzLnRvdGFsQ3Vlc1Jlc29sdmVkLFxuICAgICAgYWN0c0NvbXBsZXRlZDogY29tcGxldGVkU2hvdyA/IEZFU1RJVkFMX0FDVFMubGVuZ3RoIDogdGhpcy5hY3RJbmRleCxcbiAgICAgIGNvbXBsZXRlZFNob3csXG4gICAgICB0cm9waHksXG4gICAgfTtcblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1N1bW1hcnlTY2VuZScsIHN1bW1hcnkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMucHJldlBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICghdGhpcy5yZWZPcGVuICYmICF0aGlzLmVuZGVkKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMudHJ5TGF1bmNoUm9ja2V0KCk7IC8vIEFcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSB8fCBqdXN0UHJlc3NlZCgyKSkgdGhpcy50cnlBY3RpdmF0ZVNoaWVsZCgpOyAvLyBCIG9yIFhcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgzKSkgdGhpcy50cnlBY3RpdmF0ZU92ZXJsb2FkKCk7IC8vIFlcbiAgICAgIGlmIChqdXN0UHJlc3NlZCg0KSB8fCBqdXN0UHJlc3NlZCgxNCkpIHtcbiAgICAgICAgLy8gTEIgLyBELWxlZnRcbiAgICAgICAgY29uc3QgY3VyID0gTUVUQUxfU0FMVFMuZmluZEluZGV4KChzKSA9PiBzLmlkID09PSB0aGlzLnBhY2tlZFNhbHQpO1xuICAgICAgICBjb25zdCBuZXh0ID0gKGN1ciAtIDEgKyBNRVRBTF9TQUxUUy5sZW5ndGgpICUgTUVUQUxfU0FMVFMubGVuZ3RoO1xuICAgICAgICB0aGlzLnNlbGVjdFNhbHQoTUVUQUxfU0FMVFNbbmV4dF0uaWQsIGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIGlmIChqdXN0UHJlc3NlZCg1KSB8fCBqdXN0UHJlc3NlZCgxNSkpIHtcbiAgICAgICAgLy8gUkIgLyBELXJpZ2h0XG4gICAgICAgIGNvbnN0IGN1ciA9IE1FVEFMX1NBTFRTLmZpbmRJbmRleCgocykgPT4gcy5pZCA9PT0gdGhpcy5wYWNrZWRTYWx0KTtcbiAgICAgICAgY29uc3QgbmV4dCA9IChjdXIgKyAxKSAlIE1FVEFMX1NBTFRTLmxlbmd0aDtcbiAgICAgICAgdGhpcy5zZWxlY3RTYWx0KE1FVEFMX1NBTFRTW25leHRdLmlkLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2UGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiLnByZXNzZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLnJlZk9wZW4pIHJldHVybjtcblxuICAgIHRoaXMucmVhbFRpbWUgKz0gZHQ7XG4gICAgY29uc3QgdGltZVNjYWxlID0gdGhpcy5vdmVybG9hZEFjdGl2ZSA/IDAuNDUgOiAxLjA7XG4gICAgY29uc3Qgc2NhbGVkRHQgPSBkdCAqIHRpbWVTY2FsZTtcbiAgICB0aGlzLnNpbVRpbWUgKz0gc2NhbGVkRHQ7XG5cbiAgICAvLyBHZW50bGUgc2lkZS1zY3JvbGxpbmcgaGFyYm9yICYgYmFyZ2UgYm9iXG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSAodGhpcy53aW5kQWN0aXZlID8gNDIgOiAxNikgKiBzY2FsZWREdDtcbiAgICBjb25zdCBib2JEZWx0YSA9XG4gICAgICBNYXRoLnNpbih0aGlzLnJlYWxUaW1lICogMi4xKSAqIDMuMCAtIE1hdGguc2luKCh0aGlzLnJlYWxUaW1lIC0gZHQpICogMi4xKSAqIDMuMDtcbiAgICB0aGlzLmJhcmdlLnkgKz0gYm9iRGVsdGE7XG4gICAgdGhpcy5weXJvLnkgKz0gYm9iRGVsdGE7XG4gICAgdGhpcy5tb3J0YXIueSArPSBib2JEZWx0YTtcbiAgICB0aGlzLnBhY2tlZEdsb3cueSArPSBib2JEZWx0YTtcbiAgICB0aGlzLnBhY2tlZExhYmVsLnkgKz0gYm9iRGVsdGE7XG4gICAgdGhpcy5wYWNrZWRHbG93LnNldEFscGhhKDAuNTUgKyBNYXRoLnNpbih0aGlzLnJlYWxUaW1lICogNikgKiAwLjIpO1xuXG4gICAgLy8gUmVzZXQgcHlyb3RlY2huaWNpYW4gcG9zZSBhZnRlciBhY3Rpb24gdGltZXJcbiAgICBpZiAodGhpcy5wb3NlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnBvc2VUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnBvc2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucHlyby5zZXRGcmFtZSgwKTtcbiAgICAgICAgdGhpcy5jdXJyZW50UG9zZSA9ICdpZGxlJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUaW1lcnMgZm9yIFNoaWVsZCAmIE92ZXJsb2FkXG4gICAgaWYgKHRoaXMuc2hpZWxkQWN0aXZlKSB7XG4gICAgICB0aGlzLnNoaWVsZFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc2hpZWxkVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnNoaWVsZEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNoaWVsZFRpbWVyID0gMDtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2hpZWxkQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnNoaWVsZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRDb29sZG93biAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5vdmVybG9hZEFjdGl2ZSkge1xuICAgICAgdGhpcy5vdmVybG9hZFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMub3ZlcmxvYWRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMub3ZlcmxvYWRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5vdmVybG9hZFRpbWVyID0gMDtcbiAgICAgICAgYXVkaW8uc2V0T3ZlcmxvYWRSYXRlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXaW5kIGd1c3Qgc2NoZWR1bGluZ1xuICAgIGlmICghdGhpcy5lbmRlZCkge1xuICAgICAgY29uc3QgYWN0ID0gRkVTVElWQUxfQUNUU1t0aGlzLmFjdEluZGV4XTtcbiAgICAgIGlmICghdGhpcy53aW5kQWN0aXZlICYmICF0aGlzLndpbmRXYXJuaW5nICYmIHRoaXMuc2ltVGltZSA+PSB0aGlzLm5leHRXaW5kVGltZSkge1xuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGFjdC53aW5kQ2hhbmNlKSB7XG4gICAgICAgICAgdGhpcy53aW5kV2FybmluZyA9IHRydWU7XG4gICAgICAgICAgdGhpcy53aW5kVGltZXIgPSAxLjY1O1xuICAgICAgICAgIHRoaXMud2luZEJhbm5lci5zZXRUZXh0KCdIQVJCT1IgV0lORCBHVVNUIElOQ09NSU5HIFx1MjAxNCBERVBMT1kgU0hJRUxEIFtRXSEnKTtcbiAgICAgICAgICB0aGlzLndpbmRCYW5uZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm5leHRXaW5kVGltZSA9IHRoaXMuc2ltVGltZSArIGFjdC53aW5kSW50ZXJ2YWxTZWMgKiAwLjc7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy53aW5kV2FybmluZykge1xuICAgICAgICB0aGlzLndpbmRUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMud2luZFRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLndpbmRXYXJuaW5nID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy53aW5kQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLndpbmRUaW1lciA9IDQuNjtcbiAgICAgICAgICBhdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfd2luZCcsIDAuNTUpO1xuICAgICAgICAgIHRoaXMud2luZEJhbm5lci5zZXRUZXh0KFxuICAgICAgICAgICAgdGhpcy5zaGllbGRBY3RpdmVcbiAgICAgICAgICAgICAgPyAnV0lORCBHVVNUIERFRkxFQ1RFRCBCWSBBVE1PU1BIRVJJQyBTSElFTEQhJ1xuICAgICAgICAgICAgICA6ICdXSU5EIEdVU1QgQUNUSVZFIFx1MjAxNCBST0NLRVRTIFdJTEwgRFJJRlQhJ1xuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy5zZWVkV2luZFN0cmVha3MoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLndpbmRBY3RpdmUpIHtcbiAgICAgICAgdGhpcy53aW5kVGltZXIgLT0gZHQ7XG4gICAgICAgIHRoaXMud2luZEJhbm5lci5zZXRUZXh0KFxuICAgICAgICAgIHRoaXMuc2hpZWxkQWN0aXZlXG4gICAgICAgICAgICA/ICdXSU5EIEdVU1QgREVGTEVDVEVEIEJZIEFUTU9TUEhFUklDIFNISUVMRCEnXG4gICAgICAgICAgICA6ICdXSU5EIEdVU1QgQUNUSVZFIFx1MjAxNCBERVBMT1kgU0hJRUxEIFtRXSEnXG4gICAgICAgICk7XG4gICAgICAgIGlmICh0aGlzLndpbmRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy53aW5kQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy53aW5kQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIHRoaXMud2luZFN0cmVha3MgPSBbXTtcbiAgICAgICAgICB0aGlzLm5leHRXaW5kVGltZSA9IHRoaXMuc2ltVGltZSArIGFjdC53aW5kSW50ZXJ2YWxTZWM7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biByaHl0aG0gY3Vlc1xuICAgIGlmICghdGhpcy5lbmRlZCkge1xuICAgICAgaWYgKHRoaXMuYWN0VHJhbnNpdGlvblRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmFjdFRyYW5zaXRpb25UaW1lciAtPSBkdDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW1UaW1lID49IHRoaXMubmV4dFNwYXduVGltZSkge1xuICAgICAgICB0aGlzLnNwYXduTmV4dEN1ZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhY3RpdmUgY3VlcyBvbiB0cmFja1xuICAgIGNvbnN0IGFjdCA9IEZFU1RJVkFMX0FDVFNbdGhpcy5hY3RJbmRleF0gPz8gRkVTVElWQUxfQUNUU1swXTtcbiAgICBjb25zdCBzcGFuWCA9IHRoaXMubGF5b3V0LnNwYXduWCAtIHRoaXMubGF5b3V0LnRhcmdldFg7XG5cbiAgICBmb3IgKGNvbnN0IGN1ZSBvZiB0aGlzLmN1ZXMpIHtcbiAgICAgIGlmIChjdWUucmVzb2x2ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdGltZUxlZnQgPSBjdWUudGFyZ2V0VGltZSAtIHRoaXMuc2ltVGltZTtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIHRpbWVMZWZ0IC8gYWN0LnRyYXZlbFRpbWVTZWM7XG4gICAgICBjb25zdCB4ID0gdGhpcy5sYXlvdXQuc3Bhd25YIC0gcHJvZ3Jlc3MgKiBzcGFuWDtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuY3VlVmlzdWFscy5nZXQoY3VlLmlkKTtcbiAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgdmlzLnNldFBvc2l0aW9uKHgsIHRoaXMubGF5b3V0LnRyYWNrWSk7XG4gICAgICAgIGNvbnN0IGluV2luZG93ID0gTWF0aC5hYnModGltZUxlZnQpIDw9IDAuNDU7XG4gICAgICAgIHZpcy5zZXRTY2FsZShpbldpbmRvdyA/IDEuMDggKyBNYXRoLnNpbih0aGlzLnJlYWxUaW1lICogMTQpICogMC4wNCA6IDEuMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1pc3NlZCBjdWUgcGFzdCB0YXJnZXQgd2luZG93XG4gICAgICBpZiAodGltZUxlZnQgPCAtMC42OCkge1xuICAgICAgICBjdWUucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgICBjdWUucmVzdWx0ID0gJ01JU1NFRCc7XG4gICAgICAgIHRoaXMuYWN0Q3Vlc1Jlc29sdmVkKys7XG4gICAgICAgIHRoaXMudG90YWxDdWVzUmVzb2x2ZWQrKztcbiAgICAgICAgdGhpcy5taXNzQ291bnQrKztcbiAgICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgIHRoaXMucmVtb3ZlQ3VlVmlzdWFsKGN1ZS5pZCk7XG4gICAgICAgIGF1ZGlvLnBsYXlTZngodGhpcywgJ3NmeF9taXNzJywgMC41KTtcbiAgICAgICAgY29uc3QgZXhwZWN0ZWQgPSBTQUxUX01BUFtjdWUuc2FsdElkXTtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soYE1JU1NFRCEgJHtleHBlY3RlZC5zeW1ib2x9ID0gJHtleHBlY3RlZC5jb2xvck5hbWV9YCwgJyNmZjZiN2EnKTtcbiAgICAgICAgdGhpcy5jaGVja0dhbWVPdmVyT3JBY3RBZHZhbmNlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHJvY2tldHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yb2NrZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yb2NrZXRzW2ldO1xuICAgICAgci5hZ2UgKz0gZHQ7XG4gICAgICByLnggKz0gci52eCAqIGR0O1xuICAgICAgci55ICs9IHIudnkgKiBkdDtcbiAgICAgIHIuc3ByaXRlLnNldFBvc2l0aW9uKHIueCwgci55KTtcbiAgICAgIHIuc3ByaXRlLnNldEFuZ2xlKHIuYWdlICogNDIwKTtcblxuICAgICAgLy8gUm9ja2V0IGFzY2VuZGluZyB0cmFpbCBzcGFya3NcbiAgICAgIHIudHJhaWxUaW1lciAtPSBkdDtcbiAgICAgIGlmIChyLnRyYWlsVGltZXIgPD0gMCkge1xuICAgICAgICByLnRyYWlsVGltZXIgPSAwLjAyODtcbiAgICAgICAgY29uc3QgdHNwID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2Uoci54LCByLnksICdzcGFya19nbG93JylcbiAgICAgICAgICAuc2V0VGludChyLnNhbHQuYWNjZW50TnVtKVxuICAgICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjI0KVxuICAgICAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHNwcml0ZTogdHNwLFxuICAgICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE4LCAxOCksXG4gICAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxNSwgNDUpLFxuICAgICAgICAgIGdyYXZpdHk6IDMwLFxuICAgICAgICAgIGRyYWc6IDAuOTQsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjMsXG4gICAgICAgICAgYmFzZVNjYWxlOiAwLjI0LFxuICAgICAgICAgIHR3aW5rbGU6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHIuYWdlID49IHIubWF4QWdlKSB7XG4gICAgICAgIHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5yb2NrZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgdGhpcy5kZXRvbmF0ZVJvY2tldChyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmlyZXdvcmsgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnZ5ICs9IHMuZ3Jhdml0eSAqIGR0O1xuICAgICAgcy52eCAqPSBzLmRyYWc7XG4gICAgICBzLnZ5ICo9IHMuZHJhZztcbiAgICAgIHMuc3ByaXRlLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy5zcHJpdGUueSArPSBzLnZ5ICogZHQ7XG4gICAgICBjb25zdCBmcmFjID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgY29uc3QgdHdpbmtsZUFscGhhID0gcy50d2lua2xlID8gMC43MiArIE1hdGguc2luKHRoaXMucmVhbFRpbWUgKiAyOCArIGkpICogMC4yOCA6IDE7XG4gICAgICBzLnNwcml0ZS5zZXRBbHBoYSgoMSAtIGZyYWMpICogdHdpbmtsZUFscGhhKTtcbiAgICAgIHMuc3ByaXRlLnNldFNjYWxlKHMuYmFzZVNjYWxlICogKDEgLSBmcmFjICogMC41NSkpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcGVjdHJhbCBjYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMuYWdlICs9IGR0O1xuICAgICAgaWYgKGMuYWdlID49IGMubWF4QWdlKSB7XG4gICAgICAgIGMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgaWYgKGMuYWdlID4gYy5tYXhBZ2UgLSAwLjU1KSB7XG4gICAgICAgIGMuY29udGFpbmVyLnNldEFscGhhKChjLm1heEFnZSAtIGMuYWdlKSAvIDAuNTUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbmRlciBkeW5hbWljIFZGWCBvdmVybGF5c1xuICAgIHRoaXMuZHJhd1JoeXRobVRyYWNrKCk7XG4gICAgdGhpcy5kcmF3U2hpZWxkQW5kV2luZChkdCk7XG4gICAgdGhpcy5kcmF3T3ZlcmxvYWRWaWduZXR0ZSgpO1xuICAgIHRoaXMucmVkcmF3QWN0aW9uQnV0dG9ucygpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnB1c2hTdGF0ZVNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRXaW5kU3RyZWFrcygpOiB2b2lkIHtcbiAgICB0aGlzLndpbmRTdHJlYWtzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICB0aGlzLndpbmRTdHJlYWtzLnB1c2goe1xuICAgICAgICB4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgdGhpcy5sYXlvdXQudyksXG4gICAgICAgIHk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig2NCwgdGhpcy5sYXlvdXQuaCAtIHRoaXMubGF5b3V0LndvcmtiZW5jaEggLSA0MCksXG4gICAgICAgIGxlbjogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDcwLCAxNzApLFxuICAgICAgICBzcGVlZDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQ2MCwgNzQwKSxcbiAgICAgICAgYWxwaGE6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjI4LCAwLjYyKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NoaWVsZEFuZFdpbmQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEF0bW9zcGhlcmljIFNoaWVsZCBEb21lXG4gICAgdGhpcy5zaGllbGRHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zaGllbGRBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5sYXlvdXQuYmFyZ2VYICsgMjQgKiB0aGlzLmxheW91dC5iYXJnZVNjYWxlO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmxheW91dC5iYXJnZVkgLSAxMDtcbiAgICAgIGNvbnN0IHJ4ID0gMTg1ICogdGhpcy5sYXlvdXQuYmFyZ2VTY2FsZTtcbiAgICAgIGNvbnN0IHJ5ID0gMjE1ICogdGhpcy5sYXlvdXQuYmFyZ2VTY2FsZTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4yMiArIE1hdGguc2luKHRoaXMucmVhbFRpbWUgKiA2KSAqIDAuMDY7XG5cbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmZpbGxTdHlsZSgweDQ1ZDlmZiwgcHVsc2UgKiAwLjY1KTtcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LnNsaWNlKGN4LCBjeSwgcngsIE1hdGguUEksIDAsIGZhbHNlKTtcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmxpbmVTdHlsZSgzLCAweDhlZjJmZiwgMC44OCk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmFyYyhjeCwgY3ksIHJ4LCBNYXRoLlBJLCAwLCBmYWxzZSk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmZlNDg1LCAwLjU1KTtcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5zaGllbGRHZnguYXJjKGN4LCBjeSwgcnggKiAwLjkyLCBNYXRoLlBJLCAwLCBmYWxzZSk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFN1YnRsZSB2ZXJ0aWNhbCBsYXVuY2ggY29ycmlkb3Igc2hpZWxkIGdsb3dcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmxpbmVTdHlsZSgyLCAweDZjZThmZiwgMC4zKTtcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmxpbmVCZXR3ZWVuKGN4IC0gcnggKiAwLjQ1LCBjeSAtIHJ5ICogMC43LCBjeCAtIHJ4ICogMC40NSwgNTgpO1xuICAgICAgdGhpcy5zaGllbGRHZngubGluZUJldHdlZW4oY3ggKyByeCAqIDAuNTUsIGN5IC0gcnkgKiAwLjcsIGN4ICsgcnggKiAwLjU1LCA1OCk7XG4gICAgfVxuXG4gICAgLy8gV2luZCBzdHJlYWtzXG4gICAgdGhpcy53aW5kR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMud2luZEFjdGl2ZSkge1xuICAgICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLndpbmRTdHJlYWtzKSB7XG4gICAgICAgIHN0LnggKz0gc3Quc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKHN0LnggLSBzdC5sZW4gPiB0aGlzLmxheW91dC53KSB7XG4gICAgICAgICAgc3QueCA9IC0yMDtcbiAgICAgICAgICBzdC55ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDY0LCB0aGlzLmxheW91dC5oIC0gdGhpcy5sYXlvdXQud29ya2JlbmNoSCAtIDQwKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLndpbmRHZngubGluZVN0eWxlKDIuMiwgdGhpcy5zaGllbGRBY3RpdmUgPyAweDllZjBmZiA6IDB4ZDZlZWZmLCBzdC5hbHBoYSk7XG4gICAgICAgIHRoaXMud2luZEdmeC5saW5lQmV0d2VlbihzdC54IC0gc3QubGVuLCBzdC55LCBzdC54LCBzdC55IC0gNik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3ZlcmxvYWRWaWduZXR0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsb2FkR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLm92ZXJsb2FkQWN0aXZlKSByZXR1cm47XG4gICAgY29uc3QgeyB3LCBoIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBwdWxzZSA9IDAuMTQgKyBNYXRoLnNpbih0aGlzLnJlYWxUaW1lICogNSkgKiAwLjA1O1xuICAgIHRoaXMub3ZlcmxvYWRHZngubGluZVN0eWxlKDEwLCAweGQ0N2RmZiwgcHVsc2UgKyAwLjE4KTtcbiAgICB0aGlzLm92ZXJsb2FkR2Z4LnN0cm9rZVJlY3QoNSwgNSwgdyAtIDEwLCBoIC0gMTApO1xuICAgIHRoaXMub3ZlcmxvYWRHZnguZmlsbFN0eWxlKDB4NmQxZmMyLCBwdWxzZSAqIDAuNTUpO1xuICAgIHRoaXMub3ZlcmxvYWRHZnguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gIH1cblxuICBwcml2YXRlIHB1c2hTdGF0ZVNuYXBzaG90KCk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsQXR0ZW1wdGVkID0gTWF0aC5tYXgoMSwgdGhpcy50b3RhbEN1ZXNSZXNvbHZlZCk7XG4gICAgY29uc3QgaGl0cyA9IHRoaXMucGVyZmVjdENvdW50ICsgdGhpcy5ncmVhdENvdW50ICsgdGhpcy5nb29kQ291bnQ7XG4gICAgY29uc3QgYWNjdXJhY3kgPSB0aGlzLnRvdGFsQ3Vlc1Jlc29sdmVkID09PSAwID8gMTAwIDogTWF0aC5yb3VuZCgoaGl0cyAvIHRvdGFsQXR0ZW1wdGVkKSAqIDEwMCk7XG5cbiAgICBzeW5jV2luZG93R2FtZVN0YXRlKHtcbiAgICAgIHNjcmVlbjogdGhpcy5lbmRlZCA/ICdnYW1lb3ZlcicgOiAncGxheWluZycsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBtdWx0aXBsaWVyOiB0aGlzLmdldE11bHRpcGxpZXIoKSxcbiAgICAgIGFjdDogdGhpcy5hY3RJbmRleCArIDEsXG4gICAgICBwYWNrZWRTYWx0OiB0aGlzLnBhY2tlZFNhbHQsXG4gICAgICBzaGllbGRBY3RpdmU6IHRoaXMuc2hpZWxkQWN0aXZlLFxuICAgICAgc2hpZWxkQ29vbGRvd246IE1hdGgucm91bmQodGhpcy5zaGllbGRDb29sZG93biAqIDEwKSAvIDEwLFxuICAgICAgb3ZlcmxvYWRBY3RpdmU6IHRoaXMub3ZlcmxvYWRBY3RpdmUsXG4gICAgICBvdmVybG9hZENoYXJnZTogTWF0aC5yb3VuZCh0aGlzLm92ZXJsb2FkQ2hhcmdlKSxcbiAgICAgIHdpbmRBY3RpdmU6IHRoaXMud2luZEFjdGl2ZSxcbiAgICAgIGN1ZXNSZXNvbHZlZDogdGhpcy50b3RhbEN1ZXNSZXNvbHZlZCxcbiAgICAgIGN1ZXNUb3RhbDogdGhpcy50b3RhbEN1ZXNQbGFubmVkLFxuICAgICAgYWNjdXJhY3ksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnB5cm8ueCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5weXJvLnkpLFxuICAgICAgICBwb3NlOiB0aGlzLmN1cnJlbnRQb3NlLFxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTUVUQUxfU0FMVFMgfSBmcm9tICcuLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgaGlkZVBsYXRmb3JtR2FtZXBhZCB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHN5bmNXaW5kb3dHYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZUJyaWRnZSc7XG5pbXBvcnQgeyBTaG93U3VtbWFyeURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBTdW1tYXJ5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNhcmRHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2FyZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyb3BoeUltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cm9waHlHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGhlYWRpbmdUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGllclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmNvcmVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICBwcml2YXRlIHN1bW1hcnkhOiBTaG93U3VtbWFyeURhdGE7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgX3RyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignU3VtbWFyeVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogUGFydGlhbDxTaG93U3VtbWFyeURhdGE+KTogdm9pZCB7XG4gICAgdGhpcy5fdHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgY29uc3QgcmF3ID0gZGF0YSAmJiB0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgPyBkYXRhIDoge307XG4gICAgdGhpcy5zdW1tYXJ5ID0ge1xuICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTnVtYmVyKHJhdy5zY29yZSkgOiAwLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBOdW1iZXIocmF3LmhpZ2hTY29yZSkgOiAwLFxuICAgICAgYWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShyYXcuYWNjdXJhY3kpID8gTnVtYmVyKHJhdy5hY2N1cmFjeSkgOiAwLFxuICAgICAgbWF4Q29tYm86IE51bWJlci5pc0Zpbml0ZShyYXcubWF4Q29tYm8pID8gTnVtYmVyKHJhdy5tYXhDb21ibykgOiAwLFxuICAgICAgcGVyZmVjdENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3LnBlcmZlY3RDb3VudCkgPyBOdW1iZXIocmF3LnBlcmZlY3RDb3VudCkgOiAwLFxuICAgICAgZ3JlYXRDb3VudDogTnVtYmVyLmlzRmluaXRlKHJhdy5ncmVhdENvdW50KSA/IE51bWJlcihyYXcuZ3JlYXRDb3VudCkgOiAwLFxuICAgICAgZ29vZENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3Lmdvb2RDb3VudCkgPyBOdW1iZXIocmF3Lmdvb2RDb3VudCkgOiAwLFxuICAgICAgbWlzc0NvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3Lm1pc3NDb3VudCkgPyBOdW1iZXIocmF3Lm1pc3NDb3VudCkgOiAwLFxuICAgICAgdG90YWxDdWVzOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsQ3VlcykgPyBOdW1iZXIocmF3LnRvdGFsQ3VlcykgOiAzNixcbiAgICAgIGFjdHNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcuYWN0c0NvbXBsZXRlZCkgPyBOdW1iZXIocmF3LmFjdHNDb21wbGV0ZWQpIDogMCxcbiAgICAgIGNvbXBsZXRlZFNob3c6IEJvb2xlYW4ocmF3LmNvbXBsZXRlZFNob3cpLFxuICAgICAgdHJvcGh5OiByYXcudHJvcGh5ID8/ICdQQVJUSUNJUEFOVCcsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgaGlkZVBsYXRmb3JtR2FtZXBhZCgpO1xuICAgIGF1ZGlvLnNldE92ZXJsb2FkUmF0ZShmYWxzZSk7XG4gICAgYXVkaW8ucGxheVNmeCh0aGlzLCAnc2Z4X3Ryb3BoeScsIDAuNzIpO1xuXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCAnbWlkbmlnaHRfaGFyYm9yJyk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5jYXJkR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5jYXJkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy50cm9waHlHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3BhcmtfZ2xvdycpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRUaW50KDB4ZmZkMjVhKVxuICAgICAgLnNldEFscGhhKDAuNzUpO1xuXG4gICAgdGhpcy50cm9waHlJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ29sZGVuX3Ryb3BoeScpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gVGludCB0cm9waHkgYmFzZWQgb24gZWFybmVkIHRpZXJcbiAgICBpZiAodGhpcy5zdW1tYXJ5LnRyb3BoeSA9PT0gJ1NJTFZFUicpIHtcbiAgICAgIHRoaXMudHJvcGh5SW1nLnNldFRpbnQoMHhkY2U4ZmYpO1xuICAgICAgdGhpcy50cm9waHlHbG93LnNldFRpbnQoMHg5YmM4ZmYpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdW1tYXJ5LnRyb3BoeSA9PT0gJ0JST05aRScpIHtcbiAgICAgIHRoaXMudHJvcGh5SW1nLnNldFRpbnQoMHhlMDk2NWUpO1xuICAgICAgdGhpcy50cm9waHlHbG93LnNldFRpbnQoMHhmZjk0NGQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdW1tYXJ5LnRyb3BoeSA9PT0gJ1BBUlRJQ0lQQU5UJykge1xuICAgICAgdGhpcy50cm9waHlJbWcuc2V0VGludCgweDg4OTliYik7XG4gICAgICB0aGlzLnRyb3BoeUdsb3cuc2V0VGludCgweDY2NzdhYSkuc2V0QWxwaGEoMC4zNSk7XG4gICAgfVxuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuc3VtbWFyeS5jb21wbGV0ZWRTaG93ID8gJ0ZFU1RJVkFMIEZJTkFMRSBDT01QTEVURSEnIDogJ1NIT1cgQ09OQ0xVREVEJztcbiAgICB0aGlzLmhlYWRpbmdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGhlYWRpbmcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGNmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzEwMTYzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0aWVyTGFiZWxzOiBSZWNvcmQ8U2hvd1N1bW1hcnlEYXRhWyd0cm9waHknXSwgc3RyaW5nPiA9IHtcbiAgICAgIEdPTEQ6ICdHT0xERU4gU1BBUktMRVIgRkVTVElWQUwgVFJPUEhZJyxcbiAgICAgIFNJTFZFUjogJ1NJTFZFUiBTVEFSQlVSU1QgQVdBUkQnLFxuICAgICAgQlJPTlpFOiAnQlJPTlpFIEZMQU1FIFRFU1QgTUVEQUwnLFxuICAgICAgUEFSVElDSVBBTlQ6ICdBUFBSRU5USUNFIFBZUk9URUNITklDSUFOJyxcbiAgICB9O1xuICAgIGNvbnN0IHRpZXJDb2xvcnM6IFJlY29yZDxTaG93U3VtbWFyeURhdGFbJ3Ryb3BoeSddLCBzdHJpbmc+ID0ge1xuICAgICAgR09MRDogJyNmZmQ5NGQnLFxuICAgICAgU0lMVkVSOiAnI2Q0ZTZmZicsXG4gICAgICBCUk9OWkU6ICcjZmZhNjZiJyxcbiAgICAgIFBBUlRJQ0lQQU5UOiAnIzlkYjVlMCcsXG4gICAgfTtcblxuICAgIHRoaXMudGllclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGllckxhYmVsc1t0aGlzLnN1bW1hcnkudHJvcGh5XSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogdGllckNvbG9yc1t0aGlzLnN1bW1hcnkudHJvcGh5XSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0c0xpbmVzID0gW1xuICAgICAgYEZJTkFMIFNDT1JFOiAgJHt0aGlzLnN1bW1hcnkuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gICB8ICAgQkVTVDogJHt0aGlzLnN1bW1hcnkuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YCxcbiAgICAgIGBBQ0NVUkFDWTogICAgICR7dGhpcy5zdW1tYXJ5LmFjY3VyYWN5fSUgICB8ICAgTUFYIENPTUJPOiB4JHtNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcih0aGlzLnN1bW1hcnkubWF4Q29tYm8gLyAzKSl9ICgke3RoaXMuc3VtbWFyeS5tYXhDb21ib30gc3RyZWFrKWAsXG4gICAgICBgUEVSRkVDVDogJHt0aGlzLnN1bW1hcnkucGVyZmVjdENvdW50fSAgIEdSRUFUOiAke3RoaXMuc3VtbWFyeS5ncmVhdENvdW50fSAgIEdPT0Q6ICR7dGhpcy5zdW1tYXJ5Lmdvb2RDb3VudH0gICBNSVNTRUQ6ICR7dGhpcy5zdW1tYXJ5Lm1pc3NDb3VudH1gLFxuICAgIF0uam9pbignXFxuJyk7XG5cbiAgICB0aGlzLnN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBzdGF0c0xpbmVzLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZGJlOGZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmVuY29yZUJ0biA9IHRoaXMubWFrZUJ1dHRvbignRU5DT1JFIFNIT1cnLCAweGZmYzgzZCwgJyMxMjBkMDQnLCAoKSA9PiB0aGlzLnJlc3RhcnRTaG93KCkpO1xuICAgIHRoaXMudGl0bGVCdG4gPSB0aGlzLm1ha2VCdXR0b24oJ1RJVExFJywgMHgyNTMyNjMsICcjZThmMGZmJywgKCkgPT4gdGhpcy5nb1RpdGxlKCkpO1xuXG4gICAgdGhpcy5jYXJkR3JvdXAuYWRkKFtcbiAgICAgIHRoaXMuY2FyZEJnLFxuICAgICAgdGhpcy50cm9waHlHbG93LFxuICAgICAgdGhpcy50cm9waHlJbWcsXG4gICAgICB0aGlzLmhlYWRpbmdUZXh0LFxuICAgICAgdGhpcy50aWVyVGV4dCxcbiAgICAgIHRoaXMuc3RhdHNUZXh0LFxuICAgICAgdGhpcy5lbmNvcmVCdG4sXG4gICAgICB0aGlzLnRpdGxlQnRuLFxuICAgIF0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnJlc3RhcnRTaG93KCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5yZXN0YXJ0U2hvdygpKTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmxheW91dFNjZW5lKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBzeW5jV2luZG93R2FtZVN0YXRlKHtcbiAgICAgIHNjcmVlbjogJ2dhbWVvdmVyJyxcbiAgICAgIHNjb3JlOiB0aGlzLnN1bW1hcnkuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5zdW1tYXJ5LmNvbXBsZXRlZFNob3cgPyA1IDogMCxcbiAgICAgIGNvbWJvOiB0aGlzLnN1bW1hcnkubWF4Q29tYm8sXG4gICAgICBtdWx0aXBsaWVyOiAxLFxuICAgICAgYWN0OiBNYXRoLm1heCgxLCB0aGlzLnN1bW1hcnkuYWN0c0NvbXBsZXRlZCksXG4gICAgICBwYWNrZWRTYWx0OiAnTGknLFxuICAgICAgc2hpZWxkQWN0aXZlOiBmYWxzZSxcbiAgICAgIHNoaWVsZENvb2xkb3duOiAwLFxuICAgICAgb3ZlcmxvYWRBY3RpdmU6IGZhbHNlLFxuICAgICAgb3ZlcmxvYWRDaGFyZ2U6IDAsXG4gICAgICB3aW5kQWN0aXZlOiBmYWxzZSxcbiAgICAgIGN1ZXNSZXNvbHZlZDogdGhpcy5zdW1tYXJ5LnRvdGFsQ3VlcyxcbiAgICAgIGN1ZXNUb3RhbDogdGhpcy5zdW1tYXJ5LnRvdGFsQ3VlcyxcbiAgICAgIGFjY3VyYWN5OiB0aGlzLnN1bW1hcnkuYWNjdXJhY3ksXG4gICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgcG9zZTogJ2NlbGVicmF0ZScgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZUJ1dHRvbihcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIHRleHRDb2xvcjogc3RyaW5nLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgdyA9IDE4NjtcbiAgICBjb25zdCBoID0gNDg7XG4gICAgY29uc3QgY29udCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChicmlnaHQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBiZy5maWxsU3R5bGUoZmlsbENvbG9yLCBicmlnaHQgPyAxIDogMC45Mik7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDExKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgyLCAweGZmZjVkNiwgYnJpZ2h0ID8gMSA6IDAuNik7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTEpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB0ZXh0Q29sb3IsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udC5hZGQoW2JnLCB0eHRdKTtcbiAgICBjb250LnNldFNpemUodywgaCk7XG4gICAgY29udC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29udC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBkcmF3KHRydWUpO1xuICAgICAgY29udC5zZXRTY2FsZSgxLjA0KTtcbiAgICB9KTtcbiAgICBjb250Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgZHJhdyhmYWxzZSk7XG4gICAgICBjb250LnNldFNjYWxlKDEuMCk7XG4gICAgfSk7XG4gICAgY29udC5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcbiAgICByZXR1cm4gY29udDtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG5cbiAgICBjb25zdCB0ZXhTY2FsZSA9IE1hdGgubWF4KGggLyAxMDI0LCAwLjUpO1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKHRleFNjYWxlLCB0ZXhTY2FsZSk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDU4MCA6IDY2MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMjQsIGNvbXBhY3QgPyAzNDAgOiA0OTApO1xuICAgIHRoaXMuY2FyZEdyb3VwLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuXG4gICAgdGhpcy5jYXJkQmcuY2xlYXIoKTtcbiAgICB0aGlzLmNhcmRCZy5maWxsU3R5bGUoMHgwYjEyMmUsIDAuOTIpO1xuICAgIHRoaXMuY2FyZEJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICB0aGlzLmNhcmRCZy5saW5lU3R5bGUoMi41LCAweGZmZDI1YSwgMC43OCk7XG4gICAgdGhpcy5jYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG5cbiAgICAvLyBTcGVjdHJ1bSBhY2NlbnQgYmFyIGF0IHRvcCBvZiBjYXJkXG4gICAgY29uc3QgYmFyVyA9IGNhcmRXIC0gNDQ7XG4gICAgY29uc3Qgc2VnVyA9IGJhclcgLyBNRVRBTF9TQUxUUy5sZW5ndGg7XG4gICAgTUVUQUxfU0FMVFMuZm9yRWFjaCgocywgaSkgPT4ge1xuICAgICAgdGhpcy5jYXJkQmcuZmlsbFN0eWxlKHMuY29sb3JOdW0sIDAuOSk7XG4gICAgICB0aGlzLmNhcmRCZy5maWxsUmVjdCgtYmFyVyAvIDIgKyBpICogc2VnVywgLWNhcmRIIC8gMiArIDEwLCBzZWdXIC0gMiwgNCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0cm9waHlTY2FsZSA9IGNvbXBhY3QgPyAwLjM2IDogMC41ODtcbiAgICBjb25zdCB0cm9waHlZID0gLWNhcmRIICogMC4yNTtcbiAgICB0aGlzLnRyb3BoeUltZy5zZXRQb3NpdGlvbigwLCB0cm9waHlZKS5zZXRTY2FsZSh0cm9waHlTY2FsZSk7XG4gICAgdGhpcy50cm9waHlHbG93LnNldFBvc2l0aW9uKDAsIHRyb3BoeVkpLnNldFNjYWxlKGNvbXBhY3QgPyAxLjggOiAyLjgpO1xuXG4gICAgdGhpcy5oZWFkaW5nVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIycHgnIDogJzMycHgnKTtcbiAgICB0aGlzLmhlYWRpbmdUZXh0LnNldFBvc2l0aW9uKDAsIHRyb3BoeVkgKyAoY29tcGFjdCA/IDYwIDogOTIpKTtcblxuICAgIHRoaXMudGllclRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4Jyk7XG4gICAgdGhpcy50aWVyVGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLmhlYWRpbmdUZXh0LnkgKyAoY29tcGFjdCA/IDI2IDogMzQpKTtcblxuICAgIHRoaXMuc3RhdHNUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuc3RhdHNUZXh0LnNldFBvc2l0aW9uKDAsIHRoaXMudGllclRleHQueSArIChjb21wYWN0ID8gNDggOiA2NikpO1xuXG4gICAgY29uc3QgYnRuWSA9IGNhcmRIICogMC41IC0gKGNvbXBhY3QgPyAzNiA6IDQ0KTtcbiAgICBjb25zdCBidG5TY2FsZSA9IGNvbXBhY3QgPyAwLjg1IDogMS4wO1xuICAgIHRoaXMuZW5jb3JlQnRuLnNldFBvc2l0aW9uKC0xMDIgKiBidG5TY2FsZSwgYnRuWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgIHRoaXMudGl0bGVCdG4uc2V0UG9zaXRpb24oMTAyICogYnRuU2NhbGUsIGJ0blkpLnNldFNjYWxlKGJ0blNjYWxlKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gMTAgKiBkdDtcbiAgICB0aGlzLnRyb3BoeUdsb3cuc2V0QWxwaGEoMC41NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMikgKiAwLjIyKTtcbiAgICB0aGlzLnRyb3BoeUltZy5zZXRBbmdsZShNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjEpICogMy4yKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydFNob3coKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuX3RyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICB0aGlzLl90cmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBhdWRpby5wbGF5U2Z4KHRoaXMsICdzZnhfY29tYm8nLCAwLjU1KTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgZ29UaXRsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5fdHJhbnNpdGlvbmluZykgcmV0dXJuO1xuICAgIHRoaXMuX3RyYW5zaXRpb25pbmcgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtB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QSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLGlCQUFpQjtBQUFBLE1BQ25CO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVLENBQUMsU0FBUztBQUNsQix5Q0FBK0IsSUFBSTtBQUNuQyxnQkFBTSxTQUFTLEtBQUs7QUFDcEIsY0FBSSxRQUFRO0FBQ1YsbUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsaUJBQUcsZUFBZTtBQUFBLFlBQ3BCLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksV0FBVyxZQUFZO0FBQUEsSUFDeEQ7QUFFQSxRQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBQUEsRUFDeEI7QUFFQSxNQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxhQUFTLE1BQU0sTUFBTSxLQUFLLElBQUksRUFBRSxNQUFNLElBQUk7QUFBQSxFQUM1QyxPQUFPO0FBQ0wsU0FBSztBQUFBLEVBQ1A7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImFjdCIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
