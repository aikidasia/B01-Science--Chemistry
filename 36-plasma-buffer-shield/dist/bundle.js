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

  // ../tmp/pf-build-phaser-shim-5AUifm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5AUifm/phaser-global-shim.cjs"(exports, module) {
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
      this.load.image("plasma_vessel", "assets/backgrounds/plasma_vessel.png");
      this.load.image("bio_guardian", "assets/sprites/bio_guardian.png");
      this.load.spritesheet("bio_guardian_swim", "assets/sprites/bio_guardian_swim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("vessel_core", "assets/sprites/vessel_core.png");
      this.load.image("ion_acid", "assets/sprites/ion_acid.png");
      this.load.image("ion_base", "assets/sprites/ion_base.png");
      this.load.image("buffer_hco3", "assets/sprites/buffer_hco3.png");
      this.load.image("buffer_h2co3", "assets/sprites/buffer_h2co3.png");
    }
    create() {
      const bgTex = this.textures.get("plasma_vessel");
      if (bgTex && bgTex.source[0]?.glTexture) {
        bgTex.source[0].glTexture.wrapS = import_phaser.default.Textures.WrapMode.REPEAT;
        bgTex.source[0].glTexture.wrapT = import_phaser.default.Textures.WrapMode.REPEAT;
      }
      if (!this.anims.exists("guardian_swim")) {
        this.anims.create({
          key: "guardian_swim",
          frames: this.anims.generateFrameNumbers("bio_guardian_swim", { start: 2, end: 19 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.textures.exists("glow_dot")) {
        const c = this.textures.createCanvas("glow_dot", 64, 64);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.35, "rgba(255,255,255,0.65)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          c.refresh();
        }
      }
      this.scene.start("GameScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/constants.ts
  var PH_MIN = 7.35;
  var PH_MAX = 7.45;
  var PH_TARGET = 7.4;
  var ARENA_RADIUS = 500;
  var CORE_RADIUS = 56;
  var PLAYER_RADIUS = 24;
  var MAX_BUFFER = 100;
  var INITIAL_BUFFER = 52;
  var BUFFER_DEPLOY_COST = 5;
  var BUFFER_CONVERT_GAIN = 6.5;
  var BUFFER_PASSIVE_REGEN = 1.6;
  var BUFFER_ENERGY_REGEN_COST = 1.2;
  var MAX_ENERGY = 100;
  var INITIAL_ENERGY = 70;
  var ENERGY_PER_NEUTRALIZE = 9;
  var ENERGY_PER_HARSH = 18;
  var ENERGY_SHIELD_ABSORB_COST = 24;
  var PH_IMPACT_NORMAL = 0.016;
  var PH_IMPACT_HARSH = 0.028;
  var PH_RECOVERY_ON_NEUTRALIZE = 22e-4;
  var PLAYER_ACCEL = 1150;
  var PLAYER_MAX_SPEED = 320;
  var PLAYER_DRAG = 0.88;
  var BUFFER_PROJECTILE_SPEED = 560;
  var BUFFER_FIRE_COOLDOWN_MS = 175;
  var HITSTOP_HARSH_MS = 65;
  var SURGE_INTERVAL_MIN = 15;
  var SURGE_INTERVAL_MAX = 20;
  var SURGE_TELEGRAPH_SEC = 2.4;
  var SURGE_DURATION_SEC = 3.2;
  var SURGE_FORCE_PLAYER = 210;
  var SURGE_FORCE_ION = 115;
  var COLORS = {
    bgDeep: 1444114,
    bgPanel: 1904154,
    panelStroke: 6043474,
    coral: 16739179,
    coralBright: 16747130,
    coralHex: "#ff7369",
    teal: 3334356,
    tealBright: 8322290,
    tealHex: "#3ce6da",
    gold: 16240500,
    goldBright: 16772016,
    goldHex: "#f7cf74",
    creamHex: "#fff4df",
    mutedHex: "#c8b3c2",
    dangerHex: "#ff5266",
    safeHex: "#7ef5b8"
  };
  var FONT_DISPLAY = "ChakraPetch, sans-serif";
  var FONT_BODY = "VarelaRound, sans-serif";

  // src/audio.ts
  var SFX_FILES = {
    deploy: "assets/audio/sfx_deploy.wav",
    neutralize_acid: "assets/audio/sfx_neutralize_acid.wav",
    neutralize_base: "assets/audio/sfx_neutralize_base.wav",
    harsh_absorb: "assets/audio/sfx_harsh_absorb.wav",
    ph_shock: "assets/audio/sfx_ph_shock.wav",
    surge_whoosh: "assets/audio/sfx_surge_whoosh.wav",
    ph_alarm: "assets/audio/sfx_ph_alarm.wav",
    buffer_crash: "assets/audio/sfx_buffer_crash.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    muted = false;
    unlocked = false;
    loadingStarted = false;
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        this.bgm.muted = muted;
        if (!muted && this.unlocked && this.bgm.paused) {
          this.bgm.play().catch(() => {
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
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.preloadSfx();
      }
      if (!this.bgm) {
        this.bgm = new Audio("assets/audio/bgm_plasma.mp3");
        this.bgm.loop = true;
        this.bgm.volume = 0.34;
        this.bgm.muted = this.muted;
      }
      if (!this.unlocked) {
        this.unlocked = true;
        if (!this.muted) {
          this.bgm.play().catch(() => {
          });
        }
      } else if (!this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_FILES).forEach((key) => {
        fetch(SFX_FILES[key]).then((res) => res.ok ? res.arrayBuffer() : Promise.reject()).then((buf) => ctx.decodeAudioData(buf)).then((decoded) => {
          this.buffers.set(key, decoded);
        }).catch(() => {
        });
      });
    }
    play(key, volume = 0.65, pitchJitter = 0.06) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        if (pitchJitter > 0) {
          src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
        }
        gain.gain.value = Math.max(0, Math.min(1, volume));
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };
  var audioManager = new AudioManager();

  // src/platform.ts
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestWave: 1,
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw);
    } catch {
      if (memFallback.has(key)) return memFallback.get(key);
    }
    return fallback;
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
      if (storage) {
        const [hs, bw, muted] = await Promise.race([
          Promise.all([
            storage.get("high_score", 0),
            storage.get("best_wave", 1),
            storage.get("muted", false)
          ]),
          new Promise(
            (resolve) => setTimeout(() => resolve([0, 1, false]), 800)
          )
        ]);
        return {
          highScore: Number.isFinite(hs) ? Math.max(0, Number(hs)) : 0,
          bestWave: Number.isFinite(bw) ? Math.max(1, Number(bw)) : 1,
          muted: Boolean(muted)
        };
      }
    } catch {
    }
    return {
      highScore: Number(readLocalFallback("pbs_high_score", DEFAULT_RECORDS.highScore)) || 0,
      bestWave: Number(readLocalFallback("pbs_best_wave", DEFAULT_RECORDS.bestWave)) || 1,
      muted: Boolean(readLocalFallback("pbs_muted", DEFAULT_RECORDS.muted))
    };
  }
  async function saveRecords(records) {
    const clean = {
      highScore: Number.isFinite(records.highScore) ? Math.max(0, Math.floor(records.highScore)) : 0,
      bestWave: Number.isFinite(records.bestWave) ? Math.max(1, Math.floor(records.bestWave)) : 1,
      muted: Boolean(records.muted)
    };
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await Promise.all([
          storage.set("high_score", clean.highScore),
          storage.set("best_wave", clean.bestWave),
          storage.set("muted", clean.muted)
        ]);
        return;
      }
    } catch {
    }
    writeLocalFallback("pbs_high_score", clean.highScore);
    writeLocalFallback("pbs_best_wave", clean.bestWave);
    writeLocalFallback("pbs_muted", clean.muted);
  }
  function registerAutoSave(getRecords) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => {
          const rec = getRecords();
          return {
            high_score: Math.max(0, Math.floor(rec.highScore)),
            best_wave: Math.max(1, Math.floor(rec.bestWave)),
            muted: Boolean(rec.muted)
          };
        },
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser2.default.Scene {
    // Core state
    screen = "title";
    paused = false;
    ph = PH_TARGET;
    hco3 = INITIAL_BUFFER;
    h2co3 = INITIAL_BUFFER;
    energy = INITIAL_ENERGY;
    score = 0;
    highScore = 0;
    bestWave = 1;
    wave = 1;
    combo = 0;
    comboTimer = 0;
    neutralized = 0;
    waveNeutralized = 0;
    waveTarget = 10;
    failReason = "none";
    // Timers
    simTime = 0;
    spawnTimer = 0;
    fireCooldown = 0;
    hitStopMs = 0;
    alarmCooldown = 0;
    waveBannerTimer = 0;
    // Blood pressure surge state
    surgeCooldown = 14;
    surgeState = "idle";
    surgeTimer = 0;
    surgeAngle = 0;
    // Player state
    playerX = 0;
    playerY = 140;
    playerVx = 0;
    playerVy = 0;
    playerAngle = -Math.PI / 2;
    aimWorldX = 0;
    aimWorldY = -120;
    hasPointerAim = false;
    // World display objects
    bgTile;
    bgOffsetX = 0;
    bgOffsetY = 0;
    worldContainer;
    worldScale = 0.65;
    arenaGfx;
    surgeGfx;
    coreSprite;
    coreAuraGfx;
    playerSprite;
    playerShieldGfx;
    aimGfx;
    ions = [];
    projectiles = [];
    motes = [];
    // Input
    cursors;
    keys;
    isTouchDevice = false;
    joyPointerId = null;
    joyOriginX = 0;
    joyOriginY = 0;
    joyVecX = 0;
    joyVecY = 0;
    joyGfx;
    // HUD & Overlays (all in-canvas with scrollFactor 0)
    hudContainer;
    vignetteGfx;
    vignetteAlpha = 0;
    vignetteColor = COLORS.coral;
    // HUD elements
    phMeterGfx;
    phValueText;
    phStatusText;
    scoreText;
    waveText;
    comboText;
    bannerText;
    bannerBg;
    bufferPanelGfx;
    hco3Label;
    hco3ValText;
    h2co3Label;
    h2co3ValText;
    energyLabel;
    hintText;
    // Top-right mute & pause buttons
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    // Mobile deploy buttons
    mobileBtnContainer;
    mobileHco3Bg;
    mobileH2co3Bg;
    mobileHco3Zone;
    mobileH2co3Zone;
    mobileHco3Label;
    mobileH2co3Label;
    // Title & GameOver overlays
    titleContainer;
    titlePanelGfx;
    titleStartBtnBg;
    titleStartZone;
    titleBestText;
    titleControlsText;
    gameOverContainer;
    gameOverPanelGfx;
    goReasonText;
    goStatsText;
    goRestartBtnBg;
    goRestartZone;
    unsubscribeAutoSave = null;
    resizeHandler;
    viewW = 1280;
    viewH = 720;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.ph = PH_TARGET;
      this.hco3 = INITIAL_BUFFER;
      this.h2co3 = INITIAL_BUFFER;
      this.energy = INITIAL_ENERGY;
      this.score = 0;
      this.wave = 1;
      this.combo = 0;
      this.comboTimer = 0;
      this.neutralized = 0;
      this.waveNeutralized = 0;
      this.waveTarget = 10;
      this.failReason = "none";
      this.simTime = 0;
      this.spawnTimer = 1;
      this.fireCooldown = 0;
      this.hitStopMs = 0;
      this.alarmCooldown = 0;
      this.waveBannerTimer = 0;
      this.surgeCooldown = 14;
      this.surgeState = "idle";
      this.surgeTimer = 0;
      this.surgeAngle = 0;
      this.playerX = 0;
      this.playerY = 140;
      this.playerVx = 0;
      this.playerVy = 0;
      this.playerAngle = -Math.PI / 2;
      this.ions = [];
      this.projectiles = [];
      this.motes = [];
      this.joyPointerId = null;
      this.joyVecX = 0;
      this.joyVecY = 0;
      this.vignetteAlpha = 0;
    }
    create() {
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.input.mouse?.disableContextMenu();
      loadRecords().then((rec) => {
        this.highScore = rec.highScore;
        this.bestWave = rec.bestWave;
        audioManager.setMuted(rec.muted);
        this.updateMuteLabel();
        this.updateTitleBestText();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        highScore: Math.max(this.highScore, this.score),
        bestWave: Math.max(this.bestWave, this.wave),
        muted: audioManager.isMuted()
      }));
      this.bgTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, "plasma_vessel").setOrigin(0, 0).setDepth(0);
      this.worldContainer = this.add.container(this.viewW / 2, this.viewH / 2).setDepth(2);
      this.arenaGfx = this.add.graphics();
      this.surgeGfx = this.add.graphics();
      this.worldContainer.add([this.arenaGfx, this.surgeGfx]);
      this.spawnAmbientMotes();
      this.coreAuraGfx = this.add.graphics();
      this.coreSprite = this.add.image(0, 0, "vessel_core").setOrigin(0.5, 0.5).setScale(CORE_RADIUS * 2.3 / 320);
      this.playerShieldGfx = this.add.graphics();
      this.aimGfx = this.add.graphics();
      this.playerSprite = this.add.sprite(this.playerX, this.playerY, "bio_guardian_swim", 2).setOrigin(0.5, 0.5).setScale(0.24);
      this.playerSprite.play("guardian_swim");
      this.worldContainer.add([
        this.coreAuraGfx,
        this.coreSprite,
        this.playerShieldGfx,
        this.aimGfx,
        this.playerSprite
      ]);
      this.buildHUD();
      this.buildMobileControls();
      this.buildTitleOverlay();
      this.buildGameOverOverlay();
      this.bindInputs();
      this.layoutAll(this.viewW, this.viewH);
      this.resizeHandler = (gameSize) => {
        this.viewW = gameSize.width;
        this.viewH = gameSize.height;
        this.layoutAll(this.viewW, this.viewH);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.spawnTitlePreviewIons();
      this.exposeGameHandle();
    }
    spawnAmbientMotes() {
      const tints = [COLORS.gold, COLORS.coralBright, COLORS.tealBright];
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * (ARENA_RADIUS + 180);
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist;
        const sprite = this.add.image(x, y, "glow_dot").setTint(tints[i % tints.length]).setAlpha(0.14 + Math.random() * 0.2).setScale(0.12 + Math.random() * 0.22);
        this.worldContainer.add(sprite);
        this.motes.push({
          sprite,
          x,
          y,
          speed: 14 + Math.random() * 24,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.viewW / 2) / this.worldScale,
        y: (sy - this.viewH / 2) / this.worldScale
      };
    }
    spawnTitlePreviewIons() {
      for (let i = 0; i < 6; i++) {
        const type = i % 2 === 0 ? "acid" : "base";
        const angle = i / 6 * Math.PI * 2;
        this.createIon(type, false, Math.cos(angle) * 340, Math.sin(angle) * 260);
      }
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.keys = {
          W: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          A: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          S: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          D: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
          Q: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.Q),
          E: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.E),
          SPACE: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
          SHIFT: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SHIFT),
          P: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.P),
          ENTER: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ENTER),
          M: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.M)
        };
        this.keys.Q.on("down", () => {
          if (this.screen === "playing" && !this.paused) this.tryDeployBuffer("hco3");
        });
        this.keys.SPACE.on("down", () => {
          audioManager.unlock();
          if (this.screen === "title") {
            this.startGame();
          } else if (this.screen === "gameover") {
            this.restartGame();
          } else if (this.screen === "playing" && !this.paused) {
            this.tryDeployBuffer("hco3");
          }
        });
        this.keys.E.on("down", () => {
          if (this.screen === "playing" && !this.paused) this.tryDeployBuffer("h2co3");
        });
        this.keys.SHIFT.on("down", () => {
          if (this.screen === "playing" && !this.paused) this.tryDeployBuffer("h2co3");
        });
        this.keys.ENTER.on("down", () => {
          audioManager.unlock();
          if (this.screen === "title") this.startGame();
          else if (this.screen === "gameover") this.restartGame();
        });
        this.keys.P.on("down", () => {
          if (this.screen === "playing") this.paused = !this.paused;
        });
        this.keys.M.on("down", () => {
          audioManager.unlock();
          audioManager.toggleMute();
          this.updateMuteLabel();
          saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
        });
      }
      this.input.on("pointerdown", (pointer) => {
        audioManager.unlock();
        if (pointer.wasTouch) {
          if (!this.isTouchDevice) {
            this.isTouchDevice = true;
            this.layoutAll(this.viewW, this.viewH);
          }
        }
        if (this.screen !== "playing" || this.paused) return;
        if (pointer.x > this.viewW - 72 && pointer.y < 72) return;
        if (pointer.wasTouch) {
          if (pointer.x > this.viewW - 210 && pointer.y > this.viewH - 160) return;
          if (this.joyPointerId === null) {
            this.joyPointerId = pointer.id;
            this.joyOriginX = pointer.x;
            this.joyOriginY = pointer.y;
            this.joyVecX = 0;
            this.joyVecY = 0;
          }
        } else {
          const worldPt = this.screenToWorld(pointer.x, pointer.y);
          this.aimWorldX = worldPt.x;
          this.aimWorldY = worldPt.y;
          this.hasPointerAim = true;
          if (pointer.rightButtonDown()) {
            this.tryDeployBuffer("h2co3");
          } else {
            this.tryDeployBuffer("hco3");
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing") return;
        if (pointer.wasTouch && pointer.id === this.joyPointerId) {
          const dx = pointer.x - this.joyOriginX;
          const dy = pointer.y - this.joyOriginY;
          const maxR = 54;
          const dist = Math.hypot(dx, dy);
          if (dist > 4) {
            const clamped = Math.min(dist, maxR) / maxR;
            this.joyVecX = dx / dist * clamped;
            this.joyVecY = dy / dist * clamped;
            this.playerAngle = Math.atan2(dy, dx);
          } else {
            this.joyVecX = 0;
            this.joyVecY = 0;
          }
        } else if (!pointer.wasTouch) {
          const worldPt = this.screenToWorld(pointer.x, pointer.y);
          this.aimWorldX = worldPt.x;
          this.aimWorldY = worldPt.y;
          this.hasPointerAim = true;
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (pointer.id === this.joyPointerId) {
          this.joyPointerId = null;
          this.joyVecX = 0;
          this.joyVecY = 0;
        }
      });
    }
    buildHUD() {
      this.vignetteGfx = this.add.graphics().setScrollFactor(0).setDepth(45);
      this.hudContainer = this.add.container(0, 0).setDepth(50);
      this.phMeterGfx = this.add.graphics();
      this.phValueText = this.add.text(0, 0, "pH 7.40", {
        fontFamily: FONT_DISPLAY,
        fontSize: "20px",
        fontStyle: "bold",
        color: COLORS.creamHex,
        stroke: "#160912",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.phStatusText = this.add.text(0, 0, "HOMEOSTASIS", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        fontStyle: "bold",
        color: COLORS.safeHex
      }).setOrigin(0.5, 0.5);
      this.waveText = this.add.text(0, 0, "WAVE 1", {
        fontFamily: FONT_DISPLAY,
        fontSize: "18px",
        fontStyle: "bold",
        color: COLORS.goldHex,
        stroke: "#160912",
        strokeThickness: 4
      }).setOrigin(0, 0);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: COLORS.creamHex,
        stroke: "#160912",
        strokeThickness: 3
      }).setOrigin(0, 0);
      this.comboText = this.add.text(0, 0, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.tealHex,
        stroke: "#160912",
        strokeThickness: 3
      }).setOrigin(0, 0);
      this.bannerBg = this.add.graphics();
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: COLORS.goldHex,
        stroke: "#160912",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.bufferPanelGfx = this.add.graphics();
      this.hco3Label = this.add.text(0, 0, "HCO\u2083\u207B  (vs H\u207A Acid)", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.goldHex
      }).setOrigin(0, 0.5);
      this.hco3ValText = this.add.text(0, 0, "52%", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.creamHex
      }).setOrigin(1, 0.5);
      this.h2co3Label = this.add.text(0, 0, "H\u2082CO\u2083  (vs OH\u207B Base)", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.tealHex
      }).setOrigin(0, 0.5);
      this.h2co3ValText = this.add.text(0, 0, "52%", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.creamHex
      }).setOrigin(1, 0.5);
      this.energyLabel = this.add.text(0, 0, "SHIELD", {
        fontFamily: FONT_DISPLAY,
        fontSize: "11px",
        fontStyle: "bold",
        color: COLORS.goldHex
      }).setOrigin(0.5, 0.5);
      this.hintText = this.add.text(0, 0, "LMB / Q: Deploy HCO\u2083\u207B   \u2022   RMB / E: Deploy H\u2082CO\u2083", {
        fontFamily: FONT_BODY,
        fontSize: "12px",
        color: COLORS.mutedHex
      }).setOrigin(0.5, 0.5);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        fontStyle: "bold",
        color: COLORS.creamHex
      }).setOrigin(0.5, 0.5);
      this.muteBtnZone = this.add.zone(0, 0, 68, 38).setInteractive({ useHandCursor: true });
      this.muteBtnZone.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        audioManager.unlock();
        audioManager.toggleMute();
        audioManager.play("ui_click", 0.5, 0);
        this.updateMuteLabel();
        saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
      });
      this.joyGfx = this.add.graphics();
      this.hudContainer.add([
        this.phMeterGfx,
        this.phValueText,
        this.phStatusText,
        this.waveText,
        this.scoreText,
        this.comboText,
        this.bannerBg,
        this.bannerText,
        this.bufferPanelGfx,
        this.hco3Label,
        this.hco3ValText,
        this.h2co3Label,
        this.h2co3ValText,
        this.energyLabel,
        this.hintText,
        this.muteBtnBg,
        this.muteBtnText,
        this.muteBtnZone,
        this.joyGfx
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.hudContainer.setVisible(false);
    }
    buildMobileControls() {
      this.mobileBtnContainer = this.add.container(0, 0).setDepth(55);
      this.mobileHco3Bg = this.add.graphics();
      this.mobileHco3Label = this.add.text(0, 0, "HCO\u2083\u207B\nvs H\u207A", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.creamHex,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.mobileHco3Zone = this.add.zone(0, 0, 72, 72).setInteractive({ useHandCursor: true });
      this.mobileHco3Zone.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        audioManager.unlock();
        if (this.screen === "playing" && !this.paused) this.tryDeployBuffer("hco3");
      });
      this.mobileH2co3Bg = this.add.graphics();
      this.mobileH2co3Label = this.add.text(0, 0, "H\u2082CO\u2083\nvs OH\u207B", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.creamHex,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.mobileH2co3Zone = this.add.zone(0, 0, 72, 72).setInteractive({ useHandCursor: true });
      this.mobileH2co3Zone.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        audioManager.unlock();
        if (this.screen === "playing" && !this.paused) this.tryDeployBuffer("h2co3");
      });
      this.mobileBtnContainer.add([
        this.mobileHco3Bg,
        this.mobileHco3Label,
        this.mobileHco3Zone,
        this.mobileH2co3Bg,
        this.mobileH2co3Label,
        this.mobileH2co3Zone
      ]);
      this.mobileBtnContainer.setScrollFactor(0, 0, true);
      this.mobileBtnContainer.setVisible(false);
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(70);
      this.titlePanelGfx = this.add.graphics();
      const titleText = this.add.text(0, -112, "PLASMA BUFFER SHIELD", {
        fontFamily: FONT_DISPLAY,
        fontSize: "42px",
        fontStyle: "bold",
        color: COLORS.goldHex,
        stroke: "#1a0a16",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      const subText = this.add.text(0, -64, "Maintain bloodstream pH 7.35\u20137.45 with conjugate buffers", {
        fontFamily: FONT_BODY,
        fontSize: "16px",
        color: COLORS.creamHex
      }).setOrigin(0.5, 0.5);
      const acidRule = this.add.text(-138, -14, "HCO\u2083\u207B  neutralizes  H\u207A Acid", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        fontStyle: "bold",
        color: COLORS.coralHex
      }).setOrigin(0.5, 0.5);
      const baseRule = this.add.text(138, -14, "H\u2082CO\u2083  neutralizes  OH\u207B Base", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        fontStyle: "bold",
        color: COLORS.tealHex
      }).setOrigin(0.5, 0.5);
      const warnRule = this.add.text(0, 22, "Depleting either buffer half breaks capacity and crashes pH!", {
        fontFamily: FONT_BODY,
        fontSize: "14px",
        color: COLORS.goldHex
      }).setOrigin(0.5, 0.5);
      this.titleStartBtnBg = this.add.graphics();
      const startLabel = this.add.text(0, 78, "START PATROL", {
        fontFamily: FONT_DISPLAY,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#180a14"
      }).setOrigin(0.5, 0.5);
      this.titleStartZone = this.add.zone(0, 78, 236, 54).setInteractive({ useHandCursor: true });
      this.titleStartZone.on("pointerdown", () => {
        audioManager.unlock();
        audioManager.play("ui_click", 0.6, 0);
        this.startGame();
      });
      this.titleStartZone.on("pointerover", () => this.drawStartButton(true));
      this.titleStartZone.on("pointerout", () => this.drawStartButton(false));
      this.titleControlsText = this.add.text(0, 128, "WASD / Arrows: Glide   \u2022   LMB / Q: HCO\u2083\u207B   \u2022   RMB / E: H\u2082CO\u2083", {
        fontFamily: FONT_BODY,
        fontSize: "13px",
        color: COLORS.mutedHex
      }).setOrigin(0.5, 0.5);
      this.titleBestText = this.add.text(0, 154, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.goldHex
      }).setOrigin(0.5, 0.5);
      this.titleContainer.add([
        this.titlePanelGfx,
        titleText,
        subText,
        acidRule,
        baseRule,
        warnRule,
        this.titleStartBtnBg,
        startLabel,
        this.titleStartZone,
        this.titleControlsText,
        this.titleBestText
      ]);
      this.titleContainer.setScrollFactor(0, 0, true);
      this.drawTitlePanel();
      this.drawStartButton(false);
    }
    drawTitlePanel() {
      this.titlePanelGfx.clear();
      this.titlePanelGfx.fillStyle(COLORS.bgPanel, 0.86);
      this.titlePanelGfx.fillRoundedRect(-300, -162, 600, 344, 24);
      this.titlePanelGfx.lineStyle(2, COLORS.gold, 0.55);
      this.titlePanelGfx.strokeRoundedRect(-300, -162, 600, 344, 24);
      this.titlePanelGfx.fillStyle(COLORS.coral, 0.14);
      this.titlePanelGfx.fillRoundedRect(-268, -32, 260, 36, 12);
      this.titlePanelGfx.lineStyle(1.5, COLORS.coral, 0.55);
      this.titlePanelGfx.strokeRoundedRect(-268, -32, 260, 36, 12);
      this.titlePanelGfx.fillStyle(COLORS.teal, 0.14);
      this.titlePanelGfx.fillRoundedRect(8, -32, 260, 36, 12);
      this.titlePanelGfx.lineStyle(1.5, COLORS.teal, 0.55);
      this.titlePanelGfx.strokeRoundedRect(8, -32, 260, 36, 12);
    }
    drawStartButton(hover) {
      this.titleStartBtnBg.clear();
      this.titleStartBtnBg.fillStyle(hover ? COLORS.goldBright : COLORS.gold, 1);
      this.titleStartBtnBg.fillRoundedRect(-118, 51, 236, 54, 27);
      this.titleStartBtnBg.lineStyle(2, 16777215, hover ? 0.9 : 0.45);
      this.titleStartBtnBg.strokeRoundedRect(-118, 51, 236, 54, 27);
    }
    updateTitleBestText() {
      if (this.highScore > 0) {
        this.titleBestText.setText(`BEST SCORE: ${this.highScore}   \u2022   BEST WAVE: ${this.bestWave}`);
      } else {
        this.titleBestText.setText("");
      }
    }
    buildGameOverOverlay() {
      this.gameOverContainer = this.add.container(0, 0).setDepth(75);
      this.gameOverPanelGfx = this.add.graphics();
      const header = this.add.text(0, -110, "HOMEOSTASIS FAILED", {
        fontFamily: FONT_DISPLAY,
        fontSize: "36px",
        fontStyle: "bold",
        color: COLORS.coralHex,
        stroke: "#160912",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.goReasonText = this.add.text(0, -64, "", {
        fontFamily: FONT_BODY,
        fontSize: "16px",
        color: COLORS.creamHex,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.goStatsText = this.add.text(0, 0, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "18px",
        fontStyle: "bold",
        color: COLORS.goldHex,
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5);
      this.goRestartBtnBg = this.add.graphics();
      const restartLabel = this.add.text(0, 88, "RESTART PATROL", {
        fontFamily: FONT_DISPLAY,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#180a14"
      }).setOrigin(0.5, 0.5);
      this.goRestartZone = this.add.zone(0, 88, 236, 52).setInteractive({ useHandCursor: true });
      this.goRestartZone.on("pointerdown", () => {
        audioManager.unlock();
        audioManager.play("ui_click", 0.6, 0);
        this.restartGame();
      });
      this.goRestartZone.on("pointerover", () => this.drawRestartButton(true));
      this.goRestartZone.on("pointerout", () => this.drawRestartButton(false));
      this.gameOverContainer.add([
        this.gameOverPanelGfx,
        header,
        this.goReasonText,
        this.goStatsText,
        this.goRestartBtnBg,
        restartLabel,
        this.goRestartZone
      ]);
      this.gameOverContainer.setScrollFactor(0, 0, true);
      this.gameOverContainer.setVisible(false);
      this.gameOverPanelGfx.fillStyle(COLORS.bgPanel, 0.9);
      this.gameOverPanelGfx.fillRoundedRect(-260, -152, 520, 290, 22);
      this.gameOverPanelGfx.lineStyle(2, COLORS.coral, 0.7);
      this.gameOverPanelGfx.strokeRoundedRect(-260, -152, 520, 290, 22);
      this.drawRestartButton(false);
    }
    drawRestartButton(hover) {
      this.goRestartBtnBg.clear();
      this.goRestartBtnBg.fillStyle(hover ? COLORS.tealBright : COLORS.teal, 1);
      this.goRestartBtnBg.fillRoundedRect(-118, 62, 236, 52, 26);
      this.goRestartBtnBg.lineStyle(2, 16777215, hover ? 0.9 : 0.45);
      this.goRestartBtnBg.strokeRoundedRect(-118, 62, 236, 52, 26);
    }
    updateMuteLabel() {
      if (!this.muteBtnText) return;
      this.muteBtnText.setText(audioManager.isMuted() ? "MUTED" : "SFX ON");
      this.muteBtnText.setColor(audioManager.isMuted() ? COLORS.mutedHex : COLORS.goldHex);
    }
    layoutAll(w, h) {
      this.bgTile.setSize(w, h);
      const minDim = Math.min(w, h);
      const desiredWorldSpan = ARENA_RADIUS * 2.26;
      this.worldScale = import_phaser2.default.Math.Clamp(minDim / desiredWorldSpan, 0.34, 0.96);
      this.worldContainer.setPosition(w / 2, h / 2).setScale(this.worldScale);
      const compact = w < 900 || h < 500;
      const safeTop = compact ? 10 : 16;
      const safeLeft = compact ? 64 : 20;
      this.waveText.setPosition(safeLeft, safeTop).setFontSize(compact ? "15px" : "18px");
      this.scoreText.setPosition(safeLeft, safeTop + (compact ? 20 : 24)).setFontSize(compact ? "14px" : "16px");
      this.comboText.setPosition(safeLeft, safeTop + (compact ? 38 : 46));
      const muteX = w - 48;
      const muteY = safeTop + 19;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(COLORS.bgPanel, 0.8);
      this.muteBtnBg.fillRoundedRect(muteX - 34, muteY - 19, 68, 38, 12);
      this.muteBtnBg.lineStyle(1.5, COLORS.panelStroke, 0.9);
      this.muteBtnBg.strokeRoundedRect(muteX - 34, muteY - 19, 68, 38, 12);
      this.muteBtnText.setPosition(muteX, muteY);
      this.muteBtnZone.setPosition(muteX, muteY);
      const phX = w / 2;
      const phY = safeTop;
      this.phValueText.setPosition(phX, phY + (compact ? 14 : 16)).setFontSize(compact ? "16px" : "19px");
      this.phStatusText.setPosition(phX, phY + (compact ? 43 : 50)).setFontSize(compact ? "10px" : "11px");
      this.bannerText.setPosition(w / 2, phY + (compact ? 70 : 80));
      const panelW = compact ? Math.min(w - 220, 420) : Math.min(w - 80, 620);
      const panelX = this.isTouchDevice && compact ? Math.max(16, (w - 190 - panelW) / 2) : (w - panelW) / 2;
      const panelH = compact ? 54 : 70;
      const panelY = h - panelH - (compact ? 10 : 16);
      const barGap = 86;
      const barW = (panelW - 36 - barGap) / 2;
      this.hco3Label.setPosition(panelX + 18, panelY + 16).setFontSize(compact ? "11px" : "13px");
      this.hco3ValText.setPosition(panelX + 18 + barW, panelY + 16).setFontSize(compact ? "11px" : "13px");
      const rightBarX = panelX + 18 + barW + barGap;
      this.h2co3Label.setPosition(rightBarX, panelY + 16).setFontSize(compact ? "11px" : "13px");
      this.h2co3ValText.setPosition(rightBarX + barW, panelY + 16).setFontSize(compact ? "11px" : "13px");
      this.energyLabel.setPosition(panelX + panelW / 2, panelY + 16);
      this.hintText.setPosition(panelX + panelW / 2, panelY + panelH - 12).setVisible(!this.isTouchDevice && !compact);
      const btnR = 36;
      const hco3X = w - 128;
      const hco3Y = h - 56;
      const h2co3X = w - 48;
      const h2co3Y = h - 98;
      this.mobileHco3Bg.clear();
      this.mobileHco3Bg.fillStyle(COLORS.bgPanel, 0.85);
      this.mobileHco3Bg.fillCircle(hco3X, hco3Y, btnR);
      this.mobileHco3Bg.lineStyle(3, COLORS.gold, 0.9);
      this.mobileHco3Bg.strokeCircle(hco3X, hco3Y, btnR);
      this.mobileHco3Label.setPosition(hco3X, hco3Y);
      this.mobileHco3Zone.setPosition(hco3X, hco3Y);
      this.mobileH2co3Bg.clear();
      this.mobileH2co3Bg.fillStyle(COLORS.bgPanel, 0.85);
      this.mobileH2co3Bg.fillCircle(h2co3X, h2co3Y, btnR);
      this.mobileH2co3Bg.lineStyle(3, COLORS.teal, 0.9);
      this.mobileH2co3Bg.strokeCircle(h2co3X, h2co3Y, btnR);
      this.mobileH2co3Label.setPosition(h2co3X, h2co3Y);
      this.mobileH2co3Zone.setPosition(h2co3X, h2co3Y);
      this.mobileBtnContainer.setVisible(this.screen === "playing" && this.isTouchDevice);
      const overlayScale = Math.min(1, (w - 32) / 620, (h - 32) / 370);
      this.titleContainer.setPosition(w / 2, h / 2).setScale(overlayScale);
      this.titleControlsText.setText(
        this.isTouchDevice ? "Drag Left: Glide Bio-Guardian   \u2022   Tap Buttons: Deploy Buffer" : "WASD / Arrows: Glide   \u2022   LMB / Q / Space: HCO\u2083\u207B   \u2022   RMB / E / Shift: H\u2082CO\u2083"
      );
      const goScale = Math.min(1, (w - 32) / 540, (h - 32) / 310);
      this.gameOverContainer.setPosition(w / 2, h / 2).setScale(goScale);
    }
    startGame() {
      if (this.screen === "playing") return;
      this.clearEntities();
      this.screen = "playing";
      this.paused = false;
      this.ph = PH_TARGET;
      this.hco3 = INITIAL_BUFFER;
      this.h2co3 = INITIAL_BUFFER;
      this.energy = INITIAL_ENERGY;
      this.score = 0;
      this.wave = 1;
      this.combo = 0;
      this.comboTimer = 0;
      this.neutralized = 0;
      this.waveNeutralized = 0;
      this.waveTarget = 10;
      this.failReason = "none";
      this.spawnTimer = 0.7;
      this.fireCooldown = 0;
      this.hitStopMs = 0;
      this.surgeCooldown = 14;
      this.surgeState = "idle";
      this.surgeTimer = 0;
      this.playerX = 0;
      this.playerY = 140;
      this.playerVx = 0;
      this.playerVy = 0;
      this.playerAngle = -Math.PI / 2;
      this.titleContainer.setVisible(false);
      this.gameOverContainer.setVisible(false);
      this.hudContainer.setVisible(true);
      this.mobileBtnContainer.setVisible(this.isTouchDevice);
      this.showBanner("WAVE 1 \u2014 PROTECT HOMEOSTASIS", COLORS.goldHex, 2.2);
      this.layoutAll(this.viewW, this.viewH);
    }
    restartGame() {
      this.startGame();
    }
    clearEntities() {
      for (const ion of this.ions) {
        ion.sprite.destroy();
        ion.label.destroy();
        ion.ring.destroy();
      }
      this.ions = [];
      for (const p of this.projectiles) {
        p.sprite.destroy();
      }
      this.projectiles = [];
    }
    showBanner(text, colorHex, durationSec) {
      this.bannerText.setText(text).setColor(colorHex).setVisible(true);
      this.waveBannerTimer = durationSec;
    }
    createIon(type, harsh, x, y) {
      const tex = type === "acid" ? "ion_acid" : "ion_base";
      const radius = harsh ? 30 : 21;
      const scale = harsh ? 0.34 : 0.23;
      const sprite = this.add.sprite(x, y, tex).setOrigin(0.5, 0.5).setScale(scale);
      const ringColor = type === "acid" ? COLORS.coral : COLORS.teal;
      const ring = this.add.circle(x, y, radius + (harsh ? 8 : 3)).setStrokeStyle(harsh ? 3 : 1.5, ringColor, harsh ? 0.85 : 0.35);
      const labelStr = harsh ? type === "acid" ? "2\xD7 H\u207A" : "2\xD7 OH\u207B" : type === "acid" ? "H\u207A" : "OH\u207B";
      const label = this.add.text(x, y - radius - 10, labelStr, {
        fontFamily: FONT_DISPLAY,
        fontSize: harsh ? "13px" : "12px",
        fontStyle: "bold",
        color: type === "acid" ? COLORS.coralHex : COLORS.tealHex,
        stroke: "#160912",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.worldContainer.add([ring, sprite, label]);
      const baseSpeed = (46 + this.wave * 6.5) * (harsh ? 0.8 : 1) * (0.9 + Math.random() * 0.25);
      const ion = {
        sprite,
        label,
        ring,
        type,
        harsh,
        hp: harsh ? 2 : 1,
        maxHp: harsh ? 2 : 1,
        x,
        y,
        vx: 0,
        vy: 0,
        radius,
        wobblePhase: Math.random() * Math.PI * 2,
        baseSpeed
      };
      this.ions.push(ion);
      return ion;
    }
    tryDeployBuffer(type) {
      if (this.fireCooldown > 0) return;
      if (type === "hco3") {
        this.hco3 = Math.max(0, this.hco3 - BUFFER_DEPLOY_COST);
        if (this.hco3 <= 0) {
          this.triggerBufferCrash("hco3_depleted");
          return;
        }
      } else {
        this.h2co3 = Math.max(0, this.h2co3 - BUFFER_DEPLOY_COST);
        if (this.h2co3 <= 0) {
          this.triggerBufferCrash("h2co3_depleted");
          return;
        }
      }
      this.fireCooldown = BUFFER_FIRE_COOLDOWN_MS;
      audioManager.play("deploy", 0.55, 0.08);
      let angle = this.playerAngle;
      const targetIonType = type === "hco3" ? "acid" : "base";
      if (this.hasPointerAim && !this.isTouchDevice) {
        angle = Math.atan2(this.aimWorldY - this.playerY, this.aimWorldX - this.playerX);
        this.playerAngle = angle;
      } else {
        let bestDist = 380;
        let bestIon = null;
        for (const ion of this.ions) {
          if (ion.type !== targetIonType) continue;
          const d = Math.hypot(ion.x - this.playerX, ion.y - this.playerY);
          if (d < bestDist) {
            bestDist = d;
            bestIon = ion;
          }
        }
        if (bestIon) {
          angle = Math.atan2(bestIon.y - this.playerY, bestIon.x - this.playerX);
          this.playerAngle = angle;
        }
      }
      const spawnX = this.playerX + Math.cos(angle) * 24;
      const spawnY = this.playerY + Math.sin(angle) * 24;
      const tex = type === "hco3" ? "buffer_hco3" : "buffer_h2co3";
      const sprite = this.add.sprite(spawnX, spawnY, tex).setOrigin(0.5, 0.5).setScale(0.18);
      this.worldContainer.add(sprite);
      this.projectiles.push({
        sprite,
        type,
        x: spawnX,
        y: spawnY,
        vx: Math.cos(angle) * BUFFER_PROJECTILE_SPEED,
        vy: Math.sin(angle) * BUFFER_PROJECTILE_SPEED,
        radius: 16,
        life: 1.5
      });
    }
    triggerBufferCrash(reason) {
      this.ph = reason === "hco3_depleted" ? 7.31 : 7.49;
      this.triggerVignette(reason === "hco3_depleted" ? COLORS.coral : COLORS.teal, 0.72);
      this.cameras.main.shake(320, 0.015);
      this.triggerGameOver(reason);
    }
    triggerGameOver(reason) {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      this.failReason = reason;
      audioManager.play("buffer_crash", 0.8, 0);
      if (this.score > this.highScore) this.highScore = this.score;
      if (this.wave > this.bestWave) this.bestWave = this.wave;
      saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
      this.updateTitleBestText();
      const reasonCopy = {
        none: "",
        acidosis: `ACIDOSIS: Bloodstream pH dropped to ${this.ph.toFixed(2)} (< 7.35)`,
        alkalosis: `ALKALOSIS: Bloodstream pH rose to ${this.ph.toFixed(2)} (> 7.45)`,
        hco3_depleted: "HCO\u2083\u207B DEPLETED: Buffer capacity collapsed \u2192 Sudden Acidosis!",
        h2co3_depleted: "H\u2082CO\u2083 DEPLETED: Buffer capacity collapsed \u2192 Sudden Alkalosis!"
      };
      this.goReasonText.setText(reasonCopy[reason]);
      this.goStatsText.setText(
        `SCORE: ${this.score}   \u2022   BEST: ${this.highScore}
WAVE REACHED: ${this.wave}   \u2022   NEUTRALIZED: ${this.neutralized}`
      );
      this.mobileBtnContainer.setVisible(false);
      this.gameOverContainer.setVisible(true);
      this.layoutAll(this.viewW, this.viewH);
    }
    spawnBurst(x, y, color, count, ringRadius = 48) {
      const ring = this.add.circle(x, y, 8).setStrokeStyle(3, color, 0.9);
      this.worldContainer.add(ring);
      this.tweens.add({
        targets: ring,
        radius: ringRadius,
        alpha: 0,
        duration: 280,
        ease: "Cubic.easeOut",
        onUpdate: () => {
          ring.setStrokeStyle(2.5 * ring.alpha, color, ring.alpha);
        },
        onComplete: () => ring.destroy()
      });
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2 + Math.random() * 0.4;
        const dist = 24 + Math.random() * ringRadius * 0.9;
        const dot = this.add.image(x, y, "glow_dot").setTint(i % 2 === 0 ? color : COLORS.goldBright).setScale(0.18 + Math.random() * 0.22);
        this.worldContainer.add(dot);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(a) * dist,
          y: y + Math.sin(a) * dist,
          alpha: 0,
          scale: 0.04,
          duration: 260 + Math.random() * 180,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnFloatingText(x, y, text, colorHex, fontSize = "14px") {
      const label = this.add.text(x, y, text, {
        fontFamily: FONT_DISPLAY,
        fontSize,
        fontStyle: "bold",
        color: colorHex,
        stroke: "#160912",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.worldContainer.add(label);
      this.tweens.add({
        targets: label,
        y: y - 42,
        alpha: 0,
        duration: 780,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    triggerVignette(color, alpha) {
      this.vignetteColor = color;
      this.vignetteAlpha = Math.max(this.vignetteAlpha, alpha);
    }
    update(_time, delta) {
      const dtMs = Math.min(delta, 50);
      this.stepSimulation(dtMs / 1e3);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.hitStopMs > 0) {
        this.hitStopMs = Math.max(0, this.hitStopMs - dt * 1e3);
        this.renderWorldVisuals(dt);
        this.renderHUD();
        return;
      }
      const surgeSpeedMult = this.surgeState === "active" ? 4.8 : this.surgeState === "telegraph" ? 1.8 : 1;
      const flowAngle = this.surgeState !== "idle" ? this.surgeAngle : 0.25;
      this.bgOffsetX -= Math.cos(flowAngle) * 18 * surgeSpeedMult * dt;
      this.bgOffsetY -= Math.sin(flowAngle) * 18 * surgeSpeedMult * dt;
      this.bgTile.tilePositionX = this.bgOffsetX;
      this.bgTile.tilePositionY = this.bgOffsetY;
      for (const m of this.motes) {
        const mSpeed = m.speed * (this.surgeState === "active" ? 3.5 : 1);
        m.x += Math.cos(flowAngle) * mSpeed * dt;
        m.y += Math.sin(flowAngle) * mSpeed * dt + Math.sin(this.simTime * 1.4 + m.phase) * 6 * dt;
        if (Math.hypot(m.x, m.y) > ARENA_RADIUS + 200) {
          const backA = flowAngle + Math.PI + (Math.random() - 0.5) * 1.4;
          m.x = Math.cos(backA) * (ARENA_RADIUS + 140);
          m.y = Math.sin(backA) * (ARENA_RADIUS + 140);
        }
        m.sprite.setPosition(m.x, m.y);
      }
      if (this.screen === "title") {
        this.playerAngle = this.simTime * 0.65;
        this.playerX = Math.cos(this.playerAngle) * 155;
        this.playerY = Math.sin(this.playerAngle) * 155;
        this.playerSprite.setPosition(this.playerX, this.playerY).setRotation(this.playerAngle + Math.PI / 2);
        for (let i = 0; i < this.ions.length; i++) {
          const ion = this.ions[i];
          const a = this.simTime * 0.28 + i / this.ions.length * Math.PI * 2;
          ion.x = Math.cos(a) * 330;
          ion.y = Math.sin(a) * 260;
          ion.sprite.setPosition(ion.x, ion.y).setRotation(this.simTime * (ion.type === "base" ? 1.2 : -0.8));
          ion.ring.setPosition(ion.x, ion.y);
          ion.label.setPosition(ion.x, ion.y - ion.radius - 10);
        }
        this.renderWorldVisuals(dt);
        return;
      }
      if (this.screen !== "playing" || this.paused) {
        this.renderWorldVisuals(dt);
        this.renderHUD();
        return;
      }
      if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt * 1e3);
      if (this.alarmCooldown > 0) this.alarmCooldown -= dt;
      if (this.waveBannerTimer > 0) {
        this.waveBannerTimer -= dt;
        if (this.waveBannerTimer <= 0) this.bannerText.setVisible(false);
      }
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 0;
      }
      this.updateBloodPressureSurge(dt);
      this.updatePlayerMovement(dt);
      if (this.energy > 1) {
        const regen = BUFFER_PASSIVE_REGEN * dt;
        const needHco3 = this.hco3 < MAX_BUFFER;
        const needH2co3 = this.h2co3 < MAX_BUFFER;
        if (needHco3 || needH2co3) {
          if (needHco3) this.hco3 = Math.min(MAX_BUFFER, this.hco3 + regen);
          if (needH2co3) this.h2co3 = Math.min(MAX_BUFFER, this.h2co3 + regen);
          this.energy = Math.max(0, this.energy - BUFFER_ENERGY_REGEN_COST * dt);
        }
      }
      this.updateSpawner(dt);
      this.updateProjectiles(dt);
      this.updateIons(dt);
      const nearEdge = this.ph <= PH_MIN + 0.015 || this.ph >= PH_MAX - 0.015;
      const lowBuffer = this.hco3 < 16 || this.h2co3 < 16;
      if ((nearEdge || lowBuffer) && this.alarmCooldown <= 0) {
        audioManager.play("ph_alarm", 0.35, 0);
        this.alarmCooldown = 1.15;
      }
      if (this.vignetteAlpha > 0) {
        this.vignetteAlpha = Math.max(0, this.vignetteAlpha - dt * 1.4);
      }
      this.renderWorldVisuals(dt);
      this.renderHUD();
    }
    updateBloodPressureSurge(dt) {
      if (this.surgeState === "idle") {
        this.surgeCooldown -= dt;
        if (this.surgeCooldown <= 0) {
          this.surgeState = "telegraph";
          this.surgeTimer = SURGE_TELEGRAPH_SEC;
          this.surgeAngle = Math.random() * Math.PI * 2;
          this.showBanner("BLOOD PRESSURE SURGE INCOMING!", COLORS.coralHex, SURGE_TELEGRAPH_SEC);
        }
      } else if (this.surgeState === "telegraph") {
        this.surgeTimer -= dt;
        if (this.surgeTimer <= 0) {
          this.surgeState = "active";
          this.surgeTimer = SURGE_DURATION_SEC;
          audioManager.play("surge_whoosh", 0.72, 0);
          this.showBanner("SYSTOLIC CURRENT SURGE!", COLORS.goldHex, 1.5);
        }
      } else if (this.surgeState === "active") {
        this.surgeTimer -= dt;
        if (this.surgeTimer <= 0) {
          this.surgeState = "idle";
          this.surgeCooldown = SURGE_INTERVAL_MIN + Math.random() * (SURGE_INTERVAL_MAX - SURGE_INTERVAL_MIN);
        }
      }
    }
    updatePlayerMovement(dt) {
      let ix = 0;
      let iy = 0;
      if (this.keys?.A.isDown || this.cursors?.left.isDown) ix -= 1;
      if (this.keys?.D.isDown || this.cursors?.right.isDown) ix += 1;
      if (this.keys?.W.isDown || this.cursors?.up.isDown) iy -= 1;
      if (this.keys?.S.isDown || this.cursors?.down.isDown) iy += 1;
      if (Math.abs(this.joyVecX) > 0.05 || Math.abs(this.joyVecY) > 0.05) {
        ix += this.joyVecX;
        iy += this.joyVecY;
      }
      const pads = navigator.getGamepads?.();
      if (pads && pads[0]) {
        const gp = pads[0];
        if (Math.abs(gp.axes[0] || 0) > 0.18) ix += gp.axes[0];
        if (Math.abs(gp.axes[1] || 0) > 0.18) iy += gp.axes[1];
        if (gp.buttons[0]?.pressed || gp.buttons[4]?.pressed) this.tryDeployBuffer("hco3");
        if (gp.buttons[1]?.pressed || gp.buttons[5]?.pressed) this.tryDeployBuffer("h2co3");
      }
      const len = Math.hypot(ix, iy);
      if (len > 1) {
        ix /= len;
        iy /= len;
      }
      this.playerVx += ix * PLAYER_ACCEL * dt;
      this.playerVy += iy * PLAYER_ACCEL * dt;
      if (this.surgeState === "active") {
        this.playerVx += Math.cos(this.surgeAngle) * SURGE_FORCE_PLAYER * dt * 2.2;
        this.playerVy += Math.sin(this.surgeAngle) * SURGE_FORCE_PLAYER * dt * 2.2;
      }
      const drag = Math.pow(PLAYER_DRAG, dt * 60);
      this.playerVx *= drag;
      this.playerVy *= drag;
      const speed = Math.hypot(this.playerVx, this.playerVy);
      if (speed > PLAYER_MAX_SPEED) {
        this.playerVx = this.playerVx / speed * PLAYER_MAX_SPEED;
        this.playerVy = this.playerVy / speed * PLAYER_MAX_SPEED;
      }
      this.playerX += this.playerVx * dt;
      this.playerY += this.playerVy * dt;
      const distFromCenter = Math.hypot(this.playerX, this.playerY);
      const minDist = CORE_RADIUS + PLAYER_RADIUS + 8;
      const maxDist = ARENA_RADIUS - PLAYER_RADIUS - 10;
      if (distFromCenter < minDist && distFromCenter > 1e-3) {
        this.playerX = this.playerX / distFromCenter * minDist;
        this.playerY = this.playerY / distFromCenter * minDist;
      } else if (distFromCenter > maxDist) {
        this.playerX = this.playerX / distFromCenter * maxDist;
        this.playerY = this.playerY / distFromCenter * maxDist;
      }
      if (this.hasPointerAim && !this.isTouchDevice) {
        this.playerAngle = Math.atan2(this.aimWorldY - this.playerY, this.aimWorldX - this.playerX);
      } else if (speed > 20) {
        this.playerAngle = Math.atan2(this.playerVy, this.playerVx);
      }
      this.playerSprite.setPosition(this.playerX, this.playerY).setRotation(this.playerAngle);
      this.playerSprite.anims.timeScale = import_phaser2.default.Math.Clamp(0.75 + speed / 260, 0.75, 1.55);
    }
    updateSpawner(dt) {
      this.spawnTimer -= dt;
      if (this.spawnTimer > 0) return;
      const maxIons = Math.min(14, 5 + this.wave * 2);
      if (this.ions.length < maxIons) {
        const angle = Math.random() * Math.PI * 2;
        const spawnDist = ARENA_RADIUS + 26;
        const bias = Math.sin(this.simTime * 0.18 + this.wave) * 0.22;
        const type = Math.random() < 0.5 + bias ? "acid" : "base";
        const harshChance = Math.min(0.32, 0.08 + (this.wave - 1) * 0.05);
        const harsh = this.wave >= 1 && Math.random() < harshChance;
        this.createIon(type, harsh, Math.cos(angle) * spawnDist, Math.sin(angle) * spawnDist);
      }
      const baseInterval = Math.max(0.62, 1.75 - this.wave * 0.14);
      this.spawnTimer = baseInterval * (0.85 + Math.random() * 0.3);
    }
    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.life -= dt;
        const matchType = p.type === "hco3" ? "acid" : "base";
        let nearest = null;
        let nearestDist = 165;
        for (const ion of this.ions) {
          if (ion.type !== matchType) continue;
          const d = Math.hypot(ion.x - p.x, ion.y - p.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = ion;
          }
        }
        if (nearest) {
          const desiredAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          const curAngle = Math.atan2(p.vy, p.vx);
          const diff = import_phaser2.default.Math.Angle.Wrap(desiredAngle - curAngle);
          const newAngle = curAngle + import_phaser2.default.Math.Clamp(diff, -5.5 * dt, 5.5 * dt);
          p.vx = Math.cos(newAngle) * BUFFER_PROJECTILE_SPEED;
          p.vy = Math.sin(newAngle) * BUFFER_PROJECTILE_SPEED;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.sprite.setPosition(p.x, p.y).setRotation(this.simTime * 4);
        let hit = false;
        for (let j = this.ions.length - 1; j >= 0; j--) {
          const ion = this.ions[j];
          const d = Math.hypot(ion.x - p.x, ion.y - p.y);
          if (d <= p.radius + ion.radius) {
            hit = true;
            const isMatch = p.type === "hco3" && ion.type === "acid" || p.type === "h2co3" && ion.type === "base";
            if (isMatch) {
              this.handleNeutralization(ion, j, p.type);
            } else {
              this.spawnBurst(p.x, p.y, 11184810, 5, 22);
              this.spawnFloatingText(p.x, p.y - 12, "MISMATCH!", COLORS.mutedHex, "12px");
              audioManager.play("ui_click", 0.35, 0.2);
            }
            break;
          }
        }
        if (hit || p.life <= 0 || Math.hypot(p.x, p.y) > ARENA_RADIUS + 90) {
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }
    handleNeutralization(ion, ionIndex, bufferType) {
      ion.hp -= 1;
      if (ion.hp > 0) {
        ion.label.setText(ion.type === "acid" ? "H\u207A (1)" : "OH\u207B (1)");
        ion.sprite.setTint(16777215).setTintMode(import_phaser2.default.TintModes.FILL);
        this.time.delayedCall(70, () => {
          if (ion.sprite.active) {
            ion.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
          }
        });
        this.spawnBurst(ion.x, ion.y, COLORS.gold, 8, 34);
        audioManager.play(ion.type === "acid" ? "neutralize_acid" : "neutralize_base", 0.6, 0.08);
        return;
      }
      const wasHarsh = ion.harsh;
      const ix = ion.x;
      const iy = ion.y;
      ion.sprite.destroy();
      ion.label.destroy();
      ion.ring.destroy();
      this.ions.splice(ionIndex, 1);
      const gain = wasHarsh ? BUFFER_CONVERT_GAIN * 1.45 : BUFFER_CONVERT_GAIN;
      if (bufferType === "hco3") {
        this.h2co3 = Math.min(MAX_BUFFER, this.h2co3 + gain);
      } else {
        this.hco3 = Math.min(MAX_BUFFER, this.hco3 + gain);
      }
      this.energy = Math.min(MAX_ENERGY, this.energy + (wasHarsh ? ENERGY_PER_HARSH : ENERGY_PER_NEUTRALIZE));
      if (this.ph < PH_TARGET) {
        this.ph = Math.min(PH_TARGET, this.ph + PH_RECOVERY_ON_NEUTRALIZE);
      } else if (this.ph > PH_TARGET) {
        this.ph = Math.max(PH_TARGET, this.ph - PH_RECOVERY_ON_NEUTRALIZE);
      }
      this.combo += 1;
      this.comboTimer = 3.4;
      this.neutralized += 1;
      this.waveNeutralized += 1;
      const pts = (wasHarsh ? 250 : 100) * Math.min(5, 1 + Math.floor(this.combo / 4));
      this.score += pts;
      const color = bufferType === "hco3" ? COLORS.coralBright : COLORS.tealBright;
      const eqText = bufferType === "hco3" ? "H\u207A + HCO\u2083\u207B \u2192 H\u2082CO\u2083" : "OH\u207B + H\u2082CO\u2083 \u2192 HCO\u2083\u207B";
      this.spawnFloatingText(ix, iy, eqText, bufferType === "hco3" ? COLORS.goldHex : COLORS.tealHex, wasHarsh ? "15px" : "13px");
      this.spawnBurst(ix, iy, color, wasHarsh ? 18 : 10, wasHarsh ? 76 : 46);
      if (wasHarsh) {
        this.hitStopMs = HITSTOP_HARSH_MS;
        this.cameras.main.shake(110, 6e-3);
        audioManager.play("harsh_absorb", 0.85, 0.03);
        navigator.vibrate?.(20);
      } else {
        audioManager.play(bufferType === "hco3" ? "neutralize_acid" : "neutralize_base", 0.65, 0.08);
        navigator.vibrate?.(10);
      }
      if (this.waveNeutralized >= this.waveTarget) {
        this.wave += 1;
        this.waveNeutralized = 0;
        this.waveTarget = 10 + (this.wave - 1) * 4;
        this.showBanner(`WAVE ${this.wave} \u2014 METABOLIC SPIKE!`, COLORS.goldHex, 2.2);
        if (this.wave > this.bestWave) this.bestWave = this.wave;
        if (this.score > this.highScore) this.highScore = this.score;
        saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
      }
    }
    updateIons(dt) {
      for (let i = this.ions.length - 1; i >= 0; i--) {
        const ion = this.ions[i];
        const toCoreAngle = Math.atan2(-ion.y, -ion.x);
        const perpAngle = toCoreAngle + Math.PI / 2;
        const wobble = Math.sin(this.simTime * 2.6 + ion.wobblePhase) * 26;
        let vx = Math.cos(toCoreAngle) * ion.baseSpeed + Math.cos(perpAngle) * wobble;
        let vy = Math.sin(toCoreAngle) * ion.baseSpeed + Math.sin(perpAngle) * wobble;
        if (this.surgeState === "active") {
          vx += Math.cos(this.surgeAngle) * SURGE_FORCE_ION;
          vy += Math.sin(this.surgeAngle) * SURGE_FORCE_ION;
        }
        ion.vx = vx;
        ion.vy = vy;
        ion.x += vx * dt;
        ion.y += vy * dt;
        const distCenter = Math.hypot(ion.x, ion.y);
        if (distCenter > ARENA_RADIUS + 70) {
          ion.x = ion.x / distCenter * (ARENA_RADIUS + 68);
          ion.y = ion.y / distCenter * (ARENA_RADIUS + 68);
        }
        ion.sprite.setPosition(ion.x, ion.y).setRotation(this.simTime * (ion.type === "base" ? 1.8 : -1.1));
        const pulseScale = ion.harsh ? 1 + Math.sin(this.simTime * 7 + ion.wobblePhase) * 0.08 : 1;
        ion.ring.setPosition(ion.x, ion.y).setScale(pulseScale);
        ion.label.setPosition(ion.x, ion.y - ion.radius - 11);
        const distPlayer = Math.hypot(ion.x - this.playerX, ion.y - this.playerY);
        if (distPlayer <= ion.radius + PLAYER_RADIUS + 4) {
          if (!ion.harsh && this.energy >= ENERGY_SHIELD_ABSORB_COST) {
            this.energy -= ENERGY_SHIELD_ABSORB_COST;
            this.spawnBurst(ion.x, ion.y, COLORS.gold, 10, 42);
            this.spawnFloatingText(ion.x, ion.y, "SHIELD BLOCK", COLORS.goldHex, "13px");
            audioManager.play("deploy", 0.6, 0.1);
            ion.sprite.destroy();
            ion.label.destroy();
            ion.ring.destroy();
            this.ions.splice(i, 1);
            continue;
          } else {
            const pushA = Math.atan2(this.playerY - ion.y, this.playerX - ion.x);
            this.playerVx += Math.cos(pushA) * 180;
            this.playerVy += Math.sin(pushA) * 180;
          }
        }
        if (distCenter <= CORE_RADIUS + ion.radius - 4) {
          const shift = ion.harsh ? PH_IMPACT_HARSH : PH_IMPACT_NORMAL;
          if (ion.type === "acid") {
            this.ph -= shift;
            this.triggerVignette(COLORS.coral, 0.52);
            this.spawnBurst(ion.x, ion.y, COLORS.coral, 16, 70);
            this.spawnFloatingText(0, -CORE_RADIUS - 14, `-${shift.toFixed(3)} pH (H\u207A)`, COLORS.coralHex, "15px");
          } else {
            this.ph += shift;
            this.triggerVignette(COLORS.teal, 0.52);
            this.spawnBurst(ion.x, ion.y, COLORS.teal, 16, 70);
            this.spawnFloatingText(0, -CORE_RADIUS - 14, `+${shift.toFixed(3)} pH (OH\u207B)`, COLORS.tealHex, "15px");
          }
          this.combo = 0;
          this.cameras.main.shake(180, ion.harsh ? 0.014 : 9e-3);
          audioManager.play("ph_shock", 0.75, 0.05);
          navigator.vibrate?.(35);
          ion.sprite.destroy();
          ion.label.destroy();
          ion.ring.destroy();
          this.ions.splice(i, 1);
          if (this.ph < PH_MIN) {
            this.triggerGameOver("acidosis");
            return;
          } else if (this.ph > PH_MAX) {
            this.triggerGameOver("alkalosis");
            return;
          }
        }
      }
    }
    renderWorldVisuals(_dt) {
      this.arenaGfx.clear();
      const pulse = Math.sin(this.simTime * 2.2) * 3;
      this.arenaGfx.lineStyle(12, COLORS.coral, 0.1);
      this.arenaGfx.strokeCircle(0, 0, ARENA_RADIUS + 8 + pulse);
      this.arenaGfx.lineStyle(3, COLORS.gold, 0.42);
      this.arenaGfx.strokeCircle(0, 0, ARENA_RADIUS);
      this.arenaGfx.lineStyle(1.5, COLORS.teal, 0.16);
      this.arenaGfx.strokeCircle(0, 0, ARENA_RADIUS * 0.62);
      this.surgeGfx.clear();
      if (this.surgeState === "telegraph" || this.surgeState === "active") {
        const isAct = this.surgeState === "active";
        const color = isAct ? COLORS.goldBright : COLORS.coralBright;
        const alpha = isAct ? 0.42 : 0.25 + Math.sin(this.simTime * 10) * 0.14;
        const cos = Math.cos(this.surgeAngle);
        const sin = Math.sin(this.surgeAngle);
        const px = -sin;
        const py = cos;
        const speed = isAct ? 360 : 120;
        const travel = this.simTime * speed % 220;
        this.surgeGfx.lineStyle(isAct ? 3.5 : 2.5, color, alpha);
        for (let lane = -3; lane <= 3; lane++) {
          const offset = lane * 110;
          for (let step = -2; step <= 2; step++) {
            const along = step * 220 + travel - 110;
            const cx = cos * along + px * offset;
            const cy = sin * along + py * offset;
            if (Math.hypot(cx, cy) > ARENA_RADIUS - 30) continue;
            const tipX = cx + cos * 18;
            const tipY = cy + sin * 18;
            const lX = cx - cos * 10 + px * 14;
            const lY = cy - sin * 10 + py * 14;
            const rX = cx - cos * 10 - px * 14;
            const rY = cy - sin * 10 - py * 14;
            this.surgeGfx.beginPath();
            this.surgeGfx.moveTo(lX, lY);
            this.surgeGfx.lineTo(tipX, tipY);
            this.surgeGfx.lineTo(rX, rY);
            this.surgeGfx.strokePath();
          }
        }
      }
      this.coreAuraGfx.clear();
      const phRatio = import_phaser2.default.Math.Clamp((this.ph - PH_MIN) / (PH_MAX - PH_MIN), 0, 1);
      const coreColor = phRatio < 0.3 ? COLORS.coral : phRatio > 0.7 ? COLORS.teal : COLORS.gold;
      const corePulse = Math.sin(this.simTime * 3.4) * 4;
      this.coreAuraGfx.fillStyle(coreColor, 0.12);
      this.coreAuraGfx.fillCircle(0, 0, CORE_RADIUS + 18 + corePulse);
      this.coreAuraGfx.lineStyle(2.5, coreColor, 0.65);
      this.coreAuraGfx.strokeCircle(0, 0, CORE_RADIUS + 6 + corePulse * 0.5);
      this.coreSprite.setRotation(this.simTime * 0.14);
      this.playerShieldGfx.clear();
      this.aimGfx.clear();
      if (this.screen === "playing") {
        const shieldFrac = this.energy / MAX_ENERGY;
        const canBlock = this.energy >= ENERGY_SHIELD_ABSORB_COST;
        this.playerShieldGfx.lineStyle(2.5, canBlock ? COLORS.gold : COLORS.panelStroke, canBlock ? 0.55 : 0.25);
        this.playerShieldGfx.beginPath();
        this.playerShieldGfx.arc(
          this.playerX,
          this.playerY,
          PLAYER_RADIUS + 10,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * shieldFrac
        );
        this.playerShieldGfx.strokePath();
        const ax = this.playerX + Math.cos(this.playerAngle) * 44;
        const ay = this.playerY + Math.sin(this.playerAngle) * 44;
        this.aimGfx.fillStyle(COLORS.goldBright, 0.7);
        this.aimGfx.fillCircle(ax, ay, 3.5);
      }
      this.vignetteGfx.clear();
      if (this.vignetteAlpha > 0.01) {
        this.vignetteGfx.lineStyle(26, this.vignetteColor, this.vignetteAlpha * 0.75);
        this.vignetteGfx.strokeRect(0, 0, this.viewW, this.viewH);
        this.vignetteGfx.fillStyle(this.vignetteColor, this.vignetteAlpha * 0.14);
        this.vignetteGfx.fillRect(0, 0, this.viewW, this.viewH);
      }
    }
    renderHUD() {
      if (this.screen === "title") return;
      const w = this.viewW;
      const h = this.viewH;
      const compact = w < 900 || h < 500;
      const safeTop = compact ? 10 : 16;
      this.waveText.setText(`WAVE ${this.wave}  (${this.waveNeutralized}/${this.waveTarget})`);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.comboText.setText(this.combo >= 2 ? `${this.combo}\xD7 COMBO` : "");
      const meterW = compact ? 220 : 280;
      const meterX = w / 2 - meterW / 2;
      const meterY = safeTop;
      const meterH = compact ? 54 : 62;
      this.phMeterGfx.clear();
      this.phMeterGfx.fillStyle(COLORS.bgPanel, 0.84);
      this.phMeterGfx.fillRoundedRect(meterX - 16, meterY, meterW + 32, meterH, 16);
      this.phMeterGfx.lineStyle(1.5, COLORS.panelStroke, 0.9);
      this.phMeterGfx.strokeRoundedRect(meterX - 16, meterY, meterW + 32, meterH, 16);
      const trackY = meterY + (compact ? 26 : 30);
      const trackH = 8;
      this.phMeterGfx.fillStyle(COLORS.coral, 0.85);
      this.phMeterGfx.fillRoundedRect(meterX, trackY, meterW * 0.25, trackH, { tl: 4, bl: 4, tr: 0, br: 0 });
      this.phMeterGfx.fillStyle(COLORS.gold, 0.9);
      this.phMeterGfx.fillRect(meterX + meterW * 0.25, trackY, meterW * 0.5, trackH);
      this.phMeterGfx.fillStyle(COLORS.teal, 0.85);
      this.phMeterGfx.fillRoundedRect(meterX + meterW * 0.75, trackY, meterW * 0.25, trackH, { tl: 0, bl: 0, tr: 4, br: 4 });
      const phFrac = import_phaser2.default.Math.Clamp((this.ph - PH_MIN) / (PH_MAX - PH_MIN), 0, 1);
      const needleX = meterX + phFrac * meterW;
      this.phMeterGfx.fillStyle(16777215, 1);
      this.phMeterGfx.fillCircle(needleX, trackY + trackH / 2, 6);
      this.phMeterGfx.lineStyle(2, 1444114, 1);
      this.phMeterGfx.strokeCircle(needleX, trackY + trackH / 2, 6);
      this.phValueText.setText(`pH ${this.ph.toFixed(2)}`);
      if (this.ph <= PH_MIN + 0.015) {
        this.phStatusText.setText("ACIDOSIS RISK (< 7.35)").setColor(COLORS.coralHex);
      } else if (this.ph >= PH_MAX - 0.015) {
        this.phStatusText.setText("ALKALOSIS RISK (> 7.45)").setColor(COLORS.tealHex);
      } else {
        this.phStatusText.setText("7.35  \u2022  HOMEOSTASIS  \u2022  7.45").setColor(COLORS.safeHex);
      }
      this.bannerBg.clear();
      if (this.bannerText.visible && this.bannerText.text.length > 0) {
        const bw = this.bannerText.width + 28;
        const bh = 28;
        this.bannerBg.fillStyle(COLORS.bgPanel, 0.85);
        this.bannerBg.fillRoundedRect(this.bannerText.x - bw / 2, this.bannerText.y - bh / 2, bw, bh, 12);
        this.bannerBg.lineStyle(1.5, COLORS.gold, 0.6);
        this.bannerBg.strokeRoundedRect(this.bannerText.x - bw / 2, this.bannerText.y - bh / 2, bw, bh, 12);
      }
      const panelW = compact ? Math.min(w - 220, 420) : Math.min(w - 80, 620);
      const panelX = this.isTouchDevice && compact ? Math.max(16, (w - 190 - panelW) / 2) : (w - panelW) / 2;
      const panelH = compact ? 54 : 70;
      const panelY = h - panelH - (compact ? 10 : 16);
      const barGap = 86;
      const barW = (panelW - 36 - barGap) / 2;
      const barY = panelY + 28;
      const barH = 12;
      this.bufferPanelGfx.clear();
      this.bufferPanelGfx.fillStyle(COLORS.bgPanel, 0.84);
      this.bufferPanelGfx.fillRoundedRect(panelX, panelY, panelW, panelH, 16);
      this.bufferPanelGfx.lineStyle(1.5, COLORS.panelStroke, 0.9);
      this.bufferPanelGfx.strokeRoundedRect(panelX, panelY, panelW, panelH, 16);
      const hco3Frac = import_phaser2.default.Math.Clamp(this.hco3 / MAX_BUFFER, 0, 1);
      const hco3Low = this.hco3 < 18 && Math.floor(this.simTime * 8) % 2 === 0;
      this.bufferPanelGfx.fillStyle(2955047, 1);
      this.bufferPanelGfx.fillRoundedRect(panelX + 18, barY, barW, barH, 6);
      if (hco3Frac > 0) {
        this.bufferPanelGfx.fillStyle(hco3Low ? COLORS.coral : COLORS.gold, 1);
        this.bufferPanelGfx.fillRoundedRect(panelX + 18, barY, Math.max(6, barW * hco3Frac), barH, 6);
      }
      this.hco3ValText.setText(`${Math.round(this.hco3)}%`).setColor(this.hco3 < 18 ? COLORS.dangerHex : COLORS.creamHex);
      const enX = panelX + 18 + barW + 10;
      const enW = barGap - 20;
      const enFrac = import_phaser2.default.Math.Clamp(this.energy / MAX_ENERGY, 0, 1);
      this.bufferPanelGfx.fillStyle(2955047, 1);
      this.bufferPanelGfx.fillRoundedRect(enX, barY + 2, enW, 8, 4);
      if (enFrac > 0) {
        this.bufferPanelGfx.fillStyle(COLORS.goldBright, 0.95);
        this.bufferPanelGfx.fillRoundedRect(enX, barY + 2, Math.max(4, enW * enFrac), 8, 4);
      }
      const rightBarX = panelX + 18 + barW + barGap;
      const h2co3Frac = import_phaser2.default.Math.Clamp(this.h2co3 / MAX_BUFFER, 0, 1);
      const h2co3Low = this.h2co3 < 18 && Math.floor(this.simTime * 8) % 2 === 0;
      this.bufferPanelGfx.fillStyle(2955047, 1);
      this.bufferPanelGfx.fillRoundedRect(rightBarX, barY, barW, barH, 6);
      if (h2co3Frac > 0) {
        this.bufferPanelGfx.fillStyle(h2co3Low ? COLORS.coral : COLORS.teal, 1);
        this.bufferPanelGfx.fillRoundedRect(rightBarX, barY, Math.max(6, barW * h2co3Frac), barH, 6);
      }
      this.h2co3ValText.setText(`${Math.round(this.h2co3)}%`).setColor(this.h2co3 < 18 ? COLORS.dangerHex : COLORS.creamHex);
      this.joyGfx.clear();
      if (this.joyPointerId !== null) {
        this.joyGfx.lineStyle(2.5, COLORS.gold, 0.5);
        this.joyGfx.strokeCircle(this.joyOriginX, this.joyOriginY, 48);
        this.joyGfx.fillStyle(COLORS.gold, 0.45);
        this.joyGfx.fillCircle(
          this.joyOriginX + this.joyVecX * 42,
          this.joyOriginY + this.joyVecY * 42,
          20
        );
      }
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        wave: this.wave,
        bestWave: this.bestWave,
        lives: this.screen === "gameover" ? 0 : 1,
        ph: Math.round(this.ph * 1e3) / 1e3,
        hco3: Math.round(this.hco3 * 10) / 10,
        h2co3: Math.round(this.h2co3 * 10) / 10,
        energy: Math.round(this.energy * 10) / 10,
        combo: this.combo,
        neutralized: this.neutralized,
        surgeActive: this.surgeState === "active",
        failReason: this.failReason,
        player: {
          x: Math.round(this.playerX * 10) / 10,
          y: Math.round(this.playerY * 10) / 10,
          vx: Math.round(this.playerVx * 10) / 10,
          vy: Math.round(this.playerVy * 10) / 10,
          angle: Math.round(this.playerAngle * 100) / 100,
          hco3: Math.round(this.hco3 * 10) / 10,
          h2co3: Math.round(this.h2co3 * 10) / 10,
          energy: Math.round(this.energy * 10) / 10
        }
      };
    }
    exposeGameHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(stepDt);
          }
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        startGame() {
          scene.startGame();
        },
        restartGame() {
          scene.restartGame();
        }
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  function bootGame() {
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: `#${COLORS.bgDeep.toString(16).padStart(6, "0")}`,
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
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
      scene: [BootScene, GameScene]
    };
    new import_phaser3.default.Game(config);
  }
  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600))
    ]).then(bootGame);
  } else {
    bootGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTVBVWlmbS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9jb25zdGFudHMudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IENPTE9SUyB9IGZyb20gJy4vY29uc3RhbnRzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmZ1bmN0aW9uIGJvb3RHYW1lKCk6IHZvaWQge1xuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKTtcbiAgY29uc3Qgd2lkdGggPSBjb250YWluZXI/LmNsaWVudFdpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gIGNvbnN0IGhlaWdodCA9IGNvbnRhaW5lcj8uY2xpZW50SGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjA7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiBgIyR7Q09MT1JTLmJnRGVlcC50b1N0cmluZygxNikucGFkU3RhcnQoNiwgJzAnKX1gLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGdhbWU6IFBoYXNlci5HYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgR2FtZVNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxuLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIGZvbnRzIHRvIGxvYWQgYmVmb3JlIGJvb3RpbmcgY2FudmFzIHRleHRcbmlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICBQcm9taXNlLnJhY2UoW1xuICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICBdKS50aGVuKGJvb3RHYW1lKTtcbn0gZWxzZSB7XG4gIGJvb3RHYW1lKCk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYXNtYV92ZXNzZWwnLCAnYXNzZXRzL2JhY2tncm91bmRzL3BsYXNtYV92ZXNzZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiaW9fZ3VhcmRpYW4nLCAnYXNzZXRzL3Nwcml0ZXMvYmlvX2d1YXJkaWFuLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYmlvX2d1YXJkaWFuX3N3aW0nLCAnYXNzZXRzL3Nwcml0ZXMvYmlvX2d1YXJkaWFuX3N3aW1fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2ZXNzZWxfY29yZScsICdhc3NldHMvc3ByaXRlcy92ZXNzZWxfY29yZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2lvbl9hY2lkJywgJ2Fzc2V0cy9zcHJpdGVzL2lvbl9hY2lkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaW9uX2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvaW9uX2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidWZmZXJfaGNvMycsICdhc3NldHMvc3ByaXRlcy9idWZmZXJfaGNvMy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1ZmZlcl9oMmNvMycsICdhc3NldHMvc3ByaXRlcy9idWZmZXJfaDJjbzMucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gRW5hYmxlIFJFUEVBVCB3cmFwIG1vZGUgb24gc2VhbWxlc3MgcGxhc21hIGJhY2tncm91bmQgZm9yIGhhcmR3YXJlLXJlcGVhdGVkIFRpbGVTcHJpdGVcbiAgICBjb25zdCBiZ1RleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdwbGFzbWFfdmVzc2VsJyk7XG4gICAgaWYgKGJnVGV4ICYmIGJnVGV4LnNvdXJjZVswXT8uZ2xUZXh0dXJlKSB7XG4gICAgICBiZ1RleC5zb3VyY2VbMF0uZ2xUZXh0dXJlLndyYXBTID0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVDtcbiAgICAgIGJnVGV4LnNvdXJjZVswXS5nbFRleHR1cmUud3JhcFQgPSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUO1xuICAgIH1cblxuICAgIC8vIENyZWF0ZSBzbW9vdGggYmlvLWd1YXJkaWFuIHN3aW1taW5nIGxvb3AgdXNpbmcgbWlkZGxlIGZyYW1lcyAoMi4uMTkpIGZvciBzZWFtbGVzcyB1bmR1bGF0aW9uXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnZ3VhcmRpYW5fc3dpbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2d1YXJkaWFuX3N3aW0nLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2Jpb19ndWFyZGlhbl9zd2ltJywgeyBzdGFydDogMiwgZW5kOiAxOSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEdlbmVyYXRlIHNvZnQgY2lyY3VsYXIgZ2xvdyBwYXJ0aWNsZSB0ZXh0dXJlIG9uY2VcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdnbG93X2RvdCcpKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2dsb3dfZG90JywgNjQsIDY0KTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDMyLCAzMiwgMiwgMzIsIDMyLCAzMCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsICdyZ2JhKDI1NSwyNTUsMjU1LDAuNjUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgNjQsIDY0KTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBBUkVOQV9SQURJVVMsXG4gIEJVRkZFUl9DT05WRVJUX0dBSU4sXG4gIEJVRkZFUl9ERVBMT1lfQ09TVCxcbiAgQlVGRkVSX0VORVJHWV9SRUdFTl9DT1NULFxuICBCVUZGRVJfRklSRV9DT09MRE9XTl9NUyxcbiAgQlVGRkVSX1BBU1NJVkVfUkVHRU4sXG4gIEJVRkZFUl9QUk9KRUNUSUxFX1NQRUVELFxuICBDT0xPUlMsXG4gIENPUkVfUkFESVVTLFxuICBFTkVSR1lfUEVSX0hBUlNILFxuICBFTkVSR1lfUEVSX05FVVRSQUxJWkUsXG4gIEVORVJHWV9TSElFTERfQUJTT1JCX0NPU1QsXG4gIEZPTlRfQk9EWSxcbiAgRk9OVF9ESVNQTEFZLFxuICBISVRTVE9QX0hBUlNIX01TLFxuICBJTklUSUFMX0JVRkZFUixcbiAgSU5JVElBTF9FTkVSR1ksXG4gIE1BWF9CVUZGRVIsXG4gIE1BWF9FTkVSR1ksXG4gIFBIX0lNUEFDVF9IQVJTSCxcbiAgUEhfSU1QQUNUX05PUk1BTCxcbiAgUEhfTUFYLFxuICBQSF9NSU4sXG4gIFBIX1JFQ09WRVJZX09OX05FVVRSQUxJWkUsXG4gIFBIX1RBUkdFVCxcbiAgUExBWUVSX0FDQ0VMLFxuICBQTEFZRVJfRFJBRyxcbiAgUExBWUVSX01BWF9TUEVFRCxcbiAgUExBWUVSX1JBRElVUyxcbiAgU1VSR0VfRFVSQVRJT05fU0VDLFxuICBTVVJHRV9GT1JDRV9JT04sXG4gIFNVUkdFX0ZPUkNFX1BMQVlFUixcbiAgU1VSR0VfSU5URVJWQUxfTUFYLFxuICBTVVJHRV9JTlRFUlZBTF9NSU4sXG4gIFNVUkdFX1RFTEVHUkFQSF9TRUMsXG59IGZyb20gJy4uL2NvbnN0YW50cyc7XG5pbXBvcnQgeyBhdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkUmVjb3JkcywgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVJlY29yZHMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IEJ1ZmZlclR5cGUsIEZhaWxSZWFzb24sIEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBJb25UeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgSW9uRW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHR5cGU6IElvblR5cGU7XG4gIGhhcnNoOiBib29sZWFuO1xuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHdvYmJsZVBoYXNlOiBudW1iZXI7XG4gIGJhc2VTcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQnVmZmVyUHJvamVjdGlsZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgdHlwZTogQnVmZmVyVHlwZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50TW90ZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIENvcmUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBoID0gUEhfVEFSR0VUO1xuICBwcml2YXRlIGhjbzMgPSBJTklUSUFMX0JVRkZFUjtcbiAgcHJpdmF0ZSBoMmNvMyA9IElOSVRJQUxfQlVGRkVSO1xuICBwcml2YXRlIGVuZXJneSA9IElOSVRJQUxfRU5FUkdZO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RXYXZlID0gMTtcbiAgcHJpdmF0ZSB3YXZlID0gMTtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgY29tYm9UaW1lciA9IDA7XG4gIHByaXZhdGUgbmV1dHJhbGl6ZWQgPSAwO1xuICBwcml2YXRlIHdhdmVOZXV0cmFsaXplZCA9IDA7XG4gIHByaXZhdGUgd2F2ZVRhcmdldCA9IDEwO1xuICBwcml2YXRlIGZhaWxSZWFzb246IEZhaWxSZWFzb24gPSAnbm9uZSc7XG5cbiAgLy8gVGltZXJzXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgZmlyZUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBoaXRTdG9wTXMgPSAwO1xuICBwcml2YXRlIGFsYXJtQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHdhdmVCYW5uZXJUaW1lciA9IDA7XG5cbiAgLy8gQmxvb2QgcHJlc3N1cmUgc3VyZ2Ugc3RhdGVcbiAgcHJpdmF0ZSBzdXJnZUNvb2xkb3duID0gMTQ7XG4gIHByaXZhdGUgc3VyZ2VTdGF0ZTogJ2lkbGUnIHwgJ3RlbGVncmFwaCcgfCAnYWN0aXZlJyA9ICdpZGxlJztcbiAgcHJpdmF0ZSBzdXJnZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdXJnZUFuZ2xlID0gMDtcblxuICAvLyBQbGF5ZXIgc3RhdGVcbiAgcHJpdmF0ZSBwbGF5ZXJYID0gMDtcbiAgcHJpdmF0ZSBwbGF5ZXJZID0gMTQwO1xuICBwcml2YXRlIHBsYXllclZ4ID0gMDtcbiAgcHJpdmF0ZSBwbGF5ZXJWeSA9IDA7XG4gIHByaXZhdGUgcGxheWVyQW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gIHByaXZhdGUgYWltV29ybGRYID0gMDtcbiAgcHJpdmF0ZSBhaW1Xb3JsZFkgPSAtMTIwO1xuICBwcml2YXRlIGhhc1BvaW50ZXJBaW0gPSBmYWxzZTtcblxuICAvLyBXb3JsZCBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZ09mZnNldFggPSAwO1xuICBwcml2YXRlIGJnT2Zmc2V0WSA9IDA7XG4gIHByaXZhdGUgd29ybGRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHdvcmxkU2NhbGUgPSAwLjY1O1xuICBwcml2YXRlIGFyZW5hR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN1cmdlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvcmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29yZUF1cmFHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGxheWVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBwbGF5ZXJTaGllbGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYWltR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgaW9uczogSW9uRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBwcm9qZWN0aWxlczogQnVmZmVyUHJvamVjdGlsZVtdID0gW107XG4gIHByaXZhdGUgbW90ZXM6IEFtYmllbnRNb3RlW10gPSBbXTtcblxuICAvLyBJbnB1dFxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNISUZUOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRU5URVI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgTTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG4gIHByaXZhdGUgam95UG9pbnRlcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBqb3lPcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSBqb3lPcmlnaW5ZID0gMDtcbiAgcHJpdmF0ZSBqb3lWZWNYID0gMDtcbiAgcHJpdmF0ZSBqb3lWZWNZID0gMDtcbiAgcHJpdmF0ZSBqb3lHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gSFVEICYgT3ZlcmxheXMgKGFsbCBpbi1jYW52YXMgd2l0aCBzY3JvbGxGYWN0b3IgMClcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHZpZ25ldHRlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZpZ25ldHRlQWxwaGEgPSAwO1xuICBwcml2YXRlIHZpZ25ldHRlQ29sb3I6IG51bWJlciA9IENPTE9SUy5jb3JhbDtcblxuICAvLyBIVUQgZWxlbWVudHNcbiAgcHJpdmF0ZSBwaE1ldGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBoVmFsdWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGhTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2F2ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb21ib1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBidWZmZXJQYW5lbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoY28zTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoY28zVmFsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGgyY28zTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoMmNvM1ZhbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmVyZ3lMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVG9wLXJpZ2h0IG11dGUgJiBwYXVzZSBidXR0b25zXG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBNb2JpbGUgZGVwbG95IGJ1dHRvbnNcbiAgcHJpdmF0ZSBtb2JpbGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1vYmlsZUhjbzNCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtb2JpbGVIMmNvM0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1vYmlsZUhjbzNab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgbW9iaWxlSDJjbzNab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgbW9iaWxlSGNvM0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9iaWxlSDJjbzNMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRpdGxlICYgR2FtZU92ZXIgb3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVQYW5lbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZVN0YXJ0QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVTdGFydFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGdhbWVPdmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3ZlclBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdvUmVhc29uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdvU3RhdHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ29SZXN0YXJ0QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ29SZXN0YXJ0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBoID0gUEhfVEFSR0VUO1xuICAgIHRoaXMuaGNvMyA9IElOSVRJQUxfQlVGRkVSO1xuICAgIHRoaXMuaDJjbzMgPSBJTklUSUFMX0JVRkZFUjtcbiAgICB0aGlzLmVuZXJneSA9IElOSVRJQUxfRU5FUkdZO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMud2F2ZSA9IDE7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5jb21ib1RpbWVyID0gMDtcbiAgICB0aGlzLm5ldXRyYWxpemVkID0gMDtcbiAgICB0aGlzLndhdmVOZXV0cmFsaXplZCA9IDA7XG4gICAgdGhpcy53YXZlVGFyZ2V0ID0gMTA7XG4gICAgdGhpcy5mYWlsUmVhc29uID0gJ25vbmUnO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMS4wO1xuICAgIHRoaXMuZmlyZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLmhpdFN0b3BNcyA9IDA7XG4gICAgdGhpcy5hbGFybUNvb2xkb3duID0gMDtcbiAgICB0aGlzLndhdmVCYW5uZXJUaW1lciA9IDA7XG4gICAgdGhpcy5zdXJnZUNvb2xkb3duID0gMTQ7XG4gICAgdGhpcy5zdXJnZVN0YXRlID0gJ2lkbGUnO1xuICAgIHRoaXMuc3VyZ2VUaW1lciA9IDA7XG4gICAgdGhpcy5zdXJnZUFuZ2xlID0gMDtcbiAgICB0aGlzLnBsYXllclggPSAwO1xuICAgIHRoaXMucGxheWVyWSA9IDE0MDtcbiAgICB0aGlzLnBsYXllclZ4ID0gMDtcbiAgICB0aGlzLnBsYXllclZ5ID0gMDtcbiAgICB0aGlzLnBsYXllckFuZ2xlID0gLU1hdGguUEkgLyAyO1xuICAgIHRoaXMuaW9ucyA9IFtdO1xuICAgIHRoaXMucHJvamVjdGlsZXMgPSBbXTtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgdGhpcy5qb3lQb2ludGVySWQgPSBudWxsO1xuICAgIHRoaXMuam95VmVjWCA9IDA7XG4gICAgdGhpcy5qb3lWZWNZID0gMDtcbiAgICB0aGlzLnZpZ25ldHRlQWxwaGEgPSAwO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSB0aGlzLnNjYWxlLndpZHRoIHx8IDEyODA7XG4gICAgdGhpcy52aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHwgJ29udG91Y2hzdGFydCcgaW4gd2luZG93KTtcblxuICAgIC8vIERpc2FibGUgYnJvd3NlciBjb250ZXh0IG1lbnUgb24gcmlnaHQtY2xpY2sgc28gUk1CIGRlcGxveXMgSDJDTzMgY2xlYW5seVxuICAgIHRoaXMuaW5wdXQubW91c2U/LmRpc2FibGVDb250ZXh0TWVudSgpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCByZWNvcmRzIGFzeW5jaHJvbm91c2x5IChub24tYmxvY2tpbmcpXG4gICAgbG9hZFJlY29yZHMoKS50aGVuKChyZWMpID0+IHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gcmVjLmhpZ2hTY29yZTtcbiAgICAgIHRoaXMuYmVzdFdhdmUgPSByZWMuYmVzdFdhdmU7XG4gICAgICBhdWRpb01hbmFnZXIuc2V0TXV0ZWQocmVjLm11dGVkKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICB0aGlzLnVwZGF0ZVRpdGxlQmVzdFRleHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHtcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFdhdmU6IE1hdGgubWF4KHRoaXMuYmVzdFdhdmUsIHRoaXMud2F2ZSksXG4gICAgICBtdXRlZDogYXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKSxcbiAgICB9KSk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIHNlYW1sZXNzIHBsYXNtYSBUaWxlU3ByaXRlIChmaWxscyAxMDAlIG9mIHZpZXdwb3J0IGF0IDE6MSBzY2FsZSlcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdILCAncGxhc21hX3Zlc3NlbCcpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBXb3JsZCBjb250YWluZXIgY2VudGVyZWQgaW4gdmlld3BvcnQgYW5kIHNjYWxlZCByZXNwb25zaXZlbHlcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMikuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBBcmVuYSBtZW1icmFuZSAmIHBsYXNtYSBjdXJyZW50IGdyYXBoaWNzXG4gICAgdGhpcy5hcmVuYUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdXJnZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoW3RoaXMuYXJlbmFHZngsIHRoaXMuc3VyZ2VHZnhdKTtcblxuICAgIC8vIEFtYmllbnQgcGxhc21hIG1vdGVzXG4gICAgdGhpcy5zcGF3bkFtYmllbnRNb3RlcygpO1xuXG4gICAgLy8gMy4gQ2VudHJhbCBQcm90ZWN0ZWQgVmVzc2VsIENvcmVcbiAgICB0aGlzLmNvcmVBdXJhR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNvcmVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd2ZXNzZWxfY29yZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKChDT1JFX1JBRElVUyAqIDIuMykgLyAzMjApO1xuXG4gICAgLy8gNC4gQmlvLUd1YXJkaWFuIFBsYXllclxuICAgIHRoaXMucGxheWVyU2hpZWxkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmFpbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgJ2Jpb19ndWFyZGlhbl9zd2ltJywgMilcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0U2NhbGUoMC4yNCk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUucGxheSgnZ3VhcmRpYW5fc3dpbScpO1xuXG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5jb3JlQXVyYUdmeCxcbiAgICAgIHRoaXMuY29yZVNwcml0ZSxcbiAgICAgIHRoaXMucGxheWVyU2hpZWxkR2Z4LFxuICAgICAgdGhpcy5haW1HZngsXG4gICAgICB0aGlzLnBsYXllclNwcml0ZSxcbiAgICBdKTtcblxuICAgIC8vIDUuIEJ1aWxkIEhVRCwgVGl0bGUsIGFuZCBHYW1lT3ZlciBsYXllcnMgKGFsbCBhdCBjcmlzcCAxOjEgdmlld3BvcnQgc2NhbGUpXG4gICAgdGhpcy5idWlsZEhVRCgpO1xuICAgIHRoaXMuYnVpbGRNb2JpbGVDb250cm9scygpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkR2FtZU92ZXJPdmVybGF5KCk7XG5cbiAgICAvLyA3LiBJbnB1dCBiaW5kaW5nc1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgLy8gOC4gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dEFsbCh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudmlld1cgPSBnYW1lU2l6ZS53aWR0aDtcbiAgICAgIHRoaXMudmlld0ggPSBnYW1lU2l6ZS5oZWlnaHQ7XG4gICAgICB0aGlzLmxheW91dEFsbCh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTcGF3biBhIGZldyBnZW50bGUgZGVjb3JhdGl2ZSBpb25zIGZvciB0aGUgbGl2ZSBhbmltYXRlZCB0aXRsZSBiYWNrZ3JvdW5kXG4gICAgdGhpcy5zcGF3blRpdGxlUHJldmlld0lvbnMoKTtcblxuICAgIC8vIEV4cG9zZSB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLmV4cG9zZUdhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BbWJpZW50TW90ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgdGludHMgPSBbQ09MT1JTLmdvbGQsIENPTE9SUy5jb3JhbEJyaWdodCwgQ09MT1JTLnRlYWxCcmlnaHRdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5yYW5kb20oKSAqIChBUkVOQV9SQURJVVMgKyAxODApO1xuICAgICAgY29uc3QgeCA9IE1hdGguY29zKGFuZ2xlKSAqIGRpc3Q7XG4gICAgICBjb25zdCB5ID0gTWF0aC5zaW4oYW5nbGUpICogZGlzdDtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCB5LCAnZ2xvd19kb3QnKVxuICAgICAgICAuc2V0VGludCh0aW50c1tpICUgdGludHMubGVuZ3RoXSlcbiAgICAgICAgLnNldEFscGhhKDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC4yKVxuICAgICAgICAuc2V0U2NhbGUoMC4xMiArIE1hdGgucmFuZG9tKCkgKiAwLjIyKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNwcml0ZSk7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHNwZWVkOiAxNCArIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9Xb3JsZChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHN4IC0gdGhpcy52aWV3VyAvIDIpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgICAgeTogKHN5IC0gdGhpcy52aWV3SCAvIDIpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGl0bGVQcmV2aWV3SW9ucygpOiB2b2lkIHtcbiAgICAvLyBHZW50bGUgb3JiaXRpbmcgaW9ucyBzbyB0aGUgdGl0bGUgc2NyZWVuIGlzIGFsaXZlXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IHR5cGU6IElvblR5cGUgPSBpICUgMiA9PT0gMCA/ICdhY2lkJyA6ICdiYXNlJztcbiAgICAgIGNvbnN0IGFuZ2xlID0gKGkgLyA2KSAqIE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5jcmVhdGVJb24odHlwZSwgZmFsc2UsIE1hdGguY29zKGFuZ2xlKSAqIDM0MCwgTWF0aC5zaW4oYW5nbGUpICogMjYwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmIChrYikge1xuICAgICAgdGhpcy5jdXJzb3JzID0ga2IuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBTOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBEOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBROiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlEpLFxuICAgICAgICBFOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgICBTUEFDRToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIFNISUZUOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNISUZUKSxcbiAgICAgICAgUDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5QKSxcbiAgICAgICAgRU5URVI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgICBNOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk0pLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5rZXlzLlEub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkgdGhpcy50cnlEZXBsb3lCdWZmZXIoJ2hjbzMnKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlzLlNQQUNFLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpb01hbmFnZXIudW5sb2NrKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICB0aGlzLnJlc3RhcnRHYW1lKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgICB0aGlzLnRyeURlcGxveUJ1ZmZlcignaGNvMycpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5FLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHRoaXMudHJ5RGVwbG95QnVmZmVyKCdoMmNvMycpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuU0hJRlQub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkgdGhpcy50cnlEZXBsb3lCdWZmZXIoJ2gyY28zJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5FTlRFUi5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB0aGlzLnJlc3RhcnRHYW1lKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5QLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5wYXVzZWQgPSAhdGhpcy5wYXVzZWQ7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5NLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpb01hbmFnZXIudW5sb2NrKCk7XG4gICAgICAgIGF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICAgIHNhdmVSZWNvcmRzKHsgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSwgYmVzdFdhdmU6IHRoaXMuYmVzdFdhdmUsIG11dGVkOiBhdWRpb01hbmFnZXIuaXNNdXRlZCgpIH0pO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUG9pbnRlciBhaW0gKyBjbGljayBkZXBsb3kgKyB0b3VjaCBsZWZ0LXNpZGUgdmlydHVhbCBqb3lzdGlja1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrKCk7XG4gICAgICBpZiAocG9pbnRlci53YXNUb3VjaCkge1xuICAgICAgICBpZiAoIXRoaXMuaXNUb3VjaERldmljZSkge1xuICAgICAgICAgIHRoaXMuaXNUb3VjaERldmljZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5sYXlvdXRBbGwodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgICAgLy8gSWdub3JlIGNsaWNrcyBpbiB0b3AtcmlnaHQgbXV0ZSBidXR0b24gYXJlYVxuICAgICAgaWYgKHBvaW50ZXIueCA+IHRoaXMudmlld1cgLSA3MiAmJiBwb2ludGVyLnkgPCA3MikgcmV0dXJuO1xuXG4gICAgICBpZiAocG9pbnRlci53YXNUb3VjaCkge1xuICAgICAgICAvLyBJZ25vcmUgcmlnaHQtc2lkZSBtb2JpbGUgZGVwbG95IGJ1dHRvbnMgYXJlYVxuICAgICAgICBpZiAocG9pbnRlci54ID4gdGhpcy52aWV3VyAtIDIxMCAmJiBwb2ludGVyLnkgPiB0aGlzLnZpZXdIIC0gMTYwKSByZXR1cm47XG4gICAgICAgIC8vIFN0YXJ0IHZpcnR1YWwgam95c3RpY2sgb24gdG91Y2hcbiAgICAgICAgaWYgKHRoaXMuam95UG9pbnRlcklkID09PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5qb3lQb2ludGVySWQgPSBwb2ludGVyLmlkO1xuICAgICAgICAgIHRoaXMuam95T3JpZ2luWCA9IHBvaW50ZXIueDtcbiAgICAgICAgICB0aGlzLmpveU9yaWdpblkgPSBwb2ludGVyLnk7XG4gICAgICAgICAgdGhpcy5qb3lWZWNYID0gMDtcbiAgICAgICAgICB0aGlzLmpveVZlY1kgPSAwO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBEZXNrdG9wIG1vdXNlIGNsaWNrOiBMZWZ0ID0gSENPMy0gKG5ldXRyYWxpemVzIEFjaWQgSCspLCBSaWdodCA9IEgyQ08zIChuZXV0cmFsaXplcyBCYXNlIE9ILSlcbiAgICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuc2NyZWVuVG9Xb3JsZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIHRoaXMuYWltV29ybGRYID0gd29ybGRQdC54O1xuICAgICAgICB0aGlzLmFpbVdvcmxkWSA9IHdvcmxkUHQueTtcbiAgICAgICAgdGhpcy5oYXNQb2ludGVyQWltID0gdHJ1ZTtcbiAgICAgICAgaWYgKHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkpIHtcbiAgICAgICAgICB0aGlzLnRyeURlcGxveUJ1ZmZlcignaDJjbzMnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRyeURlcGxveUJ1ZmZlcignaGNvMycpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChwb2ludGVyLndhc1RvdWNoICYmIHBvaW50ZXIuaWQgPT09IHRoaXMuam95UG9pbnRlcklkKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5qb3lPcmlnaW5YO1xuICAgICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuam95T3JpZ2luWTtcbiAgICAgICAgY29uc3QgbWF4UiA9IDU0O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoZGlzdCA+IDQpIHtcbiAgICAgICAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oZGlzdCwgbWF4UikgLyBtYXhSO1xuICAgICAgICAgIHRoaXMuam95VmVjWCA9IChkeCAvIGRpc3QpICogY2xhbXBlZDtcbiAgICAgICAgICB0aGlzLmpveVZlY1kgPSAoZHkgLyBkaXN0KSAqIGNsYW1wZWQ7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJBbmdsZSA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmpveVZlY1ggPSAwO1xuICAgICAgICAgIHRoaXMuam95VmVjWSA9IDA7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoIXBvaW50ZXIud2FzVG91Y2gpIHtcbiAgICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuc2NyZWVuVG9Xb3JsZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIHRoaXMuYWltV29ybGRYID0gd29ybGRQdC54O1xuICAgICAgICB0aGlzLmFpbVdvcmxkWSA9IHdvcmxkUHQueTtcbiAgICAgICAgdGhpcy5oYXNQb2ludGVyQWltID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHBvaW50ZXIuaWQgPT09IHRoaXMuam95UG9pbnRlcklkKSB7XG4gICAgICAgIHRoaXMuam95UG9pbnRlcklkID0gbnVsbDtcbiAgICAgICAgdGhpcy5qb3lWZWNYID0gMDtcbiAgICAgICAgdGhpcy5qb3lWZWNZID0gMDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIVUQoKTogdm9pZCB7XG4gICAgdGhpcy52aWduZXR0ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDQ1KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCk7XG5cbiAgICAvLyBUb3AtY2VudGVyIHBIIE1ldGVyXG4gICAgdGhpcy5waE1ldGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnBoVmFsdWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdwSCA3LjQwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLmNyZWFtSGV4LFxuICAgICAgICBzdHJva2U6ICcjMTYwOTEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5waFN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hPTUVPU1RBU0lTJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLnNhZmVIZXgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBUb3AtbGVmdCBXYXZlIC8gU2NvcmUgLyBDb21ib1xuICAgIHRoaXMud2F2ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1dBVkUgMScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5nb2xkSGV4LFxuICAgICAgICBzdHJva2U6ICcjMTYwOTEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5jcmVhbUhleCxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MDkxMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5jb21ib1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy50ZWFsSGV4LFxuICAgICAgICBzdHJva2U6ICcjMTYwOTEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAvLyBDZW50ZXItdG9wIGV2ZW50IGJhbm5lciAoV2F2ZSAvIEJsb29kIFByZXNzdXJlIFN1cmdlKVxuICAgIHRoaXMuYmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLmdvbGRIZXgsXG4gICAgICAgIHN0cm9rZTogJyMxNjA5MTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBCb3R0b20gQnVmZmVyIFJlc2VydmVzIFBhbmVsXG4gICAgdGhpcy5idWZmZXJQYW5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oY28zTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hDT1x1MjA4M1x1MjA3QiAgKHZzIEhcdTIwN0EgQWNpZCknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuZ29sZEhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmhjbzNWYWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc1MiUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY3JlYW1IZXgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5oMmNvM0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdIXHUyMDgyQ09cdTIwODMgICh2cyBPSFx1MjA3QiBCYXNlKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy50ZWFsSGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuaDJjbzNWYWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc1MiUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY3JlYW1IZXgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5lbmVyZ3lMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0hJRUxEJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLmdvbGRIZXgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMTUIgLyBROiBEZXBsb3kgSENPXHUyMDgzXHUyMDdCICAgXHUyMDIyICAgUk1CIC8gRTogRGVwbG95IEhcdTIwODJDT1x1MjA4MycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9CT0RZLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLm11dGVkSGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gdG9wLXJpZ2h0XG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5jcmVhbUhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm11dGVCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA2OCwgMzgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG5ab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgIGF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICBhdWRpb01hbmFnZXIucGxheSgndWlfY2xpY2snLCAwLjUsIDApO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIHNhdmVSZWNvcmRzKHsgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSwgYmVzdFdhdmU6IHRoaXMuYmVzdFdhdmUsIG11dGVkOiBhdWRpb01hbmFnZXIuaXNNdXRlZCgpIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5qb3lHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMucGhNZXRlckdmeCxcbiAgICAgIHRoaXMucGhWYWx1ZVRleHQsXG4gICAgICB0aGlzLnBoU3RhdHVzVGV4dCxcbiAgICAgIHRoaXMud2F2ZVRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuY29tYm9UZXh0LFxuICAgICAgdGhpcy5iYW5uZXJCZyxcbiAgICAgIHRoaXMuYmFubmVyVGV4dCxcbiAgICAgIHRoaXMuYnVmZmVyUGFuZWxHZngsXG4gICAgICB0aGlzLmhjbzNMYWJlbCxcbiAgICAgIHRoaXMuaGNvM1ZhbFRleHQsXG4gICAgICB0aGlzLmgyY28zTGFiZWwsXG4gICAgICB0aGlzLmgyY28zVmFsVGV4dCxcbiAgICAgIHRoaXMuZW5lcmd5TGFiZWwsXG4gICAgICB0aGlzLmhpbnRUZXh0LFxuICAgICAgdGhpcy5tdXRlQnRuQmcsXG4gICAgICB0aGlzLm11dGVCdG5UZXh0LFxuICAgICAgdGhpcy5tdXRlQnRuWm9uZSxcbiAgICAgIHRoaXMuam95R2Z4LFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRNb2JpbGVDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLm1vYmlsZUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1NSk7XG5cbiAgICB0aGlzLm1vYmlsZUhjbzNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tb2JpbGVIY28zTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hDT1x1MjA4M1x1MjA3QlxcbnZzIEhcdTIwN0EnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY3JlYW1IZXgsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm1vYmlsZUhjbzNab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA3MiwgNzIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm1vYmlsZUhjbzNab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkgdGhpcy50cnlEZXBsb3lCdWZmZXIoJ2hjbzMnKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9iaWxlSDJjbzNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tb2JpbGVIMmNvM0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdIXHUyMDgyQ09cdTIwODNcXG52cyBPSFx1MjA3QicsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5jcmVhbUhleCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMubW9iaWxlSDJjbzNab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA3MiwgNzIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm1vYmlsZUgyY28zWm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHRoaXMudHJ5RGVwbG95QnVmZmVyKCdoMmNvMycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2JpbGVCdG5Db250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMubW9iaWxlSGNvM0JnLFxuICAgICAgdGhpcy5tb2JpbGVIY28zTGFiZWwsXG4gICAgICB0aGlzLm1vYmlsZUhjbzNab25lLFxuICAgICAgdGhpcy5tb2JpbGVIMmNvM0JnLFxuICAgICAgdGhpcy5tb2JpbGVIMmNvM0xhYmVsLFxuICAgICAgdGhpcy5tb2JpbGVIMmNvM1pvbmUsXG4gICAgXSk7XG4gICAgdGhpcy5tb2JpbGVCdG5Db250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMubW9iaWxlQnRuQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDcwKTtcbiAgICB0aGlzLnRpdGxlUGFuZWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMTIsICdQTEFTTUEgQlVGRkVSIFNISUVMRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5nb2xkSGV4LFxuICAgICAgICBzdHJva2U6ICcjMWEwYTE2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3Qgc3ViVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNjQsICdNYWludGFpbiBibG9vZHN0cmVhbSBwSCA3LjM1XHUyMDEzNy40NSB3aXRoIGNvbmp1Z2F0ZSBidWZmZXJzJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0JPRFksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY3JlYW1IZXgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBhY2lkUnVsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtMTM4LCAtMTQsICdIQ09cdTIwODNcdTIwN0IgIG5ldXRyYWxpemVzICBIXHUyMDdBIEFjaWQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY29yYWxIZXgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBiYXNlUnVsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMzgsIC0xNCwgJ0hcdTIwODJDT1x1MjA4MyAgbmV1dHJhbGl6ZXMgIE9IXHUyMDdCIEJhc2UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMudGVhbEhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHdhcm5SdWxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDIyLCAnRGVwbGV0aW5nIGVpdGhlciBidWZmZXIgaGFsZiBicmVha3MgY2FwYWNpdHkgYW5kIGNyYXNoZXMgcEghJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0JPRFksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuZ29sZEhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGl0bGVTdGFydEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBzdGFydExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDc4LCAnU1RBUlQgUEFUUk9MJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxODBhMTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZVN0YXJ0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgNzgsIDIzNiwgNTQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnRpdGxlU3RhcnRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5KCd1aV9jbGljaycsIDAuNiwgMCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudGl0bGVTdGFydFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5kcmF3U3RhcnRCdXR0b24odHJ1ZSkpO1xuICAgIHRoaXMudGl0bGVTdGFydFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB0aGlzLmRyYXdTdGFydEJ1dHRvbihmYWxzZSkpO1xuXG4gICAgdGhpcy50aXRsZUNvbnRyb2xzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMjgsICdXQVNEIC8gQXJyb3dzOiBHbGlkZSAgIFx1MjAyMiAgIExNQiAvIFE6IEhDT1x1MjA4M1x1MjA3QiAgIFx1MjAyMiAgIFJNQiAvIEU6IEhcdTIwODJDT1x1MjA4MycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9CT0RZLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLm11dGVkSGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZUJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDE1NCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5nb2xkSGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50aXRsZVBhbmVsR2Z4LFxuICAgICAgdGl0bGVUZXh0LFxuICAgICAgc3ViVGV4dCxcbiAgICAgIGFjaWRSdWxlLFxuICAgICAgYmFzZVJ1bGUsXG4gICAgICB3YXJuUnVsZSxcbiAgICAgIHRoaXMudGl0bGVTdGFydEJ0bkJnLFxuICAgICAgc3RhcnRMYWJlbCxcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUsXG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNUZXh0LFxuICAgICAgdGhpcy50aXRsZUJlc3RUZXh0LFxuICAgIF0pO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMuZHJhd1RpdGxlUGFuZWwoKTtcbiAgICB0aGlzLmRyYXdTdGFydEJ1dHRvbihmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaXRsZVBhbmVsKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVQYW5lbEdmeC5jbGVhcigpO1xuICAgIHRoaXMudGl0bGVQYW5lbEdmeC5maWxsU3R5bGUoQ09MT1JTLmJnUGFuZWwsIDAuODYpO1xuICAgIHRoaXMudGl0bGVQYW5lbEdmeC5maWxsUm91bmRlZFJlY3QoLTMwMCwgLTE2MiwgNjAwLCAzNDQsIDI0KTtcbiAgICB0aGlzLnRpdGxlUGFuZWxHZngubGluZVN0eWxlKDIsIENPTE9SUy5nb2xkLCAwLjU1KTtcbiAgICB0aGlzLnRpdGxlUGFuZWxHZnguc3Ryb2tlUm91bmRlZFJlY3QoLTMwMCwgLTE2MiwgNjAwLCAzNDQsIDI0KTtcblxuICAgIC8vIEFjaWQgJiBCYXNlIHBpbGwgcGxhdGVzXG4gICAgdGhpcy50aXRsZVBhbmVsR2Z4LmZpbGxTdHlsZShDT0xPUlMuY29yYWwsIDAuMTQpO1xuICAgIHRoaXMudGl0bGVQYW5lbEdmeC5maWxsUm91bmRlZFJlY3QoLTI2OCwgLTMyLCAyNjAsIDM2LCAxMik7XG4gICAgdGhpcy50aXRsZVBhbmVsR2Z4LmxpbmVTdHlsZSgxLjUsIENPTE9SUy5jb3JhbCwgMC41NSk7XG4gICAgdGhpcy50aXRsZVBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC0yNjgsIC0zMiwgMjYwLCAzNiwgMTIpO1xuXG4gICAgdGhpcy50aXRsZVBhbmVsR2Z4LmZpbGxTdHlsZShDT0xPUlMudGVhbCwgMC4xNCk7XG4gICAgdGhpcy50aXRsZVBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdCg4LCAtMzIsIDI2MCwgMzYsIDEyKTtcbiAgICB0aGlzLnRpdGxlUGFuZWxHZngubGluZVN0eWxlKDEuNSwgQ09MT1JTLnRlYWwsIDAuNTUpO1xuICAgIHRoaXMudGl0bGVQYW5lbEdmeC5zdHJva2VSb3VuZGVkUmVjdCg4LCAtMzIsIDI2MCwgMzYsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJ0QnV0dG9uKGhvdmVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVN0YXJ0QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnRpdGxlU3RhcnRCdG5CZy5maWxsU3R5bGUoaG92ZXIgPyBDT0xPUlMuZ29sZEJyaWdodCA6IENPTE9SUy5nb2xkLCAxKTtcbiAgICB0aGlzLnRpdGxlU3RhcnRCdG5CZy5maWxsUm91bmRlZFJlY3QoLTExOCwgNTEsIDIzNiwgNTQsIDI3KTtcbiAgICB0aGlzLnRpdGxlU3RhcnRCdG5CZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIGhvdmVyID8gMC45IDogMC40NSk7XG4gICAgdGhpcy50aXRsZVN0YXJ0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTExOCwgNTEsIDIzNiwgNTQsIDI3KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGl0bGVCZXN0VGV4dCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFRleHQuc2V0VGV4dChgQkVTVCBTQ09SRTogJHt0aGlzLmhpZ2hTY29yZX0gICBcdTIwMjIgICBCRVNUIFdBVkU6ICR7dGhpcy5iZXN0V2F2ZX1gKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUJlc3RUZXh0LnNldFRleHQoJycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg3NSk7XG4gICAgdGhpcy5nYW1lT3ZlclBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTEwLCAnSE9NRU9TVEFTSVMgRkFJTEVEJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMzZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLmNvcmFsSGV4LFxuICAgICAgICBzdHJva2U6ICcjMTYwOTEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5nb1JlYXNvblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTY0LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0JPRFksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY3JlYW1IZXgsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZ29TdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5nb2xkSGV4LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5nb1Jlc3RhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgcmVzdGFydExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDg4LCAnUkVTVEFSVCBQQVRST0wnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzE4MGExNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmdvUmVzdGFydFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDg4LCAyMzYsIDUyKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5nb1Jlc3RhcnRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5KCd1aV9jbGljaycsIDAuNiwgMCk7XG4gICAgICB0aGlzLnJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgdGhpcy5nb1Jlc3RhcnRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMuZHJhd1Jlc3RhcnRCdXR0b24odHJ1ZSkpO1xuICAgIHRoaXMuZ29SZXN0YXJ0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1Jlc3RhcnRCdXR0b24oZmFsc2UpKTtcblxuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuZ2FtZU92ZXJQYW5lbEdmeCxcbiAgICAgIGhlYWRlcixcbiAgICAgIHRoaXMuZ29SZWFzb25UZXh0LFxuICAgICAgdGhpcy5nb1N0YXRzVGV4dCxcbiAgICAgIHRoaXMuZ29SZXN0YXJ0QnRuQmcsXG4gICAgICByZXN0YXJ0TGFiZWwsXG4gICAgICB0aGlzLmdvUmVzdGFydFpvbmUsXG4gICAgXSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuZ2FtZU92ZXJQYW5lbEdmeC5maWxsU3R5bGUoQ09MT1JTLmJnUGFuZWwsIDAuOSk7XG4gICAgdGhpcy5nYW1lT3ZlclBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdCgtMjYwLCAtMTUyLCA1MjAsIDI5MCwgMjIpO1xuICAgIHRoaXMuZ2FtZU92ZXJQYW5lbEdmeC5saW5lU3R5bGUoMiwgQ09MT1JTLmNvcmFsLCAwLjcpO1xuICAgIHRoaXMuZ2FtZU92ZXJQYW5lbEdmeC5zdHJva2VSb3VuZGVkUmVjdCgtMjYwLCAtMTUyLCA1MjAsIDI5MCwgMjIpO1xuICAgIHRoaXMuZHJhd1Jlc3RhcnRCdXR0b24oZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmVzdGFydEJ1dHRvbihob3ZlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZ29SZXN0YXJ0QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLmdvUmVzdGFydEJ0bkJnLmZpbGxTdHlsZShob3ZlciA/IENPTE9SUy50ZWFsQnJpZ2h0IDogQ09MT1JTLnRlYWwsIDEpO1xuICAgIHRoaXMuZ29SZXN0YXJ0QnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0xMTgsIDYyLCAyMzYsIDUyLCAyNik7XG4gICAgdGhpcy5nb1Jlc3RhcnRCdG5CZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIGhvdmVyID8gMC45IDogMC40NSk7XG4gICAgdGhpcy5nb1Jlc3RhcnRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTE4LCA2MiwgMjM2LCA1MiwgMjYpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm11dGVCdG5UZXh0KSByZXR1cm47XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KGF1ZGlvTWFuYWdlci5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NGWCBPTicpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0Q29sb3IoYXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKSA/IENPTE9SUy5tdXRlZEhleCA6IENPTE9SUy5nb2xkSGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QWxsKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIFNjYWxlIHdvcmxkQ29udGFpbmVyIHRvIGZpdCB0aGUgY2lyY3VsYXIgYXJlbmEgY29tZm9ydGFibHkgd2hpbGUga2VlcGluZyBiYWNrZ3JvdW5kICYgSFVEIDE6MVxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuICAgIGNvbnN0IGRlc2lyZWRXb3JsZFNwYW4gPSBBUkVOQV9SQURJVVMgKiAyLjI2O1xuICAgIHRoaXMud29ybGRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSAvIGRlc2lyZWRXb3JsZFNwYW4sIDAuMzQsIDAuOTYpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZSh0aGlzLndvcmxkU2NhbGUpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDUwMDtcbiAgICBjb25zdCBzYWZlVG9wID0gY29tcGFjdCA/IDEwIDogMTY7XG4gICAgY29uc3Qgc2FmZUxlZnQgPSBjb21wYWN0ID8gNjQgOiAyMDsgLy8gTGVhdmUgdG9wLWxlZnQgYnJlYXRoaW5nIHJvb20gZm9yIG1vYmlsZSBob3N0IG1lbnVcblxuICAgIC8vIFRvcC1sZWZ0IHdhdmUvc2NvcmVcbiAgICB0aGlzLndhdmVUZXh0LnNldFBvc2l0aW9uKHNhZmVMZWZ0LCBzYWZlVG9wKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRQb3NpdGlvbihzYWZlTGVmdCwgc2FmZVRvcCArIChjb21wYWN0ID8gMjAgOiAyNCkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcpO1xuICAgIHRoaXMuY29tYm9UZXh0LnNldFBvc2l0aW9uKHNhZmVMZWZ0LCBzYWZlVG9wICsgKGNvbXBhY3QgPyAzOCA6IDQ2KSk7XG5cbiAgICAvLyBUb3AtcmlnaHQgbXV0ZSBidXR0b25cbiAgICBjb25zdCBtdXRlWCA9IHcgLSA0ODtcbiAgICBjb25zdCBtdXRlWSA9IHNhZmVUb3AgKyAxOTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZShDT0xPUlMuYmdQYW5lbCwgMC44KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QobXV0ZVggLSAzNCwgbXV0ZVkgLSAxOSwgNjgsIDM4LCAxMik7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDEuNSwgQ09MT1JTLnBhbmVsU3Ryb2tlLCAwLjkpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KG11dGVYIC0gMzQsIG11dGVZIC0gMTksIDY4LCAzOCwgMTIpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKTtcbiAgICB0aGlzLm11dGVCdG5ab25lLnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSk7XG5cbiAgICAvLyBUb3AtY2VudGVyIHBIIE1ldGVyIHBvc2l0aW9uXG4gICAgY29uc3QgcGhYID0gdyAvIDI7XG4gICAgY29uc3QgcGhZID0gc2FmZVRvcDtcbiAgICB0aGlzLnBoVmFsdWVUZXh0LnNldFBvc2l0aW9uKHBoWCwgcGhZICsgKGNvbXBhY3QgPyAxNCA6IDE2KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcxOXB4Jyk7XG4gICAgdGhpcy5waFN0YXR1c1RleHQuc2V0UG9zaXRpb24ocGhYLCBwaFkgKyAoY29tcGFjdCA/IDQzIDogNTApKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcblxuICAgIC8vIENlbnRlci10b3AgZXZlbnQgYmFubmVyXG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCBwaFkgKyAoY29tcGFjdCA/IDcwIDogODApKTtcblxuICAgIC8vIEJvdHRvbSBCdWZmZXIgUGFuZWxcbiAgICBjb25zdCBwYW5lbFcgPSBjb21wYWN0ID8gTWF0aC5taW4odyAtIDIyMCwgNDIwKSA6IE1hdGgubWluKHcgLSA4MCwgNjIwKTtcbiAgICBjb25zdCBwYW5lbFggPSB0aGlzLmlzVG91Y2hEZXZpY2UgJiYgY29tcGFjdCA/IE1hdGgubWF4KDE2LCAodyAtIDE5MCAtIHBhbmVsVykgLyAyKSA6ICh3IC0gcGFuZWxXKSAvIDI7XG4gICAgY29uc3QgcGFuZWxIID0gY29tcGFjdCA/IDU0IDogNzA7XG4gICAgY29uc3QgcGFuZWxZID0gaCAtIHBhbmVsSCAtIChjb21wYWN0ID8gMTAgOiAxNik7XG5cbiAgICBjb25zdCBiYXJHYXAgPSA4NjtcbiAgICBjb25zdCBiYXJXID0gKHBhbmVsVyAtIDM2IC0gYmFyR2FwKSAvIDI7XG4gICAgdGhpcy5oY28zTGFiZWwuc2V0UG9zaXRpb24ocGFuZWxYICsgMTgsIHBhbmVsWSArIDE2KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmhjbzNWYWxUZXh0LnNldFBvc2l0aW9uKHBhbmVsWCArIDE4ICsgYmFyVywgcGFuZWxZICsgMTYpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgY29uc3QgcmlnaHRCYXJYID0gcGFuZWxYICsgMTggKyBiYXJXICsgYmFyR2FwO1xuICAgIHRoaXMuaDJjbzNMYWJlbC5zZXRQb3NpdGlvbihyaWdodEJhclgsIHBhbmVsWSArIDE2KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmgyY28zVmFsVGV4dC5zZXRQb3NpdGlvbihyaWdodEJhclggKyBiYXJXLCBwYW5lbFkgKyAxNikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG5cbiAgICB0aGlzLmVuZXJneUxhYmVsLnNldFBvc2l0aW9uKHBhbmVsWCArIHBhbmVsVyAvIDIsIHBhbmVsWSArIDE2KTtcblxuICAgIHRoaXMuaGludFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihwYW5lbFggKyBwYW5lbFcgLyAyLCBwYW5lbFkgKyBwYW5lbEggLSAxMilcbiAgICAgIC5zZXRWaXNpYmxlKCF0aGlzLmlzVG91Y2hEZXZpY2UgJiYgIWNvbXBhY3QpO1xuXG4gICAgLy8gTW9iaWxlIHJpZ2h0LXNpZGUgdGh1bWIgYnV0dG9uc1xuICAgIGNvbnN0IGJ0blIgPSAzNjtcbiAgICBjb25zdCBoY28zWCA9IHcgLSAxMjg7XG4gICAgY29uc3QgaGNvM1kgPSBoIC0gNTY7XG4gICAgY29uc3QgaDJjbzNYID0gdyAtIDQ4O1xuICAgIGNvbnN0IGgyY28zWSA9IGggLSA5ODtcblxuICAgIHRoaXMubW9iaWxlSGNvM0JnLmNsZWFyKCk7XG4gICAgdGhpcy5tb2JpbGVIY28zQmcuZmlsbFN0eWxlKENPTE9SUy5iZ1BhbmVsLCAwLjg1KTtcbiAgICB0aGlzLm1vYmlsZUhjbzNCZy5maWxsQ2lyY2xlKGhjbzNYLCBoY28zWSwgYnRuUik7XG4gICAgdGhpcy5tb2JpbGVIY28zQmcubGluZVN0eWxlKDMsIENPTE9SUy5nb2xkLCAwLjkpO1xuICAgIHRoaXMubW9iaWxlSGNvM0JnLnN0cm9rZUNpcmNsZShoY28zWCwgaGNvM1ksIGJ0blIpO1xuICAgIHRoaXMubW9iaWxlSGNvM0xhYmVsLnNldFBvc2l0aW9uKGhjbzNYLCBoY28zWSk7XG4gICAgdGhpcy5tb2JpbGVIY28zWm9uZS5zZXRQb3NpdGlvbihoY28zWCwgaGNvM1kpO1xuXG4gICAgdGhpcy5tb2JpbGVIMmNvM0JnLmNsZWFyKCk7XG4gICAgdGhpcy5tb2JpbGVIMmNvM0JnLmZpbGxTdHlsZShDT0xPUlMuYmdQYW5lbCwgMC44NSk7XG4gICAgdGhpcy5tb2JpbGVIMmNvM0JnLmZpbGxDaXJjbGUoaDJjbzNYLCBoMmNvM1ksIGJ0blIpO1xuICAgIHRoaXMubW9iaWxlSDJjbzNCZy5saW5lU3R5bGUoMywgQ09MT1JTLnRlYWwsIDAuOSk7XG4gICAgdGhpcy5tb2JpbGVIMmNvM0JnLnN0cm9rZUNpcmNsZShoMmNvM1gsIGgyY28zWSwgYnRuUik7XG4gICAgdGhpcy5tb2JpbGVIMmNvM0xhYmVsLnNldFBvc2l0aW9uKGgyY28zWCwgaDJjbzNZKTtcbiAgICB0aGlzLm1vYmlsZUgyY28zWm9uZS5zZXRQb3NpdGlvbihoMmNvM1gsIGgyY28zWSk7XG5cbiAgICB0aGlzLm1vYmlsZUJ0bkNvbnRhaW5lci5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5pc1RvdWNoRGV2aWNlKTtcblxuICAgIC8vIFRpdGxlICYgR2FtZSBPdmVyIG92ZXJsYXlzIGNlbnRlcmVkIGFuZCBzY2FsZWQgdG8gZml0IHNtYWxsIHZpZXdwb3J0c1xuICAgIGNvbnN0IG92ZXJsYXlTY2FsZSA9IE1hdGgubWluKDEsICh3IC0gMzIpIC8gNjIwLCAoaCAtIDMyKSAvIDM3MCk7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKG92ZXJsYXlTY2FsZSk7XG4gICAgdGhpcy50aXRsZUNvbnRyb2xzVGV4dC5zZXRUZXh0KFxuICAgICAgdGhpcy5pc1RvdWNoRGV2aWNlXG4gICAgICAgID8gJ0RyYWcgTGVmdDogR2xpZGUgQmlvLUd1YXJkaWFuICAgXHUyMDIyICAgVGFwIEJ1dHRvbnM6IERlcGxveSBCdWZmZXInXG4gICAgICAgIDogJ1dBU0QgLyBBcnJvd3M6IEdsaWRlICAgXHUyMDIyICAgTE1CIC8gUSAvIFNwYWNlOiBIQ09cdTIwODNcdTIwN0IgICBcdTIwMjIgICBSTUIgLyBFIC8gU2hpZnQ6IEhcdTIwODJDT1x1MjA4MydcbiAgICApO1xuXG4gICAgY29uc3QgZ29TY2FsZSA9IE1hdGgubWluKDEsICh3IC0gMzIpIC8gNTQwLCAoaCAtIDMyKSAvIDMxMCk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGdvU2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuY2xlYXJFbnRpdGllcygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5waCA9IFBIX1RBUkdFVDtcbiAgICB0aGlzLmhjbzMgPSBJTklUSUFMX0JVRkZFUjtcbiAgICB0aGlzLmgyY28zID0gSU5JVElBTF9CVUZGRVI7XG4gICAgdGhpcy5lbmVyZ3kgPSBJTklUSUFMX0VORVJHWTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLndhdmUgPSAxO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuY29tYm9UaW1lciA9IDA7XG4gICAgdGhpcy5uZXV0cmFsaXplZCA9IDA7XG4gICAgdGhpcy53YXZlTmV1dHJhbGl6ZWQgPSAwO1xuICAgIHRoaXMud2F2ZVRhcmdldCA9IDEwO1xuICAgIHRoaXMuZmFpbFJlYXNvbiA9ICdub25lJztcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjc7XG4gICAgdGhpcy5maXJlQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuaGl0U3RvcE1zID0gMDtcbiAgICB0aGlzLnN1cmdlQ29vbGRvd24gPSAxNDtcbiAgICB0aGlzLnN1cmdlU3RhdGUgPSAnaWRsZSc7XG4gICAgdGhpcy5zdXJnZVRpbWVyID0gMDtcbiAgICB0aGlzLnBsYXllclggPSAwO1xuICAgIHRoaXMucGxheWVyWSA9IDE0MDtcbiAgICB0aGlzLnBsYXllclZ4ID0gMDtcbiAgICB0aGlzLnBsYXllclZ5ID0gMDtcbiAgICB0aGlzLnBsYXllckFuZ2xlID0gLU1hdGguUEkgLyAyO1xuXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5tb2JpbGVCdG5Db250YWluZXIuc2V0VmlzaWJsZSh0aGlzLmlzVG91Y2hEZXZpY2UpO1xuXG4gICAgdGhpcy5zaG93QmFubmVyKCdXQVZFIDEgXHUyMDE0IFBST1RFQ1QgSE9NRU9TVEFTSVMnLCBDT0xPUlMuZ29sZEhleCwgMi4yKTtcbiAgICB0aGlzLmxheW91dEFsbCh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckVudGl0aWVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgaW9uIG9mIHRoaXMuaW9ucykge1xuICAgICAgaW9uLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBpb24ubGFiZWwuZGVzdHJveSgpO1xuICAgICAgaW9uLnJpbmcuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmlvbnMgPSBbXTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb2plY3RpbGVzKSB7XG4gICAgICBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucHJvamVjdGlsZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcih0ZXh0OiBzdHJpbmcsIGNvbG9ySGV4OiBzdHJpbmcsIGR1cmF0aW9uU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lclRleHQuc2V0VGV4dCh0ZXh0KS5zZXRDb2xvcihjb2xvckhleCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLndhdmVCYW5uZXJUaW1lciA9IGR1cmF0aW9uU2VjO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJb24odHlwZTogSW9uVHlwZSwgaGFyc2g6IGJvb2xlYW4sIHg6IG51bWJlciwgeTogbnVtYmVyKTogSW9uRW50aXR5IHtcbiAgICBjb25zdCB0ZXggPSB0eXBlID09PSAnYWNpZCcgPyAnaW9uX2FjaWQnIDogJ2lvbl9iYXNlJztcbiAgICBjb25zdCByYWRpdXMgPSBoYXJzaCA/IDMwIDogMjE7XG4gICAgY29uc3Qgc2NhbGUgPSBoYXJzaCA/IDAuMzQgOiAwLjIzO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSh4LCB5LCB0ZXgpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2NhbGUoc2NhbGUpO1xuXG4gICAgY29uc3QgcmluZ0NvbG9yID0gdHlwZSA9PT0gJ2FjaWQnID8gQ09MT1JTLmNvcmFsIDogQ09MT1JTLnRlYWw7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHgsIHksIHJhZGl1cyArIChoYXJzaCA/IDggOiAzKSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZShoYXJzaCA/IDMgOiAxLjUsIHJpbmdDb2xvciwgaGFyc2ggPyAwLjg1IDogMC4zNSk7XG5cbiAgICBjb25zdCBsYWJlbFN0ciA9IGhhcnNoID8gKHR5cGUgPT09ICdhY2lkJyA/ICcyXHUwMEQ3IEhcdTIwN0EnIDogJzJcdTAwRDcgT0hcdTIwN0InKSA6IHR5cGUgPT09ICdhY2lkJyA/ICdIXHUyMDdBJyA6ICdPSFx1MjA3Qic7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSAtIHJhZGl1cyAtIDEwLCBsYWJlbFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiBoYXJzaCA/ICcxM3B4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB0eXBlID09PSAnYWNpZCcgPyBDT0xPUlMuY29yYWxIZXggOiBDT0xPUlMudGVhbEhleCxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MDkxMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKFtyaW5nLCBzcHJpdGUsIGxhYmVsXSk7XG5cbiAgICBjb25zdCBiYXNlU3BlZWQgPSAoNDYgKyB0aGlzLndhdmUgKiA2LjUpICogKGhhcnNoID8gMC44IDogMSkgKiAoMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUpO1xuICAgIGNvbnN0IGlvbjogSW9uRW50aXR5ID0ge1xuICAgICAgc3ByaXRlLFxuICAgICAgbGFiZWwsXG4gICAgICByaW5nLFxuICAgICAgdHlwZSxcbiAgICAgIGhhcnNoLFxuICAgICAgaHA6IGhhcnNoID8gMiA6IDEsXG4gICAgICBtYXhIcDogaGFyc2ggPyAyIDogMSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIHJhZGl1cyxcbiAgICAgIHdvYmJsZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBiYXNlU3BlZWQsXG4gICAgfTtcbiAgICB0aGlzLmlvbnMucHVzaChpb24pO1xuICAgIHJldHVybiBpb247XG4gIH1cblxuICBwcml2YXRlIHRyeURlcGxveUJ1ZmZlcih0eXBlOiBCdWZmZXJUeXBlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmlyZUNvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgLy8gQ2hlY2sgcmVzZXJ2ZVxuICAgIGlmICh0eXBlID09PSAnaGNvMycpIHtcbiAgICAgIHRoaXMuaGNvMyA9IE1hdGgubWF4KDAsIHRoaXMuaGNvMyAtIEJVRkZFUl9ERVBMT1lfQ09TVCk7XG4gICAgICBpZiAodGhpcy5oY28zIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQnVmZmVyQ3Jhc2goJ2hjbzNfZGVwbGV0ZWQnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmgyY28zID0gTWF0aC5tYXgoMCwgdGhpcy5oMmNvMyAtIEJVRkZFUl9ERVBMT1lfQ09TVCk7XG4gICAgICBpZiAodGhpcy5oMmNvMyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckJ1ZmZlckNyYXNoKCdoMmNvM19kZXBsZXRlZCcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5maXJlQ29vbGRvd24gPSBCVUZGRVJfRklSRV9DT09MRE9XTl9NUztcbiAgICBhdWRpb01hbmFnZXIucGxheSgnZGVwbG95JywgMC41NSwgMC4wOCk7XG5cbiAgICAvLyBEZXRlcm1pbmUgbGF1bmNoIGRpcmVjdGlvbjogYWltIHRvd2FyZCBjdXJzb3Igb24gZGVza3RvcCwgb3IgbmVhcmVzdCBtYXRjaGluZyBpb24gLyBmYWNpbmcgZGlyZWN0aW9uIG9uIHRvdWNoL2tleWJvYXJkXG4gICAgbGV0IGFuZ2xlID0gdGhpcy5wbGF5ZXJBbmdsZTtcbiAgICBjb25zdCB0YXJnZXRJb25UeXBlOiBJb25UeXBlID0gdHlwZSA9PT0gJ2hjbzMnID8gJ2FjaWQnIDogJ2Jhc2UnO1xuXG4gICAgaWYgKHRoaXMuaGFzUG9pbnRlckFpbSAmJiAhdGhpcy5pc1RvdWNoRGV2aWNlKSB7XG4gICAgICBhbmdsZSA9IE1hdGguYXRhbjIodGhpcy5haW1Xb3JsZFkgLSB0aGlzLnBsYXllclksIHRoaXMuYWltV29ybGRYIC0gdGhpcy5wbGF5ZXJYKTtcbiAgICAgIHRoaXMucGxheWVyQW5nbGUgPSBhbmdsZTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU21hcnQgYXNzaXN0OiBsb2NrIG9udG8gY2xvc2VzdCBtYXRjaGluZyBpb24gd2l0aGluIDM4MHB4IGZvciBpbnR1aXRpdmUgdG91Y2gva2V5Ym9hcmQgcGxheVxuICAgICAgbGV0IGJlc3REaXN0ID0gMzgwO1xuICAgICAgbGV0IGJlc3RJb246IElvbkVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChjb25zdCBpb24gb2YgdGhpcy5pb25zKSB7XG4gICAgICAgIGlmIChpb24udHlwZSAhPT0gdGFyZ2V0SW9uVHlwZSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGlvbi54IC0gdGhpcy5wbGF5ZXJYLCBpb24ueSAtIHRoaXMucGxheWVyWSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdElvbiA9IGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGJlc3RJb24pIHtcbiAgICAgICAgYW5nbGUgPSBNYXRoLmF0YW4yKGJlc3RJb24ueSAtIHRoaXMucGxheWVyWSwgYmVzdElvbi54IC0gdGhpcy5wbGF5ZXJYKTtcbiAgICAgICAgdGhpcy5wbGF5ZXJBbmdsZSA9IGFuZ2xlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHNwYXduWCA9IHRoaXMucGxheWVyWCArIE1hdGguY29zKGFuZ2xlKSAqIDI0O1xuICAgIGNvbnN0IHNwYXduWSA9IHRoaXMucGxheWVyWSArIE1hdGguc2luKGFuZ2xlKSAqIDI0O1xuICAgIGNvbnN0IHRleCA9IHR5cGUgPT09ICdoY28zJyA/ICdidWZmZXJfaGNvMycgOiAnYnVmZmVyX2gyY28zJztcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoc3Bhd25YLCBzcGF3blksIHRleCkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRTY2FsZSgwLjE4KTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcHJpdGUpO1xuXG4gICAgdGhpcy5wcm9qZWN0aWxlcy5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIHR5cGUsXG4gICAgICB4OiBzcGF3blgsXG4gICAgICB5OiBzcGF3blksXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogQlVGRkVSX1BST0pFQ1RJTEVfU1BFRUQsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogQlVGRkVSX1BST0pFQ1RJTEVfU1BFRUQsXG4gICAgICByYWRpdXM6IDE2LFxuICAgICAgbGlmZTogMS41LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQnVmZmVyQ3Jhc2gocmVhc29uOiAnaGNvM19kZXBsZXRlZCcgfCAnaDJjbzNfZGVwbGV0ZWQnKTogdm9pZCB7XG4gICAgLy8gRGVwbGV0aW5nIGVpdGhlciBoYWxmIG9mIHRoZSBidWZmZXIgYnJlYWtzIGNhcGFjaXR5IGFuZCBjYXVzZXMgYW4gaW1tZWRpYXRlIHBIIGNyYXNoIVxuICAgIHRoaXMucGggPSByZWFzb24gPT09ICdoY28zX2RlcGxldGVkJyA/IDcuMzEgOiA3LjQ5O1xuICAgIHRoaXMudHJpZ2dlclZpZ25ldHRlKHJlYXNvbiA9PT0gJ2hjbzNfZGVwbGV0ZWQnID8gQ09MT1JTLmNvcmFsIDogQ09MT1JTLnRlYWwsIDAuNzIpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDMyMCwgMC4wMTUpO1xuICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKHJlYXNvbik7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IEZhaWxSZWFzb24pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5mYWlsUmVhc29uID0gcmVhc29uO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdidWZmZXJfY3Jhc2gnLCAwLjgsIDApO1xuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIGlmICh0aGlzLndhdmUgPiB0aGlzLmJlc3RXYXZlKSB0aGlzLmJlc3RXYXZlID0gdGhpcy53YXZlO1xuICAgIHNhdmVSZWNvcmRzKHsgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSwgYmVzdFdhdmU6IHRoaXMuYmVzdFdhdmUsIG11dGVkOiBhdWRpb01hbmFnZXIuaXNNdXRlZCgpIH0pO1xuICAgIHRoaXMudXBkYXRlVGl0bGVCZXN0VGV4dCgpO1xuXG4gICAgY29uc3QgcmVhc29uQ29weTogUmVjb3JkPEZhaWxSZWFzb24sIHN0cmluZz4gPSB7XG4gICAgICBub25lOiAnJyxcbiAgICAgIGFjaWRvc2lzOiBgQUNJRE9TSVM6IEJsb29kc3RyZWFtIHBIIGRyb3BwZWQgdG8gJHt0aGlzLnBoLnRvRml4ZWQoMil9ICg8IDcuMzUpYCxcbiAgICAgIGFsa2Fsb3NpczogYEFMS0FMT1NJUzogQmxvb2RzdHJlYW0gcEggcm9zZSB0byAke3RoaXMucGgudG9GaXhlZCgyKX0gKD4gNy40NSlgLFxuICAgICAgaGNvM19kZXBsZXRlZDogJ0hDT1x1MjA4M1x1MjA3QiBERVBMRVRFRDogQnVmZmVyIGNhcGFjaXR5IGNvbGxhcHNlZCBcdTIxOTIgU3VkZGVuIEFjaWRvc2lzIScsXG4gICAgICBoMmNvM19kZXBsZXRlZDogJ0hcdTIwODJDT1x1MjA4MyBERVBMRVRFRDogQnVmZmVyIGNhcGFjaXR5IGNvbGxhcHNlZCBcdTIxOTIgU3VkZGVuIEFsa2Fsb3NpcyEnLFxuICAgIH07XG5cbiAgICB0aGlzLmdvUmVhc29uVGV4dC5zZXRUZXh0KHJlYXNvbkNvcHlbcmVhc29uXSk7XG4gICAgdGhpcy5nb1N0YXRzVGV4dC5zZXRUZXh0KFxuICAgICAgYFNDT1JFOiAke3RoaXMuc2NvcmV9ICAgXHUyMDIyICAgQkVTVDogJHt0aGlzLmhpZ2hTY29yZX1cXG5XQVZFIFJFQUNIRUQ6ICR7dGhpcy53YXZlfSAgIFx1MjAyMiAgIE5FVVRSQUxJWkVEOiAke3RoaXMubmV1dHJhbGl6ZWR9YFxuICAgICk7XG5cbiAgICB0aGlzLm1vYmlsZUJ0bkNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sYXlvdXRBbGwodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHJpbmdSYWRpdXMgPSA0OCk6IHZvaWQge1xuICAgIC8vIEV4cGFuZGluZyBiaW8tbHVtaW5lc2NlbnQgc2hvY2sgcmluZ1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgOCkuc2V0U3Ryb2tlU3R5bGUoMywgY29sb3IsIDAuOSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQocmluZyk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICByYWRpdXM6IHJpbmdSYWRpdXMsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvblVwZGF0ZTogKCkgPT4ge1xuICAgICAgICByaW5nLnNldFN0cm9rZVN0eWxlKDIuNSAqIHJpbmcuYWxwaGEsIGNvbG9yLCByaW5nLmFscGhhKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIEx1bWlub3VzIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gY291bnQpICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3QgZGlzdCA9IDI0ICsgTWF0aC5yYW5kb20oKSAqIHJpbmdSYWRpdXMgKiAwLjk7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ2dsb3dfZG90JylcbiAgICAgICAgLnNldFRpbnQoaSAlIDIgPT09IDAgPyBjb2xvciA6IENPTE9SUy5nb2xkQnJpZ2h0KVxuICAgICAgICAuc2V0U2NhbGUoMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjIyKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKGRvdCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkb3QsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhKSAqIGRpc3QsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4wNCxcbiAgICAgICAgZHVyYXRpb246IDI2MCArIE1hdGgucmFuZG9tKCkgKiAxODAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvckhleDogc3RyaW5nLCBmb250U2l6ZSA9ICcxNHB4Jyk6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZSxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBjb2xvckhleCxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MDkxMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChsYWJlbCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGFiZWwsXG4gICAgICB5OiB5IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA3ODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJWaWduZXR0ZShjb2xvcjogbnVtYmVyLCBhbHBoYTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWduZXR0ZUNvbG9yID0gY29sb3I7XG4gICAgdGhpcy52aWduZXR0ZUFscGhhID0gTWF0aC5tYXgodGhpcy52aWduZXR0ZUFscGhhLCBhbHBoYSk7XG4gIH1cblxuICBvdmVycmlkZSB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0TXMgPSBNYXRoLm1pbihkZWx0YSwgNTApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHRNcyAvIDEwMDApO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBIaXQtc3RvcCBmcmVlemUgZnJhbWUgd2hlbiBhYnNvcmJpbmcgYSBoYXJzaCBzcGlrZVxuICAgIGlmICh0aGlzLmhpdFN0b3BNcyA+IDApIHtcbiAgICAgIHRoaXMuaGl0U3RvcE1zID0gTWF0aC5tYXgoMCwgdGhpcy5oaXRTdG9wTXMgLSBkdCAqIDEwMDApO1xuICAgICAgdGhpcy5yZW5kZXJXb3JsZFZpc3VhbHMoZHQpO1xuICAgICAgdGhpcy5yZW5kZXJIVUQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHBsYXNtYSBmbG93IHNjcm9sbFxuICAgIGNvbnN0IHN1cmdlU3BlZWRNdWx0ID0gdGhpcy5zdXJnZVN0YXRlID09PSAnYWN0aXZlJyA/IDQuOCA6IHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ3RlbGVncmFwaCcgPyAxLjggOiAxLjA7XG4gICAgY29uc3QgZmxvd0FuZ2xlID0gdGhpcy5zdXJnZVN0YXRlICE9PSAnaWRsZScgPyB0aGlzLnN1cmdlQW5nbGUgOiAwLjI1O1xuICAgIHRoaXMuYmdPZmZzZXRYIC09IE1hdGguY29zKGZsb3dBbmdsZSkgKiAxOCAqIHN1cmdlU3BlZWRNdWx0ICogZHQ7XG4gICAgdGhpcy5iZ09mZnNldFkgLT0gTWF0aC5zaW4oZmxvd0FuZ2xlKSAqIDE4ICogc3VyZ2VTcGVlZE11bHQgKiBkdDtcbiAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YID0gdGhpcy5iZ09mZnNldFg7XG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSA9IHRoaXMuYmdPZmZzZXRZO1xuXG4gICAgLy8gVXBkYXRlIGFtYmllbnQgcGxhc21hIG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IG1TcGVlZCA9IG0uc3BlZWQgKiAodGhpcy5zdXJnZVN0YXRlID09PSAnYWN0aXZlJyA/IDMuNSA6IDEpO1xuICAgICAgbS54ICs9IE1hdGguY29zKGZsb3dBbmdsZSkgKiBtU3BlZWQgKiBkdDtcbiAgICAgIG0ueSArPSBNYXRoLnNpbihmbG93QW5nbGUpICogbVNwZWVkICogZHQgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxLjQgKyBtLnBoYXNlKSAqIDYgKiBkdDtcbiAgICAgIGlmIChNYXRoLmh5cG90KG0ueCwgbS55KSA+IEFSRU5BX1JBRElVUyArIDIwMCkge1xuICAgICAgICBjb25zdCBiYWNrQSA9IGZsb3dBbmdsZSArIE1hdGguUEkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjQ7XG4gICAgICAgIG0ueCA9IE1hdGguY29zKGJhY2tBKSAqIChBUkVOQV9SQURJVVMgKyAxNDApO1xuICAgICAgICBtLnkgPSBNYXRoLnNpbihiYWNrQSkgKiAoQVJFTkFfUkFESVVTICsgMTQwKTtcbiAgICAgIH1cbiAgICAgIG0uc3ByaXRlLnNldFBvc2l0aW9uKG0ueCwgbS55KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIGFuaW1hdGlvbiBvbiB0aXRsZSBzY3JlZW5cbiAgICAgIHRoaXMucGxheWVyQW5nbGUgPSB0aGlzLnNpbVRpbWUgKiAwLjY1O1xuICAgICAgdGhpcy5wbGF5ZXJYID0gTWF0aC5jb3ModGhpcy5wbGF5ZXJBbmdsZSkgKiAxNTU7XG4gICAgICB0aGlzLnBsYXllclkgPSBNYXRoLnNpbih0aGlzLnBsYXllckFuZ2xlKSAqIDE1NTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKS5zZXRSb3RhdGlvbih0aGlzLnBsYXllckFuZ2xlICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuaW9ucy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBpb24gPSB0aGlzLmlvbnNbaV07XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLnNpbVRpbWUgKiAwLjI4ICsgKGkgLyB0aGlzLmlvbnMubGVuZ3RoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBpb24ueCA9IE1hdGguY29zKGEpICogMzMwO1xuICAgICAgICBpb24ueSA9IE1hdGguc2luKGEpICogMjYwO1xuICAgICAgICBpb24uc3ByaXRlLnNldFBvc2l0aW9uKGlvbi54LCBpb24ueSkuc2V0Um90YXRpb24odGhpcy5zaW1UaW1lICogKGlvbi50eXBlID09PSAnYmFzZScgPyAxLjIgOiAtMC44KSk7XG4gICAgICAgIGlvbi5yaW5nLnNldFBvc2l0aW9uKGlvbi54LCBpb24ueSk7XG4gICAgICAgIGlvbi5sYWJlbC5zZXRQb3NpdGlvbihpb24ueCwgaW9uLnkgLSBpb24ucmFkaXVzIC0gMTApO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnJlbmRlcldvcmxkVmlzdWFscyhkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMucmVuZGVyV29ybGRWaXN1YWxzKGR0KTtcbiAgICAgIHRoaXMucmVuZGVySFVEKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gR2FtZXBsYXkgdGltZXJzXG4gICAgaWYgKHRoaXMuZmlyZUNvb2xkb3duID4gMCkgdGhpcy5maXJlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmZpcmVDb29sZG93biAtIGR0ICogMTAwMCk7XG4gICAgaWYgKHRoaXMuYWxhcm1Db29sZG93biA+IDApIHRoaXMuYWxhcm1Db29sZG93biAtPSBkdDtcbiAgICBpZiAodGhpcy53YXZlQmFubmVyVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLndhdmVCYW5uZXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLndhdmVCYW5uZXJUaW1lciA8PSAwKSB0aGlzLmJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNvbWJvVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNvbWJvVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5jb21ib1RpbWVyIDw9IDApIHRoaXMuY29tYm8gPSAwO1xuICAgIH1cblxuICAgIC8vIDEuIFVwZGF0ZSBCbG9vZCBQcmVzc3VyZSBTdXJnZSBzdGF0ZSBtYWNoaW5lXG4gICAgdGhpcy51cGRhdGVCbG9vZFByZXNzdXJlU3VyZ2UoZHQpO1xuXG4gICAgLy8gMi4gUGxheWVyIG1vdmVtZW50IChXQVNEIC8gQXJyb3dzIC8gVG91Y2ggSm95c3RpY2sgLyBIYXJkd2FyZSBHYW1lcGFkKVxuICAgIHRoaXMudXBkYXRlUGxheWVyTW92ZW1lbnQoZHQpO1xuXG4gICAgLy8gMy4gUGFzc2l2ZSBidWZmZXIgc3ludGhlc2lzIHBvd2VyZWQgYnkgU2hpZWxkIEVuZXJneVxuICAgIGlmICh0aGlzLmVuZXJneSA+IDEpIHtcbiAgICAgIGNvbnN0IHJlZ2VuID0gQlVGRkVSX1BBU1NJVkVfUkVHRU4gKiBkdDtcbiAgICAgIGNvbnN0IG5lZWRIY28zID0gdGhpcy5oY28zIDwgTUFYX0JVRkZFUjtcbiAgICAgIGNvbnN0IG5lZWRIMmNvMyA9IHRoaXMuaDJjbzMgPCBNQVhfQlVGRkVSO1xuICAgICAgaWYgKG5lZWRIY28zIHx8IG5lZWRIMmNvMykge1xuICAgICAgICBpZiAobmVlZEhjbzMpIHRoaXMuaGNvMyA9IE1hdGgubWluKE1BWF9CVUZGRVIsIHRoaXMuaGNvMyArIHJlZ2VuKTtcbiAgICAgICAgaWYgKG5lZWRIMmNvMykgdGhpcy5oMmNvMyA9IE1hdGgubWluKE1BWF9CVUZGRVIsIHRoaXMuaDJjbzMgKyByZWdlbik7XG4gICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSBCVUZGRVJfRU5FUkdZX1JFR0VOX0NPU1QgKiBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gU3Bhd24gaW5jb21pbmcgbWV0YWJvbGljIGFjaWQvYmFzZSBpb25zXG4gICAgdGhpcy51cGRhdGVTcGF3bmVyKGR0KTtcblxuICAgIC8vIDUuIFVwZGF0ZSBwcm9qZWN0aWxlcyAmIGNoZWNrIG5ldXRyYWxpemF0aW9uIGNvbGxpc2lvbnNcbiAgICB0aGlzLnVwZGF0ZVByb2plY3RpbGVzKGR0KTtcblxuICAgIC8vIDYuIFVwZGF0ZSBpb25zICYgY2hlY2sgVmVzc2VsIENvcmUgLyBQbGF5ZXIgU2hpZWxkIGNvbGxpc2lvbnNcbiAgICB0aGlzLnVwZGF0ZUlvbnMoZHQpO1xuXG4gICAgLy8gNy4gV2FybmluZyBiZWVwIHdoZW4gcEggaXMgbmVhciBib3VuZHMgb3IgYnVmZmVyIGlzIGNyaXRpY2FsbHkgbG93XG4gICAgY29uc3QgbmVhckVkZ2UgPSB0aGlzLnBoIDw9IFBIX01JTiArIDAuMDE1IHx8IHRoaXMucGggPj0gUEhfTUFYIC0gMC4wMTU7XG4gICAgY29uc3QgbG93QnVmZmVyID0gdGhpcy5oY28zIDwgMTYgfHwgdGhpcy5oMmNvMyA8IDE2O1xuICAgIGlmICgobmVhckVkZ2UgfHwgbG93QnVmZmVyKSAmJiB0aGlzLmFsYXJtQ29vbGRvd24gPD0gMCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ3BoX2FsYXJtJywgMC4zNSwgMCk7XG4gICAgICB0aGlzLmFsYXJtQ29vbGRvd24gPSAxLjE1O1xuICAgIH1cblxuICAgIC8vIDguIFZpZ25ldHRlIGRlY2F5XG4gICAgaWYgKHRoaXMudmlnbmV0dGVBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMudmlnbmV0dGVBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMudmlnbmV0dGVBbHBoYSAtIGR0ICogMS40KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcldvcmxkVmlzdWFscyhkdCk7XG4gICAgdGhpcy5yZW5kZXJIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmxvb2RQcmVzc3VyZVN1cmdlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdXJnZVN0YXRlID09PSAnaWRsZScpIHtcbiAgICAgIHRoaXMuc3VyZ2VDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnN1cmdlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnN1cmdlU3RhdGUgPSAndGVsZWdyYXBoJztcbiAgICAgICAgdGhpcy5zdXJnZVRpbWVyID0gU1VSR0VfVEVMRUdSQVBIX1NFQztcbiAgICAgICAgdGhpcy5zdXJnZUFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ0JMT09EIFBSRVNTVVJFIFNVUkdFIElOQ09NSU5HIScsIENPTE9SUy5jb3JhbEhleCwgU1VSR0VfVEVMRUdSQVBIX1NFQyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnN1cmdlU3RhdGUgPT09ICd0ZWxlZ3JhcGgnKSB7XG4gICAgICB0aGlzLnN1cmdlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zdXJnZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zdXJnZVN0YXRlID0gJ2FjdGl2ZSc7XG4gICAgICAgIHRoaXMuc3VyZ2VUaW1lciA9IFNVUkdFX0RVUkFUSU9OX1NFQztcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ3N1cmdlX3dob29zaCcsIDAuNzIsIDApO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ1NZU1RPTElDIENVUlJFTlQgU1VSR0UhJywgQ09MT1JTLmdvbGRIZXgsIDEuNSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnN1cmdlU3RhdGUgPT09ICdhY3RpdmUnKSB7XG4gICAgICB0aGlzLnN1cmdlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zdXJnZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zdXJnZVN0YXRlID0gJ2lkbGUnO1xuICAgICAgICB0aGlzLnN1cmdlQ29vbGRvd24gPVxuICAgICAgICAgIFNVUkdFX0lOVEVSVkFMX01JTiArIE1hdGgucmFuZG9tKCkgKiAoU1VSR0VfSU5URVJWQUxfTUFYIC0gU1VSR0VfSU5URVJWQUxfTUlOKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXllck1vdmVtZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgaXggPSAwO1xuICAgIGxldCBpeSA9IDA7XG5cbiAgICBpZiAodGhpcy5rZXlzPy5BLmlzRG93biB8fCB0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duKSBpeCAtPSAxO1xuICAgIGlmICh0aGlzLmtleXM/LkQuaXNEb3duIHx8IHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duKSBpeCArPSAxO1xuICAgIGlmICh0aGlzLmtleXM/LlcuaXNEb3duIHx8IHRoaXMuY3Vyc29ycz8udXAuaXNEb3duKSBpeSAtPSAxO1xuICAgIGlmICh0aGlzLmtleXM/LlMuaXNEb3duIHx8IHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24pIGl5ICs9IDE7XG5cbiAgICAvLyBUb3VjaCBqb3lzdGlja1xuICAgIGlmIChNYXRoLmFicyh0aGlzLmpveVZlY1gpID4gMC4wNSB8fCBNYXRoLmFicyh0aGlzLmpveVZlY1kpID4gMC4wNSkge1xuICAgICAgaXggKz0gdGhpcy5qb3lWZWNYO1xuICAgICAgaXkgKz0gdGhpcy5qb3lWZWNZO1xuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmIChwYWRzICYmIHBhZHNbMF0pIHtcbiAgICAgIGNvbnN0IGdwID0gcGFkc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhncC5heGVzWzBdIHx8IDApID4gMC4xOCkgaXggKz0gZ3AuYXhlc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhncC5heGVzWzFdIHx8IDApID4gMC4xOCkgaXkgKz0gZ3AuYXhlc1sxXTtcbiAgICAgIGlmIChncC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IGdwLmJ1dHRvbnNbNF0/LnByZXNzZWQpIHRoaXMudHJ5RGVwbG95QnVmZmVyKCdoY28zJyk7XG4gICAgICBpZiAoZ3AuYnV0dG9uc1sxXT8ucHJlc3NlZCB8fCBncC5idXR0b25zWzVdPy5wcmVzc2VkKSB0aGlzLnRyeURlcGxveUJ1ZmZlcignaDJjbzMnKTtcbiAgICB9XG5cbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGl4LCBpeSk7XG4gICAgaWYgKGxlbiA+IDEpIHtcbiAgICAgIGl4IC89IGxlbjtcbiAgICAgIGl5IC89IGxlbjtcbiAgICB9XG5cbiAgICB0aGlzLnBsYXllclZ4ICs9IGl4ICogUExBWUVSX0FDQ0VMICogZHQ7XG4gICAgdGhpcy5wbGF5ZXJWeSArPSBpeSAqIFBMQVlFUl9BQ0NFTCAqIGR0O1xuXG4gICAgLy8gQmxvb2QgcHJlc3N1cmUgc3VyZ2UgY3VycmVudCBmb3JjZVxuICAgIGlmICh0aGlzLnN1cmdlU3RhdGUgPT09ICdhY3RpdmUnKSB7XG4gICAgICB0aGlzLnBsYXllclZ4ICs9IE1hdGguY29zKHRoaXMuc3VyZ2VBbmdsZSkgKiBTVVJHRV9GT1JDRV9QTEFZRVIgKiBkdCAqIDIuMjtcbiAgICAgIHRoaXMucGxheWVyVnkgKz0gTWF0aC5zaW4odGhpcy5zdXJnZUFuZ2xlKSAqIFNVUkdFX0ZPUkNFX1BMQVlFUiAqIGR0ICogMi4yO1xuICAgIH1cblxuICAgIC8vIFNtb290aCBwbGFzbWEgZmx1aWQgZHJhZ1xuICAgIGNvbnN0IGRyYWcgPSBNYXRoLnBvdyhQTEFZRVJfRFJBRywgZHQgKiA2MCk7XG4gICAgdGhpcy5wbGF5ZXJWeCAqPSBkcmFnO1xuICAgIHRoaXMucGxheWVyVnkgKj0gZHJhZztcblxuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLnBsYXllclZ4LCB0aGlzLnBsYXllclZ5KTtcbiAgICBpZiAoc3BlZWQgPiBQTEFZRVJfTUFYX1NQRUVEKSB7XG4gICAgICB0aGlzLnBsYXllclZ4ID0gKHRoaXMucGxheWVyVnggLyBzcGVlZCkgKiBQTEFZRVJfTUFYX1NQRUVEO1xuICAgICAgdGhpcy5wbGF5ZXJWeSA9ICh0aGlzLnBsYXllclZ5IC8gc3BlZWQpICogUExBWUVSX01BWF9TUEVFRDtcbiAgICB9XG5cbiAgICB0aGlzLnBsYXllclggKz0gdGhpcy5wbGF5ZXJWeCAqIGR0O1xuICAgIHRoaXMucGxheWVyWSArPSB0aGlzLnBsYXllclZ5ICogZHQ7XG5cbiAgICAvLyBLZWVwIHBsYXllciBpbnNpZGUgdGhlIGNpcmN1bGFyIHZlc3NlbCBhcmVuYSBhbmQgb3V0c2lkZSB0aGUgY2VudHJhbCBjb3JlXG4gICAgY29uc3QgZGlzdEZyb21DZW50ZXIgPSBNYXRoLmh5cG90KHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKTtcbiAgICBjb25zdCBtaW5EaXN0ID0gQ09SRV9SQURJVVMgKyBQTEFZRVJfUkFESVVTICsgODtcbiAgICBjb25zdCBtYXhEaXN0ID0gQVJFTkFfUkFESVVTIC0gUExBWUVSX1JBRElVUyAtIDEwO1xuXG4gICAgaWYgKGRpc3RGcm9tQ2VudGVyIDwgbWluRGlzdCAmJiBkaXN0RnJvbUNlbnRlciA+IDAuMDAxKSB7XG4gICAgICB0aGlzLnBsYXllclggPSAodGhpcy5wbGF5ZXJYIC8gZGlzdEZyb21DZW50ZXIpICogbWluRGlzdDtcbiAgICAgIHRoaXMucGxheWVyWSA9ICh0aGlzLnBsYXllclkgLyBkaXN0RnJvbUNlbnRlcikgKiBtaW5EaXN0O1xuICAgIH0gZWxzZSBpZiAoZGlzdEZyb21DZW50ZXIgPiBtYXhEaXN0KSB7XG4gICAgICB0aGlzLnBsYXllclggPSAodGhpcy5wbGF5ZXJYIC8gZGlzdEZyb21DZW50ZXIpICogbWF4RGlzdDtcbiAgICAgIHRoaXMucGxheWVyWSA9ICh0aGlzLnBsYXllclkgLyBkaXN0RnJvbUNlbnRlcikgKiBtYXhEaXN0O1xuICAgIH1cblxuICAgIC8vIEZhY2luZyBvcmllbnRhdGlvblxuICAgIGlmICh0aGlzLmhhc1BvaW50ZXJBaW0gJiYgIXRoaXMuaXNUb3VjaERldmljZSkge1xuICAgICAgdGhpcy5wbGF5ZXJBbmdsZSA9IE1hdGguYXRhbjIodGhpcy5haW1Xb3JsZFkgLSB0aGlzLnBsYXllclksIHRoaXMuYWltV29ybGRYIC0gdGhpcy5wbGF5ZXJYKTtcbiAgICB9IGVsc2UgaWYgKHNwZWVkID4gMjApIHtcbiAgICAgIHRoaXMucGxheWVyQW5nbGUgPSBNYXRoLmF0YW4yKHRoaXMucGxheWVyVnksIHRoaXMucGxheWVyVngpO1xuICAgIH1cblxuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKS5zZXRSb3RhdGlvbih0aGlzLnBsYXllckFuZ2xlKTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5hbmltcy50aW1lU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgwLjc1ICsgc3BlZWQgLyAyNjAsIDAuNzUsIDEuNTUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGF3bmVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuc3Bhd25UaW1lciA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IG1heElvbnMgPSBNYXRoLm1pbigxNCwgNSArIHRoaXMud2F2ZSAqIDIpO1xuICAgIGlmICh0aGlzLmlvbnMubGVuZ3RoIDwgbWF4SW9ucykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGF3bkRpc3QgPSBBUkVOQV9SQURJVVMgKyAyNjtcbiAgICAgIC8vIFdhdmUgYmlhczogYWx0ZXJuYXRlIG9jY2FzaW9uYWwgYWNpZC9iYXNlIHN1cmdlcyBzbyBwbGF5ZXJzIGFjdGl2ZWx5IGJhbGFuY2UgYm90aCBidWZmZXIgaGFsdmVzXG4gICAgICBjb25zdCBiaWFzID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC4xOCArIHRoaXMud2F2ZSkgKiAwLjIyO1xuICAgICAgY29uc3QgdHlwZTogSW9uVHlwZSA9IE1hdGgucmFuZG9tKCkgPCAwLjUgKyBiaWFzID8gJ2FjaWQnIDogJ2Jhc2UnO1xuICAgICAgY29uc3QgaGFyc2hDaGFuY2UgPSBNYXRoLm1pbigwLjMyLCAwLjA4ICsgKHRoaXMud2F2ZSAtIDEpICogMC4wNSk7XG4gICAgICBjb25zdCBoYXJzaCA9IHRoaXMud2F2ZSA+PSAxICYmIE1hdGgucmFuZG9tKCkgPCBoYXJzaENoYW5jZTtcblxuICAgICAgdGhpcy5jcmVhdGVJb24odHlwZSwgaGFyc2gsIE1hdGguY29zKGFuZ2xlKSAqIHNwYXduRGlzdCwgTWF0aC5zaW4oYW5nbGUpICogc3Bhd25EaXN0KTtcbiAgICB9XG5cbiAgICBjb25zdCBiYXNlSW50ZXJ2YWwgPSBNYXRoLm1heCgwLjYyLCAxLjc1IC0gdGhpcy53YXZlICogMC4xNCk7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gYmFzZUludGVydmFsICogKDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUHJvamVjdGlsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnByb2plY3RpbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0aWxlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcblxuICAgICAgLy8gR2VudGxlIG1hZ25ldGljIGhvbWluZyB0b3dhcmQgY2xvc2VzdCBtYXRjaGluZyBpb24gd2l0aGluIDE1MHB4XG4gICAgICBjb25zdCBtYXRjaFR5cGU6IElvblR5cGUgPSBwLnR5cGUgPT09ICdoY28zJyA/ICdhY2lkJyA6ICdiYXNlJztcbiAgICAgIGxldCBuZWFyZXN0OiBJb25FbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICAgIGxldCBuZWFyZXN0RGlzdCA9IDE2NTtcbiAgICAgIGZvciAoY29uc3QgaW9uIG9mIHRoaXMuaW9ucykge1xuICAgICAgICBpZiAoaW9uLnR5cGUgIT09IG1hdGNoVHlwZSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGlvbi54IC0gcC54LCBpb24ueSAtIHAueSk7XG4gICAgICAgIGlmIChkIDwgbmVhcmVzdERpc3QpIHtcbiAgICAgICAgICBuZWFyZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgbmVhcmVzdCA9IGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKG5lYXJlc3QpIHtcbiAgICAgICAgY29uc3QgZGVzaXJlZEFuZ2xlID0gTWF0aC5hdGFuMihuZWFyZXN0LnkgLSBwLnksIG5lYXJlc3QueCAtIHAueCk7XG4gICAgICAgIGNvbnN0IGN1ckFuZ2xlID0gTWF0aC5hdGFuMihwLnZ5LCBwLnZ4KTtcbiAgICAgICAgY29uc3QgZGlmZiA9IFBoYXNlci5NYXRoLkFuZ2xlLldyYXAoZGVzaXJlZEFuZ2xlIC0gY3VyQW5nbGUpO1xuICAgICAgICBjb25zdCBuZXdBbmdsZSA9IGN1ckFuZ2xlICsgUGhhc2VyLk1hdGguQ2xhbXAoZGlmZiwgLTUuNSAqIGR0LCA1LjUgKiBkdCk7XG4gICAgICAgIHAudnggPSBNYXRoLmNvcyhuZXdBbmdsZSkgKiBCVUZGRVJfUFJPSkVDVElMRV9TUEVFRDtcbiAgICAgICAgcC52eSA9IE1hdGguc2luKG5ld0FuZ2xlKSAqIEJVRkZFUl9QUk9KRUNUSUxFX1NQRUVEO1xuICAgICAgfVxuXG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KS5zZXRSb3RhdGlvbih0aGlzLnNpbVRpbWUgKiA0KTtcblxuICAgICAgbGV0IGhpdCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaiA9IHRoaXMuaW9ucy5sZW5ndGggLSAxOyBqID49IDA7IGotLSkge1xuICAgICAgICBjb25zdCBpb24gPSB0aGlzLmlvbnNbal07XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGlvbi54IC0gcC54LCBpb24ueSAtIHAueSk7XG4gICAgICAgIGlmIChkIDw9IHAucmFkaXVzICsgaW9uLnJhZGl1cykge1xuICAgICAgICAgIGhpdCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgaXNNYXRjaCA9XG4gICAgICAgICAgICAocC50eXBlID09PSAnaGNvMycgJiYgaW9uLnR5cGUgPT09ICdhY2lkJykgfHxcbiAgICAgICAgICAgIChwLnR5cGUgPT09ICdoMmNvMycgJiYgaW9uLnR5cGUgPT09ICdiYXNlJyk7XG5cbiAgICAgICAgICBpZiAoaXNNYXRjaCkge1xuICAgICAgICAgICAgdGhpcy5oYW5kbGVOZXV0cmFsaXphdGlvbihpb24sIGosIHAudHlwZSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIFdyb25nIGJ1ZmZlciB0eXBlISBTaG93IGNsZWFyIGNoZW1pc3RyeSBtaXNtYXRjaCBmZWVkYmFja1xuICAgICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHAueCwgcC55LCAweGFhYWFhYSwgNSwgMjIpO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwLngsIHAueSAtIDEyLCAnTUlTTUFUQ0ghJywgQ09MT1JTLm11dGVkSGV4LCAnMTJweCcpO1xuICAgICAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ3VpX2NsaWNrJywgMC4zNSwgMC4yKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGhpdCB8fCBwLmxpZmUgPD0gMCB8fCBNYXRoLmh5cG90KHAueCwgcC55KSA+IEFSRU5BX1JBRElVUyArIDkwKSB7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wcm9qZWN0aWxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVOZXV0cmFsaXphdGlvbihpb246IElvbkVudGl0eSwgaW9uSW5kZXg6IG51bWJlciwgYnVmZmVyVHlwZTogQnVmZmVyVHlwZSk6IHZvaWQge1xuICAgIGlvbi5ocCAtPSAxO1xuXG4gICAgaWYgKGlvbi5ocCA+IDApIHtcbiAgICAgIC8vIEhhcnNoIHNwaWtlIGRhbWFnZWQgKG5lZWRzIDEgbW9yZSBidWZmZXIgbW9sZWN1bGUpXG4gICAgICBpb24ubGFiZWwuc2V0VGV4dChpb24udHlwZSA9PT0gJ2FjaWQnID8gJ0hcdTIwN0EgKDEpJyA6ICdPSFx1MjA3QiAoMSknKTtcbiAgICAgIGlvbi5zcHJpdGUuc2V0VGludCgweGZmZmZmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg3MCwgKCkgPT4ge1xuICAgICAgICBpZiAoaW9uLnNwcml0ZS5hY3RpdmUpIHtcbiAgICAgICAgICBpb24uc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChpb24ueCwgaW9uLnksIENPTE9SUy5nb2xkLCA4LCAzNCk7XG4gICAgICBhdWRpb01hbmFnZXIucGxheShpb24udHlwZSA9PT0gJ2FjaWQnID8gJ25ldXRyYWxpemVfYWNpZCcgOiAnbmV1dHJhbGl6ZV9iYXNlJywgMC42LCAwLjA4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBGdWxsIG5ldXRyYWxpemF0aW9uIVxuICAgIGNvbnN0IHdhc0hhcnNoID0gaW9uLmhhcnNoO1xuICAgIGNvbnN0IGl4ID0gaW9uLng7XG4gICAgY29uc3QgaXkgPSBpb24ueTtcblxuICAgIGlvbi5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGlvbi5sYWJlbC5kZXN0cm95KCk7XG4gICAgaW9uLnJpbmcuZGVzdHJveSgpO1xuICAgIHRoaXMuaW9ucy5zcGxpY2UoaW9uSW5kZXgsIDEpO1xuXG4gICAgLy8gQ29uanVnYXRlIGNvbnZlcnNpb246IEgrICsgSENPMy0gLT4gSDJDTzMsIE9ILSArIEgyQ08zIC0+IEhDTzMtICsgSDJPXG4gICAgY29uc3QgZ2FpbiA9IHdhc0hhcnNoID8gQlVGRkVSX0NPTlZFUlRfR0FJTiAqIDEuNDUgOiBCVUZGRVJfQ09OVkVSVF9HQUlOO1xuICAgIGlmIChidWZmZXJUeXBlID09PSAnaGNvMycpIHtcbiAgICAgIHRoaXMuaDJjbzMgPSBNYXRoLm1pbihNQVhfQlVGRkVSLCB0aGlzLmgyY28zICsgZ2Fpbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGNvMyA9IE1hdGgubWluKE1BWF9CVUZGRVIsIHRoaXMuaGNvMyArIGdhaW4pO1xuICAgIH1cblxuICAgIC8vIFJlc3RvcmUgY2hlbWljYWwgZW5lcmd5IGZvciBzaGllbGRzXG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbihNQVhfRU5FUkdZLCB0aGlzLmVuZXJneSArICh3YXNIYXJzaCA/IEVORVJHWV9QRVJfSEFSU0ggOiBFTkVSR1lfUEVSX05FVVRSQUxJWkUpKTtcblxuICAgIC8vIEdlbnRseSBzdGFiaWxpemUgcEggdG93YXJkIDcuNDBcbiAgICBpZiAodGhpcy5waCA8IFBIX1RBUkdFVCkge1xuICAgICAgdGhpcy5waCA9IE1hdGgubWluKFBIX1RBUkdFVCwgdGhpcy5waCArIFBIX1JFQ09WRVJZX09OX05FVVRSQUxJWkUpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waCA+IFBIX1RBUkdFVCkge1xuICAgICAgdGhpcy5waCA9IE1hdGgubWF4KFBIX1RBUkdFVCwgdGhpcy5waCAtIFBIX1JFQ09WRVJZX09OX05FVVRSQUxJWkUpO1xuICAgIH1cblxuICAgIC8vIENvbWJvICYgU2NvcmVcbiAgICB0aGlzLmNvbWJvICs9IDE7XG4gICAgdGhpcy5jb21ib1RpbWVyID0gMy40O1xuICAgIHRoaXMubmV1dHJhbGl6ZWQgKz0gMTtcbiAgICB0aGlzLndhdmVOZXV0cmFsaXplZCArPSAxO1xuICAgIGNvbnN0IHB0cyA9ICh3YXNIYXJzaCA/IDI1MCA6IDEwMCkgKiBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcih0aGlzLmNvbWJvIC8gNCkpO1xuICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgLy8gUmVhY3Rpb24gVkZYICYgQXVkaW9cbiAgICBjb25zdCBjb2xvciA9IGJ1ZmZlclR5cGUgPT09ICdoY28zJyA/IENPTE9SUy5jb3JhbEJyaWdodCA6IENPTE9SUy50ZWFsQnJpZ2h0O1xuICAgIGNvbnN0IGVxVGV4dCA9IGJ1ZmZlclR5cGUgPT09ICdoY28zJyA/ICdIXHUyMDdBICsgSENPXHUyMDgzXHUyMDdCIFx1MjE5MiBIXHUyMDgyQ09cdTIwODMnIDogJ09IXHUyMDdCICsgSFx1MjA4MkNPXHUyMDgzIFx1MjE5MiBIQ09cdTIwODNcdTIwN0InO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoaXgsIGl5LCBlcVRleHQsIGJ1ZmZlclR5cGUgPT09ICdoY28zJyA/IENPTE9SUy5nb2xkSGV4IDogQ09MT1JTLnRlYWxIZXgsIHdhc0hhcnNoID8gJzE1cHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLnNwYXduQnVyc3QoaXgsIGl5LCBjb2xvciwgd2FzSGFyc2ggPyAxOCA6IDEwLCB3YXNIYXJzaCA/IDc2IDogNDYpO1xuXG4gICAgaWYgKHdhc0hhcnNoKSB7XG4gICAgICAvLyBTcGxpdC1zZWNvbmQgaGl0LXN0b3AgZnJlZXplIGZyYW1lIG9uIGhhcnNoIHNwaWtlIGFic29ycHRpb24hXG4gICAgICB0aGlzLmhpdFN0b3BNcyA9IEhJVFNUT1BfSEFSU0hfTVM7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDA2KTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdoYXJzaF9hYnNvcmInLCAwLjg1LCAwLjAzKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjApO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpb01hbmFnZXIucGxheShidWZmZXJUeXBlID09PSAnaGNvMycgPyAnbmV1dHJhbGl6ZV9hY2lkJyA6ICduZXV0cmFsaXplX2Jhc2UnLCAwLjY1LCAwLjA4KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTApO1xuICAgIH1cblxuICAgIC8vIFdhdmUgcHJvZ3Jlc3Npb25cbiAgICBpZiAodGhpcy53YXZlTmV1dHJhbGl6ZWQgPj0gdGhpcy53YXZlVGFyZ2V0KSB7XG4gICAgICB0aGlzLndhdmUgKz0gMTtcbiAgICAgIHRoaXMud2F2ZU5ldXRyYWxpemVkID0gMDtcbiAgICAgIHRoaXMud2F2ZVRhcmdldCA9IDEwICsgKHRoaXMud2F2ZSAtIDEpICogNDtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihgV0FWRSAke3RoaXMud2F2ZX0gXHUyMDE0IE1FVEFCT0xJQyBTUElLRSFgLCBDT0xPUlMuZ29sZEhleCwgMi4yKTtcbiAgICAgIGlmICh0aGlzLndhdmUgPiB0aGlzLmJlc3RXYXZlKSB0aGlzLmJlc3RXYXZlID0gdGhpcy53YXZlO1xuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgc2F2ZVJlY29yZHMoeyBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLCBiZXN0V2F2ZTogdGhpcy5iZXN0V2F2ZSwgbXV0ZWQ6IGF1ZGlvTWFuYWdlci5pc011dGVkKCkgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVJb25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5pb25zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBpb24gPSB0aGlzLmlvbnNbaV07XG5cbiAgICAgIC8vIERyaWZ0IHRvd2FyZCB0aGUgcHJvdGVjdGVkIGNlbnRyYWwgdmVzc2VsIGNvcmUgd2l0aCBvcmdhbmljIHBsYXNtYSB3b2JibGVcbiAgICAgIGNvbnN0IHRvQ29yZUFuZ2xlID0gTWF0aC5hdGFuMigtaW9uLnksIC1pb24ueCk7XG4gICAgICBjb25zdCBwZXJwQW5nbGUgPSB0b0NvcmVBbmdsZSArIE1hdGguUEkgLyAyO1xuICAgICAgY29uc3Qgd29iYmxlID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi42ICsgaW9uLndvYmJsZVBoYXNlKSAqIDI2O1xuXG4gICAgICBsZXQgdnggPSBNYXRoLmNvcyh0b0NvcmVBbmdsZSkgKiBpb24uYmFzZVNwZWVkICsgTWF0aC5jb3MocGVycEFuZ2xlKSAqIHdvYmJsZTtcbiAgICAgIGxldCB2eSA9IE1hdGguc2luKHRvQ29yZUFuZ2xlKSAqIGlvbi5iYXNlU3BlZWQgKyBNYXRoLnNpbihwZXJwQW5nbGUpICogd29iYmxlO1xuXG4gICAgICBpZiAodGhpcy5zdXJnZVN0YXRlID09PSAnYWN0aXZlJykge1xuICAgICAgICB2eCArPSBNYXRoLmNvcyh0aGlzLnN1cmdlQW5nbGUpICogU1VSR0VfRk9SQ0VfSU9OO1xuICAgICAgICB2eSArPSBNYXRoLnNpbih0aGlzLnN1cmdlQW5nbGUpICogU1VSR0VfRk9SQ0VfSU9OO1xuICAgICAgfVxuXG4gICAgICBpb24udnggPSB2eDtcbiAgICAgIGlvbi52eSA9IHZ5O1xuICAgICAgaW9uLnggKz0gdnggKiBkdDtcbiAgICAgIGlvbi55ICs9IHZ5ICogZHQ7XG5cbiAgICAgIC8vIEtlZXAgc3VyZ2UtcHVzaGVkIGlvbnMgZnJvbSBlc2NhcGluZyBpbmZpbml0ZWx5XG4gICAgICBjb25zdCBkaXN0Q2VudGVyID0gTWF0aC5oeXBvdChpb24ueCwgaW9uLnkpO1xuICAgICAgaWYgKGRpc3RDZW50ZXIgPiBBUkVOQV9SQURJVVMgKyA3MCkge1xuICAgICAgICBpb24ueCA9IChpb24ueCAvIGRpc3RDZW50ZXIpICogKEFSRU5BX1JBRElVUyArIDY4KTtcbiAgICAgICAgaW9uLnkgPSAoaW9uLnkgLyBkaXN0Q2VudGVyKSAqIChBUkVOQV9SQURJVVMgKyA2OCk7XG4gICAgICB9XG5cbiAgICAgIGlvbi5zcHJpdGUuc2V0UG9zaXRpb24oaW9uLngsIGlvbi55KS5zZXRSb3RhdGlvbih0aGlzLnNpbVRpbWUgKiAoaW9uLnR5cGUgPT09ICdiYXNlJyA/IDEuOCA6IC0xLjEpKTtcbiAgICAgIGNvbnN0IHB1bHNlU2NhbGUgPSBpb24uaGFyc2ggPyAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNyArIGlvbi53b2JibGVQaGFzZSkgKiAwLjA4IDogMTtcbiAgICAgIGlvbi5yaW5nLnNldFBvc2l0aW9uKGlvbi54LCBpb24ueSkuc2V0U2NhbGUocHVsc2VTY2FsZSk7XG4gICAgICBpb24ubGFiZWwuc2V0UG9zaXRpb24oaW9uLngsIGlvbi55IC0gaW9uLnJhZGl1cyAtIDExKTtcblxuICAgICAgLy8gQ2hlY2sgcGxheWVyIGJpby1zaGllbGQgaW50ZXJjZXB0IChjb25zdW1lcyBTaGllbGQgRW5lcmd5IHRvIGJsb2NrIG5vbi1oYXJzaCBpb25zISlcbiAgICAgIGNvbnN0IGRpc3RQbGF5ZXIgPSBNYXRoLmh5cG90KGlvbi54IC0gdGhpcy5wbGF5ZXJYLCBpb24ueSAtIHRoaXMucGxheWVyWSk7XG4gICAgICBpZiAoZGlzdFBsYXllciA8PSBpb24ucmFkaXVzICsgUExBWUVSX1JBRElVUyArIDQpIHtcbiAgICAgICAgaWYgKCFpb24uaGFyc2ggJiYgdGhpcy5lbmVyZ3kgPj0gRU5FUkdZX1NISUVMRF9BQlNPUkJfQ09TVCkge1xuICAgICAgICAgIHRoaXMuZW5lcmd5IC09IEVORVJHWV9TSElFTERfQUJTT1JCX0NPU1Q7XG4gICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KGlvbi54LCBpb24ueSwgQ09MT1JTLmdvbGQsIDEwLCA0Mik7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChpb24ueCwgaW9uLnksICdTSElFTEQgQkxPQ0snLCBDT0xPUlMuZ29sZEhleCwgJzEzcHgnKTtcbiAgICAgICAgICBhdWRpb01hbmFnZXIucGxheSgnZGVwbG95JywgMC42LCAwLjEpO1xuICAgICAgICAgIGlvbi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIGlvbi5sYWJlbC5kZXN0cm95KCk7XG4gICAgICAgICAgaW9uLnJpbmcuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuaW9ucy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gS25vY2sgcGxheWVyIGJhY2sgc2xpZ2h0bHlcbiAgICAgICAgICBjb25zdCBwdXNoQSA9IE1hdGguYXRhbjIodGhpcy5wbGF5ZXJZIC0gaW9uLnksIHRoaXMucGxheWVyWCAtIGlvbi54KTtcbiAgICAgICAgICB0aGlzLnBsYXllclZ4ICs9IE1hdGguY29zKHB1c2hBKSAqIDE4MDtcbiAgICAgICAgICB0aGlzLnBsYXllclZ5ICs9IE1hdGguc2luKHB1c2hBKSAqIDE4MDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBWZXNzZWwgQ29yZSBpbXBhY3QgLT4gVW5idWZmZXJlZCBwSCBzaG9jayFcbiAgICAgIGlmIChkaXN0Q2VudGVyIDw9IENPUkVfUkFESVVTICsgaW9uLnJhZGl1cyAtIDQpIHtcbiAgICAgICAgY29uc3Qgc2hpZnQgPSBpb24uaGFyc2ggPyBQSF9JTVBBQ1RfSEFSU0ggOiBQSF9JTVBBQ1RfTk9STUFMO1xuICAgICAgICBpZiAoaW9uLnR5cGUgPT09ICdhY2lkJykge1xuICAgICAgICAgIHRoaXMucGggLT0gc2hpZnQ7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyVmlnbmV0dGUoQ09MT1JTLmNvcmFsLCAwLjUyKTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QoaW9uLngsIGlvbi55LCBDT0xPUlMuY29yYWwsIDE2LCA3MCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCgwLCAtQ09SRV9SQURJVVMgLSAxNCwgYC0ke3NoaWZ0LnRvRml4ZWQoMyl9IHBIIChIXHUyMDdBKWAsIENPTE9SUy5jb3JhbEhleCwgJzE1cHgnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBoICs9IHNoaWZ0O1xuICAgICAgICAgIHRoaXMudHJpZ2dlclZpZ25ldHRlKENPTE9SUy50ZWFsLCAwLjUyKTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QoaW9uLngsIGlvbi55LCBDT0xPUlMudGVhbCwgMTYsIDcwKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KDAsIC1DT1JFX1JBRElVUyAtIDE0LCBgKyR7c2hpZnQudG9GaXhlZCgzKX0gcEggKE9IXHUyMDdCKWAsIENPTE9SUy50ZWFsSGV4LCAnMTVweCcpO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgaW9uLmhhcnNoID8gMC4wMTQgOiAwLjAwOSk7XG4gICAgICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdwaF9zaG9jaycsIDAuNzUsIDAuMDUpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDM1KTtcblxuICAgICAgICBpb24uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgaW9uLmxhYmVsLmRlc3Ryb3koKTtcbiAgICAgICAgaW9uLnJpbmcuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmlvbnMuc3BsaWNlKGksIDEpO1xuXG4gICAgICAgIGlmICh0aGlzLnBoIDwgUEhfTUlOKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ2FjaWRvc2lzJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGggPiBQSF9NQVgpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignYWxrYWxvc2lzJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3JsZFZpc3VhbHMoX2R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBBcmVuYSBtZW1icmFuZSByaW5nc1xuICAgIHRoaXMuYXJlbmFHZnguY2xlYXIoKTtcbiAgICBjb25zdCBwdWxzZSA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuMikgKiAzO1xuICAgIHRoaXMuYXJlbmFHZngubGluZVN0eWxlKDEyLCBDT0xPUlMuY29yYWwsIDAuMSk7XG4gICAgdGhpcy5hcmVuYUdmeC5zdHJva2VDaXJjbGUoMCwgMCwgQVJFTkFfUkFESVVTICsgOCArIHB1bHNlKTtcbiAgICB0aGlzLmFyZW5hR2Z4LmxpbmVTdHlsZSgzLCBDT0xPUlMuZ29sZCwgMC40Mik7XG4gICAgdGhpcy5hcmVuYUdmeC5zdHJva2VDaXJjbGUoMCwgMCwgQVJFTkFfUkFESVVTKTtcbiAgICB0aGlzLmFyZW5hR2Z4LmxpbmVTdHlsZSgxLjUsIENPTE9SUy50ZWFsLCAwLjE2KTtcbiAgICB0aGlzLmFyZW5hR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCBBUkVOQV9SQURJVVMgKiAwLjYyKTtcblxuICAgIC8vIDIuIEJsb29kIFByZXNzdXJlIFN1cmdlIGRpcmVjdGlvbmFsIGN1cnJlbnQgY3Vlc1xuICAgIHRoaXMuc3VyZ2VHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zdXJnZVN0YXRlID09PSAndGVsZWdyYXBoJyB8fCB0aGlzLnN1cmdlU3RhdGUgPT09ICdhY3RpdmUnKSB7XG4gICAgICBjb25zdCBpc0FjdCA9IHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2FjdGl2ZSc7XG4gICAgICBjb25zdCBjb2xvciA9IGlzQWN0ID8gQ09MT1JTLmdvbGRCcmlnaHQgOiBDT0xPUlMuY29yYWxCcmlnaHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IGlzQWN0ID8gMC40MiA6IDAuMjUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMCkgKiAwLjE0O1xuICAgICAgY29uc3QgY29zID0gTWF0aC5jb3ModGhpcy5zdXJnZUFuZ2xlKTtcbiAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKHRoaXMuc3VyZ2VBbmdsZSk7XG4gICAgICBjb25zdCBweCA9IC1zaW47XG4gICAgICBjb25zdCBweSA9IGNvcztcbiAgICAgIGNvbnN0IHNwZWVkID0gaXNBY3QgPyAzNjAgOiAxMjA7XG4gICAgICBjb25zdCB0cmF2ZWwgPSAodGhpcy5zaW1UaW1lICogc3BlZWQpICUgMjIwO1xuXG4gICAgICB0aGlzLnN1cmdlR2Z4LmxpbmVTdHlsZShpc0FjdCA/IDMuNSA6IDIuNSwgY29sb3IsIGFscGhhKTtcbiAgICAgIGZvciAobGV0IGxhbmUgPSAtMzsgbGFuZSA8PSAzOyBsYW5lKyspIHtcbiAgICAgICAgY29uc3Qgb2Zmc2V0ID0gbGFuZSAqIDExMDtcbiAgICAgICAgZm9yIChsZXQgc3RlcCA9IC0yOyBzdGVwIDw9IDI7IHN0ZXArKykge1xuICAgICAgICAgIGNvbnN0IGFsb25nID0gc3RlcCAqIDIyMCArIHRyYXZlbCAtIDExMDtcbiAgICAgICAgICBjb25zdCBjeCA9IGNvcyAqIGFsb25nICsgcHggKiBvZmZzZXQ7XG4gICAgICAgICAgY29uc3QgY3kgPSBzaW4gKiBhbG9uZyArIHB5ICogb2Zmc2V0O1xuICAgICAgICAgIGlmIChNYXRoLmh5cG90KGN4LCBjeSkgPiBBUkVOQV9SQURJVVMgLSAzMCkgY29udGludWU7XG4gICAgICAgICAgLy8gRHJhdyBjaGV2cm9uIHBvaW50aW5nIGFsb25nIHN1cmdlQW5nbGVcbiAgICAgICAgICBjb25zdCB0aXBYID0gY3ggKyBjb3MgKiAxODtcbiAgICAgICAgICBjb25zdCB0aXBZID0gY3kgKyBzaW4gKiAxODtcbiAgICAgICAgICBjb25zdCBsWCA9IGN4IC0gY29zICogMTAgKyBweCAqIDE0O1xuICAgICAgICAgIGNvbnN0IGxZID0gY3kgLSBzaW4gKiAxMCArIHB5ICogMTQ7XG4gICAgICAgICAgY29uc3QgclggPSBjeCAtIGNvcyAqIDEwIC0gcHggKiAxNDtcbiAgICAgICAgICBjb25zdCByWSA9IGN5IC0gc2luICogMTAgLSBweSAqIDE0O1xuICAgICAgICAgIHRoaXMuc3VyZ2VHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy5zdXJnZUdmeC5tb3ZlVG8obFgsIGxZKTtcbiAgICAgICAgICB0aGlzLnN1cmdlR2Z4LmxpbmVUbyh0aXBYLCB0aXBZKTtcbiAgICAgICAgICB0aGlzLnN1cmdlR2Z4LmxpbmVUbyhyWCwgclkpO1xuICAgICAgICAgIHRoaXMuc3VyZ2VHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQ2VudHJhbCBWZXNzZWwgQ29yZSBob21lb3N0YXNpcyBhdXJhXG4gICAgdGhpcy5jb3JlQXVyYUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHBoUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5waCAtIFBIX01JTikgLyAoUEhfTUFYIC0gUEhfTUlOKSwgMCwgMSk7XG4gICAgY29uc3QgY29yZUNvbG9yID1cbiAgICAgIHBoUmF0aW8gPCAwLjMgPyBDT0xPUlMuY29yYWwgOiBwaFJhdGlvID4gMC43ID8gQ09MT1JTLnRlYWwgOiBDT0xPUlMuZ29sZDtcbiAgICBjb25zdCBjb3JlUHVsc2UgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjQpICogNDtcbiAgICB0aGlzLmNvcmVBdXJhR2Z4LmZpbGxTdHlsZShjb3JlQ29sb3IsIDAuMTIpO1xuICAgIHRoaXMuY29yZUF1cmFHZnguZmlsbENpcmNsZSgwLCAwLCBDT1JFX1JBRElVUyArIDE4ICsgY29yZVB1bHNlKTtcbiAgICB0aGlzLmNvcmVBdXJhR2Z4LmxpbmVTdHlsZSgyLjUsIGNvcmVDb2xvciwgMC42NSk7XG4gICAgdGhpcy5jb3JlQXVyYUdmeC5zdHJva2VDaXJjbGUoMCwgMCwgQ09SRV9SQURJVVMgKyA2ICsgY29yZVB1bHNlICogMC41KTtcbiAgICB0aGlzLmNvcmVTcHJpdGUuc2V0Um90YXRpb24odGhpcy5zaW1UaW1lICogMC4xNCk7XG5cbiAgICAvLyA0LiBQbGF5ZXIgQ2hlbWljYWwgRW5lcmd5IFNoaWVsZCBSaW5nICYgQWltIEd1aWRlXG4gICAgdGhpcy5wbGF5ZXJTaGllbGRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmFpbUdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBzaGllbGRGcmFjID0gdGhpcy5lbmVyZ3kgLyBNQVhfRU5FUkdZO1xuICAgICAgY29uc3QgY2FuQmxvY2sgPSB0aGlzLmVuZXJneSA+PSBFTkVSR1lfU0hJRUxEX0FCU09SQl9DT1NUO1xuICAgICAgdGhpcy5wbGF5ZXJTaGllbGRHZngubGluZVN0eWxlKDIuNSwgY2FuQmxvY2sgPyBDT0xPUlMuZ29sZCA6IENPTE9SUy5wYW5lbFN0cm9rZSwgY2FuQmxvY2sgPyAwLjU1IDogMC4yNSk7XG4gICAgICB0aGlzLnBsYXllclNoaWVsZEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMucGxheWVyU2hpZWxkR2Z4LmFyYyhcbiAgICAgICAgdGhpcy5wbGF5ZXJYLFxuICAgICAgICB0aGlzLnBsYXllclksXG4gICAgICAgIFBMQVlFUl9SQURJVVMgKyAxMCxcbiAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHNoaWVsZEZyYWNcbiAgICAgICk7XG4gICAgICB0aGlzLnBsYXllclNoaWVsZEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBkaXJlY3Rpb25hbCBhaW0gY2hldnJvblxuICAgICAgY29uc3QgYXggPSB0aGlzLnBsYXllclggKyBNYXRoLmNvcyh0aGlzLnBsYXllckFuZ2xlKSAqIDQ0O1xuICAgICAgY29uc3QgYXkgPSB0aGlzLnBsYXllclkgKyBNYXRoLnNpbih0aGlzLnBsYXllckFuZ2xlKSAqIDQ0O1xuICAgICAgdGhpcy5haW1HZnguZmlsbFN0eWxlKENPTE9SUy5nb2xkQnJpZ2h0LCAwLjcpO1xuICAgICAgdGhpcy5haW1HZnguZmlsbENpcmNsZShheCwgYXksIDMuNSk7XG4gICAgfVxuXG4gICAgLy8gNS4gU2NyZWVuLXNwYWNlIHBIIHNob2NrIHZpZ25ldHRlXG4gICAgdGhpcy52aWduZXR0ZUdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnZpZ25ldHRlQWxwaGEgPiAwLjAxKSB7XG4gICAgICB0aGlzLnZpZ25ldHRlR2Z4LmxpbmVTdHlsZSgyNiwgdGhpcy52aWduZXR0ZUNvbG9yLCB0aGlzLnZpZ25ldHRlQWxwaGEgKiAwLjc1KTtcbiAgICAgIHRoaXMudmlnbmV0dGVHZnguc3Ryb2tlUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICAgIHRoaXMudmlnbmV0dGVHZnguZmlsbFN0eWxlKHRoaXMudmlnbmV0dGVDb2xvciwgdGhpcy52aWduZXR0ZUFscGhhICogMC4xNCk7XG4gICAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySFVEKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA1MDA7XG4gICAgY29uc3Qgc2FmZVRvcCA9IGNvbXBhY3QgPyAxMCA6IDE2O1xuXG4gICAgLy8gMS4gVG9wLWxlZnQgdGV4dHNcbiAgICB0aGlzLndhdmVUZXh0LnNldFRleHQoYFdBVkUgJHt0aGlzLndhdmV9ICAoJHt0aGlzLndhdmVOZXV0cmFsaXplZH0vJHt0aGlzLndhdmVUYXJnZXR9KWApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmNvbWJvVGV4dC5zZXRUZXh0KHRoaXMuY29tYm8gPj0gMiA/IGAke3RoaXMuY29tYm99XHUwMEQ3IENPTUJPYCA6ICcnKTtcblxuICAgIC8vIDIuIFRvcC1jZW50ZXIgcEggRXF1aWxpYnJpdW0gTWV0ZXJcbiAgICBjb25zdCBtZXRlclcgPSBjb21wYWN0ID8gMjIwIDogMjgwO1xuICAgIGNvbnN0IG1ldGVyWCA9IHcgLyAyIC0gbWV0ZXJXIC8gMjtcbiAgICBjb25zdCBtZXRlclkgPSBzYWZlVG9wO1xuICAgIGNvbnN0IG1ldGVySCA9IGNvbXBhY3QgPyA1NCA6IDYyO1xuXG4gICAgdGhpcy5waE1ldGVyR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5waE1ldGVyR2Z4LmZpbGxTdHlsZShDT0xPUlMuYmdQYW5lbCwgMC44NCk7XG4gICAgdGhpcy5waE1ldGVyR2Z4LmZpbGxSb3VuZGVkUmVjdChtZXRlclggLSAxNiwgbWV0ZXJZLCBtZXRlclcgKyAzMiwgbWV0ZXJILCAxNik7XG4gICAgdGhpcy5waE1ldGVyR2Z4LmxpbmVTdHlsZSgxLjUsIENPTE9SUy5wYW5lbFN0cm9rZSwgMC45KTtcbiAgICB0aGlzLnBoTWV0ZXJHZnguc3Ryb2tlUm91bmRlZFJlY3QobWV0ZXJYIC0gMTYsIG1ldGVyWSwgbWV0ZXJXICsgMzIsIG1ldGVySCwgMTYpO1xuXG4gICAgLy8gVHJhY2sgYmFyIChjb3JhbCBsZWZ0IC0+IGdvbGQvc2FmZSBjZW50ZXIgLT4gdGVhbCByaWdodClcbiAgICBjb25zdCB0cmFja1kgPSBtZXRlclkgKyAoY29tcGFjdCA/IDI2IDogMzApO1xuICAgIGNvbnN0IHRyYWNrSCA9IDg7XG4gICAgdGhpcy5waE1ldGVyR2Z4LmZpbGxTdHlsZShDT0xPUlMuY29yYWwsIDAuODUpO1xuICAgIHRoaXMucGhNZXRlckdmeC5maWxsUm91bmRlZFJlY3QobWV0ZXJYLCB0cmFja1ksIG1ldGVyVyAqIDAuMjUsIHRyYWNrSCwgeyB0bDogNCwgYmw6IDQsIHRyOiAwLCBicjogMCB9KTtcbiAgICB0aGlzLnBoTWV0ZXJHZnguZmlsbFN0eWxlKENPTE9SUy5nb2xkLCAwLjkpO1xuICAgIHRoaXMucGhNZXRlckdmeC5maWxsUmVjdChtZXRlclggKyBtZXRlclcgKiAwLjI1LCB0cmFja1ksIG1ldGVyVyAqIDAuNSwgdHJhY2tIKTtcbiAgICB0aGlzLnBoTWV0ZXJHZnguZmlsbFN0eWxlKENPTE9SUy50ZWFsLCAwLjg1KTtcbiAgICB0aGlzLnBoTWV0ZXJHZnguZmlsbFJvdW5kZWRSZWN0KG1ldGVyWCArIG1ldGVyVyAqIDAuNzUsIHRyYWNrWSwgbWV0ZXJXICogMC4yNSwgdHJhY2tILCB7IHRsOiAwLCBibDogMCwgdHI6IDQsIGJyOiA0IH0pO1xuXG4gICAgLy8gTmVlZGxlIHBvc2l0aW9uXG4gICAgY29uc3QgcGhGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAoKHRoaXMucGggLSBQSF9NSU4pIC8gKFBIX01BWCAtIFBIX01JTiksIDAsIDEpO1xuICAgIGNvbnN0IG5lZWRsZVggPSBtZXRlclggKyBwaEZyYWMgKiBtZXRlclc7XG4gICAgdGhpcy5waE1ldGVyR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgdGhpcy5waE1ldGVyR2Z4LmZpbGxDaXJjbGUobmVlZGxlWCwgdHJhY2tZICsgdHJhY2tIIC8gMiwgNik7XG4gICAgdGhpcy5waE1ldGVyR2Z4LmxpbmVTdHlsZSgyLCAweDE2MDkxMiwgMSk7XG4gICAgdGhpcy5waE1ldGVyR2Z4LnN0cm9rZUNpcmNsZShuZWVkbGVYLCB0cmFja1kgKyB0cmFja0ggLyAyLCA2KTtcblxuICAgIHRoaXMucGhWYWx1ZVRleHQuc2V0VGV4dChgcEggJHt0aGlzLnBoLnRvRml4ZWQoMil9YCk7XG4gICAgaWYgKHRoaXMucGggPD0gUEhfTUlOICsgMC4wMTUpIHtcbiAgICAgIHRoaXMucGhTdGF0dXNUZXh0LnNldFRleHQoJ0FDSURPU0lTIFJJU0sgKDwgNy4zNSknKS5zZXRDb2xvcihDT0xPUlMuY29yYWxIZXgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waCA+PSBQSF9NQVggLSAwLjAxNSkge1xuICAgICAgdGhpcy5waFN0YXR1c1RleHQuc2V0VGV4dCgnQUxLQUxPU0lTIFJJU0sgKD4gNy40NSknKS5zZXRDb2xvcihDT0xPUlMudGVhbEhleCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGhTdGF0dXNUZXh0LnNldFRleHQoJzcuMzUgIFx1MjAyMiAgSE9NRU9TVEFTSVMgIFx1MjAyMiAgNy40NScpLnNldENvbG9yKENPTE9SUy5zYWZlSGV4KTtcbiAgICB9XG5cbiAgICAvLyAzLiBFdmVudCBCYW5uZXIgcGlsbCBiYWNraW5nXG4gICAgdGhpcy5iYW5uZXJCZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLmJhbm5lclRleHQudmlzaWJsZSAmJiB0aGlzLmJhbm5lclRleHQudGV4dC5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBidyA9IHRoaXMuYmFubmVyVGV4dC53aWR0aCArIDI4O1xuICAgICAgY29uc3QgYmggPSAyODtcbiAgICAgIHRoaXMuYmFubmVyQmcuZmlsbFN0eWxlKENPTE9SUy5iZ1BhbmVsLCAwLjg1KTtcbiAgICAgIHRoaXMuYmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KHRoaXMuYmFubmVyVGV4dC54IC0gYncgLyAyLCB0aGlzLmJhbm5lclRleHQueSAtIGJoIC8gMiwgYncsIGJoLCAxMik7XG4gICAgICB0aGlzLmJhbm5lckJnLmxpbmVTdHlsZSgxLjUsIENPTE9SUy5nb2xkLCAwLjYpO1xuICAgICAgdGhpcy5iYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLmJhbm5lclRleHQueCAtIGJ3IC8gMiwgdGhpcy5iYW5uZXJUZXh0LnkgLSBiaCAvIDIsIGJ3LCBiaCwgMTIpO1xuICAgIH1cblxuICAgIC8vIDQuIEJvdHRvbSBCdWZmZXIgUmVzZXJ2ZSBCYXJzICsgU2hpZWxkIEVuZXJneVxuICAgIGNvbnN0IHBhbmVsVyA9IGNvbXBhY3QgPyBNYXRoLm1pbih3IC0gMjIwLCA0MjApIDogTWF0aC5taW4odyAtIDgwLCA2MjApO1xuICAgIGNvbnN0IHBhbmVsWCA9IHRoaXMuaXNUb3VjaERldmljZSAmJiBjb21wYWN0ID8gTWF0aC5tYXgoMTYsICh3IC0gMTkwIC0gcGFuZWxXKSAvIDIpIDogKHcgLSBwYW5lbFcpIC8gMjtcbiAgICBjb25zdCBwYW5lbEggPSBjb21wYWN0ID8gNTQgOiA3MDtcbiAgICBjb25zdCBwYW5lbFkgPSBoIC0gcGFuZWxIIC0gKGNvbXBhY3QgPyAxMCA6IDE2KTtcblxuICAgIGNvbnN0IGJhckdhcCA9IDg2O1xuICAgIGNvbnN0IGJhclcgPSAocGFuZWxXIC0gMzYgLSBiYXJHYXApIC8gMjtcbiAgICBjb25zdCBiYXJZID0gcGFuZWxZICsgMjg7XG4gICAgY29uc3QgYmFySCA9IDEyO1xuXG4gICAgdGhpcy5idWZmZXJQYW5lbEdmeC5jbGVhcigpO1xuICAgIHRoaXMuYnVmZmVyUGFuZWxHZnguZmlsbFN0eWxlKENPTE9SUy5iZ1BhbmVsLCAwLjg0KTtcbiAgICB0aGlzLmJ1ZmZlclBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdChwYW5lbFgsIHBhbmVsWSwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICB0aGlzLmJ1ZmZlclBhbmVsR2Z4LmxpbmVTdHlsZSgxLjUsIENPTE9SUy5wYW5lbFN0cm9rZSwgMC45KTtcbiAgICB0aGlzLmJ1ZmZlclBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHBhbmVsWCwgcGFuZWxZLCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuXG4gICAgLy8gSENPMy0gYmFyIChsZWZ0KVxuICAgIGNvbnN0IGhjbzNGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5oY28zIC8gTUFYX0JVRkZFUiwgMCwgMSk7XG4gICAgY29uc3QgaGNvM0xvdyA9IHRoaXMuaGNvMyA8IDE4ICYmIE1hdGguZmxvb3IodGhpcy5zaW1UaW1lICogOCkgJSAyID09PSAwO1xuICAgIHRoaXMuYnVmZmVyUGFuZWxHZnguZmlsbFN0eWxlKDB4MmQxNzI3LCAxKTtcbiAgICB0aGlzLmJ1ZmZlclBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdChwYW5lbFggKyAxOCwgYmFyWSwgYmFyVywgYmFySCwgNik7XG4gICAgaWYgKGhjbzNGcmFjID4gMCkge1xuICAgICAgdGhpcy5idWZmZXJQYW5lbEdmeC5maWxsU3R5bGUoaGNvM0xvdyA/IENPTE9SUy5jb3JhbCA6IENPTE9SUy5nb2xkLCAxKTtcbiAgICAgIHRoaXMuYnVmZmVyUGFuZWxHZnguZmlsbFJvdW5kZWRSZWN0KHBhbmVsWCArIDE4LCBiYXJZLCBNYXRoLm1heCg2LCBiYXJXICogaGNvM0ZyYWMpLCBiYXJILCA2KTtcbiAgICB9XG4gICAgdGhpcy5oY28zVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy5oY28zKX0lYCkuc2V0Q29sb3IodGhpcy5oY28zIDwgMTggPyBDT0xPUlMuZGFuZ2VySGV4IDogQ09MT1JTLmNyZWFtSGV4KTtcblxuICAgIC8vIENlbnRlciBTaGllbGQgRW5lcmd5IG1pbmktYmFyXG4gICAgY29uc3QgZW5YID0gcGFuZWxYICsgMTggKyBiYXJXICsgMTA7XG4gICAgY29uc3QgZW5XID0gYmFyR2FwIC0gMjA7XG4gICAgY29uc3QgZW5GcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5lbmVyZ3kgLyBNQVhfRU5FUkdZLCAwLCAxKTtcbiAgICB0aGlzLmJ1ZmZlclBhbmVsR2Z4LmZpbGxTdHlsZSgweDJkMTcyNywgMSk7XG4gICAgdGhpcy5idWZmZXJQYW5lbEdmeC5maWxsUm91bmRlZFJlY3QoZW5YLCBiYXJZICsgMiwgZW5XLCA4LCA0KTtcbiAgICBpZiAoZW5GcmFjID4gMCkge1xuICAgICAgdGhpcy5idWZmZXJQYW5lbEdmeC5maWxsU3R5bGUoQ09MT1JTLmdvbGRCcmlnaHQsIDAuOTUpO1xuICAgICAgdGhpcy5idWZmZXJQYW5lbEdmeC5maWxsUm91bmRlZFJlY3QoZW5YLCBiYXJZICsgMiwgTWF0aC5tYXgoNCwgZW5XICogZW5GcmFjKSwgOCwgNCk7XG4gICAgfVxuXG4gICAgLy8gSDJDTzMgYmFyIChyaWdodClcbiAgICBjb25zdCByaWdodEJhclggPSBwYW5lbFggKyAxOCArIGJhclcgKyBiYXJHYXA7XG4gICAgY29uc3QgaDJjbzNGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5oMmNvMyAvIE1BWF9CVUZGRVIsIDAsIDEpO1xuICAgIGNvbnN0IGgyY28zTG93ID0gdGhpcy5oMmNvMyA8IDE4ICYmIE1hdGguZmxvb3IodGhpcy5zaW1UaW1lICogOCkgJSAyID09PSAwO1xuICAgIHRoaXMuYnVmZmVyUGFuZWxHZnguZmlsbFN0eWxlKDB4MmQxNzI3LCAxKTtcbiAgICB0aGlzLmJ1ZmZlclBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdChyaWdodEJhclgsIGJhclksIGJhclcsIGJhckgsIDYpO1xuICAgIGlmIChoMmNvM0ZyYWMgPiAwKSB7XG4gICAgICB0aGlzLmJ1ZmZlclBhbmVsR2Z4LmZpbGxTdHlsZShoMmNvM0xvdyA/IENPTE9SUy5jb3JhbCA6IENPTE9SUy50ZWFsLCAxKTtcbiAgICAgIHRoaXMuYnVmZmVyUGFuZWxHZnguZmlsbFJvdW5kZWRSZWN0KHJpZ2h0QmFyWCwgYmFyWSwgTWF0aC5tYXgoNiwgYmFyVyAqIGgyY28zRnJhYyksIGJhckgsIDYpO1xuICAgIH1cbiAgICB0aGlzLmgyY28zVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy5oMmNvMyl9JWApLnNldENvbG9yKHRoaXMuaDJjbzMgPCAxOCA/IENPTE9SUy5kYW5nZXJIZXggOiBDT0xPUlMuY3JlYW1IZXgpO1xuXG4gICAgLy8gNS4gVmlydHVhbCBqb3lzdGljayB2aXN1YWwgd2hlbiBhY3RpdmUgb24gdG91Y2hcbiAgICB0aGlzLmpveUdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmpveVBvaW50ZXJJZCAhPT0gbnVsbCkge1xuICAgICAgdGhpcy5qb3lHZngubGluZVN0eWxlKDIuNSwgQ09MT1JTLmdvbGQsIDAuNSk7XG4gICAgICB0aGlzLmpveUdmeC5zdHJva2VDaXJjbGUodGhpcy5qb3lPcmlnaW5YLCB0aGlzLmpveU9yaWdpblksIDQ4KTtcbiAgICAgIHRoaXMuam95R2Z4LmZpbGxTdHlsZShDT0xPUlMuZ29sZCwgMC40NSk7XG4gICAgICB0aGlzLmpveUdmeC5maWxsQ2lyY2xlKFxuICAgICAgICB0aGlzLmpveU9yaWdpblggKyB0aGlzLmpveVZlY1ggKiA0MixcbiAgICAgICAgdGhpcy5qb3lPcmlnaW5ZICsgdGhpcy5qb3lWZWNZICogNDIsXG4gICAgICAgIDIwXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIHdhdmU6IHRoaXMud2F2ZSxcbiAgICAgIGJlc3RXYXZlOiB0aGlzLmJlc3RXYXZlLFxuICAgICAgbGl2ZXM6IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInID8gMCA6IDEsXG4gICAgICBwaDogTWF0aC5yb3VuZCh0aGlzLnBoICogMTAwMCkgLyAxMDAwLFxuICAgICAgaGNvMzogTWF0aC5yb3VuZCh0aGlzLmhjbzMgKiAxMCkgLyAxMCxcbiAgICAgIGgyY28zOiBNYXRoLnJvdW5kKHRoaXMuaDJjbzMgKiAxMCkgLyAxMCxcbiAgICAgIGVuZXJneTogTWF0aC5yb3VuZCh0aGlzLmVuZXJneSAqIDEwKSAvIDEwLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBuZXV0cmFsaXplZDogdGhpcy5uZXV0cmFsaXplZCxcbiAgICAgIHN1cmdlQWN0aXZlOiB0aGlzLnN1cmdlU3RhdGUgPT09ICdhY3RpdmUnLFxuICAgICAgZmFpbFJlYXNvbjogdGhpcy5mYWlsUmVhc29uLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJYICogMTApIC8gMTAsXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJZICogMTApIC8gMTAsXG4gICAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyVnggKiAxMCkgLyAxMCxcbiAgICAgICAgdnk6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJWeSAqIDEwKSAvIDEwLFxuICAgICAgICBhbmdsZTogTWF0aC5yb3VuZCh0aGlzLnBsYXllckFuZ2xlICogMTAwKSAvIDEwMCxcbiAgICAgICAgaGNvMzogTWF0aC5yb3VuZCh0aGlzLmhjbzMgKiAxMCkgLyAxMCxcbiAgICAgICAgaDJjbzM6IE1hdGgucm91bmQodGhpcy5oMmNvMyAqIDEwKSAvIDEwLFxuICAgICAgICBlbmVyZ3k6IE1hdGgucm91bmQodGhpcy5lbmVyZ3kgKiAxMCkgLyAxMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuZSA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUucmVzdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImV4cG9ydCBjb25zdCBQSF9NSU4gPSA3LjM1O1xuZXhwb3J0IGNvbnN0IFBIX01BWCA9IDcuNDU7XG5leHBvcnQgY29uc3QgUEhfVEFSR0VUID0gNy40O1xuXG4vLyBBcmVuYSBsb2dpY2FsIHJhZGl1cyAod29ybGQgY29vcmRpbmF0ZXMgY2VudGVyZWQgYXQgMCwwKVxuZXhwb3J0IGNvbnN0IEFSRU5BX1JBRElVUyA9IDUwMDtcbmV4cG9ydCBjb25zdCBDT1JFX1JBRElVUyA9IDU2O1xuZXhwb3J0IGNvbnN0IFBMQVlFUl9SQURJVVMgPSAyNDtcblxuLy8gQnVmZmVyIGNoZW1pc3RyeSBwYXJhbWV0ZXJzXG5leHBvcnQgY29uc3QgTUFYX0JVRkZFUiA9IDEwMDtcbmV4cG9ydCBjb25zdCBJTklUSUFMX0JVRkZFUiA9IDUyO1xuZXhwb3J0IGNvbnN0IEJVRkZFUl9ERVBMT1lfQ09TVCA9IDU7XG5leHBvcnQgY29uc3QgQlVGRkVSX0NPTlZFUlRfR0FJTiA9IDYuNTsgLy8gTmV1dHJhbGl6aW5nIEgrIHdpdGggSENPMy0gcHJvZHVjZXMgSDJDTzMsIGFuZCB2aWNlLXZlcnNhXG5leHBvcnQgY29uc3QgQlVGRkVSX1BBU1NJVkVfUkVHRU4gPSAxLjY7IC8vIFBlciBzZWNvbmQgd2hlbiBzaGllbGQgZW5lcmd5ID4gMFxuZXhwb3J0IGNvbnN0IEJVRkZFUl9FTkVSR1lfUkVHRU5fQ09TVCA9IDEuMjsgLy8gRW5lcmd5IGNvbnN1bWVkIHBlciBzZWNvbmQgdG8gc3ludGhlc2l6ZSBidWZmZXJcblxuZXhwb3J0IGNvbnN0IE1BWF9FTkVSR1kgPSAxMDA7XG5leHBvcnQgY29uc3QgSU5JVElBTF9FTkVSR1kgPSA3MDtcbmV4cG9ydCBjb25zdCBFTkVSR1lfUEVSX05FVVRSQUxJWkUgPSA5O1xuZXhwb3J0IGNvbnN0IEVORVJHWV9QRVJfSEFSU0ggPSAxODtcbmV4cG9ydCBjb25zdCBFTkVSR1lfU0hJRUxEX0FCU09SQl9DT1NUID0gMjQ7XG5cbi8vIHBIIHNoaWZ0cyBvbiB1bmJ1ZmZlcmVkIGNvcmUgaW1wYWN0XG5leHBvcnQgY29uc3QgUEhfSU1QQUNUX05PUk1BTCA9IDAuMDE2O1xuZXhwb3J0IGNvbnN0IFBIX0lNUEFDVF9IQVJTSCA9IDAuMDI4O1xuZXhwb3J0IGNvbnN0IFBIX1JFQ09WRVJZX09OX05FVVRSQUxJWkUgPSAwLjAwMjI7XG5cbi8vIENvbWJhdCAmIG1vdGlvblxuZXhwb3J0IGNvbnN0IFBMQVlFUl9BQ0NFTCA9IDExNTA7XG5leHBvcnQgY29uc3QgUExBWUVSX01BWF9TUEVFRCA9IDMyMDtcbmV4cG9ydCBjb25zdCBQTEFZRVJfRFJBRyA9IDAuODg7XG5leHBvcnQgY29uc3QgQlVGRkVSX1BST0pFQ1RJTEVfU1BFRUQgPSA1NjA7XG5leHBvcnQgY29uc3QgQlVGRkVSX0ZJUkVfQ09PTERPV05fTVMgPSAxNzU7XG5leHBvcnQgY29uc3QgSElUU1RPUF9IQVJTSF9NUyA9IDY1O1xuXG4vLyBCbG9vZCBwcmVzc3VyZSBzdXJnZSB0aW1pbmdzIChzZWNvbmRzKVxuZXhwb3J0IGNvbnN0IFNVUkdFX0lOVEVSVkFMX01JTiA9IDE1O1xuZXhwb3J0IGNvbnN0IFNVUkdFX0lOVEVSVkFMX01BWCA9IDIwO1xuZXhwb3J0IGNvbnN0IFNVUkdFX1RFTEVHUkFQSF9TRUMgPSAyLjQ7XG5leHBvcnQgY29uc3QgU1VSR0VfRFVSQVRJT05fU0VDID0gMy4yO1xuZXhwb3J0IGNvbnN0IFNVUkdFX0ZPUkNFX1BMQVlFUiA9IDIxMDtcbmV4cG9ydCBjb25zdCBTVVJHRV9GT1JDRV9JT04gPSAxMTU7XG5cbi8vIFBhbGV0dGUgKGx1bWlub3VzIGNvcmFsLCB0ZWFsLCBzb2Z0IGdvbGQsIGRlZXAgY3JpbXNvbi1wbHVtKVxuZXhwb3J0IGNvbnN0IENPTE9SUyA9IHtcbiAgYmdEZWVwOiAweDE2MDkxMixcbiAgYmdQYW5lbDogMHgxZDBlMWEsXG4gIHBhbmVsU3Ryb2tlOiAweDVjMzc1MixcbiAgY29yYWw6IDB4ZmY2YjZiLFxuICBjb3JhbEJyaWdodDogMHhmZjhhN2EsXG4gIGNvcmFsSGV4OiAnI2ZmNzM2OScsXG4gIHRlYWw6IDB4MzJlMGQ0LFxuICB0ZWFsQnJpZ2h0OiAweDdlZmNmMixcbiAgdGVhbEhleDogJyMzY2U2ZGEnLFxuICBnb2xkOiAweGY3Y2Y3NCxcbiAgZ29sZEJyaWdodDogMHhmZmViYjAsXG4gIGdvbGRIZXg6ICcjZjdjZjc0JyxcbiAgY3JlYW1IZXg6ICcjZmZmNGRmJyxcbiAgbXV0ZWRIZXg6ICcjYzhiM2MyJyxcbiAgZGFuZ2VySGV4OiAnI2ZmNTI2NicsXG4gIHNhZmVIZXg6ICcjN2VmNWI4Jyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBGT05UX0RJU1BMQVkgPSAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuZXhwb3J0IGNvbnN0IEZPTlRfQk9EWSA9ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZic7XG4iLCAiZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnZGVwbG95J1xuICB8ICduZXV0cmFsaXplX2FjaWQnXG4gIHwgJ25ldXRyYWxpemVfYmFzZSdcbiAgfCAnaGFyc2hfYWJzb3JiJ1xuICB8ICdwaF9zaG9jaydcbiAgfCAnc3VyZ2Vfd2hvb3NoJ1xuICB8ICdwaF9hbGFybSdcbiAgfCAnYnVmZmVyX2NyYXNoJ1xuICB8ICd1aV9jbGljayc7XG5cbmNvbnN0IFNGWF9GSUxFUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgZGVwbG95OiAnYXNzZXRzL2F1ZGlvL3NmeF9kZXBsb3kud2F2JyxcbiAgbmV1dHJhbGl6ZV9hY2lkOiAnYXNzZXRzL2F1ZGlvL3NmeF9uZXV0cmFsaXplX2FjaWQud2F2JyxcbiAgbmV1dHJhbGl6ZV9iYXNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9uZXV0cmFsaXplX2Jhc2Uud2F2JyxcbiAgaGFyc2hfYWJzb3JiOiAnYXNzZXRzL2F1ZGlvL3NmeF9oYXJzaF9hYnNvcmIud2F2JyxcbiAgcGhfc2hvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3BoX3Nob2NrLndhdicsXG4gIHN1cmdlX3dob29zaDogJ2Fzc2V0cy9hdWRpby9zZnhfc3VyZ2Vfd2hvb3NoLndhdicsXG4gIHBoX2FsYXJtOiAnYXNzZXRzL2F1ZGlvL3NmeF9waF9hbGFybS53YXYnLFxuICBidWZmZXJfY3Jhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X2J1ZmZlcl9jcmFzaC53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5tdXRlZCA9IG11dGVkO1xuICAgICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9wbGFzbWEubXAzJyk7XG4gICAgICB0aGlzLmJnbS5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IDAuMzQ7XG4gICAgICB0aGlzLmJnbS5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgfVxuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTZngoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIChPYmplY3Qua2V5cyhTRlhfRklMRVMpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGZldGNoKFNGWF9GSUxFU1trZXldKVxuICAgICAgICAudGhlbigocmVzKSA9PiAocmVzLm9rID8gcmVzLmFycmF5QnVmZmVyKCkgOiBQcm9taXNlLnJlamVjdCgpKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gY3R4LmRlY29kZUF1ZGlvRGF0YShidWYpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4ge1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBkZWNvZGVkKTtcbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1LCBwaXRjaEppdHRlciA9IDAuMDYpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGlmIChwaXRjaEppdHRlciA+IDApIHtcbiAgICAgICAgc3JjLnBsYXliYWNrUmF0ZS52YWx1ZSA9IDEgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIHBpdGNoSml0dGVyO1xuICAgICAgfVxuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdm9sdW1lKSk7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoMCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gcGxheWJhY2sgZXJyb3JzXG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpb01hbmFnZXIgPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlZFJlY29yZHMgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBTYXZlZFJlY29yZHMgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFdhdmU6IDEsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrPFQ+KGtleTogc3RyaW5nLCBmYWxsYmFjazogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgIT0gbnVsbCkgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICBpZiAobWVtRmFsbGJhY2suaGFzKGtleSkpIHJldHVybiBtZW1GYWxsYmFjay5nZXQoa2V5KSBhcyBUO1xuICB9XG4gIHJldHVybiBmYWxsYmFjaztcbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBtZW1GYWxsYmFjay5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgSlNPTi5zdHJpbmdpZnkodmFsdWUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZTsgbWVtb3J5IGZhbGxiYWNrIGFscmVhZHkgc2V0LlxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkcygpOiBQcm9taXNlPFNhdmVkUmVjb3Jkcz4ge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgY29uc3QgW2hzLCBidywgbXV0ZWRdID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgUHJvbWlzZS5hbGwoW1xuICAgICAgICAgIHN0b3JhZ2UuZ2V0PG51bWJlcj4oJ2hpZ2hfc2NvcmUnLCAwKSxcbiAgICAgICAgICBzdG9yYWdlLmdldDxudW1iZXI+KCdiZXN0X3dhdmUnLCAxKSxcbiAgICAgICAgICBzdG9yYWdlLmdldDxib29sZWFuPignbXV0ZWQnLCBmYWxzZSksXG4gICAgICAgIF0pLFxuICAgICAgICBuZXcgUHJvbWlzZTxbbnVtYmVyLCBudW1iZXIsIGJvb2xlYW5dPigocmVzb2x2ZSkgPT5cbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoWzAsIDEsIGZhbHNlXSksIDgwMClcbiAgICAgICAgKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoaHMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKGhzKSkgOiAwLFxuICAgICAgICBiZXN0V2F2ZTogTnVtYmVyLmlzRmluaXRlKGJ3KSA/IE1hdGgubWF4KDEsIE51bWJlcihidykpIDogMSxcbiAgICAgICAgbXV0ZWQ6IEJvb2xlYW4obXV0ZWQpLFxuICAgICAgfTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbCBmYWxsYmFja1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBoaWdoU2NvcmU6IE51bWJlcihyZWFkTG9jYWxGYWxsYmFjaygncGJzX2hpZ2hfc2NvcmUnLCBERUZBVUxUX1JFQ09SRFMuaGlnaFNjb3JlKSkgfHwgMCxcbiAgICBiZXN0V2F2ZTogTnVtYmVyKHJlYWRMb2NhbEZhbGxiYWNrKCdwYnNfYmVzdF93YXZlJywgREVGQVVMVF9SRUNPUkRTLmJlc3RXYXZlKSkgfHwgMSxcbiAgICBtdXRlZDogQm9vbGVhbihyZWFkTG9jYWxGYWxsYmFjaygncGJzX211dGVkJywgREVGQVVMVF9SRUNPUkRTLm11dGVkKSksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUmVjb3JkcyhyZWNvcmRzOiBTYXZlZFJlY29yZHMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW46IFNhdmVkUmVjb3JkcyA9IHtcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyZWNvcmRzLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJlY29yZHMuaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RXYXZlOiBOdW1iZXIuaXNGaW5pdGUocmVjb3Jkcy5iZXN0V2F2ZSkgPyBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHJlY29yZHMuYmVzdFdhdmUpKSA6IDEsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ocmVjb3Jkcy5tdXRlZCksXG4gIH07XG5cbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgICAgc3RvcmFnZS5zZXQoJ2hpZ2hfc2NvcmUnLCBjbGVhbi5oaWdoU2NvcmUpLFxuICAgICAgICBzdG9yYWdlLnNldCgnYmVzdF93YXZlJywgY2xlYW4uYmVzdFdhdmUpLFxuICAgICAgICBzdG9yYWdlLnNldCgnbXV0ZWQnLCBjbGVhbi5tdXRlZCksXG4gICAgICBdKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9yIGFuZCB1c2UgZmFsbGJhY2tcbiAgfVxuXG4gIHdyaXRlTG9jYWxGYWxsYmFjaygncGJzX2hpZ2hfc2NvcmUnLCBjbGVhbi5oaWdoU2NvcmUpO1xuICB3cml0ZUxvY2FsRmFsbGJhY2soJ3Bic19iZXN0X3dhdmUnLCBjbGVhbi5iZXN0V2F2ZSk7XG4gIHdyaXRlTG9jYWxGYWxsYmFjaygncGJzX211dGVkJywgY2xlYW4ubXV0ZWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRSZWNvcmRzOiAoKSA9PiBTYXZlZFJlY29yZHMpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHJlYyA9IGdldFJlY29yZHMoKTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBoaWdoX3Njb3JlOiBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJlYy5oaWdoU2NvcmUpKSxcbiAgICAgICAgICBiZXN0X3dhdmU6IE1hdGgubWF4KDEsIE1hdGguZmxvb3IocmVjLmJlc3RXYXZlKSksXG4gICAgICAgICAgbXV0ZWQ6IEJvb2xlYW4ocmVjLm11dGVkKSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICB7IGludGVydmFsTXM6IDEwMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjtBQUVaLE1BQU0sWUFBTixjQUF3QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUMxQyxjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVBLFVBQWdCO0FBQ2QsV0FBSyxLQUFLLE1BQU0saUJBQWlCLHNDQUFzQztBQUN2RSxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQ2pFLFdBQUssS0FBSyxZQUFZLHFCQUFxQiw0Q0FBNEM7QUFBQSxRQUNyRixZQUFZO0FBQUEsUUFDWixhQUFhO0FBQUEsTUFDZixDQUFDO0FBQ0QsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0sWUFBWSw2QkFBNkI7QUFDekQsV0FBSyxLQUFLLE1BQU0sWUFBWSw2QkFBNkI7QUFDekQsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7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RCxVQUFNLFNBQVMsV0FBVyxnQkFBZ0IsT0FBTyxlQUFlO0FBRWhFLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSO0FBQUEsTUFDQTtBQUFBLE1BQ0EsaUJBQWlCLElBQUksT0FBTyxPQUFPLFNBQVMsRUFBRSxFQUFFLFNBQVMsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUNoRSxPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLFNBQXNCO0FBQy9CLHlDQUErQixJQUFJO0FBQ25DLGdCQUFNLFNBQVMsS0FBSztBQUNwQixjQUFJLFFBQVE7QUFDVixtQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxnQkFBRSxlQUFlO0FBQUEsWUFDbkIsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsU0FBUztBQUFBLElBQzlCO0FBRUEsUUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUFBLEVBQ3hCO0FBR0EsTUFBSSxTQUFTLFNBQVMsU0FBUyxNQUFNLE9BQU87QUFDMUMsWUFBUSxLQUFLO0FBQUEsTUFDWCxTQUFTLE1BQU07QUFBQSxNQUNmLElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLElBQ25ELENBQUMsRUFBRSxLQUFLLFFBQVE7QUFBQSxFQUNsQixPQUFPO0FBQ0wsYUFBUztBQUFBLEVBQ1g7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
