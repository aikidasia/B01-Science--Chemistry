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

  // ../tmp/pf-build-phaser-shim-FaD17N/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-FaD17N/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "frost_steam_express_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestRound: 1,
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  var cachedSave = { ...DEFAULT_SAVE };
  function getCachedSave() {
    return cachedSave;
  }
  async function hydrateSave() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (raw && typeof raw === "object") {
          cachedSave = normalizeSave(raw);
          return cachedSave;
        }
      } else {
        try {
          const text = window.localStorage.getItem(STORAGE_KEY) ?? memFallback.get(STORAGE_KEY);
          if (text) {
            cachedSave = normalizeSave(JSON.parse(text));
            return cachedSave;
          }
        } catch {
          const text = memFallback.get(STORAGE_KEY);
          if (text) {
            cachedSave = normalizeSave(JSON.parse(text));
          }
        }
      }
    } catch {
    }
    return cachedSave;
  }
  function persistSave(partial) {
    cachedSave = normalizeSave({ ...cachedSave, ...partial });
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, cachedSave).catch(() => {
      });
    } else {
      const encoded = JSON.stringify(cachedSave);
      memFallback.set(STORAGE_KEY, encoded);
      try {
        window.localStorage.setItem(STORAGE_KEY, encoded);
      } catch {
      }
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => {
          cachedSave = normalizeSave({ ...cachedSave, ...getSnapshot() });
          return { [STORAGE_KEY]: cachedSave };
        },
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  function normalizeSave(raw) {
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore)) : 0,
      bestRound: Number.isFinite(raw.bestRound) ? Math.max(1, Math.floor(raw.bestRound)) : 1,
      muted: Boolean(raw.muted)
    };
  }

  // src/systems/AudioManager.ts
  var AudioManagerImpl = class {
    bgm;
    unlocked = false;
    muted = false;
    initFromSave() {
      this.muted = getCachedSave().muted;
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      const sm = scene.sound;
      if (sm && "context" in sm && sm.context?.state === "suspended") {
        sm.context.resume().catch(() => {
        });
      }
      this.ensureBgm(scene);
    }
    ensureBgm(scene) {
      if (!this.unlocked) return;
      if (this.bgm && this.bgm.isPlaying) {
        this.bgm.setMute(this.muted);
        return;
      }
      if (!scene.cache.audio.exists("factory_bgm")) return;
      try {
        if (this.bgm) {
          this.bgm.destroy();
        }
        this.bgm = scene.sound.add("factory_bgm", {
          loop: true,
          volume: 0.34,
          mute: this.muted
        });
        this.bgm.play();
      } catch {
      }
    }
    toggleMute(scene) {
      this.muted = !this.muted;
      persistSave({ muted: this.muted });
      if (this.bgm) {
        this.bgm.setMute(this.muted);
      }
      if (!this.muted) {
        this.unlockAndStartBgm(scene);
        this.playSfx(scene, "sfx_click", 0.45);
      }
      return this.muted;
    }
    playSfx(scene, key, volume = 0.65) {
      if (this.muted || !this.unlocked) return;
      if (!scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume });
      } catch {
      }
    }
  };
  var audioManager = new AudioManagerImpl();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#2b1a12");
      const barW = Math.min(360, width * 0.6);
      const barH = 22;
      const cx = width / 2;
      const cy = height / 2;
      const frame = this.add.graphics();
      frame.fillStyle(4861471, 1);
      frame.fillRoundedRect(cx - barW / 2 - 4, cy - barH / 2 - 4, barW + 8, barH + 8, 12);
      frame.lineStyle(3, 13933146, 1);
      frame.strokeRoundedRect(cx - barW / 2 - 4, cy - barH / 2 - 4, barW + 8, barH + 8, 12);
      const fill = this.add.graphics();
      const label = this.add.text(cx, cy - 34, "Warming up the boilers...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: "#ffecd1"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        fill.clear();
        fill.fillStyle(16752451, 1);
        fill.fillRoundedRect(cx - barW / 2, cy - barH / 2, Math.max(12, barW * val), barH, 8);
      });
      this.load.on("complete", () => {
        label.setText("Ready!");
      });
      this.load.image("factory_bg", "assets/backgrounds/factory_bg.png");
      this.load.spritesheet("engineer_sheet", "assets/sprites/engineer_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("ingredient_states", "assets/sprites/ingredient_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("heat_lamp", "assets/sprites/heat_lamp.png");
      this.load.image("cryo_fan", "assets/sprites/cryo_fan.png");
      this.load.image("turbo_fan", "assets/sprites/turbo_fan.png");
      this.load.image("pipe_gas", "assets/sprites/pipe_gas.png");
      this.load.image("pipe_liquid", "assets/sprites/pipe_liquid.png");
      this.load.image("pipe_solid", "assets/sprites/pipe_solid.png");
      this.load.audio("factory_bgm", "assets/audio/factory_bgm.mp3");
      this.load.audio("sfx_place", "assets/audio/sfx_place.wav");
      this.load.audio("sfx_remove", "assets/audio/sfx_remove.wav");
      this.load.audio("sfx_freeze", "assets/audio/sfx_freeze.wav");
      this.load.audio("sfx_melt", "assets/audio/sfx_melt.wav");
      this.load.audio("sfx_boil", "assets/audio/sfx_boil.wav");
      this.load.audio("sfx_puff", "assets/audio/sfx_puff.wav");
      this.load.audio("sfx_order", "assets/audio/sfx_order.wav");
      this.load.audio("sfx_jam", "assets/audio/sfx_jam.wav");
      this.load.audio("sfx_spurt", "assets/audio/sfx_spurt.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    async create() {
      try {
        await Promise.race([
          Promise.all([document.fonts?.ready ?? Promise.resolve(), hydrateSave()]),
          new Promise((resolve) => setTimeout(resolve, 900))
        ]);
      } catch {
      }
      audioManager.initFromSave();
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var DESIGN_W = 1280;
  var DESIGN_H = 720;
  var MIN_TEMP = -30;
  var MAX_TEMP = 135;
  var MELT_TEMP = 0;
  var BOIL_TEMP = 100;
  var BASE_HEAT_RATE = 54;
  var SUPER_HEAT_RATE = 86;
  var BASE_CRYO_RATE = -54;
  var TURBO_CRYO_RATE = -108;
  var LANE_CONFIGS = [
    {
      index: 0,
      targetState: "gas",
      y: 204,
      pipeKey: "pipe_gas",
      label: "GAS VENT",
      shortLabel: "GAS",
      rangeText: "\u2265 100\xB0C",
      accentColor: 16752451,
      accentHex: "#ff9f43"
    },
    {
      index: 1,
      targetState: "liquid",
      y: 344,
      pipeKey: "pipe_liquid",
      label: "LIQUID FUNNEL",
      shortLabel: "LIQUID",
      rangeText: "0\xB0\u201399\xB0C",
      accentColor: 3725737,
      accentHex: "#38d9a9"
    },
    {
      index: 2,
      targetState: "solid",
      y: 484,
      pipeKey: "pipe_solid",
      label: "SOLID CHUTE",
      shortLabel: "SOLID",
      rangeText: "< 0\xB0C",
      accentColor: 5099745,
      accentHex: "#4dd0e1"
    }
  ];
  var CHAMBER_XS = [470, 775];
  var BELT_LEFT_X = 195;
  var BELT_RIGHT_X = 1020;
  var PIPE_X = 1110;
  var FLAVORS = {
    berry: {
      id: "berry",
      name: "Berry Cream",
      tint: 16751544,
      hex: "#ff7fa6",
      accentHex: "#c93b6b",
      particleColor: 16765408
    },
    honey: {
      id: "honey",
      name: "Honey Tea",
      tint: 16765545,
      hex: "#f5b83d",
      accentHex: "#a8690a",
      particleColor: 16773299
    },
    mint: {
      id: "mint",
      name: "Mint Ice",
      tint: 8777176,
      hex: "#55d9be",
      accentHex: "#15826c",
      particleColor: 13762549
    },
    cocoa: {
      id: "cocoa",
      name: "Cocoa Swirl",
      tint: 13933684,
      hex: "#b87a50",
      accentHex: "#693c1e",
      particleColor: 15914173
    }
  };
  var FLAVOR_LIST = ["berry", "honey", "mint", "cocoa"];
  function getMatterState(temp) {
    if (temp < MELT_TEMP) return "solid";
    if (temp >= BOIL_TEMP) return "gas";
    return "liquid";
  }
  function getStateColorHex(state) {
    if (state === "solid") return "#4dd0e1";
    if (state === "liquid") return "#38d9a9";
    return "#ff9f43";
  }
  function getStateColorNum(state) {
    if (state === "solid") return 5099745;
    if (state === "liquid") return 3725737;
    return 16752451;
  }
  function getRoundConfig(round) {
    if (round <= 1) {
      return {
        round: 1,
        ordersTarget: 4,
        activeLanes: [0, 1, 2],
        spawnIntervalSec: 4.3,
        beltSpeed: 68,
        spurtEnabled: false,
        spurtIntervalSec: 999
      };
    }
    if (round === 2) {
      return {
        round: 2,
        ordersTarget: 6,
        activeLanes: [0, 1, 2],
        spawnIntervalSec: 3.7,
        beltSpeed: 76,
        spurtEnabled: true,
        spurtIntervalSec: 20
      };
    }
    if (round === 3) {
      return {
        round: 3,
        ordersTarget: 8,
        activeLanes: [0, 1, 2],
        spawnIntervalSec: 3.3,
        beltSpeed: 84,
        spurtEnabled: true,
        spurtIntervalSec: 17
      };
    }
    return {
      round,
      ordersTarget: 8 + (round - 3) * 2,
      activeLanes: [0, 1, 2],
      spawnIntervalSec: Math.max(2.3, 3.3 - (round - 3) * 0.22),
      beltSpeed: Math.min(112, 84 + (round - 3) * 6),
      spurtEnabled: true,
      spurtIntervalSec: Math.max(13, 17 - (round - 3) * 1)
    };
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    stage;
    previewSprite;
    previewMolecules;
    previewTempBadge;
    engineerSprite;
    beltGfx;
    playBtnContainer;
    demoTime = 0;
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.demoTime = 0;
    }
    create() {
      this.cameras.main.setBackgroundColor("#2b1a12");
      this.bg = this.add.image(0, 0, "factory_bg").setOrigin(0.5);
      this.stage = this.add.container(0, 0);
      const panelGfx = this.add.graphics();
      panelGfx.fillStyle(3875606, 0.86);
      panelGfx.fillRoundedRect(200, 48, 880, 624, 28);
      panelGfx.lineStyle(5, 15247445, 1);
      panelGfx.strokeRoundedRect(200, 48, 880, 624, 28);
      panelGfx.lineStyle(2, 16773332, 0.35);
      panelGfx.strokeRoundedRect(210, 58, 860, 604, 22);
      this.stage.add(panelGfx);
      const titleShadow = this.add.text(DESIGN_W / 2, 114, "FROST & STEAM EXPRESS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "58px",
        color: "#2b160c",
        stroke: "#2b160c",
        strokeThickness: 10
      }).setOrigin(0.5);
      const titleMain = this.add.text(DESIGN_W / 2, 110, "FROST & STEAM EXPRESS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "58px",
        color: "#ffe8b8",
        stroke: "#6b3818",
        strokeThickness: 8
      }).setOrigin(0.5);
      const subtitle = this.add.text(DESIGN_W / 2, 162, "Magical Ice-Cream & Tea Phase-Change Factory", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "22px",
        color: "#8ce6f0"
      }).setOrigin(0.5);
      this.stage.add([titleShadow, titleMain, subtitle]);
      this.beltGfx = this.add.graphics();
      this.stage.add(this.beltGfx);
      const lampDemo = this.add.image(490, 268, "heat_lamp").setScale(0.36);
      const fanDemo = this.add.image(790, 268, "cryo_fan").setScale(0.36);
      const lampCap = this.add.text(490, 326, "HEAT LAMP (+\xB0C)", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffbe6b"
      }).setOrigin(0.5);
      const fanCap = this.add.text(790, 326, "CRYO-FAN (-\xB0C)", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#7ce8f5"
      }).setOrigin(0.5);
      this.stage.add([lampDemo, fanDemo, lampCap, fanCap]);
      this.previewSprite = this.add.sprite(330, 272, "ingredient_states", 0).setScale(0.24).setOrigin(0.5, 0.72);
      this.previewSprite.setTint(FLAVORS.berry.tint);
      this.previewMolecules = this.add.graphics();
      this.previewTempBadge = this.add.text(330, 304, "-15\xB0C SOLID", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#ffffff",
        backgroundColor: "#243c47",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5);
      this.stage.add([this.previewSprite, this.previewMolecules, this.previewTempBadge]);
      const states = [
        {
          x: 375,
          title: "SOLID (< 0\xB0C)",
          desc: "Tight vibrating\nparticles \u2192 Chute",
          color: 5099745,
          pipe: "pipe_solid"
        },
        {
          x: 640,
          title: "LIQUID (0\xB0\u201399\xB0C)",
          desc: "Flowing bouncy\nparticles \u2192 Funnel",
          color: 3725737,
          pipe: "pipe_liquid"
        },
        {
          x: 905,
          title: "GAS (\u2265 100\xB0C)",
          desc: "Fast zipping\nparticles \u2192 Vent",
          color: 16752451,
          pipe: "pipe_gas"
        }
      ];
      for (const st of states) {
        const card = this.add.graphics();
        card.fillStyle(2627342, 0.9);
        card.fillRoundedRect(st.x - 118, 356, 236, 126, 16);
        card.lineStyle(3, st.color, 0.9);
        card.strokeRoundedRect(st.x - 118, 356, 236, 126, 16);
        const pipeIcon = this.add.image(st.x - 72, 420, st.pipe).setScale(0.28);
        const tHead = this.add.text(st.x + 28, 384, st.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "18px",
          color: `#${st.color.toString(16).padStart(6, "0")}`
        }).setOrigin(0.5);
        const tDesc = this.add.text(st.x + 28, 434, st.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "15px",
          color: "#ffefd9",
          align: "center",
          lineSpacing: 4
        }).setOrigin(0.5);
        this.stage.add([card, pipeIcon, tHead, tDesc]);
      }
      const portGfx = this.add.graphics();
      portGfx.fillStyle(16114372, 1);
      portGfx.fillCircle(286, 574, 58);
      portGfx.lineStyle(5, 13929282, 1);
      portGfx.strokeCircle(286, 574, 58);
      this.engineerSprite = this.add.sprite(286, 616, "engineer_sheet", 1).setScale(0.32).setOrigin(0.5, 0.88);
      this.stage.add([portGfx, this.engineerSprite]);
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches;
      const tipText = isCoarse ? "Drag Heat Lamps & Cryo-Fans onto chambers \u2022 Tap jammed pipes to puff clear!" : "Drag Heat Lamps & Cryo-Fans onto chambers \u2022 Click jammed pipes to puff clear!";
      const tip = this.add.text(DESIGN_W / 2 + 30, 514, tipText, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "17px",
        color: "#ffe4bc"
      }).setOrigin(0.5);
      this.stage.add(tip);
      const save = getCachedSave();
      if (save.highScore > 0) {
        const hs = this.add.text(970, 574, `BEST SCORE
${save.highScore}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "20px",
          color: "#ffd166",
          align: "center"
        }).setOrigin(0.5);
        this.stage.add(hs);
      }
      this.playBtnContainer = this.add.container(DESIGN_W / 2 + 20, 586);
      const btnBg = this.add.graphics();
      const drawBtn = (hovered, pressed) => {
        btnBg.clear();
        const yOff = pressed ? 4 : 0;
        btnBg.fillStyle(8008718, 1);
        btnBg.fillRoundedRect(-142, -34 + 6, 284, 72, 22);
        btnBg.fillStyle(hovered ? 16757575 : 15895592, 1);
        btnBg.fillRoundedRect(-142, -34 + yOff, 284, 72, 22);
        btnBg.lineStyle(4, 16773321, 1);
        btnBg.strokeRoundedRect(-142, -34 + yOff, 284, 72, 22);
      };
      drawBtn(false, false);
      const btnText = this.add.text(0, 0, "START FACTORY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "32px",
        color: "#3b1906"
      }).setOrigin(0.5);
      this.playBtnContainer.add([btnBg, btnText]);
      this.playBtnContainer.setSize(284, 72);
      this.playBtnContainer.setInteractive({ useHandCursor: true });
      this.playBtnContainer.on("pointerover", () => {
        drawBtn(true, false);
        this.playBtnContainer.setScale(1.04);
      });
      this.playBtnContainer.on("pointerout", () => {
        drawBtn(false, false);
        this.playBtnContainer.setScale(1);
      });
      this.playBtnContainer.on("pointerdown", () => {
        drawBtn(true, true);
        this.startGame();
      });
      this.stage.add(this.playBtnContainer);
      const onKeyStart = () => this.startGame();
      this.input.keyboard?.on("keydown-SPACE", onKeyStart);
      this.input.keyboard?.on("keydown-ENTER", onKeyStart);
      this.applyLayout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown-SPACE", onKeyStart);
        this.input.keyboard?.off("keydown-ENTER", onKeyStart);
      });
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.highScore = save.highScore;
      }
    }
    startGame() {
      if (this.starting) return;
      this.starting = true;
      audioManager.unlockAndStartBgm(this);
      audioManager.playSfx(this, "sfx_click", 0.6);
      this.scene.start("FactoryScene");
    }
    applyLayout(w, h) {
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const scale = Math.min(w / DESIGN_W, h / DESIGN_H);
      this.stage.setScale(scale);
      this.stage.setPosition((w - DESIGN_W * scale) / 2, (h - DESIGN_H * scale) / 2);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.demoTime += dt;
      this.beltGfx.clear();
      this.beltGfx.fillStyle(5192236, 1);
      this.beltGfx.fillRoundedRect(290, 266, 700, 34, 14);
      this.beltGfx.lineStyle(3, 13933146, 1);
      this.beltGfx.strokeRoundedRect(290, 266, 700, 34, 14);
      const offset = this.demoTime * 55 % 28;
      this.beltGfx.lineStyle(3, 8874581, 0.8);
      for (let x2 = 304 + offset; x2 < 980; x2 += 28) {
        this.beltGfx.lineBetween(x2, 270, x2 - 6, 296);
      }
      const cycle = this.demoTime * 0.17 % 1;
      const x = 320 + cycle * 635;
      let temp = -16;
      if (x < 430) {
        temp = -16;
      } else if (x < 710) {
        temp = -16 + (x - 430) / 280 * 134;
      } else {
        temp = 118 - (x - 710) / 245 * 136;
      }
      const st = getMatterState(temp);
      const frameIdx = st === "solid" ? 0 : st === "liquid" ? 1 : 2;
      this.previewSprite.setFrame(frameIdx);
      const floatY = st === "gas" ? -14 + Math.sin(this.demoTime * 6) * 5 : 0;
      this.previewSprite.setPosition(x, 272 + floatY);
      this.previewTempBadge.setPosition(x, 306);
      this.previewTempBadge.setText(`${Math.round(temp)}\xB0C ${st.toUpperCase()}`);
      this.previewTempBadge.setColor(getStateColorHex(st));
      this.previewMolecules.clear();
      const speedMult = st === "solid" ? 4 : st === "liquid" ? 9 : 16;
      const spread = st === "solid" ? 7 : st === "liquid" ? 13 : 22;
      this.previewMolecules.fillStyle(16777215, 0.9);
      for (let i = 0; i < 6; i++) {
        const ang = i / 6 * Math.PI * 2 + this.demoTime * speedMult * 0.45;
        const jitter = Math.sin(this.demoTime * speedMult * 2.2 + i * 1.9) * (spread * 0.4);
        const px = x + Math.cos(ang) * (spread * 0.65 + jitter);
        const py = 250 + floatY + Math.sin(ang * 1.3) * (spread * 0.55);
        this.previewMolecules.fillCircle(px, py, 3.2);
      }
      this.engineerSprite.setY(616 + Math.sin(this.demoTime * 3.2) * 3);
    }
  };

  // src/scenes/FactoryScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var FactoryScene = class extends import_phaser3.default.Scene {
    // Display containers
    bg;
    stage;
    beltLayer;
    chamberLayer;
    ingredientLayer;
    fxLayer;
    hudLayer;
    modalLayer;
    // Dynamic graphics
    beltGfx;
    spurtOverlayGfx;
    spurtBanner;
    spurtBannerText;
    spurtBarFill;
    hintText;
    // HUD text elements
    roundText;
    scoreText;
    starsText;
    heartsText;
    progressText;
    muteLabel;
    ticketContainer;
    // Engineer mascot
    engineerSprite;
    speechText;
    engineerMood = "idle";
    engineerMoodTimer = 0;
    // Tool dock
    heatCountText;
    cryoCountText;
    cryoTitleText;
    cryoDockIcon;
    heatCardBg;
    cryoCardBg;
    // Drag / select state
    draggingDevice = null;
    selectedDockDevice = null;
    // Simulation state
    screenState = "playing";
    paused = false;
    helpOpen = false;
    score = 0;
    highScore = 0;
    stars = 0;
    lives = 3;
    round = 1;
    roundCfg = getRoundConfig(1);
    ordersCompleted = 0;
    totalOrdersFulfilled = 0;
    // Upgrades & pools
    turboFans = false;
    superCoils = false;
    heatPool = 3;
    cryoPool = 3;
    // Entities
    slots = [];
    ingredients = [];
    orders = [];
    floatingFx = [];
    pipeSprites = [];
    nextEntityId = 1;
    nextOrderId = 1;
    // Timers
    elapsed = 0;
    beltOffset = 0;
    spawnTimer = 0.8;
    spurtCooldown = 18;
    spurtActive = false;
    spurtDuration = 0;
    hasPlacedAnyDevice = false;
    // Stage transform cache for pointer coordinate conversion
    stageScale = 1;
    stageOffsetX = 0;
    stageOffsetY = 0;
    // Cleanup handles
    unsubAutoSave;
    constructor() {
      super({ key: "FactoryScene" });
    }
    init() {
      this.screenState = "playing";
      this.paused = false;
      this.helpOpen = false;
      this.score = 0;
      this.highScore = getCachedSave().highScore;
      this.stars = 0;
      this.lives = 3;
      this.round = 1;
      this.roundCfg = getRoundConfig(1);
      this.ordersCompleted = 0;
      this.totalOrdersFulfilled = 0;
      this.turboFans = false;
      this.superCoils = false;
      this.heatPool = 3;
      this.cryoPool = 3;
      this.slots = [];
      this.ingredients = [];
      this.orders = [];
      this.floatingFx = [];
      this.pipeSprites = [];
      this.draggingDevice = null;
      this.selectedDockDevice = null;
      this.elapsed = 0;
      this.beltOffset = 0;
      this.spawnTimer = 0.85;
      this.spurtCooldown = 20;
      this.spurtActive = false;
      this.spurtDuration = 0;
      this.engineerMood = "idle";
      this.engineerMoodTimer = 0;
      this.hasPlacedAnyDevice = false;
    }
    create() {
      this.cameras.main.setBackgroundColor("#2b1a12");
      audioManager.ensureBgm(this);
      this.bg = this.add.image(0, 0, "factory_bg").setOrigin(0.5);
      this.stage = this.add.container(0, 0);
      this.beltLayer = this.add.container(0, 0);
      this.chamberLayer = this.add.container(0, 0);
      this.ingredientLayer = this.add.container(0, 0);
      this.fxLayer = this.add.container(0, 0);
      this.hudLayer = this.add.container(0, 0);
      this.modalLayer = this.add.container(0, 0);
      this.stage.add([
        this.beltLayer,
        this.chamberLayer,
        this.ingredientLayer,
        this.fxLayer,
        this.hudLayer,
        this.modalLayer
      ]);
      this.buildPlayfield();
      this.buildTopHud();
      this.buildBottomDock();
      this.buildSpurtBanner();
      this.refillOrders();
      this.renderOrderTickets();
      this.updateHud();
      const onPointerMove = (ptr) => this.handlePointerMove(ptr);
      const onPointerUp = (ptr) => this.handlePointerUp(ptr);
      this.input.on("pointermove", onPointerMove);
      this.input.on("pointerup", onPointerUp);
      this.applyLayout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.unsubAutoSave = registerAutoSave(() => ({
        highScore: Math.max(this.highScore, this.score),
        bestRound: Math.max(getCachedSave().bestRound, this.round),
        muted: audioManager.isMuted()
      }));
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.off("pointermove", onPointerMove);
        this.input.off("pointerup", onPointerUp);
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = void 0;
        }
      });
      this.sayEngineer("Drag Heat Lamps & Cryo-Fans onto chambers!", "idle", 6);
      this.syncGameHandle();
    }
    toStagePoint(ptr) {
      return {
        x: (ptr.x - this.stageOffsetX) / this.stageScale,
        y: (ptr.y - this.stageOffsetY) / this.stageScale
      };
    }
    applyLayout(w, h) {
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.stageScale = Math.min(w / DESIGN_W, h / DESIGN_H);
      this.stageOffsetX = (w - DESIGN_W * this.stageScale) / 2;
      this.stageOffsetY = (h - DESIGN_H * this.stageScale) / 2;
      this.stage.setScale(this.stageScale);
      this.stage.setPosition(this.stageOffsetX, this.stageOffsetY);
    }
    // ---------------------------------------------------------------------------
    // BUILD PLAYFIELD (Conveyors, Dispensers, Chambers, Exit Pipes)
    // ---------------------------------------------------------------------------
    buildPlayfield() {
      const backPlate = this.add.graphics();
      backPlate.fillStyle(2956050, 0.52);
      backPlate.fillRoundedRect(130, 128, 1118, 424, 24);
      backPlate.lineStyle(3, 13933146, 0.7);
      backPlate.strokeRoundedRect(130, 128, 1118, 424, 24);
      this.beltLayer.add(backPlate);
      this.beltGfx = this.add.graphics();
      this.beltLayer.add(this.beltGfx);
      this.spurtOverlayGfx = this.add.graphics();
      this.fxLayer.add(this.spurtOverlayGfx);
      for (const lane of LANE_CONFIGS) {
        const disp = this.add.graphics();
        disp.fillStyle(9196327, 1);
        disp.fillRoundedRect(142, lane.y - 34, 66, 68, 12);
        disp.lineStyle(3, 3874574, 1);
        disp.strokeRoundedRect(142, lane.y - 34, 66, 68, 12);
        disp.fillStyle(15247445, 1);
        disp.fillRoundedRect(194, lane.y - 24, 16, 48, 4);
        disp.fillStyle(lane.accentColor, 0.9);
        disp.fillCircle(172, lane.y, 10);
        disp.lineStyle(2, 2823692, 1);
        disp.strokeCircle(172, lane.y, 10);
        this.beltLayer.add(disp);
        const pipe = this.add.image(PIPE_X, lane.y - 6, lane.pipeKey).setScale(0.47).setOrigin(0.5);
        this.pipeSprites.push(pipe);
        this.beltLayer.add(pipe);
        const badgeBg = this.add.graphics();
        badgeBg.fillStyle(2627085, 0.94);
        badgeBg.fillRoundedRect(PIPE_X - 70, lane.y + 32, 140, 28, 8);
        badgeBg.lineStyle(2, lane.accentColor, 1);
        badgeBg.strokeRoundedRect(PIPE_X - 70, lane.y + 32, 140, 28, 8);
        const badgeTxt = this.add.text(PIPE_X, lane.y + 46, `${lane.shortLabel} ${lane.rangeText}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: lane.accentHex
        }).setOrigin(0.5);
        this.beltLayer.add([badgeBg, badgeTxt]);
        CHAMBER_XS.forEach((cx, sIdx) => {
          const frameGfx = this.add.graphics();
          const effectGfx = this.add.graphics();
          const hitZone = this.add.zone(cx, lane.y - 10, 158, 114).setInteractive({ useHandCursor: true });
          const slot = {
            id: `L${lane.index}_S${sIdx}`,
            laneIndex: lane.index,
            slotIndex: sIdx,
            x: cx,
            y: lane.y,
            device: null,
            frameGfx,
            effectGfx,
            deviceSprite: null,
            removeBtn: null,
            hitZone
          };
          hitZone.on("pointerdown", (ptr) => {
            audioManager.unlockAndStartBgm(this);
            if (this.screenState !== "playing" || this.paused) return;
            if (this.selectedDockDevice) {
              this.tryPlaceDeviceInSlot(this.selectedDockDevice, slot, null);
              this.selectedDockDevice = null;
              this.refreshDockSelectionVisuals();
              return;
            }
            if (slot.device) {
              const devType = slot.device;
              const ghostKey = devType === "heat" ? "heat_lamp" : this.turboFans ? "turbo_fan" : "cryo_fan";
              const pt = this.toStagePoint(ptr);
              const ghost = this.add.image(pt.x, pt.y, ghostKey).setScale(0.36).setAlpha(0.92);
              this.fxLayer.add(ghost);
              if (slot.deviceSprite) slot.deviceSprite.setAlpha(0.25);
              this.draggingDevice = { type: devType, fromSlot: slot, ghost };
              this.redrawAllSlots();
            }
          });
          this.chamberLayer.add([frameGfx, effectGfx, hitZone]);
          this.slots.push(slot);
        });
      }
      this.hintText = this.add.text(CHAMBER_XS[0], 132, "\u2193 Drop Heat Lamp or Cryo-Fan in any chamber! \u2193", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#ffe8b8",
        backgroundColor: "#3b2113",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5);
      this.fxLayer.add(this.hintText);
      this.redrawAllSlots();
    }
    redrawAllSlots() {
      const highlightEmpty = Boolean(this.draggingDevice || this.selectedDockDevice);
      for (const slot of this.slots) {
        slot.frameGfx.clear();
        const left = slot.x - 74;
        const top = slot.y - 62;
        const w = 148;
        const h = 104;
        if (slot.device === "heat") {
          slot.frameGfx.fillStyle(16747563, 0.22);
          slot.frameGfx.fillRoundedRect(left, top, w, h, 14);
          slot.frameGfx.lineStyle(3.5, 16754235, 0.95);
          slot.frameGfx.strokeRoundedRect(left, top, w, h, 14);
        } else if (slot.device === "cryo") {
          slot.frameGfx.fillStyle(5099745, 0.22);
          slot.frameGfx.fillRoundedRect(left, top, w, h, 14);
          slot.frameGfx.lineStyle(3.5, this.turboFans ? 8452095 : 5099745, 0.95);
          slot.frameGfx.strokeRoundedRect(left, top, w, h, 14);
        } else {
          slot.frameGfx.fillStyle(2036235, highlightEmpty ? 0.42 : 0.25);
          slot.frameGfx.fillRoundedRect(left, top, w, h, 14);
          slot.frameGfx.lineStyle(highlightEmpty ? 3.5 : 2, highlightEmpty ? 16765286 : 13079899, highlightEmpty ? 0.95 : 0.55);
          slot.frameGfx.strokeRoundedRect(left, top, w, h, 14);
        }
      }
    }
    setSlotDeviceVisual(slot) {
      if (slot.deviceSprite) {
        slot.deviceSprite.destroy();
        slot.deviceSprite = null;
      }
      if (slot.removeBtn) {
        slot.removeBtn.destroy();
        slot.removeBtn = null;
      }
      if (!slot.device) {
        this.redrawAllSlots();
        return;
      }
      const texKey = slot.device === "heat" ? "heat_lamp" : this.turboFans ? "turbo_fan" : "cryo_fan";
      const spr = this.add.image(slot.x, slot.y - 36, texKey).setScale(0.3).setOrigin(0.5);
      this.chamberLayer.add(spr);
      slot.deviceSprite = spr;
      const rem = this.add.container(slot.x + 60, slot.y - 50);
      const rBg = this.add.graphics();
      rBg.fillStyle(12071722, 1);
      rBg.fillCircle(0, 0, 13);
      rBg.lineStyle(2, 16771276, 1);
      rBg.strokeCircle(0, 0, 13);
      const rTxt = this.add.text(0, -1, "\xD7", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffffff"
      }).setOrigin(0.5);
      rem.add([rBg, rTxt]);
      rem.setSize(52, 52);
      rem.setInteractive({ useHandCursor: true });
      rem.on("pointerdown", (ptr) => {
        ptr.event.stopPropagation();
        if (this.screenState !== "playing" || this.paused) return;
        this.removeDeviceFromSlot(slot);
      });
      this.chamberLayer.add(rem);
      slot.removeBtn = rem;
      this.redrawAllSlots();
    }
    tryPlaceDeviceInSlot(type, targetSlot, fromSlot) {
      if (fromSlot === targetSlot) {
        if (targetSlot.deviceSprite) targetSlot.deviceSprite.setAlpha(1);
        this.redrawAllSlots();
        return;
      }
      if (!fromSlot) {
        if (type === "heat" && this.heatPool <= 0) {
          this.sayEngineer("No Heat Lamps left! Move one or clear a slot.", "worried", 3);
          return;
        }
        if (type === "cryo" && this.cryoPool <= 0) {
          this.sayEngineer("No Cryo-Fans left! Move one or clear a slot.", "worried", 3);
          return;
        }
      }
      if (targetSlot.device) {
        if (targetSlot.device === "heat") this.heatPool++;
        else this.cryoPool++;
        targetSlot.device = null;
      }
      if (fromSlot) {
        fromSlot.device = null;
        this.setSlotDeviceVisual(fromSlot);
      } else {
        if (type === "heat") this.heatPool--;
        else this.cryoPool--;
      }
      targetSlot.device = type;
      this.setSlotDeviceVisual(targetSlot);
      this.hasPlacedAnyDevice = true;
      this.hintText.setVisible(false);
      audioManager.playSfx(this, "sfx_place", 0.65);
      this.spawnPopRing(targetSlot.x, targetSlot.y - 20, type === "heat" ? 16754235 : 5099745);
      this.updateHud();
      this.syncGameHandle();
    }
    removeDeviceFromSlot(slot) {
      if (!slot.device) return;
      if (slot.device === "heat") this.heatPool++;
      else this.cryoPool++;
      slot.device = null;
      this.setSlotDeviceVisual(slot);
      audioManager.playSfx(this, "sfx_remove", 0.55);
      this.updateHud();
      this.syncGameHandle();
    }
    clearAllSlots() {
      let removed = false;
      for (const slot of this.slots) {
        if (slot.device) {
          if (slot.device === "heat") this.heatPool++;
          else this.cryoPool++;
          slot.device = null;
          this.setSlotDeviceVisual(slot);
          removed = true;
        }
      }
      if (removed) {
        audioManager.playSfx(this, "sfx_remove", 0.6);
        this.sayEngineer("All chambers cleared and ready!", "idle", 2.5);
        this.updateHud();
        this.syncGameHandle();
      }
    }
    // ---------------------------------------------------------------------------
    // BUILD TOP HUD & CUSTOMER ORDER TICKETS
    // ---------------------------------------------------------------------------
    buildTopHud() {
      const topBar = this.add.graphics();
      topBar.fillStyle(3809556, 0.94);
      topBar.fillRect(0, 0, DESIGN_W, 108);
      topBar.lineStyle(4, 13933146, 1);
      topBar.lineBetween(0, 108, DESIGN_W, 108);
      this.hudLayer.add(topBar);
      const statBg = this.add.graphics();
      statBg.fillStyle(2364171, 0.85);
      statBg.fillRoundedRect(76, 12, 260, 84, 14);
      statBg.lineStyle(2, 13208651, 0.8);
      statBg.strokeRoundedRect(76, 12, 260, 84, 14);
      this.hudLayer.add(statBg);
      this.roundText = this.add.text(92, 20, "ROUND 1", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "21px",
        color: "#ffd166"
      });
      this.heartsText = this.add.text(320, 20, "\u2665\u2665\u2665", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "22px",
        color: "#ff6b6b"
      }).setOrigin(1, 0);
      this.scoreText = this.add.text(92, 56, "SCORE 0", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#ffefd9"
      });
      this.starsText = this.add.text(320, 56, "\u2605 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffe066"
      }).setOrigin(1, 0);
      this.hudLayer.add([this.roundText, this.heartsText, this.scoreText, this.starsText]);
      this.ticketContainer = this.add.container(0, 0);
      this.hudLayer.add(this.ticketContainer);
      const progBg = this.add.graphics();
      progBg.fillStyle(2364171, 0.85);
      progBg.fillRoundedRect(992, 16, 152, 76, 14);
      progBg.lineStyle(2, 13208651, 0.8);
      progBg.strokeRoundedRect(992, 16, 152, 76, 14);
      this.hudLayer.add(progBg);
      const progCap = this.add.text(1068, 34, "ORDERS", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#d9b99b"
      }).setOrigin(0.5);
      this.progressText = this.add.text(1068, 66, "0 / 4", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "28px",
        color: "#8ce6f0"
      }).setOrigin(0.5);
      this.hudLayer.add([progCap, this.progressText]);
      const muteBtn = this.createIconBtn(1176, 54, audioManager.isMuted() ? "\u{1F507}" : "\u{1F50A}", () => {
        const muted = audioManager.toggleMute(this);
        this.muteLabel.setText(muted ? "\u{1F507}" : "\u{1F50A}");
      });
      this.muteLabel = muteBtn.label;
      this.createIconBtn(1234, 54, "?", () => {
        audioManager.unlockAndStartBgm(this);
        audioManager.playSfx(this, "sfx_click", 0.5);
        this.toggleHelpModal();
      });
    }
    createIconBtn(x, y, symbol, onClick) {
      const c = this.add.container(x, y);
      const bg = this.add.graphics();
      bg.fillStyle(6043169, 1);
      bg.fillRoundedRect(-23, -23, 46, 46, 12);
      bg.lineStyle(2.5, 15247445, 1);
      bg.strokeRoundedRect(-23, -23, 46, 46, 12);
      const label = this.add.text(0, 0, symbol, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#ffefd9"
      }).setOrigin(0.5);
      c.add([bg, label]);
      c.setSize(56, 56);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerdown", () => onClick());
      this.hudLayer.add(c);
      return { container: c, label };
    }
    renderOrderTickets() {
      this.ticketContainer.removeAll(true);
      const startX = 360;
      const cardW = 198;
      const gap = 12;
      this.orders.forEach((order, i) => {
        const x = startX + i * (cardW + gap);
        const y = 12;
        const flav = FLAVORS[order.flavor];
        const stColor = getStateColorNum(order.targetState);
        const stHex = getStateColorHex(order.targetState);
        const frameIdx = order.targetState === "solid" ? 0 : order.targetState === "liquid" ? 1 : 2;
        const card = this.add.graphics();
        card.fillStyle(16774628, 1);
        card.fillRoundedRect(x, y, cardW, 84, 12);
        card.lineStyle(3, stColor, 1);
        card.strokeRoundedRect(x, y, cardW, 84, 12);
        card.fillStyle(13929282, 1);
        card.fillCircle(x + cardW / 2, y + 4, 5);
        const icon = this.add.sprite(x + 36, y + 54, "ingredient_states", frameIdx).setScale(0.16).setOrigin(0.5, 0.78).setTint(flav.tint);
        const fName = this.add.text(x + 70, y + 18, flav.name, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "17px",
          color: "#3b2113"
        });
        const badgeBg = this.add.graphics();
        badgeBg.fillStyle(2627085, 1);
        badgeBg.fillRoundedRect(x + 70, y + 44, 116, 28, 7);
        const sLabel = this.add.text(
          x + 128,
          y + 58,
          order.targetState === "solid" ? "SOLID <0\xB0C" : order.targetState === "liquid" ? "LIQUID 0-99\xB0" : "GAS \u2265100\xB0C",
          {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "13px",
            color: stHex
          }
        ).setOrigin(0.5);
        this.ticketContainer.add([card, icon, fName, badgeBg, sLabel]);
      });
    }
    // ---------------------------------------------------------------------------
    // BUILD BOTTOM ENGINEER STATION & DEVICE DOCK
    // ---------------------------------------------------------------------------
    buildBottomDock() {
      const dockBar = this.add.graphics();
      dockBar.fillStyle(3809556, 0.96);
      dockBar.fillRect(0, 562, DESIGN_W, 158);
      dockBar.lineStyle(4, 13933146, 1);
      dockBar.lineBetween(0, 562, DESIGN_W, 562);
      this.hudLayer.add(dockBar);
      const portGfx = this.add.graphics();
      portGfx.fillStyle(16114372, 1);
      portGfx.fillCircle(86, 642, 56);
      portGfx.lineStyle(5, 13929282, 1);
      portGfx.strokeCircle(86, 642, 56);
      this.engineerSprite = this.add.sprite(86, 682, "engineer_sheet", 0).setScale(0.31).setOrigin(0.5, 0.88);
      this.hudLayer.add([portGfx, this.engineerSprite]);
      const bub = this.add.graphics();
      bub.fillStyle(16774368, 0.96);
      bub.fillRoundedRect(154, 586, 232, 108, 16);
      bub.lineStyle(3, 13929282, 1);
      bub.strokeRoundedRect(154, 586, 232, 108, 16);
      this.speechText = this.add.text(270, 640, "Drag Heat Lamps & Cryo-Fans onto chambers!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#3b2113",
        align: "center",
        wordWrap: { width: 208 }
      }).setOrigin(0.5);
      this.hudLayer.add([bub, this.speechText]);
      this.heatCardBg = this.add.graphics();
      this.hudLayer.add(this.heatCardBg);
      const heatIcon = this.add.image(464, 636, "heat_lamp").setScale(0.34);
      const heatTitle = this.add.text(516, 602, "HEAT LAMP", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffb74d"
      });
      const heatSub = this.add.text(516, 628, "Raises \xB0C (+Heat)", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffefd9"
      });
      this.heatCountText = this.add.text(516, 654, "Available: 3", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#ffe082"
      });
      const heatZone = this.add.zone(528, 640, 236, 114).setInteractive({ useHandCursor: true });
      heatZone.on("pointerdown", (ptr) => {
        audioManager.unlockAndStartBgm(this);
        if (this.screenState !== "playing" || this.paused) return;
        this.startDockDrag("heat", ptr);
      });
      this.hudLayer.add([heatIcon, heatTitle, heatSub, this.heatCountText, heatZone]);
      this.cryoCardBg = this.add.graphics();
      this.hudLayer.add(this.cryoCardBg);
      this.cryoDockIcon = this.add.image(724, 636, "cryo_fan").setScale(0.34);
      this.cryoTitleText = this.add.text(776, 602, "CRYO-FAN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#4dd0e1"
      });
      const cryoSub = this.add.text(776, 628, "Lowers \xB0C (-Chill)", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffefd9"
      });
      this.cryoCountText = this.add.text(776, 654, "Available: 3", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#80f7ff"
      });
      const cryoZone = this.add.zone(788, 640, 236, 114).setInteractive({ useHandCursor: true });
      cryoZone.on("pointerdown", (ptr) => {
        audioManager.unlockAndStartBgm(this);
        if (this.screenState !== "playing" || this.paused) return;
        this.startDockDrag("cryo", ptr);
      });
      this.hudLayer.add([this.cryoDockIcon, this.cryoTitleText, cryoSub, this.cryoCountText, cryoZone]);
      const clrBtn = this.add.container(966, 640);
      const clrBg = this.add.graphics();
      clrBg.fillStyle(6501666, 1);
      clrBg.fillRoundedRect(-44, -46, 88, 92, 14);
      clrBg.lineStyle(2.5, 13933146, 1);
      clrBg.strokeRoundedRect(-44, -46, 88, 92, 14);
      const clrTxt = this.add.text(0, 0, "CLEAR\nSLOTS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#ffe4bc",
        align: "center"
      }).setOrigin(0.5);
      clrBtn.add([clrBg, clrTxt]);
      clrBtn.setSize(88, 92);
      clrBtn.setInteractive({ useHandCursor: true });
      clrBtn.on("pointerdown", () => {
        audioManager.unlockAndStartBgm(this);
        if (this.screenState !== "playing" || this.paused) return;
        this.clearAllSlots();
      });
      this.hudLayer.add(clrBtn);
      const legBg = this.add.graphics();
      legBg.fillStyle(2364171, 0.9);
      legBg.fillRoundedRect(1028, 584, 232, 112, 14);
      legBg.lineStyle(2, 13208651, 0.85);
      legBg.strokeRoundedRect(1028, 584, 232, 112, 14);
      legBg.fillStyle(5099745, 1);
      legBg.fillRoundedRect(1042, 622, 64, 12, 4);
      legBg.fillStyle(3725737, 1);
      legBg.fillRect(1110, 622, 68, 12);
      legBg.fillStyle(16752451, 1);
      legBg.fillRoundedRect(1182, 622, 64, 12, 4);
      const legTitle = this.add.text(1144, 602, "PHASE THERMOMETER", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#ffd166"
      }).setOrigin(0.5);
      const legLabels = this.add.text(1144, 656, "SOLID   |  LIQUID  |   GAS\n< 0\xB0C     0\xB0\u201399\xB0C    \u2265 100\xB0C", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#ffefd9",
        align: "center",
        lineSpacing: 4
      }).setOrigin(0.5);
      this.hudLayer.add([legBg, legTitle, legLabels]);
      this.refreshDockSelectionVisuals();
    }
    refreshDockSelectionVisuals() {
      this.heatCardBg.clear();
      const hSel = this.selectedDockDevice === "heat";
      this.heatCardBg.fillStyle(hSel ? 6041620 : 2495756, 0.95);
      this.heatCardBg.fillRoundedRect(410, 584, 236, 112, 16);
      this.heatCardBg.lineStyle(hSel ? 4 : 2.5, hSel ? 16765286 : 16752451, 1);
      this.heatCardBg.strokeRoundedRect(410, 584, 236, 112, 16);
      this.cryoCardBg.clear();
      const cSel = this.selectedDockDevice === "cryo";
      this.cryoCardBg.fillStyle(cSel ? 1392973 : 2495756, 0.95);
      this.cryoCardBg.fillRoundedRect(670, 584, 236, 112, 16);
      this.cryoCardBg.lineStyle(cSel ? 4 : 2.5, cSel ? 8452095 : 5099745, 1);
      this.cryoCardBg.strokeRoundedRect(670, 584, 236, 112, 16);
      this.redrawAllSlots();
    }
    startDockDrag(type, ptr) {
      if (type === "heat" && this.heatPool <= 0 || type === "cryo" && this.cryoPool <= 0) {
        this.sayEngineer(
          type === "heat" ? "No Heat Lamps left! Move one or clear slots." : "No Cryo-Fans left! Move one or clear slots.",
          "worried",
          2.8
        );
        return;
      }
      this.selectedDockDevice = this.selectedDockDevice === type ? null : type;
      this.refreshDockSelectionVisuals();
      const ghostKey = type === "heat" ? "heat_lamp" : this.turboFans ? "turbo_fan" : "cryo_fan";
      const pt = this.toStagePoint(ptr);
      const ghost = this.add.image(pt.x, pt.y, ghostKey).setScale(0.36).setAlpha(0.92);
      this.fxLayer.add(ghost);
      this.draggingDevice = { type, fromSlot: null, ghost };
      this.redrawAllSlots();
    }
    handlePointerMove(ptr) {
      if (!this.draggingDevice) return;
      const pt = this.toStagePoint(ptr);
      this.draggingDevice.ghost.setPosition(pt.x, pt.y);
    }
    handlePointerUp(ptr) {
      if (!this.draggingDevice) return;
      const drag = this.draggingDevice;
      this.draggingDevice = null;
      drag.ghost.destroy();
      const pt = this.toStagePoint(ptr);
      let bestSlot = null;
      let bestDist = 105;
      for (const slot of this.slots) {
        const d = import_phaser3.default.Math.Distance.Between(pt.x, pt.y, slot.x, slot.y - 10);
        if (d < bestDist) {
          bestDist = d;
          bestSlot = slot;
        }
      }
      if (bestSlot) {
        this.tryPlaceDeviceInSlot(drag.type, bestSlot, drag.fromSlot);
        this.selectedDockDevice = null;
        this.refreshDockSelectionVisuals();
      } else if (drag.fromSlot) {
        this.removeDeviceFromSlot(drag.fromSlot);
      } else {
        this.redrawAllSlots();
      }
    }
    // ---------------------------------------------------------------------------
    // SUPERHEATED SPURT BANNER
    // ---------------------------------------------------------------------------
    buildSpurtBanner() {
      this.spurtBanner = this.add.container(DESIGN_W / 2, 128);
      const bg = this.add.graphics();
      bg.fillStyle(12069140, 0.96);
      bg.fillRoundedRect(-270, -22, 540, 44, 14);
      bg.lineStyle(3, 16765286, 1);
      bg.strokeRoundedRect(-270, -22, 540, 44, 14);
      this.spurtBannerText = this.add.text(0, -3, "SUPERHEATED SPURT! COOL THE BELTS!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fff2cc"
      }).setOrigin(0.5);
      this.spurtBarFill = this.add.graphics();
      this.spurtBanner.add([bg, this.spurtBannerText, this.spurtBarFill]);
      this.spurtBanner.setVisible(false);
      this.hudLayer.add(this.spurtBanner);
    }
    triggerSuperheatedSpurt() {
      if (this.screenState !== "playing" || this.spurtActive) return;
      this.spurtActive = true;
      this.spurtDuration = 6;
      this.spurtBanner.setVisible(true);
      audioManager.playSfx(this, "sfx_spurt", 0.72);
      this.sayEngineer("WHOA! Superheated Spurt! Chill those vats!", "worried", 5);
      for (const ing of this.ingredients) {
        if (ing.jammed) continue;
        const oldState = ing.state;
        ing.temp = Math.max(ing.temp, 114);
        ing.state = getMatterState(ing.temp);
        if (oldState !== ing.state) {
          this.applyIngredientPhaseVisual(ing, true);
        }
      }
      this.syncGameHandle();
    }
    // ---------------------------------------------------------------------------
    // ORDERS & INGREDIENT SPAWNING
    // ---------------------------------------------------------------------------
    refillOrders() {
      while (this.orders.length < 3 && this.ordersCompleted + this.orders.length < this.roundCfg.ordersTarget) {
        const flavor = FLAVOR_LIST[Math.floor(Math.random() * FLAVOR_LIST.length)];
        const laneIdx = this.roundCfg.activeLanes[Math.floor(Math.random() * this.roundCfg.activeLanes.length)];
        const targetState = LANE_CONFIGS[laneIdx].targetState;
        this.orders.push({
          id: this.nextOrderId++,
          flavor,
          targetState,
          rewardScore: 150,
          rewardStars: 2
        });
      }
    }
    spawnIngredient() {
      const candidateLanes = this.roundCfg.activeLanes.filter((idx) => {
        const laneIngs = this.ingredients.filter((ing2) => ing2.laneIndex === idx);
        if (laneIngs.some((ing2) => ing2.jammed)) return false;
        if (laneIngs.some((ing2) => ing2.x < BELT_LEFT_X + 165)) return false;
        return true;
      });
      if (candidateLanes.length === 0) return;
      let chosenLane = candidateLanes[Math.floor(Math.random() * candidateLanes.length)];
      let chosenFlavor = FLAVOR_LIST[Math.floor(Math.random() * FLAVOR_LIST.length)];
      const matchingOrders = this.orders.filter(
        (ord) => candidateLanes.some((l) => LANE_CONFIGS[l].targetState === ord.targetState)
      );
      if (matchingOrders.length > 0 && Math.random() < 0.8) {
        const ord = matchingOrders[Math.floor(Math.random() * matchingOrders.length)];
        const laneForOrder = LANE_CONFIGS.find((l) => l.targetState === ord.targetState);
        if (laneForOrder) {
          chosenLane = laneForOrder.index;
          chosenFlavor = ord.flavor;
        }
      }
      const laneCfg = LANE_CONFIGS[chosenLane];
      let startTemp = 28;
      if (laneCfg.targetState === "gas") {
        startTemp = Math.random() < 0.65 ? 36 : -8;
      } else if (laneCfg.targetState === "solid") {
        startTemp = Math.random() < 0.7 ? 38 : 65;
      } else {
        startTemp = Math.random() < 0.55 ? -18 : 116;
      }
      if (this.spurtActive) {
        startTemp = 115;
      }
      const state = getMatterState(startTemp);
      const flav = FLAVORS[chosenFlavor];
      const frameIdx = state === "solid" ? 0 : state === "liquid" ? 1 : 2;
      const container = this.add.container(BELT_LEFT_X + 16, laneCfg.y - 6);
      const sprite = this.add.sprite(0, 8, "ingredient_states", frameIdx).setScale(0.22).setOrigin(0.5, 0.76).setTint(flav.tint);
      const molGfx = this.add.graphics();
      const flavorDot = this.add.circle(-36, 20, 6, flav.tint).setStrokeStyle(2, 2823692);
      const tempPill = this.add.text(4, 20, `${Math.round(startTemp)}\xB0C`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: getStateColorHex(state),
        backgroundColor: "#23130b",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      const jamRingGfx = this.add.graphics();
      const jamBadge = this.add.container(0, -48);
      const jbBg = this.add.graphics();
      jbBg.fillStyle(14232363, 1);
      jbBg.fillRoundedRect(-68, -16, 136, 32, 10);
      jbBg.lineStyle(2.5, 16773321, 1);
      jbBg.strokeRoundedRect(-68, -16, 136, 32, 10);
      const jbTxt = this.add.text(0, 0, "TAP TO PUFF!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#ffffff"
      }).setOrigin(0.5);
      jamBadge.add([jbBg, jbTxt]);
      jamBadge.setVisible(false);
      const hitZone = this.add.zone(0, -8, 128, 108).setInteractive({ useHandCursor: true });
      container.add([sprite, molGfx, flavorDot, tempPill, jamRingGfx, jamBadge, hitZone]);
      this.ingredientLayer.add(container);
      const ing = {
        id: this.nextEntityId++,
        laneIndex: chosenLane,
        flavor: chosenFlavor,
        x: BELT_LEFT_X + 16,
        y: laneCfg.y - 6,
        temp: startTemp,
        state,
        jammed: false,
        jamTimer: 0,
        container,
        sprite,
        molGfx,
        tempPill,
        flavorDot,
        jamBadge,
        jamRingGfx,
        hitZone,
        phaseTime: Math.random() * 10
      };
      hitZone.on("pointerdown", (ptr) => {
        ptr.event.stopPropagation();
        audioManager.unlockAndStartBgm(this);
        if (this.screenState !== "playing" || this.paused) return;
        if (ing.jammed) {
          this.unjamIngredientWithPuff(ing);
        }
      });
      this.ingredients.push(ing);
    }
    applyIngredientPhaseVisual(ing, announce) {
      const frameIdx = ing.state === "solid" ? 0 : ing.state === "liquid" ? 1 : 2;
      ing.sprite.setFrame(frameIdx);
      if (announce) {
        this.tweens.add({
          targets: ing.sprite,
          scaleX: 0.27,
          scaleY: 0.19,
          duration: 95,
          yoyo: true,
          ease: "Quad.easeOut"
        });
        const msg = ing.state === "solid" ? "FROZE! (Solid)" : ing.state === "liquid" ? "MELTED! (Liquid)" : "BOILED! (Gas)";
        const sfx = ing.state === "solid" ? "sfx_freeze" : ing.state === "liquid" ? "sfx_melt" : "sfx_boil";
        audioManager.playSfx(this, sfx, 0.55);
        this.spawnFloatingText(ing.x, ing.y - 42, msg, getStateColorHex(ing.state), "16px");
        this.spawnPopRing(ing.x, ing.y - 12, getStateColorNum(ing.state));
      }
    }
    unjamIngredientWithPuff(ing) {
      audioManager.playSfx(this, "sfx_puff", 0.72);
      this.spawnSteamPuffBurst(ing.x, ing.y - 8);
      this.spawnFloatingText(ing.x - 16, ing.y - 46, "PUFF! CLEARED!", "#ffffff", "19px");
      this.sayEngineer("Nice steam puff! Belt is clear!", "happy", 2.5);
      this.destroyIngredient(ing);
      this.syncGameHandle();
    }
    destroyIngredient(ing) {
      const idx = this.ingredients.indexOf(ing);
      if (idx !== -1) this.ingredients.splice(idx, 1);
      ing.container.destroy();
    }
    // ---------------------------------------------------------------------------
    // SIMULATION LOOP (Also called deterministically by window.game.sim)
    // ---------------------------------------------------------------------------
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.stepInternal(dt);
    }
    stepSim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepInternal(dt);
        remaining -= dt;
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    stepInternal(dt) {
      this.elapsed += dt;
      this.updateFloatingFx(dt);
      this.engineerSprite.setY(682 + Math.sin(this.elapsed * 3.4) * 2.5);
      if (this.engineerMoodTimer > 0) {
        this.engineerMoodTimer -= dt;
        if (this.engineerMoodTimer <= 0 && !this.spurtActive) {
          this.setEngineerMood("idle");
        }
      }
      if (this.screenState !== "playing" || this.paused) {
        this.drawBelts();
        return;
      }
      this.beltOffset = (this.beltOffset + this.roundCfg.beltSpeed * dt) % 28;
      this.drawBelts();
      this.drawChamberEffects();
      if (this.spurtActive) {
        this.spurtDuration -= dt;
        const frac = import_phaser3.default.Math.Clamp(this.spurtDuration / 6, 0, 1);
        this.spurtBarFill.clear();
        this.spurtBarFill.fillStyle(16765286, 1);
        this.spurtBarFill.fillRoundedRect(-240, 11, 480 * frac, 6, 3);
        this.spurtOverlayGfx.clear();
        const pulse = 0.09 + Math.sin(this.elapsed * 9) * 0.05;
        this.spurtOverlayGfx.fillStyle(16739115, pulse);
        this.spurtOverlayGfx.fillRect(130, 128, 1118, 424);
        if (this.spurtDuration <= 0) {
          this.spurtActive = false;
          this.spurtBanner.setVisible(false);
          this.spurtOverlayGfx.clear();
          this.spurtCooldown = this.roundCfg.spurtIntervalSec;
          this.score += 200;
          this.spawnFloatingText(DESIGN_W / 2, 168, "SPURT SURVIVED! +200", "#ffe066", "24px");
          this.sayEngineer("Awesome cooling! We survived the spurt!", "proud", 3.5);
          audioManager.playSfx(this, "sfx_order", 0.6);
          this.updateHud();
          this.syncGameHandle();
        }
      } else if (this.roundCfg.spurtEnabled) {
        this.spurtCooldown -= dt;
        if (this.spurtCooldown <= 0) {
          this.triggerSuperheatedSpurt();
        }
      }
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnIngredient();
        this.spawnTimer = this.roundCfg.spawnIntervalSec;
      }
      for (let i = this.ingredients.length - 1; i >= 0; i--) {
        const ing = this.ingredients[i];
        ing.phaseTime += dt;
        if (ing.jammed) {
          ing.jamTimer += dt;
          const shakeX = Math.sin(this.elapsed * 42) * 4;
          ing.container.setPosition(ing.x + shakeX, ing.y);
          ing.jamBadge.setScale(1 + Math.sin(this.elapsed * 10) * 0.08);
          const remFrac = import_phaser3.default.Math.Clamp(1 - ing.jamTimer / 10, 0, 1);
          ing.jamRingGfx.clear();
          ing.jamRingGfx.lineStyle(4, remFrac < 0.35 ? 16731469 : 16765286, 0.95);
          ing.jamRingGfx.beginPath();
          ing.jamRingGfx.arc(0, -10, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remFrac, false);
          ing.jamRingGfx.strokePath();
          if (ing.jamTimer >= 10) {
            this.spawnSteamPuffBurst(ing.x, ing.y);
            this.spawnFloatingText(ing.x - 20, ing.y - 45, "PIPE OVERPRESSURE! -1 \u2665", "#ff6b6b", "18px");
            audioManager.playSfx(this, "sfx_jam", 0.8);
            this.destroyIngredient(ing);
            this.loseLife();
            if (this.screenState !== "playing") return;
          }
          continue;
        }
        const laneBlocked = this.ingredients.some((other) => other.laneIndex === ing.laneIndex && other.jammed);
        if (!laneBlocked) {
          ing.x += this.roundCfg.beltSpeed * dt;
        }
        let deltaTempPerSec = this.spurtActive ? 16 : 0;
        for (const slot of this.slots) {
          if (slot.laneIndex !== ing.laneIndex || !slot.device) continue;
          if (Math.abs(ing.x - slot.x) <= 78) {
            if (slot.device === "heat") {
              deltaTempPerSec += this.superCoils ? SUPER_HEAT_RATE : BASE_HEAT_RATE;
            } else {
              deltaTempPerSec += this.turboFans ? TURBO_CRYO_RATE : BASE_CRYO_RATE;
            }
          }
        }
        if (deltaTempPerSec !== 0) {
          ing.temp = import_phaser3.default.Math.Clamp(ing.temp + deltaTempPerSec * dt, MIN_TEMP, MAX_TEMP);
          const newState = getMatterState(ing.temp);
          if (newState !== ing.state) {
            ing.state = newState;
            this.applyIngredientPhaseVisual(ing, true);
          }
        }
        const gasLift = ing.state === "gas" ? -12 + Math.sin(ing.phaseTime * 6.5) * 4 : 0;
        const liqBob = ing.state === "liquid" ? Math.sin(ing.phaseTime * 5) * 2 : 0;
        ing.container.setPosition(ing.x, ing.y + gasLift + liqBob);
        ing.tempPill.setText(`${Math.round(ing.temp)}\xB0C`);
        ing.tempPill.setColor(getStateColorHex(ing.state));
        this.drawIngredientMolecules(ing);
        if (ing.x >= BELT_RIGHT_X) {
          this.handlePipeArrival(ing);
          if (this.screenState !== "playing") return;
        }
      }
      this.syncGameHandle();
    }
    drawBelts() {
      this.beltGfx.clear();
      for (const lane of LANE_CONFIGS) {
        const isJammed = this.ingredients.some((ing) => ing.laneIndex === lane.index && ing.jammed);
        const y = lane.y + 8;
        this.beltGfx.fillStyle(4863272, 1);
        this.beltGfx.fillRoundedRect(BELT_LEFT_X, y - 14, BELT_RIGHT_X - BELT_LEFT_X + 24, 28, 12);
        this.beltGfx.lineStyle(3, isJammed ? 16732754 : 13933146, 1);
        this.beltGfx.strokeRoundedRect(BELT_LEFT_X, y - 14, BELT_RIGHT_X - BELT_LEFT_X + 24, 28, 12);
        const off = isJammed ? 0 : this.beltOffset;
        this.beltGfx.lineStyle(3, 8874067, 0.85);
        for (let x = BELT_LEFT_X + 14 + off; x < BELT_RIGHT_X + 12; x += 28) {
          this.beltGfx.lineBetween(x, y - 10, x - 6, y + 10);
        }
        this.beltGfx.fillStyle(15247445, 1);
        this.beltGfx.fillCircle(BELT_LEFT_X + 10, y, 7);
        this.beltGfx.fillCircle(BELT_RIGHT_X + 12, y, 7);
      }
    }
    drawChamberEffects() {
      for (const slot of this.slots) {
        slot.effectGfx.clear();
        if (!slot.device) continue;
        if (slot.device === "heat") {
          const wave = this.elapsed * 32 % 36;
          slot.effectGfx.lineStyle(2.5, 16757575, 0.55);
          for (let i = -1; i <= 1; i++) {
            const bx = slot.x + i * 32;
            const by = slot.y + 24 - wave;
            slot.effectGfx.lineBetween(bx - 5, by, bx + 5, by - 12);
          }
        } else {
          const spin = this.elapsed * (this.turboFans ? 9 : 4.5);
          slot.effectGfx.lineStyle(2.5, this.turboFans ? 10091519 : 5099745, 0.65);
          slot.effectGfx.beginPath();
          slot.effectGfx.arc(slot.x, slot.y - 6, 36, spin, spin + 1.4);
          slot.effectGfx.strokePath();
          slot.effectGfx.beginPath();
          slot.effectGfx.arc(slot.x, slot.y - 6, 36, spin + Math.PI, spin + Math.PI + 1.4);
          slot.effectGfx.strokePath();
        }
      }
    }
    drawIngredientMolecules(ing) {
      ing.molGfx.clear();
      const flav = FLAVORS[ing.flavor];
      const energy = import_phaser3.default.Math.Clamp((ing.temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP), 0, 1);
      const speed = 3.5 + energy * 18;
      const radius = ing.state === "solid" ? 7 : ing.state === "liquid" ? 14 : 23;
      ing.molGfx.fillStyle(flav.particleColor, 0.92);
      for (let i = 0; i < 7; i++) {
        let px = 0;
        let py = 0;
        if (ing.state === "solid") {
          const row = Math.floor(i / 3) - 1;
          const col = i % 3 - 1;
          const jx = Math.sin(ing.phaseTime * speed * 3.1 + i * 2.3) * 1.8;
          const jy = Math.cos(ing.phaseTime * speed * 2.7 + i * 1.7) * 1.8;
          px = col * 8 + jx;
          py = -14 + row * 7 + jy;
        } else if (ing.state === "liquid") {
          const ang = i / 7 * Math.PI * 2 + ing.phaseTime * speed * 0.35;
          px = Math.cos(ang) * (radius * 0.85);
          py = -14 + Math.sin(ang * 1.4) * (radius * 0.55);
        } else {
          const ang = i / 7 * Math.PI * 2 + ing.phaseTime * speed * 0.65;
          const r = radius * (0.6 + 0.4 * Math.sin(ing.phaseTime * 7 + i * 1.5));
          px = Math.cos(ang) * r;
          py = -18 + Math.sin(ang * 1.7) * (r * 0.72);
        }
        ing.molGfx.fillCircle(px, py, ing.state === "gas" ? 2.8 : 3.2);
      }
    }
    handlePipeArrival(ing) {
      const laneCfg = LANE_CONFIGS[ing.laneIndex];
      if (ing.state !== laneCfg.targetState) {
        ing.jammed = true;
        ing.jamTimer = 0;
        ing.x = BELT_RIGHT_X - 4;
        ing.jamBadge.setVisible(true);
        audioManager.playSfx(this, "sfx_jam", 0.7);
        const pipe2 = this.pipeSprites[ing.laneIndex];
        if (pipe2) {
          this.tweens.add({
            targets: pipe2,
            x: PIPE_X + 8,
            duration: 60,
            yoyo: true,
            repeat: 3
          });
        }
        const needMsg = laneCfg.targetState === "gas" ? "Needs GAS (\u2265100\xB0C)! Tap jam to puff!" : laneCfg.targetState === "liquid" ? "Needs LIQUID (0\u201399\xB0C)! Tap jam to puff!" : "Needs SOLID (<0\xB0C)! Tap jam to puff!";
        this.sayEngineer(needMsg, "worried", 4);
        this.syncGameHandle();
        return;
      }
      const pipe = this.pipeSprites[ing.laneIndex];
      if (pipe) {
        this.tweens.add({
          targets: pipe,
          scaleX: 0.53,
          scaleY: 0.43,
          duration: 100,
          yoyo: true
        });
      }
      const orderIdx = this.orders.findIndex(
        (o) => o.flavor === ing.flavor && o.targetState === ing.state
      );
      if (orderIdx !== -1) {
        const ord = this.orders.splice(orderIdx, 1)[0];
        this.score += ord.rewardScore;
        this.stars += ord.rewardStars;
        this.ordersCompleted++;
        this.totalOrdersFulfilled++;
        audioManager.playSfx(this, "sfx_order", 0.7);
        this.spawnFloatingText(PIPE_X - 40, ing.y - 38, `ORDER FILLED! +${ord.rewardScore}`, "#ffe066", "20px");
        this.spawnPopRing(PIPE_X - 24, ing.y - 8, 16769126);
        this.sayEngineer(`Yum! ${FLAVORS[ord.flavor].name} ${ord.targetState.toUpperCase()} delivered!`, "happy", 3);
        this.refillOrders();
        this.renderOrderTickets();
      } else {
        this.score += 35;
        audioManager.playSfx(this, "sfx_click", 0.45);
        this.spawnFloatingText(PIPE_X - 30, ing.y - 32, "+35 SORTED!", laneCfg.accentHex, "17px");
      }
      if (this.score > this.highScore) {
        this.highScore = this.score;
        persistSave({ highScore: this.highScore });
      }
      this.destroyIngredient(ing);
      this.updateHud();
      if (this.ordersCompleted >= this.roundCfg.ordersTarget) {
        this.openUpgradeShop();
      }
      this.syncGameHandle();
    }
    loseLife() {
      this.lives = Math.max(0, this.lives - 1);
      this.updateHud();
      if (this.lives <= 0) {
        this.triggerGameOver();
      } else {
        this.sayEngineer("Careful! Tap jammed pipes quickly to puff them clear!", "worried", 4);
      }
      this.syncGameHandle();
    }
    // ---------------------------------------------------------------------------
    // BETWEEN-ROUND WORKSHOP UPGRADE MODAL & GAME OVER
    // ---------------------------------------------------------------------------
    openUpgradeShop() {
      this.screenState = "upgrade";
      this.spurtActive = false;
      this.spurtBanner.setVisible(false);
      this.spurtOverlayGfx.clear();
      while (this.ingredients.length > 0) {
        this.destroyIngredient(this.ingredients[0]);
      }
      persistSave({
        highScore: Math.max(this.highScore, this.score),
        bestRound: Math.max(getCachedSave().bestRound, this.round + 1)
      });
      this.setEngineerMood("proud");
      this.renderUpgradeModal();
      this.syncGameHandle();
    }
    renderUpgradeModal() {
      this.modalLayer.removeAll(true);
      const dim = this.add.graphics();
      dim.fillStyle(1313542, 0.72);
      dim.fillRect(0, 0, DESIGN_W, DESIGN_H);
      this.modalLayer.add(dim);
      const panel = this.add.graphics();
      panel.fillStyle(3875606, 0.98);
      panel.fillRoundedRect(210, 74, 860, 572, 26);
      panel.lineStyle(5, 15247445, 1);
      panel.strokeRoundedRect(210, 74, 860, 572, 26);
      this.modalLayer.add(panel);
      const title = this.add.text(DESIGN_W / 2, 124, `ROUND ${this.round} COMPLETE!`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "44px",
        color: "#ffe8b8"
      }).setOrigin(0.5);
      const starBal = this.add.text(DESIGN_W / 2, 174, `Workshop Stars Available: \u2605 ${this.stars}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#ffd166"
      }).setOrigin(0.5);
      const nextHint = this.round === 1 ? "Heads up! Round 2 brings SUPERHEATED SPURTS \u2014 equip Turbo Fans!" : `Round ${this.round + 1} rush hour is faster! Upgrade your station below.`;
      const sub = this.add.text(DESIGN_W / 2, 210, nextHint, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#8ce6f0"
      }).setOrigin(0.5);
      this.modalLayer.add([title, starBal, sub]);
      const upgrades = [
        {
          title: "TURBO CRYO-FANS",
          desc: "Chill ingredients 2\xD7 faster!\nEssential for Superheated Spurts.",
          cost: 3,
          icon: "turbo_fan",
          owned: this.turboFans,
          onBuy: () => {
            this.turboFans = true;
            this.cryoDockIcon.setTexture("turbo_fan");
            this.cryoTitleText.setText("TURBO FAN 2\xD7");
            for (const s of this.slots) {
              if (s.device === "cryo") this.setSlotDeviceVisual(s);
            }
          }
        },
        {
          title: "SUPER HEAT COILS",
          desc: "Boil liquids to gas 60% faster\nwith glowing amber coils.",
          cost: 3,
          icon: "heat_lamp",
          owned: this.superCoils,
          onBuy: () => {
            this.superCoils = true;
          }
        },
        {
          title: "EXTRA TOOL KIT",
          desc: "+1 Heat Lamp & +1 Cryo-Fan\nto cover more chambers.",
          cost: 2,
          icon: "cryo_fan",
          owned: false,
          onBuy: () => {
            this.heatPool++;
            this.cryoPool++;
          }
        },
        {
          title: "REPAIR HEART",
          desc: "Restore +1 Factory Heart \u2665\n(Max 3 Hearts).",
          cost: 2,
          icon: "pipe_liquid",
          owned: this.lives >= 3,
          onBuy: () => {
            this.lives = Math.min(3, this.lives + 1);
          }
        }
      ];
      upgrades.forEach((u, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = 435 + col * 410;
        const cy = 308 + row * 124;
        const card = this.add.container(cx, cy);
        const canAfford = !u.owned && this.stars >= u.cost;
        const bg = this.add.graphics();
        bg.fillStyle(u.owned ? 2242600 : 2495756, 0.96);
        bg.fillRoundedRect(-190, -52, 380, 104, 16);
        bg.lineStyle(3, u.owned ? 3725737 : canAfford ? 16765286 : 7360828, 1);
        bg.strokeRoundedRect(-190, -52, 380, 104, 16);
        const ic = this.add.image(-140, 0, u.icon).setScale(0.28);
        const t = this.add.text(-90, -34, u.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "19px",
          color: "#ffe8b8"
        });
        const d = this.add.text(-90, -8, u.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#e6d3bd"
        });
        const badgeLabel = u.owned ? "EQUIPPED" : `BUY \u2605 ${u.cost}`;
        const bBg = this.add.graphics();
        bBg.fillStyle(u.owned ? 2980443 : canAfford ? 15895592 : 5061165, 1);
        bBg.fillRoundedRect(82, -20, 96, 40, 10);
        const bTxt = this.add.text(130, 0, badgeLabel, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "16px",
          color: u.owned ? "#d4ffea" : canAfford ? "#3b1906" : "#9c8674"
        }).setOrigin(0.5);
        card.add([bg, ic, t, d, bBg, bTxt]);
        if (canAfford) {
          card.setSize(380, 104);
          card.setInteractive({ useHandCursor: true });
          card.on("pointerdown", () => {
            this.stars -= u.cost;
            u.onBuy();
            audioManager.playSfx(this, "sfx_order", 0.65);
            this.updateHud();
            this.renderUpgradeModal();
          });
        }
        this.modalLayer.add(card);
      });
      const nextBtn = this.add.container(DESIGN_W / 2, 586);
      const nBg = this.add.graphics();
      nBg.fillStyle(8008718, 1);
      nBg.fillRoundedRect(-156, -28 + 5, 312, 62, 18);
      nBg.fillStyle(15895592, 1);
      nBg.fillRoundedRect(-156, -28, 312, 62, 18);
      nBg.lineStyle(3.5, 16773321, 1);
      nBg.strokeRoundedRect(-156, -28, 312, 62, 18);
      const nTxt = this.add.text(0, 3, `START ROUND ${this.round + 1}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "28px",
        color: "#3b1906"
      }).setOrigin(0.5);
      nextBtn.add([nBg, nTxt]);
      nextBtn.setSize(312, 62);
      nextBtn.setInteractive({ useHandCursor: true });
      nextBtn.on("pointerdown", () => {
        audioManager.playSfx(this, "sfx_click", 0.65);
        this.startNextRound();
      });
      this.modalLayer.add(nextBtn);
    }
    startNextRound() {
      this.modalLayer.removeAll(true);
      this.round++;
      this.roundCfg = getRoundConfig(this.round);
      this.ordersCompleted = 0;
      this.orders = [];
      this.refillOrders();
      this.renderOrderTickets();
      this.spawnTimer = 0.9;
      this.spurtCooldown = Math.max(10, this.roundCfg.spurtIntervalSec - 4);
      this.screenState = "playing";
      this.updateHud();
      this.sayEngineer(
        this.turboFans ? `Round ${this.round}! Turbo Cryo-Fans are humming!` : `Round ${this.round}! Watch out for Superheated Spurts!`,
        "happy",
        4
      );
      this.syncGameHandle();
    }
    triggerGameOver() {
      this.screenState = "gameover";
      this.spurtActive = false;
      this.spurtBanner.setVisible(false);
      this.spurtOverlayGfx.clear();
      persistSave({
        highScore: Math.max(this.highScore, this.score),
        bestRound: Math.max(getCachedSave().bestRound, this.round)
      });
      this.modalLayer.removeAll(true);
      const dim = this.add.graphics();
      dim.fillStyle(1313542, 0.78);
      dim.fillRect(0, 0, DESIGN_W, DESIGN_H);
      this.modalLayer.add(dim);
      const panel = this.add.graphics();
      panel.fillStyle(3875606, 0.98);
      panel.fillRoundedRect(310, 130, 660, 456, 26);
      panel.lineStyle(5, 15247445, 1);
      panel.strokeRoundedRect(310, 130, 660, 456, 26);
      this.modalLayer.add(panel);
      const eng = this.add.sprite(DESIGN_W / 2, 268, "engineer_sheet", 3).setScale(0.32).setOrigin(0.5, 0.88);
      const title = this.add.text(DESIGN_W / 2, 294, "SHIFT COMPLETE!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "46px",
        color: "#ffe8b8"
      }).setOrigin(0.5);
      const stats = this.add.text(
        DESIGN_W / 2,
        384,
        `Final Score: ${this.score}   \u2022   Best Score: ${this.highScore}
Round Reached: ${this.round}   \u2022   Orders Filled: ${this.totalOrdersFulfilled}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "21px",
          color: "#ffefd9",
          align: "center",
          lineSpacing: 10
        }
      ).setOrigin(0.5);
      const retryBtn = this.add.container(DESIGN_W / 2, 496);
      const rBg = this.add.graphics();
      rBg.fillStyle(8008718, 1);
      rBg.fillRoundedRect(-140, -30 + 5, 280, 64, 18);
      rBg.fillStyle(15895592, 1);
      rBg.fillRoundedRect(-140, -30, 280, 64, 18);
      rBg.lineStyle(3.5, 16773321, 1);
      rBg.strokeRoundedRect(-140, -30, 280, 64, 18);
      const rTxt = this.add.text(0, 2, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: "#3b1906"
      }).setOrigin(0.5);
      retryBtn.add([rBg, rTxt]);
      retryBtn.setSize(280, 64);
      retryBtn.setInteractive({ useHandCursor: true });
      retryBtn.on("pointerdown", () => {
        audioManager.playSfx(this, "sfx_click", 0.65);
        this.scene.restart();
      });
      this.modalLayer.add([eng, title, stats, retryBtn]);
      this.syncGameHandle();
    }
    toggleHelpModal() {
      if (this.screenState !== "playing") return;
      this.helpOpen = !this.helpOpen;
      this.paused = this.helpOpen;
      this.modalLayer.removeAll(true);
      if (!this.helpOpen) return;
      const dim = this.add.graphics();
      dim.fillStyle(1313542, 0.72);
      dim.fillRect(0, 0, DESIGN_W, DESIGN_H);
      this.modalLayer.add(dim);
      const panel = this.add.graphics();
      panel.fillStyle(3875606, 0.98);
      panel.fillRoundedRect(260, 120, 760, 470, 24);
      panel.lineStyle(5, 15247445, 1);
      panel.strokeRoundedRect(260, 120, 760, 470, 24);
      this.modalLayer.add(panel);
      const head = this.add.text(DESIGN_W / 2, 168, "STATES OF MATTER FIELD GUIDE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#ffe8b8"
      }).setOrigin(0.5);
      const body = this.add.text(
        DESIGN_W / 2,
        336,
        "\u2022 SOLID (< 0\xB0C): Particles vibrate tightly in place \u2192 Fits SOLID CHUTE\n\n\u2022 LIQUID (0\xB0C \u2013 99\xB0C): Particles flow & bounce \u2192 Fits LIQUID FUNNEL\n\n\u2022 GAS (\u2265 100\xB0C): Particles zip around fast \u2192 Fits GAS VENT\n\n\u2022 DRAG Heat Lamps (+\xB0C) & Cryo-Fans (-\xB0C) onto chamber slots.\n\u2022 TAP any jammed ingredient to fire a Steam Puff and clear it!",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "19px",
          color: "#ffefd9",
          lineSpacing: 6,
          align: "left",
          wordWrap: { width: 680 }
        }
      ).setOrigin(0.5);
      const closeBtn = this.add.container(DESIGN_W / 2, 526);
      const cBg = this.add.graphics();
      cBg.fillStyle(15895592, 1);
      cBg.fillRoundedRect(-110, -24, 220, 48, 14);
      cBg.lineStyle(3, 16773321, 1);
      cBg.strokeRoundedRect(-110, -24, 220, 48, 14);
      const cTxt = this.add.text(0, 0, "GOT IT!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#3b1906"
      }).setOrigin(0.5);
      closeBtn.add([cBg, cTxt]);
      closeBtn.setSize(220, 48);
      closeBtn.setInteractive({ useHandCursor: true });
      closeBtn.on("pointerdown", () => {
        audioManager.playSfx(this, "sfx_click", 0.5);
        this.toggleHelpModal();
      });
      this.modalLayer.add([head, body, closeBtn]);
    }
    // ---------------------------------------------------------------------------
    // FX & HUD HELPERS
    // ---------------------------------------------------------------------------
    spawnFloatingText(x, y, text, color, fontSize = "18px") {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize,
        color,
        stroke: "#261208",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.fxLayer.add(t);
      this.floatingFx.push({ obj: t, vx: 0, vy: -42, life: 1.15, maxLife: 1.15 });
    }
    spawnPopRing(x, y, color) {
      const c = this.add.circle(x, y, 16).setStrokeStyle(4, color, 0.95).setFillStyle(color, 0.15);
      this.fxLayer.add(c);
      this.floatingFx.push({ obj: c, vx: 0, vy: 0, life: 0.36, maxLife: 0.36, scaleGrow: 2.6 });
    }
    spawnSteamPuffBurst(x, y) {
      for (let i = 0; i < 10; i++) {
        const ang = i / 10 * Math.PI * 2 + Math.random() * 0.4;
        const spd = 55 + Math.random() * 75;
        const puff = this.add.circle(x, y, 10 + Math.random() * 9, 16777215, 0.92);
        this.fxLayer.add(puff);
        this.floatingFx.push({
          obj: puff,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          life: 0.52,
          maxLife: 0.52,
          scaleGrow: 1.6
        });
      }
    }
    updateFloatingFx(dt) {
      for (let i = this.floatingFx.length - 1; i >= 0; i--) {
        const fx = this.floatingFx[i];
        fx.life -= dt;
        if (fx.life <= 0) {
          fx.obj.destroy();
          this.floatingFx.splice(i, 1);
          continue;
        }
        const prog = 1 - fx.life / fx.maxLife;
        fx.obj.x += fx.vx * dt;
        fx.obj.y += fx.vy * dt;
        fx.obj.setAlpha(1 - prog);
        if (fx.scaleGrow) {
          fx.obj.setScale(1 + prog * fx.scaleGrow);
        }
      }
    }
    setEngineerMood(mood) {
      this.engineerMood = mood;
      const frame = mood === "idle" ? 0 : mood === "happy" ? 1 : mood === "worried" ? 2 : 3;
      this.engineerSprite.setFrame(frame);
    }
    sayEngineer(msg, mood, durationSec) {
      this.speechText.setText(msg);
      this.setEngineerMood(mood);
      this.engineerMoodTimer = durationSec;
    }
    updateHud() {
      this.roundText.setText(`ROUND ${this.round}`);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.starsText.setText(`\u2605 ${this.stars}`);
      this.heartsText.setText("\u2665".repeat(this.lives) + "\u2661".repeat(Math.max(0, 3 - this.lives)));
      this.progressText.setText(`${this.ordersCompleted} / ${this.roundCfg.ordersTarget}`);
      this.heatCountText.setText(`Available: ${this.heatPool}`);
      this.cryoCountText.setText(`Available: ${this.cryoPool}`);
    }
    syncGameHandle() {
      if (!window.game) return;
      const placed = this.slots.filter((s) => s.device !== null).length;
      const jammed = this.ingredients.filter((i) => i.jammed).length;
      window.game.state.screen = this.screenState;
      window.game.state.score = this.score;
      window.game.state.highScore = this.highScore;
      window.game.state.lives = this.lives;
      window.game.state.round = this.round;
      window.game.state.stars = this.stars;
      window.game.state.ordersCompleted = this.ordersCompleted;
      window.game.state.ordersTarget = this.roundCfg.ordersTarget;
      window.game.state.turboFans = this.turboFans;
      window.game.state.superCoils = this.superCoils;
      window.game.state.spurtActive = this.spurtActive;
      window.game.state.jammedCount = jammed;
      window.game.state.player = {
        mood: this.engineerMood,
        heatPool: this.heatPool,
        cryoPool: this.cryoPool,
        placedDevices: placed
      };
    }
  };

  // src/main.ts
  function createGame() {
    const container = document.getElementById("game-container") ?? document.body;
    const gameHandle = {
      state: {
        screen: "title",
        score: 0,
        highScore: 0,
        lives: 3,
        round: 1,
        stars: 0,
        ordersCompleted: 0,
        ordersTarget: 4,
        turboFans: false,
        superCoils: false,
        spurtActive: false,
        jammedCount: 0,
        player: {
          mood: "idle",
          heatPool: 3,
          cryoPool: 3,
          placedDevices: 0
        }
      },
      sim(seconds) {
        const factory = game.scene.getScene("FactoryScene");
        if (factory && factory.scene.isActive()) {
          factory.stepSim(seconds);
        }
      },
      pause() {
        const factory = game.scene.getScene("FactoryScene");
        if (factory && factory.scene.isActive()) {
          factory.setPaused(true);
        }
      },
      resume() {
        const factory = game.scene.getScene("FactoryScene");
        if (factory && factory.scene.isActive()) {
          factory.setPaused(false);
        }
      },
      triggerSpurt() {
        const factory = game.scene.getScene("FactoryScene");
        if (factory && factory.scene.isActive()) {
          factory.triggerSuperheatedSpurt();
        }
      }
    };
    window.game = gameHandle;
    const config = {
      type: import_phaser4.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b1a12",
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        autoCenter: import_phaser4.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        pixelArt: false
      },
      scene: [BootScene, TitleScene, FactoryScene]
    };
    const game = new import_phaser4.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createGame, { once: true });
  } else {
    createGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUZhRDE3Ti9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc3lzdGVtcy9BdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL3NjZW5lcy9GYWN0b3J5U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEZhY3RvcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0ZhY3RvcnlTY2VuZSc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGNyZWF0ZUdhbWUoKTogdm9pZCB7XG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpID8/IGRvY3VtZW50LmJvZHk7XG5cbiAgY29uc3QgZ2FtZUhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBoaWdoU2NvcmU6IDAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHJvdW5kOiAxLFxuICAgICAgc3RhcnM6IDAsXG4gICAgICBvcmRlcnNDb21wbGV0ZWQ6IDAsXG4gICAgICBvcmRlcnNUYXJnZXQ6IDQsXG4gICAgICB0dXJib0ZhbnM6IGZhbHNlLFxuICAgICAgc3VwZXJDb2lsczogZmFsc2UsXG4gICAgICBzcHVydEFjdGl2ZTogZmFsc2UsXG4gICAgICBqYW1tZWRDb3VudDogMCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBtb29kOiAnaWRsZScsXG4gICAgICAgIGhlYXRQb29sOiAzLFxuICAgICAgICBjcnlvUG9vbDogMyxcbiAgICAgICAgcGxhY2VkRGV2aWNlczogMCxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBmYWN0b3J5ID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnRmFjdG9yeVNjZW5lJykgYXMgRmFjdG9yeVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKGZhY3RvcnkgJiYgZmFjdG9yeS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICAgIGZhY3Rvcnkuc3RlcFNpbShzZWNvbmRzKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY29uc3QgZmFjdG9yeSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0ZhY3RvcnlTY2VuZScpIGFzIEZhY3RvcnlTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChmYWN0b3J5ICYmIGZhY3Rvcnkuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgICBmYWN0b3J5LnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGNvbnN0IGZhY3RvcnkgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdGYWN0b3J5U2NlbmUnKSBhcyBGYWN0b3J5U2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAoZmFjdG9yeSAmJiBmYWN0b3J5LnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgICAgZmFjdG9yeS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfVxuICAgIH0sXG4gICAgdHJpZ2dlclNwdXJ0KCkge1xuICAgICAgY29uc3QgZmFjdG9yeSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0ZhY3RvcnlTY2VuZScpIGFzIEZhY3RvcnlTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChmYWN0b3J5ICYmIGZhY3Rvcnkuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgICBmYWN0b3J5LnRyaWdnZXJTdXBlcmhlYXRlZFNwdXJ0KCk7XG4gICAgICB9XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmIxYTEyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHBpeGVsQXJ0OiBmYWxzZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBGYWN0b3J5U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBjcmVhdGVHYW1lLCB7IG9uY2U6IHRydWUgfSk7XG59IGVsc2Uge1xuICBjcmVhdGVHYW1lKCk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgaHlkcmF0ZVNhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBhdWRpb01hbmFnZXIgfSBmcm9tICcuLi9zeXN0ZW1zL0F1ZGlvTWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMmIxYTEyJyk7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzYwLCB3aWR0aCAqIDAuNik7XG4gICAgY29uc3QgYmFySCA9IDIyO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0IC8gMjtcblxuICAgIGNvbnN0IGZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmcmFtZS5maWxsU3R5bGUoMHg0YTJlMWYsIDEpO1xuICAgIGZyYW1lLmZpbGxSb3VuZGVkUmVjdChjeCAtIGJhclcgLyAyIC0gNCwgY3kgLSBiYXJIIC8gMiAtIDQsIGJhclcgKyA4LCBiYXJIICsgOCwgMTIpO1xuICAgIGZyYW1lLmxpbmVTdHlsZSgzLCAweGQ0OWE1YSwgMSk7XG4gICAgZnJhbWUuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBiYXJXIC8gMiAtIDQsIGN5IC0gYmFySCAvIDIgLSA0LCBiYXJXICsgOCwgYmFySCArIDgsIDEyKTtcblxuICAgIGNvbnN0IGZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDM0LCAnV2FybWluZyB1cCB0aGUgYm9pbGVycy4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlY2QxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBmaWxsLmNsZWFyKCk7XG4gICAgICBmaWxsLmZpbGxTdHlsZSgweGZmOWY0MywgMSk7XG4gICAgICBmaWxsLmZpbGxSb3VuZGVkUmVjdChjeCAtIGJhclcgLyAyLCBjeSAtIGJhckggLyAyLCBNYXRoLm1heCgxMiwgYmFyVyAqIHZhbCksIGJhckgsIDgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxhYmVsLnNldFRleHQoJ1JlYWR5IScpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZhY3RvcnlfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2ZhY3RvcnlfYmcucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzICYgU2hlZXRzXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdlbmdpbmVlcl9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9lbmdpbmVlcl9zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2luZ3JlZGllbnRfc3RhdGVzJywgJ2Fzc2V0cy9zcHJpdGVzL2luZ3JlZGllbnRfc3RhdGVzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGVhdF9sYW1wJywgJ2Fzc2V0cy9zcHJpdGVzL2hlYXRfbGFtcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyeW9fZmFuJywgJ2Fzc2V0cy9zcHJpdGVzL2NyeW9fZmFuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHVyYm9fZmFuJywgJ2Fzc2V0cy9zcHJpdGVzL3R1cmJvX2Zhbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpcGVfZ2FzJywgJ2Fzc2V0cy9zcHJpdGVzL3BpcGVfZ2FzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGlwZV9saXF1aWQnLCAnYXNzZXRzL3Nwcml0ZXMvcGlwZV9saXF1aWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaXBlX3NvbGlkJywgJ2Fzc2V0cy9zcHJpdGVzL3BpcGVfc29saWQucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnZmFjdG9yeV9iZ20nLCAnYXNzZXRzL2F1ZGlvL2ZhY3RvcnlfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3BsYWNlJywgJ2Fzc2V0cy9hdWRpby9zZnhfcGxhY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcmVtb3ZlJywgJ2Fzc2V0cy9hdWRpby9zZnhfcmVtb3ZlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2ZyZWV6ZScsICdhc3NldHMvYXVkaW8vc2Z4X2ZyZWV6ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9tZWx0JywgJ2Fzc2V0cy9hdWRpby9zZnhfbWVsdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9ib2lsJywgJ2Fzc2V0cy9hdWRpby9zZnhfYm9pbC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9wdWZmJywgJ2Fzc2V0cy9hdWRpby9zZnhfcHVmZi53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9vcmRlcicsICdhc3NldHMvYXVkaW8vc2Z4X29yZGVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2phbScsICdhc3NldHMvYXVkaW8vc2Z4X2phbS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zcHVydCcsICdhc3NldHMvYXVkaW8vc2Z4X3NwdXJ0LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgY3JlYXRlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBQcm9taXNlLmFsbChbZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpLCBoeWRyYXRlU2F2ZSgpXSksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDkwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBDb250aW51ZSBjbGVhbmx5IGV2ZW4gaWYgZm9udC9zdG9yYWdlIHByb21pc2UgcmVqZWN0c1xuICAgIH1cbiAgICBhdWRpb01hbmFnZXIuaW5pdEZyb21TYXZlKCk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnZnJvc3Rfc3RlYW1fZXhwcmVzc19zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0Um91bmQ6IDEsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxubGV0IGNhY2hlZFNhdmU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldENhY2hlZFNhdmUoKTogU2F2ZURhdGEge1xuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICBjYWNoZWRTYXZlID0gbm9ybWFsaXplU2F2ZShyYXcpO1xuICAgICAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgdGV4dCA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSkgPz8gbWVtRmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKTtcbiAgICAgICAgaWYgKHRleHQpIHtcbiAgICAgICAgICBjYWNoZWRTYXZlID0gbm9ybWFsaXplU2F2ZShKU09OLnBhcnNlKHRleHQpKTtcbiAgICAgICAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIGNvbnN0IHRleHQgPSBtZW1GYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgICAgICBpZiAodGV4dCkge1xuICAgICAgICAgIGNhY2hlZFNhdmUgPSBub3JtYWxpemVTYXZlKEpTT04ucGFyc2UodGV4dCkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgc3RvcmFnZSByZWFkIGZhaWx1cmU7IGtlZXAgZGVmYXVsdHNcbiAgfVxuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlKHBhcnRpYWw6IFBhcnRpYWw8U2F2ZURhdGE+KTogdm9pZCB7XG4gIGNhY2hlZFNhdmUgPSBub3JtYWxpemVTYXZlKHsgLi4uY2FjaGVkU2F2ZSwgLi4ucGFydGlhbCB9KTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjYWNoZWRTYXZlKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZW5jb2RlZCA9IEpTT04uc3RyaW5naWZ5KGNhY2hlZFNhdmUpO1xuICAgIG1lbUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgZW5jb2RlZCk7XG4gICAgdHJ5IHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgZW5jb2RlZCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrIGFscmVhZHkgc2F2ZWQgaW4gbWVtRmFsbGJhY2tcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFBhcnRpYWw8U2F2ZURhdGE+KTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjYWNoZWRTYXZlID0gbm9ybWFsaXplU2F2ZSh7IC4uLmNhY2hlZFNhdmUsIC4uLmdldFNuYXBzaG90KCkgfSk7XG4gICAgICAgIHJldHVybiB7IFtTVE9SQUdFX0tFWV06IGNhY2hlZFNhdmUgfTtcbiAgICAgIH0sXG4gICAgICB7IGludGVydmFsTXM6IDEwMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cblxuZnVuY3Rpb24gbm9ybWFsaXplU2F2ZShyYXc6IFBhcnRpYWw8U2F2ZURhdGE+KTogU2F2ZURhdGEge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5oaWdoU2NvcmUhKSkgOiAwLFxuICAgIGJlc3RSb3VuZDogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0Um91bmQpID8gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihyYXcuYmVzdFJvdW5kISkpIDogMSxcbiAgICBtdXRlZDogQm9vbGVhbihyYXcubXV0ZWQpLFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfcGxhY2UnXG4gIHwgJ3NmeF9yZW1vdmUnXG4gIHwgJ3NmeF9mcmVlemUnXG4gIHwgJ3NmeF9tZWx0J1xuICB8ICdzZnhfYm9pbCdcbiAgfCAnc2Z4X3B1ZmYnXG4gIHwgJ3NmeF9vcmRlcidcbiAgfCAnc2Z4X2phbSdcbiAgfCAnc2Z4X3NwdXJ0J1xuICB8ICdzZnhfY2xpY2snO1xuXG5jbGFzcyBBdWRpb01hbmFnZXJJbXBsIHtcbiAgcHJpdmF0ZSBiZ20/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaW5pdEZyb21TYXZlKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBnZXRDYWNoZWRTYXZlKCkubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgY29uc3Qgc20gPSBzY2VuZS5zb3VuZDtcbiAgICBpZiAoc20gJiYgJ2NvbnRleHQnIGluIHNtICYmIChzbSBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXIpLmNvbnRleHQ/LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgKHNtIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcikuY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHRoaXMuZW5zdXJlQmdtKHNjZW5lKTtcbiAgfVxuXG4gIHB1YmxpYyBlbnN1cmVCZ20oc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmJnbSAmJiB0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgICh0aGlzLmJnbSBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZCkuc2V0TXV0ZSh0aGlzLm11dGVkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKCFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2ZhY3RvcnlfYmdtJykpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYmdtID0gc2NlbmUuc291bmQuYWRkKCdmYWN0b3J5X2JnbScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgICBtdXRlOiB0aGlzLm11dGVkLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgYmxvY2tzIHVudGlsIG5leHQgZ2VzdHVyZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgcGVyc2lzdFNhdmUoeyBtdXRlZDogdGhpcy5tdXRlZCB9KTtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgICh0aGlzLmJnbSBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZCkuc2V0TXV0ZSh0aGlzLm11dGVkKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lKTtcbiAgICAgIHRoaXMucGxheVNmeChzY2VuZSwgJ3NmeF9jbGljaycsIDAuNDUpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBhdWRpbyBjb250ZXh0IG5vdCByZWFkeVxuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW9NYW5hZ2VyID0gbmV3IEF1ZGlvTWFuYWdlckltcGwoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBERVNJR05fSCwgREVTSUdOX1csIEZMQVZPUlMsIGdldE1hdHRlclN0YXRlLCBnZXRTdGF0ZUNvbG9ySGV4IH0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBhdWRpb01hbmFnZXIgfSBmcm9tICcuLi9zeXN0ZW1zL0F1ZGlvTWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJldmlld1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcHJldmlld01vbGVjdWxlcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmV2aWV3VGVtcEJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5naW5lZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGJlbHRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGxheUJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZGVtb1RpbWUgPSAwO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRlbW9UaW1lID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMmIxYTEyJyk7XG5cbiAgICAvLyBGdWxsLXZpZXdwb3J0IGJhY2tncm91bmQgaW1hZ2VcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZhY3RvcnlfYmcnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHZpZ25ldHRlIGZvciBzdG9yeWJvb2sgcmVhZGFiaWxpdHlcbiAgICB0aGlzLnN0YWdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gV2FybSB0cmFuc2x1Y2VudCBjZW50ZXIgYmFja2Ryb3AgcGxhdGUgYmVoaW5kIHRpdGxlIGNhcmRcbiAgICBjb25zdCBwYW5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWxHZnguZmlsbFN0eWxlKDB4M2IyMzE2LCAwLjg2KTtcbiAgICBwYW5lbEdmeC5maWxsUm91bmRlZFJlY3QoMjAwLCA0OCwgODgwLCA2MjQsIDI4KTtcbiAgICBwYW5lbEdmeC5saW5lU3R5bGUoNSwgMHhlOGE4NTUsIDEpO1xuICAgIHBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDIwMCwgNDgsIDg4MCwgNjI0LCAyOCk7XG4gICAgcGFuZWxHZngubGluZVN0eWxlKDIsIDB4ZmZmMGQ0LCAwLjM1KTtcbiAgICBwYW5lbEdmeC5zdHJva2VSb3VuZGVkUmVjdCgyMTAsIDU4LCA4NjAsIDYwNCwgMjIpO1xuICAgIHRoaXMuc3RhZ2UuYWRkKHBhbmVsR2Z4KTtcblxuICAgIC8vIFRpdGxlIEJhbm5lclxuICAgIGNvbnN0IHRpdGxlU2hhZG93ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KERFU0lHTl9XIC8gMiwgMTE0LCAnRlJPU1QgJiBTVEVBTSBFWFBSRVNTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc1OHB4JyxcbiAgICAgICAgY29sb3I6ICcjMmIxNjBjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMTYwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMTAsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IHRpdGxlTWFpbiA9IHRoaXMuYWRkXG4gICAgICAudGV4dChERVNJR05fVyAvIDIsIDExMCwgJ0ZST1NUICYgU1RFQU0gRVhQUkVTUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThiOCcsXG4gICAgICAgIHN0cm9rZTogJyM2YjM4MTgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoREVTSUdOX1cgLyAyLCAxNjIsICdNYWdpY2FsIEljZS1DcmVhbSAmIFRlYSBQaGFzZS1DaGFuZ2UgRmFjdG9yeScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOGNlNmYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YWdlLmFkZChbdGl0bGVTaGFkb3csIHRpdGxlTWFpbiwgc3VidGl0bGVdKTtcblxuICAgIC8vIExpdmUgYW5pbWF0ZWQgbWluaS1jb252ZXlvciBkZW1vbnN0cmF0aW9uIVxuICAgIHRoaXMuYmVsdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGFnZS5hZGQodGhpcy5iZWx0R2Z4KTtcblxuICAgIGNvbnN0IGxhbXBEZW1vID0gdGhpcy5hZGQuaW1hZ2UoNDkwLCAyNjgsICdoZWF0X2xhbXAnKS5zZXRTY2FsZSgwLjM2KTtcbiAgICBjb25zdCBmYW5EZW1vID0gdGhpcy5hZGQuaW1hZ2UoNzkwLCAyNjgsICdjcnlvX2ZhbicpLnNldFNjYWxlKDAuMzYpO1xuICAgIGNvbnN0IGxhbXBDYXAgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNDkwLCAzMjYsICdIRUFUIExBTVAgKCtcdTAwQjBDKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZiZTZiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgZmFuQ2FwID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDc5MCwgMzI2LCAnQ1JZTy1GQU4gKC1cdTAwQjBDKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjN2NlOGY1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFnZS5hZGQoW2xhbXBEZW1vLCBmYW5EZW1vLCBsYW1wQ2FwLCBmYW5DYXBdKTtcblxuICAgIHRoaXMucHJldmlld1Nwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgzMzAsIDI3MiwgJ2luZ3JlZGllbnRfc3RhdGVzJywgMCkuc2V0U2NhbGUoMC4yNCkuc2V0T3JpZ2luKDAuNSwgMC43Mik7XG4gICAgdGhpcy5wcmV2aWV3U3ByaXRlLnNldFRpbnQoRkxBVk9SUy5iZXJyeS50aW50KTtcbiAgICB0aGlzLnByZXZpZXdNb2xlY3VsZXMgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHJldmlld1RlbXBCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgzMzAsIDMwNCwgJy0xNVx1MDBCMEMgU09MSUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyNDNjNDcnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFnZS5hZGQoW3RoaXMucHJldmlld1Nwcml0ZSwgdGhpcy5wcmV2aWV3TW9sZWN1bGVzLCB0aGlzLnByZXZpZXdUZW1wQmFkZ2VdKTtcblxuICAgIC8vIDMgU3RhdGVzIG9mIE1hdHRlciBTY2llbmNlIENhcmRzXG4gICAgY29uc3Qgc3RhdGVzID0gW1xuICAgICAge1xuICAgICAgICB4OiAzNzUsXG4gICAgICAgIHRpdGxlOiAnU09MSUQgKDwgMFx1MDBCMEMpJyxcbiAgICAgICAgZGVzYzogJ1RpZ2h0IHZpYnJhdGluZ1xcbnBhcnRpY2xlcyBcdTIxOTIgQ2h1dGUnLFxuICAgICAgICBjb2xvcjogMHg0ZGQwZTEsXG4gICAgICAgIHBpcGU6ICdwaXBlX3NvbGlkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHg6IDY0MCxcbiAgICAgICAgdGl0bGU6ICdMSVFVSUQgKDBcdTAwQjBcdTIwMTM5OVx1MDBCMEMpJyxcbiAgICAgICAgZGVzYzogJ0Zsb3dpbmcgYm91bmN5XFxucGFydGljbGVzIFx1MjE5MiBGdW5uZWwnLFxuICAgICAgICBjb2xvcjogMHgzOGQ5YTksXG4gICAgICAgIHBpcGU6ICdwaXBlX2xpcXVpZCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB4OiA5MDUsXG4gICAgICAgIHRpdGxlOiAnR0FTIChcdTIyNjUgMTAwXHUwMEIwQyknLFxuICAgICAgICBkZXNjOiAnRmFzdCB6aXBwaW5nXFxucGFydGljbGVzIFx1MjE5MiBWZW50JyxcbiAgICAgICAgY29sb3I6IDB4ZmY5ZjQzLFxuICAgICAgICBwaXBlOiAncGlwZV9nYXMnLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBzdCBvZiBzdGF0ZXMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY2FyZC5maWxsU3R5bGUoMHgyODE3MGUsIDAuOSk7XG4gICAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChzdC54IC0gMTE4LCAzNTYsIDIzNiwgMTI2LCAxNik7XG4gICAgICBjYXJkLmxpbmVTdHlsZSgzLCBzdC5jb2xvciwgMC45KTtcbiAgICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3Qoc3QueCAtIDExOCwgMzU2LCAyMzYsIDEyNiwgMTYpO1xuXG4gICAgICBjb25zdCBwaXBlSWNvbiA9IHRoaXMuYWRkLmltYWdlKHN0LnggLSA3MiwgNDIwLCBzdC5waXBlKS5zZXRTY2FsZSgwLjI4KTtcbiAgICAgIGNvbnN0IHRIZWFkID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3QueCArIDI4LCAzODQsIHN0LnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogYCMke3N0LmNvbG9yLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg2LCAnMCcpfWAsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHREZXNjID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3QueCArIDI4LCA0MzQsIHN0LmRlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlZmQ5JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuc3RhZ2UuYWRkKFtjYXJkLCBwaXBlSWNvbiwgdEhlYWQsIHREZXNjXSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlZXJmdWwgSnVuaW9yIEVuZ2luZWVyIE1hc2NvdCBvbiBib3R0b20tbGVmdCBvZiBjYXJkXG4gICAgY29uc3QgcG9ydEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcG9ydEdmeC5maWxsU3R5bGUoMHhmNWUyYzQsIDEpO1xuICAgIHBvcnRHZnguZmlsbENpcmNsZSgyODYsIDU3NCwgNTgpO1xuICAgIHBvcnRHZngubGluZVN0eWxlKDUsIDB4ZDQ4YjQyLCAxKTtcbiAgICBwb3J0R2Z4LnN0cm9rZUNpcmNsZSgyODYsIDU3NCwgNTgpO1xuICAgIHRoaXMuZW5naW5lZXJTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMjg2LCA2MTYsICdlbmdpbmVlcl9zaGVldCcsIDEpLnNldFNjYWxlKDAuMzIpLnNldE9yaWdpbigwLjUsIDAuODgpO1xuICAgIHRoaXMuc3RhZ2UuYWRkKFtwb3J0R2Z4LCB0aGlzLmVuZ2luZWVyU3ByaXRlXSk7XG5cbiAgICAvLyBDb25jaXNlIGRldmljZS1hd2FyZSB0aXBcbiAgICBjb25zdCBpc0NvYXJzZSA9IHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgY29uc3QgdGlwVGV4dCA9IGlzQ29hcnNlXG4gICAgICA/ICdEcmFnIEhlYXQgTGFtcHMgJiBDcnlvLUZhbnMgb250byBjaGFtYmVycyBcdTIwMjIgVGFwIGphbW1lZCBwaXBlcyB0byBwdWZmIGNsZWFyISdcbiAgICAgIDogJ0RyYWcgSGVhdCBMYW1wcyAmIENyeW8tRmFucyBvbnRvIGNoYW1iZXJzIFx1MjAyMiBDbGljayBqYW1tZWQgcGlwZXMgdG8gcHVmZiBjbGVhciEnO1xuICAgIGNvbnN0IHRpcCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChERVNJR05fVyAvIDIgKyAzMCwgNTE0LCB0aXBUZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTRiYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhZ2UuYWRkKHRpcCk7XG5cbiAgICAvLyBIaWdoIFNjb3JlIGJhZGdlIGlmIHNhdmVkXG4gICAgY29uc3Qgc2F2ZSA9IGdldENhY2hlZFNhdmUoKTtcbiAgICBpZiAoc2F2ZS5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICBjb25zdCBocyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDk3MCwgNTc0LCBgQkVTVCBTQ09SRVxcbiR7c2F2ZS5oaWdoU2NvcmV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuc3RhZ2UuYWRkKGhzKTtcbiAgICB9XG5cbiAgICAvLyBCaWcgQ2h1bmt5IFBsYXkgQnV0dG9uXG4gICAgdGhpcy5wbGF5QnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKERFU0lHTl9XIC8gMiArIDIwLCA1ODYpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKGhvdmVyZWQ6IGJvb2xlYW4sIHByZXNzZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBjb25zdCB5T2ZmID0gcHJlc3NlZCA/IDQgOiAwO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKDB4N2EzNDBlLCAxKTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMTQyLCAtMzQgKyA2LCAyODQsIDcyLCAyMik7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaG92ZXJlZCA/IDB4ZmZiMzQ3IDogMHhmMjhjMjgsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0xNDIsIC0zNCArIHlPZmYsIDI4NCwgNzIsIDIyKTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSg0LCAweGZmZjBjOSwgMSk7XG4gICAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTQyLCAtMzQgKyB5T2ZmLCAyODQsIDcyLCAyMik7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlLCBmYWxzZSk7XG5cbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEFSVCBGQUNUT1JZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgY29sb3I6ICcjM2IxOTA2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuYWRkKFtidG5CZywgYnRuVGV4dF0pO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5zZXRTaXplKDI4NCwgNzIpO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgZHJhd0J0bih0cnVlLCBmYWxzZSk7XG4gICAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuc2V0U2NhbGUoMS4wNCk7XG4gICAgfSk7XG4gICAgdGhpcy5wbGF5QnRuQ29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgZHJhd0J0bihmYWxzZSwgZmFsc2UpO1xuICAgICAgdGhpcy5wbGF5QnRuQ29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIH0pO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBkcmF3QnRuKHRydWUsIHRydWUpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnN0YWdlLmFkZCh0aGlzLnBsYXlCdG5Db250YWluZXIpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXQgKFNwYWNlIC8gRW50ZXIpXG4gICAgY29uc3Qgb25LZXlTdGFydCA9ICgpID0+IHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCBvbktleVN0YXJ0KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsIG9uS2V5U3RhcnQpO1xuXG4gICAgLy8gUmVnaXN0ZXIgbGF5b3V0IHJlc2l6ZSBoYW5kbGVyXG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vZmYoJ2tleWRvd24tU1BBQ0UnLCBvbktleVN0YXJ0KTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bi1FTlRFUicsIG9uS2V5U3RhcnQpO1xuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIHdpbmRvdy5nYW1lIHN0YXRlIGZvciBwbGF5dGVzdCBpbnNwZWN0aW9uXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuaGlnaFNjb3JlID0gc2F2ZS5oaWdoU2NvcmU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNik7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnRmFjdG9yeVNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBzZWFtbGVzc2x5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnLndpZHRoLCBoIC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIEZpdCAxMjgweDcyMCBzdGFnZSBjbGVhbmx5IGNlbnRlcmVkXG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbih3IC8gREVTSUdOX1csIGggLyBERVNJR05fSCk7XG4gICAgdGhpcy5zdGFnZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgdGhpcy5zdGFnZS5zZXRQb3NpdGlvbigodyAtIERFU0lHTl9XICogc2NhbGUpIC8gMiwgKGggLSBERVNJR05fSCAqIHNjYWxlKSAvIDIpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmRlbW9UaW1lICs9IGR0O1xuXG4gICAgLy8gQW5pbWF0ZSBkZW1vIGNvbnZleW9yIGJlbHRcbiAgICB0aGlzLmJlbHRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmJlbHRHZnguZmlsbFN0eWxlKDB4NGYzYTJjLCAxKTtcbiAgICB0aGlzLmJlbHRHZnguZmlsbFJvdW5kZWRSZWN0KDI5MCwgMjY2LCA3MDAsIDM0LCAxNCk7XG4gICAgdGhpcy5iZWx0R2Z4LmxpbmVTdHlsZSgzLCAweGQ0OWE1YSwgMSk7XG4gICAgdGhpcy5iZWx0R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDI5MCwgMjY2LCA3MDAsIDM0LCAxNCk7XG5cbiAgICBjb25zdCBvZmZzZXQgPSAodGhpcy5kZW1vVGltZSAqIDU1KSAlIDI4O1xuICAgIHRoaXMuYmVsdEdmeC5saW5lU3R5bGUoMywgMHg4NzZhNTUsIDAuOCk7XG4gICAgZm9yIChsZXQgeCA9IDMwNCArIG9mZnNldDsgeCA8IDk4MDsgeCArPSAyOCkge1xuICAgICAgdGhpcy5iZWx0R2Z4LmxpbmVCZXR3ZWVuKHgsIDI3MCwgeCAtIDYsIDI5Nik7XG4gICAgfVxuXG4gICAgLy8gRGVtbyBpbmdyZWRpZW50IGN5Y2xlcyBhY3Jvc3MgYmVsdDogU29saWQgLT4gSGVhdCBMYW1wIC0+IExpcXVpZCAtPiBHYXMgLT4gQ3J5byBGYW4gLT4gU29saWRcbiAgICBjb25zdCBjeWNsZSA9ICh0aGlzLmRlbW9UaW1lICogMC4xNykgJSAxO1xuICAgIGNvbnN0IHggPSAzMjAgKyBjeWNsZSAqIDYzNTtcbiAgICBsZXQgdGVtcCA9IC0xNjtcbiAgICBpZiAoeCA8IDQzMCkge1xuICAgICAgdGVtcCA9IC0xNjtcbiAgICB9IGVsc2UgaWYgKHggPCA3MTApIHtcbiAgICAgIHRlbXAgPSAtMTYgKyAoKHggLSA0MzApIC8gMjgwKSAqIDEzNDsgLy8gaGVhdHMgdXAgdG8gKzExOFx1MDBCMENcbiAgICB9IGVsc2Uge1xuICAgICAgdGVtcCA9IDExOCAtICgoeCAtIDcxMCkgLyAyNDUpICogMTM2OyAvLyBjb29scyBiYWNrIHRvIC0xOFx1MDBCMENcbiAgICB9XG5cbiAgICBjb25zdCBzdCA9IGdldE1hdHRlclN0YXRlKHRlbXApO1xuICAgIGNvbnN0IGZyYW1lSWR4ID0gc3QgPT09ICdzb2xpZCcgPyAwIDogc3QgPT09ICdsaXF1aWQnID8gMSA6IDI7XG4gICAgdGhpcy5wcmV2aWV3U3ByaXRlLnNldEZyYW1lKGZyYW1lSWR4KTtcbiAgICBjb25zdCBmbG9hdFkgPSBzdCA9PT0gJ2dhcycgPyAtMTQgKyBNYXRoLnNpbih0aGlzLmRlbW9UaW1lICogNikgKiA1IDogMDtcbiAgICB0aGlzLnByZXZpZXdTcHJpdGUuc2V0UG9zaXRpb24oeCwgMjcyICsgZmxvYXRZKTtcbiAgICB0aGlzLnByZXZpZXdUZW1wQmFkZ2Uuc2V0UG9zaXRpb24oeCwgMzA2KTtcbiAgICB0aGlzLnByZXZpZXdUZW1wQmFkZ2Uuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHRlbXApfVx1MDBCMEMgJHtzdC50b1VwcGVyQ2FzZSgpfWApO1xuICAgIHRoaXMucHJldmlld1RlbXBCYWRnZS5zZXRDb2xvcihnZXRTdGF0ZUNvbG9ySGV4KHN0KSk7XG5cbiAgICAvLyBWaWJyYXRpbmcgbW9sZWN1bGUgcGFydGljbGVzXG4gICAgdGhpcy5wcmV2aWV3TW9sZWN1bGVzLmNsZWFyKCk7XG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gc3QgPT09ICdzb2xpZCcgPyA0IDogc3QgPT09ICdsaXF1aWQnID8gOSA6IDE2O1xuICAgIGNvbnN0IHNwcmVhZCA9IHN0ID09PSAnc29saWQnID8gNyA6IHN0ID09PSAnbGlxdWlkJyA/IDEzIDogMjI7XG4gICAgdGhpcy5wcmV2aWV3TW9sZWN1bGVzLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKGkgLyA2KSAqIE1hdGguUEkgKiAyICsgdGhpcy5kZW1vVGltZSAqIHNwZWVkTXVsdCAqIDAuNDU7XG4gICAgICBjb25zdCBqaXR0ZXIgPSBNYXRoLnNpbih0aGlzLmRlbW9UaW1lICogc3BlZWRNdWx0ICogMi4yICsgaSAqIDEuOSkgKiAoc3ByZWFkICogMC40KTtcbiAgICAgIGNvbnN0IHB4ID0geCArIE1hdGguY29zKGFuZykgKiAoc3ByZWFkICogMC42NSArIGppdHRlcik7XG4gICAgICBjb25zdCBweSA9IDI1MCArIGZsb2F0WSArIE1hdGguc2luKGFuZyAqIDEuMykgKiAoc3ByZWFkICogMC41NSk7XG4gICAgICB0aGlzLnByZXZpZXdNb2xlY3VsZXMuZmlsbENpcmNsZShweCwgcHksIDMuMik7XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIGJvdW5jZSBvbiBlbmdpbmVlciBtYXNjb3RcbiAgICB0aGlzLmVuZ2luZWVyU3ByaXRlLnNldFkoNjE2ICsgTWF0aC5zaW4odGhpcy5kZW1vVGltZSAqIDMuMikgKiAzKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEZsYXZvckRlZiwgRmxhdm9ySWQsIE1hdHRlclN0YXRlLCBSb3VuZENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgREVTSUdOX1cgPSAxMjgwO1xuZXhwb3J0IGNvbnN0IERFU0lHTl9IID0gNzIwO1xuXG5leHBvcnQgY29uc3QgTUlOX1RFTVAgPSAtMzA7XG5leHBvcnQgY29uc3QgTUFYX1RFTVAgPSAxMzU7XG5leHBvcnQgY29uc3QgTUVMVF9URU1QID0gMDtcbmV4cG9ydCBjb25zdCBCT0lMX1RFTVAgPSAxMDA7XG5cbmV4cG9ydCBjb25zdCBCQVNFX0hFQVRfUkFURSA9IDU0OyAgIC8vIFx1MDBCMEMgcGVyIHNlY29uZFxuZXhwb3J0IGNvbnN0IFNVUEVSX0hFQVRfUkFURSA9IDg2OyAgLy8gXHUwMEIwQyBwZXIgc2Vjb25kIHdpdGggU3VwZXIgQ29pbHNcbmV4cG9ydCBjb25zdCBCQVNFX0NSWU9fUkFURSA9IC01NDsgIC8vIFx1MDBCMEMgcGVyIHNlY29uZFxuZXhwb3J0IGNvbnN0IFRVUkJPX0NSWU9fUkFURSA9IC0xMDg7IC8vIFx1MDBCMEMgcGVyIHNlY29uZCB3aXRoIFR1cmJvIENyeW8tRmFucyAoMnghKVxuXG5leHBvcnQgY29uc3QgTEFORV9DT05GSUdTOiB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHRhcmdldFN0YXRlOiBNYXR0ZXJTdGF0ZTtcbiAgeTogbnVtYmVyO1xuICBwaXBlS2V5OiBzdHJpbmc7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHNob3J0TGFiZWw6IHN0cmluZztcbiAgcmFuZ2VUZXh0OiBzdHJpbmc7XG4gIGFjY2VudENvbG9yOiBudW1iZXI7XG4gIGFjY2VudEhleDogc3RyaW5nO1xufVtdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgdGFyZ2V0U3RhdGU6ICdnYXMnLFxuICAgIHk6IDIwNCxcbiAgICBwaXBlS2V5OiAncGlwZV9nYXMnLFxuICAgIGxhYmVsOiAnR0FTIFZFTlQnLFxuICAgIHNob3J0TGFiZWw6ICdHQVMnLFxuICAgIHJhbmdlVGV4dDogJ1x1MjI2NSAxMDBcdTAwQjBDJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmZjlmNDMsXG4gICAgYWNjZW50SGV4OiAnI2ZmOWY0MycsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICB0YXJnZXRTdGF0ZTogJ2xpcXVpZCcsXG4gICAgeTogMzQ0LFxuICAgIHBpcGVLZXk6ICdwaXBlX2xpcXVpZCcsXG4gICAgbGFiZWw6ICdMSVFVSUQgRlVOTkVMJyxcbiAgICBzaG9ydExhYmVsOiAnTElRVUlEJyxcbiAgICByYW5nZVRleHQ6ICcwXHUwMEIwXHUyMDEzOTlcdTAwQjBDJyxcbiAgICBhY2NlbnRDb2xvcjogMHgzOGQ5YTksXG4gICAgYWNjZW50SGV4OiAnIzM4ZDlhOScsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICB0YXJnZXRTdGF0ZTogJ3NvbGlkJyxcbiAgICB5OiA0ODQsXG4gICAgcGlwZUtleTogJ3BpcGVfc29saWQnLFxuICAgIGxhYmVsOiAnU09MSUQgQ0hVVEUnLFxuICAgIHNob3J0TGFiZWw6ICdTT0xJRCcsXG4gICAgcmFuZ2VUZXh0OiAnPCAwXHUwMEIwQycsXG4gICAgYWNjZW50Q29sb3I6IDB4NGRkMGUxLFxuICAgIGFjY2VudEhleDogJyM0ZGQwZTEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENIQU1CRVJfWFMgPSBbNDcwLCA3NzVdO1xuZXhwb3J0IGNvbnN0IEJFTFRfTEVGVF9YID0gMTk1O1xuZXhwb3J0IGNvbnN0IEJFTFRfUklHSFRfWCA9IDEwMjA7XG5leHBvcnQgY29uc3QgUElQRV9YID0gMTExMDtcblxuZXhwb3J0IGNvbnN0IEZMQVZPUlM6IFJlY29yZDxGbGF2b3JJZCwgRmxhdm9yRGVmPiA9IHtcbiAgYmVycnk6IHtcbiAgICBpZDogJ2JlcnJ5JyxcbiAgICBuYW1lOiAnQmVycnkgQ3JlYW0nLFxuICAgIHRpbnQ6IDB4ZmY5YmI4LFxuICAgIGhleDogJyNmZjdmYTYnLFxuICAgIGFjY2VudEhleDogJyNjOTNiNmInLFxuICAgIHBhcnRpY2xlQ29sb3I6IDB4ZmZkMWUwLFxuICB9LFxuICBob25leToge1xuICAgIGlkOiAnaG9uZXknLFxuICAgIG5hbWU6ICdIb25leSBUZWEnLFxuICAgIHRpbnQ6IDB4ZmZkMjY5LFxuICAgIGhleDogJyNmNWI4M2QnLFxuICAgIGFjY2VudEhleDogJyNhODY5MGEnLFxuICAgIHBhcnRpY2xlQ29sb3I6IDB4ZmZmMGIzLFxuICB9LFxuICBtaW50OiB7XG4gICAgaWQ6ICdtaW50JyxcbiAgICBuYW1lOiAnTWludCBJY2UnLFxuICAgIHRpbnQ6IDB4ODVlZGQ4LFxuICAgIGhleDogJyM1NWQ5YmUnLFxuICAgIGFjY2VudEhleDogJyMxNTgyNmMnLFxuICAgIHBhcnRpY2xlQ29sb3I6IDB4ZDFmZmY1LFxuICB9LFxuICBjb2NvYToge1xuICAgIGlkOiAnY29jb2EnLFxuICAgIG5hbWU6ICdDb2NvYSBTd2lybCcsXG4gICAgdGludDogMHhkNDljNzQsXG4gICAgaGV4OiAnI2I4N2E1MCcsXG4gICAgYWNjZW50SGV4OiAnIzY5M2MxZScsXG4gICAgcGFydGljbGVDb2xvcjogMHhmMmQ0YmQsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRkxBVk9SX0xJU1Q6IEZsYXZvcklkW10gPSBbJ2JlcnJ5JywgJ2hvbmV5JywgJ21pbnQnLCAnY29jb2EnXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldE1hdHRlclN0YXRlKHRlbXA6IG51bWJlcik6IE1hdHRlclN0YXRlIHtcbiAgaWYgKHRlbXAgPCBNRUxUX1RFTVApIHJldHVybiAnc29saWQnO1xuICBpZiAodGVtcCA+PSBCT0lMX1RFTVApIHJldHVybiAnZ2FzJztcbiAgcmV0dXJuICdsaXF1aWQnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3RhdGVDb2xvckhleChzdGF0ZTogTWF0dGVyU3RhdGUpOiBzdHJpbmcge1xuICBpZiAoc3RhdGUgPT09ICdzb2xpZCcpIHJldHVybiAnIzRkZDBlMSc7XG4gIGlmIChzdGF0ZSA9PT0gJ2xpcXVpZCcpIHJldHVybiAnIzM4ZDlhOSc7XG4gIHJldHVybiAnI2ZmOWY0Myc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGF0ZUNvbG9yTnVtKHN0YXRlOiBNYXR0ZXJTdGF0ZSk6IG51bWJlciB7XG4gIGlmIChzdGF0ZSA9PT0gJ3NvbGlkJykgcmV0dXJuIDB4NGRkMGUxO1xuICBpZiAoc3RhdGUgPT09ICdsaXF1aWQnKSByZXR1cm4gMHgzOGQ5YTk7XG4gIHJldHVybiAweGZmOWY0Mztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFJvdW5kQ29uZmlnKHJvdW5kOiBudW1iZXIpOiBSb3VuZENvbmZpZyB7XG4gIGlmIChyb3VuZCA8PSAxKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHJvdW5kOiAxLFxuICAgICAgb3JkZXJzVGFyZ2V0OiA0LFxuICAgICAgYWN0aXZlTGFuZXM6IFswLCAxLCAyXSxcbiAgICAgIHNwYXduSW50ZXJ2YWxTZWM6IDQuMyxcbiAgICAgIGJlbHRTcGVlZDogNjgsXG4gICAgICBzcHVydEVuYWJsZWQ6IGZhbHNlLFxuICAgICAgc3B1cnRJbnRlcnZhbFNlYzogOTk5LFxuICAgIH07XG4gIH1cbiAgaWYgKHJvdW5kID09PSAyKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHJvdW5kOiAyLFxuICAgICAgb3JkZXJzVGFyZ2V0OiA2LFxuICAgICAgYWN0aXZlTGFuZXM6IFswLCAxLCAyXSxcbiAgICAgIHNwYXduSW50ZXJ2YWxTZWM6IDMuNyxcbiAgICAgIGJlbHRTcGVlZDogNzYsXG4gICAgICBzcHVydEVuYWJsZWQ6IHRydWUsXG4gICAgICBzcHVydEludGVydmFsU2VjOiAyMCxcbiAgICB9O1xuICB9XG4gIGlmIChyb3VuZCA9PT0gMykge1xuICAgIHJldHVybiB7XG4gICAgICByb3VuZDogMyxcbiAgICAgIG9yZGVyc1RhcmdldDogOCxcbiAgICAgIGFjdGl2ZUxhbmVzOiBbMCwgMSwgMl0sXG4gICAgICBzcGF3bkludGVydmFsU2VjOiAzLjMsXG4gICAgICBiZWx0U3BlZWQ6IDg0LFxuICAgICAgc3B1cnRFbmFibGVkOiB0cnVlLFxuICAgICAgc3B1cnRJbnRlcnZhbFNlYzogMTcsXG4gICAgfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHJvdW5kLFxuICAgIG9yZGVyc1RhcmdldDogOCArIChyb3VuZCAtIDMpICogMixcbiAgICBhY3RpdmVMYW5lczogWzAsIDEsIDJdLFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IE1hdGgubWF4KDIuMywgMy4zIC0gKHJvdW5kIC0gMykgKiAwLjIyKSxcbiAgICBiZWx0U3BlZWQ6IE1hdGgubWluKDExMiwgODQgKyAocm91bmQgLSAzKSAqIDYpLFxuICAgIHNwdXJ0RW5hYmxlZDogdHJ1ZSxcbiAgICBzcHVydEludGVydmFsU2VjOiBNYXRoLm1heCgxMywgMTcgLSAocm91bmQgLSAzKSAqIDEpLFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIEJBU0VfQ1JZT19SQVRFLFxuICBCQVNFX0hFQVRfUkFURSxcbiAgQkVMVF9MRUZUX1gsXG4gIEJFTFRfUklHSFRfWCxcbiAgQk9JTF9URU1QLFxuICBDSEFNQkVSX1hTLFxuICBERVNJR05fSCxcbiAgREVTSUdOX1csXG4gIEZMQVZPUl9MSVNULFxuICBGTEFWT1JTLFxuICBnZXRNYXR0ZXJTdGF0ZSxcbiAgZ2V0Um91bmRDb25maWcsXG4gIGdldFN0YXRlQ29sb3JIZXgsXG4gIGdldFN0YXRlQ29sb3JOdW0sXG4gIExBTkVfQ09ORklHUyxcbiAgTUFYX1RFTVAsXG4gIE1FTFRfVEVNUCxcbiAgTUlOX1RFTVAsXG4gIFBJUEVfWCxcbiAgU1VQRVJfSEVBVF9SQVRFLFxuICBUVVJCT19DUllPX1JBVEUsXG59IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRTYXZlLCBwZXJzaXN0U2F2ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL3N5c3RlbXMvQXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IERldmljZVR5cGUsIEVuZ2luZWVyTW9vZCwgRmxhdm9ySWQsIE1hdHRlclN0YXRlLCBPcmRlclRpY2tldCwgUm91bmRDb25maWcsIFNjcmVlbk5hbWUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDaGFtYmVyU2xvdE9iaiB7XG4gIGlkOiBzdHJpbmc7XG4gIGxhbmVJbmRleDogbnVtYmVyO1xuICBzbG90SW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGRldmljZTogRGV2aWNlVHlwZSB8IG51bGw7XG4gIGZyYW1lR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGVmZmVjdEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBkZXZpY2VTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGw7XG4gIHJlbW92ZUJ0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGw7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5pbnRlcmZhY2UgSW5ncmVkaWVudE9iaiB7XG4gIGlkOiBudW1iZXI7XG4gIGxhbmVJbmRleDogbnVtYmVyO1xuICBmbGF2b3I6IEZsYXZvcklkO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGVtcDogbnVtYmVyO1xuICBzdGF0ZTogTWF0dGVyU3RhdGU7XG4gIGphbW1lZDogYm9vbGVhbjtcbiAgamFtVGltZXI6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIG1vbEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0ZW1wUGlsbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGZsYXZvckRvdDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgamFtQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGphbVJpbmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHBoYXNlVGltZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdGeCB7XG4gIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2NhbGVHcm93PzogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRmFjdG9yeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gRGlzcGxheSBjb250YWluZXJzXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJlbHRMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2hhbWJlckxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBpbmdyZWRpZW50TGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGZ4TGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBEeW5hbWljIGdyYXBoaWNzXG4gIHByaXZhdGUgYmVsdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcHVydE92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3B1cnRCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNwdXJ0QmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNwdXJ0QmFyRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEhVRCB0ZXh0IGVsZW1lbnRzXG4gIHByaXZhdGUgcm91bmRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhcnNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVhcnRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpY2tldENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gRW5naW5lZXIgbWFzY290XG4gIHByaXZhdGUgZW5naW5lZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHNwZWVjaFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmdpbmVlck1vb2Q6IEVuZ2luZWVyTW9vZCA9ICdpZGxlJztcbiAgcHJpdmF0ZSBlbmdpbmVlck1vb2RUaW1lciA9IDA7XG5cbiAgLy8gVG9vbCBkb2NrXG4gIHByaXZhdGUgaGVhdENvdW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNyeW9Db3VudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjcnlvVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3J5b0RvY2tJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGhlYXRDYXJkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3J5b0NhcmRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBEcmFnIC8gc2VsZWN0IHN0YXRlXG4gIHByaXZhdGUgZHJhZ2dpbmdEZXZpY2U6IHsgdHlwZTogRGV2aWNlVHlwZTsgZnJvbVNsb3Q6IENoYW1iZXJTbG90T2JqIHwgbnVsbDsgZ2hvc3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWREb2NrRGV2aWNlOiBEZXZpY2VUeXBlIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNjcmVlblN0YXRlOiBTY3JlZW5OYW1lID0gJ3BsYXlpbmcnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhlbHBPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgc3RhcnMgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSByb3VuZCA9IDE7XG4gIHByaXZhdGUgcm91bmRDZmc6IFJvdW5kQ29uZmlnID0gZ2V0Um91bmRDb25maWcoMSk7XG4gIHByaXZhdGUgb3JkZXJzQ29tcGxldGVkID0gMDtcbiAgcHJpdmF0ZSB0b3RhbE9yZGVyc0Z1bGZpbGxlZCA9IDA7XG5cbiAgLy8gVXBncmFkZXMgJiBwb29sc1xuICBwcml2YXRlIHR1cmJvRmFucyA9IGZhbHNlO1xuICBwcml2YXRlIHN1cGVyQ29pbHMgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoZWF0UG9vbCA9IDM7XG4gIHByaXZhdGUgY3J5b1Bvb2wgPSAzO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgc2xvdHM6IENoYW1iZXJTbG90T2JqW10gPSBbXTtcbiAgcHJpdmF0ZSBpbmdyZWRpZW50czogSW5ncmVkaWVudE9ialtdID0gW107XG4gIHByaXZhdGUgb3JkZXJzOiBPcmRlclRpY2tldFtdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdGeDogRmxvYXRpbmdGeFtdID0gW107XG4gIHByaXZhdGUgcGlwZVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgbmV4dEVudGl0eUlkID0gMTtcbiAgcHJpdmF0ZSBuZXh0T3JkZXJJZCA9IDE7XG5cbiAgLy8gVGltZXJzXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgYmVsdE9mZnNldCA9IDA7XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDAuODtcbiAgcHJpdmF0ZSBzcHVydENvb2xkb3duID0gMTg7XG4gIHByaXZhdGUgc3B1cnRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzcHVydER1cmF0aW9uID0gMDtcbiAgcHJpdmF0ZSBoYXNQbGFjZWRBbnlEZXZpY2UgPSBmYWxzZTtcblxuICAvLyBTdGFnZSB0cmFuc2Zvcm0gY2FjaGUgZm9yIHBvaW50ZXIgY29vcmRpbmF0ZSBjb252ZXJzaW9uXG4gIHByaXZhdGUgc3RhZ2VTY2FsZSA9IDE7XG4gIHByaXZhdGUgc3RhZ2VPZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSBzdGFnZU9mZnNldFkgPSAwO1xuXG4gIC8vIENsZWFudXAgaGFuZGxlc1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRmFjdG9yeVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmhlbHBPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBnZXRDYWNoZWRTYXZlKCkuaGlnaFNjb3JlO1xuICAgIHRoaXMuc3RhcnMgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMucm91bmRDZmcgPSBnZXRSb3VuZENvbmZpZygxKTtcbiAgICB0aGlzLm9yZGVyc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy50b3RhbE9yZGVyc0Z1bGZpbGxlZCA9IDA7XG4gICAgdGhpcy50dXJib0ZhbnMgPSBmYWxzZTtcbiAgICB0aGlzLnN1cGVyQ29pbHMgPSBmYWxzZTtcbiAgICB0aGlzLmhlYXRQb29sID0gMztcbiAgICB0aGlzLmNyeW9Qb29sID0gMztcblxuICAgIHRoaXMuc2xvdHMgPSBbXTtcbiAgICB0aGlzLmluZ3JlZGllbnRzID0gW107XG4gICAgdGhpcy5vcmRlcnMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nRnggPSBbXTtcbiAgICB0aGlzLnBpcGVTcHJpdGVzID0gW107XG4gICAgdGhpcy5kcmFnZ2luZ0RldmljZSA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZERvY2tEZXZpY2UgPSBudWxsO1xuXG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmJlbHRPZmZzZXQgPSAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDAuODU7XG4gICAgdGhpcy5zcHVydENvb2xkb3duID0gMjA7XG4gICAgdGhpcy5zcHVydEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3B1cnREdXJhdGlvbiA9IDA7XG4gICAgdGhpcy5lbmdpbmVlck1vb2QgPSAnaWRsZSc7XG4gICAgdGhpcy5lbmdpbmVlck1vb2RUaW1lciA9IDA7XG4gICAgdGhpcy5oYXNQbGFjZWRBbnlEZXZpY2UgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMmIxYTEyJyk7XG4gICAgYXVkaW9NYW5hZ2VyLmVuc3VyZUJnbSh0aGlzKTtcblxuICAgIC8vIEZ1bGwtYmxlZWQgYmFja2dyb3VuZFxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZmFjdG9yeV9iZycpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gTG9naWNhbCAxMjgweDcyMCBzdGFnZVxuICAgIHRoaXMuc3RhZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5iZWx0TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5jaGFtYmVyTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5pbmdyZWRpZW50TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5meExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuaHVkTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tb2RhbExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc3RhZ2UuYWRkKFtcbiAgICAgIHRoaXMuYmVsdExheWVyLFxuICAgICAgdGhpcy5jaGFtYmVyTGF5ZXIsXG4gICAgICB0aGlzLmluZ3JlZGllbnRMYXllcixcbiAgICAgIHRoaXMuZnhMYXllcixcbiAgICAgIHRoaXMuaHVkTGF5ZXIsXG4gICAgICB0aGlzLm1vZGFsTGF5ZXIsXG4gICAgXSk7XG5cbiAgICB0aGlzLmJ1aWxkUGxheWZpZWxkKCk7XG4gICAgdGhpcy5idWlsZFRvcEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRCb3R0b21Eb2NrKCk7XG4gICAgdGhpcy5idWlsZFNwdXJ0QmFubmVyKCk7XG5cbiAgICAvLyBTZWVkIGluaXRpYWwgY3VzdG9tZXIgb3JkZXJzXG4gICAgdGhpcy5yZWZpbGxPcmRlcnMoKTtcbiAgICB0aGlzLnJlbmRlck9yZGVyVGlja2V0cygpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICAvLyBHbG9iYWwgcG9pbnRlciBsaXN0ZW5lcnMgZm9yIGRyYWctYW5kLWRyb3BcbiAgICBjb25zdCBvblBvaW50ZXJNb3ZlID0gKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHRoaXMuaGFuZGxlUG9pbnRlck1vdmUocHRyKTtcbiAgICBjb25zdCBvblBvaW50ZXJVcCA9IChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJVcChwdHIpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgb25Qb2ludGVyTW92ZSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgb25Qb2ludGVyVXApO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmFwcGx5TGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIC8vIEF1dG8tc2F2ZSBoaWdoIHNjb3JlXG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0Um91bmQ6IE1hdGgubWF4KGdldENhY2hlZFNhdmUoKS5iZXN0Um91bmQsIHRoaXMucm91bmQpLFxuICAgICAgbXV0ZWQ6IGF1ZGlvTWFuYWdlci5pc011dGVkKCksXG4gICAgfSkpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJtb3ZlJywgb25Qb2ludGVyTW92ZSk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcnVwJywgb25Qb2ludGVyVXApO1xuICAgICAgaWYgKHRoaXMudW5zdWJBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zYXlFbmdpbmVlcignRHJhZyBIZWF0IExhbXBzICYgQ3J5by1GYW5zIG9udG8gY2hhbWJlcnMhJywgJ2lkbGUnLCA2KTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHRvU3RhZ2VQb2ludChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHB0ci54IC0gdGhpcy5zdGFnZU9mZnNldFgpIC8gdGhpcy5zdGFnZVNjYWxlLFxuICAgICAgeTogKHB0ci55IC0gdGhpcy5zdGFnZU9mZnNldFkpIC8gdGhpcy5zdGFnZVNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnLndpZHRoLCBoIC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIHRoaXMuc3RhZ2VTY2FsZSA9IE1hdGgubWluKHcgLyBERVNJR05fVywgaCAvIERFU0lHTl9IKTtcbiAgICB0aGlzLnN0YWdlT2Zmc2V0WCA9ICh3IC0gREVTSUdOX1cgKiB0aGlzLnN0YWdlU2NhbGUpIC8gMjtcbiAgICB0aGlzLnN0YWdlT2Zmc2V0WSA9IChoIC0gREVTSUdOX0ggKiB0aGlzLnN0YWdlU2NhbGUpIC8gMjtcbiAgICB0aGlzLnN0YWdlLnNldFNjYWxlKHRoaXMuc3RhZ2VTY2FsZSk7XG4gICAgdGhpcy5zdGFnZS5zZXRQb3NpdGlvbih0aGlzLnN0YWdlT2Zmc2V0WCwgdGhpcy5zdGFnZU9mZnNldFkpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIEJVSUxEIFBMQVlGSUVMRCAoQ29udmV5b3JzLCBEaXNwZW5zZXJzLCBDaGFtYmVycywgRXhpdCBQaXBlcylcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHByaXZhdGUgYnVpbGRQbGF5ZmllbGQoKTogdm9pZCB7XG4gICAgLy8gU3VidGxlIGRhcmstd2FybSBnbGFzcyBwYW5lbCBiZWhpbmQgY29udmV5b3JzIHNvIGJlbHRzICYgaW5ncmVkaWVudHMgcG9wIGNsZWFubHlcbiAgICBjb25zdCBiYWNrUGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJhY2tQbGF0ZS5maWxsU3R5bGUoMHgyZDFiMTIsIDAuNTIpO1xuICAgIGJhY2tQbGF0ZS5maWxsUm91bmRlZFJlY3QoMTMwLCAxMjgsIDExMTgsIDQyNCwgMjQpO1xuICAgIGJhY2tQbGF0ZS5saW5lU3R5bGUoMywgMHhkNDlhNWEsIDAuNyk7XG4gICAgYmFja1BsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KDEzMCwgMTI4LCAxMTE4LCA0MjQsIDI0KTtcbiAgICB0aGlzLmJlbHRMYXllci5hZGQoYmFja1BsYXRlKTtcblxuICAgIC8vIEFuaW1hdGVkIGNvbnZleW9yIGJlbHQgZ3JhcGhpY3NcbiAgICB0aGlzLmJlbHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYmVsdExheWVyLmFkZCh0aGlzLmJlbHRHZngpO1xuXG4gICAgLy8gU3B1cnQgaGVhdCB3YXNoIG92ZXJsYXlcbiAgICB0aGlzLnNwdXJ0T3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5meExheWVyLmFkZCh0aGlzLnNwdXJ0T3ZlcmxheUdmeCk7XG5cbiAgICAvLyBQZXItbGFuZSBkaXNwZW5zZXJzLCBleGl0IHBpcGVzLCBhbmQgdGhlcm1hbCBjaGFtYmVyIHNsb3RzXG4gICAgZm9yIChjb25zdCBsYW5lIG9mIExBTkVfQ09ORklHUykge1xuICAgICAgLy8gQnJhc3MgZGlzcGVuc2VyIG5venpsZSBvbiB0aGUgbGVmdFxuICAgICAgY29uc3QgZGlzcCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBkaXNwLmZpbGxTdHlsZSgweDhjNTMyNywgMSk7XG4gICAgICBkaXNwLmZpbGxSb3VuZGVkUmVjdCgxNDIsIGxhbmUueSAtIDM0LCA2NiwgNjgsIDEyKTtcbiAgICAgIGRpc3AubGluZVN0eWxlKDMsIDB4M2IxZjBlLCAxKTtcbiAgICAgIGRpc3Auc3Ryb2tlUm91bmRlZFJlY3QoMTQyLCBsYW5lLnkgLSAzNCwgNjYsIDY4LCAxMik7XG4gICAgICBkaXNwLmZpbGxTdHlsZSgweGU4YTg1NSwgMSk7XG4gICAgICBkaXNwLmZpbGxSb3VuZGVkUmVjdCgxOTQsIGxhbmUueSAtIDI0LCAxNiwgNDgsIDQpO1xuICAgICAgZGlzcC5maWxsU3R5bGUobGFuZS5hY2NlbnRDb2xvciwgMC45KTtcbiAgICAgIGRpc3AuZmlsbENpcmNsZSgxNzIsIGxhbmUueSwgMTApO1xuICAgICAgZGlzcC5saW5lU3R5bGUoMiwgMHgyYjE2MGMsIDEpO1xuICAgICAgZGlzcC5zdHJva2VDaXJjbGUoMTcyLCBsYW5lLnksIDEwKTtcbiAgICAgIHRoaXMuYmVsdExheWVyLmFkZChkaXNwKTtcblxuICAgICAgLy8gRXhpdCBwaXBlIHNwcml0ZSBvbiB0aGUgcmlnaHRcbiAgICAgIGNvbnN0IHBpcGUgPSB0aGlzLmFkZC5pbWFnZShQSVBFX1gsIGxhbmUueSAtIDYsIGxhbmUucGlwZUtleSkuc2V0U2NhbGUoMC40Nykuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLnBpcGVTcHJpdGVzLnB1c2gocGlwZSk7XG4gICAgICB0aGlzLmJlbHRMYXllci5hZGQocGlwZSk7XG5cbiAgICAgIC8vIENsZWFyIGRpZWdldGljIHBpcGUgc2lnbiB1bmRlcm5lYXRoL2Jlc2lkZSBwaXBlXG4gICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJhZGdlQmcuZmlsbFN0eWxlKDB4MjgxNjBkLCAwLjk0KTtcbiAgICAgIGJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KFBJUEVfWCAtIDcwLCBsYW5lLnkgKyAzMiwgMTQwLCAyOCwgOCk7XG4gICAgICBiYWRnZUJnLmxpbmVTdHlsZSgyLCBsYW5lLmFjY2VudENvbG9yLCAxKTtcbiAgICAgIGJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3QoUElQRV9YIC0gNzAsIGxhbmUueSArIDMyLCAxNDAsIDI4LCA4KTtcbiAgICAgIGNvbnN0IGJhZGdlVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoUElQRV9YLCBsYW5lLnkgKyA0NiwgYCR7bGFuZS5zaG9ydExhYmVsfSAke2xhbmUucmFuZ2VUZXh0fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiBsYW5lLmFjY2VudEhleCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5iZWx0TGF5ZXIuYWRkKFtiYWRnZUJnLCBiYWRnZVR4dF0pO1xuXG4gICAgICAvLyBUd28gdGhlcm1hbCBjaGFtYmVyIHNsb3RzIHBlciBsYW5lXG4gICAgICBDSEFNQkVSX1hTLmZvckVhY2goKGN4LCBzSWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGZyYW1lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY29uc3QgZWZmZWN0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoY3gsIGxhbmUueSAtIDEwLCAxNTgsIDExNCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICAgIGNvbnN0IHNsb3Q6IENoYW1iZXJTbG90T2JqID0ge1xuICAgICAgICAgIGlkOiBgTCR7bGFuZS5pbmRleH1fUyR7c0lkeH1gLFxuICAgICAgICAgIGxhbmVJbmRleDogbGFuZS5pbmRleCxcbiAgICAgICAgICBzbG90SW5kZXg6IHNJZHgsXG4gICAgICAgICAgeDogY3gsXG4gICAgICAgICAgeTogbGFuZS55LFxuICAgICAgICAgIGRldmljZTogbnVsbCxcbiAgICAgICAgICBmcmFtZUdmeCxcbiAgICAgICAgICBlZmZlY3RHZngsXG4gICAgICAgICAgZGV2aWNlU3ByaXRlOiBudWxsLFxuICAgICAgICAgIHJlbW92ZUJ0bjogbnVsbCxcbiAgICAgICAgICBoaXRab25lLFxuICAgICAgICB9O1xuXG4gICAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWREb2NrRGV2aWNlKSB7XG4gICAgICAgICAgICB0aGlzLnRyeVBsYWNlRGV2aWNlSW5TbG90KHRoaXMuc2VsZWN0ZWREb2NrRGV2aWNlLCBzbG90LCBudWxsKTtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWREb2NrRGV2aWNlID0gbnVsbDtcbiAgICAgICAgICAgIHRoaXMucmVmcmVzaERvY2tTZWxlY3Rpb25WaXN1YWxzKCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNsb3QuZGV2aWNlKSB7XG4gICAgICAgICAgICAvLyBTdGFydCBkcmFnZ2luZyB0aGUgcGxhY2VkIGRldmljZSB0byByZXBvc2l0aW9uIG9yIHJlbW92ZSBpdFxuICAgICAgICAgICAgY29uc3QgZGV2VHlwZSA9IHNsb3QuZGV2aWNlO1xuICAgICAgICAgICAgY29uc3QgZ2hvc3RLZXkgPSBkZXZUeXBlID09PSAnaGVhdCcgPyAnaGVhdF9sYW1wJyA6IHRoaXMudHVyYm9GYW5zID8gJ3R1cmJvX2ZhbicgOiAnY3J5b19mYW4nO1xuICAgICAgICAgICAgY29uc3QgcHQgPSB0aGlzLnRvU3RhZ2VQb2ludChwdHIpO1xuICAgICAgICAgICAgY29uc3QgZ2hvc3QgPSB0aGlzLmFkZC5pbWFnZShwdC54LCBwdC55LCBnaG9zdEtleSkuc2V0U2NhbGUoMC4zNikuc2V0QWxwaGEoMC45Mik7XG4gICAgICAgICAgICB0aGlzLmZ4TGF5ZXIuYWRkKGdob3N0KTtcbiAgICAgICAgICAgIGlmIChzbG90LmRldmljZVNwcml0ZSkgc2xvdC5kZXZpY2VTcHJpdGUuc2V0QWxwaGEoMC4yNSk7XG4gICAgICAgICAgICB0aGlzLmRyYWdnaW5nRGV2aWNlID0geyB0eXBlOiBkZXZUeXBlLCBmcm9tU2xvdDogc2xvdCwgZ2hvc3QgfTtcbiAgICAgICAgICAgIHRoaXMucmVkcmF3QWxsU2xvdHMoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHRoaXMuY2hhbWJlckxheWVyLmFkZChbZnJhbWVHZngsIGVmZmVjdEdmeCwgaGl0Wm9uZV0pO1xuICAgICAgICB0aGlzLnNsb3RzLnB1c2goc2xvdCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgc3RhcnRlciBoaW50IGFib3ZlIGZpcnN0IGNoYW1iZXIgdW50aWwgcGxheWVyIHBsYWNlcyBmaXJzdCBkZXZpY2VcbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KENIQU1CRVJfWFNbMF0sIDEzMiwgJ1x1MjE5MyBEcm9wIEhlYXQgTGFtcCBvciBDcnlvLUZhbiBpbiBhbnkgY2hhbWJlciEgXHUyMTkzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU4YjgnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjM2IyMTEzJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKHRoaXMuaGludFRleHQpO1xuXG4gICAgdGhpcy5yZWRyYXdBbGxTbG90cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdBbGxTbG90cygpOiB2b2lkIHtcbiAgICBjb25zdCBoaWdobGlnaHRFbXB0eSA9IEJvb2xlYW4odGhpcy5kcmFnZ2luZ0RldmljZSB8fCB0aGlzLnNlbGVjdGVkRG9ja0RldmljZSk7XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zbG90cykge1xuICAgICAgc2xvdC5mcmFtZUdmeC5jbGVhcigpO1xuICAgICAgY29uc3QgbGVmdCA9IHNsb3QueCAtIDc0O1xuICAgICAgY29uc3QgdG9wID0gc2xvdC55IC0gNjI7XG4gICAgICBjb25zdCB3ID0gMTQ4O1xuICAgICAgY29uc3QgaCA9IDEwNDtcblxuICAgICAgaWYgKHNsb3QuZGV2aWNlID09PSAnaGVhdCcpIHtcbiAgICAgICAgc2xvdC5mcmFtZUdmeC5maWxsU3R5bGUoMHhmZjhjMmIsIDAuMjIpO1xuICAgICAgICBzbG90LmZyYW1lR2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0LCB0b3AsIHcsIGgsIDE0KTtcbiAgICAgICAgc2xvdC5mcmFtZUdmeC5saW5lU3R5bGUoMy41LCAweGZmYTYzYiwgMC45NSk7XG4gICAgICAgIHNsb3QuZnJhbWVHZnguc3Ryb2tlUm91bmRlZFJlY3QobGVmdCwgdG9wLCB3LCBoLCAxNCk7XG4gICAgICB9IGVsc2UgaWYgKHNsb3QuZGV2aWNlID09PSAnY3J5bycpIHtcbiAgICAgICAgc2xvdC5mcmFtZUdmeC5maWxsU3R5bGUoMHg0ZGQwZTEsIDAuMjIpO1xuICAgICAgICBzbG90LmZyYW1lR2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0LCB0b3AsIHcsIGgsIDE0KTtcbiAgICAgICAgc2xvdC5mcmFtZUdmeC5saW5lU3R5bGUoMy41LCB0aGlzLnR1cmJvRmFucyA/IDB4ODBmN2ZmIDogMHg0ZGQwZTEsIDAuOTUpO1xuICAgICAgICBzbG90LmZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgdywgaCwgMTQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2xvdC5mcmFtZUdmeC5maWxsU3R5bGUoMHgxZjEyMGIsIGhpZ2hsaWdodEVtcHR5ID8gMC40MiA6IDAuMjUpO1xuICAgICAgICBzbG90LmZyYW1lR2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0LCB0b3AsIHcsIGgsIDE0KTtcbiAgICAgICAgc2xvdC5mcmFtZUdmeC5saW5lU3R5bGUoaGlnaGxpZ2h0RW1wdHkgPyAzLjUgOiAyLCBoaWdobGlnaHRFbXB0eSA/IDB4ZmZkMTY2IDogMHhjNzk1NWIsIGhpZ2hsaWdodEVtcHR5ID8gMC45NSA6IDAuNTUpO1xuICAgICAgICBzbG90LmZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgdywgaCwgMTQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0U2xvdERldmljZVZpc3VhbChzbG90OiBDaGFtYmVyU2xvdE9iaik6IHZvaWQge1xuICAgIGlmIChzbG90LmRldmljZVNwcml0ZSkge1xuICAgICAgc2xvdC5kZXZpY2VTcHJpdGUuZGVzdHJveSgpO1xuICAgICAgc2xvdC5kZXZpY2VTcHJpdGUgPSBudWxsO1xuICAgIH1cbiAgICBpZiAoc2xvdC5yZW1vdmVCdG4pIHtcbiAgICAgIHNsb3QucmVtb3ZlQnRuLmRlc3Ryb3koKTtcbiAgICAgIHNsb3QucmVtb3ZlQnRuID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAoIXNsb3QuZGV2aWNlKSB7XG4gICAgICB0aGlzLnJlZHJhd0FsbFNsb3RzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgdGV4S2V5ID0gc2xvdC5kZXZpY2UgPT09ICdoZWF0JyA/ICdoZWF0X2xhbXAnIDogdGhpcy50dXJib0ZhbnMgPyAndHVyYm9fZmFuJyA6ICdjcnlvX2Zhbic7XG4gICAgY29uc3Qgc3ByID0gdGhpcy5hZGQuaW1hZ2Uoc2xvdC54LCBzbG90LnkgLSAzNiwgdGV4S2V5KS5zZXRTY2FsZSgwLjMwKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmNoYW1iZXJMYXllci5hZGQoc3ByKTtcbiAgICBzbG90LmRldmljZVNwcml0ZSA9IHNwcjtcblxuICAgIC8vIFNtYWxsIFx1MDBENyByZW1vdmUgYmFkZ2UgYXQgdG9wLXJpZ2h0IG9mIGNoYW1iZXJcbiAgICBjb25zdCByZW0gPSB0aGlzLmFkZC5jb250YWluZXIoc2xvdC54ICsgNjAsIHNsb3QueSAtIDUwKTtcbiAgICBjb25zdCByQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJCZy5maWxsU3R5bGUoMHhiODMzMmEsIDEpO1xuICAgIHJCZy5maWxsQ2lyY2xlKDAsIDAsIDEzKTtcbiAgICByQmcubGluZVN0eWxlKDIsIDB4ZmZlOGNjLCAxKTtcbiAgICByQmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDEzKTtcbiAgICBjb25zdCByVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xLCAnXHUwMEQ3Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcmVtLmFkZChbckJnLCByVHh0XSk7XG4gICAgcmVtLnNldFNpemUoNTIsIDUyKTtcbiAgICByZW0uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHJlbS5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcHRyLmV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5yZW1vdmVEZXZpY2VGcm9tU2xvdChzbG90KTtcbiAgICB9KTtcbiAgICB0aGlzLmNoYW1iZXJMYXllci5hZGQocmVtKTtcbiAgICBzbG90LnJlbW92ZUJ0biA9IHJlbTtcblxuICAgIHRoaXMucmVkcmF3QWxsU2xvdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5UGxhY2VEZXZpY2VJblNsb3QodHlwZTogRGV2aWNlVHlwZSwgdGFyZ2V0U2xvdDogQ2hhbWJlclNsb3RPYmosIGZyb21TbG90OiBDaGFtYmVyU2xvdE9iaiB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAoZnJvbVNsb3QgPT09IHRhcmdldFNsb3QpIHtcbiAgICAgIGlmICh0YXJnZXRTbG90LmRldmljZVNwcml0ZSkgdGFyZ2V0U2xvdC5kZXZpY2VTcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgICB0aGlzLnJlZHJhd0FsbFNsb3RzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgcG9vbCBhdmFpbGFiaWxpdHkgaWYgcGxhY2luZyBmcm9tIGRvY2tcbiAgICBpZiAoIWZyb21TbG90KSB7XG4gICAgICBpZiAodHlwZSA9PT0gJ2hlYXQnICYmIHRoaXMuaGVhdFBvb2wgPD0gMCkge1xuICAgICAgICB0aGlzLnNheUVuZ2luZWVyKCdObyBIZWF0IExhbXBzIGxlZnQhIE1vdmUgb25lIG9yIGNsZWFyIGEgc2xvdC4nLCAnd29ycmllZCcsIDMpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodHlwZSA9PT0gJ2NyeW8nICYmIHRoaXMuY3J5b1Bvb2wgPD0gMCkge1xuICAgICAgICB0aGlzLnNheUVuZ2luZWVyKCdObyBDcnlvLUZhbnMgbGVmdCEgTW92ZSBvbmUgb3IgY2xlYXIgYSBzbG90LicsICd3b3JyaWVkJywgMyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJZiB0YXJnZXQgYWxyZWFkeSBoYXMgYSBkZXZpY2UsIHJldHVybiBpdCB0byBwb29sXG4gICAgaWYgKHRhcmdldFNsb3QuZGV2aWNlKSB7XG4gICAgICBpZiAodGFyZ2V0U2xvdC5kZXZpY2UgPT09ICdoZWF0JykgdGhpcy5oZWF0UG9vbCsrO1xuICAgICAgZWxzZSB0aGlzLmNyeW9Qb29sKys7XG4gICAgICB0YXJnZXRTbG90LmRldmljZSA9IG51bGw7XG4gICAgfVxuXG4gICAgLy8gSWYgbW92ZWQgZnJvbSBhbm90aGVyIHNsb3QsIHZhY2F0ZSBvbGQgc2xvdFxuICAgIGlmIChmcm9tU2xvdCkge1xuICAgICAgZnJvbVNsb3QuZGV2aWNlID0gbnVsbDtcbiAgICAgIHRoaXMuc2V0U2xvdERldmljZVZpc3VhbChmcm9tU2xvdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0eXBlID09PSAnaGVhdCcpIHRoaXMuaGVhdFBvb2wtLTtcbiAgICAgIGVsc2UgdGhpcy5jcnlvUG9vbC0tO1xuICAgIH1cblxuICAgIHRhcmdldFNsb3QuZGV2aWNlID0gdHlwZTtcbiAgICB0aGlzLnNldFNsb3REZXZpY2VWaXN1YWwodGFyZ2V0U2xvdCk7XG4gICAgdGhpcy5oYXNQbGFjZWRBbnlEZXZpY2UgPSB0cnVlO1xuICAgIHRoaXMuaGludFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3BsYWNlJywgMC42NSk7XG4gICAgdGhpcy5zcGF3blBvcFJpbmcodGFyZ2V0U2xvdC54LCB0YXJnZXRTbG90LnkgLSAyMCwgdHlwZSA9PT0gJ2hlYXQnID8gMHhmZmE2M2IgOiAweDRkZDBlMSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZURldmljZUZyb21TbG90KHNsb3Q6IENoYW1iZXJTbG90T2JqKTogdm9pZCB7XG4gICAgaWYgKCFzbG90LmRldmljZSkgcmV0dXJuO1xuICAgIGlmIChzbG90LmRldmljZSA9PT0gJ2hlYXQnKSB0aGlzLmhlYXRQb29sKys7XG4gICAgZWxzZSB0aGlzLmNyeW9Qb29sKys7XG4gICAgc2xvdC5kZXZpY2UgPSBudWxsO1xuICAgIHRoaXMuc2V0U2xvdERldmljZVZpc3VhbChzbG90KTtcbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3JlbW92ZScsIDAuNTUpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbFNsb3RzKCk6IHZvaWQge1xuICAgIGxldCByZW1vdmVkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGlmIChzbG90LmRldmljZSkge1xuICAgICAgICBpZiAoc2xvdC5kZXZpY2UgPT09ICdoZWF0JykgdGhpcy5oZWF0UG9vbCsrO1xuICAgICAgICBlbHNlIHRoaXMuY3J5b1Bvb2wrKztcbiAgICAgICAgc2xvdC5kZXZpY2UgPSBudWxsO1xuICAgICAgICB0aGlzLnNldFNsb3REZXZpY2VWaXN1YWwoc2xvdCk7XG4gICAgICAgIHJlbW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAocmVtb3ZlZCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9yZW1vdmUnLCAwLjYpO1xuICAgICAgdGhpcy5zYXlFbmdpbmVlcignQWxsIGNoYW1iZXJzIGNsZWFyZWQgYW5kIHJlYWR5IScsICdpZGxlJywgMi41KTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIEJVSUxEIFRPUCBIVUQgJiBDVVNUT01FUiBPUkRFUiBUSUNLRVRTXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIC8vIFdhcm0gd29vZGVuL2JyYXNzIGhlYWRlciBiYXJcbiAgICBjb25zdCB0b3BCYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRvcEJhci5maWxsU3R5bGUoMHgzYTIxMTQsIDAuOTQpO1xuICAgIHRvcEJhci5maWxsUmVjdCgwLCAwLCBERVNJR05fVywgMTA4KTtcbiAgICB0b3BCYXIubGluZVN0eWxlKDQsIDB4ZDQ5YTVhLCAxKTtcbiAgICB0b3BCYXIubGluZUJldHdlZW4oMCwgMTA4LCBERVNJR05fVywgMTA4KTtcbiAgICB0aGlzLmh1ZExheWVyLmFkZCh0b3BCYXIpO1xuXG4gICAgLy8gTGVmdCBzdGF0cyBibG9jayAob2Zmc2V0IHggPj0gNzYgZm9yIG1vYmlsZSB0b3AtbGVmdCBob3N0IG1lbnUgc2FmZSB6b25lISlcbiAgICBjb25zdCBzdGF0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHN0YXRCZy5maWxsU3R5bGUoMHgyNDEzMGIsIDAuODUpO1xuICAgIHN0YXRCZy5maWxsUm91bmRlZFJlY3QoNzYsIDEyLCAyNjAsIDg0LCAxNCk7XG4gICAgc3RhdEJnLmxpbmVTdHlsZSgyLCAweGM5OGM0YiwgMC44KTtcbiAgICBzdGF0Qmcuc3Ryb2tlUm91bmRlZFJlY3QoNzYsIDEyLCAyNjAsIDg0LCAxNCk7XG4gICAgdGhpcy5odWRMYXllci5hZGQoc3RhdEJnKTtcblxuICAgIHRoaXMucm91bmRUZXh0ID0gdGhpcy5hZGQudGV4dCg5MiwgMjAsICdST1VORCAxJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIxcHgnLFxuICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICB9KTtcbiAgICB0aGlzLmhlYXJ0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMzIwLCAyMCwgJ1x1MjY2NVx1MjY2NVx1MjY2NScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmY2YjZiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDkyLCA1NiwgJ1NDT1JFIDAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZWZkOScsXG4gICAgfSk7XG4gICAgdGhpcy5zdGFyc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMzIwLCA1NiwgJ1x1MjYwNSAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgdGhpcy5odWRMYXllci5hZGQoW3RoaXMucm91bmRUZXh0LCB0aGlzLmhlYXJ0c1RleHQsIHRoaXMuc2NvcmVUZXh0LCB0aGlzLnN0YXJzVGV4dF0pO1xuXG4gICAgLy8gQ2VudGVyIE9yZGVyIFRpY2tldHMgY29udGFpbmVyXG4gICAgdGhpcy50aWNrZXRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5odWRMYXllci5hZGQodGhpcy50aWNrZXRDb250YWluZXIpO1xuXG4gICAgLy8gUmlnaHQgcHJvZ3Jlc3MgKyB1dGlsaXR5IGJ1dHRvbnNcbiAgICBjb25zdCBwcm9nQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHByb2dCZy5maWxsU3R5bGUoMHgyNDEzMGIsIDAuODUpO1xuICAgIHByb2dCZy5maWxsUm91bmRlZFJlY3QoOTkyLCAxNiwgMTUyLCA3NiwgMTQpO1xuICAgIHByb2dCZy5saW5lU3R5bGUoMiwgMHhjOThjNGIsIDAuOCk7XG4gICAgcHJvZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KDk5MiwgMTYsIDE1MiwgNzYsIDE0KTtcbiAgICB0aGlzLmh1ZExheWVyLmFkZChwcm9nQmcpO1xuXG4gICAgY29uc3QgcHJvZ0NhcCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMDY4LCAzNCwgJ09SREVSUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZDliOTliJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wcm9ncmVzc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTA2OCwgNjYsICcwIC8gNCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiAnIzhjZTZmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKFtwcm9nQ2FwLCB0aGlzLnByb2dyZXNzVGV4dF0pO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gKDQ0eDQ0KyB0YXAgdGFyZ2V0KVxuICAgIGNvbnN0IG11dGVCdG4gPSB0aGlzLmNyZWF0ZUljb25CdG4oMTE3NiwgNTQsIGF1ZGlvTWFuYWdlci5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKHRoaXMpO1xuICAgICAgdGhpcy5tdXRlTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScpO1xuICAgIH0pO1xuICAgIHRoaXMubXV0ZUxhYmVsID0gbXV0ZUJ0bi5sYWJlbDtcblxuICAgIC8vIEhlbHAgKD8pIGJ1dHRvblxuICAgIHRoaXMuY3JlYXRlSWNvbkJ0bigxMjM0LCA1NCwgJz8nLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMudG9nZ2xlSGVscE1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUljb25CdG4oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBzeW1ib2w6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IHsgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyOyBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfSB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4NWMzNjIxLCAxKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLTIzLCAtMjMsIDQ2LCA0NiwgMTIpO1xuICAgIGJnLmxpbmVTdHlsZSgyLjUsIDB4ZThhODU1LCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMjMsIC0yMywgNDYsIDQ2LCAxMik7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgc3ltYm9sLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmVmZDknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgYy5zZXRTaXplKDU2LCA1Nik7XG4gICAgYy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiBvbkNsaWNrKCkpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKGMpO1xuICAgIHJldHVybiB7IGNvbnRhaW5lcjogYywgbGFiZWwgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyT3JkZXJUaWNrZXRzKCk6IHZvaWQge1xuICAgIHRoaXMudGlja2V0Q29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IDM2MDtcbiAgICBjb25zdCBjYXJkVyA9IDE5ODtcbiAgICBjb25zdCBnYXAgPSAxMjtcblxuICAgIHRoaXMub3JkZXJzLmZvckVhY2goKG9yZGVyLCBpKSA9PiB7XG4gICAgICBjb25zdCB4ID0gc3RhcnRYICsgaSAqIChjYXJkVyArIGdhcCk7XG4gICAgICBjb25zdCB5ID0gMTI7XG4gICAgICBjb25zdCBmbGF2ID0gRkxBVk9SU1tvcmRlci5mbGF2b3JdO1xuICAgICAgY29uc3Qgc3RDb2xvciA9IGdldFN0YXRlQ29sb3JOdW0ob3JkZXIudGFyZ2V0U3RhdGUpO1xuICAgICAgY29uc3Qgc3RIZXggPSBnZXRTdGF0ZUNvbG9ySGV4KG9yZGVyLnRhcmdldFN0YXRlKTtcbiAgICAgIGNvbnN0IGZyYW1lSWR4ID0gb3JkZXIudGFyZ2V0U3RhdGUgPT09ICdzb2xpZCcgPyAwIDogb3JkZXIudGFyZ2V0U3RhdGUgPT09ICdsaXF1aWQnID8gMSA6IDI7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY2FyZC5maWxsU3R5bGUoMHhmZmY1ZTQsIDEpO1xuICAgICAgY2FyZC5maWxsUm91bmRlZFJlY3QoeCwgeSwgY2FyZFcsIDg0LCAxMik7XG4gICAgICBjYXJkLmxpbmVTdHlsZSgzLCBzdENvbG9yLCAxKTtcbiAgICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgY2FyZFcsIDg0LCAxMik7XG4gICAgICAvLyBCcmFzcyB0aWNrZXQgcGluXG4gICAgICBjYXJkLmZpbGxTdHlsZSgweGQ0OGI0MiwgMSk7XG4gICAgICBjYXJkLmZpbGxDaXJjbGUoeCArIGNhcmRXIC8gMiwgeSArIDQsIDUpO1xuXG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZSh4ICsgMzYsIHkgKyA1NCwgJ2luZ3JlZGllbnRfc3RhdGVzJywgZnJhbWVJZHgpXG4gICAgICAgIC5zZXRTY2FsZSgwLjE2KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC43OClcbiAgICAgICAgLnNldFRpbnQoZmxhdi50aW50KTtcblxuICAgICAgY29uc3QgZk5hbWUgPSB0aGlzLmFkZC50ZXh0KHggKyA3MCwgeSArIDE4LCBmbGF2Lm5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMjExMycsXG4gICAgICB9KTtcblxuICAgICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiYWRnZUJnLmZpbGxTdHlsZSgweDI4MTYwZCwgMSk7XG4gICAgICBiYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCh4ICsgNzAsIHkgKyA0NCwgMTE2LCAyOCwgNyk7XG4gICAgICBjb25zdCBzTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICB4ICsgMTI4LFxuICAgICAgICAgIHkgKyA1OCxcbiAgICAgICAgICBvcmRlci50YXJnZXRTdGF0ZSA9PT0gJ3NvbGlkJ1xuICAgICAgICAgICAgPyAnU09MSUQgPDBcdTAwQjBDJ1xuICAgICAgICAgICAgOiBvcmRlci50YXJnZXRTdGF0ZSA9PT0gJ2xpcXVpZCdcbiAgICAgICAgICAgID8gJ0xJUVVJRCAwLTk5XHUwMEIwJ1xuICAgICAgICAgICAgOiAnR0FTIFx1MjI2NTEwMFx1MDBCMEMnLFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgICAgY29sb3I6IHN0SGV4LFxuICAgICAgICAgIH1cbiAgICAgICAgKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMudGlja2V0Q29udGFpbmVyLmFkZChbY2FyZCwgaWNvbiwgZk5hbWUsIGJhZGdlQmcsIHNMYWJlbF0pO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIEJVSUxEIEJPVFRPTSBFTkdJTkVFUiBTVEFUSU9OICYgREVWSUNFIERPQ0tcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHByaXZhdGUgYnVpbGRCb3R0b21Eb2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IGRvY2tCYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRvY2tCYXIuZmlsbFN0eWxlKDB4M2EyMTE0LCAwLjk2KTtcbiAgICBkb2NrQmFyLmZpbGxSZWN0KDAsIDU2MiwgREVTSUdOX1csIDE1OCk7XG4gICAgZG9ja0Jhci5saW5lU3R5bGUoNCwgMHhkNDlhNWEsIDEpO1xuICAgIGRvY2tCYXIubGluZUJldHdlZW4oMCwgNTYyLCBERVNJR05fVywgNTYyKTtcbiAgICB0aGlzLmh1ZExheWVyLmFkZChkb2NrQmFyKTtcblxuICAgIC8vIEp1bmlvciBGYWN0b3J5IEVuZ2luZWVyIFBvcnRob2xlIChCb3R0b20tTGVmdClcbiAgICBjb25zdCBwb3J0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwb3J0R2Z4LmZpbGxTdHlsZSgweGY1ZTJjNCwgMSk7XG4gICAgcG9ydEdmeC5maWxsQ2lyY2xlKDg2LCA2NDIsIDU2KTtcbiAgICBwb3J0R2Z4LmxpbmVTdHlsZSg1LCAweGQ0OGI0MiwgMSk7XG4gICAgcG9ydEdmeC5zdHJva2VDaXJjbGUoODYsIDY0MiwgNTYpO1xuICAgIHRoaXMuZW5naW5lZXJTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoODYsIDY4MiwgJ2VuZ2luZWVyX3NoZWV0JywgMCkuc2V0U2NhbGUoMC4zMSkuc2V0T3JpZ2luKDAuNSwgMC44OCk7XG4gICAgdGhpcy5odWRMYXllci5hZGQoW3BvcnRHZngsIHRoaXMuZW5naW5lZXJTcHJpdGVdKTtcblxuICAgIC8vIFNwZWVjaCBCdWJibGVcbiAgICBjb25zdCBidWIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJ1Yi5maWxsU3R5bGUoMHhmZmY0ZTAsIDAuOTYpO1xuICAgIGJ1Yi5maWxsUm91bmRlZFJlY3QoMTU0LCA1ODYsIDIzMiwgMTA4LCAxNik7XG4gICAgYnViLmxpbmVTdHlsZSgzLCAweGQ0OGI0MiwgMSk7XG4gICAgYnViLnN0cm9rZVJvdW5kZWRSZWN0KDE1NCwgNTg2LCAyMzIsIDEwOCwgMTYpO1xuICAgIHRoaXMuc3BlZWNoVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyNzAsIDY0MCwgJ0RyYWcgSGVhdCBMYW1wcyAmIENyeW8tRmFucyBvbnRvIGNoYW1iZXJzIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjM2IyMTEzJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMjA4IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKFtidWIsIHRoaXMuc3BlZWNoVGV4dF0pO1xuXG4gICAgLy8gSGVhdCBMYW1wIERyYWdnYWJsZSBEb2NrIENhcmRcbiAgICB0aGlzLmhlYXRDYXJkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKHRoaXMuaGVhdENhcmRCZyk7XG4gICAgY29uc3QgaGVhdEljb24gPSB0aGlzLmFkZC5pbWFnZSg0NjQsIDYzNiwgJ2hlYXRfbGFtcCcpLnNldFNjYWxlKDAuMzQpO1xuICAgIGNvbnN0IGhlYXRUaXRsZSA9IHRoaXMuYWRkLnRleHQoNTE2LCA2MDIsICdIRUFUIExBTVAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBjb2xvcjogJyNmZmI3NGQnLFxuICAgIH0pO1xuICAgIGNvbnN0IGhlYXRTdWIgPSB0aGlzLmFkZC50ZXh0KDUxNiwgNjI4LCAnUmFpc2VzIFx1MDBCMEMgKCtIZWF0KScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZmZlZmQ5JyxcbiAgICB9KTtcbiAgICB0aGlzLmhlYXRDb3VudFRleHQgPSB0aGlzLmFkZC50ZXh0KDUxNiwgNjU0LCAnQXZhaWxhYmxlOiAzJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgY29sb3I6ICcjZmZlMDgyJyxcbiAgICB9KTtcbiAgICBjb25zdCBoZWF0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoNTI4LCA2NDAsIDIzNiwgMTE0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgaGVhdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc3RhcnREb2NrRHJhZygnaGVhdCcsIHB0cik7XG4gICAgfSk7XG4gICAgdGhpcy5odWRMYXllci5hZGQoW2hlYXRJY29uLCBoZWF0VGl0bGUsIGhlYXRTdWIsIHRoaXMuaGVhdENvdW50VGV4dCwgaGVhdFpvbmVdKTtcblxuICAgIC8vIENyeW8tRmFuIC8gVHVyYm8gRmFuIERyYWdnYWJsZSBEb2NrIENhcmRcbiAgICB0aGlzLmNyeW9DYXJkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKHRoaXMuY3J5b0NhcmRCZyk7XG4gICAgdGhpcy5jcnlvRG9ja0ljb24gPSB0aGlzLmFkZC5pbWFnZSg3MjQsIDYzNiwgJ2NyeW9fZmFuJykuc2V0U2NhbGUoMC4zNCk7XG4gICAgdGhpcy5jcnlvVGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCg3NzYsIDYwMiwgJ0NSWU8tRkFOJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjNGRkMGUxJyxcbiAgICB9KTtcbiAgICBjb25zdCBjcnlvU3ViID0gdGhpcy5hZGQudGV4dCg3NzYsIDYyOCwgJ0xvd2VycyBcdTAwQjBDICgtQ2hpbGwpJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmZmVmZDknLFxuICAgIH0pO1xuICAgIHRoaXMuY3J5b0NvdW50VGV4dCA9IHRoaXMuYWRkLnRleHQoNzc2LCA2NTQsICdBdmFpbGFibGU6IDMnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICBjb2xvcjogJyM4MGY3ZmYnLFxuICAgIH0pO1xuICAgIGNvbnN0IGNyeW9ab25lID0gdGhpcy5hZGQuem9uZSg3ODgsIDY0MCwgMjM2LCAxMTQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjcnlvWm9uZS5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5zdGFydERvY2tEcmFnKCdjcnlvJywgcHRyKTtcbiAgICB9KTtcbiAgICB0aGlzLmh1ZExheWVyLmFkZChbdGhpcy5jcnlvRG9ja0ljb24sIHRoaXMuY3J5b1RpdGxlVGV4dCwgY3J5b1N1YiwgdGhpcy5jcnlvQ291bnRUZXh0LCBjcnlvWm9uZV0pO1xuXG4gICAgLy8gQ2xlYXIgQWxsIGJ1dHRvblxuICAgIGNvbnN0IGNsckJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcig5NjYsIDY0MCk7XG4gICAgY29uc3QgY2xyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNsckJnLmZpbGxTdHlsZSgweDYzMzUyMiwgMSk7XG4gICAgY2xyQmcuZmlsbFJvdW5kZWRSZWN0KC00NCwgLTQ2LCA4OCwgOTIsIDE0KTtcbiAgICBjbHJCZy5saW5lU3R5bGUoMi41LCAweGQ0OWE1YSwgMSk7XG4gICAgY2xyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTQ0LCAtNDYsIDg4LCA5MiwgMTQpO1xuICAgIGNvbnN0IGNsclR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0xFQVJcXG5TTE9UUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTRiYycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY2xyQnRuLmFkZChbY2xyQmcsIGNsclR4dF0pO1xuICAgIGNsckJ0bi5zZXRTaXplKDg4LCA5Mik7XG4gICAgY2xyQnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjbHJCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5jbGVhckFsbFNsb3RzKCk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRMYXllci5hZGQoY2xyQnRuKTtcblxuICAgIC8vIFBoYXNlIFRoZXJtb21ldGVyIFJlZmVyZW5jZSBDYXJkIChCb3R0b20tUmlnaHQpXG4gICAgY29uc3QgbGVnQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGxlZ0JnLmZpbGxTdHlsZSgweDI0MTMwYiwgMC45KTtcbiAgICBsZWdCZy5maWxsUm91bmRlZFJlY3QoMTAyOCwgNTg0LCAyMzIsIDExMiwgMTQpO1xuICAgIGxlZ0JnLmxpbmVTdHlsZSgyLCAweGM5OGM0YiwgMC44NSk7XG4gICAgbGVnQmcuc3Ryb2tlUm91bmRlZFJlY3QoMTAyOCwgNTg0LCAyMzIsIDExMiwgMTQpO1xuICAgIC8vIENvbG9yIHNjYWxlIGJhclxuICAgIGxlZ0JnLmZpbGxTdHlsZSgweDRkZDBlMSwgMSk7XG4gICAgbGVnQmcuZmlsbFJvdW5kZWRSZWN0KDEwNDIsIDYyMiwgNjQsIDEyLCA0KTtcbiAgICBsZWdCZy5maWxsU3R5bGUoMHgzOGQ5YTksIDEpO1xuICAgIGxlZ0JnLmZpbGxSZWN0KDExMTAsIDYyMiwgNjgsIDEyKTtcbiAgICBsZWdCZy5maWxsU3R5bGUoMHhmZjlmNDMsIDEpO1xuICAgIGxlZ0JnLmZpbGxSb3VuZGVkUmVjdCgxMTgyLCA2MjIsIDY0LCAxMiwgNCk7XG5cbiAgICBjb25zdCBsZWdUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMTQ0LCA2MDIsICdQSEFTRSBUSEVSTU9NRVRFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGxlZ0xhYmVscyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMTQ0LCA2NTYsICdTT0xJRCAgIHwgIExJUVVJRCAgfCAgIEdBU1xcbjwgMFx1MDBCMEMgICAgIDBcdTAwQjBcdTIwMTM5OVx1MDBCMEMgICAgXHUyMjY1IDEwMFx1MDBCMEMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZWZkOScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKFtsZWdCZywgbGVnVGl0bGUsIGxlZ0xhYmVsc10pO1xuXG4gICAgdGhpcy5yZWZyZXNoRG9ja1NlbGVjdGlvblZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaERvY2tTZWxlY3Rpb25WaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuaGVhdENhcmRCZy5jbGVhcigpO1xuICAgIGNvbnN0IGhTZWwgPSB0aGlzLnNlbGVjdGVkRG9ja0RldmljZSA9PT0gJ2hlYXQnO1xuICAgIHRoaXMuaGVhdENhcmRCZy5maWxsU3R5bGUoaFNlbCA/IDB4NWMzMDE0IDogMHgyNjE1MGMsIDAuOTUpO1xuICAgIHRoaXMuaGVhdENhcmRCZy5maWxsUm91bmRlZFJlY3QoNDEwLCA1ODQsIDIzNiwgMTEyLCAxNik7XG4gICAgdGhpcy5oZWF0Q2FyZEJnLmxpbmVTdHlsZShoU2VsID8gNCA6IDIuNSwgaFNlbCA/IDB4ZmZkMTY2IDogMHhmZjlmNDMsIDEpO1xuICAgIHRoaXMuaGVhdENhcmRCZy5zdHJva2VSb3VuZGVkUmVjdCg0MTAsIDU4NCwgMjM2LCAxMTIsIDE2KTtcblxuICAgIHRoaXMuY3J5b0NhcmRCZy5jbGVhcigpO1xuICAgIGNvbnN0IGNTZWwgPSB0aGlzLnNlbGVjdGVkRG9ja0RldmljZSA9PT0gJ2NyeW8nO1xuICAgIHRoaXMuY3J5b0NhcmRCZy5maWxsU3R5bGUoY1NlbCA/IDB4MTU0MTRkIDogMHgyNjE1MGMsIDAuOTUpO1xuICAgIHRoaXMuY3J5b0NhcmRCZy5maWxsUm91bmRlZFJlY3QoNjcwLCA1ODQsIDIzNiwgMTEyLCAxNik7XG4gICAgdGhpcy5jcnlvQ2FyZEJnLmxpbmVTdHlsZShjU2VsID8gNCA6IDIuNSwgY1NlbCA/IDB4ODBmN2ZmIDogMHg0ZGQwZTEsIDEpO1xuICAgIHRoaXMuY3J5b0NhcmRCZy5zdHJva2VSb3VuZGVkUmVjdCg2NzAsIDU4NCwgMjM2LCAxMTIsIDE2KTtcblxuICAgIHRoaXMucmVkcmF3QWxsU2xvdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnREb2NrRHJhZyh0eXBlOiBEZXZpY2VUeXBlLCBwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCh0eXBlID09PSAnaGVhdCcgJiYgdGhpcy5oZWF0UG9vbCA8PSAwKSB8fCAodHlwZSA9PT0gJ2NyeW8nICYmIHRoaXMuY3J5b1Bvb2wgPD0gMCkpIHtcbiAgICAgIHRoaXMuc2F5RW5naW5lZXIoXG4gICAgICAgIHR5cGUgPT09ICdoZWF0JyA/ICdObyBIZWF0IExhbXBzIGxlZnQhIE1vdmUgb25lIG9yIGNsZWFyIHNsb3RzLicgOiAnTm8gQ3J5by1GYW5zIGxlZnQhIE1vdmUgb25lIG9yIGNsZWFyIHNsb3RzLicsXG4gICAgICAgICd3b3JyaWVkJyxcbiAgICAgICAgMi44XG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFsc28gdG9nZ2xlIHRhcC1zZWxlY3Qgc28gdGFwcGluZyBhIGRvY2sgaXRlbSB0aGVuIHRhcHBpbmcgYSBjaGFtYmVyIHdvcmtzIHNlYW1sZXNzbHkhXG4gICAgdGhpcy5zZWxlY3RlZERvY2tEZXZpY2UgPSB0aGlzLnNlbGVjdGVkRG9ja0RldmljZSA9PT0gdHlwZSA/IG51bGwgOiB0eXBlO1xuICAgIHRoaXMucmVmcmVzaERvY2tTZWxlY3Rpb25WaXN1YWxzKCk7XG5cbiAgICBjb25zdCBnaG9zdEtleSA9IHR5cGUgPT09ICdoZWF0JyA/ICdoZWF0X2xhbXAnIDogdGhpcy50dXJib0ZhbnMgPyAndHVyYm9fZmFuJyA6ICdjcnlvX2Zhbic7XG4gICAgY29uc3QgcHQgPSB0aGlzLnRvU3RhZ2VQb2ludChwdHIpO1xuICAgIGNvbnN0IGdob3N0ID0gdGhpcy5hZGQuaW1hZ2UocHQueCwgcHQueSwgZ2hvc3RLZXkpLnNldFNjYWxlKDAuMzYpLnNldEFscGhhKDAuOTIpO1xuICAgIHRoaXMuZnhMYXllci5hZGQoZ2hvc3QpO1xuICAgIHRoaXMuZHJhZ2dpbmdEZXZpY2UgPSB7IHR5cGUsIGZyb21TbG90OiBudWxsLCBnaG9zdCB9O1xuICAgIHRoaXMucmVkcmF3QWxsU2xvdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0RldmljZSkgcmV0dXJuO1xuICAgIGNvbnN0IHB0ID0gdGhpcy50b1N0YWdlUG9pbnQocHRyKTtcbiAgICB0aGlzLmRyYWdnaW5nRGV2aWNlLmdob3N0LnNldFBvc2l0aW9uKHB0LngsIHB0LnkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0RldmljZSkgcmV0dXJuO1xuICAgIGNvbnN0IGRyYWcgPSB0aGlzLmRyYWdnaW5nRGV2aWNlO1xuICAgIHRoaXMuZHJhZ2dpbmdEZXZpY2UgPSBudWxsO1xuICAgIGRyYWcuZ2hvc3QuZGVzdHJveSgpO1xuXG4gICAgY29uc3QgcHQgPSB0aGlzLnRvU3RhZ2VQb2ludChwdHIpO1xuXG4gICAgLy8gRmluZCBuZWFyZXN0IGNoYW1iZXIgc2xvdCB3aXRoaW4gZ2VuZXJvdXMgZHJvcCByYWRpdXNcbiAgICBsZXQgYmVzdFNsb3Q6IENoYW1iZXJTbG90T2JqIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gMTA1O1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihwdC54LCBwdC55LCBzbG90LngsIHNsb3QueSAtIDEwKTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0U2xvdCA9IHNsb3Q7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGJlc3RTbG90KSB7XG4gICAgICB0aGlzLnRyeVBsYWNlRGV2aWNlSW5TbG90KGRyYWcudHlwZSwgYmVzdFNsb3QsIGRyYWcuZnJvbVNsb3QpO1xuICAgICAgdGhpcy5zZWxlY3RlZERvY2tEZXZpY2UgPSBudWxsO1xuICAgICAgdGhpcy5yZWZyZXNoRG9ja1NlbGVjdGlvblZpc3VhbHMoKTtcbiAgICB9IGVsc2UgaWYgKGRyYWcuZnJvbVNsb3QpIHtcbiAgICAgIC8vIERyYWdnZWQgb2ZmIGEgc2xvdCAtPiByZXR1cm4gZGV2aWNlIHRvIHBvb2whXG4gICAgICB0aGlzLnJlbW92ZURldmljZUZyb21TbG90KGRyYWcuZnJvbVNsb3QpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBEcm9wcGVkIG91dHNpZGUgY2hhbWJlcnMgZnJvbSBkb2NrIChrZWVwIHRhcC1zZWxlY3Rpb24gYWN0aXZlIGlmIGl0IHdhcyBhIHF1aWNrIHRhcCEpXG4gICAgICB0aGlzLnJlZHJhd0FsbFNsb3RzKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIFNVUEVSSEVBVEVEIFNQVVJUIEJBTk5FUlxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgcHJpdmF0ZSBidWlsZFNwdXJ0QmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc3B1cnRCYW5uZXIgPSB0aGlzLmFkZC5jb250YWluZXIoREVTSUdOX1cgLyAyLCAxMjgpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHhiODI5MTQsIDAuOTYpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMjcwLCAtMjIsIDU0MCwgNDQsIDE0KTtcbiAgICBiZy5saW5lU3R5bGUoMywgMHhmZmQxNjYsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNzAsIC0yMiwgNTQwLCA0NCwgMTQpO1xuXG4gICAgdGhpcy5zcHVydEJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTMsICdTVVBFUkhFQVRFRCBTUFVSVCEgQ09PTCBUSEUgQkVMVFMhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmMmNjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnNwdXJ0QmFyRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zcHVydEJhbm5lci5hZGQoW2JnLCB0aGlzLnNwdXJ0QmFubmVyVGV4dCwgdGhpcy5zcHVydEJhckZpbGxdKTtcbiAgICB0aGlzLnNwdXJ0QmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKHRoaXMuc3B1cnRCYW5uZXIpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTdXBlcmhlYXRlZFNwdXJ0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5zcHVydEFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuc3B1cnRBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuc3B1cnREdXJhdGlvbiA9IDYuMDtcbiAgICB0aGlzLnNwdXJ0QmFubmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9zcHVydCcsIDAuNzIpO1xuICAgIHRoaXMuc2F5RW5naW5lZXIoJ1dIT0EhIFN1cGVyaGVhdGVkIFNwdXJ0ISBDaGlsbCB0aG9zZSB2YXRzIScsICd3b3JyaWVkJywgNSk7XG5cbiAgICAvLyBFdmVyeSBhY3RpdmUgaW5ncmVkaWVudCBzdXJnZXMgaW50byBib2lsaW5nIGdhcyBhdCBvbmNlIVxuICAgIGZvciAoY29uc3QgaW5nIG9mIHRoaXMuaW5ncmVkaWVudHMpIHtcbiAgICAgIGlmIChpbmcuamFtbWVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG9sZFN0YXRlID0gaW5nLnN0YXRlO1xuICAgICAgaW5nLnRlbXAgPSBNYXRoLm1heChpbmcudGVtcCwgMTE0KTtcbiAgICAgIGluZy5zdGF0ZSA9IGdldE1hdHRlclN0YXRlKGluZy50ZW1wKTtcbiAgICAgIGlmIChvbGRTdGF0ZSAhPT0gaW5nLnN0YXRlKSB7XG4gICAgICAgIHRoaXMuYXBwbHlJbmdyZWRpZW50UGhhc2VWaXN1YWwoaW5nLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIE9SREVSUyAmIElOR1JFRElFTlQgU1BBV05JTkdcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHByaXZhdGUgcmVmaWxsT3JkZXJzKCk6IHZvaWQge1xuICAgIHdoaWxlICh0aGlzLm9yZGVycy5sZW5ndGggPCAzICYmIHRoaXMub3JkZXJzQ29tcGxldGVkICsgdGhpcy5vcmRlcnMubGVuZ3RoIDwgdGhpcy5yb3VuZENmZy5vcmRlcnNUYXJnZXQpIHtcbiAgICAgIGNvbnN0IGZsYXZvciA9IEZMQVZPUl9MSVNUW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIEZMQVZPUl9MSVNULmxlbmd0aCldO1xuICAgICAgY29uc3QgbGFuZUlkeCA9IHRoaXMucm91bmRDZmcuYWN0aXZlTGFuZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5yb3VuZENmZy5hY3RpdmVMYW5lcy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IHRhcmdldFN0YXRlID0gTEFORV9DT05GSUdTW2xhbmVJZHhdLnRhcmdldFN0YXRlO1xuICAgICAgdGhpcy5vcmRlcnMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRPcmRlcklkKyssXG4gICAgICAgIGZsYXZvcixcbiAgICAgICAgdGFyZ2V0U3RhdGUsXG4gICAgICAgIHJld2FyZFNjb3JlOiAxNTAsXG4gICAgICAgIHJld2FyZFN0YXJzOiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkluZ3JlZGllbnQoKTogdm9pZCB7XG4gICAgLy8gUGljayBhIGxhbmUgdGhhdCBpc24ndCBqYW1tZWQgYW5kIGRvZXNuJ3QgaGF2ZSBhbiBpbmdyZWRpZW50IHJpZ2h0IGF0IHRoZSBkaXNwZW5zZXJcbiAgICBjb25zdCBjYW5kaWRhdGVMYW5lcyA9IHRoaXMucm91bmRDZmcuYWN0aXZlTGFuZXMuZmlsdGVyKChpZHgpID0+IHtcbiAgICAgIGNvbnN0IGxhbmVJbmdzID0gdGhpcy5pbmdyZWRpZW50cy5maWx0ZXIoKGluZykgPT4gaW5nLmxhbmVJbmRleCA9PT0gaWR4KTtcbiAgICAgIGlmIChsYW5lSW5ncy5zb21lKChpbmcpID0+IGluZy5qYW1tZWQpKSByZXR1cm4gZmFsc2U7XG4gICAgICBpZiAobGFuZUluZ3Muc29tZSgoaW5nKSA9PiBpbmcueCA8IEJFTFRfTEVGVF9YICsgMTY1KSkgcmV0dXJuIGZhbHNlO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSk7XG5cbiAgICBpZiAoY2FuZGlkYXRlTGFuZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICAvLyBQcmVmZXIgYSBsYW5lICYgZmxhdm9yIG1hdGNoaW5nIGFuIGFjdGl2ZSBjdXN0b21lciBvcmRlciFcbiAgICBsZXQgY2hvc2VuTGFuZSA9IGNhbmRpZGF0ZUxhbmVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNhbmRpZGF0ZUxhbmVzLmxlbmd0aCldO1xuICAgIGxldCBjaG9zZW5GbGF2b3I6IEZsYXZvcklkID0gRkxBVk9SX0xJU1RbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogRkxBVk9SX0xJU1QubGVuZ3RoKV07XG5cbiAgICBjb25zdCBtYXRjaGluZ09yZGVycyA9IHRoaXMub3JkZXJzLmZpbHRlcigob3JkKSA9PlxuICAgICAgY2FuZGlkYXRlTGFuZXMuc29tZSgobCkgPT4gTEFORV9DT05GSUdTW2xdLnRhcmdldFN0YXRlID09PSBvcmQudGFyZ2V0U3RhdGUpXG4gICAgKTtcbiAgICBpZiAobWF0Y2hpbmdPcmRlcnMubGVuZ3RoID4gMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC44KSB7XG4gICAgICBjb25zdCBvcmQgPSBtYXRjaGluZ09yZGVyc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBtYXRjaGluZ09yZGVycy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IGxhbmVGb3JPcmRlciA9IExBTkVfQ09ORklHUy5maW5kKChsKSA9PiBsLnRhcmdldFN0YXRlID09PSBvcmQudGFyZ2V0U3RhdGUpO1xuICAgICAgaWYgKGxhbmVGb3JPcmRlcikge1xuICAgICAgICBjaG9zZW5MYW5lID0gbGFuZUZvck9yZGVyLmluZGV4O1xuICAgICAgICBjaG9zZW5GbGF2b3IgPSBvcmQuZmxhdm9yO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGxhbmVDZmcgPSBMQU5FX0NPTkZJR1NbY2hvc2VuTGFuZV07XG4gICAgLy8gUGljayBhbiBpbml0aWFsIHRlbXBlcmF0dXJlIHRoYXQgZW5jb3VyYWdlcyBwaGFzZS1jaGFuZ2UgcGxheVxuICAgIGxldCBzdGFydFRlbXAgPSAyODtcbiAgICBpZiAobGFuZUNmZy50YXJnZXRTdGF0ZSA9PT0gJ2dhcycpIHtcbiAgICAgIC8vIE5lZWRzIGhlYXRpbmcgdG8gYm9pbCAoPj0gMTAwXHUwMEIwQylcbiAgICAgIHN0YXJ0VGVtcCA9IE1hdGgucmFuZG9tKCkgPCAwLjY1ID8gMzYgOiAtODtcbiAgICB9IGVsc2UgaWYgKGxhbmVDZmcudGFyZ2V0U3RhdGUgPT09ICdzb2xpZCcpIHtcbiAgICAgIC8vIE5lZWRzIGNvb2xpbmcgdG8gZnJlZXplICg8IDBcdTAwQjBDKVxuICAgICAgc3RhcnRUZW1wID0gTWF0aC5yYW5kb20oKSA8IDAuNyA/IDM4IDogNjU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExpcXVpZCBmdW5uZWwgKDBcdTAwQjBcdTIwMTM5OVx1MDBCMEMpOiBzcGF3biBlaXRoZXIgZnJvemVuIHNvbGlkIG9yIHN1cGVyLWhvdCBzdGVhbSBzbyBwbGF5ZXIgbWVsdHMvY29uZGVuc2VzIVxuICAgICAgc3RhcnRUZW1wID0gTWF0aC5yYW5kb20oKSA8IDAuNTUgPyAtMTggOiAxMTY7XG4gICAgfVxuICAgIGlmICh0aGlzLnNwdXJ0QWN0aXZlKSB7XG4gICAgICBzdGFydFRlbXAgPSAxMTU7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RhdGUgPSBnZXRNYXR0ZXJTdGF0ZShzdGFydFRlbXApO1xuICAgIGNvbnN0IGZsYXYgPSBGTEFWT1JTW2Nob3NlbkZsYXZvcl07XG4gICAgY29uc3QgZnJhbWVJZHggPSBzdGF0ZSA9PT0gJ3NvbGlkJyA/IDAgOiBzdGF0ZSA9PT0gJ2xpcXVpZCcgPyAxIDogMjtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihCRUxUX0xFRlRfWCArIDE2LCBsYW5lQ2ZnLnkgLSA2KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCA4LCAnaW5ncmVkaWVudF9zdGF0ZXMnLCBmcmFtZUlkeClcbiAgICAgIC5zZXRTY2FsZSgwLjIyKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzYpXG4gICAgICAuc2V0VGludChmbGF2LnRpbnQpO1xuXG4gICAgY29uc3QgbW9sR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBmbGF2b3JEb3QgPSB0aGlzLmFkZC5jaXJjbGUoLTM2LCAyMCwgNiwgZmxhdi50aW50KS5zZXRTdHJva2VTdHlsZSgyLCAweDJiMTYwYyk7XG4gICAgY29uc3QgdGVtcFBpbGwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNCwgMjAsIGAke01hdGgucm91bmQoc3RhcnRUZW1wKX1cdTAwQjBDYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6IGdldFN0YXRlQ29sb3JIZXgoc3RhdGUpLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjMxMzBiJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gSmFtbWVkIHB1bHNpbmcgYmFkZ2UgKyB0aW1lciByaW5nIChoaWRkZW4gdW50aWwgamFtbWVkKVxuICAgIGNvbnN0IGphbVJpbmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGphbUJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIC00OCk7XG4gICAgY29uc3QgamJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgamJCZy5maWxsU3R5bGUoMHhkOTJiMmIsIDEpO1xuICAgIGpiQmcuZmlsbFJvdW5kZWRSZWN0KC02OCwgLTE2LCAxMzYsIDMyLCAxMCk7XG4gICAgamJCZy5saW5lU3R5bGUoMi41LCAweGZmZjBjOSwgMSk7XG4gICAgamJCZy5zdHJva2VSb3VuZGVkUmVjdCgtNjgsIC0xNiwgMTM2LCAzMiwgMTApO1xuICAgIGNvbnN0IGpiVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUQVAgVE8gUFVGRiEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBqYW1CYWRnZS5hZGQoW2piQmcsIGpiVHh0XSk7XG4gICAgamFtQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuem9uZSgwLCAtOCwgMTI4LCAxMDgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgbW9sR2Z4LCBmbGF2b3JEb3QsIHRlbXBQaWxsLCBqYW1SaW5nR2Z4LCBqYW1CYWRnZSwgaGl0Wm9uZV0pO1xuICAgIHRoaXMuaW5ncmVkaWVudExheWVyLmFkZChjb250YWluZXIpO1xuXG4gICAgY29uc3QgaW5nOiBJbmdyZWRpZW50T2JqID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICBsYW5lSW5kZXg6IGNob3NlbkxhbmUsXG4gICAgICBmbGF2b3I6IGNob3NlbkZsYXZvcixcbiAgICAgIHg6IEJFTFRfTEVGVF9YICsgMTYsXG4gICAgICB5OiBsYW5lQ2ZnLnkgLSA2LFxuICAgICAgdGVtcDogc3RhcnRUZW1wLFxuICAgICAgc3RhdGUsXG4gICAgICBqYW1tZWQ6IGZhbHNlLFxuICAgICAgamFtVGltZXI6IDAsXG4gICAgICBjb250YWluZXIsXG4gICAgICBzcHJpdGUsXG4gICAgICBtb2xHZngsXG4gICAgICB0ZW1wUGlsbCxcbiAgICAgIGZsYXZvckRvdCxcbiAgICAgIGphbUJhZGdlLFxuICAgICAgamFtUmluZ0dmeCxcbiAgICAgIGhpdFpvbmUsXG4gICAgICBwaGFzZVRpbWU6IE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICB9O1xuXG4gICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcHRyLmV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgaWYgKGluZy5qYW1tZWQpIHtcbiAgICAgICAgdGhpcy51bmphbUluZ3JlZGllbnRXaXRoUHVmZihpbmcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbmdyZWRpZW50cy5wdXNoKGluZyk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5SW5ncmVkaWVudFBoYXNlVmlzdWFsKGluZzogSW5ncmVkaWVudE9iaiwgYW5ub3VuY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBmcmFtZUlkeCA9IGluZy5zdGF0ZSA9PT0gJ3NvbGlkJyA/IDAgOiBpbmcuc3RhdGUgPT09ICdsaXF1aWQnID8gMSA6IDI7XG4gICAgaW5nLnNwcml0ZS5zZXRGcmFtZShmcmFtZUlkeCk7XG5cbiAgICBpZiAoYW5ub3VuY2UpIHtcbiAgICAgIC8vIFBvcCBhbmltYXRpb25cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGluZy5zcHJpdGUsXG4gICAgICAgIHNjYWxlWDogMC4yNyxcbiAgICAgICAgc2NhbGVZOiAwLjE5LFxuICAgICAgICBkdXJhdGlvbjogOTUsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IG1zZyA9XG4gICAgICAgIGluZy5zdGF0ZSA9PT0gJ3NvbGlkJ1xuICAgICAgICAgID8gJ0ZST1pFISAoU29saWQpJ1xuICAgICAgICAgIDogaW5nLnN0YXRlID09PSAnbGlxdWlkJ1xuICAgICAgICAgID8gJ01FTFRFRCEgKExpcXVpZCknXG4gICAgICAgICAgOiAnQk9JTEVEISAoR2FzKSc7XG4gICAgICBjb25zdCBzZnggPSBpbmcuc3RhdGUgPT09ICdzb2xpZCcgPyAnc2Z4X2ZyZWV6ZScgOiBpbmcuc3RhdGUgPT09ICdsaXF1aWQnID8gJ3NmeF9tZWx0JyA6ICdzZnhfYm9pbCc7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCBzZngsIDAuNTUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChpbmcueCwgaW5nLnkgLSA0MiwgbXNnLCBnZXRTdGF0ZUNvbG9ySGV4KGluZy5zdGF0ZSksICcxNnB4Jyk7XG4gICAgICB0aGlzLnNwYXduUG9wUmluZyhpbmcueCwgaW5nLnkgLSAxMiwgZ2V0U3RhdGVDb2xvck51bShpbmcuc3RhdGUpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVuamFtSW5ncmVkaWVudFdpdGhQdWZmKGluZzogSW5ncmVkaWVudE9iaik6IHZvaWQge1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfcHVmZicsIDAuNzIpO1xuICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmZCdXJzdChpbmcueCwgaW5nLnkgLSA4KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGluZy54IC0gMTYsIGluZy55IC0gNDYsICdQVUZGISBDTEVBUkVEIScsICcjZmZmZmZmJywgJzE5cHgnKTtcbiAgICB0aGlzLnNheUVuZ2luZWVyKCdOaWNlIHN0ZWFtIHB1ZmYhIEJlbHQgaXMgY2xlYXIhJywgJ2hhcHB5JywgMi41KTtcbiAgICB0aGlzLmRlc3Ryb3lJbmdyZWRpZW50KGluZyk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXN0cm95SW5ncmVkaWVudChpbmc6IEluZ3JlZGllbnRPYmopOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLmluZ3JlZGllbnRzLmluZGV4T2YoaW5nKTtcbiAgICBpZiAoaWR4ICE9PSAtMSkgdGhpcy5pbmdyZWRpZW50cy5zcGxpY2UoaWR4LCAxKTtcbiAgICBpbmcuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBTSU1VTEFUSU9OIExPT1AgKEFsc28gY2FsbGVkIGRldGVybWluaXN0aWNhbGx5IGJ5IHdpbmRvdy5nYW1lLnNpbSlcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5zdGVwSW50ZXJuYWwoZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwSW50ZXJuYWwoZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEludGVybmFsKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy51cGRhdGVGbG9hdGluZ0Z4KGR0KTtcblxuICAgIC8vIFN1YnRsZSBpZGxlIGJvdW5jZSBvbiBlbmdpbmVlclxuICAgIHRoaXMuZW5naW5lZXJTcHJpdGUuc2V0WSg2ODIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzLjQpICogMi41KTtcbiAgICBpZiAodGhpcy5lbmdpbmVlck1vb2RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZW5naW5lZXJNb29kVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5lbmdpbmVlck1vb2RUaW1lciA8PSAwICYmICF0aGlzLnNwdXJ0QWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc2V0RW5naW5lZXJNb29kKCdpZGxlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5kcmF3QmVsdHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmJlbHRPZmZzZXQgPSAodGhpcy5iZWx0T2Zmc2V0ICsgdGhpcy5yb3VuZENmZy5iZWx0U3BlZWQgKiBkdCkgJSAyODtcbiAgICB0aGlzLmRyYXdCZWx0cygpO1xuICAgIHRoaXMuZHJhd0NoYW1iZXJFZmZlY3RzKCk7XG5cbiAgICAvLyBTdXBlcmhlYXRlZCBTcHVydCBjb3VudGRvd24gLyBhY3RpdmUgaGVhdCBzdXJnZVxuICAgIGlmICh0aGlzLnNwdXJ0QWN0aXZlKSB7XG4gICAgICB0aGlzLnNwdXJ0RHVyYXRpb24gLT0gZHQ7XG4gICAgICBjb25zdCBmcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zcHVydER1cmF0aW9uIC8gNi4wLCAwLCAxKTtcbiAgICAgIHRoaXMuc3B1cnRCYXJGaWxsLmNsZWFyKCk7XG4gICAgICB0aGlzLnNwdXJ0QmFyRmlsbC5maWxsU3R5bGUoMHhmZmQxNjYsIDEpO1xuICAgICAgdGhpcy5zcHVydEJhckZpbGwuZmlsbFJvdW5kZWRSZWN0KC0yNDAsIDExLCA0ODAgKiBmcmFjLCA2LCAzKTtcblxuICAgICAgLy8gV2FybSBhbWJlciBwdWxzaW5nIHNjcmVlbiB3YXNoXG4gICAgICB0aGlzLnNwdXJ0T3ZlcmxheUdmeC5jbGVhcigpO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjA5ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOSkgKiAwLjA1O1xuICAgICAgdGhpcy5zcHVydE92ZXJsYXlHZnguZmlsbFN0eWxlKDB4ZmY2YjJiLCBwdWxzZSk7XG4gICAgICB0aGlzLnNwdXJ0T3ZlcmxheUdmeC5maWxsUmVjdCgxMzAsIDEyOCwgMTExOCwgNDI0KTtcblxuICAgICAgaWYgKHRoaXMuc3B1cnREdXJhdGlvbiA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3B1cnRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zcHVydEJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5zcHVydE92ZXJsYXlHZnguY2xlYXIoKTtcbiAgICAgICAgdGhpcy5zcHVydENvb2xkb3duID0gdGhpcy5yb3VuZENmZy5zcHVydEludGVydmFsU2VjO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDIwMDtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChERVNJR05fVyAvIDIsIDE2OCwgJ1NQVVJUIFNVUlZJVkVEISArMjAwJywgJyNmZmUwNjYnLCAnMjRweCcpO1xuICAgICAgICB0aGlzLnNheUVuZ2luZWVyKCdBd2Vzb21lIGNvb2xpbmchIFdlIHN1cnZpdmVkIHRoZSBzcHVydCEnLCAncHJvdWQnLCAzLjUpO1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X29yZGVyJywgMC42KTtcbiAgICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5yb3VuZENmZy5zcHVydEVuYWJsZWQpIHtcbiAgICAgIHRoaXMuc3B1cnRDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNwdXJ0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTdXBlcmhlYXRlZFNwdXJ0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gbmV3IGluZ3JlZGllbnRzXG4gICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zcGF3bkluZ3JlZGllbnQoKTtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA9IHRoaXMucm91bmRDZmcuc3Bhd25JbnRlcnZhbFNlYztcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgaW5ncmVkaWVudHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5pbmdyZWRpZW50cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgaW5nID0gdGhpcy5pbmdyZWRpZW50c1tpXTtcbiAgICAgIGluZy5waGFzZVRpbWUgKz0gZHQ7XG5cbiAgICAgIGlmIChpbmcuamFtbWVkKSB7XG4gICAgICAgIGluZy5qYW1UaW1lciArPSBkdDtcbiAgICAgICAgLy8gU2hha2UgdmlvbGVudGx5IGF0IHRoZSBwaXBlIGVudHJhbmNlXG4gICAgICAgIGNvbnN0IHNoYWtlWCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQyKSAqIDQ7XG4gICAgICAgIGluZy5jb250YWluZXIuc2V0UG9zaXRpb24oaW5nLnggKyBzaGFrZVgsIGluZy55KTtcbiAgICAgICAgaW5nLmphbUJhZGdlLnNldFNjYWxlKDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxMCkgKiAwLjA4KTtcblxuICAgICAgICAvLyBEcmF3IHByZXNzdXJlIGNvdW50ZG93biByaW5nXG4gICAgICAgIGNvbnN0IHJlbUZyYWMgPSBQaGFzZXIuTWF0aC5DbGFtcCgxIC0gaW5nLmphbVRpbWVyIC8gMTAsIDAsIDEpO1xuICAgICAgICBpbmcuamFtUmluZ0dmeC5jbGVhcigpO1xuICAgICAgICBpbmcuamFtUmluZ0dmeC5saW5lU3R5bGUoNCwgcmVtRnJhYyA8IDAuMzUgPyAweGZmNGQ0ZCA6IDB4ZmZkMTY2LCAwLjk1KTtcbiAgICAgICAgaW5nLmphbVJpbmdHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGluZy5qYW1SaW5nR2Z4LmFyYygwLCAtMTAsIDM4LCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogcmVtRnJhYywgZmFsc2UpO1xuICAgICAgICBpbmcuamFtUmluZ0dmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgaWYgKGluZy5qYW1UaW1lciA+PSAxMCkge1xuICAgICAgICAgIC8vIFByZXNzdXJlIHBvcCEgTG9zZSAxIGhlYXJ0IGFuZCBhdXRvLWNsZWFyXG4gICAgICAgICAgdGhpcy5zcGF3blN0ZWFtUHVmZkJ1cnN0KGluZy54LCBpbmcueSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChpbmcueCAtIDIwLCBpbmcueSAtIDQ1LCAnUElQRSBPVkVSUFJFU1NVUkUhIC0xIFx1MjY2NScsICcjZmY2YjZiJywgJzE4cHgnKTtcbiAgICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2phbScsIDAuOCk7XG4gICAgICAgICAgdGhpcy5kZXN0cm95SW5ncmVkaWVudChpbmcpO1xuICAgICAgICAgIHRoaXMubG9zZUxpZmUoKTtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIFBhdXNlIG1vdmVtZW50IGlmIHRoaXMgbGFuZSBoYXMgYSBqYW1tZWQgaW5ncmVkaWVudCBhaGVhZFxuICAgICAgY29uc3QgbGFuZUJsb2NrZWQgPSB0aGlzLmluZ3JlZGllbnRzLnNvbWUoKG90aGVyKSA9PiBvdGhlci5sYW5lSW5kZXggPT09IGluZy5sYW5lSW5kZXggJiYgb3RoZXIuamFtbWVkKTtcbiAgICAgIGlmICghbGFuZUJsb2NrZWQpIHtcbiAgICAgICAgaW5nLnggKz0gdGhpcy5yb3VuZENmZy5iZWx0U3BlZWQgKiBkdDtcbiAgICAgIH1cblxuICAgICAgLy8gQXBwbHkgdGhlcm1hbCBlbmVyZ3kgZnJvbSBvdmVybGFwcGluZyBjaGFtYmVyIHNsb3RzXG4gICAgICBsZXQgZGVsdGFUZW1wUGVyU2VjID0gdGhpcy5zcHVydEFjdGl2ZSA/IDE2IDogMDtcbiAgICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICAgIGlmIChzbG90LmxhbmVJbmRleCAhPT0gaW5nLmxhbmVJbmRleCB8fCAhc2xvdC5kZXZpY2UpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoTWF0aC5hYnMoaW5nLnggLSBzbG90LngpIDw9IDc4KSB7XG4gICAgICAgICAgaWYgKHNsb3QuZGV2aWNlID09PSAnaGVhdCcpIHtcbiAgICAgICAgICAgIGRlbHRhVGVtcFBlclNlYyArPSB0aGlzLnN1cGVyQ29pbHMgPyBTVVBFUl9IRUFUX1JBVEUgOiBCQVNFX0hFQVRfUkFURTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZGVsdGFUZW1wUGVyU2VjICs9IHRoaXMudHVyYm9GYW5zID8gVFVSQk9fQ1JZT19SQVRFIDogQkFTRV9DUllPX1JBVEU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChkZWx0YVRlbXBQZXJTZWMgIT09IDApIHtcbiAgICAgICAgaW5nLnRlbXAgPSBQaGFzZXIuTWF0aC5DbGFtcChpbmcudGVtcCArIGRlbHRhVGVtcFBlclNlYyAqIGR0LCBNSU5fVEVNUCwgTUFYX1RFTVApO1xuICAgICAgICBjb25zdCBuZXdTdGF0ZSA9IGdldE1hdHRlclN0YXRlKGluZy50ZW1wKTtcbiAgICAgICAgaWYgKG5ld1N0YXRlICE9PSBpbmcuc3RhdGUpIHtcbiAgICAgICAgICBpbmcuc3RhdGUgPSBuZXdTdGF0ZTtcbiAgICAgICAgICB0aGlzLmFwcGx5SW5ncmVkaWVudFBoYXNlVmlzdWFsKGluZywgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHBvc2l0aW9uICYgdmlzdWFsIHBhcnRpY2xlIHZpYnJhdGlvblxuICAgICAgY29uc3QgZ2FzTGlmdCA9IGluZy5zdGF0ZSA9PT0gJ2dhcycgPyAtMTIgKyBNYXRoLnNpbihpbmcucGhhc2VUaW1lICogNi41KSAqIDQgOiAwO1xuICAgICAgY29uc3QgbGlxQm9iID0gaW5nLnN0YXRlID09PSAnbGlxdWlkJyA/IE1hdGguc2luKGluZy5waGFzZVRpbWUgKiA1KSAqIDIgOiAwO1xuICAgICAgaW5nLmNvbnRhaW5lci5zZXRQb3NpdGlvbihpbmcueCwgaW5nLnkgKyBnYXNMaWZ0ICsgbGlxQm9iKTtcbiAgICAgIGluZy50ZW1wUGlsbC5zZXRUZXh0KGAke01hdGgucm91bmQoaW5nLnRlbXApfVx1MDBCMENgKTtcbiAgICAgIGluZy50ZW1wUGlsbC5zZXRDb2xvcihnZXRTdGF0ZUNvbG9ySGV4KGluZy5zdGF0ZSkpO1xuXG4gICAgICB0aGlzLmRyYXdJbmdyZWRpZW50TW9sZWN1bGVzKGluZyk7XG5cbiAgICAgIC8vIENoZWNrIHBpcGUgYXJyaXZhbFxuICAgICAgaWYgKGluZy54ID49IEJFTFRfUklHSFRfWCkge1xuICAgICAgICB0aGlzLmhhbmRsZVBpcGVBcnJpdmFsKGluZyk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCZWx0cygpOiB2b2lkIHtcbiAgICB0aGlzLmJlbHRHZnguY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgbGFuZSBvZiBMQU5FX0NPTkZJR1MpIHtcbiAgICAgIGNvbnN0IGlzSmFtbWVkID0gdGhpcy5pbmdyZWRpZW50cy5zb21lKChpbmcpID0+IGluZy5sYW5lSW5kZXggPT09IGxhbmUuaW5kZXggJiYgaW5nLmphbW1lZCk7XG4gICAgICBjb25zdCB5ID0gbGFuZS55ICsgODtcblxuICAgICAgLy8gQ29udmV5b3IgZnJhbWVcbiAgICAgIHRoaXMuYmVsdEdmeC5maWxsU3R5bGUoMHg0YTM1MjgsIDEpO1xuICAgICAgdGhpcy5iZWx0R2Z4LmZpbGxSb3VuZGVkUmVjdChCRUxUX0xFRlRfWCwgeSAtIDE0LCBCRUxUX1JJR0hUX1ggLSBCRUxUX0xFRlRfWCArIDI0LCAyOCwgMTIpO1xuICAgICAgdGhpcy5iZWx0R2Z4LmxpbmVTdHlsZSgzLCBpc0phbW1lZCA/IDB4ZmY1MjUyIDogMHhkNDlhNWEsIDEpO1xuICAgICAgdGhpcy5iZWx0R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KEJFTFRfTEVGVF9YLCB5IC0gMTQsIEJFTFRfUklHSFRfWCAtIEJFTFRfTEVGVF9YICsgMjQsIDI4LCAxMik7XG5cbiAgICAgIC8vIE1vdmluZyB0cmVhZCBjaGV2cm9uc1xuICAgICAgY29uc3Qgb2ZmID0gaXNKYW1tZWQgPyAwIDogdGhpcy5iZWx0T2Zmc2V0O1xuICAgICAgdGhpcy5iZWx0R2Z4LmxpbmVTdHlsZSgzLCAweDg3Njg1MywgMC44NSk7XG4gICAgICBmb3IgKGxldCB4ID0gQkVMVF9MRUZUX1ggKyAxNCArIG9mZjsgeCA8IEJFTFRfUklHSFRfWCArIDEyOyB4ICs9IDI4KSB7XG4gICAgICAgIHRoaXMuYmVsdEdmeC5saW5lQmV0d2Vlbih4LCB5IC0gMTAsIHggLSA2LCB5ICsgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBCcmFzcyByb2xsZXJzXG4gICAgICB0aGlzLmJlbHRHZnguZmlsbFN0eWxlKDB4ZThhODU1LCAxKTtcbiAgICAgIHRoaXMuYmVsdEdmeC5maWxsQ2lyY2xlKEJFTFRfTEVGVF9YICsgMTAsIHksIDcpO1xuICAgICAgdGhpcy5iZWx0R2Z4LmZpbGxDaXJjbGUoQkVMVF9SSUdIVF9YICsgMTIsIHksIDcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NoYW1iZXJFZmZlY3RzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBzbG90LmVmZmVjdEdmeC5jbGVhcigpO1xuICAgICAgaWYgKCFzbG90LmRldmljZSkgY29udGludWU7XG5cbiAgICAgIGlmIChzbG90LmRldmljZSA9PT0gJ2hlYXQnKSB7XG4gICAgICAgIC8vIFdhcm0gcmlzaW5nIGhlYXQgc2hpbW1lciB3YXZlc1xuICAgICAgICBjb25zdCB3YXZlID0gKHRoaXMuZWxhcHNlZCAqIDMyKSAlIDM2O1xuICAgICAgICBzbG90LmVmZmVjdEdmeC5saW5lU3R5bGUoMi41LCAweGZmYjM0NywgMC41NSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAtMTsgaSA8PSAxOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBieCA9IHNsb3QueCArIGkgKiAzMjtcbiAgICAgICAgICBjb25zdCBieSA9IHNsb3QueSArIDI0IC0gd2F2ZTtcbiAgICAgICAgICBzbG90LmVmZmVjdEdmeC5saW5lQmV0d2VlbihieCAtIDUsIGJ5LCBieCArIDUsIGJ5IC0gMTIpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGcm9zdHkgY3lhbiBzd2lybGluZyBjaGlsbCBhcmNzXG4gICAgICAgIGNvbnN0IHNwaW4gPSB0aGlzLmVsYXBzZWQgKiAodGhpcy50dXJib0ZhbnMgPyA5IDogNC41KTtcbiAgICAgICAgc2xvdC5lZmZlY3RHZngubGluZVN0eWxlKDIuNSwgdGhpcy50dXJib0ZhbnMgPyAweDk5ZmJmZiA6IDB4NGRkMGUxLCAwLjY1KTtcbiAgICAgICAgc2xvdC5lZmZlY3RHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHNsb3QuZWZmZWN0R2Z4LmFyYyhzbG90LngsIHNsb3QueSAtIDYsIDM2LCBzcGluLCBzcGluICsgMS40KTtcbiAgICAgICAgc2xvdC5lZmZlY3RHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgICBzbG90LmVmZmVjdEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgc2xvdC5lZmZlY3RHZnguYXJjKHNsb3QueCwgc2xvdC55IC0gNiwgMzYsIHNwaW4gKyBNYXRoLlBJLCBzcGluICsgTWF0aC5QSSArIDEuNCk7XG4gICAgICAgIHNsb3QuZWZmZWN0R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdJbmdyZWRpZW50TW9sZWN1bGVzKGluZzogSW5ncmVkaWVudE9iaik6IHZvaWQge1xuICAgIGluZy5tb2xHZnguY2xlYXIoKTtcbiAgICBjb25zdCBmbGF2ID0gRkxBVk9SU1tpbmcuZmxhdm9yXTtcbiAgICAvLyBNYXAgdGVtcCAoLTMwLi4xMzApIHRvIG5vcm1hbGl6ZWQgZW5lcmd5ICgwLi4xKVxuICAgIGNvbnN0IGVuZXJneSA9IFBoYXNlci5NYXRoLkNsYW1wKChpbmcudGVtcCAtIE1JTl9URU1QKSAvIChNQVhfVEVNUCAtIE1JTl9URU1QKSwgMCwgMSk7XG4gICAgY29uc3Qgc3BlZWQgPSAzLjUgKyBlbmVyZ3kgKiAxODtcbiAgICBjb25zdCByYWRpdXMgPSBpbmcuc3RhdGUgPT09ICdzb2xpZCcgPyA3IDogaW5nLnN0YXRlID09PSAnbGlxdWlkJyA/IDE0IDogMjM7XG5cbiAgICBpbmcubW9sR2Z4LmZpbGxTdHlsZShmbGF2LnBhcnRpY2xlQ29sb3IsIDAuOTIpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzsgaSsrKSB7XG4gICAgICBsZXQgcHggPSAwO1xuICAgICAgbGV0IHB5ID0gMDtcbiAgICAgIGlmIChpbmcuc3RhdGUgPT09ICdzb2xpZCcpIHtcbiAgICAgICAgLy8gVGlnaHQgdmlicmF0aW5nIGNyeXN0YWwgbGF0dGljZVxuICAgICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGkgLyAzKSAtIDE7XG4gICAgICAgIGNvbnN0IGNvbCA9IChpICUgMykgLSAxO1xuICAgICAgICBjb25zdCBqeCA9IE1hdGguc2luKGluZy5waGFzZVRpbWUgKiBzcGVlZCAqIDMuMSArIGkgKiAyLjMpICogMS44O1xuICAgICAgICBjb25zdCBqeSA9IE1hdGguY29zKGluZy5waGFzZVRpbWUgKiBzcGVlZCAqIDIuNyArIGkgKiAxLjcpICogMS44O1xuICAgICAgICBweCA9IGNvbCAqIDggKyBqeDtcbiAgICAgICAgcHkgPSAtMTQgKyByb3cgKiA3ICsgank7XG4gICAgICB9IGVsc2UgaWYgKGluZy5zdGF0ZSA9PT0gJ2xpcXVpZCcpIHtcbiAgICAgICAgLy8gRmxvd2luZyBtZWRpdW0tc3BlZWQgc3dpcmxcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyA3KSAqIE1hdGguUEkgKiAyICsgaW5nLnBoYXNlVGltZSAqIHNwZWVkICogMC4zNTtcbiAgICAgICAgcHggPSBNYXRoLmNvcyhhbmcpICogKHJhZGl1cyAqIDAuODUpO1xuICAgICAgICBweSA9IC0xNCArIE1hdGguc2luKGFuZyAqIDEuNCkgKiAocmFkaXVzICogMC41NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGYXN0IGVuZXJnZXRpYyB6aXBwaW5nIGdhcyBwYXJ0aWNsZXNcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyA3KSAqIE1hdGguUEkgKiAyICsgaW5nLnBoYXNlVGltZSAqIHNwZWVkICogMC42NTtcbiAgICAgICAgY29uc3QgciA9IHJhZGl1cyAqICgwLjYgKyAwLjQgKiBNYXRoLnNpbihpbmcucGhhc2VUaW1lICogNyArIGkgKiAxLjUpKTtcbiAgICAgICAgcHggPSBNYXRoLmNvcyhhbmcpICogcjtcbiAgICAgICAgcHkgPSAtMTggKyBNYXRoLnNpbihhbmcgKiAxLjcpICogKHIgKiAwLjcyKTtcbiAgICAgIH1cbiAgICAgIGluZy5tb2xHZnguZmlsbENpcmNsZShweCwgcHksIGluZy5zdGF0ZSA9PT0gJ2dhcycgPyAyLjggOiAzLjIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUGlwZUFycml2YWwoaW5nOiBJbmdyZWRpZW50T2JqKTogdm9pZCB7XG4gICAgY29uc3QgbGFuZUNmZyA9IExBTkVfQ09ORklHU1tpbmcubGFuZUluZGV4XTtcblxuICAgIGlmIChpbmcuc3RhdGUgIT09IGxhbmVDZmcudGFyZ2V0U3RhdGUpIHtcbiAgICAgIC8vIFdST05HIFNUQVRFIC0+IEpBTSBUSEUgUElQRSFcbiAgICAgIGluZy5qYW1tZWQgPSB0cnVlO1xuICAgICAgaW5nLmphbVRpbWVyID0gMDtcbiAgICAgIGluZy54ID0gQkVMVF9SSUdIVF9YIC0gNDtcbiAgICAgIGluZy5qYW1CYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9qYW0nLCAwLjcpO1xuXG4gICAgICBjb25zdCBwaXBlID0gdGhpcy5waXBlU3ByaXRlc1tpbmcubGFuZUluZGV4XTtcbiAgICAgIGlmIChwaXBlKSB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogcGlwZSxcbiAgICAgICAgICB4OiBQSVBFX1ggKyA4LFxuICAgICAgICAgIGR1cmF0aW9uOiA2MCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgIHJlcGVhdDogMyxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG5lZWRNc2cgPVxuICAgICAgICBsYW5lQ2ZnLnRhcmdldFN0YXRlID09PSAnZ2FzJ1xuICAgICAgICAgID8gJ05lZWRzIEdBUyAoXHUyMjY1MTAwXHUwMEIwQykhIFRhcCBqYW0gdG8gcHVmZiEnXG4gICAgICAgICAgOiBsYW5lQ2ZnLnRhcmdldFN0YXRlID09PSAnbGlxdWlkJ1xuICAgICAgICAgID8gJ05lZWRzIExJUVVJRCAoMFx1MjAxMzk5XHUwMEIwQykhIFRhcCBqYW0gdG8gcHVmZiEnXG4gICAgICAgICAgOiAnTmVlZHMgU09MSUQgKDwwXHUwMEIwQykhIFRhcCBqYW0gdG8gcHVmZiEnO1xuICAgICAgdGhpcy5zYXlFbmdpbmVlcihuZWVkTXNnLCAnd29ycmllZCcsIDQpO1xuICAgICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENPUlJFQ1QgU1RBVEUgLT4gUEFTU0VTIFRIUk9VR0ggUElQRSFcbiAgICBjb25zdCBwaXBlID0gdGhpcy5waXBlU3ByaXRlc1tpbmcubGFuZUluZGV4XTtcbiAgICBpZiAocGlwZSkge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcGlwZSxcbiAgICAgICAgc2NhbGVYOiAwLjUzLFxuICAgICAgICBzY2FsZVk6IDAuNDMsXG4gICAgICAgIGR1cmF0aW9uOiAxMDAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBpdCBmdWxmaWxscyBhbiBhY3RpdmUgQ3VzdG9tZXIgT3JkZXIgVGlja2V0IVxuICAgIGNvbnN0IG9yZGVySWR4ID0gdGhpcy5vcmRlcnMuZmluZEluZGV4KFxuICAgICAgKG8pID0+IG8uZmxhdm9yID09PSBpbmcuZmxhdm9yICYmIG8udGFyZ2V0U3RhdGUgPT09IGluZy5zdGF0ZVxuICAgICk7XG5cbiAgICBpZiAob3JkZXJJZHggIT09IC0xKSB7XG4gICAgICBjb25zdCBvcmQgPSB0aGlzLm9yZGVycy5zcGxpY2Uob3JkZXJJZHgsIDEpWzBdO1xuICAgICAgdGhpcy5zY29yZSArPSBvcmQucmV3YXJkU2NvcmU7XG4gICAgICB0aGlzLnN0YXJzICs9IG9yZC5yZXdhcmRTdGFycztcbiAgICAgIHRoaXMub3JkZXJzQ29tcGxldGVkKys7XG4gICAgICB0aGlzLnRvdGFsT3JkZXJzRnVsZmlsbGVkKys7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X29yZGVyJywgMC43KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoUElQRV9YIC0gNDAsIGluZy55IC0gMzgsIGBPUkRFUiBGSUxMRUQhICske29yZC5yZXdhcmRTY29yZX1gLCAnI2ZmZTA2NicsICcyMHB4Jyk7XG4gICAgICB0aGlzLnNwYXduUG9wUmluZyhQSVBFX1ggLSAyNCwgaW5nLnkgLSA4LCAweGZmZTA2Nik7XG4gICAgICB0aGlzLnNheUVuZ2luZWVyKGBZdW0hICR7RkxBVk9SU1tvcmQuZmxhdm9yXS5uYW1lfSAke29yZC50YXJnZXRTdGF0ZS50b1VwcGVyQ2FzZSgpfSBkZWxpdmVyZWQhYCwgJ2hhcHB5JywgMyk7XG5cbiAgICAgIHRoaXMucmVmaWxsT3JkZXJzKCk7XG4gICAgICB0aGlzLnJlbmRlck9yZGVyVGlja2V0cygpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDb3JyZWN0IHBoYXNlIGZvciBwaXBlLCBib251cyBwb2ludHMgZXZlbiBpZiBub3Qgb24gYSB0aWNrZXRcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFBJUEVfWCAtIDMwLCBpbmcueSAtIDMyLCAnKzM1IFNPUlRFRCEnLCBsYW5lQ2ZnLmFjY2VudEhleCwgJzE3cHgnKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBwZXJzaXN0U2F2ZSh7IGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5kZXN0cm95SW5ncmVkaWVudChpbmcpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICAvLyBDaGVjayByb3VuZCBjb21wbGV0aW9uXG4gICAgaWYgKHRoaXMub3JkZXJzQ29tcGxldGVkID49IHRoaXMucm91bmRDZmcub3JkZXJzVGFyZ2V0KSB7XG4gICAgICB0aGlzLm9wZW5VcGdyYWRlU2hvcCgpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGxvc2VMaWZlKCk6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNheUVuZ2luZWVyKCdDYXJlZnVsISBUYXAgamFtbWVkIHBpcGVzIHF1aWNrbHkgdG8gcHVmZiB0aGVtIGNsZWFyIScsICd3b3JyaWVkJywgNCk7XG4gICAgfVxuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBCRVRXRUVOLVJPVU5EIFdPUktTSE9QIFVQR1JBREUgTU9EQUwgJiBHQU1FIE9WRVJcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHByaXZhdGUgb3BlblVwZ3JhZGVTaG9wKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndXBncmFkZSc7XG4gICAgdGhpcy5zcHVydEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3B1cnRCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zcHVydE92ZXJsYXlHZnguY2xlYXIoKTtcblxuICAgIC8vIENsZWFyIGFjdGl2ZSBpbmdyZWRpZW50cyBjbGVhbmx5IGJldHdlZW4gcm91bmRzXG4gICAgd2hpbGUgKHRoaXMuaW5ncmVkaWVudHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5kZXN0cm95SW5ncmVkaWVudCh0aGlzLmluZ3JlZGllbnRzWzBdKTtcbiAgICB9XG5cbiAgICBwZXJzaXN0U2F2ZSh7XG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RSb3VuZDogTWF0aC5tYXgoZ2V0Q2FjaGVkU2F2ZSgpLmJlc3RSb3VuZCwgdGhpcy5yb3VuZCArIDEpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zZXRFbmdpbmVlck1vb2QoJ3Byb3VkJyk7XG4gICAgdGhpcy5yZW5kZXJVcGdyYWRlTW9kYWwoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVwZ3JhZGVNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBkaW0uZmlsbFN0eWxlKDB4MTQwYjA2LCAwLjcyKTtcbiAgICBkaW0uZmlsbFJlY3QoMCwgMCwgREVTSUdOX1csIERFU0lHTl9IKTtcbiAgICB0aGlzLm1vZGFsTGF5ZXIuYWRkKGRpbSk7XG5cbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4M2IyMzE2LCAwLjk4KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoMjEwLCA3NCwgODYwLCA1NzIsIDI2KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoNSwgMHhlOGE4NTUsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KDIxMCwgNzQsIDg2MCwgNTcyLCAyNik7XG4gICAgdGhpcy5tb2RhbExheWVyLmFkZChwYW5lbCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChERVNJR05fVyAvIDIsIDEyNCwgYFJPVU5EICR7dGhpcy5yb3VuZH0gQ09NUExFVEUhYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlOGI4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFyQmFsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KERFU0lHTl9XIC8gMiwgMTc0LCBgV29ya3Nob3AgU3RhcnMgQXZhaWxhYmxlOiBcdTI2MDUgJHt0aGlzLnN0YXJzfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgbmV4dEhpbnQgPVxuICAgICAgdGhpcy5yb3VuZCA9PT0gMVxuICAgICAgICA/ICdIZWFkcyB1cCEgUm91bmQgMiBicmluZ3MgU1VQRVJIRUFURUQgU1BVUlRTIFx1MjAxNCBlcXVpcCBUdXJibyBGYW5zISdcbiAgICAgICAgOiBgUm91bmQgJHt0aGlzLnJvdW5kICsgMX0gcnVzaCBob3VyIGlzIGZhc3RlciEgVXBncmFkZSB5b3VyIHN0YXRpb24gYmVsb3cuYDtcbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoREVTSUdOX1cgLyAyLCAyMTAsIG5leHRIaW50LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzhjZTZmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tb2RhbExheWVyLmFkZChbdGl0bGUsIHN0YXJCYWwsIHN1Yl0pO1xuXG4gICAgY29uc3QgdXBncmFkZXM6IHtcbiAgICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgICBkZXNjOiBzdHJpbmc7XG4gICAgICBjb3N0OiBudW1iZXI7XG4gICAgICBpY29uOiBzdHJpbmc7XG4gICAgICBvd25lZDogYm9vbGVhbjtcbiAgICAgIGRpc2FibGVkPzogYm9vbGVhbjtcbiAgICAgIG9uQnV5OiAoKSA9PiB2b2lkO1xuICAgIH1bXSA9IFtcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdUVVJCTyBDUllPLUZBTlMnLFxuICAgICAgICBkZXNjOiAnQ2hpbGwgaW5ncmVkaWVudHMgMlx1MDBENyBmYXN0ZXIhXFxuRXNzZW50aWFsIGZvciBTdXBlcmhlYXRlZCBTcHVydHMuJyxcbiAgICAgICAgY29zdDogMyxcbiAgICAgICAgaWNvbjogJ3R1cmJvX2ZhbicsXG4gICAgICAgIG93bmVkOiB0aGlzLnR1cmJvRmFucyxcbiAgICAgICAgb25CdXk6ICgpID0+IHtcbiAgICAgICAgICB0aGlzLnR1cmJvRmFucyA9IHRydWU7XG4gICAgICAgICAgdGhpcy5jcnlvRG9ja0ljb24uc2V0VGV4dHVyZSgndHVyYm9fZmFuJyk7XG4gICAgICAgICAgdGhpcy5jcnlvVGl0bGVUZXh0LnNldFRleHQoJ1RVUkJPIEZBTiAyXHUwMEQ3Jyk7XG4gICAgICAgICAgLy8gVXBncmFkZSB2aXN1YWxzIG9mIGFueSBhbHJlYWR5LXBsYWNlZCBjcnlvIGZhbnNcbiAgICAgICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgICAgICAgaWYgKHMuZGV2aWNlID09PSAnY3J5bycpIHRoaXMuc2V0U2xvdERldmljZVZpc3VhbChzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ1NVUEVSIEhFQVQgQ09JTFMnLFxuICAgICAgICBkZXNjOiAnQm9pbCBsaXF1aWRzIHRvIGdhcyA2MCUgZmFzdGVyXFxud2l0aCBnbG93aW5nIGFtYmVyIGNvaWxzLicsXG4gICAgICAgIGNvc3Q6IDMsXG4gICAgICAgIGljb246ICdoZWF0X2xhbXAnLFxuICAgICAgICBvd25lZDogdGhpcy5zdXBlckNvaWxzLFxuICAgICAgICBvbkJ1eTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc3VwZXJDb2lscyA9IHRydWU7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ0VYVFJBIFRPT0wgS0lUJyxcbiAgICAgICAgZGVzYzogJysxIEhlYXQgTGFtcCAmICsxIENyeW8tRmFuXFxudG8gY292ZXIgbW9yZSBjaGFtYmVycy4nLFxuICAgICAgICBjb3N0OiAyLFxuICAgICAgICBpY29uOiAnY3J5b19mYW4nLFxuICAgICAgICBvd25lZDogZmFsc2UsXG4gICAgICAgIG9uQnV5OiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5oZWF0UG9vbCsrO1xuICAgICAgICAgIHRoaXMuY3J5b1Bvb2wrKztcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnUkVQQUlSIEhFQVJUJyxcbiAgICAgICAgZGVzYzogJ1Jlc3RvcmUgKzEgRmFjdG9yeSBIZWFydCBcdTI2NjVcXG4oTWF4IDMgSGVhcnRzKS4nLFxuICAgICAgICBjb3N0OiAyLFxuICAgICAgICBpY29uOiAncGlwZV9saXF1aWQnLFxuICAgICAgICBvd25lZDogdGhpcy5saXZlcyA+PSAzLFxuICAgICAgICBvbkJ1eTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1pbigzLCB0aGlzLmxpdmVzICsgMSk7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF07XG5cbiAgICB1cGdyYWRlcy5mb3JFYWNoKCh1LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbCA9IGlkeCAlIDI7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGlkeCAvIDIpO1xuICAgICAgY29uc3QgY3ggPSA0MzUgKyBjb2wgKiA0MTA7XG4gICAgICBjb25zdCBjeSA9IDMwOCArIHJvdyAqIDEyNDtcblxuICAgICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gIXUub3duZWQgJiYgdGhpcy5zdGFycyA+PSB1LmNvc3Q7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiZy5maWxsU3R5bGUodS5vd25lZCA/IDB4MjIzODI4IDogMHgyNjE1MGMsIDAuOTYpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0xOTAsIC01MiwgMzgwLCAxMDQsIDE2KTtcbiAgICAgIGJnLmxpbmVTdHlsZSgzLCB1Lm93bmVkID8gMHgzOGQ5YTkgOiBjYW5BZmZvcmQgPyAweGZmZDE2NiA6IDB4NzA1MTNjLCAxKTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xOTAsIC01MiwgMzgwLCAxMDQsIDE2KTtcblxuICAgICAgY29uc3QgaWMgPSB0aGlzLmFkZC5pbWFnZSgtMTQwLCAwLCB1Lmljb24pLnNldFNjYWxlKDAuMjgpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQoLTkwLCAtMzQsIHUudGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThiOCcsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmFkZC50ZXh0KC05MCwgLTgsIHUuZGVzYywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNlNmQzYmQnLFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGJhZGdlTGFiZWwgPSB1Lm93bmVkID8gJ0VRVUlQUEVEJyA6IGBCVVkgXHUyNjA1ICR7dS5jb3N0fWA7XG4gICAgICBjb25zdCBiQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYkJnLmZpbGxTdHlsZSh1Lm93bmVkID8gMHgyZDdhNWIgOiBjYW5BZmZvcmQgPyAweGYyOGMyOCA6IDB4NGQzYTJkLCAxKTtcbiAgICAgIGJCZy5maWxsUm91bmRlZFJlY3QoODIsIC0yMCwgOTYsIDQwLCAxMCk7XG4gICAgICBjb25zdCBiVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMTMwLCAwLCBiYWRnZUxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogdS5vd25lZCA/ICcjZDRmZmVhJyA6IGNhbkFmZm9yZCA/ICcjM2IxOTA2JyA6ICcjOWM4Njc0JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjYXJkLmFkZChbYmcsIGljLCB0LCBkLCBiQmcsIGJUeHRdKTtcbiAgICAgIGlmIChjYW5BZmZvcmQpIHtcbiAgICAgICAgY2FyZC5zZXRTaXplKDM4MCwgMTA0KTtcbiAgICAgICAgY2FyZC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIGNhcmQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc3RhcnMgLT0gdS5jb3N0O1xuICAgICAgICAgIHUub25CdXkoKTtcbiAgICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X29yZGVyJywgMC42NSk7XG4gICAgICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgICAgICB0aGlzLnJlbmRlclVwZ3JhZGVNb2RhbCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMubW9kYWxMYXllci5hZGQoY2FyZCk7XG4gICAgfSk7XG5cbiAgICAvLyBOZXh0IFJvdW5kIEJ1dHRvblxuICAgIGNvbnN0IG5leHRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoREVTSUdOX1cgLyAyLCA1ODYpO1xuICAgIGNvbnN0IG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbkJnLmZpbGxTdHlsZSgweDdhMzQwZSwgMSk7XG4gICAgbkJnLmZpbGxSb3VuZGVkUmVjdCgtMTU2LCAtMjggKyA1LCAzMTIsIDYyLCAxOCk7XG4gICAgbkJnLmZpbGxTdHlsZSgweGYyOGMyOCwgMSk7XG4gICAgbkJnLmZpbGxSb3VuZGVkUmVjdCgtMTU2LCAtMjgsIDMxMiwgNjIsIDE4KTtcbiAgICBuQmcubGluZVN0eWxlKDMuNSwgMHhmZmYwYzksIDEpO1xuICAgIG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTU2LCAtMjgsIDMxMiwgNjIsIDE4KTtcbiAgICBjb25zdCBuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDMsIGBTVEFSVCBST1VORCAke3RoaXMucm91bmQgKyAxfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMTkwNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIG5leHRCdG4uYWRkKFtuQmcsIG5UeHRdKTtcbiAgICBuZXh0QnRuLnNldFNpemUoMzEyLCA2Mik7XG4gICAgbmV4dEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbmV4dEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC42NSk7XG4gICAgICB0aGlzLnN0YXJ0TmV4dFJvdW5kKCk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbExheWVyLmFkZChuZXh0QnRuKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXh0Um91bmQoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnJvdW5kKys7XG4gICAgdGhpcy5yb3VuZENmZyA9IGdldFJvdW5kQ29uZmlnKHRoaXMucm91bmQpO1xuICAgIHRoaXMub3JkZXJzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLm9yZGVycyA9IFtdO1xuICAgIHRoaXMucmVmaWxsT3JkZXJzKCk7XG4gICAgdGhpcy5yZW5kZXJPcmRlclRpY2tldHMoKTtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjk7XG4gICAgdGhpcy5zcHVydENvb2xkb3duID0gTWF0aC5tYXgoMTAsIHRoaXMucm91bmRDZmcuc3B1cnRJbnRlcnZhbFNlYyAtIDQpO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnNheUVuZ2luZWVyKFxuICAgICAgdGhpcy50dXJib0ZhbnNcbiAgICAgICAgPyBgUm91bmQgJHt0aGlzLnJvdW5kfSEgVHVyYm8gQ3J5by1GYW5zIGFyZSBodW1taW5nIWBcbiAgICAgICAgOiBgUm91bmQgJHt0aGlzLnJvdW5kfSEgV2F0Y2ggb3V0IGZvciBTdXBlcmhlYXRlZCBTcHVydHMhYCxcbiAgICAgICdoYXBweScsXG4gICAgICA0XG4gICAgKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnNwdXJ0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zcHVydEJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNwdXJ0T3ZlcmxheUdmeC5jbGVhcigpO1xuXG4gICAgcGVyc2lzdFNhdmUoe1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0Um91bmQ6IE1hdGgubWF4KGdldENhY2hlZFNhdmUoKS5iZXN0Um91bmQsIHRoaXMucm91bmQpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRpbS5maWxsU3R5bGUoMHgxNDBiMDYsIDAuNzgpO1xuICAgIGRpbS5maWxsUmVjdCgwLCAwLCBERVNJR05fVywgREVTSUdOX0gpO1xuICAgIHRoaXMubW9kYWxMYXllci5hZGQoZGltKTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgzYjIzMTYsIDAuOTgpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgzMTAsIDEzMCwgNjYwLCA0NTYsIDI2KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoNSwgMHhlOGE4NTUsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KDMxMCwgMTMwLCA2NjAsIDQ1NiwgMjYpO1xuICAgIHRoaXMubW9kYWxMYXllci5hZGQocGFuZWwpO1xuXG4gICAgY29uc3QgZW5nID0gdGhpcy5hZGQuc3ByaXRlKERFU0lHTl9XIC8gMiwgMjY4LCAnZW5naW5lZXJfc2hlZXQnLCAzKS5zZXRTY2FsZSgwLjMyKS5zZXRPcmlnaW4oMC41LCAwLjg4KTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChERVNJR05fVyAvIDIsIDI5NCwgJ1NISUZUIENPTVBMRVRFIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIERFU0lHTl9XIC8gMixcbiAgICAgICAgMzg0LFxuICAgICAgICBgRmluYWwgU2NvcmU6ICR7dGhpcy5zY29yZX0gICBcdTIwMjIgICBCZXN0IFNjb3JlOiAke3RoaXMuaGlnaFNjb3JlfVxcblJvdW5kIFJlYWNoZWQ6ICR7dGhpcy5yb3VuZH0gICBcdTIwMjIgICBPcmRlcnMgRmlsbGVkOiAke3RoaXMudG90YWxPcmRlcnNGdWxmaWxsZWR9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmVmZDknLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogMTAsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHJldHJ5QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKERFU0lHTl9XIC8gMiwgNDk2KTtcbiAgICBjb25zdCByQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJCZy5maWxsU3R5bGUoMHg3YTM0MGUsIDEpO1xuICAgIHJCZy5maWxsUm91bmRlZFJlY3QoLTE0MCwgLTMwICsgNSwgMjgwLCA2NCwgMTgpO1xuICAgIHJCZy5maWxsU3R5bGUoMHhmMjhjMjgsIDEpO1xuICAgIHJCZy5maWxsUm91bmRlZFJlY3QoLTE0MCwgLTMwLCAyODAsIDY0LCAxOCk7XG4gICAgckJnLmxpbmVTdHlsZSgzLjUsIDB4ZmZmMGM5LCAxKTtcbiAgICByQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTE0MCwgLTMwLCAyODAsIDY0LCAxOCk7XG4gICAgY29uc3QgclR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAyLCAnUExBWSBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMTkwNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHJldHJ5QnRuLmFkZChbckJnLCByVHh0XSk7XG4gICAgcmV0cnlCdG4uc2V0U2l6ZSgyODAsIDY0KTtcbiAgICByZXRyeUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcmV0cnlCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNjUpO1xuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsTGF5ZXIuYWRkKFtlbmcsIHRpdGxlLCBzdGF0cywgcmV0cnlCdG5dKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUhlbHBNb2RhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5oZWxwT3BlbiA9ICF0aGlzLmhlbHBPcGVuO1xuICAgIHRoaXMucGF1c2VkID0gdGhpcy5oZWxwT3BlbjtcbiAgICB0aGlzLm1vZGFsTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgaWYgKCF0aGlzLmhlbHBPcGVuKSByZXR1cm47XG5cbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRpbS5maWxsU3R5bGUoMHgxNDBiMDYsIDAuNzIpO1xuICAgIGRpbS5maWxsUmVjdCgwLCAwLCBERVNJR05fVywgREVTSUdOX0gpO1xuICAgIHRoaXMubW9kYWxMYXllci5hZGQoZGltKTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgzYjIzMTYsIDAuOTgpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgyNjAsIDEyMCwgNzYwLCA0NzAsIDI0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoNSwgMHhlOGE4NTUsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KDI2MCwgMTIwLCA3NjAsIDQ3MCwgMjQpO1xuICAgIHRoaXMubW9kYWxMYXllci5hZGQocGFuZWwpO1xuXG4gICAgY29uc3QgaGVhZCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChERVNJR05fVyAvIDIsIDE2OCwgJ1NUQVRFUyBPRiBNQVRURVIgRklFTEQgR1VJREUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU4YjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJvZHkgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIERFU0lHTl9XIC8gMixcbiAgICAgICAgMzM2LFxuICAgICAgICAnXHUyMDIyIFNPTElEICg8IDBcdTAwQjBDKTogUGFydGljbGVzIHZpYnJhdGUgdGlnaHRseSBpbiBwbGFjZSBcdTIxOTIgRml0cyBTT0xJRCBDSFVURVxcblxcbicgK1xuICAgICAgICAgICdcdTIwMjIgTElRVUlEICgwXHUwMEIwQyBcdTIwMTMgOTlcdTAwQjBDKTogUGFydGljbGVzIGZsb3cgJiBib3VuY2UgXHUyMTkyIEZpdHMgTElRVUlEIEZVTk5FTFxcblxcbicgK1xuICAgICAgICAgICdcdTIwMjIgR0FTIChcdTIyNjUgMTAwXHUwMEIwQyk6IFBhcnRpY2xlcyB6aXAgYXJvdW5kIGZhc3QgXHUyMTkyIEZpdHMgR0FTIFZFTlRcXG5cXG4nICtcbiAgICAgICAgICAnXHUyMDIyIERSQUcgSGVhdCBMYW1wcyAoK1x1MDBCMEMpICYgQ3J5by1GYW5zICgtXHUwMEIwQykgb250byBjaGFtYmVyIHNsb3RzLlxcbicgK1xuICAgICAgICAgICdcdTIwMjIgVEFQIGFueSBqYW1tZWQgaW5ncmVkaWVudCB0byBmaXJlIGEgU3RlYW0gUHVmZiBhbmQgY2xlYXIgaXQhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmVmZDknLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICAgIGFsaWduOiAnbGVmdCcsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDY4MCB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihERVNJR05fVyAvIDIsIDUyNik7XG4gICAgY29uc3QgY0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjQmcuZmlsbFN0eWxlKDB4ZjI4YzI4LCAxKTtcbiAgICBjQmcuZmlsbFJvdW5kZWRSZWN0KC0xMTAsIC0yNCwgMjIwLCA0OCwgMTQpO1xuICAgIGNCZy5saW5lU3R5bGUoMywgMHhmZmYwYzksIDEpO1xuICAgIGNCZy5zdHJva2VSb3VuZGVkUmVjdCgtMTEwLCAtMjQsIDIyMCwgNDgsIDE0KTtcbiAgICBjb25zdCBjVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdHT1QgSVQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgY29sb3I6ICcjM2IxOTA2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY2xvc2VCdG4uYWRkKFtjQmcsIGNUeHRdKTtcbiAgICBjbG9zZUJ0bi5zZXRTaXplKDIyMCwgNDgpO1xuICAgIGNsb3NlQnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjbG9zZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMudG9nZ2xlSGVscE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsTGF5ZXIuYWRkKFtoZWFkLCBib2R5LCBjbG9zZUJ0bl0pO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIEZYICYgSFVEIEhFTFBFUlNcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZywgZm9udFNpemUgPSAnMThweCcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzI2MTIwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5meExheWVyLmFkZCh0KTtcbiAgICB0aGlzLmZsb2F0aW5nRngucHVzaCh7IG9iajogdCwgdng6IDAsIHZ5OiAtNDIsIGxpZmU6IDEuMTUsIG1heExpZmU6IDEuMTUgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUG9wUmluZyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMTYpLnNldFN0cm9rZVN0eWxlKDQsIGNvbG9yLCAwLjk1KS5zZXRGaWxsU3R5bGUoY29sb3IsIDAuMTUpO1xuICAgIHRoaXMuZnhMYXllci5hZGQoYyk7XG4gICAgdGhpcy5mbG9hdGluZ0Z4LnB1c2goeyBvYmo6IGMsIHZ4OiAwLCB2eTogMCwgbGlmZTogMC4zNiwgbWF4TGlmZTogMC4zNiwgc2NhbGVHcm93OiAyLjYgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RlYW1QdWZmQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gMTApICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gNTUgKyBNYXRoLnJhbmRvbSgpICogNzU7XG4gICAgICBjb25zdCBwdWZmID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIDEwICsgTWF0aC5yYW5kb20oKSAqIDksIDB4ZmZmZmZmLCAwLjkyKTtcbiAgICAgIHRoaXMuZnhMYXllci5hZGQocHVmZik7XG4gICAgICB0aGlzLmZsb2F0aW5nRngucHVzaCh7XG4gICAgICAgIG9iajogcHVmZixcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMjAsXG4gICAgICAgIGxpZmU6IDAuNTIsXG4gICAgICAgIG1heExpZmU6IDAuNTIsXG4gICAgICAgIHNjYWxlR3JvdzogMS42LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGbG9hdGluZ0Z4KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ0Z4Lmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmeCA9IHRoaXMuZmxvYXRpbmdGeFtpXTtcbiAgICAgIGZ4LmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoZngubGlmZSA8PSAwKSB7XG4gICAgICAgIGZ4Lm9iai5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdGeC5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcHJvZyA9IDEgLSBmeC5saWZlIC8gZngubWF4TGlmZTtcbiAgICAgIGZ4Lm9iai54ICs9IGZ4LnZ4ICogZHQ7XG4gICAgICBmeC5vYmoueSArPSBmeC52eSAqIGR0O1xuICAgICAgZngub2JqLnNldEFscGhhKDEgLSBwcm9nKTtcbiAgICAgIGlmIChmeC5zY2FsZUdyb3cpIHtcbiAgICAgICAgZngub2JqLnNldFNjYWxlKDEgKyBwcm9nICogZnguc2NhbGVHcm93KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldEVuZ2luZWVyTW9vZChtb29kOiBFbmdpbmVlck1vb2QpOiB2b2lkIHtcbiAgICB0aGlzLmVuZ2luZWVyTW9vZCA9IG1vb2Q7XG4gICAgY29uc3QgZnJhbWUgPSBtb29kID09PSAnaWRsZScgPyAwIDogbW9vZCA9PT0gJ2hhcHB5JyA/IDEgOiBtb29kID09PSAnd29ycmllZCcgPyAyIDogMztcbiAgICB0aGlzLmVuZ2luZWVyU3ByaXRlLnNldEZyYW1lKGZyYW1lKTtcbiAgfVxuXG4gIHByaXZhdGUgc2F5RW5naW5lZXIobXNnOiBzdHJpbmcsIG1vb2Q6IEVuZ2luZWVyTW9vZCwgZHVyYXRpb25TZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3BlZWNoVGV4dC5zZXRUZXh0KG1zZyk7XG4gICAgdGhpcy5zZXRFbmdpbmVlck1vb2QobW9vZCk7XG4gICAgdGhpcy5lbmdpbmVlck1vb2RUaW1lciA9IGR1cmF0aW9uU2VjO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZFRleHQuc2V0VGV4dChgUk9VTkQgJHt0aGlzLnJvdW5kfWApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLnN0YXJzVGV4dC5zZXRUZXh0KGBcdTI2MDUgJHt0aGlzLnN0YXJzfWApO1xuICAgIHRoaXMuaGVhcnRzVGV4dC5zZXRUZXh0KCdcdTI2NjUnLnJlcGVhdCh0aGlzLmxpdmVzKSArICdcdTI2NjEnLnJlcGVhdChNYXRoLm1heCgwLCAzIC0gdGhpcy5saXZlcykpKTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dC5zZXRUZXh0KGAke3RoaXMub3JkZXJzQ29tcGxldGVkfSAvICR7dGhpcy5yb3VuZENmZy5vcmRlcnNUYXJnZXR9YCk7XG4gICAgdGhpcy5oZWF0Q291bnRUZXh0LnNldFRleHQoYEF2YWlsYWJsZTogJHt0aGlzLmhlYXRQb29sfWApO1xuICAgIHRoaXMuY3J5b0NvdW50VGV4dC5zZXRUZXh0KGBBdmFpbGFibGU6ICR7dGhpcy5jcnlvUG9vbH1gKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0dhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLmRldmljZSAhPT0gbnVsbCkubGVuZ3RoO1xuICAgIGNvbnN0IGphbW1lZCA9IHRoaXMuaW5ncmVkaWVudHMuZmlsdGVyKChpKSA9PiBpLmphbW1lZCkubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuU3RhdGU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmhpZ2hTY29yZSA9IHRoaXMuaGlnaFNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gdGhpcy5saXZlcztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5yb3VuZCA9IHRoaXMucm91bmQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc3RhcnMgPSB0aGlzLnN0YXJzO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm9yZGVyc0NvbXBsZXRlZCA9IHRoaXMub3JkZXJzQ29tcGxldGVkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm9yZGVyc1RhcmdldCA9IHRoaXMucm91bmRDZmcub3JkZXJzVGFyZ2V0O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnR1cmJvRmFucyA9IHRoaXMudHVyYm9GYW5zO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnN1cGVyQ29pbHMgPSB0aGlzLnN1cGVyQ29pbHM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc3B1cnRBY3RpdmUgPSB0aGlzLnNwdXJ0QWN0aXZlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmphbW1lZENvdW50ID0gamFtbWVkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IHtcbiAgICAgIG1vb2Q6IHRoaXMuZW5naW5lZXJNb29kLFxuICAgICAgaGVhdFBvb2w6IHRoaXMuaGVhdFBvb2wsXG4gICAgICBjcnlvUG9vbDogdGhpcy5jcnlvUG9vbCxcbiAgICAgIHBsYWNlZERldmljZXM6IHBsYWNlZCxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VuQixNQUFNLGNBQWM7QUFFcEIsTUFBTSxlQUF5QjtBQUFBLElBQzdCLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLFdBQVc7QUFBQSxJQUNYLE9BQU87QUFBQSxFQUNUO0FBRUEsTUFBTSxjQUFjLG9CQUFJLElBQW9CO0FBRTVDLE1BQUksYUFBdUIsRUFBRSxHQUFHLGFBQWE7QUFFdEMsV0FBUyxnQkFBMEI7QUFDeEMsV0FBTztBQUFBLEVBQ1Q7QUFFQSxpQkFBc0IsY0FBaUM7QUFDckQsUUFBSTtBQUNGLFlBQU0sVUFBVSxPQUFPLFlBQVk7QUFDbkMsVUFBSSxTQUFTO0FBQ1gsY0FBTSxNQUFNLE1BQU0sUUFBUSxLQUFLO0FBQUEsVUFDN0IsUUFBUSxJQUE4QixhQUFhLElBQUk7QUFBQSxVQUN2RCxJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsTUFBTSxRQUFRLElBQUksR0FBRyxHQUFHLENBQUM7QUFBQSxRQUNyRSxDQUFDO0FBQ0QsWUFBSSxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ2xDLHVCQUFhLGNBQWMsR0FBRztBQUM5QixpQkFBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGLE9BQU87QUFDTCxZQUFJO0FBQ0YsZ0JBQU0sT0FBTyxPQUFPLGFBQWEsUUFBUSxXQUFXLEtBQUssWUFBWSxJQUFJLFdBQVc7QUFDcEYsY0FBSSxNQUFNO0FBQ1IseUJBQWEsY0FBYyxLQUFLLE1BQU0sSUFBSSxDQUFDO0FBQzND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LFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxVQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWSxZQUFZO0FBQUEsSUFDN0M7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFFQSxNQUFJLFNBQVMsZUFBZSxXQUFXO0FBQ3JDLGFBQVMsaUJBQWlCLG9CQUFvQixZQUFZLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFBQSxFQUMxRSxPQUFPO0FBQ0wsZUFBVztBQUFBLEVBQ2I7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIngiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW5nIiwgInBpcGUiLCAiUGhhc2VyIl0KfQo=
