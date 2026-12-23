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

  // ../tmp/pf-build-phaser-shim-Mn3a6Z/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Mn3a6Z/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "redox_rust_rescue_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestWave: 1,
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return memFallback.get(key) ?? null;
    }
  }
  function writeLocalFallback(key, value) {
    memFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadRecords() {
    try {
      const storage = window.pillowfort?.storage;
      const raw = storage ? await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 600))
      ]) : readLocalFallback(SAVE_KEY);
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE };
      }
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        bestWave: Number.isFinite(raw.bestWave) ? Math.max(1, Number(raw.bestWave)) : 1,
        muted: Boolean(raw.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function saveRecords(record) {
    const safe = {
      schemaVersion: 1,
      highScore: Number.isFinite(record.highScore) ? Math.max(0, Math.round(record.highScore)) : 0,
      bestWave: Number.isFinite(record.bestWave) ? Math.max(1, Math.round(record.bestWave)) : 1,
      muted: Boolean(record.muted)
    };
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await storage.set(SAVE_KEY, safe);
      } else {
        writeLocalFallback(SAVE_KEY, safe);
      }
    } catch {
      writeLocalFallback(SAVE_KEY, safe);
    }
  }
  function registerAutoSave(getRecord) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: getRecord() }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  function setTouchGamepad(active) {
    const gp = window.pillowfort?.gamepad;
    if (!gp) return;
    if (!active) {
      gp.setControls(null);
      return;
    }
    gp.setControls({
      dpad: "wasd",
      a: { label: "Scan", key: "E" },
      b: { label: "Zn", key: "1" },
      x: { label: "Mg", key: "2" },
      y: { label: "Seal", key: "3" }
    });
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)").matches ?? false;
    } catch {
      return false;
    }
  }

  // src/audio.ts
  var AudioManager = class {
    bgm;
    muted = false;
    unlocked = false;
    lastAlarmMs = 0;
    setMuted(muted, scene) {
      this.muted = muted;
      if (scene?.sound) {
        scene.sound.mute = muted;
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute(scene) {
      this.setMuted(!this.muted, scene);
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      if (scene.sound) {
        scene.sound.mute = this.muted;
        if (scene.sound.locked) {
          scene.sound.unlock?.();
        }
      }
      if (!scene.cache.audio.exists("bgm_storm")) return;
      if (this.bgm && this.bgm.isPlaying) return;
      try {
        this.bgm = scene.sound.add("bgm_storm", { loop: true, volume: 0.34 });
        this.bgm.play();
      } catch {
      }
    }
    playSfx(scene, key, volume = 0.65) {
      if (this.muted || !this.unlocked) return;
      if (!scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume });
      } catch {
      }
    }
    playAlarm(scene) {
      const now = performance.now();
      if (now - this.lastAlarmMs < 1850) return;
      this.lastAlarmMs = now;
      this.playSfx(scene, "sfx_alarm", 0.42);
    }
  };
  var audioManager = new AudioManager();

  // src/scenes/BootScene.ts
  var ENGINEER_ANIMS = [
    "engineer_idle",
    "engineer_run",
    "engineer_climb",
    "engineer_action",
    "engineer_hurt"
  ];
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#0b141c");
      const title = this.add.text(width / 2, height / 2 - 42, "REDOX RUST RESCUE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        color: "#e6f4ff"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(width / 2, height / 2 + 8, 280, 14, 1452086).setStrokeStyle(2, 3718648, 0.7);
      const barFill = this.add.rectangle(width / 2 - 136, height / 2 + 8, 4, 8, 3718648).setOrigin(0, 0.5);
      const statusText = this.add.text(width / 2, height / 2 + 34, "CALIBRATING ELECTROCHEMICAL SENSORS...", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#7dd3fc"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, Math.round(272 * val));
      });
      this.load.on("loaderror", (file) => {
        console.warn("Asset load warning:", file?.key, file?.url);
      });
      this.load.image("sky_storm", "assets/backgrounds/sky_storm.png");
      this.load.image("ocean_waves", "assets/backgrounds/ocean_waves.png");
      this.load.image("pier_column", "assets/sprites/pier_column.png");
      this.load.image("girder_span", "assets/sprites/girder_span.png");
      this.load.image("barge", "assets/sprites/barge.png");
      this.load.image("engineer_fallback", "assets/engineer_idle.png");
      this.load.spritesheet("anodes_sheet", "assets/sprites/anodes_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      for (const anim of ENGINEER_ANIMS) {
        this.load.pack(`${anim}_pack`, `assets/${anim}/pack.json`);
      }
      this.load.audio("bgm_storm", "assets/audio/bgm_storm.mp3");
      this.load.audio("sfx_scan", "assets/audio/sfx_scan.wav");
      this.load.audio("sfx_bolt", "assets/audio/sfx_bolt.wav");
      this.load.audio("sfx_cascade", "assets/audio/sfx_cascade.wav");
      this.load.audio("sfx_sealant", "assets/audio/sfx_sealant.wav");
      this.load.audio("sfx_sonar", "assets/audio/sfx_sonar.wav");
      this.load.audio("sfx_barge_crash", "assets/audio/sfx_barge_crash.wav");
      this.load.audio("sfx_alarm", "assets/audio/sfx_alarm.wav");
      this.load.audio("sfx_upgrade", "assets/audio/sfx_upgrade.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.events.once("shutdown", () => {
        title.destroy();
        barBg.destroy();
        barFill.destroy();
        statusText.destroy();
      });
    }
    create() {
      loadRecords().then((records) => {
        this.registry.set("records", records);
        audioManager.setMuted(records.muted, this);
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var WORLD_WIDTH = 2200;
  var WORLD_HEIGHT = 680;
  var DECK_Y = 228;
  var UPPER_NODE_Y = 266;
  var LOWER_NODE_Y = 456;
  var WATER_Y = 532;
  var PIER_X = [300, 700, 1100, 1500, 1900];
  var PLAYER_RUN_SPEED = 275;
  var PLAYER_RAPPEL_SPEED = 220;
  var PIER_SNAP_RADIUS = 56;
  var NODE_INTERACT_RADIUS = 108;
  var RADAR_RANGES = [170, 290, 440];
  var RADAR_UPGRADE_COSTS = [0, 220, 460];
  var SONAR_COOLDOWN = 8.5;
  var SONAR_MAX_RADIUS = 760;
  var SONAR_REVEAL_DURATION = 8;
  var SEALANT_DURATION = 12;
  var SEALANT_COOLDOWN = 4;
  var SEALANT_SLOW_FACTOR = 0.22;
  var ZINC_DURATION = 28;
  var MAGNESIUM_DURATION = 24;
  var ALARM_THRESHOLD = 75;
  var WAVES = [
    {
      wave: 1,
      name: "COASTAL MIST",
      duration: 36,
      corrosionInterval: 7.5,
      corrosionRate: 4,
      severeChance: 0.25,
      subSurfaceChance: 0.2,
      bargeInterval: 999,
      fogTarget: 0.08,
      rainIntensity: 0.25
    },
    {
      wave: 2,
      name: "RISING TIDE",
      duration: 40,
      corrosionInterval: 6.4,
      corrosionRate: 4.8,
      severeChance: 0.42,
      subSurfaceChance: 0.35,
      bargeInterval: 19,
      fogTarget: 0.18,
      rainIntensity: 0.45
    },
    {
      wave: 3,
      name: "SALT FOG SQUALL",
      duration: 42,
      corrosionInterval: 5.8,
      corrosionRate: 5.5,
      severeChance: 0.52,
      subSurfaceChance: 0.5,
      bargeInterval: 17,
      fogTarget: 0.62,
      rainIntensity: 0.65
    },
    {
      wave: 4,
      name: "GALE SURGE",
      duration: 45,
      corrosionInterval: 5,
      corrosionRate: 6.3,
      severeChance: 0.6,
      subSurfaceChance: 0.5,
      bargeInterval: 14,
      fogTarget: 0.42,
      rainIntensity: 0.82
    },
    {
      wave: 5,
      name: "CATEGORY 3 STORM",
      duration: 48,
      corrosionInterval: 4.4,
      corrosionRate: 7.2,
      severeChance: 0.68,
      subSurfaceChance: 0.6,
      bargeInterval: 12,
      fogTarget: 0.72,
      rainIntensity: 1
    }
  ];
  var REDOX_INFO = {
    moderate: {
      equation: "Fe(0) \u2192 Fe\xB2\u207A(+2) + 2e\u207B",
      oxChange: "Ox: 0 \u2192 +2 (Moderate)",
      recommended: "zn",
      anodeEq: "Zn(0) \u2192 Zn\xB2\u207A(+2) + 2e\u207B",
      potential: "E\xB0(Zn) = -0.76V < E\xB0(Fe) = -0.44V"
    },
    severe: {
      equation: "Fe(0) \u2192 Fe\xB3\u207A(+3) + 3e\u207B",
      oxChange: "Ox: 0 \u2192 +3 (SEVERE!)",
      recommended: "mg",
      anodeEq: "Mg(0) \u2192 Mg\xB2\u207A(+2) + 2e\u207B",
      potential: "E\xB0(Mg) = -2.37V High Driving \u0394E"
    }
  };

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    worldContainer;
    skyTile;
    oceanTile;
    fxGfx;
    uiContainer;
    uiCam;
    elapsed = 0;
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.elapsed = 0;
    }
    create() {
      setTouchGamepad(false);
      this.cameras.main.setBackgroundColor("#0b141c");
      this.worldContainer = this.add.container(0, 0);
      this.skyTile = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH + 1200, WORLD_HEIGHT + 400, "sky_storm");
      this.worldContainer.add(this.skyTile);
      for (const px of PIER_X) {
        const pier = this.add.image(px, 395, "pier_column").setDisplaySize(136, 326);
        this.worldContainer.add(pier);
      }
      for (let x = 160; x < WORLD_WIDTH + 160; x += 380) {
        const span = this.add.image(x, DECK_Y + 34, "girder_span").setDisplaySize(390, 96);
        this.worldContainer.add(span);
      }
      const hasIdleAnim = this.anims.exists("engineer_idle");
      const idleMeta = this.cache.json.get("engineer_idle__anims");
      const eng = hasIdleAnim ? this.add.sprite(700, DECK_Y + 2, "engineer_idle__f000") : this.add.sprite(700, DECK_Y + 2, "engineer_fallback");
      if (hasIdleAnim) {
        const origin = idleMeta?.origin ?? [0.5, 0.96];
        eng.setOrigin(origin[0], origin[1]);
        eng.play("engineer_idle");
      } else {
        eng.setOrigin(0.5, 1);
      }
      this.worldContainer.add(eng);
      this.oceanTile = this.add.tileSprite(WORLD_WIDTH / 2, WATER_Y - 10, WORLD_WIDTH + 1200, 420, "ocean_waves").setTileScale(0.5, 0.42).setAlpha(0.95);
      this.worldContainer.add(this.oceanTile);
      this.fxGfx = this.add.graphics();
      this.worldContainer.add(this.fxGfx);
      this.uiContainer = this.add.container(0, 0).setDepth(50);
      this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
      this.cameras.main.ignore(this.uiContainer);
      this.uiCam.ignore(this.worldContainer);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.applyResponsiveLayout(this.scale.width, this.scale.height);
      const onResize = (size) => {
        this.applyResponsiveLayout(size.width, size.height);
      };
      this.scale.on("resize", onResize);
      const onKey = (ev) => {
        if (ev.code === "Enter" || ev.code === "Space") {
          this.launchGame();
        }
      };
      window.addEventListener("keydown", onKey);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        window.removeEventListener("keydown", onKey);
      });
      const rec = this.registry.get("records") ?? {
        highScore: 0,
        bestWave: 1
      };
      window.game = {
        state: {
          screen: "title",
          score: 0,
          credits: 0,
          highScore: rec.highScore,
          wave: 1,
          maxWaves: 5,
          waveTimeLeft: 36,
          integrity: 100,
          lives: 1,
          radarLevel: 1,
          sonarCooldown: 0,
          fogDensity: 0,
          activeAlarms: 0,
          player: { x: 700, y: DECK_Y, rappelling: false, pierIndex: 1, stunned: false },
          nearestNode: null
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.update(this.time.now, 1e3 / 60);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startGame: () => this.launchGame()
      };
    }
    buildTitleUi() {
      this.uiContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const rec = this.registry.get("records") ?? {
        highScore: 0,
        bestWave: 1
      };
      const panelW = Math.min(w - 32, compact ? 640 : 720);
      const panelH = compact ? Math.min(h - 24, 340) : Math.min(h - 48, 430);
      const cx = w / 2;
      const cy = h / 2;
      const top = cy - panelH / 2;
      const plate = this.add.graphics();
      plate.fillStyle(463387, 0.82);
      plate.fillRoundedRect(cx - panelW / 2, top, panelW, panelH, 10);
      plate.lineStyle(2, 3718648, 0.7);
      plate.strokeRoundedRect(cx - panelW / 2, top, panelW, panelH, 10);
      plate.fillStyle(16096779, 0.92);
      plate.fillRect(cx - panelW / 2 + 14, top, 52, 4);
      plate.fillRect(cx + panelW / 2 - 66, top + panelH - 4, 52, 4);
      this.uiContainer.add(plate);
      const badge = this.add.text(cx, top + (compact ? 22 : 30), "COASTAL CORROSION DEFENSE \u2022 ELECTROCHEMISTRY OPS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "10px" : "12px",
        color: "#38bdf8"
      }).setOrigin(0.5);
      this.uiContainer.add(badge);
      const titleTxt = this.add.text(cx, top + (compact ? 58 : 76), "REDOX RUST RESCUE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "32px" : "46px",
        color: "#f1f9ff",
        stroke: "#04101a",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.uiContainer.add(titleTxt);
      const sub = this.add.text(
        cx,
        top + (compact ? 116 : 148),
        "Scan steel piers for oxidation (Fe \u2192 Fe\xB2\u207A/Fe\xB3\u207A) and bolt sacrificial Zinc or Magnesium\nanodes to trigger cathodic electron cascades before saltwater & rogue barges sink the bridge.",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "11px" : "13px",
          color: "#cbd5e1",
          align: "center",
          wordWrap: { width: panelW - 44 },
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      this.uiContainer.add(sub);
      const chemText = this.add.text(
        cx,
        top + (compact ? 174 : 216),
        "Zn (-0.76V): Moderate Fe\xB2\u207A  \u2022  Mg (-2.37V): Severe Fe\xB3\u207A  \u2022  Sealant: -78% Rust  \u2022  Sonar: Cuts Fog",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "10px" : "12px",
          color: "#7dd3fc",
          align: "center",
          wordWrap: { width: panelW - 36 }
        }
      ).setOrigin(0.5);
      this.uiContainer.add(chemText);
      const controlsCopy = isCoarsePointer() ? "D-PAD: Move & Rappel Piers  \u2022  Buttons: Scan, Zn, Mg, Sealant  \u2022  Tap Sonar & Radar" : "WASD/ARROWS: Move & Rappel  \u2022  E/SPACE: Scan  \u2022  1: Zn  2: Mg  3: Sealant  \u2022  Q: Sonar  \u2022  U: Radar";
      const ctrlText = this.add.text(cx, top + (compact ? 212 : 258), controlsCopy, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "10px" : "11px",
        color: "#fbbf24",
        align: "center",
        wordWrap: { width: panelW - 36 }
      }).setOrigin(0.5);
      this.uiContainer.add(ctrlText);
      const btnW = compact ? 224 : 268;
      const btnH = compact ? 46 : 52;
      const btnY = top + panelH - (compact ? 48 : 66);
      const btnBg = this.add.rectangle(cx, btnY, btnW, btnH, 959977).setStrokeStyle(2, 14742270, 0.9).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const btnLabel = this.add.text(cx, btnY, "DEPLOY ENGINEER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "19px" : "23px",
        color: "#04121d"
      }).setOrigin(0.5);
      btnBg.on("pointerover", () => {
        btnBg.setFillStyle(3718648);
        btnBg.setScale(1.03);
        btnLabel.setScale(1.03);
      });
      btnBg.on("pointerout", () => {
        btnBg.setFillStyle(959977);
        btnBg.setScale(1);
        btnLabel.setScale(1);
      });
      btnBg.on("pointerdown", () => {
        this.launchGame();
      });
      this.uiContainer.add([btnBg, btnLabel]);
      if (rec.highScore > 0) {
        const hs = this.add.text(cx, btnY + (compact ? 30 : 38), `BEST SCORE: ${rec.highScore}  \u2022  HIGHEST WAVE: ${rec.bestWave}/5`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#94a3b8"
        }).setOrigin(0.5);
        this.uiContainer.add(hs);
      }
      this.uiContainer.setScrollFactor(0, 0, true);
      btnBg.setScrollFactor(0);
    }
    applyResponsiveLayout(width, height) {
      const cam = this.cameras.main;
      const zoom = import_phaser2.default.Math.Clamp(height / WORLD_HEIGHT, 0.62, 1.25);
      cam.setZoom(zoom);
      cam.centerOn(780, 340);
      if (this.uiCam) {
        this.uiCam.setSize(width, height);
      }
      this.buildTitleUi();
    }
    launchGame() {
      if (this.starting) return;
      this.starting = true;
      audioManager.unlockAndStartBgm(this);
      audioManager.playSfx(this, "sfx_click", 0.6);
      this.scene.start("GameScene");
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      this.skyTile.tilePositionX += dt * 10;
      this.oceanTile.tilePositionX += dt * 48;
      this.oceanTile.y = WATER_Y - 10 + Math.sin(this.elapsed * 2.1) * 5;
      this.fxGfx.clear();
      const pulseX = 300 + this.elapsed * 260 % 1600;
      this.fxGfx.lineStyle(2, 3718648, 0.55);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(pulseX - 90, DECK_Y + 34);
      for (let i = -3; i <= 3; i++) {
        this.fxGfx.lineTo(
          pulseX + i * 28,
          DECK_Y + 34 + Math.sin(this.elapsed * 14 + i * 1.7) * 7
        );
      }
      this.fxGfx.strokePath();
      this.fxGfx.lineStyle(1, 12248829, 0.18);
      for (let i = 0; i < 36; i++) {
        const rx = (i * 73 + this.elapsed * 240) % WORLD_WIDTH;
        const ry = (i * 97 + this.elapsed * 520) % WORLD_HEIGHT;
        this.fxGfx.lineBetween(rx, ry, rx - 8, ry + 22);
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser3.default.Scene {
    screenState = "playing";
    score = 0;
    credits = 0;
    highScore = 0;
    bestWave = 1;
    waveIndex = 0;
    waveTimeLeft = WAVES[0].duration;
    integrity = 100;
    radarLevel = 1;
    sonarCooldown = 0;
    sonarRevealTimer = 0;
    sealantCooldown = 0;
    fogDensity = 0.08;
    corrosionSpawnTimer = 2;
    bargeSpawnTimer = 14;
    nextBargeId = 1;
    nodesRepaired = 0;
    elapsed = 0;
    bannerTimer = 0;
    lightningAlpha = 0;
    // Player state
    player;
    playerX = PIER_X[1];
    playerY = DECK_Y;
    playerFacing = 1;
    rappelling = false;
    rappelPierIndex = 1;
    actionLockTimer = 0;
    stunTimer = 0;
    currentAnim = "";
    animMetas = /* @__PURE__ */ new Map();
    hasVideoAnims = false;
    // World container & dedicated 1:1 UI camera
    worldContainer;
    uiCam;
    skyTile;
    oceanTile;
    worldGfx;
    ropeGfx;
    fxGfx;
    fogGfx;
    // Entities
    nodes = [];
    anodeSprites = /* @__PURE__ */ new Map();
    nodeLabels = /* @__PURE__ */ new Map();
    barges = [];
    sonarPulses = [];
    electrons = [];
    floatingTexts = [];
    // Input
    cursors;
    keys;
    activeNodeId = null;
    hud;
    unsubAutoSave;
    paused = false;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.screenState = "playing";
      this.score = 0;
      this.credits = 0;
      this.waveIndex = 0;
      this.waveTimeLeft = WAVES[0].duration;
      this.integrity = 100;
      this.radarLevel = 1;
      this.sonarCooldown = 0;
      this.sonarRevealTimer = 0;
      this.sealantCooldown = 0;
      this.fogDensity = WAVES[0].fogTarget;
      this.corrosionSpawnTimer = 1.6;
      this.bargeSpawnTimer = 18;
      this.nextBargeId = 1;
      this.nodesRepaired = 0;
      this.elapsed = 0;
      this.bannerTimer = 0;
      this.lightningAlpha = 0;
      this.playerX = PIER_X[1];
      this.playerY = DECK_Y;
      this.playerFacing = 1;
      this.rappelling = false;
      this.rappelPierIndex = 1;
      this.actionLockTimer = 0;
      this.stunTimer = 0;
      this.currentAnim = "";
      this.activeNodeId = null;
      this.nodes = [];
      this.anodeSprites.clear();
      this.nodeLabels.clear();
      this.barges = [];
      this.sonarPulses = [];
      this.electrons = [];
      this.floatingTexts = [];
      this.paused = false;
    }
    create() {
      const rec = this.registry.get("records") ?? {
        schemaVersion: 1,
        highScore: 0,
        bestWave: 1,
        muted: false
      };
      this.highScore = rec.highScore;
      this.bestWave = rec.bestWave;
      setTouchGamepad(true);
      audioManager.unlockAndStartBgm(this);
      this.cameras.main.setBackgroundColor("#0b141c");
      this.animMetas.clear();
      for (const anim of ["engineer_idle", "engineer_run", "engineer_climb", "engineer_action", "engineer_hurt"]) {
        const meta = this.cache.json.get(`${anim}__anims`);
        if (meta) this.animMetas.set(anim, meta);
      }
      this.hasVideoAnims = this.anims.exists("engineer_idle");
      this.worldContainer = this.add.container(0, 0);
      this.skyTile = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH + 1400, WORLD_HEIGHT + 400, "sky_storm");
      this.worldContainer.add(this.skyTile);
      for (let i = 0; i < PIER_X.length; i++) {
        const px = PIER_X[i];
        const pier = this.add.image(px, 396, "pier_column").setDisplaySize(138, 330);
        const stencil = this.add.text(px, DECK_Y + 52, `PIER 0${i + 1}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#94a3b8",
          backgroundColor: "#0b1620cc",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5);
        this.worldContainer.add([pier, stencil]);
      }
      for (let x = 160; x < WORLD_WIDTH + 160; x += 380) {
        const span = this.add.image(x, DECK_Y + 34, "girder_span").setDisplaySize(390, 96);
        this.worldContainer.add(span);
      }
      this.worldGfx = this.add.graphics();
      this.worldContainer.add(this.worldGfx);
      let idCounter = 0;
      for (let p = 0; p < PIER_X.length; p++) {
        const px = PIER_X[p];
        const tiers = [
          { tier: "upper", y: UPPER_NODE_Y },
          { tier: "lower", y: LOWER_NODE_Y }
        ];
        for (const t of tiers) {
          const node = {
            id: idCounter++,
            pierIndex: p,
            tier: t.tier,
            x: px,
            y: t.y,
            corrosion: 0,
            activeCorrosion: false,
            severity: t.tier === "lower" ? "severe" : "moderate",
            subSurface: false,
            revealed: true,
            scanned: false,
            anode: "none",
            anodeCharge: 0,
            sealantTimer: 0,
            exposedTimer: 0,
            cascadeTimer: 0,
            flashTimer: 0
          };
          this.nodes.push(node);
          const anodeImg = this.add.image(px + 28, t.y, "anodes_sheet", 0).setDisplaySize(44, 44).setVisible(false);
          this.anodeSprites.set(node.id, anodeImg);
          this.worldContainer.add(anodeImg);
          const lbl = this.add.text(px, t.y - 34, "", {
            fontFamily: "SpaceMono, monospace",
            fontSize: "11px",
            color: "#f8fafc",
            backgroundColor: "#07131ed9",
            padding: { x: 5, y: 2 }
          }).setOrigin(0.5).setVisible(false);
          this.nodeLabels.set(node.id, lbl);
          this.worldContainer.add(lbl);
        }
      }
      this.igniteNode(this.nodes[2], "moderate", false, 24);
      this.igniteNode(this.nodes[5], "severe", false, 18);
      this.ropeGfx = this.add.graphics();
      this.worldContainer.add(this.ropeGfx);
      this.player = this.hasVideoAnims ? this.add.sprite(this.playerX, this.playerY, "engineer_idle__f000") : this.add.sprite(this.playerX, this.playerY, "engineer_fallback");
      this.playEngineerAnim("engineer_idle", true);
      this.worldContainer.add(this.player);
      this.oceanTile = this.add.tileSprite(WORLD_WIDTH / 2, WATER_Y - 12, WORLD_WIDTH + 1400, 420, "ocean_waves").setTileScale(0.5, 0.42).setAlpha(0.95);
      this.worldContainer.add(this.oceanTile);
      this.fxGfx = this.add.graphics();
      this.fogGfx = this.add.graphics();
      this.worldContainer.add([this.fxGfx, this.fogGfx]);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.hud = this.createHud();
      this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
      this.cameras.main.ignore(this.hud.container);
      this.uiCam.ignore(this.worldContainer);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys({
          w: import_phaser3.default.Input.Keyboard.KeyCodes.W,
          a: import_phaser3.default.Input.Keyboard.KeyCodes.A,
          s: import_phaser3.default.Input.Keyboard.KeyCodes.S,
          d: import_phaser3.default.Input.Keyboard.KeyCodes.D,
          e: import_phaser3.default.Input.Keyboard.KeyCodes.E,
          space: import_phaser3.default.Input.Keyboard.KeyCodes.SPACE,
          one: import_phaser3.default.Input.Keyboard.KeyCodes.ONE,
          two: import_phaser3.default.Input.Keyboard.KeyCodes.TWO,
          three: import_phaser3.default.Input.Keyboard.KeyCodes.THREE,
          q: import_phaser3.default.Input.Keyboard.KeyCodes.Q,
          u: import_phaser3.default.Input.Keyboard.KeyCodes.U,
          enter: import_phaser3.default.Input.Keyboard.KeyCodes.ENTER
        });
        this.input.keyboard.on("keydown-E", () => this.tryScan());
        this.input.keyboard.on("keydown-SPACE", () => {
          if (this.screenState === "playing") this.tryScan();
          else this.restartRun();
        });
        this.input.keyboard.on("keydown-ONE", () => this.tryBoltAnode("zn"));
        this.input.keyboard.on("keydown-TWO", () => this.tryBoltAnode("mg"));
        this.input.keyboard.on("keydown-THREE", () => this.tryApplySealant());
        this.input.keyboard.on("keydown-Q", () => this.trySonarSweep());
        this.input.keyboard.on("keydown-U", () => this.tryUpgradeRadar());
        this.input.keyboard.on("keydown-ENTER", () => {
          if (this.screenState !== "playing") this.restartRun();
        });
      }
      this.input.on("pointerdown", (ptr) => {
        audioManager.unlockAndStartBgm(this);
        if (this.screenState !== "playing") return;
        if (ptr.y > this.scale.height - 92 || ptr.y < 76) return;
        const worldPt = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
        for (const n of this.nodes) {
          if (import_phaser3.default.Math.Distance.Between(worldPt.x, worldPt.y, n.x, n.y) < 58) {
            if (import_phaser3.default.Math.Distance.Between(this.playerX, this.playerY, n.x, n.y) <= RADAR_RANGES[this.radarLevel - 1] + 40) {
              this.scanSingleNode(n);
            }
            break;
          }
        }
      });
      this.layoutAll(this.scale.width, this.scale.height);
      const onResize = (size) => {
        this.layoutAll(size.width, size.height);
      };
      this.scale.on("resize", onResize);
      this.unsubAutoSave = registerAutoSave(() => this.buildRecord());
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.unsubAutoSave?.();
        setTouchGamepad(false);
      });
      this.showBanner(`WAVE 1: ${WAVES[0].name} \u2014 SCAN & PROTECT PIERS`, 3.2);
      this.syncWindowHandle();
    }
    buildRecord() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.highScore, Math.round(this.score)),
        bestWave: Math.max(this.bestWave, this.waveIndex + 1),
        muted: audioManager.isMuted()
      };
    }
    playEngineerAnim(animKey, force = false) {
      if (!force && this.currentAnim === animKey) return;
      this.currentAnim = animKey;
      if (this.hasVideoAnims && this.anims.exists(animKey)) {
        const meta = this.animMetas.get(animKey);
        const origin = meta?.origin ?? [0.5, 0.96];
        this.player.setOrigin(origin[0], origin[1]);
        this.player.setScale(1);
        this.player.play(animKey, true);
        if (animKey === "engineer_run" && meta?.cycleSeconds) {
          const stride = meta.strideHeights ?? 1.34;
          const rate = import_phaser3.default.Math.Clamp(PLAYER_RUN_SPEED * meta.cycleSeconds / (stride * 88), 0.7, 1.8);
          this.player.anims.timeScale = rate;
        } else {
          this.player.anims.timeScale = 1;
        }
      } else {
        this.player.setOrigin(0.5, 1);
        this.player.setScale(1);
      }
    }
    igniteNode(node, severity, subSurface, initialCorrosion = 12) {
      node.activeCorrosion = true;
      node.severity = severity;
      node.subSurface = subSurface;
      node.revealed = !subSurface;
      node.scanned = false;
      node.corrosion = Math.max(node.corrosion, initialCorrosion);
    }
    findNearestNode(maxDist = NODE_INTERACT_RADIUS) {
      let best = null;
      let bestD = maxDist;
      for (const n of this.nodes) {
        const d = import_phaser3.default.Math.Distance.Between(this.playerX, this.playerY - 26, n.x, n.y);
        if (d < bestD) {
          bestD = d;
          best = n;
        }
      }
      return best;
    }
    tryScan() {
      if (this.screenState !== "playing" || this.stunTimer > 0) return;
      audioManager.unlockAndStartBgm(this);
      const range = RADAR_RANGES[this.radarLevel - 1];
      let scannedCount = 0;
      let closest = null;
      let bestD = Infinity;
      for (const n of this.nodes) {
        const d = import_phaser3.default.Math.Distance.Between(this.playerX, this.playerY - 26, n.x, n.y);
        if (d <= range) {
          this.scanSingleNode(n, false);
          scannedCount++;
          if (d < bestD) {
            bestD = d;
            closest = n;
          }
        }
      }
      this.triggerActionPose();
      audioManager.playSfx(this, "sfx_scan", 0.65);
      if (closest) {
        this.activeNodeId = closest.id;
        this.spawnFloatingText(closest.x, closest.y - 44, scannedCount > 1 ? `SCANNED ${scannedCount} NODES` : "REDOX SCANNED", "#38bdf8");
      } else {
        this.spawnFloatingText(this.playerX, this.playerY - 82, "MOVE CLOSER TO PIER", "#94a3b8");
      }
    }
    scanSingleNode(n, playFeedback = true) {
      const wasHidden = n.subSurface && !n.revealed;
      n.revealed = true;
      n.scanned = true;
      n.flashTimer = 0.35;
      this.activeNodeId = n.id;
      if (wasHidden) {
        this.score += 60;
        this.credits += 45;
        this.spawnFloatingText(n.x, n.y - 54, "SUB-SURFACE RUST FOUND! +60", "#c084fc");
      }
      if (playFeedback) {
        this.triggerActionPose();
        audioManager.playSfx(this, "sfx_scan", 0.6);
      }
    }
    tryBoltAnode(type) {
      if (this.screenState !== "playing" || this.stunTimer > 0) return;
      audioManager.unlockAndStartBgm(this);
      const node = this.findNearestNode(NODE_INTERACT_RADIUS + 18);
      if (!node) {
        this.spawnFloatingText(this.playerX, this.playerY - 82, "APPROACH A PIER NODE", "#fbbf24");
        return;
      }
      node.revealed = true;
      node.scanned = true;
      this.activeNodeId = node.id;
      node.anode = type;
      node.anodeCharge = 100;
      node.exposedTimer = 0;
      this.triggerActionPose();
      audioManager.playSfx(this, "sfx_bolt", 0.72);
      const sprite = this.anodeSprites.get(node.id);
      if (sprite) {
        sprite.setFrame(type === "zn" ? 0 : 1).setVisible(true).setAlpha(1);
      }
      const optimal = node.severity === "moderate" && type === "zn" || node.severity === "severe" && type === "mg";
      const sufficient = type === "mg" || node.severity === "moderate";
      if (sufficient) {
        node.corrosion = Math.max(0, node.corrosion - (optimal ? 28 : 20));
        node.cascadeTimer = 1.6;
        this.nodesRepaired++;
        const pts = optimal ? type === "mg" ? 200 : 160 : 110;
        const cred = optimal ? 85 : 55;
        this.score += pts;
        this.credits += cred;
        audioManager.playSfx(this, "sfx_cascade", 0.7);
        this.spawnElectronCascade(node);
        this.spawnFloatingText(
          node.x,
          node.y - 46,
          optimal ? `CATHODIC FLOW! +${pts}` : `${type.toUpperCase()} BOLTED +${pts}`,
          "#38bdf8"
        );
      } else {
        node.corrosion = Math.max(0, node.corrosion - 8);
        this.score += 35;
        this.credits += 20;
        this.spawnFloatingText(node.x, node.y - 46, "LOW \u0394E! NEED Mg FOR Fe\xB3\u207A", "#fb923c");
      }
    }
    tryApplySealant() {
      if (this.screenState !== "playing" || this.stunTimer > 0) return;
      audioManager.unlockAndStartBgm(this);
      if (this.sealantCooldown > 0) {
        this.spawnFloatingText(this.playerX, this.playerY - 82, `SEALANT ${this.sealantCooldown.toFixed(1)}s`, "#fbbf24");
        return;
      }
      const node = this.findNearestNode(NODE_INTERACT_RADIUS + 18);
      if (!node) {
        this.spawnFloatingText(this.playerX, this.playerY - 82, "APPROACH A PIER NODE", "#fbbf24");
        return;
      }
      node.sealantTimer = SEALANT_DURATION;
      node.exposedTimer = 0;
      node.flashTimer = 0.4;
      this.sealantCooldown = SEALANT_COOLDOWN;
      this.score += 50;
      this.credits += 30;
      this.triggerActionPose();
      audioManager.playSfx(this, "sfx_sealant", 0.7);
      this.spawnFloatingText(node.x, node.y - 46, "SEALANT APPLIED (-78% RUST)", "#fde047");
    }
    trySonarSweep() {
      if (this.screenState !== "playing" || this.stunTimer > 0) return;
      audioManager.unlockAndStartBgm(this);
      if (this.sonarCooldown > 0) {
        this.spawnFloatingText(this.playerX, this.playerY - 82, `SONAR ${this.sonarCooldown.toFixed(1)}s`, "#7dd3fc");
        return;
      }
      this.sonarCooldown = SONAR_COOLDOWN;
      this.sonarRevealTimer = SONAR_REVEAL_DURATION;
      this.sonarPulses.push({
        x: this.playerX,
        y: this.playerY - 32,
        radius: 24,
        maxRadius: SONAR_MAX_RADIUS,
        alpha: 0.95
      });
      audioManager.playSfx(this, "sfx_sonar", 0.75);
      let revealed = 0;
      for (const n of this.nodes) {
        if (import_phaser3.default.Math.Distance.Between(this.playerX, this.playerY, n.x, n.y) <= SONAR_MAX_RADIUS) {
          if (n.subSurface && !n.revealed) {
            n.revealed = true;
            revealed++;
          }
        }
      }
      if (revealed > 0) {
        this.score += revealed * 60;
        this.credits += revealed * 40;
        this.spawnFloatingText(this.playerX, this.playerY - 86, `SONAR REVEALED ${revealed} HIDDEN SPOTS!`, "#22d3ee");
      } else {
        this.spawnFloatingText(this.playerX, this.playerY - 86, "SONAR SWEEP ACTIVE", "#22d3ee");
      }
    }
    tryUpgradeRadar() {
      if (this.screenState !== "playing") return;
      audioManager.unlockAndStartBgm(this);
      if (this.radarLevel >= 3) {
        this.spawnFloatingText(this.playerX, this.playerY - 86, "RADAR MAX LEVEL", "#38bdf8");
        return;
      }
      const cost = RADAR_UPGRADE_COSTS[this.radarLevel];
      if (this.credits < cost) {
        this.spawnFloatingText(this.playerX, this.playerY - 86, `NEED \u26A1${cost} CREDITS`, "#fbbf24");
        return;
      }
      this.credits -= cost;
      this.radarLevel++;
      audioManager.playSfx(this, "sfx_upgrade", 0.75);
      this.showBanner(`SCANNER RADAR UPGRADED TO LV ${this.radarLevel}! RANGE ${RADAR_RANGES[this.radarLevel - 1]}m`, 2.6);
    }
    triggerActionPose() {
      this.actionLockTimer = 0.42;
      this.playEngineerAnim("engineer_action", true);
    }
    spawnElectronCascade(node) {
      const targets = [
        { x: node.x - 110, y: node.y },
        { x: node.x + 110, y: node.y },
        { x: node.x, y: node.tier === "upper" ? LOWER_NODE_Y : UPPER_NODE_Y },
        { x: node.x - 65, y: DECK_Y + 34 },
        { x: node.x + 65, y: DECK_Y + 34 }
      ];
      for (let i = 0; i < 24; i++) {
        const tgt = targets[i % targets.length];
        this.electrons.push({
          x: node.x + (Math.random() - 0.5) * 20,
          y: node.y + (Math.random() - 0.5) * 20,
          tx: tgt.x + (Math.random() - 0.5) * 24,
          ty: tgt.y + (Math.random() - 0.5) * 24,
          t: 0,
          speed: 1.4 + Math.random() * 1.4,
          color: i % 3 === 0 ? 14742270 : 3718648
        });
      }
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color,
        stroke: "#040d14",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.worldContainer.add(txt);
      this.floatingTexts.push({ obj: txt, vy: -34, life: 1.35 });
    }
    showBanner(msg, duration = 2.8) {
      this.hud.bannerText.setText(msg);
      this.hud.bannerBg.setVisible(true);
      this.hud.bannerText.setVisible(true);
      this.bannerTimer = duration;
    }
    spawnRogueBarge() {
      const targetPier = import_phaser3.default.Math.Between(0, PIER_X.length - 1);
      const dir = targetPier < 2 ? 1 : targetPier > 2 ? -1 : Math.random() < 0.5 ? 1 : -1;
      const startX = dir === 1 ? -180 : WORLD_WIDTH + 180;
      const sprite = this.add.image(startX, WATER_Y - 12, "barge").setDisplaySize(230, 115).setFlipX(dir === -1);
      this.worldContainer.add(sprite);
      this.barges.push({
        id: this.nextBargeId++,
        targetPierIndex: targetPier,
        direction: dir,
        x: startX,
        y: WATER_Y - 12,
        speed: 165 + this.waveIndex * 18,
        warningTimer: 2,
        impacted: false,
        retreatTimer: 0,
        sprite
      });
      this.showBanner(`\u26A0 ROGUE BARGE INBOUND \u2192 PIER 0${targetPier + 1}! DODGE LOWER FOOTING!`, 3.2);
    }
    handleBargeImpact(barge) {
      barge.impacted = true;
      barge.retreatTimer = 2.4;
      this.cameras.main.shake(380, 0.012);
      audioManager.playSfx(this, "sfx_barge_crash", 0.85);
      const pierX = PIER_X[barge.targetPierIndex];
      const lowerNode = this.nodes.find((n) => n.pierIndex === barge.targetPierIndex && n.tier === "lower");
      if (lowerNode) {
        const knockedAnode = lowerNode.anode !== "none";
        lowerNode.anode = "none";
        lowerNode.anodeCharge = 0;
        lowerNode.exposedTimer = 16;
        lowerNode.activeCorrosion = true;
        lowerNode.severity = "severe";
        lowerNode.revealed = true;
        lowerNode.corrosion = Math.min(100, lowerNode.corrosion + 24);
        lowerNode.flashTimer = 0.7;
        this.anodeSprites.get(lowerNode.id)?.setVisible(false);
        this.spawnFloatingText(
          pierX,
          LOWER_NODE_Y - 48,
          knockedAnode ? "BARGE HIT! ANODE KNOCKED OFF!" : "BARGE IMPACT! EXPOSED STEEL!",
          "#f87171"
        );
      }
      this.integrity = Math.max(0, this.integrity - 7);
      if (Math.abs(this.playerX - pierX) < 75 && this.playerY > LOWER_NODE_Y - 55) {
        this.stunTimer = 1.25;
        this.playerY = Math.max(DECK_Y, this.playerY - 70);
        this.playEngineerAnim("engineer_hurt", true);
        this.spawnFloatingText(this.playerX, this.playerY - 82, "KNOCKED BACK!", "#fb7185");
      }
    }
    readGamepadAxes() {
      const res = { dx: 0, dy: 0 };
      try {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads?.[0];
        if (!pad) return res;
        if (Math.abs(pad.axes[0] ?? 0) > 0.25) res.dx = pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.25) res.dy = pad.axes[1];
        if (pad.buttons[14]?.pressed) res.dx = -1;
        if (pad.buttons[15]?.pressed) res.dx = 1;
        if (pad.buttons[12]?.pressed) res.dy = -1;
        if (pad.buttons[13]?.pressed) res.dy = 1;
      } catch {
      }
      return res;
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      this.skyTile.tilePositionX += dt * (12 + this.waveIndex * 4);
      this.oceanTile.tilePositionX += dt * (46 + this.waveIndex * 10);
      this.oceanTile.y = WATER_Y - 12 + Math.sin(this.elapsed * 2.4) * (4 + this.waveIndex);
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.hud.bannerBg.setVisible(false);
          this.hud.bannerText.setVisible(false);
        }
      }
      if (this.screenState !== "playing") {
        this.renderWorldEffects(dt);
        this.syncWindowHandle();
        return;
      }
      const wave = WAVES[this.waveIndex];
      this.sonarCooldown = Math.max(0, this.sonarCooldown - dt);
      this.sonarRevealTimer = Math.max(0, this.sonarRevealTimer - dt);
      this.sealantCooldown = Math.max(0, this.sealantCooldown - dt);
      this.actionLockTimer = Math.max(0, this.actionLockTimer - dt);
      this.stunTimer = Math.max(0, this.stunTimer - dt);
      const fogWaveMod = Math.sin(this.elapsed * 0.22) * 0.14;
      const desiredFog = import_phaser3.default.Math.Clamp(wave.fogTarget + fogWaveMod, 0.04, 0.78);
      this.fogDensity = import_phaser3.default.Math.Linear(this.fogDensity, desiredFog, dt * 0.7);
      if (this.waveIndex >= 3 && Math.random() < dt * 0.12) {
        this.lightningAlpha = 0.45;
      }
      this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 1.8);
      this.updatePlayer(dt);
      this.waveTimeLeft -= dt;
      if (this.waveTimeLeft <= 0) {
        if (this.waveIndex < WAVES.length - 1) {
          this.waveIndex++;
          this.bestWave = Math.max(this.bestWave, this.waveIndex + 1);
          const nextWave = WAVES[this.waveIndex];
          this.waveTimeLeft = nextWave.duration;
          this.score += 300;
          this.credits += 150;
          this.integrity = Math.min(100, this.integrity + 12);
          audioManager.playSfx(this, "sfx_upgrade", 0.7);
          this.showBanner(`WAVE ${nextWave.wave}: ${nextWave.name}! +150\u26A1`, 3.4);
          saveRecords(this.buildRecord());
        } else {
          this.finishRun("victory");
          return;
        }
      }
      this.corrosionSpawnTimer -= dt;
      if (this.corrosionSpawnTimer <= 0) {
        this.corrosionSpawnTimer = wave.corrosionInterval;
        const candidates = this.nodes.filter((n) => !n.activeCorrosion && n.anode === "none");
        if (candidates.length > 0) {
          const pick = candidates[import_phaser3.default.Math.Between(0, candidates.length - 1)];
          const severity = Math.random() < wave.severeChance ? "severe" : "moderate";
          const subSurface = Math.random() < wave.subSurfaceChance;
          this.igniteNode(pick, severity, subSurface, 10);
        }
      }
      if (wave.bargeInterval < 100) {
        this.bargeSpawnTimer -= dt;
        if (this.bargeSpawnTimer <= 0) {
          this.bargeSpawnTimer = wave.bargeInterval;
          this.spawnRogueBarge();
        }
      }
      for (let i = this.barges.length - 1; i >= 0; i--) {
        const b = this.barges[i];
        if (!b.impacted) {
          const targetX = PIER_X[b.targetPierIndex] - b.direction * 115;
          b.x += b.direction * b.speed * dt;
          if (b.direction === 1 && b.x >= targetX || b.direction === -1 && b.x <= targetX) {
            this.handleBargeImpact(b);
          }
        } else {
          b.retreatTimer -= dt;
          b.x -= b.direction * 75 * dt;
          if (b.sprite) b.sprite.setAlpha(Math.max(0, b.retreatTimer / 2.4));
          if (b.retreatTimer <= 0) {
            b.sprite?.destroy();
            this.barges.splice(i, 1);
            continue;
          }
        }
        if (b.sprite) {
          b.sprite.setPosition(b.x, b.y + Math.sin(this.elapsed * 3.5 + b.id) * 4);
        }
      }
      const radarRange = RADAR_RANGES[this.radarLevel - 1];
      let criticalCount = 0;
      let integrityDrain = 0;
      for (const n of this.nodes) {
        n.cascadeTimer = Math.max(0, n.cascadeTimer - dt);
        n.flashTimer = Math.max(0, n.flashTimer - dt);
        n.sealantTimer = Math.max(0, n.sealantTimer - dt);
        n.exposedTimer = Math.max(0, n.exposedTimer - dt);
        if (n.subSurface && !n.revealed) {
          const dist = import_phaser3.default.Math.Distance.Between(this.playerX, this.playerY - 26, n.x, n.y);
          if (dist <= radarRange) {
            n.revealed = true;
            this.spawnFloatingText(n.x, n.y - 44, "RADAR DETECTED SUB-SURFACE RUST!", "#c084fc");
          }
        }
        if (n.anode !== "none") {
          const dur = n.anode === "zn" ? ZINC_DURATION : MAGNESIUM_DURATION;
          const loadMult = n.activeCorrosion ? 1 : 0.35;
          n.anodeCharge = Math.max(0, n.anodeCharge - 100 / dur * loadMult * dt);
          const anodeSprite = this.anodeSprites.get(n.id);
          if (anodeSprite) {
            anodeSprite.setVisible(true);
            const scaleRatio = 0.6 + 0.4 * (n.anodeCharge / 100);
            anodeSprite.setDisplaySize(44 * scaleRatio, 44 * scaleRatio);
            anodeSprite.setAlpha(n.anodeCharge < 20 ? 0.55 + Math.sin(this.elapsed * 14) * 0.35 : 1);
          }
          if (n.anodeCharge <= 0) {
            n.anode = "none";
            anodeSprite?.setVisible(false);
            this.spawnFloatingText(n.x, n.y - 42, "ANODE DEPLETED!", "#fb923c");
          }
        }
        if (n.activeCorrosion) {
          const hasFullProtection = n.anode === "mg" || n.anode === "zn" && n.severity === "moderate";
          const hasPartialProtection = n.anode === "zn" && n.severity === "severe";
          if (hasFullProtection) {
            n.corrosion = Math.max(0, n.corrosion - 6.5 * dt);
            if (n.corrosion <= 0) {
              n.activeCorrosion = false;
              n.subSurface = false;
            }
          } else {
            let rate = wave.corrosionRate * (n.severity === "severe" ? 1.32 : 0.9);
            if (hasPartialProtection) rate *= 0.55;
            if (n.exposedTimer > 0) rate *= 1.75;
            if (n.sealantTimer > 0) rate *= SEALANT_SLOW_FACTOR;
            n.corrosion = Math.min(100, n.corrosion + rate * dt);
          }
        }
        if (n.corrosion >= ALARM_THRESHOLD) criticalCount++;
        if (n.corrosion >= 90) integrityDrain += dt * (n.corrosion >= 100 ? 3.2 : 1.1);
      }
      if (criticalCount > 0) audioManager.playAlarm(this);
      if (integrityDrain > 0) this.integrity = Math.max(0, this.integrity - integrityDrain);
      if (this.integrity <= 0) {
        this.finishRun("gameover");
        return;
      }
      this.score += dt * (3 + this.waveIndex);
      this.renderWorldEffects(dt);
      this.updateHud(criticalCount);
      this.syncWindowHandle();
    }
    updatePlayer(dt) {
      const gp = this.readGamepadAxes();
      let dx = gp.dx;
      let dy = gp.dy;
      if (this.cursors?.left.isDown || this.keys?.a?.isDown) dx = -1;
      else if (this.cursors?.right.isDown || this.keys?.d?.isDown) dx = 1;
      if (this.cursors?.up.isDown || this.keys?.w?.isDown) dy = -1;
      else if (this.cursors?.down.isDown || this.keys?.s?.isDown) dy = 1;
      if (this.stunTimer > 0) {
        dx = 0;
        dy = 0;
      }
      let closestPierIdx = 0;
      let closestPierDist = Infinity;
      for (let i = 0; i < PIER_X.length; i++) {
        const d = Math.abs(this.playerX - PIER_X[i]);
        if (d < closestPierDist) {
          closestPierDist = d;
          closestPierIdx = i;
        }
      }
      if (!this.rappelling) {
        this.playerX = import_phaser3.default.Math.Clamp(
          this.playerX + dx * PLAYER_RUN_SPEED * dt,
          110,
          WORLD_WIDTH - 110
        );
        this.playerY = DECK_Y;
        if (dx !== 0) {
          this.playerFacing = dx > 0 ? 1 : -1;
        }
        if (dy > 0.2 && closestPierDist <= PIER_SNAP_RADIUS) {
          this.rappelling = true;
          this.rappelPierIndex = closestPierIdx;
          this.playerX = PIER_X[closestPierIdx];
        }
      } else {
        const pierX = PIER_X[this.rappelPierIndex];
        this.playerX = import_phaser3.default.Math.Linear(this.playerX, pierX, Math.min(1, dt * 16));
        this.playerY = import_phaser3.default.Math.Clamp(
          this.playerY + dy * PLAYER_RAPPEL_SPEED * dt,
          DECK_Y,
          LOWER_NODE_Y + 26
        );
        if (this.playerY <= DECK_Y + 3 && (dy < 0 || Math.abs(dx) > 0.25)) {
          this.playerY = DECK_Y;
          this.rappelling = false;
        }
      }
      this.player.setPosition(this.playerX, this.playerY);
      this.player.setFlipX(this.playerFacing === -1);
      if (this.stunTimer > 0) {
        this.playEngineerAnim("engineer_hurt");
      } else if (this.actionLockTimer <= 0) {
        if (this.rappelling) {
          this.playEngineerAnim("engineer_climb");
          if (this.hasVideoAnims && this.player.anims) {
            this.player.anims.timeScale = Math.abs(dy) > 0.15 ? 1.15 : 0.12;
          }
        } else if (Math.abs(dx) > 0.15) {
          this.playEngineerAnim("engineer_run");
        } else {
          this.playEngineerAnim("engineer_idle");
        }
      }
      const near = this.findNearestNode(NODE_INTERACT_RADIUS + 20);
      if (near && (near.scanned || near.revealed)) {
        this.activeNodeId = near.id;
      }
    }
    renderWorldEffects(dt) {
      this.worldGfx.clear();
      this.ropeGfx.clear();
      this.fxGfx.clear();
      this.fogGfx.clear();
      const radarRange = RADAR_RANGES[this.radarLevel - 1];
      this.worldGfx.lineStyle(1.5, 3718648, 0.24);
      this.worldGfx.strokeCircle(this.playerX, this.playerY - 28, radarRange);
      if (this.rappelling) {
        const anchorX = PIER_X[this.rappelPierIndex];
        this.ropeGfx.lineStyle(3, 13358561, 0.9);
        this.ropeGfx.lineBetween(anchorX, DECK_Y + 4, this.playerX, this.playerY - 46);
        this.ropeGfx.fillStyle(16498468, 1);
        this.ropeGfx.fillCircle(anchorX, DECK_Y + 4, 5);
      }
      const sonarActive = this.sonarRevealTimer > 0;
      for (const n of this.nodes) {
        const lbl = this.nodeLabels.get(n.id);
        const isSelected = n.id === this.activeNodeId;
        if (sonarActive) {
          this.worldGfx.lineStyle(2, 2282478, 0.45);
          this.worldGfx.strokeRect(n.x - 42, n.y - 28, 84, 56);
        }
        if (n.subSurface && !n.revealed) {
          const pulse = 0.2 + 0.15 * Math.sin(this.elapsed * 5 + n.id);
          this.worldGfx.lineStyle(2, 12616956, pulse);
          this.worldGfx.strokeCircle(n.x, n.y, 20);
          lbl?.setVisible(false);
          continue;
        }
        if (n.corrosion > 1) {
          const pct = n.corrosion / 100;
          const rustRadius = 16 + pct * 28;
          const rustColor = n.severity === "severe" ? 15357964 : 14251782;
          this.worldGfx.fillStyle(rustColor, 0.22 + pct * 0.45);
          this.worldGfx.fillCircle(n.x, n.y, rustRadius);
          if (n.corrosion >= ALARM_THRESHOLD) {
            const alarmAlpha = 0.45 + 0.45 * Math.sin(this.elapsed * 12);
            this.worldGfx.lineStyle(3, 15680580, alarmAlpha);
            this.worldGfx.strokeCircle(n.x, n.y, rustRadius + 8);
          }
        }
        if (n.sealantTimer > 0) {
          this.worldGfx.lineStyle(2.5, 16638023, 0.78);
          this.worldGfx.strokeRoundedRect(n.x - 32, n.y - 24, 64, 48, 8);
        }
        if (n.exposedTimer > 0 && n.sealantTimer <= 0) {
          this.worldGfx.lineStyle(2, 16478597, 0.75);
          this.worldGfx.strokeCircle(n.x, n.y, 26);
        }
        if (n.anode !== "none") {
          const glowA = n.cascadeTimer > 0 ? 0.85 : 0.35 + 0.15 * Math.sin(this.elapsed * 6 + n.id);
          this.worldGfx.lineStyle(2.5, 3718648, glowA);
          this.worldGfx.strokeCircle(n.x, n.y, 24);
        }
        if (isSelected) {
          this.worldGfx.lineStyle(2, 14742270, 0.85);
          this.worldGfx.strokeCircle(n.x, n.y, 34);
        }
        if (lbl) {
          if (n.activeCorrosion || n.anode !== "none" || n.exposedTimer > 0) {
            let tag = "";
            if (n.anode !== "none") {
              tag = `${n.anode.toUpperCase()} ${Math.round(n.anodeCharge)}%`;
              lbl.setColor("#7dd3fc");
            } else if (n.scanned) {
              tag = n.severity === "severe" ? `Fe\xB3\u207A ${Math.round(n.corrosion)}% [Mg]` : `Fe\xB2\u207A ${Math.round(n.corrosion)}% [Zn]`;
              lbl.setColor(n.corrosion >= ALARM_THRESHOLD ? "#fca5a5" : "#fdba74");
            } else {
              tag = `RUST ${Math.round(n.corrosion)}% [SCAN]`;
              lbl.setColor(n.corrosion >= ALARM_THRESHOLD ? "#fca5a5" : "#fde68a");
            }
            lbl.setText(tag).setVisible(true);
          } else {
            lbl.setVisible(false);
          }
        }
      }
      for (let i = this.sonarPulses.length - 1; i >= 0; i--) {
        const p = this.sonarPulses[i];
        p.radius += dt * 620;
        p.alpha = Math.max(0, 1 - p.radius / p.maxRadius);
        this.fxGfx.lineStyle(4, 2282478, p.alpha);
        this.fxGfx.strokeCircle(p.x, p.y, p.radius);
        this.fxGfx.lineStyle(1.5, 14742270, p.alpha * 0.65);
        this.fxGfx.strokeCircle(p.x, p.y, Math.max(8, p.radius - 18));
        if (p.radius >= p.maxRadius) this.sonarPulses.splice(i, 1);
      }
      for (let i = this.electrons.length - 1; i >= 0; i--) {
        const e = this.electrons[i];
        e.t += dt * e.speed;
        if (e.t >= 1) {
          this.electrons.splice(i, 1);
          continue;
        }
        const cx = import_phaser3.default.Math.Linear(e.x, e.tx, e.t);
        const cy = import_phaser3.default.Math.Linear(e.y, e.ty, e.t);
        const px = import_phaser3.default.Math.Linear(e.x, e.tx, Math.max(0, e.t - 0.14));
        const py = import_phaser3.default.Math.Linear(e.y, e.ty, Math.max(0, e.t - 0.14));
        const jitter = Math.sin(e.t * 28 + i) * 5;
        this.fxGfx.lineStyle(2.5, e.color, 1 - e.t * 0.7);
        this.fxGfx.lineBetween(px, py + jitter * 0.4, cx, cy + jitter);
        this.fxGfx.fillStyle(14742270, 1 - e.t * 0.5);
        this.fxGfx.fillCircle(cx, cy + jitter, 3);
      }
      const rainCount = Math.round(18 + WAVES[this.waveIndex].rainIntensity * 46);
      this.fxGfx.lineStyle(1.2, 12248829, 0.22);
      for (let i = 0; i < rainCount; i++) {
        const rx = (i * 61 + this.elapsed * 290) % WORLD_WIDTH;
        const ry = (i * 89 + this.elapsed * 590) % WORLD_HEIGHT;
        this.fxGfx.lineBetween(rx, ry, rx - 9, ry + 24);
      }
      const effectiveFog = sonarActive ? this.fogDensity * 0.28 : this.fogDensity;
      if (effectiveFog > 0.05) {
        this.fogGfx.fillStyle(9746632, effectiveFog * 0.62);
        this.fogGfx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        this.fogGfx.fillStyle(3718648, 0.05);
        this.fogGfx.fillCircle(this.playerX, this.playerY - 26, radarRange * 0.85);
      }
      if (this.lightningAlpha > 0.01) {
        this.fogGfx.fillStyle(14742270, this.lightningAlpha);
        this.fogGfx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.obj.y += ft.vy * dt;
        ft.obj.setAlpha(Math.min(1, ft.life * 1.4));
        if (ft.life <= 0) {
          ft.obj.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
    createHud() {
      const container = this.add.container(0, 0).setDepth(60);
      const integrityBarBg = this.add.rectangle(0, 0, 168, 12, 991021, 0.92).setStrokeStyle(1.5, 3718648, 0.7);
      const integrityBarFill = this.add.rectangle(0, 0, 164, 8, 2278750, 1).setOrigin(0, 0.5);
      const integrityText = this.add.text(0, 0, "BRIDGE 100%", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#f1f5f9",
        stroke: "#040d14",
        strokeThickness: 3
      });
      const waveText = this.add.text(0, 0, "WAVE 1/5 \u2022 COASTAL MIST \u2022 0:36", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#e0f2fe",
        backgroundColor: "#07131ed8",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 0);
      const scoreText = this.add.text(0, 0, "SCORE 0 \u2022 \u26A10", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#fde047",
        backgroundColor: "#07131ed8",
        padding: { x: 8, y: 4 }
      }).setOrigin(1, 0);
      const radarGfx = this.add.graphics();
      const bannerBg = this.add.rectangle(0, 0, 440, 28, 463646, 0.9).setStrokeStyle(1.5, 16096779, 0.9).setVisible(false);
      const bannerText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#fef08a"
      }).setOrigin(0.5).setVisible(false);
      const readoutBg = this.add.rectangle(0, 0, 268, 70, 398110, 0.88).setStrokeStyle(1.5, 3718648, 0.75);
      const readoutTitle = this.add.text(0, 0, "REDOX SCANNER READY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#38bdf8"
      }).setOrigin(1, 0);
      const readoutEq = this.add.text(0, 0, "Approach pier & press [E] Scan", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#f1f5f9"
      }).setOrigin(1, 0);
      const readoutAdvice = this.add.text(0, 0, "Zn: Fe\xB2\u207A  |  Mg: Fe\xB3\u207A", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#94a3b8"
      }).setOrigin(1, 0);
      const muteBtn = this.add.rectangle(0, 0, 38, 28, 728106, 0.92).setStrokeStyle(1.5, 3718648, 0.65).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const muteLabel = this.add.text(0, 0, audioManager.isMuted() ? "MUTE" : "SFX", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#bae6fd"
      }).setOrigin(0.5);
      muteBtn.on("pointerdown", (ptr) => {
        ptr.event?.stopPropagation?.();
        const m = audioManager.toggleMute(this);
        muteLabel.setText(m ? "MUTE" : "SFX");
        saveRecords(this.buildRecord());
      });
      container.add([
        integrityBarBg,
        integrityBarFill,
        integrityText,
        waveText,
        scoreText,
        radarGfx,
        bannerBg,
        bannerText,
        readoutBg,
        readoutTitle,
        readoutEq,
        readoutAdvice,
        muteBtn,
        muteLabel
      ]);
      const defs = [
        { key: "scan", title: "SCAN", sub: "[E]", color: 165063, fn: () => this.tryScan() },
        { key: "zn", title: "Zn ANODE", sub: "[1] Fe\xB2\u207A", color: 1013358, fn: () => this.tryBoltAnode("zn") },
        { key: "mg", title: "Mg ANODE", sub: "[2] Fe\xB3\u207A", color: 223649, fn: () => this.tryBoltAnode("mg") },
        { key: "seal", title: "SEALANT", sub: "[3] Slow", color: 10576391, fn: () => this.tryApplySealant() },
        { key: "sonar", title: "SONAR", sub: "[Q] Fog", color: 1400437, fn: () => this.trySonarSweep() },
        { key: "radar", title: "RADAR+", sub: "[U] \u26A1220", color: 4988309, fn: () => this.tryUpgradeRadar() }
      ];
      const actionButtons = defs.map((d) => {
        const bg = this.add.rectangle(0, 0, 88, 46, d.color, 0.9).setStrokeStyle(1.5, 12248829, 0.75).setScrollFactor(0).setInteractive({ useHandCursor: true });
        const label = this.add.text(0, 0, d.title, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: "#f8fafc"
        }).setOrigin(0.5);
        const sub = this.add.text(0, 0, d.sub, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          color: "#e0f2fe"
        }).setOrigin(0.5);
        bg.on("pointerdown", (ptr) => {
          ptr.event?.stopPropagation?.();
          d.fn();
        });
        container.add([bg, label, sub]);
        return { key: d.key, bg, label, sub };
      });
      container.setScrollFactor(0, 0, true);
      muteBtn.setScrollFactor(0);
      for (const b of actionButtons) b.bg.setScrollFactor(0);
      return {
        container,
        integrityBarBg,
        integrityBarFill,
        integrityText,
        waveText,
        scoreText,
        radarGfx,
        bannerBg,
        bannerText,
        readoutBg,
        readoutTitle,
        readoutEq,
        readoutAdvice,
        muteBtn,
        muteLabel,
        actionButtons
      };
    }
    layoutAll(width, height) {
      const cam = this.cameras.main;
      const zoom = import_phaser3.default.Math.Clamp(height / WORLD_HEIGHT, 0.62, 1.25);
      cam.setZoom(zoom);
      if (this.uiCam) {
        this.uiCam.setSize(width, height);
      }
      const compact = height < 460 || width < 860;
      const padX = compact ? 16 : 20;
      const padY = compact ? 12 : 16;
      const leftX = compact ? 58 : padX;
      this.hud.integrityText.setPosition(leftX, padY);
      this.hud.integrityBarBg.setPosition(leftX + 84, padY + 28);
      this.hud.integrityBarFill.setPosition(leftX + 2, padY + 28);
      this.hud.waveText.setPosition(width / 2, padY);
      this.hud.muteBtn.setPosition(width - padX - 19, padY + 14);
      this.hud.muteLabel.setPosition(width - padX - 19, padY + 14);
      this.hud.scoreText.setPosition(width - padX - 44, padY);
      const roY = padY + 34;
      this.hud.readoutBg.setPosition(width - padX - 134, roY + 35);
      this.hud.readoutTitle.setPosition(width - padX - 10, roY + 7);
      this.hud.readoutEq.setPosition(width - padX - 10, roY + 26);
      this.hud.readoutAdvice.setPosition(width - padX - 10, roY + 46);
      const bannerY = padY + (compact ? 68 : 74);
      this.hud.bannerBg.setPosition(width / 2, bannerY);
      this.hud.bannerText.setPosition(width / 2, bannerY);
      const btnCount = this.hud.actionButtons.length;
      const btnW = compact ? Math.min(76, Math.floor((width - 210) / btnCount)) : 96;
      const btnH = compact ? 44 : 48;
      const gap = compact ? 6 : 10;
      const totalW = btnCount * btnW + (btnCount - 1) * gap;
      const startX = width / 2 - totalW / 2 + btnW / 2;
      const dockY = height - padY - btnH / 2;
      this.hud.actionButtons.forEach((b, idx) => {
        const bx = startX + idx * (btnW + gap);
        b.bg.setPosition(bx, dockY).setSize(btnW, btnH);
        b.label.setPosition(bx, dockY - 8).setFontSize(compact ? "11px" : "12px");
        b.sub.setPosition(bx, dockY + 9).setFontSize(compact ? "9px" : "10px");
      });
      if (this.hud.endContainer) {
        this.rebuildEndOverlay();
      }
    }
    updateHud(criticalCount) {
      const w = this.scale.width;
      const compact = this.scale.height < 460 || w < 860;
      const wave = WAVES[this.waveIndex];
      const secs = Math.max(0, Math.ceil(this.waveTimeLeft));
      const mm = Math.floor(secs / 60);
      const ss = String(secs % 60).padStart(2, "0");
      this.hud.integrityText.setText(`BRIDGE ${Math.round(this.integrity)}%`);
      const fillW = Math.max(2, Math.round(164 * (this.integrity / 100)));
      this.hud.integrityBarFill.width = fillW;
      this.hud.integrityBarFill.setFillStyle(
        this.integrity > 55 ? 2278750 : this.integrity > 28 ? 16096779 : 15680580
      );
      this.hud.waveText.setText(`WAVE ${wave.wave}/${WAVES.length} \u2022 ${wave.name} \u2022 ${mm}:${ss}`);
      this.hud.scoreText.setText(`SCORE ${Math.round(this.score)} \u2022 \u26A1${Math.round(this.credits)}`);
      const rg = this.hud.radarGfx;
      rg.clear();
      const stripW = 190;
      const stripH = 22;
      const sx = w / 2 - stripW / 2;
      const sy = (compact ? 12 : 16) + 30;
      rg.fillStyle(398110, 0.88);
      rg.fillRoundedRect(sx, sy, stripW, stripH, 5);
      rg.lineStyle(1, 3718648, 0.55);
      rg.strokeRoundedRect(sx, sy, stripW, stripH, 5);
      for (let p = 0; p < PIER_X.length; p++) {
        const px = sx + 22 + p * 36;
        const pNodes = this.nodes.filter((n) => n.pierIndex === p);
        pNodes.forEach((n, idx) => {
          const py = sy + (idx === 0 ? 7 : 15);
          let col = 4674921;
          if (n.subSurface && !n.revealed) col = 11032055;
          else if (n.corrosion >= ALARM_THRESHOLD) col = 15680580;
          else if (n.activeCorrosion && n.anode === "none") col = 16096779;
          else if (n.anode !== "none") col = 3718648;
          rg.fillStyle(col, 1);
          rg.fillCircle(px, py, 3.2);
        });
      }
      const engNorm = import_phaser3.default.Math.Clamp((this.playerX - 200) / (WORLD_WIDTH - 400), 0, 1);
      rg.fillStyle(16707722, 1);
      rg.fillTriangle(
        sx + 18 + engNorm * (stripW - 36),
        sy + 2,
        sx + 14 + engNorm * (stripW - 36),
        sy - 4,
        sx + 22 + engNorm * (stripW - 36),
        sy - 4
      );
      const node = this.nodes.find((n) => n.id === this.activeNodeId) ?? this.findNearestNode(220);
      if (node) {
        const tierLabel = node.tier === "upper" ? "UPPER GIRDER" : "SPLASH FOOTING";
        const info = REDOX_INFO[node.severity];
        if (node.anode !== "none") {
          const aEq = node.anode === "zn" ? "Zn \u2192 Zn\xB2\u207A + 2e\u207B (Protected)" : "Mg \u2192 Mg\xB2\u207A + 2e\u207B (High \u0394E)";
          this.hud.readoutTitle.setText(`PIER 0${node.pierIndex + 1} ${tierLabel} \u2022 SAFE`).setColor("#38bdf8");
          this.hud.readoutEq.setText(aEq).setColor("#bae6fd");
          this.hud.readoutAdvice.setText(`Anode: ${Math.round(node.anodeCharge)}% | Rust: ${Math.round(node.corrosion)}%`);
        } else if (node.activeCorrosion && node.scanned) {
          this.hud.readoutTitle.setText(`PIER 0${node.pierIndex + 1} \u2022 ${info.oxChange}`).setColor(node.severity === "severe" ? "#f87171" : "#fbbf24");
          this.hud.readoutEq.setText(info.equation).setColor("#f8fafc");
          this.hud.readoutAdvice.setText(
            node.severity === "severe" ? "BOLT [2] MAGNESIUM (Mg -2.37V)" : "BOLT [1] ZINC (Zn -0.76V)"
          );
        } else if (node.activeCorrosion) {
          this.hud.readoutTitle.setText(`PIER 0${node.pierIndex + 1} ${tierLabel} \u2022 RUSTING`).setColor("#fbbf24");
          this.hud.readoutEq.setText(`Corrosion: ${Math.round(node.corrosion)}%`).setColor("#fde68a");
          this.hud.readoutAdvice.setText("Press [E] SCAN to inspect oxidation");
        } else {
          this.hud.readoutTitle.setText(`PIER 0${node.pierIndex + 1} ${tierLabel} \u2022 NOMINAL`).setColor("#4ade80");
          this.hud.readoutEq.setText("Fe(0) Passive Steel Barrier").setColor("#cbd5e1");
          this.hud.readoutAdvice.setText(
            criticalCount > 0 ? `\u26A0 ${criticalCount} CRITICAL ALARM(S)!` : "Monitor piers & incoming barges"
          );
        }
      }
      for (const b of this.hud.actionButtons) {
        if (b.key === "sonar") {
          b.sub.setText(this.sonarCooldown > 0 ? `${this.sonarCooldown.toFixed(0)}s` : "[Q] READY");
          b.bg.setAlpha(this.sonarCooldown > 0 ? 0.45 : 0.9);
        } else if (b.key === "seal") {
          b.sub.setText(this.sealantCooldown > 0 ? `${this.sealantCooldown.toFixed(0)}s` : "[3] READY");
          b.bg.setAlpha(this.sealantCooldown > 0 ? 0.45 : 0.9);
        } else if (b.key === "radar") {
          if (this.radarLevel >= 3) {
            b.label.setText("RADAR MAX");
            b.sub.setText("LV 3");
            b.bg.setAlpha(0.5);
          } else {
            const cost = RADAR_UPGRADE_COSTS[this.radarLevel];
            b.label.setText(`RADAR LV${this.radarLevel + 1}`);
            b.sub.setText(`[U] \u26A1${cost}`);
            b.bg.setAlpha(this.credits >= cost ? 0.95 : 0.48);
          }
        }
      }
    }
    finishRun(outcome) {
      this.screenState = outcome;
      setTouchGamepad(false);
      const rec = this.buildRecord();
      this.highScore = rec.highScore;
      this.bestWave = rec.bestWave;
      this.registry.set("records", rec);
      saveRecords(rec);
      if (outcome === "victory") audioManager.playSfx(this, "sfx_upgrade", 0.85);
      else audioManager.playSfx(this, "sfx_barge_crash", 0.85);
      this.rebuildEndOverlay();
      this.syncWindowHandle();
    }
    rebuildEndOverlay() {
      this.hud.endContainer?.destroy(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460;
      const cx = w / 2;
      const cy = h / 2;
      const pw = Math.min(w - 36, 520);
      const ph = compact ? 270 : 320;
      const win = this.screenState === "victory";
      const ec = this.add.container(0, 0).setDepth(80);
      const backdrop = this.add.rectangle(cx, cy, w, h, 264978, 0.72);
      const box = this.add.rectangle(cx, cy, pw, ph, 463904, 0.96).setStrokeStyle(2.5, win ? 3718648 : 15680580, 0.9);
      const heading = this.add.text(cx, cy - ph / 2 + 44, win ? "BRIDGE SECURED!" : "BRIDGE INTEGRITY FAILED", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "28px" : "36px",
        color: win ? "#38bdf8" : "#f87171"
      }).setOrigin(0.5);
      const summary = this.add.text(
        cx,
        cy - 10,
        `FINAL SCORE: ${Math.round(this.score)}   \u2022   BEST: ${this.highScore}
WAVES SURVIVED: ${win ? WAVES.length : this.waveIndex}/${WAVES.length}   \u2022   ANODES BOLTED: ${this.nodesRepaired}
FINAL INTEGRITY: ${Math.round(this.integrity)}%`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "14px",
          color: "#e2e8f0",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const btnY = cy + ph / 2 - 52;
      const btn = this.add.rectangle(cx, btnY, 230, 48, 959977).setStrokeStyle(2, 14742270, 0.9).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const btnTxt = this.add.text(cx, btnY, "DEPLOY AGAIN", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color: "#04121d"
      }).setOrigin(0.5);
      btn.on("pointerdown", () => this.restartRun());
      ec.add([backdrop, box, heading, summary, btn, btnTxt]);
      ec.setScrollFactor(0, 0, true);
      btn.setScrollFactor(0);
      this.cameras.main.ignore(ec);
      this.hud.endContainer = ec;
    }
    restartRun() {
      audioManager.playSfx(this, "sfx_click", 0.6);
      this.scene.restart();
    }
    syncWindowHandle() {
      const near = this.findNearestNode(NODE_INTERACT_RADIUS + 40);
      const activeAlarms = this.nodes.filter((n) => n.corrosion >= ALARM_THRESHOLD).length;
      window.game = {
        state: {
          screen: this.screenState,
          score: Math.round(this.score),
          credits: Math.round(this.credits),
          highScore: Math.max(this.highScore, Math.round(this.score)),
          wave: this.waveIndex + 1,
          maxWaves: WAVES.length,
          waveTimeLeft: Math.round(this.waveTimeLeft * 10) / 10,
          integrity: Math.round(this.integrity),
          lives: this.integrity > 0 ? 1 : 0,
          radarLevel: this.radarLevel,
          sonarCooldown: Math.round(this.sonarCooldown * 10) / 10,
          fogDensity: Math.round(this.fogDensity * 100) / 100,
          activeAlarms,
          player: {
            x: Math.round(this.playerX),
            y: Math.round(this.playerY),
            rappelling: this.rappelling,
            pierIndex: this.rappelPierIndex,
            stunned: this.stunTimer > 0
          },
          nearestNode: near ? {
            id: near.id,
            corrosion: Math.round(near.corrosion),
            severity: near.severity,
            anode: near.anode,
            scanned: near.scanned,
            subSurface: near.subSurface,
            revealed: near.revealed
          } : null
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(1 / 60);
          }
        },
        pause: () => {
          this.paused = true;
          this.scene.pause();
        },
        resume: () => {
          this.paused = false;
          this.scene.resume();
        }
      };
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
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
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-root",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#0b141c",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, TitleScene, GameScene]
  };
  new import_phaser4.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU1uM2E2Wi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gIGJhY2tncm91bmRDb2xvcjogJyMwYjE0MWMnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgR2FtZVNjZW5lXSxcbn07XG5cbm5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRSZWNvcmRzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5leHBvcnQgY29uc3QgRU5HSU5FRVJfQU5JTVMgPSBbXG4gICdlbmdpbmVlcl9pZGxlJyxcbiAgJ2VuZ2luZWVyX3J1bicsXG4gICdlbmdpbmVlcl9jbGltYicsXG4gICdlbmdpbmVlcl9hY3Rpb24nLFxuICAnZW5naW5lZXJfaHVydCcsXG5dIGFzIGNvbnN0O1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMGIxNDFjJyk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSA0MiwgJ1JFRE9YIFJVU1QgUkVTQ1VFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBjb2xvcjogJyNlNmY0ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyICsgOCwgMjgwLCAxNCwgMHgxNjI4MzYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgzOGJkZjgsIDAuNyk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIDEzNiwgaGVpZ2h0IC8gMiArIDgsIDQsIDgsIDB4MzhiZGY4KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgKyAzNCwgJ0NBTElCUkFUSU5HIEVMRUNUUk9DSEVNSUNBTCBTRU5TT1JTLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCBNYXRoLnJvdW5kKDI3MiAqIHZhbCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdsb2FkZXJyb3InLCAoZmlsZTogUGhhc2VyLkxvYWRlci5GaWxlKSA9PiB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYW4gb3B0aW9uYWwgYW5pbWF0aW9uIHBhY2sgaXMgbm90IHByZXNlbnQgeWV0XG4gICAgICBjb25zb2xlLndhcm4oJ0Fzc2V0IGxvYWQgd2FybmluZzonLCBmaWxlPy5rZXksIGZpbGU/LnVybCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2t5X3N0b3JtJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9za3lfc3Rvcm0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvY2Vhbl93YXZlcycsICdhc3NldHMvYmFja2dyb3VuZHMvb2NlYW5fd2F2ZXMucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzICYgZXF1aXBtZW50XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaWVyX2NvbHVtbicsICdhc3NldHMvc3ByaXRlcy9waWVyX2NvbHVtbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dpcmRlcl9zcGFuJywgJ2Fzc2V0cy9zcHJpdGVzL2dpcmRlcl9zcGFuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFyZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvYmFyZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbmdpbmVlcl9mYWxsYmFjaycsICdhc3NldHMvZW5naW5lZXJfaWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Fub2Rlc19zaGVldCcsICdhc3NldHMvc3ByaXRlcy9hbm9kZXNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG5cbiAgICAvLyBFbmdpbmVlciB2aWRlby1nZW5lcmF0ZWQgYW5pbWF0aW9uIHBhY2tzXG4gICAgZm9yIChjb25zdCBhbmltIG9mIEVOR0lORUVSX0FOSU1TKSB7XG4gICAgICB0aGlzLmxvYWQucGFjayhgJHthbmltfV9wYWNrYCwgYGFzc2V0cy8ke2FuaW19L3BhY2suanNvbmApO1xuICAgIH1cblxuICAgIC8vIEF1ZGlvXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fc3Rvcm0nLCAnYXNzZXRzL2F1ZGlvL2JnbV9zdG9ybS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zY2FuJywgJ2Fzc2V0cy9hdWRpby9zZnhfc2Nhbi53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9ib2x0JywgJ2Fzc2V0cy9hdWRpby9zZnhfYm9sdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jYXNjYWRlJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2FzY2FkZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zZWFsYW50JywgJ2Fzc2V0cy9hdWRpby9zZnhfc2VhbGFudC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zb25hcicsICdhc3NldHMvYXVkaW8vc2Z4X3NvbmFyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2JhcmdlX2NyYXNoJywgJ2Fzc2V0cy9hdWRpby9zZnhfYmFyZ2VfY3Jhc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYWxhcm0nLCAnYXNzZXRzL2F1ZGlvL3NmeF9hbGFybS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF91cGdyYWRlJywgJ2Fzc2V0cy9hdWRpby9zZnhfdXBncmFkZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aXRsZS5kZXN0cm95KCk7XG4gICAgICBiYXJCZy5kZXN0cm95KCk7XG4gICAgICBiYXJGaWxsLmRlc3Ryb3koKTtcbiAgICAgIHN0YXR1c1RleHQuZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcmVjb3JkcyBhc3luY2hyb25vdXNseSBzbyBUaXRsZVNjZW5lIGJvb3RzIGltbWVkaWF0ZWx5XG4gICAgbG9hZFJlY29yZHMoKS50aGVuKChyZWNvcmRzKSA9PiB7XG4gICAgICB0aGlzLnJlZ2lzdHJ5LnNldCgncmVjb3JkcycsIHJlY29yZHMpO1xuICAgICAgYXVkaW9NYW5hZ2VyLnNldE11dGVkKHJlY29yZHMubXV0ZWQsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2F2ZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdyZWRveF9ydXN0X3Jlc2N1ZV9yZWNvcmRzX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUmVjb3JkID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RXYXZlOiAxLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1GYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtRmFsbGJhY2suZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIG1lbUZhbGxiYWNrLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbiBzYW5kYm94ZWQgaWZyYW1lc1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkcygpOiBQcm9taXNlPFNhdmVSZWNvcmQ+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgY29uc3QgcmF3ID0gc3RvcmFnZVxuICAgICAgPyBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICAgIHN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZVJlY29yZD4+KFNBVkVfS0VZLCBudWxsIGFzIGFueSksXG4gICAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICAgIF0pXG4gICAgICA6IChyZWFkTG9jYWxGYWxsYmFjayhTQVZFX0tFWSkgYXMgUGFydGlhbDxTYXZlUmVjb3JkPiB8IG51bGwpO1xuXG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKSA6IDAsXG4gICAgICBiZXN0V2F2ZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0V2F2ZSkgPyBNYXRoLm1heCgxLCBOdW1iZXIocmF3LmJlc3RXYXZlKSkgOiAxLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocmF3Lm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVJlY29yZHMocmVjb3JkOiBTYXZlUmVjb3JkKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNhZmU6IFNhdmVSZWNvcmQgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyZWNvcmQuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGgucm91bmQocmVjb3JkLmhpZ2hTY29yZSkpIDogMCxcbiAgICBiZXN0V2F2ZTogTnVtYmVyLmlzRmluaXRlKHJlY29yZC5iZXN0V2F2ZSkgPyBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHJlY29yZC5iZXN0V2F2ZSkpIDogMSxcbiAgICBtdXRlZDogQm9vbGVhbihyZWNvcmQubXV0ZWQpLFxuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIHNhZmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB3cml0ZUxvY2FsRmFsbGJhY2soU0FWRV9LRVksIHNhZmUpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNBVkVfS0VZLCBzYWZlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRSZWNvcmQ6ICgpID0+IFNhdmVSZWNvcmQpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRSZWNvcmQoKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hHYW1lcGFkKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICBjb25zdCBncCA9IHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkO1xuICBpZiAoIWdwKSByZXR1cm47XG4gIGlmICghYWN0aXZlKSB7XG4gICAgZ3Auc2V0Q29udHJvbHMobnVsbCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGdwLnNldENvbnRyb2xzKHtcbiAgICBkcGFkOiAnd2FzZCcsXG4gICAgYTogeyBsYWJlbDogJ1NjYW4nLCBrZXk6ICdFJyB9LFxuICAgIGI6IHsgbGFiZWw6ICdabicsIGtleTogJzEnIH0sXG4gICAgeDogeyBsYWJlbDogJ01nJywga2V5OiAnMicgfSxcbiAgICB5OiB7IGxhYmVsOiAnU2VhbCcsIGtleTogJzMnIH0sXG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2Z4X3NjYW4nXG4gIHwgJ3NmeF9ib2x0J1xuICB8ICdzZnhfY2FzY2FkZSdcbiAgfCAnc2Z4X3NlYWxhbnQnXG4gIHwgJ3NmeF9zb25hcidcbiAgfCAnc2Z4X2JhcmdlX2NyYXNoJ1xuICB8ICdzZnhfYWxhcm0nXG4gIHwgJ3NmeF91cGdyYWRlJ1xuICB8ICdzZnhfY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ20/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0QWxhcm1NcyA9IDA7XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4sIHNjZW5lPzogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmIChzY2VuZT8uc291bmQpIHtcbiAgICAgIHNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZShzY2VuZTogUGhhc2VyLlNjZW5lKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCwgc2NlbmUpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmIChzY2VuZS5zb3VuZCkge1xuICAgICAgc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgICBpZiAoKHNjZW5lLnNvdW5kIGFzIGFueSkubG9ja2VkKSB7XG4gICAgICAgIChzY2VuZS5zb3VuZCBhcyBhbnkpLnVubG9jaz8uKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fc3Rvcm0nKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmJnbSAmJiB0aGlzLmJnbS5pc1BsYXlpbmcpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ20gPSBzY2VuZS5zb3VuZC5hZGQoJ2JnbV9zdG9ybScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0IH0pO1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXV0b3BsYXkgbWF5IHN0aWxsIGJlIGdhdGVkIGluIGhlYWRsZXNzIHRlc3RzXG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgaWYgKCFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBzY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcGxheUFsYXJtKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0QWxhcm1NcyA8IDE4NTApIHJldHVybjtcbiAgICB0aGlzLmxhc3RBbGFybU1zID0gbm93O1xuICAgIHRoaXMucGxheVNmeChzY2VuZSwgJ3NmeF9hbGFybScsIDAuNDIpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpb01hbmFnZXIgPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgREVDS19ZLCBQSUVSX1gsIFdBVEVSX1ksIFdPUkxEX0hFSUdIVCwgV09STERfV0lEVEggfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgaXNDb2Fyc2VQb2ludGVyLCBzZXRUb3VjaEdhbWVwYWQgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBhdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBBbmltTWV0YSwgU2F2ZVJlY29yZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHdvcmxkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBza3lUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgb2NlYW5UaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdWlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHVpQ2FtITogUGhhc2VyLkNhbWVyYXMuU2NlbmUyRC5DYW1lcmE7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBzZXRUb3VjaEdhbWVwYWQoZmFsc2UpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzBiMTQxYycpO1xuXG4gICAgdGhpcy53b3JsZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIEZ1bGwtY292ZXJhZ2Ugc3Rvcm15IGNvYXN0YWwgc2t5XG4gICAgdGhpcy5za3lUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiwgV09STERfV0lEVEggKyAxMjAwLCBXT1JMRF9IRUlHSFQgKyA0MDAsICdza3lfc3Rvcm0nKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLnNreVRpbGUpO1xuXG4gICAgLy8gQnJpZGdlIHBpZXJzXG4gICAgZm9yIChjb25zdCBweCBvZiBQSUVSX1gpIHtcbiAgICAgIGNvbnN0IHBpZXIgPSB0aGlzLmFkZC5pbWFnZShweCwgMzk1LCAncGllcl9jb2x1bW4nKS5zZXREaXNwbGF5U2l6ZSgxMzYsIDMyNik7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChwaWVyKTtcbiAgICB9XG5cbiAgICAvLyBCcmlkZ2UgZGVjayBzcGFuc1xuICAgIGZvciAobGV0IHggPSAxNjA7IHggPCBXT1JMRF9XSURUSCArIDE2MDsgeCArPSAzODApIHtcbiAgICAgIGNvbnN0IHNwYW4gPSB0aGlzLmFkZC5pbWFnZSh4LCBERUNLX1kgKyAzNCwgJ2dpcmRlcl9zcGFuJykuc2V0RGlzcGxheVNpemUoMzkwLCA5Nik7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcGFuKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBlbmdpbmVlciBzdGFuZGluZyBvbiBicmlkZ2UgZGVja1xuICAgIGNvbnN0IGhhc0lkbGVBbmltID0gdGhpcy5hbmltcy5leGlzdHMoJ2VuZ2luZWVyX2lkbGUnKTtcbiAgICBjb25zdCBpZGxlTWV0YSA9IHRoaXMuY2FjaGUuanNvbi5nZXQoJ2VuZ2luZWVyX2lkbGVfX2FuaW1zJykgYXMgQW5pbU1ldGEgfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgZW5nID0gaGFzSWRsZUFuaW1cbiAgICAgID8gdGhpcy5hZGQuc3ByaXRlKDcwMCwgREVDS19ZICsgMiwgJ2VuZ2luZWVyX2lkbGVfX2YwMDAnKVxuICAgICAgOiB0aGlzLmFkZC5zcHJpdGUoNzAwLCBERUNLX1kgKyAyLCAnZW5naW5lZXJfZmFsbGJhY2snKTtcbiAgICBpZiAoaGFzSWRsZUFuaW0pIHtcbiAgICAgIGNvbnN0IG9yaWdpbiA9IGlkbGVNZXRhPy5vcmlnaW4gPz8gWzAuNSwgMC45Nl07XG4gICAgICBlbmcuc2V0T3JpZ2luKG9yaWdpblswXSwgb3JpZ2luWzFdKTtcbiAgICAgIGVuZy5wbGF5KCdlbmdpbmVlcl9pZGxlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGVuZy5zZXRPcmlnaW4oMC41LCAxLjApO1xuICAgIH1cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChlbmcpO1xuXG4gICAgLy8gRm9yZWdyb3VuZCBvY2VhbiB3YXZlcyBsYXBwaW5nIGF0IHRoZSBwaWVyIGZvb3RpbmdzXG4gICAgdGhpcy5vY2VhblRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoV09STERfV0lEVEggLyAyLCBXQVRFUl9ZIC0gMTAsIFdPUkxEX1dJRFRIICsgMTIwMCwgNDIwLCAnb2NlYW5fd2F2ZXMnKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjUsIDAuNDIpXG4gICAgICAuc2V0QWxwaGEoMC45NSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5vY2VhblRpbGUpO1xuXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5meEdmeCk7XG5cbiAgICAvLyBEZWRpY2F0ZWQgMToxIFVJIGNhbWVyYSBzbyB0aXRsZSBVSSBuZXZlciB6b29tcyBvciBjbGlwcyBvbiBhbnkgdmlld3BvcnRcbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKTtcbiAgICB0aGlzLnVpQ2FtID0gdGhpcy5jYW1lcmFzLmFkZCgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uaWdub3JlKHRoaXMudWlDb250YWluZXIpO1xuICAgIHRoaXMudWlDYW0uaWdub3JlKHRoaXMud29ybGRDb250YWluZXIpO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuXG4gICAgdGhpcy5hcHBseVJlc3BvbnNpdmVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IG9uUmVzaXplID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlSZXNwb25zaXZlTGF5b3V0KHNpemUud2lkdGgsIHNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIGNvbnN0IG9uS2V5ID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIHRoaXMubGF1bmNoR2FtZSgpO1xuICAgICAgfVxuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbktleSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5KTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHJlYyA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgncmVjb3JkcycpIGFzIFNhdmVSZWNvcmQgfCB1bmRlZmluZWQpID8/IHtcbiAgICAgIGhpZ2hTY29yZTogMCxcbiAgICAgIGJlc3RXYXZlOiAxLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBjcmVkaXRzOiAwLFxuICAgICAgICBoaWdoU2NvcmU6IHJlYy5oaWdoU2NvcmUsXG4gICAgICAgIHdhdmU6IDEsXG4gICAgICAgIG1heFdhdmVzOiA1LFxuICAgICAgICB3YXZlVGltZUxlZnQ6IDM2LFxuICAgICAgICBpbnRlZ3JpdHk6IDEwMCxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIHJhZGFyTGV2ZWw6IDEsXG4gICAgICAgIHNvbmFyQ29vbGRvd246IDAsXG4gICAgICAgIGZvZ0RlbnNpdHk6IDAsXG4gICAgICAgIGFjdGl2ZUFsYXJtczogMCxcbiAgICAgICAgcGxheWVyOiB7IHg6IDcwMCwgeTogREVDS19ZLCByYXBwZWxsaW5nOiBmYWxzZSwgcGllckluZGV4OiAxLCBzdHVubmVkOiBmYWxzZSB9LFxuICAgICAgICBuZWFyZXN0Tm9kZTogbnVsbCxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnVwZGF0ZSh0aGlzLnRpbWUubm93LCAxMDAwIC8gNjApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMuc2NlbmUucGF1c2UoKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5zY2VuZS5yZXN1bWUoKSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4gdGhpcy5sYXVuY2hHYW1lKCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZVVpKCk6IHZvaWQge1xuICAgIHRoaXMudWlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzIwO1xuICAgIGNvbnN0IHJlYyA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgncmVjb3JkcycpIGFzIFNhdmVSZWNvcmQgfCB1bmRlZmluZWQpID8/IHtcbiAgICAgIGhpZ2hTY29yZTogMCxcbiAgICAgIGJlc3RXYXZlOiAxLFxuICAgIH07XG5cbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLm1pbih3IC0gMzIsIGNvbXBhY3QgPyA2NDAgOiA3MjApO1xuICAgIGNvbnN0IHBhbmVsSCA9IGNvbXBhY3QgPyBNYXRoLm1pbihoIC0gMjQsIDM0MCkgOiBNYXRoLm1pbihoIC0gNDgsIDQzMCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuICAgIGNvbnN0IHRvcCA9IGN5IC0gcGFuZWxIIC8gMjtcblxuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHgwNzEyMWIsIDAuODIpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIHRvcCwgcGFuZWxXLCBwYW5lbEgsIDEwKTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuNyk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyLCB0b3AsIHBhbmVsVywgcGFuZWxILCAxMCk7XG4gICAgcGxhdGUuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAwLjkyKTtcbiAgICBwbGF0ZS5maWxsUmVjdChjeCAtIHBhbmVsVyAvIDIgKyAxNCwgdG9wLCA1MiwgNCk7XG4gICAgcGxhdGUuZmlsbFJlY3QoY3ggKyBwYW5lbFcgLyAyIC0gNjYsIHRvcCArIHBhbmVsSCAtIDQsIDUyLCA0KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChwbGF0ZSk7XG5cbiAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdG9wICsgKGNvbXBhY3QgPyAyMiA6IDMwKSwgJ0NPQVNUQUwgQ09SUk9TSU9OIERFRkVOU0UgXHUyMDIyIEVMRUNUUk9DSEVNSVNUUlkgT1BTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoYmFkZ2UpO1xuXG4gICAgY29uc3QgdGl0bGVUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHRvcCArIChjb21wYWN0ID8gNTggOiA3NiksICdSRURPWCBSVVNUIFJFU0NVRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzJweCcgOiAnNDZweCcsXG4gICAgICAgIGNvbG9yOiAnI2YxZjlmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNDEwMWEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlDb250YWluZXIuYWRkKHRpdGxlVHh0KTtcblxuICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIHRvcCArIChjb21wYWN0ID8gMTE2IDogMTQ4KSxcbiAgICAgICAgJ1NjYW4gc3RlZWwgcGllcnMgZm9yIG94aWRhdGlvbiAoRmUgXHUyMTkyIEZlXHUwMEIyXHUyMDdBL0ZlXHUwMEIzXHUyMDdBKSBhbmQgYm9sdCBzYWNyaWZpY2lhbCBaaW5jIG9yIE1hZ25lc2l1bVxcbmFub2RlcyB0byB0cmlnZ2VyIGNhdGhvZGljIGVsZWN0cm9uIGNhc2NhZGVzIGJlZm9yZSBzYWx0d2F0ZXIgJiByb2d1ZSBiYXJnZXMgc2luayB0aGUgYnJpZGdlLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBwYW5lbFcgLSA0NCB9LFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoc3ViKTtcblxuICAgIGNvbnN0IGNoZW1UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgdG9wICsgKGNvbXBhY3QgPyAxNzQgOiAyMTYpLFxuICAgICAgICAnWm4gKC0wLjc2Vik6IE1vZGVyYXRlIEZlXHUwMEIyXHUyMDdBICBcdTIwMjIgIE1nICgtMi4zN1YpOiBTZXZlcmUgRmVcdTAwQjNcdTIwN0EgIFx1MjAyMiAgU2VhbGFudDogLTc4JSBSdXN0ICBcdTIwMjIgIFNvbmFyOiBDdXRzIEZvZycsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBwYW5lbFcgLSAzNiB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoY2hlbVRleHQpO1xuXG4gICAgY29uc3QgY29udHJvbHNDb3B5ID0gaXNDb2Fyc2VQb2ludGVyKClcbiAgICAgID8gJ0QtUEFEOiBNb3ZlICYgUmFwcGVsIFBpZXJzICBcdTIwMjIgIEJ1dHRvbnM6IFNjYW4sIFpuLCBNZywgU2VhbGFudCAgXHUyMDIyICBUYXAgU29uYXIgJiBSYWRhcidcbiAgICAgIDogJ1dBU0QvQVJST1dTOiBNb3ZlICYgUmFwcGVsICBcdTIwMjIgIEUvU1BBQ0U6IFNjYW4gIFx1MjAyMiAgMTogWm4gIDI6IE1nICAzOiBTZWFsYW50ICBcdTIwMjIgIFE6IFNvbmFyICBcdTIwMjIgIFU6IFJhZGFyJztcbiAgICBjb25zdCBjdHJsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdG9wICsgKGNvbXBhY3QgPyAyMTIgOiAyNTgpLCBjb250cm9sc0NvcHksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHBhbmVsVyAtIDM2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlDb250YWluZXIuYWRkKGN0cmxUZXh0KTtcblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMjI0IDogMjY4O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDYgOiA1MjtcbiAgICBjb25zdCBidG5ZID0gdG9wICsgcGFuZWxIIC0gKGNvbXBhY3QgPyA0OCA6IDY2KTtcblxuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3gsIGJ0blksIGJ0blcsIGJ0bkgsIDB4MGVhNWU5KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZTBmMmZlLCAwLjkpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGJ0blksICdERVBMT1kgRU5HSU5FRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE5cHgnIDogJzIzcHgnLFxuICAgICAgICBjb2xvcjogJyMwNDEyMWQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJ0bkJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGJ0bkJnLnNldEZpbGxTdHlsZSgweDM4YmRmOCk7XG4gICAgICBidG5CZy5zZXRTY2FsZSgxLjAzKTtcbiAgICAgIGJ0bkxhYmVsLnNldFNjYWxlKDEuMDMpO1xuICAgIH0pO1xuICAgIGJ0bkJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgYnRuQmcuc2V0RmlsbFN0eWxlKDB4MGVhNWU5KTtcbiAgICAgIGJ0bkJnLnNldFNjYWxlKDEuMCk7XG4gICAgICBidG5MYWJlbC5zZXRTY2FsZSgxLjApO1xuICAgIH0pO1xuICAgIGJ0bkJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMubGF1bmNoR2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoW2J0bkJnLCBidG5MYWJlbF0pO1xuXG4gICAgaWYgKHJlYy5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICBjb25zdCBocyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCBidG5ZICsgKGNvbXBhY3QgPyAzMCA6IDM4KSwgYEJFU1QgU0NPUkU6ICR7cmVjLmhpZ2hTY29yZX0gIFx1MjAyMiAgSElHSEVTVCBXQVZFOiAke3JlYy5iZXN0V2F2ZX0vNWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy51aUNvbnRhaW5lci5hZGQoaHMpO1xuICAgIH1cblxuICAgIHRoaXMudWlDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIGJ0bkJnLnNldFNjcm9sbEZhY3RvcigwKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlSZXNwb25zaXZlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3Qgem9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKGhlaWdodCAvIFdPUkxEX0hFSUdIVCwgMC42MiwgMS4yNSk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKDc4MCwgMzQwKTtcbiAgICBpZiAodGhpcy51aUNhbSkge1xuICAgICAgdGhpcy51aUNhbS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIH1cbiAgICB0aGlzLmJ1aWxkVGl0bGVVaSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXVuY2hHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfY2xpY2snLCAwLjYpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgdGhpcy5za3lUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiAxMDtcbiAgICB0aGlzLm9jZWFuVGlsZS50aWxlUG9zaXRpb25YICs9IGR0ICogNDg7XG4gICAgdGhpcy5vY2VhblRpbGUueSA9IFdBVEVSX1kgLSAxMCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSkgKiA1O1xuXG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHB1bHNlWCA9IDMwMCArICgodGhpcy5lbGFwc2VkICogMjYwKSAlIDE2MDApO1xuICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjU1KTtcbiAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuZnhHZngubW92ZVRvKHB1bHNlWCAtIDkwLCBERUNLX1kgKyAzNCk7XG4gICAgZm9yIChsZXQgaSA9IC0zOyBpIDw9IDM7IGkrKykge1xuICAgICAgdGhpcy5meEdmeC5saW5lVG8oXG4gICAgICAgIHB1bHNlWCArIGkgKiAyOCxcbiAgICAgICAgREVDS19ZICsgMzQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxNCArIGkgKiAxLjcpICogN1xuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgxLCAweGJhZTZmZCwgMC4xOCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCByeCA9IChpICogNzMgKyB0aGlzLmVsYXBzZWQgKiAyNDApICUgV09STERfV0lEVEg7XG4gICAgICBjb25zdCByeSA9IChpICogOTcgKyB0aGlzLmVsYXBzZWQgKiA1MjApICUgV09STERfSEVJR0hUO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihyeCwgcnksIHJ4IC0gOCwgcnkgKyAyMik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgV2F2ZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAyMjAwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDY4MDtcblxuZXhwb3J0IGNvbnN0IERFQ0tfWSA9IDIyODtcbmV4cG9ydCBjb25zdCBVUFBFUl9OT0RFX1kgPSAyNjY7XG5leHBvcnQgY29uc3QgTE9XRVJfTk9ERV9ZID0gNDU2O1xuZXhwb3J0IGNvbnN0IFdBVEVSX1kgPSA1MzI7XG5cbmV4cG9ydCBjb25zdCBQSUVSX1ggPSBbMzAwLCA3MDAsIDExMDAsIDE1MDAsIDE5MDBdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgUExBWUVSX1JVTl9TUEVFRCA9IDI3NTtcbmV4cG9ydCBjb25zdCBQTEFZRVJfUkFQUEVMX1NQRUVEID0gMjIwO1xuZXhwb3J0IGNvbnN0IFBJRVJfU05BUF9SQURJVVMgPSA1NjtcbmV4cG9ydCBjb25zdCBOT0RFX0lOVEVSQUNUX1JBRElVUyA9IDEwODtcblxuZXhwb3J0IGNvbnN0IFJBREFSX1JBTkdFUyA9IFsxNzAsIDI5MCwgNDQwXSBhcyBjb25zdDtcbmV4cG9ydCBjb25zdCBSQURBUl9VUEdSQURFX0NPU1RTID0gWzAsIDIyMCwgNDYwXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFNPTkFSX0NPT0xET1dOID0gOC41O1xuZXhwb3J0IGNvbnN0IFNPTkFSX01BWF9SQURJVVMgPSA3NjA7XG5leHBvcnQgY29uc3QgU09OQVJfUkVWRUFMX0RVUkFUSU9OID0gOC4wO1xuXG5leHBvcnQgY29uc3QgU0VBTEFOVF9EVVJBVElPTiA9IDEyLjA7XG5leHBvcnQgY29uc3QgU0VBTEFOVF9DT09MRE9XTiA9IDQuMDtcbmV4cG9ydCBjb25zdCBTRUFMQU5UX1NMT1dfRkFDVE9SID0gMC4yMjsgLy8gcmVkdWNlcyBveGlkYXRpb24gcmF0ZSBieSA3OCVcblxuZXhwb3J0IGNvbnN0IFpJTkNfRFVSQVRJT04gPSAyOC4wOyAvLyBzZWNvbmRzIGF0IGZ1bGwgbG9hZFxuZXhwb3J0IGNvbnN0IE1BR05FU0lVTV9EVVJBVElPTiA9IDI0LjA7IC8vIHNlY29uZHMgYXQgZnVsbCBsb2FkXG5cbmV4cG9ydCBjb25zdCBBTEFSTV9USFJFU0hPTEQgPSA3NTtcblxuZXhwb3J0IGNvbnN0IFdBVkVTOiBXYXZlQ29uZmlnW10gPSBbXG4gIHtcbiAgICB3YXZlOiAxLFxuICAgIG5hbWU6ICdDT0FTVEFMIE1JU1QnLFxuICAgIGR1cmF0aW9uOiAzNixcbiAgICBjb3Jyb3Npb25JbnRlcnZhbDogNy41LFxuICAgIGNvcnJvc2lvblJhdGU6IDQuMCxcbiAgICBzZXZlcmVDaGFuY2U6IDAuMjUsXG4gICAgc3ViU3VyZmFjZUNoYW5jZTogMC4yLFxuICAgIGJhcmdlSW50ZXJ2YWw6IDk5OSxcbiAgICBmb2dUYXJnZXQ6IDAuMDgsXG4gICAgcmFpbkludGVuc2l0eTogMC4yNSxcbiAgfSxcbiAge1xuICAgIHdhdmU6IDIsXG4gICAgbmFtZTogJ1JJU0lORyBUSURFJyxcbiAgICBkdXJhdGlvbjogNDAsXG4gICAgY29ycm9zaW9uSW50ZXJ2YWw6IDYuNCxcbiAgICBjb3Jyb3Npb25SYXRlOiA0LjgsXG4gICAgc2V2ZXJlQ2hhbmNlOiAwLjQyLFxuICAgIHN1YlN1cmZhY2VDaGFuY2U6IDAuMzUsXG4gICAgYmFyZ2VJbnRlcnZhbDogMTksXG4gICAgZm9nVGFyZ2V0OiAwLjE4LFxuICAgIHJhaW5JbnRlbnNpdHk6IDAuNDUsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiAzLFxuICAgIG5hbWU6ICdTQUxUIEZPRyBTUVVBTEwnLFxuICAgIGR1cmF0aW9uOiA0MixcbiAgICBjb3Jyb3Npb25JbnRlcnZhbDogNS44LFxuICAgIGNvcnJvc2lvblJhdGU6IDUuNSxcbiAgICBzZXZlcmVDaGFuY2U6IDAuNTIsXG4gICAgc3ViU3VyZmFjZUNoYW5jZTogMC41LFxuICAgIGJhcmdlSW50ZXJ2YWw6IDE3LFxuICAgIGZvZ1RhcmdldDogMC42MixcbiAgICByYWluSW50ZW5zaXR5OiAwLjY1LFxuICB9LFxuICB7XG4gICAgd2F2ZTogNCxcbiAgICBuYW1lOiAnR0FMRSBTVVJHRScsXG4gICAgZHVyYXRpb246IDQ1LFxuICAgIGNvcnJvc2lvbkludGVydmFsOiA1LjAsXG4gICAgY29ycm9zaW9uUmF0ZTogNi4zLFxuICAgIHNldmVyZUNoYW5jZTogMC42LFxuICAgIHN1YlN1cmZhY2VDaGFuY2U6IDAuNSxcbiAgICBiYXJnZUludGVydmFsOiAxNCxcbiAgICBmb2dUYXJnZXQ6IDAuNDIsXG4gICAgcmFpbkludGVuc2l0eTogMC44MixcbiAgfSxcbiAge1xuICAgIHdhdmU6IDUsXG4gICAgbmFtZTogJ0NBVEVHT1JZIDMgU1RPUk0nLFxuICAgIGR1cmF0aW9uOiA0OCxcbiAgICBjb3Jyb3Npb25JbnRlcnZhbDogNC40LFxuICAgIGNvcnJvc2lvblJhdGU6IDcuMixcbiAgICBzZXZlcmVDaGFuY2U6IDAuNjgsXG4gICAgc3ViU3VyZmFjZUNoYW5jZTogMC42LFxuICAgIGJhcmdlSW50ZXJ2YWw6IDEyLFxuICAgIGZvZ1RhcmdldDogMC43MixcbiAgICByYWluSW50ZW5zaXR5OiAxLjAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUkVET1hfSU5GTyA9IHtcbiAgbW9kZXJhdGU6IHtcbiAgICBlcXVhdGlvbjogJ0ZlKDApIFx1MjE5MiBGZVx1MDBCMlx1MjA3QSgrMikgKyAyZVx1MjA3QicsXG4gICAgb3hDaGFuZ2U6ICdPeDogMCBcdTIxOTIgKzIgKE1vZGVyYXRlKScsXG4gICAgcmVjb21tZW5kZWQ6ICd6bicgYXMgY29uc3QsXG4gICAgYW5vZGVFcTogJ1puKDApIFx1MjE5MiBablx1MDBCMlx1MjA3QSgrMikgKyAyZVx1MjA3QicsXG4gICAgcG90ZW50aWFsOiAnRVx1MDBCMChabikgPSAtMC43NlYgPCBFXHUwMEIwKEZlKSA9IC0wLjQ0VicsXG4gIH0sXG4gIHNldmVyZToge1xuICAgIGVxdWF0aW9uOiAnRmUoMCkgXHUyMTkyIEZlXHUwMEIzXHUyMDdBKCszKSArIDNlXHUyMDdCJyxcbiAgICBveENoYW5nZTogJ094OiAwIFx1MjE5MiArMyAoU0VWRVJFISknLFxuICAgIHJlY29tbWVuZGVkOiAnbWcnIGFzIGNvbnN0LFxuICAgIGFub2RlRXE6ICdNZygwKSBcdTIxOTIgTWdcdTAwQjJcdTIwN0EoKzIpICsgMmVcdTIwN0InLFxuICAgIHBvdGVudGlhbDogJ0VcdTAwQjAoTWcpID0gLTIuMzdWIEhpZ2ggRHJpdmluZyBcdTAzOTRFJyxcbiAgfSxcbn0gYXMgY29uc3Q7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQUxBUk1fVEhSRVNIT0xELFxuICBERUNLX1ksXG4gIExPV0VSX05PREVfWSxcbiAgTUFHTkVTSVVNX0RVUkFUSU9OLFxuICBOT0RFX0lOVEVSQUNUX1JBRElVUyxcbiAgUElFUl9TTkFQX1JBRElVUyxcbiAgUElFUl9YLFxuICBQTEFZRVJfUkFQUEVMX1NQRUVELFxuICBQTEFZRVJfUlVOX1NQRUVELFxuICBSQURBUl9SQU5HRVMsXG4gIFJBREFSX1VQR1JBREVfQ09TVFMsXG4gIFJFRE9YX0lORk8sXG4gIFNFQUxBTlRfQ09PTERPV04sXG4gIFNFQUxBTlRfRFVSQVRJT04sXG4gIFNFQUxBTlRfU0xPV19GQUNUT1IsXG4gIFNPTkFSX0NPT0xET1dOLFxuICBTT05BUl9NQVhfUkFESVVTLFxuICBTT05BUl9SRVZFQUxfRFVSQVRJT04sXG4gIFVQUEVSX05PREVfWSxcbiAgV0FWRVMsXG4gIFdBVEVSX1ksXG4gIFdPUkxEX0hFSUdIVCxcbiAgV09STERfV0lEVEgsXG4gIFpJTkNfRFVSQVRJT04sXG59IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQge1xuICBBbmltTWV0YSxcbiAgQnJpZGdlTm9kZSxcbiAgRWxlY3Ryb25QYXJ0aWNsZSxcbiAgR2FtZVNjcmVlbixcbiAgUm9ndWVCYXJnZSxcbiAgU2F2ZVJlY29yZCxcbiAgU29uYXJQdWxzZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVJlY29yZHMsIHNldFRvdWNoR2FtZXBhZCB9IGZyb20gJy4uL3BsYXRmb3JtJztcblxuaW50ZXJmYWNlIEh1ZFJlZnMge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGludGVncml0eUJhckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBpbnRlZ3JpdHlCYXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBpbnRlZ3JpdHlUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgd2F2ZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzY29yZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICByYWRhckdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYW5uZXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgYmFubmVyVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHJlYWRvdXRCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcmVhZG91dFRpdGxlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcmVhZG91dEVxOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcmVhZG91dEFkdmljZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIG11dGVCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIG11dGVMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGFjdGlvbkJ1dHRvbnM6IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgc3ViOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgfVtdO1xuICBlbmRDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzY3JlZW5TdGF0ZTogR2FtZVNjcmVlbiA9ICdwbGF5aW5nJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgY3JlZGl0cyA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0V2F2ZSA9IDE7XG4gIHByaXZhdGUgd2F2ZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSB3YXZlVGltZUxlZnQgPSBXQVZFU1swXS5kdXJhdGlvbjtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHkgPSAxMDA7XG4gIHByaXZhdGUgcmFkYXJMZXZlbCA9IDE7XG4gIHByaXZhdGUgc29uYXJDb29sZG93biA9IDA7XG4gIHByaXZhdGUgc29uYXJSZXZlYWxUaW1lciA9IDA7XG4gIHByaXZhdGUgc2VhbGFudENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBmb2dEZW5zaXR5ID0gMC4wODtcbiAgcHJpdmF0ZSBjb3Jyb3Npb25TcGF3blRpbWVyID0gMi4wO1xuICBwcml2YXRlIGJhcmdlU3Bhd25UaW1lciA9IDE0LjA7XG4gIHByaXZhdGUgbmV4dEJhcmdlSWQgPSAxO1xuICBwcml2YXRlIG5vZGVzUmVwYWlyZWQgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGJhbm5lclRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsaWdodG5pbmdBbHBoYSA9IDA7XG5cbiAgLy8gUGxheWVyIHN0YXRlXG4gIHByaXZhdGUgcGxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBwbGF5ZXJYOiBudW1iZXIgPSBQSUVSX1hbMV07XG4gIHByaXZhdGUgcGxheWVyWTogbnVtYmVyID0gREVDS19ZO1xuICBwcml2YXRlIHBsYXllckZhY2luZzogMSB8IC0xID0gMTtcbiAgcHJpdmF0ZSByYXBwZWxsaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcmFwcGVsUGllckluZGV4ID0gMTtcbiAgcHJpdmF0ZSBhY3Rpb25Mb2NrVGltZXIgPSAwO1xuICBwcml2YXRlIHN0dW5UaW1lciA9IDA7XG4gIHByaXZhdGUgY3VycmVudEFuaW0gPSAnJztcbiAgcHJpdmF0ZSBhbmltTWV0YXMgPSBuZXcgTWFwPHN0cmluZywgQW5pbU1ldGE+KCk7XG4gIHByaXZhdGUgaGFzVmlkZW9BbmltcyA9IGZhbHNlO1xuXG4gIC8vIFdvcmxkIGNvbnRhaW5lciAmIGRlZGljYXRlZCAxOjEgVUkgY2FtZXJhXG4gIHByaXZhdGUgd29ybGRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHVpQ2FtITogUGhhc2VyLkNhbWVyYXMuU2NlbmUyRC5DYW1lcmE7XG4gIHByaXZhdGUgc2t5VGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIG9jZWFuVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHdvcmxkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvcGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZm9nR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgbm9kZXM6IEJyaWRnZU5vZGVbXSA9IFtdO1xuICBwcml2YXRlIGFub2RlU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgbm9kZUxhYmVscyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcbiAgcHJpdmF0ZSBiYXJnZXM6IFJvZ3VlQmFyZ2VbXSA9IFtdO1xuICBwcml2YXRlIHNvbmFyUHVsc2VzOiBTb25hclB1bHNlW10gPSBbXTtcbiAgcHJpdmF0ZSBlbGVjdHJvbnM6IEVsZWN0cm9uUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nVGV4dHM6IHsgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDsgdnk6IG51bWJlcjsgbGlmZTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIC8vIElucHV0XG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXMhOiBSZWNvcmQ8c3RyaW5nLCBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5PjtcbiAgcHJpdmF0ZSBhY3RpdmVOb2RlSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1ZCE6IEh1ZFJlZnM7XG4gIHByaXZhdGUgdW5zdWJBdXRvU2F2ZT86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuY3JlZGl0cyA9IDA7XG4gICAgdGhpcy53YXZlSW5kZXggPSAwO1xuICAgIHRoaXMud2F2ZVRpbWVMZWZ0ID0gV0FWRVNbMF0uZHVyYXRpb247XG4gICAgdGhpcy5pbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5yYWRhckxldmVsID0gMTtcbiAgICB0aGlzLnNvbmFyQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuc29uYXJSZXZlYWxUaW1lciA9IDA7XG4gICAgdGhpcy5zZWFsYW50Q29vbGRvd24gPSAwO1xuICAgIHRoaXMuZm9nRGVuc2l0eSA9IFdBVkVTWzBdLmZvZ1RhcmdldDtcbiAgICB0aGlzLmNvcnJvc2lvblNwYXduVGltZXIgPSAxLjY7XG4gICAgdGhpcy5iYXJnZVNwYXduVGltZXIgPSAxODtcbiAgICB0aGlzLm5leHRCYXJnZUlkID0gMTtcbiAgICB0aGlzLm5vZGVzUmVwYWlyZWQgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IDA7XG4gICAgdGhpcy5saWdodG5pbmdBbHBoYSA9IDA7XG4gICAgdGhpcy5wbGF5ZXJYID0gUElFUl9YWzFdO1xuICAgIHRoaXMucGxheWVyWSA9IERFQ0tfWTtcbiAgICB0aGlzLnBsYXllckZhY2luZyA9IDE7XG4gICAgdGhpcy5yYXBwZWxsaW5nID0gZmFsc2U7XG4gICAgdGhpcy5yYXBwZWxQaWVySW5kZXggPSAxO1xuICAgIHRoaXMuYWN0aW9uTG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLnN0dW5UaW1lciA9IDA7XG4gICAgdGhpcy5jdXJyZW50QW5pbSA9ICcnO1xuICAgIHRoaXMuYWN0aXZlTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLm5vZGVzID0gW107XG4gICAgdGhpcy5hbm9kZVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLm5vZGVMYWJlbHMuY2xlYXIoKTtcbiAgICB0aGlzLmJhcmdlcyA9IFtdO1xuICAgIHRoaXMuc29uYXJQdWxzZXMgPSBbXTtcbiAgICB0aGlzLmVsZWN0cm9ucyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IFtdO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjID0gKHRoaXMucmVnaXN0cnkuZ2V0KCdyZWNvcmRzJykgYXMgU2F2ZVJlY29yZCB8IHVuZGVmaW5lZCkgPz8ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogMCxcbiAgICAgIGJlc3RXYXZlOiAxLFxuICAgICAgbXV0ZWQ6IGZhbHNlLFxuICAgIH07XG4gICAgdGhpcy5oaWdoU2NvcmUgPSByZWMuaGlnaFNjb3JlO1xuICAgIHRoaXMuYmVzdFdhdmUgPSByZWMuYmVzdFdhdmU7XG5cbiAgICBzZXRUb3VjaEdhbWVwYWQodHJ1ZSk7XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzBiMTQxYycpO1xuXG4gICAgdGhpcy5hbmltTWV0YXMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGFuaW0gb2YgWydlbmdpbmVlcl9pZGxlJywgJ2VuZ2luZWVyX3J1bicsICdlbmdpbmVlcl9jbGltYicsICdlbmdpbmVlcl9hY3Rpb24nLCAnZW5naW5lZXJfaHVydCddKSB7XG4gICAgICBjb25zdCBtZXRhID0gdGhpcy5jYWNoZS5qc29uLmdldChgJHthbmltfV9fYW5pbXNgKSBhcyBBbmltTWV0YSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChtZXRhKSB0aGlzLmFuaW1NZXRhcy5zZXQoYW5pbSwgbWV0YSk7XG4gICAgfVxuICAgIHRoaXMuaGFzVmlkZW9BbmltcyA9IHRoaXMuYW5pbXMuZXhpc3RzKCdlbmdpbmVlcl9pZGxlJyk7XG5cbiAgICAvLyBSb290IHdvcmxkIGNvbnRhaW5lciBzbyB1aUNhbSBjYW4gY2xlYW5seSBpZ25vcmUgYWxsIHdvcmxkIG9iamVjdHNcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gMS4gU3Rvcm15IHNreSBiYWNrZHJvcCAob3ZlcnNpemVkIHNvIHpvb21pbmcgb3V0IG9uIG5hcnJvdyBzY3JlZW5zIG5ldmVyIHNob3dzIGJsYWNrIGdhcHMpXG4gICAgdGhpcy5za3lUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiwgV09STERfV0lEVEggKyAxNDAwLCBXT1JMRF9IRUlHSFQgKyA0MDAsICdza3lfc3Rvcm0nKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLnNreVRpbGUpO1xuXG4gICAgLy8gMi4gQnJpZGdlIHBpZXJzICYgZ2lyZGVyIHNwYW5zXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBQSUVSX1gubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHB4ID0gUElFUl9YW2ldO1xuICAgICAgY29uc3QgcGllciA9IHRoaXMuYWRkLmltYWdlKHB4LCAzOTYsICdwaWVyX2NvbHVtbicpLnNldERpc3BsYXlTaXplKDEzOCwgMzMwKTtcbiAgICAgIGNvbnN0IHN0ZW5jaWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChweCwgREVDS19ZICsgNTIsIGBQSUVSIDAke2kgKyAxfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxNjIwY2MnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbcGllciwgc3RlbmNpbF0pO1xuICAgIH1cblxuICAgIGZvciAobGV0IHggPSAxNjA7IHggPCBXT1JMRF9XSURUSCArIDE2MDsgeCArPSAzODApIHtcbiAgICAgIGNvbnN0IHNwYW4gPSB0aGlzLmFkZC5pbWFnZSh4LCBERUNLX1kgKyAzNCwgJ2dpcmRlcl9zcGFuJykuc2V0RGlzcGxheVNpemUoMzkwLCA5Nik7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcGFuKTtcbiAgICB9XG5cbiAgICAvLyAzLiBXb3JsZC1zcGFjZSBncmFwaGljcyBmb3Igbm9kZSBoaWdobGlnaHRzICYgcnVzdFxuICAgIHRoaXMud29ybGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMud29ybGRHZngpO1xuXG4gICAgLy8gNC4gQ3JlYXRlIDEwIGJyaWRnZSBpbnNwZWN0aW9uIG5vZGVzXG4gICAgbGV0IGlkQ291bnRlciA9IDA7XG4gICAgZm9yIChsZXQgcCA9IDA7IHAgPCBQSUVSX1gubGVuZ3RoOyBwKyspIHtcbiAgICAgIGNvbnN0IHB4ID0gUElFUl9YW3BdO1xuICAgICAgY29uc3QgdGllcnM6IEFycmF5PHsgdGllcjogJ3VwcGVyJyB8ICdsb3dlcic7IHk6IG51bWJlciB9PiA9IFtcbiAgICAgICAgeyB0aWVyOiAndXBwZXInLCB5OiBVUFBFUl9OT0RFX1kgfSxcbiAgICAgICAgeyB0aWVyOiAnbG93ZXInLCB5OiBMT1dFUl9OT0RFX1kgfSxcbiAgICAgIF07XG4gICAgICBmb3IgKGNvbnN0IHQgb2YgdGllcnMpIHtcbiAgICAgICAgY29uc3Qgbm9kZTogQnJpZGdlTm9kZSA9IHtcbiAgICAgICAgICBpZDogaWRDb3VudGVyKyssXG4gICAgICAgICAgcGllckluZGV4OiBwLFxuICAgICAgICAgIHRpZXI6IHQudGllcixcbiAgICAgICAgICB4OiBweCxcbiAgICAgICAgICB5OiB0LnksXG4gICAgICAgICAgY29ycm9zaW9uOiAwLFxuICAgICAgICAgIGFjdGl2ZUNvcnJvc2lvbjogZmFsc2UsXG4gICAgICAgICAgc2V2ZXJpdHk6IHQudGllciA9PT0gJ2xvd2VyJyA/ICdzZXZlcmUnIDogJ21vZGVyYXRlJyxcbiAgICAgICAgICBzdWJTdXJmYWNlOiBmYWxzZSxcbiAgICAgICAgICByZXZlYWxlZDogdHJ1ZSxcbiAgICAgICAgICBzY2FubmVkOiBmYWxzZSxcbiAgICAgICAgICBhbm9kZTogJ25vbmUnLFxuICAgICAgICAgIGFub2RlQ2hhcmdlOiAwLFxuICAgICAgICAgIHNlYWxhbnRUaW1lcjogMCxcbiAgICAgICAgICBleHBvc2VkVGltZXI6IDAsXG4gICAgICAgICAgY2FzY2FkZVRpbWVyOiAwLFxuICAgICAgICAgIGZsYXNoVGltZXI6IDAsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMubm9kZXMucHVzaChub2RlKTtcblxuICAgICAgICBjb25zdCBhbm9kZUltZyA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKHB4ICsgMjgsIHQueSwgJ2Fub2Rlc19zaGVldCcsIDApXG4gICAgICAgICAgLnNldERpc3BsYXlTaXplKDQ0LCA0NClcbiAgICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuYW5vZGVTcHJpdGVzLnNldChub2RlLmlkLCBhbm9kZUltZyk7XG4gICAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKGFub2RlSW1nKTtcblxuICAgICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHB4LCB0LnkgLSAzNCwgJycsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzEzMWVkOScsXG4gICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5ub2RlTGFiZWxzLnNldChub2RlLmlkLCBsYmwpO1xuICAgICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChsYmwpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaWduaXRlTm9kZSh0aGlzLm5vZGVzWzJdLCAnbW9kZXJhdGUnLCBmYWxzZSwgMjQpO1xuICAgIHRoaXMuaWduaXRlTm9kZSh0aGlzLm5vZGVzWzVdLCAnc2V2ZXJlJywgZmFsc2UsIDE4KTtcblxuICAgIC8vIDUuIFJhcHBlbCByb3BlICYgZW5naW5lZXIgc3ByaXRlXG4gICAgdGhpcy5yb3BlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLnJvcGVHZngpO1xuXG4gICAgdGhpcy5wbGF5ZXIgPSB0aGlzLmhhc1ZpZGVvQW5pbXNcbiAgICAgID8gdGhpcy5hZGQuc3ByaXRlKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCAnZW5naW5lZXJfaWRsZV9fZjAwMCcpXG4gICAgICA6IHRoaXMuYWRkLnNwcml0ZSh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgJ2VuZ2luZWVyX2ZhbGxiYWNrJyk7XG4gICAgdGhpcy5wbGF5RW5naW5lZXJBbmltKCdlbmdpbmVlcl9pZGxlJywgdHJ1ZSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5wbGF5ZXIpO1xuXG4gICAgLy8gNi4gRm9yZWdyb3VuZCBzdG9ybXkgb2NlYW4gd2F2ZXMgbGFwcGluZyBhdCB0aGUgcGllciBmb290aW5nc1xuICAgIHRoaXMub2NlYW5UaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKFdPUkxEX1dJRFRIIC8gMiwgV0FURVJfWSAtIDEyLCBXT1JMRF9XSURUSCArIDE0MDAsIDQyMCwgJ29jZWFuX3dhdmVzJylcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC41LCAwLjQyKVxuICAgICAgLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMub2NlYW5UaWxlKTtcblxuICAgIC8vIDcuIEVsZWN0cm9uIGNhc2NhZGVzLCBzb25hciBwdWxzZXMsIHJhaW4gJiBmb2dcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZvZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoW3RoaXMuZnhHZngsIHRoaXMuZm9nR2Z4XSk7XG5cbiAgICAvLyA4LiBDYW1lcmFzOiBtYWluIGNhbWVyYSBmb2xsb3dzIGVuZ2luZWVyOyB1aUNhbSByZW5kZXJzIEhVRCBhdCBjcmlzcCAxOjEgdmlld3BvcnQgcGl4ZWxzXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0YXJ0Rm9sbG93KHRoaXMucGxheWVyLCB0cnVlLCAwLjEyLCAwLjEyKTtcblxuICAgIHRoaXMuaHVkID0gdGhpcy5jcmVhdGVIdWQoKTtcbiAgICB0aGlzLnVpQ2FtID0gdGhpcy5jYW1lcmFzLmFkZCgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uaWdub3JlKHRoaXMuaHVkLmNvbnRhaW5lcik7XG4gICAgdGhpcy51aUNhbS5pZ25vcmUodGhpcy53b3JsZENvbnRhaW5lcik7XG5cbiAgICAvLyA5LiBJbnB1dCBiaW5kaW5nc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5cyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5cyh7XG4gICAgICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XLFxuICAgICAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSxcbiAgICAgICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMsXG4gICAgICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ELFxuICAgICAgICBlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSxcbiAgICAgICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSxcbiAgICAgICAgb25lOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuT05FLFxuICAgICAgICB0d286IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UV08sXG4gICAgICAgIHRocmVlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVEhSRUUsXG4gICAgICAgIHE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RLFxuICAgICAgICB1OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVSxcbiAgICAgICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUixcbiAgICAgIH0pIGFzIFJlY29yZDxzdHJpbmcsIFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk+O1xuXG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUUnLCAoKSA9PiB0aGlzLnRyeVNjYW4oKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB0aGlzLnRyeVNjYW4oKTtcbiAgICAgICAgZWxzZSB0aGlzLnJlc3RhcnRSdW4oKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB0aGlzLnRyeUJvbHRBbm9kZSgnem4nKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMudHJ5Qm9sdEFub2RlKCdtZycpKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB0aGlzLnRyeUFwcGx5U2VhbGFudCgpKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tUScsICgpID0+IHRoaXMudHJ5U29uYXJTd2VlcCgpKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tVScsICgpID0+IHRoaXMudHJ5VXBncmFkZVJhZGFyKCkpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgdGhpcy5yZXN0YXJ0UnVuKCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBXb3JsZCBwb2ludGVyIGNsaWNrIGZvciBkaXJlY3Qgbm9kZSBzY2FubmluZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChwdHIueSA+IHRoaXMuc2NhbGUuaGVpZ2h0IC0gOTIgfHwgcHRyLnkgPCA3NikgcmV0dXJuO1xuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocHRyLngsIHB0ci55KTtcbiAgICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHdvcmxkUHQueCwgd29ybGRQdC55LCBuLngsIG4ueSkgPCA1OCkge1xuICAgICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCBuLngsIG4ueSkgPD0gUkFEQVJfUkFOR0VTW3RoaXMucmFkYXJMZXZlbCAtIDFdICsgNDApIHtcbiAgICAgICAgICAgIHRoaXMuc2NhblNpbmdsZU5vZGUobik7XG4gICAgICAgICAgfVxuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dEFsbCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dEFsbChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuYnVpbGRSZWNvcmQoKSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB0aGlzLnVuc3ViQXV0b1NhdmU/LigpO1xuICAgICAgc2V0VG91Y2hHYW1lcGFkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2hvd0Jhbm5lcihgV0FWRSAxOiAke1dBVkVTWzBdLm5hbWV9IFx1MjAxNCBTQ0FOICYgUFJPVEVDVCBQSUVSU2AsIDMuMik7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUmVjb3JkKCk6IFNhdmVSZWNvcmQge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSksXG4gICAgICBiZXN0V2F2ZTogTWF0aC5tYXgodGhpcy5iZXN0V2F2ZSwgdGhpcy53YXZlSW5kZXggKyAxKSxcbiAgICAgIG11dGVkOiBhdWRpb01hbmFnZXIuaXNNdXRlZCgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBsYXlFbmdpbmVlckFuaW0oYW5pbUtleTogc3RyaW5nLCBmb3JjZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKCFmb3JjZSAmJiB0aGlzLmN1cnJlbnRBbmltID09PSBhbmltS2V5KSByZXR1cm47XG4gICAgdGhpcy5jdXJyZW50QW5pbSA9IGFuaW1LZXk7XG5cbiAgICBpZiAodGhpcy5oYXNWaWRlb0FuaW1zICYmIHRoaXMuYW5pbXMuZXhpc3RzKGFuaW1LZXkpKSB7XG4gICAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YXMuZ2V0KGFuaW1LZXkpO1xuICAgICAgY29uc3Qgb3JpZ2luID0gbWV0YT8ub3JpZ2luID8/IFswLjUsIDAuOTZdO1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0T3JpZ2luKG9yaWdpblswXSwgb3JpZ2luWzFdKTtcbiAgICAgIHRoaXMucGxheWVyLnNldFNjYWxlKDEpO1xuICAgICAgdGhpcy5wbGF5ZXIucGxheShhbmltS2V5LCB0cnVlKTtcbiAgICAgIGlmIChhbmltS2V5ID09PSAnZW5naW5lZXJfcnVuJyAmJiBtZXRhPy5jeWNsZVNlY29uZHMpIHtcbiAgICAgICAgY29uc3Qgc3RyaWRlID0gbWV0YS5zdHJpZGVIZWlnaHRzID8/IDEuMzQ7XG4gICAgICAgIGNvbnN0IHJhdGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoUExBWUVSX1JVTl9TUEVFRCAqIG1ldGEuY3ljbGVTZWNvbmRzKSAvIChzdHJpZGUgKiA4OCksIDAuNywgMS44KTtcbiAgICAgICAgdGhpcy5wbGF5ZXIuYW5pbXMudGltZVNjYWxlID0gcmF0ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGxheWVyLmFuaW1zLnRpbWVTY2FsZSA9IDE7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheWVyLnNldE9yaWdpbigwLjUsIDEuMCk7XG4gICAgICB0aGlzLnBsYXllci5zZXRTY2FsZSgxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGlnbml0ZU5vZGUoXG4gICAgbm9kZTogQnJpZGdlTm9kZSxcbiAgICBzZXZlcml0eTogJ21vZGVyYXRlJyB8ICdzZXZlcmUnLFxuICAgIHN1YlN1cmZhY2U6IGJvb2xlYW4sXG4gICAgaW5pdGlhbENvcnJvc2lvbiA9IDEyXG4gICk6IHZvaWQge1xuICAgIG5vZGUuYWN0aXZlQ29ycm9zaW9uID0gdHJ1ZTtcbiAgICBub2RlLnNldmVyaXR5ID0gc2V2ZXJpdHk7XG4gICAgbm9kZS5zdWJTdXJmYWNlID0gc3ViU3VyZmFjZTtcbiAgICBub2RlLnJldmVhbGVkID0gIXN1YlN1cmZhY2U7XG4gICAgbm9kZS5zY2FubmVkID0gZmFsc2U7XG4gICAgbm9kZS5jb3Jyb3Npb24gPSBNYXRoLm1heChub2RlLmNvcnJvc2lvbiwgaW5pdGlhbENvcnJvc2lvbik7XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0Tm9kZShtYXhEaXN0ID0gTk9ERV9JTlRFUkFDVF9SQURJVVMpOiBCcmlkZ2VOb2RlIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IEJyaWRnZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdEQgPSBtYXhEaXN0O1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSAtIDI2LCBuLngsIG4ueSk7XG4gICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgIGJlc3REID0gZDtcbiAgICAgICAgYmVzdCA9IG47XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlTY2FuKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5zdHVuVGltZXIgPiAwKSByZXR1cm47XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGNvbnN0IHJhbmdlID0gUkFEQVJfUkFOR0VTW3RoaXMucmFkYXJMZXZlbCAtIDFdO1xuICAgIGxldCBzY2FubmVkQ291bnQgPSAwO1xuICAgIGxldCBjbG9zZXN0OiBCcmlkZ2VOb2RlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REID0gSW5maW5pdHk7XG5cbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSAyNiwgbi54LCBuLnkpO1xuICAgICAgaWYgKGQgPD0gcmFuZ2UpIHtcbiAgICAgICAgdGhpcy5zY2FuU2luZ2xlTm9kZShuLCBmYWxzZSk7XG4gICAgICAgIHNjYW5uZWRDb3VudCsrO1xuICAgICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICAgIGNsb3Nlc3QgPSBuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy50cmlnZ2VyQWN0aW9uUG9zZSgpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc2NhbicsIDAuNjUpO1xuXG4gICAgaWYgKGNsb3Nlc3QpIHtcbiAgICAgIHRoaXMuYWN0aXZlTm9kZUlkID0gY2xvc2VzdC5pZDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY2xvc2VzdC54LCBjbG9zZXN0LnkgLSA0NCwgc2Nhbm5lZENvdW50ID4gMSA/IGBTQ0FOTkVEICR7c2Nhbm5lZENvdW50fSBOT0RFU2AgOiAnUkVET1ggU0NBTk5FRCcsICcjMzhiZGY4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSA4MiwgJ01PVkUgQ0xPU0VSIFRPIFBJRVInLCAnIzk0YTNiOCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2NhblNpbmdsZU5vZGUobjogQnJpZGdlTm9kZSwgcGxheUZlZWRiYWNrID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IHdhc0hpZGRlbiA9IG4uc3ViU3VyZmFjZSAmJiAhbi5yZXZlYWxlZDtcbiAgICBuLnJldmVhbGVkID0gdHJ1ZTtcbiAgICBuLnNjYW5uZWQgPSB0cnVlO1xuICAgIG4uZmxhc2hUaW1lciA9IDAuMzU7XG4gICAgdGhpcy5hY3RpdmVOb2RlSWQgPSBuLmlkO1xuICAgIGlmICh3YXNIaWRkZW4pIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNjA7XG4gICAgICB0aGlzLmNyZWRpdHMgKz0gNDU7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG4ueCwgbi55IC0gNTQsICdTVUItU1VSRkFDRSBSVVNUIEZPVU5EISArNjAnLCAnI2MwODRmYycpO1xuICAgIH1cbiAgICBpZiAocGxheUZlZWRiYWNrKSB7XG4gICAgICB0aGlzLnRyaWdnZXJBY3Rpb25Qb3NlKCk7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3NjYW4nLCAwLjYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJ5Qm9sdEFub2RlKHR5cGU6ICd6bicgfCAnbWcnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0dW5UaW1lciA+IDApIHJldHVybjtcbiAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgY29uc3Qgbm9kZSA9IHRoaXMuZmluZE5lYXJlc3ROb2RlKE5PREVfSU5URVJBQ1RfUkFESVVTICsgMTgpO1xuICAgIGlmICghbm9kZSkge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSAtIDgyLCAnQVBQUk9BQ0ggQSBQSUVSIE5PREUnLCAnI2ZiYmYyNCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIG5vZGUucmV2ZWFsZWQgPSB0cnVlO1xuICAgIG5vZGUuc2Nhbm5lZCA9IHRydWU7XG4gICAgdGhpcy5hY3RpdmVOb2RlSWQgPSBub2RlLmlkO1xuICAgIG5vZGUuYW5vZGUgPSB0eXBlO1xuICAgIG5vZGUuYW5vZGVDaGFyZ2UgPSAxMDA7XG4gICAgbm9kZS5leHBvc2VkVGltZXIgPSAwO1xuICAgIHRoaXMudHJpZ2dlckFjdGlvblBvc2UoKTtcbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2JvbHQnLCAwLjcyKTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYW5vZGVTcHJpdGVzLmdldChub2RlLmlkKTtcbiAgICBpZiAoc3ByaXRlKSB7XG4gICAgICBzcHJpdGUuc2V0RnJhbWUodHlwZSA9PT0gJ3puJyA/IDAgOiAxKS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDEpO1xuICAgIH1cblxuICAgIGNvbnN0IG9wdGltYWwgPVxuICAgICAgKG5vZGUuc2V2ZXJpdHkgPT09ICdtb2RlcmF0ZScgJiYgdHlwZSA9PT0gJ3puJykgfHxcbiAgICAgIChub2RlLnNldmVyaXR5ID09PSAnc2V2ZXJlJyAmJiB0eXBlID09PSAnbWcnKTtcbiAgICBjb25zdCBzdWZmaWNpZW50ID0gdHlwZSA9PT0gJ21nJyB8fCBub2RlLnNldmVyaXR5ID09PSAnbW9kZXJhdGUnO1xuXG4gICAgaWYgKHN1ZmZpY2llbnQpIHtcbiAgICAgIG5vZGUuY29ycm9zaW9uID0gTWF0aC5tYXgoMCwgbm9kZS5jb3Jyb3Npb24gLSAob3B0aW1hbCA/IDI4IDogMjApKTtcbiAgICAgIG5vZGUuY2FzY2FkZVRpbWVyID0gMS42O1xuICAgICAgdGhpcy5ub2Rlc1JlcGFpcmVkKys7XG4gICAgICBjb25zdCBwdHMgPSBvcHRpbWFsID8gKHR5cGUgPT09ICdtZycgPyAyMDAgOiAxNjApIDogMTEwO1xuICAgICAgY29uc3QgY3JlZCA9IG9wdGltYWwgPyA4NSA6IDU1O1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICB0aGlzLmNyZWRpdHMgKz0gY3JlZDtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfY2FzY2FkZScsIDAuNyk7XG4gICAgICB0aGlzLnNwYXduRWxlY3Ryb25DYXNjYWRlKG5vZGUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgbm9kZS54LFxuICAgICAgICBub2RlLnkgLSA0NixcbiAgICAgICAgb3B0aW1hbCA/IGBDQVRIT0RJQyBGTE9XISArJHtwdHN9YCA6IGAke3R5cGUudG9VcHBlckNhc2UoKX0gQk9MVEVEICske3B0c31gLFxuICAgICAgICAnIzM4YmRmOCdcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG5vZGUuY29ycm9zaW9uID0gTWF0aC5tYXgoMCwgbm9kZS5jb3Jyb3Npb24gLSA4KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgICB0aGlzLmNyZWRpdHMgKz0gMjA7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG5vZGUueCwgbm9kZS55IC0gNDYsICdMT1cgXHUwMzk0RSEgTkVFRCBNZyBGT1IgRmVcdTAwQjNcdTIwN0EnLCAnI2ZiOTIzYycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJ5QXBwbHlTZWFsYW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5zdHVuVGltZXIgPiAwKSByZXR1cm47XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGlmICh0aGlzLnNlYWxhbnRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSA4MiwgYFNFQUxBTlQgJHt0aGlzLnNlYWxhbnRDb29sZG93bi50b0ZpeGVkKDEpfXNgLCAnI2ZiYmYyNCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBub2RlID0gdGhpcy5maW5kTmVhcmVzdE5vZGUoTk9ERV9JTlRFUkFDVF9SQURJVVMgKyAxOCk7XG4gICAgaWYgKCFub2RlKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZIC0gODIsICdBUFBST0FDSCBBIFBJRVIgTk9ERScsICcjZmJiZjI0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIG5vZGUuc2VhbGFudFRpbWVyID0gU0VBTEFOVF9EVVJBVElPTjtcbiAgICBub2RlLmV4cG9zZWRUaW1lciA9IDA7XG4gICAgbm9kZS5mbGFzaFRpbWVyID0gMC40O1xuICAgIHRoaXMuc2VhbGFudENvb2xkb3duID0gU0VBTEFOVF9DT09MRE9XTjtcbiAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgIHRoaXMuY3JlZGl0cyArPSAzMDtcbiAgICB0aGlzLnRyaWdnZXJBY3Rpb25Qb3NlKCk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9zZWFsYW50JywgMC43KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG5vZGUueCwgbm9kZS55IC0gNDYsICdTRUFMQU5UIEFQUExJRUQgKC03OCUgUlVTVCknLCAnI2ZkZTA0NycpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlTb25hclN3ZWVwKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5zdHVuVGltZXIgPiAwKSByZXR1cm47XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGlmICh0aGlzLnNvbmFyQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZIC0gODIsIGBTT05BUiAke3RoaXMuc29uYXJDb29sZG93bi50b0ZpeGVkKDEpfXNgLCAnIzdkZDNmYycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNvbmFyQ29vbGRvd24gPSBTT05BUl9DT09MRE9XTjtcbiAgICB0aGlzLnNvbmFyUmV2ZWFsVGltZXIgPSBTT05BUl9SRVZFQUxfRFVSQVRJT047XG4gICAgdGhpcy5zb25hclB1bHNlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMucGxheWVyWCxcbiAgICAgIHk6IHRoaXMucGxheWVyWSAtIDMyLFxuICAgICAgcmFkaXVzOiAyNCxcbiAgICAgIG1heFJhZGl1czogU09OQVJfTUFYX1JBRElVUyxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgIH0pO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc29uYXInLCAwLjc1KTtcblxuICAgIGxldCByZXZlYWxlZCA9IDA7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZLCBuLngsIG4ueSkgPD0gU09OQVJfTUFYX1JBRElVUykge1xuICAgICAgICBpZiAobi5zdWJTdXJmYWNlICYmICFuLnJldmVhbGVkKSB7XG4gICAgICAgICAgbi5yZXZlYWxlZCA9IHRydWU7XG4gICAgICAgICAgcmV2ZWFsZWQrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAocmV2ZWFsZWQgPiAwKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IHJldmVhbGVkICogNjA7XG4gICAgICB0aGlzLmNyZWRpdHMgKz0gcmV2ZWFsZWQgKiA0MDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSA4NiwgYFNPTkFSIFJFVkVBTEVEICR7cmV2ZWFsZWR9IEhJRERFTiBTUE9UUyFgLCAnIzIyZDNlZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZIC0gODYsICdTT05BUiBTV0VFUCBBQ1RJVkUnLCAnIzIyZDNlZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJ5VXBncmFkZVJhZGFyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgaWYgKHRoaXMucmFkYXJMZXZlbCA+PSAzKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZIC0gODYsICdSQURBUiBNQVggTEVWRUwnLCAnIzM4YmRmOCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjb3N0ID0gUkFEQVJfVVBHUkFERV9DT1NUU1t0aGlzLnJhZGFyTGV2ZWxdO1xuICAgIGlmICh0aGlzLmNyZWRpdHMgPCBjb3N0KSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZIC0gODYsIGBORUVEIFx1MjZBMSR7Y29zdH0gQ1JFRElUU2AsICcjZmJiZjI0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY3JlZGl0cyAtPSBjb3N0O1xuICAgIHRoaXMucmFkYXJMZXZlbCsrO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfdXBncmFkZScsIDAuNzUpO1xuICAgIHRoaXMuc2hvd0Jhbm5lcihgU0NBTk5FUiBSQURBUiBVUEdSQURFRCBUTyBMViAke3RoaXMucmFkYXJMZXZlbH0hIFJBTkdFICR7UkFEQVJfUkFOR0VTW3RoaXMucmFkYXJMZXZlbCAtIDFdfW1gLCAyLjYpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQWN0aW9uUG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGlvbkxvY2tUaW1lciA9IDAuNDI7XG4gICAgdGhpcy5wbGF5RW5naW5lZXJBbmltKCdlbmdpbmVlcl9hY3Rpb24nLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FbGVjdHJvbkNhc2NhZGUobm9kZTogQnJpZGdlTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXG4gICAgICB7IHg6IG5vZGUueCAtIDExMCwgeTogbm9kZS55IH0sXG4gICAgICB7IHg6IG5vZGUueCArIDExMCwgeTogbm9kZS55IH0sXG4gICAgICB7IHg6IG5vZGUueCwgeTogbm9kZS50aWVyID09PSAndXBwZXInID8gTE9XRVJfTk9ERV9ZIDogVVBQRVJfTk9ERV9ZIH0sXG4gICAgICB7IHg6IG5vZGUueCAtIDY1LCB5OiBERUNLX1kgKyAzNCB9LFxuICAgICAgeyB4OiBub2RlLnggKyA2NSwgeTogREVDS19ZICsgMzQgfSxcbiAgICBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgdGd0ID0gdGFyZ2V0c1tpICUgdGFyZ2V0cy5sZW5ndGhdO1xuICAgICAgdGhpcy5lbGVjdHJvbnMucHVzaCh7XG4gICAgICAgIHg6IG5vZGUueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICB5OiBub2RlLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCxcbiAgICAgICAgdHg6IHRndC54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIHR5OiB0Z3QueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICB0OiAwLFxuICAgICAgICBzcGVlZDogMS40ICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gMHhlMGYyZmUgOiAweDM4YmRmOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MGQxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodHh0KTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7IG9iajogdHh0LCB2eTogLTM0LCBsaWZlOiAxLjM1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKG1zZzogc3RyaW5nLCBkdXJhdGlvbiA9IDIuOCk6IHZvaWQge1xuICAgIHRoaXMuaHVkLmJhbm5lclRleHQuc2V0VGV4dChtc2cpO1xuICAgIHRoaXMuaHVkLmJhbm5lckJnLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5odWQuYmFubmVyVGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuYmFubmVyVGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Sb2d1ZUJhcmdlKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldFBpZXIgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIFBJRVJfWC5sZW5ndGggLSAxKTtcbiAgICBjb25zdCBkaXI6IDEgfCAtMSA9IHRhcmdldFBpZXIgPCAyID8gMSA6IHRhcmdldFBpZXIgPiAyID8gLTEgOiBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xO1xuICAgIGNvbnN0IHN0YXJ0WCA9IGRpciA9PT0gMSA/IC0xODAgOiBXT1JMRF9XSURUSCArIDE4MDtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHN0YXJ0WCwgV0FURVJfWSAtIDEyLCAnYmFyZ2UnKVxuICAgICAgLnNldERpc3BsYXlTaXplKDIzMCwgMTE1KVxuICAgICAgLnNldEZsaXBYKGRpciA9PT0gLTEpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNwcml0ZSk7XG5cbiAgICB0aGlzLmJhcmdlcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRCYXJnZUlkKyssXG4gICAgICB0YXJnZXRQaWVySW5kZXg6IHRhcmdldFBpZXIsXG4gICAgICBkaXJlY3Rpb246IGRpcixcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IFdBVEVSX1kgLSAxMixcbiAgICAgIHNwZWVkOiAxNjUgKyB0aGlzLndhdmVJbmRleCAqIDE4LFxuICAgICAgd2FybmluZ1RpbWVyOiAyLjAsXG4gICAgICBpbXBhY3RlZDogZmFsc2UsXG4gICAgICByZXRyZWF0VGltZXI6IDAsXG4gICAgICBzcHJpdGUsXG4gICAgfSk7XG5cbiAgICB0aGlzLnNob3dCYW5uZXIoYFx1MjZBMCBST0dVRSBCQVJHRSBJTkJPVU5EIFx1MjE5MiBQSUVSIDAke3RhcmdldFBpZXIgKyAxfSEgRE9ER0UgTE9XRVIgRk9PVElORyFgLCAzLjIpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVCYXJnZUltcGFjdChiYXJnZTogUm9ndWVCYXJnZSk6IHZvaWQge1xuICAgIGJhcmdlLmltcGFjdGVkID0gdHJ1ZTtcbiAgICBiYXJnZS5yZXRyZWF0VGltZXIgPSAyLjQ7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMzgwLCAwLjAxMik7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9iYXJnZV9jcmFzaCcsIDAuODUpO1xuXG4gICAgY29uc3QgcGllclggPSBQSUVSX1hbYmFyZ2UudGFyZ2V0UGllckluZGV4XTtcbiAgICBjb25zdCBsb3dlck5vZGUgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4ucGllckluZGV4ID09PSBiYXJnZS50YXJnZXRQaWVySW5kZXggJiYgbi50aWVyID09PSAnbG93ZXInKTtcbiAgICBpZiAobG93ZXJOb2RlKSB7XG4gICAgICBjb25zdCBrbm9ja2VkQW5vZGUgPSBsb3dlck5vZGUuYW5vZGUgIT09ICdub25lJztcbiAgICAgIGxvd2VyTm9kZS5hbm9kZSA9ICdub25lJztcbiAgICAgIGxvd2VyTm9kZS5hbm9kZUNoYXJnZSA9IDA7XG4gICAgICBsb3dlck5vZGUuZXhwb3NlZFRpbWVyID0gMTY7XG4gICAgICBsb3dlck5vZGUuYWN0aXZlQ29ycm9zaW9uID0gdHJ1ZTtcbiAgICAgIGxvd2VyTm9kZS5zZXZlcml0eSA9ICdzZXZlcmUnO1xuICAgICAgbG93ZXJOb2RlLnJldmVhbGVkID0gdHJ1ZTtcbiAgICAgIGxvd2VyTm9kZS5jb3Jyb3Npb24gPSBNYXRoLm1pbigxMDAsIGxvd2VyTm9kZS5jb3Jyb3Npb24gKyAyNCk7XG4gICAgICBsb3dlck5vZGUuZmxhc2hUaW1lciA9IDAuNztcbiAgICAgIHRoaXMuYW5vZGVTcHJpdGVzLmdldChsb3dlck5vZGUuaWQpPy5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgcGllclgsXG4gICAgICAgIExPV0VSX05PREVfWSAtIDQ4LFxuICAgICAgICBrbm9ja2VkQW5vZGUgPyAnQkFSR0UgSElUISBBTk9ERSBLTk9DS0VEIE9GRiEnIDogJ0JBUkdFIElNUEFDVCEgRVhQT1NFRCBTVEVFTCEnLFxuICAgICAgICAnI2Y4NzE3MSdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmludGVncml0eSAtIDcpO1xuXG4gICAgaWYgKE1hdGguYWJzKHRoaXMucGxheWVyWCAtIHBpZXJYKSA8IDc1ICYmIHRoaXMucGxheWVyWSA+IExPV0VSX05PREVfWSAtIDU1KSB7XG4gICAgICB0aGlzLnN0dW5UaW1lciA9IDEuMjU7XG4gICAgICB0aGlzLnBsYXllclkgPSBNYXRoLm1heChERUNLX1ksIHRoaXMucGxheWVyWSAtIDcwKTtcbiAgICAgIHRoaXMucGxheUVuZ2luZWVyQW5pbSgnZW5naW5lZXJfaHVydCcsIHRydWUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSAtIDgyLCAnS05PQ0tFRCBCQUNLIScsICcjZmI3MTg1Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWFkR2FtZXBhZEF4ZXMoKTogeyBkeDogbnVtYmVyOyBkeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlcyA9IHsgZHg6IDAsIGR5OiAwIH07XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgICAgaWYgKCFwYWQpIHJldHVybiByZXM7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjI1KSByZXMuZHggPSBwYWQuYXhlc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMjUpIHJlcy5keSA9IHBhZC5heGVzWzFdO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgcmVzLmR4ID0gLTE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSByZXMuZHggPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgcmVzLmR5ID0gLTE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkKSByZXMuZHkgPSAxO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICAgIHJldHVybiByZXM7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5za3lUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiAoMTIgKyB0aGlzLndhdmVJbmRleCAqIDQpO1xuICAgIHRoaXMub2NlYW5UaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiAoNDYgKyB0aGlzLndhdmVJbmRleCAqIDEwKTtcbiAgICB0aGlzLm9jZWFuVGlsZS55ID0gV0FURVJfWSAtIDEyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi40KSAqICg0ICsgdGhpcy53YXZlSW5kZXgpO1xuXG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJhbm5lclRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmh1ZC5iYW5uZXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5odWQuYmFubmVyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnJlbmRlcldvcmxkRWZmZWN0cyhkdCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB3YXZlID0gV0FWRVNbdGhpcy53YXZlSW5kZXhdO1xuXG4gICAgdGhpcy5zb25hckNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zb25hckNvb2xkb3duIC0gZHQpO1xuICAgIHRoaXMuc29uYXJSZXZlYWxUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc29uYXJSZXZlYWxUaW1lciAtIGR0KTtcbiAgICB0aGlzLnNlYWxhbnRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc2VhbGFudENvb2xkb3duIC0gZHQpO1xuICAgIHRoaXMuYWN0aW9uTG9ja1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5hY3Rpb25Mb2NrVGltZXIgLSBkdCk7XG4gICAgdGhpcy5zdHVuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN0dW5UaW1lciAtIGR0KTtcblxuICAgIGNvbnN0IGZvZ1dhdmVNb2QgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjIyKSAqIDAuMTQ7XG4gICAgY29uc3QgZGVzaXJlZEZvZyA9IFBoYXNlci5NYXRoLkNsYW1wKHdhdmUuZm9nVGFyZ2V0ICsgZm9nV2F2ZU1vZCwgMC4wNCwgMC43OCk7XG4gICAgdGhpcy5mb2dEZW5zaXR5ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuZm9nRGVuc2l0eSwgZGVzaXJlZEZvZywgZHQgKiAwLjcpO1xuXG4gICAgaWYgKHRoaXMud2F2ZUluZGV4ID49IDMgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMC4xMikge1xuICAgICAgdGhpcy5saWdodG5pbmdBbHBoYSA9IDAuNDU7XG4gICAgfVxuICAgIHRoaXMubGlnaHRuaW5nQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmxpZ2h0bmluZ0FscGhhIC0gZHQgKiAxLjgpO1xuXG4gICAgdGhpcy51cGRhdGVQbGF5ZXIoZHQpO1xuXG4gICAgdGhpcy53YXZlVGltZUxlZnQgLT0gZHQ7XG4gICAgaWYgKHRoaXMud2F2ZVRpbWVMZWZ0IDw9IDApIHtcbiAgICAgIGlmICh0aGlzLndhdmVJbmRleCA8IFdBVkVTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy53YXZlSW5kZXgrKztcbiAgICAgICAgdGhpcy5iZXN0V2F2ZSA9IE1hdGgubWF4KHRoaXMuYmVzdFdhdmUsIHRoaXMud2F2ZUluZGV4ICsgMSk7XG4gICAgICAgIGNvbnN0IG5leHRXYXZlID0gV0FWRVNbdGhpcy53YXZlSW5kZXhdO1xuICAgICAgICB0aGlzLndhdmVUaW1lTGVmdCA9IG5leHRXYXZlLmR1cmF0aW9uO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICAgICAgdGhpcy5jcmVkaXRzICs9IDE1MDtcbiAgICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuaW50ZWdyaXR5ICsgMTIpO1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3VwZ3JhZGUnLCAwLjcpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoYFdBVkUgJHtuZXh0V2F2ZS53YXZlfTogJHtuZXh0V2F2ZS5uYW1lfSEgKzE1MFx1MjZBMWAsIDMuNCk7XG4gICAgICAgIHNhdmVSZWNvcmRzKHRoaXMuYnVpbGRSZWNvcmQoKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZpbmlzaFJ1bigndmljdG9yeScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jb3Jyb3Npb25TcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmNvcnJvc2lvblNwYXduVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5jb3Jyb3Npb25TcGF3blRpbWVyID0gd2F2ZS5jb3Jyb3Npb25JbnRlcnZhbDtcbiAgICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gIW4uYWN0aXZlQ29ycm9zaW9uICYmIG4uYW5vZGUgPT09ICdub25lJyk7XG4gICAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IHBpY2sgPSBjYW5kaWRhdGVzW1BoYXNlci5NYXRoLkJldHdlZW4oMCwgY2FuZGlkYXRlcy5sZW5ndGggLSAxKV07XG4gICAgICAgIGNvbnN0IHNldmVyaXR5OiAnbW9kZXJhdGUnIHwgJ3NldmVyZScgPVxuICAgICAgICAgIE1hdGgucmFuZG9tKCkgPCB3YXZlLnNldmVyZUNoYW5jZSA/ICdzZXZlcmUnIDogJ21vZGVyYXRlJztcbiAgICAgICAgY29uc3Qgc3ViU3VyZmFjZSA9IE1hdGgucmFuZG9tKCkgPCB3YXZlLnN1YlN1cmZhY2VDaGFuY2U7XG4gICAgICAgIHRoaXMuaWduaXRlTm9kZShwaWNrLCBzZXZlcml0eSwgc3ViU3VyZmFjZSwgMTApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh3YXZlLmJhcmdlSW50ZXJ2YWwgPCAxMDApIHtcbiAgICAgIHRoaXMuYmFyZ2VTcGF3blRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYmFyZ2VTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5iYXJnZVNwYXduVGltZXIgPSB3YXZlLmJhcmdlSW50ZXJ2YWw7XG4gICAgICAgIHRoaXMuc3Bhd25Sb2d1ZUJhcmdlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmFyZ2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5iYXJnZXNbaV07XG4gICAgICBpZiAoIWIuaW1wYWN0ZWQpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0WCA9IFBJRVJfWFtiLnRhcmdldFBpZXJJbmRleF0gLSBiLmRpcmVjdGlvbiAqIDExNTtcbiAgICAgICAgYi54ICs9IGIuZGlyZWN0aW9uICogYi5zcGVlZCAqIGR0O1xuICAgICAgICBpZiAoKGIuZGlyZWN0aW9uID09PSAxICYmIGIueCA+PSB0YXJnZXRYKSB8fCAoYi5kaXJlY3Rpb24gPT09IC0xICYmIGIueCA8PSB0YXJnZXRYKSkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlQmFyZ2VJbXBhY3QoYik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGIucmV0cmVhdFRpbWVyIC09IGR0O1xuICAgICAgICBiLnggLT0gYi5kaXJlY3Rpb24gKiA3NSAqIGR0O1xuICAgICAgICBpZiAoYi5zcHJpdGUpIGIuc3ByaXRlLnNldEFscGhhKE1hdGgubWF4KDAsIGIucmV0cmVhdFRpbWVyIC8gMi40KSk7XG4gICAgICAgIGlmIChiLnJldHJlYXRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgYi5zcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLmJhcmdlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChiLnNwcml0ZSkge1xuICAgICAgICBiLnNwcml0ZS5zZXRQb3NpdGlvbihiLngsIGIueSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuNSArIGIuaWQpICogNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcmFkYXJSYW5nZSA9IFJBREFSX1JBTkdFU1t0aGlzLnJhZGFyTGV2ZWwgLSAxXTtcbiAgICBsZXQgY3JpdGljYWxDb3VudCA9IDA7XG4gICAgbGV0IGludGVncml0eURyYWluID0gMDtcblxuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBuLmNhc2NhZGVUaW1lciA9IE1hdGgubWF4KDAsIG4uY2FzY2FkZVRpbWVyIC0gZHQpO1xuICAgICAgbi5mbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgbi5mbGFzaFRpbWVyIC0gZHQpO1xuICAgICAgbi5zZWFsYW50VGltZXIgPSBNYXRoLm1heCgwLCBuLnNlYWxhbnRUaW1lciAtIGR0KTtcbiAgICAgIG4uZXhwb3NlZFRpbWVyID0gTWF0aC5tYXgoMCwgbi5leHBvc2VkVGltZXIgLSBkdCk7XG5cbiAgICAgIGlmIChuLnN1YlN1cmZhY2UgJiYgIW4ucmV2ZWFsZWQpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSAyNiwgbi54LCBuLnkpO1xuICAgICAgICBpZiAoZGlzdCA8PSByYWRhclJhbmdlKSB7XG4gICAgICAgICAgbi5yZXZlYWxlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChuLngsIG4ueSAtIDQ0LCAnUkFEQVIgREVURUNURUQgU1VCLVNVUkZBQ0UgUlVTVCEnLCAnI2MwODRmYycpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChuLmFub2RlICE9PSAnbm9uZScpIHtcbiAgICAgICAgY29uc3QgZHVyID0gbi5hbm9kZSA9PT0gJ3puJyA/IFpJTkNfRFVSQVRJT04gOiBNQUdORVNJVU1fRFVSQVRJT047XG4gICAgICAgIGNvbnN0IGxvYWRNdWx0ID0gbi5hY3RpdmVDb3Jyb3Npb24gPyAxLjAgOiAwLjM1O1xuICAgICAgICBuLmFub2RlQ2hhcmdlID0gTWF0aC5tYXgoMCwgbi5hbm9kZUNoYXJnZSAtICgxMDAgLyBkdXIpICogbG9hZE11bHQgKiBkdCk7XG5cbiAgICAgICAgY29uc3QgYW5vZGVTcHJpdGUgPSB0aGlzLmFub2RlU3ByaXRlcy5nZXQobi5pZCk7XG4gICAgICAgIGlmIChhbm9kZVNwcml0ZSkge1xuICAgICAgICAgIGFub2RlU3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgICAgY29uc3Qgc2NhbGVSYXRpbyA9IDAuNiArIDAuNCAqIChuLmFub2RlQ2hhcmdlIC8gMTAwKTtcbiAgICAgICAgICBhbm9kZVNwcml0ZS5zZXREaXNwbGF5U2l6ZSg0NCAqIHNjYWxlUmF0aW8sIDQ0ICogc2NhbGVSYXRpbyk7XG4gICAgICAgICAgYW5vZGVTcHJpdGUuc2V0QWxwaGEobi5hbm9kZUNoYXJnZSA8IDIwID8gMC41NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDE0KSAqIDAuMzUgOiAxKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChuLmFub2RlQ2hhcmdlIDw9IDApIHtcbiAgICAgICAgICBuLmFub2RlID0gJ25vbmUnO1xuICAgICAgICAgIGFub2RlU3ByaXRlPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG4ueCwgbi55IC0gNDIsICdBTk9ERSBERVBMRVRFRCEnLCAnI2ZiOTIzYycpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChuLmFjdGl2ZUNvcnJvc2lvbikge1xuICAgICAgICBjb25zdCBoYXNGdWxsUHJvdGVjdGlvbiA9XG4gICAgICAgICAgbi5hbm9kZSA9PT0gJ21nJyB8fCAobi5hbm9kZSA9PT0gJ3puJyAmJiBuLnNldmVyaXR5ID09PSAnbW9kZXJhdGUnKTtcbiAgICAgICAgY29uc3QgaGFzUGFydGlhbFByb3RlY3Rpb24gPSBuLmFub2RlID09PSAnem4nICYmIG4uc2V2ZXJpdHkgPT09ICdzZXZlcmUnO1xuXG4gICAgICAgIGlmIChoYXNGdWxsUHJvdGVjdGlvbikge1xuICAgICAgICAgIG4uY29ycm9zaW9uID0gTWF0aC5tYXgoMCwgbi5jb3Jyb3Npb24gLSA2LjUgKiBkdCk7XG4gICAgICAgICAgaWYgKG4uY29ycm9zaW9uIDw9IDApIHtcbiAgICAgICAgICAgIG4uYWN0aXZlQ29ycm9zaW9uID0gZmFsc2U7XG4gICAgICAgICAgICBuLnN1YlN1cmZhY2UgPSBmYWxzZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgbGV0IHJhdGUgPSB3YXZlLmNvcnJvc2lvblJhdGUgKiAobi5zZXZlcml0eSA9PT0gJ3NldmVyZScgPyAxLjMyIDogMC45KTtcbiAgICAgICAgICBpZiAoaGFzUGFydGlhbFByb3RlY3Rpb24pIHJhdGUgKj0gMC41NTtcbiAgICAgICAgICBpZiAobi5leHBvc2VkVGltZXIgPiAwKSByYXRlICo9IDEuNzU7XG4gICAgICAgICAgaWYgKG4uc2VhbGFudFRpbWVyID4gMCkgcmF0ZSAqPSBTRUFMQU5UX1NMT1dfRkFDVE9SO1xuICAgICAgICAgIG4uY29ycm9zaW9uID0gTWF0aC5taW4oMTAwLCBuLmNvcnJvc2lvbiArIHJhdGUgKiBkdCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKG4uY29ycm9zaW9uID49IEFMQVJNX1RIUkVTSE9MRCkgY3JpdGljYWxDb3VudCsrO1xuICAgICAgaWYgKG4uY29ycm9zaW9uID49IDkwKSBpbnRlZ3JpdHlEcmFpbiArPSBkdCAqIChuLmNvcnJvc2lvbiA+PSAxMDAgPyAzLjIgOiAxLjEpO1xuICAgIH1cblxuICAgIGlmIChjcml0aWNhbENvdW50ID4gMCkgYXVkaW9NYW5hZ2VyLnBsYXlBbGFybSh0aGlzKTtcbiAgICBpZiAoaW50ZWdyaXR5RHJhaW4gPiAwKSB0aGlzLmludGVncml0eSA9IE1hdGgubWF4KDAsIHRoaXMuaW50ZWdyaXR5IC0gaW50ZWdyaXR5RHJhaW4pO1xuICAgIGlmICh0aGlzLmludGVncml0eSA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaFJ1bignZ2FtZW92ZXInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNjb3JlICs9IGR0ICogKDMgKyB0aGlzLndhdmVJbmRleCk7XG5cbiAgICB0aGlzLnJlbmRlcldvcmxkRWZmZWN0cyhkdCk7XG4gICAgdGhpcy51cGRhdGVIdWQoY3JpdGljYWxDb3VudCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXllcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZ3AgPSB0aGlzLnJlYWRHYW1lcGFkQXhlcygpO1xuICAgIGxldCBkeCA9IGdwLmR4O1xuICAgIGxldCBkeSA9IGdwLmR5O1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5hPy5pc0Rvd24pIGR4ID0gLTE7XG4gICAgZWxzZSBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5kPy5pc0Rvd24pIGR4ID0gMTtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLmtleXM/Lnc/LmlzRG93bikgZHkgPSAtMTtcbiAgICBlbHNlIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5cz8ucz8uaXNEb3duKSBkeSA9IDE7XG5cbiAgICBpZiAodGhpcy5zdHVuVGltZXIgPiAwKSB7XG4gICAgICBkeCA9IDA7XG4gICAgICBkeSA9IDA7XG4gICAgfVxuXG4gICAgbGV0IGNsb3Nlc3RQaWVySWR4ID0gMDtcbiAgICBsZXQgY2xvc2VzdFBpZXJEaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBQSUVSX1gubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmFicyh0aGlzLnBsYXllclggLSBQSUVSX1hbaV0pO1xuICAgICAgaWYgKGQgPCBjbG9zZXN0UGllckRpc3QpIHtcbiAgICAgICAgY2xvc2VzdFBpZXJEaXN0ID0gZDtcbiAgICAgICAgY2xvc2VzdFBpZXJJZHggPSBpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5yYXBwZWxsaW5nKSB7XG4gICAgICB0aGlzLnBsYXllclggPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgdGhpcy5wbGF5ZXJYICsgZHggKiBQTEFZRVJfUlVOX1NQRUVEICogZHQsXG4gICAgICAgIDExMCxcbiAgICAgICAgV09STERfV0lEVEggLSAxMTBcbiAgICAgICk7XG4gICAgICB0aGlzLnBsYXllclkgPSBERUNLX1k7XG5cbiAgICAgIGlmIChkeCAhPT0gMCkge1xuICAgICAgICB0aGlzLnBsYXllckZhY2luZyA9IGR4ID4gMCA/IDEgOiAtMTtcbiAgICAgIH1cblxuICAgICAgaWYgKGR5ID4gMC4yICYmIGNsb3Nlc3RQaWVyRGlzdCA8PSBQSUVSX1NOQVBfUkFESVVTKSB7XG4gICAgICAgIHRoaXMucmFwcGVsbGluZyA9IHRydWU7XG4gICAgICAgIHRoaXMucmFwcGVsUGllckluZGV4ID0gY2xvc2VzdFBpZXJJZHg7XG4gICAgICAgIHRoaXMucGxheWVyWCA9IFBJRVJfWFtjbG9zZXN0UGllcklkeF07XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHBpZXJYID0gUElFUl9YW3RoaXMucmFwcGVsUGllckluZGV4XTtcbiAgICAgIHRoaXMucGxheWVyWCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnBsYXllclgsIHBpZXJYLCBNYXRoLm1pbigxLCBkdCAqIDE2KSk7XG4gICAgICB0aGlzLnBsYXllclkgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgdGhpcy5wbGF5ZXJZICsgZHkgKiBQTEFZRVJfUkFQUEVMX1NQRUVEICogZHQsXG4gICAgICAgIERFQ0tfWSxcbiAgICAgICAgTE9XRVJfTk9ERV9ZICsgMjZcbiAgICAgICk7XG5cbiAgICAgIGlmICh0aGlzLnBsYXllclkgPD0gREVDS19ZICsgMyAmJiAoZHkgPCAwIHx8IE1hdGguYWJzKGR4KSA+IDAuMjUpKSB7XG4gICAgICAgIHRoaXMucGxheWVyWSA9IERFQ0tfWTtcbiAgICAgICAgdGhpcy5yYXBwZWxsaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wbGF5ZXIuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkpO1xuICAgIHRoaXMucGxheWVyLnNldEZsaXBYKHRoaXMucGxheWVyRmFjaW5nID09PSAtMSk7XG5cbiAgICBpZiAodGhpcy5zdHVuVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnBsYXlFbmdpbmVlckFuaW0oJ2VuZ2luZWVyX2h1cnQnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aW9uTG9ja1RpbWVyIDw9IDApIHtcbiAgICAgIGlmICh0aGlzLnJhcHBlbGxpbmcpIHtcbiAgICAgICAgdGhpcy5wbGF5RW5naW5lZXJBbmltKCdlbmdpbmVlcl9jbGltYicpO1xuICAgICAgICBpZiAodGhpcy5oYXNWaWRlb0FuaW1zICYmIHRoaXMucGxheWVyLmFuaW1zKSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXIuYW5pbXMudGltZVNjYWxlID0gTWF0aC5hYnMoZHkpID4gMC4xNSA/IDEuMTUgOiAwLjEyO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKE1hdGguYWJzKGR4KSA+IDAuMTUpIHtcbiAgICAgICAgdGhpcy5wbGF5RW5naW5lZXJBbmltKCdlbmdpbmVlcl9ydW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGxheUVuZ2luZWVyQW5pbSgnZW5naW5lZXJfaWRsZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG5lYXIgPSB0aGlzLmZpbmROZWFyZXN0Tm9kZShOT0RFX0lOVEVSQUNUX1JBRElVUyArIDIwKTtcbiAgICBpZiAobmVhciAmJiAobmVhci5zY2FubmVkIHx8IG5lYXIucmV2ZWFsZWQpKSB7XG4gICAgICB0aGlzLmFjdGl2ZU5vZGVJZCA9IG5lYXIuaWQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3JsZEVmZmVjdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud29ybGRHZnguY2xlYXIoKTtcbiAgICB0aGlzLnJvcGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5mb2dHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHJhZGFyUmFuZ2UgPSBSQURBUl9SQU5HRVNbdGhpcy5yYWRhckxldmVsIC0gMV07XG4gICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC4yNCk7XG4gICAgdGhpcy53b3JsZEdmeC5zdHJva2VDaXJjbGUodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSAyOCwgcmFkYXJSYW5nZSk7XG5cbiAgICBpZiAodGhpcy5yYXBwZWxsaW5nKSB7XG4gICAgICBjb25zdCBhbmNob3JYID0gUElFUl9YW3RoaXMucmFwcGVsUGllckluZGV4XTtcbiAgICAgIHRoaXMucm9wZUdmeC5saW5lU3R5bGUoMywgMHhjYmQ1ZTEsIDAuOSk7XG4gICAgICB0aGlzLnJvcGVHZngubGluZUJldHdlZW4oYW5jaG9yWCwgREVDS19ZICsgNCwgdGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSA0Nik7XG4gICAgICB0aGlzLnJvcGVHZnguZmlsbFN0eWxlKDB4ZmJiZjI0LCAxKTtcbiAgICAgIHRoaXMucm9wZUdmeC5maWxsQ2lyY2xlKGFuY2hvclgsIERFQ0tfWSArIDQsIDUpO1xuICAgIH1cblxuICAgIGNvbnN0IHNvbmFyQWN0aXZlID0gdGhpcy5zb25hclJldmVhbFRpbWVyID4gMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5ub2RlTGFiZWxzLmdldChuLmlkKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBuLmlkID09PSB0aGlzLmFjdGl2ZU5vZGVJZDtcblxuICAgICAgaWYgKHNvbmFyQWN0aXZlKSB7XG4gICAgICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDIsIDB4MjJkM2VlLCAwLjQ1KTtcbiAgICAgICAgdGhpcy53b3JsZEdmeC5zdHJva2VSZWN0KG4ueCAtIDQyLCBuLnkgLSAyOCwgODQsIDU2KTtcbiAgICAgIH1cblxuICAgICAgaWYgKG4uc3ViU3VyZmFjZSAmJiAhbi5yZXZlYWxlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuMiArIDAuMTUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1ICsgbi5pZCk7XG4gICAgICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDIsIDB4YzA4NGZjLCBwdWxzZSk7XG4gICAgICAgIHRoaXMud29ybGRHZnguc3Ryb2tlQ2lyY2xlKG4ueCwgbi55LCAyMCk7XG4gICAgICAgIGxibD8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAobi5jb3Jyb3Npb24gPiAxKSB7XG4gICAgICAgIGNvbnN0IHBjdCA9IG4uY29ycm9zaW9uIC8gMTAwO1xuICAgICAgICBjb25zdCBydXN0UmFkaXVzID0gMTYgKyBwY3QgKiAyODtcbiAgICAgICAgY29uc3QgcnVzdENvbG9yID0gbi5zZXZlcml0eSA9PT0gJ3NldmVyZScgPyAweGVhNTgwYyA6IDB4ZDk3NzA2O1xuICAgICAgICB0aGlzLndvcmxkR2Z4LmZpbGxTdHlsZShydXN0Q29sb3IsIDAuMjIgKyBwY3QgKiAwLjQ1KTtcbiAgICAgICAgdGhpcy53b3JsZEdmeC5maWxsQ2lyY2xlKG4ueCwgbi55LCBydXN0UmFkaXVzKTtcblxuICAgICAgICBpZiAobi5jb3Jyb3Npb24gPj0gQUxBUk1fVEhSRVNIT0xEKSB7XG4gICAgICAgICAgY29uc3QgYWxhcm1BbHBoYSA9IDAuNDUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTIpO1xuICAgICAgICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDMsIDB4ZWY0NDQ0LCBhbGFybUFscGhhKTtcbiAgICAgICAgICB0aGlzLndvcmxkR2Z4LnN0cm9rZUNpcmNsZShuLngsIG4ueSwgcnVzdFJhZGl1cyArIDgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChuLnNlYWxhbnRUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMi41LCAweGZkZTA0NywgMC43OCk7XG4gICAgICAgIHRoaXMud29ybGRHZnguc3Ryb2tlUm91bmRlZFJlY3Qobi54IC0gMzIsIG4ueSAtIDI0LCA2NCwgNDgsIDgpO1xuICAgICAgfVxuXG4gICAgICBpZiAobi5leHBvc2VkVGltZXIgPiAwICYmIG4uc2VhbGFudFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMiwgMHhmYjcxODUsIDAuNzUpO1xuICAgICAgICB0aGlzLndvcmxkR2Z4LnN0cm9rZUNpcmNsZShuLngsIG4ueSwgMjYpO1xuICAgICAgfVxuXG4gICAgICBpZiAobi5hbm9kZSAhPT0gJ25vbmUnKSB7XG4gICAgICAgIGNvbnN0IGdsb3dBID0gbi5jYXNjYWRlVGltZXIgPiAwID8gMC44NSA6IDAuMzUgKyAwLjE1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNiArIG4uaWQpO1xuICAgICAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MzhiZGY4LCBnbG93QSk7XG4gICAgICAgIHRoaXMud29ybGRHZnguc3Ryb2tlQ2lyY2xlKG4ueCwgbi55LCAyNCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDIsIDB4ZTBmMmZlLCAwLjg1KTtcbiAgICAgICAgdGhpcy53b3JsZEdmeC5zdHJva2VDaXJjbGUobi54LCBuLnksIDM0KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGxibCkge1xuICAgICAgICBpZiAobi5hY3RpdmVDb3Jyb3Npb24gfHwgbi5hbm9kZSAhPT0gJ25vbmUnIHx8IG4uZXhwb3NlZFRpbWVyID4gMCkge1xuICAgICAgICAgIGxldCB0YWcgPSAnJztcbiAgICAgICAgICBpZiAobi5hbm9kZSAhPT0gJ25vbmUnKSB7XG4gICAgICAgICAgICB0YWcgPSBgJHtuLmFub2RlLnRvVXBwZXJDYXNlKCl9ICR7TWF0aC5yb3VuZChuLmFub2RlQ2hhcmdlKX0lYDtcbiAgICAgICAgICAgIGxibC5zZXRDb2xvcignIzdkZDNmYycpO1xuICAgICAgICAgIH0gZWxzZSBpZiAobi5zY2FubmVkKSB7XG4gICAgICAgICAgICB0YWcgPSBuLnNldmVyaXR5ID09PSAnc2V2ZXJlJyA/IGBGZVx1MDBCM1x1MjA3QSAke01hdGgucm91bmQobi5jb3Jyb3Npb24pfSUgW01nXWAgOiBgRmVcdTAwQjJcdTIwN0EgJHtNYXRoLnJvdW5kKG4uY29ycm9zaW9uKX0lIFtabl1gO1xuICAgICAgICAgICAgbGJsLnNldENvbG9yKG4uY29ycm9zaW9uID49IEFMQVJNX1RIUkVTSE9MRCA/ICcjZmNhNWE1JyA6ICcjZmRiYTc0Jyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRhZyA9IGBSVVNUICR7TWF0aC5yb3VuZChuLmNvcnJvc2lvbil9JSBbU0NBTl1gO1xuICAgICAgICAgICAgbGJsLnNldENvbG9yKG4uY29ycm9zaW9uID49IEFMQVJNX1RIUkVTSE9MRCA/ICcjZmNhNWE1JyA6ICcjZmRlNjhhJyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGxibC5zZXRUZXh0KHRhZykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBsYmwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zb25hclB1bHNlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc29uYXJQdWxzZXNbaV07XG4gICAgICBwLnJhZGl1cyArPSBkdCAqIDYyMDtcbiAgICAgIHAuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcC5yYWRpdXMgLyBwLm1heFJhZGl1cyk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg0LCAweDIyZDNlZSwgcC5hbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMS41LCAweGUwZjJmZSwgcC5hbHBoYSAqIDAuNjUpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUocC54LCBwLnksIE1hdGgubWF4KDgsIHAucmFkaXVzIC0gMTgpKTtcbiAgICAgIGlmIChwLnJhZGl1cyA+PSBwLm1heFJhZGl1cykgdGhpcy5zb25hclB1bHNlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZWxlY3Ryb25zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBlID0gdGhpcy5lbGVjdHJvbnNbaV07XG4gICAgICBlLnQgKz0gZHQgKiBlLnNwZWVkO1xuICAgICAgaWYgKGUudCA+PSAxKSB7XG4gICAgICAgIHRoaXMuZWxlY3Ryb25zLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBjeCA9IFBoYXNlci5NYXRoLkxpbmVhcihlLngsIGUudHgsIGUudCk7XG4gICAgICBjb25zdCBjeSA9IFBoYXNlci5NYXRoLkxpbmVhcihlLnksIGUudHksIGUudCk7XG4gICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihlLngsIGUudHgsIE1hdGgubWF4KDAsIGUudCAtIDAuMTQpKTtcbiAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKGUueSwgZS50eSwgTWF0aC5tYXgoMCwgZS50IC0gMC4xNCkpO1xuICAgICAgY29uc3Qgaml0dGVyID0gTWF0aC5zaW4oZS50ICogMjggKyBpKSAqIDU7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjUsIGUuY29sb3IsIDEgLSBlLnQgKiAwLjcpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihweCwgcHkgKyBqaXR0ZXIgKiAwLjQsIGN4LCBjeSArIGppdHRlcik7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGUwZjJmZSwgMSAtIGUudCAqIDAuNSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoY3gsIGN5ICsgaml0dGVyLCAzKTtcbiAgICB9XG5cbiAgICBjb25zdCByYWluQ291bnQgPSBNYXRoLnJvdW5kKDE4ICsgV0FWRVNbdGhpcy53YXZlSW5kZXhdLnJhaW5JbnRlbnNpdHkgKiA0Nik7XG4gICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMS4yLCAweGJhZTZmZCwgMC4yMik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByYWluQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcnggPSAoaSAqIDYxICsgdGhpcy5lbGFwc2VkICogMjkwKSAlIFdPUkxEX1dJRFRIO1xuICAgICAgY29uc3QgcnkgPSAoaSAqIDg5ICsgdGhpcy5lbGFwc2VkICogNTkwKSAlIFdPUkxEX0hFSUdIVDtcbiAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4ocngsIHJ5LCByeCAtIDksIHJ5ICsgMjQpO1xuICAgIH1cblxuICAgIGNvbnN0IGVmZmVjdGl2ZUZvZyA9IHNvbmFyQWN0aXZlID8gdGhpcy5mb2dEZW5zaXR5ICogMC4yOCA6IHRoaXMuZm9nRGVuc2l0eTtcbiAgICBpZiAoZWZmZWN0aXZlRm9nID4gMC4wNSkge1xuICAgICAgdGhpcy5mb2dHZnguZmlsbFN0eWxlKDB4OTRiOGM4LCBlZmZlY3RpdmVGb2cgKiAwLjYyKTtcbiAgICAgIHRoaXMuZm9nR2Z4LmZpbGxSZWN0KDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuICAgICAgdGhpcy5mb2dHZnguZmlsbFN0eWxlKDB4MzhiZGY4LCAwLjA1KTtcbiAgICAgIHRoaXMuZm9nR2Z4LmZpbGxDaXJjbGUodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgLSAyNiwgcmFkYXJSYW5nZSAqIDAuODUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5saWdodG5pbmdBbHBoYSA+IDAuMDEpIHtcbiAgICAgIHRoaXMuZm9nR2Z4LmZpbGxTdHlsZSgweGUwZjJmZSwgdGhpcy5saWdodG5pbmdBbHBoYSk7XG4gICAgICB0aGlzLmZvZ0dmeC5maWxsUmVjdCgwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmdCA9IHRoaXMuZmxvYXRpbmdUZXh0c1tpXTtcbiAgICAgIGZ0LmxpZmUgLT0gZHQ7XG4gICAgICBmdC5vYmoueSArPSBmdC52eSAqIGR0O1xuICAgICAgZnQub2JqLnNldEFscGhhKE1hdGgubWluKDEsIGZ0LmxpZmUgKiAxLjQpKTtcbiAgICAgIGlmIChmdC5saWZlIDw9IDApIHtcbiAgICAgICAgZnQub2JqLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ1RleHRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiBIdWRSZWZzIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuXG4gICAgY29uc3QgaW50ZWdyaXR5QmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTY4LCAxMiwgMHgwZjFmMmQsIDAuOTIpLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuNyk7XG4gICAgY29uc3QgaW50ZWdyaXR5QmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxNjQsIDgsIDB4MjJjNTVlLCAxKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICBjb25zdCBpbnRlZ3JpdHlUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnQlJJREdFIDEwMCUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2YxZjVmOScsXG4gICAgICBzdHJva2U6ICcjMDQwZDE0JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KTtcblxuICAgIGNvbnN0IHdhdmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXQVZFIDEvNSBcdTIwMjIgQ09BU1RBTCBNSVNUIFx1MjAyMiAwOjM2Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMzFlZDgnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgY29uc3Qgc2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRSAwIFx1MjAyMiBcdTI2QTEwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMzFlZDgnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgY29uc3QgcmFkYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3QgYmFubmVyQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0NDAsIDI4LCAweDA3MTMxZSwgMC45KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmNTllMGIsIDAuOSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBiYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCByZWFkb3V0QmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyNjgsIDcwLCAweDA2MTMxZSwgMC44OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjc1KTtcbiAgICBjb25zdCByZWFkb3V0VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JFRE9YIFNDQU5ORVIgUkVBRFknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcbiAgICBjb25zdCByZWFkb3V0RXEgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FwcHJvYWNoIHBpZXIgJiBwcmVzcyBbRV0gU2NhbicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjFmNWY5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuICAgIGNvbnN0IHJlYWRvdXRBZHZpY2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1puOiBGZVx1MDBCMlx1MjA3QSAgfCAgTWc6IEZlXHUwMEIzXHUyMDdBJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICBjb25zdCBtdXRlQnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMzgsIDI4LCAweDBiMWMyYSwgMC45MilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjY1KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBtdXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIG11dGVCdG4ub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHB0ci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIGNvbnN0IG0gPSBhdWRpb01hbmFnZXIudG9nZ2xlTXV0ZSh0aGlzKTtcbiAgICAgIG11dGVMYWJlbC5zZXRUZXh0KG0gPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICBzYXZlUmVjb3Jkcyh0aGlzLmJ1aWxkUmVjb3JkKCkpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbXG4gICAgICBpbnRlZ3JpdHlCYXJCZyxcbiAgICAgIGludGVncml0eUJhckZpbGwsXG4gICAgICBpbnRlZ3JpdHlUZXh0LFxuICAgICAgd2F2ZVRleHQsXG4gICAgICBzY29yZVRleHQsXG4gICAgICByYWRhckdmeCxcbiAgICAgIGJhbm5lckJnLFxuICAgICAgYmFubmVyVGV4dCxcbiAgICAgIHJlYWRvdXRCZyxcbiAgICAgIHJlYWRvdXRUaXRsZSxcbiAgICAgIHJlYWRvdXRFcSxcbiAgICAgIHJlYWRvdXRBZHZpY2UsXG4gICAgICBtdXRlQnRuLFxuICAgICAgbXV0ZUxhYmVsLFxuICAgIF0pO1xuXG4gICAgY29uc3QgZGVmcyA9IFtcbiAgICAgIHsga2V5OiAnc2NhbicsIHRpdGxlOiAnU0NBTicsIHN1YjogJ1tFXScsIGNvbG9yOiAweDAyODRjNywgZm46ICgpID0+IHRoaXMudHJ5U2NhbigpIH0sXG4gICAgICB7IGtleTogJ3puJywgdGl0bGU6ICdabiBBTk9ERScsIHN1YjogJ1sxXSBGZVx1MDBCMlx1MjA3QScsIGNvbG9yOiAweDBmNzY2ZSwgZm46ICgpID0+IHRoaXMudHJ5Qm9sdEFub2RlKCd6bicpIH0sXG4gICAgICB7IGtleTogJ21nJywgdGl0bGU6ICdNZyBBTk9ERScsIHN1YjogJ1syXSBGZVx1MDBCM1x1MjA3QScsIGNvbG9yOiAweDAzNjlhMSwgZm46ICgpID0+IHRoaXMudHJ5Qm9sdEFub2RlKCdtZycpIH0sXG4gICAgICB7IGtleTogJ3NlYWwnLCB0aXRsZTogJ1NFQUxBTlQnLCBzdWI6ICdbM10gU2xvdycsIGNvbG9yOiAweGExNjIwNywgZm46ICgpID0+IHRoaXMudHJ5QXBwbHlTZWFsYW50KCkgfSxcbiAgICAgIHsga2V5OiAnc29uYXInLCB0aXRsZTogJ1NPTkFSJywgc3ViOiAnW1FdIEZvZycsIGNvbG9yOiAweDE1NWU3NSwgZm46ICgpID0+IHRoaXMudHJ5U29uYXJTd2VlcCgpIH0sXG4gICAgICB7IGtleTogJ3JhZGFyJywgdGl0bGU6ICdSQURBUisnLCBzdWI6ICdbVV0gXHUyNkExMjIwJywgY29sb3I6IDB4NGMxZDk1LCBmbjogKCkgPT4gdGhpcy50cnlVcGdyYWRlUmFkYXIoKSB9LFxuICAgIF07XG5cbiAgICBjb25zdCBhY3Rpb25CdXR0b25zID0gZGVmcy5tYXAoKGQpID0+IHtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCA4OCwgNDYsIGQuY29sb3IsIDAuOSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhiYWU2ZmQsIDAuNzUpXG4gICAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgZC50aXRsZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBkLnN1Yiwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGJnLm9uKCdwb2ludGVyZG93bicsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHB0ci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgICAgZC5mbigpO1xuICAgICAgfSk7XG4gICAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWwsIHN1Yl0pO1xuICAgICAgcmV0dXJuIHsga2V5OiBkLmtleSwgYmcsIGxhYmVsLCBzdWIgfTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgbXV0ZUJ0bi5zZXRTY3JvbGxGYWN0b3IoMCk7XG4gICAgZm9yIChjb25zdCBiIG9mIGFjdGlvbkJ1dHRvbnMpIGIuYmcuc2V0U2Nyb2xsRmFjdG9yKDApO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGludGVncml0eUJhckJnLFxuICAgICAgaW50ZWdyaXR5QmFyRmlsbCxcbiAgICAgIGludGVncml0eVRleHQsXG4gICAgICB3YXZlVGV4dCxcbiAgICAgIHNjb3JlVGV4dCxcbiAgICAgIHJhZGFyR2Z4LFxuICAgICAgYmFubmVyQmcsXG4gICAgICBiYW5uZXJUZXh0LFxuICAgICAgcmVhZG91dEJnLFxuICAgICAgcmVhZG91dFRpdGxlLFxuICAgICAgcmVhZG91dEVxLFxuICAgICAgcmVhZG91dEFkdmljZSxcbiAgICAgIG11dGVCdG4sXG4gICAgICBtdXRlTGFiZWwsXG4gICAgICBhY3Rpb25CdXR0b25zLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGxheW91dEFsbCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNvbnN0IHpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChoZWlnaHQgLyBXT1JMRF9IRUlHSFQsIDAuNjIsIDEuMjUpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGlmICh0aGlzLnVpQ2FtKSB7XG4gICAgICB0aGlzLnVpQ2FtLnNldFNpemUod2lkdGgsIGhlaWdodCk7XG4gICAgfVxuXG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDQ2MCB8fCB3aWR0aCA8IDg2MDtcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDE2IDogMjA7XG4gICAgY29uc3QgcGFkWSA9IGNvbXBhY3QgPyAxMiA6IDE2O1xuXG4gICAgLy8gVG9wLWxlZnQgSW50ZWdyaXR5IChjbGVhciBvZiBwaG9uZSB0b3AtbGVmdCBob3N0IFBsYXkgbWVudSlcbiAgICBjb25zdCBsZWZ0WCA9IGNvbXBhY3QgPyA1OCA6IHBhZFg7XG4gICAgdGhpcy5odWQuaW50ZWdyaXR5VGV4dC5zZXRQb3NpdGlvbihsZWZ0WCwgcGFkWSk7XG4gICAgdGhpcy5odWQuaW50ZWdyaXR5QmFyQmcuc2V0UG9zaXRpb24obGVmdFggKyA4NCwgcGFkWSArIDI4KTtcbiAgICB0aGlzLmh1ZC5pbnRlZ3JpdHlCYXJGaWxsLnNldFBvc2l0aW9uKGxlZnRYICsgMiwgcGFkWSArIDI4KTtcblxuICAgIC8vIFRvcC1jZW50ZXIgV2F2ZSArIE1pbmkgUmFkYXIgU3RyaXBcbiAgICB0aGlzLmh1ZC53YXZlVGV4dC5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIHBhZFkpO1xuXG4gICAgLy8gVG9wLXJpZ2h0IFNjb3JlICsgTXV0ZSArIFJlZG94IERpYWdub3N0aWNcbiAgICB0aGlzLmh1ZC5tdXRlQnRuLnNldFBvc2l0aW9uKHdpZHRoIC0gcGFkWCAtIDE5LCBwYWRZICsgMTQpO1xuICAgIHRoaXMuaHVkLm11dGVMYWJlbC5zZXRQb3NpdGlvbih3aWR0aCAtIHBhZFggLSAxOSwgcGFkWSArIDE0KTtcbiAgICB0aGlzLmh1ZC5zY29yZVRleHQuc2V0UG9zaXRpb24od2lkdGggLSBwYWRYIC0gNDQsIHBhZFkpO1xuXG4gICAgY29uc3Qgcm9ZID0gcGFkWSArIDM0O1xuICAgIHRoaXMuaHVkLnJlYWRvdXRCZy5zZXRQb3NpdGlvbih3aWR0aCAtIHBhZFggLSAxMzQsIHJvWSArIDM1KTtcbiAgICB0aGlzLmh1ZC5yZWFkb3V0VGl0bGUuc2V0UG9zaXRpb24od2lkdGggLSBwYWRYIC0gMTAsIHJvWSArIDcpO1xuICAgIHRoaXMuaHVkLnJlYWRvdXRFcS5zZXRQb3NpdGlvbih3aWR0aCAtIHBhZFggLSAxMCwgcm9ZICsgMjYpO1xuICAgIHRoaXMuaHVkLnJlYWRvdXRBZHZpY2Uuc2V0UG9zaXRpb24od2lkdGggLSBwYWRYIC0gMTAsIHJvWSArIDQ2KTtcblxuICAgIC8vIEV2ZW50IEJhbm5lciAoY2VudGVyZWQgY2xlYW5seSBiZWxvdyBtaW5pIHJhZGFyKVxuICAgIGNvbnN0IGJhbm5lclkgPSBwYWRZICsgKGNvbXBhY3QgPyA2OCA6IDc0KTtcbiAgICB0aGlzLmh1ZC5iYW5uZXJCZy5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGJhbm5lclkpO1xuICAgIHRoaXMuaHVkLmJhbm5lclRleHQuc2V0UG9zaXRpb24od2lkdGggLyAyLCBiYW5uZXJZKTtcblxuICAgIC8vIEJvdHRvbS1jZW50ZXIgQWN0aW9uIERvY2tcbiAgICBjb25zdCBidG5Db3VudCA9IHRoaXMuaHVkLmFjdGlvbkJ1dHRvbnMubGVuZ3RoO1xuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gTWF0aC5taW4oNzYsIE1hdGguZmxvb3IoKHdpZHRoIC0gMjEwKSAvIGJ0bkNvdW50KSkgOiA5NjtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ0IDogNDg7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCB0b3RhbFcgPSBidG5Db3VudCAqIGJ0blcgKyAoYnRuQ291bnQgLSAxKSAqIGdhcDtcbiAgICBjb25zdCBzdGFydFggPSB3aWR0aCAvIDIgLSB0b3RhbFcgLyAyICsgYnRuVyAvIDI7XG4gICAgY29uc3QgZG9ja1kgPSBoZWlnaHQgLSBwYWRZIC0gYnRuSCAvIDI7XG5cbiAgICB0aGlzLmh1ZC5hY3Rpb25CdXR0b25zLmZvckVhY2goKGIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnggPSBzdGFydFggKyBpZHggKiAoYnRuVyArIGdhcCk7XG4gICAgICBiLmJnLnNldFBvc2l0aW9uKGJ4LCBkb2NrWSkuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICAgIGIubGFiZWwuc2V0UG9zaXRpb24oYngsIGRvY2tZIC0gOCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgICBiLnN1Yi5zZXRQb3NpdGlvbihieCwgZG9ja1kgKyA5KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzlweCcgOiAnMTBweCcpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuaHVkLmVuZENvbnRhaW5lcikge1xuICAgICAgdGhpcy5yZWJ1aWxkRW5kT3ZlcmxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKGNyaXRpY2FsQ291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDQ2MCB8fCB3IDwgODYwO1xuICAgIGNvbnN0IHdhdmUgPSBXQVZFU1t0aGlzLndhdmVJbmRleF07XG4gICAgY29uc3Qgc2VjcyA9IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLndhdmVUaW1lTGVmdCkpO1xuICAgIGNvbnN0IG1tID0gTWF0aC5mbG9vcihzZWNzIC8gNjApO1xuICAgIGNvbnN0IHNzID0gU3RyaW5nKHNlY3MgJSA2MCkucGFkU3RhcnQoMiwgJzAnKTtcblxuICAgIHRoaXMuaHVkLmludGVncml0eVRleHQuc2V0VGV4dChgQlJJREdFICR7TWF0aC5yb3VuZCh0aGlzLmludGVncml0eSl9JWApO1xuICAgIGNvbnN0IGZpbGxXID0gTWF0aC5tYXgoMiwgTWF0aC5yb3VuZCgxNjQgKiAodGhpcy5pbnRlZ3JpdHkgLyAxMDApKSk7XG4gICAgdGhpcy5odWQuaW50ZWdyaXR5QmFyRmlsbC53aWR0aCA9IGZpbGxXO1xuICAgIHRoaXMuaHVkLmludGVncml0eUJhckZpbGwuc2V0RmlsbFN0eWxlKFxuICAgICAgdGhpcy5pbnRlZ3JpdHkgPiA1NSA/IDB4MjJjNTVlIDogdGhpcy5pbnRlZ3JpdHkgPiAyOCA/IDB4ZjU5ZTBiIDogMHhlZjQ0NDRcbiAgICApO1xuXG4gICAgdGhpcy5odWQud2F2ZVRleHQuc2V0VGV4dChgV0FWRSAke3dhdmUud2F2ZX0vJHtXQVZFUy5sZW5ndGh9IFx1MjAyMiAke3dhdmUubmFtZX0gXHUyMDIyICR7bW19OiR7c3N9YCk7XG4gICAgdGhpcy5odWQuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7TWF0aC5yb3VuZCh0aGlzLnNjb3JlKX0gXHUyMDIyIFx1MjZBMSR7TWF0aC5yb3VuZCh0aGlzLmNyZWRpdHMpfWApO1xuXG4gICAgY29uc3QgcmcgPSB0aGlzLmh1ZC5yYWRhckdmeDtcbiAgICByZy5jbGVhcigpO1xuICAgIGNvbnN0IHN0cmlwVyA9IDE5MDtcbiAgICBjb25zdCBzdHJpcEggPSAyMjtcbiAgICBjb25zdCBzeCA9IHcgLyAyIC0gc3RyaXBXIC8gMjtcbiAgICBjb25zdCBzeSA9IChjb21wYWN0ID8gMTIgOiAxNikgKyAzMDtcbiAgICByZy5maWxsU3R5bGUoMHgwNjEzMWUsIDAuODgpO1xuICAgIHJnLmZpbGxSb3VuZGVkUmVjdChzeCwgc3ksIHN0cmlwVywgc3RyaXBILCA1KTtcbiAgICByZy5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuNTUpO1xuICAgIHJnLnN0cm9rZVJvdW5kZWRSZWN0KHN4LCBzeSwgc3RyaXBXLCBzdHJpcEgsIDUpO1xuXG4gICAgZm9yIChsZXQgcCA9IDA7IHAgPCBQSUVSX1gubGVuZ3RoOyBwKyspIHtcbiAgICAgIGNvbnN0IHB4ID0gc3ggKyAyMiArIHAgKiAzNjtcbiAgICAgIGNvbnN0IHBOb2RlcyA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLnBpZXJJbmRleCA9PT0gcCk7XG4gICAgICBwTm9kZXMuZm9yRWFjaCgobiwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB5ID0gc3kgKyAoaWR4ID09PSAwID8gNyA6IDE1KTtcbiAgICAgICAgbGV0IGNvbCA9IDB4NDc1NTY5O1xuICAgICAgICBpZiAobi5zdWJTdXJmYWNlICYmICFuLnJldmVhbGVkKSBjb2wgPSAweGE4NTVmNztcbiAgICAgICAgZWxzZSBpZiAobi5jb3Jyb3Npb24gPj0gQUxBUk1fVEhSRVNIT0xEKSBjb2wgPSAweGVmNDQ0NDtcbiAgICAgICAgZWxzZSBpZiAobi5hY3RpdmVDb3Jyb3Npb24gJiYgbi5hbm9kZSA9PT0gJ25vbmUnKSBjb2wgPSAweGY1OWUwYjtcbiAgICAgICAgZWxzZSBpZiAobi5hbm9kZSAhPT0gJ25vbmUnKSBjb2wgPSAweDM4YmRmODtcbiAgICAgICAgcmcuZmlsbFN0eWxlKGNvbCwgMSk7XG4gICAgICAgIHJnLmZpbGxDaXJjbGUocHgsIHB5LCAzLjIpO1xuICAgICAgfSk7XG4gICAgfVxuICAgIGNvbnN0IGVuZ05vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5wbGF5ZXJYIC0gMjAwKSAvIChXT1JMRF9XSURUSCAtIDQwMCksIDAsIDEpO1xuICAgIHJnLmZpbGxTdHlsZSgweGZlZjA4YSwgMSk7XG4gICAgcmcuZmlsbFRyaWFuZ2xlKFxuICAgICAgc3ggKyAxOCArIGVuZ05vcm0gKiAoc3RyaXBXIC0gMzYpLFxuICAgICAgc3kgKyAyLFxuICAgICAgc3ggKyAxNCArIGVuZ05vcm0gKiAoc3RyaXBXIC0gMzYpLFxuICAgICAgc3kgLSA0LFxuICAgICAgc3ggKyAyMiArIGVuZ05vcm0gKiAoc3RyaXBXIC0gMzYpLFxuICAgICAgc3kgLSA0XG4gICAgKTtcblxuICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IHRoaXMuYWN0aXZlTm9kZUlkKSA/PyB0aGlzLmZpbmROZWFyZXN0Tm9kZSgyMjApO1xuICAgIGlmIChub2RlKSB7XG4gICAgICBjb25zdCB0aWVyTGFiZWwgPSBub2RlLnRpZXIgPT09ICd1cHBlcicgPyAnVVBQRVIgR0lSREVSJyA6ICdTUExBU0ggRk9PVElORyc7XG4gICAgICBjb25zdCBpbmZvID0gUkVET1hfSU5GT1tub2RlLnNldmVyaXR5XTtcbiAgICAgIGlmIChub2RlLmFub2RlICE9PSAnbm9uZScpIHtcbiAgICAgICAgY29uc3QgYUVxID0gbm9kZS5hbm9kZSA9PT0gJ3puJyA/ICdabiBcdTIxOTIgWm5cdTAwQjJcdTIwN0EgKyAyZVx1MjA3QiAoUHJvdGVjdGVkKScgOiAnTWcgXHUyMTkyIE1nXHUwMEIyXHUyMDdBICsgMmVcdTIwN0IgKEhpZ2ggXHUwMzk0RSknO1xuICAgICAgICB0aGlzLmh1ZC5yZWFkb3V0VGl0bGUuc2V0VGV4dChgUElFUiAwJHtub2RlLnBpZXJJbmRleCArIDF9ICR7dGllckxhYmVsfSBcdTIwMjIgU0FGRWApLnNldENvbG9yKCcjMzhiZGY4Jyk7XG4gICAgICAgIHRoaXMuaHVkLnJlYWRvdXRFcS5zZXRUZXh0KGFFcSkuc2V0Q29sb3IoJyNiYWU2ZmQnKTtcbiAgICAgICAgdGhpcy5odWQucmVhZG91dEFkdmljZS5zZXRUZXh0KGBBbm9kZTogJHtNYXRoLnJvdW5kKG5vZGUuYW5vZGVDaGFyZ2UpfSUgfCBSdXN0OiAke01hdGgucm91bmQobm9kZS5jb3Jyb3Npb24pfSVgKTtcbiAgICAgIH0gZWxzZSBpZiAobm9kZS5hY3RpdmVDb3Jyb3Npb24gJiYgbm9kZS5zY2FubmVkKSB7XG4gICAgICAgIHRoaXMuaHVkLnJlYWRvdXRUaXRsZVxuICAgICAgICAgIC5zZXRUZXh0KGBQSUVSIDAke25vZGUucGllckluZGV4ICsgMX0gXHUyMDIyICR7aW5mby5veENoYW5nZX1gKVxuICAgICAgICAgIC5zZXRDb2xvcihub2RlLnNldmVyaXR5ID09PSAnc2V2ZXJlJyA/ICcjZjg3MTcxJyA6ICcjZmJiZjI0Jyk7XG4gICAgICAgIHRoaXMuaHVkLnJlYWRvdXRFcS5zZXRUZXh0KGluZm8uZXF1YXRpb24pLnNldENvbG9yKCcjZjhmYWZjJyk7XG4gICAgICAgIHRoaXMuaHVkLnJlYWRvdXRBZHZpY2Uuc2V0VGV4dChcbiAgICAgICAgICBub2RlLnNldmVyaXR5ID09PSAnc2V2ZXJlJyA/ICdCT0xUIFsyXSBNQUdORVNJVU0gKE1nIC0yLjM3ViknIDogJ0JPTFQgWzFdIFpJTkMgKFpuIC0wLjc2ViknXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUuYWN0aXZlQ29ycm9zaW9uKSB7XG4gICAgICAgIHRoaXMuaHVkLnJlYWRvdXRUaXRsZS5zZXRUZXh0KGBQSUVSIDAke25vZGUucGllckluZGV4ICsgMX0gJHt0aWVyTGFiZWx9IFx1MjAyMiBSVVNUSU5HYCkuc2V0Q29sb3IoJyNmYmJmMjQnKTtcbiAgICAgICAgdGhpcy5odWQucmVhZG91dEVxLnNldFRleHQoYENvcnJvc2lvbjogJHtNYXRoLnJvdW5kKG5vZGUuY29ycm9zaW9uKX0lYCkuc2V0Q29sb3IoJyNmZGU2OGEnKTtcbiAgICAgICAgdGhpcy5odWQucmVhZG91dEFkdmljZS5zZXRUZXh0KCdQcmVzcyBbRV0gU0NBTiB0byBpbnNwZWN0IG94aWRhdGlvbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5odWQucmVhZG91dFRpdGxlLnNldFRleHQoYFBJRVIgMCR7bm9kZS5waWVySW5kZXggKyAxfSAke3RpZXJMYWJlbH0gXHUyMDIyIE5PTUlOQUxgKS5zZXRDb2xvcignIzRhZGU4MCcpO1xuICAgICAgICB0aGlzLmh1ZC5yZWFkb3V0RXEuc2V0VGV4dCgnRmUoMCkgUGFzc2l2ZSBTdGVlbCBCYXJyaWVyJykuc2V0Q29sb3IoJyNjYmQ1ZTEnKTtcbiAgICAgICAgdGhpcy5odWQucmVhZG91dEFkdmljZS5zZXRUZXh0KFxuICAgICAgICAgIGNyaXRpY2FsQ291bnQgPiAwID8gYFx1MjZBMCAke2NyaXRpY2FsQ291bnR9IENSSVRJQ0FMIEFMQVJNKFMpIWAgOiAnTW9uaXRvciBwaWVycyAmIGluY29taW5nIGJhcmdlcydcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5odWQuYWN0aW9uQnV0dG9ucykge1xuICAgICAgaWYgKGIua2V5ID09PSAnc29uYXInKSB7XG4gICAgICAgIGIuc3ViLnNldFRleHQodGhpcy5zb25hckNvb2xkb3duID4gMCA/IGAke3RoaXMuc29uYXJDb29sZG93bi50b0ZpeGVkKDApfXNgIDogJ1tRXSBSRUFEWScpO1xuICAgICAgICBiLmJnLnNldEFscGhhKHRoaXMuc29uYXJDb29sZG93biA+IDAgPyAwLjQ1IDogMC45KTtcbiAgICAgIH0gZWxzZSBpZiAoYi5rZXkgPT09ICdzZWFsJykge1xuICAgICAgICBiLnN1Yi5zZXRUZXh0KHRoaXMuc2VhbGFudENvb2xkb3duID4gMCA/IGAke3RoaXMuc2VhbGFudENvb2xkb3duLnRvRml4ZWQoMCl9c2AgOiAnWzNdIFJFQURZJyk7XG4gICAgICAgIGIuYmcuc2V0QWxwaGEodGhpcy5zZWFsYW50Q29vbGRvd24gPiAwID8gMC40NSA6IDAuOSk7XG4gICAgICB9IGVsc2UgaWYgKGIua2V5ID09PSAncmFkYXInKSB7XG4gICAgICAgIGlmICh0aGlzLnJhZGFyTGV2ZWwgPj0gMykge1xuICAgICAgICAgIGIubGFiZWwuc2V0VGV4dCgnUkFEQVIgTUFYJyk7XG4gICAgICAgICAgYi5zdWIuc2V0VGV4dCgnTFYgMycpO1xuICAgICAgICAgIGIuYmcuc2V0QWxwaGEoMC41KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBjb3N0ID0gUkFEQVJfVVBHUkFERV9DT1NUU1t0aGlzLnJhZGFyTGV2ZWxdO1xuICAgICAgICAgIGIubGFiZWwuc2V0VGV4dChgUkFEQVIgTFYke3RoaXMucmFkYXJMZXZlbCArIDF9YCk7XG4gICAgICAgICAgYi5zdWIuc2V0VGV4dChgW1VdIFx1MjZBMSR7Y29zdH1gKTtcbiAgICAgICAgICBiLmJnLnNldEFscGhhKHRoaXMuY3JlZGl0cyA+PSBjb3N0ID8gMC45NSA6IDAuNDgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hSdW4ob3V0Y29tZTogJ2dhbWVvdmVyJyB8ICd2aWN0b3J5Jyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSBvdXRjb21lO1xuICAgIHNldFRvdWNoR2FtZXBhZChmYWxzZSk7XG4gICAgY29uc3QgcmVjID0gdGhpcy5idWlsZFJlY29yZCgpO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gcmVjLmhpZ2hTY29yZTtcbiAgICB0aGlzLmJlc3RXYXZlID0gcmVjLmJlc3RXYXZlO1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdyZWNvcmRzJywgcmVjKTtcbiAgICBzYXZlUmVjb3JkcyhyZWMpO1xuXG4gICAgaWYgKG91dGNvbWUgPT09ICd2aWN0b3J5JykgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF91cGdyYWRlJywgMC44NSk7XG4gICAgZWxzZSBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2JhcmdlX2NyYXNoJywgMC44NSk7XG5cbiAgICB0aGlzLnJlYnVpbGRFbmRPdmVybGF5KCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRFbmRPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuaHVkLmVuZENvbnRhaW5lcj8uZGVzdHJveSh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjA7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuICAgIGNvbnN0IHB3ID0gTWF0aC5taW4odyAtIDM2LCA1MjApO1xuICAgIGNvbnN0IHBoID0gY29tcGFjdCA/IDI3MCA6IDMyMDtcbiAgICBjb25zdCB3aW4gPSB0aGlzLnNjcmVlblN0YXRlID09PSAndmljdG9yeSc7XG5cbiAgICBjb25zdCBlYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4MCk7XG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5LCB3LCBoLCAweDA0MGIxMiwgMC43Mik7XG4gICAgY29uc3QgYm94ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3gsIGN5LCBwdywgcGgsIDB4MDcxNDIwLCAwLjk2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgd2luID8gMHgzOGJkZjggOiAweGVmNDQ0NCwgMC45KTtcblxuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gcGggLyAyICsgNDQsIHdpbiA/ICdCUklER0UgU0VDVVJFRCEnIDogJ0JSSURHRSBJTlRFR1JJVFkgRkFJTEVEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyOHB4JyA6ICczNnB4JyxcbiAgICAgICAgY29sb3I6IHdpbiA/ICcjMzhiZGY4JyA6ICcjZjg3MTcxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdW1tYXJ5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgY3kgLSAxMCxcbiAgICAgICAgYEZJTkFMIFNDT1JFOiAke01hdGgucm91bmQodGhpcy5zY29yZSl9ICAgXHUyMDIyICAgQkVTVDogJHt0aGlzLmhpZ2hTY29yZX1cXG5gICtcbiAgICAgICAgICBgV0FWRVMgU1VSVklWRUQ6ICR7d2luID8gV0FWRVMubGVuZ3RoIDogdGhpcy53YXZlSW5kZXh9LyR7V0FWRVMubGVuZ3RofSAgIFx1MjAyMiAgIEFOT0RFUyBCT0xURUQ6ICR7dGhpcy5ub2Rlc1JlcGFpcmVkfVxcbmAgK1xuICAgICAgICAgIGBGSU5BTCBJTlRFR1JJVFk6ICR7TWF0aC5yb3VuZCh0aGlzLmludGVncml0eSl9JWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ZID0gY3kgKyBwaCAvIDIgLSA1MjtcbiAgICBjb25zdCBidG4gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShjeCwgYnRuWSwgMjMwLCA0OCwgMHgwZWE1ZTkpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhlMGYyZmUsIDAuOSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBidG5ZLCAnREVQTE9ZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyMwNDEyMWQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnJlc3RhcnRSdW4oKSk7XG5cbiAgICBlYy5hZGQoW2JhY2tkcm9wLCBib3gsIGhlYWRpbmcsIHN1bW1hcnksIGJ0biwgYnRuVHh0XSk7XG4gICAgZWMuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIGJ0bi5zZXRTY3JvbGxGYWN0b3IoMCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uaWdub3JlKGVjKTtcbiAgICB0aGlzLmh1ZC5lbmRDb250YWluZXIgPSBlYztcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydFJ1bigpOiB2b2lkIHtcbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC42KTtcbiAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZWFyID0gdGhpcy5maW5kTmVhcmVzdE5vZGUoTk9ERV9JTlRFUkFDVF9SQURJVVMgKyA0MCk7XG4gICAgY29uc3QgYWN0aXZlQWxhcm1zID0gdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+IG4uY29ycm9zaW9uID49IEFMQVJNX1RIUkVTSE9MRCkubGVuZ3RoO1xuXG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuU3RhdGUsXG4gICAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgICBjcmVkaXRzOiBNYXRoLnJvdW5kKHRoaXMuY3JlZGl0cyksXG4gICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIE1hdGgucm91bmQodGhpcy5zY29yZSkpLFxuICAgICAgICB3YXZlOiB0aGlzLndhdmVJbmRleCArIDEsXG4gICAgICAgIG1heFdhdmVzOiBXQVZFUy5sZW5ndGgsXG4gICAgICAgIHdhdmVUaW1lTGVmdDogTWF0aC5yb3VuZCh0aGlzLndhdmVUaW1lTGVmdCAqIDEwKSAvIDEwLFxuICAgICAgICBpbnRlZ3JpdHk6IE1hdGgucm91bmQodGhpcy5pbnRlZ3JpdHkpLFxuICAgICAgICBsaXZlczogdGhpcy5pbnRlZ3JpdHkgPiAwID8gMSA6IDAsXG4gICAgICAgIHJhZGFyTGV2ZWw6IHRoaXMucmFkYXJMZXZlbCxcbiAgICAgICAgc29uYXJDb29sZG93bjogTWF0aC5yb3VuZCh0aGlzLnNvbmFyQ29vbGRvd24gKiAxMCkgLyAxMCxcbiAgICAgICAgZm9nRGVuc2l0eTogTWF0aC5yb3VuZCh0aGlzLmZvZ0RlbnNpdHkgKiAxMDApIC8gMTAwLFxuICAgICAgICBhY3RpdmVBbGFybXMsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJYKSxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyWSksXG4gICAgICAgICAgcmFwcGVsbGluZzogdGhpcy5yYXBwZWxsaW5nLFxuICAgICAgICAgIHBpZXJJbmRleDogdGhpcy5yYXBwZWxQaWVySW5kZXgsXG4gICAgICAgICAgc3R1bm5lZDogdGhpcy5zdHVuVGltZXIgPiAwLFxuICAgICAgICB9LFxuICAgICAgICBuZWFyZXN0Tm9kZTogbmVhclxuICAgICAgICAgID8ge1xuICAgICAgICAgICAgICBpZDogbmVhci5pZCxcbiAgICAgICAgICAgICAgY29ycm9zaW9uOiBNYXRoLnJvdW5kKG5lYXIuY29ycm9zaW9uKSxcbiAgICAgICAgICAgICAgc2V2ZXJpdHk6IG5lYXIuc2V2ZXJpdHksXG4gICAgICAgICAgICAgIGFub2RlOiBuZWFyLmFub2RlLFxuICAgICAgICAgICAgICBzY2FubmVkOiBuZWFyLnNjYW5uZWQsXG4gICAgICAgICAgICAgIHN1YlN1cmZhY2U6IG5lYXIuc3ViU3VyZmFjZSxcbiAgICAgICAgICAgICAgcmV2ZWFsZWQ6IG5lYXIucmV2ZWFsZWQsXG4gICAgICAgICAgICB9XG4gICAgICAgICAgOiBudWxsLFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oMSAvIDYwKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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SUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQSxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU8sY0FBYztBQUFBLElBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsSUFDOUIsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsVUFBVSxDQUFDLFNBQXNCO0FBQy9CLHVDQUErQixJQUFJO0FBQ25DLGNBQU0sU0FBUyxLQUFLO0FBQ3BCLFlBQUksUUFBUTtBQUNWLGlCQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELGNBQUUsZUFBZTtBQUFBLFVBQ25CLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksU0FBUztBQUFBLEVBQzFDO0FBRUEsTUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
