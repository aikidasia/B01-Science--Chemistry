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

  // ../tmp/pf-build-phaser-shim-P9XDyU/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-P9XDyU/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    buzzer: "assets/audio/sfx_buzzer.wav",
    kaching: "assets/audio/sfx_kaching.wav",
    coin: "assets/audio/sfx_coin.wav",
    arm: "assets/audio/sfx_arm.wav",
    produce: "assets/audio/sfx_produce.wav",
    surge: "assets/audio/sfx_surge.wav",
    click: "assets/audio/sfx_click.wav",
    correct: "assets/audio/sfx_correct.wav",
    wrong: "assets/audio/sfx_wrong.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    muted = false;
    unlocked = false;
    loadingStarted = false;
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume().catch(() => void 0);
        }
        if (!this.muted && this.bgmEl && this.bgmEl.paused) {
          void this.bgmEl.play().catch(() => void 0);
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            void this.ctx.resume().catch(() => void 0);
          }
        }
      } catch {
        this.ctx = null;
      }
      if (!this.bgmEl) {
        this.bgmEl = new Audio("assets/audio/bgm_factory.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = 0.28;
      }
      if (!this.muted) {
        void this.bgmEl.play().catch(() => void 0);
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadAllSfx();
      }
    }
    async preloadAllSfx() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_PATHS);
      await Promise.all(
        entries.map(async ([key, url]) => {
          try {
            const resp = await fetch(url);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr.slice(0));
            this.buffers.set(key, decoded);
          } catch {
          }
        })
      );
    }
    play(key, volume = 0.7) {
      if (this.muted || !this.unlocked) return;
      if (this.ctx && this.buffers.has(key)) {
        try {
          if (this.ctx.state === "suspended") {
            void this.ctx.resume().catch(() => void 0);
          }
          const src = this.ctx.createBufferSource();
          const gain = this.ctx.createGain();
          src.buffer = this.buffers.get(key);
          gain.gain.value = volume;
          src.connect(gain);
          gain.connect(this.ctx.destination);
          src.start(0);
          return;
        } catch {
        }
      }
      try {
        const el = new Audio(SFX_PATHS[key]);
        el.volume = Math.min(1, Math.max(0, volume));
        void el.play().catch(() => void 0);
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmEl) {
        if (this.muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          void this.bgmEl.play().catch(() => void 0);
        }
      }
      return this.muted;
    }
  };

  // src/scenes/FactoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/shifts.ts
  var SHIFTS = [
    {
      shiftNumber: 1,
      title: "Classic Molecular Sandwich",
      subtitle: "Warm-up batch: spot which ingredient runs out first.",
      productKind: "sandwich",
      productName: "Sandwich",
      productPlural: "Sandwiches",
      productFormula: "Br\u2082ChTm",
      productCoeff: 1,
      unitPrice: 60,
      reactants: [
        {
          id: "bread",
          name: "Bread",
          formula: "Br",
          spriteKey: "ing_bread",
          color: "#f59e0b",
          coeff: 2,
          startStock: 8
        },
        {
          id: "cheese",
          name: "Cheese",
          formula: "Ch",
          spriteKey: "ing_cheese",
          color: "#eab308",
          coeff: 1,
          startStock: 6
        },
        {
          id: "tomato",
          name: "Tomato",
          formula: "Tm",
          spriteKey: "ing_tomato",
          color: "#ef4444",
          coeff: 1,
          startStock: 5
        }
      ]
    },
    {
      shiftNumber: 2,
      title: "Triple-Cheese Melt",
      subtitle: "Higher stoichiometric ratio on Cheese \u2014 check Stock \xF7 Coeff!",
      productKind: "sandwich",
      productName: "Sandwich",
      productPlural: "Sandwiches",
      productFormula: "Br\u2082Ch\u2083Tm",
      productCoeff: 1,
      unitPrice: 75,
      reactants: [
        {
          id: "bread",
          name: "Bread",
          formula: "Br",
          spriteKey: "ing_bread",
          color: "#f59e0b",
          coeff: 2,
          startStock: 12
        },
        {
          id: "cheese",
          name: "Cheese",
          formula: "Ch",
          spriteKey: "ing_cheese",
          color: "#eab308",
          coeff: 3,
          startStock: 12
        },
        {
          id: "tomato",
          name: "Tomato",
          formula: "Tm",
          spriteKey: "ing_tomato",
          color: "#ef4444",
          coeff: 1,
          startStock: 7
        }
      ]
    },
    {
      shiftNumber: 3,
      title: "Vita-Core Pharma Tablet",
      subtitle: "Watch the product coefficient: each batch presses 2 Tablets!",
      productKind: "tablet",
      productName: "Tablet",
      productPlural: "Tablets",
      productFormula: "Ac\u2082BdCt\u2083",
      productCoeff: 2,
      unitPrice: 45,
      reactants: [
        {
          id: "active",
          name: "Active-A",
          formula: "Ac",
          spriteKey: "ing_active",
          color: "#06b6d4",
          coeff: 2,
          startStock: 10
        },
        {
          id: "binder",
          name: "Binder-B",
          formula: "Bd",
          spriteKey: "ing_binder",
          color: "#f59e0b",
          coeff: 1,
          startStock: 7
        },
        {
          id: "coat",
          name: "Coat-C",
          formula: "Ct",
          spriteKey: "ing_coat",
          color: "#fb7185",
          coeff: 3,
          startStock: 12
        }
      ]
    },
    {
      shiftNumber: 4,
      title: "Clubhouse Synth-Wich",
      subtitle: "Multi-unit coefficients across every crate on the line.",
      productKind: "sandwich",
      productName: "Sandwich",
      productPlural: "Sandwiches",
      productFormula: "Br\u2083Ch\u2082Tm\u2082",
      productCoeff: 1,
      unitPrice: 90,
      reactants: [
        {
          id: "bread",
          name: "Bread",
          formula: "Br",
          spriteKey: "ing_bread",
          color: "#f59e0b",
          coeff: 3,
          startStock: 18
        },
        {
          id: "cheese",
          name: "Cheese",
          formula: "Ch",
          spriteKey: "ing_cheese",
          color: "#eab308",
          coeff: 2,
          startStock: 14
        },
        {
          id: "tomato",
          name: "Tomato",
          formula: "Tm",
          spriteKey: "ing_tomato",
          color: "#ef4444",
          coeff: 2,
          startStock: 10
        }
      ]
    },
    {
      shiftNumber: 5,
      title: "Rapid-Release Tri-Tab",
      subtitle: "Each reaction batch yields 3 Pharma Tablets. Calculate carefully!",
      productKind: "tablet",
      productName: "Tablet",
      productPlural: "Tablets",
      productFormula: "Ac\u2083Bd\u2082Ct\u2084",
      productCoeff: 3,
      unitPrice: 40,
      reactants: [
        {
          id: "active",
          name: "Active-A",
          formula: "Ac",
          spriteKey: "ing_active",
          color: "#06b6d4",
          coeff: 3,
          startStock: 15
        },
        {
          id: "binder",
          name: "Binder-B",
          formula: "Bd",
          spriteKey: "ing_binder",
          color: "#f59e0b",
          coeff: 2,
          startStock: 12
        },
        {
          id: "coat",
          name: "Coat-C",
          formula: "Ct",
          spriteKey: "ing_coat",
          color: "#fb7185",
          coeff: 4,
          startStock: 16
        }
      ]
    },
    {
      shiftNumber: 6,
      title: "Master Synthesis Run",
      subtitle: "Smallest crate is NOT always limiting \u2014 compare batch ratios!",
      productKind: "tablet",
      productName: "Tablet",
      productPlural: "Tablets",
      productFormula: "Ac\u2082Bd\u2083Ct\u2084",
      productCoeff: 2,
      unitPrice: 65,
      reactants: [
        {
          id: "active",
          name: "Active-A",
          formula: "Ac",
          spriteKey: "ing_active",
          color: "#06b6d4",
          coeff: 2,
          startStock: 10
        },
        {
          id: "binder",
          name: "Binder-B",
          formula: "Bd",
          spriteKey: "ing_binder",
          color: "#f59e0b",
          coeff: 3,
          startStock: 12
        },
        {
          id: "coat",
          name: "Coat-C",
          formula: "Ct",
          spriteKey: "ing_coat",
          color: "#fb7185",
          coeff: 4,
          startStock: 20
        }
      ]
    }
  ];
  function computeStoichiometry(shift) {
    const batchesByReactant = {};
    let minBatches = Infinity;
    let limitingId = shift.reactants[0].id;
    for (const r of shift.reactants) {
      const batches = Math.floor(r.startStock / r.coeff);
      batchesByReactant[r.id] = batches;
      if (batches < minBatches) {
        minBatches = batches;
        limitingId = r.id;
      }
    }
    const excessByReactant = {};
    let totalExcessUnits = 0;
    for (const r of shift.reactants) {
      const excess = r.startStock - minBatches * r.coeff;
      excessByReactant[r.id] = excess;
      totalExcessUnits += excess;
    }
    return {
      batchesByReactant,
      maxBatches: minBatches,
      limitingId,
      theoreticalYield: minBatches * shift.productCoeff,
      excessByReactant,
      totalExcessUnits
    };
  }

  // src/scenes/FactoryScene.ts
  var LANE_LAYOUT = [
    { crateX: -335, crateY: -135, armX: -245, armY: -175, beltStartX: -275, beltStartY: -108, beltEndX: 20, beltEndY: -15 },
    { crateX: -395, crateY: 18, armX: -300, armY: -22, beltStartX: -330, beltStartY: 28, beltEndX: -5, beltEndY: 28 },
    { crateX: -305, crateY: 168, armX: -210, armY: 120, beltStartX: -242, beltStartY: 142, beltEndX: 25, beltEndY: 66 }
  ];
  var ASSEMBLER_POS = { x: 68, y: 12 };
  var OUTPUT_BELT = { startX: 125, startY: 50, endX: 382, endY: 155 };
  var SUPERVISOR_POS = { x: -475, y: 175 };
  var RECYCLE_POS = { x: 268, y: -145 };
  var WARNING_POSITIONS = [
    { x: -65, y: -178 },
    { x: 275, y: 12 }
  ];
  var FactoryScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    screen = "title";
    phase = "predict";
    shiftIndex = 0;
    shift = SHIFTS[0];
    solution = computeStoichiometry(SHIFTS[0]);
    score = 0;
    lives = 3;
    producedCount = 0;
    remainingStock = {};
    recycledPiles = /* @__PURE__ */ new Set();
    energySurgeActive = false;
    energySurgeEarnedThisShift = false;
    predictionsTotal = 0;
    predictionsPerfect = 0;
    totalProductsMade = 0;
    totalExcessRecycled = 0;
    shiftRecycleBonus = 0;
    lastOutcome = null;
    paused = false;
    // Simulation timers
    batchTimer = 0;
    batchesCompleted = 0;
    beltOffset = 0;
    warningFlashTime = 0;
    titleDemoTimer = 0;
    haltBuzzerPlayed = false;
    tabletDockedDesktop = true;
    // Scene display objects
    worldContainer;
    bgImage;
    conveyorGraphics;
    surgeGraphics;
    lanes = [];
    assemblerSprite;
    assemblerGlow;
    supervisorSprite;
    recycleSprite;
    recycleGlow;
    warningSprites = [];
    warningGlows = [];
    questionContainer;
    questionHalo;
    questionText;
    shippingCounterText;
    surgeBannerText;
    movingItems = [];
    floatingTexts = [];
    resizeHandler;
    constructor() {
      super({ key: "FactoryScene" });
    }
    configure(audio, callbacks) {
      this.audio = audio;
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("factory_floor", "assets/backgrounds/factory_floor.png");
      this.load.image("supervisor", "assets/sprites/supervisor.png");
      this.load.image("robot_arm", "assets/sprites/robot_arm.png");
      this.load.spritesheet("robot_arm_work", "assets/sprites/robot_arm_work_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("assembler", "assets/sprites/assembler.png");
      this.load.image("crate", "assets/sprites/crate.png");
      this.load.image("sandwich", "assets/sprites/sandwich.png");
      this.load.image("tablet", "assets/sprites/tablet.png");
      this.load.image("recycle_bin", "assets/sprites/recycle_bin.png");
      this.load.image("warning_light", "assets/sprites/warning_light.png");
      this.load.image("ing_bread", "assets/sprites/ing_bread.png");
      this.load.image("ing_cheese", "assets/sprites/ing_cheese.png");
      this.load.image("ing_tomato", "assets/sprites/ing_tomato.png");
      this.load.image("ing_active", "assets/sprites/ing_active.png");
      this.load.image("ing_binder", "assets/sprites/ing_binder.png");
      this.load.image("ing_coat", "assets/sprites/ing_coat.png");
    }
    create() {
      this.resetRunState();
      if (!this.anims.exists("arm_pick_cycle")) {
        this.anims.create({
          key: "arm_pick_cycle",
          frames: this.anims.generateFrameNumbers("robot_arm_work", { start: 0, end: 20 }),
          frameRate: 14,
          repeat: 0
        });
      }
      this.worldContainer = this.add.container(0, 0);
      this.bgImage = this.add.image(0, 0, "factory_floor").setOrigin(0.5, 0.5).setScale(0.86);
      this.worldContainer.add(this.bgImage);
      this.conveyorGraphics = this.add.graphics();
      this.worldContainer.add(this.conveyorGraphics);
      this.surgeGraphics = this.add.graphics();
      this.worldContainer.add(this.surgeGraphics);
      this.recycleGlow = this.add.circle(RECYCLE_POS.x, RECYCLE_POS.y + 10, 68, 1096065, 0);
      this.recycleSprite = this.add.image(RECYCLE_POS.x, RECYCLE_POS.y, "recycle_bin").setOrigin(0.5, 0.68).setScale(0.42);
      const recycleLabelBg = this.add.graphics();
      recycleLabelBg.fillStyle(413243, 0.9);
      recycleLabelBg.fillRoundedRect(RECYCLE_POS.x - 62, RECYCLE_POS.y + 52, 124, 24, 8);
      recycleLabelBg.lineStyle(2, 3462041, 1);
      recycleLabelBg.strokeRoundedRect(RECYCLE_POS.x - 62, RECYCLE_POS.y + 52, 124, 24, 8);
      const recycleLabel = this.add.text(RECYCLE_POS.x, RECYCLE_POS.y + 64, "RECYCLE HOPPER", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#a7f3d0"
      }).setOrigin(0.5);
      this.worldContainer.add([this.recycleGlow, this.recycleSprite, recycleLabelBg, recycleLabel]);
      this.warningSprites = [];
      this.warningGlows = [];
      for (const pos of WARNING_POSITIONS) {
        const glow = this.add.circle(pos.x, pos.y - 16, 62, 16720418, 0);
        const sprite = this.add.image(pos.x, pos.y, "warning_light").setOrigin(0.5, 0.72).setScale(0.32);
        this.worldContainer.add([glow, sprite]);
        this.warningGlows.push(glow);
        this.warningSprites.push(sprite);
      }
      this.lanes = LANE_LAYOUT.map((cfg, idx) => this.createLaneVisual(idx, cfg));
      this.assemblerGlow = this.add.circle(ASSEMBLER_POS.x, ASSEMBLER_POS.y + 8, 92, 3718648, 0);
      this.assemblerSprite = this.add.image(ASSEMBLER_POS.x, ASSEMBLER_POS.y, "assembler").setOrigin(0.5, 0.6).setScale(0.46);
      this.worldContainer.add([this.assemblerGlow, this.assemblerSprite]);
      const shipBg = this.add.graphics();
      shipBg.fillStyle(988970, 0.88);
      shipBg.fillRoundedRect(OUTPUT_BELT.endX - 58, OUTPUT_BELT.endY + 26, 116, 44, 10);
      shipBg.lineStyle(2, 3718648, 0.9);
      shipBg.strokeRoundedRect(OUTPUT_BELT.endX - 58, OUTPUT_BELT.endY + 26, 116, 44, 10);
      const shipTitle = this.add.text(OUTPUT_BELT.endX, OUTPUT_BELT.endY + 37, "YIELD PRODUCED", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "9px",
        color: "#93c5fd"
      }).setOrigin(0.5);
      this.shippingCounterText = this.add.text(OUTPUT_BELT.endX, OUTPUT_BELT.endY + 55, "0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.worldContainer.add([shipBg, shipTitle, this.shippingCounterText]);
      this.supervisorSprite = this.add.image(SUPERVISOR_POS.x, SUPERVISOR_POS.y, "supervisor").setOrigin(0.5, 0.85).setScale(0.52);
      this.worldContainer.add(this.supervisorSprite);
      this.questionContainer = this.add.container(0, 0).setVisible(false);
      this.questionHalo = this.add.circle(0, 0, 48, 15680580, 0.35);
      const questionRing = this.add.circle(0, 0, 38, 16707722, 0.95).setStrokeStyle(5, 14427686);
      this.questionText = this.add.text(0, 2, "?", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "58px",
        color: "#b91c1c",
        stroke: "#ffffff",
        strokeThickness: 6
      }).setOrigin(0.5);
      const qSubBg = this.add.graphics();
      qSubBg.fillStyle(10033947, 0.95);
      qSubBg.fillRoundedRect(-58, 38, 116, 22, 8);
      const qSubText = this.add.text(0, 49, "EMPTY! 0 LEFT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#fef08a"
      }).setOrigin(0.5);
      this.questionContainer.add([this.questionHalo, questionRing, this.questionText, qSubBg, qSubText]);
      this.questionContainer.setInteractive(
        new import_phaser.default.Geom.Circle(0, 0, 52),
        import_phaser.default.Geom.Circle.Contains
      );
      this.questionContainer.on("pointerdown", () => {
        if (this.phase === "halted") {
          this.dismissAlarm();
        }
      });
      this.worldContainer.add(this.questionContainer);
      this.surgeBannerText = this.add.text(ASSEMBLER_POS.x, -210, "\u26A1 ENERGY SURGE! 2x ARM SPEED! \u26A1", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: "#fef08a",
        stroke: "#0c4a6e",
        strokeThickness: 7
      }).setOrigin(0.5).setVisible(false);
      this.worldContainer.add(this.surgeBannerText);
      this.loadShift(0, false);
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.emitState();
    }
    createLaneVisual(index, cfg) {
      const armAura = this.add.circle(cfg.armX, cfg.armY + 12, 52, 3718648, 0);
      const armSprite = this.add.sprite(cfg.armX, cfg.armY, "robot_arm_work", 0).setOrigin(0.5, 0.65).setScale(0.3);
      const crateSprite = this.add.image(cfg.crateX, cfg.crateY, "crate").setOrigin(0.5, 0.62).setScale(0.42);
      const stackContainer = this.add.container(cfg.crateX, cfg.crateY - 14);
      const counterBg = this.add.graphics();
      const px = cfg.crateX - 58;
      const py = cfg.crateY + 26;
      counterBg.fillStyle(1976635, 0.94);
      counterBg.fillRoundedRect(px, py, 116, 36, 9);
      counterBg.lineStyle(2, 16498468, 0.95);
      counterBg.strokeRoundedRect(px, py, 116, 36, 9);
      const counterIcon = this.add.image(px + 18, py + 18, "ing_bread").setOrigin(0.5).setScale(0.11);
      const counterLabel = this.add.text(px + 34, py + 9, "BREAD", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#cbd5e1"
      }).setOrigin(0, 0.5);
      const counterValue = this.add.text(px + 106, py + 20, "8", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fef08a"
      }).setOrigin(1, 0.5);
      const exX = cfg.crateX + 94;
      const exY = cfg.crateY + 52;
      const excessContainer = this.add.container(exX, exY).setVisible(false);
      const excessRing = this.add.circle(0, 0, 40, 1096065, 0.34).setStrokeStyle(3.5, 3462041);
      const excessPill = this.add.graphics();
      excessPill.fillStyle(417606, 0.96);
      excessPill.fillRoundedRect(-54, 24, 108, 22, 8);
      excessPill.lineStyle(2, 7268279, 1);
      excessPill.strokeRoundedRect(-54, 24, 108, 22, 8);
      const excessLabel = this.add.text(0, 35, "+2 EXCESS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ecfdf5"
      }).setOrigin(0.5);
      const excessItems = [];
      const offsets = [
        { x: -14, y: 5 },
        { x: 14, y: 5 },
        { x: 0, y: -11 }
      ];
      for (const off of offsets) {
        const img = this.add.image(off.x, off.y, "ing_bread").setScale(0.17);
        excessItems.push(img);
      }
      excessContainer.add([excessRing, ...excessItems, excessPill, excessLabel]);
      const excessHitZone = this.add.zone(exX, exY + 8, 120, 92).setOrigin(0.5).setInteractive({ useHandCursor: true });
      excessHitZone.on("pointerdown", () => {
        const spec = this.shift.reactants[index];
        if (spec) {
          this.recyclePile(spec.id);
        }
      });
      this.worldContainer.add([
        armAura,
        armSprite,
        crateSprite,
        stackContainer,
        counterBg,
        counterIcon,
        counterLabel,
        counterValue,
        excessContainer,
        excessHitZone
      ]);
      return {
        index,
        ...cfg,
        crateSprite,
        armSprite,
        armAura,
        stackContainer,
        counterBg,
        counterLabel,
        counterValue,
        counterIcon,
        excessContainer,
        excessRing,
        excessLabel,
        excessItems,
        excessHitZone
      };
    }
    setTabletDocked(docked) {
      this.tabletDockedDesktop = docked;
      if (this.scale) {
        this.layoutScene(this.scale.width, this.scale.height);
      }
    }
    layoutScene(w, h) {
      if (!this.worldContainer) return;
      const isDesktopDocked = w >= 920 && this.screen === "playing" && this.tabletDockedDesktop;
      const usableW = isDesktopDocked ? w - 355 : w;
      const topSafe = 68;
      const usableH = Math.max(260, h - topSafe);
      const designW = 1040;
      const designH = 560;
      const scale = Math.min(usableW / designW, usableH / designH);
      const clampedScale = import_phaser.default.Math.Clamp(scale, 0.48, 1.35);
      this.worldContainer.setScale(clampedScale);
      this.worldContainer.setPosition(
        usableW * 0.52,
        topSafe + usableH * 0.5
      );
      const neededBgW = w / clampedScale * 1.35;
      const neededBgH = h / clampedScale * 1.35;
      const bgScale = Math.max(0.86, neededBgW / 2048, neededBgH / 1024);
      this.bgImage.setScale(bgScale);
    }
    resetRunState() {
      this.screen = "title";
      this.phase = "predict";
      this.shiftIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.producedCount = 0;
      this.energySurgeActive = false;
      this.energySurgeEarnedThisShift = false;
      this.predictionsTotal = 0;
      this.predictionsPerfect = 0;
      this.totalProductsMade = 0;
      this.totalExcessRecycled = 0;
      this.shiftRecycleBonus = 0;
      this.lastOutcome = null;
      this.paused = false;
    }
    startGame() {
      this.audio.unlock();
      this.audio.play("click", 0.6);
      this.resetRunState();
      this.screen = "playing";
      this.loadShift(0, true);
      this.layoutScene(this.scale.width, this.scale.height);
      this.emitState();
    }
    restartGame() {
      this.startGame();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    loadShift(index, emit = true) {
      this.shiftIndex = index;
      this.shift = SHIFTS[index];
      this.solution = computeStoichiometry(this.shift);
      this.phase = "predict";
      this.producedCount = 0;
      this.batchesCompleted = 0;
      this.batchTimer = 0;
      this.shiftRecycleBonus = 0;
      this.energySurgeEarnedThisShift = false;
      this.lastOutcome = null;
      this.haltBuzzerPlayed = false;
      this.recycledPiles.clear();
      this.clearMovingItems();
      this.remainingStock = {};
      for (const r of this.shift.reactants) {
        this.remainingStock[r.id] = r.startStock;
      }
      this.questionContainer.setVisible(false);
      this.shippingCounterText.setText("0");
      this.surgeBannerText.setVisible(this.energySurgeActive);
      for (let i = 0; i < this.lanes.length; i++) {
        const lane = this.lanes[i];
        const spec = this.shift.reactants[i];
        lane.counterIcon.setTexture(spec.spriteKey);
        lane.counterLabel.setText(spec.name.toUpperCase());
        lane.excessContainer.setVisible(false);
        lane.excessHitZone.disableInteractive();
        lane.armSprite.stop();
        lane.armSprite.setFrame(0);
        for (const item of lane.excessItems) {
          item.setTexture(spec.spriteKey);
        }
        this.refreshLaneStockVisual(i);
      }
      if (emit) {
        this.emitState();
      }
    }
    refreshLaneStockVisual(laneIdx) {
      const lane = this.lanes[laneIdx];
      const spec = this.shift.reactants[laneIdx];
      const count = this.remainingStock[spec.id] ?? 0;
      lane.counterValue.setText(String(count));
      if (count === 0) {
        lane.counterValue.setColor("#f87171");
      } else if (count < spec.coeff) {
        lane.counterValue.setColor("#fb923c");
      } else {
        lane.counterValue.setColor("#fef08a");
      }
      lane.stackContainer.removeAll(true);
      const visibleIcons = Math.min(count, 6);
      for (let k = 0; k < visibleIcons; k++) {
        const col = k % 3;
        const row = Math.floor(k / 3);
        const ix = (col - 1) * 14;
        const iy = 6 - row * 12;
        const mini = this.add.image(ix, iy, spec.spriteKey).setScale(0.11);
        lane.stackContainer.add(mini);
      }
    }
    submitPrediction(limitingId, predictedYield) {
      if (this.screen !== "playing" || this.phase !== "predict") return;
      this.audio.unlock();
      const limitingCorrect = limitingId === this.solution.limitingId;
      const yieldCorrect = predictedYield === this.solution.theoreticalYield;
      let bonusProfit = 0;
      if (limitingCorrect && yieldCorrect) {
        bonusProfit = 250;
        this.predictionsPerfect += 1;
        this.audio.play("correct", 0.8);
      } else if (limitingCorrect || yieldCorrect) {
        bonusProfit = 100;
        this.audio.play("coin", 0.7);
      } else {
        bonusProfit = 0;
        this.audio.play("wrong", 0.7);
      }
      this.predictionsTotal += 1;
      this.score += bonusProfit;
      this.lastOutcome = {
        limitingCorrect,
        yieldCorrect,
        bonusProfit,
        limitingId,
        predictedYield,
        actualLimitingId: this.solution.limitingId,
        actualYield: this.solution.theoreticalYield
      };
      if (bonusProfit > 0) {
        this.spawnFloatingText(
          SUPERVISOR_POS.x + 25,
          SUPERVISOR_POS.y - 125,
          limitingCorrect && yieldCorrect ? `PERFECT! +$${bonusProfit}` : `PARTIAL +$${bonusProfit}`,
          "#fde047"
        );
      }
      this.phase = "running";
      this.batchTimer = 0.25;
      this.emitState();
    }
    runOneBatch() {
      const canRun = this.shift.reactants.every(
        (r) => (this.remainingStock[r.id] ?? 0) >= r.coeff
      );
      if (!canRun) {
        this.triggerLimitingHalt();
        return;
      }
      this.audio.play("arm", 0.45);
      const speedMult = this.energySurgeActive ? 2 : 1;
      this.shift.reactants.forEach((spec, idx) => {
        const lane = this.lanes[idx];
        this.remainingStock[spec.id] = Math.max(0, (this.remainingStock[spec.id] ?? 0) - spec.coeff);
        this.refreshLaneStockVisual(idx);
        lane.armSprite.play({
          key: "arm_pick_cycle",
          frameRate: 16 * speedMult
        });
        const visualCount = Math.min(spec.coeff, 3);
        for (let c = 0; c < visualCount; c++) {
          const sprite = this.add.image(lane.beltStartX, lane.beltStartY, spec.spriteKey).setScale(0.14);
          this.worldContainer.add(sprite);
          this.movingItems.push({
            sprite,
            startX: lane.beltStartX - c * 14,
            startY: lane.beltStartY - c * 4,
            endX: lane.beltEndX,
            endY: lane.beltEndY,
            progress: 0,
            speed: 1.45 * speedMult,
            arcHeight: 10,
            kind: "reactant"
          });
        }
      });
      const prodKey = this.shift.productKind === "sandwich" ? "sandwich" : "tablet";
      const prodCount = this.shift.productCoeff;
      for (let p = 0; p < prodCount; p++) {
        const sprite = this.add.image(OUTPUT_BELT.startX, OUTPUT_BELT.startY, prodKey).setScale(0.18).setVisible(false);
        this.worldContainer.add(sprite);
        const startOffset = -(0.55 + p * 0.18);
        this.movingItems.push({
          sprite,
          startX: OUTPUT_BELT.startX,
          startY: OUTPUT_BELT.startY,
          endX: OUTPUT_BELT.endX,
          endY: OUTPUT_BELT.endY,
          progress: startOffset,
          speed: 1.15 * speedMult,
          arcHeight: 14,
          kind: "product",
          onArrive: () => {
            this.producedCount += 1;
            this.totalProductsMade += 1;
            this.score += this.shift.unitPrice;
            this.shippingCounterText.setText(String(this.producedCount));
            this.audio.play("produce", 0.55);
            this.spawnFloatingText(
              OUTPUT_BELT.endX,
              OUTPUT_BELT.endY - 22,
              `+$${this.shift.unitPrice}`,
              "#86efac"
            );
            this.emitState();
          }
        });
      }
      this.tweens.add({
        targets: this.assemblerSprite,
        scaleX: 0.49,
        scaleY: 0.43,
        duration: Math.round(140 / speedMult),
        yoyo: true,
        ease: "Sine.easeInOut"
      });
      this.batchesCompleted += 1;
      this.emitState();
    }
    triggerLimitingHalt() {
      if (this.phase === "halted" || this.phase === "recycling" || this.phase === "summary") {
        return;
      }
      this.phase = "halted";
      this.warningFlashTime = 0;
      if (this.energySurgeActive) {
        this.energySurgeActive = false;
        this.surgeBannerText.setVisible(false);
      }
      if (!this.haltBuzzerPlayed) {
        this.haltBuzzerPlayed = true;
        this.audio.play("buzzer", 0.8);
      }
      const limitingIdx = this.shift.reactants.findIndex((r) => r.id === this.solution.limitingId);
      const limLane = this.lanes[Math.max(0, limitingIdx)];
      this.questionContainer.setPosition(limLane.crateX, limLane.crateY - 82);
      this.questionContainer.setScale(0.1).setVisible(true);
      this.tweens.add({
        targets: this.questionContainer,
        scale: 1,
        duration: 380,
        ease: "Back.easeOut"
      });
      this.revealExcessPiles();
      this.emitState();
    }
    revealExcessPiles() {
      this.shift.reactants.forEach((spec, idx) => {
        const rem = this.remainingStock[spec.id] ?? 0;
        const lane = this.lanes[idx];
        if (rem > 0 && !this.recycledPiles.has(spec.id)) {
          lane.excessLabel.setText(`+${rem} EXCESS`);
          lane.excessContainer.setVisible(true).setScale(0.85);
          lane.excessHitZone.setInteractive({ useHandCursor: true });
          this.tweens.add({
            targets: lane.excessContainer,
            scale: 1,
            duration: 200,
            ease: "Back.easeOut"
          });
        } else {
          lane.excessContainer.setVisible(false);
          lane.excessHitZone.disableInteractive();
        }
      });
    }
    dismissAlarm() {
      if (this.phase !== "halted") return;
      this.audio.play("click", 0.6);
      this.phase = "recycling";
      this.questionContainer.setVisible(false);
      if (this.getExcessPilesRemaining() === 0) {
        this.finishShift();
        return;
      }
      this.emitState();
    }
    recyclePile(id) {
      if (this.screen !== "playing") return;
      if (this.phase !== "halted" && this.phase !== "recycling") return;
      if (this.phase === "halted") {
        this.phase = "recycling";
        this.questionContainer.setVisible(false);
      }
      const idx = this.shift.reactants.findIndex((r) => r.id === id);
      if (idx < 0) return;
      const rem = this.remainingStock[id] ?? 0;
      if (rem <= 0 || this.recycledPiles.has(id)) return;
      this.recycledPiles.add(id);
      this.remainingStock[id] = 0;
      this.totalExcessRecycled += rem;
      this.refreshLaneStockVisual(idx);
      const lane = this.lanes[idx];
      const spec = this.shift.reactants[idx];
      lane.excessContainer.setVisible(false);
      lane.excessHitZone.disableInteractive();
      const pileBonus = rem * 25;
      this.shiftRecycleBonus += pileBonus;
      this.score += pileBonus;
      this.audio.play("coin", 0.75);
      const launchCount = Math.min(rem, 4);
      for (let k = 0; k < launchCount; k++) {
        const sprite = this.add.image(lane.crateX + 86, lane.crateY + 38, spec.spriteKey).setScale(0.15);
        this.worldContainer.add(sprite);
        this.movingItems.push({
          sprite,
          startX: lane.crateX + 86 + (k - 1) * 10,
          startY: lane.crateY + 38,
          endX: RECYCLE_POS.x,
          endY: RECYCLE_POS.y - 24,
          progress: -k * 0.1,
          speed: 1.9,
          arcHeight: 95,
          kind: "recycle"
        });
      }
      this.spawnFloatingText(
        lane.crateX + 86,
        lane.crateY + 10,
        `RECYCLED! +$${pileBonus}`,
        "#6ee7b7"
      );
      this.tweens.add({
        targets: this.recycleSprite,
        scaleX: 0.46,
        scaleY: 0.38,
        duration: 140,
        yoyo: true
      });
      if (this.getExcessPilesRemaining() === 0) {
        this.triggerEnergySurge();
      } else {
        this.emitState();
      }
    }
    triggerEnergySurge() {
      this.energySurgeActive = true;
      this.energySurgeEarnedThisShift = true;
      const surgeBonus = 100;
      this.shiftRecycleBonus += surgeBonus;
      this.score += surgeBonus;
      this.audio.play("kaching", 0.85);
      this.audio.play("surge", 0.75);
      this.surgeBannerText.setVisible(true).setScale(0.3);
      this.tweens.add({
        targets: this.surgeBannerText,
        scale: 1,
        duration: 360,
        ease: "Back.easeOut"
      });
      this.spawnFloatingText(
        RECYCLE_POS.x,
        RECYCLE_POS.y - 75,
        `\u26A1 ENERGY SURGE! +$${surgeBonus}`,
        "#fde047"
      );
      this.tweens.add({
        targets: this.supervisorSprite,
        y: SUPERVISOR_POS.y - 24,
        duration: 180,
        yoyo: true,
        repeat: 1,
        ease: "Quad.easeOut"
      });
      this.time.delayedCall(950, () => {
        if (this.phase === "recycling") {
          this.finishShift();
        }
      });
      this.emitState();
    }
    finishShift() {
      this.phase = "summary";
      this.questionContainer.setVisible(false);
      const productRevenue = this.producedCount * this.shift.unitPrice;
      const predictionBonus = this.lastOutcome?.bonusProfit ?? 0;
      const totalShiftProfit = productRevenue + predictionBonus + this.shiftRecycleBonus;
      this.callbacks.onShiftSummary({
        shift: this.shift,
        solution: this.solution,
        producedCount: this.producedCount,
        productRevenue,
        predictionBonus,
        recycleBonus: this.shiftRecycleBonus,
        totalShiftProfit,
        energySurgeEarned: this.energySurgeEarnedThisShift,
        predictionOutcome: this.lastOutcome
      });
      this.emitState();
    }
    nextShift() {
      this.audio.play("click", 0.6);
      if (this.shiftIndex + 1 < SHIFTS.length) {
        this.loadShift(this.shiftIndex + 1, true);
      } else {
        this.screen = "gameover";
        const acc = this.getAccuracyPercent();
        const rank = acc >= 90 ? "S" : acc >= 75 ? "A" : acc >= 50 ? "B" : "C";
        this.callbacks.onGameComplete({
          totalProfit: this.score,
          accuracyPercent: acc,
          predictionsPerfect: this.predictionsPerfect,
          predictionsTotal: this.predictionsTotal,
          totalProductsMade: this.totalProductsMade,
          totalExcessRecycled: this.totalExcessRecycled,
          rank
        });
        this.emitState();
      }
    }
    spawnFloatingText(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color,
        stroke: "#0f172a",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.worldContainer.add(text);
      this.floatingTexts.push({
        text,
        vy: -42,
        life: 0,
        maxLife: 1.35
      });
    }
    clearMovingItems() {
      for (const item of this.movingItems) {
        item.sprite.destroy();
      }
      this.movingItems = [];
    }
    stepSimulation(dt) {
      if (this.paused) return;
      const t = this.time.now * 3e-3;
      if (this.supervisorSprite && !this.tweens.isTweening(this.supervisorSprite)) {
        this.supervisorSprite.setScale(0.52, 0.52 + Math.sin(t) * 0.012);
      }
      const speedMult = this.energySurgeActive ? 2 : 1;
      const beltRunning = this.screen === "title" || this.phase === "running";
      if (beltRunning) {
        this.beltOffset = (this.beltOffset + dt * 52 * speedMult) % 24;
      }
      this.drawConveyors(beltRunning);
      if (this.screen === "title") {
        this.titleDemoTimer -= dt;
        if (this.titleDemoTimer <= 0) {
          this.titleDemoTimer = 1.4;
          const demoIdx = Math.floor(Math.random() * 3);
          const lane = this.lanes[demoIdx];
          const spec = this.shift.reactants[demoIdx];
          lane.armSprite.play({ key: "arm_pick_cycle", frameRate: 14 });
          const s = this.add.image(lane.beltStartX, lane.beltStartY, spec.spriteKey).setScale(0.14);
          this.worldContainer.add(s);
          this.movingItems.push({
            sprite: s,
            startX: lane.beltStartX,
            startY: lane.beltStartY,
            endX: lane.beltEndX,
            endY: lane.beltEndY,
            progress: 0,
            speed: 1.1,
            arcHeight: 8,
            kind: "reactant"
          });
          const prod = this.add.image(OUTPUT_BELT.startX, OUTPUT_BELT.startY, "sandwich").setScale(0.18);
          this.worldContainer.add(prod);
          this.movingItems.push({
            sprite: prod,
            startX: OUTPUT_BELT.startX,
            startY: OUTPUT_BELT.startY,
            endX: OUTPUT_BELT.endX,
            endY: OUTPUT_BELT.endY,
            progress: 0,
            speed: 0.9,
            arcHeight: 10,
            kind: "product"
          });
        }
      }
      if (this.screen === "playing" && this.phase === "running") {
        this.batchTimer -= dt;
        if (this.batchTimer <= 0) {
          if (this.batchesCompleted < this.solution.maxBatches) {
            this.runOneBatch();
            this.batchTimer = 1.25 / speedMult;
          } else if (this.movingItems.length === 0) {
            this.triggerLimitingHalt();
          }
        }
      }
      this.warningFlashTime += dt;
      if (this.phase === "halted") {
        const pulse = 0.5 + 0.5 * Math.sin(this.warningFlashTime * 11);
        for (let i = 0; i < this.warningGlows.length; i++) {
          this.warningGlows[i].setFillStyle(16720418, 0.15 + pulse * 0.45);
          this.warningGlows[i].setScale(0.85 + pulse * 0.35);
          this.warningSprites[i].setTint(pulse > 0.5 ? 16751001 : 16777215);
        }
        this.questionHalo.setScale(0.9 + pulse * 0.32);
        this.questionHalo.setFillStyle(15680580, 0.25 + pulse * 0.35);
        this.questionContainer.y += Math.sin(this.warningFlashTime * 6) * 0.18;
      } else {
        for (let i = 0; i < this.warningGlows.length; i++) {
          this.warningGlows[i].setFillStyle(16720418, 0);
          this.warningSprites[i].clearTint();
        }
      }
      if (this.phase === "halted" || this.phase === "recycling") {
        const pulse = 0.5 + 0.5 * Math.sin(this.warningFlashTime * 6);
        this.recycleGlow.setFillStyle(1096065, 0.12 + pulse * 0.22);
        for (const lane of this.lanes) {
          if (lane.excessContainer.visible) {
            lane.excessRing.setScale(0.92 + pulse * 0.16);
          }
        }
      } else {
        this.recycleGlow.setFillStyle(1096065, 0);
      }
      this.surgeGraphics.clear();
      if (this.energySurgeActive) {
        const pulse = 0.5 + 0.5 * Math.sin(this.warningFlashTime * 9);
        this.assemblerGlow.setFillStyle(3718648, 0.16 + pulse * 0.18);
        for (const lane of this.lanes) {
          lane.armAura.setFillStyle(3718648, 0.18 + pulse * 0.22);
          lane.armAura.setScale(0.9 + pulse * 0.18);
          this.surgeGraphics.lineStyle(2.5, 3718648, 0.28 + pulse * 0.32);
          this.surgeGraphics.beginPath();
          this.surgeGraphics.moveTo(RECYCLE_POS.x, RECYCLE_POS.y - 10);
          this.surgeGraphics.lineTo(
            (RECYCLE_POS.x + lane.armX) * 0.5,
            (RECYCLE_POS.y + lane.armY) * 0.5 - 24 + Math.sin(this.warningFlashTime * 16 + lane.index) * 8
          );
          this.surgeGraphics.lineTo(lane.armX, lane.armY);
          this.surgeGraphics.strokePath();
        }
      } else {
        this.assemblerGlow.setFillStyle(3718648, 0);
        for (const lane of this.lanes) {
          lane.armAura.setFillStyle(3718648, 0);
        }
      }
      for (let i = this.movingItems.length - 1; i >= 0; i--) {
        const item = this.movingItems[i];
        item.progress += dt * item.speed;
        if (item.progress < 0) {
          item.sprite.setVisible(false);
          continue;
        }
        item.sprite.setVisible(true);
        if (item.progress >= 1) {
          item.onArrive?.();
          item.sprite.destroy();
          this.movingItems.splice(i, 1);
          continue;
        }
        const p = item.progress;
        const x = import_phaser.default.Math.Linear(item.startX, item.endX, p);
        const y = import_phaser.default.Math.Linear(item.startY, item.endY, p) - Math.sin(p * Math.PI) * item.arcHeight;
        item.sprite.setPosition(x, y);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life += dt;
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.max(0, 1 - ft.life / ft.maxLife));
        if (ft.life >= ft.maxLife) {
          ft.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    drawConveyors(running) {
      const g = this.conveyorGraphics;
      g.clear();
      const drawBelt = (x1, y1, x2, y2, width) => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 1) return;
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy * (width * 0.5);
        const ny = ux * (width * 0.5);
        g.fillStyle(988970, 0.35);
        g.beginPath();
        g.moveTo(x1 + nx, y1 + ny + 10);
        g.lineTo(x2 + nx, y2 + ny + 10);
        g.lineTo(x2 - nx, y2 - ny + 10);
        g.lineTo(x1 - nx, y1 - ny + 10);
        g.closePath();
        g.fillPath();
        g.fillStyle(3359061, 1);
        g.lineStyle(3, 988970, 1);
        g.beginPath();
        g.moveTo(x1 + nx * 1.18, y1 + ny * 1.18);
        g.lineTo(x2 + nx * 1.18, y2 + ny * 1.18);
        g.lineTo(x2 - nx * 1.18, y2 - ny * 1.18);
        g.lineTo(x1 - nx * 1.18, y1 - ny * 1.18);
        g.closePath();
        g.fillPath();
        g.strokePath();
        g.fillStyle(1976635, 1);
        g.beginPath();
        g.moveTo(x1 + nx * 0.85, y1 + ny * 0.85);
        g.lineTo(x2 + nx * 0.85, y2 + ny * 0.85);
        g.lineTo(x2 - nx * 0.85, y2 - ny * 0.85);
        g.lineTo(x1 - nx * 0.85, y1 - ny * 0.85);
        g.closePath();
        g.fillPath();
        const slatColor = this.energySurgeActive ? 3718648 : this.phase === "halted" ? 15680580 : running ? 16498468 : 6583435;
        g.lineStyle(2.5, slatColor, 0.85);
        for (let d = this.beltOffset; d < len - 6; d += 24) {
          const cx = x1 + ux * d;
          const cy = y1 + uy * d;
          const tipX = cx + ux * 6;
          const tipY = cy + uy * 6;
          g.beginPath();
          g.moveTo(cx + nx * 0.65, cy + ny * 0.65);
          g.lineTo(tipX, tipY);
          g.lineTo(cx - nx * 0.65, cy - ny * 0.65);
          g.strokePath();
        }
      };
      for (const lane of this.lanes) {
        drawBelt(lane.beltStartX, lane.beltStartY, lane.beltEndX, lane.beltEndY, 34);
      }
      drawBelt(OUTPUT_BELT.startX, OUTPUT_BELT.startY, OUTPUT_BELT.endX, OUTPUT_BELT.endY, 44);
    }
    getExcessPilesRemaining() {
      let count = 0;
      for (const r of this.shift.reactants) {
        if ((this.remainingStock[r.id] ?? 0) > 0 && !this.recycledPiles.has(r.id)) {
          count += 1;
        }
      }
      return count;
    }
    getAccuracyPercent() {
      if (this.predictionsTotal === 0) return 100;
      return Math.round(this.predictionsPerfect / this.predictionsTotal * 100);
    }
    getSnapshot() {
      return {
        screen: this.screen,
        phase: this.phase,
        shiftIndex: this.shiftIndex,
        shiftNumber: this.shift.shiftNumber,
        totalShifts: SHIFTS.length,
        score: this.score,
        lives: this.lives,
        producedCount: this.producedCount,
        theoreticalYield: this.solution.theoreticalYield,
        limitingId: this.solution.limitingId,
        remainingStock: { ...this.remainingStock },
        recycledPiles: Array.from(this.recycledPiles),
        excessPilesRemaining: this.getExcessPilesRemaining(),
        energySurgeActive: this.energySurgeActive,
        predictionsTotal: this.predictionsTotal,
        predictionsPerfect: this.predictionsPerfect,
        accuracyPercent: this.getAccuracyPercent(),
        player: { x: SUPERVISOR_POS.x, y: SUPERVISOR_POS.y }
      };
    }
    emitState() {
      this.callbacks?.onStateChange(
        this.getSnapshot(),
        this.shift,
        this.solution,
        this.lastOutcome
      );
    }
  };

  // src/platform.ts
  var DEFAULT_SAVE = {
    bestProfit: 0,
    bestAccuracy: 0,
    shiftsCompleted: 0
  };
  var memFallback = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "molecular_bakehouse_records_v1";
  async function loadRecords() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage?.get) {
        const raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (raw && typeof raw === "object") {
          return {
            bestProfit: Number.isFinite(raw.bestProfit) ? Number(raw.bestProfit) : 0,
            bestAccuracy: Number.isFinite(raw.bestAccuracy) ? Number(raw.bestAccuracy) : 0,
            shiftsCompleted: Number.isFinite(raw.shiftsCompleted) ? Number(raw.shiftsCompleted) : 0
          };
        }
        return { ...DEFAULT_SAVE };
      }
      const local = window.localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        return {
          bestProfit: Number.isFinite(parsed.bestProfit) ? Number(parsed.bestProfit) : 0,
          bestAccuracy: Number.isFinite(parsed.bestAccuracy) ? Number(parsed.bestAccuracy) : 0,
          shiftsCompleted: Number.isFinite(parsed.shiftsCompleted) ? Number(parsed.shiftsCompleted) : 0
        };
      }
    } catch {
      const mem = memFallback.get(STORAGE_KEY);
      if (mem) {
        try {
          return { ...DEFAULT_SAVE, ...JSON.parse(mem) };
        } catch {
          return { ...DEFAULT_SAVE };
        }
      }
    }
    return { ...DEFAULT_SAVE };
  }
  async function saveRecords(record) {
    const clean = {
      bestProfit: Math.max(0, Math.round(record.bestProfit)),
      bestAccuracy: Math.max(0, Math.min(100, Math.round(record.bestAccuracy))),
      shiftsCompleted: Math.max(0, Math.round(record.shiftsCompleted))
    };
    try {
      const storage = window.pillowfort?.storage;
      if (storage?.set) {
        await storage.set(STORAGE_KEY, clean);
        return;
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      memFallback.set(STORAGE_KEY, JSON.stringify(clean));
    }
  }

  // src/ui/HudController.ts
  var HudController = class {
    audio;
    actions;
    titleOverlay;
    topHud;
    tabletPanel;
    haltBanner;
    summaryModal;
    reportModal;
    shiftBadgeEl;
    profitValueEl;
    accuracyValueEl;
    surgePillEl;
    muteBtn;
    tabletToggleBtn;
    selectedLimiting = null;
    predictedYield = 4;
    hintVisible = false;
    tabletOpen = true;
    lastShiftIndex = -1;
    bestProfit = 0;
    bestAccuracy = 0;
    constructor(audio, actions) {
      this.audio = audio;
      this.actions = actions;
      this.titleOverlay = this.mustGet("title-overlay");
      this.topHud = this.mustGet("top-hud");
      this.tabletPanel = this.mustGet("supervisor-tablet");
      this.haltBanner = this.mustGet("halt-banner");
      this.summaryModal = this.mustGet("summary-modal");
      this.reportModal = this.mustGet("report-modal");
      this.shiftBadgeEl = this.mustGet("hud-shift");
      this.profitValueEl = this.mustGet("hud-profit");
      this.accuracyValueEl = this.mustGet("hud-accuracy");
      this.surgePillEl = this.mustGet("hud-surge");
      this.muteBtn = this.mustGet("btn-mute");
      this.tabletToggleBtn = this.mustGet("btn-tablet-toggle");
      this.bindStaticEvents();
      void this.hydrateRecords();
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    async hydrateRecords() {
      const rec = await loadRecords();
      this.bestProfit = rec.bestProfit;
      this.bestAccuracy = rec.bestAccuracy;
      const bestEl = document.getElementById("title-best-record");
      if (bestEl && this.bestProfit > 0) {
        bestEl.textContent = `Best Profit: $${this.bestProfit} \u2022 Best Accuracy: ${this.bestAccuracy}%`;
        bestEl.style.display = "inline-block";
      }
    }
    bindStaticEvents() {
      const startBtn = this.mustGet("btn-start-game");
      startBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.actions.onStartGame();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
        this.muteBtn.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
      });
      this.tabletToggleBtn.addEventListener("click", () => {
        this.audio.play("click", 0.5);
        this.setTabletOpen(!this.tabletOpen);
      });
      const dismissBtn = this.mustGet("btn-dismiss-alarm");
      dismissBtn.addEventListener("click", () => {
        this.actions.onDismissAlarm();
      });
      const nextShiftBtn = this.mustGet("btn-next-shift");
      nextShiftBtn.addEventListener("click", () => {
        this.summaryModal.classList.add("hidden");
        this.actions.onNextShift();
      });
      const playAgainBtn = this.mustGet("btn-play-again");
      playAgainBtn.addEventListener("click", () => {
        this.reportModal.classList.add("hidden");
        this.actions.onRestartGame();
      });
      window.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !this.titleOverlay.classList.contains("hidden")) {
          e.preventDefault();
          this.audio.unlock();
          this.actions.onStartGame();
        }
      });
    }
    setTabletOpen(open) {
      this.tabletOpen = open;
      this.tabletPanel.classList.toggle("collapsed", !open);
      this.tabletToggleBtn.textContent = open ? "\u{1F4CB} HIDE" : "\u{1F4CB} TABLET";
      this.actions.onToggleTablet(open);
    }
    renderState(snap, shift, solution, lastOutcome) {
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isGameOver = snap.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.tabletPanel.classList.toggle("hidden", !isPlaying);
      if (!isPlaying) {
        this.haltBanner.classList.add("hidden");
        if (!isGameOver) {
          this.summaryModal.classList.add("hidden");
          this.reportModal.classList.add("hidden");
        }
        return;
      }
      if (snap.shiftIndex !== this.lastShiftIndex) {
        this.lastShiftIndex = snap.shiftIndex;
        this.selectedLimiting = null;
        this.predictedYield = Math.max(1, shift.productCoeff * 3);
        this.hintVisible = false;
        this.summaryModal.classList.add("hidden");
        this.reportModal.classList.add("hidden");
        this.setTabletOpen(true);
      }
      if (window.innerWidth < 920 && (snap.phase === "running" || snap.phase === "recycling")) {
        if (this.tabletOpen) {
          this.setTabletOpen(false);
        }
      }
      this.shiftBadgeEl.textContent = `SHIFT ${snap.shiftNumber}/${snap.totalShifts}`;
      this.profitValueEl.textContent = `$${snap.score}`;
      this.accuracyValueEl.textContent = `${snap.accuracyPercent}%`;
      this.surgePillEl.classList.toggle("active", snap.energySurgeActive);
      this.surgePillEl.textContent = snap.energySurgeActive ? "\u26A1 SURGE 2x" : "\u26A1 NORMAL";
      if (snap.phase === "halted") {
        const limSpec = shift.reactants.find((r) => r.id === solution.limitingId);
        const haltTitle = this.mustGet("halt-banner-title");
        const haltSub = this.mustGet("halt-banner-sub");
        haltTitle.textContent = `LINE HALTED \u2014 ${limSpec?.name.toUpperCase() ?? "REACTANT"} DEPLETED!`;
        haltSub.textContent = `Limiting reactant hit 0 after ${snap.producedCount} ${shift.productPlural}. Pause alarm to recycle excess piles!`;
        this.haltBanner.classList.remove("hidden");
      } else {
        this.haltBanner.classList.add("hidden");
      }
      this.renderTabletContent(snap, shift, solution, lastOutcome);
    }
    renderTabletContent(snap, shift, solution, lastOutcome) {
      const body = this.mustGet("tablet-body");
      const productImg = shift.productKind === "sandwich" ? "assets/sprites/sandwich.png" : "assets/sprites/tablet.png";
      const recipeTerms = shift.reactants.map(
        (r) => `
        <span class="eq-term">
          <strong class="eq-coeff">${r.coeff}</strong>
          <img src="assets/sprites/${r.spriteKey}.png" alt="${r.name}" class="eq-icon" />
          <span class="eq-name">${r.name}</span>
        </span>`
      ).join('<span class="eq-plus">+</span>');
      const stockCards = shift.reactants.map((r) => {
        const rem = snap.remainingStock[r.id] ?? 0;
        const isZero = rem === 0;
        const isSelected = this.selectedLimiting === r.id;
        return `
          <button type="button"
            class="stock-card ${isSelected ? "selected" : ""} ${isZero ? "depleted" : ""}"
            data-reactant-id="${r.id}"
            ${snap.phase !== "predict" ? "disabled" : ""}>
            <img src="assets/sprites/${r.spriteKey}.png" alt="${r.name}" class="stock-icon" />
            <div class="stock-meta">
              <div class="stock-name">${r.name}</div>
              <div class="stock-ratio">Needs ${r.coeff}/batch</div>
            </div>
            <div class="stock-qty">${rem}</div>
          </button>
        `;
      }).join("");
      let actionBlock = "";
      if (snap.phase === "predict") {
        const hintHtml = this.hintVisible ? `<div class="hint-box">
             <strong>Formula:</strong> Batches = <code>Stock \xF7 Coeff</code> (smallest wins!)<br/>
             <strong>Yield:</strong> <code>Min Batches \xD7 ${shift.productCoeff} ${shift.productPlural}</code>
           </div>` : "";
        actionBlock = `
        <div class="tablet-step">
          <div class="step-header">
            <span>1. TAP LIMITING REACTANT ABOVE</span>
            <button type="button" id="btn-hint" class="mini-btn">${this.hintVisible ? "HIDE HINT" : "\u{1F4A1} HINT"}</button>
          </div>
          ${hintHtml}
        </div>
        <div class="tablet-step">
          <div class="step-header"><span>2. PREDICT THEORETICAL YIELD (${shift.productPlural.toUpperCase()})</span></div>
          <div class="yield-stepper">
            <button type="button" class="step-btn" data-delta="-5">-5</button>
            <button type="button" class="step-btn" data-delta="-1">-1</button>
            <div class="yield-readout" id="yield-readout">${this.predictedYield}</div>
            <button type="button" class="step-btn" data-delta="1">+1</button>
            <button type="button" class="step-btn" data-delta="5">+5</button>
          </div>
        </div>
        <button type="button" id="btn-start-line" class="primary-cta" ${this.selectedLimiting ? "" : "disabled"}>
          ${this.selectedLimiting ? "\u25B6 START PRODUCTION LINE" : "SELECT LIMITING REACTANT"}
        </button>
      `;
      } else if (snap.phase === "running") {
        const outcomeBadge = lastOutcome ? `<div class="feedback-pill ${lastOutcome.limitingCorrect && lastOutcome.yieldCorrect ? "good" : lastOutcome.bonusProfit > 0 ? "partial" : "miss"}">
            ${lastOutcome.limitingCorrect && lastOutcome.yieldCorrect ? `\u2605 PERFECT PREDICTION! +$${lastOutcome.bonusProfit}` : lastOutcome.bonusProfit > 0 ? `\u2713 PARTIAL MATCH! +$${lastOutcome.bonusProfit}` : "Watch which crate hits 0 first!"}
          </div>` : "";
        actionBlock = `
        ${outcomeBadge}
        <div class="live-status">
          <div class="status-row"><span>PRODUCED</span><strong>${snap.producedCount} / ${snap.theoreticalYield}</strong></div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(100, snap.producedCount / Math.max(1, snap.theoreticalYield) * 100)}%"></div>
          </div>
          <div class="status-note">Robotic arms assembling ${shift.productPlural}...</div>
        </div>
      `;
      } else if (snap.phase === "halted" || snap.phase === "recycling") {
        const excessButtons = shift.reactants.filter((r) => (snap.remainingStock[r.id] ?? 0) > 0 && !snap.recycledPiles.includes(r.id)).map(
          (r) => `
            <button type="button" class="recycle-quick-btn" data-recycle-id="${r.id}">
              \u267B RECYCLE +${snap.remainingStock[r.id]} ${r.name.toUpperCase()}
            </button>`
        ).join("");
        actionBlock = `
        <div class="recycle-box">
          <div class="recycle-title">\u267B EXCESS REACTANTS ON FLOOR</div>
          <div class="recycle-sub">Tap glowing excess piles on the floor (or below) to trigger an <strong>Energy Surge</strong>!</div>
          <div class="recycle-list">
            ${excessButtons || '<div class="surge-done">\u26A1 ALL EXCESS RECYCLED! SURGE ACTIVE!</div>'}
          </div>
        </div>
      `;
      } else {
        actionBlock = `<div class="status-note">Shift complete! Review your supervisor report.</div>`;
      }
      body.innerHTML = `
      <div class="shift-head">
        <div class="shift-title">${shift.title}</div>
        <div class="shift-sub">${shift.subtitle}</div>
      </div>
      <div class="recipe-card">
        <div class="recipe-label">STOICHIOMETRIC RECIPE</div>
        <div class="recipe-eq">
          ${recipeTerms}
          <span class="eq-arrow">\u2192</span>
          <span class="eq-term product">
            <strong class="eq-coeff">${shift.productCoeff}</strong>
            <img src="${productImg}" alt="${shift.productName}" class="eq-icon" />
            <span class="eq-name">${shift.productCoeff === 1 ? shift.productName : shift.productPlural}</span>
          </span>
        </div>
      </div>
      <div class="stock-grid">${stockCards}</div>
      ${actionBlock}
    `;
      if (snap.phase === "predict") {
        body.querySelectorAll(".stock-card").forEach((btn) => {
          btn.addEventListener("click", () => {
            this.audio.play("click", 0.5);
            this.selectedLimiting = btn.dataset.reactantId;
            this.renderTabletContent(snap, shift, solution, lastOutcome);
          });
        });
        const hintBtn = body.querySelector("#btn-hint");
        hintBtn?.addEventListener("click", () => {
          this.audio.play("click", 0.5);
          this.hintVisible = !this.hintVisible;
          this.renderTabletContent(snap, shift, solution, lastOutcome);
        });
        body.querySelectorAll(".step-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            this.audio.play("click", 0.45);
            const delta = Number(btn.dataset.delta || 0);
            this.predictedYield = Math.max(1, Math.min(40, this.predictedYield + delta));
            const readout = body.querySelector("#yield-readout");
            if (readout) readout.textContent = String(this.predictedYield);
          });
        });
        const startLineBtn = body.querySelector("#btn-start-line");
        startLineBtn?.addEventListener("click", () => {
          if (!this.selectedLimiting) return;
          this.actions.onSubmitPrediction(this.selectedLimiting, this.predictedYield);
        });
      } else if (snap.phase === "halted" || snap.phase === "recycling") {
        body.querySelectorAll(".recycle-quick-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const rid = btn.dataset.recycleId;
            this.actions.onRecyclePile(rid);
          });
        });
      }
    }
    showShiftSummary(summary) {
      const limSpec = summary.shift.reactants.find((r) => r.id === summary.solution.limitingId);
      const excessSummary = summary.shift.reactants.filter((r) => summary.solution.excessByReactant[r.id] > 0).map((r) => `${summary.solution.excessByReactant[r.id]} ${r.name}`).join(", ");
      const body = this.mustGet("summary-body");
      const predText = summary.predictionOutcome ? summary.predictionOutcome.limitingCorrect && summary.predictionOutcome.yieldCorrect ? `\u2605 Spot-on! (+$${summary.predictionBonus})` : summary.predictionOutcome.bonusProfit > 0 ? `\u2713 Partial match (+$${summary.predictionBonus})` : "Missed \u2014 check Stock \xF7 Coeff!" : "\u2014";
      body.innerHTML = `
      <div class="summary-kicker">SHIFT ${summary.shift.shiftNumber} COMPLETE</div>
      <h2 class="summary-heading">${summary.shift.title}</h2>
      <div class="summary-grid">
        <div class="sum-cell"><span>Limiting Reactant</span><strong>${limSpec?.name ?? ""} (0 left)</strong></div>
        <div class="sum-cell"><span>Theoretical Yield</span><strong>${summary.solution.theoreticalYield} ${summary.shift.productPlural}</strong></div>
        <div class="sum-cell"><span>Excess Recycled</span><strong>${excessSummary || "None"}</strong></div>
        <div class="sum-cell"><span>Prediction Bonus</span><strong>${predText}</strong></div>
        <div class="sum-cell"><span>Production Revenue</span><strong>+$${summary.productRevenue}</strong></div>
        <div class="sum-cell highlight"><span>Total Shift Profit</span><strong>+$${summary.totalShiftProfit}</strong></div>
      </div>
      ${summary.energySurgeEarned ? '<div class="surge-badge">\u26A1 ENERGY SURGE READY! Robotic arms run at 2x speed next shift!</div>' : ""}
    `;
      const nextBtn = this.mustGet("btn-next-shift");
      nextBtn.textContent = summary.shift.shiftNumber >= 6 ? "VIEW FINAL REPORT \u2192" : `START SHIFT ${summary.shift.shiftNumber + 1} \u2192`;
      this.summaryModal.classList.remove("hidden");
    }
    showFinalReport(report) {
      this.summaryModal.classList.add("hidden");
      const body = this.mustGet("report-body");
      body.innerHTML = `
      <div class="rank-seal rank-${report.rank}">${report.rank}</div>
      <h2 class="summary-heading">SHIFT ROTATION COMPLETE!</h2>
      <div class="summary-grid">
        <div class="sum-cell highlight"><span>Total Factory Profit</span><strong>$${report.totalProfit}</strong></div>
        <div class="sum-cell"><span>Prediction Accuracy</span><strong>${report.accuracyPercent}% (${report.predictionsPerfect}/${report.predictionsTotal})</strong></div>
        <div class="sum-cell"><span>Products Shipped</span><strong>${report.totalProductsMade}</strong></div>
        <div class="sum-cell"><span>Excess Units Recycled</span><strong>${report.totalExcessRecycled}</strong></div>
      </div>
    `;
      this.reportModal.classList.remove("hidden");
      if (report.totalProfit > this.bestProfit || report.accuracyPercent > this.bestAccuracy) {
        this.bestProfit = Math.max(this.bestProfit, report.totalProfit);
        this.bestAccuracy = Math.max(this.bestAccuracy, report.accuracyPercent);
        void saveRecords({
          bestProfit: this.bestProfit,
          bestAccuracy: this.bestAccuracy,
          shiftsCompleted: 6
        });
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const audio = new AudioManager();
    const factoryScene = new FactoryScene();
    const hud = new HudController(audio, {
      onStartGame: () => factoryScene.startGame(),
      onSubmitPrediction: (limitingId, predictedYield) => factoryScene.submitPrediction(limitingId, predictedYield),
      onDismissAlarm: () => factoryScene.dismissAlarm(),
      onRecyclePile: (id) => factoryScene.recyclePile(id),
      onNextShift: () => factoryScene.nextShift(),
      onRestartGame: () => factoryScene.restartGame(),
      onToggleTablet: (open) => factoryScene.setTabletDocked(open)
    });
    factoryScene.configure(audio, {
      onStateChange: (snapshot, shift, solution, lastOutcome) => {
        hud.renderState(snapshot, shift, solution, lastOutcome);
      },
      onShiftSummary: (summary) => {
        hud.showShiftSummary(summary);
      },
      onGameComplete: (report) => {
        hud.showFinalReport(report);
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#134e4a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [factoryScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const unlockOnce = () => {
      audio.unlock();
    };
    window.addEventListener("pointerdown", unlockOnce, { once: true });
    window.addEventListener("keydown", unlockOnce, { once: true });
    const handle = {
      get state() {
        return factoryScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          factoryScene.stepSimulation(dt);
        }
      },
      pause() {
        factoryScene.pause();
      },
      resume() {
        factoryScene.resume();
      },
      startGame() {
        factoryScene.startGame();
      },
      submitPrediction(limitingId, predictedYield) {
        factoryScene.submitPrediction(limitingId, predictedYield);
      },
      dismissAlarm() {
        factoryScene.dismissAlarm();
      },
      recyclePile(id) {
        factoryScene.recyclePile(id);
      },
      nextShift() {
        factoryScene.nextShift();
      },
      restartGame() {
        factoryScene.restartGame();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVA5WER5VS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0ZhY3RvcnlTY2VuZS50cyIsICIuLi9zcmMvc2hpZnRzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEZhY3RvcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0ZhY3RvcnlTY2VuZSc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlLCBSZWFjdGFudElkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgYmVmb3JlIGNyZWF0aW5nIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4gIGNvbnN0IGZhY3RvcnlTY2VuZSA9IG5ldyBGYWN0b3J5U2NlbmUoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihhdWRpbywge1xuICAgIG9uU3RhcnRHYW1lOiAoKSA9PiBmYWN0b3J5U2NlbmUuc3RhcnRHYW1lKCksXG4gICAgb25TdWJtaXRQcmVkaWN0aW9uOiAobGltaXRpbmdJZCwgcHJlZGljdGVkWWllbGQpID0+XG4gICAgICBmYWN0b3J5U2NlbmUuc3VibWl0UHJlZGljdGlvbihsaW1pdGluZ0lkLCBwcmVkaWN0ZWRZaWVsZCksXG4gICAgb25EaXNtaXNzQWxhcm06ICgpID0+IGZhY3RvcnlTY2VuZS5kaXNtaXNzQWxhcm0oKSxcbiAgICBvblJlY3ljbGVQaWxlOiAoaWQpID0+IGZhY3RvcnlTY2VuZS5yZWN5Y2xlUGlsZShpZCksXG4gICAgb25OZXh0U2hpZnQ6ICgpID0+IGZhY3RvcnlTY2VuZS5uZXh0U2hpZnQoKSxcbiAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiBmYWN0b3J5U2NlbmUucmVzdGFydEdhbWUoKSxcbiAgICBvblRvZ2dsZVRhYmxldDogKG9wZW4pID0+IGZhY3RvcnlTY2VuZS5zZXRUYWJsZXREb2NrZWQob3BlbiksXG4gIH0pO1xuXG4gIGZhY3RvcnlTY2VuZS5jb25maWd1cmUoYXVkaW8sIHtcbiAgICBvblN0YXRlQ2hhbmdlOiAoc25hcHNob3QsIHNoaWZ0LCBzb2x1dGlvbiwgbGFzdE91dGNvbWUpID0+IHtcbiAgICAgIGh1ZC5yZW5kZXJTdGF0ZShzbmFwc2hvdCwgc2hpZnQsIHNvbHV0aW9uLCBsYXN0T3V0Y29tZSk7XG4gICAgfSxcbiAgICBvblNoaWZ0U3VtbWFyeTogKHN1bW1hcnkpID0+IHtcbiAgICAgIGh1ZC5zaG93U2hpZnRTdW1tYXJ5KHN1bW1hcnkpO1xuICAgIH0sXG4gICAgb25HYW1lQ29tcGxldGU6IChyZXBvcnQpID0+IHtcbiAgICAgIGh1ZC5zaG93RmluYWxSZXBvcnQocmVwb3J0KTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxMzRlNGEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbZmFjdG9yeVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5zdHlsZS50b3VjaEFjdGlvbiA9ICdub25lJztcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgcG9pbnRlciBvciBrZXlib2FyZCBnZXN0dXJlIGFueXdoZXJlXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlLCB7IG9uY2U6IHRydWUgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGZhY3RvcnlTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZmFjdG9yeVNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZmFjdG9yeVNjZW5lLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBmYWN0b3J5U2NlbmUucmVzdW1lKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBmYWN0b3J5U2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzdWJtaXRQcmVkaWN0aW9uKGxpbWl0aW5nSWQ6IFJlYWN0YW50SWQsIHByZWRpY3RlZFlpZWxkOiBudW1iZXIpIHtcbiAgICAgIGZhY3RvcnlTY2VuZS5zdWJtaXRQcmVkaWN0aW9uKGxpbWl0aW5nSWQsIHByZWRpY3RlZFlpZWxkKTtcbiAgICB9LFxuICAgIGRpc21pc3NBbGFybSgpIHtcbiAgICAgIGZhY3RvcnlTY2VuZS5kaXNtaXNzQWxhcm0oKTtcbiAgICB9LFxuICAgIHJlY3ljbGVQaWxlKGlkOiBSZWFjdGFudElkKSB7XG4gICAgICBmYWN0b3J5U2NlbmUucmVjeWNsZVBpbGUoaWQpO1xuICAgIH0sXG4gICAgbmV4dFNoaWZ0KCkge1xuICAgICAgZmFjdG9yeVNjZW5lLm5leHRTaGlmdCgpO1xuICAgIH0sXG4gICAgcmVzdGFydEdhbWUoKSB7XG4gICAgICBmYWN0b3J5U2NlbmUucmVzdGFydEdhbWUoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJleHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdidXp6ZXInXG4gIHwgJ2thY2hpbmcnXG4gIHwgJ2NvaW4nXG4gIHwgJ2FybSdcbiAgfCAncHJvZHVjZSdcbiAgfCAnc3VyZ2UnXG4gIHwgJ2NsaWNrJ1xuICB8ICdjb3JyZWN0J1xuICB8ICd3cm9uZyc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgYnV6emVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9idXp6ZXIud2F2JyxcbiAga2FjaGluZzogJ2Fzc2V0cy9hdWRpby9zZnhfa2FjaGluZy53YXYnLFxuICBjb2luOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb2luLndhdicsXG4gIGFybTogJ2Fzc2V0cy9hdWRpby9zZnhfYXJtLndhdicsXG4gIHByb2R1Y2U6ICdhc3NldHMvYXVkaW8vc2Z4X3Byb2R1Y2Uud2F2JyxcbiAgc3VyZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X3N1cmdlLndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICBjb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JyZWN0LndhdicsXG4gIHdyb25nOiAnYXNzZXRzL2F1ZGlvL3NmeF93cm9uZy53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhLZXksIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ21FbCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB2b2lkIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fZmFjdG9yeS5tcDMnKTtcbiAgICAgIHRoaXMuYmdtRWwubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IDAuMjg7XG4gICAgfVxuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgdm9pZCB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB1bmRlZmluZWQpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZEFsbFNmeCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZEFsbFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9QQVRIUykgYXMgW1NmeEtleSwgc3RyaW5nXVtdO1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgZW50cmllcy5tYXAoYXN5bmMgKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBjb25zdCByZXNwID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgICBpZiAoIXJlc3Aub2spIHJldHVybjtcbiAgICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXNwLmFycmF5QnVmZmVyKCk7XG4gICAgICAgICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGRlY29kZWQgPSBhd2FpdCB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyLnNsaWNlKDApKTtcbiAgICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgZGVjb2RlZCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBpbmRpdmlkdWFsIGF1ZGlvIGxvYWQgZXJyb3JzXG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmJ1ZmZlcnMuaGFzKGtleSkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB2b2lkIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNyYy5idWZmZXIgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSkhO1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgICBzcmMuc3RhcnQoMCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBGYWxsIHRocm91Z2ggdG8gSFRNTEF1ZGlvIGZhbGxiYWNrXG4gICAgICB9XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBjb25zdCBlbCA9IG5ldyBBdWRpbyhTRlhfUEFUSFNba2V5XSk7XG4gICAgICBlbC52b2x1bWUgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2b2x1bWUpKTtcbiAgICAgIHZvaWQgZWwucGxheSgpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgcGxheWJhY2sgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIGlmICh0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgY29tcHV0ZVN0b2ljaGlvbWV0cnksIFNISUZUUyB9IGZyb20gJy4uL3NoaWZ0cyc7XG5pbXBvcnQge1xuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUHJlZGljdGlvbk91dGNvbWUsXG4gIFJlYWN0YW50SWQsXG4gIFNoaWZ0Q29uZmlnLFxuICBTaGlmdFBoYXNlLFxuICBTdG9pY2hpb21ldHJ5U29sdXRpb24sXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZUNhbGxiYWNrcyB7XG4gIG9uU3RhdGVDaGFuZ2U6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QsIHNoaWZ0OiBTaGlmdENvbmZpZywgc29sdXRpb246IFN0b2ljaGlvbWV0cnlTb2x1dGlvbiwgbGFzdE91dGNvbWU6IFByZWRpY3Rpb25PdXRjb21lIHwgbnVsbCkgPT4gdm9pZDtcbiAgb25TaGlmdFN1bW1hcnk6IChzdW1tYXJ5OiBTaGlmdFN1bW1hcnlEYXRhKSA9PiB2b2lkO1xuICBvbkdhbWVDb21wbGV0ZTogKHJlcG9ydDogRmluYWxSZXBvcnREYXRhKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNoaWZ0U3VtbWFyeURhdGEge1xuICBzaGlmdDogU2hpZnRDb25maWc7XG4gIHNvbHV0aW9uOiBTdG9pY2hpb21ldHJ5U29sdXRpb247XG4gIHByb2R1Y2VkQ291bnQ6IG51bWJlcjtcbiAgcHJvZHVjdFJldmVudWU6IG51bWJlcjtcbiAgcHJlZGljdGlvbkJvbnVzOiBudW1iZXI7XG4gIHJlY3ljbGVCb251czogbnVtYmVyO1xuICB0b3RhbFNoaWZ0UHJvZml0OiBudW1iZXI7XG4gIGVuZXJneVN1cmdlRWFybmVkOiBib29sZWFuO1xuICBwcmVkaWN0aW9uT3V0Y29tZTogUHJlZGljdGlvbk91dGNvbWUgfCBudWxsO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEZpbmFsUmVwb3J0RGF0YSB7XG4gIHRvdGFsUHJvZml0OiBudW1iZXI7XG4gIGFjY3VyYWN5UGVyY2VudDogbnVtYmVyO1xuICBwcmVkaWN0aW9uc1BlcmZlY3Q6IG51bWJlcjtcbiAgcHJlZGljdGlvbnNUb3RhbDogbnVtYmVyO1xuICB0b3RhbFByb2R1Y3RzTWFkZTogbnVtYmVyO1xuICB0b3RhbEV4Y2Vzc1JlY3ljbGVkOiBudW1iZXI7XG4gIHJhbms6ICdTJyB8ICdBJyB8ICdCJyB8ICdDJztcbn1cblxuaW50ZXJmYWNlIExhbmVWaXN1YWwge1xuICBpbmRleDogbnVtYmVyO1xuICBjcmF0ZVg6IG51bWJlcjtcbiAgY3JhdGVZOiBudW1iZXI7XG4gIGFybVg6IG51bWJlcjtcbiAgYXJtWTogbnVtYmVyO1xuICBiZWx0U3RhcnRYOiBudW1iZXI7XG4gIGJlbHRTdGFydFk6IG51bWJlcjtcbiAgYmVsdEVuZFg6IG51bWJlcjtcbiAgYmVsdEVuZFk6IG51bWJlcjtcbiAgY3JhdGVTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYXJtU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBhcm1BdXJhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBzdGFja0NvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgY291bnRlckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGNvdW50ZXJMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNvdW50ZXJWYWx1ZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNvdW50ZXJJY29uOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGV4Y2Vzc0NvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgZXhjZXNzUmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgZXhjZXNzTGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBleGNlc3NJdGVtczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW107XG4gIGV4Y2Vzc0hpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5pbnRlcmZhY2UgTW92aW5nSXRlbSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzdGFydFg6IG51bWJlcjtcbiAgc3RhcnRZOiBudW1iZXI7XG4gIGVuZFg6IG51bWJlcjtcbiAgZW5kWTogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBhcmNIZWlnaHQ6IG51bWJlcjtcbiAga2luZDogJ3JlYWN0YW50JyB8ICdwcm9kdWN0JyB8ICdyZWN5Y2xlJztcbiAgb25BcnJpdmU/OiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdUZXh0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5jb25zdCBMQU5FX0xBWU9VVCA9IFtcbiAgeyBjcmF0ZVg6IC0zMzUsIGNyYXRlWTogLTEzNSwgYXJtWDogLTI0NSwgYXJtWTogLTE3NSwgYmVsdFN0YXJ0WDogLTI3NSwgYmVsdFN0YXJ0WTogLTEwOCwgYmVsdEVuZFg6IDIwLCBiZWx0RW5kWTogLTE1IH0sXG4gIHsgY3JhdGVYOiAtMzk1LCBjcmF0ZVk6IDE4LCAgIGFybVg6IC0zMDAsIGFybVk6IC0yMiwgIGJlbHRTdGFydFg6IC0zMzAsIGJlbHRTdGFydFk6IDI4LCAgIGJlbHRFbmRYOiAtNSwgYmVsdEVuZFk6IDI4IH0sXG4gIHsgY3JhdGVYOiAtMzA1LCBjcmF0ZVk6IDE2OCwgIGFybVg6IC0yMTAsIGFybVk6IDEyMCwgIGJlbHRTdGFydFg6IC0yNDIsIGJlbHRTdGFydFk6IDE0MiwgIGJlbHRFbmRYOiAyNSwgYmVsdEVuZFk6IDY2IH0sXG5dO1xuXG5jb25zdCBBU1NFTUJMRVJfUE9TID0geyB4OiA2OCwgeTogMTIgfTtcbmNvbnN0IE9VVFBVVF9CRUxUID0geyBzdGFydFg6IDEyNSwgc3RhcnRZOiA1MCwgZW5kWDogMzgyLCBlbmRZOiAxNTUgfTtcbmNvbnN0IFNVUEVSVklTT1JfUE9TID0geyB4OiAtNDc1LCB5OiAxNzUgfTtcbmNvbnN0IFJFQ1lDTEVfUE9TID0geyB4OiAyNjgsIHk6IC0xNDUgfTtcbmNvbnN0IFdBUk5JTkdfUE9TSVRJT05TID0gW1xuICB7IHg6IC02NSwgeTogLTE3OCB9LFxuICB7IHg6IDI3NSwgeTogMTIgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBGYWN0b3J5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGNhbGxiYWNrcyE6IFNjZW5lQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogU2hpZnRQaGFzZSA9ICdwcmVkaWN0JztcbiAgcHJpdmF0ZSBzaGlmdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzaGlmdDogU2hpZnRDb25maWcgPSBTSElGVFNbMF07XG4gIHByaXZhdGUgc29sdXRpb246IFN0b2ljaGlvbWV0cnlTb2x1dGlvbiA9IGNvbXB1dGVTdG9pY2hpb21ldHJ5KFNISUZUU1swXSk7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHByb2R1Y2VkQ291bnQgPSAwO1xuICBwcml2YXRlIHJlbWFpbmluZ1N0b2NrOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIHByaXZhdGUgcmVjeWNsZWRQaWxlcyA9IG5ldyBTZXQ8UmVhY3RhbnRJZD4oKTtcbiAgcHJpdmF0ZSBlbmVyZ3lTdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGVuZXJneVN1cmdlRWFybmVkVGhpc1NoaWZ0ID0gZmFsc2U7XG4gIHByaXZhdGUgcHJlZGljdGlvbnNUb3RhbCA9IDA7XG4gIHByaXZhdGUgcHJlZGljdGlvbnNQZXJmZWN0ID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFByb2R1Y3RzTWFkZSA9IDA7XG4gIHByaXZhdGUgdG90YWxFeGNlc3NSZWN5Y2xlZCA9IDA7XG4gIHByaXZhdGUgc2hpZnRSZWN5Y2xlQm9udXMgPSAwO1xuICBwcml2YXRlIGxhc3RPdXRjb21lOiBQcmVkaWN0aW9uT3V0Y29tZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIFNpbXVsYXRpb24gdGltZXJzXG4gIHByaXZhdGUgYmF0Y2hUaW1lciA9IDA7XG4gIHByaXZhdGUgYmF0Y2hlc0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgYmVsdE9mZnNldCA9IDA7XG4gIHByaXZhdGUgd2FybmluZ0ZsYXNoVGltZSA9IDA7XG4gIHByaXZhdGUgdGl0bGVEZW1vVGltZXIgPSAwO1xuICBwcml2YXRlIGhhbHRCdXp6ZXJQbGF5ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0YWJsZXREb2NrZWREZXNrdG9wID0gdHJ1ZTtcblxuICAvLyBTY2VuZSBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSB3b3JsZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb252ZXlvckdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN1cmdlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGFuZXM6IExhbmVWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGFzc2VtYmxlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhc3NlbWJsZXJHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBzdXBlcnZpc29yU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJlY3ljbGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmVjeWNsZUdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHdhcm5pbmdTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHdhcm5pbmdHbG93czogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG4gIHByaXZhdGUgcXVlc3Rpb25Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHF1ZXN0aW9uSGFsbyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgcXVlc3Rpb25UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2hpcHBpbmdDb3VudGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1cmdlQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgbW92aW5nSXRlbXM6IE1vdmluZ0l0ZW1bXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nVGV4dHM6IEZsb2F0aW5nVGV4dFtdID0gW107XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0ZhY3RvcnlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKGF1ZGlvOiBBdWRpb01hbmFnZXIsIGNhbGxiYWNrczogU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZhY3RvcnlfZmxvb3InLCAnYXNzZXRzL2JhY2tncm91bmRzL2ZhY3RvcnlfZmxvb3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdXBlcnZpc29yJywgJ2Fzc2V0cy9zcHJpdGVzL3N1cGVydmlzb3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2JvdF9hcm0nLCAnYXNzZXRzL3Nwcml0ZXMvcm9ib3RfYXJtLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncm9ib3RfYXJtX3dvcmsnLCAnYXNzZXRzL3Nwcml0ZXMvcm9ib3RfYXJtX3dvcmtfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhc3NlbWJsZXInLCAnYXNzZXRzL3Nwcml0ZXMvYXNzZW1ibGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3JhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYW5kd2ljaCcsICdhc3NldHMvc3ByaXRlcy9zYW5kd2ljaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RhYmxldCcsICdhc3NldHMvc3ByaXRlcy90YWJsZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZWN5Y2xlX2JpbicsICdhc3NldHMvc3ByaXRlcy9yZWN5Y2xlX2Jpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dhcm5pbmdfbGlnaHQnLCAnYXNzZXRzL3Nwcml0ZXMvd2FybmluZ19saWdodC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2luZ19icmVhZCcsICdhc3NldHMvc3ByaXRlcy9pbmdfYnJlYWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmdfY2hlZXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2luZ19jaGVlc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmdfdG9tYXRvJywgJ2Fzc2V0cy9zcHJpdGVzL2luZ190b21hdG8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmdfYWN0aXZlJywgJ2Fzc2V0cy9zcHJpdGVzL2luZ19hY3RpdmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmdfYmluZGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2luZ19iaW5kZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmdfY29hdCcsICdhc3NldHMvc3ByaXRlcy9pbmdfY29hdC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFJ1blN0YXRlKCk7XG5cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdhcm1fcGlja19jeWNsZScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2FybV9waWNrX2N5Y2xlJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdyb2JvdF9hcm1fd29yaycsIHsgc3RhcnQ6IDAsIGVuZDogMjAgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTQsXG4gICAgICAgIHJlcGVhdDogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMud29ybGRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGZsb29yIGxvY2tlZCB0byB3b3JsZCBjb29yZGluYXRlc1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdmYWN0b3J5X2Zsb29yJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRTY2FsZSgwLjg2KTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLmJnSW1hZ2UpO1xuXG4gICAgLy8gQ29udmV5b3IgYmVsdCBsYXllclxuICAgIHRoaXMuY29udmV5b3JHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5jb252ZXlvckdyYXBoaWNzKTtcblxuICAgIC8vIEVuZXJneSBzdXJnZSBhcmNzIGxheWVyXG4gICAgdGhpcy5zdXJnZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLnN1cmdlR3JhcGhpY3MpO1xuXG4gICAgLy8gUmVjeWNsaW5nIEhvcHBlciBpbiB1cHBlciByaWdodCBiYXlcbiAgICB0aGlzLnJlY3ljbGVHbG93ID0gdGhpcy5hZGQuY2lyY2xlKFJFQ1lDTEVfUE9TLngsIFJFQ1lDTEVfUE9TLnkgKyAxMCwgNjgsIDB4MTBiOTgxLCAwLjApO1xuICAgIHRoaXMucmVjeWNsZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKFJFQ1lDTEVfUE9TLngsIFJFQ1lDTEVfUE9TLnksICdyZWN5Y2xlX2JpbicpLnNldE9yaWdpbigwLjUsIDAuNjgpLnNldFNjYWxlKDAuNDIpO1xuICAgIGNvbnN0IHJlY3ljbGVMYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICByZWN5Y2xlTGFiZWxCZy5maWxsU3R5bGUoMHgwNjRlM2IsIDAuOSk7XG4gICAgcmVjeWNsZUxhYmVsQmcuZmlsbFJvdW5kZWRSZWN0KFJFQ1lDTEVfUE9TLnggLSA2MiwgUkVDWUNMRV9QT1MueSArIDUyLCAxMjQsIDI0LCA4KTtcbiAgICByZWN5Y2xlTGFiZWxCZy5saW5lU3R5bGUoMiwgMHgzNGQzOTksIDEpO1xuICAgIHJlY3ljbGVMYWJlbEJnLnN0cm9rZVJvdW5kZWRSZWN0KFJFQ1lDTEVfUE9TLnggLSA2MiwgUkVDWUNMRV9QT1MueSArIDUyLCAxMjQsIDI0LCA4KTtcbiAgICBjb25zdCByZWN5Y2xlTGFiZWwgPSB0aGlzLmFkZC50ZXh0KFJFQ1lDTEVfUE9TLngsIFJFQ1lDTEVfUE9TLnkgKyA2NCwgJ1JFQ1lDTEUgSE9QUEVSJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2E3ZjNkMCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoW3RoaXMucmVjeWNsZUdsb3csIHRoaXMucmVjeWNsZVNwcml0ZSwgcmVjeWNsZUxhYmVsQmcsIHJlY3ljbGVMYWJlbF0pO1xuXG4gICAgLy8gV2FybmluZyBsaWdodHNcbiAgICB0aGlzLndhcm5pbmdTcHJpdGVzID0gW107XG4gICAgdGhpcy53YXJuaW5nR2xvd3MgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHBvcyBvZiBXQVJOSU5HX1BPU0lUSU9OUykge1xuICAgICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmNpcmNsZShwb3MueCwgcG9zLnkgLSAxNiwgNjIsIDB4ZmYyMjIyLCAwKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHBvcy54LCBwb3MueSwgJ3dhcm5pbmdfbGlnaHQnKS5zZXRPcmlnaW4oMC41LCAwLjcyKS5zZXRTY2FsZSgwLjMyKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKFtnbG93LCBzcHJpdGVdKTtcbiAgICAgIHRoaXMud2FybmluZ0dsb3dzLnB1c2goZ2xvdyk7XG4gICAgICB0aGlzLndhcm5pbmdTcHJpdGVzLnB1c2goc3ByaXRlKTtcbiAgICB9XG5cbiAgICAvLyBCdWlsZCAzIGlucHV0IGxhbmVzXG4gICAgdGhpcy5sYW5lcyA9IExBTkVfTEFZT1VULm1hcCgoY2ZnLCBpZHgpID0+IHRoaXMuY3JlYXRlTGFuZVZpc3VhbChpZHgsIGNmZykpO1xuXG4gICAgLy8gQ2VudHJhbCBBc3NlbWJsZXIgTWFjaGluZVxuICAgIHRoaXMuYXNzZW1ibGVyR2xvdyA9IHRoaXMuYWRkLmNpcmNsZShBU1NFTUJMRVJfUE9TLngsIEFTU0VNQkxFUl9QT1MueSArIDgsIDkyLCAweDM4YmRmOCwgMC4wKTtcbiAgICB0aGlzLmFzc2VtYmxlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKEFTU0VNQkxFUl9QT1MueCwgQVNTRU1CTEVSX1BPUy55LCAnYXNzZW1ibGVyJykuc2V0T3JpZ2luKDAuNSwgMC42KS5zZXRTY2FsZSgwLjQ2KTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbdGhpcy5hc3NlbWJsZXJHbG93LCB0aGlzLmFzc2VtYmxlclNwcml0ZV0pO1xuXG4gICAgLy8gT3V0cHV0IHNoaXBwaW5nIHpvbmUgY291bnRlclxuICAgIGNvbnN0IHNoaXBCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc2hpcEJnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC44OCk7XG4gICAgc2hpcEJnLmZpbGxSb3VuZGVkUmVjdChPVVRQVVRfQkVMVC5lbmRYIC0gNTgsIE9VVFBVVF9CRUxULmVuZFkgKyAyNiwgMTE2LCA0NCwgMTApO1xuICAgIHNoaXBCZy5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuOSk7XG4gICAgc2hpcEJnLnN0cm9rZVJvdW5kZWRSZWN0KE9VVFBVVF9CRUxULmVuZFggLSA1OCwgT1VUUFVUX0JFTFQuZW5kWSArIDI2LCAxMTYsIDQ0LCAxMCk7XG4gICAgY29uc3Qgc2hpcFRpdGxlID0gdGhpcy5hZGQudGV4dChPVVRQVVRfQkVMVC5lbmRYLCBPVVRQVVRfQkVMVC5lbmRZICsgMzcsICdZSUVMRCBQUk9EVUNFRCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICBjb2xvcjogJyM5M2M1ZmQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc2hpcHBpbmdDb3VudGVyVGV4dCA9IHRoaXMuYWRkLnRleHQoT1VUUFVUX0JFTFQuZW5kWCwgT1VUUFVUX0JFTFQuZW5kWSArIDU1LCAnMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKFtzaGlwQmcsIHNoaXBUaXRsZSwgdGhpcy5zaGlwcGluZ0NvdW50ZXJUZXh0XSk7XG5cbiAgICAvLyBTdXBlcnZpc29yIGNoYXJhY3RlciBpbiBsb3dlci1sZWZ0IGZvcmVncm91bmRcbiAgICB0aGlzLnN1cGVydmlzb3JTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShTVVBFUlZJU09SX1BPUy54LCBTVVBFUlZJU09SX1BPUy55LCAnc3VwZXJ2aXNvcicpLnNldE9yaWdpbigwLjUsIDAuODUpLnNldFNjYWxlKDAuNTIpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMuc3VwZXJ2aXNvclNwcml0ZSk7XG5cbiAgICAvLyBHaWFudCBHbG93aW5nIFF1ZXN0aW9uIE1hcmsgKD8pIG92ZXJsYXkgYWJvdmUgZGVwbGV0ZWQgbGltaXRpbmcgcmVhY3RhbnQgc2xvdFxuICAgIHRoaXMucXVlc3Rpb25Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5xdWVzdGlvbkhhbG8gPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNDgsIDB4ZWY0NDQ0LCAwLjM1KTtcbiAgICBjb25zdCBxdWVzdGlvblJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMzgsIDB4ZmVmMDhhLCAwLjk1KS5zZXRTdHJva2VTdHlsZSg1LCAweGRjMjYyNik7XG4gICAgdGhpcy5xdWVzdGlvblRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDIsICc/Jywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzU4cHgnLFxuICAgICAgY29sb3I6ICcjYjkxYzFjJyxcbiAgICAgIHN0cm9rZTogJyNmZmZmZmYnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IHFTdWJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcVN1YkJnLmZpbGxTdHlsZSgweDk5MWIxYiwgMC45NSk7XG4gICAgcVN1YkJnLmZpbGxSb3VuZGVkUmVjdCgtNTgsIDM4LCAxMTYsIDIyLCA4KTtcbiAgICBjb25zdCBxU3ViVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgNDksICdFTVBUWSEgMCBMRUZUJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci5hZGQoW3RoaXMucXVlc3Rpb25IYWxvLCBxdWVzdGlvblJpbmcsIHRoaXMucXVlc3Rpb25UZXh0LCBxU3ViQmcsIHFTdWJUZXh0XSk7XG4gICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5DaXJjbGUoMCwgMCwgNTIpLFxuICAgICAgUGhhc2VyLkdlb20uQ2lyY2xlLkNvbnRhaW5zXG4gICAgKTtcbiAgICB0aGlzLnF1ZXN0aW9uQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnaGFsdGVkJykge1xuICAgICAgICB0aGlzLmRpc21pc3NBbGFybSgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMucXVlc3Rpb25Db250YWluZXIpO1xuXG4gICAgLy8gRmxvYXRpbmcgRW5lcmd5IFN1cmdlIGJhbm5lciBpbi13b3JsZFxuICAgIHRoaXMuc3VyZ2VCYW5uZXJUZXh0ID0gdGhpcy5hZGQudGV4dChBU1NFTUJMRVJfUE9TLngsIC0yMTAsICdcdTI2QTEgRU5FUkdZIFNVUkdFISAyeCBBUk0gU1BFRUQhIFx1MjZBMScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICBzdHJva2U6ICcjMGM0YTZlJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLnN1cmdlQmFubmVyVGV4dCk7XG5cbiAgICAvLyBMb2FkIGluaXRpYWwgc2hpZnQgdmlzdWFsc1xuICAgIHRoaXMubG9hZFNoaWZ0KDAsIGZhbHNlKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVMYW5lVmlzdWFsKFxuICAgIGluZGV4OiBudW1iZXIsXG4gICAgY2ZnOiB0eXBlb2YgTEFORV9MQVlPVVRbbnVtYmVyXVxuICApOiBMYW5lVmlzdWFsIHtcbiAgICAvLyBSb2JvdGljIGFybSBiZWhpbmQvYmVzaWRlIGNyYXRlXG4gICAgY29uc3QgYXJtQXVyYSA9IHRoaXMuYWRkLmNpcmNsZShjZmcuYXJtWCwgY2ZnLmFybVkgKyAxMiwgNTIsIDB4MzhiZGY4LCAwLjApO1xuICAgIGNvbnN0IGFybVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKGNmZy5hcm1YLCBjZmcuYXJtWSwgJ3JvYm90X2FybV93b3JrJywgMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjY1KVxuICAgICAgLnNldFNjYWxlKDAuMzApO1xuXG4gICAgLy8gU3VwcGx5IGNyYXRlXG4gICAgY29uc3QgY3JhdGVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGNmZy5jcmF0ZVgsIGNmZy5jcmF0ZVksICdjcmF0ZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC42MilcbiAgICAgIC5zZXRTY2FsZSgwLjQyKTtcblxuICAgIC8vIFN0YWNrIG9mIG1pbmkgcmVhY3RhbnQgaWNvbnMgaW5zaWRlIGNyYXRlXG4gICAgY29uc3Qgc3RhY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY2ZnLmNyYXRlWCwgY2ZnLmNyYXRlWSAtIDE0KTtcblxuICAgIC8vIENyaXNwIGludmVudG9yeSBjb3VudGVyIHBsYXF1ZSBiZWxvdy9sZWZ0IG9mIGNyYXRlXG4gICAgY29uc3QgY291bnRlckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBweCA9IGNmZy5jcmF0ZVggLSA1ODtcbiAgICBjb25zdCBweSA9IGNmZy5jcmF0ZVkgKyAyNjtcbiAgICBjb3VudGVyQmcuZmlsbFN0eWxlKDB4MWUyOTNiLCAwLjk0KTtcbiAgICBjb3VudGVyQmcuZmlsbFJvdW5kZWRSZWN0KHB4LCBweSwgMTE2LCAzNiwgOSk7XG4gICAgY291bnRlckJnLmxpbmVTdHlsZSgyLCAweGZiYmYyNCwgMC45NSk7XG4gICAgY291bnRlckJnLnN0cm9rZVJvdW5kZWRSZWN0KHB4LCBweSwgMTE2LCAzNiwgOSk7XG5cbiAgICBjb25zdCBjb3VudGVySWNvbiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UocHggKyAxOCwgcHkgKyAxOCwgJ2luZ19icmVhZCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTY2FsZSgwLjExKTtcblxuICAgIGNvbnN0IGNvdW50ZXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChweCArIDM0LCBweSArIDksICdCUkVBRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgY291bnRlclZhbHVlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHB4ICsgMTA2LCBweSArIDIwLCAnOCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgLy8gRXhjZXNzIHBpbGUgY29udGFpbmVyIChhcHBlYXJzIGJlc2lkZSBjcmF0ZSB3aGVuIGhhbHRlZCB3aXRoIGxlZnRvdmVyIHN0b2NrKVxuICAgIGNvbnN0IGV4WCA9IGNmZy5jcmF0ZVggKyA5NDtcbiAgICBjb25zdCBleFkgPSBjZmcuY3JhdGVZICsgNTI7XG4gICAgY29uc3QgZXhjZXNzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGV4WCwgZXhZKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBleGNlc3NSaW5nID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDQwLCAweDEwYjk4MSwgMC4zNCkuc2V0U3Ryb2tlU3R5bGUoMy41LCAweDM0ZDM5OSk7XG4gICAgY29uc3QgZXhjZXNzUGlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZXhjZXNzUGlsbC5maWxsU3R5bGUoMHgwNjVmNDYsIDAuOTYpO1xuICAgIGV4Y2Vzc1BpbGwuZmlsbFJvdW5kZWRSZWN0KC01NCwgMjQsIDEwOCwgMjIsIDgpO1xuICAgIGV4Y2Vzc1BpbGwubGluZVN0eWxlKDIsIDB4NmVlN2I3LCAxKTtcbiAgICBleGNlc3NQaWxsLnN0cm9rZVJvdW5kZWRSZWN0KC01NCwgMjQsIDEwOCwgMjIsIDgpO1xuICAgIGNvbnN0IGV4Y2Vzc0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDM1LCAnKzIgRVhDRVNTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZWNmZGY1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBleGNlc3NJdGVtczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgICBjb25zdCBvZmZzZXRzID0gW1xuICAgICAgeyB4OiAtMTQsIHk6IDUgfSxcbiAgICAgIHsgeDogMTQsIHk6IDUgfSxcbiAgICAgIHsgeDogMCwgeTogLTExIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IG9mZiBvZiBvZmZzZXRzKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZC5pbWFnZShvZmYueCwgb2ZmLnksICdpbmdfYnJlYWQnKS5zZXRTY2FsZSgwLjE3KTtcbiAgICAgIGV4Y2Vzc0l0ZW1zLnB1c2goaW1nKTtcbiAgICB9XG4gICAgZXhjZXNzQ29udGFpbmVyLmFkZChbZXhjZXNzUmluZywgLi4uZXhjZXNzSXRlbXMsIGV4Y2Vzc1BpbGwsIGV4Y2Vzc0xhYmVsXSk7XG5cbiAgICBjb25zdCBleGNlc3NIaXRab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKGV4WCwgZXhZICsgOCwgMTIwLCA5MilcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBleGNlc3NIaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IHNwZWMgPSB0aGlzLnNoaWZ0LnJlYWN0YW50c1tpbmRleF07XG4gICAgICBpZiAoc3BlYykge1xuICAgICAgICB0aGlzLnJlY3ljbGVQaWxlKHNwZWMuaWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoW1xuICAgICAgYXJtQXVyYSxcbiAgICAgIGFybVNwcml0ZSxcbiAgICAgIGNyYXRlU3ByaXRlLFxuICAgICAgc3RhY2tDb250YWluZXIsXG4gICAgICBjb3VudGVyQmcsXG4gICAgICBjb3VudGVySWNvbixcbiAgICAgIGNvdW50ZXJMYWJlbCxcbiAgICAgIGNvdW50ZXJWYWx1ZSxcbiAgICAgIGV4Y2Vzc0NvbnRhaW5lcixcbiAgICAgIGV4Y2Vzc0hpdFpvbmUsXG4gICAgXSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgaW5kZXgsXG4gICAgICAuLi5jZmcsXG4gICAgICBjcmF0ZVNwcml0ZSxcbiAgICAgIGFybVNwcml0ZSxcbiAgICAgIGFybUF1cmEsXG4gICAgICBzdGFja0NvbnRhaW5lcixcbiAgICAgIGNvdW50ZXJCZyxcbiAgICAgIGNvdW50ZXJMYWJlbCxcbiAgICAgIGNvdW50ZXJWYWx1ZSxcbiAgICAgIGNvdW50ZXJJY29uLFxuICAgICAgZXhjZXNzQ29udGFpbmVyLFxuICAgICAgZXhjZXNzUmluZyxcbiAgICAgIGV4Y2Vzc0xhYmVsLFxuICAgICAgZXhjZXNzSXRlbXMsXG4gICAgICBleGNlc3NIaXRab25lLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2V0VGFibGV0RG9ja2VkKGRvY2tlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGFibGV0RG9ja2VkRGVza3RvcCA9IGRvY2tlZDtcbiAgICBpZiAodGhpcy5zY2FsZSkge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLndvcmxkQ29udGFpbmVyKSByZXR1cm47XG4gICAgY29uc3QgaXNEZXNrdG9wRG9ja2VkID0gdyA+PSA5MjAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnRhYmxldERvY2tlZERlc2t0b3A7XG4gICAgY29uc3QgdXNhYmxlVyA9IGlzRGVza3RvcERvY2tlZCA/IHcgLSAzNTUgOiB3O1xuICAgIGNvbnN0IHRvcFNhZmUgPSA2ODtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjYwLCBoIC0gdG9wU2FmZSk7XG5cbiAgICBjb25zdCBkZXNpZ25XID0gMTA0MDtcbiAgICBjb25zdCBkZXNpZ25IID0gNTYwO1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4odXNhYmxlVyAvIGRlc2lnblcsIHVzYWJsZUggLyBkZXNpZ25IKTtcbiAgICBjb25zdCBjbGFtcGVkU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChzY2FsZSwgMC40OCwgMS4zNSk7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLnNldFNjYWxlKGNsYW1wZWRTY2FsZSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgIHVzYWJsZVcgKiAwLjUyLFxuICAgICAgdG9wU2FmZSArIHVzYWJsZUggKiAwLjUwXG4gICAgKTtcblxuICAgIC8vIEVuc3VyZSBiYWNrZ3JvdW5kIGNvdmVycyBlbnRpcmUgdmlld3BvcnQgZXZlbiBvbiB1bHRyYXdpZGUvdGFsbCBhc3BlY3QgcmF0aW9zXG4gICAgY29uc3QgbmVlZGVkQmdXID0gKHcgLyBjbGFtcGVkU2NhbGUpICogMS4zNTtcbiAgICBjb25zdCBuZWVkZWRCZ0ggPSAoaCAvIGNsYW1wZWRTY2FsZSkgKiAxLjM1O1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCgwLjg2LCBuZWVkZWRCZ1cgLyAyMDQ4LCBuZWVkZWRCZ0ggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0UnVuU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGhhc2UgPSAncHJlZGljdCc7XG4gICAgdGhpcy5zaGlmdEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnByb2R1Y2VkQ291bnQgPSAwO1xuICAgIHRoaXMuZW5lcmd5U3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmVuZXJneVN1cmdlRWFybmVkVGhpc1NoaWZ0ID0gZmFsc2U7XG4gICAgdGhpcy5wcmVkaWN0aW9uc1RvdGFsID0gMDtcbiAgICB0aGlzLnByZWRpY3Rpb25zUGVyZmVjdCA9IDA7XG4gICAgdGhpcy50b3RhbFByb2R1Y3RzTWFkZSA9IDA7XG4gICAgdGhpcy50b3RhbEV4Y2Vzc1JlY3ljbGVkID0gMDtcbiAgICB0aGlzLnNoaWZ0UmVjeWNsZUJvbnVzID0gMDtcbiAgICB0aGlzLmxhc3RPdXRjb21lID0gbnVsbDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjYpO1xuICAgIHRoaXMucmVzZXRSdW5TdGF0ZSgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubG9hZFNoaWZ0KDAsIHRydWUpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGxvYWRTaGlmdChpbmRleDogbnVtYmVyLCBlbWl0ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuc2hpZnRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuc2hpZnQgPSBTSElGVFNbaW5kZXhdO1xuICAgIHRoaXMuc29sdXRpb24gPSBjb21wdXRlU3RvaWNoaW9tZXRyeSh0aGlzLnNoaWZ0KTtcbiAgICB0aGlzLnBoYXNlID0gJ3ByZWRpY3QnO1xuICAgIHRoaXMucHJvZHVjZWRDb3VudCA9IDA7XG4gICAgdGhpcy5iYXRjaGVzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLmJhdGNoVGltZXIgPSAwO1xuICAgIHRoaXMuc2hpZnRSZWN5Y2xlQm9udXMgPSAwO1xuICAgIHRoaXMuZW5lcmd5U3VyZ2VFYXJuZWRUaGlzU2hpZnQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RPdXRjb21lID0gbnVsbDtcbiAgICB0aGlzLmhhbHRCdXp6ZXJQbGF5ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlY3ljbGVkUGlsZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNsZWFyTW92aW5nSXRlbXMoKTtcblxuICAgIHRoaXMucmVtYWluaW5nU3RvY2sgPSB7fTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5zaGlmdC5yZWFjdGFudHMpIHtcbiAgICAgIHRoaXMucmVtYWluaW5nU3RvY2tbci5pZF0gPSByLnN0YXJ0U3RvY2s7XG4gICAgfVxuXG4gICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNoaXBwaW5nQ291bnRlclRleHQuc2V0VGV4dCgnMCcpO1xuICAgIHRoaXMuc3VyZ2VCYW5uZXJUZXh0LnNldFZpc2libGUodGhpcy5lbmVyZ3lTdXJnZUFjdGl2ZSk7XG5cbiAgICAvLyBVcGRhdGUgZWFjaCBsYW5lJ3MgY3JhdGUgY29udGVudHMgYW5kIGNvdW50ZXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGFuZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGxhbmUgPSB0aGlzLmxhbmVzW2ldO1xuICAgICAgY29uc3Qgc3BlYyA9IHRoaXMuc2hpZnQucmVhY3RhbnRzW2ldO1xuICAgICAgbGFuZS5jb3VudGVySWNvbi5zZXRUZXh0dXJlKHNwZWMuc3ByaXRlS2V5KTtcbiAgICAgIGxhbmUuY291bnRlckxhYmVsLnNldFRleHQoc3BlYy5uYW1lLnRvVXBwZXJDYXNlKCkpO1xuICAgICAgbGFuZS5leGNlc3NDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBsYW5lLmV4Y2Vzc0hpdFpvbmUuZGlzYWJsZUludGVyYWN0aXZlKCk7XG4gICAgICBsYW5lLmFybVNwcml0ZS5zdG9wKCk7XG4gICAgICBsYW5lLmFybVNwcml0ZS5zZXRGcmFtZSgwKTtcbiAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBsYW5lLmV4Y2Vzc0l0ZW1zKSB7XG4gICAgICAgIGl0ZW0uc2V0VGV4dHVyZShzcGVjLnNwcml0ZUtleSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZnJlc2hMYW5lU3RvY2tWaXN1YWwoaSk7XG4gICAgfVxuXG4gICAgaWYgKGVtaXQpIHtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTGFuZVN0b2NrVmlzdWFsKGxhbmVJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGxhbmUgPSB0aGlzLmxhbmVzW2xhbmVJZHhdO1xuICAgIGNvbnN0IHNwZWMgPSB0aGlzLnNoaWZ0LnJlYWN0YW50c1tsYW5lSWR4XTtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMucmVtYWluaW5nU3RvY2tbc3BlYy5pZF0gPz8gMDtcblxuICAgIGxhbmUuY291bnRlclZhbHVlLnNldFRleHQoU3RyaW5nKGNvdW50KSk7XG4gICAgaWYgKGNvdW50ID09PSAwKSB7XG4gICAgICBsYW5lLmNvdW50ZXJWYWx1ZS5zZXRDb2xvcignI2Y4NzE3MScpO1xuICAgIH0gZWxzZSBpZiAoY291bnQgPCBzcGVjLmNvZWZmKSB7XG4gICAgICBsYW5lLmNvdW50ZXJWYWx1ZS5zZXRDb2xvcignI2ZiOTIzYycpO1xuICAgIH0gZWxzZSB7XG4gICAgICBsYW5lLmNvdW50ZXJWYWx1ZS5zZXRDb2xvcignI2ZlZjA4YScpO1xuICAgIH1cblxuICAgIC8vIFBvcHVsYXRlIHZpc3VhbCBtaW5pLWl0ZW1zIGluc2lkZSB0aGUgY3JhdGVcbiAgICBsYW5lLnN0YWNrQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB2aXNpYmxlSWNvbnMgPSBNYXRoLm1pbihjb3VudCwgNik7XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCB2aXNpYmxlSWNvbnM7IGsrKykge1xuICAgICAgY29uc3QgY29sID0gayAlIDM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGsgLyAzKTtcbiAgICAgIGNvbnN0IGl4ID0gKGNvbCAtIDEpICogMTQ7XG4gICAgICBjb25zdCBpeSA9IDYgLSByb3cgKiAxMjtcbiAgICAgIGNvbnN0IG1pbmkgPSB0aGlzLmFkZC5pbWFnZShpeCwgaXksIHNwZWMuc3ByaXRlS2V5KS5zZXRTY2FsZSgwLjExKTtcbiAgICAgIGxhbmUuc3RhY2tDb250YWluZXIuYWRkKG1pbmkpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRQcmVkaWN0aW9uKGxpbWl0aW5nSWQ6IFJlYWN0YW50SWQsIHByZWRpY3RlZFlpZWxkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAncHJlZGljdCcpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuXG4gICAgY29uc3QgbGltaXRpbmdDb3JyZWN0ID0gbGltaXRpbmdJZCA9PT0gdGhpcy5zb2x1dGlvbi5saW1pdGluZ0lkO1xuICAgIGNvbnN0IHlpZWxkQ29ycmVjdCA9IHByZWRpY3RlZFlpZWxkID09PSB0aGlzLnNvbHV0aW9uLnRoZW9yZXRpY2FsWWllbGQ7XG5cbiAgICBsZXQgYm9udXNQcm9maXQgPSAwO1xuICAgIGlmIChsaW1pdGluZ0NvcnJlY3QgJiYgeWllbGRDb3JyZWN0KSB7XG4gICAgICBib251c1Byb2ZpdCA9IDI1MDtcbiAgICAgIHRoaXMucHJlZGljdGlvbnNQZXJmZWN0ICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NvcnJlY3QnLCAwLjgpO1xuICAgIH0gZWxzZSBpZiAobGltaXRpbmdDb3JyZWN0IHx8IHlpZWxkQ29ycmVjdCkge1xuICAgICAgYm9udXNQcm9maXQgPSAxMDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NvaW4nLCAwLjcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBib251c1Byb2ZpdCA9IDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dyb25nJywgMC43KTtcbiAgICB9XG5cbiAgICB0aGlzLnByZWRpY3Rpb25zVG90YWwgKz0gMTtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzUHJvZml0O1xuICAgIHRoaXMubGFzdE91dGNvbWUgPSB7XG4gICAgICBsaW1pdGluZ0NvcnJlY3QsXG4gICAgICB5aWVsZENvcnJlY3QsXG4gICAgICBib251c1Byb2ZpdCxcbiAgICAgIGxpbWl0aW5nSWQsXG4gICAgICBwcmVkaWN0ZWRZaWVsZCxcbiAgICAgIGFjdHVhbExpbWl0aW5nSWQ6IHRoaXMuc29sdXRpb24ubGltaXRpbmdJZCxcbiAgICAgIGFjdHVhbFlpZWxkOiB0aGlzLnNvbHV0aW9uLnRoZW9yZXRpY2FsWWllbGQsXG4gICAgfTtcblxuICAgIGlmIChib251c1Byb2ZpdCA+IDApIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIFNVUEVSVklTT1JfUE9TLnggKyAyNSxcbiAgICAgICAgU1VQRVJWSVNPUl9QT1MueSAtIDEyNSxcbiAgICAgICAgbGltaXRpbmdDb3JyZWN0ICYmIHlpZWxkQ29ycmVjdCA/IGBQRVJGRUNUISArJCR7Ym9udXNQcm9maXR9YCA6IGBQQVJUSUFMICskJHtib251c1Byb2ZpdH1gLFxuICAgICAgICAnI2ZkZTA0NydcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdydW5uaW5nJztcbiAgICB0aGlzLmJhdGNoVGltZXIgPSAwLjI1OyAvLyBTdGFydCBmaXJzdCBiYXRjaCBxdWlja2x5XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcnVuT25lQmF0Y2goKTogdm9pZCB7XG4gICAgY29uc3QgY2FuUnVuID0gdGhpcy5zaGlmdC5yZWFjdGFudHMuZXZlcnkoXG4gICAgICAocikgPT4gKHRoaXMucmVtYWluaW5nU3RvY2tbci5pZF0gPz8gMCkgPj0gci5jb2VmZlxuICAgICk7XG4gICAgaWYgKCFjYW5SdW4pIHtcbiAgICAgIHRoaXMudHJpZ2dlckxpbWl0aW5nSGFsdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheSgnYXJtJywgMC40NSk7XG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5lbmVyZ3lTdXJnZUFjdGl2ZSA/IDIuMCA6IDEuMDtcblxuICAgIC8vIERlZHVjdCByZWFjdGFudCBzdG9jayAmIGFuaW1hdGUgZWFjaCByb2JvdGljIGFybSArIHJlYWN0YW50cyBtb3ZpbmcgYWxvbmcgaW5wdXQgYmVsdHNcbiAgICB0aGlzLnNoaWZ0LnJlYWN0YW50cy5mb3JFYWNoKChzcGVjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGxhbmUgPSB0aGlzLmxhbmVzW2lkeF07XG4gICAgICB0aGlzLnJlbWFpbmluZ1N0b2NrW3NwZWMuaWRdID0gTWF0aC5tYXgoMCwgKHRoaXMucmVtYWluaW5nU3RvY2tbc3BlYy5pZF0gPz8gMCkgLSBzcGVjLmNvZWZmKTtcbiAgICAgIHRoaXMucmVmcmVzaExhbmVTdG9ja1Zpc3VhbChpZHgpO1xuXG4gICAgICBsYW5lLmFybVNwcml0ZS5wbGF5KHtcbiAgICAgICAga2V5OiAnYXJtX3BpY2tfY3ljbGUnLFxuICAgICAgICBmcmFtZVJhdGU6IDE2ICogc3BlZWRNdWx0LFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IHZpc3VhbENvdW50ID0gTWF0aC5taW4oc3BlYy5jb2VmZiwgMyk7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHZpc3VhbENvdW50OyBjKyspIHtcbiAgICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UobGFuZS5iZWx0U3RhcnRYLCBsYW5lLmJlbHRTdGFydFksIHNwZWMuc3ByaXRlS2V5KVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjE0KTtcbiAgICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoc3ByaXRlKTtcbiAgICAgICAgdGhpcy5tb3ZpbmdJdGVtcy5wdXNoKHtcbiAgICAgICAgICBzcHJpdGUsXG4gICAgICAgICAgc3RhcnRYOiBsYW5lLmJlbHRTdGFydFggLSBjICogMTQsXG4gICAgICAgICAgc3RhcnRZOiBsYW5lLmJlbHRTdGFydFkgLSBjICogNCxcbiAgICAgICAgICBlbmRYOiBsYW5lLmJlbHRFbmRYLFxuICAgICAgICAgIGVuZFk6IGxhbmUuYmVsdEVuZFksXG4gICAgICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICAgICAgc3BlZWQ6IDEuNDUgKiBzcGVlZE11bHQsXG4gICAgICAgICAgYXJjSGVpZ2h0OiAxMCxcbiAgICAgICAgICBraW5kOiAncmVhY3RhbnQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEFmdGVyIHJlYWN0YW50cyByZWFjaCBhc3NlbWJsZXIsIHNwYXduIGZpbmlzaGVkIHByb2R1Y3QocylcbiAgICBjb25zdCBwcm9kS2V5ID0gdGhpcy5zaGlmdC5wcm9kdWN0S2luZCA9PT0gJ3NhbmR3aWNoJyA/ICdzYW5kd2ljaCcgOiAndGFibGV0JztcbiAgICBjb25zdCBwcm9kQ291bnQgPSB0aGlzLnNoaWZ0LnByb2R1Y3RDb2VmZjtcblxuICAgIGZvciAobGV0IHAgPSAwOyBwIDwgcHJvZENvdW50OyBwKyspIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShPVVRQVVRfQkVMVC5zdGFydFgsIE9VVFBVVF9CRUxULnN0YXJ0WSwgcHJvZEtleSlcbiAgICAgICAgLnNldFNjYWxlKDAuMTgpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNwcml0ZSk7XG5cbiAgICAgIC8vIERlbGF5IHByb2R1Y3QgYXBwZWFyYW5jZSBzbGlnaHRseSB1bnRpbCByZWFjdGFudHMgYXJyaXZlXG4gICAgICBjb25zdCBzdGFydE9mZnNldCA9IC0oMC41NSArIHAgKiAwLjE4KTtcbiAgICAgIHRoaXMubW92aW5nSXRlbXMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgc3RhcnRYOiBPVVRQVVRfQkVMVC5zdGFydFgsXG4gICAgICAgIHN0YXJ0WTogT1VUUFVUX0JFTFQuc3RhcnRZLFxuICAgICAgICBlbmRYOiBPVVRQVVRfQkVMVC5lbmRYLFxuICAgICAgICBlbmRZOiBPVVRQVVRfQkVMVC5lbmRZLFxuICAgICAgICBwcm9ncmVzczogc3RhcnRPZmZzZXQsXG4gICAgICAgIHNwZWVkOiAxLjE1ICogc3BlZWRNdWx0LFxuICAgICAgICBhcmNIZWlnaHQ6IDE0LFxuICAgICAgICBraW5kOiAncHJvZHVjdCcsXG4gICAgICAgIG9uQXJyaXZlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5wcm9kdWNlZENvdW50ICs9IDE7XG4gICAgICAgICAgdGhpcy50b3RhbFByb2R1Y3RzTWFkZSArPSAxO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gdGhpcy5zaGlmdC51bml0UHJpY2U7XG4gICAgICAgICAgdGhpcy5zaGlwcGluZ0NvdW50ZXJUZXh0LnNldFRleHQoU3RyaW5nKHRoaXMucHJvZHVjZWRDb3VudCkpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncHJvZHVjZScsIDAuNTUpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgICBPVVRQVVRfQkVMVC5lbmRYLFxuICAgICAgICAgICAgT1VUUFVUX0JFTFQuZW5kWSAtIDIyLFxuICAgICAgICAgICAgYCskJHt0aGlzLnNoaWZ0LnVuaXRQcmljZX1gLFxuICAgICAgICAgICAgJyM4NmVmYWMnXG4gICAgICAgICAgKTtcbiAgICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHNxdWFzaCBib3VuY2Ugb24gYXNzZW1ibGVyXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXNzZW1ibGVyU3ByaXRlLFxuICAgICAgc2NhbGVYOiAwLjQ5LFxuICAgICAgc2NhbGVZOiAwLjQzLFxuICAgICAgZHVyYXRpb246IE1hdGgucm91bmQoMTQwIC8gc3BlZWRNdWx0KSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5iYXRjaGVzQ29tcGxldGVkICs9IDE7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckxpbWl0aW5nSGFsdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2hhbHRlZCcgfHwgdGhpcy5waGFzZSA9PT0gJ3JlY3ljbGluZycgfHwgdGhpcy5waGFzZSA9PT0gJ3N1bW1hcnknKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMucGhhc2UgPSAnaGFsdGVkJztcbiAgICB0aGlzLndhcm5pbmdGbGFzaFRpbWUgPSAwO1xuXG4gICAgLy8gQ29uc3VtZSBlbmVyZ3kgc3VyZ2UgYWZ0ZXIgdGhlIGJvb3N0ZWQgc2hpZnQgY29tcGxldGVzIGl0cyBydW5cbiAgICBpZiAodGhpcy5lbmVyZ3lTdXJnZUFjdGl2ZSkge1xuICAgICAgdGhpcy5lbmVyZ3lTdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zdXJnZUJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmhhbHRCdXp6ZXJQbGF5ZWQpIHtcbiAgICAgIHRoaXMuaGFsdEJ1enplclBsYXllZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2J1enplcicsIDAuOCk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gZ2lhbnQgZ2xvd2luZyAnPycgb3ZlciB0aGUgZGVwbGV0ZWQgbGltaXRpbmcgcmVhY3RhbnQgc2xvdFxuICAgIGNvbnN0IGxpbWl0aW5nSWR4ID0gdGhpcy5zaGlmdC5yZWFjdGFudHMuZmluZEluZGV4KChyKSA9PiByLmlkID09PSB0aGlzLnNvbHV0aW9uLmxpbWl0aW5nSWQpO1xuICAgIGNvbnN0IGxpbUxhbmUgPSB0aGlzLmxhbmVzW01hdGgubWF4KDAsIGxpbWl0aW5nSWR4KV07XG4gICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci5zZXRQb3NpdGlvbihsaW1MYW5lLmNyYXRlWCwgbGltTGFuZS5jcmF0ZVkgLSA4Mik7XG4gICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci5zZXRTY2FsZSgwLjEpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucXVlc3Rpb25Db250YWluZXIsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIFJldmVhbCBleGNlc3MgcmVhY3RhbnQgcGlsZXMgZm9yIGFueSByZW1haW5pbmcgc3RvY2sgPiAwXG4gICAgdGhpcy5yZXZlYWxFeGNlc3NQaWxlcygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJldmVhbEV4Y2Vzc1BpbGVzKCk6IHZvaWQge1xuICAgIHRoaXMuc2hpZnQucmVhY3RhbnRzLmZvckVhY2goKHNwZWMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcmVtID0gdGhpcy5yZW1haW5pbmdTdG9ja1tzcGVjLmlkXSA/PyAwO1xuICAgICAgY29uc3QgbGFuZSA9IHRoaXMubGFuZXNbaWR4XTtcbiAgICAgIGlmIChyZW0gPiAwICYmICF0aGlzLnJlY3ljbGVkUGlsZXMuaGFzKHNwZWMuaWQpKSB7XG4gICAgICAgIGxhbmUuZXhjZXNzTGFiZWwuc2V0VGV4dChgKyR7cmVtfSBFWENFU1NgKTtcbiAgICAgICAgbGFuZS5leGNlc3NDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgwLjg1KTtcbiAgICAgICAgbGFuZS5leGNlc3NIaXRab25lLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBsYW5lLmV4Y2Vzc0NvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZTogMSxcbiAgICAgICAgICBkdXJhdGlvbjogMjAwLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGxhbmUuZXhjZXNzQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBsYW5lLmV4Y2Vzc0hpdFpvbmUuZGlzYWJsZUludGVyYWN0aXZlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc0FsYXJtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnaGFsdGVkJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjYpO1xuICAgIHRoaXMucGhhc2UgPSAncmVjeWNsaW5nJztcbiAgICB0aGlzLnF1ZXN0aW9uQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gSWYgdGhlcmUgaGFwcGVuIHRvIGJlIDAgZXhjZXNzIHBpbGVzLCBnbyBkaXJlY3RseSB0byBzdW1tYXJ5XG4gICAgaWYgKHRoaXMuZ2V0RXhjZXNzUGlsZXNSZW1haW5pbmcoKSA9PT0gMCkge1xuICAgICAgdGhpcy5maW5pc2hTaGlmdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlY3ljbGVQaWxlKGlkOiBSZWFjdGFudElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2hhbHRlZCcgJiYgdGhpcy5waGFzZSAhPT0gJ3JlY3ljbGluZycpIHJldHVybjtcblxuICAgIC8vIENsaWNraW5nIGFuIGV4Y2VzcyBwaWxlIGRpcmVjdGx5IHdoaWxlIGhhbHRlZCBhbHNvIHNpbGVuY2VzIHRoZSBhbGFybVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaGFsdGVkJykge1xuICAgICAgdGhpcy5waGFzZSA9ICdyZWN5Y2xpbmcnO1xuICAgICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICBjb25zdCBpZHggPSB0aGlzLnNoaWZ0LnJlYWN0YW50cy5maW5kSW5kZXgoKHIpID0+IHIuaWQgPT09IGlkKTtcbiAgICBpZiAoaWR4IDwgMCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlbSA9IHRoaXMucmVtYWluaW5nU3RvY2tbaWRdID8/IDA7XG4gICAgaWYgKHJlbSA8PSAwIHx8IHRoaXMucmVjeWNsZWRQaWxlcy5oYXMoaWQpKSByZXR1cm47XG5cbiAgICB0aGlzLnJlY3ljbGVkUGlsZXMuYWRkKGlkKTtcbiAgICB0aGlzLnJlbWFpbmluZ1N0b2NrW2lkXSA9IDA7XG4gICAgdGhpcy50b3RhbEV4Y2Vzc1JlY3ljbGVkICs9IHJlbTtcbiAgICB0aGlzLnJlZnJlc2hMYW5lU3RvY2tWaXN1YWwoaWR4KTtcblxuICAgIGNvbnN0IGxhbmUgPSB0aGlzLmxhbmVzW2lkeF07XG4gICAgY29uc3Qgc3BlYyA9IHRoaXMuc2hpZnQucmVhY3RhbnRzW2lkeF07XG4gICAgbGFuZS5leGNlc3NDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgbGFuZS5leGNlc3NIaXRab25lLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuXG4gICAgY29uc3QgcGlsZUJvbnVzID0gcmVtICogMjU7XG4gICAgdGhpcy5zaGlmdFJlY3ljbGVCb251cyArPSBwaWxlQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBwaWxlQm9udXM7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjb2luJywgMC43NSk7XG5cbiAgICAvLyBMYXVuY2ggZXhjZXNzIHJlYWN0YW50IHNwcml0ZXMgaW4gYW4gYXJjIHRvIHRoZSBSZWN5Y2xpbmcgSG9wcGVyXG4gICAgY29uc3QgbGF1bmNoQ291bnQgPSBNYXRoLm1pbihyZW0sIDQpO1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgbGF1bmNoQ291bnQ7IGsrKykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGxhbmUuY3JhdGVYICsgODYsIGxhbmUuY3JhdGVZICsgMzgsIHNwZWMuc3ByaXRlS2V5KVxuICAgICAgICAuc2V0U2NhbGUoMC4xNSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcHJpdGUpO1xuICAgICAgdGhpcy5tb3ZpbmdJdGVtcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzdGFydFg6IGxhbmUuY3JhdGVYICsgODYgKyAoayAtIDEpICogMTAsXG4gICAgICAgIHN0YXJ0WTogbGFuZS5jcmF0ZVkgKyAzOCxcbiAgICAgICAgZW5kWDogUkVDWUNMRV9QT1MueCxcbiAgICAgICAgZW5kWTogUkVDWUNMRV9QT1MueSAtIDI0LFxuICAgICAgICBwcm9ncmVzczogLWsgKiAwLjEsXG4gICAgICAgIHNwZWVkOiAxLjksXG4gICAgICAgIGFyY0hlaWdodDogOTUsXG4gICAgICAgIGtpbmQ6ICdyZWN5Y2xlJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICBsYW5lLmNyYXRlWCArIDg2LFxuICAgICAgbGFuZS5jcmF0ZVkgKyAxMCxcbiAgICAgIGBSRUNZQ0xFRCEgKyQke3BpbGVCb251c31gLFxuICAgICAgJyM2ZWU3YjcnXG4gICAgKTtcblxuICAgIC8vIFB1bHNlIHJlY3ljbGUgaG9wcGVyXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucmVjeWNsZVNwcml0ZSxcbiAgICAgIHNjYWxlWDogMC40NixcbiAgICAgIHNjYWxlWTogMC4zOCxcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgLy8gQ2hlY2sgaWYgQUxMIGV4Y2VzcyBwaWxlcyBhcmUgbm93IHJlY3ljbGVkIC0+IFRyaWdnZXIgRU5FUkdZIFNVUkdFIVxuICAgIGlmICh0aGlzLmdldEV4Y2Vzc1BpbGVzUmVtYWluaW5nKCkgPT09IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckVuZXJneVN1cmdlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRW5lcmd5U3VyZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5lbmVyZ3lTdXJnZUFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5lbmVyZ3lTdXJnZUVhcm5lZFRoaXNTaGlmdCA9IHRydWU7XG4gICAgY29uc3Qgc3VyZ2VCb251cyA9IDEwMDtcbiAgICB0aGlzLnNoaWZ0UmVjeWNsZUJvbnVzICs9IHN1cmdlQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBzdXJnZUJvbnVzO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdrYWNoaW5nJywgMC44NSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzdXJnZScsIDAuNzUpO1xuXG4gICAgdGhpcy5zdXJnZUJhbm5lclRleHQuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgwLjMpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN1cmdlQmFubmVyVGV4dCxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDM2MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIFJFQ1lDTEVfUE9TLngsXG4gICAgICBSRUNZQ0xFX1BPUy55IC0gNzUsXG4gICAgICBgXHUyNkExIEVORVJHWSBTVVJHRSEgKyQke3N1cmdlQm9udXN9YCxcbiAgICAgICcjZmRlMDQ3J1xuICAgICk7XG5cbiAgICAvLyBDaGVlcmZ1bCBzdXBlcnZpc29yIGhvcFxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN1cGVydmlzb3JTcHJpdGUsXG4gICAgICB5OiBTVVBFUlZJU09SX1BPUy55IC0gMjQsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gQnJpZWYgY2VsZWJyYXRpb24gYmVhdCwgdGhlbiBvcGVuIHNoaWZ0IHN1bW1hcnlcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTUwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JlY3ljbGluZycpIHtcbiAgICAgICAgdGhpcy5maW5pc2hTaGlmdCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnc3VtbWFyeSc7XG4gICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IHByb2R1Y3RSZXZlbnVlID0gdGhpcy5wcm9kdWNlZENvdW50ICogdGhpcy5zaGlmdC51bml0UHJpY2U7XG4gICAgY29uc3QgcHJlZGljdGlvbkJvbnVzID0gdGhpcy5sYXN0T3V0Y29tZT8uYm9udXNQcm9maXQgPz8gMDtcbiAgICBjb25zdCB0b3RhbFNoaWZ0UHJvZml0ID0gcHJvZHVjdFJldmVudWUgKyBwcmVkaWN0aW9uQm9udXMgKyB0aGlzLnNoaWZ0UmVjeWNsZUJvbnVzO1xuXG4gICAgdGhpcy5jYWxsYmFja3Mub25TaGlmdFN1bW1hcnkoe1xuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnQsXG4gICAgICBzb2x1dGlvbjogdGhpcy5zb2x1dGlvbixcbiAgICAgIHByb2R1Y2VkQ291bnQ6IHRoaXMucHJvZHVjZWRDb3VudCxcbiAgICAgIHByb2R1Y3RSZXZlbnVlLFxuICAgICAgcHJlZGljdGlvbkJvbnVzLFxuICAgICAgcmVjeWNsZUJvbnVzOiB0aGlzLnNoaWZ0UmVjeWNsZUJvbnVzLFxuICAgICAgdG90YWxTaGlmdFByb2ZpdCxcbiAgICAgIGVuZXJneVN1cmdlRWFybmVkOiB0aGlzLmVuZXJneVN1cmdlRWFybmVkVGhpc1NoaWZ0LFxuICAgICAgcHJlZGljdGlvbk91dGNvbWU6IHRoaXMubGFzdE91dGNvbWUsXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNik7XG4gICAgaWYgKHRoaXMuc2hpZnRJbmRleCArIDEgPCBTSElGVFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRTaGlmdCh0aGlzLnNoaWZ0SW5kZXggKyAxLCB0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgY29uc3QgYWNjID0gdGhpcy5nZXRBY2N1cmFjeVBlcmNlbnQoKTtcbiAgICAgIGNvbnN0IHJhbms6IEZpbmFsUmVwb3J0RGF0YVsncmFuayddID1cbiAgICAgICAgYWNjID49IDkwID8gJ1MnIDogYWNjID49IDc1ID8gJ0EnIDogYWNjID49IDUwID8gJ0InIDogJ0MnO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25HYW1lQ29tcGxldGUoe1xuICAgICAgICB0b3RhbFByb2ZpdDogdGhpcy5zY29yZSxcbiAgICAgICAgYWNjdXJhY3lQZXJjZW50OiBhY2MsXG4gICAgICAgIHByZWRpY3Rpb25zUGVyZmVjdDogdGhpcy5wcmVkaWN0aW9uc1BlcmZlY3QsXG4gICAgICAgIHByZWRpY3Rpb25zVG90YWw6IHRoaXMucHJlZGljdGlvbnNUb3RhbCxcbiAgICAgICAgdG90YWxQcm9kdWN0c01hZGU6IHRoaXMudG90YWxQcm9kdWN0c01hZGUsXG4gICAgICAgIHRvdGFsRXhjZXNzUmVjeWNsZWQ6IHRoaXMudG90YWxFeGNlc3NSZWN5Y2xlZCxcbiAgICAgICAgcmFuayxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRleHQpO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wdXNoKHtcbiAgICAgIHRleHQsXG4gICAgICB2eTogLTQyLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDEuMzUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyTW92aW5nSXRlbXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIHRoaXMubW92aW5nSXRlbXMpIHtcbiAgICAgIGl0ZW0uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5tb3ZpbmdJdGVtcyA9IFtdO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIC8vIEdlbnRsZSBzdXBlcnZpc29yIGJyZWF0aGluZyBhbmltYXRpb25cbiAgICBjb25zdCB0ID0gdGhpcy50aW1lLm5vdyAqIDAuMDAzO1xuICAgIGlmICh0aGlzLnN1cGVydmlzb3JTcHJpdGUgJiYgIXRoaXMudHdlZW5zLmlzVHdlZW5pbmcodGhpcy5zdXBlcnZpc29yU3ByaXRlKSkge1xuICAgICAgdGhpcy5zdXBlcnZpc29yU3ByaXRlLnNldFNjYWxlKDAuNTIsIDAuNTIgKyBNYXRoLnNpbih0KSAqIDAuMDEyKTtcbiAgICB9XG5cbiAgICAvLyBDb252ZXlvciBiZWx0IHNjcm9sbGluZyBzcGVlZFxuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMuZW5lcmd5U3VyZ2VBY3RpdmUgPyAyLjAgOiAxLjA7XG4gICAgY29uc3QgYmVsdFJ1bm5pbmcgPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnBoYXNlID09PSAncnVubmluZyc7XG4gICAgaWYgKGJlbHRSdW5uaW5nKSB7XG4gICAgICB0aGlzLmJlbHRPZmZzZXQgPSAodGhpcy5iZWx0T2Zmc2V0ICsgZHQgKiA1MiAqIHNwZWVkTXVsdCkgJSAyNDtcbiAgICB9XG4gICAgdGhpcy5kcmF3Q29udmV5b3JzKGJlbHRSdW5uaW5nKTtcblxuICAgIC8vIExpdmUgdGl0bGUgZGVtbyBhbmltYXRpb24gKGtlZXAgd29ybGQgbGl2ZWx5IGJlaGluZCB0aXRsZSBzY3JlZW4pXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlRGVtb1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudGl0bGVEZW1vVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRpdGxlRGVtb1RpbWVyID0gMS40O1xuICAgICAgICBjb25zdCBkZW1vSWR4ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMyk7XG4gICAgICAgIGNvbnN0IGxhbmUgPSB0aGlzLmxhbmVzW2RlbW9JZHhdO1xuICAgICAgICBjb25zdCBzcGVjID0gdGhpcy5zaGlmdC5yZWFjdGFudHNbZGVtb0lkeF07XG4gICAgICAgIGxhbmUuYXJtU3ByaXRlLnBsYXkoeyBrZXk6ICdhcm1fcGlja19jeWNsZScsIGZyYW1lUmF0ZTogMTQgfSk7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLmFkZC5pbWFnZShsYW5lLmJlbHRTdGFydFgsIGxhbmUuYmVsdFN0YXJ0WSwgc3BlYy5zcHJpdGVLZXkpLnNldFNjYWxlKDAuMTQpO1xuICAgICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzKTtcbiAgICAgICAgdGhpcy5tb3ZpbmdJdGVtcy5wdXNoKHtcbiAgICAgICAgICBzcHJpdGU6IHMsXG4gICAgICAgICAgc3RhcnRYOiBsYW5lLmJlbHRTdGFydFgsXG4gICAgICAgICAgc3RhcnRZOiBsYW5lLmJlbHRTdGFydFksXG4gICAgICAgICAgZW5kWDogbGFuZS5iZWx0RW5kWCxcbiAgICAgICAgICBlbmRZOiBsYW5lLmJlbHRFbmRZLFxuICAgICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICAgIHNwZWVkOiAxLjEsXG4gICAgICAgICAgYXJjSGVpZ2h0OiA4LFxuICAgICAgICAgIGtpbmQ6ICdyZWFjdGFudCcsXG4gICAgICAgIH0pO1xuICAgICAgICBjb25zdCBwcm9kID0gdGhpcy5hZGQuaW1hZ2UoT1VUUFVUX0JFTFQuc3RhcnRYLCBPVVRQVVRfQkVMVC5zdGFydFksICdzYW5kd2ljaCcpLnNldFNjYWxlKDAuMTgpO1xuICAgICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChwcm9kKTtcbiAgICAgICAgdGhpcy5tb3ZpbmdJdGVtcy5wdXNoKHtcbiAgICAgICAgICBzcHJpdGU6IHByb2QsXG4gICAgICAgICAgc3RhcnRYOiBPVVRQVVRfQkVMVC5zdGFydFgsXG4gICAgICAgICAgc3RhcnRZOiBPVVRQVVRfQkVMVC5zdGFydFksXG4gICAgICAgICAgZW5kWDogT1VUUFVUX0JFTFQuZW5kWCxcbiAgICAgICAgICBlbmRZOiBPVVRQVVRfQkVMVC5lbmRZLFxuICAgICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICAgIHNwZWVkOiAwLjksXG4gICAgICAgICAgYXJjSGVpZ2h0OiAxMCxcbiAgICAgICAgICBraW5kOiAncHJvZHVjdCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByb2R1Y3Rpb24gYmF0Y2ggc3RlcHBpbmdcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAncnVubmluZycpIHtcbiAgICAgIHRoaXMuYmF0Y2hUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJhdGNoVGltZXIgPD0gMCkge1xuICAgICAgICBpZiAodGhpcy5iYXRjaGVzQ29tcGxldGVkIDwgdGhpcy5zb2x1dGlvbi5tYXhCYXRjaGVzKSB7XG4gICAgICAgICAgdGhpcy5ydW5PbmVCYXRjaCgpO1xuICAgICAgICAgIHRoaXMuYmF0Y2hUaW1lciA9IDEuMjUgLyBzcGVlZE11bHQ7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5tb3ZpbmdJdGVtcy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJMaW1pdGluZ0hhbHQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFdhcm5pbmcgYmVhY29ucyAmIGdsb3dpbmcgJz8nIHB1bHNlIGR1cmluZyBoYWx0XG4gICAgdGhpcy53YXJuaW5nRmxhc2hUaW1lICs9IGR0O1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaGFsdGVkJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLndhcm5pbmdGbGFzaFRpbWUgKiAxMSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMud2FybmluZ0dsb3dzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHRoaXMud2FybmluZ0dsb3dzW2ldLnNldEZpbGxTdHlsZSgweGZmMjIyMiwgMC4xNSArIHB1bHNlICogMC40NSk7XG4gICAgICAgIHRoaXMud2FybmluZ0dsb3dzW2ldLnNldFNjYWxlKDAuODUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgICB0aGlzLndhcm5pbmdTcHJpdGVzW2ldLnNldFRpbnQocHVsc2UgPiAwLjUgPyAweGZmOTk5OSA6IDB4ZmZmZmZmKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucXVlc3Rpb25IYWxvLnNldFNjYWxlKDAuOSArIHB1bHNlICogMC4zMik7XG4gICAgICB0aGlzLnF1ZXN0aW9uSGFsby5zZXRGaWxsU3R5bGUoMHhlZjQ0NDQsIDAuMjUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgdGhpcy5xdWVzdGlvbkNvbnRhaW5lci55ICs9IE1hdGguc2luKHRoaXMud2FybmluZ0ZsYXNoVGltZSAqIDYpICogMC4xODtcbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLndhcm5pbmdHbG93cy5sZW5ndGg7IGkrKykge1xuICAgICAgICB0aGlzLndhcm5pbmdHbG93c1tpXS5zZXRGaWxsU3R5bGUoMHhmZjIyMjIsIDApO1xuICAgICAgICB0aGlzLndhcm5pbmdTcHJpdGVzW2ldLmNsZWFyVGludCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFB1bHNlIGV4Y2VzcyBwaWxlIHJpbmdzIHdoZW4gY2xpY2thYmxlXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdoYWx0ZWQnIHx8IHRoaXMucGhhc2UgPT09ICdyZWN5Y2xpbmcnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMud2FybmluZ0ZsYXNoVGltZSAqIDYpO1xuICAgICAgdGhpcy5yZWN5Y2xlR2xvdy5zZXRGaWxsU3R5bGUoMHgxMGI5ODEsIDAuMTIgKyBwdWxzZSAqIDAuMjIpO1xuICAgICAgZm9yIChjb25zdCBsYW5lIG9mIHRoaXMubGFuZXMpIHtcbiAgICAgICAgaWYgKGxhbmUuZXhjZXNzQ29udGFpbmVyLnZpc2libGUpIHtcbiAgICAgICAgICBsYW5lLmV4Y2Vzc1Jpbmcuc2V0U2NhbGUoMC45MiArIHB1bHNlICogMC4xNik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWN5Y2xlR2xvdy5zZXRGaWxsU3R5bGUoMHgxMGI5ODEsIDApO1xuICAgIH1cblxuICAgIC8vIEVuZXJneSBzdXJnZSB2aXN1YWwgYXVyYSBhcm91bmQgcm9ib3RpYyBhcm1zICYgYXNzZW1ibGVyXG4gICAgdGhpcy5zdXJnZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuZW5lcmd5U3VyZ2VBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy53YXJuaW5nRmxhc2hUaW1lICogOSk7XG4gICAgICB0aGlzLmFzc2VtYmxlckdsb3cuc2V0RmlsbFN0eWxlKDB4MzhiZGY4LCAwLjE2ICsgcHVsc2UgKiAwLjE4KTtcbiAgICAgIGZvciAoY29uc3QgbGFuZSBvZiB0aGlzLmxhbmVzKSB7XG4gICAgICAgIGxhbmUuYXJtQXVyYS5zZXRGaWxsU3R5bGUoMHgzOGJkZjgsIDAuMTggKyBwdWxzZSAqIDAuMjIpO1xuICAgICAgICBsYW5lLmFybUF1cmEuc2V0U2NhbGUoMC45ICsgcHVsc2UgKiAwLjE4KTtcbiAgICAgICAgLy8gRHJhdyBlbGVjdHJpYyBzdXJnZSBsaW5lIGZyb20gcmVjeWNsZSBob3BwZXIgdG8gcm9ib3RpYyBhcm1cbiAgICAgICAgdGhpcy5zdXJnZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4MzhiZGY4LCAwLjI4ICsgcHVsc2UgKiAwLjMyKTtcbiAgICAgICAgdGhpcy5zdXJnZUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLnN1cmdlR3JhcGhpY3MubW92ZVRvKFJFQ1lDTEVfUE9TLngsIFJFQ1lDTEVfUE9TLnkgLSAxMCk7XG4gICAgICAgIHRoaXMuc3VyZ2VHcmFwaGljcy5saW5lVG8oXG4gICAgICAgICAgKFJFQ1lDTEVfUE9TLnggKyBsYW5lLmFybVgpICogMC41LFxuICAgICAgICAgIChSRUNZQ0xFX1BPUy55ICsgbGFuZS5hcm1ZKSAqIDAuNSAtIDI0ICsgTWF0aC5zaW4odGhpcy53YXJuaW5nRmxhc2hUaW1lICogMTYgKyBsYW5lLmluZGV4KSAqIDhcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5zdXJnZUdyYXBoaWNzLmxpbmVUbyhsYW5lLmFybVgsIGxhbmUuYXJtWSk7XG4gICAgICAgIHRoaXMuc3VyZ2VHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXNzZW1ibGVyR2xvdy5zZXRGaWxsU3R5bGUoMHgzOGJkZjgsIDApO1xuICAgICAgZm9yIChjb25zdCBsYW5lIG9mIHRoaXMubGFuZXMpIHtcbiAgICAgICAgbGFuZS5hcm1BdXJhLnNldEZpbGxTdHlsZSgweDM4YmRmOCwgMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIG1vdmluZyBpdGVtcyBvbiBiZWx0cyBhbmQgcmVjeWNsaW5nIGFyY3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5tb3ZpbmdJdGVtcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgaXRlbSA9IHRoaXMubW92aW5nSXRlbXNbaV07XG4gICAgICBpdGVtLnByb2dyZXNzICs9IGR0ICogaXRlbS5zcGVlZDtcbiAgICAgIGlmIChpdGVtLnByb2dyZXNzIDwgMCkge1xuICAgICAgICBpdGVtLnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpdGVtLnNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgaWYgKGl0ZW0ucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBpdGVtLm9uQXJyaXZlPy4oKTtcbiAgICAgICAgaXRlbS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLm1vdmluZ0l0ZW1zLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBwID0gaXRlbS5wcm9ncmVzcztcbiAgICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoaXRlbS5zdGFydFgsIGl0ZW0uZW5kWCwgcCk7XG4gICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguTGluZWFyKGl0ZW0uc3RhcnRZLCBpdGVtLmVuZFksIHApIC0gTWF0aC5zaW4ocCAqIE1hdGguUEkpICogaXRlbS5hcmNIZWlnaHQ7XG4gICAgICBpdGVtLnNwcml0ZS5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgc2NvcmUvZmVlZGJhY2sgdGV4dHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmdCA9IHRoaXMuZmxvYXRpbmdUZXh0c1tpXTtcbiAgICAgIGZ0LmxpZmUgKz0gZHQ7XG4gICAgICBmdC50ZXh0LnkgKz0gZnQudnkgKiBkdDtcbiAgICAgIGZ0LnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIGZ0LmxpZmUgLyBmdC5tYXhMaWZlKSk7XG4gICAgICBpZiAoZnQubGlmZSA+PSBmdC5tYXhMaWZlKSB7XG4gICAgICAgIGZ0LnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbnZleW9ycyhydW5uaW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29udmV5b3JHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBkcmF3QmVsdCA9ICh4MTogbnVtYmVyLCB5MTogbnVtYmVyLCB4MjogbnVtYmVyLCB5MjogbnVtYmVyLCB3aWR0aDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkeCA9IHgyIC0geDE7XG4gICAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAobGVuIDwgMSkgcmV0dXJuO1xuICAgICAgY29uc3QgdXggPSBkeCAvIGxlbjtcbiAgICAgIGNvbnN0IHV5ID0gZHkgLyBsZW47XG4gICAgICBjb25zdCBueCA9IC11eSAqICh3aWR0aCAqIDAuNSk7XG4gICAgICBjb25zdCBueSA9IHV4ICogKHdpZHRoICogMC41KTtcblxuICAgICAgLy8gU2hhZG93IGJhc2VcbiAgICAgIGcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjM1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4MSArIG54LCB5MSArIG55ICsgMTApO1xuICAgICAgZy5saW5lVG8oeDIgKyBueCwgeTIgKyBueSArIDEwKTtcbiAgICAgIGcubGluZVRvKHgyIC0gbngsIHkyIC0gbnkgKyAxMCk7XG4gICAgICBnLmxpbmVUbyh4MSAtIG54LCB5MSAtIG55ICsgMTApO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcblxuICAgICAgLy8gU3RlZWwgcmFpbCBiZWRcbiAgICAgIGcuZmlsbFN0eWxlKDB4MzM0MTU1LCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4MGYxNzJhLCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4MSArIG54ICogMS4xOCwgeTEgKyBueSAqIDEuMTgpO1xuICAgICAgZy5saW5lVG8oeDIgKyBueCAqIDEuMTgsIHkyICsgbnkgKiAxLjE4KTtcbiAgICAgIGcubGluZVRvKHgyIC0gbnggKiAxLjE4LCB5MiAtIG55ICogMS4xOCk7XG4gICAgICBnLmxpbmVUbyh4MSAtIG54ICogMS4xOCwgeTEgLSBueSAqIDEuMTgpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBEYXJrIHJ1YmJlciBiZWx0IHRyYWNrXG4gICAgICBnLmZpbGxTdHlsZSgweDFlMjkzYiwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeDEgKyBueCAqIDAuODUsIHkxICsgbnkgKiAwLjg1KTtcbiAgICAgIGcubGluZVRvKHgyICsgbnggKiAwLjg1LCB5MiArIG55ICogMC44NSk7XG4gICAgICBnLmxpbmVUbyh4MiAtIG54ICogMC44NSwgeTIgLSBueSAqIDAuODUpO1xuICAgICAgZy5saW5lVG8oeDEgLSBueCAqIDAuODUsIHkxIC0gbnkgKiAwLjg1KTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIE1vdmluZyBjaGV2cm9ucyAvIHNsYXRzXG4gICAgICBjb25zdCBzbGF0Q29sb3IgPSB0aGlzLmVuZXJneVN1cmdlQWN0aXZlXG4gICAgICAgID8gMHgzOGJkZjhcbiAgICAgICAgOiB0aGlzLnBoYXNlID09PSAnaGFsdGVkJ1xuICAgICAgICA/IDB4ZWY0NDQ0XG4gICAgICAgIDogcnVubmluZ1xuICAgICAgICA/IDB4ZmJiZjI0XG4gICAgICAgIDogMHg2NDc0OGI7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIHNsYXRDb2xvciwgMC44NSk7XG4gICAgICBmb3IgKGxldCBkID0gdGhpcy5iZWx0T2Zmc2V0OyBkIDwgbGVuIC0gNjsgZCArPSAyNCkge1xuICAgICAgICBjb25zdCBjeCA9IHgxICsgdXggKiBkO1xuICAgICAgICBjb25zdCBjeSA9IHkxICsgdXkgKiBkO1xuICAgICAgICBjb25zdCB0aXBYID0gY3ggKyB1eCAqIDY7XG4gICAgICAgIGNvbnN0IHRpcFkgPSBjeSArIHV5ICogNjtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oY3ggKyBueCAqIDAuNjUsIGN5ICsgbnkgKiAwLjY1KTtcbiAgICAgICAgZy5saW5lVG8odGlwWCwgdGlwWSk7XG4gICAgICAgIGcubGluZVRvKGN4IC0gbnggKiAwLjY1LCBjeSAtIG55ICogMC42NSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IGxhbmUgb2YgdGhpcy5sYW5lcykge1xuICAgICAgZHJhd0JlbHQobGFuZS5iZWx0U3RhcnRYLCBsYW5lLmJlbHRTdGFydFksIGxhbmUuYmVsdEVuZFgsIGxhbmUuYmVsdEVuZFksIDM0KTtcbiAgICB9XG4gICAgZHJhd0JlbHQoT1VUUFVUX0JFTFQuc3RhcnRYLCBPVVRQVVRfQkVMVC5zdGFydFksIE9VVFBVVF9CRUxULmVuZFgsIE9VVFBVVF9CRUxULmVuZFksIDQ0KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RXhjZXNzUGlsZXNSZW1haW5pbmcoKTogbnVtYmVyIHtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNoaWZ0LnJlYWN0YW50cykge1xuICAgICAgaWYgKCh0aGlzLnJlbWFpbmluZ1N0b2NrW3IuaWRdID8/IDApID4gMCAmJiAhdGhpcy5yZWN5Y2xlZFBpbGVzLmhhcyhyLmlkKSkge1xuICAgICAgICBjb3VudCArPSAxO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwcml2YXRlIGdldEFjY3VyYWN5UGVyY2VudCgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLnByZWRpY3Rpb25zVG90YWwgPT09IDApIHJldHVybiAxMDA7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHRoaXMucHJlZGljdGlvbnNQZXJmZWN0IC8gdGhpcy5wcmVkaWN0aW9uc1RvdGFsKSAqIDEwMCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzaGlmdEluZGV4OiB0aGlzLnNoaWZ0SW5kZXgsXG4gICAgICBzaGlmdE51bWJlcjogdGhpcy5zaGlmdC5zaGlmdE51bWJlcixcbiAgICAgIHRvdGFsU2hpZnRzOiBTSElGVFMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHByb2R1Y2VkQ291bnQ6IHRoaXMucHJvZHVjZWRDb3VudCxcbiAgICAgIHRoZW9yZXRpY2FsWWllbGQ6IHRoaXMuc29sdXRpb24udGhlb3JldGljYWxZaWVsZCxcbiAgICAgIGxpbWl0aW5nSWQ6IHRoaXMuc29sdXRpb24ubGltaXRpbmdJZCxcbiAgICAgIHJlbWFpbmluZ1N0b2NrOiB7IC4uLnRoaXMucmVtYWluaW5nU3RvY2sgfSxcbiAgICAgIHJlY3ljbGVkUGlsZXM6IEFycmF5LmZyb20odGhpcy5yZWN5Y2xlZFBpbGVzKSxcbiAgICAgIGV4Y2Vzc1BpbGVzUmVtYWluaW5nOiB0aGlzLmdldEV4Y2Vzc1BpbGVzUmVtYWluaW5nKCksXG4gICAgICBlbmVyZ3lTdXJnZUFjdGl2ZTogdGhpcy5lbmVyZ3lTdXJnZUFjdGl2ZSxcbiAgICAgIHByZWRpY3Rpb25zVG90YWw6IHRoaXMucHJlZGljdGlvbnNUb3RhbCxcbiAgICAgIHByZWRpY3Rpb25zUGVyZmVjdDogdGhpcy5wcmVkaWN0aW9uc1BlcmZlY3QsXG4gICAgICBhY2N1cmFjeVBlcmNlbnQ6IHRoaXMuZ2V0QWNjdXJhY3lQZXJjZW50KCksXG4gICAgICBwbGF5ZXI6IHsgeDogU1VQRVJWSVNPUl9QT1MueCwgeTogU1VQRVJWSVNPUl9QT1MueSB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZShcbiAgICAgIHRoaXMuZ2V0U25hcHNob3QoKSxcbiAgICAgIHRoaXMuc2hpZnQsXG4gICAgICB0aGlzLnNvbHV0aW9uLFxuICAgICAgdGhpcy5sYXN0T3V0Y29tZVxuICAgICk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBSZWFjdGFudElkLCBTaGlmdENvbmZpZywgU3RvaWNoaW9tZXRyeVNvbHV0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTSElGVFM6IFNoaWZ0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMSxcbiAgICB0aXRsZTogJ0NsYXNzaWMgTW9sZWN1bGFyIFNhbmR3aWNoJyxcbiAgICBzdWJ0aXRsZTogJ1dhcm0tdXAgYmF0Y2g6IHNwb3Qgd2hpY2ggaW5ncmVkaWVudCBydW5zIG91dCBmaXJzdC4nLFxuICAgIHByb2R1Y3RLaW5kOiAnc2FuZHdpY2gnLFxuICAgIHByb2R1Y3ROYW1lOiAnU2FuZHdpY2gnLFxuICAgIHByb2R1Y3RQbHVyYWw6ICdTYW5kd2ljaGVzJyxcbiAgICBwcm9kdWN0Rm9ybXVsYTogJ0JyXHUyMDgyQ2hUbScsXG4gICAgcHJvZHVjdENvZWZmOiAxLFxuICAgIHVuaXRQcmljZTogNjAsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnJlYWQnLFxuICAgICAgICBuYW1lOiAnQnJlYWQnLFxuICAgICAgICBmb3JtdWxhOiAnQnInLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfYnJlYWQnLFxuICAgICAgICBjb2xvcjogJyNmNTllMGInLFxuICAgICAgICBjb2VmZjogMixcbiAgICAgICAgc3RhcnRTdG9jazogOCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hlZXNlJyxcbiAgICAgICAgbmFtZTogJ0NoZWVzZScsXG4gICAgICAgIGZvcm11bGE6ICdDaCcsXG4gICAgICAgIHNwcml0ZUtleTogJ2luZ19jaGVlc2UnLFxuICAgICAgICBjb2xvcjogJyNlYWIzMDgnLFxuICAgICAgICBjb2VmZjogMSxcbiAgICAgICAgc3RhcnRTdG9jazogNixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndG9tYXRvJyxcbiAgICAgICAgbmFtZTogJ1RvbWF0bycsXG4gICAgICAgIGZvcm11bGE6ICdUbScsXG4gICAgICAgIHNwcml0ZUtleTogJ2luZ190b21hdG8nLFxuICAgICAgICBjb2xvcjogJyNlZjQ0NDQnLFxuICAgICAgICBjb2VmZjogMSxcbiAgICAgICAgc3RhcnRTdG9jazogNSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnVHJpcGxlLUNoZWVzZSBNZWx0JyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2hlciBzdG9pY2hpb21ldHJpYyByYXRpbyBvbiBDaGVlc2UgXHUyMDE0IGNoZWNrIFN0b2NrIFx1MDBGNyBDb2VmZiEnLFxuICAgIHByb2R1Y3RLaW5kOiAnc2FuZHdpY2gnLFxuICAgIHByb2R1Y3ROYW1lOiAnU2FuZHdpY2gnLFxuICAgIHByb2R1Y3RQbHVyYWw6ICdTYW5kd2ljaGVzJyxcbiAgICBwcm9kdWN0Rm9ybXVsYTogJ0JyXHUyMDgyQ2hcdTIwODNUbScsXG4gICAgcHJvZHVjdENvZWZmOiAxLFxuICAgIHVuaXRQcmljZTogNzUsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnJlYWQnLFxuICAgICAgICBuYW1lOiAnQnJlYWQnLFxuICAgICAgICBmb3JtdWxhOiAnQnInLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfYnJlYWQnLFxuICAgICAgICBjb2xvcjogJyNmNTllMGInLFxuICAgICAgICBjb2VmZjogMixcbiAgICAgICAgc3RhcnRTdG9jazogMTIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoZWVzZScsXG4gICAgICAgIG5hbWU6ICdDaGVlc2UnLFxuICAgICAgICBmb3JtdWxhOiAnQ2gnLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfY2hlZXNlJyxcbiAgICAgICAgY29sb3I6ICcjZWFiMzA4JyxcbiAgICAgICAgY29lZmY6IDMsXG4gICAgICAgIHN0YXJ0U3RvY2s6IDEyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b21hdG8nLFxuICAgICAgICBuYW1lOiAnVG9tYXRvJyxcbiAgICAgICAgZm9ybXVsYTogJ1RtJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnaW5nX3RvbWF0bycsXG4gICAgICAgIGNvbG9yOiAnI2VmNDQ0NCcsXG4gICAgICAgIGNvZWZmOiAxLFxuICAgICAgICBzdGFydFN0b2NrOiA3LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdWaXRhLUNvcmUgUGhhcm1hIFRhYmxldCcsXG4gICAgc3VidGl0bGU6ICdXYXRjaCB0aGUgcHJvZHVjdCBjb2VmZmljaWVudDogZWFjaCBiYXRjaCBwcmVzc2VzIDIgVGFibGV0cyEnLFxuICAgIHByb2R1Y3RLaW5kOiAndGFibGV0JyxcbiAgICBwcm9kdWN0TmFtZTogJ1RhYmxldCcsXG4gICAgcHJvZHVjdFBsdXJhbDogJ1RhYmxldHMnLFxuICAgIHByb2R1Y3RGb3JtdWxhOiAnQWNcdTIwODJCZEN0XHUyMDgzJyxcbiAgICBwcm9kdWN0Q29lZmY6IDIsXG4gICAgdW5pdFByaWNlOiA0NSxcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhY3RpdmUnLFxuICAgICAgICBuYW1lOiAnQWN0aXZlLUEnLFxuICAgICAgICBmb3JtdWxhOiAnQWMnLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfYWN0aXZlJyxcbiAgICAgICAgY29sb3I6ICcjMDZiNmQ0JyxcbiAgICAgICAgY29lZmY6IDIsXG4gICAgICAgIHN0YXJ0U3RvY2s6IDEwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiaW5kZXInLFxuICAgICAgICBuYW1lOiAnQmluZGVyLUInLFxuICAgICAgICBmb3JtdWxhOiAnQmQnLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfYmluZGVyJyxcbiAgICAgICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICAgICAgY29lZmY6IDEsXG4gICAgICAgIHN0YXJ0U3RvY2s6IDcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NvYXQnLFxuICAgICAgICBuYW1lOiAnQ29hdC1DJyxcbiAgICAgICAgZm9ybXVsYTogJ0N0JyxcbiAgICAgICAgc3ByaXRlS2V5OiAnaW5nX2NvYXQnLFxuICAgICAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgICAgICBjb2VmZjogMyxcbiAgICAgICAgc3RhcnRTdG9jazogMTIsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogNCxcbiAgICB0aXRsZTogJ0NsdWJob3VzZSBTeW50aC1XaWNoJyxcbiAgICBzdWJ0aXRsZTogJ011bHRpLXVuaXQgY29lZmZpY2llbnRzIGFjcm9zcyBldmVyeSBjcmF0ZSBvbiB0aGUgbGluZS4nLFxuICAgIHByb2R1Y3RLaW5kOiAnc2FuZHdpY2gnLFxuICAgIHByb2R1Y3ROYW1lOiAnU2FuZHdpY2gnLFxuICAgIHByb2R1Y3RQbHVyYWw6ICdTYW5kd2ljaGVzJyxcbiAgICBwcm9kdWN0Rm9ybXVsYTogJ0JyXHUyMDgzQ2hcdTIwODJUbVx1MjA4MicsXG4gICAgcHJvZHVjdENvZWZmOiAxLFxuICAgIHVuaXRQcmljZTogOTAsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnJlYWQnLFxuICAgICAgICBuYW1lOiAnQnJlYWQnLFxuICAgICAgICBmb3JtdWxhOiAnQnInLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfYnJlYWQnLFxuICAgICAgICBjb2xvcjogJyNmNTllMGInLFxuICAgICAgICBjb2VmZjogMyxcbiAgICAgICAgc3RhcnRTdG9jazogMTgsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoZWVzZScsXG4gICAgICAgIG5hbWU6ICdDaGVlc2UnLFxuICAgICAgICBmb3JtdWxhOiAnQ2gnLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfY2hlZXNlJyxcbiAgICAgICAgY29sb3I6ICcjZWFiMzA4JyxcbiAgICAgICAgY29lZmY6IDIsXG4gICAgICAgIHN0YXJ0U3RvY2s6IDE0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b21hdG8nLFxuICAgICAgICBuYW1lOiAnVG9tYXRvJyxcbiAgICAgICAgZm9ybXVsYTogJ1RtJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnaW5nX3RvbWF0bycsXG4gICAgICAgIGNvbG9yOiAnI2VmNDQ0NCcsXG4gICAgICAgIGNvZWZmOiAyLFxuICAgICAgICBzdGFydFN0b2NrOiAxMCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnUmFwaWQtUmVsZWFzZSBUcmktVGFiJyxcbiAgICBzdWJ0aXRsZTogJ0VhY2ggcmVhY3Rpb24gYmF0Y2ggeWllbGRzIDMgUGhhcm1hIFRhYmxldHMuIENhbGN1bGF0ZSBjYXJlZnVsbHkhJyxcbiAgICBwcm9kdWN0S2luZDogJ3RhYmxldCcsXG4gICAgcHJvZHVjdE5hbWU6ICdUYWJsZXQnLFxuICAgIHByb2R1Y3RQbHVyYWw6ICdUYWJsZXRzJyxcbiAgICBwcm9kdWN0Rm9ybXVsYTogJ0FjXHUyMDgzQmRcdTIwODJDdFx1MjA4NCcsXG4gICAgcHJvZHVjdENvZWZmOiAzLFxuICAgIHVuaXRQcmljZTogNDAsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWN0aXZlJyxcbiAgICAgICAgbmFtZTogJ0FjdGl2ZS1BJyxcbiAgICAgICAgZm9ybXVsYTogJ0FjJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnaW5nX2FjdGl2ZScsXG4gICAgICAgIGNvbG9yOiAnIzA2YjZkNCcsXG4gICAgICAgIGNvZWZmOiAzLFxuICAgICAgICBzdGFydFN0b2NrOiAxNSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmluZGVyJyxcbiAgICAgICAgbmFtZTogJ0JpbmRlci1CJyxcbiAgICAgICAgZm9ybXVsYTogJ0JkJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnaW5nX2JpbmRlcicsXG4gICAgICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gICAgICAgIGNvZWZmOiAyLFxuICAgICAgICBzdGFydFN0b2NrOiAxMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29hdCcsXG4gICAgICAgIG5hbWU6ICdDb2F0LUMnLFxuICAgICAgICBmb3JtdWxhOiAnQ3QnLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfY29hdCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiNzE4NScsXG4gICAgICAgIGNvZWZmOiA0LFxuICAgICAgICBzdGFydFN0b2NrOiAxNixcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA2LFxuICAgIHRpdGxlOiAnTWFzdGVyIFN5bnRoZXNpcyBSdW4nLFxuICAgIHN1YnRpdGxlOiAnU21hbGxlc3QgY3JhdGUgaXMgTk9UIGFsd2F5cyBsaW1pdGluZyBcdTIwMTQgY29tcGFyZSBiYXRjaCByYXRpb3MhJyxcbiAgICBwcm9kdWN0S2luZDogJ3RhYmxldCcsXG4gICAgcHJvZHVjdE5hbWU6ICdUYWJsZXQnLFxuICAgIHByb2R1Y3RQbHVyYWw6ICdUYWJsZXRzJyxcbiAgICBwcm9kdWN0Rm9ybXVsYTogJ0FjXHUyMDgyQmRcdTIwODNDdFx1MjA4NCcsXG4gICAgcHJvZHVjdENvZWZmOiAyLFxuICAgIHVuaXRQcmljZTogNjUsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWN0aXZlJyxcbiAgICAgICAgbmFtZTogJ0FjdGl2ZS1BJyxcbiAgICAgICAgZm9ybXVsYTogJ0FjJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnaW5nX2FjdGl2ZScsXG4gICAgICAgIGNvbG9yOiAnIzA2YjZkNCcsXG4gICAgICAgIGNvZWZmOiAyLFxuICAgICAgICBzdGFydFN0b2NrOiAxMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmluZGVyJyxcbiAgICAgICAgbmFtZTogJ0JpbmRlci1CJyxcbiAgICAgICAgZm9ybXVsYTogJ0JkJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnaW5nX2JpbmRlcicsXG4gICAgICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gICAgICAgIGNvZWZmOiAzLFxuICAgICAgICBzdGFydFN0b2NrOiAxMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29hdCcsXG4gICAgICAgIG5hbWU6ICdDb2F0LUMnLFxuICAgICAgICBmb3JtdWxhOiAnQ3QnLFxuICAgICAgICBzcHJpdGVLZXk6ICdpbmdfY29hdCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiNzE4NScsXG4gICAgICAgIGNvZWZmOiA0LFxuICAgICAgICBzdGFydFN0b2NrOiAyMCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlU3RvaWNoaW9tZXRyeShzaGlmdDogU2hpZnRDb25maWcpOiBTdG9pY2hpb21ldHJ5U29sdXRpb24ge1xuICBjb25zdCBiYXRjaGVzQnlSZWFjdGFudCA9IHt9IGFzIFJlY29yZDxSZWFjdGFudElkLCBudW1iZXI+O1xuICBsZXQgbWluQmF0Y2hlcyA9IEluZmluaXR5O1xuICBsZXQgbGltaXRpbmdJZDogUmVhY3RhbnRJZCA9IHNoaWZ0LnJlYWN0YW50c1swXS5pZDtcblxuICBmb3IgKGNvbnN0IHIgb2Ygc2hpZnQucmVhY3RhbnRzKSB7XG4gICAgY29uc3QgYmF0Y2hlcyA9IE1hdGguZmxvb3Ioci5zdGFydFN0b2NrIC8gci5jb2VmZik7XG4gICAgYmF0Y2hlc0J5UmVhY3RhbnRbci5pZF0gPSBiYXRjaGVzO1xuICAgIGlmIChiYXRjaGVzIDwgbWluQmF0Y2hlcykge1xuICAgICAgbWluQmF0Y2hlcyA9IGJhdGNoZXM7XG4gICAgICBsaW1pdGluZ0lkID0gci5pZDtcbiAgICB9XG4gIH1cblxuICBjb25zdCBleGNlc3NCeVJlYWN0YW50ID0ge30gYXMgUmVjb3JkPFJlYWN0YW50SWQsIG51bWJlcj47XG4gIGxldCB0b3RhbEV4Y2Vzc1VuaXRzID0gMDtcbiAgZm9yIChjb25zdCByIG9mIHNoaWZ0LnJlYWN0YW50cykge1xuICAgIGNvbnN0IGV4Y2VzcyA9IHIuc3RhcnRTdG9jayAtIG1pbkJhdGNoZXMgKiByLmNvZWZmO1xuICAgIGV4Y2Vzc0J5UmVhY3RhbnRbci5pZF0gPSBleGNlc3M7XG4gICAgdG90YWxFeGNlc3NVbml0cyArPSBleGNlc3M7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGJhdGNoZXNCeVJlYWN0YW50LFxuICAgIG1heEJhdGNoZXM6IG1pbkJhdGNoZXMsXG4gICAgbGltaXRpbmdJZCxcbiAgICB0aGVvcmV0aWNhbFlpZWxkOiBtaW5CYXRjaGVzICogc2hpZnQucHJvZHVjdENvZWZmLFxuICAgIGV4Y2Vzc0J5UmVhY3RhbnQsXG4gICAgdG90YWxFeGNlc3NVbml0cyxcbiAgfTtcbn1cbiIsICJleHBvcnQgaW50ZXJmYWNlIFNhdmVSZWNvcmQge1xuICBiZXN0UHJvZml0OiBudW1iZXI7XG4gIGJlc3RBY2N1cmFjeTogbnVtYmVyO1xuICBzaGlmdHNDb21wbGV0ZWQ6IG51bWJlcjtcbn1cblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUmVjb3JkID0ge1xuICBiZXN0UHJvZml0OiAwLFxuICBiZXN0QWNjdXJhY3k6IDAsXG4gIHNoaWZ0c0NvbXBsZXRlZDogMCxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcbmNvbnN0IFNUT1JBR0VfS0VZID0gJ21vbGVjdWxhcl9iYWtlaG91c2VfcmVjb3Jkc192MSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkcygpOiBQcm9taXNlPFNhdmVSZWNvcmQ+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8UGFydGlhbDxTYXZlUmVjb3JkPiB8IG51bGw+KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBiZXN0UHJvZml0OiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RQcm9maXQpID8gTnVtYmVyKHJhdy5iZXN0UHJvZml0KSA6IDAsXG4gICAgICAgICAgYmVzdEFjY3VyYWN5OiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RBY2N1cmFjeSkgPyBOdW1iZXIocmF3LmJlc3RBY2N1cmFjeSkgOiAwLFxuICAgICAgICAgIHNoaWZ0c0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5zaGlmdHNDb21wbGV0ZWQpID8gTnVtYmVyKHJhdy5zaGlmdHNDb21wbGV0ZWQpIDogMCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIH1cbiAgICBjb25zdCBsb2NhbCA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKGxvY2FsKSB7XG4gICAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKGxvY2FsKSBhcyBQYXJ0aWFsPFNhdmVSZWNvcmQ+O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgYmVzdFByb2ZpdDogTnVtYmVyLmlzRmluaXRlKHBhcnNlZC5iZXN0UHJvZml0KSA/IE51bWJlcihwYXJzZWQuYmVzdFByb2ZpdCkgOiAwLFxuICAgICAgICBiZXN0QWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShwYXJzZWQuYmVzdEFjY3VyYWN5KSA/IE51bWJlcihwYXJzZWQuYmVzdEFjY3VyYWN5KSA6IDAsXG4gICAgICAgIHNoaWZ0c0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHBhcnNlZC5zaGlmdHNDb21wbGV0ZWQpID8gTnVtYmVyKHBhcnNlZC5zaGlmdHNDb21wbGV0ZWQpIDogMCxcbiAgICAgIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1GYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIGlmIChtZW0pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgLi4uSlNPTi5wYXJzZShtZW0pIH07XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVJlY29yZHMocmVjb3JkOiBTYXZlUmVjb3JkKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuOiBTYXZlUmVjb3JkID0ge1xuICAgIGJlc3RQcm9maXQ6IE1hdGgubWF4KDAsIE1hdGgucm91bmQocmVjb3JkLmJlc3RQcm9maXQpKSxcbiAgICBiZXN0QWNjdXJhY3k6IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChyZWNvcmQuYmVzdEFjY3VyYWN5KSkpLFxuICAgIHNoaWZ0c0NvbXBsZXRlZDogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChyZWNvcmQuc2hpZnRzQ29tcGxldGVkKSksXG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbik7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtRmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShjbGVhbikpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFJlY29yZHMsIHNhdmVSZWNvcmRzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgRmluYWxSZXBvcnREYXRhLCBTaGlmdFN1bW1hcnlEYXRhIH0gZnJvbSAnLi4vc2NlbmVzL0ZhY3RvcnlTY2VuZSc7XG5pbXBvcnQge1xuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUHJlZGljdGlvbk91dGNvbWUsXG4gIFJlYWN0YW50SWQsXG4gIFNoaWZ0Q29uZmlnLFxuICBTdG9pY2hpb21ldHJ5U29sdXRpb24sXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRBY3Rpb25zIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU3VibWl0UHJlZGljdGlvbjogKGxpbWl0aW5nSWQ6IFJlYWN0YW50SWQsIHByZWRpY3RlZFlpZWxkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0FsYXJtOiAoKSA9PiB2b2lkO1xuICBvblJlY3ljbGVQaWxlOiAoaWQ6IFJlYWN0YW50SWQpID0+IHZvaWQ7XG4gIG9uTmV4dFNoaWZ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVRhYmxldDogKG9wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGFjdGlvbnM6IEh1ZEFjdGlvbnM7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvcEh1ZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFibGV0UGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhhbHRCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVwb3J0TW9kYWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc2hpZnRCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9maXRWYWx1ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhY2N1cmFjeVZhbHVlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1cmdlUGlsbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0YWJsZXRUb2dnbGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRMaW1pdGluZzogUmVhY3RhbnRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHByZWRpY3RlZFlpZWxkID0gNDtcbiAgcHJpdmF0ZSBoaW50VmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIHRhYmxldE9wZW4gPSB0cnVlO1xuICBwcml2YXRlIGxhc3RTaGlmdEluZGV4ID0gLTE7XG4gIHByaXZhdGUgYmVzdFByb2ZpdCA9IDA7XG4gIHByaXZhdGUgYmVzdEFjY3VyYWN5ID0gMDtcblxuICBjb25zdHJ1Y3RvcihhdWRpbzogQXVkaW9NYW5hZ2VyLCBhY3Rpb25zOiBIdWRBY3Rpb25zKSB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMubXVzdEdldCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMudG9wSHVkID0gdGhpcy5tdXN0R2V0KCd0b3AtaHVkJyk7XG4gICAgdGhpcy50YWJsZXRQYW5lbCA9IHRoaXMubXVzdEdldCgnc3VwZXJ2aXNvci10YWJsZXQnKTtcbiAgICB0aGlzLmhhbHRCYW5uZXIgPSB0aGlzLm11c3RHZXQoJ2hhbHQtYmFubmVyJyk7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwgPSB0aGlzLm11c3RHZXQoJ3N1bW1hcnktbW9kYWwnKTtcbiAgICB0aGlzLnJlcG9ydE1vZGFsID0gdGhpcy5tdXN0R2V0KCdyZXBvcnQtbW9kYWwnKTtcblxuICAgIHRoaXMuc2hpZnRCYWRnZUVsID0gdGhpcy5tdXN0R2V0KCdodWQtc2hpZnQnKTtcbiAgICB0aGlzLnByb2ZpdFZhbHVlRWwgPSB0aGlzLm11c3RHZXQoJ2h1ZC1wcm9maXQnKTtcbiAgICB0aGlzLmFjY3VyYWN5VmFsdWVFbCA9IHRoaXMubXVzdEdldCgnaHVkLWFjY3VyYWN5Jyk7XG4gICAgdGhpcy5zdXJnZVBpbGxFbCA9IHRoaXMubXVzdEdldCgnaHVkLXN1cmdlJyk7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5tdXN0R2V0KCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudGFibGV0VG9nZ2xlQnRuID0gdGhpcy5tdXN0R2V0KCdidG4tdGFibGV0LXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5iaW5kU3RhdGljRXZlbnRzKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVSZWNvcmRzKCk7XG4gIH1cblxuICBwcml2YXRlIG11c3RHZXQoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlUmVjb3JkcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByZWMgPSBhd2FpdCBsb2FkUmVjb3JkcygpO1xuICAgIHRoaXMuYmVzdFByb2ZpdCA9IHJlYy5iZXN0UHJvZml0O1xuICAgIHRoaXMuYmVzdEFjY3VyYWN5ID0gcmVjLmJlc3RBY2N1cmFjeTtcbiAgICBjb25zdCBiZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1yZWNvcmQnKTtcbiAgICBpZiAoYmVzdEVsICYmIHRoaXMuYmVzdFByb2ZpdCA+IDApIHtcbiAgICAgIGJlc3RFbC50ZXh0Q29udGVudCA9IGBCZXN0IFByb2ZpdDogJCR7dGhpcy5iZXN0UHJvZml0fSBcdTIwMjIgQmVzdCBBY2N1cmFjeTogJHt0aGlzLmJlc3RBY2N1cmFjeX0lYDtcbiAgICAgIGJlc3RFbC5zdHlsZS5kaXNwbGF5ID0gJ2lubGluZS1ibG9jayc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5tdXN0R2V0KCdidG4tc3RhcnQtZ2FtZScpO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgbXV0ZWQgPyAnVW5tdXRlIGF1ZGlvJyA6ICdNdXRlIGF1ZGlvJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRhYmxldFRvZ2dsZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUpO1xuICAgICAgdGhpcy5zZXRUYWJsZXRPcGVuKCF0aGlzLnRhYmxldE9wZW4pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZGlzbWlzc0J0biA9IHRoaXMubXVzdEdldCgnYnRuLWRpc21pc3MtYWxhcm0nKTtcbiAgICBkaXNtaXNzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uRGlzbWlzc0FsYXJtKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBuZXh0U2hpZnRCdG4gPSB0aGlzLm11c3RHZXQoJ2J0bi1uZXh0LXNoaWZ0Jyk7XG4gICAgbmV4dFNoaWZ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmFjdGlvbnMub25OZXh0U2hpZnQoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHBsYXlBZ2FpbkJ0biA9IHRoaXMubXVzdEdldCgnYnRuLXBsYXktYWdhaW4nKTtcbiAgICBwbGF5QWdhaW5CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlcG9ydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uUmVzdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0czogRW50ZXIvU3BhY2UgdG8gc3RhcnQgZnJvbSB0aXRsZVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0VGFibGV0T3BlbihvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50YWJsZXRPcGVuID0gb3BlbjtcbiAgICB0aGlzLnRhYmxldFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcsICFvcGVuKTtcbiAgICB0aGlzLnRhYmxldFRvZ2dsZUJ0bi50ZXh0Q29udGVudCA9IG9wZW4gPyAnXHVEODNEXHVEQ0NCIEhJREUnIDogJ1x1RDgzRFx1RENDQiBUQUJMRVQnO1xuICAgIHRoaXMuYWN0aW9ucy5vblRvZ2dsZVRhYmxldChvcGVuKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTdGF0ZShcbiAgICBzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgICBzaGlmdDogU2hpZnRDb25maWcsXG4gICAgc29sdXRpb246IFN0b2ljaGlvbWV0cnlTb2x1dGlvbixcbiAgICBsYXN0T3V0Y29tZTogUHJlZGljdGlvbk91dGNvbWUgfCBudWxsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzR2FtZU92ZXIgPSBzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLnRhYmxldFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuXG4gICAgaWYgKCFpc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuaGFsdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICghaXNHYW1lT3Zlcikge1xuICAgICAgICB0aGlzLnN1bW1hcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBSZXNldCB0YWJsZXQgcHJlZGljdGlvbiBpbnB1dHMgb24gbmV3IHNoaWZ0XG4gICAgaWYgKHNuYXAuc2hpZnRJbmRleCAhPT0gdGhpcy5sYXN0U2hpZnRJbmRleCkge1xuICAgICAgdGhpcy5sYXN0U2hpZnRJbmRleCA9IHNuYXAuc2hpZnRJbmRleDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRMaW1pdGluZyA9IG51bGw7XG4gICAgICB0aGlzLnByZWRpY3RlZFlpZWxkID0gTWF0aC5tYXgoMSwgc2hpZnQucHJvZHVjdENvZWZmICogMyk7XG4gICAgICB0aGlzLmhpbnRWaXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnN1bW1hcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNldFRhYmxldE9wZW4odHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gQXV0by1jb2xsYXBzZSB0YWJsZXQgb24gbmFycm93IHNjcmVlbnMgd2hpbGUgbGluZSBpcyBydW5uaW5nIG9yIHJlY3ljbGluZyBzbyBmYWN0b3J5IGZsb29yIGlzIHVub2JzdHJ1Y3RlZFxuICAgIGlmICh3aW5kb3cuaW5uZXJXaWR0aCA8IDkyMCAmJiAoc25hcC5waGFzZSA9PT0gJ3J1bm5pbmcnIHx8IHNuYXAucGhhc2UgPT09ICdyZWN5Y2xpbmcnKSkge1xuICAgICAgaWYgKHRoaXMudGFibGV0T3Blbikge1xuICAgICAgICB0aGlzLnNldFRhYmxldE9wZW4oZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0b3AgSFVEIHZhbHVlc1xuICAgIHRoaXMuc2hpZnRCYWRnZUVsLnRleHRDb250ZW50ID0gYFNISUZUICR7c25hcC5zaGlmdE51bWJlcn0vJHtzbmFwLnRvdGFsU2hpZnRzfWA7XG4gICAgdGhpcy5wcm9maXRWYWx1ZUVsLnRleHRDb250ZW50ID0gYCQke3NuYXAuc2NvcmV9YDtcbiAgICB0aGlzLmFjY3VyYWN5VmFsdWVFbC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWNjdXJhY3lQZXJjZW50fSVgO1xuICAgIHRoaXMuc3VyZ2VQaWxsRWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5lbmVyZ3lTdXJnZUFjdGl2ZSk7XG4gICAgdGhpcy5zdXJnZVBpbGxFbC50ZXh0Q29udGVudCA9IHNuYXAuZW5lcmd5U3VyZ2VBY3RpdmUgPyAnXHUyNkExIFNVUkdFIDJ4JyA6ICdcdTI2QTEgTk9STUFMJztcblxuICAgIC8vIEhhbHQgd2FybmluZyBiYW5uZXJcbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ2hhbHRlZCcpIHtcbiAgICAgIGNvbnN0IGxpbVNwZWMgPSBzaGlmdC5yZWFjdGFudHMuZmluZCgocikgPT4gci5pZCA9PT0gc29sdXRpb24ubGltaXRpbmdJZCk7XG4gICAgICBjb25zdCBoYWx0VGl0bGUgPSB0aGlzLm11c3RHZXQoJ2hhbHQtYmFubmVyLXRpdGxlJyk7XG4gICAgICBjb25zdCBoYWx0U3ViID0gdGhpcy5tdXN0R2V0KCdoYWx0LWJhbm5lci1zdWInKTtcbiAgICAgIGhhbHRUaXRsZS50ZXh0Q29udGVudCA9IGBMSU5FIEhBTFRFRCBcdTIwMTQgJHtsaW1TcGVjPy5uYW1lLnRvVXBwZXJDYXNlKCkgPz8gJ1JFQUNUQU5UJ30gREVQTEVURUQhYDtcbiAgICAgIGhhbHRTdWIudGV4dENvbnRlbnQgPSBgTGltaXRpbmcgcmVhY3RhbnQgaGl0IDAgYWZ0ZXIgJHtzbmFwLnByb2R1Y2VkQ291bnR9ICR7c2hpZnQucHJvZHVjdFBsdXJhbH0uIFBhdXNlIGFsYXJtIHRvIHJlY3ljbGUgZXhjZXNzIHBpbGVzIWA7XG4gICAgICB0aGlzLmhhbHRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFsdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclRhYmxldENvbnRlbnQoc25hcCwgc2hpZnQsIHNvbHV0aW9uLCBsYXN0T3V0Y29tZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRhYmxldENvbnRlbnQoXG4gICAgc25hcDogR2FtZVN0YXRlU25hcHNob3QsXG4gICAgc2hpZnQ6IFNoaWZ0Q29uZmlnLFxuICAgIHNvbHV0aW9uOiBTdG9pY2hpb21ldHJ5U29sdXRpb24sXG4gICAgbGFzdE91dGNvbWU6IFByZWRpY3Rpb25PdXRjb21lIHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBib2R5ID0gdGhpcy5tdXN0R2V0KCd0YWJsZXQtYm9keScpO1xuICAgIGNvbnN0IHByb2R1Y3RJbWcgPSBzaGlmdC5wcm9kdWN0S2luZCA9PT0gJ3NhbmR3aWNoJyA/ICdhc3NldHMvc3ByaXRlcy9zYW5kd2ljaC5wbmcnIDogJ2Fzc2V0cy9zcHJpdGVzL3RhYmxldC5wbmcnO1xuXG4gICAgY29uc3QgcmVjaXBlVGVybXMgPSBzaGlmdC5yZWFjdGFudHNcbiAgICAgIC5tYXAoXG4gICAgICAgIChyKSA9PiBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZXEtdGVybVwiPlxuICAgICAgICAgIDxzdHJvbmcgY2xhc3M9XCJlcS1jb2VmZlwiPiR7ci5jb2VmZn08L3N0cm9uZz5cbiAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzLyR7ci5zcHJpdGVLZXl9LnBuZ1wiIGFsdD1cIiR7ci5uYW1lfVwiIGNsYXNzPVwiZXEtaWNvblwiIC8+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlcS1uYW1lXCI+JHtyLm5hbWV9PC9zcGFuPlxuICAgICAgICA8L3NwYW4+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJzxzcGFuIGNsYXNzPVwiZXEtcGx1c1wiPis8L3NwYW4+Jyk7XG5cbiAgICBjb25zdCBzdG9ja0NhcmRzID0gc2hpZnQucmVhY3RhbnRzXG4gICAgICAubWFwKChyKSA9PiB7XG4gICAgICAgIGNvbnN0IHJlbSA9IHNuYXAucmVtYWluaW5nU3RvY2tbci5pZF0gPz8gMDtcbiAgICAgICAgY29uc3QgaXNaZXJvID0gcmVtID09PSAwO1xuICAgICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZExpbWl0aW5nID09PSByLmlkO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICBjbGFzcz1cInN0b2NrLWNhcmQgJHtpc1NlbGVjdGVkID8gJ3NlbGVjdGVkJyA6ICcnfSAke2lzWmVybyA/ICdkZXBsZXRlZCcgOiAnJ31cIlxuICAgICAgICAgICAgZGF0YS1yZWFjdGFudC1pZD1cIiR7ci5pZH1cIlxuICAgICAgICAgICAgJHtzbmFwLnBoYXNlICE9PSAncHJlZGljdCcgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke3Iuc3ByaXRlS2V5fS5wbmdcIiBhbHQ9XCIke3IubmFtZX1cIiBjbGFzcz1cInN0b2NrLWljb25cIiAvPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0b2NrLW1ldGFcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0b2NrLW5hbWVcIj4ke3IubmFtZX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0b2NrLXJhdGlvXCI+TmVlZHMgJHtyLmNvZWZmfS9iYXRjaDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RvY2stcXR5XCI+JHtyZW19PC9kaXY+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgbGV0IGFjdGlvbkJsb2NrID0gJyc7XG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdwcmVkaWN0Jykge1xuICAgICAgY29uc3QgaGludEh0bWwgPSB0aGlzLmhpbnRWaXNpYmxlXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJoaW50LWJveFwiPlxuICAgICAgICAgICAgIDxzdHJvbmc+Rm9ybXVsYTo8L3N0cm9uZz4gQmF0Y2hlcyA9IDxjb2RlPlN0b2NrIFx1MDBGNyBDb2VmZjwvY29kZT4gKHNtYWxsZXN0IHdpbnMhKTxici8+XG4gICAgICAgICAgICAgPHN0cm9uZz5ZaWVsZDo8L3N0cm9uZz4gPGNvZGU+TWluIEJhdGNoZXMgXHUwMEQ3ICR7c2hpZnQucHJvZHVjdENvZWZmfSAke3NoaWZ0LnByb2R1Y3RQbHVyYWx9PC9jb2RlPlxuICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgIDogJyc7XG5cbiAgICAgIGFjdGlvbkJsb2NrID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LXN0ZXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxzcGFuPjEuIFRBUCBMSU1JVElORyBSRUFDVEFOVCBBQk9WRTwvc3Bhbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGlkPVwiYnRuLWhpbnRcIiBjbGFzcz1cIm1pbmktYnRuXCI+JHt0aGlzLmhpbnRWaXNpYmxlID8gJ0hJREUgSElOVCcgOiAnXHVEODNEXHVEQ0ExIEhJTlQnfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7aGludEh0bWx9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LXN0ZXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1oZWFkZXJcIj48c3Bhbj4yLiBQUkVESUNUIFRIRU9SRVRJQ0FMIFlJRUxEICgke3NoaWZ0LnByb2R1Y3RQbHVyYWwudG9VcHBlckNhc2UoKX0pPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ5aWVsZC1zdGVwcGVyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInN0ZXAtYnRuXCIgZGF0YS1kZWx0YT1cIi01XCI+LTU8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwic3RlcC1idG5cIiBkYXRhLWRlbHRhPVwiLTFcIj4tMTwvYnV0dG9uPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInlpZWxkLXJlYWRvdXRcIiBpZD1cInlpZWxkLXJlYWRvdXRcIj4ke3RoaXMucHJlZGljdGVkWWllbGR9PC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInN0ZXAtYnRuXCIgZGF0YS1kZWx0YT1cIjFcIj4rMTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGVwLWJ0blwiIGRhdGEtZGVsdGE9XCI1XCI+KzU8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGlkPVwiYnRuLXN0YXJ0LWxpbmVcIiBjbGFzcz1cInByaW1hcnktY3RhXCIgJHt0aGlzLnNlbGVjdGVkTGltaXRpbmcgPyAnJyA6ICdkaXNhYmxlZCd9PlxuICAgICAgICAgICR7dGhpcy5zZWxlY3RlZExpbWl0aW5nID8gJ1x1MjVCNiBTVEFSVCBQUk9EVUNUSU9OIExJTkUnIDogJ1NFTEVDVCBMSU1JVElORyBSRUFDVEFOVCd9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdydW5uaW5nJykge1xuICAgICAgY29uc3Qgb3V0Y29tZUJhZGdlID0gbGFzdE91dGNvbWVcbiAgICAgICAgPyBgPGRpdiBjbGFzcz1cImZlZWRiYWNrLXBpbGwgJHtsYXN0T3V0Y29tZS5saW1pdGluZ0NvcnJlY3QgJiYgbGFzdE91dGNvbWUueWllbGRDb3JyZWN0ID8gJ2dvb2QnIDogbGFzdE91dGNvbWUuYm9udXNQcm9maXQgPiAwID8gJ3BhcnRpYWwnIDogJ21pc3MnfVwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgbGFzdE91dGNvbWUubGltaXRpbmdDb3JyZWN0ICYmIGxhc3RPdXRjb21lLnlpZWxkQ29ycmVjdFxuICAgICAgICAgICAgICAgID8gYFx1MjYwNSBQRVJGRUNUIFBSRURJQ1RJT04hICskJHtsYXN0T3V0Y29tZS5ib251c1Byb2ZpdH1gXG4gICAgICAgICAgICAgICAgOiBsYXN0T3V0Y29tZS5ib251c1Byb2ZpdCA+IDBcbiAgICAgICAgICAgICAgICA/IGBcdTI3MTMgUEFSVElBTCBNQVRDSCEgKyQke2xhc3RPdXRjb21lLmJvbnVzUHJvZml0fWBcbiAgICAgICAgICAgICAgICA6ICdXYXRjaCB3aGljaCBjcmF0ZSBoaXRzIDAgZmlyc3QhJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgOiAnJztcbiAgICAgIGFjdGlvbkJsb2NrID0gYFxuICAgICAgICAke291dGNvbWVCYWRnZX1cbiAgICAgICAgPGRpdiBjbGFzcz1cImxpdmUtc3RhdHVzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXR1cy1yb3dcIj48c3Bhbj5QUk9EVUNFRDwvc3Bhbj48c3Ryb25nPiR7c25hcC5wcm9kdWNlZENvdW50fSAvICR7c25hcC50aGVvcmV0aWNhbFlpZWxkfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9ncmVzcy10cmFja1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyZXNzLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7TWF0aC5taW4oMTAwLCAoc25hcC5wcm9kdWNlZENvdW50IC8gTWF0aC5tYXgoMSwgc25hcC50aGVvcmV0aWNhbFlpZWxkKSkgKiAxMDApfSVcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdHVzLW5vdGVcIj5Sb2JvdGljIGFybXMgYXNzZW1ibGluZyAke3NoaWZ0LnByb2R1Y3RQbHVyYWx9Li4uPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdoYWx0ZWQnIHx8IHNuYXAucGhhc2UgPT09ICdyZWN5Y2xpbmcnKSB7XG4gICAgICBjb25zdCBleGNlc3NCdXR0b25zID0gc2hpZnQucmVhY3RhbnRzXG4gICAgICAgIC5maWx0ZXIoKHIpID0+IChzbmFwLnJlbWFpbmluZ1N0b2NrW3IuaWRdID8/IDApID4gMCAmJiAhc25hcC5yZWN5Y2xlZFBpbGVzLmluY2x1ZGVzKHIuaWQpKVxuICAgICAgICAubWFwKFxuICAgICAgICAgIChyKSA9PiBgXG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInJlY3ljbGUtcXVpY2stYnRuXCIgZGF0YS1yZWN5Y2xlLWlkPVwiJHtyLmlkfVwiPlxuICAgICAgICAgICAgICBcdTI2N0IgUkVDWUNMRSArJHtzbmFwLnJlbWFpbmluZ1N0b2NrW3IuaWRdfSAke3IubmFtZS50b1VwcGVyQ2FzZSgpfVxuICAgICAgICAgICAgPC9idXR0b24+YFxuICAgICAgICApXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgYWN0aW9uQmxvY2sgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZWN5Y2xlLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWN5Y2xlLXRpdGxlXCI+XHUyNjdCIEVYQ0VTUyBSRUFDVEFOVFMgT04gRkxPT1I8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVjeWNsZS1zdWJcIj5UYXAgZ2xvd2luZyBleGNlc3MgcGlsZXMgb24gdGhlIGZsb29yIChvciBiZWxvdykgdG8gdHJpZ2dlciBhbiA8c3Ryb25nPkVuZXJneSBTdXJnZTwvc3Ryb25nPiE8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVjeWNsZS1saXN0XCI+XG4gICAgICAgICAgICAke2V4Y2Vzc0J1dHRvbnMgfHwgJzxkaXYgY2xhc3M9XCJzdXJnZS1kb25lXCI+XHUyNkExIEFMTCBFWENFU1MgUkVDWUNMRUQhIFNVUkdFIEFDVElWRSE8L2Rpdj4nfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGFjdGlvbkJsb2NrID0gYDxkaXYgY2xhc3M9XCJzdGF0dXMtbm90ZVwiPlNoaWZ0IGNvbXBsZXRlISBSZXZpZXcgeW91ciBzdXBlcnZpc29yIHJlcG9ydC48L2Rpdj5gO1xuICAgIH1cblxuICAgIGJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInNoaWZ0LWhlYWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNoaWZ0LXRpdGxlXCI+JHtzaGlmdC50aXRsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNoaWZ0LXN1YlwiPiR7c2hpZnQuc3VidGl0bGV9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZWNpcGUtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVjaXBlLWxhYmVsXCI+U1RPSUNISU9NRVRSSUMgUkVDSVBFPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZWNpcGUtZXFcIj5cbiAgICAgICAgICAke3JlY2lwZVRlcm1zfVxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZXEtYXJyb3dcIj5cdTIxOTI8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlcS10ZXJtIHByb2R1Y3RcIj5cbiAgICAgICAgICAgIDxzdHJvbmcgY2xhc3M9XCJlcS1jb2VmZlwiPiR7c2hpZnQucHJvZHVjdENvZWZmfTwvc3Ryb25nPlxuICAgICAgICAgICAgPGltZyBzcmM9XCIke3Byb2R1Y3RJbWd9XCIgYWx0PVwiJHtzaGlmdC5wcm9kdWN0TmFtZX1cIiBjbGFzcz1cImVxLWljb25cIiAvPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJlcS1uYW1lXCI+JHtzaGlmdC5wcm9kdWN0Q29lZmYgPT09IDEgPyBzaGlmdC5wcm9kdWN0TmFtZSA6IHNoaWZ0LnByb2R1Y3RQbHVyYWx9PC9zcGFuPlxuICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdG9jay1ncmlkXCI+JHtzdG9ja0NhcmRzfTwvZGl2PlxuICAgICAgJHthY3Rpb25CbG9ja31cbiAgICBgO1xuXG4gICAgLy8gV2lyZSBkeW5hbWljIGJ1dHRvbnMgaW5zaWRlIHRhYmxldFxuICAgIGlmIChzbmFwLnBoYXNlID09PSAncHJlZGljdCcpIHtcbiAgICAgIGJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zdG9jay1jYXJkJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41KTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkTGltaXRpbmcgPSBidG4uZGF0YXNldC5yZWFjdGFudElkIGFzIFJlYWN0YW50SWQ7XG4gICAgICAgICAgdGhpcy5yZW5kZXJUYWJsZXRDb250ZW50KHNuYXAsIHNoaWZ0LCBzb2x1dGlvbiwgbGFzdE91dGNvbWUpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBoaW50QnRuID0gYm9keS5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1oaW50Jyk7XG4gICAgICBoaW50QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuaGludFZpc2libGUgPSAhdGhpcy5oaW50VmlzaWJsZTtcbiAgICAgICAgdGhpcy5yZW5kZXJUYWJsZXRDb250ZW50KHNuYXAsIHNoaWZ0LCBzb2x1dGlvbiwgbGFzdE91dGNvbWUpO1xuICAgICAgfSk7XG5cbiAgICAgIGJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zdGVwLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNDUpO1xuICAgICAgICAgIGNvbnN0IGRlbHRhID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmRlbHRhIHx8IDApO1xuICAgICAgICAgIHRoaXMucHJlZGljdGVkWWllbGQgPSBNYXRoLm1heCgxLCBNYXRoLm1pbig0MCwgdGhpcy5wcmVkaWN0ZWRZaWVsZCArIGRlbHRhKSk7XG4gICAgICAgICAgY29uc3QgcmVhZG91dCA9IGJvZHkucXVlcnlTZWxlY3RvcignI3lpZWxkLXJlYWRvdXQnKTtcbiAgICAgICAgICBpZiAocmVhZG91dCkgcmVhZG91dC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnByZWRpY3RlZFlpZWxkKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgY29uc3Qgc3RhcnRMaW5lQnRuID0gYm9keS5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1zdGFydC1saW5lJyk7XG4gICAgICBzdGFydExpbmVCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuc2VsZWN0ZWRMaW1pdGluZykgcmV0dXJuO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TdWJtaXRQcmVkaWN0aW9uKHRoaXMuc2VsZWN0ZWRMaW1pdGluZywgdGhpcy5wcmVkaWN0ZWRZaWVsZCk7XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdoYWx0ZWQnIHx8IHNuYXAucGhhc2UgPT09ICdyZWN5Y2xpbmcnKSB7XG4gICAgICBib2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucmVjeWNsZS1xdWljay1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHJpZCA9IGJ0bi5kYXRhc2V0LnJlY3ljbGVJZCBhcyBSZWFjdGFudElkO1xuICAgICAgICAgIHRoaXMuYWN0aW9ucy5vblJlY3ljbGVQaWxlKHJpZCk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dTaGlmdFN1bW1hcnkoc3VtbWFyeTogU2hpZnRTdW1tYXJ5RGF0YSk6IHZvaWQge1xuICAgIGNvbnN0IGxpbVNwZWMgPSBzdW1tYXJ5LnNoaWZ0LnJlYWN0YW50cy5maW5kKChyKSA9PiByLmlkID09PSBzdW1tYXJ5LnNvbHV0aW9uLmxpbWl0aW5nSWQpO1xuICAgIGNvbnN0IGV4Y2Vzc1N1bW1hcnkgPSBzdW1tYXJ5LnNoaWZ0LnJlYWN0YW50c1xuICAgICAgLmZpbHRlcigocikgPT4gc3VtbWFyeS5zb2x1dGlvbi5leGNlc3NCeVJlYWN0YW50W3IuaWRdID4gMClcbiAgICAgIC5tYXAoKHIpID0+IGAke3N1bW1hcnkuc29sdXRpb24uZXhjZXNzQnlSZWFjdGFudFtyLmlkXX0gJHtyLm5hbWV9YClcbiAgICAgIC5qb2luKCcsICcpO1xuXG4gICAgY29uc3QgYm9keSA9IHRoaXMubXVzdEdldCgnc3VtbWFyeS1ib2R5Jyk7XG4gICAgY29uc3QgcHJlZFRleHQgPSBzdW1tYXJ5LnByZWRpY3Rpb25PdXRjb21lXG4gICAgICA/IHN1bW1hcnkucHJlZGljdGlvbk91dGNvbWUubGltaXRpbmdDb3JyZWN0ICYmIHN1bW1hcnkucHJlZGljdGlvbk91dGNvbWUueWllbGRDb3JyZWN0XG4gICAgICAgID8gYFx1MjYwNSBTcG90LW9uISAoKyQke3N1bW1hcnkucHJlZGljdGlvbkJvbnVzfSlgXG4gICAgICAgIDogc3VtbWFyeS5wcmVkaWN0aW9uT3V0Y29tZS5ib251c1Byb2ZpdCA+IDBcbiAgICAgICAgPyBgXHUyNzEzIFBhcnRpYWwgbWF0Y2ggKCskJHtzdW1tYXJ5LnByZWRpY3Rpb25Cb251c30pYFxuICAgICAgICA6ICdNaXNzZWQgXHUyMDE0IGNoZWNrIFN0b2NrIFx1MDBGNyBDb2VmZiEnXG4gICAgICA6ICdcdTIwMTQnO1xuXG4gICAgYm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1raWNrZXJcIj5TSElGVCAke3N1bW1hcnkuc2hpZnQuc2hpZnROdW1iZXJ9IENPTVBMRVRFPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJzdW1tYXJ5LWhlYWRpbmdcIj4ke3N1bW1hcnkuc2hpZnQudGl0bGV9PC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bS1jZWxsXCI+PHNwYW4+TGltaXRpbmcgUmVhY3RhbnQ8L3NwYW4+PHN0cm9uZz4ke2xpbVNwZWM/Lm5hbWUgPz8gJyd9ICgwIGxlZnQpPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW0tY2VsbFwiPjxzcGFuPlRoZW9yZXRpY2FsIFlpZWxkPC9zcGFuPjxzdHJvbmc+JHtzdW1tYXJ5LnNvbHV0aW9uLnRoZW9yZXRpY2FsWWllbGR9ICR7c3VtbWFyeS5zaGlmdC5wcm9kdWN0UGx1cmFsfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtLWNlbGxcIj48c3Bhbj5FeGNlc3MgUmVjeWNsZWQ8L3NwYW4+PHN0cm9uZz4ke2V4Y2Vzc1N1bW1hcnkgfHwgJ05vbmUnfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtLWNlbGxcIj48c3Bhbj5QcmVkaWN0aW9uIEJvbnVzPC9zcGFuPjxzdHJvbmc+JHtwcmVkVGV4dH08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bS1jZWxsXCI+PHNwYW4+UHJvZHVjdGlvbiBSZXZlbnVlPC9zcGFuPjxzdHJvbmc+KyQke3N1bW1hcnkucHJvZHVjdFJldmVudWV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW0tY2VsbCBoaWdobGlnaHRcIj48c3Bhbj5Ub3RhbCBTaGlmdCBQcm9maXQ8L3NwYW4+PHN0cm9uZz4rJCR7c3VtbWFyeS50b3RhbFNoaWZ0UHJvZml0fTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICAke1xuICAgICAgICBzdW1tYXJ5LmVuZXJneVN1cmdlRWFybmVkXG4gICAgICAgICAgPyAnPGRpdiBjbGFzcz1cInN1cmdlLWJhZGdlXCI+XHUyNkExIEVORVJHWSBTVVJHRSBSRUFEWSEgUm9ib3RpYyBhcm1zIHJ1biBhdCAyeCBzcGVlZCBuZXh0IHNoaWZ0ITwvZGl2PidcbiAgICAgICAgICA6ICcnXG4gICAgICB9XG4gICAgYDtcblxuICAgIGNvbnN0IG5leHRCdG4gPSB0aGlzLm11c3RHZXQoJ2J0bi1uZXh0LXNoaWZ0Jyk7XG4gICAgbmV4dEJ0bi50ZXh0Q29udGVudCA9IHN1bW1hcnkuc2hpZnQuc2hpZnROdW1iZXIgPj0gNiA/ICdWSUVXIEZJTkFMIFJFUE9SVCBcdTIxOTInIDogYFNUQVJUIFNISUZUICR7c3VtbWFyeS5zaGlmdC5zaGlmdE51bWJlciArIDF9IFx1MjE5MmA7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0ZpbmFsUmVwb3J0KHJlcG9ydDogRmluYWxSZXBvcnREYXRhKTogdm9pZCB7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgY29uc3QgYm9keSA9IHRoaXMubXVzdEdldCgncmVwb3J0LWJvZHknKTtcbiAgICBib2R5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJyYW5rLXNlYWwgcmFuay0ke3JlcG9ydC5yYW5rfVwiPiR7cmVwb3J0LnJhbmt9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJzdW1tYXJ5LWhlYWRpbmdcIj5TSElGVCBST1RBVElPTiBDT01QTEVURSE8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktZ3JpZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtLWNlbGwgaGlnaGxpZ2h0XCI+PHNwYW4+VG90YWwgRmFjdG9yeSBQcm9maXQ8L3NwYW4+PHN0cm9uZz4kJHtyZXBvcnQudG90YWxQcm9maXR9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW0tY2VsbFwiPjxzcGFuPlByZWRpY3Rpb24gQWNjdXJhY3k8L3NwYW4+PHN0cm9uZz4ke3JlcG9ydC5hY2N1cmFjeVBlcmNlbnR9JSAoJHtyZXBvcnQucHJlZGljdGlvbnNQZXJmZWN0fS8ke3JlcG9ydC5wcmVkaWN0aW9uc1RvdGFsfSk8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bS1jZWxsXCI+PHNwYW4+UHJvZHVjdHMgU2hpcHBlZDwvc3Bhbj48c3Ryb25nPiR7cmVwb3J0LnRvdGFsUHJvZHVjdHNNYWRlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3VtLWNlbGxcIj48c3Bhbj5FeGNlc3MgVW5pdHMgUmVjeWNsZWQ8L3NwYW4+PHN0cm9uZz4ke3JlcG9ydC50b3RhbEV4Y2Vzc1JlY3ljbGVkfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnJlcG9ydE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHJlcG9ydC50b3RhbFByb2ZpdCA+IHRoaXMuYmVzdFByb2ZpdCB8fCByZXBvcnQuYWNjdXJhY3lQZXJjZW50ID4gdGhpcy5iZXN0QWNjdXJhY3kpIHtcbiAgICAgIHRoaXMuYmVzdFByb2ZpdCA9IE1hdGgubWF4KHRoaXMuYmVzdFByb2ZpdCwgcmVwb3J0LnRvdGFsUHJvZml0KTtcbiAgICAgIHRoaXMuYmVzdEFjY3VyYWN5ID0gTWF0aC5tYXgodGhpcy5iZXN0QWNjdXJhY3ksIHJlcG9ydC5hY2N1cmFjeVBlcmNlbnQpO1xuICAgICAgdm9pZCBzYXZlUmVjb3Jkcyh7XG4gICAgICAgIGJlc3RQcm9maXQ6IHRoaXMuYmVzdFByb2ZpdCxcbiAgICAgICAgYmVzdEFjY3VyYWN5OiB0aGlzLmJlc3RBY2N1cmFjeSxcbiAgICAgICAgc2hpZnRzQ29tcGxldGVkOiA2LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ1duQixNQUFNLFlBQW9DO0FBQUEsSUFDeEMsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBQ04sS0FBSztBQUFBLElBQ0wsU0FBUztBQUFBLElBQ1QsT0FBTztBQUFBLElBQ1AsT0FBTztBQUFBLElBQ1AsU0FBUztBQUFBLElBQ1QsT0FBTztBQUFBLEVBQ1Q7QUFFTyxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQixNQUEyQjtBQUFBLElBQzNCLFVBQVUsb0JBQUksSUFBeUI7QUFBQSxJQUN2QyxRQUFpQztBQUFBLElBQ2pDLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUNYLGlCQUFpQjtBQUFBLElBRWxCLFNBQWU7QUFDcEIsVUFBSSxLQUFLLFVBQVU7QUFDakIsWUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUM5QyxlQUFLLEtBQUssSUFBSSxPQUFPLEVBQUUsTUFBTSxNQUFNLE1BQVM7QUFBQSxRQUM5QztBQUNBLFlBQUksQ0FBQyxLQUFLLFNBQVMsS0FBSyxTQUFTLEtBQUssTUFBTSxRQUFRO0FBQ2xELGVBQUssS0FBSyxNQUFNLEtBQUssRUFBRSxNQUFNLE1BQU0sTUFBUztBQUFBLFFBQzlDO0FBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxXQUFXO0FBRWhCLFVBQUk7QUFDRixjQUFNLFdBQVcsT0FBTyxnQkFBaUIsT0FBa0U7QUFDM0csWUFBSSxVQUFVO0FBQ1osZUFBSyxNQUFNLElBQUksU0FBUztBQUN4QixjQUFJLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDbEMsaUJBQUssS0FBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU0sTUFBUztBQUFBLFVBQzlDO0FBQUEsUUFDRjtBQUFBLE1BQ0YsUUFBUTtBQUNOLGFBQUssTUFBTTtBQUFBLE1BQ2I7QUFFQSxVQUFJLENBQUMsS0FBSyxPQUFPO0FBQ2YsYUFBSyxRQUFRLElBQUksTUFBTSw4QkFBOEI7QUFDckQsYUFBSyxNQUFNLE9BQU87QUFDbEIsYUFBSyxNQUFNLFNBQVM7QUFBQSxNQUN0QjtBQUNBLFVBQUksQ0FBQyxLQUFLLE9BQU87QUFDZixhQUFLLEtBQUssTUFBTSxLQUFLLEVBQUUsTUFBTSxNQUFNLE1BQVM7QUFBQSxNQUM5QztBQUVBLFVBQUksQ0FBQyxLQUFLLGdCQUFnQjtBQUN4QixhQUFLLGlCQUFpQjtBQUN0QixhQUFLLEtBQUssY0FBYztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLElBRUEsTUFBYyxnQkFBK0I7QUFDM0MsVUFBSSxDQUFDLEtBQUssSUFBSztBQUNmLFlBQU0sVUFBVSxPQUFPLFFBQVEsU0FBUztBQUN4QyxZQUFNLFFBQVE7QUFBQSxRQUNaLFFBQVEsSUFBSSxPQUFPLENBQUMsS0FBSyxHQUFHLE1BQU07QUFDaEMsY0FBSTtBQUNGLGtCQUFNLE9BQU8sTUFBTSxNQUFNLEdBQUc7QUFDNUIsZ0JBQUksQ0FBQyxLQUFLLEdBQUk7QUFDZCxrQkFBTSxNQUFNLE1BQU0sS0FBSyxZQUFZO0FBQ25DLGdCQUFJLENBQUMsS0FBSyxJQUFLO0FBQ2Ysa0JBQU0sVUFBVSxNQUFNLEtBQUssSUFBSSxnQkFBZ0IsSUFBSSxNQUFNLENBQUMsQ0FBQztBQUMzRCxpQkFBSyxRQUFRLElBQUksS0FBSyxPQUFPO0FBQUEsVUFDL0IsUUFBUTtBQUFBLFVBRVI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8sS0FBSyxLQUFhLFNBQVMsS0FBVztBQUMzQyxVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssU0FBVTtBQUNsQyxVQUFJLEtBQUssT0FBTyxLQUFLLFFBQVEsSUFBSSxHQUFHLEdBQUc7QUFDckMsWUFBSTtBQUNGLGNBQUksS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUNsQyxpQkFBSyxLQUFLLElBQUksT0FBTyxFQUFFLE1BQU0sTUFBTSxNQUFTO0FBQUEsVUFDOUM7QUFDQSxnQkFBTSxNQUFNLEtBQUssSUFBSSxtQkFBbUI7QUFDeEMsZ0JBQU0sT0FBTyxLQUFLLElBQUksV0FBVztBQUNqQyxjQUFJLFNBQVMsS0FBSyxRQUFRLElBQUksR0FBRztBQUNqQyxlQUFLLEtBQUssUUFBUTtBQUNsQixjQUFJLFFBQVEsSUFBSTtBQUNoQixlQUFLLFFBQVEsS0FBSyxJQUFJLFdBQVc7QUFDakMsY0FBSSxNQUFNLENBQUM7QUFDWDtBQUFBLFFBQ0YsUUFBUTtBQUFBLFFBRVI7QUFBQSxNQUNGO0FBQ0EsVUFBSTtBQUNGLGNBQU0sS0FBSyxJQUFJLE1BQU0sVUFBVSxHQUFHLENBQUM7QUFDbkMsV0FBRyxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLE1BQU0sQ0FBQztBQUMzQyxhQUFLLEdBQUcsS0FBSyxFQUFFLE1BQU0sTUFBTSxNQUFTO0FBQUEsTUFDdEMsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLFFBQVEsQ0FBQyxLQUFLO0FBQ25CLFVBQUksS0FBSyxPQUFPO0FBQ2QsWUFBSSxLQUFLLE9BQU87QUFDZCxlQUFLLE1BQU0sTUFBTTtBQUFBLFFBQ25CLFdBQVcsS0FBSyxVQUFVO0FBQ3hCLGVBQUssS0FBSyxNQUFNLEtBQUssRUFBRSxNQUFNLE1BQU0sTUFBUztBQUFBLFFBQzlDO0FBQUEsTUFDRjtBQUNBLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxFQUNGOzs7QUNwSUEsc0JBQW1COzs7QUNFWixNQUFNLFNBQXdCO0FBQUEsSUFDbkM7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLHFCQUFxQixPQUEyQztBQUM5RSxVQUFNLG9CQUFvQixDQUFDO0FBQzNCLFFBQUksYUFBYTtBQUNqQixRQUFJLGFBQXlCLE1BQU0sVUFBVSxDQUFDLEVBQUU7QUFFaEQsZUFBVyxLQUFLLE1BQU0sV0FBVztBQUMvQixZQUFNLFVBQVUsS0FBSyxNQUFNLEVBQUUsYUFBYSxFQUFFLEtBQUs7QUFDakQsd0JBQWtCLEVBQUUsRUFBRSxJQUFJO0FBQzFCLFVBQUksVUFBVSxZQUFZO0FBQ3hCLHFCQUFhO0FBQ2IscUJBQWEsRUFBRTtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUVBLFVBQU0sbUJBQW1CLENBQUM7QUFDMUIsUUFBSSxtQkFBbUI7QUFDdkIsZUFBVyxLQUFLLE1BQU0sV0FBVztBQUMvQixZQUFNLFNBQVMsRUFBRSxhQUFhLGFBQWEsRUFBRTtBQUM3Qyx1QkFBaUIsRUFBRSxFQUFFLElBQUk7QUFDekIsMEJBQW9CO0FBQUEsSUFDdEI7QUFFQSxXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0EsWUFBWTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGtCQUFrQixhQUFhLE1BQU07QUFBQSxNQUNyQztBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FEN0xBLE1BQU0sY0FBYztBQUFBLElBQ2xCLEVBQUUsUUFBUSxNQUFNLFFBQVEsTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLFlBQVksTUFBTSxZQUFZLE1BQU0sVUFBVSxJQUFJLFVBQVUsSUFBSTtBQUFBLElBQ3RILEVBQUUsUUFBUSxNQUFNLFFBQVEsSUFBTSxNQUFNLE1BQU0sTUFBTSxLQUFNLFlBQVksTUFBTSxZQUFZLElBQU0sVUFBVSxJQUFJLFVBQVUsR0FBRztBQUFBLElBQ3JILEVBQUUsUUFBUSxNQUFNLFFBQVEsS0FBTSxNQUFNLE1BQU0sTUFBTSxLQUFNLFlBQVksTUFBTSxZQUFZLEtBQU0sVUFBVSxJQUFJLFVBQVUsR0FBRztBQUFBLEVBQ3ZIO0FBRUEsTUFBTSxnQkFBZ0IsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHO0FBQ3JDLE1BQU0sY0FBYyxFQUFFLFFBQVEsS0FBSyxRQUFRLElBQUksTUFBTSxLQUFLLE1BQU0sSUFBSTtBQUNwRSxNQUFNLGlCQUFpQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFDekMsTUFBTSxjQUFjLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUN0QyxNQUFNLG9CQUFvQjtBQUFBLElBQ3hCLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUFBLElBQ2xCLEVBQUUsR0FBRyxLQUFLLEdBQUcsR0FBRztBQUFBLEVBQ2xCO0FBRU8sTUFBTSxlQUFOLGNBQTJCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3JDO0FBQUEsSUFDQTtBQUFBLElBRUEsU0FBcUI7QUFBQSxJQUNyQixRQUFvQjtBQUFBLElBQ3BCLGFBQWE7QUFBQSxJQUNiLFFBQXFCLE9BQU8sQ0FBQztBQUFBLElBQzdCLFdBQWtDLHFCQUFxQixPQUFPLENBQUMsQ0FBQztBQUFBLElBRWhFLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLGdCQUFnQjtBQUFBLElBQ2hCLGlCQUF5QyxDQUFDO0FBQUEsSUFDMUMsZ0JBQWdCLG9CQUFJLElBQWdCO0FBQUEsSUFDcEMsb0JBQW9CO0FBQUEsSUFDcEIsNkJBQTZCO0FBQUEsSUFDN0IsbUJBQW1CO0FBQUEsSUFDbkIscUJBQXFCO0FBQUEsSUFDckIsb0JBQW9CO0FBQUEsSUFDcEIsc0JBQXNCO0FBQUEsSUFDdEIsb0JBQW9CO0FBQUEsSUFDcEIsY0FBd0M7QUFBQSxJQUN4QyxTQUFTO0FBQUE7QUFBQSxJQUdULGFBQWE7QUFBQSxJQUNiLG1CQUFtQjtBQUFBLElBQ25CLGFBQWE7QUFBQSxJQUNiLG1CQUFtQjtBQUFBLElBQ25CLGlCQUFpQjtBQUFBLElBQ2pCLG1CQUFtQjtBQUFBLElBQ25CLHNCQUFzQjtBQUFBO0FBQUEsSUFHdEI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFFBQXNCLENBQUM7QUFBQSxJQUN2QjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGlCQUE2QyxDQUFDO0FBQUEsSUFDOUMsZUFBeUMsQ0FBQztBQUFBLElBQzFDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUEsY0FBNEIsQ0FBQztBQUFBLElBQzdCLGdCQUFnQyxDQUFDO0FBQUEsSUFDakM7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxlQUFlLENBQUM7QUFBQSxJQUMvQjtBQUFBLElBRU8sVUFBVSxPQUFxQixXQUFpQztBQUNyRSxXQUFLLFFBQVE7QUFDYixXQUFLLFlBQVk7QUFBQSxJQUNuQjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxLQUFLLE1BQU0saUJBQWlCLHNDQUFzQztBQUN2RSxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssTUFBTSxhQUFhLDhCQUE4QjtBQUMzRCxXQUFLLEtBQUssWUFBWSxrQkFBa0IseUNBQXlDO0FBQUEsUUFDL0UsWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLE1BQ2YsQ0FBQztBQUNELFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxNQUFNLFNBQVMsMEJBQTBCO0FBQ25ELFdBQUssS0FBSyxNQUFNLFlBQVksNkJBQTZCO0FBQ3pELFdBQUssS0FBSyxNQUFNLFVBQVUsMkJBQTJCO0FBQ3JELFdBQUssS0FBSyxNQUFNLGVBQWUsZ0NBQWdDO0FBQy9ELFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sYUFBYSw4QkFBOEI7QUFDM0QsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sWUFBWSw2QkFBNkI7QUFBQSxJQUMzRDtBQUFBLElBRU8sU0FBZTtBQUNwQixXQUFLLGNBQWM7QUFFbkIsVUFBSSxDQUFDLEtBQUssTUFBTSxPQUFPLGdCQUFnQixHQUFHO0FBQ3hDLGFBQUssTUFBTSxPQUFPO0FBQUEsVUFDaEIsS0FBSztBQUFBLFVBQ0wsUUFBUSxLQUFLLE1BQU0scUJBQXFCLGtCQUFrQixFQUFFLE9BQU8sR0FBRyxLQUFLLEdBQUcsQ0FBQztBQUFBLFVBQy9FLFdBQVc7QUFBQSxVQUNYLFFBQVE7QUFBQSxRQUNWLENBQUM7QUFBQSxNQUNIO0FBRUEsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBRzdDLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsZUFBZSxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxJQUFJO0FBQ3RGLFdBQUssZUFBZSxJQUFJLEtBQUssT0FBTztBQUdwQyxXQUFLLG1CQUFtQixLQUFLLElBQUksU0FBUztBQUMxQyxXQUFLLGVBQWUsSUFBSSxLQUFLLGdCQUFnQjtBQUc3QyxXQUFLLGdCQUFnQixLQUFLLElBQUksU0FBUztBQUN2QyxXQUFLLGVBQWUsSUFBSSxLQUFLLGFBQWE7QUFHMUMsV0FBSyxjQUFjLEtBQUssSUFBSSxPQUFPLFlBQVksR0FBRyxZQUFZLElBQUksSUFBSSxJQUFJLFNBQVUsQ0FBRztBQUN2RixXQUFLLGdCQUFnQixLQUFLLElBQUksTUFBTSxZQUFZLEdBQUcsWUFBWSxHQUFHLGFBQWEsRUFBRSxVQUFVLEtBQUssSUFBSSxFQUFFLFNBQVMsSUFBSTtBQUNuSCxZQUFNLGlCQUFpQixLQUFLLElBQUksU0FBUztBQUN6QyxxQkFBZSxVQUFVLFFBQVUsR0FBRztBQUN0QyxxQkFBZSxnQkFBZ0IsWUFBWSxJQUFJLElBQUksWUFBWSxJQUFJLElBQUksS0FBSyxJQUFJLENBQUM7QUFDakYscUJBQWUsVUFBVSxHQUFHLFNBQVUsQ0FBQztBQUN2QyxxQkFBZSxrQkFBa0IsWUFBWSxJQUFJLElBQUksWUFBWSxJQUFJLElBQUksS0FBSyxJQUFJLENBQUM7QUFDbkYsWUFBTSxlQUFlLEtBQUssSUFBSSxLQUFLLFlBQVksR0FBRyxZQUFZLElBQUksSUFBSSxrQkFBa0I7QUFBQSxRQUN0RixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQUUsVUFBVSxHQUFHO0FBQ2hCLFdBQUssZUFBZSxJQUFJLENBQUMsS0FBSyxhQUFhLEtBQUssZUFBZSxnQkFBZ0IsWUFBWSxDQUFDO0FBRzVGLFdBQUssaUJBQWlCLENBQUM7QUFDdkIsV0FBSyxlQUFlLENBQUM7QUFDckIsaUJBQVcsT0FBTyxtQkFBbUI7QUFDbkMsY0FBTSxPQUFPLEtBQUssSUFBSSxPQUFPLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxJQUFJLFVBQVUsQ0FBQztBQUMvRCxjQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sSUFBSSxHQUFHLElBQUksR0FBRyxlQUFlLEVBQUUsVUFBVSxLQUFLLElBQUksRUFBRSxTQUFTLElBQUk7QUFDL0YsYUFBSyxlQUFlLElBQUksQ0FBQyxNQUFNLE1BQU0sQ0FBQztBQUN0QyxhQUFLLGFBQWEsS0FBSyxJQUFJO0FBQzNCLGFBQUssZUFBZSxLQUFLLE1BQU07QUFBQSxNQUNqQztBQUdBLFdBQUssUUFBUSxZQUFZLElBQUksQ0FBQyxLQUFLLFFBQVEsS0FBSyxpQkFBaUIsS0FBSyxHQUFHLENBQUM7QUFHMUUsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLE9BQU8sY0FBYyxHQUFHLGNBQWMsSUFBSSxHQUFHLElBQUksU0FBVSxDQUFHO0FBQzVGLFdBQUssa0JBQWtCLEtBQUssSUFBSSxNQUFNLGNBQWMsR0FBRyxjQUFjLEdBQUcsV0FBVyxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxJQUFJO0FBQ3RILFdBQUssZUFBZSxJQUFJLENBQUMsS0FBSyxlQUFlLEtBQUssZUFBZSxDQUFDO0FBR2xFLFlBQU0sU0FBUyxLQUFLLElBQUksU0FBUztBQUNqQyxhQUFPLFVBQVUsUUFBVSxJQUFJO0FBQy9CLGFBQU8sZ0JBQWdCLFlBQVksT0FBTyxJQUFJLFlBQVksT0FBTyxJQUFJLEtBQUssSUFBSSxFQUFFO0FBQ2hGLGFBQU8sVUFBVSxHQUFHLFNBQVUsR0FBRztBQUNqQyxhQUFPLGtCQUFrQixZQUFZLE9BQU8sSUFBSSxZQUFZLE9BQU8sSUFBSSxLQUFLLElBQUksRUFBRTtBQUNsRixZQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssWUFBWSxNQUFNLFlBQVksT0FBTyxJQUFJLGtCQUFrQjtBQUFBLFFBQ3pGLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFBRSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxzQkFBc0IsS0FBSyxJQUFJLEtBQUssWUFBWSxNQUFNLFlBQVksT0FBTyxJQUFJLEtBQUs7QUFBQSxRQUNyRixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQUUsVUFBVSxHQUFHO0FBQ2hCLFdBQUssZUFBZSxJQUFJLENBQUMsUUFBUSxXQUFXLEtBQUssbUJBQW1CLENBQUM7QUFHckUsV0FBSyxtQkFBbUIsS0FBSyxJQUFJLE1BQU0sZUFBZSxHQUFHLGVBQWUsR0FBRyxZQUFZLEVBQUUsVUFBVSxLQUFLLElBQUksRUFBRSxTQUFTLElBQUk7QUFDM0gsV0FBSyxlQUFlLElBQUksS0FBSyxnQkFBZ0I7QUFHN0MsV0FBSyxvQkFBb0IsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsV0FBVyxLQUFLO0FBQ2xFLFdBQUssZUFBZSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsSUFBSSxVQUFVLElBQUk7QUFDNUQsWUFBTSxlQUFlLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLFVBQVUsSUFBSSxFQUFFLGVBQWUsR0FBRyxRQUFRO0FBQ3pGLFdBQUssZUFBZSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSztBQUFBLFFBQzNDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFBRSxVQUFVLEdBQUc7QUFDaEIsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTO0FBQ2pDLGFBQU8sVUFBVSxVQUFVLElBQUk7QUFDL0IsYUFBTyxnQkFBZ0IsS0FBSyxJQUFJLEtBQUssSUFBSSxDQUFDO0FBQzFDLFlBQU0sV0FBVyxLQUFLLElBQUksS0FBSyxHQUFHLElBQUksaUJBQWlCO0FBQUEsUUFDckQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUNoQixXQUFLLGtCQUFrQixJQUFJLENBQUMsS0FBSyxjQUFjLGNBQWMsS0FBSyxjQUFjLFFBQVEsUUFBUSxDQUFDO0FBQ2pHLFdBQUssa0JBQWtCO0FBQUEsUUFDckIsSUFBSSxjQUFBQSxRQUFPLEtBQUssT0FBTyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQy9CLGNBQUFBLFFBQU8sS0FBSyxPQUFPO0FBQUEsTUFDckI7QUFDQSxXQUFLLGtCQUFrQixHQUFHLGVBQWUsTUFBTTtBQUM3QyxZQUFJLEtBQUssVUFBVSxVQUFVO0FBQzNCLGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsTUFDRixDQUFDO0FBQ0QsV0FBSyxlQUFlLElBQUksS0FBSyxpQkFBaUI7QUFHOUMsV0FBSyxrQkFBa0IsS0FBSyxJQUFJLEtBQUssY0FBYyxHQUFHLE1BQU0sNkNBQW1DO0FBQUEsUUFDN0YsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUFFLFVBQVUsR0FBRyxFQUFFLFdBQVcsS0FBSztBQUNsQyxXQUFLLGVBQWUsSUFBSSxLQUFLLGVBQWU7QUFHNUMsV0FBSyxVQUFVLEdBQUcsS0FBSztBQUd2QixXQUFLLFlBQVksS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDcEQsV0FBSyxnQkFBZ0IsQ0FBQyxhQUFrQztBQUN0RCxhQUFLLFlBQVksU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLE1BQ2xEO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFDMUMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQUEsUUFDN0M7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsaUJBQ04sT0FDQSxLQUNZO0FBRVosWUFBTSxVQUFVLEtBQUssSUFBSSxPQUFPLElBQUksTUFBTSxJQUFJLE9BQU8sSUFBSSxJQUFJLFNBQVUsQ0FBRztBQUMxRSxZQUFNLFlBQVksS0FBSyxJQUNwQixPQUFPLElBQUksTUFBTSxJQUFJLE1BQU0sa0JBQWtCLENBQUMsRUFDOUMsVUFBVSxLQUFLLElBQUksRUFDbkIsU0FBUyxHQUFJO0FBR2hCLFlBQU0sY0FBYyxLQUFLLElBQ3RCLE1BQU0sSUFBSSxRQUFRLElBQUksUUFBUSxPQUFPLEVBQ3JDLFVBQVUsS0FBSyxJQUFJLEVBQ25CLFNBQVMsSUFBSTtBQUdoQixZQUFNLGlCQUFpQixLQUFLLElBQUksVUFBVSxJQUFJLFFBQVEsSUFBSSxTQUFTLEVBQUU7QUFHckUsWUFBTSxZQUFZLEtBQUssSUFBSSxTQUFTO0FBQ3BDLFlBQU0sS0FBSyxJQUFJLFNBQVM7QUFDeEIsWUFBTSxLQUFLLElBQUksU0FBUztBQUN4QixnQkFBVSxVQUFVLFNBQVUsSUFBSTtBQUNsQyxnQkFBVSxnQkFBZ0IsSUFBSSxJQUFJLEtBQUssSUFBSSxDQUFDO0FBQzVDLGdCQUFVLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDckMsZ0JBQVUsa0JBQWtCLElBQUksSUFBSSxLQUFLLElBQUksQ0FBQztBQUU5QyxZQUFNLGNBQWMsS0FBSyxJQUN0QixNQUFNLEtBQUssSUFBSSxLQUFLLElBQUksV0FBVyxFQUNuQyxVQUFVLEdBQUcsRUFDYixTQUFTLElBQUk7QUFFaEIsWUFBTSxlQUFlLEtBQUssSUFDdkIsS0FBSyxLQUFLLElBQUksS0FBSyxHQUFHLFNBQVM7QUFBQSxRQUM5QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFFbkIsWUFBTSxlQUFlLEtBQUssSUFDdkIsS0FBSyxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUs7QUFBQSxRQUM1QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFHbkIsWUFBTSxNQUFNLElBQUksU0FBUztBQUN6QixZQUFNLE1BQU0sSUFBSSxTQUFTO0FBQ3pCLFlBQU0sa0JBQWtCLEtBQUssSUFBSSxVQUFVLEtBQUssR0FBRyxFQUFFLFdBQVcsS0FBSztBQUNyRSxZQUFNLGFBQWEsS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLElBQUksU0FBVSxJQUFJLEVBQUUsZUFBZSxLQUFLLE9BQVE7QUFDekYsWUFBTSxhQUFhLEtBQUssSUFBSSxTQUFTO0FBQ3JDLGlCQUFXLFVBQVUsUUFBVSxJQUFJO0FBQ25DLGlCQUFXLGdCQUFnQixLQUFLLElBQUksS0FBSyxJQUFJLENBQUM7QUFDOUMsaUJBQVcsVUFBVSxHQUFHLFNBQVUsQ0FBQztBQUNuQyxpQkFBVyxrQkFBa0IsS0FBSyxJQUFJLEtBQUssSUFBSSxDQUFDO0FBQ2hELFlBQU0sY0FBYyxLQUFLLElBQ3RCLEtBQUssR0FBRyxJQUFJLGFBQWE7QUFBQSxRQUN4QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sY0FBMEMsQ0FBQztBQUNqRCxZQUFNLFVBQVU7QUFBQSxRQUNkLEVBQUUsR0FBRyxLQUFLLEdBQUcsRUFBRTtBQUFBLFFBQ2YsRUFBRSxHQUFHLElBQUksR0FBRyxFQUFFO0FBQUEsUUFDZCxFQUFFLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFBQSxNQUNqQjtBQUNBLGlCQUFXLE9BQU8sU0FBUztBQUN6QixjQUFNLE1BQU0sS0FBSyxJQUFJLE1BQU0sSUFBSSxHQUFHLElBQUksR0FBRyxXQUFXLEVBQUUsU0FBUyxJQUFJO0FBQ25FLG9CQUFZLEtBQUssR0FBRztBQUFBLE1BQ3RCO0FBQ0Esc0JBQWdCLElBQUksQ0FBQyxZQUFZLEdBQUcsYUFBYSxZQUFZLFdBQVcsQ0FBQztBQUV6RSxZQUFNLGdCQUFnQixLQUFLLElBQ3hCLEtBQUssS0FBSyxNQUFNLEdBQUcsS0FBSyxFQUFFLEVBQzFCLFVBQVUsR0FBRyxFQUNiLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUN6QyxvQkFBYyxHQUFHLGVBQWUsTUFBTTtBQUNwQyxjQUFNLE9BQU8sS0FBSyxNQUFNLFVBQVUsS0FBSztBQUN2QyxZQUFJLE1BQU07QUFDUixlQUFLLFlBQVksS0FBSyxFQUFFO0FBQUEsUUFDMUI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLGVBQWUsSUFBSTtBQUFBLFFBQ3RCO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRixDQUFDO0FBRUQsYUFBTztBQUFBLFFBQ0w7QUFBQSxRQUNBLEdBQUc7QUFBQSxRQUNIO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGdCQUFnQixRQUF1QjtBQUM1QyxXQUFLLHNCQUFzQjtBQUMzQixVQUFJLEtBQUssT0FBTztBQUNkLGFBQUssWUFBWSxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUFBLE1BQ3REO0FBQUEsSUFDRjtBQUFBLElBRU8sWUFBWSxHQUFXLEdBQWlCO0FBQzdDLFVBQUksQ0FBQyxLQUFLLGVBQWdCO0FBQzFCLFlBQU0sa0JBQWtCLEtBQUssT0FBTyxLQUFLLFdBQVcsYUFBYSxLQUFLO0FBQ3RFLFlBQU0sVUFBVSxrQkFBa0IsSUFBSSxNQUFNO0FBQzVDLFlBQU0sVUFBVTtBQUNoQixZQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssSUFBSSxPQUFPO0FBRXpDLFlBQU0sVUFBVTtBQUNoQixZQUFNLFVBQVU7QUFDaEIsWUFBTSxRQUFRLEtBQUssSUFBSSxVQUFVLFNBQVMsVUFBVSxPQUFPO0FBQzNELFlBQU0sZUFBZSxjQUFBQSxRQUFPLEtBQUssTUFBTSxPQUFPLE1BQU0sSUFBSTtBQUV4RCxXQUFLLGVBQWUsU0FBUyxZQUFZO0FBQ3pDLFdBQUssZUFBZTtBQUFBLFFBQ2xCLFVBQVU7QUFBQSxRQUNWLFVBQVUsVUFBVTtBQUFBLE1BQ3RCO0FBR0EsWUFBTSxZQUFhLElBQUksZUFBZ0I7QUFDdkMsWUFBTSxZQUFhLElBQUksZUFBZ0I7QUFDdkMsWUFBTSxVQUFVLEtBQUssSUFBSSxNQUFNLFlBQVksTUFBTSxZQUFZLElBQUk7QUFDakUsV0FBSyxRQUFRLFNBQVMsT0FBTztBQUFBLElBQy9CO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxRQUFRO0FBQ2IsV0FBSyxhQUFhO0FBQ2xCLFdBQUssUUFBUTtBQUNiLFdBQUssUUFBUTtBQUNiLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssNkJBQTZCO0FBQ2xDLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssY0FBYztBQUNuQixXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRU8sWUFBa0I7QUFDdkIsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQzVCLFdBQUssY0FBYztBQUNuQixXQUFLLFNBQVM7QUFDZCxXQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ3RCLFdBQUssWUFBWSxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUNwRCxXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRU8sY0FBb0I7QUFDekIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLFFBQWM7QUFDbkIsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVRLFVBQVUsT0FBZSxPQUFPLE1BQVk7QUFDbEQsV0FBSyxhQUFhO0FBQ2xCLFdBQUssUUFBUSxPQUFPLEtBQUs7QUFDekIsV0FBSyxXQUFXLHFCQUFxQixLQUFLLEtBQUs7QUFDL0MsV0FBSyxRQUFRO0FBQ2IsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssNkJBQTZCO0FBQ2xDLFdBQUssY0FBYztBQUNuQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGNBQWMsTUFBTTtBQUN6QixXQUFLLGlCQUFpQjtBQUV0QixXQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLGlCQUFXLEtBQUssS0FBSyxNQUFNLFdBQVc7QUFDcEMsYUFBSyxlQUFlLEVBQUUsRUFBRSxJQUFJLEVBQUU7QUFBQSxNQUNoQztBQUVBLFdBQUssa0JBQWtCLFdBQVcsS0FBSztBQUN2QyxXQUFLLG9CQUFvQixRQUFRLEdBQUc7QUFDcEMsV0FBSyxnQkFBZ0IsV0FBVyxLQUFLLGlCQUFpQjtBQUd0RCxlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssTUFBTSxRQUFRLEtBQUs7QUFDMUMsY0FBTSxPQUFPLEtBQUssTUFBTSxDQUFDO0FBQ3pCLGNBQU0sT0FBTyxLQUFLLE1BQU0sVUFBVSxDQUFDO0FBQ25DLGFBQUssWUFBWSxXQUFXLEtBQUssU0FBUztBQUMxQyxhQUFLLGFBQWEsUUFBUSxLQUFLLEtBQUssWUFBWSxDQUFDO0FBQ2pELGFBQUssZ0JBQWdCLFdBQVcsS0FBSztBQUNyQyxhQUFLLGNBQWMsbUJBQW1CO0FBQ3RDLGFBQUssVUFBVSxLQUFLO0FBQ3BCLGFBQUssVUFBVSxTQUFTLENBQUM7QUFDekIsbUJBQVcsUUFBUSxLQUFLLGFBQWE7QUFDbkMsZUFBSyxXQUFXLEtBQUssU0FBUztBQUFBLFFBQ2hDO0FBQ0EsYUFBSyx1QkFBdUIsQ0FBQztBQUFBLE1BQy9CO0FBRUEsVUFBSSxNQUFNO0FBQ1IsYUFBSyxVQUFVO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBdUIsU0FBdUI7QUFDcEQsWUFBTSxPQUFPLEtBQUssTUFBTSxPQUFPO0FBQy9CLFlBQU0sT0FBTyxLQUFLLE1BQU0sVUFBVSxPQUFPO0FBQ3pDLFlBQU0sUUFBUSxLQUFLLGVBQWUsS0FBSyxFQUFFLEtBQUs7QUFFOUMsV0FBSyxhQUFhLFFBQVEsT0FBTyxLQUFLLENBQUM7QUFDdkMsVUFBSSxVQUFVLEdBQUc7QUFDZixhQUFLLGFBQWEsU0FBUyxTQUFTO0FBQUEsTUFDdEMsV0FBVyxRQUFRLEtBQUssT0FBTztBQUM3QixhQUFLLGFBQWEsU0FBUyxTQUFTO0FBQUEsTUFDdEMsT0FBTztBQUNMLGFBQUssYUFBYSxTQUFTLFNBQVM7QUFBQSxNQUN0QztBQUdBLFdBQUssZUFBZSxVQUFVLElBQUk7QUFDbEMsWUFBTSxlQUFlLEtBQUssSUFBSSxPQUFPLENBQUM7QUFDdEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxjQUFjLEtBQUs7QUFDckMsY0FBTSxNQUFNLElBQUk7QUFDaEIsY0FBTSxNQUFNLEtBQUssTUFBTSxJQUFJLENBQUM7QUFDNUIsY0FBTSxNQUFNLE1BQU0sS0FBSztBQUN2QixjQUFNLEtBQUssSUFBSSxNQUFNO0FBQ3JCLGNBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxJQUFJLElBQUksS0FBSyxTQUFTLEVBQUUsU0FBUyxJQUFJO0FBQ2pFLGFBQUssZUFBZSxJQUFJLElBQUk7QUFBQSxNQUM5QjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGlCQUFpQixZQUF3QixnQkFBOEI7QUFDNUUsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsVUFBVztBQUMzRCxXQUFLLE1BQU0sT0FBTztBQUVsQixZQUFNLGtCQUFrQixlQUFlLEtBQUssU0FBUztBQUNyRCxZQUFNLGVBQWUsbUJBQW1CLEtBQUssU0FBUztBQUV0RCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxtQkFBbUIsY0FBYztBQUNuQyxzQkFBYztBQUNkLGFBQUssc0JBQXNCO0FBQzNCLGFBQUssTUFBTSxLQUFLLFdBQVcsR0FBRztBQUFBLE1BQ2hDLFdBQVcsbUJBQW1CLGNBQWM7QUFDMUMsc0JBQWM7QUFDZCxhQUFLLE1BQU0sS0FBSyxRQUFRLEdBQUc7QUFBQSxNQUM3QixPQUFPO0FBQ0wsc0JBQWM7QUFDZCxhQUFLLE1BQU0sS0FBSyxTQUFTLEdBQUc7QUFBQSxNQUM5QjtBQUVBLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssU0FBUztBQUNkLFdBQUssY0FBYztBQUFBLFFBQ2pCO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0Esa0JBQWtCLEtBQUssU0FBUztBQUFBLFFBQ2hDLGFBQWEsS0FBSyxTQUFTO0FBQUEsTUFDN0I7QUFFQSxVQUFJLGNBQWMsR0FBRztBQUNuQixhQUFLO0FBQUEsVUFDSCxlQUFlLElBQUk7QUFBQSxVQUNuQixlQUFlLElBQUk7QUFBQSxVQUNuQixtQkFBbUIsZUFBZSxjQUFjLFdBQVcsS0FBSyxhQUFhLFdBQVc7QUFBQSxVQUN4RjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsV0FBSyxRQUFRO0FBQ2IsV0FBSyxhQUFhO0FBQ2xCLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLFNBQVMsS0FBSyxNQUFNLFVBQVU7QUFBQSxRQUNsQyxDQUFDLE9BQU8sS0FBSyxlQUFlLEVBQUUsRUFBRSxLQUFLLE1BQU0sRUFBRTtBQUFBLE1BQy9DO0FBQ0EsVUFBSSxDQUFDLFFBQVE7QUFDWCxhQUFLLG9CQUFvQjtBQUN6QjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFDM0IsWUFBTSxZQUFZLEtBQUssb0JBQW9CLElBQU07QUFHakQsV0FBSyxNQUFNLFVBQVUsUUFBUSxDQUFDLE1BQU0sUUFBUTtBQUMxQyxjQUFNLE9BQU8sS0FBSyxNQUFNLEdBQUc7QUFDM0IsYUFBSyxlQUFlLEtBQUssRUFBRSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssZUFBZSxLQUFLLEVBQUUsS0FBSyxLQUFLLEtBQUssS0FBSztBQUMzRixhQUFLLHVCQUF1QixHQUFHO0FBRS9CLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsS0FBSztBQUFBLFVBQ0wsV0FBVyxLQUFLO0FBQUEsUUFDbEIsQ0FBQztBQUVELGNBQU0sY0FBYyxLQUFLLElBQUksS0FBSyxPQUFPLENBQUM7QUFDMUMsaUJBQVMsSUFBSSxHQUFHLElBQUksYUFBYSxLQUFLO0FBQ3BDLGdCQUFNLFNBQVMsS0FBSyxJQUNqQixNQUFNLEtBQUssWUFBWSxLQUFLLFlBQVksS0FBSyxTQUFTLEVBQ3RELFNBQVMsSUFBSTtBQUNoQixlQUFLLGVBQWUsSUFBSSxNQUFNO0FBQzlCLGVBQUssWUFBWSxLQUFLO0FBQUEsWUFDcEI7QUFBQSxZQUNBLFFBQVEsS0FBSyxhQUFhLElBQUk7QUFBQSxZQUM5QixRQUFRLEtBQUssYUFBYSxJQUFJO0FBQUEsWUFDOUIsTUFBTSxLQUFLO0FBQUEsWUFDWCxNQUFNLEtBQUs7QUFBQSxZQUNYLFVBQVU7QUFBQSxZQUNWLE9BQU8sT0FBTztBQUFBLFlBQ2QsV0FBVztBQUFBLFlBQ1gsTUFBTTtBQUFBLFVBQ1IsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGLENBQUM7QUFHRCxZQUFNLFVBQVUsS0FBSyxNQUFNLGdCQUFnQixhQUFhLGFBQWE7QUFDckUsWUFBTSxZQUFZLEtBQUssTUFBTTtBQUU3QixlQUFTLElBQUksR0FBRyxJQUFJLFdBQVcsS0FBSztBQUNsQyxjQUFNLFNBQVMsS0FBSyxJQUNqQixNQUFNLFlBQVksUUFBUSxZQUFZLFFBQVEsT0FBTyxFQUNyRCxTQUFTLElBQUksRUFDYixXQUFXLEtBQUs7QUFDbkIsYUFBSyxlQUFlLElBQUksTUFBTTtBQUc5QixjQUFNLGNBQWMsRUFBRSxPQUFPLElBQUk7QUFDakMsYUFBSyxZQUFZLEtBQUs7QUFBQSxVQUNwQjtBQUFBLFVBQ0EsUUFBUSxZQUFZO0FBQUEsVUFDcEIsUUFBUSxZQUFZO0FBQUEsVUFDcEIsTUFBTSxZQUFZO0FBQUEsVUFDbEIsTUFBTSxZQUFZO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsT0FBTyxPQUFPO0FBQUEsVUFDZCxXQUFXO0FBQUEsVUFDWCxNQUFNO0FBQUEsVUFDTixVQUFVLE1BQU07QUFDZCxpQkFBSyxpQkFBaUI7QUFDdEIsaUJBQUsscUJBQXFCO0FBQzFCLGlCQUFLLFNBQVMsS0FBSyxNQUFNO0FBQ3pCLGlCQUFLLG9CQUFvQixRQUFRLE9BQU8sS0FBSyxhQUFhLENBQUM7QUFDM0QsaUJBQUssTUFBTSxLQUFLLFdBQVcsSUFBSTtBQUMvQixpQkFBSztBQUFBLGNBQ0gsWUFBWTtBQUFBLGNBQ1osWUFBWSxPQUFPO0FBQUEsY0FDbkIsS0FBSyxLQUFLLE1BQU0sU0FBUztBQUFBLGNBQ3pCO0FBQUEsWUFDRjtBQUNBLGlCQUFLLFVBQVU7QUFBQSxVQUNqQjtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFHQSxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxLQUFLO0FBQUEsUUFDZCxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixVQUFVLEtBQUssTUFBTSxNQUFNLFNBQVM7QUFBQSxRQUNwQyxNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsTUFDUixDQUFDO0FBRUQsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxVQUFJLEtBQUssVUFBVSxZQUFZLEtBQUssVUFBVSxlQUFlLEtBQUssVUFBVSxXQUFXO0FBQ3JGO0FBQUEsTUFDRjtBQUNBLFdBQUssUUFBUTtBQUNiLFdBQUssbUJBQW1CO0FBR3hCLFVBQUksS0FBSyxtQkFBbUI7QUFDMUIsYUFBSyxvQkFBb0I7QUFDekIsYUFBSyxnQkFBZ0IsV0FBVyxLQUFLO0FBQUEsTUFDdkM7QUFFQSxVQUFJLENBQUMsS0FBSyxrQkFBa0I7QUFDMUIsYUFBSyxtQkFBbUI7QUFDeEIsYUFBSyxNQUFNLEtBQUssVUFBVSxHQUFHO0FBQUEsTUFDL0I7QUFHQSxZQUFNLGNBQWMsS0FBSyxNQUFNLFVBQVUsVUFBVSxDQUFDLE1BQU0sRUFBRSxPQUFPLEtBQUssU0FBUyxVQUFVO0FBQzNGLFlBQU0sVUFBVSxLQUFLLE1BQU0sS0FBSyxJQUFJLEdBQUcsV0FBVyxDQUFDO0FBQ25ELFdBQUssa0JBQWtCLFlBQVksUUFBUSxRQUFRLFFBQVEsU0FBUyxFQUFFO0FBQ3RFLFdBQUssa0JBQWtCLFNBQVMsR0FBRyxFQUFFLFdBQVcsSUFBSTtBQUNwRCxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxLQUFLO0FBQUEsUUFDZCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsTUFDUixDQUFDO0FBR0QsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxXQUFLLE1BQU0sVUFBVSxRQUFRLENBQUMsTUFBTSxRQUFRO0FBQzFDLGNBQU0sTUFBTSxLQUFLLGVBQWUsS0FBSyxFQUFFLEtBQUs7QUFDNUMsY0FBTSxPQUFPLEtBQUssTUFBTSxHQUFHO0FBQzNCLFlBQUksTUFBTSxLQUFLLENBQUMsS0FBSyxjQUFjLElBQUksS0FBSyxFQUFFLEdBQUc7QUFDL0MsZUFBSyxZQUFZLFFBQVEsSUFBSSxHQUFHLFNBQVM7QUFDekMsZUFBSyxnQkFBZ0IsV0FBVyxJQUFJLEVBQUUsU0FBUyxJQUFJO0FBQ25ELGVBQUssY0FBYyxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDekQsZUFBSyxPQUFPLElBQUk7QUFBQSxZQUNkLFNBQVMsS0FBSztBQUFBLFlBQ2QsT0FBTztBQUFBLFlBQ1AsVUFBVTtBQUFBLFlBQ1YsTUFBTTtBQUFBLFVBQ1IsQ0FBQztBQUFBLFFBQ0gsT0FBTztBQUNMLGVBQUssZ0JBQWdCLFdBQVcsS0FBSztBQUNyQyxlQUFLLGNBQWMsbUJBQW1CO0FBQUEsUUFDeEM7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixVQUFJLEtBQUssVUFBVSxTQUFVO0FBQzdCLFdBQUssTUFBTSxLQUFLLFNBQVMsR0FBRztBQUM1QixXQUFLLFFBQVE7QUFDYixXQUFLLGtCQUFrQixXQUFXLEtBQUs7QUFHdkMsVUFBSSxLQUFLLHdCQUF3QixNQUFNLEdBQUc7QUFDeEMsYUFBSyxZQUFZO0FBQ2pCO0FBQUEsTUFDRjtBQUNBLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFTyxZQUFZLElBQXNCO0FBQ3ZDLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsVUFBSSxLQUFLLFVBQVUsWUFBWSxLQUFLLFVBQVUsWUFBYTtBQUczRCxVQUFJLEtBQUssVUFBVSxVQUFVO0FBQzNCLGFBQUssUUFBUTtBQUNiLGFBQUssa0JBQWtCLFdBQVcsS0FBSztBQUFBLE1BQ3pDO0FBRUEsWUFBTSxNQUFNLEtBQUssTUFBTSxVQUFVLFVBQVUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFO0FBQzdELFVBQUksTUFBTSxFQUFHO0FBQ2IsWUFBTSxNQUFNLEtBQUssZUFBZSxFQUFFLEtBQUs7QUFDdkMsVUFBSSxPQUFPLEtBQUssS0FBSyxjQUFjLElBQUksRUFBRSxFQUFHO0FBRTVDLFdBQUssY0FBYyxJQUFJLEVBQUU7QUFDekIsV0FBSyxlQUFlLEVBQUUsSUFBSTtBQUMxQixXQUFLLHVCQUF1QjtBQUM1QixXQUFLLHVCQUF1QixHQUFHO0FBRS9CLFlBQU0sT0FBTyxLQUFLLE1BQU0sR0FBRztBQUMzQixZQUFNLE9BQU8sS0FBSyxNQUFNLFVBQVUsR0FBRztBQUNyQyxXQUFLLGdCQUFnQixXQUFXLEtBQUs7QUFDckMsV0FBSyxjQUFjLG1CQUFtQjtBQUV0QyxZQUFNLFlBQVksTUFBTTtBQUN4QixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLFNBQVM7QUFDZCxXQUFLLE1BQU0sS0FBSyxRQUFRLElBQUk7QUFHNUIsWUFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLENBQUM7QUFDbkMsZUFBUyxJQUFJLEdBQUcsSUFBSSxhQUFhLEtBQUs7QUFDcEMsY0FBTSxTQUFTLEtBQUssSUFDakIsTUFBTSxLQUFLLFNBQVMsSUFBSSxLQUFLLFNBQVMsSUFBSSxLQUFLLFNBQVMsRUFDeEQsU0FBUyxJQUFJO0FBQ2hCLGFBQUssZUFBZSxJQUFJLE1BQU07QUFDOUIsYUFBSyxZQUFZLEtBQUs7QUFBQSxVQUNwQjtBQUFBLFVBQ0EsUUFBUSxLQUFLLFNBQVMsTUFBTSxJQUFJLEtBQUs7QUFBQSxVQUNyQyxRQUFRLEtBQUssU0FBUztBQUFBLFVBQ3RCLE1BQU0sWUFBWTtBQUFBLFVBQ2xCLE1BQU0sWUFBWSxJQUFJO0FBQUEsVUFDdEIsVUFBVSxDQUFDLElBQUk7QUFBQSxVQUNmLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLE1BQU07QUFBQSxRQUNSLENBQUM7QUFBQSxNQUNIO0FBRUEsV0FBSztBQUFBLFFBQ0gsS0FBSyxTQUFTO0FBQUEsUUFDZCxLQUFLLFNBQVM7QUFBQSxRQUNkLGVBQWUsU0FBUztBQUFBLFFBQ3hCO0FBQUEsTUFDRjtBQUdBLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTLEtBQUs7QUFBQSxRQUNkLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxNQUNSLENBQUM7QUFHRCxVQUFJLEtBQUssd0JBQXdCLE1BQU0sR0FBRztBQUN4QyxhQUFLLG1CQUFtQjtBQUFBLE1BQzFCLE9BQU87QUFDTCxhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxXQUFLLG9CQUFvQjtBQUN6QixXQUFLLDZCQUE2QjtBQUNsQyxZQUFNLGFBQWE7QUFDbkIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxTQUFTO0FBRWQsV0FBSyxNQUFNLEtBQUssV0FBVyxJQUFJO0FBQy9CLFdBQUssTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUU3QixXQUFLLGdCQUFnQixXQUFXLElBQUksRUFBRSxTQUFTLEdBQUc7QUFDbEQsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsS0FBSztBQUFBLFFBQ2QsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLE1BQ1IsQ0FBQztBQUVELFdBQUs7QUFBQSxRQUNILFlBQVk7QUFBQSxRQUNaLFlBQVksSUFBSTtBQUFBLFFBQ2hCLDBCQUFxQixVQUFVO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBR0EsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsS0FBSztBQUFBLFFBQ2QsR0FBRyxlQUFlLElBQUk7QUFBQSxRQUN0QixVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsTUFDUixDQUFDO0FBR0QsV0FBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLFlBQUksS0FBSyxVQUFVLGFBQWE7QUFDOUIsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGLENBQUM7QUFDRCxXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxrQkFBa0IsV0FBVyxLQUFLO0FBRXZDLFlBQU0saUJBQWlCLEtBQUssZ0JBQWdCLEtBQUssTUFBTTtBQUN2RCxZQUFNLGtCQUFrQixLQUFLLGFBQWEsZUFBZTtBQUN6RCxZQUFNLG1CQUFtQixpQkFBaUIsa0JBQWtCLEtBQUs7QUFFakUsV0FBSyxVQUFVLGVBQWU7QUFBQSxRQUM1QixPQUFPLEtBQUs7QUFBQSxRQUNaLFVBQVUsS0FBSztBQUFBLFFBQ2YsZUFBZSxLQUFLO0FBQUEsUUFDcEI7QUFBQSxRQUNBO0FBQUEsUUFDQSxjQUFjLEtBQUs7QUFBQSxRQUNuQjtBQUFBLFFBQ0EsbUJBQW1CLEtBQUs7QUFBQSxRQUN4QixtQkFBbUIsS0FBSztBQUFBLE1BQzFCLENBQUM7QUFDRCxXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRU8sWUFBa0I7QUFDdkIsV0FBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQzVCLFVBQUksS0FBSyxhQUFhLElBQUksT0FBTyxRQUFRO0FBQ3ZDLGFBQUssVUFBVSxLQUFLLGFBQWEsR0FBRyxJQUFJO0FBQUEsTUFDMUMsT0FBTztBQUNMLGFBQUssU0FBUztBQUNkLGNBQU0sTUFBTSxLQUFLLG1CQUFtQjtBQUNwQyxjQUFNLE9BQ0osT0FBTyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU07QUFDeEQsYUFBSyxVQUFVLGVBQWU7QUFBQSxVQUM1QixhQUFhLEtBQUs7QUFBQSxVQUNsQixpQkFBaUI7QUFBQSxVQUNqQixvQkFBb0IsS0FBSztBQUFBLFVBQ3pCLGtCQUFrQixLQUFLO0FBQUEsVUFDdkIsbUJBQW1CLEtBQUs7QUFBQSxVQUN4QixxQkFBcUIsS0FBSztBQUFBLFVBQzFCO0FBQUEsUUFDRixDQUFDO0FBQ0QsYUFBSyxVQUFVO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsR0FBVyxHQUFXLE9BQWUsT0FBcUI7QUFDbEYsWUFBTSxPQUFPLEtBQUssSUFDZixLQUFLLEdBQUcsR0FBRyxPQUFPO0FBQUEsUUFDakIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1Y7QUFBQSxRQUNBLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxlQUFlLElBQUksSUFBSTtBQUM1QixXQUFLLGNBQWMsS0FBSztBQUFBLFFBQ3RCO0FBQUEsUUFDQSxJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsTUFDWCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLGlCQUFXLFFBQVEsS0FBSyxhQUFhO0FBQ25DLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFDQSxXQUFLLGNBQWMsQ0FBQztBQUFBLElBQ3RCO0FBQUEsSUFFTyxlQUFlLElBQWtCO0FBQ3RDLFVBQUksS0FBSyxPQUFRO0FBR2pCLFlBQU0sSUFBSSxLQUFLLEtBQUssTUFBTTtBQUMxQixVQUFJLEtBQUssb0JBQW9CLENBQUMsS0FBSyxPQUFPLFdBQVcsS0FBSyxnQkFBZ0IsR0FBRztBQUMzRSxhQUFLLGlCQUFpQixTQUFTLE1BQU0sT0FBTyxLQUFLLElBQUksQ0FBQyxJQUFJLEtBQUs7QUFBQSxNQUNqRTtBQUdBLFlBQU0sWUFBWSxLQUFLLG9CQUFvQixJQUFNO0FBQ2pELFlBQU0sY0FBYyxLQUFLLFdBQVcsV0FBVyxLQUFLLFVBQVU7QUFDOUQsVUFBSSxhQUFhO0FBQ2YsYUFBSyxjQUFjLEtBQUssYUFBYSxLQUFLLEtBQUssYUFBYTtBQUFBLE1BQzlEO0FBQ0EsV0FBSyxjQUFjLFdBQVc7QUFHOUIsVUFBSSxLQUFLLFdBQVcsU0FBUztBQUMzQixhQUFLLGtCQUFrQjtBQUN2QixZQUFJLEtBQUssa0JBQWtCLEdBQUc7QUFDNUIsZUFBSyxpQkFBaUI7QUFDdEIsZ0JBQU0sVUFBVSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksQ0FBQztBQUM1QyxnQkFBTSxPQUFPLEtBQUssTUFBTSxPQUFPO0FBQy9CLGdCQUFNLE9BQU8sS0FBSyxNQUFNLFVBQVUsT0FBTztBQUN6QyxlQUFLLFVBQVUsS0FBSyxFQUFFLEtBQUssa0JBQWtCLFdBQVcsR0FBRyxDQUFDO0FBQzVELGdCQUFNLElBQUksS0FBSyxJQUFJLE1BQU0sS0FBSyxZQUFZLEtBQUssWUFBWSxLQUFLLFNBQVMsRUFBRSxTQUFTLElBQUk7QUFDeEYsZUFBSyxlQUFlLElBQUksQ0FBQztBQUN6QixlQUFLLFlBQVksS0FBSztBQUFBLFlBQ3BCLFFBQVE7QUFBQSxZQUNSLFFBQVEsS0FBSztBQUFBLFlBQ2IsUUFBUSxLQUFLO0FBQUEsWUFDYixNQUFNLEtBQUs7QUFBQSxZQUNYLE1BQU0sS0FBSztBQUFBLFlBQ1gsVUFBVTtBQUFBLFlBQ1YsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsTUFBTTtBQUFBLFVBQ1IsQ0FBQztBQUNELGdCQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU0sWUFBWSxRQUFRLFlBQVksUUFBUSxVQUFVLEVBQUUsU0FBUyxJQUFJO0FBQzdGLGVBQUssZUFBZSxJQUFJLElBQUk7QUFDNUIsZUFBSyxZQUFZLEtBQUs7QUFBQSxZQUNwQixRQUFRO0FBQUEsWUFDUixRQUFRLFlBQVk7QUFBQSxZQUNwQixRQUFRLFlBQVk7QUFBQSxZQUNwQixNQUFNLFlBQVk7QUFBQSxZQUNsQixNQUFNLFlBQVk7QUFBQSxZQUNsQixVQUFVO0FBQUEsWUFDVixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxNQUFNO0FBQUEsVUFDUixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxXQUFXO0FBQ3pELGFBQUssY0FBYztBQUNuQixZQUFJLEtBQUssY0FBYyxHQUFHO0FBQ3hCLGNBQUksS0FBSyxtQkFBbUIsS0FBSyxTQUFTLFlBQVk7QUFDcEQsaUJBQUssWUFBWTtBQUNqQixpQkFBSyxhQUFhLE9BQU87QUFBQSxVQUMzQixXQUFXLEtBQUssWUFBWSxXQUFXLEdBQUc7QUFDeEMsaUJBQUssb0JBQW9CO0FBQUEsVUFDM0I7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFdBQUssb0JBQW9CO0FBQ3pCLFVBQUksS0FBSyxVQUFVLFVBQVU7QUFDM0IsY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxtQkFBbUIsRUFBRTtBQUM3RCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLGFBQWEsUUFBUSxLQUFLO0FBQ2pELGVBQUssYUFBYSxDQUFDLEVBQUUsYUFBYSxVQUFVLE9BQU8sUUFBUSxJQUFJO0FBQy9ELGVBQUssYUFBYSxDQUFDLEVBQUUsU0FBUyxPQUFPLFFBQVEsSUFBSTtBQUNqRCxlQUFLLGVBQWUsQ0FBQyxFQUFFLFFBQVEsUUFBUSxNQUFNLFdBQVcsUUFBUTtBQUFBLFFBQ2xFO0FBQ0EsYUFBSyxhQUFhLFNBQVMsTUFBTSxRQUFRLElBQUk7QUFDN0MsYUFBSyxhQUFhLGFBQWEsVUFBVSxPQUFPLFFBQVEsSUFBSTtBQUM1RCxhQUFLLGtCQUFrQixLQUFLLEtBQUssSUFBSSxLQUFLLG1CQUFtQixDQUFDLElBQUk7QUFBQSxNQUNwRSxPQUFPO0FBQ0wsaUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxhQUFhLFFBQVEsS0FBSztBQUNqRCxlQUFLLGFBQWEsQ0FBQyxFQUFFLGFBQWEsVUFBVSxDQUFDO0FBQzdDLGVBQUssZUFBZSxDQUFDLEVBQUUsVUFBVTtBQUFBLFFBQ25DO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxVQUFVLFlBQVksS0FBSyxVQUFVLGFBQWE7QUFDekQsY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxtQkFBbUIsQ0FBQztBQUM1RCxhQUFLLFlBQVksYUFBYSxTQUFVLE9BQU8sUUFBUSxJQUFJO0FBQzNELG1CQUFXLFFBQVEsS0FBSyxPQUFPO0FBQzdCLGNBQUksS0FBSyxnQkFBZ0IsU0FBUztBQUNoQyxpQkFBSyxXQUFXLFNBQVMsT0FBTyxRQUFRLElBQUk7QUFBQSxVQUM5QztBQUFBLFFBQ0Y7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLFlBQVksYUFBYSxTQUFVLENBQUM7QUFBQSxNQUMzQztBQUdBLFdBQUssY0FBYyxNQUFNO0FBQ3pCLFVBQUksS0FBSyxtQkFBbUI7QUFDMUIsY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxtQkFBbUIsQ0FBQztBQUM1RCxhQUFLLGNBQWMsYUFBYSxTQUFVLE9BQU8sUUFBUSxJQUFJO0FBQzdELG1CQUFXLFFBQVEsS0FBSyxPQUFPO0FBQzdCLGVBQUssUUFBUSxhQUFhLFNBQVUsT0FBTyxRQUFRLElBQUk7QUFDdkQsZUFBSyxRQUFRLFNBQVMsTUFBTSxRQUFRLElBQUk7QUFFeEMsZUFBSyxjQUFjLFVBQVUsS0FBSyxTQUFVLE9BQU8sUUFBUSxJQUFJO0FBQy9ELGVBQUssY0FBYyxVQUFVO0FBQzdCLGVBQUssY0FBYyxPQUFPLFlBQVksR0FBRyxZQUFZLElBQUksRUFBRTtBQUMzRCxlQUFLLGNBQWM7QUFBQSxhQUNoQixZQUFZLElBQUksS0FBSyxRQUFRO0FBQUEsYUFDN0IsWUFBWSxJQUFJLEtBQUssUUFBUSxNQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssbUJBQW1CLEtBQUssS0FBSyxLQUFLLElBQUk7QUFBQSxVQUMvRjtBQUNBLGVBQUssY0FBYyxPQUFPLEtBQUssTUFBTSxLQUFLLElBQUk7QUFDOUMsZUFBSyxjQUFjLFdBQVc7QUFBQSxRQUNoQztBQUFBLE1BQ0YsT0FBTztBQUNMLGFBQUssY0FBYyxhQUFhLFNBQVUsQ0FBQztBQUMzQyxtQkFBVyxRQUFRLEtBQUssT0FBTztBQUM3QixlQUFLLFFBQVEsYUFBYSxTQUFVLENBQUM7QUFBQSxRQUN2QztBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxZQUFZLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNyRCxjQUFNLE9BQU8sS0FBSyxZQUFZLENBQUM7QUFDL0IsYUFBSyxZQUFZLEtBQUssS0FBSztBQUMzQixZQUFJLEtBQUssV0FBVyxHQUFHO0FBQ3JCLGVBQUssT0FBTyxXQUFXLEtBQUs7QUFDNUI7QUFBQSxRQUNGO0FBQ0EsYUFBSyxPQUFPLFdBQVcsSUFBSTtBQUMzQixZQUFJLEtBQUssWUFBWSxHQUFHO0FBQ3RCLGVBQUssV0FBVztBQUNoQixlQUFLLE9BQU8sUUFBUTtBQUNwQixlQUFLLFlBQVksT0FBTyxHQUFHLENBQUM7QUFDNUI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxJQUFJLEtBQUs7QUFDZixjQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLE9BQU8sS0FBSyxRQUFRLEtBQUssTUFBTSxDQUFDO0FBQ3RELGNBQU0sSUFBSSxjQUFBQSxRQUFPLEtBQUssT0FBTyxLQUFLLFFBQVEsS0FBSyxNQUFNLENBQUMsSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLEVBQUUsSUFBSSxLQUFLO0FBQ3ZGLGFBQUssT0FBTyxZQUFZLEdBQUcsQ0FBQztBQUFBLE1BQzlCO0FBR0EsZUFBUyxJQUFJLEtBQUssY0FBYyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDdkQsY0FBTSxLQUFLLEtBQUssY0FBYyxDQUFDO0FBQy9CLFdBQUcsUUFBUTtBQUNYLFdBQUcsS0FBSyxLQUFLLEdBQUcsS0FBSztBQUNyQixXQUFHLEtBQUssU0FBUyxLQUFLLElBQUksR0FBRyxJQUFJLEdBQUcsT0FBTyxHQUFHLE9BQU8sQ0FBQztBQUN0RCxZQUFJLEdBQUcsUUFBUSxHQUFHLFNBQVM7QUFDekIsYUFBRyxLQUFLLFFBQVE7QUFDaEIsZUFBSyxjQUFjLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDaEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFlBQU0sS0FBSyxLQUFLLElBQUksUUFBUSxLQUFNLElBQUk7QUFDdEMsV0FBSyxlQUFlLEVBQUU7QUFBQSxJQUN4QjtBQUFBLElBRVEsY0FBYyxTQUF3QjtBQUM1QyxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUVSLFlBQU0sV0FBVyxDQUFDLElBQVksSUFBWSxJQUFZLElBQVksVUFBa0I7QUFDbEYsY0FBTSxLQUFLLEtBQUs7QUFDaEIsY0FBTSxLQUFLLEtBQUs7QUFDaEIsY0FBTSxNQUFNLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDN0IsWUFBSSxNQUFNLEVBQUc7QUFDYixjQUFNLEtBQUssS0FBSztBQUNoQixjQUFNLEtBQUssS0FBSztBQUNoQixjQUFNLEtBQUssQ0FBQyxNQUFNLFFBQVE7QUFDMUIsY0FBTSxLQUFLLE1BQU0sUUFBUTtBQUd6QixVQUFFLFVBQVUsUUFBVSxJQUFJO0FBQzFCLFVBQUUsVUFBVTtBQUNaLFVBQUUsT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLEVBQUU7QUFDOUIsVUFBRSxPQUFPLEtBQUssSUFBSSxLQUFLLEtBQUssRUFBRTtBQUM5QixVQUFFLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxFQUFFO0FBQzlCLFVBQUUsT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLEVBQUU7QUFDOUIsVUFBRSxVQUFVO0FBQ1osVUFBRSxTQUFTO0FBR1gsVUFBRSxVQUFVLFNBQVUsQ0FBQztBQUN2QixVQUFFLFVBQVUsR0FBRyxRQUFVLENBQUM7QUFDMUIsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3ZDLFVBQUUsT0FBTyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUN2QyxVQUFFLE9BQU8sS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUk7QUFDdkMsVUFBRSxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3ZDLFVBQUUsVUFBVTtBQUNaLFVBQUUsU0FBUztBQUNYLFVBQUUsV0FBVztBQUdiLFVBQUUsVUFBVSxTQUFVLENBQUM7QUFDdkIsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3ZDLFVBQUUsT0FBTyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUN2QyxVQUFFLE9BQU8sS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUk7QUFDdkMsVUFBRSxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3ZDLFVBQUUsVUFBVTtBQUNaLFVBQUUsU0FBUztBQUdYLGNBQU0sWUFBWSxLQUFLLG9CQUNuQixVQUNBLEtBQUssVUFBVSxXQUNmLFdBQ0EsVUFDQSxXQUNBO0FBQ0osVUFBRSxVQUFVLEtBQUssV0FBVyxJQUFJO0FBQ2hDLGlCQUFTLElBQUksS0FBSyxZQUFZLElBQUksTUFBTSxHQUFHLEtBQUssSUFBSTtBQUNsRCxnQkFBTSxLQUFLLEtBQUssS0FBSztBQUNyQixnQkFBTSxLQUFLLEtBQUssS0FBSztBQUNyQixnQkFBTSxPQUFPLEtBQUssS0FBSztBQUN2QixnQkFBTSxPQUFPLEtBQUssS0FBSztBQUN2QixZQUFFLFVBQVU7QUFDWixZQUFFLE9BQU8sS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUk7QUFDdkMsWUFBRSxPQUFPLE1BQU0sSUFBSTtBQUNuQixZQUFFLE9BQU8sS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUk7QUFDdkMsWUFBRSxXQUFXO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFFQSxpQkFBVyxRQUFRLEtBQUssT0FBTztBQUM3QixpQkFBUyxLQUFLLFlBQVksS0FBSyxZQUFZLEtBQUssVUFBVSxLQUFLLFVBQVUsRUFBRTtBQUFBLE1BQzdFO0FBQ0EsZUFBUyxZQUFZLFFBQVEsWUFBWSxRQUFRLFlBQVksTUFBTSxZQUFZLE1BQU0sRUFBRTtBQUFBLElBQ3pGO0FBQUEsSUFFUSwwQkFBa0M7QUFDeEMsVUFBSSxRQUFRO0FBQ1osaUJBQVcsS0FBSyxLQUFLLE1BQU0sV0FBVztBQUNwQyxhQUFLLEtBQUssZUFBZSxFQUFFLEVBQUUsS0FBSyxLQUFLLEtBQUssQ0FBQyxLQUFLLGNBQWMsSUFBSSxFQUFFLEVBQUUsR0FBRztBQUN6RSxtQkFBUztBQUFBLFFBQ1g7QUFBQSxNQUNGO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLHFCQUE2QjtBQUNuQyxVQUFJLEtBQUsscUJBQXFCLEVBQUcsUUFBTztBQUN4QyxhQUFPLEtBQUssTUFBTyxLQUFLLHFCQUFxQixLQUFLLG1CQUFvQixHQUFHO0FBQUEsSUFDM0U7QUFBQSxJQUVPLGNBQWlDO0FBQ3RDLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixZQUFZLEtBQUs7QUFBQSxRQUNqQixhQUFhLEtBQUssTUFBTTtBQUFBLFFBQ3hCLGFBQWEsT0FBTztBQUFBLFFBQ3BCLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLO0FBQUEsUUFDWixlQUFlLEtBQUs7QUFBQSxRQUNwQixrQkFBa0IsS0FBSyxTQUFTO0FBQUEsUUFDaEMsWUFBWSxLQUFLLFNBQVM7QUFBQSxRQUMxQixnQkFBZ0IsRUFBRSxHQUFHLEtBQUssZUFBZTtBQUFBLFFBQ3pDLGVBQWUsTUFBTSxLQUFLLEtBQUssYUFBYTtBQUFBLFFBQzVDLHNCQUFzQixLQUFLLHdCQUF3QjtBQUFBLFFBQ25ELG1CQUFtQixLQUFLO0FBQUEsUUFDeEIsa0JBQWtCLEtBQUs7QUFBQSxRQUN2QixvQkFBb0IsS0FBSztBQUFBLFFBQ3pCLGlCQUFpQixLQUFLLG1CQUFtQjtBQUFBLFFBQ3pDLFFBQVEsRUFBRSxHQUFHLGVBQWUsR0FBRyxHQUFHLGVBQWUsRUFBRTtBQUFBLE1BQ3JEO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBa0I7QUFDeEIsV0FBSyxXQUFXO0FBQUEsUUFDZCxLQUFLLFlBQVk7QUFBQSxRQUNqQixLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsTUFDUDtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUVud0NBLE1BQU0sZUFBMkI7QUFBQSxJQUMvQixZQUFZO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZCxpQkFBaUI7QUFBQSxFQUNuQjtBQUVBLE1BQU0sY0FBYyxvQkFBSSxJQUFvQjtBQUM1QyxNQUFNLGNBQWM7QUFFcEIsaUJBQXNCLGNBQW1DO0FBQ3ZELFFBQUk7QUFDRixZQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFVBQUksU0FBUyxLQUFLO0FBQ2hCLGNBQU0sTUFBTSxNQUFNLFFBQVEsS0FBSztBQUFBLFVBQzdCLFFBQVEsSUFBZ0MsYUFBYSxJQUFJO0FBQUEsVUFDekQsSUFBSSxRQUFjLENBQUMsWUFBWSxXQUFXLE1BQU0sUUFBUSxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDckUsQ0FBQztBQUNELFlBQUksT0FBTyxPQUFPLFFBQVEsVUFBVTtBQUNsQyxpQkFBTztBQUFBLFlBQ0wsWUFBWSxPQUFPLFNBQVMsSUFBSSxVQUFVLElBQUksT0FBTyxJQUFJLFVBQVUsSUFBSTtBQUFBLFlBQ3ZFLGNBQWMsT0FBTyxTQUFTLElBQUksWUFBWSxJQUFJLE9BQU8sSUFBSSxZQUFZLElBQUk7QUFBQSxZQUM3RSxpQkFBaUIsT0FBTyxTQUFTLElBQUksZUFBZSxJQUFJLE9BQU8sSUFBSSxlQUFlLElBQUk7QUFBQSxVQUN4RjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLEVBQUUsR0FBRyxhQUFhO0FBQUEsTUFDM0I7QUFDQSxZQUFNLFFBQVEsT0FBTyxhQUFhLFFBQVEsV0FBVztBQUNyRCxVQUFJLE9BQU87QUFDVCxjQUFNLFNBQVMsS0FBSyxNQUFNLEtBQUs7QUFDL0IsZUFBTztBQUFBLFVBQ0wsWUFBWSxPQUFPLFNBQVMsT0FBTyxVQUFVLElBQUksT0FBTyxPQUFPLFVBQVUsSUFBSTtBQUFBLFVBQzdFLGNBQWMsT0FBTyxTQUFTLE9BQU8sWUFBWSxJQUFJLE9BQU8sT0FBTyxZQUFZLElBQUk7QUFBQSxVQUNuRixpQkFBaUIsT0FBTyxTQUFTLE9BQU8sZUFBZSxJQUFJLE9BQU8sT0FBTyxlQUFlLElBQUk7QUFBQSxRQUM5RjtBQUFBLE1BQ0Y7QUFBQSxJQUNGLFFBQVE7QUFDTixZQUFNLE1BQU0sWUFBWSxJQUFJLFdBQVc7QUFDdkMsVUFBSSxLQUFLO0FBQ1AsWUFBSTtBQUNGLGlCQUFPLEVBQUUsR0FBRyxjQUFjLEdBQUcsS0FBSyxNQUFNLEdBQUcsRUFBRTtBQUFBLFFBQy9DLFFBQVE7QUFDTixpQkFBTyxFQUFFLEdBQUcsYUFBYTtBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFDQSxXQUFPLEVBQUUsR0FBRyxhQUFhO0FBQUEsRUFDM0I7QUFFQSxpQkFBc0IsWUFBWSxRQUFtQztBQUNuRSxVQUFNLFFBQW9CO0FBQUEsTUFDeEIsWUFBWSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sT0FBTyxVQUFVLENBQUM7QUFBQSxNQUNyRCxjQUFjLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxPQUFPLFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDeEUsaUJBQWlCLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxPQUFPLGVBQWUsQ0FBQztBQUFBLElBQ2pFO0FBQ0EsUUFBSTtBQUNGLFlBQU0sVUFBVSxPQUFPLFlBQVk7QUFDbkMsVUFBSSxTQUFTLEtBQUs7QUFDaEIsY0FBTSxRQUFRLElBQUksYUFBYSxLQUFLO0FBQ3BDO0FBQUEsTUFDRjtBQUNBLGFBQU8sYUFBYSxRQUFRLGFBQWEsS0FBSyxVQUFVLEtBQUssQ0FBQztBQUFBLElBQ2hFLFFBQVE7QUFDTixrQkFBWSxJQUFJLGFBQWEsS0FBSyxVQUFVLEtBQUssQ0FBQztBQUFBLElBQ3BEO0FBQUEsRUFDRjs7O0FDakRPLE1BQU0sZ0JBQU4sTUFBb0I7QUFBQSxJQUNqQjtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLG1CQUFzQztBQUFBLElBQ3RDLGlCQUFpQjtBQUFBLElBQ2pCLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLGlCQUFpQjtBQUFBLElBQ2pCLGFBQWE7QUFBQSxJQUNiLGVBQWU7QUFBQSxJQUV2QixZQUFZLE9BQXFCLFNBQXFCO0FBQ3BELFdBQUssUUFBUTtBQUNiLFdBQUssVUFBVTtBQUVmLFdBQUssZUFBZSxLQUFLLFFBQVEsZUFBZTtBQUNoRCxXQUFLLFNBQVMsS0FBSyxRQUFRLFNBQVM7QUFDcEMsV0FBSyxjQUFjLEtBQUssUUFBUSxtQkFBbUI7QUFDbkQsV0FBSyxhQUFhLEtBQUssUUFBUSxhQUFhO0FBQzVDLFdBQUssZUFBZSxLQUFLLFFBQVEsZUFBZTtBQUNoRCxXQUFLLGNBQWMsS0FBSyxRQUFRLGNBQWM7QUFFOUMsV0FBSyxlQUFlLEtBQUssUUFBUSxXQUFXO0FBQzVDLFdBQUssZ0JBQWdCLEtBQUssUUFBUSxZQUFZO0FBQzlDLFdBQUssa0JBQWtCLEtBQUssUUFBUSxjQUFjO0FBQ2xELFdBQUssY0FBYyxLQUFLLFFBQVEsV0FBVztBQUMzQyxXQUFLLFVBQVUsS0FBSyxRQUFRLFVBQVU7QUFDdEMsV0FBSyxrQkFBa0IsS0FBSyxRQUFRLG1CQUFtQjtBQUV2RCxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLEtBQUssZUFBZTtBQUFBLElBQzNCO0FBQUEsSUFFUSxRQUFRLElBQXlCO0FBQ3ZDLFlBQU0sS0FBSyxTQUFTLGVBQWUsRUFBRTtBQUNyQyxVQUFJLENBQUMsR0FBSSxPQUFNLElBQUksTUFBTSx3QkFBd0IsRUFBRSxFQUFFO0FBQ3JELGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFQSxNQUFjLGlCQUFnQztBQUM1QyxZQUFNLE1BQU0sTUFBTSxZQUFZO0FBQzlCLFdBQUssYUFBYSxJQUFJO0FBQ3RCLFdBQUssZUFBZSxJQUFJO0FBQ3hCLFlBQU0sU0FBUyxTQUFTLGVBQWUsbUJBQW1CO0FBQzFELFVBQUksVUFBVSxLQUFLLGFBQWEsR0FBRztBQUNqQyxlQUFPLGNBQWMsaUJBQWlCLEtBQUssVUFBVSwwQkFBcUIsS0FBSyxZQUFZO0FBQzNGLGVBQU8sTUFBTSxVQUFVO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxXQUFXLEtBQUssUUFBUSxnQkFBZ0I7QUFDOUMsZUFBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGFBQUssUUFBUSxZQUFZO0FBQUEsTUFDM0IsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGNBQU0sUUFBUSxLQUFLLE1BQU0sV0FBVztBQUNwQyxhQUFLLFFBQVEsY0FBYyxRQUFRLGNBQU87QUFDMUMsYUFBSyxRQUFRLGFBQWEsY0FBYyxRQUFRLGlCQUFpQixZQUFZO0FBQUEsTUFDL0UsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsYUFBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQzVCLGFBQUssY0FBYyxDQUFDLEtBQUssVUFBVTtBQUFBLE1BQ3JDLENBQUM7QUFFRCxZQUFNLGFBQWEsS0FBSyxRQUFRLG1CQUFtQjtBQUNuRCxpQkFBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3pDLGFBQUssUUFBUSxlQUFlO0FBQUEsTUFDOUIsQ0FBQztBQUVELFlBQU0sZUFBZSxLQUFLLFFBQVEsZ0JBQWdCO0FBQ2xELG1CQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLGFBQUssUUFBUSxZQUFZO0FBQUEsTUFDM0IsQ0FBQztBQUVELFlBQU0sZUFBZSxLQUFLLFFBQVEsZ0JBQWdCO0FBQ2xELG1CQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLGFBQUssUUFBUSxjQUFjO0FBQUEsTUFDN0IsQ0FBQztBQUdELGFBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLGFBQUssRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLFFBQVEsQ0FBQyxLQUFLLGFBQWEsVUFBVSxTQUFTLFFBQVEsR0FBRztBQUMzRixZQUFFLGVBQWU7QUFDakIsZUFBSyxNQUFNLE9BQU87QUFDbEIsZUFBSyxRQUFRLFlBQVk7QUFBQSxRQUMzQjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGNBQWMsTUFBcUI7QUFDekMsV0FBSyxhQUFhO0FBQ2xCLFdBQUssWUFBWSxVQUFVLE9BQU8sYUFBYSxDQUFDLElBQUk7QUFDcEQsV0FBSyxnQkFBZ0IsY0FBYyxPQUFPLG1CQUFZO0FBQ3RELFdBQUssUUFBUSxlQUFlLElBQUk7QUFBQSxJQUNsQztBQUFBLElBRU8sWUFDTCxNQUNBLE9BQ0EsVUFDQSxhQUNNO0FBQ04sWUFBTSxVQUFVLEtBQUssV0FBVztBQUNoQyxZQUFNLFlBQVksS0FBSyxXQUFXO0FBQ2xDLFlBQU0sYUFBYSxLQUFLLFdBQVc7QUFFbkMsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLENBQUMsT0FBTztBQUNyRCxXQUFLLE9BQU8sVUFBVSxPQUFPLFVBQVUsT0FBTztBQUM5QyxXQUFLLFlBQVksVUFBVSxPQUFPLFVBQVUsQ0FBQyxTQUFTO0FBRXRELFVBQUksQ0FBQyxXQUFXO0FBQ2QsYUFBSyxXQUFXLFVBQVUsSUFBSSxRQUFRO0FBQ3RDLFlBQUksQ0FBQyxZQUFZO0FBQ2YsZUFBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLGVBQUssWUFBWSxVQUFVLElBQUksUUFBUTtBQUFBLFFBQ3pDO0FBQ0E7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGVBQWUsS0FBSyxnQkFBZ0I7QUFDM0MsYUFBSyxpQkFBaUIsS0FBSztBQUMzQixhQUFLLG1CQUFtQjtBQUN4QixhQUFLLGlCQUFpQixLQUFLLElBQUksR0FBRyxNQUFNLGVBQWUsQ0FBQztBQUN4RCxhQUFLLGNBQWM7QUFDbkIsYUFBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLGFBQUssWUFBWSxVQUFVLElBQUksUUFBUTtBQUN2QyxhQUFLLGNBQWMsSUFBSTtBQUFBLE1BQ3pCO0FBR0EsVUFBSSxPQUFPLGFBQWEsUUFBUSxLQUFLLFVBQVUsYUFBYSxLQUFLLFVBQVUsY0FBYztBQUN2RixZQUFJLEtBQUssWUFBWTtBQUNuQixlQUFLLGNBQWMsS0FBSztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUdBLFdBQUssYUFBYSxjQUFjLFNBQVMsS0FBSyxXQUFXLElBQUksS0FBSyxXQUFXO0FBQzdFLFdBQUssY0FBYyxjQUFjLElBQUksS0FBSyxLQUFLO0FBQy9DLFdBQUssZ0JBQWdCLGNBQWMsR0FBRyxLQUFLLGVBQWU7QUFDMUQsV0FBSyxZQUFZLFVBQVUsT0FBTyxVQUFVLEtBQUssaUJBQWlCO0FBQ2xFLFdBQUssWUFBWSxjQUFjLEtBQUssb0JBQW9CLG9CQUFlO0FBR3ZFLFVBQUksS0FBSyxVQUFVLFVBQVU7QUFDM0IsY0FBTSxVQUFVLE1BQU0sVUFBVSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sU0FBUyxVQUFVO0FBQ3hFLGNBQU0sWUFBWSxLQUFLLFFBQVEsbUJBQW1CO0FBQ2xELGNBQU0sVUFBVSxLQUFLLFFBQVEsaUJBQWlCO0FBQzlDLGtCQUFVLGNBQWMsc0JBQWlCLFNBQVMsS0FBSyxZQUFZLEtBQUssVUFBVTtBQUNsRixnQkFBUSxjQUFjLGlDQUFpQyxLQUFLLGFBQWEsSUFBSSxNQUFNLGFBQWE7QUFDaEcsYUFBSyxXQUFXLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDM0MsT0FBTztBQUNMLGFBQUssV0FBVyxVQUFVLElBQUksUUFBUTtBQUFBLE1BQ3hDO0FBRUEsV0FBSyxvQkFBb0IsTUFBTSxPQUFPLFVBQVUsV0FBVztBQUFBLElBQzdEO0FBQUEsSUFFUSxvQkFDTixNQUNBLE9BQ0EsVUFDQSxhQUNNO0FBQ04sWUFBTSxPQUFPLEtBQUssUUFBUSxhQUFhO0FBQ3ZDLFlBQU0sYUFBYSxNQUFNLGdCQUFnQixhQUFhLGdDQUFnQztBQUV0RixZQUFNLGNBQWMsTUFBTSxVQUN2QjtBQUFBLFFBQ0MsQ0FBQyxNQUFNO0FBQUE7QUFBQSxxQ0FFc0IsRUFBRSxLQUFLO0FBQUEscUNBQ1AsRUFBRSxTQUFTLGNBQWMsRUFBRSxJQUFJO0FBQUEsa0NBQ2xDLEVBQUUsSUFBSTtBQUFBO0FBQUEsTUFFbEMsRUFDQyxLQUFLLGdDQUFnQztBQUV4QyxZQUFNLGFBQWEsTUFBTSxVQUN0QixJQUFJLENBQUMsTUFBTTtBQUNWLGNBQU0sTUFBTSxLQUFLLGVBQWUsRUFBRSxFQUFFLEtBQUs7QUFDekMsY0FBTSxTQUFTLFFBQVE7QUFDdkIsY0FBTSxhQUFhLEtBQUsscUJBQXFCLEVBQUU7QUFDL0MsZUFBTztBQUFBO0FBQUEsZ0NBRWlCLGFBQWEsYUFBYSxFQUFFLElBQUksU0FBUyxhQUFhLEVBQUU7QUFBQSxnQ0FDeEQsRUFBRSxFQUFFO0FBQUEsY0FDdEIsS0FBSyxVQUFVLFlBQVksYUFBYSxFQUFFO0FBQUEsdUNBQ2pCLEVBQUUsU0FBUyxjQUFjLEVBQUUsSUFBSTtBQUFBO0FBQUEsd0NBRTlCLEVBQUUsSUFBSTtBQUFBLCtDQUNDLEVBQUUsS0FBSztBQUFBO0FBQUEscUNBRWpCLEdBQUc7QUFBQTtBQUFBO0FBQUEsTUFHbEMsQ0FBQyxFQUNBLEtBQUssRUFBRTtBQUVWLFVBQUksY0FBYztBQUNsQixVQUFJLEtBQUssVUFBVSxXQUFXO0FBQzVCLGNBQU0sV0FBVyxLQUFLLGNBQ2xCO0FBQUE7QUFBQSw4REFFaUQsTUFBTSxZQUFZLElBQUksTUFBTSxhQUFhO0FBQUEscUJBRTFGO0FBRUosc0JBQWM7QUFBQTtBQUFBO0FBQUE7QUFBQSxtRUFJK0MsS0FBSyxjQUFjLGNBQWMsZ0JBQVM7QUFBQTtBQUFBLFlBRWpHLFFBQVE7QUFBQTtBQUFBO0FBQUEseUVBR3FELE1BQU0sY0FBYyxZQUFZLENBQUM7QUFBQTtBQUFBO0FBQUE7QUFBQSw0REFJOUMsS0FBSyxjQUFjO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSx3RUFLUCxLQUFLLG1CQUFtQixLQUFLLFVBQVU7QUFBQSxZQUNuRyxLQUFLLG1CQUFtQixpQ0FBNEIsMEJBQTBCO0FBQUE7QUFBQTtBQUFBLE1BR3RGLFdBQVcsS0FBSyxVQUFVLFdBQVc7QUFDbkMsY0FBTSxlQUFlLGNBQ2pCLDZCQUE2QixZQUFZLG1CQUFtQixZQUFZLGVBQWUsU0FBUyxZQUFZLGNBQWMsSUFBSSxZQUFZLE1BQU07QUFBQSxjQUU1SSxZQUFZLG1CQUFtQixZQUFZLGVBQ3ZDLGdDQUEyQixZQUFZLFdBQVcsS0FDbEQsWUFBWSxjQUFjLElBQzFCLDJCQUFzQixZQUFZLFdBQVcsS0FDN0MsaUNBQ047QUFBQSxvQkFFRjtBQUNKLHNCQUFjO0FBQUEsVUFDVixZQUFZO0FBQUE7QUFBQSxpRUFFMkMsS0FBSyxhQUFhLE1BQU0sS0FBSyxnQkFBZ0I7QUFBQTtBQUFBLHNEQUV4RCxLQUFLLElBQUksS0FBTSxLQUFLLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLGdCQUFnQixJQUFLLEdBQUcsQ0FBQztBQUFBO0FBQUEsNkRBRXZFLE1BQU0sYUFBYTtBQUFBO0FBQUE7QUFBQSxNQUc1RSxXQUFXLEtBQUssVUFBVSxZQUFZLEtBQUssVUFBVSxhQUFhO0FBQ2hFLGNBQU0sZ0JBQWdCLE1BQU0sVUFDekIsT0FBTyxDQUFDLE9BQU8sS0FBSyxlQUFlLEVBQUUsRUFBRSxLQUFLLEtBQUssS0FBSyxDQUFDLEtBQUssY0FBYyxTQUFTLEVBQUUsRUFBRSxDQUFDLEVBQ3hGO0FBQUEsVUFDQyxDQUFDLE1BQU07QUFBQSwrRUFDOEQsRUFBRSxFQUFFO0FBQUEsZ0NBQ3hELEtBQUssZUFBZSxFQUFFLEVBQUUsQ0FBQyxJQUFJLEVBQUUsS0FBSyxZQUFZLENBQUM7QUFBQTtBQUFBLFFBRXBFLEVBQ0MsS0FBSyxFQUFFO0FBRVYsc0JBQWM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGNBS04saUJBQWlCLHlFQUFvRTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BSS9GLE9BQU87QUFDTCxzQkFBYztBQUFBLE1BQ2hCO0FBRUEsV0FBSyxZQUFZO0FBQUE7QUFBQSxtQ0FFYyxNQUFNLEtBQUs7QUFBQSxpQ0FDYixNQUFNLFFBQVE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFlBS25DLFdBQVc7QUFBQTtBQUFBO0FBQUEsdUNBR2dCLE1BQU0sWUFBWTtBQUFBLHdCQUNqQyxVQUFVLFVBQVUsTUFBTSxXQUFXO0FBQUEsb0NBQ3pCLE1BQU0saUJBQWlCLElBQUksTUFBTSxjQUFjLE1BQU0sYUFBYTtBQUFBO0FBQUE7QUFBQTtBQUFBLGdDQUl0RSxVQUFVO0FBQUEsUUFDbEMsV0FBVztBQUFBO0FBSWYsVUFBSSxLQUFLLFVBQVUsV0FBVztBQUM1QixhQUFLLGlCQUFvQyxhQUFhLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDdkUsY0FBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGlCQUFLLE1BQU0sS0FBSyxTQUFTLEdBQUc7QUFDNUIsaUJBQUssbUJBQW1CLElBQUksUUFBUTtBQUNwQyxpQkFBSyxvQkFBb0IsTUFBTSxPQUFPLFVBQVUsV0FBVztBQUFBLFVBQzdELENBQUM7QUFBQSxRQUNILENBQUM7QUFFRCxjQUFNLFVBQVUsS0FBSyxjQUFpQyxXQUFXO0FBQ2pFLGlCQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDdkMsZUFBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQzVCLGVBQUssY0FBYyxDQUFDLEtBQUs7QUFDekIsZUFBSyxvQkFBb0IsTUFBTSxPQUFPLFVBQVUsV0FBVztBQUFBLFFBQzdELENBQUM7QUFFRCxhQUFLLGlCQUFvQyxXQUFXLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDckUsY0FBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGlCQUFLLE1BQU0sS0FBSyxTQUFTLElBQUk7QUFDN0Isa0JBQU0sUUFBUSxPQUFPLElBQUksUUFBUSxTQUFTLENBQUM7QUFDM0MsaUJBQUssaUJBQWlCLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLEtBQUssaUJBQWlCLEtBQUssQ0FBQztBQUMzRSxrQkFBTSxVQUFVLEtBQUssY0FBYyxnQkFBZ0I7QUFDbkQsZ0JBQUksUUFBUyxTQUFRLGNBQWMsT0FBTyxLQUFLLGNBQWM7QUFBQSxVQUMvRCxDQUFDO0FBQUEsUUFDSCxDQUFDO0FBRUQsY0FBTSxlQUFlLEtBQUssY0FBaUMsaUJBQWlCO0FBQzVFLHNCQUFjLGlCQUFpQixTQUFTLE1BQU07QUFDNUMsY0FBSSxDQUFDLEtBQUssaUJBQWtCO0FBQzVCLGVBQUssUUFBUSxtQkFBbUIsS0FBSyxrQkFBa0IsS0FBSyxjQUFjO0FBQUEsUUFDNUUsQ0FBQztBQUFBLE1BQ0gsV0FBVyxLQUFLLFVBQVUsWUFBWSxLQUFLLFVBQVUsYUFBYTtBQUNoRSxhQUFLLGlCQUFvQyxvQkFBb0IsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUM5RSxjQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsa0JBQU0sTUFBTSxJQUFJLFFBQVE7QUFDeEIsaUJBQUssUUFBUSxjQUFjLEdBQUc7QUFBQSxVQUNoQyxDQUFDO0FBQUEsUUFDSCxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLGlCQUFpQixTQUFpQztBQUN2RCxZQUFNLFVBQVUsUUFBUSxNQUFNLFVBQVUsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLFFBQVEsU0FBUyxVQUFVO0FBQ3hGLFlBQU0sZ0JBQWdCLFFBQVEsTUFBTSxVQUNqQyxPQUFPLENBQUMsTUFBTSxRQUFRLFNBQVMsaUJBQWlCLEVBQUUsRUFBRSxJQUFJLENBQUMsRUFDekQsSUFBSSxDQUFDLE1BQU0sR0FBRyxRQUFRLFNBQVMsaUJBQWlCLEVBQUUsRUFBRSxDQUFDLElBQUksRUFBRSxJQUFJLEVBQUUsRUFDakUsS0FBSyxJQUFJO0FBRVosWUFBTSxPQUFPLEtBQUssUUFBUSxjQUFjO0FBQ3hDLFlBQU0sV0FBVyxRQUFRLG9CQUNyQixRQUFRLGtCQUFrQixtQkFBbUIsUUFBUSxrQkFBa0IsZUFDckUsc0JBQWlCLFFBQVEsZUFBZSxNQUN4QyxRQUFRLGtCQUFrQixjQUFjLElBQ3hDLDJCQUFzQixRQUFRLGVBQWUsTUFDN0MsMENBQ0Y7QUFFSixXQUFLLFlBQVk7QUFBQSwwQ0FDcUIsUUFBUSxNQUFNLFdBQVc7QUFBQSxvQ0FDL0IsUUFBUSxNQUFNLEtBQUs7QUFBQTtBQUFBLHNFQUVlLFNBQVMsUUFBUSxFQUFFO0FBQUEsc0VBQ25CLFFBQVEsU0FBUyxnQkFBZ0IsSUFBSSxRQUFRLE1BQU0sYUFBYTtBQUFBLG9FQUNsRSxpQkFBaUIsTUFBTTtBQUFBLHFFQUN0QixRQUFRO0FBQUEseUVBQ0osUUFBUSxjQUFjO0FBQUEsbUZBQ1osUUFBUSxnQkFBZ0I7QUFBQTtBQUFBLFFBR25HLFFBQVEsb0JBQ0osdUdBQ0EsRUFDTjtBQUFBO0FBR0YsWUFBTSxVQUFVLEtBQUssUUFBUSxnQkFBZ0I7QUFDN0MsY0FBUSxjQUFjLFFBQVEsTUFBTSxlQUFlLElBQUksNkJBQXdCLGVBQWUsUUFBUSxNQUFNLGNBQWMsQ0FBQztBQUMzSCxXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUM3QztBQUFBLElBRU8sZ0JBQWdCLFFBQStCO0FBQ3BELFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxZQUFNLE9BQU8sS0FBSyxRQUFRLGFBQWE7QUFDdkMsV0FBSyxZQUFZO0FBQUEsbUNBQ2MsT0FBTyxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUE7QUFBQTtBQUFBLG9GQUdzQixPQUFPLFdBQVc7QUFBQSx3RUFDOUIsT0FBTyxlQUFlLE1BQU0sT0FBTyxrQkFBa0IsSUFBSSxPQUFPLGdCQUFnQjtBQUFBLHFFQUNuRixPQUFPLGlCQUFpQjtBQUFBLDBFQUNuQixPQUFPLG1CQUFtQjtBQUFBO0FBQUE7QUFHaEcsV0FBSyxZQUFZLFVBQVUsT0FBTyxRQUFRO0FBRTFDLFVBQUksT0FBTyxjQUFjLEtBQUssY0FBYyxPQUFPLGtCQUFrQixLQUFLLGNBQWM7QUFDdEYsYUFBSyxhQUFhLEtBQUssSUFBSSxLQUFLLFlBQVksT0FBTyxXQUFXO0FBQzlELGFBQUssZUFBZSxLQUFLLElBQUksS0FBSyxjQUFjLE9BQU8sZUFBZTtBQUN0RSxhQUFLLFlBQVk7QUFBQSxVQUNmLFlBQVksS0FBSztBQUFBLFVBQ2pCLGNBQWMsS0FBSztBQUFBLFVBQ25CLGlCQUFpQjtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBTHpiQSxpQkFBZSxPQUFzQjtBQUVuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxZQUFNLFFBQVEsS0FBSztBQUFBLFFBQ2pCLFNBQVMsTUFBTTtBQUFBLFFBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQUEsTUFDbkQsQ0FBQztBQUFBLElBQ0g7QUFFQSxVQUFNLFFBQVEsSUFBSSxhQUFhO0FBQy9CLFVBQU0sZUFBZSxJQUFJLGFBQWE7QUFFdEMsVUFBTSxNQUFNLElBQUksY0FBYyxPQUFPO0FBQUEsTUFDbkMsYUFBYSxNQUFNLGFBQWEsVUFBVTtBQUFBLE1BQzFDLG9CQUFvQixDQUFDLFlBQVksbUJBQy9CLGFBQWEsaUJBQWlCLFlBQVksY0FBYztBQUFBLE1BQzFELGdCQUFnQixNQUFNLGFBQWEsYUFBYTtBQUFBLE1BQ2hELGVBQWUsQ0FBQyxPQUFPLGFBQWEsWUFBWSxFQUFFO0FBQUEsTUFDbEQsYUFBYSxNQUFNLGFBQWEsVUFBVTtBQUFBLE1BQzFDLGVBQWUsTUFBTSxhQUFhLFlBQVk7QUFBQSxNQUM5QyxnQkFBZ0IsQ0FBQyxTQUFTLGFBQWEsZ0JBQWdCLElBQUk7QUFBQSxJQUM3RCxDQUFDO0FBRUQsaUJBQWEsVUFBVSxPQUFPO0FBQUEsTUFDNUIsZUFBZSxDQUFDLFVBQVUsT0FBTyxVQUFVLGdCQUFnQjtBQUN6RCxZQUFJLFlBQVksVUFBVSxPQUFPLFVBQVUsV0FBVztBQUFBLE1BQ3hEO0FBQUEsTUFDQSxnQkFBZ0IsQ0FBQyxZQUFZO0FBQzNCLFlBQUksaUJBQWlCLE9BQU87QUFBQSxNQUM5QjtBQUFBLE1BQ0EsZ0JBQWdCLENBQUMsV0FBVztBQUMxQixZQUFJLGdCQUFnQixNQUFNO0FBQUEsTUFDNUI7QUFBQSxJQUNGLENBQUM7QUFFRCxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFlBQVk7QUFBQSxJQUN0QjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0sY0FBYztBQUMzQixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxhQUFhLE1BQU07QUFDdkIsWUFBTSxPQUFPO0FBQUEsSUFDZjtBQUNBLFdBQU8saUJBQWlCLGVBQWUsWUFBWSxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ2pFLFdBQU8saUJBQWlCLFdBQVcsWUFBWSxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBRzdELFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLGFBQWEsWUFBWTtBQUFBLE1BQ2xDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHVCQUFhLGVBQWUsRUFBRTtBQUFBLFFBQ2hDO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLHFCQUFhLE1BQU07QUFBQSxNQUNyQjtBQUFBLE1BQ0EsU0FBUztBQUNQLHFCQUFhLE9BQU87QUFBQSxNQUN0QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLHFCQUFhLFVBQVU7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsaUJBQWlCLFlBQXdCLGdCQUF3QjtBQUMvRCxxQkFBYSxpQkFBaUIsWUFBWSxjQUFjO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGVBQWU7QUFDYixxQkFBYSxhQUFhO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFlBQVksSUFBZ0I7QUFDMUIscUJBQWEsWUFBWSxFQUFFO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFlBQVk7QUFDVixxQkFBYSxVQUFVO0FBQUEsTUFDekI7QUFBQSxNQUNBLGNBQWM7QUFDWixxQkFBYSxZQUFZO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
