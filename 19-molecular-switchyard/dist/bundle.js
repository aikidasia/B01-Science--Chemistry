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

  // ../tmp/pf-build-phaser-shim-7GQoGr/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-7GQoGr/phaser-global-shim.cjs"(exports, module) {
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
      const barBg = this.add.rectangle(width / 2, height / 2, 260, 14, 1976635).setOrigin(0.5);
      const barFill = this.add.rectangle(width / 2 - 126, height / 2, 4, 8, 3718648).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, 252 * val);
      });
      this.load.once("complete", () => {
        barBg.destroy();
        barFill.destroy();
      });
      this.load.image("refinery_yard", "assets/backgrounds/refinery_yard.png");
      this.load.image("bay_synthesis", "assets/sprites/bay_synthesis.png");
      this.load.image("bay_decomposition", "assets/sprites/bay_decomposition.png");
      this.load.image("bay_single", "assets/sprites/bay_single.png");
      this.load.image("bay_double", "assets/sprites/bay_double.png");
      this.load.image("bay_combustion", "assets/sprites/bay_combustion.png");
      this.load.image("railcar_base", "assets/sprites/railcar_base.png");
      this.load.image("railcar_hazard", "assets/sprites/railcar_hazard.png");
      this.load.image("control_tower", "assets/sprites/control_tower.png");
      this.load.image("supervisor_portrait", "assets/sprites/supervisor_portrait.png");
      this.load.audio("bgm_refinery", "assets/audio/bgm_refinery.mp3");
      this.load.audio("sfx_switch", "assets/audio/sfx_switch.wav");
      this.load.audio("sfx_steam", "assets/audio/sfx_steam.wav");
      this.load.audio("sfx_whistle", "assets/audio/sfx_whistle.wav");
      this.load.audio("sfx_correct", "assets/audio/sfx_correct.wav");
      this.load.audio("sfx_alarm", "assets/audio/sfx_alarm.wav");
      this.load.audio("sfx_shield", "assets/audio/sfx_shield.wav");
      this.load.audio("sfx_shield_block", "assets/audio/sfx_shield_block.wav");
      this.load.audio("sfx_radio", "assets/audio/sfx_radio.wav");
    }
    create() {
      this.createParticleTextures();
      const startNext = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("SwitchyardScene");
        }
      };
      if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startNext);
      } else {
        startNext();
      }
    }
    createParticleTextures() {
      if (!this.textures.exists("soft_puff")) {
        const tex = this.textures.createCanvas("soft_puff", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255,255,255,0.95)");
          grad.addColorStop(0.5, "rgba(240,248,255,0.55)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
        }
      }
      if (!this.textures.exists("spark_dot")) {
        const tex = this.textures.createCanvas("spark_dot", 24, 24);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(12, 12, 1, 12, 12, 11);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.45, "rgba(255,230,140,0.85)");
          grad.addColorStop(1, "rgba(255,180,60,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 24, 24);
          tex.refresh();
        }
      }
    }
  };

  // src/scenes/SwitchyardScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio/SoundManager.ts
  var SoundManager = class {
    scene;
    bgm;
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
      const ctx = this.scene.sound.context;
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      if (!this.unlocked) {
        this.unlocked = true;
      }
      if (!this.bgm && this.scene.cache.audio.exists("bgm_refinery")) {
        this.bgm = this.scene.sound.add("bgm_refinery", {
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
    setMuted(muted) {
      this.muted = muted;
      if (this.scene.sound) {
        this.scene.sound.mute = muted;
      }
      if (!muted && this.unlocked) {
        this.unlockAndStartBgm();
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playSwitch() {
      this.playSfx("sfx_switch", 0.55, 0.95 + Math.random() * 0.12);
    }
    playSteam() {
      this.playSfx("sfx_steam", 0.42, 0.92 + Math.random() * 0.16);
    }
    playWhistle() {
      this.playSfx("sfx_whistle", 0.52, 1);
    }
    playCorrect(combo) {
      const rate = Math.min(1.45, 0.96 + combo * 0.05);
      this.playSfx("sfx_correct", 0.55, rate);
    }
    playAlarm() {
      this.playSfx("sfx_alarm", 0.52, 1);
    }
    playShieldArm() {
      this.playSfx("sfx_shield", 0.58, 1);
    }
    playShieldBlock() {
      this.playSfx("sfx_shield_block", 0.62, 1);
    }
    playRadio() {
      this.playSfx("sfx_radio", 0.34, 1);
    }
    playSfx(key, volume, rate) {
      if (this.muted || !this.unlocked || !this.scene.sound) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume, rate });
      } catch {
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

  // src/data/reactions.ts
  var BAY_CONFIGS = [
    {
      index: 0,
      type: "synthesis",
      label: "SYNTHESIS",
      shortLabel: "SYNTH",
      pattern: "A + B \u2192 AB",
      colorHex: "#22c55e",
      colorNum: 2278750,
      glowHex: "#86efac",
      spriteKey: "bay_synthesis",
      nx: 0.87,
      ny: 0.17
    },
    {
      index: 1,
      type: "decomposition",
      label: "DECOMPOSITION",
      shortLabel: "DECOMP",
      pattern: "AB \u2192 A + B",
      colorHex: "#06b6d4",
      colorNum: 440020,
      glowHex: "#67e8f9",
      spriteKey: "bay_decomposition",
      nx: 0.87,
      ny: 0.34
    },
    {
      index: 2,
      type: "single",
      label: "SINGLE REPL.",
      shortLabel: "SINGLE",
      pattern: "A + BC \u2192 AC + B",
      colorHex: "#f59e0b",
      colorNum: 16096779,
      glowHex: "#fcd34d",
      spriteKey: "bay_single",
      nx: 0.87,
      ny: 0.51
    },
    {
      index: 3,
      type: "double",
      label: "DOUBLE REPL.",
      shortLabel: "DOUBLE",
      pattern: "AB + CD \u2192 AD + CB",
      colorHex: "#c084fc",
      colorNum: 12616956,
      glowHex: "#e9d5ff",
      spriteKey: "bay_double",
      nx: 0.87,
      ny: 0.68
    },
    {
      index: 4,
      type: "combustion",
      label: "COMBUSTION",
      shortLabel: "COMBUST",
      pattern: "CxHy + O\u2082 \u2192 CO\u2082 + H\u2082O",
      colorHex: "#f97316",
      colorNum: 16347926,
      glowHex: "#fdba74",
      spriteKey: "bay_combustion",
      nx: 0.87,
      ny: 0.85
    }
  ];
  var BAY_BY_TYPE = {
    synthesis: BAY_CONFIGS[0],
    decomposition: BAY_CONFIGS[1],
    single: BAY_CONFIGS[2],
    double: BAY_CONFIGS[3],
    combustion: BAY_CONFIGS[4]
  };
  var REACTION_BANK = [
    // SYNTHESIS (A + B -> AB)
    { id: "syn1", equation: "2H\u2082 + O\u2082 \u2192 2H\u2082O", type: "synthesis", tier: 1, cargoPattern: ["#38bdf8", "#fb7185"] },
    { id: "syn2", equation: "2Na + Cl\u2082 \u2192 2NaCl", type: "synthesis", tier: 1, cargoPattern: ["#e2e8f0", "#a3e635"] },
    { id: "syn3", equation: "2Mg + O\u2082 \u2192 2MgO", type: "synthesis", tier: 1, cargoPattern: ["#cbd5e1", "#fb7185"] },
    { id: "syn4", equation: "N\u2082 + 3H\u2082 \u2192 2NH\u2083", type: "synthesis", tier: 2, cargoPattern: ["#60a5fa", "#38bdf8"] },
    { id: "syn5", equation: "4Fe + 3O\u2082 \u2192 2Fe\u2082O\u2083", type: "synthesis", tier: 2, cargoPattern: ["#fb923c", "#fb7185"] },
    { id: "syn6", equation: "S + O\u2082 \u2192 SO\u2082", type: "synthesis", tier: 1, cargoPattern: ["#facc15", "#fb7185"] },
    { id: "syn7", equation: "CaO + H\u2082O \u2192 Ca(OH)\u2082", type: "synthesis", tier: 3, cargoPattern: ["#94a3b8", "#38bdf8"] },
    { id: "syn8", equation: "2K + Br\u2082 \u2192 2KBr", type: "synthesis", tier: 2, cargoPattern: ["#c4b5fd", "#f87171"] },
    // DECOMPOSITION (AB -> A + B)
    { id: "dec1", equation: "2KClO\u2083 \u2192 2KCl + 3O\u2082", type: "decomposition", tier: 1, cargoPattern: ["#e2e8f0", "#fb7185"] },
    { id: "dec2", equation: "2H\u2082O\u2082 \u2192 2H\u2082O + O\u2082", type: "decomposition", tier: 1, cargoPattern: ["#38bdf8", "#fb7185"] },
    { id: "dec3", equation: "CaCO\u2083 \u2192 CaO + CO\u2082", type: "decomposition", tier: 1, cargoPattern: ["#cbd5e1", "#94a3b8"] },
    { id: "dec4", equation: "2HgO \u2192 2Hg + O\u2082", type: "decomposition", tier: 2, cargoPattern: ["#94a3b8", "#fb7185"] },
    { id: "dec5", equation: "2H\u2082O \u2192 2H\u2082 + O\u2082", type: "decomposition", tier: 1, cargoPattern: ["#38bdf8", "#fb7185"] },
    { id: "dec6", equation: "2NaN\u2083 \u2192 2Na + 3N\u2082", type: "decomposition", tier: 2, cargoPattern: ["#e2e8f0", "#60a5fa"] },
    { id: "dec7", equation: "NH\u2084NO\u2083 \u2192 N\u2082O + 2H\u2082O", type: "decomposition", tier: 3, cargoPattern: ["#60a5fa", "#38bdf8"] },
    { id: "dec8", equation: "2Ag\u2082O \u2192 4Ag + O\u2082", type: "decomposition", tier: 2, cargoPattern: ["#e2e8f0", "#fb7185"] },
    // SINGLE REPLACEMENT (A + BC -> AC + B)
    { id: "sng1", equation: "Zn + 2HCl \u2192 ZnCl\u2082 + H\u2082", type: "single", tier: 1, cargoPattern: ["#94a3b8", "#a3e635", "#38bdf8"] },
    { id: "sng2", equation: "Fe + CuSO\u2084 \u2192 FeSO\u2084 + Cu", type: "single", tier: 1, cargoPattern: ["#fb923c", "#38bdf8", "#facc15"] },
    { id: "sng3", equation: "Mg + 2HCl \u2192 MgCl\u2082 + H\u2082", type: "single", tier: 1, cargoPattern: ["#cbd5e1", "#a3e635", "#38bdf8"] },
    { id: "sng4", equation: "2Na + 2H\u2082O \u2192 2NaOH + H\u2082", type: "single", tier: 2, cargoPattern: ["#e2e8f0", "#38bdf8", "#fb7185"] },
    { id: "sng5", equation: "Cl\u2082 + 2KBr \u2192 2KCl + Br\u2082", type: "single", tier: 2, cargoPattern: ["#a3e635", "#c4b5fd", "#f87171"] },
    { id: "sng6", equation: "Cu + 2AgNO\u2083 \u2192 Cu(NO\u2083)\u2082 + 2Ag", type: "single", tier: 3, cargoPattern: ["#fb923c", "#e2e8f0", "#60a5fa"] },
    { id: "sng7", equation: "2Al + 3CuCl\u2082 \u2192 2AlCl\u2083 + 3Cu", type: "single", tier: 2, cargoPattern: ["#cbd5e1", "#fb923c", "#a3e635"] },
    { id: "sng8", equation: "Zn + CuSO\u2084 \u2192 ZnSO\u2084 + Cu", type: "single", tier: 1, cargoPattern: ["#94a3b8", "#38bdf8", "#facc15"] },
    // DOUBLE REPLACEMENT (AB + CD -> AD + CB)
    { id: "dbl1", equation: "AgNO\u2083 + NaCl \u2192 AgCl + NaNO\u2083", type: "double", tier: 1, cargoPattern: ["#e2e8f0", "#60a5fa", "#a3e635"] },
    { id: "dbl2", equation: "HCl + NaOH \u2192 NaCl + H\u2082O", type: "double", tier: 1, cargoPattern: ["#38bdf8", "#a3e635", "#fb7185"] },
    { id: "dbl3", equation: "BaCl\u2082 + Na\u2082SO\u2084 \u2192 BaSO\u2084 + 2NaCl", type: "double", tier: 2, cargoPattern: ["#cbd5e1", "#a3e635", "#facc15"] },
    { id: "dbl4", equation: "Pb(NO\u2083)\u2082 + 2KI \u2192 PbI\u2082 + 2KNO\u2083", type: "double", tier: 2, cargoPattern: ["#94a3b8", "#c4b5fd", "#facc15"] },
    { id: "dbl5", equation: "Na\u2082CO\u2083 + CaCl\u2082 \u2192 CaCO\u2083 + 2NaCl", type: "double", tier: 2, cargoPattern: ["#e2e8f0", "#94a3b8", "#a3e635"] },
    { id: "dbl6", equation: "FeCl\u2083 + 3NaOH \u2192 Fe(OH)\u2083 + 3NaCl", type: "double", tier: 3, cargoPattern: ["#fb923c", "#a3e635", "#38bdf8"] },
    { id: "dbl7", equation: "CuSO\u2084 + 2NaOH \u2192 Cu(OH)\u2082 + Na\u2082SO\u2084", type: "double", tier: 3, cargoPattern: ["#38bdf8", "#facc15", "#e2e8f0"] },
    { id: "dbl8", equation: "KOH + HNO\u2083 \u2192 KNO\u2083 + H\u2082O", type: "double", tier: 1, cargoPattern: ["#c4b5fd", "#fb7185", "#60a5fa"] },
    // COMBUSTION (CxHy + O2 -> CO2 + H2O)
    { id: "cmb1", equation: "CH\u2084 + 2O\u2082 \u2192 CO\u2082 + 2H\u2082O", type: "combustion", tier: 1, cargoPattern: ["#64748b", "#38bdf8", "#fb7185"] },
    { id: "cmb2", equation: "C\u2083H\u2088 + 5O\u2082 \u2192 3CO\u2082 + 4H\u2082O", type: "combustion", tier: 1, cargoPattern: ["#64748b", "#38bdf8", "#fb7185"] },
    { id: "cmb3", equation: "2C\u2082H\u2086 + 7O\u2082 \u2192 4CO\u2082 + 6H\u2082O", type: "combustion", tier: 2, cargoPattern: ["#64748b", "#38bdf8", "#fb7185"] },
    { id: "cmb4", equation: "C\u2082H\u2085OH + 3O\u2082 \u2192 2CO\u2082 + 3H\u2082O", type: "combustion", tier: 2, cargoPattern: ["#64748b", "#fb7185", "#38bdf8"] },
    { id: "cmb5", equation: "2C\u2084H\u2081\u2080 + 13O\u2082 \u2192 8CO\u2082 + 10H\u2082O", type: "combustion", tier: 2, cargoPattern: ["#64748b", "#38bdf8", "#fb7185"] },
    { id: "cmb6", equation: "C\u2086H\u2081\u2082O\u2086 + 6O\u2082 \u2192 6CO\u2082 + 6H\u2082O", type: "combustion", tier: 3, cargoPattern: ["#64748b", "#38bdf8", "#fb7185"] },
    { id: "cmb7", equation: "2C\u2082H\u2082 + 5O\u2082 \u2192 4CO\u2082 + 2H\u2082O", type: "combustion", tier: 2, cargoPattern: ["#64748b", "#38bdf8", "#fb7185"] },
    { id: "cmb8", equation: "C\u2085H\u2081\u2082 + 8O\u2082 \u2192 5CO\u2082 + 6H\u2082O", type: "combustion", tier: 1, cargoPattern: ["#64748b", "#38bdf8", "#fb7185"] }
  ];
  function pickReaction(waveProgress, avoidType, excludeCooldownTypes) {
    const maxTier = waveProgress < 6 ? 1 : waveProgress < 14 ? 2 : 3;
    let pool = REACTION_BANK.filter((r) => r.tier <= maxTier);
    if (excludeCooldownTypes && excludeCooldownTypes.size > 0 && excludeCooldownTypes.size < 5) {
      const openPool = pool.filter((r) => !excludeCooldownTypes.has(r.type));
      if (openPool.length > 0) pool = openPool;
    }
    if (avoidType) {
      const varied = pool.filter((r) => r.type !== avoidType);
      if (varied.length > 0) pool = varied;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // src/platform.ts
  var STORAGE_KEY = "molecular_switchyard_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    shiftsCompleted: 0,
    bestCombo: 0,
    muted: false
  };
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage?.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    const mem = memoryFallback.get(key);
    if (mem) {
      try {
        return JSON.parse(mem);
      } catch {
        return null;
      }
    }
    return null;
  }
  function safeLocalSet(key, value) {
    const serialized = JSON.stringify(value);
    memoryFallback.set(key, serialized);
    try {
      window.localStorage?.setItem(key, serialized);
    } catch {
    }
  }
  async function loadSaveData() {
    try {
      const storage = window.pillowfort?.storage;
      let raw = null;
      if (storage?.get) {
        raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = safeLocalGet(STORAGE_KEY);
      }
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE };
      }
      const obj = raw;
      return {
        schemaVersion: 1,
        bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
        shiftsCompleted: Number.isFinite(obj.shiftsCompleted) ? Math.max(0, Number(obj.shiftsCompleted)) : 0,
        bestCombo: Number.isFinite(obj.bestCombo) ? Math.max(0, Number(obj.bestCombo)) : 0,
        muted: Boolean(obj.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function persistSaveData(data) {
    const clean = {
      schemaVersion: 1,
      bestScore: Number.isFinite(data.bestScore) ? Math.max(0, Math.floor(data.bestScore)) : 0,
      shiftsCompleted: Number.isFinite(data.shiftsCompleted) ? Math.max(0, Math.floor(data.shiftsCompleted)) : 0,
      bestCombo: Number.isFinite(data.bestCombo) ? Math.max(0, Math.floor(data.bestCombo)) : 0,
      muted: Boolean(data.muted)
    };
    try {
      const storage = window.pillowfort?.storage;
      if (storage?.set) {
        await storage.set(STORAGE_KEY, clean);
      } else {
        safeLocalSet(STORAGE_KEY, clean);
      }
    } catch {
      safeLocalSet(STORAGE_KEY, clean);
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: getData()
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function vibratePulse(ms) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }

  // src/track/TrackNetwork.ts
  var JUNCTION_IDS = ["J1", "J2", "J3", "J4"];
  var JUNCTION_KEYS = {
    J1: "1",
    J2: "2",
    J3: "3",
    J4: "4"
  };
  var NODE_NORM_POS = {
    ENTRY: { nx: 0.03, ny: 0.44 },
    J1: { nx: 0.25, ny: 0.44 },
    J2: { nx: 0.48, ny: 0.26 },
    J3: { nx: 0.46, ny: 0.59 },
    J4: { nx: 0.63, ny: 0.74 },
    BAY_0: { nx: 0.8, ny: 0.17 },
    BAY_1: { nx: 0.8, ny: 0.34 },
    BAY_2: { nx: 0.8, ny: 0.51 },
    BAY_3: { nx: 0.8, ny: 0.68 },
    BAY_4: { nx: 0.8, ny: 0.85 }
  };
  var TRACK_SEGMENTS = [
    {
      id: "ENTRY_J1",
      from: "ENTRY",
      to: "J1",
      ctrlNx: 0.14,
      ctrlNy: 0.44
    },
    {
      id: "J1_J2",
      from: "J1",
      to: "J2",
      ctrlNx: 0.35,
      ctrlNy: 0.34,
      requiredJunction: { id: "J1", dir: "up" }
    },
    {
      id: "J1_J3",
      from: "J1",
      to: "J3",
      ctrlNx: 0.35,
      ctrlNy: 0.53,
      requiredJunction: { id: "J1", dir: "down" }
    },
    {
      id: "J2_BAY0",
      from: "J2",
      to: "BAY_0",
      ctrlNx: 0.62,
      ctrlNy: 0.17,
      requiredJunction: { id: "J2", dir: "up" },
      targetBayIndex: 0
    },
    {
      id: "J2_BAY1",
      from: "J2",
      to: "BAY_1",
      ctrlNx: 0.62,
      ctrlNy: 0.34,
      requiredJunction: { id: "J2", dir: "down" },
      targetBayIndex: 1
    },
    {
      id: "J3_BAY2",
      from: "J3",
      to: "BAY_2",
      ctrlNx: 0.62,
      ctrlNy: 0.51,
      requiredJunction: { id: "J3", dir: "up" },
      targetBayIndex: 2
    },
    {
      id: "J3_J4",
      from: "J3",
      to: "J4",
      ctrlNx: 0.54,
      ctrlNy: 0.7,
      requiredJunction: { id: "J3", dir: "down" }
    },
    {
      id: "J4_BAY3",
      from: "J4",
      to: "BAY_3",
      ctrlNx: 0.71,
      ctrlNy: 0.68,
      requiredJunction: { id: "J4", dir: "up" },
      targetBayIndex: 3
    },
    {
      id: "J4_BAY4",
      from: "J4",
      to: "BAY_4",
      ctrlNx: 0.71,
      ctrlNy: 0.85,
      requiredJunction: { id: "J4", dir: "down" },
      targetBayIndex: 4
    }
  ];
  var SEGMENT_MAP = TRACK_SEGMENTS.reduce(
    (acc, seg) => {
      acc[seg.id] = seg;
      return acc;
    },
    {}
  );
  function computeYardRect(viewW, viewH) {
    const isCompact = viewH < 480 || viewW < 860;
    const topPad = isCompact ? 54 : 74;
    const bottomPad = isCompact ? 18 : 28;
    const sidePad = isCompact ? 14 : 24;
    return {
      x: sidePad,
      y: topPad,
      w: Math.max(320, viewW - sidePad * 2),
      h: Math.max(240, viewH - topPad - bottomPad)
    };
  }
  function normToWorld(nx, ny, yard) {
    return {
      x: yard.x + nx * yard.w,
      y: yard.y + ny * yard.h
    };
  }
  function getNodePos(node, yard) {
    const n = NODE_NORM_POS[node];
    return normToWorld(n.nx, n.ny, yard);
  }
  function sampleSegment(segId, t, yard) {
    const seg = SEGMENT_MAP[segId];
    const p0 = getNodePos(seg.from, yard);
    const p1 = normToWorld(seg.ctrlNx, seg.ctrlNy, yard);
    const p2 = getNodePos(seg.to, yard);
    const u = 1 - t;
    const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
    const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
    const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
    const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
    return { x, y, dx, dy };
  }
  function getSegmentLength(segId, yard) {
    let len = 0;
    let prev = sampleSegment(segId, 0, yard);
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      const cur = sampleSegment(segId, i / steps, yard);
      len += Math.hypot(cur.x - prev.x, cur.y - prev.y);
      prev = cur;
    }
    return Math.max(1, len);
  }
  function getNextSegment(segId, junctions) {
    const seg = SEGMENT_MAP[segId];
    switch (seg.to) {
      case "J1":
        return junctions.J1 === "up" ? "J1_J2" : "J1_J3";
      case "J2":
        return junctions.J2 === "up" ? "J2_BAY0" : "J2_BAY1";
      case "J3":
        return junctions.J3 === "up" ? "J3_BAY2" : "J3_J4";
      case "J4":
        return junctions.J4 === "up" ? "J4_BAY3" : "J4_BAY4";
      default:
        return null;
    }
  }
  function traceActiveRoute(junctions) {
    const segments = ["ENTRY_J1"];
    let cur = "ENTRY_J1";
    while (cur) {
      const next = getNextSegment(cur, junctions);
      if (!next) break;
      segments.push(next);
      cur = next;
    }
    const lastSeg = SEGMENT_MAP[segments[segments.length - 1]];
    const bayIndex = lastSeg.targetBayIndex ?? 0;
    const bay = BAY_CONFIGS[bayIndex];
    return {
      segments,
      bayIndex,
      bayType: bay.type,
      colorNum: bay.colorNum
    };
  }

  // src/scenes/SwitchyardScene.ts
  var TARGET_SHIFT_CARS = 24;
  var MAX_LIVES = 5;
  var BAY_COOLDOWN_SEC = 8;
  var HAZARD_LEAK_DELAY = 5;
  var SwitchyardScene = class extends import_phaser2.default.Scene {
    soundMgr;
    saveData = { ...DEFAULT_SAVE };
    unsubAutoSave;
    // Screen & run state
    screen = "title";
    paused = false;
    shiftWon = false;
    score = 0;
    lives = MAX_LIVES;
    combo = 0;
    maxCombo = 0;
    pressure = 0;
    shields = 1;
    shieldActive = false;
    carsSpawned = 0;
    carsRouted = 0;
    carsCorrect = 0;
    nextCarId = 1;
    spawnTimer = 1.1;
    lastSpawnType = null;
    simTime = 0;
    ambientSteamTimer = 0;
    radioHideTimer = 0;
    lastGamepadButtons = [];
    // Per-reaction stats for shift summary
    typeStats = {
      synthesis: { ok: 0, total: 0 },
      decomposition: { ok: 0, total: 0 },
      single: { ok: 0, total: 0 },
      double: { ok: 0, total: 0 },
      combustion: { ok: 0, total: 0 }
    };
    // Switchyard state
    junctions = {
      J1: "up",
      J2: "up",
      J3: "up",
      J4: "up"
    };
    bayCooldowns = {
      synthesis: 0,
      decomposition: 0,
      single: 0,
      double: 0,
      combustion: 0
    };
    // Layout & display objects
    yard = { x: 20, y: 74, w: 1240, h: 618 };
    isCompact = false;
    isCoarsePointer = false;
    bgImage;
    bgVignette;
    trackBaseGfx;
    trackActiveGfx;
    shieldAuraGfx;
    towerSprite;
    towerWhistleRing;
    junctionVisuals;
    bayVisuals = [];
    cars = [];
    smokeClouds = [];
    popups = [];
    // HUD
    hudContainer;
    hudBarGfx;
    shiftText;
    livesGfx;
    scoreText;
    comboText;
    pressureGfx;
    pressureLabel;
    shieldBtnContainer;
    shieldBtnBg;
    shieldBtnText;
    shieldHitZone;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    pauseBtnContainer;
    pauseBtnBg;
    pauseBtnText;
    // Supervisor radio toast
    radioContainer;
    radioBg;
    radioPortrait;
    radioSpeakerText;
    radioMsgText;
    // Overlays
    titleContainer;
    gameOverContainer;
    pauseOverlay;
    // Resize handler ref for clean teardown
    boundResizeHandler;
    constructor() {
      super({ key: "SwitchyardScene" });
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.shiftWon = false;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.combo = 0;
      this.maxCombo = 0;
      this.pressure = 0;
      this.shields = 1;
      this.shieldActive = false;
      this.carsSpawned = 0;
      this.carsRouted = 0;
      this.carsCorrect = 0;
      this.nextCarId = 1;
      this.spawnTimer = 1;
      this.lastSpawnType = null;
      this.simTime = 0;
      this.ambientSteamTimer = 0;
      this.radioHideTimer = 0;
      this.cars = [];
      this.smokeClouds = [];
      this.popups = [];
      this.bayVisuals = [];
      this.junctions = { J1: "up", J2: "up", J3: "up", J4: "up" };
      this.bayCooldowns = {
        synthesis: 0,
        decomposition: 0,
        single: 0,
        double: 0,
        combustion: 0
      };
      this.resetTypeStats();
    }
    create() {
      this.isCoarsePointer = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);
      this.soundMgr = new SoundManager(this, this.saveData.muted);
      loadSaveData().then((loaded) => {
        this.saveData = loaded;
        if (this.soundMgr) {
          this.soundMgr.setMuted(loaded.muted);
          this.updateMuteButtonVisual();
        }
      });
      this.unsubAutoSave = registerAutoSave(() => this.saveData);
      this.buildWorldLayers();
      this.buildBays();
      this.buildJunctions();
      this.buildHud();
      this.buildSupervisorRadio();
      this.buildTitleOverlay();
      this.buildGameOverOverlay();
      this.buildPauseOverlay();
      this.bindInput();
      this.layoutScene(this.scale.width, this.scale.height);
      this.boundResizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.exposeGameHandle();
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
        }
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = void 0;
        }
        if (this.soundMgr) {
          this.soundMgr.destroy();
        }
      });
    }
    resetTypeStats() {
      this.typeStats = {
        synthesis: { ok: 0, total: 0 },
        decomposition: { ok: 0, total: 0 },
        single: { ok: 0, total: 0 },
        double: { ok: 0, total: 0 },
        combustion: { ok: 0, total: 0 }
      };
    }
    buildWorldLayers() {
      this.bgImage = this.add.image(0, 0, "refinery_yard").setOrigin(0.5).setDepth(0);
      this.bgVignette = this.add.graphics().setDepth(1);
      this.trackBaseGfx = this.add.graphics().setDepth(5);
      this.trackActiveGfx = this.add.graphics().setDepth(6);
      this.shieldAuraGfx = this.add.graphics().setDepth(12);
      this.towerSprite = this.add.image(0, 0, "control_tower").setOrigin(0.5, 0.85).setDepth(28);
      this.towerWhistleRing = this.add.graphics().setDepth(29);
    }
    buildBays() {
      this.bayVisuals = BAY_CONFIGS.map((cfg) => {
        const glowGfx = this.add.graphics().setDepth(9);
        const sprite = this.add.image(0, 0, cfg.spriteKey).setOrigin(0.5, 0.56).setDepth(14);
        const labelContainer = this.add.container(0, 0).setDepth(22);
        const labelBg = this.add.graphics();
        const titleText = this.add.text(0, 0, cfg.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "13px",
          color: "#f8fafc",
          stroke: "#090d16",
          strokeThickness: 2
        }).setOrigin(0, 0.5);
        const patternText = this.add.text(0, 0, cfg.pattern, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: cfg.glowHex
        }).setOrigin(0, 0.5);
        const cooldownText = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#fecaca",
          backgroundColor: "#991b1b",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setVisible(false);
        labelContainer.add([labelBg, titleText, patternText, cooldownText]);
        return {
          index: cfg.index,
          type: cfg.type,
          sprite,
          glowGfx,
          labelContainer,
          labelBg,
          titleText,
          patternText,
          cooldownText,
          flashTimer: 0
        };
      });
    }
    buildJunctions() {
      const visuals = {};
      for (const id of JUNCTION_IDS) {
        const container = this.add.container(0, 0).setDepth(24);
        const padGfx = this.add.graphics();
        const arrowGfx = this.add.graphics();
        const keyBadge = this.add.text(0, 24, `[${JUNCTION_KEYS[id]}]`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#fef08a",
          backgroundColor: "#0f172a",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5);
        const hitZone = this.add.zone(0, 0, 62, 62).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          this.soundMgr.unlockAndStartBgm();
          if (this.screen === "playing" && !this.paused) {
            this.toggleJunction(id);
          }
        });
        container.add([padGfx, arrowGfx, keyBadge, hitZone]);
        visuals[id] = { id, container, padGfx, arrowGfx, keyBadge, hitZone };
      }
      this.junctionVisuals = visuals;
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(60);
      this.hudBarGfx = this.add.graphics();
      this.shiftText = this.add.text(0, 0, "SHIFT 00/24", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#e2e8f0"
      }).setOrigin(0, 0.5);
      this.livesGfx = this.add.graphics();
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#fef08a"
      }).setOrigin(0.5, 0.5);
      this.comboText = this.add.text(0, 0, "COMBO x1", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#38bdf8"
      }).setOrigin(0.5, 0.5);
      this.pressureGfx = this.add.graphics();
      this.pressureLabel = this.add.text(0, 0, "PRESSURE 0%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#cbd5e1"
      }).setOrigin(0.5, 0.5);
      this.shieldBtnContainer = this.add.container(0, 0);
      this.shieldBtnBg = this.add.graphics();
      this.shieldBtnText = this.add.text(0, 0, "SHIELD (1)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#e0f2fe"
      }).setOrigin(0.5);
      this.shieldHitZone = this.add.zone(0, 0, 128, 44).setInteractive({ useHandCursor: true });
      this.shieldHitZone.on("pointerdown", () => {
        this.soundMgr.unlockAndStartBgm();
        if (this.screen === "playing" && !this.paused) {
          this.activateShield();
        }
      });
      this.shieldBtnContainer.add([
        this.shieldBtnBg,
        this.shieldBtnText,
        this.shieldHitZone
      ]);
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      const muteZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
      muteZone.on("pointerdown", () => {
        this.soundMgr.unlockAndStartBgm();
        const muted = this.soundMgr.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteButtonVisual();
      });
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteZone]);
      this.pauseBtnContainer = this.add.container(0, 0);
      this.pauseBtnBg = this.add.graphics();
      this.pauseBtnText = this.add.text(0, 0, "II", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      const pauseZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
      pauseZone.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.setPaused(!this.paused);
        }
      });
      this.pauseBtnContainer.add([this.pauseBtnBg, this.pauseBtnText, pauseZone]);
      this.hudContainer.add([
        this.hudBarGfx,
        this.shiftText,
        this.livesGfx,
        this.scoreText,
        this.comboText,
        this.pressureGfx,
        this.pressureLabel,
        this.shieldBtnContainer,
        this.muteBtnContainer,
        this.pauseBtnContainer
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.hudContainer.setVisible(false);
    }
    buildSupervisorRadio() {
      this.radioContainer = this.add.container(0, 0).setDepth(58);
      this.radioBg = this.add.graphics();
      this.radioPortrait = this.add.image(0, 0, "supervisor_portrait").setOrigin(0.5);
      this.radioSpeakerText = this.add.text(0, 0, "SHIFT SUPERVISOR \u2022 CH.4", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#4ade80"
      }).setOrigin(0, 0);
      this.radioMsgText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#f8fafc",
        wordWrap: { width: 320 }
      }).setOrigin(0, 0);
      this.radioContainer.add([
        this.radioBg,
        this.radioPortrait,
        this.radioSpeakerText,
        this.radioMsgText
      ]);
      this.radioContainer.setScrollFactor(0, 0, true);
      this.radioContainer.setVisible(false);
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(90);
      this.titleContainer.setScrollFactor(0, 0, true);
    }
    rebuildTitleOverlay(w, h) {
      this.titleContainer.removeAll(true);
      const compact = h < 480 || w < 860;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 593174, 0.56).setInteractive();
      scrim.on("pointerdown", () => {
        if (this.screen === "title") {
          this.startGame();
        }
      });
      const panelW = Math.min(w - 32, compact ? 640 : 720);
      const panelH = Math.min(h - 28, compact ? 310 : 410);
      const px = w / 2 - panelW / 2;
      const py = h / 2 - panelH / 2;
      const panel = this.add.graphics();
      panel.fillStyle(988970, 0.92);
      panel.fillRoundedRect(px, py, panelW, panelH, 16);
      panel.lineStyle(3, 16096779, 0.9);
      panel.strokeRoundedRect(px, py, panelW, panelH, 16);
      panel.fillStyle(16096779, 0.22);
      panel.fillRoundedRect(px + 6, py + 6, panelW - 12, compact ? 36 : 44, 10);
      const badgeText = this.add.text(w / 2, py + (compact ? 24 : 28), "CHEMICAL REFINERY SIGNAL TOWER \u2022 G9\u2013G11 CHEMISTRY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "11px" : "13px",
        color: "#fcd34d"
      }).setOrigin(0.5);
      const titleText = this.add.text(w / 2, py + (compact ? 74 : 96), "MOLECULAR SWITCHYARD", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "34px" : "50px",
        color: "#f8fafc",
        stroke: "#090d16",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subtitleText = this.add.text(
        w / 2,
        py + (compact ? 112 : 144),
        this.isCoarsePointer ? "Tap track junctions to route each reaction railcar into its glowing processing bay." : "Click junctions (or press 1\u20134) to route each reaction railcar into its matching bay.",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "14px" : "16px",
          color: "#cbd5e1",
          align: "center",
          wordWrap: { width: panelW - 44 }
        }
      ).setOrigin(0.5);
      const legendY = py + (compact ? 168 : 216);
      const chipGap = 8;
      const chipW = (panelW - 44 - chipGap * 4) / 5;
      const chipH = compact ? 52 : 64;
      const legendItems = [];
      BAY_CONFIGS.forEach((bay, idx) => {
        const cx = px + 22 + idx * (chipW + chipGap);
        const g = this.add.graphics();
        g.fillStyle(1976635, 0.95);
        g.fillRoundedRect(cx, legendY - chipH / 2, chipW, chipH, 8);
        g.lineStyle(2, bay.colorNum, 0.95);
        g.strokeRoundedRect(cx, legendY - chipH / 2, chipW, chipH, 8);
        const t1 = this.add.text(cx + chipW / 2, legendY - (compact ? 9 : 11), bay.shortLabel, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: bay.glowHex
        }).setOrigin(0.5);
        const patShort = bay.type === "combustion" ? "CxHy+O\u2082\u2192CO\u2082+H\u2082O" : bay.pattern;
        const t2 = this.add.text(cx + chipW / 2, legendY + (compact ? 11 : 13), patShort, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "9px" : "10px",
          color: "#e2e8f0"
        }).setOrigin(0.5);
        legendItems.push(g, t1, t2);
      });
      const btnW = compact ? 220 : 256;
      const btnH = compact ? 48 : 56;
      const btnY = py + panelH - (compact ? 48 : 66);
      const btnGfx = this.add.graphics();
      const drawBtn = (hovered) => {
        btnGfx.clear();
        btnGfx.fillStyle(hovered ? 3462041 : 1096065, 1);
        btnGfx.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
        btnGfx.lineStyle(3, 11006928, 1);
        btnGfx.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      };
      drawBtn(false);
      const btnLabel = this.add.text(w / 2, btnY, "START SHIFT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "24px",
        color: "#052e16"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(w / 2, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
      btnZone.on("pointerover", () => drawBtn(true));
      btnZone.on("pointerout", () => drawBtn(false));
      btnZone.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.startGame();
      });
      const bestText = this.saveData.bestScore > 0 ? this.add.text(
        w / 2,
        btnY + (compact ? 34 : 42),
        `BEST SCORE: ${this.saveData.bestScore}  \u2022  SHIFTS CLEARED: ${this.saveData.shiftsCompleted}`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#94a3b8"
        }
      ).setOrigin(0.5) : null;
      this.titleContainer.add([
        scrim,
        panel,
        badgeText,
        titleText,
        subtitleText,
        ...legendItems,
        btnGfx,
        btnLabel,
        btnZone,
        ...bestText ? [bestText] : []
      ]);
      this.titleContainer.setVisible(this.screen === "title");
    }
    buildGameOverOverlay() {
      this.gameOverContainer = this.add.container(0, 0).setDepth(95);
      this.gameOverContainer.setScrollFactor(0, 0, true);
      this.gameOverContainer.setVisible(false);
    }
    rebuildGameOverOverlay(w, h) {
      this.gameOverContainer.removeAll(true);
      if (this.screen !== "gameover") return;
      const compact = h < 480 || w < 860;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 593174, 0.72).setInteractive();
      const panelW = Math.min(w - 32, compact ? 560 : 620);
      const panelH = Math.min(h - 28, compact ? 310 : 390);
      const px = w / 2 - panelW / 2;
      const py = h / 2 - panelH / 2;
      const accent = this.shiftWon ? 2278750 : 15680580;
      const panel = this.add.graphics();
      panel.fillStyle(988970, 0.96);
      panel.fillRoundedRect(px, py, panelW, panelH, 16);
      panel.lineStyle(3, accent, 0.95);
      panel.strokeRoundedRect(px, py, panelW, panelH, 16);
      const header = this.add.text(
        w / 2,
        py + (compact ? 36 : 48),
        this.shiftWon ? "SHIFT COMPLETE!" : "YARD SHUTDOWN",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "30px" : "40px",
          color: this.shiftWon ? "#4ade80" : "#f87171"
        }
      ).setOrigin(0.5);
      const accuracy = this.carsRouted > 0 ? Math.round(this.carsCorrect / this.carsRouted * 100) : 0;
      const statsLine = this.add.text(
        w / 2,
        py + (compact ? 84 : 110),
        `SCORE: ${this.score}   \u2022   BEST: ${this.saveData.bestScore}
ACCURACY: ${accuracy}%   \u2022   MAX COMBO: x${Math.max(1, this.maxCombo)}   \u2022   ROUTED: ${this.carsCorrect}/${TARGET_SHIFT_CARS}`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "13px" : "15px",
          color: "#f8fafc",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const breakdownY = py + (compact ? 168 : 206);
      const chipGap = 8;
      const chipW = (panelW - 44 - chipGap * 4) / 5;
      const chipH = compact ? 54 : 62;
      const breakdownObjs = [];
      BAY_CONFIGS.forEach((bay, idx) => {
        const st = this.typeStats[bay.type];
        const cx = px + 22 + idx * (chipW + chipGap);
        const g = this.add.graphics();
        g.fillStyle(1976635, 0.95);
        g.fillRoundedRect(cx, breakdownY - chipH / 2, chipW, chipH, 8);
        g.lineStyle(2, bay.colorNum, 0.85);
        g.strokeRoundedRect(cx, breakdownY - chipH / 2, chipW, chipH, 8);
        const lbl = this.add.text(cx + chipW / 2, breakdownY - 10, bay.shortLabel, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: bay.glowHex
        }).setOrigin(0.5);
        const val = this.add.text(cx + chipW / 2, breakdownY + 11, `${st.ok}/${st.total}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "14px",
          color: "#f8fafc"
        }).setOrigin(0.5);
        breakdownObjs.push(g, lbl, val);
      });
      const btnW = compact ? 210 : 244;
      const btnH = compact ? 46 : 54;
      const btnY = py + panelH - (compact ? 42 : 52);
      const btnGfx = this.add.graphics();
      const drawBtn = (hovered) => {
        btnGfx.clear();
        btnGfx.fillStyle(hovered ? 3718648 : 165063, 1);
        btnGfx.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
        btnGfx.lineStyle(3, 12248829, 1);
        btnGfx.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      };
      drawBtn(false);
      const btnLabel = this.add.text(w / 2, btnY, "PLAY AGAIN", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "19px" : "22px",
        color: "#f8fafc"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(w / 2, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
      btnZone.on("pointerover", () => drawBtn(true));
      btnZone.on("pointerout", () => drawBtn(false));
      btnZone.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.startGame();
      });
      this.gameOverContainer.add([
        scrim,
        panel,
        header,
        statsLine,
        ...breakdownObjs,
        btnGfx,
        btnLabel,
        btnZone
      ]);
      this.gameOverContainer.setVisible(true);
    }
    buildPauseOverlay() {
      this.pauseOverlay = this.add.container(0, 0).setDepth(92);
      this.pauseOverlay.setScrollFactor(0, 0, true);
      this.pauseOverlay.setVisible(false);
    }
    rebuildPauseOverlay(w, h) {
      this.pauseOverlay.removeAll(true);
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 593174, 0.65).setInteractive();
      const box = this.add.graphics();
      box.fillStyle(988970, 0.96);
      box.fillRoundedRect(w / 2 - 150, h / 2 - 80, 300, 160, 14);
      box.lineStyle(2, 3718648, 0.9);
      box.strokeRoundedRect(w / 2 - 150, h / 2 - 80, 300, 160, 14);
      const title = this.add.text(w / 2, h / 2 - 34, "SHIFT PAUSED", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "26px",
        color: "#f8fafc"
      }).setOrigin(0.5);
      const btnBg = this.add.graphics();
      btnBg.fillStyle(1096065, 1);
      btnBg.fillRoundedRect(w / 2 - 92, h / 2 + 6, 184, 44, 10);
      const btnText = this.add.text(w / 2, h / 2 + 28, "RESUME", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: "#052e16"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(w / 2, h / 2 + 28, 184, 44).setInteractive({ useHandCursor: true });
      btnZone.on("pointerdown", () => this.setPaused(false));
      this.pauseOverlay.add([scrim, box, title, btnBg, btnText, btnZone]);
      this.pauseOverlay.setVisible(this.paused && this.screen === "playing");
    }
    bindInput() {
      this.input.keyboard?.on("keydown", (ev) => {
        this.soundMgr.unlockAndStartBgm();
        if (this.screen === "title") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.startGame();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (ev.code === "Space" || ev.code === "Enter" || ev.code === "KeyR") {
            this.startGame();
          }
          return;
        }
        if (ev.code === "KeyP" || ev.code === "Escape") {
          this.setPaused(!this.paused);
          return;
        }
        if (this.paused) return;
        if (ev.code === "Digit1" || ev.code === "Numpad1") this.toggleJunction("J1");
        else if (ev.code === "Digit2" || ev.code === "Numpad2") this.toggleJunction("J2");
        else if (ev.code === "Digit3" || ev.code === "Numpad3") this.toggleJunction("J3");
        else if (ev.code === "Digit4" || ev.code === "Numpad4") this.toggleJunction("J4");
        else if (ev.code === "Space" || ev.code === "KeyS") this.activateShield();
        else if (ev.code === "KeyM") {
          const muted = this.soundMgr.toggleMute();
          this.saveData.muted = muted;
          persistSaveData(this.saveData);
          this.updateMuteButtonVisual();
        }
      });
    }
    startGame() {
      this.soundMgr.unlockAndStartBgm();
      this.soundMgr.playWhistle();
      this.clearCars();
      this.clearSmoke();
      this.clearPopups();
      this.screen = "playing";
      this.paused = false;
      this.shiftWon = false;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.combo = 0;
      this.maxCombo = 0;
      this.pressure = 0;
      this.shields = 1;
      this.shieldActive = false;
      this.carsSpawned = 0;
      this.carsRouted = 0;
      this.carsCorrect = 0;
      this.spawnTimer = 0.65;
      this.lastSpawnType = null;
      this.junctions = { J1: "up", J2: "up", J3: "up", J4: "up" };
      this.bayCooldowns = {
        synthesis: 0,
        decomposition: 0,
        single: 0,
        double: 0,
        combustion: 0
      };
      this.resetTypeStats();
      this.titleContainer.setVisible(false);
      this.gameOverContainer.setVisible(false);
      this.pauseOverlay.setVisible(false);
      this.hudContainer.setVisible(true);
      this.redrawAllTracks();
      this.redrawAllJunctions();
      this.updateHudDisplay();
      this.emitTowerSteam(8);
      this.showRadioMessage(
        this.isCoarsePointer ? "Tower online! Tap junctions to route each reaction car to its glowing bay." : "Tower online! Flip junctions [1\u20134] to route each chemical reaction to its bay."
      );
    }
    setPaused(val) {
      if (this.screen !== "playing") return;
      this.paused = val;
      this.pauseOverlay.setVisible(val);
      this.pauseBtnText.setText(val ? "\u25B6" : "II");
    }
    toggleJunction(id) {
      this.junctions[id] = this.junctions[id] === "up" ? "down" : "up";
      this.soundMgr.playSwitch();
      vibratePulse(12);
      const pos = getNodePos(id, this.yard);
      this.emitSteamBurst(pos.x, pos.y, 4, 14870768);
      const vis = this.junctionVisuals[id];
      if (vis) {
        this.tweens.killTweensOf(vis.container);
        vis.container.setScale(1.18);
        this.tweens.add({
          targets: vis.container,
          scale: 1,
          duration: 140,
          ease: "Back.Out"
        });
      }
      this.redrawAllJunctions();
      this.redrawAllTracks();
    }
    activateShield() {
      if (this.shieldActive || this.shields <= 0) return false;
      this.shields -= 1;
      this.shieldActive = true;
      this.soundMgr.playShieldArm();
      vibratePulse(20);
      this.updateHudDisplay();
      this.showRadioMessage(
        "Pressure Booster Shield armed! Next routing mistake will be absorbed with zero bay cooldown."
      );
      return true;
    }
    layoutScene(w, h) {
      this.isCompact = h < 480 || w < 860;
      this.yard = computeYardRect(w, h);
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const scaleX = w / 2048;
        const scaleY = h / 1024;
        const cover = Math.max(scaleX, scaleY);
        this.bgImage.setScale(cover);
      }
      this.bgVignette.clear();
      this.bgVignette.fillStyle(725280, 0.28);
      this.bgVignette.fillRect(0, 0, w, h);
      const towerPos = normToWorld(0.095, 0.8, this.yard);
      const towerScale = Math.min(0.56, this.yard.h * 0.3 / 256);
      this.towerSprite.setPosition(towerPos.x, towerPos.y).setScale(towerScale);
      const baySpriteScale = Math.min(0.45, this.yard.h * 0.19 / 256);
      const labelW = this.isCompact ? Math.min(132, w * 0.165) : Math.min(168, w * 0.135);
      const labelH = this.isCompact ? 38 : 48;
      this.bayVisuals.forEach((bv) => {
        const cfg = BAY_CONFIGS[bv.index];
        const bayPos = normToWorld(0.815, cfg.ny, this.yard);
        bv.sprite.setPosition(bayPos.x, bayPos.y).setScale(baySpriteScale);
        const labelX = Math.min(w - labelW - 10, bayPos.x + baySpriteScale * 112 + 4);
        bv.labelContainer.setPosition(labelX, bayPos.y);
        bv.labelBg.clear();
        bv.labelBg.fillStyle(725536, 0.92);
        bv.labelBg.fillRoundedRect(0, -labelH / 2, labelW, labelH, 7);
        bv.labelBg.fillStyle(cfg.colorNum, 1);
        bv.labelBg.fillRoundedRect(0, -labelH / 2, 5, labelH, 3);
        bv.labelBg.lineStyle(1.5, cfg.colorNum, 0.75);
        bv.labelBg.strokeRoundedRect(0, -labelH / 2, labelW, labelH, 7);
        bv.titleText.setFontSize(this.isCompact ? "11px" : "13px").setPosition(10, -labelH * 0.21);
        const patText = cfg.type === "combustion" && this.isCompact ? "CxHy+O\u2082\u2192CO\u2082+H\u2082O" : cfg.pattern;
        bv.patternText.setText(patText).setFontSize(this.isCompact ? "9px" : "11px").setPosition(10, labelH * 0.22);
        bv.cooldownText.setPosition(labelW / 2, 0);
      });
      for (const id of JUNCTION_IDS) {
        const pos = getNodePos(id, this.yard);
        const vis = this.junctionVisuals[id];
        vis.container.setPosition(pos.x, pos.y);
        vis.keyBadge.setVisible(!this.isCoarsePointer);
      }
      this.layoutHud(w);
      const radioW = this.isCompact ? Math.min(390, w * 0.48) : Math.min(440, w * 0.37);
      const radioH = this.isCompact ? 56 : 66;
      const radioX = Math.max(16, towerPos.x + towerScale * 90 + 8);
      const radioY = h - radioH - (this.isCompact ? 8 : 14);
      this.radioContainer.setPosition(radioX, radioY);
      this.radioBg.clear();
      this.radioBg.fillStyle(725536, 0.92);
      this.radioBg.fillRoundedRect(0, 0, radioW, radioH, 10);
      this.radioBg.lineStyle(2, 2278750, 0.85);
      this.radioBg.strokeRoundedRect(0, 0, radioW, radioH, 10);
      const pScale = (radioH - 12) / 256;
      this.radioPortrait.setPosition(radioH / 2 + 2, radioH / 2).setScale(pScale);
      this.radioSpeakerText.setFontSize(this.isCompact ? "10px" : "11px").setPosition(radioH + 8, 7);
      this.radioMsgText.setFontSize(this.isCompact ? "11px" : "13px").setWordWrapWidth(radioW - radioH - 16).setPosition(radioH + 8, this.isCompact ? 22 : 25);
      this.rebuildTitleOverlay(w, h);
      this.rebuildGameOverOverlay(w, h);
      this.rebuildPauseOverlay(w, h);
      this.redrawAllTracks();
      this.redrawAllJunctions();
      this.updateBayGlows();
      this.syncAllCarPositions();
      this.updateHudDisplay();
    }
    layoutHud(w) {
      const barH = this.isCompact ? 48 : 62;
      this.hudBarGfx.clear();
      this.hudBarGfx.fillStyle(725536, 0.9);
      this.hudBarGfx.fillRect(0, 0, w, barH);
      this.hudBarGfx.lineStyle(2, 3359061, 0.9);
      this.hudBarGfx.lineBetween(0, barH, w, barH);
      const leftSafe = this.isCompact ? 56 : 20;
      this.shiftText.setFontSize(this.isCompact ? "13px" : "15px").setPosition(leftSafe, barH * 0.34);
      const centerX = w * 0.45;
      this.scoreText.setFontSize(this.isCompact ? "15px" : "18px").setPosition(centerX - (this.isCompact ? 68 : 96), barH * 0.34);
      this.comboText.setFontSize(this.isCompact ? "12px" : "14px").setPosition(centerX - (this.isCompact ? 68 : 96), barH * 0.72);
      this.pressureLabel.setPosition(centerX + (this.isCompact ? 54 : 84), barH * 0.32);
      const rightMargin = 14;
      const btnSize = this.isCompact ? 38 : 42;
      const pauseX = w - rightMargin - btnSize / 2;
      const muteX = pauseX - btnSize - 8;
      const shieldW = this.isCompact ? 108 : 134;
      const shieldX = muteX - btnSize / 2 - 10 - shieldW / 2;
      this.pauseBtnContainer.setPosition(pauseX, barH / 2);
      this.pauseBtnBg.clear();
      this.pauseBtnBg.fillStyle(1976635, 1);
      this.pauseBtnBg.fillRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);
      this.pauseBtnBg.lineStyle(1.5, 4674921, 1);
      this.pauseBtnBg.strokeRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);
      this.muteBtnContainer.setPosition(muteX, barH / 2);
      this.updateMuteButtonVisual();
      this.shieldBtnContainer.setPosition(shieldX, barH / 2);
      this.shieldHitZone.setSize(shieldW, 44);
    }
    updateMuteButtonVisual() {
      if (!this.muteBtnBg || !this.muteBtnText) return;
      const btnSize = this.isCompact ? 38 : 42;
      const muted = this.soundMgr?.isMuted() ?? false;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(muted ? 4524554 : 1976635, 1);
      this.muteBtnBg.fillRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);
      this.muteBtnBg.lineStyle(1.5, muted ? 15680580 : 4674921, 1);
      this.muteBtnBg.strokeRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);
      this.muteBtnText.setText(muted ? "OFF" : "SFX").setColor(muted ? "#fca5a5" : "#e2e8f0");
    }
    updateHudDisplay() {
      const w = this.scale.width;
      const barH = this.isCompact ? 48 : 62;
      const leftSafe = this.isCompact ? 56 : 20;
      this.shiftText.setText(
        `SHIFT ${String(this.carsRouted).padStart(2, "0")}/${TARGET_SHIFT_CARS}`
      );
      this.livesGfx.clear();
      const pipY = barH * 0.72;
      const pipW = this.isCompact ? 14 : 18;
      const pipH = this.isCompact ? 7 : 9;
      for (let i = 0; i < MAX_LIVES; i++) {
        const active = i < this.lives;
        this.livesGfx.fillStyle(active ? 2278750 : 3359061, 1);
        this.livesGfx.fillRoundedRect(leftSafe + i * (pipW + 5), pipY - pipH / 2, pipW, pipH, 3);
        if (active) {
          this.livesGfx.lineStyle(1, 8843180, 0.9);
          this.livesGfx.strokeRoundedRect(leftSafe + i * (pipW + 5), pipY - pipH / 2, pipW, pipH, 3);
        }
      }
      const mult = Math.min(5, 1 + Math.floor(this.combo / 2));
      this.scoreText.setText(`SCORE ${this.score}`);
      this.comboText.setText(this.combo >= 2 ? `COMBO ${this.combo} (x${mult})` : `COMBO x1`).setColor(this.combo >= 6 ? "#facc15" : this.combo >= 3 ? "#4ade80" : "#38bdf8");
      const centerX = w * 0.45;
      const gaugeX = centerX + (this.isCompact ? 8 : 24);
      const gaugeW = this.isCompact ? 96 : 124;
      const gaugeH = this.isCompact ? 11 : 14;
      const gaugeY = barH * 0.68 - gaugeH / 2;
      this.pressureGfx.clear();
      this.pressureGfx.fillStyle(1976635, 1);
      this.pressureGfx.fillRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 6);
      const fillPct = import_phaser2.default.Math.Clamp(this.pressure / 100, 0, 1);
      const fillColor = this.pressure >= 85 ? 16347926 : this.pressure >= 50 ? 16436245 : 3718648;
      if (fillPct > 0.01) {
        this.pressureGfx.fillStyle(fillColor, 1);
        this.pressureGfx.fillRoundedRect(
          gaugeX + 2,
          gaugeY + 2,
          Math.max(4, (gaugeW - 4) * fillPct),
          gaugeH - 4,
          4
        );
      }
      this.pressureGfx.lineStyle(1.5, this.pressure >= 85 ? 16628340 : 4674921, 1);
      this.pressureGfx.strokeRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 6);
      this.pressureLabel.setText(this.pressure >= 85 ? "OVERDRIVE!" : `PRESSURE ${Math.round(this.pressure)}%`).setColor(this.pressure >= 85 ? "#fdba74" : "#cbd5e1");
      const shieldW = this.isCompact ? 108 : 134;
      const shieldH = this.isCompact ? 38 : 42;
      this.shieldBtnBg.clear();
      if (this.shieldActive) {
        this.shieldBtnBg.fillStyle(959977, 1);
        this.shieldBtnBg.fillRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
        this.shieldBtnBg.lineStyle(2.5, 16707722, 1);
        this.shieldBtnBg.strokeRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
        this.shieldBtnText.setText("SHIELD ARMED").setColor("#082f49");
      } else if (this.shields > 0) {
        this.shieldBtnBg.fillStyle(1920728, 1);
        this.shieldBtnBg.fillRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
        this.shieldBtnBg.lineStyle(2, 8246268, 1);
        this.shieldBtnBg.strokeRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
        this.shieldBtnText.setText(this.isCompact ? `SHIELD (${this.shields})` : `SHIELD (${this.shields}) [SPC]`).setFontSize(this.isCompact ? "12px" : "12px").setColor("#e0f2fe");
      } else {
        this.shieldBtnBg.fillStyle(1976635, 0.9);
        this.shieldBtnBg.fillRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
        this.shieldBtnBg.lineStyle(1.5, 4674921, 0.8);
        this.shieldBtnBg.strokeRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
        this.shieldBtnText.setText("SHIELD (0)").setColor("#64748b");
      }
    }
    redrawAllTracks() {
      this.trackBaseGfx.clear();
      this.trackActiveGfx.clear();
      const active = traceActiveRoute(this.junctions);
      const activeSet = new Set(active.segments);
      for (const seg of TRACK_SEGMENTS) {
        const steps = 22;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          pts.push(sampleSegment(seg.id, i / steps, this.yard));
        }
        this.trackBaseGfx.lineStyle(18, 1976635, 0.52);
        this.strokePath(this.trackBaseGfx, pts);
        this.trackBaseGfx.lineStyle(3, 6045747, 0.9);
        for (let i = 1; i < pts.length; i += 2) {
          const p = pts[i];
          const mag = Math.hypot(p.dx, p.dy) || 1;
          const nx = -p.dy / mag;
          const ny = p.dx / mag;
          this.trackBaseGfx.lineBetween(p.x - nx * 8, p.y - ny * 8, p.x + nx * 8, p.y + ny * 8);
        }
        const railOffset = 4.5;
        const leftPts = pts.map((p) => {
          const m = Math.hypot(p.dx, p.dy) || 1;
          return { x: p.x - p.dy / m * railOffset, y: p.y + p.dx / m * railOffset };
        });
        const rightPts = pts.map((p) => {
          const m = Math.hypot(p.dx, p.dy) || 1;
          return { x: p.x + p.dy / m * railOffset, y: p.y - p.dx / m * railOffset };
        });
        const isActive = activeSet.has(seg.id);
        this.trackBaseGfx.lineStyle(2.6, isActive ? 9741240 : 6583435, 0.95);
        this.strokePath(this.trackBaseGfx, leftPts);
        this.strokePath(this.trackBaseGfx, rightPts);
        if (isActive) {
          this.trackActiveGfx.lineStyle(7, active.colorNum, 0.25);
          this.strokePath(this.trackActiveGfx, pts);
          this.trackActiveGfx.lineStyle(2.5, active.colorNum, 0.92);
          this.strokePath(this.trackActiveGfx, pts);
          const pulseOffset = this.simTime * 0.75 % 1;
          for (let k = 0; k < 2; k++) {
            const t = (pulseOffset + k * 0.5) % 1;
            const pt = sampleSegment(seg.id, t, this.yard);
            const ang = Math.atan2(pt.dy, pt.dx);
            const size = 6;
            this.trackActiveGfx.lineStyle(2.5, 16777215, 0.85);
            this.trackActiveGfx.beginPath();
            this.trackActiveGfx.moveTo(
              pt.x - Math.cos(ang - 0.65) * size,
              pt.y - Math.sin(ang - 0.65) * size
            );
            this.trackActiveGfx.lineTo(pt.x, pt.y);
            this.trackActiveGfx.lineTo(
              pt.x - Math.cos(ang + 0.65) * size,
              pt.y - Math.sin(ang + 0.65) * size
            );
            this.trackActiveGfx.strokePath();
          }
        }
      }
    }
    strokePath(gfx, pts) {
      if (pts.length < 2) return;
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        gfx.lineTo(pts[i].x, pts[i].y);
      }
      gfx.strokePath();
    }
    redrawAllJunctions() {
      const active = traceActiveRoute(this.junctions);
      const radius = this.isCompact ? 18 : 21;
      for (const id of JUNCTION_IDS) {
        const vis = this.junctionVisuals[id];
        const dir = this.junctions[id];
        const nextSegId = id === "J1" ? dir === "up" ? "J1_J2" : "J1_J3" : id === "J2" ? dir === "up" ? "J2_BAY0" : "J2_BAY1" : id === "J3" ? dir === "up" ? "J3_BAY2" : "J3_J4" : dir === "up" ? "J4_BAY3" : "J4_BAY4";
        const segSample = sampleSegment(nextSegId, 0.14, this.yard);
        const nodePos = getNodePos(id, this.yard);
        const ang = Math.atan2(segSample.y - nodePos.y, segSample.x - nodePos.x);
        const isOnActivePath = active.segments.includes(nextSegId);
        const ringColor = isOnActivePath ? active.colorNum : 16096779;
        vis.padGfx.clear();
        vis.padGfx.fillStyle(988970, 0.95);
        vis.padGfx.fillCircle(0, 0, radius);
        vis.padGfx.lineStyle(3, ringColor, 1);
        vis.padGfx.strokeCircle(0, 0, radius);
        vis.padGfx.lineStyle(2, ringColor, 0.32);
        vis.padGfx.strokeCircle(0, 0, radius + 4);
        vis.arrowGfx.clear();
        const tipX = Math.cos(ang) * (radius - 5);
        const tipY = Math.sin(ang) * (radius - 5);
        const tailX = -Math.cos(ang) * (radius - 8);
        const tailY = -Math.sin(ang) * (radius - 8);
        vis.arrowGfx.lineStyle(3.5, 16777215, 1);
        vis.arrowGfx.lineBetween(tailX, tailY, tipX, tipY);
        const headLen = 7;
        vis.arrowGfx.lineBetween(
          tipX,
          tipY,
          tipX - Math.cos(ang - 0.6) * headLen,
          tipY - Math.sin(ang - 0.6) * headLen
        );
        vis.arrowGfx.lineBetween(
          tipX,
          tipY,
          tipX - Math.cos(ang + 0.6) * headLen,
          tipY - Math.sin(ang + 0.6) * headLen
        );
        vis.keyBadge.setPosition(0, radius + 11);
      }
    }
    updateBayGlows() {
      const active = traceActiveRoute(this.junctions);
      const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 4.5);
      this.shieldAuraGfx.clear();
      if (this.shieldActive) {
        const shieldPulse = 0.55 + 0.45 * Math.sin(this.simTime * 7);
        this.bayVisuals.forEach((bv) => {
          this.shieldAuraGfx.lineStyle(3, 3718648, 0.55 + shieldPulse * 0.35);
          this.shieldAuraGfx.strokeCircle(bv.sprite.x, bv.sprite.y, this.isCompact ? 34 : 46);
        });
      }
      this.bayVisuals.forEach((bv) => {
        const cfg = BAY_CONFIGS[bv.index];
        const cd = this.bayCooldowns[bv.type];
        bv.glowGfx.clear();
        if (cd > 0) {
          const blink = Math.sin(this.simTime * 14) > 0;
          bv.sprite.setTint(8330525).setTintMode(import_phaser2.default.TintModes.MULTIPLY);
          bv.glowGfx.fillStyle(15680580, blink ? 0.36 : 0.16);
          bv.glowGfx.fillEllipse(
            bv.sprite.x,
            bv.sprite.y + 8,
            this.isCompact ? 68 : 96,
            this.isCompact ? 34 : 48
          );
          bv.glowGfx.lineStyle(2.5, 16281969, blink ? 0.95 : 0.45);
          bv.glowGfx.strokeEllipse(
            bv.sprite.x,
            bv.sprite.y + 8,
            this.isCompact ? 68 : 96,
            this.isCompact ? 34 : 48
          );
          bv.cooldownText.setText(`OFFLINE ${cd.toFixed(1)}s`).setVisible(true);
        } else {
          if (bv.flashTimer > 0) {
            bv.sprite.setTint(cfg.colorNum).setTintMode(import_phaser2.default.TintModes.FILL);
          } else {
            bv.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
          }
          bv.cooldownText.setVisible(false);
          const isTargeted = active.bayIndex === bv.index;
          const alpha = isTargeted ? 0.35 + pulse * 0.25 : 0.14;
          bv.glowGfx.fillStyle(cfg.colorNum, alpha);
          bv.glowGfx.fillEllipse(
            bv.sprite.x,
            bv.sprite.y + 8,
            this.isCompact ? 66 : 94,
            this.isCompact ? 32 : 44
          );
          if (isTargeted) {
            bv.glowGfx.lineStyle(2.5, cfg.colorNum, 0.85);
            bv.glowGfx.strokeEllipse(
              bv.sprite.x,
              bv.sprite.y + 8,
              this.isCompact ? 68 : 96,
              this.isCompact ? 34 : 46
            );
          }
        }
      });
    }
    spawnRailcar() {
      const cooldownSet = new Set(
        Object.keys(this.bayCooldowns).filter(
          (k) => this.bayCooldowns[k] > 2.5
        )
      );
      const reaction = pickReaction(this.carsSpawned, this.lastSpawnType, cooldownSet);
      this.lastSpawnType = reaction.type;
      this.carsSpawned += 1;
      const isHazard = this.carsSpawned >= 5 && (this.carsSpawned % 5 === 0 || this.carsSpawned > 14 && Math.random() < 0.28);
      const carScale = Math.min(0.32, this.yard.h * 0.13 / 256);
      const sprite = this.add.image(0, 0, isHazard ? "railcar_hazard" : "railcar_base").setOrigin(0.5, 0.62).setScale(carScale).setDepth(18);
      const tagContainer = this.add.container(0, 0).setDepth(32);
      const tagBg = this.add.graphics();
      const tagText = this.add.text(0, 0, reaction.equation, {
        fontFamily: "SpaceMono, monospace",
        fontSize: this.isCompact ? "12px" : "14px",
        color: isHazard ? "#ecfccb" : "#ffffff"
      }).setOrigin(0.5);
      const padX = 12;
      const dotStripW = reaction.cargoPattern.length * 10 + 6;
      const boxW = Math.max(110, tagText.width + padX * 2 + dotStripW);
      const boxH = this.isCompact ? 24 : 28;
      tagText.setPosition(dotStripW / 2 - 2, 0);
      tagBg.fillStyle(isHazard ? 1715717 : 725536, 0.94);
      tagBg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 7);
      tagBg.fillTriangle(-5, boxH / 2 - 1, 5, boxH / 2 - 1, 0, boxH / 2 + 6);
      tagBg.lineStyle(2, isHazard ? 10741301 : 3718648, 0.95);
      tagBg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 7);
      reaction.cargoPattern.forEach((hex, i) => {
        const colNum = parseInt(hex.replace("#", ""), 16);
        tagBg.fillStyle(colNum, 1);
        tagBg.fillCircle(-boxW / 2 + 11 + i * 10, 0, 3.6);
        tagBg.lineStyle(1, 988970, 0.8);
        tagBg.strokeCircle(-boxW / 2 + 11 + i * 10, 0, 3.6);
      });
      const hazardBar = isHazard ? this.add.graphics() : void 0;
      tagContainer.add(hazardBar ? [tagBg, tagText, hazardBar] : [tagBg, tagText]);
      const car = {
        id: this.nextCarId++,
        reaction,
        isHazard,
        segment: "ENTRY_J1",
        t: 0,
        speedMult: isHazard ? 1.06 : 1,
        age: 0,
        smokeTimer: 0,
        leakingSmoke: false,
        sprite,
        tagContainer,
        tagBg,
        tagText,
        hazardBar
      };
      this.cars.push(car);
      this.syncCarPosition(car);
      if (isHazard) {
        this.soundMgr.playSteam();
        this.showRadioMessage(
          "Unstable hazardous cargo on the trunk! Route it quickly before it leaks smoke across the yard!"
        );
      }
    }
    syncAllCarPositions() {
      for (const car of this.cars) {
        this.syncCarPosition(car);
      }
    }
    syncCarPosition(car) {
      const sample = sampleSegment(car.segment, car.t, this.yard);
      car.sprite.setPosition(sample.x, sample.y);
      car.sprite.setFlipX(sample.dy > 10);
      const tagOffsetY = this.isCompact ? -30 : -38;
      const halfTagW = Math.max(60, car.tagText.width * 0.5 + 28);
      const clampedTagX = import_phaser2.default.Math.Clamp(
        sample.x,
        halfTagW + 6,
        this.scale.width - halfTagW - 6
      );
      car.tagContainer.setPosition(clampedTagX, sample.y + tagOffsetY);
      if (car.isHazard && car.hazardBar) {
        car.hazardBar.clear();
        const pct = import_phaser2.default.Math.Clamp(1 - car.age / HAZARD_LEAK_DELAY, 0, 1);
        const barW = 54;
        car.hazardBar.fillStyle(988970, 0.9);
        car.hazardBar.fillRect(-barW / 2, 13, barW, 4);
        car.hazardBar.fillStyle(pct > 0.35 ? 10741301 : 15680580, 1);
        car.hazardBar.fillRect(-barW / 2, 13, barW * pct, 4);
      }
    }
    destroyCar(car) {
      car.sprite.destroy();
      car.tagContainer.destroy();
    }
    clearCars() {
      for (const c of this.cars) this.destroyCar(c);
      this.cars = [];
    }
    handleCarArrival(car, bayIndex) {
      const bayCfg = BAY_CONFIGS[bayIndex];
      const bayVis = this.bayVisuals[bayIndex];
      const bayPos = { x: bayVis.sprite.x, y: bayVis.sprite.y };
      const isOffline = this.bayCooldowns[bayCfg.type] > 0;
      const isCorrect = !isOffline && car.reaction.type === bayCfg.type;
      this.carsRouted += 1;
      this.typeStats[car.reaction.type].total += 1;
      if (isCorrect) {
        this.carsCorrect += 1;
        this.typeStats[car.reaction.type].ok += 1;
        this.combo += 1;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        const mult = Math.min(5, 1 + Math.floor(this.combo / 2));
        const hazardBonus = car.isHazard ? 250 : 0;
        const pts = 100 * mult + hazardBonus;
        this.score += pts;
        this.pressure = Math.min(100, this.pressure + 22);
        bayVis.flashTimer = 0.28;
        this.soundMgr.playCorrect(this.combo);
        this.emitSteamBurst(bayPos.x, bayPos.y - 16, 10, bayCfg.colorNum);
        this.spawnPopup(
          bayPos.x - 10,
          bayPos.y - 36,
          `+${pts} ${bayCfg.shortLabel}!`,
          bayCfg.glowHex
        );
        if (car.isHazard) {
          this.clearSmoke();
          this.showRadioMessage("Hazard cargo stabilized! Visibility restored across the yard.");
        }
        if (this.combo > 0 && this.combo % 4 === 0) {
          if (this.shields < 3) {
            this.shields += 1;
            this.showRadioMessage(
              "Combo peaking! Pressure Booster Shield charged \u2014 hit SHIELD to prevent cooldowns."
            );
          } else {
            this.showRadioMessage("Pressure gauge peaking! Keep those junctions snapping!");
          }
          this.soundMgr.playWhistle();
          this.emitTowerSteam(12);
          this.pulseWhistleRing();
        }
      } else {
        if (this.shieldActive) {
          this.shieldActive = false;
          this.soundMgr.playShieldBlock();
          this.emitSteamBurst(bayPos.x, bayPos.y - 10, 12, 3718648);
          this.spawnPopup(bayPos.x - 16, bayPos.y - 36, "SHIELD ABSORBED!", "#7dd3fc");
          this.showRadioMessage(
            `Pressure Shield absorbed the misroute! (${BAY_BY_TYPE[car.reaction.type].label} needed)`
          );
        } else {
          this.lives = Math.max(0, this.lives - 1);
          this.combo = 0;
          this.pressure = Math.max(0, this.pressure - 35);
          this.bayCooldowns[bayCfg.type] = BAY_COOLDOWN_SEC;
          this.soundMgr.playAlarm();
          vibratePulse(40);
          this.cameras.main.shake(180, 8e-3);
          this.emitSteamBurst(bayPos.x, bayPos.y - 10, 14, 15680580);
          const reason = isOffline ? "BAY OFFLINE!" : `WRONG! NEEDS ${BAY_BY_TYPE[car.reaction.type].shortLabel}`;
          this.spawnPopup(bayPos.x - 20, bayPos.y - 38, reason, "#fca5a5");
          this.showRadioMessage(
            isOffline ? `${bayCfg.label} bay is on cooldown! Route around offline bays.` : `Wrong bay! ${car.reaction.equation} is ${BAY_BY_TYPE[car.reaction.type].label}. Bay cooling down!`
          );
        }
      }
      this.destroyCar(car);
      this.updateHudDisplay();
      this.checkEndConditions();
    }
    checkCarCollisions() {
      const minDist = this.isCompact ? 34 : 46;
      const toRemove = /* @__PURE__ */ new Set();
      for (let i = 0; i < this.cars.length; i++) {
        for (let j = i + 1; j < this.cars.length; j++) {
          const a = this.cars[i];
          const b = this.cars[j];
          if (toRemove.has(a.id) || toRemove.has(b.id)) continue;
          if (a.segment !== b.segment) continue;
          const dist = Math.hypot(a.sprite.x - b.sprite.x, a.sprite.y - b.sprite.y);
          if (dist < minDist) {
            toRemove.add(a.id);
            toRemove.add(b.id);
            const mx = (a.sprite.x + b.sprite.x) / 2;
            const my = (a.sprite.y + b.sprite.y) / 2;
            this.emitSteamBurst(mx, my, 16, 16347926);
            this.soundMgr.playAlarm();
            this.cameras.main.shake(220, 0.01);
            this.spawnPopup(mx, my - 26, "RAILCAR COLLISION!", "#fca5a5");
            if (this.shieldActive) {
              this.shieldActive = false;
              this.showRadioMessage("Pressure Shield absorbed the track collision!");
            } else {
              this.lives = Math.max(0, this.lives - 1);
              this.combo = 0;
              this.pressure = Math.max(0, this.pressure - 40);
            }
            this.carsRouted += 2;
          }
        }
      }
      if (toRemove.size > 0) {
        this.cars = this.cars.filter((c) => {
          if (toRemove.has(c.id)) {
            this.destroyCar(c);
            return false;
          }
          return true;
        });
        this.updateHudDisplay();
        this.checkEndConditions();
      }
    }
    checkEndConditions() {
      if (this.screen !== "playing") return;
      if (this.lives <= 0) {
        this.finishShift(false);
      } else if (this.carsRouted >= TARGET_SHIFT_CARS && this.cars.length === 0) {
        this.finishShift(true);
      }
    }
    finishShift(won) {
      this.screen = "gameover";
      this.shiftWon = won;
      this.paused = false;
      this.clearCars();
      this.clearSmoke();
      if (won) {
        this.soundMgr.playWhistle();
        this.saveData.shiftsCompleted += 1;
      } else {
        this.soundMgr.playAlarm();
      }
      if (this.score > this.saveData.bestScore) {
        this.saveData.bestScore = this.score;
      }
      if (this.maxCombo > this.saveData.bestCombo) {
        this.saveData.bestCombo = this.maxCombo;
      }
      persistSaveData(this.saveData);
      this.radioContainer.setVisible(false);
      this.rebuildGameOverOverlay(this.scale.width, this.scale.height);
    }
    showRadioMessage(msg) {
      this.radioMsgText.setText(msg);
      this.radioContainer.setVisible(true);
      this.radioContainer.setAlpha(1);
      this.radioHideTimer = 5.5;
      this.soundMgr.playRadio();
    }
    emitSteamBurst(x, y, count, tint = 16777215) {
      for (let i = 0; i < count; i++) {
        const puff = this.add.image(x + import_phaser2.default.Math.Between(-8, 8), y + import_phaser2.default.Math.Between(-6, 6), "soft_puff").setTint(tint).setDepth(35).setScale(import_phaser2.default.Math.FloatBetween(0.22, 0.45)).setAlpha(0.85);
        this.tweens.add({
          targets: puff,
          x: puff.x + import_phaser2.default.Math.Between(-34, 34),
          y: puff.y - import_phaser2.default.Math.Between(24, 58),
          scale: puff.scale * 2.1,
          alpha: 0,
          duration: import_phaser2.default.Math.Between(420, 760),
          ease: "Cubic.Out",
          onComplete: () => puff.destroy()
        });
      }
    }
    emitTowerSteam(count) {
      const x = this.towerSprite.x;
      const y = this.towerSprite.y - this.towerSprite.displayHeight * 0.82;
      this.emitSteamBurst(x, y, count, 16710083);
    }
    pulseWhistleRing() {
      const x = this.towerSprite.x;
      const y = this.towerSprite.y - this.towerSprite.displayHeight * 0.78;
      const state = { r: 10, a: 0.9 };
      this.tweens.add({
        targets: state,
        r: 72,
        a: 0,
        duration: 520,
        ease: "Cubic.Out",
        onUpdate: () => {
          this.towerWhistleRing.clear();
          this.towerWhistleRing.lineStyle(3, 16707722, state.a);
          this.towerWhistleRing.strokeCircle(x, y, state.r);
        },
        onComplete: () => this.towerWhistleRing.clear()
      });
    }
    spawnSmokeCloud(x, y) {
      if (this.smokeClouds.length >= 16) return;
      const sprite = this.add.image(x + import_phaser2.default.Math.Between(-18, 18), y + import_phaser2.default.Math.Between(-18, 18), "soft_puff").setTint(6660877).setDepth(42).setScale(this.isCompact ? 1.5 : 2.3).setAlpha(0);
      this.smokeClouds.push({
        sprite,
        vx: import_phaser2.default.Math.FloatBetween(-16, 22),
        vy: import_phaser2.default.Math.FloatBetween(-14, 10),
        life: 0,
        maxLife: import_phaser2.default.Math.FloatBetween(4.2, 6.2),
        baseAlpha: import_phaser2.default.Math.FloatBetween(0.42, 0.58),
        baseScale: this.isCompact ? 1.8 : 2.7
      });
    }
    clearSmoke() {
      for (const sc of this.smokeClouds) sc.sprite.destroy();
      this.smokeClouds = [];
    }
    spawnPopup(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: this.isCompact ? "14px" : "17px",
        color,
        stroke: "#090d16",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(52);
      this.popups.push({ text: t, vy: -36, life: 0, maxLife: 1.05 });
    }
    clearPopups() {
      for (const p of this.popups) p.text.destroy();
      this.popups = [];
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
      const justPressed = (idx) => pressed[idx] && !this.lastGamepadButtons[idx];
      if (this.screen === "title" || this.screen === "gameover") {
        if (justPressed(0) || justPressed(9)) {
          this.startGame();
        }
      } else if (this.screen === "playing" && !this.paused) {
        if (justPressed(0)) this.toggleJunction("J1");
        if (justPressed(1)) this.toggleJunction("J2");
        if (justPressed(2)) this.toggleJunction("J3");
        if (justPressed(3)) this.toggleJunction("J4");
        if (justPressed(4) || justPressed(5)) this.activateShield();
        if (justPressed(9)) this.setPaused(true);
      } else if (this.screen === "playing" && this.paused) {
        if (justPressed(9) || justPressed(0)) this.setPaused(false);
      }
      this.lastGamepadButtons = pressed;
    }
    stepSimulation(dt) {
      this.simTime += dt;
      this.ambientSteamTimer -= dt;
      if (this.ambientSteamTimer <= 0) {
        this.ambientSteamTimer = 2.4;
        this.emitTowerSteam(2);
      }
      this.redrawAllTracks();
      this.updateBayGlows();
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.life += dt;
        p.text.y += p.vy * dt;
        p.text.setAlpha(Math.max(0, 1 - p.life / p.maxLife));
        if (p.life >= p.maxLife) {
          p.text.destroy();
          this.popups.splice(i, 1);
        }
      }
      if (this.screen !== "playing" || this.paused) return;
      if (this.pressure > 0) {
        this.pressure = Math.max(0, this.pressure - dt * 2.2);
      }
      let hudDirty = false;
      for (const bv of this.bayVisuals) {
        if (bv.flashTimer > 0) bv.flashTimer = Math.max(0, bv.flashTimer - dt);
        if (this.bayCooldowns[bv.type] > 0) {
          this.bayCooldowns[bv.type] = Math.max(0, this.bayCooldowns[bv.type] - dt);
        }
      }
      if (this.radioHideTimer > 0) {
        this.radioHideTimer -= dt;
        if (this.radioHideTimer <= 0.6) {
          this.radioContainer.setAlpha(Math.max(0, this.radioHideTimer / 0.6));
        }
        if (this.radioHideTimer <= 0) {
          this.radioContainer.setVisible(false);
        }
      }
      if (this.carsSpawned < TARGET_SHIFT_CARS) {
        this.spawnTimer -= dt;
        const entryClear = this.cars.every(
          (c) => c.segment !== "ENTRY_J1" || c.t > 0.42
        );
        if (this.spawnTimer <= 0 && entryClear) {
          this.spawnRailcar();
          const comboFactor = Math.min(0.85, this.combo * 0.08);
          const waveFactor = Math.min(1.1, this.carsSpawned * 0.045);
          this.spawnTimer = Math.max(2.6, 5.1 - comboFactor - waveFactor);
          hudDirty = true;
        }
      }
      const basePxPerSec = this.yard.w * 0.082 * (1 + Math.min(0.65, this.combo * 0.075) + Math.min(0.25, this.carsRouted * 0.01));
      const arrived = [];
      for (const car of this.cars) {
        car.age += dt;
        const segLen = getSegmentLength(car.segment, this.yard);
        const speedPx = basePxPerSec * car.speedMult;
        car.t += speedPx * dt / segLen;
        if (car.isHazard && car.age >= HAZARD_LEAK_DELAY) {
          car.leakingSmoke = true;
          car.smokeTimer -= dt;
          if (car.smokeTimer <= 0) {
            car.smokeTimer = 0.55;
            this.spawnSmokeCloud(car.sprite.x, car.sprite.y);
          }
        }
        if (car.t >= 1) {
          const overflow = (car.t - 1) * segLen;
          const nextSeg = getNextSegment(car.segment, this.junctions);
          if (nextSeg) {
            car.segment = nextSeg;
            const nextLen = getSegmentLength(nextSeg, this.yard);
            car.t = Math.min(0.99, overflow / nextLen);
            this.syncCarPosition(car);
          } else {
            const targetBay = SEGMENT_MAP[car.segment].targetBayIndex ?? 0;
            arrived.push({ car, bayIndex: targetBay });
          }
        } else {
          this.syncCarPosition(car);
        }
      }
      if (arrived.length > 0) {
        const arrivedIds = new Set(arrived.map((a) => a.car.id));
        this.cars = this.cars.filter((c) => !arrivedIds.has(c.id));
        for (const item of arrived) {
          this.handleCarArrival(item.car, item.bayIndex);
        }
      }
      this.checkCarCollisions();
      for (let i = this.smokeClouds.length - 1; i >= 0; i--) {
        const sc = this.smokeClouds[i];
        sc.life += dt;
        sc.sprite.x += sc.vx * dt;
        sc.sprite.y += sc.vy * dt;
        const t = sc.life / sc.maxLife;
        const fadeIn = Math.min(1, t * 4);
        const fadeOut = Math.max(0, 1 - Math.max(0, t - 0.65) / 0.35);
        sc.sprite.setAlpha(sc.baseAlpha * fadeIn * fadeOut);
        sc.sprite.setScale(sc.baseScale * (0.75 + t * 0.55));
        if (sc.life >= sc.maxLife) {
          sc.sprite.destroy();
          this.smokeClouds.splice(i, 1);
        }
      }
      if (hudDirty || Math.floor(this.simTime * 10) !== Math.floor((this.simTime - dt) * 10)) {
        this.updateHudDisplay();
      }
    }
    update(_time, delta) {
      this.pollHardwareGamepad();
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.saveData.bestScore,
        lives: this.lives,
        maxLives: MAX_LIVES,
        combo: this.combo,
        maxCombo: this.maxCombo,
        pressure: Math.round(this.pressure),
        shields: this.shields,
        shieldActive: this.shieldActive,
        carsRouted: this.carsRouted,
        carsCorrect: this.carsCorrect,
        targetCars: TARGET_SHIFT_CARS,
        activeCarCount: this.cars.length,
        smokeLevel: this.smokeClouds.length,
        paused: this.paused,
        shiftWon: this.shiftWon,
        junctions: { ...this.junctions },
        bayCooldowns: { ...this.bayCooldowns },
        player: {
          x: Math.round(this.towerSprite?.x ?? 0),
          y: Math.round(this.towerSprite?.y ?? 0)
        }
      };
    }
    exposeGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.setPaused(true);
        },
        resume() {
          self.setPaused(false);
        },
        startGame() {
          self.startGame();
        },
        toggleJunction(id) {
          self.toggleJunction(id);
        },
        activateShield() {
          return self.activateShield();
        }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#141923",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720
    },
    render: {
      antialias: true,
      pixelArt: false,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      powerPreference: "high-performance"
    },
    audio: {
      disableWebAudio: false
    },
    scene: [BootScene, SwitchyardScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener(
        "webglcontextlost",
        (e) => {
          e.preventDefault();
        },
        false
      );
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTdHUW9Hci9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3dpdGNoeWFyZFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby9Tb3VuZE1hbmFnZXIudHMiLCAiLi4vc3JjL2RhdGEvcmVhY3Rpb25zLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdHJhY2svVHJhY2tOZXR3b3JrLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBTd2l0Y2h5YXJkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Td2l0Y2h5YXJkU2NlbmUnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxNDE5MjMnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBwaXhlbEFydDogZmFsc2UsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnLFxuICB9LFxuICBhdWRpbzoge1xuICAgIGRpc2FibGVXZWJBdWRpbzogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBTd2l0Y2h5YXJkU2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGNsZWFubHlcbmdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgJ3dlYmdsY29udGV4dGxvc3QnLFxuICAgICAgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSxcbiAgICAgIGZhbHNlXG4gICAgKTtcbiAgfVxufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAyNjAsIDE0LCAweDFlMjkzYikuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIDEyNiwgaGVpZ2h0IC8gMiwgNCwgOCwgMHgzOGJkZjgpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgMjUyICogdmFsKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbmNlKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIFNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlZmluZXJ5X3lhcmQnLCAnYXNzZXRzL2JhY2tncm91bmRzL3JlZmluZXJ5X3lhcmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYXlfc3ludGhlc2lzJywgJ2Fzc2V0cy9zcHJpdGVzL2JheV9zeW50aGVzaXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYXlfZGVjb21wb3NpdGlvbicsICdhc3NldHMvc3ByaXRlcy9iYXlfZGVjb21wb3NpdGlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JheV9zaW5nbGUnLCAnYXNzZXRzL3Nwcml0ZXMvYmF5X3NpbmdsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JheV9kb3VibGUnLCAnYXNzZXRzL3Nwcml0ZXMvYmF5X2RvdWJsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JheV9jb21idXN0aW9uJywgJ2Fzc2V0cy9zcHJpdGVzL2JheV9jb21idXN0aW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmFpbGNhcl9iYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL3JhaWxjYXJfYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhaWxjYXJfaGF6YXJkJywgJ2Fzc2V0cy9zcHJpdGVzL3JhaWxjYXJfaGF6YXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29udHJvbF90b3dlcicsICdhc3NldHMvc3ByaXRlcy9jb250cm9sX3Rvd2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VwZXJ2aXNvcl9wb3J0cmFpdCcsICdhc3NldHMvc3ByaXRlcy9zdXBlcnZpc29yX3BvcnRyYWl0LnBuZycpO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9yZWZpbmVyeScsICdhc3NldHMvYXVkaW8vYmdtX3JlZmluZXJ5Lm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3N3aXRjaCcsICdhc3NldHMvYXVkaW8vc2Z4X3N3aXRjaC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zdGVhbScsICdhc3NldHMvYXVkaW8vc2Z4X3N0ZWFtLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3doaXN0bGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF93aGlzdGxlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NvcnJlY3QnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JyZWN0LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2FsYXJtJywgJ2Fzc2V0cy9hdWRpby9zZnhfYWxhcm0ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc2hpZWxkJywgJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NoaWVsZF9ibG9jaycsICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZF9ibG9jay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9yYWRpbycsICdhc3NldHMvYXVkaW8vc2Z4X3JhZGlvLndhdicpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlUGFydGljbGVUZXh0dXJlcygpO1xuXG4gICAgY29uc3Qgc3RhcnROZXh0ID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoJ0Jvb3RTY2VuZScpKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1N3aXRjaHlhcmRTY2VuZScpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBpZiAodHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSkudGhlbihzdGFydE5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFydE5leHQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc29mdF9wdWZmJykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzb2Z0X3B1ZmYnLCA2NCwgNjQpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDMyLCAzMiwgMiwgMzIsIDMyLCAzMCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDAuOTUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMjQwLDI0OCwyNTUsMC41NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCA2NCwgNjQpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NwYXJrX2RvdCcpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3BhcmtfZG90JywgMjQsIDI0KTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxMiwgMTIsIDEsIDEyLCAxMiwgMTEpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSgyNTUsMjMwLDE0MCwwLjg1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMTgwLDYwLDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMjQsIDI0KTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgQkFZX0JZX1RZUEUsIEJBWV9DT05GSUdTLCBwaWNrUmVhY3Rpb24gfSBmcm9tICcuLi9kYXRhL3JlYWN0aW9ucyc7XG5pbXBvcnQge1xuICBERUZBVUxUX1NBVkUsXG4gIGxvYWRTYXZlRGF0YSxcbiAgcGVyc2lzdFNhdmVEYXRhLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICB2aWJyYXRlUHVsc2UsXG59IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIGNvbXB1dGVZYXJkUmVjdCxcbiAgZ2V0TmV4dFNlZ21lbnQsXG4gIGdldE5vZGVQb3MsXG4gIGdldFNlZ21lbnRMZW5ndGgsXG4gIEpVTkNUSU9OX0lEUyxcbiAgSlVOQ1RJT05fS0VZUyxcbiAgbm9ybVRvV29ybGQsXG4gIHNhbXBsZVNlZ21lbnQsXG4gIFNFR01FTlRfTUFQLFxuICBTZWdtZW50SWQsXG4gIHRyYWNlQWN0aXZlUm91dGUsXG4gIFRSQUNLX1NFR01FTlRTLFxuICBZYXJkUmVjdCxcbn0gZnJvbSAnLi4vdHJhY2svVHJhY2tOZXR3b3JrJztcbmltcG9ydCB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBKdW5jdGlvbklkLFxuICBSZWFjdGlvbkl0ZW0sXG4gIFJlYWN0aW9uVHlwZSxcbiAgU2F2ZURhdGEsXG4gIFN3aXRjaERpcixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUmFpbGNhciB7XG4gIGlkOiBudW1iZXI7XG4gIHJlYWN0aW9uOiBSZWFjdGlvbkl0ZW07XG4gIGlzSGF6YXJkOiBib29sZWFuO1xuICBzZWdtZW50OiBTZWdtZW50SWQ7XG4gIHQ6IG51bWJlcjsgLy8gMC4uMSBwcm9ncmVzcyBhbG9uZyBjdXJyZW50IHNlZ21lbnRcbiAgc3BlZWRNdWx0OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBzbW9rZVRpbWVyOiBudW1iZXI7XG4gIGxlYWtpbmdTbW9rZTogYm9vbGVhbjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHRhZ0NvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgdGFnQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdGFnVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhhemFyZEJhcj86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbn1cblxuaW50ZXJmYWNlIEp1bmN0aW9uVmlzdWFsIHtcbiAgaWQ6IEp1bmN0aW9uSWQ7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcGFkR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGFycm93R2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGtleUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmludGVyZmFjZSBCYXlWaXN1YWwge1xuICBpbmRleDogbnVtYmVyO1xuICB0eXBlOiBSZWFjdGlvblR5cGU7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnbG93R2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRpdGxlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHBhdHRlcm5UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY29vbGRvd25UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZmxhc2hUaW1lcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU21va2VDbG91ZCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgYmFzZUFscGhhOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQb3B1cCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgVEFSR0VUX1NISUZUX0NBUlMgPSAyNDtcbmNvbnN0IE1BWF9MSVZFUyA9IDU7XG5jb25zdCBCQVlfQ09PTERPV05fU0VDID0gOC4wO1xuY29uc3QgSEFaQVJEX0xFQUtfREVMQVkgPSA1LjA7XG5cbmV4cG9ydCBjbGFzcyBTd2l0Y2h5YXJkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNvdW5kTWdyITogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgdW5zdWJBdXRvU2F2ZT86ICgpID0+IHZvaWQ7XG5cbiAgLy8gU2NyZWVuICYgcnVuIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaGlmdFdvbiA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IE1BWF9MSVZFUztcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgbWF4Q29tYm8gPSAwO1xuICBwcml2YXRlIHByZXNzdXJlID0gMDtcbiAgcHJpdmF0ZSBzaGllbGRzID0gMTtcbiAgcHJpdmF0ZSBzaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjYXJzU3Bhd25lZCA9IDA7XG4gIHByaXZhdGUgY2Fyc1JvdXRlZCA9IDA7XG4gIHByaXZhdGUgY2Fyc0NvcnJlY3QgPSAwO1xuICBwcml2YXRlIG5leHRDYXJJZCA9IDE7XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDEuMTtcbiAgcHJpdmF0ZSBsYXN0U3Bhd25UeXBlOiBSZWFjdGlvblR5cGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBhbWJpZW50U3RlYW1UaW1lciA9IDA7XG4gIHByaXZhdGUgcmFkaW9IaWRlVGltZXIgPSAwO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gUGVyLXJlYWN0aW9uIHN0YXRzIGZvciBzaGlmdCBzdW1tYXJ5XG4gIHByaXZhdGUgdHlwZVN0YXRzOiBSZWNvcmQ8UmVhY3Rpb25UeXBlLCB7IG9rOiBudW1iZXI7IHRvdGFsOiBudW1iZXIgfT4gPSB7XG4gICAgc3ludGhlc2lzOiB7IG9rOiAwLCB0b3RhbDogMCB9LFxuICAgIGRlY29tcG9zaXRpb246IHsgb2s6IDAsIHRvdGFsOiAwIH0sXG4gICAgc2luZ2xlOiB7IG9rOiAwLCB0b3RhbDogMCB9LFxuICAgIGRvdWJsZTogeyBvazogMCwgdG90YWw6IDAgfSxcbiAgICBjb21idXN0aW9uOiB7IG9rOiAwLCB0b3RhbDogMCB9LFxuICB9O1xuXG4gIC8vIFN3aXRjaHlhcmQgc3RhdGVcbiAgcHJpdmF0ZSBqdW5jdGlvbnM6IFJlY29yZDxKdW5jdGlvbklkLCBTd2l0Y2hEaXI+ID0ge1xuICAgIEoxOiAndXAnLFxuICAgIEoyOiAndXAnLFxuICAgIEozOiAndXAnLFxuICAgIEo0OiAndXAnLFxuICB9O1xuICBwcml2YXRlIGJheUNvb2xkb3duczogUmVjb3JkPFJlYWN0aW9uVHlwZSwgbnVtYmVyPiA9IHtcbiAgICBzeW50aGVzaXM6IDAsXG4gICAgZGVjb21wb3NpdGlvbjogMCxcbiAgICBzaW5nbGU6IDAsXG4gICAgZG91YmxlOiAwLFxuICAgIGNvbWJ1c3Rpb246IDAsXG4gIH07XG5cbiAgLy8gTGF5b3V0ICYgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgeWFyZDogWWFyZFJlY3QgPSB7IHg6IDIwLCB5OiA3NCwgdzogMTI0MCwgaDogNjE4IH07XG4gIHByaXZhdGUgaXNDb21wYWN0ID0gZmFsc2U7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnVmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhY2tCYXNlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyYWNrQWN0aXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNoaWVsZEF1cmFHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG93ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdG93ZXJXaGlzdGxlUmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGp1bmN0aW9uVmlzdWFscyE6IFJlY29yZDxKdW5jdGlvbklkLCBKdW5jdGlvblZpc3VhbD47XG4gIHByaXZhdGUgYmF5VmlzdWFsczogQmF5VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBjYXJzOiBSYWlsY2FyW10gPSBbXTtcbiAgcHJpdmF0ZSBzbW9rZUNsb3VkczogU21va2VDbG91ZFtdID0gW107XG4gIHByaXZhdGUgcG9wdXBzOiBGbG9hdGluZ1BvcHVwW10gPSBbXTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzaGlmdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb21ib1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcmVzc3VyZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmVzc3VyZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2hpZWxkQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzaGllbGRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzaGllbGRCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2hpZWxkSGl0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBhdXNlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYXVzZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhdXNlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFN1cGVydmlzb3IgcmFkaW8gdG9hc3RcbiAgcHJpdmF0ZSByYWRpb0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmFkaW9CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWRpb1BvcnRyYWl0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJhZGlvU3BlYWtlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByYWRpb01zZ1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBPdmVybGF5c1xuICBwcml2YXRlIHRpdGxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3ZlckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGF1c2VPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBSZXNpemUgaGFuZGxlciByZWYgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgYm91bmRSZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3dpdGNoeWFyZFNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaGlmdFdvbiA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5tYXhDb21ibyA9IDA7XG4gICAgdGhpcy5wcmVzc3VyZSA9IDA7XG4gICAgdGhpcy5zaGllbGRzID0gMTtcbiAgICB0aGlzLnNoaWVsZEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuY2Fyc1NwYXduZWQgPSAwO1xuICAgIHRoaXMuY2Fyc1JvdXRlZCA9IDA7XG4gICAgdGhpcy5jYXJzQ29ycmVjdCA9IDA7XG4gICAgdGhpcy5uZXh0Q2FySWQgPSAxO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDEuMDtcbiAgICB0aGlzLmxhc3RTcGF3blR5cGUgPSBudWxsO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5hbWJpZW50U3RlYW1UaW1lciA9IDA7XG4gICAgdGhpcy5yYWRpb0hpZGVUaW1lciA9IDA7XG4gICAgdGhpcy5jYXJzID0gW107XG4gICAgdGhpcy5zbW9rZUNsb3VkcyA9IFtdO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gICAgdGhpcy5iYXlWaXN1YWxzID0gW107XG4gICAgdGhpcy5qdW5jdGlvbnMgPSB7IEoxOiAndXAnLCBKMjogJ3VwJywgSjM6ICd1cCcsIEo0OiAndXAnIH07XG4gICAgdGhpcy5iYXlDb29sZG93bnMgPSB7XG4gICAgICBzeW50aGVzaXM6IDAsXG4gICAgICBkZWNvbXBvc2l0aW9uOiAwLFxuICAgICAgc2luZ2xlOiAwLFxuICAgICAgZG91YmxlOiAwLFxuICAgICAgY29tYnVzdGlvbjogMCxcbiAgICB9O1xuICAgIHRoaXMucmVzZXRUeXBlU3RhdHMoKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgQm9vbGVhbih3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpO1xuXG4gICAgdGhpcy5zb3VuZE1nciA9IG5ldyBTb3VuZE1hbmFnZXIodGhpcywgdGhpcy5zYXZlRGF0YS5tdXRlZCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHN0YXRlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgZmlyc3QgZnJhbWVcbiAgICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgICBpZiAodGhpcy5zb3VuZE1ncikge1xuICAgICAgICB0aGlzLnNvdW5kTWdyLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvblZpc3VhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVEYXRhKTtcblxuICAgIC8vIEJ1aWxkIGxheWVyZWQgc2NlbmUgZ3JhcGhcbiAgICB0aGlzLmJ1aWxkV29ybGRMYXllcnMoKTtcbiAgICB0aGlzLmJ1aWxkQmF5cygpO1xuICAgIHRoaXMuYnVpbGRKdW5jdGlvbnMoKTtcbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgdGhpcy5idWlsZFN1cGVydmlzb3JSYWRpbygpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkR2FtZU92ZXJPdmVybGF5KCk7XG4gICAgdGhpcy5idWlsZFBhdXNlT3ZlcmxheSgpO1xuICAgIHRoaXMuYmluZElucHV0KCk7XG5cbiAgICAvLyBJbml0aWFsIGxheW91dFxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gU3Vic2NyaWJlIHRvIFBoYXNlciByZXNpemVcbiAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMuZXhwb3NlR2FtZUhhbmRsZSgpO1xuXG4gICAgLy8gQ2xlYW4gdGVhcmRvd24gb24gc2h1dGRvd25cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc291bmRNZ3IpIHtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0VHlwZVN0YXRzKCk6IHZvaWQge1xuICAgIHRoaXMudHlwZVN0YXRzID0ge1xuICAgICAgc3ludGhlc2lzOiB7IG9rOiAwLCB0b3RhbDogMCB9LFxuICAgICAgZGVjb21wb3NpdGlvbjogeyBvazogMCwgdG90YWw6IDAgfSxcbiAgICAgIHNpbmdsZTogeyBvazogMCwgdG90YWw6IDAgfSxcbiAgICAgIGRvdWJsZTogeyBvazogMCwgdG90YWw6IDAgfSxcbiAgICAgIGNvbWJ1c3Rpb246IHsgb2s6IDAsIHRvdGFsOiAwIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRXb3JsZExheWVycygpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmVmaW5lcnlfeWFyZCcpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdWaWduZXR0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy50cmFja0Jhc2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMudHJhY2tBY3RpdmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuc2hpZWxkQXVyYUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy50b3dlclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2NvbnRyb2xfdG93ZXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuICAgIHRoaXMudG93ZXJXaGlzdGxlUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJheXMoKTogdm9pZCB7XG4gICAgdGhpcy5iYXlWaXN1YWxzID0gQkFZX0NPTkZJR1MubWFwKChjZmcpID0+IHtcbiAgICAgIGNvbnN0IGdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsIGNmZy5zcHJpdGVLZXkpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjU2KVxuICAgICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgICBjb25zdCBsYWJlbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMik7XG4gICAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGNmZy5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICAgIHN0cm9rZTogJyMwOTBkMTYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgY29uc3QgcGF0dGVyblRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBjZmcucGF0dGVybiwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogY2ZnLmdsb3dIZXgsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgIGNvbnN0IGNvb2xkb3duVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZlY2FjYScsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzk5MWIxYicsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGxhYmVsQ29udGFpbmVyLmFkZChbbGFiZWxCZywgdGl0bGVUZXh0LCBwYXR0ZXJuVGV4dCwgY29vbGRvd25UZXh0XSk7XG5cbiAgICAgIHJldHVybiB7XG4gICAgICAgIGluZGV4OiBjZmcuaW5kZXgsXG4gICAgICAgIHR5cGU6IGNmZy50eXBlLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGdsb3dHZngsXG4gICAgICAgIGxhYmVsQ29udGFpbmVyLFxuICAgICAgICBsYWJlbEJnLFxuICAgICAgICB0aXRsZVRleHQsXG4gICAgICAgIHBhdHRlcm5UZXh0LFxuICAgICAgICBjb29sZG93blRleHQsXG4gICAgICAgIGZsYXNoVGltZXI6IDAsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEp1bmN0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCB2aXN1YWxzID0ge30gYXMgUmVjb3JkPEp1bmN0aW9uSWQsIEp1bmN0aW9uVmlzdWFsPjtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEpVTkNUSU9OX0lEUykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI0KTtcbiAgICAgIGNvbnN0IHBhZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBhcnJvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBrZXlCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDI0LCBgWyR7SlVOQ1RJT05fS0VZU1tpZF19XWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGYxNzJhJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgNjIsIDYyKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgICB0aGlzLnNvdW5kTWdyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgICAgIHRoaXMudG9nZ2xlSnVuY3Rpb24oaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcGFkR2Z4LCBhcnJvd0dmeCwga2V5QmFkZ2UsIGhpdFpvbmVdKTtcbiAgICAgIHZpc3VhbHNbaWRdID0geyBpZCwgY29udGFpbmVyLCBwYWRHZngsIGFycm93R2Z4LCBrZXlCYWRnZSwgaGl0Wm9uZSB9O1xuICAgIH1cbiAgICB0aGlzLmp1bmN0aW9uVmlzdWFscyA9IHZpc3VhbHM7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYwKTtcbiAgICB0aGlzLmh1ZEJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnNoaWZ0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0hJRlQgMDAvMjQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5saXZlc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuY29tYm9UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDT01CTyB4MScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMucHJlc3N1cmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHJlc3N1cmVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUFJFU1NVUkUgMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBTaGllbGQgYnV0dG9uXG4gICAgdGhpcy5zaGllbGRCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5zaGllbGRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zaGllbGRCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTSElFTEQgKDEpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnNoaWVsZEhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgMTI4LCA0NClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zaGllbGRIaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmFjdGl2YXRlU2hpZWxkKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5zaGllbGRCdG5Db250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuc2hpZWxkQnRuQmcsXG4gICAgICB0aGlzLnNoaWVsZEJ0blRleHQsXG4gICAgICB0aGlzLnNoaWVsZEhpdFpvbmUsXG4gICAgXSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBtdXRlWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCA0NCwgNDQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIG11dGVab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZE1nci50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b25WaXN1YWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuYWRkKFt0aGlzLm11dGVCdG5CZywgdGhpcy5tdXRlQnRuVGV4dCwgbXV0ZVpvbmVdKTtcblxuICAgIC8vIFBhdXNlIGJ1dHRvblxuICAgIHRoaXMucGF1c2VCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5wYXVzZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnBhdXNlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSUknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IHBhdXNlWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCA0NCwgNDQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHBhdXNlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNldFBhdXNlZCghdGhpcy5wYXVzZWQpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMucGF1c2VCdG5Db250YWluZXIuYWRkKFt0aGlzLnBhdXNlQnRuQmcsIHRoaXMucGF1c2VCdG5UZXh0LCBwYXVzZVpvbmVdKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZEJhckdmeCxcbiAgICAgIHRoaXMuc2hpZnRUZXh0LFxuICAgICAgdGhpcy5saXZlc0dmeCxcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgICAgdGhpcy5jb21ib1RleHQsXG4gICAgICB0aGlzLnByZXNzdXJlR2Z4LFxuICAgICAgdGhpcy5wcmVzc3VyZUxhYmVsLFxuICAgICAgdGhpcy5zaGllbGRCdG5Db250YWluZXIsXG4gICAgICB0aGlzLm11dGVCdG5Db250YWluZXIsXG4gICAgICB0aGlzLnBhdXNlQnRuQ29udGFpbmVyLFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdXBlcnZpc29yUmFkaW8oKTogdm9pZCB7XG4gICAgdGhpcy5yYWRpb0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1OCk7XG4gICAgdGhpcy5yYWRpb0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnJhZGlvUG9ydHJhaXQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzdXBlcnZpc29yX3BvcnRyYWl0JylcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnJhZGlvU3BlYWtlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NISUZUIFNVUEVSVklTT1IgXHUyMDIyIENILjQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnIzRhZGU4MCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLnJhZGlvTXNnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMzIwIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMucmFkaW9Db250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMucmFkaW9CZyxcbiAgICAgIHRoaXMucmFkaW9Qb3J0cmFpdCxcbiAgICAgIHRoaXMucmFkaW9TcGVha2VyVGV4dCxcbiAgICAgIHRoaXMucmFkaW9Nc2dUZXh0LFxuICAgIF0pO1xuICAgIHRoaXMucmFkaW9Db250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMucmFkaW9Db250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOTApO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVGl0bGVPdmVybGF5KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg2MDtcblxuICAgIC8vIFN1YnRsZSBkYXJrIHNjcmltIHNvIHRoZSBsaXZlIGFuaW1hdGVkIHJlZmluZXJ5IHlhcmQgc2hpbmVzIGJlaGluZCBpdFxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDA5MGQxNiwgMC41NilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHNjcmltLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNjQwIDogNzIwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMjgsIGNvbXBhY3QgPyAzMTAgOiA0MTApO1xuICAgIGNvbnN0IHB4ID0gdyAvIDIgLSBwYW5lbFcgLyAyO1xuICAgIGNvbnN0IHB5ID0gaCAvIDIgLSBwYW5lbEggLyAyO1xuXG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZSgweDBmMTcyYSwgMC45Mik7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KHB4LCBweSwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMywgMHhmNTllMGIsIDAuOSk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QocHgsIHB5LCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIC8vIENvcHBlciBpbmR1c3RyaWFsIHRvcCBiYXIgYWNjZW50XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAwLjIyKTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QocHggKyA2LCBweSArIDYsIHBhbmVsVyAtIDEyLCBjb21wYWN0ID8gMzYgOiA0NCwgMTApO1xuXG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBweSArIChjb21wYWN0ID8gMjQgOiAyOCksICdDSEVNSUNBTCBSRUZJTkVSWSBTSUdOQUwgVE9XRVIgXHUyMDIyIEc5XHUyMDEzRzExIENIRU1JU1RSWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZDM0ZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBweSArIChjb21wYWN0ID8gNzQgOiA5NiksICdNT0xFQ1VMQVIgU1dJVENIWUFSRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzRweCcgOiAnNTBweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgIHN0cm9rZTogJyMwOTBkMTYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICB3IC8gMixcbiAgICAgICAgcHkgKyAoY29tcGFjdCA/IDExMiA6IDE0NCksXG4gICAgICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICAgICAgPyAnVGFwIHRyYWNrIGp1bmN0aW9ucyB0byByb3V0ZSBlYWNoIHJlYWN0aW9uIHJhaWxjYXIgaW50byBpdHMgZ2xvd2luZyBwcm9jZXNzaW5nIGJheS4nXG4gICAgICAgICAgOiAnQ2xpY2sganVuY3Rpb25zIChvciBwcmVzcyAxXHUyMDEzNCkgdG8gcm91dGUgZWFjaCByZWFjdGlvbiByYWlsY2FyIGludG8gaXRzIG1hdGNoaW5nIGJheS4nLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogcGFuZWxXIC0gNDQgfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gNS1iYXkgbGVnZW5kIHN0cmlwXG4gICAgY29uc3QgbGVnZW5kWSA9IHB5ICsgKGNvbXBhY3QgPyAxNjggOiAyMTYpO1xuICAgIGNvbnN0IGNoaXBHYXAgPSA4O1xuICAgIGNvbnN0IGNoaXBXID0gKHBhbmVsVyAtIDQ0IC0gY2hpcEdhcCAqIDQpIC8gNTtcbiAgICBjb25zdCBjaGlwSCA9IGNvbXBhY3QgPyA1MiA6IDY0O1xuICAgIGNvbnN0IGxlZ2VuZEl0ZW1zOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdID0gW107XG5cbiAgICBCQVlfQ09ORklHUy5mb3JFYWNoKChiYXksIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY3ggPSBweCArIDIyICsgaWR4ICogKGNoaXBXICsgY2hpcEdhcCk7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MWUyOTNiLCAwLjk1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4LCBsZWdlbmRZIC0gY2hpcEggLyAyLCBjaGlwVywgY2hpcEgsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgYmF5LmNvbG9yTnVtLCAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3gsIGxlZ2VuZFkgLSBjaGlwSCAvIDIsIGNoaXBXLCBjaGlwSCwgOCk7XG5cbiAgICAgIGNvbnN0IHQxID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3ggKyBjaGlwVyAvIDIsIGxlZ2VuZFkgLSAoY29tcGFjdCA/IDkgOiAxMSksIGJheS5zaG9ydExhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogYmF5Lmdsb3dIZXgsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgcGF0U2hvcnQgPVxuICAgICAgICBiYXkudHlwZSA9PT0gJ2NvbWJ1c3Rpb24nID8gJ0N4SHkrT1x1MjA4Mlx1MjE5MkNPXHUyMDgyK0hcdTIwODJPJyA6IGJheS5wYXR0ZXJuO1xuICAgICAgY29uc3QgdDIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCArIGNoaXBXIC8gMiwgbGVnZW5kWSArIChjb21wYWN0ID8gMTEgOiAxMyksIHBhdFNob3J0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgbGVnZW5kSXRlbXMucHVzaChnLCB0MSwgdDIpO1xuICAgIH0pO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCBDVEEgYnV0dG9uXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAyMjAgOiAyNTY7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0OCA6IDU2O1xuICAgIGNvbnN0IGJ0blkgPSBweSArIHBhbmVsSCAtIChjb21wYWN0ID8gNDggOiA2Nik7XG5cbiAgICBjb25zdCBidG5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXJlZDogYm9vbGVhbikgPT4ge1xuICAgICAgYnRuR2Z4LmNsZWFyKCk7XG4gICAgICBidG5HZnguZmlsbFN0eWxlKGhvdmVyZWQgPyAweDM0ZDM5OSA6IDB4MTBiOTgxLCAxKTtcbiAgICAgIGJ0bkdmeC5maWxsUm91bmRlZFJlY3QodyAvIDIgLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMik7XG4gICAgICBidG5HZngubGluZVN0eWxlKDMsIDB4YTdmM2QwLCAxKTtcbiAgICAgIGJ0bkdmeC5zdHJva2VSb3VuZGVkUmVjdCh3IC8gMiAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEyKTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGJ0blksICdTVEFSVCBTSElGVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnIzA1MmUxNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYnRuWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSh3IC8gMiwgYnRuWSwgYnRuVywgYnRuSClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3QnRuKHRydWUpKTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhd0J0bihmYWxzZSkpO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGJlc3RUZXh0ID1cbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID4gMFxuICAgICAgICA/IHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dChcbiAgICAgICAgICAgICAgdyAvIDIsXG4gICAgICAgICAgICAgIGJ0blkgKyAoY29tcGFjdCA/IDM0IDogNDIpLFxuICAgICAgICAgICAgICBgQkVTVCBTQ09SRTogJHt0aGlzLnNhdmVEYXRhLmJlc3RTY29yZX0gIFx1MjAyMiAgU0hJRlRTIENMRUFSRUQ6ICR7dGhpcy5zYXZlRGF0YS5zaGlmdHNDb21wbGV0ZWR9YCxcbiAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICApXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgOiBudWxsO1xuXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQoW1xuICAgICAgc2NyaW0sXG4gICAgICBwYW5lbCxcbiAgICAgIGJhZGdlVGV4dCxcbiAgICAgIHRpdGxlVGV4dCxcbiAgICAgIHN1YnRpdGxlVGV4dCxcbiAgICAgIC4uLmxlZ2VuZEl0ZW1zLFxuICAgICAgYnRuR2Z4LFxuICAgICAgYnRuTGFiZWwsXG4gICAgICBidG5ab25lLFxuICAgICAgLi4uKGJlc3RUZXh0ID8gW2Jlc3RUZXh0XSA6IFtdKSxcbiAgICBdKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdhbWVPdmVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDk1KTtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkR2FtZU92ZXJPdmVybGF5KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnZ2FtZW92ZXInKSByZXR1cm47XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgODYwO1xuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgwOTBkMTYsIDAuNzIpLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLm1pbih3IC0gMzIsIGNvbXBhY3QgPyA1NjAgOiA2MjApO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKGggLSAyOCwgY29tcGFjdCA/IDMxMCA6IDM5MCk7XG4gICAgY29uc3QgcHggPSB3IC8gMiAtIHBhbmVsVyAvIDI7XG4gICAgY29uc3QgcHkgPSBoIC8gMiAtIHBhbmVsSCAvIDI7XG5cbiAgICBjb25zdCBhY2NlbnQgPSB0aGlzLnNoaWZ0V29uID8gMHgyMmM1NWUgOiAweGVmNDQ0NDtcbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjk2KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QocHgsIHB5LCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLCBhY2NlbnQsIDAuOTUpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KHB4LCBweSwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgdyAvIDIsXG4gICAgICAgIHB5ICsgKGNvbXBhY3QgPyAzNiA6IDQ4KSxcbiAgICAgICAgdGhpcy5zaGlmdFdvbiA/ICdTSElGVCBDT01QTEVURSEnIDogJ1lBUkQgU0hVVERPV04nLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICczMHB4JyA6ICc0MHB4JyxcbiAgICAgICAgICBjb2xvcjogdGhpcy5zaGlmdFdvbiA/ICcjNGFkZTgwJyA6ICcjZjg3MTcxJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgdGhpcy5jYXJzUm91dGVkID4gMCA/IE1hdGgucm91bmQoKHRoaXMuY2Fyc0NvcnJlY3QgLyB0aGlzLmNhcnNSb3V0ZWQpICogMTAwKSA6IDA7XG5cbiAgICBjb25zdCBzdGF0c0xpbmUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIHcgLyAyLFxuICAgICAgICBweSArIChjb21wYWN0ID8gODQgOiAxMTApLFxuICAgICAgICBgU0NPUkU6ICR7dGhpcy5zY29yZX0gICBcdTIwMjIgICBCRVNUOiAke3RoaXMuc2F2ZURhdGEuYmVzdFNjb3JlfVxcbkFDQ1VSQUNZOiAke2FjY3VyYWN5fSUgICBcdTIwMjIgICBNQVggQ09NQk86IHgke01hdGgubWF4KDEsIHRoaXMubWF4Q29tYm8pfSAgIFx1MjAyMiAgIFJPVVRFRDogJHt0aGlzLmNhcnNDb3JyZWN0fS8ke1RBUkdFVF9TSElGVF9DQVJTfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBQZXItcmVhY3Rpb24gYWNjdXJhY3kgY2hpcHNcbiAgICBjb25zdCBicmVha2Rvd25ZID0gcHkgKyAoY29tcGFjdCA/IDE2OCA6IDIwNik7XG4gICAgY29uc3QgY2hpcEdhcCA9IDg7XG4gICAgY29uc3QgY2hpcFcgPSAocGFuZWxXIC0gNDQgLSBjaGlwR2FwICogNCkgLyA1O1xuICAgIGNvbnN0IGNoaXBIID0gY29tcGFjdCA/IDU0IDogNjI7XG4gICAgY29uc3QgYnJlYWtkb3duT2JqczogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuXG4gICAgQkFZX0NPTkZJR1MuZm9yRWFjaCgoYmF5LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy50eXBlU3RhdHNbYmF5LnR5cGVdO1xuICAgICAgY29uc3QgY3ggPSBweCArIDIyICsgaWR4ICogKGNoaXBXICsgY2hpcEdhcCk7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MWUyOTNiLCAwLjk1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4LCBicmVha2Rvd25ZIC0gY2hpcEggLyAyLCBjaGlwVywgY2hpcEgsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgYmF5LmNvbG9yTnVtLCAwLjg1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3gsIGJyZWFrZG93blkgLSBjaGlwSCAvIDIsIGNoaXBXLCBjaGlwSCwgOCk7XG5cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4ICsgY2hpcFcgLyAyLCBicmVha2Rvd25ZIC0gMTAsIGJheS5zaG9ydExhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogYmF5Lmdsb3dIZXgsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdmFsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3ggKyBjaGlwVyAvIDIsIGJyZWFrZG93blkgKyAxMSwgYCR7c3Qub2t9LyR7c3QudG90YWx9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBicmVha2Rvd25PYmpzLnB1c2goZywgbGJsLCB2YWwpO1xuICAgIH0pO1xuXG4gICAgLy8gUGxheSBBZ2FpbiBDVEFcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIxMCA6IDI0NDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ2IDogNTQ7XG4gICAgY29uc3QgYnRuWSA9IHB5ICsgcGFuZWxIIC0gKGNvbXBhY3QgPyA0MiA6IDUyKTtcbiAgICBjb25zdCBidG5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXJlZDogYm9vbGVhbikgPT4ge1xuICAgICAgYnRuR2Z4LmNsZWFyKCk7XG4gICAgICBidG5HZnguZmlsbFN0eWxlKGhvdmVyZWQgPyAweDM4YmRmOCA6IDB4MDI4NGM3LCAxKTtcbiAgICAgIGJ0bkdmeC5maWxsUm91bmRlZFJlY3QodyAvIDIgLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMik7XG4gICAgICBidG5HZngubGluZVN0eWxlKDMsIDB4YmFlNmZkLCAxKTtcbiAgICAgIGJ0bkdmeC5zdHJva2VSb3VuZGVkUmVjdCh3IC8gMiAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEyKTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGJ0blksICdQTEFZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxOXB4JyA6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKHcgLyAyLCBidG5ZLCBidG5XLCBidG5IKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdG4odHJ1ZSkpO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3QnRuKGZhbHNlKSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5hZGQoW1xuICAgICAgc2NyaW0sXG4gICAgICBwYW5lbCxcbiAgICAgIGhlYWRlcixcbiAgICAgIHN0YXRzTGluZSxcbiAgICAgIC4uLmJyZWFrZG93bk9ianMsXG4gICAgICBidG5HZngsXG4gICAgICBidG5MYWJlbCxcbiAgICAgIGJ0blpvbmUsXG4gICAgXSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBhdXNlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg5Mik7XG4gICAgdGhpcy5wYXVzZU92ZXJsYXkuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMucGF1c2VPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUGF1c2VPdmVybGF5KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZU92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgwOTBkMTYsIDAuNjUpLnNldEludGVyYWN0aXZlKCk7XG4gICAgY29uc3QgYm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBib3guZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjk2KTtcbiAgICBib3guZmlsbFJvdW5kZWRSZWN0KHcgLyAyIC0gMTUwLCBoIC8gMiAtIDgwLCAzMDAsIDE2MCwgMTQpO1xuICAgIGJveC5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuOSk7XG4gICAgYm94LnN0cm9rZVJvdW5kZWRSZWN0KHcgLyAyIC0gMTUwLCBoIC8gMiAtIDgwLCAzMDAsIDE2MCwgMTQpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGggLyAyIC0gMzQsICdTSElGVCBQQVVTRUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJ0bkJnLmZpbGxTdHlsZSgweDEwYjk4MSwgMSk7XG4gICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KHcgLyAyIC0gOTIsIGggLyAyICsgNiwgMTg0LCA0NCwgMTApO1xuXG4gICAgY29uc3QgYnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgaCAvIDIgKyAyOCwgJ1JFU1VNRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjMDUyZTE2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKHcgLyAyLCBoIC8gMiArIDI4LCAxODQsIDQ0KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuc2V0UGF1c2VkKGZhbHNlKSk7XG5cbiAgICB0aGlzLnBhdXNlT3ZlcmxheS5hZGQoW3NjcmltLCBib3gsIHRpdGxlLCBidG5CZywgYnRuVGV4dCwgYnRuWm9uZV0pO1xuICAgIHRoaXMucGF1c2VPdmVybGF5LnNldFZpc2libGUodGhpcy5wYXVzZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlQJyB8fCBldi5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLnNldFBhdXNlZCghdGhpcy5wYXVzZWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDEnIHx8IGV2LmNvZGUgPT09ICdOdW1wYWQxJykgdGhpcy50b2dnbGVKdW5jdGlvbignSjEnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDInIHx8IGV2LmNvZGUgPT09ICdOdW1wYWQyJykgdGhpcy50b2dnbGVKdW5jdGlvbignSjInKTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDMnIHx8IGV2LmNvZGUgPT09ICdOdW1wYWQzJykgdGhpcy50b2dnbGVKdW5jdGlvbignSjMnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDQnIHx8IGV2LmNvZGUgPT09ICdOdW1wYWQ0JykgdGhpcy50b2dnbGVKdW5jdGlvbignSjQnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0tleVMnKSB0aGlzLmFjdGl2YXRlU2hpZWxkKCk7XG4gICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kTWdyLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvblZpc3VhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZE1nci5wbGF5V2hpc3RsZSgpO1xuXG4gICAgLy8gQ2xlYXIgZXhpc3RpbmcgZHluYW1pYyBlbnRpdGllc1xuICAgIHRoaXMuY2xlYXJDYXJzKCk7XG4gICAgdGhpcy5jbGVhclNtb2tlKCk7XG4gICAgdGhpcy5jbGVhclBvcHVwcygpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNoaWZ0V29uID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1BWF9MSVZFUztcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLm1heENvbWJvID0gMDtcbiAgICB0aGlzLnByZXNzdXJlID0gMDtcbiAgICB0aGlzLnNoaWVsZHMgPSAxO1xuICAgIHRoaXMuc2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5jYXJzU3Bhd25lZCA9IDA7XG4gICAgdGhpcy5jYXJzUm91dGVkID0gMDtcbiAgICB0aGlzLmNhcnNDb3JyZWN0ID0gMDtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjY1O1xuICAgIHRoaXMubGFzdFNwYXduVHlwZSA9IG51bGw7XG4gICAgdGhpcy5qdW5jdGlvbnMgPSB7IEoxOiAndXAnLCBKMjogJ3VwJywgSjM6ICd1cCcsIEo0OiAndXAnIH07XG4gICAgdGhpcy5iYXlDb29sZG93bnMgPSB7XG4gICAgICBzeW50aGVzaXM6IDAsXG4gICAgICBkZWNvbXBvc2l0aW9uOiAwLFxuICAgICAgc2luZ2xlOiAwLFxuICAgICAgZG91YmxlOiAwLFxuICAgICAgY29tYnVzdGlvbjogMCxcbiAgICB9O1xuICAgIHRoaXMucmVzZXRUeXBlU3RhdHMoKTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnBhdXNlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy5yZWRyYXdBbGxUcmFja3MoKTtcbiAgICB0aGlzLnJlZHJhd0FsbEp1bmN0aW9ucygpO1xuICAgIHRoaXMudXBkYXRlSHVkRGlzcGxheSgpO1xuICAgIHRoaXMuZW1pdFRvd2VyU3RlYW0oOCk7XG5cbiAgICB0aGlzLnNob3dSYWRpb01lc3NhZ2UoXG4gICAgICB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgICA/ICdUb3dlciBvbmxpbmUhIFRhcCBqdW5jdGlvbnMgdG8gcm91dGUgZWFjaCByZWFjdGlvbiBjYXIgdG8gaXRzIGdsb3dpbmcgYmF5LidcbiAgICAgICAgOiAnVG93ZXIgb25saW5lISBGbGlwIGp1bmN0aW9ucyBbMVx1MjAxMzRdIHRvIHJvdXRlIGVhY2ggY2hlbWljYWwgcmVhY3Rpb24gdG8gaXRzIGJheS4nXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQodmFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlZCA9IHZhbDtcbiAgICB0aGlzLnBhdXNlT3ZlcmxheS5zZXRWaXNpYmxlKHZhbCk7XG4gICAgdGhpcy5wYXVzZUJ0blRleHQuc2V0VGV4dCh2YWwgPyAnXHUyNUI2JyA6ICdJSScpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUp1bmN0aW9uKGlkOiBKdW5jdGlvbklkKTogdm9pZCB7XG4gICAgdGhpcy5qdW5jdGlvbnNbaWRdID0gdGhpcy5qdW5jdGlvbnNbaWRdID09PSAndXAnID8gJ2Rvd24nIDogJ3VwJztcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXlTd2l0Y2goKTtcbiAgICB2aWJyYXRlUHVsc2UoMTIpO1xuXG4gICAgY29uc3QgcG9zID0gZ2V0Tm9kZVBvcyhpZCwgdGhpcy55YXJkKTtcbiAgICB0aGlzLmVtaXRTdGVhbUJ1cnN0KHBvcy54LCBwb3MueSwgNCwgMHhlMmU4ZjApO1xuXG4gICAgLy8gUXVpY2sgdGFjdGlsZSBib3VuY2Ugb24gdGhlIGp1bmN0aW9uIHBhZFxuICAgIGNvbnN0IHZpcyA9IHRoaXMuanVuY3Rpb25WaXN1YWxzW2lkXTtcbiAgICBpZiAodmlzKSB7XG4gICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodmlzLmNvbnRhaW5lcik7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFNjYWxlKDEuMTgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGU6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZHJhd0FsbEp1bmN0aW9ucygpO1xuICAgIHRoaXMucmVkcmF3QWxsVHJhY2tzKCk7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVTaGllbGQoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2hpZWxkQWN0aXZlIHx8IHRoaXMuc2hpZWxkcyA8PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zaGllbGRzIC09IDE7XG4gICAgdGhpcy5zaGllbGRBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuc291bmRNZ3IucGxheVNoaWVsZEFybSgpO1xuICAgIHZpYnJhdGVQdWxzZSgyMCk7XG4gICAgdGhpcy51cGRhdGVIdWREaXNwbGF5KCk7XG4gICAgdGhpcy5zaG93UmFkaW9NZXNzYWdlKFxuICAgICAgJ1ByZXNzdXJlIEJvb3N0ZXIgU2hpZWxkIGFybWVkISBOZXh0IHJvdXRpbmcgbWlzdGFrZSB3aWxsIGJlIGFic29yYmVkIHdpdGggemVybyBiYXkgY29vbGRvd24uJ1xuICAgICk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pc0NvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA4NjA7XG4gICAgdGhpcy55YXJkID0gY29tcHV0ZVlhcmRSZWN0KHcsIGgpO1xuXG4gICAgLy8gQ292ZXItc2NhbGUgYmFja2dyb3VuZFxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIDIwNDg7XG4gICAgICBjb25zdCBzY2FsZVkgPSBoIC8gMTAyNDtcbiAgICAgIGNvbnN0IGNvdmVyID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGNvdmVyKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcmVhZGFiaWxpdHkgdmlnbmV0dGVcbiAgICB0aGlzLmJnVmlnbmV0dGUuY2xlYXIoKTtcbiAgICB0aGlzLmJnVmlnbmV0dGUuZmlsbFN0eWxlKDB4MGIxMTIwLCAwLjI4KTtcbiAgICB0aGlzLmJnVmlnbmV0dGUuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBDb250cm9sIHRvd2VyIGluIGxvd2VyLWxlZnQgb3Zlcmxvb2tpbmcgdGhlIHlhcmRcbiAgICBjb25zdCB0b3dlclBvcyA9IG5vcm1Ub1dvcmxkKDAuMDk1LCAwLjgwLCB0aGlzLnlhcmQpO1xuICAgIGNvbnN0IHRvd2VyU2NhbGUgPSBNYXRoLm1pbigwLjU2LCAodGhpcy55YXJkLmggKiAwLjMwKSAvIDI1Nik7XG4gICAgdGhpcy50b3dlclNwcml0ZS5zZXRQb3NpdGlvbih0b3dlclBvcy54LCB0b3dlclBvcy55KS5zZXRTY2FsZSh0b3dlclNjYWxlKTtcblxuICAgIC8vIExheW91dCA1IGJheXMgKyBzaWRlIG5hbWVwbGF0ZXMgY2xlYW5seVxuICAgIGNvbnN0IGJheVNwcml0ZVNjYWxlID0gTWF0aC5taW4oMC40NSwgKHRoaXMueWFyZC5oICogMC4xOSkgLyAyNTYpO1xuICAgIGNvbnN0IGxhYmVsVyA9IHRoaXMuaXNDb21wYWN0ID8gTWF0aC5taW4oMTMyLCB3ICogMC4xNjUpIDogTWF0aC5taW4oMTY4LCB3ICogMC4xMzUpO1xuICAgIGNvbnN0IGxhYmVsSCA9IHRoaXMuaXNDb21wYWN0ID8gMzggOiA0ODtcblxuICAgIHRoaXMuYmF5VmlzdWFscy5mb3JFYWNoKChidikgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gQkFZX0NPTkZJR1NbYnYuaW5kZXhdO1xuICAgICAgY29uc3QgYmF5UG9zID0gbm9ybVRvV29ybGQoMC44MTUsIGNmZy5ueSwgdGhpcy55YXJkKTtcbiAgICAgIGJ2LnNwcml0ZS5zZXRQb3NpdGlvbihiYXlQb3MueCwgYmF5UG9zLnkpLnNldFNjYWxlKGJheVNwcml0ZVNjYWxlKTtcblxuICAgICAgY29uc3QgbGFiZWxYID0gTWF0aC5taW4odyAtIGxhYmVsVyAtIDEwLCBiYXlQb3MueCArIGJheVNwcml0ZVNjYWxlICogMTEyICsgNCk7XG4gICAgICBidi5sYWJlbENvbnRhaW5lci5zZXRQb3NpdGlvbihsYWJlbFgsIGJheVBvcy55KTtcblxuICAgICAgYnYubGFiZWxCZy5jbGVhcigpO1xuICAgICAgYnYubGFiZWxCZy5maWxsU3R5bGUoMHgwYjEyMjAsIDAuOTIpO1xuICAgICAgYnYubGFiZWxCZy5maWxsUm91bmRlZFJlY3QoMCwgLWxhYmVsSCAvIDIsIGxhYmVsVywgbGFiZWxILCA3KTtcbiAgICAgIGJ2LmxhYmVsQmcuZmlsbFN0eWxlKGNmZy5jb2xvck51bSwgMSk7XG4gICAgICBidi5sYWJlbEJnLmZpbGxSb3VuZGVkUmVjdCgwLCAtbGFiZWxIIC8gMiwgNSwgbGFiZWxILCAzKTtcbiAgICAgIGJ2LmxhYmVsQmcubGluZVN0eWxlKDEuNSwgY2ZnLmNvbG9yTnVtLCAwLjc1KTtcbiAgICAgIGJ2LmxhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgLWxhYmVsSCAvIDIsIGxhYmVsVywgbGFiZWxILCA3KTtcblxuICAgICAgYnYudGl0bGVUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKDEwLCAtbGFiZWxIICogMC4yMSk7XG5cbiAgICAgIGNvbnN0IHBhdFRleHQgPVxuICAgICAgICBjZmcudHlwZSA9PT0gJ2NvbWJ1c3Rpb24nICYmIHRoaXMuaXNDb21wYWN0ID8gJ0N4SHkrT1x1MjA4Mlx1MjE5MkNPXHUyMDgyK0hcdTIwODJPJyA6IGNmZy5wYXR0ZXJuO1xuICAgICAgYnYucGF0dGVyblRleHRcbiAgICAgICAgLnNldFRleHQocGF0VGV4dClcbiAgICAgICAgLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gJzlweCcgOiAnMTFweCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbigxMCwgbGFiZWxIICogMC4yMik7XG5cbiAgICAgIGJ2LmNvb2xkb3duVGV4dC5zZXRQb3NpdGlvbihsYWJlbFcgLyAyLCAwKTtcbiAgICB9KTtcblxuICAgIC8vIExheW91dCBqdW5jdGlvbnNcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEpVTkNUSU9OX0lEUykge1xuICAgICAgY29uc3QgcG9zID0gZ2V0Tm9kZVBvcyhpZCwgdGhpcy55YXJkKTtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuanVuY3Rpb25WaXN1YWxzW2lkXTtcbiAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHZpcy5rZXlCYWRnZS5zZXRWaXNpYmxlKCF0aGlzLmlzQ29hcnNlUG9pbnRlcik7XG4gICAgfVxuXG4gICAgLy8gTGF5b3V0IEhVRCBiYXJcbiAgICB0aGlzLmxheW91dEh1ZCh3KTtcblxuICAgIC8vIExheW91dCBTdXBlcnZpc29yIFJhZGlvIHRvYXN0IChib3R0b20tbGVmdCBuZXh0IHRvIHRvd2VyKVxuICAgIGNvbnN0IHJhZGlvVyA9IHRoaXMuaXNDb21wYWN0ID8gTWF0aC5taW4oMzkwLCB3ICogMC40OCkgOiBNYXRoLm1pbig0NDAsIHcgKiAwLjM3KTtcbiAgICBjb25zdCByYWRpb0ggPSB0aGlzLmlzQ29tcGFjdCA/IDU2IDogNjY7XG4gICAgY29uc3QgcmFkaW9YID0gTWF0aC5tYXgoMTYsIHRvd2VyUG9zLnggKyB0b3dlclNjYWxlICogOTAgKyA4KTtcbiAgICBjb25zdCByYWRpb1kgPSBoIC0gcmFkaW9IIC0gKHRoaXMuaXNDb21wYWN0ID8gOCA6IDE0KTtcbiAgICB0aGlzLnJhZGlvQ29udGFpbmVyLnNldFBvc2l0aW9uKHJhZGlvWCwgcmFkaW9ZKTtcblxuICAgIHRoaXMucmFkaW9CZy5jbGVhcigpO1xuICAgIHRoaXMucmFkaW9CZy5maWxsU3R5bGUoMHgwYjEyMjAsIDAuOTIpO1xuICAgIHRoaXMucmFkaW9CZy5maWxsUm91bmRlZFJlY3QoMCwgMCwgcmFkaW9XLCByYWRpb0gsIDEwKTtcbiAgICB0aGlzLnJhZGlvQmcubGluZVN0eWxlKDIsIDB4MjJjNTVlLCAwLjg1KTtcbiAgICB0aGlzLnJhZGlvQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgcmFkaW9XLCByYWRpb0gsIDEwKTtcblxuICAgIGNvbnN0IHBTY2FsZSA9IChyYWRpb0ggLSAxMikgLyAyNTY7XG4gICAgdGhpcy5yYWRpb1BvcnRyYWl0LnNldFBvc2l0aW9uKHJhZGlvSCAvIDIgKyAyLCByYWRpb0ggLyAyKS5zZXRTY2FsZShwU2NhbGUpO1xuICAgIHRoaXMucmFkaW9TcGVha2VyVGV4dFxuICAgICAgLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHJhZGlvSCArIDgsIDcpO1xuICAgIHRoaXMucmFkaW9Nc2dUZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChyYWRpb1cgLSByYWRpb0ggLSAxNilcbiAgICAgIC5zZXRQb3NpdGlvbihyYWRpb0ggKyA4LCB0aGlzLmlzQ29tcGFjdCA/IDIyIDogMjUpO1xuXG4gICAgLy8gUmVidWlsZCBvdmVybGF5cyBmb3IgbmV3IHZpZXdwb3J0XG4gICAgdGhpcy5yZWJ1aWxkVGl0bGVPdmVybGF5KHcsIGgpO1xuICAgIHRoaXMucmVidWlsZEdhbWVPdmVyT3ZlcmxheSh3LCBoKTtcbiAgICB0aGlzLnJlYnVpbGRQYXVzZU92ZXJsYXkodywgaCk7XG5cbiAgICAvLyBSZWRyYXcgdHJhY2tzLCBqdW5jdGlvbnMsIGFuZCByZXBvc2l0aW9uIGFjdGl2ZSBjYXJzXG4gICAgdGhpcy5yZWRyYXdBbGxUcmFja3MoKTtcbiAgICB0aGlzLnJlZHJhd0FsbEp1bmN0aW9ucygpO1xuICAgIHRoaXMudXBkYXRlQmF5R2xvd3MoKTtcbiAgICB0aGlzLnN5bmNBbGxDYXJQb3NpdGlvbnMoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZERpc3BsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0SHVkKHc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhckggPSB0aGlzLmlzQ29tcGFjdCA/IDQ4IDogNjI7XG4gICAgdGhpcy5odWRCYXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEJhckdmeC5maWxsU3R5bGUoMHgwYjEyMjAsIDAuOSk7XG4gICAgdGhpcy5odWRCYXJHZnguZmlsbFJlY3QoMCwgMCwgdywgYmFySCk7XG4gICAgdGhpcy5odWRCYXJHZngubGluZVN0eWxlKDIsIDB4MzM0MTU1LCAwLjkpO1xuICAgIHRoaXMuaHVkQmFyR2Z4LmxpbmVCZXR3ZWVuKDAsIGJhckgsIHcsIGJhckgpO1xuXG4gICAgLy8gTGVhdmUgdG9wLWxlZnQgYnJlYXRoaW5nIHJvb20gZm9yIGhvc3QgUGxheSBtZW51IG9uIGNvbXBhY3Qgdmlld3BvcnRzXG4gICAgY29uc3QgbGVmdFNhZmUgPSB0aGlzLmlzQ29tcGFjdCA/IDU2IDogMjA7XG4gICAgdGhpcy5zaGlmdFRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0U2FmZSwgYmFySCAqIDAuMzQpO1xuXG4gICAgLy8gQ2VudGVyIHNjb3JlICsgY29tYm8gKyBwcmVzc3VyZSBnYXVnZVxuICAgIGNvbnN0IGNlbnRlclggPSB3ICogMC40NTtcbiAgICB0aGlzLnNjb3JlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGNlbnRlclggLSAodGhpcy5pc0NvbXBhY3QgPyA2OCA6IDk2KSwgYmFySCAqIDAuMzQpO1xuICAgIHRoaXMuY29tYm9UZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY2VudGVyWCAtICh0aGlzLmlzQ29tcGFjdCA/IDY4IDogOTYpLCBiYXJIICogMC43Mik7XG4gICAgdGhpcy5wcmVzc3VyZUxhYmVsLnNldFBvc2l0aW9uKGNlbnRlclggKyAodGhpcy5pc0NvbXBhY3QgPyA1NCA6IDg0KSwgYmFySCAqIDAuMzIpO1xuXG4gICAgLy8gUmlnaHQgY29udHJvbHM6IFNoaWVsZCwgTXV0ZSwgUGF1c2VcbiAgICBjb25zdCByaWdodE1hcmdpbiA9IDE0O1xuICAgIGNvbnN0IGJ0blNpemUgPSB0aGlzLmlzQ29tcGFjdCA/IDM4IDogNDI7XG4gICAgY29uc3QgcGF1c2VYID0gdyAtIHJpZ2h0TWFyZ2luIC0gYnRuU2l6ZSAvIDI7XG4gICAgY29uc3QgbXV0ZVggPSBwYXVzZVggLSBidG5TaXplIC0gODtcbiAgICBjb25zdCBzaGllbGRXID0gdGhpcy5pc0NvbXBhY3QgPyAxMDggOiAxMzQ7XG4gICAgY29uc3Qgc2hpZWxkWCA9IG11dGVYIC0gYnRuU2l6ZSAvIDIgLSAxMCAtIHNoaWVsZFcgLyAyO1xuXG4gICAgdGhpcy5wYXVzZUJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihwYXVzZVgsIGJhckggLyAyKTtcbiAgICB0aGlzLnBhdXNlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnBhdXNlQnRuQmcuZmlsbFN0eWxlKDB4MWUyOTNiLCAxKTtcbiAgICB0aGlzLnBhdXNlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5TaXplIC8gMiwgLWJ0blNpemUgLyAyLCBidG5TaXplLCBidG5TaXplLCA4KTtcbiAgICB0aGlzLnBhdXNlQnRuQmcubGluZVN0eWxlKDEuNSwgMHg0NzU1NjksIDEpO1xuICAgIHRoaXMucGF1c2VCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuU2l6ZSAvIDIsIC1idG5TaXplIC8gMiwgYnRuU2l6ZSwgYnRuU2l6ZSwgOCk7XG5cbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0UG9zaXRpb24obXV0ZVgsIGJhckggLyAyKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b25WaXN1YWwoKTtcblxuICAgIHRoaXMuc2hpZWxkQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKHNoaWVsZFgsIGJhckggLyAyKTtcbiAgICB0aGlzLnNoaWVsZEhpdFpvbmUuc2V0U2l6ZShzaGllbGRXLCA0NCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b25WaXN1YWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm11dGVCdG5CZyB8fCAhdGhpcy5tdXRlQnRuVGV4dCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ0blNpemUgPSB0aGlzLmlzQ29tcGFjdCA/IDM4IDogNDI7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kTWdyPy5pc011dGVkKCkgPz8gZmFsc2U7XG4gICAgdGhpcy5tdXRlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsU3R5bGUobXV0ZWQgPyAweDQ1MGEwYSA6IDB4MWUyOTNiLCAxKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blNpemUgLyAyLCAtYnRuU2l6ZSAvIDIsIGJ0blNpemUsIGJ0blNpemUsIDgpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmxpbmVTdHlsZSgxLjUsIG11dGVkID8gMHhlZjQ0NDQgOiAweDQ3NTU2OSwgMSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blNpemUgLyAyLCAtYnRuU2l6ZSAvIDIsIGJ0blNpemUsIGJ0blNpemUsIDgpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdPRkYnIDogJ1NGWCcpLnNldENvbG9yKG11dGVkID8gJyNmY2E1YTUnIDogJyNlMmU4ZjAnKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkRGlzcGxheSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBiYXJIID0gdGhpcy5pc0NvbXBhY3QgPyA0OCA6IDYyO1xuICAgIGNvbnN0IGxlZnRTYWZlID0gdGhpcy5pc0NvbXBhY3QgPyA1NiA6IDIwO1xuXG4gICAgdGhpcy5zaGlmdFRleHQuc2V0VGV4dChcbiAgICAgIGBTSElGVCAke1N0cmluZyh0aGlzLmNhcnNSb3V0ZWQpLnBhZFN0YXJ0KDIsICcwJyl9LyR7VEFSR0VUX1NISUZUX0NBUlN9YFxuICAgICk7XG5cbiAgICAvLyBEcmF3IGludGVncml0eSBwaXBzXG4gICAgdGhpcy5saXZlc0dmeC5jbGVhcigpO1xuICAgIGNvbnN0IHBpcFkgPSBiYXJIICogMC43MjtcbiAgICBjb25zdCBwaXBXID0gdGhpcy5pc0NvbXBhY3QgPyAxNCA6IDE4O1xuICAgIGNvbnN0IHBpcEggPSB0aGlzLmlzQ29tcGFjdCA/IDcgOiA5O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUFYX0xJVkVTOyBpKyspIHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGkgPCB0aGlzLmxpdmVzO1xuICAgICAgdGhpcy5saXZlc0dmeC5maWxsU3R5bGUoYWN0aXZlID8gMHgyMmM1NWUgOiAweDMzNDE1NSwgMSk7XG4gICAgICB0aGlzLmxpdmVzR2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0U2FmZSArIGkgKiAocGlwVyArIDUpLCBwaXBZIC0gcGlwSCAvIDIsIHBpcFcsIHBpcEgsIDMpO1xuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICB0aGlzLmxpdmVzR2Z4LmxpbmVTdHlsZSgxLCAweDg2ZWZhYywgMC45KTtcbiAgICAgICAgdGhpcy5saXZlc0dmeC5zdHJva2VSb3VuZGVkUmVjdChsZWZ0U2FmZSArIGkgKiAocGlwVyArIDUpLCBwaXBZIC0gcGlwSCAvIDIsIHBpcFcsIHBpcEgsIDMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNjb3JlICYgY29tYm9cbiAgICBjb25zdCBtdWx0ID0gTWF0aC5taW4oNSwgMSArIE1hdGguZmxvb3IodGhpcy5jb21ibyAvIDIpKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5jb21ib1RleHRcbiAgICAgIC5zZXRUZXh0KHRoaXMuY29tYm8gPj0gMiA/IGBDT01CTyAke3RoaXMuY29tYm99ICh4JHttdWx0fSlgIDogYENPTUJPIHgxYClcbiAgICAgIC5zZXRDb2xvcih0aGlzLmNvbWJvID49IDYgPyAnI2ZhY2MxNScgOiB0aGlzLmNvbWJvID49IDMgPyAnIzRhZGU4MCcgOiAnIzM4YmRmOCcpO1xuXG4gICAgLy8gUHJlc3N1cmUgZ2F1Z2UgYmFyXG4gICAgY29uc3QgY2VudGVyWCA9IHcgKiAwLjQ1O1xuICAgIGNvbnN0IGdhdWdlWCA9IGNlbnRlclggKyAodGhpcy5pc0NvbXBhY3QgPyA4IDogMjQpO1xuICAgIGNvbnN0IGdhdWdlVyA9IHRoaXMuaXNDb21wYWN0ID8gOTYgOiAxMjQ7XG4gICAgY29uc3QgZ2F1Z2VIID0gdGhpcy5pc0NvbXBhY3QgPyAxMSA6IDE0O1xuICAgIGNvbnN0IGdhdWdlWSA9IGJhckggKiAwLjY4IC0gZ2F1Z2VIIC8gMjtcblxuICAgIHRoaXMucHJlc3N1cmVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnByZXNzdXJlR2Z4LmZpbGxTdHlsZSgweDFlMjkzYiwgMSk7XG4gICAgdGhpcy5wcmVzc3VyZUdmeC5maWxsUm91bmRlZFJlY3QoZ2F1Z2VYLCBnYXVnZVksIGdhdWdlVywgZ2F1Z2VILCA2KTtcblxuICAgIGNvbnN0IGZpbGxQY3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByZXNzdXJlIC8gMTAwLCAwLCAxKTtcbiAgICBjb25zdCBmaWxsQ29sb3IgPVxuICAgICAgdGhpcy5wcmVzc3VyZSA+PSA4NSA/IDB4Zjk3MzE2IDogdGhpcy5wcmVzc3VyZSA+PSA1MCA/IDB4ZmFjYzE1IDogMHgzOGJkZjg7XG4gICAgaWYgKGZpbGxQY3QgPiAwLjAxKSB7XG4gICAgICB0aGlzLnByZXNzdXJlR2Z4LmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgICAgdGhpcy5wcmVzc3VyZUdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgIGdhdWdlWCArIDIsXG4gICAgICAgIGdhdWdlWSArIDIsXG4gICAgICAgIE1hdGgubWF4KDQsIChnYXVnZVcgLSA0KSAqIGZpbGxQY3QpLFxuICAgICAgICBnYXVnZUggLSA0LFxuICAgICAgICA0XG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLnByZXNzdXJlR2Z4LmxpbmVTdHlsZSgxLjUsIHRoaXMucHJlc3N1cmUgPj0gODUgPyAweGZkYmE3NCA6IDB4NDc1NTY5LCAxKTtcbiAgICB0aGlzLnByZXNzdXJlR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGdhdWdlWCwgZ2F1Z2VZLCBnYXVnZVcsIGdhdWdlSCwgNik7XG5cbiAgICB0aGlzLnByZXNzdXJlTGFiZWxcbiAgICAgIC5zZXRUZXh0KHRoaXMucHJlc3N1cmUgPj0gODUgPyAnT1ZFUkRSSVZFIScgOiBgUFJFU1NVUkUgJHtNYXRoLnJvdW5kKHRoaXMucHJlc3N1cmUpfSVgKVxuICAgICAgLnNldENvbG9yKHRoaXMucHJlc3N1cmUgPj0gODUgPyAnI2ZkYmE3NCcgOiAnI2NiZDVlMScpO1xuXG4gICAgLy8gU2hpZWxkIGJ1dHRvbiB2aXN1YWxcbiAgICBjb25zdCBzaGllbGRXID0gdGhpcy5pc0NvbXBhY3QgPyAxMDggOiAxMzQ7XG4gICAgY29uc3Qgc2hpZWxkSCA9IHRoaXMuaXNDb21wYWN0ID8gMzggOiA0MjtcbiAgICB0aGlzLnNoaWVsZEJ0bkJnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2hpZWxkQWN0aXZlKSB7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkJnLmZpbGxTdHlsZSgweDBlYTVlOSwgMSk7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtc2hpZWxkVyAvIDIsIC1zaGllbGRIIC8gMiwgc2hpZWxkVywgc2hpZWxkSCwgOSk7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkJnLmxpbmVTdHlsZSgyLjUsIDB4ZmVmMDhhLCAxKTtcbiAgICAgIHRoaXMuc2hpZWxkQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXNoaWVsZFcgLyAyLCAtc2hpZWxkSCAvIDIsIHNoaWVsZFcsIHNoaWVsZEgsIDkpO1xuICAgICAgdGhpcy5zaGllbGRCdG5UZXh0LnNldFRleHQoJ1NISUVMRCBBUk1FRCcpLnNldENvbG9yKCcjMDgyZjQ5Jyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNoaWVsZHMgPiAwKSB7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkJnLmZpbGxTdHlsZSgweDFkNGVkOCwgMSk7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtc2hpZWxkVyAvIDIsIC1zaGllbGRIIC8gMiwgc2hpZWxkVywgc2hpZWxkSCwgOSk7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkJnLmxpbmVTdHlsZSgyLCAweDdkZDNmYywgMSk7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1zaGllbGRXIC8gMiwgLXNoaWVsZEggLyAyLCBzaGllbGRXLCBzaGllbGRILCA5KTtcbiAgICAgIHRoaXMuc2hpZWxkQnRuVGV4dFxuICAgICAgICAuc2V0VGV4dCh0aGlzLmlzQ29tcGFjdCA/IGBTSElFTEQgKCR7dGhpcy5zaGllbGRzfSlgIDogYFNISUVMRCAoJHt0aGlzLnNoaWVsZHN9KSBbU1BDXWApXG4gICAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxMnB4JylcbiAgICAgICAgLnNldENvbG9yKCcjZTBmMmZlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hpZWxkQnRuQmcuZmlsbFN0eWxlKDB4MWUyOTNiLCAwLjkpO1xuICAgICAgdGhpcy5zaGllbGRCdG5CZy5maWxsUm91bmRlZFJlY3QoLXNoaWVsZFcgLyAyLCAtc2hpZWxkSCAvIDIsIHNoaWVsZFcsIHNoaWVsZEgsIDkpO1xuICAgICAgdGhpcy5zaGllbGRCdG5CZy5saW5lU3R5bGUoMS41LCAweDQ3NTU2OSwgMC44KTtcbiAgICAgIHRoaXMuc2hpZWxkQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXNoaWVsZFcgLyAyLCAtc2hpZWxkSCAvIDIsIHNoaWVsZFcsIHNoaWVsZEgsIDkpO1xuICAgICAgdGhpcy5zaGllbGRCdG5UZXh0LnNldFRleHQoJ1NISUVMRCAoMCknKS5zZXRDb2xvcignIzY0NzQ4YicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3QWxsVHJhY2tzKCk6IHZvaWQge1xuICAgIHRoaXMudHJhY2tCYXNlR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy50cmFja0FjdGl2ZUdmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgYWN0aXZlID0gdHJhY2VBY3RpdmVSb3V0ZSh0aGlzLmp1bmN0aW9ucyk7XG4gICAgY29uc3QgYWN0aXZlU2V0ID0gbmV3IFNldDxTZWdtZW50SWQ+KGFjdGl2ZS5zZWdtZW50cyk7XG5cbiAgICAvLyBEcmF3IGJhbGxhc3QgYmVkLCB3b29kZW4gc2xlZXBlcnMsIGFuZCB0d2luIHN0ZWVsIHJhaWxzIGZvciBldmVyeSBzZWdtZW50XG4gICAgZm9yIChjb25zdCBzZWcgb2YgVFJBQ0tfU0VHTUVOVFMpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMjI7XG4gICAgICBjb25zdCBwdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGR4OiBudW1iZXI7IGR5OiBudW1iZXIgfVtdID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIHB0cy5wdXNoKHNhbXBsZVNlZ21lbnQoc2VnLmlkLCBpIC8gc3RlcHMsIHRoaXMueWFyZCkpO1xuICAgICAgfVxuXG4gICAgICAvLyBHcmF2ZWwgdHJhY2sgYmVkXG4gICAgICB0aGlzLnRyYWNrQmFzZUdmeC5saW5lU3R5bGUoMTgsIDB4MWUyOTNiLCAwLjUyKTtcbiAgICAgIHRoaXMuc3Ryb2tlUGF0aCh0aGlzLnRyYWNrQmFzZUdmeCwgcHRzKTtcblxuICAgICAgLy8gV29vZGVuIHNsZWVwZXJzXG4gICAgICB0aGlzLnRyYWNrQmFzZUdmeC5saW5lU3R5bGUoMywgMHg1YzQwMzMsIDAuOSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkgKz0gMikge1xuICAgICAgICBjb25zdCBwID0gcHRzW2ldO1xuICAgICAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KHAuZHgsIHAuZHkpIHx8IDE7XG4gICAgICAgIGNvbnN0IG54ID0gLXAuZHkgLyBtYWc7XG4gICAgICAgIGNvbnN0IG55ID0gcC5keCAvIG1hZztcbiAgICAgICAgdGhpcy50cmFja0Jhc2VHZngubGluZUJldHdlZW4ocC54IC0gbnggKiA4LCBwLnkgLSBueSAqIDgsIHAueCArIG54ICogOCwgcC55ICsgbnkgKiA4KTtcbiAgICAgIH1cblxuICAgICAgLy8gVHdpbiBzdGVlbCByYWlsc1xuICAgICAgY29uc3QgcmFpbE9mZnNldCA9IDQuNTtcbiAgICAgIGNvbnN0IGxlZnRQdHMgPSBwdHMubWFwKChwKSA9PiB7XG4gICAgICAgIGNvbnN0IG0gPSBNYXRoLmh5cG90KHAuZHgsIHAuZHkpIHx8IDE7XG4gICAgICAgIHJldHVybiB7IHg6IHAueCAtIChwLmR5IC8gbSkgKiByYWlsT2Zmc2V0LCB5OiBwLnkgKyAocC5keCAvIG0pICogcmFpbE9mZnNldCB9O1xuICAgICAgfSk7XG4gICAgICBjb25zdCByaWdodFB0cyA9IHB0cy5tYXAoKHApID0+IHtcbiAgICAgICAgY29uc3QgbSA9IE1hdGguaHlwb3QocC5keCwgcC5keSkgfHwgMTtcbiAgICAgICAgcmV0dXJuIHsgeDogcC54ICsgKHAuZHkgLyBtKSAqIHJhaWxPZmZzZXQsIHk6IHAueSAtIChwLmR4IC8gbSkgKiByYWlsT2Zmc2V0IH07XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgaXNBY3RpdmUgPSBhY3RpdmVTZXQuaGFzKHNlZy5pZCk7XG4gICAgICB0aGlzLnRyYWNrQmFzZUdmeC5saW5lU3R5bGUoMi42LCBpc0FjdGl2ZSA/IDB4OTRhM2I4IDogMHg2NDc0OGIsIDAuOTUpO1xuICAgICAgdGhpcy5zdHJva2VQYXRoKHRoaXMudHJhY2tCYXNlR2Z4LCBsZWZ0UHRzKTtcbiAgICAgIHRoaXMuc3Ryb2tlUGF0aCh0aGlzLnRyYWNrQmFzZUdmeCwgcmlnaHRQdHMpO1xuXG4gICAgICAvLyBBY3RpdmUgcm91dGUgbmVvbiBnbG93IGd1aWRlXG4gICAgICBpZiAoaXNBY3RpdmUpIHtcbiAgICAgICAgdGhpcy50cmFja0FjdGl2ZUdmeC5saW5lU3R5bGUoNywgYWN0aXZlLmNvbG9yTnVtLCAwLjI1KTtcbiAgICAgICAgdGhpcy5zdHJva2VQYXRoKHRoaXMudHJhY2tBY3RpdmVHZngsIHB0cyk7XG4gICAgICAgIHRoaXMudHJhY2tBY3RpdmVHZngubGluZVN0eWxlKDIuNSwgYWN0aXZlLmNvbG9yTnVtLCAwLjkyKTtcbiAgICAgICAgdGhpcy5zdHJva2VQYXRoKHRoaXMudHJhY2tBY3RpdmVHZngsIHB0cyk7XG5cbiAgICAgICAgLy8gQW5pbWF0ZWQgZGlyZWN0aW9uYWwgY2hldnJvbnMgYWxvbmcgdGhlIGFjdGl2ZSBwYXRoXG4gICAgICAgIGNvbnN0IHB1bHNlT2Zmc2V0ID0gKHRoaXMuc2ltVGltZSAqIDAuNzUpICUgMTtcbiAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCAyOyBrKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gKHB1bHNlT2Zmc2V0ICsgayAqIDAuNSkgJSAxO1xuICAgICAgICAgIGNvbnN0IHB0ID0gc2FtcGxlU2VnbWVudChzZWcuaWQsIHQsIHRoaXMueWFyZCk7XG4gICAgICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihwdC5keSwgcHQuZHgpO1xuICAgICAgICAgIGNvbnN0IHNpemUgPSA2O1xuICAgICAgICAgIHRoaXMudHJhY2tBY3RpdmVHZngubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuODUpO1xuICAgICAgICAgIHRoaXMudHJhY2tBY3RpdmVHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy50cmFja0FjdGl2ZUdmeC5tb3ZlVG8oXG4gICAgICAgICAgICBwdC54IC0gTWF0aC5jb3MoYW5nIC0gMC42NSkgKiBzaXplLFxuICAgICAgICAgICAgcHQueSAtIE1hdGguc2luKGFuZyAtIDAuNjUpICogc2l6ZVxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy50cmFja0FjdGl2ZUdmeC5saW5lVG8ocHQueCwgcHQueSk7XG4gICAgICAgICAgdGhpcy50cmFja0FjdGl2ZUdmeC5saW5lVG8oXG4gICAgICAgICAgICBwdC54IC0gTWF0aC5jb3MoYW5nICsgMC42NSkgKiBzaXplLFxuICAgICAgICAgICAgcHQueSAtIE1hdGguc2luKGFuZyArIDAuNjUpICogc2l6ZVxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy50cmFja0FjdGl2ZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZVBhdGgoZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10pOiB2b2lkIHtcbiAgICBpZiAocHRzLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgZ2Z4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnZngubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgfVxuICAgIGdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0FsbEp1bmN0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0cmFjZUFjdGl2ZVJvdXRlKHRoaXMuanVuY3Rpb25zKTtcbiAgICBjb25zdCByYWRpdXMgPSB0aGlzLmlzQ29tcGFjdCA/IDE4IDogMjE7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIEpVTkNUSU9OX0lEUykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5qdW5jdGlvblZpc3VhbHNbaWRdO1xuICAgICAgY29uc3QgZGlyID0gdGhpcy5qdW5jdGlvbnNbaWRdO1xuICAgICAgY29uc3QgbmV4dFNlZ0lkID1cbiAgICAgICAgaWQgPT09ICdKMSdcbiAgICAgICAgICA/IGRpciA9PT0gJ3VwJ1xuICAgICAgICAgICAgPyAnSjFfSjInXG4gICAgICAgICAgICA6ICdKMV9KMydcbiAgICAgICAgICA6IGlkID09PSAnSjInXG4gICAgICAgICAgICA/IGRpciA9PT0gJ3VwJ1xuICAgICAgICAgICAgICA/ICdKMl9CQVkwJ1xuICAgICAgICAgICAgICA6ICdKMl9CQVkxJ1xuICAgICAgICAgICAgOiBpZCA9PT0gJ0ozJ1xuICAgICAgICAgICAgICA/IGRpciA9PT0gJ3VwJ1xuICAgICAgICAgICAgICAgID8gJ0ozX0JBWTInXG4gICAgICAgICAgICAgICAgOiAnSjNfSjQnXG4gICAgICAgICAgICAgIDogZGlyID09PSAndXAnXG4gICAgICAgICAgICAgICAgPyAnSjRfQkFZMydcbiAgICAgICAgICAgICAgICA6ICdKNF9CQVk0JztcblxuICAgICAgY29uc3Qgc2VnU2FtcGxlID0gc2FtcGxlU2VnbWVudChuZXh0U2VnSWQsIDAuMTQsIHRoaXMueWFyZCk7XG4gICAgICBjb25zdCBub2RlUG9zID0gZ2V0Tm9kZVBvcyhpZCwgdGhpcy55YXJkKTtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoc2VnU2FtcGxlLnkgLSBub2RlUG9zLnksIHNlZ1NhbXBsZS54IC0gbm9kZVBvcy54KTtcblxuICAgICAgY29uc3QgaXNPbkFjdGl2ZVBhdGggPSBhY3RpdmUuc2VnbWVudHMuaW5jbHVkZXMobmV4dFNlZ0lkKTtcbiAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGlzT25BY3RpdmVQYXRoID8gYWN0aXZlLmNvbG9yTnVtIDogMHhmNTllMGI7XG5cbiAgICAgIHZpcy5wYWRHZnguY2xlYXIoKTtcbiAgICAgIHZpcy5wYWRHZnguZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjk1KTtcbiAgICAgIHZpcy5wYWRHZnguZmlsbENpcmNsZSgwLCAwLCByYWRpdXMpO1xuICAgICAgdmlzLnBhZEdmeC5saW5lU3R5bGUoMywgcmluZ0NvbG9yLCAxKTtcbiAgICAgIHZpcy5wYWRHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHJhZGl1cyk7XG4gICAgICAvLyBPdXRlciBzdWJ0bGUgZ2xvdyByaW5nXG4gICAgICB2aXMucGFkR2Z4LmxpbmVTdHlsZSgyLCByaW5nQ29sb3IsIDAuMzIpO1xuICAgICAgdmlzLnBhZEdmeC5zdHJva2VDaXJjbGUoMCwgMCwgcmFkaXVzICsgNCk7XG5cbiAgICAgIC8vIERpcmVjdGlvbmFsIHN3aXRjaCBhcnJvd1xuICAgICAgdmlzLmFycm93R2Z4LmNsZWFyKCk7XG4gICAgICBjb25zdCB0aXBYID0gTWF0aC5jb3MoYW5nKSAqIChyYWRpdXMgLSA1KTtcbiAgICAgIGNvbnN0IHRpcFkgPSBNYXRoLnNpbihhbmcpICogKHJhZGl1cyAtIDUpO1xuICAgICAgY29uc3QgdGFpbFggPSAtTWF0aC5jb3MoYW5nKSAqIChyYWRpdXMgLSA4KTtcbiAgICAgIGNvbnN0IHRhaWxZID0gLU1hdGguc2luKGFuZykgKiAocmFkaXVzIC0gOCk7XG4gICAgICB2aXMuYXJyb3dHZngubGluZVN0eWxlKDMuNSwgMHhmZmZmZmYsIDEpO1xuICAgICAgdmlzLmFycm93R2Z4LmxpbmVCZXR3ZWVuKHRhaWxYLCB0YWlsWSwgdGlwWCwgdGlwWSk7XG5cbiAgICAgIGNvbnN0IGhlYWRMZW4gPSA3O1xuICAgICAgdmlzLmFycm93R2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICB0aXBYLFxuICAgICAgICB0aXBZLFxuICAgICAgICB0aXBYIC0gTWF0aC5jb3MoYW5nIC0gMC42KSAqIGhlYWRMZW4sXG4gICAgICAgIHRpcFkgLSBNYXRoLnNpbihhbmcgLSAwLjYpICogaGVhZExlblxuICAgICAgKTtcbiAgICAgIHZpcy5hcnJvd0dmeC5saW5lQmV0d2VlbihcbiAgICAgICAgdGlwWCxcbiAgICAgICAgdGlwWSxcbiAgICAgICAgdGlwWCAtIE1hdGguY29zKGFuZyArIDAuNikgKiBoZWFkTGVuLFxuICAgICAgICB0aXBZIC0gTWF0aC5zaW4oYW5nICsgMC42KSAqIGhlYWRMZW5cbiAgICAgICk7XG5cbiAgICAgIHZpcy5rZXlCYWRnZS5zZXRQb3NpdGlvbigwLCByYWRpdXMgKyAxMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCYXlHbG93cygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0cmFjZUFjdGl2ZVJvdXRlKHRoaXMuanVuY3Rpb25zKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNC41KTtcblxuICAgIHRoaXMuc2hpZWxkQXVyYUdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNoaWVsZEFjdGl2ZSkge1xuICAgICAgY29uc3Qgc2hpZWxkUHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDcpO1xuICAgICAgdGhpcy5iYXlWaXN1YWxzLmZvckVhY2goKGJ2KSA9PiB7XG4gICAgICAgIHRoaXMuc2hpZWxkQXVyYUdmeC5saW5lU3R5bGUoMywgMHgzOGJkZjgsIDAuNTUgKyBzaGllbGRQdWxzZSAqIDAuMzUpO1xuICAgICAgICB0aGlzLnNoaWVsZEF1cmFHZnguc3Ryb2tlQ2lyY2xlKGJ2LnNwcml0ZS54LCBidi5zcHJpdGUueSwgdGhpcy5pc0NvbXBhY3QgPyAzNCA6IDQ2KTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYmF5VmlzdWFscy5mb3JFYWNoKChidikgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gQkFZX0NPTkZJR1NbYnYuaW5kZXhdO1xuICAgICAgY29uc3QgY2QgPSB0aGlzLmJheUNvb2xkb3duc1tidi50eXBlXTtcbiAgICAgIGJ2Lmdsb3dHZnguY2xlYXIoKTtcblxuICAgICAgaWYgKGNkID4gMCkge1xuICAgICAgICAvLyBPZmZsaW5lIGNvb2xkb3duIHN0YXRlOiByZWQgd2FybmluZyByaW5nICYgZGltbWVkIGJheVxuICAgICAgICBjb25zdCBibGluayA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE0KSA+IDA7XG4gICAgICAgIGJ2LnNwcml0ZS5zZXRUaW50KDB4N2YxZDFkKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgYnYuZ2xvd0dmeC5maWxsU3R5bGUoMHhlZjQ0NDQsIGJsaW5rID8gMC4zNiA6IDAuMTYpO1xuICAgICAgICBidi5nbG93R2Z4LmZpbGxFbGxpcHNlKFxuICAgICAgICAgIGJ2LnNwcml0ZS54LFxuICAgICAgICAgIGJ2LnNwcml0ZS55ICsgOCxcbiAgICAgICAgICB0aGlzLmlzQ29tcGFjdCA/IDY4IDogOTYsXG4gICAgICAgICAgdGhpcy5pc0NvbXBhY3QgPyAzNCA6IDQ4XG4gICAgICAgICk7XG4gICAgICAgIGJ2Lmdsb3dHZngubGluZVN0eWxlKDIuNSwgMHhmODcxNzEsIGJsaW5rID8gMC45NSA6IDAuNDUpO1xuICAgICAgICBidi5nbG93R2Z4LnN0cm9rZUVsbGlwc2UoXG4gICAgICAgICAgYnYuc3ByaXRlLngsXG4gICAgICAgICAgYnYuc3ByaXRlLnkgKyA4LFxuICAgICAgICAgIHRoaXMuaXNDb21wYWN0ID8gNjggOiA5NixcbiAgICAgICAgICB0aGlzLmlzQ29tcGFjdCA/IDM0IDogNDhcbiAgICAgICAgKTtcbiAgICAgICAgYnYuY29vbGRvd25UZXh0LnNldFRleHQoYE9GRkxJTkUgJHtjZC50b0ZpeGVkKDEpfXNgKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKGJ2LmZsYXNoVGltZXIgPiAwKSB7XG4gICAgICAgICAgYnYuc3ByaXRlLnNldFRpbnQoY2ZnLmNvbG9yTnVtKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJ2LnNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgfVxuICAgICAgICBidi5jb29sZG93blRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgICAgY29uc3QgaXNUYXJnZXRlZCA9IGFjdGl2ZS5iYXlJbmRleCA9PT0gYnYuaW5kZXg7XG4gICAgICAgIGNvbnN0IGFscGhhID0gaXNUYXJnZXRlZCA/IDAuMzUgKyBwdWxzZSAqIDAuMjUgOiAwLjE0O1xuICAgICAgICBidi5nbG93R2Z4LmZpbGxTdHlsZShjZmcuY29sb3JOdW0sIGFscGhhKTtcbiAgICAgICAgYnYuZ2xvd0dmeC5maWxsRWxsaXBzZShcbiAgICAgICAgICBidi5zcHJpdGUueCxcbiAgICAgICAgICBidi5zcHJpdGUueSArIDgsXG4gICAgICAgICAgdGhpcy5pc0NvbXBhY3QgPyA2NiA6IDk0LFxuICAgICAgICAgIHRoaXMuaXNDb21wYWN0ID8gMzIgOiA0NFxuICAgICAgICApO1xuICAgICAgICBpZiAoaXNUYXJnZXRlZCkge1xuICAgICAgICAgIGJ2Lmdsb3dHZngubGluZVN0eWxlKDIuNSwgY2ZnLmNvbG9yTnVtLCAwLjg1KTtcbiAgICAgICAgICBidi5nbG93R2Z4LnN0cm9rZUVsbGlwc2UoXG4gICAgICAgICAgICBidi5zcHJpdGUueCxcbiAgICAgICAgICAgIGJ2LnNwcml0ZS55ICsgOCxcbiAgICAgICAgICAgIHRoaXMuaXNDb21wYWN0ID8gNjggOiA5NixcbiAgICAgICAgICAgIHRoaXMuaXNDb21wYWN0ID8gMzQgOiA0NlxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SYWlsY2FyKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvb2xkb3duU2V0ID0gbmV3IFNldDxSZWFjdGlvblR5cGU+KFxuICAgICAgKE9iamVjdC5rZXlzKHRoaXMuYmF5Q29vbGRvd25zKSBhcyBSZWFjdGlvblR5cGVbXSkuZmlsdGVyKFxuICAgICAgICAoaykgPT4gdGhpcy5iYXlDb29sZG93bnNba10gPiAyLjVcbiAgICAgIClcbiAgICApO1xuICAgIGNvbnN0IHJlYWN0aW9uID0gcGlja1JlYWN0aW9uKHRoaXMuY2Fyc1NwYXduZWQsIHRoaXMubGFzdFNwYXduVHlwZSwgY29vbGRvd25TZXQpO1xuICAgIHRoaXMubGFzdFNwYXduVHlwZSA9IHJlYWN0aW9uLnR5cGU7XG4gICAgdGhpcy5jYXJzU3Bhd25lZCArPSAxO1xuXG4gICAgLy8gUGVyaW9kaWMgdW5zdGFibGUgaGF6YXJkb3VzIGNhcmdvIGNhciAoZXZlcnkgfjV0aCBjYXIgc3RhcnRpbmcgYXQgIzUpXG4gICAgY29uc3QgaXNIYXphcmQgPVxuICAgICAgdGhpcy5jYXJzU3Bhd25lZCA+PSA1ICYmICh0aGlzLmNhcnNTcGF3bmVkICUgNSA9PT0gMCB8fCAodGhpcy5jYXJzU3Bhd25lZCA+IDE0ICYmIE1hdGgucmFuZG9tKCkgPCAwLjI4KSk7XG5cbiAgICBjb25zdCBjYXJTY2FsZSA9IE1hdGgubWluKDAuMzIsICh0aGlzLnlhcmQuaCAqIDAuMTMpIC8gMjU2KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsIGlzSGF6YXJkID8gJ3JhaWxjYXJfaGF6YXJkJyA6ICdyYWlsY2FyX2Jhc2UnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNjIpXG4gICAgICAuc2V0U2NhbGUoY2FyU2NhbGUpXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gRmxvYXRpbmcgaGlnaC1jb250cmFzdCBjaGVtaWNhbCBlcXVhdGlvbiB0YWcgYWJvdmUgcmFpbGNhclxuICAgIGNvbnN0IHRhZ0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMik7XG4gICAgY29uc3QgdGFnQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgcmVhY3Rpb24uZXF1YXRpb24sIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMuaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICBjb2xvcjogaXNIYXphcmQgPyAnI2VjZmNjYicgOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcGFkWCA9IDEyO1xuICAgIGNvbnN0IGRvdFN0cmlwVyA9IHJlYWN0aW9uLmNhcmdvUGF0dGVybi5sZW5ndGggKiAxMCArIDY7XG4gICAgY29uc3QgYm94VyA9IE1hdGgubWF4KDExMCwgdGFnVGV4dC53aWR0aCArIHBhZFggKiAyICsgZG90U3RyaXBXKTtcbiAgICBjb25zdCBib3hIID0gdGhpcy5pc0NvbXBhY3QgPyAyNCA6IDI4O1xuICAgIHRhZ1RleHQuc2V0UG9zaXRpb24oZG90U3RyaXBXIC8gMiAtIDIsIDApO1xuXG4gICAgdGFnQmcuZmlsbFN0eWxlKGlzSGF6YXJkID8gMHgxYTJlMDUgOiAweDBiMTIyMCwgMC45NCk7XG4gICAgdGFnQmcuZmlsbFJvdW5kZWRSZWN0KC1ib3hXIC8gMiwgLWJveEggLyAyLCBib3hXLCBib3hILCA3KTtcbiAgICB0YWdCZy5maWxsVHJpYW5nbGUoLTUsIGJveEggLyAyIC0gMSwgNSwgYm94SCAvIDIgLSAxLCAwLCBib3hIIC8gMiArIDYpO1xuICAgIHRhZ0JnLmxpbmVTdHlsZSgyLCBpc0hhemFyZCA/IDB4YTNlNjM1IDogMHgzOGJkZjgsIDAuOTUpO1xuICAgIHRhZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KC1ib3hXIC8gMiwgLWJveEggLyAyLCBib3hXLCBib3hILCA3KTtcblxuICAgIC8vIE1vbGVjdWxhciBjYXJnbyBjb2xvcmVkIGF0b20gZG90cyBvbiBsZWZ0IG9mIHRhZ1xuICAgIHJlYWN0aW9uLmNhcmdvUGF0dGVybi5mb3JFYWNoKChoZXgsIGkpID0+IHtcbiAgICAgIGNvbnN0IGNvbE51bSA9IHBhcnNlSW50KGhleC5yZXBsYWNlKCcjJywgJycpLCAxNik7XG4gICAgICB0YWdCZy5maWxsU3R5bGUoY29sTnVtLCAxKTtcbiAgICAgIHRhZ0JnLmZpbGxDaXJjbGUoLWJveFcgLyAyICsgMTEgKyBpICogMTAsIDAsIDMuNik7XG4gICAgICB0YWdCZy5saW5lU3R5bGUoMSwgMHgwZjE3MmEsIDAuOCk7XG4gICAgICB0YWdCZy5zdHJva2VDaXJjbGUoLWJveFcgLyAyICsgMTEgKyBpICogMTAsIDAsIDMuNik7XG4gICAgfSk7XG5cbiAgICBjb25zdCBoYXphcmRCYXIgPSBpc0hhemFyZCA/IHRoaXMuYWRkLmdyYXBoaWNzKCkgOiB1bmRlZmluZWQ7XG4gICAgdGFnQ29udGFpbmVyLmFkZChoYXphcmRCYXIgPyBbdGFnQmcsIHRhZ1RleHQsIGhhemFyZEJhcl0gOiBbdGFnQmcsIHRhZ1RleHRdKTtcblxuICAgIGNvbnN0IGNhcjogUmFpbGNhciA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRDYXJJZCsrLFxuICAgICAgcmVhY3Rpb24sXG4gICAgICBpc0hhemFyZCxcbiAgICAgIHNlZ21lbnQ6ICdFTlRSWV9KMScsXG4gICAgICB0OiAwLFxuICAgICAgc3BlZWRNdWx0OiBpc0hhemFyZCA/IDEuMDYgOiAxLjAsXG4gICAgICBhZ2U6IDAsXG4gICAgICBzbW9rZVRpbWVyOiAwLFxuICAgICAgbGVha2luZ1Ntb2tlOiBmYWxzZSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHRhZ0NvbnRhaW5lcixcbiAgICAgIHRhZ0JnLFxuICAgICAgdGFnVGV4dCxcbiAgICAgIGhhemFyZEJhcixcbiAgICB9O1xuXG4gICAgdGhpcy5jYXJzLnB1c2goY2FyKTtcbiAgICB0aGlzLnN5bmNDYXJQb3NpdGlvbihjYXIpO1xuXG4gICAgaWYgKGlzSGF6YXJkKSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlTdGVhbSgpO1xuICAgICAgdGhpcy5zaG93UmFkaW9NZXNzYWdlKFxuICAgICAgICAnVW5zdGFibGUgaGF6YXJkb3VzIGNhcmdvIG9uIHRoZSB0cnVuayEgUm91dGUgaXQgcXVpY2tseSBiZWZvcmUgaXQgbGVha3Mgc21va2UgYWNyb3NzIHRoZSB5YXJkISdcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQWxsQ2FyUG9zaXRpb25zKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2FyIG9mIHRoaXMuY2Fycykge1xuICAgICAgdGhpcy5zeW5jQ2FyUG9zaXRpb24oY2FyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYXJQb3NpdGlvbihjYXI6IFJhaWxjYXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYW1wbGUgPSBzYW1wbGVTZWdtZW50KGNhci5zZWdtZW50LCBjYXIudCwgdGhpcy55YXJkKTtcbiAgICBjYXIuc3ByaXRlLnNldFBvc2l0aW9uKHNhbXBsZS54LCBzYW1wbGUueSk7XG5cbiAgICAvLyBCYXNlIHJhaWxjYXIgc3ByaXRlIGZhY2VzIE5FICh1cC1yaWdodCkuIEZsaXAgaG9yaXpvbnRhbGx5IHdoZW4gbW92aW5nIGRvd24tcmlnaHQgKFNFKS5cbiAgICBjYXIuc3ByaXRlLnNldEZsaXBYKHNhbXBsZS5keSA+IDEwKTtcblxuICAgIGNvbnN0IHRhZ09mZnNldFkgPSB0aGlzLmlzQ29tcGFjdCA/IC0zMCA6IC0zODtcbiAgICBjb25zdCBoYWxmVGFnVyA9IE1hdGgubWF4KDYwLCBjYXIudGFnVGV4dC53aWR0aCAqIDAuNSArIDI4KTtcbiAgICBjb25zdCBjbGFtcGVkVGFnWCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgc2FtcGxlLngsXG4gICAgICBoYWxmVGFnVyArIDYsXG4gICAgICB0aGlzLnNjYWxlLndpZHRoIC0gaGFsZlRhZ1cgLSA2XG4gICAgKTtcbiAgICBjYXIudGFnQ29udGFpbmVyLnNldFBvc2l0aW9uKGNsYW1wZWRUYWdYLCBzYW1wbGUueSArIHRhZ09mZnNldFkpO1xuXG4gICAgaWYgKGNhci5pc0hhemFyZCAmJiBjYXIuaGF6YXJkQmFyKSB7XG4gICAgICBjYXIuaGF6YXJkQmFyLmNsZWFyKCk7XG4gICAgICBjb25zdCBwY3QgPSBQaGFzZXIuTWF0aC5DbGFtcCgxIC0gY2FyLmFnZSAvIEhBWkFSRF9MRUFLX0RFTEFZLCAwLCAxKTtcbiAgICAgIGNvbnN0IGJhclcgPSA1NDtcbiAgICAgIGNhci5oYXphcmRCYXIuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjkpO1xuICAgICAgY2FyLmhhemFyZEJhci5maWxsUmVjdCgtYmFyVyAvIDIsIDEzLCBiYXJXLCA0KTtcbiAgICAgIGNhci5oYXphcmRCYXIuZmlsbFN0eWxlKHBjdCA+IDAuMzUgPyAweGEzZTYzNSA6IDB4ZWY0NDQ0LCAxKTtcbiAgICAgIGNhci5oYXphcmRCYXIuZmlsbFJlY3QoLWJhclcgLyAyLCAxMywgYmFyVyAqIHBjdCwgNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkZXN0cm95Q2FyKGNhcjogUmFpbGNhcik6IHZvaWQge1xuICAgIGNhci5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGNhci50YWdDb250YWluZXIuZGVzdHJveSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckNhcnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FycykgdGhpcy5kZXN0cm95Q2FyKGMpO1xuICAgIHRoaXMuY2FycyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDYXJBcnJpdmFsKGNhcjogUmFpbGNhciwgYmF5SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJheUNmZyA9IEJBWV9DT05GSUdTW2JheUluZGV4XTtcbiAgICBjb25zdCBiYXlWaXMgPSB0aGlzLmJheVZpc3VhbHNbYmF5SW5kZXhdO1xuICAgIGNvbnN0IGJheVBvcyA9IHsgeDogYmF5VmlzLnNwcml0ZS54LCB5OiBiYXlWaXMuc3ByaXRlLnkgfTtcblxuICAgIGNvbnN0IGlzT2ZmbGluZSA9IHRoaXMuYmF5Q29vbGRvd25zW2JheUNmZy50eXBlXSA+IDA7XG4gICAgY29uc3QgaXNDb3JyZWN0ID0gIWlzT2ZmbGluZSAmJiBjYXIucmVhY3Rpb24udHlwZSA9PT0gYmF5Q2ZnLnR5cGU7XG5cbiAgICB0aGlzLmNhcnNSb3V0ZWQgKz0gMTtcbiAgICB0aGlzLnR5cGVTdGF0c1tjYXIucmVhY3Rpb24udHlwZV0udG90YWwgKz0gMTtcblxuICAgIGlmIChpc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuY2Fyc0NvcnJlY3QgKz0gMTtcbiAgICAgIHRoaXMudHlwZVN0YXRzW2Nhci5yZWFjdGlvbi50eXBlXS5vayArPSAxO1xuICAgICAgdGhpcy5jb21ibyArPSAxO1xuICAgICAgaWYgKHRoaXMuY29tYm8gPiB0aGlzLm1heENvbWJvKSB0aGlzLm1heENvbWJvID0gdGhpcy5jb21ibztcblxuICAgICAgY29uc3QgbXVsdCA9IE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKHRoaXMuY29tYm8gLyAyKSk7XG4gICAgICBjb25zdCBoYXphcmRCb251cyA9IGNhci5pc0hhemFyZCA/IDI1MCA6IDA7XG4gICAgICBjb25zdCBwdHMgPSAxMDAgKiBtdWx0ICsgaGF6YXJkQm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IHB0cztcblxuICAgICAgdGhpcy5wcmVzc3VyZSA9IE1hdGgubWluKDEwMCwgdGhpcy5wcmVzc3VyZSArIDIyKTtcbiAgICAgIGJheVZpcy5mbGFzaFRpbWVyID0gMC4yODtcblxuICAgICAgdGhpcy5zb3VuZE1nci5wbGF5Q29ycmVjdCh0aGlzLmNvbWJvKTtcbiAgICAgIHRoaXMuZW1pdFN0ZWFtQnVyc3QoYmF5UG9zLngsIGJheVBvcy55IC0gMTYsIDEwLCBiYXlDZmcuY29sb3JOdW0pO1xuICAgICAgdGhpcy5zcGF3blBvcHVwKFxuICAgICAgICBiYXlQb3MueCAtIDEwLFxuICAgICAgICBiYXlQb3MueSAtIDM2LFxuICAgICAgICBgKyR7cHRzfSAke2JheUNmZy5zaG9ydExhYmVsfSFgLFxuICAgICAgICBiYXlDZmcuZ2xvd0hleFxuICAgICAgKTtcblxuICAgICAgLy8gQ2xlYXJpbmcgYSBoYXphcmQgY2FyIGNsZWFycyB5YXJkIHNtb2tlIVxuICAgICAgaWYgKGNhci5pc0hhemFyZCkge1xuICAgICAgICB0aGlzLmNsZWFyU21va2UoKTtcbiAgICAgICAgdGhpcy5zaG93UmFkaW9NZXNzYWdlKCdIYXphcmQgY2FyZ28gc3RhYmlsaXplZCEgVmlzaWJpbGl0eSByZXN0b3JlZCBhY3Jvc3MgdGhlIHlhcmQuJyk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdyYW50IFByZXNzdXJlIEJvb3N0ZXIgU2hpZWxkIGV2ZXJ5IDQgY29tYm8gaGl0c1xuICAgICAgaWYgKHRoaXMuY29tYm8gPiAwICYmIHRoaXMuY29tYm8gJSA0ID09PSAwKSB7XG4gICAgICAgIGlmICh0aGlzLnNoaWVsZHMgPCAzKSB7XG4gICAgICAgICAgdGhpcy5zaGllbGRzICs9IDE7XG4gICAgICAgICAgdGhpcy5zaG93UmFkaW9NZXNzYWdlKFxuICAgICAgICAgICAgJ0NvbWJvIHBlYWtpbmchIFByZXNzdXJlIEJvb3N0ZXIgU2hpZWxkIGNoYXJnZWQgXHUyMDE0IGhpdCBTSElFTEQgdG8gcHJldmVudCBjb29sZG93bnMuJ1xuICAgICAgICAgICk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zaG93UmFkaW9NZXNzYWdlKCdQcmVzc3VyZSBnYXVnZSBwZWFraW5nISBLZWVwIHRob3NlIGp1bmN0aW9ucyBzbmFwcGluZyEnKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNvdW5kTWdyLnBsYXlXaGlzdGxlKCk7XG4gICAgICAgIHRoaXMuZW1pdFRvd2VyU3RlYW0oMTIpO1xuICAgICAgICB0aGlzLnB1bHNlV2hpc3RsZVJpbmcoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTWlzdGFrZTogd3JvbmcgYmF5IG9yIGJheSBvZmZsaW5lXG4gICAgICBpZiAodGhpcy5zaGllbGRBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5zaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5U2hpZWxkQmxvY2soKTtcbiAgICAgICAgdGhpcy5lbWl0U3RlYW1CdXJzdChiYXlQb3MueCwgYmF5UG9zLnkgLSAxMCwgMTIsIDB4MzhiZGY4KTtcbiAgICAgICAgdGhpcy5zcGF3blBvcHVwKGJheVBvcy54IC0gMTYsIGJheVBvcy55IC0gMzYsICdTSElFTEQgQUJTT1JCRUQhJywgJyM3ZGQzZmMnKTtcbiAgICAgICAgdGhpcy5zaG93UmFkaW9NZXNzYWdlKFxuICAgICAgICAgIGBQcmVzc3VyZSBTaGllbGQgYWJzb3JiZWQgdGhlIG1pc3JvdXRlISAoJHtCQVlfQllfVFlQRVtjYXIucmVhY3Rpb24udHlwZV0ubGFiZWx9IG5lZWRlZClgXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICB0aGlzLmNvbWJvID0gMDtcbiAgICAgICAgdGhpcy5wcmVzc3VyZSA9IE1hdGgubWF4KDAsIHRoaXMucHJlc3N1cmUgLSAzNSk7XG4gICAgICAgIHRoaXMuYmF5Q29vbGRvd25zW2JheUNmZy50eXBlXSA9IEJBWV9DT09MRE9XTl9TRUM7XG5cbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5QWxhcm0oKTtcbiAgICAgICAgdmlicmF0ZVB1bHNlKDQwKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwOCk7XG4gICAgICAgIHRoaXMuZW1pdFN0ZWFtQnVyc3QoYmF5UG9zLngsIGJheVBvcy55IC0gMTAsIDE0LCAweGVmNDQ0NCk7XG5cbiAgICAgICAgY29uc3QgcmVhc29uID0gaXNPZmZsaW5lXG4gICAgICAgICAgPyAnQkFZIE9GRkxJTkUhJ1xuICAgICAgICAgIDogYFdST05HISBORUVEUyAke0JBWV9CWV9UWVBFW2Nhci5yZWFjdGlvbi50eXBlXS5zaG9ydExhYmVsfWA7XG4gICAgICAgIHRoaXMuc3Bhd25Qb3B1cChiYXlQb3MueCAtIDIwLCBiYXlQb3MueSAtIDM4LCByZWFzb24sICcjZmNhNWE1Jyk7XG4gICAgICAgIHRoaXMuc2hvd1JhZGlvTWVzc2FnZShcbiAgICAgICAgICBpc09mZmxpbmVcbiAgICAgICAgICAgID8gYCR7YmF5Q2ZnLmxhYmVsfSBiYXkgaXMgb24gY29vbGRvd24hIFJvdXRlIGFyb3VuZCBvZmZsaW5lIGJheXMuYFxuICAgICAgICAgICAgOiBgV3JvbmcgYmF5ISAke2Nhci5yZWFjdGlvbi5lcXVhdGlvbn0gaXMgJHtCQVlfQllfVFlQRVtjYXIucmVhY3Rpb24udHlwZV0ubGFiZWx9LiBCYXkgY29vbGluZyBkb3duIWBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRlc3Ryb3lDYXIoY2FyKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZERpc3BsYXkoKTtcbiAgICB0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0NhckNvbGxpc2lvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgbWluRGlzdCA9IHRoaXMuaXNDb21wYWN0ID8gMzQgOiA0NjtcbiAgICBjb25zdCB0b1JlbW92ZSA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNhcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IHRoaXMuY2Fycy5sZW5ndGg7IGorKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5jYXJzW2ldO1xuICAgICAgICBjb25zdCBiID0gdGhpcy5jYXJzW2pdO1xuICAgICAgICBpZiAodG9SZW1vdmUuaGFzKGEuaWQpIHx8IHRvUmVtb3ZlLmhhcyhiLmlkKSkgY29udGludWU7XG4gICAgICAgIC8vIE9ubHkgY29sbGlkZSBpZiBvbiBzYW1lIHNlZ21lbnQgb3IgY2xvc2UgdG8gc2FtZSBqdW5jdGlvblxuICAgICAgICBpZiAoYS5zZWdtZW50ICE9PSBiLnNlZ21lbnQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChhLnNwcml0ZS54IC0gYi5zcHJpdGUueCwgYS5zcHJpdGUueSAtIGIuc3ByaXRlLnkpO1xuICAgICAgICBpZiAoZGlzdCA8IG1pbkRpc3QpIHtcbiAgICAgICAgICB0b1JlbW92ZS5hZGQoYS5pZCk7XG4gICAgICAgICAgdG9SZW1vdmUuYWRkKGIuaWQpO1xuICAgICAgICAgIGNvbnN0IG14ID0gKGEuc3ByaXRlLnggKyBiLnNwcml0ZS54KSAvIDI7XG4gICAgICAgICAgY29uc3QgbXkgPSAoYS5zcHJpdGUueSArIGIuc3ByaXRlLnkpIC8gMjtcbiAgICAgICAgICB0aGlzLmVtaXRTdGVhbUJ1cnN0KG14LCBteSwgMTYsIDB4Zjk3MzE2KTtcbiAgICAgICAgICB0aGlzLnNvdW5kTWdyLnBsYXlBbGFybSgpO1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMSk7XG4gICAgICAgICAgdGhpcy5zcGF3blBvcHVwKG14LCBteSAtIDI2LCAnUkFJTENBUiBDT0xMSVNJT04hJywgJyNmY2E1YTUnKTtcblxuICAgICAgICAgIGlmICh0aGlzLnNoaWVsZEFjdGl2ZSkge1xuICAgICAgICAgICAgdGhpcy5zaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuc2hvd1JhZGlvTWVzc2FnZSgnUHJlc3N1cmUgU2hpZWxkIGFic29yYmVkIHRoZSB0cmFjayBjb2xsaXNpb24hJyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgICAgICB0aGlzLmNvbWJvID0gMDtcbiAgICAgICAgICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1heCgwLCB0aGlzLnByZXNzdXJlIC0gNDApO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmNhcnNSb3V0ZWQgKz0gMjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0b1JlbW92ZS5zaXplID4gMCkge1xuICAgICAgdGhpcy5jYXJzID0gdGhpcy5jYXJzLmZpbHRlcigoYykgPT4ge1xuICAgICAgICBpZiAodG9SZW1vdmUuaGFzKGMuaWQpKSB7XG4gICAgICAgICAgdGhpcy5kZXN0cm95Q2FyKGMpO1xuICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy51cGRhdGVIdWREaXNwbGF5KCk7XG4gICAgICB0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tFbmRDb25kaXRpb25zKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hTaGlmdChmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNhcnNSb3V0ZWQgPj0gVEFSR0VUX1NISUZUX0NBUlMgJiYgdGhpcy5jYXJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5maW5pc2hTaGlmdCh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNoaWZ0KHdvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnNoaWZ0V29uID0gd29uO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhckNhcnMoKTtcbiAgICB0aGlzLmNsZWFyU21va2UoKTtcblxuICAgIGlmICh3b24pIHtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheVdoaXN0bGUoKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2hpZnRzQ29tcGxldGVkICs9IDE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUFsYXJtKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICBpZiAodGhpcy5tYXhDb21ibyA+IHRoaXMuc2F2ZURhdGEuYmVzdENvbWJvKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RDb21ibyA9IHRoaXMubWF4Q29tYm87XG4gICAgfVxuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIHRoaXMucmFkaW9Db250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5yZWJ1aWxkR2FtZU92ZXJPdmVybGF5KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1JhZGlvTWVzc2FnZShtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucmFkaW9Nc2dUZXh0LnNldFRleHQobXNnKTtcbiAgICB0aGlzLnJhZGlvQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5yYWRpb0NvbnRhaW5lci5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnJhZGlvSGlkZVRpbWVyID0gNS41O1xuICAgIHRoaXMuc291bmRNZ3IucGxheVJhZGlvKCk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGVhbUJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCB0aW50ID0gMHhmZmZmZmYpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHB1ZmYgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTgsIDgpLCB5ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNiwgNiksICdzb2Z0X3B1ZmYnKVxuICAgICAgICAuc2V0VGludCh0aW50KVxuICAgICAgICAuc2V0RGVwdGgoMzUpXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4yMiwgMC40NSkpXG4gICAgICAgIC5zZXRBbHBoYSgwLjg1KTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcHVmZixcbiAgICAgICAgeDogcHVmZi54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMzQsIDM0KSxcbiAgICAgICAgeTogcHVmZi55IC0gUGhhc2VyLk1hdGguQmV0d2VlbigyNCwgNTgpLFxuICAgICAgICBzY2FsZTogcHVmZi5zY2FsZSAqIDIuMSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDQyMCwgNzYwKSxcbiAgICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHB1ZmYuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VG93ZXJTdGVhbShjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IHRoaXMudG93ZXJTcHJpdGUueDtcbiAgICBjb25zdCB5ID0gdGhpcy50b3dlclNwcml0ZS55IC0gdGhpcy50b3dlclNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC44MjtcbiAgICB0aGlzLmVtaXRTdGVhbUJ1cnN0KHgsIHksIGNvdW50LCAweGZlZjljMyk7XG4gIH1cblxuICBwcml2YXRlIHB1bHNlV2hpc3RsZVJpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IHRoaXMudG93ZXJTcHJpdGUueDtcbiAgICBjb25zdCB5ID0gdGhpcy50b3dlclNwcml0ZS55IC0gdGhpcy50b3dlclNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC43ODtcbiAgICBjb25zdCBzdGF0ZSA9IHsgcjogMTAsIGE6IDAuOSB9O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzdGF0ZSxcbiAgICAgIHI6IDcyLFxuICAgICAgYTogMCxcbiAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIG9uVXBkYXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudG93ZXJXaGlzdGxlUmluZy5jbGVhcigpO1xuICAgICAgICB0aGlzLnRvd2VyV2hpc3RsZVJpbmcubGluZVN0eWxlKDMsIDB4ZmVmMDhhLCBzdGF0ZS5hKTtcbiAgICAgICAgdGhpcy50b3dlcldoaXN0bGVSaW5nLnN0cm9rZUNpcmNsZSh4LCB5LCBzdGF0ZS5yKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLnRvd2VyV2hpc3RsZVJpbmcuY2xlYXIoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TbW9rZUNsb3VkKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc21va2VDbG91ZHMubGVuZ3RoID49IDE2KSByZXR1cm47XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTgsIDE4KSwgeSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCksICdzb2Z0X3B1ZmYnKVxuICAgICAgLnNldFRpbnQoMHg2NWEzMGQpXG4gICAgICAuc2V0RGVwdGgoNDIpXG4gICAgICAuc2V0U2NhbGUodGhpcy5pc0NvbXBhY3QgPyAxLjUgOiAyLjMpXG4gICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICB0aGlzLnNtb2tlQ2xvdWRzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTYsIDIyKSxcbiAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE0LCAxMCksXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQuMiwgNi4yKSxcbiAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNDIsIDAuNTgpLFxuICAgICAgYmFzZVNjYWxlOiB0aGlzLmlzQ29tcGFjdCA/IDEuOCA6IDIuNyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTbW9rZSgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNjIG9mIHRoaXMuc21va2VDbG91ZHMpIHNjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5zbW9rZUNsb3VkcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBvcHVwKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMuaXNDb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGQxNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg1Mik7XG5cbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dDogdCwgdnk6IC0zNiwgbGlmZTogMCwgbWF4TGlmZTogMS4wNSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJQb3B1cHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9wdXBzKSBwLnRleHQuZGVzdHJveSgpO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGI/LnByZXNzZWQpKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZFtpZHhdICYmICF0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpZHhdO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMudG9nZ2xlSnVuY3Rpb24oJ0oxJyk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMSkpIHRoaXMudG9nZ2xlSnVuY3Rpb24oJ0oyJyk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMikpIHRoaXMudG9nZ2xlSnVuY3Rpb24oJ0ozJyk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMykpIHRoaXMudG9nZ2xlSnVuY3Rpb24oJ0o0Jyk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoNCkgfHwganVzdFByZXNzZWQoNSkpIHRoaXMuYWN0aXZhdGVTaGllbGQoKTtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCg5KSkgdGhpcy5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGF1c2VkKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoOSkgfHwganVzdFByZXNzZWQoMCkpIHRoaXMuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9ucyA9IHByZXNzZWQ7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIEFtYmllbnQgdG93ZXIgc3RlYW0gZXZlbiBvbiB0aXRsZSBzY3JlZW4gZm9yIGxpdmluZyB3b3JsZCBmZWVsXG4gICAgdGhpcy5hbWJpZW50U3RlYW1UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5hbWJpZW50U3RlYW1UaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmFtYmllbnRTdGVhbVRpbWVyID0gMi40O1xuICAgICAgdGhpcy5lbWl0VG93ZXJTdGVhbSgyKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW5pbWF0ZWQgY2hldnJvbnMgJiBiYXkgZ2xvd3MgY29udGludW91c2x5XG4gICAgdGhpcy5yZWRyYXdBbGxUcmFja3MoKTtcbiAgICB0aGlzLnVwZGF0ZUJheUdsb3dzKCk7XG5cbiAgICAvLyBVcGRhdGUgcG9wdXBzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wb3B1cHNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnRleHQueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSkpO1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3B1cHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAvLyBEZWNheSBwcmVzc3VyZSBzbG93bHkgd2hlbiBpZGxlXG4gICAgaWYgKHRoaXMucHJlc3N1cmUgPiAwKSB7XG4gICAgICB0aGlzLnByZXNzdXJlID0gTWF0aC5tYXgoMCwgdGhpcy5wcmVzc3VyZSAtIGR0ICogMi4yKTtcbiAgICB9XG5cbiAgICAvLyBCYXkgY29vbGRvd25zICYgZmxhc2ggdGltZXJzXG4gICAgbGV0IGh1ZERpcnR5ID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBidiBvZiB0aGlzLmJheVZpc3VhbHMpIHtcbiAgICAgIGlmIChidi5mbGFzaFRpbWVyID4gMCkgYnYuZmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIGJ2LmZsYXNoVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5iYXlDb29sZG93bnNbYnYudHlwZV0gPiAwKSB7XG4gICAgICAgIHRoaXMuYmF5Q29vbGRvd25zW2J2LnR5cGVdID0gTWF0aC5tYXgoMCwgdGhpcy5iYXlDb29sZG93bnNbYnYudHlwZV0gLSBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VwZXJ2aXNvciByYWRpbyBhdXRvLWZhZGVcbiAgICBpZiAodGhpcy5yYWRpb0hpZGVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucmFkaW9IaWRlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5yYWRpb0hpZGVUaW1lciA8PSAwLjYpIHtcbiAgICAgICAgdGhpcy5yYWRpb0NvbnRhaW5lci5zZXRBbHBoYShNYXRoLm1heCgwLCB0aGlzLnJhZGlvSGlkZVRpbWVyIC8gMC42KSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yYWRpb0hpZGVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucmFkaW9Db250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gaW5jb21pbmcgcmVhY3Rpb24gcmFpbGNhcnMgd2l0aCBmYWlyIHNwYWNpbmdcbiAgICBpZiAodGhpcy5jYXJzU3Bhd25lZCA8IFRBUkdFVF9TSElGVF9DQVJTKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgLT0gZHQ7XG4gICAgICBjb25zdCBlbnRyeUNsZWFyID0gdGhpcy5jYXJzLmV2ZXJ5KFxuICAgICAgICAoYykgPT4gYy5zZWdtZW50ICE9PSAnRU5UUllfSjEnIHx8IGMudCA+IDAuNDJcbiAgICAgICk7XG4gICAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDAgJiYgZW50cnlDbGVhcikge1xuICAgICAgICB0aGlzLnNwYXduUmFpbGNhcigpO1xuICAgICAgICBjb25zdCBjb21ib0ZhY3RvciA9IE1hdGgubWluKDAuODUsIHRoaXMuY29tYm8gKiAwLjA4KTtcbiAgICAgICAgY29uc3Qgd2F2ZUZhY3RvciA9IE1hdGgubWluKDEuMSwgdGhpcy5jYXJzU3Bhd25lZCAqIDAuMDQ1KTtcbiAgICAgICAgdGhpcy5zcGF3blRpbWVyID0gTWF0aC5tYXgoMi42LCA1LjEgLSBjb21ib0ZhY3RvciAtIHdhdmVGYWN0b3IpO1xuICAgICAgICBodWREaXJ0eSA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSByYWlsY2FycyBhbG9uZyB0aGUgc3BsaW5lIGdyYXBoXG4gICAgY29uc3QgYmFzZVB4UGVyU2VjID1cbiAgICAgICh0aGlzLnlhcmQudyAqIDAuMDgyKSAqXG4gICAgICAoMSArIE1hdGgubWluKDAuNjUsIHRoaXMuY29tYm8gKiAwLjA3NSkgKyBNYXRoLm1pbigwLjI1LCB0aGlzLmNhcnNSb3V0ZWQgKiAwLjAxKSk7XG5cbiAgICBjb25zdCBhcnJpdmVkOiB7IGNhcjogUmFpbGNhcjsgYmF5SW5kZXg6IG51bWJlciB9W10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgY2FyIG9mIHRoaXMuY2Fycykge1xuICAgICAgY2FyLmFnZSArPSBkdDtcbiAgICAgIGNvbnN0IHNlZ0xlbiA9IGdldFNlZ21lbnRMZW5ndGgoY2FyLnNlZ21lbnQsIHRoaXMueWFyZCk7XG4gICAgICBjb25zdCBzcGVlZFB4ID0gYmFzZVB4UGVyU2VjICogY2FyLnNwZWVkTXVsdDtcbiAgICAgIGNhci50ICs9IChzcGVlZFB4ICogZHQpIC8gc2VnTGVuO1xuXG4gICAgICAvLyBVbnN0YWJsZSBoYXphcmRvdXMgY2FyZ28gbGVha3MgdmlzaWJpbGl0eS1yZWR1Y2luZyBzbW9rZSBpZiBkZWxheWVkIHRvbyBsb25nXG4gICAgICBpZiAoY2FyLmlzSGF6YXJkICYmIGNhci5hZ2UgPj0gSEFaQVJEX0xFQUtfREVMQVkpIHtcbiAgICAgICAgY2FyLmxlYWtpbmdTbW9rZSA9IHRydWU7XG4gICAgICAgIGNhci5zbW9rZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAoY2FyLnNtb2tlVGltZXIgPD0gMCkge1xuICAgICAgICAgIGNhci5zbW9rZVRpbWVyID0gMC41NTtcbiAgICAgICAgICB0aGlzLnNwYXduU21va2VDbG91ZChjYXIuc3ByaXRlLngsIGNhci5zcHJpdGUueSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhci50ID49IDEpIHtcbiAgICAgICAgY29uc3Qgb3ZlcmZsb3cgPSAoY2FyLnQgLSAxKSAqIHNlZ0xlbjtcbiAgICAgICAgY29uc3QgbmV4dFNlZyA9IGdldE5leHRTZWdtZW50KGNhci5zZWdtZW50LCB0aGlzLmp1bmN0aW9ucyk7XG4gICAgICAgIGlmIChuZXh0U2VnKSB7XG4gICAgICAgICAgY2FyLnNlZ21lbnQgPSBuZXh0U2VnO1xuICAgICAgICAgIGNvbnN0IG5leHRMZW4gPSBnZXRTZWdtZW50TGVuZ3RoKG5leHRTZWcsIHRoaXMueWFyZCk7XG4gICAgICAgICAgY2FyLnQgPSBNYXRoLm1pbigwLjk5LCBvdmVyZmxvdyAvIG5leHRMZW4pO1xuICAgICAgICAgIHRoaXMuc3luY0NhclBvc2l0aW9uKGNhcik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0QmF5ID0gU0VHTUVOVF9NQVBbY2FyLnNlZ21lbnRdLnRhcmdldEJheUluZGV4ID8/IDA7XG4gICAgICAgICAgYXJyaXZlZC5wdXNoKHsgY2FyLCBiYXlJbmRleDogdGFyZ2V0QmF5IH0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN5bmNDYXJQb3NpdGlvbihjYXIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByb2Nlc3MgYmF5IGFycml2YWxzXG4gICAgaWYgKGFycml2ZWQubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgYXJyaXZlZElkcyA9IG5ldyBTZXQoYXJyaXZlZC5tYXAoKGEpID0+IGEuY2FyLmlkKSk7XG4gICAgICB0aGlzLmNhcnMgPSB0aGlzLmNhcnMuZmlsdGVyKChjKSA9PiAhYXJyaXZlZElkcy5oYXMoYy5pZCkpO1xuICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGFycml2ZWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDYXJBcnJpdmFsKGl0ZW0uY2FyLCBpdGVtLmJheUluZGV4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBjYXItdG8tY2FyIGNvbGxpc2lvbnNcbiAgICB0aGlzLmNoZWNrQ2FyQ29sbGlzaW9ucygpO1xuXG4gICAgLy8gVXBkYXRlIGRyaWZ0aW5nIGhhemFyZG91cyBzbW9rZSBjbG91ZHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zbW9rZUNsb3Vkcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc2MgPSB0aGlzLnNtb2tlQ2xvdWRzW2ldO1xuICAgICAgc2MubGlmZSArPSBkdDtcbiAgICAgIHNjLnNwcml0ZS54ICs9IHNjLnZ4ICogZHQ7XG4gICAgICBzYy5zcHJpdGUueSArPSBzYy52eSAqIGR0O1xuICAgICAgY29uc3QgdCA9IHNjLmxpZmUgLyBzYy5tYXhMaWZlO1xuICAgICAgY29uc3QgZmFkZUluID0gTWF0aC5taW4oMSwgdCAqIDQpO1xuICAgICAgY29uc3QgZmFkZU91dCA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLm1heCgwLCB0IC0gMC42NSkgLyAwLjM1KTtcbiAgICAgIHNjLnNwcml0ZS5zZXRBbHBoYShzYy5iYXNlQWxwaGEgKiBmYWRlSW4gKiBmYWRlT3V0KTtcbiAgICAgIHNjLnNwcml0ZS5zZXRTY2FsZShzYy5iYXNlU2NhbGUgKiAoMC43NSArIHQgKiAwLjU1KSk7XG4gICAgICBpZiAoc2MubGlmZSA+PSBzYy5tYXhMaWZlKSB7XG4gICAgICAgIHNjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc21va2VDbG91ZHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChodWREaXJ0eSB8fCBNYXRoLmZsb29yKHRoaXMuc2ltVGltZSAqIDEwKSAhPT0gTWF0aC5mbG9vcigodGhpcy5zaW1UaW1lIC0gZHQpICogMTApKSB7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZERpc3BsYXkoKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogTUFYX0xJVkVTLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBtYXhDb21ibzogdGhpcy5tYXhDb21ibyxcbiAgICAgIHByZXNzdXJlOiBNYXRoLnJvdW5kKHRoaXMucHJlc3N1cmUpLFxuICAgICAgc2hpZWxkczogdGhpcy5zaGllbGRzLFxuICAgICAgc2hpZWxkQWN0aXZlOiB0aGlzLnNoaWVsZEFjdGl2ZSxcbiAgICAgIGNhcnNSb3V0ZWQ6IHRoaXMuY2Fyc1JvdXRlZCxcbiAgICAgIGNhcnNDb3JyZWN0OiB0aGlzLmNhcnNDb3JyZWN0LFxuICAgICAgdGFyZ2V0Q2FyczogVEFSR0VUX1NISUZUX0NBUlMsXG4gICAgICBhY3RpdmVDYXJDb3VudDogdGhpcy5jYXJzLmxlbmd0aCxcbiAgICAgIHNtb2tlTGV2ZWw6IHRoaXMuc21va2VDbG91ZHMubGVuZ3RoLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHNoaWZ0V29uOiB0aGlzLnNoaWZ0V29uLFxuICAgICAganVuY3Rpb25zOiB7IC4uLnRoaXMuanVuY3Rpb25zIH0sXG4gICAgICBiYXlDb29sZG93bnM6IHsgLi4udGhpcy5iYXlDb29sZG93bnMgfSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMudG93ZXJTcHJpdGU/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy50b3dlclNwcml0ZT8ueSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICB0b2dnbGVKdW5jdGlvbihpZDogSnVuY3Rpb25JZCk6IHZvaWQge1xuICAgICAgICBzZWxmLnRvZ2dsZUp1bmN0aW9uKGlkKTtcbiAgICAgIH0sXG4gICAgICBhY3RpdmF0ZVNoaWVsZCgpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYWN0aXZhdGVTaGllbGQoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBiZ20/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIG11dGVkOiBib29sZWFuID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQ6IGJvb2xlYW4gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIGlmICh0aGlzLnNjZW5lLnNvdW5kKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmUuc291bmQpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSAodGhpcy5zY2VuZS5zb3VuZCBhcyB1bmtub3duIGFzIHsgY29udGV4dD86IEF1ZGlvQ29udGV4dCB9KS5jb250ZXh0O1xuICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnYmdtX3JlZmluZXJ5JykpIHtcbiAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2JnbV9yZWZpbmVyeScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjI4LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gQXV0b3BsYXkgbWF5IHdhaXQgdW50aWwgbmV4dCB1c2VyIGdlc3R1cmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuc2NlbmUuc291bmQpIHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICAgIH1cbiAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXlTd2l0Y2goKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfc3dpdGNoJywgMC41NSwgMC45NSArIE1hdGgucmFuZG9tKCkgKiAwLjEyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3RlYW0oKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfc3RlYW0nLCAwLjQyLCAwLjkyICsgTWF0aC5yYW5kb20oKSAqIDAuMTYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlXaGlzdGxlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnc2Z4X3doaXN0bGUnLCAwLjUyLCAxLjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb3JyZWN0KGNvbWJvOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYXRlID0gTWF0aC5taW4oMS40NSwgMC45NiArIGNvbWJvICogMC4wNSk7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfY29ycmVjdCcsIDAuNTUsIHJhdGUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlBbGFybSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9hbGFybScsIDAuNTIsIDEuMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNoaWVsZEFybSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9zaGllbGQnLCAwLjU4LCAxLjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlTaGllbGRCbG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9zaGllbGRfYmxvY2snLCAwLjYyLCAxLjApO1xuICB9XG5cbiAgcHVibGljIHBsYXlSYWRpbygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9yYWRpbycsIDAuMzQsIDEuMCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlTZngoa2V5OiBzdHJpbmcsIHZvbHVtZTogbnVtYmVyLCByYXRlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5zY2VuZS5zb3VuZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgcmF0ZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyB0cmFuc2llbnQgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5zdG9wKCk7XG4gICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmJnbSA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCYXlDb25maWcsIFJlYWN0aW9uSXRlbSwgUmVhY3Rpb25UeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFZX0NPTkZJR1M6IEJheUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgdHlwZTogJ3N5bnRoZXNpcycsXG4gICAgbGFiZWw6ICdTWU5USEVTSVMnLFxuICAgIHNob3J0TGFiZWw6ICdTWU5USCcsXG4gICAgcGF0dGVybjogJ0EgKyBCIFx1MjE5MiBBQicsXG4gICAgY29sb3JIZXg6ICcjMjJjNTVlJyxcbiAgICBjb2xvck51bTogMHgyMmM1NWUsXG4gICAgZ2xvd0hleDogJyM4NmVmYWMnLFxuICAgIHNwcml0ZUtleTogJ2JheV9zeW50aGVzaXMnLFxuICAgIG54OiAwLjg3LFxuICAgIG55OiAwLjE3LFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgdHlwZTogJ2RlY29tcG9zaXRpb24nLFxuICAgIGxhYmVsOiAnREVDT01QT1NJVElPTicsXG4gICAgc2hvcnRMYWJlbDogJ0RFQ09NUCcsXG4gICAgcGF0dGVybjogJ0FCIFx1MjE5MiBBICsgQicsXG4gICAgY29sb3JIZXg6ICcjMDZiNmQ0JyxcbiAgICBjb2xvck51bTogMHgwNmI2ZDQsXG4gICAgZ2xvd0hleDogJyM2N2U4ZjknLFxuICAgIHNwcml0ZUtleTogJ2JheV9kZWNvbXBvc2l0aW9uJyxcbiAgICBueDogMC44NyxcbiAgICBueTogMC4zNCxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIHR5cGU6ICdzaW5nbGUnLFxuICAgIGxhYmVsOiAnU0lOR0xFIFJFUEwuJyxcbiAgICBzaG9ydExhYmVsOiAnU0lOR0xFJyxcbiAgICBwYXR0ZXJuOiAnQSArIEJDIFx1MjE5MiBBQyArIEInLFxuICAgIGNvbG9ySGV4OiAnI2Y1OWUwYicsXG4gICAgY29sb3JOdW06IDB4ZjU5ZTBiLFxuICAgIGdsb3dIZXg6ICcjZmNkMzRkJyxcbiAgICBzcHJpdGVLZXk6ICdiYXlfc2luZ2xlJyxcbiAgICBueDogMC44NyxcbiAgICBueTogMC41MSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIHR5cGU6ICdkb3VibGUnLFxuICAgIGxhYmVsOiAnRE9VQkxFIFJFUEwuJyxcbiAgICBzaG9ydExhYmVsOiAnRE9VQkxFJyxcbiAgICBwYXR0ZXJuOiAnQUIgKyBDRCBcdTIxOTIgQUQgKyBDQicsXG4gICAgY29sb3JIZXg6ICcjYzA4NGZjJyxcbiAgICBjb2xvck51bTogMHhjMDg0ZmMsXG4gICAgZ2xvd0hleDogJyNlOWQ1ZmYnLFxuICAgIHNwcml0ZUtleTogJ2JheV9kb3VibGUnLFxuICAgIG54OiAwLjg3LFxuICAgIG55OiAwLjY4LFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDQsXG4gICAgdHlwZTogJ2NvbWJ1c3Rpb24nLFxuICAgIGxhYmVsOiAnQ09NQlVTVElPTicsXG4gICAgc2hvcnRMYWJlbDogJ0NPTUJVU1QnLFxuICAgIHBhdHRlcm46ICdDeEh5ICsgT1x1MjA4MiBcdTIxOTIgQ09cdTIwODIgKyBIXHUyMDgyTycsXG4gICAgY29sb3JIZXg6ICcjZjk3MzE2JyxcbiAgICBjb2xvck51bTogMHhmOTczMTYsXG4gICAgZ2xvd0hleDogJyNmZGJhNzQnLFxuICAgIHNwcml0ZUtleTogJ2JheV9jb21idXN0aW9uJyxcbiAgICBueDogMC44NyxcbiAgICBueTogMC44NSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBCQVlfQllfVFlQRTogUmVjb3JkPFJlYWN0aW9uVHlwZSwgQmF5Q29uZmlnPiA9IHtcbiAgc3ludGhlc2lzOiBCQVlfQ09ORklHU1swXSxcbiAgZGVjb21wb3NpdGlvbjogQkFZX0NPTkZJR1NbMV0sXG4gIHNpbmdsZTogQkFZX0NPTkZJR1NbMl0sXG4gIGRvdWJsZTogQkFZX0NPTkZJR1NbM10sXG4gIGNvbWJ1c3Rpb246IEJBWV9DT05GSUdTWzRdLFxufTtcblxuLyoqXG4gKiA0MCBhdXRoZW50aWMgSGlnaCBTY2hvb2wgQ2hlbWlzdHJ5IChHOVx1MjAxM0cxMSkgcmVhY3Rpb25zIGFjcm9zcyBhbGwgNSBjbGFzc2lmaWNhdGlvbnMuXG4gKiBDYXJnbyBwYXR0ZXJuIGRvdHMgcmVwcmVzZW50IGdlbmVyaWMgZWxlbWVudCBncm91cHMgKG5vdCBiYXkgY29sb3JzKSBzbyBwbGF5ZXJzXG4gKiBjbGFzc2lmeSB1c2luZyBjaGVtaWNhbCByZWFjdGlvbiBwYXR0ZXJucyByYXRoZXIgdGhhbiBzaW1wbGUgY29sb3IgbWF0Y2hpbmcuXG4gKi9cbmV4cG9ydCBjb25zdCBSRUFDVElPTl9CQU5LOiBSZWFjdGlvbkl0ZW1bXSA9IFtcbiAgLy8gU1lOVEhFU0lTIChBICsgQiAtPiBBQilcbiAgeyBpZDogJ3N5bjEnLCBlcXVhdGlvbjogJzJIXHUyMDgyICsgT1x1MjA4MiBcdTIxOTIgMkhcdTIwODJPJywgdHlwZTogJ3N5bnRoZXNpcycsIHRpZXI6IDEsIGNhcmdvUGF0dGVybjogWycjMzhiZGY4JywgJyNmYjcxODUnXSB9LFxuICB7IGlkOiAnc3luMicsIGVxdWF0aW9uOiAnMk5hICsgQ2xcdTIwODIgXHUyMTkyIDJOYUNsJywgdHlwZTogJ3N5bnRoZXNpcycsIHRpZXI6IDEsIGNhcmdvUGF0dGVybjogWycjZTJlOGYwJywgJyNhM2U2MzUnXSB9LFxuICB7IGlkOiAnc3luMycsIGVxdWF0aW9uOiAnMk1nICsgT1x1MjA4MiBcdTIxOTIgMk1nTycsIHR5cGU6ICdzeW50aGVzaXMnLCB0aWVyOiAxLCBjYXJnb1BhdHRlcm46IFsnI2NiZDVlMScsICcjZmI3MTg1J10gfSxcbiAgeyBpZDogJ3N5bjQnLCBlcXVhdGlvbjogJ05cdTIwODIgKyAzSFx1MjA4MiBcdTIxOTIgMk5IXHUyMDgzJywgdHlwZTogJ3N5bnRoZXNpcycsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjNjBhNWZhJywgJyMzOGJkZjgnXSB9LFxuICB7IGlkOiAnc3luNScsIGVxdWF0aW9uOiAnNEZlICsgM09cdTIwODIgXHUyMTkyIDJGZVx1MjA4Mk9cdTIwODMnLCB0eXBlOiAnc3ludGhlc2lzJywgdGllcjogMiwgY2FyZ29QYXR0ZXJuOiBbJyNmYjkyM2MnLCAnI2ZiNzE4NSddIH0sXG4gIHsgaWQ6ICdzeW42JywgZXF1YXRpb246ICdTICsgT1x1MjA4MiBcdTIxOTIgU09cdTIwODInLCB0eXBlOiAnc3ludGhlc2lzJywgdGllcjogMSwgY2FyZ29QYXR0ZXJuOiBbJyNmYWNjMTUnLCAnI2ZiNzE4NSddIH0sXG4gIHsgaWQ6ICdzeW43JywgZXF1YXRpb246ICdDYU8gKyBIXHUyMDgyTyBcdTIxOTIgQ2EoT0gpXHUyMDgyJywgdHlwZTogJ3N5bnRoZXNpcycsIHRpZXI6IDMsIGNhcmdvUGF0dGVybjogWycjOTRhM2I4JywgJyMzOGJkZjgnXSB9LFxuICB7IGlkOiAnc3luOCcsIGVxdWF0aW9uOiAnMksgKyBCclx1MjA4MiBcdTIxOTIgMktCcicsIHR5cGU6ICdzeW50aGVzaXMnLCB0aWVyOiAyLCBjYXJnb1BhdHRlcm46IFsnI2M0YjVmZCcsICcjZjg3MTcxJ10gfSxcblxuICAvLyBERUNPTVBPU0lUSU9OIChBQiAtPiBBICsgQilcbiAgeyBpZDogJ2RlYzEnLCBlcXVhdGlvbjogJzJLQ2xPXHUyMDgzIFx1MjE5MiAyS0NsICsgM09cdTIwODInLCB0eXBlOiAnZGVjb21wb3NpdGlvbicsIHRpZXI6IDEsIGNhcmdvUGF0dGVybjogWycjZTJlOGYwJywgJyNmYjcxODUnXSB9LFxuICB7IGlkOiAnZGVjMicsIGVxdWF0aW9uOiAnMkhcdTIwODJPXHUyMDgyIFx1MjE5MiAySFx1MjA4Mk8gKyBPXHUyMDgyJywgdHlwZTogJ2RlY29tcG9zaXRpb24nLCB0aWVyOiAxLCBjYXJnb1BhdHRlcm46IFsnIzM4YmRmOCcsICcjZmI3MTg1J10gfSxcbiAgeyBpZDogJ2RlYzMnLCBlcXVhdGlvbjogJ0NhQ09cdTIwODMgXHUyMTkyIENhTyArIENPXHUyMDgyJywgdHlwZTogJ2RlY29tcG9zaXRpb24nLCB0aWVyOiAxLCBjYXJnb1BhdHRlcm46IFsnI2NiZDVlMScsICcjOTRhM2I4J10gfSxcbiAgeyBpZDogJ2RlYzQnLCBlcXVhdGlvbjogJzJIZ08gXHUyMTkyIDJIZyArIE9cdTIwODInLCB0eXBlOiAnZGVjb21wb3NpdGlvbicsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjOTRhM2I4JywgJyNmYjcxODUnXSB9LFxuICB7IGlkOiAnZGVjNScsIGVxdWF0aW9uOiAnMkhcdTIwODJPIFx1MjE5MiAySFx1MjA4MiArIE9cdTIwODInLCB0eXBlOiAnZGVjb21wb3NpdGlvbicsIHRpZXI6IDEsIGNhcmdvUGF0dGVybjogWycjMzhiZGY4JywgJyNmYjcxODUnXSB9LFxuICB7IGlkOiAnZGVjNicsIGVxdWF0aW9uOiAnMk5hTlx1MjA4MyBcdTIxOTIgMk5hICsgM05cdTIwODInLCB0eXBlOiAnZGVjb21wb3NpdGlvbicsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjZTJlOGYwJywgJyM2MGE1ZmEnXSB9LFxuICB7IGlkOiAnZGVjNycsIGVxdWF0aW9uOiAnTkhcdTIwODROT1x1MjA4MyBcdTIxOTIgTlx1MjA4Mk8gKyAySFx1MjA4Mk8nLCB0eXBlOiAnZGVjb21wb3NpdGlvbicsIHRpZXI6IDMsIGNhcmdvUGF0dGVybjogWycjNjBhNWZhJywgJyMzOGJkZjgnXSB9LFxuICB7IGlkOiAnZGVjOCcsIGVxdWF0aW9uOiAnMkFnXHUyMDgyTyBcdTIxOTIgNEFnICsgT1x1MjA4MicsIHR5cGU6ICdkZWNvbXBvc2l0aW9uJywgdGllcjogMiwgY2FyZ29QYXR0ZXJuOiBbJyNlMmU4ZjAnLCAnI2ZiNzE4NSddIH0sXG5cbiAgLy8gU0lOR0xFIFJFUExBQ0VNRU5UIChBICsgQkMgLT4gQUMgKyBCKVxuICB7IGlkOiAnc25nMScsIGVxdWF0aW9uOiAnWm4gKyAySENsIFx1MjE5MiBabkNsXHUyMDgyICsgSFx1MjA4MicsIHR5cGU6ICdzaW5nbGUnLCB0aWVyOiAxLCBjYXJnb1BhdHRlcm46IFsnIzk0YTNiOCcsICcjYTNlNjM1JywgJyMzOGJkZjgnXSB9LFxuICB7IGlkOiAnc25nMicsIGVxdWF0aW9uOiAnRmUgKyBDdVNPXHUyMDg0IFx1MjE5MiBGZVNPXHUyMDg0ICsgQ3UnLCB0eXBlOiAnc2luZ2xlJywgdGllcjogMSwgY2FyZ29QYXR0ZXJuOiBbJyNmYjkyM2MnLCAnIzM4YmRmOCcsICcjZmFjYzE1J10gfSxcbiAgeyBpZDogJ3NuZzMnLCBlcXVhdGlvbjogJ01nICsgMkhDbCBcdTIxOTIgTWdDbFx1MjA4MiArIEhcdTIwODInLCB0eXBlOiAnc2luZ2xlJywgdGllcjogMSwgY2FyZ29QYXR0ZXJuOiBbJyNjYmQ1ZTEnLCAnI2EzZTYzNScsICcjMzhiZGY4J10gfSxcbiAgeyBpZDogJ3NuZzQnLCBlcXVhdGlvbjogJzJOYSArIDJIXHUyMDgyTyBcdTIxOTIgMk5hT0ggKyBIXHUyMDgyJywgdHlwZTogJ3NpbmdsZScsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjZTJlOGYwJywgJyMzOGJkZjgnLCAnI2ZiNzE4NSddIH0sXG4gIHsgaWQ6ICdzbmc1JywgZXF1YXRpb246ICdDbFx1MjA4MiArIDJLQnIgXHUyMTkyIDJLQ2wgKyBCclx1MjA4MicsIHR5cGU6ICdzaW5nbGUnLCB0aWVyOiAyLCBjYXJnb1BhdHRlcm46IFsnI2EzZTYzNScsICcjYzRiNWZkJywgJyNmODcxNzEnXSB9LFxuICB7IGlkOiAnc25nNicsIGVxdWF0aW9uOiAnQ3UgKyAyQWdOT1x1MjA4MyBcdTIxOTIgQ3UoTk9cdTIwODMpXHUyMDgyICsgMkFnJywgdHlwZTogJ3NpbmdsZScsIHRpZXI6IDMsIGNhcmdvUGF0dGVybjogWycjZmI5MjNjJywgJyNlMmU4ZjAnLCAnIzYwYTVmYSddIH0sXG4gIHsgaWQ6ICdzbmc3JywgZXF1YXRpb246ICcyQWwgKyAzQ3VDbFx1MjA4MiBcdTIxOTIgMkFsQ2xcdTIwODMgKyAzQ3UnLCB0eXBlOiAnc2luZ2xlJywgdGllcjogMiwgY2FyZ29QYXR0ZXJuOiBbJyNjYmQ1ZTEnLCAnI2ZiOTIzYycsICcjYTNlNjM1J10gfSxcbiAgeyBpZDogJ3NuZzgnLCBlcXVhdGlvbjogJ1puICsgQ3VTT1x1MjA4NCBcdTIxOTIgWm5TT1x1MjA4NCArIEN1JywgdHlwZTogJ3NpbmdsZScsIHRpZXI6IDEsIGNhcmdvUGF0dGVybjogWycjOTRhM2I4JywgJyMzOGJkZjgnLCAnI2ZhY2MxNSddIH0sXG5cbiAgLy8gRE9VQkxFIFJFUExBQ0VNRU5UIChBQiArIENEIC0+IEFEICsgQ0IpXG4gIHsgaWQ6ICdkYmwxJywgZXF1YXRpb246ICdBZ05PXHUyMDgzICsgTmFDbCBcdTIxOTIgQWdDbCArIE5hTk9cdTIwODMnLCB0eXBlOiAnZG91YmxlJywgdGllcjogMSwgY2FyZ29QYXR0ZXJuOiBbJyNlMmU4ZjAnLCAnIzYwYTVmYScsICcjYTNlNjM1J10gfSxcbiAgeyBpZDogJ2RibDInLCBlcXVhdGlvbjogJ0hDbCArIE5hT0ggXHUyMTkyIE5hQ2wgKyBIXHUyMDgyTycsIHR5cGU6ICdkb3VibGUnLCB0aWVyOiAxLCBjYXJnb1BhdHRlcm46IFsnIzM4YmRmOCcsICcjYTNlNjM1JywgJyNmYjcxODUnXSB9LFxuICB7IGlkOiAnZGJsMycsIGVxdWF0aW9uOiAnQmFDbFx1MjA4MiArIE5hXHUyMDgyU09cdTIwODQgXHUyMTkyIEJhU09cdTIwODQgKyAyTmFDbCcsIHR5cGU6ICdkb3VibGUnLCB0aWVyOiAyLCBjYXJnb1BhdHRlcm46IFsnI2NiZDVlMScsICcjYTNlNjM1JywgJyNmYWNjMTUnXSB9LFxuICB7IGlkOiAnZGJsNCcsIGVxdWF0aW9uOiAnUGIoTk9cdTIwODMpXHUyMDgyICsgMktJIFx1MjE5MiBQYklcdTIwODIgKyAyS05PXHUyMDgzJywgdHlwZTogJ2RvdWJsZScsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjOTRhM2I4JywgJyNjNGI1ZmQnLCAnI2ZhY2MxNSddIH0sXG4gIHsgaWQ6ICdkYmw1JywgZXF1YXRpb246ICdOYVx1MjA4MkNPXHUyMDgzICsgQ2FDbFx1MjA4MiBcdTIxOTIgQ2FDT1x1MjA4MyArIDJOYUNsJywgdHlwZTogJ2RvdWJsZScsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjZTJlOGYwJywgJyM5NGEzYjgnLCAnI2EzZTYzNSddIH0sXG4gIHsgaWQ6ICdkYmw2JywgZXF1YXRpb246ICdGZUNsXHUyMDgzICsgM05hT0ggXHUyMTkyIEZlKE9IKVx1MjA4MyArIDNOYUNsJywgdHlwZTogJ2RvdWJsZScsIHRpZXI6IDMsIGNhcmdvUGF0dGVybjogWycjZmI5MjNjJywgJyNhM2U2MzUnLCAnIzM4YmRmOCddIH0sXG4gIHsgaWQ6ICdkYmw3JywgZXF1YXRpb246ICdDdVNPXHUyMDg0ICsgMk5hT0ggXHUyMTkyIEN1KE9IKVx1MjA4MiArIE5hXHUyMDgyU09cdTIwODQnLCB0eXBlOiAnZG91YmxlJywgdGllcjogMywgY2FyZ29QYXR0ZXJuOiBbJyMzOGJkZjgnLCAnI2ZhY2MxNScsICcjZTJlOGYwJ10gfSxcbiAgeyBpZDogJ2RibDgnLCBlcXVhdGlvbjogJ0tPSCArIEhOT1x1MjA4MyBcdTIxOTIgS05PXHUyMDgzICsgSFx1MjA4Mk8nLCB0eXBlOiAnZG91YmxlJywgdGllcjogMSwgY2FyZ29QYXR0ZXJuOiBbJyNjNGI1ZmQnLCAnI2ZiNzE4NScsICcjNjBhNWZhJ10gfSxcblxuICAvLyBDT01CVVNUSU9OIChDeEh5ICsgTzIgLT4gQ08yICsgSDJPKVxuICB7IGlkOiAnY21iMScsIGVxdWF0aW9uOiAnQ0hcdTIwODQgKyAyT1x1MjA4MiBcdTIxOTIgQ09cdTIwODIgKyAySFx1MjA4Mk8nLCB0eXBlOiAnY29tYnVzdGlvbicsIHRpZXI6IDEsIGNhcmdvUGF0dGVybjogWycjNjQ3NDhiJywgJyMzOGJkZjgnLCAnI2ZiNzE4NSddIH0sXG4gIHsgaWQ6ICdjbWIyJywgZXF1YXRpb246ICdDXHUyMDgzSFx1MjA4OCArIDVPXHUyMDgyIFx1MjE5MiAzQ09cdTIwODIgKyA0SFx1MjA4Mk8nLCB0eXBlOiAnY29tYnVzdGlvbicsIHRpZXI6IDEsIGNhcmdvUGF0dGVybjogWycjNjQ3NDhiJywgJyMzOGJkZjgnLCAnI2ZiNzE4NSddIH0sXG4gIHsgaWQ6ICdjbWIzJywgZXF1YXRpb246ICcyQ1x1MjA4MkhcdTIwODYgKyA3T1x1MjA4MiBcdTIxOTIgNENPXHUyMDgyICsgNkhcdTIwODJPJywgdHlwZTogJ2NvbWJ1c3Rpb24nLCB0aWVyOiAyLCBjYXJnb1BhdHRlcm46IFsnIzY0NzQ4YicsICcjMzhiZGY4JywgJyNmYjcxODUnXSB9LFxuICB7IGlkOiAnY21iNCcsIGVxdWF0aW9uOiAnQ1x1MjA4MkhcdTIwODVPSCArIDNPXHUyMDgyIFx1MjE5MiAyQ09cdTIwODIgKyAzSFx1MjA4Mk8nLCB0eXBlOiAnY29tYnVzdGlvbicsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjNjQ3NDhiJywgJyNmYjcxODUnLCAnIzM4YmRmOCddIH0sXG4gIHsgaWQ6ICdjbWI1JywgZXF1YXRpb246ICcyQ1x1MjA4NEhcdTIwODFcdTIwODAgKyAxM09cdTIwODIgXHUyMTkyIDhDT1x1MjA4MiArIDEwSFx1MjA4Mk8nLCB0eXBlOiAnY29tYnVzdGlvbicsIHRpZXI6IDIsIGNhcmdvUGF0dGVybjogWycjNjQ3NDhiJywgJyMzOGJkZjgnLCAnI2ZiNzE4NSddIH0sXG4gIHsgaWQ6ICdjbWI2JywgZXF1YXRpb246ICdDXHUyMDg2SFx1MjA4MVx1MjA4Mk9cdTIwODYgKyA2T1x1MjA4MiBcdTIxOTIgNkNPXHUyMDgyICsgNkhcdTIwODJPJywgdHlwZTogJ2NvbWJ1c3Rpb24nLCB0aWVyOiAzLCBjYXJnb1BhdHRlcm46IFsnIzY0NzQ4YicsICcjMzhiZGY4JywgJyNmYjcxODUnXSB9LFxuICB7IGlkOiAnY21iNycsIGVxdWF0aW9uOiAnMkNcdTIwODJIXHUyMDgyICsgNU9cdTIwODIgXHUyMTkyIDRDT1x1MjA4MiArIDJIXHUyMDgyTycsIHR5cGU6ICdjb21idXN0aW9uJywgdGllcjogMiwgY2FyZ29QYXR0ZXJuOiBbJyM2NDc0OGInLCAnIzM4YmRmOCcsICcjZmI3MTg1J10gfSxcbiAgeyBpZDogJ2NtYjgnLCBlcXVhdGlvbjogJ0NcdTIwODVIXHUyMDgxXHUyMDgyICsgOE9cdTIwODIgXHUyMTkyIDVDT1x1MjA4MiArIDZIXHUyMDgyTycsIHR5cGU6ICdjb21idXN0aW9uJywgdGllcjogMSwgY2FyZ29QYXR0ZXJuOiBbJyM2NDc0OGInLCAnIzM4YmRmOCcsICcjZmI3MTg1J10gfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBwaWNrUmVhY3Rpb24oXG4gIHdhdmVQcm9ncmVzczogbnVtYmVyLFxuICBhdm9pZFR5cGU/OiBSZWFjdGlvblR5cGUgfCBudWxsLFxuICBleGNsdWRlQ29vbGRvd25UeXBlcz86IFNldDxSZWFjdGlvblR5cGU+XG4pOiBSZWFjdGlvbkl0ZW0ge1xuICBjb25zdCBtYXhUaWVyID0gd2F2ZVByb2dyZXNzIDwgNiA/IDEgOiB3YXZlUHJvZ3Jlc3MgPCAxNCA/IDIgOiAzO1xuICBsZXQgcG9vbCA9IFJFQUNUSU9OX0JBTksuZmlsdGVyKChyKSA9PiByLnRpZXIgPD0gbWF4VGllcik7XG4gIGlmIChleGNsdWRlQ29vbGRvd25UeXBlcyAmJiBleGNsdWRlQ29vbGRvd25UeXBlcy5zaXplID4gMCAmJiBleGNsdWRlQ29vbGRvd25UeXBlcy5zaXplIDwgNSkge1xuICAgIGNvbnN0IG9wZW5Qb29sID0gcG9vbC5maWx0ZXIoKHIpID0+ICFleGNsdWRlQ29vbGRvd25UeXBlcy5oYXMoci50eXBlKSk7XG4gICAgaWYgKG9wZW5Qb29sLmxlbmd0aCA+IDApIHBvb2wgPSBvcGVuUG9vbDtcbiAgfVxuICBpZiAoYXZvaWRUeXBlKSB7XG4gICAgY29uc3QgdmFyaWVkID0gcG9vbC5maWx0ZXIoKHIpID0+IHIudHlwZSAhPT0gYXZvaWRUeXBlKTtcbiAgICBpZiAodmFyaWVkLmxlbmd0aCA+IDApIHBvb2wgPSB2YXJpZWQ7XG4gIH1cbiAgcmV0dXJuIHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbn1cbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdtb2xlY3VsYXJfc3dpdGNoeWFyZF9zYXZlX3YxJztcbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgc2hpZnRzQ29tcGxldGVkOiAwLFxuICBiZXN0Q29tYm86IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3KSByZXR1cm4gSlNPTi5wYXJzZShyYXcpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCBmYWxsIGJhY2sgdG8gaW4tbWVtb3J5IG1hcFxuICB9XG4gIGNvbnN0IG1lbSA9IG1lbW9yeUZhbGxiYWNrLmdldChrZXkpO1xuICBpZiAobWVtKSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBKU09OLnBhcnNlKG1lbSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG51bGw7XG59XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbFNldChrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbiBzYW5kYm94ZWQgaWZyYW1lc1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBsZXQgcmF3OiB1bmtub3duID0gbnVsbDtcbiAgICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTVE9SQUdFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IHNhZmVMb2NhbEdldChTVE9SQUdFX0tFWSk7XG4gICAgfVxuICAgIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICB9XG4gICAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmJlc3RTY29yZSkpIDogMCxcbiAgICAgIHNoaWZ0c0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKG9iai5zaGlmdHNDb21wbGV0ZWQpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5zaGlmdHNDb21wbGV0ZWQpKVxuICAgICAgICA6IDAsXG4gICAgICBiZXN0Q29tYm86IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdENvbWJvKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdENvbWJvKSkgOiAwLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuOiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKGRhdGEuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoZGF0YS5iZXN0U2NvcmUpKSA6IDAsXG4gICAgc2hpZnRzQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUoZGF0YS5zaGlmdHNDb21wbGV0ZWQpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoZGF0YS5zaGlmdHNDb21wbGV0ZWQpKVxuICAgICAgOiAwLFxuICAgIGJlc3RDb21ibzogTnVtYmVyLmlzRmluaXRlKGRhdGEuYmVzdENvbWJvKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoZGF0YS5iZXN0Q29tYm8pKSA6IDAsXG4gICAgbXV0ZWQ6IEJvb2xlYW4oZGF0YS5tdXRlZCksXG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNhZmVMb2NhbFNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgc2FmZUxvY2FsU2V0KFNUT1JBR0VfS0VZLCBjbGVhbik7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0RGF0YTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU1RPUkFHRV9LRVldOiBnZXREYXRhKCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmlicmF0ZVB1bHNlKG1zOiBudW1iZXIpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgdHlwZW9mIG5hdmlnYXRvci52aWJyYXRlID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZShtcyk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgdW5zdXBwb3J0ZWQgZGV2aWNlc1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQkFZX0NPTkZJR1MgfSBmcm9tICcuLi9kYXRhL3JlYWN0aW9ucyc7XG5pbXBvcnQgeyBKdW5jdGlvbklkLCBSZWFjdGlvblR5cGUsIFN3aXRjaERpciB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgTm9kZUlkID1cbiAgfCAnRU5UUlknXG4gIHwgJ0oxJ1xuICB8ICdKMidcbiAgfCAnSjMnXG4gIHwgJ0o0J1xuICB8ICdCQVlfMCdcbiAgfCAnQkFZXzEnXG4gIHwgJ0JBWV8yJ1xuICB8ICdCQVlfMydcbiAgfCAnQkFZXzQnO1xuXG5leHBvcnQgdHlwZSBTZWdtZW50SWQgPVxuICB8ICdFTlRSWV9KMSdcbiAgfCAnSjFfSjInXG4gIHwgJ0oxX0ozJ1xuICB8ICdKMl9CQVkwJ1xuICB8ICdKMl9CQVkxJ1xuICB8ICdKM19CQVkyJ1xuICB8ICdKM19KNCdcbiAgfCAnSjRfQkFZMydcbiAgfCAnSjRfQkFZNCc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmVjMiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFRyYWNrU2VnbWVudERlZiB7XG4gIGlkOiBTZWdtZW50SWQ7XG4gIGZyb206IE5vZGVJZDtcbiAgdG86IE5vZGVJZDtcbiAgLyoqIE5vcm1hbGl6ZWQgY29udHJvbCBwb2ludCBvZmZzZXQgZm9yIHNtb290aCBCZXppZXIgY3VydmUgKi9cbiAgY3RybE54OiBudW1iZXI7XG4gIGN0cmxOeTogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwganVuY3Rpb24gYW5kIHN3aXRjaCBkaXJlY3Rpb24gdGhhdCBhY3RpdmF0ZXMgdGhpcyBicmFuY2ggKi9cbiAgcmVxdWlyZWRKdW5jdGlvbj86IHsgaWQ6IEp1bmN0aW9uSWQ7IGRpcjogU3dpdGNoRGlyIH07XG4gIC8qKiBJZiB0ZXJtaW5hbCBzZWdtZW50LCB3aGljaCBiYXkgaW5kZXggKDAuLjQpIGl0IGVudGVycyAqL1xuICB0YXJnZXRCYXlJbmRleD86IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBZYXJkUmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IEpVTkNUSU9OX0lEUzogSnVuY3Rpb25JZFtdID0gWydKMScsICdKMicsICdKMycsICdKNCddO1xuXG5leHBvcnQgY29uc3QgSlVOQ1RJT05fS0VZUzogUmVjb3JkPEp1bmN0aW9uSWQsIHN0cmluZz4gPSB7XG4gIEoxOiAnMScsXG4gIEoyOiAnMicsXG4gIEozOiAnMycsXG4gIEo0OiAnNCcsXG59O1xuXG4vKipcbiAqIE5vcm1hbGl6ZWQgbm9kZSBjb29yZGluYXRlcyB3aXRoaW4gdGhlIHBsYXlhYmxlIHlhcmQgcmVjdGFuZ2xlIFswLi4xXSB4IFswLi4xXS5cbiAqIEFycmFuZ2VkIGZvciBjbGVhbiBpc29tZXRyaWMgcmVhZGFiaWxpdHkgZnJvbSB1cHBlci1sZWZ0IHRydW5rIHRvIDUgZ2xvd2luZyBiYXlzIG9uIHRoZSByaWdodC5cbiAqL1xuZXhwb3J0IGNvbnN0IE5PREVfTk9STV9QT1M6IFJlY29yZDxOb2RlSWQsIHsgbng6IG51bWJlcjsgbnk6IG51bWJlciB9PiA9IHtcbiAgRU5UUlk6IHsgbng6IDAuMDMsIG55OiAwLjQ0IH0sXG4gIEoxOiB7IG54OiAwLjI1LCBueTogMC40NCB9LFxuICBKMjogeyBueDogMC40OCwgbnk6IDAuMjYgfSxcbiAgSjM6IHsgbng6IDAuNDYsIG55OiAwLjU5IH0sXG4gIEo0OiB7IG54OiAwLjYzLCBueTogMC43NCB9LFxuICBCQVlfMDogeyBueDogMC44MCwgbnk6IDAuMTcgfSxcbiAgQkFZXzE6IHsgbng6IDAuODAsIG55OiAwLjM0IH0sXG4gIEJBWV8yOiB7IG54OiAwLjgwLCBueTogMC41MSB9LFxuICBCQVlfMzogeyBueDogMC44MCwgbnk6IDAuNjggfSxcbiAgQkFZXzQ6IHsgbng6IDAuODAsIG55OiAwLjg1IH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFJBQ0tfU0VHTUVOVFM6IFRyYWNrU2VnbWVudERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdFTlRSWV9KMScsXG4gICAgZnJvbTogJ0VOVFJZJyxcbiAgICB0bzogJ0oxJyxcbiAgICBjdHJsTng6IDAuMTQsXG4gICAgY3RybE55OiAwLjQ0LFxuICB9LFxuICB7XG4gICAgaWQ6ICdKMV9KMicsXG4gICAgZnJvbTogJ0oxJyxcbiAgICB0bzogJ0oyJyxcbiAgICBjdHJsTng6IDAuMzUsXG4gICAgY3RybE55OiAwLjM0LFxuICAgIHJlcXVpcmVkSnVuY3Rpb246IHsgaWQ6ICdKMScsIGRpcjogJ3VwJyB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdKMV9KMycsXG4gICAgZnJvbTogJ0oxJyxcbiAgICB0bzogJ0ozJyxcbiAgICBjdHJsTng6IDAuMzUsXG4gICAgY3RybE55OiAwLjUzLFxuICAgIHJlcXVpcmVkSnVuY3Rpb246IHsgaWQ6ICdKMScsIGRpcjogJ2Rvd24nIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ0oyX0JBWTAnLFxuICAgIGZyb206ICdKMicsXG4gICAgdG86ICdCQVlfMCcsXG4gICAgY3RybE54OiAwLjYyLFxuICAgIGN0cmxOeTogMC4xNyxcbiAgICByZXF1aXJlZEp1bmN0aW9uOiB7IGlkOiAnSjInLCBkaXI6ICd1cCcgfSxcbiAgICB0YXJnZXRCYXlJbmRleDogMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnSjJfQkFZMScsXG4gICAgZnJvbTogJ0oyJyxcbiAgICB0bzogJ0JBWV8xJyxcbiAgICBjdHJsTng6IDAuNjIsXG4gICAgY3RybE55OiAwLjM0LFxuICAgIHJlcXVpcmVkSnVuY3Rpb246IHsgaWQ6ICdKMicsIGRpcjogJ2Rvd24nIH0sXG4gICAgdGFyZ2V0QmF5SW5kZXg6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ0ozX0JBWTInLFxuICAgIGZyb206ICdKMycsXG4gICAgdG86ICdCQVlfMicsXG4gICAgY3RybE54OiAwLjYyLFxuICAgIGN0cmxOeTogMC41MSxcbiAgICByZXF1aXJlZEp1bmN0aW9uOiB7IGlkOiAnSjMnLCBkaXI6ICd1cCcgfSxcbiAgICB0YXJnZXRCYXlJbmRleDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnSjNfSjQnLFxuICAgIGZyb206ICdKMycsXG4gICAgdG86ICdKNCcsXG4gICAgY3RybE54OiAwLjU0LFxuICAgIGN0cmxOeTogMC43MCxcbiAgICByZXF1aXJlZEp1bmN0aW9uOiB7IGlkOiAnSjMnLCBkaXI6ICdkb3duJyB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdKNF9CQVkzJyxcbiAgICBmcm9tOiAnSjQnLFxuICAgIHRvOiAnQkFZXzMnLFxuICAgIGN0cmxOeDogMC43MSxcbiAgICBjdHJsTnk6IDAuNjgsXG4gICAgcmVxdWlyZWRKdW5jdGlvbjogeyBpZDogJ0o0JywgZGlyOiAndXAnIH0sXG4gICAgdGFyZ2V0QmF5SW5kZXg6IDMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ0o0X0JBWTQnLFxuICAgIGZyb206ICdKNCcsXG4gICAgdG86ICdCQVlfNCcsXG4gICAgY3RybE54OiAwLjcxLFxuICAgIGN0cmxOeTogMC44NSxcbiAgICByZXF1aXJlZEp1bmN0aW9uOiB7IGlkOiAnSjQnLCBkaXI6ICdkb3duJyB9LFxuICAgIHRhcmdldEJheUluZGV4OiA0LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNFR01FTlRfTUFQOiBSZWNvcmQ8U2VnbWVudElkLCBUcmFja1NlZ21lbnREZWY+ID0gVFJBQ0tfU0VHTUVOVFMucmVkdWNlKFxuICAoYWNjLCBzZWcpID0+IHtcbiAgICBhY2Nbc2VnLmlkXSA9IHNlZztcbiAgICByZXR1cm4gYWNjO1xuICB9LFxuICB7fSBhcyBSZWNvcmQ8U2VnbWVudElkLCBUcmFja1NlZ21lbnREZWY+XG4pO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVlhcmRSZWN0KHZpZXdXOiBudW1iZXIsIHZpZXdIOiBudW1iZXIpOiBZYXJkUmVjdCB7XG4gIGNvbnN0IGlzQ29tcGFjdCA9IHZpZXdIIDwgNDgwIHx8IHZpZXdXIDwgODYwO1xuICBjb25zdCB0b3BQYWQgPSBpc0NvbXBhY3QgPyA1NCA6IDc0O1xuICBjb25zdCBib3R0b21QYWQgPSBpc0NvbXBhY3QgPyAxOCA6IDI4O1xuICBjb25zdCBzaWRlUGFkID0gaXNDb21wYWN0ID8gMTQgOiAyNDtcbiAgcmV0dXJuIHtcbiAgICB4OiBzaWRlUGFkLFxuICAgIHk6IHRvcFBhZCxcbiAgICB3OiBNYXRoLm1heCgzMjAsIHZpZXdXIC0gc2lkZVBhZCAqIDIpLFxuICAgIGg6IE1hdGgubWF4KDI0MCwgdmlld0ggLSB0b3BQYWQgLSBib3R0b21QYWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm9ybVRvV29ybGQobng6IG51bWJlciwgbnk6IG51bWJlciwgeWFyZDogWWFyZFJlY3QpOiBWZWMyIHtcbiAgcmV0dXJuIHtcbiAgICB4OiB5YXJkLnggKyBueCAqIHlhcmQudyxcbiAgICB5OiB5YXJkLnkgKyBueSAqIHlhcmQuaCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldE5vZGVQb3Mobm9kZTogTm9kZUlkLCB5YXJkOiBZYXJkUmVjdCk6IFZlYzIge1xuICBjb25zdCBuID0gTk9ERV9OT1JNX1BPU1tub2RlXTtcbiAgcmV0dXJuIG5vcm1Ub1dvcmxkKG4ubngsIG4ubnksIHlhcmQpO1xufVxuXG4vKiogRXZhbHVhdGUgcXVhZHJhdGljIEJlemllciBwb2ludCBhbmQgdGFuZ2VudCBhdCB0IGluIFswLCAxXSAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNhbXBsZVNlZ21lbnQoXG4gIHNlZ0lkOiBTZWdtZW50SWQsXG4gIHQ6IG51bWJlcixcbiAgeWFyZDogWWFyZFJlY3Rcbik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGR4OiBudW1iZXI7IGR5OiBudW1iZXIgfSB7XG4gIGNvbnN0IHNlZyA9IFNFR01FTlRfTUFQW3NlZ0lkXTtcbiAgY29uc3QgcDAgPSBnZXROb2RlUG9zKHNlZy5mcm9tLCB5YXJkKTtcbiAgY29uc3QgcDEgPSBub3JtVG9Xb3JsZChzZWcuY3RybE54LCBzZWcuY3RybE55LCB5YXJkKTtcbiAgY29uc3QgcDIgPSBnZXROb2RlUG9zKHNlZy50bywgeWFyZCk7XG4gIGNvbnN0IHUgPSAxIC0gdDtcbiAgY29uc3QgeCA9IHUgKiB1ICogcDAueCArIDIgKiB1ICogdCAqIHAxLnggKyB0ICogdCAqIHAyLng7XG4gIGNvbnN0IHkgPSB1ICogdSAqIHAwLnkgKyAyICogdSAqIHQgKiBwMS55ICsgdCAqIHQgKiBwMi55O1xuICBjb25zdCBkeCA9IDIgKiB1ICogKHAxLnggLSBwMC54KSArIDIgKiB0ICogKHAyLnggLSBwMS54KTtcbiAgY29uc3QgZHkgPSAyICogdSAqIChwMS55IC0gcDAueSkgKyAyICogdCAqIChwMi55IC0gcDEueSk7XG4gIHJldHVybiB7IHgsIHksIGR4LCBkeSB9O1xufVxuXG4vKiogQXBwcm94aW1hdGUgYXJjIGxlbmd0aCBvZiBhIHNlZ21lbnQgaW4gcGl4ZWxzICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2VnbWVudExlbmd0aChzZWdJZDogU2VnbWVudElkLCB5YXJkOiBZYXJkUmVjdCk6IG51bWJlciB7XG4gIGxldCBsZW4gPSAwO1xuICBsZXQgcHJldiA9IHNhbXBsZVNlZ21lbnQoc2VnSWQsIDAsIHlhcmQpO1xuICBjb25zdCBzdGVwcyA9IDE2O1xuICBmb3IgKGxldCBpID0gMTsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgY29uc3QgY3VyID0gc2FtcGxlU2VnbWVudChzZWdJZCwgaSAvIHN0ZXBzLCB5YXJkKTtcbiAgICBsZW4gKz0gTWF0aC5oeXBvdChjdXIueCAtIHByZXYueCwgY3VyLnkgLSBwcmV2LnkpO1xuICAgIHByZXYgPSBjdXI7XG4gIH1cbiAgcmV0dXJuIE1hdGgubWF4KDEsIGxlbik7XG59XG5cbi8qKiBEZXRlcm1pbmUgdGhlIG5leHQgc2VnbWVudCB3aGVuIHJlYWNoaW5nIHRoZSBlbmQgb2YgYHNlZ0lkYCBnaXZlbiBqdW5jdGlvbiBzd2l0Y2hlcyAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldE5leHRTZWdtZW50KFxuICBzZWdJZDogU2VnbWVudElkLFxuICBqdW5jdGlvbnM6IFJlY29yZDxKdW5jdGlvbklkLCBTd2l0Y2hEaXI+XG4pOiBTZWdtZW50SWQgfCBudWxsIHtcbiAgY29uc3Qgc2VnID0gU0VHTUVOVF9NQVBbc2VnSWRdO1xuICBzd2l0Y2ggKHNlZy50bykge1xuICAgIGNhc2UgJ0oxJzpcbiAgICAgIHJldHVybiBqdW5jdGlvbnMuSjEgPT09ICd1cCcgPyAnSjFfSjInIDogJ0oxX0ozJztcbiAgICBjYXNlICdKMic6XG4gICAgICByZXR1cm4ganVuY3Rpb25zLkoyID09PSAndXAnID8gJ0oyX0JBWTAnIDogJ0oyX0JBWTEnO1xuICAgIGNhc2UgJ0ozJzpcbiAgICAgIHJldHVybiBqdW5jdGlvbnMuSjMgPT09ICd1cCcgPyAnSjNfQkFZMicgOiAnSjNfSjQnO1xuICAgIGNhc2UgJ0o0JzpcbiAgICAgIHJldHVybiBqdW5jdGlvbnMuSjQgPT09ICd1cCcgPyAnSjRfQkFZMycgOiAnSjRfQkFZNCc7XG4gICAgZGVmYXVsdDpcbiAgICAgIHJldHVybiBudWxsO1xuICB9XG59XG5cbi8qKiBUcmFjZSB0aGUgZnVsbCBhY3RpdmUgcm91dGUgZnJvbSBFTlRSWSB0aHJvdWdoIGN1cnJlbnQganVuY3Rpb25zIHRvIHRoZSBkZXN0aW5hdGlvbiBiYXkgKi9cbmV4cG9ydCBmdW5jdGlvbiB0cmFjZUFjdGl2ZVJvdXRlKGp1bmN0aW9uczogUmVjb3JkPEp1bmN0aW9uSWQsIFN3aXRjaERpcj4pOiB7XG4gIHNlZ21lbnRzOiBTZWdtZW50SWRbXTtcbiAgYmF5SW5kZXg6IG51bWJlcjtcbiAgYmF5VHlwZTogUmVhY3Rpb25UeXBlO1xuICBjb2xvck51bTogbnVtYmVyO1xufSB7XG4gIGNvbnN0IHNlZ21lbnRzOiBTZWdtZW50SWRbXSA9IFsnRU5UUllfSjEnXTtcbiAgbGV0IGN1cjogU2VnbWVudElkIHwgbnVsbCA9ICdFTlRSWV9KMSc7XG4gIHdoaWxlIChjdXIpIHtcbiAgICBjb25zdCBuZXh0ID0gZ2V0TmV4dFNlZ21lbnQoY3VyLCBqdW5jdGlvbnMpO1xuICAgIGlmICghbmV4dCkgYnJlYWs7XG4gICAgc2VnbWVudHMucHVzaChuZXh0KTtcbiAgICBjdXIgPSBuZXh0O1xuICB9XG4gIGNvbnN0IGxhc3RTZWcgPSBTRUdNRU5UX01BUFtzZWdtZW50c1tzZWdtZW50cy5sZW5ndGggLSAxXV07XG4gIGNvbnN0IGJheUluZGV4ID0gbGFzdFNlZy50YXJnZXRCYXlJbmRleCA/PyAwO1xuICBjb25zdCBiYXkgPSBCQVlfQ09ORklHU1tiYXlJbmRleF07XG4gIHJldHVybiB7XG4gICAgc2VnbWVudHMsXG4gICAgYmF5SW5kZXgsXG4gICAgYmF5VHlwZTogYmF5LnR5cGUsXG4gICAgY29sb3JOdW06IGJheS5jb2xvck51bSxcbiAgfTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjtBQUVaLE1BQU0sWUFBTixjQUF3QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUMxQyxjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVBLFVBQWdCO0FBQ2QsWUFBTSxFQUFFLE9BQU8sT0FBTyxJQUFJLEtBQUs7QUFDL0IsWUFBTSxRQUFRLEtBQUssSUFBSSxVQUFVLFFBQVEsR0FBRyxTQUFTLEdBQUcsS0FBSyxJQUFJLE9BQVEsRUFBRSxVQUFVLEdBQUc7QUFDeEYsWUFBTSxVQUFVLEtBQUssSUFDbEIsVUFBVSxRQUFRLElBQUksS0FBSyxTQUFTLEdBQUcsR0FBRyxHQUFHLE9BQVEsRUFDckQsVUFBVSxHQUFHLEdBQUc7QUFFbkIsV0FBSyxLQUFLLEdBQUcsWUFBWSxDQUFDLFFBQWdCO0FBQ3hDLGdCQUFRLFFBQVEsS0FBSyxJQUFJLEdBQUcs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SyxhQUFhLEtBQUssQ0FBQztBQUFBLFVBQ3RDLEdBQUcsS0FBSyxNQUFNLEtBQUssYUFBYSxLQUFLLENBQUM7QUFBQSxRQUN4QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxPQUFPO0FBQ2IsYUFBTyxPQUFPO0FBQUEsUUFDWixJQUFJLFFBQTJCO0FBQzdCLGlCQUFPLEtBQUssWUFBWTtBQUFBLFFBQzFCO0FBQUEsUUFDQSxJQUFJLFNBQXVCO0FBQ3pCLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGdCQUFNLFNBQVMsVUFBVTtBQUN6QixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssZUFBZSxNQUFNO0FBQUEsVUFDNUI7QUFBQSxRQUNGO0FBQUEsUUFDQSxRQUFjO0FBQ1osZUFBSyxVQUFVLElBQUk7QUFBQSxRQUNyQjtBQUFBLFFBQ0EsU0FBZTtBQUNiLGVBQUssVUFBVSxLQUFLO0FBQUEsUUFDdEI7QUFBQSxRQUNBLFlBQWtCO0FBQ2hCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsUUFDQSxlQUFlLElBQXNCO0FBQ25DLGVBQUssZUFBZSxFQUFFO0FBQUEsUUFDeEI7QUFBQSxRQUNBLGlCQUEwQjtBQUN4QixpQkFBTyxLQUFLLGVBQWU7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FGam1FQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixpQkFBaUI7QUFBQSxJQUNqQixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDekIsT0FBTyxPQUFPLGNBQWM7QUFBQSxNQUM1QixRQUFRLE9BQU8sZUFBZTtBQUFBLElBQ2hDO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLGVBQWU7QUFBQSxFQUNwQztBQUVBLE1BQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLE9BQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPO0FBQUEsUUFDTDtBQUFBLFFBQ0EsQ0FBQyxNQUFNO0FBQ0wsWUFBRSxlQUFlO0FBQUEsUUFDbkI7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGLENBQUM7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
