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

  // ../tmp/pf-build-phaser-shim-h5xJYg/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-h5xJYg/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      this.load.image("bg_desk", "assets/backgrounds/control_desk_bg.png");
      this.load.image("reactor_vessel", "assets/sprites/reactor_vessel.png");
      this.load.image("boron_rod", "assets/sprites/boron_rod.png");
      this.load.image("pipe_clamp", "assets/sprites/pipe_clamp.png");
      this.load.image("coolant_pipe", "assets/sprites/coolant_pipe.png");
      this.load.image("auto_balancer", "assets/sprites/auto_balancer.png");
    }
    create() {
      this.createParticleTextures();
      this.scene.start("ReactorScene");
    }
    createParticleTextures() {
      if (!this.textures.exists("fx_neutron")) {
        const tex = this.textures.createCanvas("fx_neutron", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
          grad.addColorStop(0, "rgba(255, 255, 255, 1)");
          grad.addColorStop(0.32, "rgba(120, 240, 255, 0.95)");
          grad.addColorStop(0.68, "rgba(0, 180, 255, 0.45)");
          grad.addColorStop(1, "rgba(0, 140, 255, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
      if (!this.textures.exists("fx_vapor")) {
        const tex = this.textures.createCanvas("fx_vapor", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
          grad.addColorStop(0, "rgba(225, 245, 255, 0.72)");
          grad.addColorStop(0.5, "rgba(180, 220, 240, 0.34)");
          grad.addColorStop(1, "rgba(140, 190, 220, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
        }
      }
      if (!this.textures.exists("fx_spark")) {
        const tex = this.textures.createCanvas("fx_spark", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255, 255, 230, 1)");
          grad.addColorStop(0.45, "rgba(0, 230, 255, 0.8)");
          grad.addColorStop(1, "rgba(0, 180, 255, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
    }
  };

  // src/scenes/ReactorScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_FILES = {
    chime_balance: "assets/audio/chime_balance.wav",
    error_buzz: "assets/audio/error_buzz.wav",
    pneumatic_hiss: "assets/audio/pneumatic_hiss.wav",
    leak_steam: "assets/audio/leak_steam.wav",
    coolant_flush: "assets/audio/coolant_flush.wav",
    rod_move: "assets/audio/rod_move.wav",
    warning_beep: "assets/audio/warning_beep.wav",
    shift_complete: "assets/audio/shift_complete.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var AudioController = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    humOsc = null;
    humGain = null;
    unlocked = false;
    loadingStarted = false;
    muted = false;
    lastPlayed = /* @__PURE__ */ new Map();
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgmEl && this.bgmEl.paused && !this.muted) {
          this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
          this.startReactorHum();
          if (!this.loadingStarted) {
            this.loadingStarted = true;
            this.preloadAllSfx();
          }
        }
      } catch {
      }
      try {
        const bgm = new Audio("assets/audio/reactor_bgm.mp3");
        bgm.loop = true;
        bgm.volume = this.muted ? 0 : 0.24;
        this.bgmEl = bgm;
        if (!this.muted) {
          bgm.play().catch(() => {
          });
        }
      } catch {
      }
    }
    startReactorHum() {
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 58;
        filter.type = "lowpass";
        filter.frequency.value = 140;
        gain.gain.value = this.muted ? 0 : 0.025;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        this.humOsc = osc;
        this.humGain = gain;
      } catch {
      }
    }
    preloadAllSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_FILES).forEach((key) => {
        fetch(SFX_FILES[key]).then((res) => res.ok ? res.arrayBuffer() : Promise.reject()).then((arr) => ctx.decodeAudioData(arr)).then((buf) => {
          this.buffers.set(key, buf);
        }).catch(() => {
        });
      });
    }
    updateReactorHum(kFactor, tempNorm, active) {
      if (!this.ctx || !this.humOsc || !this.humGain) return;
      const now = this.ctx.currentTime;
      const targetFreq = 52 + Math.max(0, Math.min(1.6, kFactor)) * 28 + tempNorm * 26;
      const targetGain = this.muted || !active ? 0 : 0.022 + tempNorm * 0.032;
      this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.12);
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);
    }
    play(key, volume = 0.7, minIntervalMs = 50) {
      if (this.muted || !this.ctx) return;
      const nowMs = performance.now();
      const prev = this.lastPlayed.get(key) ?? 0;
      if (nowMs - prev < minIntervalMs) return;
      this.lastPlayed.set(key, nowMs);
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.volume = muted ? 0 : 0.24;
        if (!muted && this.unlocked && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      if (this.humGain && this.ctx) {
        this.humGain.gain.setTargetAtTime(muted ? 0 : 0.022, this.ctx.currentTime, 0.08);
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };
  var audio = new AudioController();

  // src/chemistry.ts
  var EQUATION_BANK = [
    // --- ALPHA DECAY ---
    {
      id: "alpha_u238",
      category: "ALPHA DECAY",
      reactants: [{ mass: 238, atomic: 92, symbol: "U" }],
      products: [
        { mass: 234, atomic: 90, symbol: "Th" },
        { mass: 4, atomic: 2, symbol: "He", isMissing: true }
      ],
      answer: { mass: 4, atomic: 2, symbol: "He" },
      distractors: [
        { mass: 0, atomic: -1, symbol: "e" },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      hint: "Mass drops by 4, atomic number drops by 2 (\u03B1 particle)."
    },
    {
      id: "alpha_ra226",
      category: "ALPHA DECAY",
      reactants: [{ mass: 226, atomic: 88, symbol: "Ra" }],
      products: [
        { mass: 222, atomic: 86, symbol: "Rn", isMissing: true },
        { mass: 4, atomic: 2, symbol: "He" }
      ],
      answer: { mass: 222, atomic: 86, symbol: "Rn" },
      distractors: [
        { mass: 222, atomic: 87, symbol: "Fr" },
        { mass: 224, atomic: 86, symbol: "Rn" }
      ],
      hint: "226 \u2212 4 = 222 mass; 88 \u2212 2 = 86 (Radon)."
    },
    {
      id: "alpha_po210",
      category: "ALPHA DECAY",
      reactants: [{ mass: 210, atomic: 84, symbol: "Po" }],
      products: [
        { mass: 206, atomic: 82, symbol: "Pb", isMissing: true },
        { mass: 4, atomic: 2, symbol: "He" }
      ],
      answer: { mass: 206, atomic: 82, symbol: "Pb" },
      distractors: [
        { mass: 206, atomic: 83, symbol: "Bi" },
        { mass: 208, atomic: 82, symbol: "Pb" }
      ],
      hint: "210 \u2212 4 = 206 mass; 84 \u2212 2 = 82 (Lead)."
    },
    {
      id: "alpha_pu239",
      category: "ALPHA DECAY",
      reactants: [{ mass: 239, atomic: 94, symbol: "Pu" }],
      products: [
        { mass: 235, atomic: 92, symbol: "U", isMissing: true },
        { mass: 4, atomic: 2, symbol: "He" }
      ],
      answer: { mass: 235, atomic: 92, symbol: "U" },
      distractors: [
        { mass: 235, atomic: 93, symbol: "Np" },
        { mass: 237, atomic: 92, symbol: "U" }
      ],
      hint: "239 \u2212 4 = 235 mass; 94 \u2212 2 = 92 (Uranium)."
    },
    {
      id: "alpha_rn222",
      category: "ALPHA DECAY",
      reactants: [{ mass: 222, atomic: 86, symbol: "Rn" }],
      products: [
        { mass: 218, atomic: 84, symbol: "Po" },
        { mass: 4, atomic: 2, symbol: "He", isMissing: true }
      ],
      answer: { mass: 4, atomic: 2, symbol: "He" },
      distractors: [
        { mass: 4, atomic: 1, symbol: "H" },
        { mass: 2, atomic: 2, symbol: "He" }
      ],
      hint: "Missing \u0394A = 4 and \u0394Z = 2: an alpha nucleus."
    },
    // --- BETA DECAY ---
    {
      id: "beta_c14",
      category: "BETA DECAY",
      reactants: [{ mass: 14, atomic: 6, symbol: "C" }],
      products: [
        { mass: 14, atomic: 7, symbol: "N" },
        { mass: 0, atomic: -1, symbol: "e", isMissing: true }
      ],
      answer: { mass: 0, atomic: -1, symbol: "e" },
      distractors: [
        { mass: 0, atomic: 1, symbol: "e" },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      hint: "Mass stays 14; Z goes 6 \u2192 7, so emit a \u03B2\u207B electron (Z = \u22121)."
    },
    {
      id: "beta_i131",
      category: "BETA DECAY",
      reactants: [{ mass: 131, atomic: 53, symbol: "I" }],
      products: [
        { mass: 131, atomic: 54, symbol: "Xe", isMissing: true },
        { mass: 0, atomic: -1, symbol: "e" }
      ],
      answer: { mass: 131, atomic: 54, symbol: "Xe" },
      distractors: [
        { mass: 131, atomic: 52, symbol: "Te" },
        { mass: 130, atomic: 54, symbol: "Xe" }
      ],
      hint: "53 = Z + (\u22121) \u2192 Z = 54 (Xenon), mass stays 131."
    },
    {
      id: "beta_sr90",
      category: "BETA DECAY",
      reactants: [{ mass: 90, atomic: 38, symbol: "Sr" }],
      products: [
        { mass: 90, atomic: 39, symbol: "Y", isMissing: true },
        { mass: 0, atomic: -1, symbol: "e" }
      ],
      answer: { mass: 90, atomic: 39, symbol: "Y" },
      distractors: [
        { mass: 90, atomic: 37, symbol: "Rb" },
        { mass: 89, atomic: 39, symbol: "Y" }
      ],
      hint: "38 = Z \u2212 1 \u2192 Z = 39 (Yttrium), mass unchanged at 90."
    },
    {
      id: "beta_th234",
      category: "BETA DECAY",
      reactants: [{ mass: 234, atomic: 90, symbol: "Th" }],
      products: [
        { mass: 234, atomic: 91, symbol: "Pa" },
        { mass: 0, atomic: -1, symbol: "e", isMissing: true }
      ],
      answer: { mass: 0, atomic: -1, symbol: "e" },
      distractors: [
        { mass: 4, atomic: 2, symbol: "He" },
        { mass: 0, atomic: 1, symbol: "e" }
      ],
      hint: "90 = 91 + (\u22121); beta-minus decay emits \u2070\u208B\u2081e."
    },
    {
      id: "beta_co60",
      category: "BETA DECAY",
      reactants: [{ mass: 60, atomic: 27, symbol: "Co" }],
      products: [
        { mass: 60, atomic: 28, symbol: "Ni", isMissing: true },
        { mass: 0, atomic: -1, symbol: "e" }
      ],
      answer: { mass: 60, atomic: 28, symbol: "Ni" },
      distractors: [
        { mass: 60, atomic: 26, symbol: "Fe" },
        { mass: 59, atomic: 28, symbol: "Ni" }
      ],
      hint: "27 \u2212 (\u22121) = 28 (Nickel), mass stays 60."
    },
    // --- NEUTRON FISSION ---
    {
      id: "fission_u235_ba_kr",
      category: "NEUTRON FISSION",
      reactants: [
        { mass: 235, atomic: 92, symbol: "U" },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      products: [
        { mass: 141, atomic: 56, symbol: "Ba" },
        { mass: 92, atomic: 36, symbol: "Kr" },
        { mass: 1, atomic: 0, symbol: "n", coeff: 3, isMissing: true }
      ],
      answer: { mass: 1, atomic: 0, symbol: "n", coeff: 3 },
      distractors: [
        { mass: 1, atomic: 0, symbol: "n", coeff: 2 },
        { mass: 4, atomic: 2, symbol: "He" }
      ],
      hint: "Total A = 236; 141 + 92 = 233 \u2192 3 neutrons left."
    },
    {
      id: "fission_u235_xe_sr",
      category: "NEUTRON FISSION",
      reactants: [
        { mass: 235, atomic: 92, symbol: "U" },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      products: [
        { mass: 140, atomic: 54, symbol: "Xe" },
        { mass: 94, atomic: 38, symbol: "Sr" },
        { mass: 1, atomic: 0, symbol: "n", coeff: 2, isMissing: true }
      ],
      answer: { mass: 1, atomic: 0, symbol: "n", coeff: 2 },
      distractors: [
        { mass: 1, atomic: 0, symbol: "n", coeff: 3 },
        { mass: 1, atomic: 1, symbol: "H", coeff: 2 }
      ],
      hint: "Total A = 236; 140 + 94 = 234 \u2192 2 neutrons released."
    },
    {
      id: "fission_u235_missing_kr",
      category: "NEUTRON FISSION",
      reactants: [
        { mass: 235, atomic: 92, symbol: "U" },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      products: [
        { mass: 144, atomic: 56, symbol: "Ba" },
        { mass: 89, atomic: 36, symbol: "Kr", isMissing: true },
        { mass: 1, atomic: 0, symbol: "n", coeff: 3 }
      ],
      answer: { mass: 89, atomic: 36, symbol: "Kr" },
      distractors: [
        { mass: 92, atomic: 36, symbol: "Kr" },
        { mass: 89, atomic: 38, symbol: "Sr" }
      ],
      hint: "A: 236 \u2212 144 \u2212 3 = 89; Z: 92 \u2212 56 = 36 (Krypton)."
    },
    {
      id: "fission_pu239_xe_zr",
      category: "NEUTRON FISSION",
      reactants: [
        { mass: 239, atomic: 94, symbol: "Pu" },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      products: [
        { mass: 137, atomic: 54, symbol: "Xe" },
        { mass: 100, atomic: 40, symbol: "Zr" },
        { mass: 1, atomic: 0, symbol: "n", coeff: 3, isMissing: true }
      ],
      answer: { mass: 1, atomic: 0, symbol: "n", coeff: 3 },
      distractors: [
        { mass: 1, atomic: 0, symbol: "n", coeff: 1 },
        { mass: 0, atomic: -1, symbol: "e", coeff: 3 }
      ],
      hint: "Total A = 240; 137 + 100 = 237 \u2192 3 neutrons released."
    },
    // --- FUSION & CAPTURE ---
    {
      id: "fusion_dt",
      category: "FUSION & CAPTURE",
      reactants: [
        { mass: 2, atomic: 1, symbol: "H" },
        { mass: 3, atomic: 1, symbol: "H" }
      ],
      products: [
        { mass: 4, atomic: 2, symbol: "He" },
        { mass: 1, atomic: 0, symbol: "n", isMissing: true }
      ],
      answer: { mass: 1, atomic: 0, symbol: "n" },
      distractors: [
        { mass: 1, atomic: 1, symbol: "H" },
        { mass: 0, atomic: -1, symbol: "e" }
      ],
      hint: "A: 2 + 3 \u2212 4 = 1; Z: 1 + 1 \u2212 2 = 0 (1 neutron)."
    },
    {
      id: "fusion_dd",
      category: "FUSION & CAPTURE",
      reactants: [
        { mass: 2, atomic: 1, symbol: "H" },
        { mass: 2, atomic: 1, symbol: "H" }
      ],
      products: [
        { mass: 3, atomic: 2, symbol: "He", isMissing: true },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      answer: { mass: 3, atomic: 2, symbol: "He" },
      distractors: [
        { mass: 4, atomic: 2, symbol: "He" },
        { mass: 3, atomic: 1, symbol: "H" }
      ],
      hint: "A: 4 \u2212 1 = 3; Z: 1 + 1 = 2 (Helium-3)."
    },
    {
      id: "capture_n14",
      category: "FUSION & CAPTURE",
      reactants: [
        { mass: 14, atomic: 7, symbol: "N" },
        { mass: 4, atomic: 2, symbol: "He" }
      ],
      products: [
        { mass: 17, atomic: 8, symbol: "O" },
        { mass: 1, atomic: 1, symbol: "H", isMissing: true }
      ],
      answer: { mass: 1, atomic: 1, symbol: "H" },
      distractors: [
        { mass: 1, atomic: 0, symbol: "n" },
        { mass: 0, atomic: 1, symbol: "e" }
      ],
      hint: "A: 18 \u2212 17 = 1; Z: 9 \u2212 8 = 1 (proton / \xB9\u2081H)."
    },
    {
      id: "capture_u238",
      category: "FUSION & CAPTURE",
      reactants: [
        { mass: 238, atomic: 92, symbol: "U" },
        { mass: 1, atomic: 0, symbol: "n" }
      ],
      products: [
        { mass: 239, atomic: 92, symbol: "U", isMissing: true }
      ],
      answer: { mass: 239, atomic: 92, symbol: "U" },
      distractors: [
        { mass: 239, atomic: 93, symbol: "Np" },
        { mass: 237, atomic: 92, symbol: "U" }
      ],
      hint: "Neutron capture adds +1 to mass A, +0 to charge Z."
    }
  ];
  function buildChoices(eq, rng = Math.random) {
    const choices = [
      { term: eq.answer, isCorrect: true },
      { term: eq.distractors[0], isCorrect: false },
      { term: eq.distractors[1], isCorrect: false }
    ];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return choices;
  }
  function pickNextEquation(shift, lastId) {
    const pool = shift === 1 ? EQUATION_BANK.filter(
      (e) => e.category === "ALPHA DECAY" || e.category === "BETA DECAY" || e.id === "fission_u235_ba_kr" || e.id === "fusion_dt"
    ) : EQUATION_BANK;
    const filtered = pool.filter((e) => e.id !== lastId);
    const src = filtered.length > 0 ? filtered : pool;
    return src[Math.floor(Math.random() * src.length)];
  }
  function getConservationSummary(eq) {
    const totalA = eq.reactants.reduce((acc, r) => acc + r.mass * (r.coeff ?? 1), 0);
    const totalZ = eq.reactants.reduce((acc, r) => acc + r.atomic * (r.coeff ?? 1), 0);
    return `\u03A3A = ${totalA}   \u03A3Z = ${totalZ}`;
  }

  // src/platform.ts
  var STORAGE_KEY = "core_balance_protocol_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    bestScore: 0,
    highestShift: 1,
    totalEquations: 0,
    totalLeaksSealed: 0
  };
  function withTimeout(promise, ms, fallback) {
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(fallback);
        }
      }, ms);
      promise.then((val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      }).catch(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(fallback);
        }
      });
    });
  }
  async function loadSaveData() {
    try {
      let raw = null;
      if (window.pillowfort?.storage?.get) {
        raw = await withTimeout(window.pillowfort.storage.get(STORAGE_KEY), 600, null);
      } else {
        try {
          raw = window.localStorage.getItem(STORAGE_KEY);
        } catch {
          raw = memoryFallback.get(STORAGE_KEY) ?? null;
        }
      }
      if (!raw) return { ...DEFAULT_SAVE };
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        highestShift: typeof parsed.highestShift === "number" ? parsed.highestShift : 1,
        totalEquations: typeof parsed.totalEquations === "number" ? parsed.totalEquations : 0,
        totalLeaksSealed: typeof parsed.totalLeaksSealed === "number" ? parsed.totalLeaksSealed : 0
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function persistSaveData(data) {
    const serialized = JSON.stringify(data);
    memoryFallback.set(STORAGE_KEY, serialized);
    try {
      if (window.pillowfort?.storage?.set) {
        await withTimeout(window.pillowfort.storage.set(STORAGE_KEY, serialized), 600, void 0);
      } else {
        try {
          window.localStorage.setItem(STORAGE_KEY, serialized);
        } catch {
        }
      }
    } catch {
    }
  }
  function triggerHaptic(ms = 15) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/ReactorScene.ts
  var FONT_UI = '"Chakra Petch", sans-serif';
  var FONT_MONO = '"Space Mono", monospace';
  var VESSEL_WIN = { x0: 159 / 512, y0: 125 / 512, w: 194 / 512, h: 273 / 512 };
  var ReactorScene = class extends import_phaser2.default.Scene {
    // --- Game state ---
    screen = "title";
    score = 0;
    saveData = { ...DEFAULT_SAVE };
    shift = 1;
    shiftDuration = 60;
    shiftTimeLeft = 60;
    kFactor = 1;
    temperature = 32;
    // 0..100 (100 = meltdown)
    cityPower = 55;
    // 0..100 MW%
    gridStability = 100;
    // 0..100 (0 = blackout)
    rodDepth = 0.5;
    // 0 (raised) .. 1 (fully inserted)
    targetRodDepth = 0.5;
    coolantCooldown = 0;
    // seconds remaining
    coolantFlashTimer = 0;
    equationsSolved = 0;
    equationStreak = 0;
    leaksSealed = 0;
    activeLeakPipe = -1;
    // -1 none, 0 top/left, 1 bottom/right
    leakSeverity = 0;
    nextLeakTimer = 14;
    autoBalancerLevel = 0;
    autoBalancerEnabled = true;
    lossReason = null;
    paused = false;
    warningBeepTimer = 0;
    driftPhase = 0;
    elapsedTotal = 0;
    // --- Equation state ---
    currentEquation;
    currentChoices = [];
    eqFeedbackTimer = 0;
    eqFeedbackText = "";
    eqFeedbackColor = "#5ef2ff";
    eqSolvedPulse = 0;
    // --- Simulation entities ---
    neutrons = [];
    vapors = [];
    sparks = [];
    vaporSpawnAccum = 0;
    fissionSpawnAccum = 0;
    // --- Input state ---
    keys;
    isDraggingRod = false;
    isDraggingClamp = false;
    holdingRaise = false;
    holdingLower = false;
    clampHomePos = { x: 0, y: 0 };
    // --- Layout ---
    layout;
    resizeHandler;
    // --- Display Objects ---
    bgImage;
    bgScrim;
    deskGlassOverlay;
    // Reactor vessel & internals
    coreGlowGfx;
    coreMaskGfx;
    coreMask;
    reactorVessel;
    boronRods = [];
    rodBarGfx;
    rodSliderGfx;
    rodHandleZone;
    raiseBtnContainer;
    lowerBtnContainer;
    kMeterGfx;
    kValueText;
    kStatusText;
    // Coolant Flush Button
    coolantBtnBg;
    coolantBtnLabel;
    coolantBtnZone;
    // Auto-Balancer module
    autoPanelGfx;
    autoSprite;
    autoTitleText;
    autoStatusText;
    autoZone;
    // Coolant Pipes & Clamp
    pipePanelGfx;
    pipeSprites = [];
    leakAlertGfx;
    leakBannerText;
    clampDockGfx;
    clampDockLabel;
    pipeClamp;
    // Top HUD
    topHudGfx;
    hudShiftText;
    hudTimerText;
    hudPowerLabel;
    hudTempLabel;
    hudScoreText;
    hudMuteBtn;
    hudMuteText;
    // Right Equation Console
    eqPanelGfx;
    eqCategoryText;
    eqStreakText;
    eqHintText;
    eqFeedbackLabel;
    eqFormulaContainer;
    choiceContainers = [];
    choiceBgs = [];
    choiceZones = [];
    // Overlays (Title, Shift Complete, Game Over)
    overlayContainer;
    constructor() {
      super("ReactorScene");
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.shift = 1;
      this.shiftDuration = 60;
      this.shiftTimeLeft = 60;
      this.kFactor = 1;
      this.temperature = 30;
      this.cityPower = 55;
      this.gridStability = 100;
      this.rodDepth = 0.5;
      this.targetRodDepth = 0.5;
      this.coolantCooldown = 0;
      this.coolantFlashTimer = 0;
      this.equationsSolved = 0;
      this.equationStreak = 0;
      this.leaksSealed = 0;
      this.activeLeakPipe = -1;
      this.leakSeverity = 0;
      this.nextLeakTimer = 14;
      this.autoBalancerLevel = 0;
      this.autoBalancerEnabled = true;
      this.lossReason = null;
      this.paused = false;
      this.isDraggingRod = false;
      this.isDraggingClamp = false;
      this.holdingRaise = false;
      this.holdingLower = false;
      this.neutrons = [];
      this.vapors = [];
      this.sparks = [];
      this.boronRods = [];
      this.pipeSprites = [];
      this.choiceContainers = [];
      this.choiceBgs = [];
      this.choiceZones = [];
    }
    create() {
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      loadSaveData().then((data) => {
        this.saveData = data;
        this.refreshOverlayIfVisible();
      });
      this.buildBackground();
      this.buildTopHud();
      this.buildPipesAndClamp();
      this.buildReactorCore();
      this.buildEquationConsole();
      this.buildOverlayContainer();
      this.setupInputs();
      this.seedNeutrons(16);
      this.loadNewEquation(null);
      this.applyLayout();
      this.renderOverlay();
      this.resizeHandler = (gameSize) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.layout = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
        this.renderOverlay();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        audio.updateReactorHum(0, 0, false);
      });
      this.exposeGameHandle();
    }
    exposeGameHandle() {
      const getSnapshot = () => ({
        screen: this.screen,
        score: Math.round(this.score),
        bestScore: Math.max(this.saveData.bestScore, Math.round(this.score)),
        lives: this.screen === "gameover" ? 0 : 1,
        shift: this.shift,
        shiftTimeLeft: Number(this.shiftTimeLeft.toFixed(2)),
        shiftDuration: this.shiftDuration,
        kFactor: Number(this.kFactor.toFixed(3)),
        temperature: Number(this.temperature.toFixed(1)),
        cityPower: Number(this.cityPower.toFixed(1)),
        gridStability: Number(this.gridStability.toFixed(1)),
        rodDepth: Number(this.rodDepth.toFixed(3)),
        coolantCooldown: Number(this.coolantCooldown.toFixed(2)),
        equationsSolved: this.equationsSolved,
        equationStreak: this.equationStreak,
        leaksSealed: this.leaksSealed,
        activeLeakPipe: this.activeLeakPipe,
        leakSeverity: Number(this.leakSeverity.toFixed(2)),
        autoBalancerLevel: this.autoBalancerLevel,
        autoBalancerEnabled: this.autoBalancerEnabled,
        lossReason: this.lossReason,
        muted: audio.muted,
        player: {
          x: Math.round(this.layout?.reactorX ?? 0),
          y: Math.round(this.layout?.reactorY ?? 0),
          rodDepth: Number(this.rodDepth.toFixed(3))
        }
      });
      window.game = {
        get state() {
          return getSnapshot();
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => {
          this.startShift(1, true);
        }
      };
    }
    computeLayout(w, h) {
      const compact = w < 900 || h < 480;
      const topBarH = compact ? 44 : 56;
      const pad = compact ? 10 : 18;
      const bodyTop = topBarH + pad;
      const bodyH = Math.max(240, h - bodyTop - pad);
      const bodyMidY = bodyTop + bodyH * 0.5;
      const pipeColW = Math.max(126, Math.min(220, w * 0.19));
      const eqW = Math.max(255, Math.min(440, w * 0.365));
      const centerStart = pad + pipeColW + pad * 0.7;
      const centerEnd = w - pad - eqW - pad * 0.7;
      const centerW = Math.max(220, centerEnd - centerStart);
      const pipeX = pad + pipeColW * 0.5;
      const pipeAreaH = bodyH * 0.66;
      const pipeScale = Math.min(pipeAreaH * 0.48 / 512, pipeColW * 0.52 / 256);
      const pipeH = 512 * pipeScale;
      const pipeTopY = bodyTop + pipeH * 0.54 + (compact ? 16 : 22);
      const pipeBotY = pipeTopY + pipeH * 0.96;
      const jointCoords = [
        { x: pipeX, y: pipeTopY },
        { x: pipeX, y: pipeBotY }
      ];
      const clampDockX = pipeX;
      const clampDockY = bodyTop + bodyH - (compact ? 42 : 58);
      const clampScale = Math.min((compact ? 64 : 84) / 256, pipeColW * 0.52 / 256);
      const vesselMaxH = bodyH * (compact ? 0.66 : 0.68);
      const vesselMaxW = centerW * 0.58;
      const reactorScale = Math.min(vesselMaxH / 512, vesselMaxW / 512);
      const vesselSize = 512 * reactorScale;
      const reactorX = centerStart + centerW * 0.44;
      const reactorY = bodyTop + vesselSize * 0.5 + (compact ? 8 : 16);
      const winX = reactorX - vesselSize * 0.5 + VESSEL_WIN.x0 * vesselSize;
      const winY = reactorY - vesselSize * 0.5 + VESSEL_WIN.y0 * vesselSize;
      const winW = VESSEL_WIN.w * vesselSize;
      const winH = VESSEL_WIN.h * vesselSize;
      const rodSliderX = reactorX + vesselSize * 0.38 + (compact ? 16 : 24);
      const rodSliderTop = winY + 6;
      const rodSliderBot = winY + winH - 6;
      const bottomRowY = bodyTop + bodyH - (compact ? 34 : 44);
      const coolantBtnW = Math.min(compact ? 138 : 176, centerW * 0.54);
      const coolantBtnH = compact ? 42 : 48;
      const coolantBtnX = centerStart + coolantBtnW * 0.5 + 4;
      const coolantBtnY = bottomRowY;
      const autoX = centerEnd - (compact ? 54 : 74);
      const autoY = bottomRowY;
      const autoScale = (compact ? 48 : 64) / 256;
      const eqX = w - pad - eqW;
      const eqY = bodyTop;
      const eqH = bodyH;
      return {
        w,
        h,
        compact,
        topBarH,
        pipeX,
        pipeTopY,
        pipeBotY,
        pipeScale,
        jointCoords,
        clampDockX,
        clampDockY,
        clampScale,
        reactorX,
        reactorY,
        reactorScale,
        windowRect: { x: winX, y: winY, w: winW, h: winH },
        rodSliderX,
        rodSliderTop,
        rodSliderBot,
        coolantBtnX,
        coolantBtnY,
        coolantBtnW,
        coolantBtnH,
        autoX,
        autoY,
        autoScale,
        eqX,
        eqY,
        eqW,
        eqH
      };
    }
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "bg_desk").setOrigin(0.5, 0.5).setDepth(0);
      this.bgScrim = this.add.graphics().setDepth(1);
      this.deskGlassOverlay = this.add.graphics().setDepth(2);
    }
    buildTopHud() {
      this.topHudGfx = this.add.graphics().setDepth(30);
      this.hudShiftText = this.add.text(0, 0, "SHIFT 1", {
        fontFamily: FONT_UI,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#6ff6ff"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudTimerText = this.add.text(0, 0, "01:00", {
        fontFamily: FONT_MONO,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudPowerLabel = this.add.text(0, 0, "CITY POWER 55%", {
        fontFamily: FONT_UI,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8cf6ff"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudTempLabel = this.add.text(0, 0, "CORE TEMP 30\xB0", {
        fontFamily: FONT_UI,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd080"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: FONT_MONO,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#e8fbff"
      }).setOrigin(1, 0.5).setDepth(31);
      this.hudMuteBtn = this.add.container(0, 0).setDepth(32);
      const muteBg = this.add.graphics();
      muteBg.fillStyle(795192, 0.9);
      muteBg.lineStyle(1.5, 3525119, 0.75);
      muteBg.fillRoundedRect(-22, -16, 44, 32, 6);
      muteBg.strokeRoundedRect(-22, -16, 44, 32, 6);
      this.hudMuteText = this.add.text(0, 0, "SFX", {
        fontFamily: FONT_MONO,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#7ef4ff"
      }).setOrigin(0.5);
      const muteHit = this.add.zone(0, 0, 46, 36).setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", () => {
        audio.unlock();
        const muted = audio.toggleMute();
        this.hudMuteText.setText(muted ? "OFF" : "SFX");
        this.hudMuteText.setColor(muted ? "#ff7d7d" : "#7ef4ff");
        if (!muted) audio.play("ui_click", 0.6);
      });
      this.hudMuteBtn.add([muteBg, this.hudMuteText, muteHit]);
    }
    buildPipesAndClamp() {
      this.pipePanelGfx = this.add.graphics().setDepth(4);
      for (let i = 0; i < 2; i++) {
        const pipe = this.add.image(0, 0, "coolant_pipe").setOrigin(0.5).setDepth(8);
        this.pipeSprites.push(pipe);
      }
      this.leakAlertGfx = this.add.graphics().setDepth(16);
      this.leakBannerText = this.add.text(0, 0, "COOLANT LOOP OK", {
        fontFamily: FONT_UI,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#6df3ff",
        align: "center"
      }).setOrigin(0.5).setDepth(17);
      this.clampDockGfx = this.add.graphics().setDepth(7);
      this.clampDockLabel = this.add.text(0, 0, "PIPE CLAMP", {
        fontFamily: FONT_UI,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffbe55"
      }).setOrigin(0.5).setDepth(9);
      this.pipeClamp = this.add.image(0, 0, "pipe_clamp").setOrigin(0.5).setDepth(28).setInteractive({ useHandCursor: true });
      this.pipeClamp.on("pointerdown", (pointer) => {
        audio.unlock();
        if (this.screen !== "playing") return;
        this.isDraggingClamp = true;
        this.pipeClamp.setDepth(42);
        this.pipeClamp.setPosition(pointer.x, pointer.y);
        audio.play("ui_click", 0.5);
      });
    }
    buildReactorCore() {
      this.coreGlowGfx = this.add.graphics().setDepth(6);
      this.coreMaskGfx = this.add.graphics();
      this.coreMaskGfx.setVisible(false);
      this.coreMask = this.coreMaskGfx.createGeometryMask();
      for (let i = 0; i < 3; i++) {
        const rod = this.add.image(0, 0, "boron_rod").setOrigin(0.5, 1).setDepth(11);
        this.boronRods.push(rod);
      }
      this.reactorVessel = this.add.image(0, 0, "reactor_vessel").setOrigin(0.5).setDepth(7);
      this.reactorVessel.setDepth(6);
      this.coreGlowGfx.setDepth(7);
      this.rodBarGfx = this.add.graphics().setDepth(12);
      this.rodSliderGfx = this.add.graphics().setDepth(14);
      this.rodHandleZone = this.add.zone(0, 0, 56, 200).setInteractive({ useHandCursor: true }).setDepth(15);
      this.rodHandleZone.on("pointerdown", (pointer) => {
        audio.unlock();
        if (this.screen !== "playing") return;
        this.isDraggingRod = true;
        this.updateRodFromPointerY(pointer.y);
      });
      this.raiseBtnContainer = this.makeMiniButton("\u25B2", () => {
        audio.unlock();
        if (this.screen !== "playing") return;
        this.holdingRaise = true;
        this.nudgeRod(-0.08);
      }, () => {
        this.holdingRaise = false;
      });
      this.lowerBtnContainer = this.makeMiniButton("\u25BC", () => {
        audio.unlock();
        if (this.screen !== "playing") return;
        this.holdingLower = true;
        this.nudgeRod(0.08);
      }, () => {
        this.holdingLower = false;
      });
      this.kMeterGfx = this.add.graphics().setDepth(14);
      this.kValueText = this.add.text(0, 0, "k = 1.00", {
        fontFamily: FONT_MONO,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#6effd8"
      }).setOrigin(0.5).setDepth(15);
      this.kStatusText = this.add.text(0, 0, "CRITICAL OPTIMAL", {
        fontFamily: FONT_UI,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#6effd8"
      }).setOrigin(0.5).setDepth(15);
      this.coolantBtnBg = this.add.graphics().setDepth(14);
      this.coolantBtnLabel = this.add.text(0, 0, "COOLANT FLUSH", {
        fontFamily: FONT_UI,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#e8feff"
      }).setOrigin(0.5).setDepth(15);
      this.coolantBtnZone = this.add.zone(0, 0, 160, 48).setInteractive({ useHandCursor: true }).setDepth(16);
      this.coolantBtnZone.on("pointerdown", () => {
        audio.unlock();
        if (this.screen !== "playing") return;
        this.triggerCoolantFlush();
      });
      this.autoPanelGfx = this.add.graphics().setDepth(13);
      this.autoSprite = this.add.image(0, 0, "auto_balancer").setOrigin(0.5).setDepth(15);
      this.autoTitleText = this.add.text(0, 0, "AUTO-BALANCER", {
        fontFamily: FONT_UI,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#8fdfff"
      }).setOrigin(0.5).setDepth(15);
      this.autoStatusText = this.add.text(0, 0, "LOCKED", {
        fontFamily: FONT_MONO,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#889bb0"
      }).setOrigin(0.5).setDepth(15);
      this.autoZone = this.add.zone(0, 0, 110, 56).setInteractive({ useHandCursor: true }).setDepth(16);
      this.autoZone.on("pointerdown", () => {
        audio.unlock();
        if (this.screen !== "playing" || this.autoBalancerLevel <= 0) return;
        this.autoBalancerEnabled = !this.autoBalancerEnabled;
        audio.play("ui_click", 0.6);
        this.redrawAutoBalancer();
      });
    }
    makeMiniButton(label, onDown, onUp) {
      const c = this.add.container(0, 0).setDepth(16);
      const bg = this.add.graphics();
      bg.fillStyle(795707, 0.94);
      bg.lineStyle(1.5, 3527935, 0.85);
      bg.fillRoundedRect(-22, -18, 44, 36, 7);
      bg.strokeRoundedRect(-22, -18, 44, 36, 7);
      const txt = this.add.text(0, 0, label, {
        fontFamily: FONT_UI,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#88f4ff"
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, 46, 44).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", onDown);
      hit.on("pointerup", onUp);
      hit.on("pointerout", onUp);
      c.add([bg, txt, hit]);
      return c;
    }
    buildEquationConsole() {
      this.eqPanelGfx = this.add.graphics().setDepth(10);
      this.eqCategoryText = this.add.text(0, 0, "ALPHA DECAY", {
        fontFamily: FONT_UI,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffbe55"
      }).setOrigin(0, 0.5).setDepth(12);
      this.eqStreakText = this.add.text(0, 0, "STREAK \xD70", {
        fontFamily: FONT_MONO,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#7ef4ff"
      }).setOrigin(1, 0.5).setDepth(12);
      this.eqHintText = this.add.text(0, 0, "\u03A3A = 238   \u03A3Z = 92", {
        fontFamily: FONT_MONO,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8dd7eb"
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.eqFeedbackLabel = this.add.text(0, 0, "Select missing particle to stabilize core", {
        fontFamily: FONT_UI,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#a8d8ea",
        align: "center"
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.eqFormulaContainer = this.add.container(0, 0).setDepth(13);
      for (let i = 0; i < 3; i++) {
        const bg = this.add.graphics().setDepth(12);
        const cont = this.add.container(0, 0).setDepth(14);
        const zone = this.add.zone(0, 0, 120, 56).setInteractive({ useHandCursor: true }).setDepth(15);
        const idx = i;
        zone.on("pointerdown", () => {
          audio.unlock();
          if (this.screen !== "playing") return;
          this.submitEquationChoice(idx);
        });
        this.choiceBgs.push(bg);
        this.choiceContainers.push(cont);
        this.choiceZones.push(zone);
      }
    }
    buildOverlayContainer() {
      this.overlayContainer = this.add.container(0, 0).setDepth(60);
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          s: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          up: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.DOWN),
          space: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
          enter: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ENTER),
          one: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ONE),
          two: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.TWO),
          three: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.THREE),
          keyA: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          keyM: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.M)
        };
        this.keys.space.on("down", () => {
          audio.unlock();
          if (this.screen === "title") {
            this.startShift(1, true);
          } else if (this.screen === "playing") {
            this.triggerCoolantFlush();
          } else if (this.screen === "shift_complete") {
            this.startShift(this.shift + 1, false);
          } else if (this.screen === "gameover") {
            this.startShift(1, true);
          }
        });
        this.keys.enter.on("down", () => {
          audio.unlock();
          if (this.screen === "title") {
            this.startShift(1, true);
          } else if (this.screen === "shift_complete") {
            this.startShift(this.shift + 1, false);
          } else if (this.screen === "gameover") {
            this.startShift(1, true);
          }
        });
        this.keys.one.on("down", () => {
          if (this.screen === "playing") {
            audio.unlock();
            this.submitEquationChoice(0);
          }
        });
        this.keys.two.on("down", () => {
          if (this.screen === "playing") {
            audio.unlock();
            this.submitEquationChoice(1);
          }
        });
        this.keys.three.on("down", () => {
          if (this.screen === "playing") {
            audio.unlock();
            this.submitEquationChoice(2);
          }
        });
        this.keys.keyA.on("down", () => {
          if (this.screen === "playing" && this.autoBalancerLevel > 0) {
            audio.unlock();
            this.autoBalancerEnabled = !this.autoBalancerEnabled;
            audio.play("ui_click", 0.6);
            this.redrawAutoBalancer();
          }
        });
        this.keys.keyM.on("down", () => {
          audio.unlock();
          const muted = audio.toggleMute();
          this.hudMuteText.setText(muted ? "OFF" : "SFX");
          this.hudMuteText.setColor(muted ? "#ff7d7d" : "#7ef4ff");
        });
      }
      this.input.on("pointermove", (pointer) => {
        if (this.isDraggingRod && this.screen === "playing") {
          this.updateRodFromPointerY(pointer.y);
        }
        if (this.isDraggingClamp && this.screen === "playing") {
          this.pipeClamp.setPosition(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", (pointer) => {
        this.isDraggingRod = false;
        this.holdingRaise = false;
        this.holdingLower = false;
        if (this.isDraggingClamp) {
          this.isDraggingClamp = false;
          this.pipeClamp.setDepth(28);
          this.trySealLeakAt(pointer.x, pointer.y);
        }
      });
    }
    updateRodFromPointerY(py) {
      const { rodSliderTop, rodSliderBot } = this.layout;
      const norm = import_phaser2.default.Math.Clamp((py - rodSliderTop) / Math.max(1, rodSliderBot - rodSliderTop), 0, 1);
      if (Math.abs(norm - this.targetRodDepth) > 0.03) {
        audio.play("rod_move", 0.35, 70);
      }
      this.targetRodDepth = norm;
    }
    nudgeRod(delta) {
      this.targetRodDepth = import_phaser2.default.Math.Clamp(this.targetRodDepth + delta, 0, 1);
      audio.play("rod_move", 0.4, 70);
    }
    trySealLeakAt(px, py) {
      if (this.activeLeakPipe >= 0) {
        const joint = this.layout.jointCoords[this.activeLeakPipe];
        const dist = import_phaser2.default.Math.Distance.Between(px, py, joint.x, joint.y);
        const snapRadius = this.layout.compact ? 74 : 92;
        if (dist <= snapRadius) {
          this.sealActiveLeak(joint.x, joint.y);
          return;
        }
      }
      this.tweens.add({
        targets: this.pipeClamp,
        x: this.clampHomePos.x,
        y: this.clampHomePos.y,
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    sealActiveLeak(jx, jy) {
      audio.play("pneumatic_hiss", 0.85, 50);
      triggerHaptic(22);
      this.activeLeakPipe = -1;
      this.leakSeverity = 0;
      this.leaksSealed += 1;
      this.score += 200;
      this.temperature = Math.max(20, this.temperature - 10);
      this.nextLeakTimer = Math.max(9, 17 - this.shift * 1.8) + Math.random() * 5;
      this.pipeClamp.setPosition(jx, jy);
      this.spawnSparks(jx, jy, 14, 7338239);
      this.tweens.add({
        targets: this.pipeClamp,
        scaleX: this.layout.clampScale * 1.18,
        scaleY: this.layout.clampScale * 1.18,
        duration: 90,
        yoyo: true,
        onComplete: () => {
          this.tweens.add({
            targets: this.pipeClamp,
            x: this.clampHomePos.x,
            y: this.clampHomePos.y,
            duration: 240,
            delay: 140,
            ease: "Cubic.easeOut"
          });
        }
      });
    }
    triggerCoolantFlush() {
      if (this.coolantCooldown > 0) {
        audio.play("error_buzz", 0.35, 120);
        return;
      }
      audio.play("coolant_flush", 0.85, 100);
      triggerHaptic(18);
      this.coolantCooldown = 8;
      this.coolantFlashTimer = 0.85;
      this.temperature = Math.max(18, this.temperature - 34);
      this.kFactor = Math.max(0.72, this.kFactor - 0.14);
      const targetCount = Math.min(this.neutrons.length, 14);
      while (this.neutrons.length > targetCount) {
        const removed = this.neutrons.pop();
        if (removed) {
          this.spawnSparks(removed.sprite.x, removed.sprite.y, 4, 8059135);
          removed.sprite.destroy();
        }
      }
      const { windowRect } = this.layout;
      this.spawnSparks(windowRect.x + windowRect.w * 0.5, windowRect.y + windowRect.h * 0.5, 18, 8059135);
    }
    loadNewEquation(lastId) {
      this.currentEquation = pickNextEquation(this.shift, lastId);
      this.currentChoices = buildChoices(this.currentEquation);
      this.eqCategoryText.setText(this.currentEquation.category);
      this.eqHintText.setText(getConservationSummary(this.currentEquation));
      this.renderEquationFormula();
      this.renderChoiceTiles();
    }
    submitEquationChoice(index) {
      const choice = this.currentChoices[index];
      if (!choice) return;
      if (choice.isCorrect) {
        audio.play("chime_balance", 0.85, 60);
        triggerHaptic(12);
        this.equationsSolved += 1;
        this.equationStreak += 1;
        const bonus = 150 + Math.min(150, (this.equationStreak - 1) * 30);
        this.score += bonus;
        this.kFactor = import_phaser2.default.Math.Linear(this.kFactor, 1, 0.25);
        this.temperature = Math.max(20, this.temperature - 8);
        this.cityPower = Math.min(100, this.cityPower + 8);
        this.gridStability = Math.min(100, this.gridStability + 6);
        this.eqSolvedPulse = 0.7;
        this.eqFeedbackText = `BALANCED! +${bonus} PTS  \u2022  CORE STABILIZED`;
        this.eqFeedbackColor = "#6effc8";
        this.eqFeedbackTimer = 1.6;
        this.spawnSparks(this.eqFormulaContainer.x, this.eqFormulaContainer.y, 12, 7274440);
        this.loadNewEquation(this.currentEquation.id);
      } else {
        audio.play("error_buzz", 0.65, 80);
        triggerHaptic(25);
        this.equationStreak = 0;
        this.kFactor = import_phaser2.default.Math.Clamp(this.kFactor + (Math.random() > 0.5 ? 0.08 : -0.08), 0.5, 1.5);
        this.eqFeedbackText = this.currentEquation.hint;
        this.eqFeedbackColor = "#ffaa55";
        this.eqFeedbackTimer = 2.6;
        const cont = this.choiceContainers[index];
        if (cont) {
          const ox = cont.x;
          this.tweens.add({
            targets: cont,
            x: ox + 6,
            duration: 45,
            yoyo: true,
            repeat: 2,
            onComplete: () => {
              cont.x = ox;
            }
          });
        }
      }
      this.eqStreakText.setText(`STREAK \xD7${this.equationStreak}`);
    }
    /** Build crisp stacked nuclear notation: optional coeff + mass (sup) / atomic (sub) + symbol */
    createNuclideNode(term, scale, highlightColor = "#eefbff") {
      const c = this.add.container(0, 0);
      let cursorX = 0;
      if (term.coeff && term.coeff > 1) {
        const coeffTxt = this.add.text(cursorX, 0, `${term.coeff}`, {
          fontFamily: FONT_MONO,
          fontSize: `${Math.round(22 * scale)}px`,
          fontStyle: "bold",
          color: "#7ef4ff"
        }).setOrigin(0, 0.5);
        c.add(coeffTxt);
        cursorX += coeffTxt.width + 4 * scale;
      }
      const massStr = `${term.mass}`;
      const atomicStr = `${term.atomic}`;
      const numFontSize = Math.round(13 * scale);
      const numStyle = {
        fontFamily: FONT_MONO,
        fontSize: `${numFontSize}px`,
        fontStyle: "bold",
        color: "#7ceeff"
      };
      const massTxt = this.add.text(0, -10 * scale, massStr, numStyle).setOrigin(1, 0.5);
      const atomicTxt = this.add.text(0, 10 * scale, atomicStr, numStyle).setOrigin(1, 0.5);
      const numColW = Math.max(massTxt.width, atomicTxt.width);
      massTxt.setX(cursorX + numColW);
      atomicTxt.setX(cursorX + numColW);
      c.add([massTxt, atomicTxt]);
      cursorX += numColW + 3 * scale;
      const symTxt = this.add.text(cursorX, 0, term.symbol, {
        fontFamily: FONT_UI,
        fontSize: `${Math.round(25 * scale)}px`,
        fontStyle: "bold",
        color: highlightColor
      }).setOrigin(0, 0.5);
      c.add(symTxt);
      cursorX += symTxt.width;
      return { container: c, width: cursorX };
    }
    renderEquationFormula() {
      this.eqFormulaContainer.removeAll(true);
      if (!this.currentEquation) return;
      const { eqW, compact } = this.layout;
      const baseScale = compact ? 0.78 : 0.96;
      const items = [];
      const addOp = (str, color = "#7bb8cf") => {
        const t = this.add.text(0, 0, str, {
          fontFamily: FONT_MONO,
          fontSize: `${Math.round(20 * baseScale)}px`,
          fontStyle: "bold",
          color
        }).setOrigin(0, 0.5);
        items.push({ obj: t, w: t.width });
      };
      this.currentEquation.reactants.forEach((r, idx) => {
        if (idx > 0) addOp("+");
        const node = this.createNuclideNode(r, baseScale);
        items.push({ obj: node.container, w: node.width });
      });
      addOp("\u2192", "#ffbe55");
      this.currentEquation.products.forEach((p, idx) => {
        if (idx > 0) addOp("+");
        if (p.isMissing) {
          const boxW = Math.round(52 * baseScale);
          const boxH = Math.round(38 * baseScale);
          const slot = this.add.container(0, 0);
          const g = this.add.graphics();
          g.fillStyle(798280, 0.95);
          g.lineStyle(2, 16760405, 0.95);
          g.fillRoundedRect(0, -boxH * 0.5, boxW, boxH, 7);
          g.strokeRoundedRect(0, -boxH * 0.5, boxW, boxH, 7);
          const q = this.add.text(boxW * 0.5, 0, "?", {
            fontFamily: FONT_MONO,
            fontSize: `${Math.round(22 * baseScale)}px`,
            fontStyle: "bold",
            color: "#ffd166"
          }).setOrigin(0.5);
          slot.add([g, q]);
          items.push({ obj: slot, w: boxW });
        } else {
          const node = this.createNuclideNode(p, baseScale);
          items.push({ obj: node.container, w: node.width });
        }
      });
      const gap = Math.round(9 * baseScale);
      const totalW = items.reduce((s, it) => s + it.w, 0) + gap * Math.max(0, items.length - 1);
      const maxAvailW = eqW - 28;
      const fitScale = totalW > maxAvailW ? maxAvailW / totalW : 1;
      let x = -totalW * 0.5;
      items.forEach((it) => {
        it.obj.setPosition(x, 0);
        this.eqFormulaContainer.add(it.obj);
        x += it.w + gap;
      });
      this.eqFormulaContainer.setScale(fitScale);
    }
    renderChoiceTiles() {
      const { eqX, eqY, eqW, eqH, compact } = this.layout;
      const pad = compact ? 10 : 16;
      const innerW = eqW - pad * 2;
      const tileH = Math.max(46, Math.min(compact ? 52 : 66, eqH * 0.48 / 3 - 8));
      const startY = eqY + eqH - pad - tileH * 3 - (compact ? 16 : 24) - (compact ? 22 : 28);
      for (let i = 0; i < 3; i++) {
        const choice = this.currentChoices[i];
        const bg = this.choiceBgs[i];
        const cont = this.choiceContainers[i];
        const zone = this.choiceZones[i];
        const cy = startY + i * (tileH + (compact ? 8 : 12)) + tileH * 0.5;
        const cx = eqX + eqW * 0.5;
        bg.clear();
        bg.fillStyle(597812, 0.92);
        bg.lineStyle(1.8, 3066111, 0.72);
        bg.fillRoundedRect(eqX + pad, cy - tileH * 0.5, innerW, tileH, 9);
        bg.strokeRoundedRect(eqX + pad, cy - tileH * 0.5, innerW, tileH, 9);
        zone.setPosition(cx, cy).setSize(innerW, tileH);
        cont.removeAll(true);
        cont.setPosition(cx, cy);
        if (choice) {
          const badge = this.add.text(-innerW * 0.5 + 16, 0, `[${i + 1}]`, {
            fontFamily: FONT_MONO,
            fontSize: compact ? "13px" : "15px",
            fontStyle: "bold",
            color: "#6fb6cc"
          }).setOrigin(0, 0.5);
          cont.add(badge);
          const node = this.createNuclideNode(choice.term, compact ? 0.84 : 1, "#ffffff");
          node.container.setPosition(-node.width * 0.5 + 8, 0);
          cont.add(node.container);
        }
      }
    }
    seedNeutrons(count) {
      while (this.neutrons.length > 0) {
        this.neutrons.pop()?.sprite.destroy();
      }
      for (let i = 0; i < count; i++) {
        this.spawnNeutron(Math.random(), 0.2 + Math.random() * 0.72);
      }
    }
    spawnNeutron(nx, ny) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.42 + Math.random() * 0.36;
      const sprite = this.add.image(0, 0, "fx_neutron").setDepth(10).setBlendMode(import_phaser2.default.BlendModes.ADD);
      sprite.setScale(this.layout.compact ? 0.45 : 0.6);
      this.neutrons.push({
        nx: import_phaser2.default.Math.Clamp(nx, 0.06, 0.94),
        ny: import_phaser2.default.Math.Clamp(ny, 0.06, 0.94),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        sprite
      });
    }
    spawnSparks(x, y, count, tint) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        const s = this.add.image(x, y, "fx_spark").setDepth(35).setTint(tint).setBlendMode(import_phaser2.default.BlendModes.ADD).setScale(0.35 + Math.random() * 0.45);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.25 + Math.random() * 0.28,
          sprite: s
        });
      }
    }
    spawnVaporPuff(jx, jy) {
      if (this.vapors.length > 42) return;
      const vx = 70 + Math.random() * 130;
      const vy = -25 + (Math.random() - 0.5) * 65;
      const sprite = this.add.image(jx + 10, jy + (Math.random() - 0.5) * 14, "fx_vapor").setDepth(26).setAlpha(0.75).setScale(0.35 + Math.random() * 0.35);
      this.vapors.push({
        x: sprite.x,
        y: sprite.y,
        vx,
        vy,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.7,
        scale: sprite.scaleX,
        sprite
      });
    }
    startShift(shiftNum, resetRun) {
      audio.unlock();
      audio.play("ui_click", 0.7);
      this.screen = "playing";
      this.shift = shiftNum;
      this.shiftDuration = 55 + (shiftNum - 1) * 10;
      this.shiftTimeLeft = this.shiftDuration;
      this.lossReason = null;
      if (resetRun) {
        this.score = 0;
        this.equationsSolved = 0;
        this.equationStreak = 0;
        this.leaksSealed = 0;
        this.autoBalancerLevel = 0;
        this.autoBalancerEnabled = true;
      }
      this.kFactor = 1;
      this.temperature = 30;
      this.cityPower = 60;
      this.gridStability = 100;
      this.rodDepth = 0.5;
      this.targetRodDepth = 0.5;
      this.coolantCooldown = 0;
      this.activeLeakPipe = -1;
      this.leakSeverity = 0;
      this.nextLeakTimer = Math.max(8, 14 - shiftNum * 1.5);
      this.seedNeutrons(16);
      this.loadNewEquation(null);
      this.renderOverlay();
      this.redrawAutoBalancer();
    }
    completeShift() {
      this.screen = "shift_complete";
      audio.play("shift_complete", 0.85, 100);
      triggerHaptic(30);
      this.autoBalancerLevel = Math.min(3, this.autoBalancerLevel + 1);
      this.autoBalancerEnabled = true;
      this.score += 350 * this.shift;
      this.activeLeakPipe = -1;
      this.leakSeverity = 0;
      this.commitProgress();
      this.renderOverlay();
      this.redrawAutoBalancer();
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.lossReason = reason;
      audio.play("error_buzz", 0.9, 100);
      triggerHaptic(45);
      this.commitProgress();
      this.renderOverlay();
    }
    commitProgress() {
      const updated = {
        bestScore: Math.max(this.saveData.bestScore, Math.round(this.score)),
        highestShift: Math.max(this.saveData.highestShift, this.shift),
        totalEquations: this.saveData.totalEquations + this.equationsSolved,
        totalLeaksSealed: this.saveData.totalLeaksSealed + this.leaksSealed
      };
      this.saveData = updated;
      persistSaveData(updated);
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.pollHardwareGamepad(dt);
      this.stepSimulation(dt);
    }
    pollHardwareGamepad(dt) {
      if (this.screen !== "playing") return;
      try {
        const pads = navigator.getGamepads?.();
        if (!pads) return;
        for (const pad of pads) {
          if (!pad) continue;
          const axisY = pad.axes?.[1] ?? 0;
          if (Math.abs(axisY) > 0.2) {
            this.targetRodDepth = import_phaser2.default.Math.Clamp(this.targetRodDepth + axisY * 0.7 * dt, 0, 1);
          }
          if (pad.buttons?.[0]?.pressed && this.coolantCooldown <= 0) {
            this.triggerCoolantFlush();
          }
          break;
        }
      } catch {
      }
    }
    stepSimulation(dt) {
      this.elapsedTotal += dt;
      this.driftPhase += dt * (0.45 + this.shift * 0.12);
      if (this.screen === "playing") {
        const rodSpeed = 0.65;
        const moveUp = this.holdingRaise || Boolean(this.keys?.w.isDown) || Boolean(this.keys?.up.isDown);
        const moveDown = this.holdingLower || Boolean(this.keys?.s.isDown) || Boolean(this.keys?.down.isDown);
        if (moveUp) {
          this.targetRodDepth = import_phaser2.default.Math.Clamp(this.targetRodDepth - rodSpeed * dt, 0, 1);
        }
        if (moveDown) {
          this.targetRodDepth = import_phaser2.default.Math.Clamp(this.targetRodDepth + rodSpeed * dt, 0, 1);
        }
        if (this.autoBalancerLevel > 0 && this.autoBalancerEnabled) {
          const kErr = this.kFactor - 1;
          if (Math.abs(kErr) > 0.03 && Math.abs(kErr) < 0.34) {
            const assistStrength = 0.24 + this.autoBalancerLevel * 0.14;
            this.targetRodDepth = import_phaser2.default.Math.Clamp(
              this.targetRodDepth + kErr * assistStrength * dt,
              0.05,
              0.95
            );
          }
        }
      }
      this.rodDepth = import_phaser2.default.Math.Linear(this.rodDepth, this.targetRodDepth, Math.min(1, dt * 10));
      this.stepNeutrons(dt);
      this.stepParticles(dt);
      if (this.screen === "playing") {
        this.stepReactorPhysics(dt);
        this.stepCoolantLeaks(dt);
        audio.updateReactorHum(this.kFactor, this.temperature / 100, true);
      } else {
        this.rodDepth = 0.5 + Math.sin(this.elapsedTotal * 0.7) * 0.12;
        this.targetRodDepth = this.rodDepth;
        this.kFactor = 1 + Math.sin(this.elapsedTotal * 0.9) * 0.05;
        audio.updateReactorHum(1, 0.25, false);
      }
      if (this.coolantCooldown > 0) {
        this.coolantCooldown = Math.max(0, this.coolantCooldown - dt);
      }
      if (this.coolantFlashTimer > 0) {
        this.coolantFlashTimer = Math.max(0, this.coolantFlashTimer - dt);
      }
      if (this.eqFeedbackTimer > 0) {
        this.eqFeedbackTimer = Math.max(0, this.eqFeedbackTimer - dt);
      }
      if (this.eqSolvedPulse > 0) {
        this.eqSolvedPulse = Math.max(0, this.eqSolvedPulse - dt);
      }
      this.redrawDynamicFrame();
    }
    stepReactorPhysics(dt) {
      const driftAmp = 0.14 + (this.shift - 1) * 0.04;
      const gridDrift = Math.sin(this.driftPhase) * driftAmp + Math.sin(this.driftPhase * 2.13) * (driftAmp * 0.45);
      const leakPenalty = this.activeLeakPipe >= 0 ? 0.12 * this.leakSeverity : 0;
      const targetK = import_phaser2.default.Math.Clamp(1 + (0.5 - this.rodDepth) * 1.15 + gridDrift + leakPenalty, 0.42, 1.58);
      this.kFactor = import_phaser2.default.Math.Linear(this.kFactor, targetK, Math.min(1, dt * 2.4));
      const desiredNeutrons = Math.round(import_phaser2.default.Math.Clamp(6 + (this.kFactor - 0.4) * 24, 6, 36));
      this.fissionSpawnAccum += dt;
      if (this.fissionSpawnAccum > 0.22) {
        this.fissionSpawnAccum = 0;
        if (this.neutrons.length < desiredNeutrons) {
          this.spawnNeutron(0.2 + Math.random() * 0.6, 0.35 + Math.random() * 0.5);
        } else if (this.neutrons.length > desiredNeutrons + 2) {
          const n = this.neutrons.pop();
          n?.sprite.destroy();
        }
      }
      const optimal = this.kFactor >= 0.88 && this.kFactor <= 1.12;
      let tempDelta = 0;
      if (this.kFactor > 1.12) {
        tempDelta += (this.kFactor - 1.12) * 34;
      } else if (this.kFactor < 0.92) {
        tempDelta -= (0.92 - this.kFactor) * 14;
      } else {
        tempDelta += (36 - this.temperature) * 0.25;
      }
      if (this.activeLeakPipe >= 0) {
        tempDelta += 5.5 + this.leakSeverity * 7.5;
      }
      this.temperature = import_phaser2.default.Math.Clamp(this.temperature + tempDelta * dt, 15, 100);
      if (optimal) {
        this.cityPower = Math.min(100, this.cityPower + 8.5 * dt);
        this.gridStability = Math.min(100, this.gridStability + 5 * dt);
        this.score += 18 * dt;
      } else if (this.kFactor < 0.85) {
        const stallFactor = (0.85 - this.kFactor) * 42;
        this.cityPower = Math.max(0, this.cityPower - stallFactor * dt);
        if (this.cityPower < 25) {
          this.gridStability = Math.max(0, this.gridStability - 13 * dt);
        }
      } else if (this.kFactor > 1.16) {
        this.cityPower = Math.min(100, this.cityPower + 4 * dt);
      }
      const isCritical = this.temperature >= 76 || this.gridStability <= 30 || this.activeLeakPipe >= 0;
      if (isCritical) {
        this.warningBeepTimer -= dt;
        if (this.warningBeepTimer <= 0) {
          audio.play("warning_beep", 0.42, 400);
          this.warningBeepTimer = this.temperature >= 85 ? 0.9 : 1.7;
        }
      } else {
        this.warningBeepTimer = 0.2;
      }
      this.shiftTimeLeft = Math.max(0, this.shiftTimeLeft - dt);
      if (this.temperature >= 100) {
        this.triggerGameOver("meltdown");
        return;
      }
      if (this.gridStability <= 0) {
        this.triggerGameOver("blackout");
        return;
      }
      if (this.shiftTimeLeft <= 0) {
        this.completeShift();
      }
    }
    stepCoolantLeaks(dt) {
      if (this.activeLeakPipe < 0) {
        this.nextLeakTimer -= dt;
        if (this.nextLeakTimer <= 0 && this.shiftTimeLeft > 8) {
          this.activeLeakPipe = Math.random() < 0.5 ? 0 : 1;
          this.leakSeverity = 0.25;
          audio.play("leak_steam", 0.8, 100);
          triggerHaptic(25);
        }
      } else {
        this.leakSeverity = Math.min(1, this.leakSeverity + dt * 0.14);
        this.vaporSpawnAccum += dt;
        if (this.vaporSpawnAccum >= 0.065) {
          this.vaporSpawnAccum = 0;
          const joint = this.layout.jointCoords[this.activeLeakPipe];
          this.spawnVaporPuff(joint.x, joint.y);
        }
      }
    }
    stepNeutrons(dt) {
      const { windowRect } = this.layout;
      const rodXs = [0.26, 0.5, 0.74];
      const rodHalfW = 0.055;
      const rodBottomNorm = 0.08 + this.rodDepth * 0.86;
      const speedScale = 0.75 + this.kFactor * 0.45;
      for (let i = this.neutrons.length - 1; i >= 0; i--) {
        const n = this.neutrons[i];
        n.age += dt;
        n.nx += n.vx * speedScale * dt;
        n.ny += n.vy * speedScale * dt;
        if (n.nx < 0.05) {
          n.nx = 0.05;
          n.vx = Math.abs(n.vx);
        } else if (n.nx > 0.95) {
          n.nx = 0.95;
          n.vx = -Math.abs(n.vx);
        }
        if (n.ny < 0.05) {
          n.ny = 0.05;
          n.vy = Math.abs(n.vy);
        } else if (n.ny > 0.95) {
          n.ny = 0.95;
          n.vy = -Math.abs(n.vy);
        }
        let absorbed = false;
        if (n.ny < rodBottomNorm) {
          for (const rx of rodXs) {
            if (Math.abs(n.nx - rx) < rodHalfW) {
              absorbed = true;
              break;
            }
          }
        }
        const wx = windowRect.x + n.nx * windowRect.w;
        const wy = windowRect.y + n.ny * windowRect.h;
        if (absorbed && this.neutrons.length > 6) {
          this.spawnSparks(wx, wy, 3, 4125439);
          n.nx = 0.15 + Math.random() * 0.7;
          n.ny = 0.88 + Math.random() * 0.06;
          const angle = -Math.PI * (0.2 + Math.random() * 0.6);
          const spd = 0.45 + Math.random() * 0.32;
          n.vx = Math.cos(angle) * spd;
          n.vy = Math.sin(angle) * spd;
        }
        n.sprite.setPosition(wx, wy);
        const pulse = 0.85 + Math.sin(this.elapsedTotal * 9 + i) * 0.2;
        n.sprite.setScale((this.layout.compact ? 0.42 : 0.56) * pulse);
        if (this.temperature > 72) {
          n.sprite.setTint(16755302);
        } else {
          n.sprite.clearTint();
        }
      }
    }
    stepParticles(dt) {
      for (let i = this.vapors.length - 1; i >= 0; i--) {
        const v = this.vapors[i];
        v.life += dt;
        if (v.life >= v.maxLife) {
          v.sprite.destroy();
          this.vapors.splice(i, 1);
          continue;
        }
        const p = v.life / v.maxLife;
        v.x += v.vx * dt;
        v.y += v.vy * dt;
        v.sprite.setPosition(v.x, v.y);
        v.sprite.setScale(v.scale * (1 + p * 1.9));
        v.sprite.setAlpha((1 - p) * 0.62);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.sprite.destroy();
          this.sparks.splice(i, 1);
          continue;
        }
        const p = s.life / s.maxLife;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.sprite.setPosition(s.x, s.y);
        s.sprite.setAlpha(1 - p);
      }
    }
    applyLayout() {
      const L = this.layout;
      const bgScale = Math.max(L.w / 2048, L.h / 1024);
      this.bgImage.setPosition(L.w * 0.5, L.h * 0.5).setScale(bgScale);
      this.bgScrim.clear();
      this.bgScrim.fillStyle(264982, 0.58);
      this.bgScrim.fillRect(0, 0, L.w, L.h);
      this.deskGlassOverlay.clear();
      this.deskGlassOverlay.lineStyle(2, 2279679, 0.28);
      this.deskGlassOverlay.lineBetween(0, L.topBarH, L.w, L.topBarH);
      this.hudShiftText.setPosition(16, L.topBarH * 0.5).setFontSize(L.compact ? 14 : 18);
      this.hudTimerText.setPosition(L.compact ? 92 : 112, L.topBarH * 0.5).setFontSize(L.compact ? 14 : 18);
      const barMid1 = L.w * 0.33;
      const barMid2 = L.w * 0.57;
      this.hudPowerLabel.setPosition(barMid1 - (L.compact ? 58 : 80), L.topBarH * 0.34).setFontSize(L.compact ? 11 : 13);
      this.hudTempLabel.setPosition(barMid2 - (L.compact ? 58 : 80), L.topBarH * 0.34).setFontSize(L.compact ? 11 : 13);
      this.hudMuteBtn.setPosition(L.w - 34, L.topBarH * 0.5);
      this.hudScoreText.setPosition(L.w - 68, L.topBarH * 0.5).setFontSize(L.compact ? 13 : 16);
      const pipeColLeft = L.compact ? 10 : 18;
      const pipeColW = (L.pipeX - pipeColLeft) * 2;
      this.pipePanelGfx.clear();
      this.pipePanelGfx.fillStyle(398114, 0.78);
      this.pipePanelGfx.lineStyle(1.5, 2472176, 0.42);
      this.pipePanelGfx.fillRoundedRect(pipeColLeft, L.eqY, pipeColW, L.eqH, 12);
      this.pipePanelGfx.strokeRoundedRect(pipeColLeft, L.eqY, pipeColW, L.eqH, 12);
      this.pipeSprites[0].setPosition(L.pipeX, L.pipeTopY).setScale(L.pipeScale);
      this.pipeSprites[1].setPosition(L.pipeX, L.pipeBotY).setScale(L.pipeScale);
      this.leakBannerText.setPosition(L.pipeX, L.eqY + (L.compact ? 14 : 18)).setFontSize(L.compact ? 11 : 12);
      this.clampHomePos = { x: L.clampDockX, y: L.clampDockY };
      const dockW = pipeColW - 16;
      const dockH = L.compact ? 72 : 94;
      this.clampDockGfx.clear();
      this.clampDockGfx.fillStyle(728110, 0.92);
      this.clampDockGfx.lineStyle(1.5, 16755251, 0.65);
      this.clampDockGfx.fillRoundedRect(L.clampDockX - dockW * 0.5, L.clampDockY - dockH * 0.5, dockW, dockH, 10);
      this.clampDockGfx.strokeRoundedRect(L.clampDockX - dockW * 0.5, L.clampDockY - dockH * 0.5, dockW, dockH, 10);
      this.clampDockLabel.setPosition(L.clampDockX, L.clampDockY + dockH * 0.5 - 11).setFontSize(L.compact ? 10 : 11);
      if (!this.isDraggingClamp) {
        this.pipeClamp.setPosition(L.clampDockX, L.clampDockY - 6).setScale(L.clampScale);
      } else {
        this.pipeClamp.setScale(L.clampScale);
      }
      this.reactorVessel.setPosition(L.reactorX, L.reactorY).setScale(L.reactorScale);
      this.coreMaskGfx.clear();
      this.coreMaskGfx.fillStyle(16777215, 1);
      this.coreMaskGfx.fillRoundedRect(L.windowRect.x, L.windowRect.y, L.windowRect.w, L.windowRect.h, 8);
      const rodTargetW = L.windowRect.w * 0.17;
      const rodScale = Math.min(rodTargetW / 82, L.windowRect.h * 0.98 / 504);
      for (let i = 0; i < 3; i++) {
        this.boronRods[i].setScale(rodScale);
      }
      const sliderH = L.rodSliderBot - L.rodSliderTop;
      this.rodHandleZone.setPosition(L.rodSliderX, (L.rodSliderTop + L.rodSliderBot) * 0.5).setSize(52, sliderH + 20);
      this.raiseBtnContainer.setPosition(L.rodSliderX, L.rodSliderTop - (L.compact ? 22 : 26));
      this.lowerBtnContainer.setPosition(L.rodSliderX, L.rodSliderBot + (L.compact ? 22 : 26));
      const vesselBottom = L.reactorY + 256 * L.reactorScale;
      const kCenterY = vesselBottom + (L.compact ? 18 : 26);
      this.kValueText.setPosition(L.reactorX, kCenterY - 8).setFontSize(L.compact ? 15 : 18);
      this.kStatusText.setPosition(L.reactorX, kCenterY + 11).setFontSize(L.compact ? 10 : 12);
      this.coolantBtnLabel.setPosition(L.coolantBtnX, L.coolantBtnY).setFontSize(L.compact ? 12 : 14);
      this.coolantBtnZone.setPosition(L.coolantBtnX, L.coolantBtnY).setSize(L.coolantBtnW, L.coolantBtnH);
      this.autoSprite.setPosition(L.autoX - (L.compact ? 28 : 36), L.autoY).setScale(L.autoScale);
      this.autoTitleText.setPosition(L.autoX + (L.compact ? 20 : 28), L.autoY - 9).setFontSize(L.compact ? 9 : 11);
      this.autoStatusText.setPosition(L.autoX + (L.compact ? 20 : 28), L.autoY + 9).setFontSize(L.compact ? 10 : 11);
      this.autoZone.setPosition(L.autoX, L.autoY).setSize(L.compact ? 116 : 146, L.compact ? 44 : 52);
      this.eqPanelGfx.clear();
      this.eqPanelGfx.fillStyle(398373, 0.86);
      this.eqPanelGfx.lineStyle(1.8, 3066111, 0.55);
      this.eqPanelGfx.fillRoundedRect(L.eqX, L.eqY, L.eqW, L.eqH, 12);
      this.eqPanelGfx.strokeRoundedRect(L.eqX, L.eqY, L.eqW, L.eqH, 12);
      const pad = L.compact ? 12 : 18;
      this.eqCategoryText.setPosition(L.eqX + pad, L.eqY + (L.compact ? 18 : 24)).setFontSize(L.compact ? 12 : 14);
      this.eqStreakText.setPosition(L.eqX + L.eqW - pad, L.eqY + (L.compact ? 18 : 24)).setFontSize(L.compact ? 11 : 13);
      const formulaY = L.eqY + L.eqH * (L.compact ? 0.25 : 0.24);
      this.eqFormulaContainer.setPosition(L.eqX + L.eqW * 0.5, formulaY);
      this.eqHintText.setPosition(L.eqX + L.eqW * 0.5, formulaY + (L.compact ? 28 : 38)).setFontSize(L.compact ? 11 : 13);
      this.eqFeedbackLabel.setPosition(L.eqX + L.eqW * 0.5, L.eqY + L.eqH - (L.compact ? 14 : 18)).setFontSize(L.compact ? 11 : 12).setWordWrapWidth(L.eqW - 24);
      this.renderEquationFormula();
      this.renderChoiceTiles();
      this.redrawAutoBalancer();
    }
    redrawAutoBalancer() {
      const L = this.layout;
      const boxW = L.compact ? 136 : 172;
      const boxH = L.compact ? 42 : 48;
      const unlocked = this.autoBalancerLevel > 0;
      const active = unlocked && this.autoBalancerEnabled;
      this.autoPanelGfx.clear();
      this.autoPanelGfx.fillStyle(active ? 665919 : 595492, 0.9);
      this.autoPanelGfx.lineStyle(1.5, active ? 5175039 : 3887977, active ? 0.85 : 0.55);
      this.autoPanelGfx.fillRoundedRect(L.autoX - boxW * 0.5, L.autoY - boxH * 0.5, boxW, boxH, 8);
      this.autoPanelGfx.strokeRoundedRect(L.autoX - boxW * 0.5, L.autoY - boxH * 0.5, boxW, boxH, 8);
      this.autoSprite.setAlpha(unlocked ? 1 : 0.4);
      if (!unlocked) {
        this.autoStatusText.setText("SHIFT 2+").setColor("#7c93a8");
      } else if (active) {
        this.autoStatusText.setText(`LV.${this.autoBalancerLevel} ON`).setColor("#6effd8");
      } else {
        this.autoStatusText.setText(`LV.${this.autoBalancerLevel} OFF`).setColor("#ffbe55");
      }
    }
    redrawDynamicFrame() {
      const L = this.layout;
      this.topHudGfx.clear();
      this.topHudGfx.fillStyle(331292, 0.92);
      this.topHudGfx.fillRect(0, 0, L.w, L.topBarH);
      const mins = Math.floor(this.shiftTimeLeft / 60);
      const secs = Math.floor(this.shiftTimeLeft % 60);
      this.hudShiftText.setText(`SHIFT ${this.shift}`);
      this.hudTimerText.setText(`${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`);
      this.hudScoreText.setText(`SCORE ${Math.round(this.score)}`);
      const barW = L.compact ? 116 : 160;
      const barH = L.compact ? 8 : 10;
      const pBarX = L.w * 0.33 - barW * 0.5;
      const pBarY = L.topBarH * 0.66;
      const powerColor = this.cityPower < 30 ? 16734810 : this.cityPower > 65 ? 5174984 : 3724543;
      this.topHudGfx.fillStyle(1058106, 1);
      this.topHudGfx.fillRoundedRect(pBarX, pBarY, barW, barH, 4);
      this.topHudGfx.fillStyle(powerColor, 1);
      this.topHudGfx.fillRoundedRect(pBarX, pBarY, barW * (this.cityPower / 100), barH, 4);
      this.hudPowerLabel.setText(`CITY POWER ${Math.round(this.cityPower)}%`);
      this.hudPowerLabel.setColor(this.cityPower < 30 ? "#ff7d7d" : "#8cf6ff");
      const tBarX = L.w * 0.57 - barW * 0.5;
      const tempColor = this.temperature >= 78 ? 16729156 : this.temperature >= 58 ? 16755251 : 3724543;
      this.topHudGfx.fillStyle(1058106, 1);
      this.topHudGfx.fillRoundedRect(tBarX, pBarY, barW, barH, 4);
      this.topHudGfx.fillStyle(tempColor, 1);
      this.topHudGfx.fillRoundedRect(tBarX, pBarY, barW * (this.temperature / 100), barH, 4);
      this.hudTempLabel.setText(`CORE TEMP ${Math.round(this.temperature)}\xB0`);
      this.hudTempLabel.setColor(this.temperature >= 78 ? "#ff6b6b" : "#ffd080");
      const wr = L.windowRect;
      this.coreGlowGfx.clear();
      const glowAlpha = 0.14 + Math.min(0.32, (this.kFactor - 0.4) * 0.25);
      const glowColor = this.temperature >= 78 ? 16733474 : 55551;
      this.coreGlowGfx.fillStyle(glowColor, glowAlpha);
      this.coreGlowGfx.fillRoundedRect(wr.x, wr.y, wr.w, wr.h, 8);
      if (this.coolantFlashTimer > 0) {
        this.coreGlowGfx.fillStyle(9502719, this.coolantFlashTimer * 0.55);
        this.coreGlowGfx.fillRoundedRect(wr.x, wr.y, wr.w, wr.h, 8);
      }
      const rodXs = [wr.x + wr.w * 0.26, wr.x + wr.w * 0.5, wr.x + wr.w * 0.74];
      const rodBottomY = wr.y + wr.h * (0.08 + this.rodDepth * 0.86);
      for (let i = 0; i < 3; i++) {
        const rod = this.boronRods[i];
        rod.setPosition(rodXs[i], rodBottomY);
        const visibleWorldH = Math.max(4, rodBottomY - wr.y);
        const visibleSrcH = Math.min(512, visibleWorldH / Math.max(0.01, rod.scaleY));
        const cropTop = Math.max(0, 512 - visibleSrcH);
        rod.setCrop(0, cropTop, 128, visibleSrcH);
      }
      this.rodSliderGfx.clear();
      this.rodSliderGfx.fillStyle(597039, 0.92);
      this.rodSliderGfx.lineStyle(1.5, 3066111, 0.6);
      this.rodSliderGfx.fillRoundedRect(L.rodSliderX - 7, L.rodSliderTop, 14, L.rodSliderBot - L.rodSliderTop, 7);
      this.rodSliderGfx.strokeRoundedRect(L.rodSliderX - 7, L.rodSliderTop, 14, L.rodSliderBot - L.rodSliderTop, 7);
      const thumbY = import_phaser2.default.Math.Linear(L.rodSliderTop, L.rodSliderBot, this.rodDepth);
      this.rodSliderGfx.fillStyle(2676479, 0.85);
      this.rodSliderGfx.fillRoundedRect(L.rodSliderX - 5, L.rodSliderTop + 2, 10, Math.max(4, thumbY - L.rodSliderTop), 5);
      this.rodSliderGfx.fillStyle(16760388, 1);
      this.rodSliderGfx.lineStyle(2, 16777215, 0.9);
      this.rodSliderGfx.fillRoundedRect(L.rodSliderX - 15, thumbY - 9, 30, 18, 6);
      this.rodSliderGfx.strokeRoundedRect(L.rodSliderX - 15, thumbY - 9, 30, 18, 6);
      this.kMeterGfx.clear();
      const vesselBottom = L.reactorY + 256 * L.reactorScale;
      const kBarW = Math.min(200, L.windowRect.w * 1.45);
      const kBarH = 7;
      const kBarX = L.reactorX - kBarW * 0.5;
      const kBarY = vesselBottom + (L.compact ? 2 : 6);
      this.kMeterGfx.fillStyle(728883, 0.95);
      this.kMeterGfx.fillRoundedRect(kBarX, kBarY, kBarW, kBarH, 4);
      const optStart = (0.88 - 0.4) / 1.2 * kBarW;
      const optW = (1.12 - 0.88) / 1.2 * kBarW;
      this.kMeterGfx.fillStyle(3601076, 0.45);
      this.kMeterGfx.fillRect(kBarX + optStart, kBarY, optW, kBarH);
      const kNorm = import_phaser2.default.Math.Clamp((this.kFactor - 0.4) / 1.2, 0, 1);
      const kNeedleX = kBarX + kNorm * kBarW;
      const kOptimal = this.kFactor >= 0.88 && this.kFactor <= 1.12;
      const kColorHex = this.kFactor > 1.16 ? "#ff6464" : this.kFactor < 0.85 ? "#ffbe55" : "#6effd8";
      const kColorNum = this.kFactor > 1.16 ? 16733525 : this.kFactor < 0.85 ? 16760405 : 7274456;
      this.kMeterGfx.fillStyle(kColorNum, 1);
      this.kMeterGfx.fillCircle(kNeedleX, kBarY + kBarH * 0.5, 5);
      this.kValueText.setText(`k = ${this.kFactor.toFixed(2)}`).setColor(kColorHex);
      this.kStatusText.setText(kOptimal ? "CRITICAL OPTIMAL" : this.kFactor > 1.12 ? "OVERHEATING \u2014 LOWER RODS" : "STALLING \u2014 RAISE RODS").setColor(kColorHex);
      this.coolantBtnBg.clear();
      const ready = this.coolantCooldown <= 0;
      const urgent = ready && this.temperature >= 66;
      const pulse = urgent ? 0.75 + Math.sin(this.elapsedTotal * 10) * 0.25 : 1;
      this.coolantBtnBg.fillStyle(ready ? urgent ? 941688 : 735314 : 728108, 0.94);
      this.coolantBtnBg.lineStyle(2, ready ? urgent ? 8060927 : 3066111 : 3822954, pulse);
      this.coolantBtnBg.fillRoundedRect(
        L.coolantBtnX - L.coolantBtnW * 0.5,
        L.coolantBtnY - L.coolantBtnH * 0.5,
        L.coolantBtnW,
        L.coolantBtnH,
        9
      );
      this.coolantBtnBg.strokeRoundedRect(
        L.coolantBtnX - L.coolantBtnW * 0.5,
        L.coolantBtnY - L.coolantBtnH * 0.5,
        L.coolantBtnW,
        L.coolantBtnH,
        9
      );
      this.coolantBtnLabel.setText(ready ? "COOLANT FLUSH" : `RECHARGE ${Math.ceil(this.coolantCooldown)}s`);
      this.coolantBtnLabel.setColor(ready ? "#e6ffff" : "#7b98ad");
      if (this.autoBalancerLevel > 0 && this.autoBalancerEnabled && this.screen === "playing") {
        this.autoSprite.setAngle(Math.sin(this.elapsedTotal * 4.2) * 4);
      } else {
        this.autoSprite.setAngle(0);
      }
      this.leakAlertGfx.clear();
      if (this.activeLeakPipe >= 0) {
        const joint = L.jointCoords[this.activeLeakPipe];
        const rPulse = 22 + Math.sin(this.elapsedTotal * 12) * 8;
        this.leakAlertGfx.lineStyle(3, 16734774, 0.9);
        this.leakAlertGfx.strokeCircle(joint.x, joint.y, rPulse);
        this.leakAlertGfx.lineStyle(1.5, 16763972, 0.7);
        this.leakAlertGfx.strokeCircle(joint.x, joint.y, rPulse + 9);
        this.leakBannerText.setText("LEAK! DRAG CLAMP").setColor("#ff7b54");
        if (!this.isDraggingClamp) {
          const dockPulse = 0.5 + Math.sin(this.elapsedTotal * 10) * 0.5;
          this.leakAlertGfx.lineStyle(2.5, 16760388, dockPulse);
          this.leakAlertGfx.strokeCircle(L.clampDockX, L.clampDockY - 6, 36);
        }
      } else {
        this.leakBannerText.setText("COOLANT LOOP OK").setColor("#6df3ff");
      }
      if (this.eqFeedbackTimer > 0) {
        this.eqFeedbackLabel.setText(this.eqFeedbackText).setColor(this.eqFeedbackColor);
      } else {
        this.eqFeedbackLabel.setText("Balance A & Z to stabilize reactor").setColor("#8cb7cc");
      }
    }
    refreshOverlayIfVisible() {
      if (this.screen !== "playing") {
        this.renderOverlay();
      }
    }
    renderOverlay() {
      this.overlayContainer.removeAll(true);
      if (this.screen === "playing") {
        this.overlayContainer.setVisible(false);
        return;
      }
      this.overlayContainer.setVisible(true);
      const { w, h, compact } = this.layout;
      const dim = this.add.graphics();
      dim.fillStyle(199189, 0.74);
      dim.fillRect(0, 0, w, h);
      this.overlayContainer.add(dim);
      const cardW = Math.min(compact ? 560 : 660, w - 36);
      const cardH = Math.min(compact ? 310 : 410, h - 32);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const card = this.add.graphics();
      card.fillStyle(464939, 0.95);
      card.lineStyle(2.5, 3331839, 0.88);
      card.fillRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
      card.strokeRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
      card.fillStyle(2282751, 0.2);
      card.fillRoundedRect(cx - cardW * 0.5 + 8, cy - cardH * 0.5 + 8, cardW - 16, compact ? 38 : 48, 10);
      this.overlayContainer.add(card);
      if (this.screen === "title") {
        const kTag = this.add.text(cx, cy - cardH * 0.5 + (compact ? 26 : 32), "CLEAN-ENERGY FISSION CONTROL TERMINAL", {
          fontFamily: FONT_MONO,
          fontSize: compact ? "11px" : "13px",
          fontStyle: "bold",
          color: "#7ef4ff"
        }).setOrigin(0.5);
        const title = this.add.text(cx, cy - cardH * 0.5 + (compact ? 74 : 96), "CORE BALANCE PROTOCOL", {
          fontFamily: FONT_UI,
          fontSize: compact ? "30px" : "42px",
          fontStyle: "bold",
          color: "#ffffff"
        }).setOrigin(0.5).setShadow(0, 3, "#00aaff", 10, false, true);
        const sub = this.add.text(
          cx,
          cy - cardH * 0.5 + (compact ? 112 : 144),
          "Keep multiplication factor k near 1.0 to power the city without overheating.",
          {
            fontFamily: FONT_UI,
            fontSize: compact ? "13px" : "16px",
            color: "#b8e8f8",
            align: "center",
            wordWrap: { width: cardW - 44 }
          }
        ).setOrigin(0.5);
        const cues = [
          "1. RODS (Drag / W-S): Intercept neutrons to hold k \u2248 1.0",
          "2. EQUATIONS (Tap / 1-3): Balance A & Z to stabilize core",
          "3. PIPE LEAKS: Drag the amber Clamp onto hissing joints"
        ];
        const cueStartY = cy + (compact ? 2 : 14);
        const cueGap = compact ? 24 : 30;
        cues.forEach((line, idx) => {
          const t = this.add.text(cx, cueStartY + idx * cueGap, line, {
            fontFamily: FONT_MONO,
            fontSize: compact ? "11px" : "13px",
            fontStyle: "bold",
            color: idx === 2 ? "#ffcb77" : "#8bf2ff",
            align: "center"
          }).setOrigin(0.5);
          this.overlayContainer.add(t);
        });
        const bestTxt = this.saveData.bestScore > 0 ? this.add.text(cx, cy + cardH * 0.5 - (compact ? 76 : 92), `BEST SCORE: ${this.saveData.bestScore}`, {
          fontFamily: FONT_MONO,
          fontSize: compact ? "12px" : "13px",
          fontStyle: "bold",
          color: "#7ef4ff"
        }).setOrigin(0.5) : null;
        const startBtn = this.makeOverlayCta(cx, cy + cardH * 0.5 - (compact ? 38 : 48), "START SHIFT 1", () => {
          this.startShift(1, true);
        });
        this.overlayContainer.add([kTag, title, sub, startBtn]);
        if (bestTxt) this.overlayContainer.add(bestTxt);
      } else if (this.screen === "shift_complete") {
        const header = this.add.text(cx, cy - cardH * 0.5 + (compact ? 26 : 32), `SHIFT ${this.shift} COMPLETE \u2014 CITY POWER SECURED`, {
          fontFamily: FONT_MONO,
          fontSize: compact ? "12px" : "14px",
          fontStyle: "bold",
          color: "#6effc8"
        }).setOrigin(0.5);
        const scoreTxt = this.add.text(
          cx,
          cy - cardH * 0.5 + (compact ? 74 : 92),
          `SCORE ${Math.round(this.score)}   \u2022   EQUATIONS ${this.equationsSolved}   \u2022   LEAKS SEALED ${this.leaksSealed}`,
          {
            fontFamily: FONT_MONO,
            fontSize: compact ? "12px" : "15px",
            fontStyle: "bold",
            color: "#e8fbff"
          }
        ).setOrigin(0.5);
        const abSprite = this.add.image(cx - (compact ? 110 : 140), cy + 6, "auto_balancer").setScale(compact ? 0.34 : 0.44);
        const abTitle = this.add.text(
          cx - (compact ? 45 : 60),
          cy - 18,
          this.autoBalancerLevel === 1 ? "UNLOCKED: MECHANICAL AUTO-BALANCER" : `UPGRADED: AUTO-BALANCER LV.${this.autoBalancerLevel}`,
          {
            fontFamily: FONT_UI,
            fontSize: compact ? "15px" : "19px",
            fontStyle: "bold",
            color: "#7ef4ff"
          }
        ).setOrigin(0, 0.5);
        const abDesc = this.add.text(
          cx - (compact ? 45 : 60),
          cy + 14,
          "Automatically offsets minor neutron drifts\nto keep k near 1.0 during heavy shifts.",
          {
            fontFamily: FONT_UI,
            fontSize: compact ? "12px" : "14px",
            color: "#b8e4f5"
          }
        ).setOrigin(0, 0.5);
        const nextBtn = this.makeOverlayCta(
          cx,
          cy + cardH * 0.5 - (compact ? 38 : 48),
          `START SHIFT ${this.shift + 1}`,
          () => {
            this.startShift(this.shift + 1, false);
          }
        );
        this.overlayContainer.add([header, scoreTxt, abSprite, abTitle, abDesc, nextBtn]);
      } else if (this.screen === "gameover") {
        const isMeltdown = this.lossReason === "meltdown";
        const header = this.add.text(cx, cy - cardH * 0.5 + (compact ? 26 : 32), isMeltdown ? "EMERGENCY SCRAM TRIGGERED" : "CITY GRID OFFLINE", {
          fontFamily: FONT_MONO,
          fontSize: compact ? "12px" : "14px",
          fontStyle: "bold",
          color: "#ff7d6b"
        }).setOrigin(0.5);
        const title = this.add.text(cx, cy - cardH * 0.5 + (compact ? 74 : 96), isMeltdown ? "CORE MELTDOWN" : "CITY BLACKOUT", {
          fontFamily: FONT_UI,
          fontSize: compact ? "30px" : "40px",
          fontStyle: "bold",
          color: "#ff6b57"
        }).setOrigin(0.5);
        const tip = this.add.text(
          cx,
          cy - 10,
          isMeltdown ? "Core temperature reached 100\xB0. Lower boron rods, clamp pipe leaks, and use Coolant Flush!" : "City power stalled too long. Raise boron rods when k drops below 0.88 to keep fission active!",
          {
            fontFamily: FONT_UI,
            fontSize: compact ? "13px" : "15px",
            color: "#cdeaf5",
            align: "center",
            wordWrap: { width: cardW - 56 }
          }
        ).setOrigin(0.5);
        const stats = this.add.text(
          cx,
          cy + (compact ? 34 : 46),
          `SHIFT ${this.shift}   \u2022   SCORE ${Math.round(this.score)}   \u2022   BEST ${this.saveData.bestScore}
EQUATIONS BALANCED: ${this.equationsSolved}   \u2022   LEAKS SEALED: ${this.leaksSealed}`,
          {
            fontFamily: FONT_MONO,
            fontSize: compact ? "11px" : "14px",
            fontStyle: "bold",
            color: "#8cf6ff",
            align: "center"
          }
        ).setOrigin(0.5);
        const retryBtn = this.makeOverlayCta(cx, cy + cardH * 0.5 - (compact ? 38 : 48), "NEW SHIFT", () => {
          this.startShift(1, true);
        });
        this.overlayContainer.add([header, title, tip, stats, retryBtn]);
      }
    }
    makeOverlayCta(x, y, label, onClick) {
      const compact = this.layout.compact;
      const bw = compact ? 220 : 260;
      const bh = compact ? 44 : 52;
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 1762047 : 1031648, 1);
        g.lineStyle(2, 13172735, 0.95);
        g.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 10);
        g.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 10);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: FONT_UI,
        fontSize: compact ? "17px" : "20px",
        fontStyle: "bold",
        color: "#031322"
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, bw + 12, bh + 12).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => draw(true));
      hit.on("pointerout", () => draw(false));
      hit.on("pointerdown", () => {
        onClick();
      });
      c.add([g, txt, hit]);
      return c;
    }
  };

  // src/main.ts
  async function waitForFonts() {
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 900))
        ]);
      }
    } catch {
    }
  }
  async function bootGame() {
    await waitForFonts();
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#060d18",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BootScene, ReactorScene]
    };
    const game = new import_phaser3.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
  }
  bootGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWg1eEpZZy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVhY3RvclNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2hlbWlzdHJ5LnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgUmVhY3RvclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmVhY3RvclNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gd2FpdEZvckZvbnRzKCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDkwMCkpLFxuICAgICAgXSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCBsb2FkaW5nIEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RHYW1lKCk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCB3YWl0Rm9yRm9udHMoKTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKTtcbiAgY29uc3Qgd2lkdGggPSBjb250YWluZXI/LmNsaWVudFdpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gIGNvbnN0IGhlaWdodCA9IGNvbnRhaW5lcj8uY2xpZW50SGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjA7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MGQxOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgUmVhY3RvclNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gU2FmZWd1YXJkIFdlYkdMIGNvbnRleHQgbG9zc1xuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcbn1cblxuYm9vdEdhbWUoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2Rlc2snLCAnYXNzZXRzL2JhY2tncm91bmRzL2NvbnRyb2xfZGVza19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlYWN0b3JfdmVzc2VsJywgJ2Fzc2V0cy9zcHJpdGVzL3JlYWN0b3JfdmVzc2VsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9yb25fcm9kJywgJ2Fzc2V0cy9zcHJpdGVzL2Jvcm9uX3JvZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpcGVfY2xhbXAnLCAnYXNzZXRzL3Nwcml0ZXMvcGlwZV9jbGFtcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nvb2xhbnRfcGlwZScsICdhc3NldHMvc3ByaXRlcy9jb29sYW50X3BpcGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhdXRvX2JhbGFuY2VyJywgJ2Fzc2V0cy9zcHJpdGVzL2F1dG9fYmFsYW5jZXIucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlUGFydGljbGVUZXh0dXJlcygpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1JlYWN0b3JTY2VuZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQYXJ0aWNsZVRleHR1cmVzKCk6IHZvaWQge1xuICAgIC8vIEdsb3dpbmcgQ2hlcmVua292IG5ldXRyb24gcGFydGljbGUgKDMyeDMyIHBvd2VyLW9mLXR3bylcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdmeF9uZXV0cm9uJykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdmeF9uZXV0cm9uJywgMzIsIDMyKTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxNiwgMTYsIDIsIDE2LCAxNiwgMTUpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjMyLCAncmdiYSgxMjAsIDI0MCwgMjU1LCAwLjk1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjY4LCAncmdiYSgwLCAxODAsIDI1NSwgMC40NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMTQwLCAyNTUsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXaXNweSBzdGVhbS92YXBvciBjbG91ZCBwdWZmICg2NHg2NCBwb3dlci1vZi10d28pXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZnhfdmFwb3InKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2Z4X3ZhcG9yJywgNjQsIDY0KTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgzMiwgMzIsIDQsIDMyLCAzMiwgMzApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMjUsIDI0NSwgMjU1LCAwLjcyKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDE4MCwgMjIwLCAyNDAsIDAuMzQpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE0MCwgMTkwLCAyMjAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgNjQsIDY0KTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmlzcCBzcGFyay9mbGFzaCBidXJzdCAoMzJ4MzIgcG93ZXItb2YtdHdvKVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X3NwYXJrJykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdmeF9zcGFyaycsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAxLCAxNiwgMTYsIDE1KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTUsIDIzMCwgMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMCwgMjMwLCAyNTUsIDAuOCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMTgwLCAyNTUsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGJ1aWxkQ2hvaWNlcyxcbiAgZ2V0Q29uc2VydmF0aW9uU3VtbWFyeSxcbiAgcGlja05leHRFcXVhdGlvbixcbiAgdHlwZSBTaHVmZmxlZENob2ljZSxcbn0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEsIHRyaWdnZXJIYXB0aWMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMb3NzUmVhc29uLFxuICBOdWNsZWFyRXF1YXRpb24sXG4gIE51Y2xpZGVUZXJtLFxuICBTYXZlRGF0YSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTmV1dHJvblNpbSB7XG4gIC8qKiBOb3JtYWxpemVkIHBvc2l0aW9uIGluc2lkZSByZWFjdG9yIGNvcmUgd2luZG93OiB4IGluIFswLDFdLCB5IGluIFswLDFdICovXG4gIG54OiBudW1iZXI7XG4gIG55OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbn1cblxuaW50ZXJmYWNlIFZhcG9yUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNjYWxlOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHRvcEJhckg6IG51bWJlcjtcbiAgLy8gUGlwZSB6b25lIChsZWZ0KVxuICBwaXBlWDogbnVtYmVyO1xuICBwaXBlVG9wWTogbnVtYmVyO1xuICBwaXBlQm90WTogbnVtYmVyO1xuICBwaXBlU2NhbGU6IG51bWJlcjtcbiAgam9pbnRDb29yZHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdO1xuICBjbGFtcERvY2tYOiBudW1iZXI7XG4gIGNsYW1wRG9ja1k6IG51bWJlcjtcbiAgY2xhbXBTY2FsZTogbnVtYmVyO1xuICAvLyBSZWFjdG9yIHpvbmUgKGNlbnRlci1sZWZ0KVxuICByZWFjdG9yWDogbnVtYmVyO1xuICByZWFjdG9yWTogbnVtYmVyO1xuICByZWFjdG9yU2NhbGU6IG51bWJlcjtcbiAgd2luZG93UmVjdDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfTtcbiAgcm9kU2xpZGVyWDogbnVtYmVyO1xuICByb2RTbGlkZXJUb3A6IG51bWJlcjtcbiAgcm9kU2xpZGVyQm90OiBudW1iZXI7XG4gIGNvb2xhbnRCdG5YOiBudW1iZXI7XG4gIGNvb2xhbnRCdG5ZOiBudW1iZXI7XG4gIGNvb2xhbnRCdG5XOiBudW1iZXI7XG4gIGNvb2xhbnRCdG5IOiBudW1iZXI7XG4gIGF1dG9YOiBudW1iZXI7XG4gIGF1dG9ZOiBudW1iZXI7XG4gIGF1dG9TY2FsZTogbnVtYmVyO1xuICAvLyBFcXVhdGlvbiBwYW5lbCAocmlnaHQpXG4gIGVxWDogbnVtYmVyO1xuICBlcVk6IG51bWJlcjtcbiAgZXFXOiBudW1iZXI7XG4gIGVxSDogbnVtYmVyO1xufVxuXG5jb25zdCBGT05UX1VJID0gJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuY29uc3QgRk9OVF9NT05PID0gJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuXG4vLyBFeGFjdCB3aW5kb3cgYmJveCBpbiByZWFjdG9yX3Zlc3NlbC5wbmcgKDUxMng1MTIpOiB4MDoxNTksIHkwOjEyNSwgdzoxOTQsIGg6MjczXG5jb25zdCBWRVNTRUxfV0lOID0geyB4MDogMTU5IC8gNTEyLCB5MDogMTI1IC8gNTEyLCB3OiAxOTQgLyA1MTIsIGg6IDI3MyAvIDUxMiB9O1xuXG5leHBvcnQgY2xhc3MgUmVhY3RvclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gLS0tIEdhbWUgc3RhdGUgLS0tXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSBzaGlmdCA9IDE7XG4gIHByaXZhdGUgc2hpZnREdXJhdGlvbiA9IDYwO1xuICBwcml2YXRlIHNoaWZ0VGltZUxlZnQgPSA2MDtcbiAgcHJpdmF0ZSBrRmFjdG9yID0gMS4wO1xuICBwcml2YXRlIHRlbXBlcmF0dXJlID0gMzI7IC8vIDAuLjEwMCAoMTAwID0gbWVsdGRvd24pXG4gIHByaXZhdGUgY2l0eVBvd2VyID0gNTU7IC8vIDAuLjEwMCBNVyVcbiAgcHJpdmF0ZSBncmlkU3RhYmlsaXR5ID0gMTAwOyAvLyAwLi4xMDAgKDAgPSBibGFja291dClcbiAgcHJpdmF0ZSByb2REZXB0aCA9IDAuNTsgLy8gMCAocmFpc2VkKSAuLiAxIChmdWxseSBpbnNlcnRlZClcbiAgcHJpdmF0ZSB0YXJnZXRSb2REZXB0aCA9IDAuNTtcbiAgcHJpdmF0ZSBjb29sYW50Q29vbGRvd24gPSAwOyAvLyBzZWNvbmRzIHJlbWFpbmluZ1xuICBwcml2YXRlIGNvb2xhbnRGbGFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlcXVhdGlvbnNTb2x2ZWQgPSAwO1xuICBwcml2YXRlIGVxdWF0aW9uU3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBsZWFrc1NlYWxlZCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlTGVha1BpcGUgPSAtMTsgLy8gLTEgbm9uZSwgMCB0b3AvbGVmdCwgMSBib3R0b20vcmlnaHRcbiAgcHJpdmF0ZSBsZWFrU2V2ZXJpdHkgPSAwO1xuICBwcml2YXRlIG5leHRMZWFrVGltZXIgPSAxNDtcbiAgcHJpdmF0ZSBhdXRvQmFsYW5jZXJMZXZlbCA9IDA7XG4gIHByaXZhdGUgYXV0b0JhbGFuY2VyRW5hYmxlZCA9IHRydWU7XG4gIHByaXZhdGUgbG9zc1JlYXNvbjogTG9zc1JlYXNvbiA9IG51bGw7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgd2FybmluZ0JlZXBUaW1lciA9IDA7XG4gIHByaXZhdGUgZHJpZnRQaGFzZSA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZFRvdGFsID0gMDtcblxuICAvLyAtLS0gRXF1YXRpb24gc3RhdGUgLS0tXG4gIHByaXZhdGUgY3VycmVudEVxdWF0aW9uITogTnVjbGVhckVxdWF0aW9uO1xuICBwcml2YXRlIGN1cnJlbnRDaG9pY2VzOiBTaHVmZmxlZENob2ljZVtdID0gW107XG4gIHByaXZhdGUgZXFGZWVkYmFja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBlcUZlZWRiYWNrVGV4dCA9ICcnO1xuICBwcml2YXRlIGVxRmVlZGJhY2tDb2xvciA9ICcjNWVmMmZmJztcbiAgcHJpdmF0ZSBlcVNvbHZlZFB1bHNlID0gMDtcblxuICAvLyAtLS0gU2ltdWxhdGlvbiBlbnRpdGllcyAtLS1cbiAgcHJpdmF0ZSBuZXV0cm9uczogTmV1dHJvblNpbVtdID0gW107XG4gIHByaXZhdGUgdmFwb3JzOiBWYXBvclBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHZhcG9yU3Bhd25BY2N1bSA9IDA7XG4gIHByaXZhdGUgZmlzc2lvblNwYXduQWNjdW0gPSAwO1xuXG4gIC8vIC0tLSBJbnB1dCBzdGF0ZSAtLS1cbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB1cDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkb3duOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGVudGVyOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG9uZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB0d286IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdGhyZWU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAga2V5QTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBrZXlNOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIGlzRHJhZ2dpbmdSb2QgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nQ2xhbXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob2xkaW5nUmFpc2UgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob2xkaW5nTG93ZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjbGFtcEhvbWVQb3MgPSB7IHg6IDAsIHk6IDAgfTtcblxuICAvLyAtLS0gTGF5b3V0IC0tLVxuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICAvLyAtLS0gRGlzcGxheSBPYmplY3RzIC0tLVxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmdTY3JpbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkZXNrR2xhc3NPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIFJlYWN0b3IgdmVzc2VsICYgaW50ZXJuYWxzXG4gIHByaXZhdGUgY29yZUdsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29yZU1hc2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29yZU1hc2shOiBQaGFzZXIuRGlzcGxheS5NYXNrcy5HZW9tZXRyeU1hc2s7XG4gIHByaXZhdGUgcmVhY3RvclZlc3NlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib3JvblJvZHM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgcm9kQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvZFNsaWRlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb2RIYW5kbGVab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgcmFpc2VCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxvd2VyQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBrTWV0ZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUga1ZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGtTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQ29vbGFudCBGbHVzaCBCdXR0b25cbiAgcHJpdmF0ZSBjb29sYW50QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29vbGFudEJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29vbGFudEJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBBdXRvLUJhbGFuY2VyIG1vZHVsZVxuICBwcml2YXRlIGF1dG9QYW5lbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhdXRvU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGF1dG9UaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhdXRvU3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF1dG9ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gQ29vbGFudCBQaXBlcyAmIENsYW1wXG4gIHByaXZhdGUgcGlwZVBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBpcGVTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGxlYWtBbGVydEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZWFrQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNsYW1wRG9ja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjbGFtcERvY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBpcGVDbGFtcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBUb3AgSFVEXG4gIHByaXZhdGUgdG9wSHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFNoaWZ0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFBvd2VyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRUZW1wTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRNdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRNdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFJpZ2h0IEVxdWF0aW9uIENvbnNvbGVcbiAgcHJpdmF0ZSBlcVBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVxQ2F0ZWdvcnlUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXFTdHJlYWtUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXFIaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVxRmVlZGJhY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVxRm9ybXVsYUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2hvaWNlQ29udGFpbmVyczogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcltdID0gW107XG4gIHByaXZhdGUgY2hvaWNlQmdzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3NbXSA9IFtdO1xuICBwcml2YXRlIGNob2ljZVpvbmVzOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZVtdID0gW107XG5cbiAgLy8gT3ZlcmxheXMgKFRpdGxlLCBTaGlmdCBDb21wbGV0ZSwgR2FtZSBPdmVyKVxuICBwcml2YXRlIG92ZXJsYXlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdSZWFjdG9yU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICB0aGlzLnNoaWZ0RHVyYXRpb24gPSA2MDtcbiAgICB0aGlzLnNoaWZ0VGltZUxlZnQgPSA2MDtcbiAgICB0aGlzLmtGYWN0b3IgPSAxLjA7XG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IDMwO1xuICAgIHRoaXMuY2l0eVBvd2VyID0gNTU7XG4gICAgdGhpcy5ncmlkU3RhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMucm9kRGVwdGggPSAwLjU7XG4gICAgdGhpcy50YXJnZXRSb2REZXB0aCA9IDAuNTtcbiAgICB0aGlzLmNvb2xhbnRDb29sZG93biA9IDA7XG4gICAgdGhpcy5jb29sYW50Rmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5lcXVhdGlvbnNTb2x2ZWQgPSAwO1xuICAgIHRoaXMuZXF1YXRpb25TdHJlYWsgPSAwO1xuICAgIHRoaXMubGVha3NTZWFsZWQgPSAwO1xuICAgIHRoaXMuYWN0aXZlTGVha1BpcGUgPSAtMTtcbiAgICB0aGlzLmxlYWtTZXZlcml0eSA9IDA7XG4gICAgdGhpcy5uZXh0TGVha1RpbWVyID0gMTQ7XG4gICAgdGhpcy5hdXRvQmFsYW5jZXJMZXZlbCA9IDA7XG4gICAgdGhpcy5hdXRvQmFsYW5jZXJFbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLmxvc3NSZWFzb24gPSBudWxsO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nUm9kID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nQ2xhbXAgPSBmYWxzZTtcbiAgICB0aGlzLmhvbGRpbmdSYWlzZSA9IGZhbHNlO1xuICAgIHRoaXMuaG9sZGluZ0xvd2VyID0gZmFsc2U7XG4gICAgdGhpcy5uZXV0cm9ucyA9IFtdO1xuICAgIHRoaXMudmFwb3JzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmJvcm9uUm9kcyA9IFtdO1xuICAgIHRoaXMucGlwZVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmNob2ljZUNvbnRhaW5lcnMgPSBbXTtcbiAgICB0aGlzLmNob2ljZUJncyA9IFtdO1xuICAgIHRoaXMuY2hvaWNlWm9uZXMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gTm9uLWJsb2NraW5nIHNhdmUgaHlkcmF0aW9uXG4gICAgbG9hZFNhdmVEYXRhKCkudGhlbigoZGF0YSkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGRhdGE7XG4gICAgICB0aGlzLnJlZnJlc2hPdmVybGF5SWZWaXNpYmxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1aWxkQmFja2dyb3VuZCgpO1xuICAgIHRoaXMuYnVpbGRUb3BIdWQoKTtcbiAgICB0aGlzLmJ1aWxkUGlwZXNBbmRDbGFtcCgpO1xuICAgIHRoaXMuYnVpbGRSZWFjdG9yQ29yZSgpO1xuICAgIHRoaXMuYnVpbGRFcXVhdGlvbkNvbnNvbGUoKTtcbiAgICB0aGlzLmJ1aWxkT3ZlcmxheUNvbnRhaW5lcigpO1xuICAgIHRoaXMuc2V0dXBJbnB1dHMoKTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCBuZXV0cm9ucyAmIGVxdWF0aW9uXG4gICAgdGhpcy5zZWVkTmV1dHJvbnMoMTYpO1xuICAgIHRoaXMubG9hZE5ld0VxdWF0aW9uKG51bGwpO1xuXG4gICAgLy8gQXBwbHkgaW5pdGlhbCBsYXlvdXRcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5yZW5kZXJPdmVybGF5KCk7XG5cbiAgICAvLyBSZWdpc3RlciByZXNpemUgbGlzdGVuZXIgYW5kIGNsZWFuIHVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgICB0aGlzLnJlbmRlck92ZXJsYXkoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICBhdWRpby51cGRhdGVSZWFjdG9ySHVtKDAsIDAsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMuZXhwb3NlR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGdldFNuYXBzaG90ID0gKCk6IEdhbWVTdGF0ZVNuYXBzaG90ID0+ICh7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLCBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpKSxcbiAgICAgIGxpdmVzOiB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnQsXG4gICAgICBzaGlmdFRpbWVMZWZ0OiBOdW1iZXIodGhpcy5zaGlmdFRpbWVMZWZ0LnRvRml4ZWQoMikpLFxuICAgICAgc2hpZnREdXJhdGlvbjogdGhpcy5zaGlmdER1cmF0aW9uLFxuICAgICAga0ZhY3RvcjogTnVtYmVyKHRoaXMua0ZhY3Rvci50b0ZpeGVkKDMpKSxcbiAgICAgIHRlbXBlcmF0dXJlOiBOdW1iZXIodGhpcy50ZW1wZXJhdHVyZS50b0ZpeGVkKDEpKSxcbiAgICAgIGNpdHlQb3dlcjogTnVtYmVyKHRoaXMuY2l0eVBvd2VyLnRvRml4ZWQoMSkpLFxuICAgICAgZ3JpZFN0YWJpbGl0eTogTnVtYmVyKHRoaXMuZ3JpZFN0YWJpbGl0eS50b0ZpeGVkKDEpKSxcbiAgICAgIHJvZERlcHRoOiBOdW1iZXIodGhpcy5yb2REZXB0aC50b0ZpeGVkKDMpKSxcbiAgICAgIGNvb2xhbnRDb29sZG93bjogTnVtYmVyKHRoaXMuY29vbGFudENvb2xkb3duLnRvRml4ZWQoMikpLFxuICAgICAgZXF1YXRpb25zU29sdmVkOiB0aGlzLmVxdWF0aW9uc1NvbHZlZCxcbiAgICAgIGVxdWF0aW9uU3RyZWFrOiB0aGlzLmVxdWF0aW9uU3RyZWFrLFxuICAgICAgbGVha3NTZWFsZWQ6IHRoaXMubGVha3NTZWFsZWQsXG4gICAgICBhY3RpdmVMZWFrUGlwZTogdGhpcy5hY3RpdmVMZWFrUGlwZSxcbiAgICAgIGxlYWtTZXZlcml0eTogTnVtYmVyKHRoaXMubGVha1NldmVyaXR5LnRvRml4ZWQoMikpLFxuICAgICAgYXV0b0JhbGFuY2VyTGV2ZWw6IHRoaXMuYXV0b0JhbGFuY2VyTGV2ZWwsXG4gICAgICBhdXRvQmFsYW5jZXJFbmFibGVkOiB0aGlzLmF1dG9CYWxhbmNlckVuYWJsZWQsXG4gICAgICBsb3NzUmVhc29uOiB0aGlzLmxvc3NSZWFzb24sXG4gICAgICBtdXRlZDogYXVkaW8ubXV0ZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmxheW91dD8ucmVhY3RvclggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5sYXlvdXQ/LnJlYWN0b3JZID8/IDApLFxuICAgICAgICByb2REZXB0aDogTnVtYmVyKHRoaXMucm9kRGVwdGgudG9GaXhlZCgzKSksXG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBnZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydFNoaWZ0KDEsIHRydWUpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ4MDtcbiAgICBjb25zdCB0b3BCYXJIID0gY29tcGFjdCA/IDQ0IDogNTY7XG4gICAgY29uc3QgcGFkID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgYm9keVRvcCA9IHRvcEJhckggKyBwYWQ7XG4gICAgY29uc3QgYm9keUggPSBNYXRoLm1heCgyNDAsIGggLSBib2R5VG9wIC0gcGFkKTtcbiAgICBjb25zdCBib2R5TWlkWSA9IGJvZHlUb3AgKyBib2R5SCAqIDAuNTtcblxuICAgIC8vIDMgaG9yaXpvbnRhbCBjb2x1bW5zOlxuICAgIC8vIExlZnQ6IENvb2xhbnQgUGlwZXMgJiBDbGFtcCBEb2NrICh+MjElIHdpZHRoKVxuICAgIC8vIENlbnRlcjogUmVhY3RvciBDb3JlICsgUm9kIFNsaWRlciArIENvb2xhbnQgRmx1c2ggKyBBdXRvLUJhbGFuY2VyICh+MzklIHdpZHRoKVxuICAgIC8vIFJpZ2h0OiBBdG9taWMtTWFzcyBFcXVhdGlvbiBDb25zb2xlICh+MzYlIHdpZHRoKVxuICAgIGNvbnN0IHBpcGVDb2xXID0gTWF0aC5tYXgoMTI2LCBNYXRoLm1pbigyMjAsIHcgKiAwLjE5KSk7XG4gICAgY29uc3QgZXFXID0gTWF0aC5tYXgoMjU1LCBNYXRoLm1pbig0NDAsIHcgKiAwLjM2NSkpO1xuICAgIGNvbnN0IGNlbnRlclN0YXJ0ID0gcGFkICsgcGlwZUNvbFcgKyBwYWQgKiAwLjc7XG4gICAgY29uc3QgY2VudGVyRW5kID0gdyAtIHBhZCAtIGVxVyAtIHBhZCAqIDAuNztcbiAgICBjb25zdCBjZW50ZXJXID0gTWF0aC5tYXgoMjIwLCBjZW50ZXJFbmQgLSBjZW50ZXJTdGFydCk7XG5cbiAgICAvLyBQaXBlIGNvbHVtbiBnZW9tZXRyeVxuICAgIGNvbnN0IHBpcGVYID0gcGFkICsgcGlwZUNvbFcgKiAwLjU7XG4gICAgY29uc3QgcGlwZUFyZWFIID0gYm9keUggKiAwLjY2O1xuICAgIGNvbnN0IHBpcGVTY2FsZSA9IE1hdGgubWluKChwaXBlQXJlYUggKiAwLjQ4KSAvIDUxMiwgKHBpcGVDb2xXICogMC41MikgLyAyNTYpO1xuICAgIGNvbnN0IHBpcGVIID0gNTEyICogcGlwZVNjYWxlO1xuICAgIGNvbnN0IHBpcGVUb3BZID0gYm9keVRvcCArIHBpcGVIICogMC41NCArIChjb21wYWN0ID8gMTYgOiAyMik7XG4gICAgY29uc3QgcGlwZUJvdFkgPSBwaXBlVG9wWSArIHBpcGVIICogMC45NjtcbiAgICAvLyBKb2ludCBjZW50ZXIgaXMgZXhhY3QgbWlkZGxlIG9mIGNvb2xhbnRfcGlwZS5wbmdcbiAgICBjb25zdCBqb2ludENvb3JkcyA9IFtcbiAgICAgIHsgeDogcGlwZVgsIHk6IHBpcGVUb3BZIH0sXG4gICAgICB7IHg6IHBpcGVYLCB5OiBwaXBlQm90WSB9LFxuICAgIF07XG4gICAgY29uc3QgY2xhbXBEb2NrWCA9IHBpcGVYO1xuICAgIGNvbnN0IGNsYW1wRG9ja1kgPSBib2R5VG9wICsgYm9keUggLSAoY29tcGFjdCA/IDQyIDogNTgpO1xuICAgIGNvbnN0IGNsYW1wU2NhbGUgPSBNYXRoLm1pbigoY29tcGFjdCA/IDY0IDogODQpIC8gMjU2LCAocGlwZUNvbFcgKiAwLjUyKSAvIDI1Nik7XG5cbiAgICAvLyBSZWFjdG9yIGNlbnRlciBnZW9tZXRyeVxuICAgIGNvbnN0IHZlc3NlbE1heEggPSBib2R5SCAqIChjb21wYWN0ID8gMC42NiA6IDAuNjgpO1xuICAgIGNvbnN0IHZlc3NlbE1heFcgPSBjZW50ZXJXICogMC41ODtcbiAgICBjb25zdCByZWFjdG9yU2NhbGUgPSBNYXRoLm1pbih2ZXNzZWxNYXhIIC8gNTEyLCB2ZXNzZWxNYXhXIC8gNTEyKTtcbiAgICBjb25zdCB2ZXNzZWxTaXplID0gNTEyICogcmVhY3RvclNjYWxlO1xuICAgIGNvbnN0IHJlYWN0b3JYID0gY2VudGVyU3RhcnQgKyBjZW50ZXJXICogMC40NDtcbiAgICBjb25zdCByZWFjdG9yWSA9IGJvZHlUb3AgKyB2ZXNzZWxTaXplICogMC41ICsgKGNvbXBhY3QgPyA4IDogMTYpO1xuXG4gICAgY29uc3Qgd2luWCA9IHJlYWN0b3JYIC0gdmVzc2VsU2l6ZSAqIDAuNSArIFZFU1NFTF9XSU4ueDAgKiB2ZXNzZWxTaXplO1xuICAgIGNvbnN0IHdpblkgPSByZWFjdG9yWSAtIHZlc3NlbFNpemUgKiAwLjUgKyBWRVNTRUxfV0lOLnkwICogdmVzc2VsU2l6ZTtcbiAgICBjb25zdCB3aW5XID0gVkVTU0VMX1dJTi53ICogdmVzc2VsU2l6ZTtcbiAgICBjb25zdCB3aW5IID0gVkVTU0VMX1dJTi5oICogdmVzc2VsU2l6ZTtcblxuICAgIGNvbnN0IHJvZFNsaWRlclggPSByZWFjdG9yWCArIHZlc3NlbFNpemUgKiAwLjM4ICsgKGNvbXBhY3QgPyAxNiA6IDI0KTtcbiAgICBjb25zdCByb2RTbGlkZXJUb3AgPSB3aW5ZICsgNjtcbiAgICBjb25zdCByb2RTbGlkZXJCb3QgPSB3aW5ZICsgd2luSCAtIDY7XG5cbiAgICAvLyBDb29sYW50IGZsdXNoICYgQXV0by1iYWxhbmNlciBhbG9uZyBib3R0b20gb2YgY2VudGVyIGNvbHVtblxuICAgIGNvbnN0IGJvdHRvbVJvd1kgPSBib2R5VG9wICsgYm9keUggLSAoY29tcGFjdCA/IDM0IDogNDQpO1xuICAgIGNvbnN0IGNvb2xhbnRCdG5XID0gTWF0aC5taW4oY29tcGFjdCA/IDEzOCA6IDE3NiwgY2VudGVyVyAqIDAuNTQpO1xuICAgIGNvbnN0IGNvb2xhbnRCdG5IID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgY29uc3QgY29vbGFudEJ0blggPSBjZW50ZXJTdGFydCArIGNvb2xhbnRCdG5XICogMC41ICsgNDtcbiAgICBjb25zdCBjb29sYW50QnRuWSA9IGJvdHRvbVJvd1k7XG5cbiAgICBjb25zdCBhdXRvWCA9IGNlbnRlckVuZCAtIChjb21wYWN0ID8gNTQgOiA3NCk7XG4gICAgY29uc3QgYXV0b1kgPSBib3R0b21Sb3dZO1xuICAgIGNvbnN0IGF1dG9TY2FsZSA9IChjb21wYWN0ID8gNDggOiA2NCkgLyAyNTY7XG5cbiAgICAvLyBFcXVhdGlvbiBwYW5lbCBnZW9tZXRyeVxuICAgIGNvbnN0IGVxWCA9IHcgLSBwYWQgLSBlcVc7XG4gICAgY29uc3QgZXFZID0gYm9keVRvcDtcbiAgICBjb25zdCBlcUggPSBib2R5SDtcblxuICAgIHJldHVybiB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGNvbXBhY3QsXG4gICAgICB0b3BCYXJILFxuICAgICAgcGlwZVgsXG4gICAgICBwaXBlVG9wWSxcbiAgICAgIHBpcGVCb3RZLFxuICAgICAgcGlwZVNjYWxlLFxuICAgICAgam9pbnRDb29yZHMsXG4gICAgICBjbGFtcERvY2tYLFxuICAgICAgY2xhbXBEb2NrWSxcbiAgICAgIGNsYW1wU2NhbGUsXG4gICAgICByZWFjdG9yWCxcbiAgICAgIHJlYWN0b3JZLFxuICAgICAgcmVhY3RvclNjYWxlLFxuICAgICAgd2luZG93UmVjdDogeyB4OiB3aW5YLCB5OiB3aW5ZLCB3OiB3aW5XLCBoOiB3aW5IIH0sXG4gICAgICByb2RTbGlkZXJYLFxuICAgICAgcm9kU2xpZGVyVG9wLFxuICAgICAgcm9kU2xpZGVyQm90LFxuICAgICAgY29vbGFudEJ0blgsXG4gICAgICBjb29sYW50QnRuWSxcbiAgICAgIGNvb2xhbnRCdG5XLFxuICAgICAgY29vbGFudEJ0bkgsXG4gICAgICBhdXRvWCxcbiAgICAgIGF1dG9ZLFxuICAgICAgYXV0b1NjYWxlLFxuICAgICAgZXFYLFxuICAgICAgZXFZLFxuICAgICAgZXFXLFxuICAgICAgZXFILFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfZGVzaycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ1NjcmltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLmRlc2tHbGFzc092ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvcEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvcEh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5odWRTaGlmdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NISUZUIDEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfVUksXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2ZmY2ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIHRoaXMuaHVkVGltZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwMTowMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMSk7XG5cbiAgICB0aGlzLmh1ZFBvd2VyTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NJVFkgUE9XRVIgNTUlJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGNmNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMSk7XG5cbiAgICB0aGlzLmh1ZFRlbXBMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ09SRSBURU1QIDMwXHUwMEIwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkMDgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMSk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZThmYmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMuaHVkTXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMik7XG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBtdXRlQmcuZmlsbFN0eWxlKDB4MGMyMjM4LCAwLjkpO1xuICAgIG11dGVCZy5saW5lU3R5bGUoMS41LCAweDM1YzlmZiwgMC43NSk7XG4gICAgbXV0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtMjIsIC0xNiwgNDQsIDMyLCA2KTtcbiAgICBtdXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTIyLCAtMTYsIDQ0LCAzMiwgNik7XG4gICAgdGhpcy5odWRNdXRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM3ZWY0ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBtdXRlSGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCA0NiwgMzYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBtdXRlSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmh1ZE11dGVUZXh0LnNldFRleHQobXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICAgIHRoaXMuaHVkTXV0ZVRleHQuc2V0Q29sb3IobXV0ZWQgPyAnI2ZmN2Q3ZCcgOiAnIzdlZjRmZicpO1xuICAgICAgaWYgKCFtdXRlZCkgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjYpO1xuICAgIH0pO1xuICAgIHRoaXMuaHVkTXV0ZUJ0bi5hZGQoW211dGVCZywgdGhpcy5odWRNdXRlVGV4dCwgbXV0ZUhpdF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBpcGVzQW5kQ2xhbXAoKTogdm9pZCB7XG4gICAgdGhpcy5waXBlUGFuZWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCBwaXBlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nvb2xhbnRfcGlwZScpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDgpO1xuICAgICAgdGhpcy5waXBlU3ByaXRlcy5wdXNoKHBpcGUpO1xuICAgIH1cblxuICAgIHRoaXMubGVha0FsZXJ0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5sZWFrQmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ09PTEFOVCBMT09QIE9LJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNmRmM2ZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE3KTtcblxuICAgIHRoaXMuY2xhbXBEb2NrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmNsYW1wRG9ja0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQSVBFIENMQU1QJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZiZTU1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMucGlwZUNsYW1wID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncGlwZV9jbGFtcCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLnBpcGVDbGFtcC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0NsYW1wID0gdHJ1ZTtcbiAgICAgIHRoaXMucGlwZUNsYW1wLnNldERlcHRoKDQyKTtcbiAgICAgIHRoaXMucGlwZUNsYW1wLnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSZWFjdG9yQ29yZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNvcmVHbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmNvcmVNYXNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNvcmVNYXNrR2Z4LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY29yZU1hc2sgPSB0aGlzLmNvcmVNYXNrR2Z4LmNyZWF0ZUdlb21ldHJ5TWFzaygpO1xuXG4gICAgLy8gMyBCb3JvbiBDb250cm9sIFJvZHMgKGR5bmFtaWNhbGx5IGNyb3BwZWQgY2xlYW5seSB0byB0aGUgY29yZSB3aW5kb3cgdG9wIGVkZ2UpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHJvZCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdib3Jvbl9yb2QnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxMSk7XG4gICAgICB0aGlzLmJvcm9uUm9kcy5wdXNoKHJvZCk7XG4gICAgfVxuXG4gICAgLy8gUmVhY3RvciBwcmVzc3VyZSB2ZXNzZWwgZnJhbWUgZHJhd24gYXJvdW5kIGNvcmVcbiAgICB0aGlzLnJlYWN0b3JWZXNzZWwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmVhY3Rvcl92ZXNzZWwnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCg3KTtcbiAgICAvLyBSZS1sYXllcjogdmVzc2VsIGJlaGluZCBuZXV0cm9ucy9yb2RzPyBXYWl0OiByZWFjdG9yX3Zlc3NlbC5wbmcgaGFzIGFuIG9wYXF1ZSBibHVlIHdpbmRvdyxcbiAgICAvLyBzbyB2ZXNzZWwgc2l0cyBhdCBkZXB0aCA2LCBjb3JlR2xvd0dmeCBhZGRpdGl2ZS9vdmVybGF5IGF0IGRlcHRoIDcsIG5ldXRyb25zIGF0IGRlcHRoIDEwLCBib3JvbiByb2RzIGF0IGRlcHRoIDExIVxuICAgIHRoaXMucmVhY3RvclZlc3NlbC5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmNvcmVHbG93R2Z4LnNldERlcHRoKDcpO1xuXG4gICAgLy8gUm9kIGFjdHVhdG9yIHNsaWRlciAmIGJ1dHRvbnNcbiAgICB0aGlzLnJvZEJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMucm9kU2xpZGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5yb2RIYW5kbGVab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA1NiwgMjAwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMucm9kSGFuZGxlWm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ1JvZCA9IHRydWU7XG4gICAgICB0aGlzLnVwZGF0ZVJvZEZyb21Qb2ludGVyWShwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgLy8gUmFpc2UgLyBMb3dlciB0YXAgYnV0dG9ucyBmb3IgcHJlY2lzaW9uIHRvdWNoICYgbW91c2VcbiAgICB0aGlzLnJhaXNlQnRuQ29udGFpbmVyID0gdGhpcy5tYWtlTWluaUJ1dHRvbignXHUyNUIyJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5ob2xkaW5nUmFpc2UgPSB0cnVlO1xuICAgICAgdGhpcy5udWRnZVJvZCgtMC4wOCk7XG4gICAgfSwgKCkgPT4ge1xuICAgICAgdGhpcy5ob2xkaW5nUmFpc2UgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMubG93ZXJCdG5Db250YWluZXIgPSB0aGlzLm1ha2VNaW5pQnV0dG9uKCdcdTI1QkMnLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmhvbGRpbmdMb3dlciA9IHRydWU7XG4gICAgICB0aGlzLm51ZGdlUm9kKDAuMDgpO1xuICAgIH0sICgpID0+IHtcbiAgICAgIHRoaXMuaG9sZGluZ0xvd2VyID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBNdWx0aXBsaWNhdGlvbiBGYWN0b3IgKGspIG1ldGVyXG4gICAgdGhpcy5rTWV0ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmtWYWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ2sgPSAxLjAwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2ZWZmZDgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmtTdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDUklUSUNBTCBPUFRJTUFMJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNmVmZmQ4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBFbWVyZ2VuY3kgTW9kZXJhdG9yIENvb2xpbmcgRmx1c2ggYnV0dG9uXG4gICAgdGhpcy5jb29sYW50QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmNvb2xhbnRCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ09PTEFOVCBGTFVTSCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9VSSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmVmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuY29vbGFudEJ0blpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDE2MCwgNDgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5jb29sYW50QnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnRyaWdnZXJDb29sYW50Rmx1c2goKTtcbiAgICB9KTtcblxuICAgIC8vIEF1dG8tQmFsYW5jZXIgU2Vydm8gVW5pdFxuICAgIHRoaXMuYXV0b1BhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMyk7XG4gICAgdGhpcy5hdXRvU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2F1dG9fYmFsYW5jZXInKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5hdXRvVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBVVRPLUJBTEFOQ0VSJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGZkZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5hdXRvU3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTE9DS0VEJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM4ODliYjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmF1dG9ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMTAsIDU2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMuYXV0b1pvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmF1dG9CYWxhbmNlckxldmVsIDw9IDApIHJldHVybjtcbiAgICAgIHRoaXMuYXV0b0JhbGFuY2VyRW5hYmxlZCA9ICF0aGlzLmF1dG9CYWxhbmNlckVuYWJsZWQ7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLnJlZHJhd0F1dG9CYWxhbmNlcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlTWluaUJ1dHRvbihcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIG9uRG93bjogKCkgPT4gdm9pZCxcbiAgICBvblVwOiAoKSA9PiB2b2lkLFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE2KTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MGMyNDNiLCAwLjk0KTtcbiAgICBiZy5saW5lU3R5bGUoMS41LCAweDM1ZDRmZiwgMC44NSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0yMiwgLTE4LCA0NCwgMzYsIDcpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yMiwgLTE4LCA0NCwgMzYsIDcpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjODhmNGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCA0NiwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgb25Eb3duKTtcbiAgICBoaXQub24oJ3BvaW50ZXJ1cCcsIG9uVXApO1xuICAgIGhpdC5vbigncG9pbnRlcm91dCcsIG9uVXApO1xuICAgIGMuYWRkKFtiZywgdHh0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRFcXVhdGlvbkNvbnNvbGUoKTogdm9pZCB7XG4gICAgdGhpcy5lcVBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmVxQ2F0ZWdvcnlUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBTFBIQSBERUNBWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9VSSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYmU1NScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5lcVN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUUkVBSyBcdTAwRDcwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM3ZWY0ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuZXFIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUwM0EzQSA9IDIzOCAgIFx1MDNBM1ogPSA5MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGRkN2ViJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuZXFGZWVkYmFja0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTZWxlY3QgbWlzc2luZyBwYXJ0aWNsZSB0byBzdGFiaWxpemUgY29yZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9VSSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2E4ZDhlYScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuZXFGb3JtdWxhQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEzKTtcblxuICAgIC8vIDMgYW5zd2VyIGNob2ljZSB0aWxlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgICAgY29uc3QgY29udCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNCk7XG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMjAsIDU2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSkuc2V0RGVwdGgoMTUpO1xuICAgICAgY29uc3QgaWR4ID0gaTtcbiAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgdGhpcy5zdWJtaXRFcXVhdGlvbkNob2ljZShpZHgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmNob2ljZUJncy5wdXNoKGJnKTtcbiAgICAgIHRoaXMuY2hvaWNlQ29udGFpbmVycy5wdXNoKGNvbnQpO1xuICAgICAgdGhpcy5jaG9pY2Vab25lcy5wdXNoKHpvbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRPdmVybGF5Q29udGFpbmVyKCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIHc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgczogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICB1cDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlVQKSxcbiAgICAgICAgZG93bjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkRPV04pLFxuICAgICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgZW50ZXI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgICAgIG9uZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk9ORSksXG4gICAgICAgIHR3bzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRXTyksXG4gICAgICAgIHRocmVlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVEhSRUUpLFxuICAgICAgICBrZXlBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIGtleU06IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5NKSxcbiAgICAgIH07XG5cbiAgICAgIHRoaXMua2V5cy5zcGFjZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaGlmdCgxLCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ29vbGFudEZsdXNoKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdzaGlmdF9jb21wbGV0ZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zaGlmdCArIDEsIGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaGlmdCgxLCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMua2V5cy5lbnRlci5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaGlmdCgxLCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3NoaWZ0X2NvbXBsZXRlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0ICsgMSwgZmFsc2UpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydFNoaWZ0KDEsIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5rZXlzLm9uZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLnN1Ym1pdEVxdWF0aW9uQ2hvaWNlKDApO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy50d28ub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5zdWJtaXRFcXVhdGlvbkNob2ljZSgxKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMudGhyZWUub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5zdWJtaXRFcXVhdGlvbkNob2ljZSgyKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMua2V5QS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5hdXRvQmFsYW5jZXJMZXZlbCA+IDApIHtcbiAgICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLmF1dG9CYWxhbmNlckVuYWJsZWQgPSAhdGhpcy5hdXRvQmFsYW5jZXJFbmFibGVkO1xuICAgICAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC42KTtcbiAgICAgICAgICB0aGlzLnJlZHJhd0F1dG9CYWxhbmNlcigpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5rZXlNLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuaHVkTXV0ZVRleHQuc2V0VGV4dChtdXRlZCA/ICdPRkYnIDogJ1NGWCcpO1xuICAgICAgICB0aGlzLmh1ZE11dGVUZXh0LnNldENvbG9yKG11dGVkID8gJyNmZjdkN2QnIDogJyM3ZWY0ZmYnKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIG1vdmUgJiByZWxlYXNlIGZvciBzbW9vdGggcm9kIGRyYWdnaW5nICYgY2xhbXAgZHJhZ2dpbmdcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZ1JvZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMudXBkYXRlUm9kRnJvbVBvaW50ZXJZKHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nQ2xhbXAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnBpcGVDbGFtcC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ1JvZCA9IGZhbHNlO1xuICAgICAgdGhpcy5ob2xkaW5nUmFpc2UgPSBmYWxzZTtcbiAgICAgIHRoaXMuaG9sZGluZ0xvd2VyID0gZmFsc2U7XG5cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdDbGFtcCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdDbGFtcCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnBpcGVDbGFtcC5zZXREZXB0aCgyOCk7XG4gICAgICAgIHRoaXMudHJ5U2VhbExlYWtBdChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJvZEZyb21Qb2ludGVyWShweTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeyByb2RTbGlkZXJUb3AsIHJvZFNsaWRlckJvdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgbm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKChweSAtIHJvZFNsaWRlclRvcCkgLyBNYXRoLm1heCgxLCByb2RTbGlkZXJCb3QgLSByb2RTbGlkZXJUb3ApLCAwLCAxKTtcbiAgICBpZiAoTWF0aC5hYnMobm9ybSAtIHRoaXMudGFyZ2V0Um9kRGVwdGgpID4gMC4wMykge1xuICAgICAgYXVkaW8ucGxheSgncm9kX21vdmUnLCAwLjM1LCA3MCk7XG4gICAgfVxuICAgIHRoaXMudGFyZ2V0Um9kRGVwdGggPSBub3JtO1xuICB9XG5cbiAgcHJpdmF0ZSBudWRnZVJvZChkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRSb2REZXB0aCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGFyZ2V0Um9kRGVwdGggKyBkZWx0YSwgMCwgMSk7XG4gICAgYXVkaW8ucGxheSgncm9kX21vdmUnLCAwLjQsIDcwKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5U2VhbExlYWtBdChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlTGVha1BpcGUgPj0gMCkge1xuICAgICAgY29uc3Qgam9pbnQgPSB0aGlzLmxheW91dC5qb2ludENvb3Jkc1t0aGlzLmFjdGl2ZUxlYWtQaXBlXTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHB4LCBweSwgam9pbnQueCwgam9pbnQueSk7XG4gICAgICBjb25zdCBzbmFwUmFkaXVzID0gdGhpcy5sYXlvdXQuY29tcGFjdCA/IDc0IDogOTI7XG4gICAgICBpZiAoZGlzdCA8PSBzbmFwUmFkaXVzKSB7XG4gICAgICAgIC8vIFNlYWxlZCFcbiAgICAgICAgdGhpcy5zZWFsQWN0aXZlTGVhayhqb2ludC54LCBqb2ludC55KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBTbmFwIHNtb290aGx5IGJhY2sgdG8gZG9ja1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnBpcGVDbGFtcCxcbiAgICAgIHg6IHRoaXMuY2xhbXBIb21lUG9zLngsXG4gICAgICB5OiB0aGlzLmNsYW1wSG9tZVBvcy55LFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWFsQWN0aXZlTGVhayhqeDogbnVtYmVyLCBqeTogbnVtYmVyKTogdm9pZCB7XG4gICAgYXVkaW8ucGxheSgncG5ldW1hdGljX2hpc3MnLCAwLjg1LCA1MCk7XG4gICAgdHJpZ2dlckhhcHRpYygyMik7XG5cbiAgICB0aGlzLmFjdGl2ZUxlYWtQaXBlID0gLTE7XG4gICAgdGhpcy5sZWFrU2V2ZXJpdHkgPSAwO1xuICAgIHRoaXMubGVha3NTZWFsZWQgKz0gMTtcbiAgICB0aGlzLnNjb3JlICs9IDIwMDtcbiAgICB0aGlzLnRlbXBlcmF0dXJlID0gTWF0aC5tYXgoMjAsIHRoaXMudGVtcGVyYXR1cmUgLSAxMCk7XG4gICAgdGhpcy5uZXh0TGVha1RpbWVyID0gTWF0aC5tYXgoOSwgMTcgLSB0aGlzLnNoaWZ0ICogMS44KSArIE1hdGgucmFuZG9tKCkgKiA1O1xuXG4gICAgLy8gUG5ldW1hdGljIHNuYXAgYW5pbWF0aW9uIG9uIGpvaW50IHRoZW4gcmV0dXJuIHRvIGRvY2tcbiAgICB0aGlzLnBpcGVDbGFtcC5zZXRQb3NpdGlvbihqeCwgankpO1xuICAgIHRoaXMuc3Bhd25TcGFya3MoangsIGp5LCAxNCwgMHg2ZmY4ZmYpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucGlwZUNsYW1wLFxuICAgICAgc2NhbGVYOiB0aGlzLmxheW91dC5jbGFtcFNjYWxlICogMS4xOCxcbiAgICAgIHNjYWxlWTogdGhpcy5sYXlvdXQuY2xhbXBTY2FsZSAqIDEuMTgsXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMucGlwZUNsYW1wLFxuICAgICAgICAgIHg6IHRoaXMuY2xhbXBIb21lUG9zLngsXG4gICAgICAgICAgeTogdGhpcy5jbGFtcEhvbWVQb3MueSxcbiAgICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICAgIGRlbGF5OiAxNDAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb29sYW50Rmx1c2goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29vbGFudENvb2xkb3duID4gMCkge1xuICAgICAgYXVkaW8ucGxheSgnZXJyb3JfYnV6eicsIDAuMzUsIDEyMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGF1ZGlvLnBsYXkoJ2Nvb2xhbnRfZmx1c2gnLCAwLjg1LCAxMDApO1xuICAgIHRyaWdnZXJIYXB0aWMoMTgpO1xuICAgIHRoaXMuY29vbGFudENvb2xkb3duID0gOC4wO1xuICAgIHRoaXMuY29vbGFudEZsYXNoVGltZXIgPSAwLjg1O1xuICAgIHRoaXMudGVtcGVyYXR1cmUgPSBNYXRoLm1heCgxOCwgdGhpcy50ZW1wZXJhdHVyZSAtIDM0KTtcbiAgICB0aGlzLmtGYWN0b3IgPSBNYXRoLm1heCgwLjcyLCB0aGlzLmtGYWN0b3IgLSAwLjE0KTtcblxuICAgIC8vIEFic29yYiBleGNlc3MgbmV1dHJvbnMgdmlzdWFsbHlcbiAgICBjb25zdCB0YXJnZXRDb3VudCA9IE1hdGgubWluKHRoaXMubmV1dHJvbnMubGVuZ3RoLCAxNCk7XG4gICAgd2hpbGUgKHRoaXMubmV1dHJvbnMubGVuZ3RoID4gdGFyZ2V0Q291bnQpIHtcbiAgICAgIGNvbnN0IHJlbW92ZWQgPSB0aGlzLm5ldXRyb25zLnBvcCgpO1xuICAgICAgaWYgKHJlbW92ZWQpIHtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhyZW1vdmVkLnNwcml0ZS54LCByZW1vdmVkLnNwcml0ZS55LCA0LCAweDdhZjhmZik7XG4gICAgICAgIHJlbW92ZWQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB7IHdpbmRvd1JlY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMuc3Bhd25TcGFya3Mod2luZG93UmVjdC54ICsgd2luZG93UmVjdC53ICogMC41LCB3aW5kb3dSZWN0LnkgKyB3aW5kb3dSZWN0LmggKiAwLjUsIDE4LCAweDdhZjhmZik7XG4gIH1cblxuICBwcml2YXRlIGxvYWROZXdFcXVhdGlvbihsYXN0SWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRFcXVhdGlvbiA9IHBpY2tOZXh0RXF1YXRpb24odGhpcy5zaGlmdCwgbGFzdElkKTtcbiAgICB0aGlzLmN1cnJlbnRDaG9pY2VzID0gYnVpbGRDaG9pY2VzKHRoaXMuY3VycmVudEVxdWF0aW9uKTtcbiAgICB0aGlzLmVxQ2F0ZWdvcnlUZXh0LnNldFRleHQodGhpcy5jdXJyZW50RXF1YXRpb24uY2F0ZWdvcnkpO1xuICAgIHRoaXMuZXFIaW50VGV4dC5zZXRUZXh0KGdldENvbnNlcnZhdGlvblN1bW1hcnkodGhpcy5jdXJyZW50RXF1YXRpb24pKTtcbiAgICB0aGlzLnJlbmRlckVxdWF0aW9uRm9ybXVsYSgpO1xuICAgIHRoaXMucmVuZGVyQ2hvaWNlVGlsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3VibWl0RXF1YXRpb25DaG9pY2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNob2ljZSA9IHRoaXMuY3VycmVudENob2ljZXNbaW5kZXhdO1xuICAgIGlmICghY2hvaWNlKSByZXR1cm47XG5cbiAgICBpZiAoY2hvaWNlLmlzQ29ycmVjdCkge1xuICAgICAgYXVkaW8ucGxheSgnY2hpbWVfYmFsYW5jZScsIDAuODUsIDYwKTtcbiAgICAgIHRyaWdnZXJIYXB0aWMoMTIpO1xuICAgICAgdGhpcy5lcXVhdGlvbnNTb2x2ZWQgKz0gMTtcbiAgICAgIHRoaXMuZXF1YXRpb25TdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gMTUwICsgTWF0aC5taW4oMTUwLCAodGhpcy5lcXVhdGlvblN0cmVhayAtIDEpICogMzApO1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcblxuICAgICAgLy8gU3RhYmlsaXplIGsgc2xpZ2h0bHkgdG93YXJkIDEuMCwgY29vbCBjb3JlIHNsaWdodGx5LCBib29zdCBjaXR5IHBvd2VyXG4gICAgICB0aGlzLmtGYWN0b3IgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5rRmFjdG9yLCAxLjAsIDAuMjUpO1xuICAgICAgdGhpcy50ZW1wZXJhdHVyZSA9IE1hdGgubWF4KDIwLCB0aGlzLnRlbXBlcmF0dXJlIC0gOCk7XG4gICAgICB0aGlzLmNpdHlQb3dlciA9IE1hdGgubWluKDEwMCwgdGhpcy5jaXR5UG93ZXIgKyA4KTtcbiAgICAgIHRoaXMuZ3JpZFN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5ncmlkU3RhYmlsaXR5ICsgNik7XG5cbiAgICAgIHRoaXMuZXFTb2x2ZWRQdWxzZSA9IDAuNztcbiAgICAgIHRoaXMuZXFGZWVkYmFja1RleHQgPSBgQkFMQU5DRUQhICske2JvbnVzfSBQVFMgIFx1MjAyMiAgQ09SRSBTVEFCSUxJWkVEYDtcbiAgICAgIHRoaXMuZXFGZWVkYmFja0NvbG9yID0gJyM2ZWZmYzgnO1xuICAgICAgdGhpcy5lcUZlZWRiYWNrVGltZXIgPSAxLjY7XG5cbiAgICAgIC8vIENlbGVicmF0aW9uIHNwYXJrcyBvbiBmb3JtdWxhXG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuZXFGb3JtdWxhQ29udGFpbmVyLngsIHRoaXMuZXFGb3JtdWxhQ29udGFpbmVyLnksIDEyLCAweDZlZmZjOCk7XG4gICAgICB0aGlzLmxvYWROZXdFcXVhdGlvbih0aGlzLmN1cnJlbnRFcXVhdGlvbi5pZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2Vycm9yX2J1enonLCAwLjY1LCA4MCk7XG4gICAgICB0cmlnZ2VySGFwdGljKDI1KTtcbiAgICAgIHRoaXMuZXF1YXRpb25TdHJlYWsgPSAwO1xuICAgICAgdGhpcy5rRmFjdG9yID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5rRmFjdG9yICsgKE1hdGgucmFuZG9tKCkgPiAwLjUgPyAwLjA4IDogLTAuMDgpLCAwLjUsIDEuNSk7XG4gICAgICB0aGlzLmVxRmVlZGJhY2tUZXh0ID0gdGhpcy5jdXJyZW50RXF1YXRpb24uaGludDtcbiAgICAgIHRoaXMuZXFGZWVkYmFja0NvbG9yID0gJyNmZmFhNTUnO1xuICAgICAgdGhpcy5lcUZlZWRiYWNrVGltZXIgPSAyLjY7XG5cbiAgICAgIC8vIFN1YnRsZSBzaGFrZSBvbiB3cm9uZyBjaG9pY2UgdGlsZVxuICAgICAgY29uc3QgY29udCA9IHRoaXMuY2hvaWNlQ29udGFpbmVyc1tpbmRleF07XG4gICAgICBpZiAoY29udCkge1xuICAgICAgICBjb25zdCBveCA9IGNvbnQueDtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjb250LFxuICAgICAgICAgIHg6IG94ICsgNixcbiAgICAgICAgICBkdXJhdGlvbjogNDUsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICByZXBlYXQ6IDIsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgY29udC54ID0gb3g7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZXFTdHJlYWtUZXh0LnNldFRleHQoYFNUUkVBSyBcdTAwRDcke3RoaXMuZXF1YXRpb25TdHJlYWt9YCk7XG4gIH1cblxuICAvKiogQnVpbGQgY3Jpc3Agc3RhY2tlZCBudWNsZWFyIG5vdGF0aW9uOiBvcHRpb25hbCBjb2VmZiArIG1hc3MgKHN1cCkgLyBhdG9taWMgKHN1YikgKyBzeW1ib2wgKi9cbiAgcHJpdmF0ZSBjcmVhdGVOdWNsaWRlTm9kZShcbiAgICB0ZXJtOiBOdWNsaWRlVGVybSxcbiAgICBzY2FsZTogbnVtYmVyLFxuICAgIGhpZ2hsaWdodENvbG9yID0gJyNlZWZiZmYnLFxuICApOiB7IGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjsgd2lkdGg6IG51bWJlciB9IHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGxldCBjdXJzb3JYID0gMDtcblxuICAgIGlmICh0ZXJtLmNvZWZmICYmIHRlcm0uY29lZmYgPiAxKSB7XG4gICAgICBjb25zdCBjb2VmZlR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN1cnNvclgsIDAsIGAke3Rlcm0uY29lZmZ9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZCgyMiAqIHNjYWxlKX1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjN2VmNGZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgYy5hZGQoY29lZmZUeHQpO1xuICAgICAgY3Vyc29yWCArPSBjb2VmZlR4dC53aWR0aCArIDQgKiBzY2FsZTtcbiAgICB9XG5cbiAgICBjb25zdCBtYXNzU3RyID0gYCR7dGVybS5tYXNzfWA7XG4gICAgY29uc3QgYXRvbWljU3RyID0gYCR7dGVybS5hdG9taWN9YDtcbiAgICBjb25zdCBudW1Gb250U2l6ZSA9IE1hdGgucm91bmQoMTMgKiBzY2FsZSk7XG4gICAgY29uc3QgbnVtU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgIGZvbnRTaXplOiBgJHtudW1Gb250U2l6ZX1weGAsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzdjZWVmZicsXG4gICAgfTtcblxuICAgIGNvbnN0IG1hc3NUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIC0xMCAqIHNjYWxlLCBtYXNzU3RyLCBudW1TdHlsZSkuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgY29uc3QgYXRvbWljVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAxMCAqIHNjYWxlLCBhdG9taWNTdHIsIG51bVN0eWxlKS5zZXRPcmlnaW4oMSwgMC41KTtcbiAgICBjb25zdCBudW1Db2xXID0gTWF0aC5tYXgobWFzc1R4dC53aWR0aCwgYXRvbWljVHh0LndpZHRoKTtcbiAgICBtYXNzVHh0LnNldFgoY3Vyc29yWCArIG51bUNvbFcpO1xuICAgIGF0b21pY1R4dC5zZXRYKGN1cnNvclggKyBudW1Db2xXKTtcbiAgICBjLmFkZChbbWFzc1R4dCwgYXRvbWljVHh0XSk7XG4gICAgY3Vyc29yWCArPSBudW1Db2xXICsgMyAqIHNjYWxlO1xuXG4gICAgY29uc3Qgc3ltVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN1cnNvclgsIDAsIHRlcm0uc3ltYm9sLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfVUksXG4gICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLnJvdW5kKDI1ICogc2NhbGUpfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBoaWdobGlnaHRDb2xvcixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgYy5hZGQoc3ltVHh0KTtcbiAgICBjdXJzb3JYICs9IHN5bVR4dC53aWR0aDtcblxuICAgIHJldHVybiB7IGNvbnRhaW5lcjogYywgd2lkdGg6IGN1cnNvclggfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRXF1YXRpb25Gb3JtdWxhKCk6IHZvaWQge1xuICAgIHRoaXMuZXFGb3JtdWxhQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBpZiAoIXRoaXMuY3VycmVudEVxdWF0aW9uKSByZXR1cm47XG5cbiAgICBjb25zdCB7IGVxVywgY29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gY29tcGFjdCA/IDAuNzggOiAwLjk2O1xuICAgIGNvbnN0IGl0ZW1zOiB7IG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3Q7IHc6IG51bWJlciB9W10gPSBbXTtcblxuICAgIGNvbnN0IGFkZE9wID0gKHN0cjogc3RyaW5nLCBjb2xvciA9ICcjN2JiOGNmJykgPT4ge1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHN0ciwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZCgyMCAqIGJhc2VTY2FsZSl9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBpdGVtcy5wdXNoKHsgb2JqOiB0LCB3OiB0LndpZHRoIH0pO1xuICAgIH07XG5cbiAgICB0aGlzLmN1cnJlbnRFcXVhdGlvbi5yZWFjdGFudHMuZm9yRWFjaCgociwgaWR4KSA9PiB7XG4gICAgICBpZiAoaWR4ID4gMCkgYWRkT3AoJysnKTtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLmNyZWF0ZU51Y2xpZGVOb2RlKHIsIGJhc2VTY2FsZSk7XG4gICAgICBpdGVtcy5wdXNoKHsgb2JqOiBub2RlLmNvbnRhaW5lciwgdzogbm9kZS53aWR0aCB9KTtcbiAgICB9KTtcblxuICAgIGFkZE9wKCdcdTIxOTInLCAnI2ZmYmU1NScpO1xuXG4gICAgdGhpcy5jdXJyZW50RXF1YXRpb24ucHJvZHVjdHMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBpZiAoaWR4ID4gMCkgYWRkT3AoJysnKTtcbiAgICAgIGlmIChwLmlzTWlzc2luZykge1xuICAgICAgICBjb25zdCBib3hXID0gTWF0aC5yb3VuZCg1MiAqIGJhc2VTY2FsZSk7XG4gICAgICAgIGNvbnN0IGJveEggPSBNYXRoLnJvdW5kKDM4ICogYmFzZVNjYWxlKTtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MGMyZTQ4LCAwLjk1KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmJlNTUsIDAuOTUpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCgwLCAtYm94SCAqIDAuNSwgYm94VywgYm94SCwgNyk7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgLWJveEggKiAwLjUsIGJveFcsIGJveEgsIDcpO1xuICAgICAgICBjb25zdCBxID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChib3hXICogMC41LCAwLCAnPycsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLnJvdW5kKDIyICogYmFzZVNjYWxlKX1weGAsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHNsb3QuYWRkKFtnLCBxXSk7XG4gICAgICAgIGl0ZW1zLnB1c2goeyBvYmo6IHNsb3QsIHc6IGJveFcgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBub2RlID0gdGhpcy5jcmVhdGVOdWNsaWRlTm9kZShwLCBiYXNlU2NhbGUpO1xuICAgICAgICBpdGVtcy5wdXNoKHsgb2JqOiBub2RlLmNvbnRhaW5lciwgdzogbm9kZS53aWR0aCB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGdhcCA9IE1hdGgucm91bmQoOSAqIGJhc2VTY2FsZSk7XG4gICAgY29uc3QgdG90YWxXID0gaXRlbXMucmVkdWNlKChzLCBpdCkgPT4gcyArIGl0LncsIDApICsgZ2FwICogTWF0aC5tYXgoMCwgaXRlbXMubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgbWF4QXZhaWxXID0gZXFXIC0gMjg7XG4gICAgY29uc3QgZml0U2NhbGUgPSB0b3RhbFcgPiBtYXhBdmFpbFcgPyBtYXhBdmFpbFcgLyB0b3RhbFcgOiAxO1xuXG4gICAgbGV0IHggPSAtdG90YWxXICogMC41O1xuICAgIGl0ZW1zLmZvckVhY2goKGl0KSA9PiB7XG4gICAgICAoaXQub2JqIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCkuc2V0UG9zaXRpb24oeCwgMCk7XG4gICAgICB0aGlzLmVxRm9ybXVsYUNvbnRhaW5lci5hZGQoaXQub2JqKTtcbiAgICAgIHggKz0gaXQudyArIGdhcDtcbiAgICB9KTtcbiAgICB0aGlzLmVxRm9ybXVsYUNvbnRhaW5lci5zZXRTY2FsZShmaXRTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNob2ljZVRpbGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgZXFYLCBlcVksIGVxVywgZXFILCBjb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCBpbm5lclcgPSBlcVcgLSBwYWQgKiAyO1xuICAgIGNvbnN0IHRpbGVIID0gTWF0aC5tYXgoNDYsIE1hdGgubWluKGNvbXBhY3QgPyA1MiA6IDY2LCAoZXFIICogMC40OCkgLyAzIC0gOCkpO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGVxWSArIGVxSCAtIHBhZCAtIHRpbGVIICogMyAtIChjb21wYWN0ID8gMTYgOiAyNCkgLSAoY29tcGFjdCA/IDIyIDogMjgpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGNob2ljZSA9IHRoaXMuY3VycmVudENob2ljZXNbaV07XG4gICAgICBjb25zdCBiZyA9IHRoaXMuY2hvaWNlQmdzW2ldO1xuICAgICAgY29uc3QgY29udCA9IHRoaXMuY2hvaWNlQ29udGFpbmVyc1tpXTtcbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLmNob2ljZVpvbmVzW2ldO1xuXG4gICAgICBjb25zdCBjeSA9IHN0YXJ0WSArIGkgKiAodGlsZUggKyAoY29tcGFjdCA/IDggOiAxMikpICsgdGlsZUggKiAwLjU7XG4gICAgICBjb25zdCBjeCA9IGVxWCArIGVxVyAqIDAuNTtcblxuICAgICAgYmcuY2xlYXIoKTtcbiAgICAgIGJnLmZpbGxTdHlsZSgweDA5MWYzNCwgMC45Mik7XG4gICAgICBiZy5saW5lU3R5bGUoMS44LCAweDJlYzhmZiwgMC43Mik7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoZXFYICsgcGFkLCBjeSAtIHRpbGVIICogMC41LCBpbm5lclcsIHRpbGVILCA5KTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KGVxWCArIHBhZCwgY3kgLSB0aWxlSCAqIDAuNSwgaW5uZXJXLCB0aWxlSCwgOSk7XG5cbiAgICAgIHpvbmUuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTaXplKGlubmVyVywgdGlsZUgpO1xuXG4gICAgICBjb250LnJlbW92ZUFsbCh0cnVlKTtcbiAgICAgIGNvbnQuc2V0UG9zaXRpb24oY3gsIGN5KTtcblxuICAgICAgaWYgKGNob2ljZSkge1xuICAgICAgICAvLyBLZXkgYmFkZ2Ugb24gbGVmdFxuICAgICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoLWlubmVyVyAqIDAuNSArIDE2LCAwLCBgWyR7aSArIDF9XWAsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyM2ZmI2Y2MnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgICBjb250LmFkZChiYWRnZSk7XG5cbiAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuY3JlYXRlTnVjbGlkZU5vZGUoY2hvaWNlLnRlcm0sIGNvbXBhY3QgPyAwLjg0IDogMS4wLCAnI2ZmZmZmZicpO1xuICAgICAgICBub2RlLmNvbnRhaW5lci5zZXRQb3NpdGlvbigtbm9kZS53aWR0aCAqIDAuNSArIDgsIDApO1xuICAgICAgICBjb250LmFkZChub2RlLmNvbnRhaW5lcik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZWVkTmV1dHJvbnMoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHdoaWxlICh0aGlzLm5ldXRyb25zLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMubmV1dHJvbnMucG9wKCk/LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5zcGF3bk5ldXRyb24oTWF0aC5yYW5kb20oKSwgMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuNzIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25OZXV0cm9uKG54OiBudW1iZXIsIG55OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCBzcGVlZCA9IDAuNDIgKyBNYXRoLnJhbmRvbSgpICogMC4zNjtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZnhfbmV1dHJvbicpLnNldERlcHRoKDEwKS5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICBzcHJpdGUuc2V0U2NhbGUodGhpcy5sYXlvdXQuY29tcGFjdCA/IDAuNDUgOiAwLjYpO1xuICAgIHRoaXMubmV1dHJvbnMucHVzaCh7XG4gICAgICBueDogUGhhc2VyLk1hdGguQ2xhbXAobngsIDAuMDYsIDAuOTQpLFxuICAgICAgbnk6IFBoYXNlci5NYXRoLkNsYW1wKG55LCAwLjA2LCAwLjk0KSxcbiAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgIGFnZTogMCxcbiAgICAgIHNwcml0ZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHRpbnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ2Z4X3NwYXJrJylcbiAgICAgICAgLnNldERlcHRoKDM1KVxuICAgICAgICAuc2V0VGludCh0aW50KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldFNjYWxlKDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSk7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4yOCxcbiAgICAgICAgc3ByaXRlOiBzLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blZhcG9yUHVmZihqeDogbnVtYmVyLCBqeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmFwb3JzLmxlbmd0aCA+IDQyKSByZXR1cm47XG4gICAgLy8gV2lzcHkgdmFwb3IgY2xvdWRzIGhpc3NpbmcgcmlnaHR3YXJkIGFjcm9zcyB0aGUgZ2xhc3MgY29udHJvbCBkZXNrXG4gICAgY29uc3QgdnggPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxMzA7XG4gICAgY29uc3QgdnkgPSAtMjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2NTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGp4ICsgMTAsIGp5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsICdmeF92YXBvcicpXG4gICAgICAuc2V0RGVwdGgoMjYpXG4gICAgICAuc2V0QWxwaGEoMC43NSlcbiAgICAgIC5zZXRTY2FsZSgwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUpO1xuICAgIHRoaXMudmFwb3JzLnB1c2goe1xuICAgICAgeDogc3ByaXRlLngsXG4gICAgICB5OiBzcHJpdGUueSxcbiAgICAgIHZ4LFxuICAgICAgdnksXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4xICsgTWF0aC5yYW5kb20oKSAqIDAuNyxcbiAgICAgIHNjYWxlOiBzcHJpdGUuc2NhbGVYLFxuICAgICAgc3ByaXRlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFNoaWZ0KHNoaWZ0TnVtOiBudW1iZXIsIHJlc2V0UnVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjcpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2hpZnQgPSBzaGlmdE51bTtcbiAgICB0aGlzLnNoaWZ0RHVyYXRpb24gPSA1NSArIChzaGlmdE51bSAtIDEpICogMTA7XG4gICAgdGhpcy5zaGlmdFRpbWVMZWZ0ID0gdGhpcy5zaGlmdER1cmF0aW9uO1xuICAgIHRoaXMubG9zc1JlYXNvbiA9IG51bGw7XG5cbiAgICBpZiAocmVzZXRSdW4pIHtcbiAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgdGhpcy5lcXVhdGlvbnNTb2x2ZWQgPSAwO1xuICAgICAgdGhpcy5lcXVhdGlvblN0cmVhayA9IDA7XG4gICAgICB0aGlzLmxlYWtzU2VhbGVkID0gMDtcbiAgICAgIHRoaXMuYXV0b0JhbGFuY2VyTGV2ZWwgPSAwO1xuICAgICAgdGhpcy5hdXRvQmFsYW5jZXJFbmFibGVkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLmtGYWN0b3IgPSAxLjA7XG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IDMwO1xuICAgIHRoaXMuY2l0eVBvd2VyID0gNjA7XG4gICAgdGhpcy5ncmlkU3RhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMucm9kRGVwdGggPSAwLjU7XG4gICAgdGhpcy50YXJnZXRSb2REZXB0aCA9IDAuNTtcbiAgICB0aGlzLmNvb2xhbnRDb29sZG93biA9IDA7XG4gICAgdGhpcy5hY3RpdmVMZWFrUGlwZSA9IC0xO1xuICAgIHRoaXMubGVha1NldmVyaXR5ID0gMDtcbiAgICB0aGlzLm5leHRMZWFrVGltZXIgPSBNYXRoLm1heCg4LCAxNCAtIHNoaWZ0TnVtICogMS41KTtcblxuICAgIHRoaXMuc2VlZE5ldXRyb25zKDE2KTtcbiAgICB0aGlzLmxvYWROZXdFcXVhdGlvbihudWxsKTtcbiAgICB0aGlzLnJlbmRlck92ZXJsYXkoKTtcbiAgICB0aGlzLnJlZHJhd0F1dG9CYWxhbmNlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3NoaWZ0X2NvbXBsZXRlJztcbiAgICBhdWRpby5wbGF5KCdzaGlmdF9jb21wbGV0ZScsIDAuODUsIDEwMCk7XG4gICAgdHJpZ2dlckhhcHRpYygzMCk7XG5cbiAgICAvLyBVbmxvY2sgLyB1cGdyYWRlIEF1dG8tQmFsYW5jZXIgYmV0d2VlbiBzaGlmdHNcbiAgICB0aGlzLmF1dG9CYWxhbmNlckxldmVsID0gTWF0aC5taW4oMywgdGhpcy5hdXRvQmFsYW5jZXJMZXZlbCArIDEpO1xuICAgIHRoaXMuYXV0b0JhbGFuY2VyRW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5zY29yZSArPSAzNTAgKiB0aGlzLnNoaWZ0O1xuXG4gICAgLy8gQ2xlYXIgYWN0aXZlIGxlYWsgY2xlYW5seVxuICAgIHRoaXMuYWN0aXZlTGVha1BpcGUgPSAtMTtcbiAgICB0aGlzLmxlYWtTZXZlcml0eSA9IDA7XG5cbiAgICB0aGlzLmNvbW1pdFByb2dyZXNzKCk7XG4gICAgdGhpcy5yZW5kZXJPdmVybGF5KCk7XG4gICAgdGhpcy5yZWRyYXdBdXRvQmFsYW5jZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKHJlYXNvbjogTG9zc1JlYXNvbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmxvc3NSZWFzb24gPSByZWFzb247XG4gICAgYXVkaW8ucGxheSgnZXJyb3JfYnV6eicsIDAuOSwgMTAwKTtcbiAgICB0cmlnZ2VySGFwdGljKDQ1KTtcbiAgICB0aGlzLmNvbW1pdFByb2dyZXNzKCk7XG4gICAgdGhpcy5yZW5kZXJPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIGNvbW1pdFByb2dyZXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IHVwZGF0ZWQ6IFNhdmVEYXRhID0ge1xuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSksXG4gICAgICBoaWdoZXN0U2hpZnQ6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaGVzdFNoaWZ0LCB0aGlzLnNoaWZ0KSxcbiAgICAgIHRvdGFsRXF1YXRpb25zOiB0aGlzLnNhdmVEYXRhLnRvdGFsRXF1YXRpb25zICsgdGhpcy5lcXVhdGlvbnNTb2x2ZWQsXG4gICAgICB0b3RhbExlYWtzU2VhbGVkOiB0aGlzLnNhdmVEYXRhLnRvdGFsTGVha3NTZWFsZWQgKyB0aGlzLmxlYWtzU2VhbGVkLFxuICAgIH07XG4gICAgdGhpcy5zYXZlRGF0YSA9IHVwZGF0ZWQ7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHVwZGF0ZWQpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoZHQpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGF4aXNZID0gcGFkLmF4ZXM/LlsxXSA/PyAwO1xuICAgICAgICBpZiAoTWF0aC5hYnMoYXhpc1kpID4gMC4yKSB7XG4gICAgICAgICAgdGhpcy50YXJnZXRSb2REZXB0aCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGFyZ2V0Um9kRGVwdGggKyBheGlzWSAqIDAuNyAqIGR0LCAwLCAxKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocGFkLmJ1dHRvbnM/LlswXT8ucHJlc3NlZCAmJiB0aGlzLmNvb2xhbnRDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ29vbGFudEZsdXNoKCk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZ2FtZXBhZCBBUEkgcmVzdHJpY3Rpb25cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRUb3RhbCArPSBkdDtcbiAgICB0aGlzLmRyaWZ0UGhhc2UgKz0gZHQgKiAoMC40NSArIHRoaXMuc2hpZnQgKiAwLjEyKTtcblxuICAgIC8vIEtleWJvYXJkICYgaG9sZC1idXR0b24gcm9kIG1vdmVtZW50XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHJvZFNwZWVkID0gMC42NTtcbiAgICAgIGNvbnN0IG1vdmVVcCA9XG4gICAgICAgIHRoaXMuaG9sZGluZ1JhaXNlIHx8XG4gICAgICAgIEJvb2xlYW4odGhpcy5rZXlzPy53LmlzRG93bikgfHxcbiAgICAgICAgQm9vbGVhbih0aGlzLmtleXM/LnVwLmlzRG93bik7XG4gICAgICBjb25zdCBtb3ZlRG93biA9XG4gICAgICAgIHRoaXMuaG9sZGluZ0xvd2VyIHx8XG4gICAgICAgIEJvb2xlYW4odGhpcy5rZXlzPy5zLmlzRG93bikgfHxcbiAgICAgICAgQm9vbGVhbih0aGlzLmtleXM/LmRvd24uaXNEb3duKTtcbiAgICAgIGlmIChtb3ZlVXApIHtcbiAgICAgICAgdGhpcy50YXJnZXRSb2REZXB0aCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGFyZ2V0Um9kRGVwdGggLSByb2RTcGVlZCAqIGR0LCAwLCAxKTtcbiAgICAgIH1cbiAgICAgIGlmIChtb3ZlRG93bikge1xuICAgICAgICB0aGlzLnRhcmdldFJvZERlcHRoID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy50YXJnZXRSb2REZXB0aCArIHJvZFNwZWVkICogZHQsIDAsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBBdXRvLUJhbGFuY2VyIGdlbnRseSBvZmZzZXRzIG1pbm9yIGRyaWZ0cyB3aGVuIHVubG9ja2VkICYgZW5hYmxlZFxuICAgICAgaWYgKHRoaXMuYXV0b0JhbGFuY2VyTGV2ZWwgPiAwICYmIHRoaXMuYXV0b0JhbGFuY2VyRW5hYmxlZCkge1xuICAgICAgICBjb25zdCBrRXJyID0gdGhpcy5rRmFjdG9yIC0gMS4wO1xuICAgICAgICBpZiAoTWF0aC5hYnMoa0VycikgPiAwLjAzICYmIE1hdGguYWJzKGtFcnIpIDwgMC4zNCkge1xuICAgICAgICAgIGNvbnN0IGFzc2lzdFN0cmVuZ3RoID0gMC4yNCArIHRoaXMuYXV0b0JhbGFuY2VyTGV2ZWwgKiAwLjE0O1xuICAgICAgICAgIHRoaXMudGFyZ2V0Um9kRGVwdGggPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgICAgIHRoaXMudGFyZ2V0Um9kRGVwdGggKyBrRXJyICogYXNzaXN0U3RyZW5ndGggKiBkdCxcbiAgICAgICAgICAgIDAuMDUsXG4gICAgICAgICAgICAwLjk1LFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbW9vdGggcm9kIGRlcHRoXG4gICAgdGhpcy5yb2REZXB0aCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnJvZERlcHRoLCB0aGlzLnRhcmdldFJvZERlcHRoLCBNYXRoLm1pbigxLCBkdCAqIDEwKSk7XG5cbiAgICAvLyBVcGRhdGUgbmV1dHJvbnMgJiBjb3JlIHJlYWN0aW9uc1xuICAgIHRoaXMuc3RlcE5ldXRyb25zKGR0KTtcbiAgICB0aGlzLnN0ZXBQYXJ0aWNsZXMoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3RlcFJlYWN0b3JQaHlzaWNzKGR0KTtcbiAgICAgIHRoaXMuc3RlcENvb2xhbnRMZWFrcyhkdCk7XG4gICAgICBhdWRpby51cGRhdGVSZWFjdG9ySHVtKHRoaXMua0ZhY3RvciwgdGhpcy50ZW1wZXJhdHVyZSAvIDEwMCwgdHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIElkbGUgYXR0cmFjdC1tb2RlIGNvcmUgYW5pbWF0aW9uIG9uIHRpdGxlL2ludGVybWlzc2lvblxuICAgICAgdGhpcy5yb2REZXB0aCA9IDAuNSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRvdGFsICogMC43KSAqIDAuMTI7XG4gICAgICB0aGlzLnRhcmdldFJvZERlcHRoID0gdGhpcy5yb2REZXB0aDtcbiAgICAgIHRoaXMua0ZhY3RvciA9IDEuMCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRvdGFsICogMC45KSAqIDAuMDU7XG4gICAgICBhdWRpby51cGRhdGVSZWFjdG9ySHVtKDEuMCwgMC4yNSwgZmFsc2UpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNvb2xhbnRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuY29vbGFudENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5jb29sYW50Q29vbGRvd24gLSBkdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNvb2xhbnRGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jb29sYW50Rmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY29vbGFudEZsYXNoVGltZXIgLSBkdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmVxRmVlZGJhY2tUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZXFGZWVkYmFja1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5lcUZlZWRiYWNrVGltZXIgLSBkdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmVxU29sdmVkUHVsc2UgPiAwKSB7XG4gICAgICB0aGlzLmVxU29sdmVkUHVsc2UgPSBNYXRoLm1heCgwLCB0aGlzLmVxU29sdmVkUHVsc2UgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gUmVkcmF3IGR5bmFtaWMgdmlzdWFsc1xuICAgIHRoaXMucmVkcmF3RHluYW1pY0ZyYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBSZWFjdG9yUGh5c2ljcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRXh0ZXJuYWwgZ3JpZCBkZW1hbmQgZHJpZnQgd2F2ZSB0aGF0IHBsYXllcnMgY291bnRlcmFjdCB3aXRoIGJvcm9uIHJvZHNcbiAgICBjb25zdCBkcmlmdEFtcCA9IDAuMTQgKyAodGhpcy5zaGlmdCAtIDEpICogMC4wNDtcbiAgICBjb25zdCBncmlkRHJpZnQgPSBNYXRoLnNpbih0aGlzLmRyaWZ0UGhhc2UpICogZHJpZnRBbXAgKyBNYXRoLnNpbih0aGlzLmRyaWZ0UGhhc2UgKiAyLjEzKSAqIChkcmlmdEFtcCAqIDAuNDUpO1xuICAgIGNvbnN0IGxlYWtQZW5hbHR5ID0gdGhpcy5hY3RpdmVMZWFrUGlwZSA+PSAwID8gMC4xMiAqIHRoaXMubGVha1NldmVyaXR5IDogMDtcblxuICAgIC8vIEhpZ2hlciByb2REZXB0aCBhYnNvcmJzIG1vcmUgbmV1dHJvbnMgLT4gbG93ZXJzIGtcbiAgICAvLyBBdCByb2REZXB0aCA9IDAuNSB3aXRoIHplcm8gZHJpZnQsIHRhcmdldEsgPSAxLjBcbiAgICBjb25zdCB0YXJnZXRLID0gUGhhc2VyLk1hdGguQ2xhbXAoMS4wICsgKDAuNSAtIHRoaXMucm9kRGVwdGgpICogMS4xNSArIGdyaWREcmlmdCArIGxlYWtQZW5hbHR5LCAwLjQyLCAxLjU4KTtcbiAgICB0aGlzLmtGYWN0b3IgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5rRmFjdG9yLCB0YXJnZXRLLCBNYXRoLm1pbigxLCBkdCAqIDIuNCkpO1xuXG4gICAgLy8gTWF0Y2ggdmlzaWJsZSBuZXV0cm9uIGNvdW50IGxvb3NlbHkgdG8ga0ZhY3RvclxuICAgIGNvbnN0IGRlc2lyZWROZXV0cm9ucyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoNiArICh0aGlzLmtGYWN0b3IgLSAwLjQpICogMjQsIDYsIDM2KSk7XG4gICAgdGhpcy5maXNzaW9uU3Bhd25BY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5maXNzaW9uU3Bhd25BY2N1bSA+IDAuMjIpIHtcbiAgICAgIHRoaXMuZmlzc2lvblNwYXduQWNjdW0gPSAwO1xuICAgICAgaWYgKHRoaXMubmV1dHJvbnMubGVuZ3RoIDwgZGVzaXJlZE5ldXRyb25zKSB7XG4gICAgICAgIHRoaXMuc3Bhd25OZXV0cm9uKDAuMiArIE1hdGgucmFuZG9tKCkgKiAwLjYsIDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC41KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5uZXV0cm9ucy5sZW5ndGggPiBkZXNpcmVkTmV1dHJvbnMgKyAyKSB7XG4gICAgICAgIGNvbnN0IG4gPSB0aGlzLm5ldXRyb25zLnBvcCgpO1xuICAgICAgICBuPy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRlbXBlcmF0dXJlIGR5bmFtaWNzXG4gICAgY29uc3Qgb3B0aW1hbCA9IHRoaXMua0ZhY3RvciA+PSAwLjg4ICYmIHRoaXMua0ZhY3RvciA8PSAxLjEyO1xuICAgIGxldCB0ZW1wRGVsdGEgPSAwO1xuICAgIGlmICh0aGlzLmtGYWN0b3IgPiAxLjEyKSB7XG4gICAgICB0ZW1wRGVsdGEgKz0gKHRoaXMua0ZhY3RvciAtIDEuMTIpICogMzQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLmtGYWN0b3IgPCAwLjkyKSB7XG4gICAgICB0ZW1wRGVsdGEgLT0gKDAuOTIgLSB0aGlzLmtGYWN0b3IpICogMTQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdlbnRseSBzZXR0bGVzIHRvd2FyZCAzNlx1MDBCMCBpbiBvcHRpbWFsIGJhbmRcbiAgICAgIHRlbXBEZWx0YSArPSAoMzYgLSB0aGlzLnRlbXBlcmF0dXJlKSAqIDAuMjU7XG4gICAgfVxuICAgIGlmICh0aGlzLmFjdGl2ZUxlYWtQaXBlID49IDApIHtcbiAgICAgIHRlbXBEZWx0YSArPSA1LjUgKyB0aGlzLmxlYWtTZXZlcml0eSAqIDcuNTtcbiAgICB9XG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGVtcGVyYXR1cmUgKyB0ZW1wRGVsdGEgKiBkdCwgMTUsIDEwMCk7XG5cbiAgICAvLyBDaXR5IHBvd2VyICYgZ3JpZCBzdGFiaWxpdHlcbiAgICBpZiAob3B0aW1hbCkge1xuICAgICAgdGhpcy5jaXR5UG93ZXIgPSBNYXRoLm1pbigxMDAsIHRoaXMuY2l0eVBvd2VyICsgOC41ICogZHQpO1xuICAgICAgdGhpcy5ncmlkU3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmdyaWRTdGFiaWxpdHkgKyA1LjAgKiBkdCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDE4ICogZHQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLmtGYWN0b3IgPCAwLjg1KSB7XG4gICAgICAvLyBTdGFsbGluZyBvdXRwdXRcbiAgICAgIGNvbnN0IHN0YWxsRmFjdG9yID0gKDAuODUgLSB0aGlzLmtGYWN0b3IpICogNDI7XG4gICAgICB0aGlzLmNpdHlQb3dlciA9IE1hdGgubWF4KDAsIHRoaXMuY2l0eVBvd2VyIC0gc3RhbGxGYWN0b3IgKiBkdCk7XG4gICAgICBpZiAodGhpcy5jaXR5UG93ZXIgPCAyNSkge1xuICAgICAgICB0aGlzLmdyaWRTdGFiaWxpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmdyaWRTdGFiaWxpdHkgLSAxMyAqIGR0KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMua0ZhY3RvciA+IDEuMTYpIHtcbiAgICAgIC8vIE92ZXItc3VyZ2luZyBwb3dlciBkZXN0YWJpbGl6ZXMgZ3JpZCBzbGlnaHRseSB3aGlsZSBvdmVyaGVhdGluZyBjb3JlXG4gICAgICB0aGlzLmNpdHlQb3dlciA9IE1hdGgubWluKDEwMCwgdGhpcy5jaXR5UG93ZXIgKyA0ICogZHQpO1xuICAgIH1cblxuICAgIC8vIFdhcm5pbmcgYWxlcnQgYmVlcHMgd2hlbiBjcml0aWNhbFxuICAgIGNvbnN0IGlzQ3JpdGljYWwgPSB0aGlzLnRlbXBlcmF0dXJlID49IDc2IHx8IHRoaXMuZ3JpZFN0YWJpbGl0eSA8PSAzMCB8fCB0aGlzLmFjdGl2ZUxlYWtQaXBlID49IDA7XG4gICAgaWYgKGlzQ3JpdGljYWwpIHtcbiAgICAgIHRoaXMud2FybmluZ0JlZXBUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLndhcm5pbmdCZWVwVGltZXIgPD0gMCkge1xuICAgICAgICBhdWRpby5wbGF5KCd3YXJuaW5nX2JlZXAnLCAwLjQyLCA0MDApO1xuICAgICAgICB0aGlzLndhcm5pbmdCZWVwVGltZXIgPSB0aGlzLnRlbXBlcmF0dXJlID49IDg1ID8gMC45IDogMS43O1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndhcm5pbmdCZWVwVGltZXIgPSAwLjI7XG4gICAgfVxuXG4gICAgLy8gU2hpZnQgdGltZXJcbiAgICB0aGlzLnNoaWZ0VGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWZ0VGltZUxlZnQgLSBkdCk7XG5cbiAgICAvLyBXaW4gLyBMb3NzIGNoZWNrc1xuICAgIGlmICh0aGlzLnRlbXBlcmF0dXJlID49IDEwMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ21lbHRkb3duJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmdyaWRTdGFiaWxpdHkgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ2JsYWNrb3V0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNoaWZ0VGltZUxlZnQgPD0gMCkge1xuICAgICAgdGhpcy5jb21wbGV0ZVNoaWZ0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwQ29vbGFudExlYWtzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVMZWFrUGlwZSA8IDApIHtcbiAgICAgIHRoaXMubmV4dExlYWtUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLm5leHRMZWFrVGltZXIgPD0gMCAmJiB0aGlzLnNoaWZ0VGltZUxlZnQgPiA4KSB7XG4gICAgICAgIHRoaXMuYWN0aXZlTGVha1BpcGUgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMCA6IDE7XG4gICAgICAgIHRoaXMubGVha1NldmVyaXR5ID0gMC4yNTtcbiAgICAgICAgYXVkaW8ucGxheSgnbGVha19zdGVhbScsIDAuOCwgMTAwKTtcbiAgICAgICAgdHJpZ2dlckhhcHRpYygyNSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGVha1NldmVyaXR5ID0gTWF0aC5taW4oMSwgdGhpcy5sZWFrU2V2ZXJpdHkgKyBkdCAqIDAuMTQpO1xuICAgICAgdGhpcy52YXBvclNwYXduQWNjdW0gKz0gZHQ7XG4gICAgICBpZiAodGhpcy52YXBvclNwYXduQWNjdW0gPj0gMC4wNjUpIHtcbiAgICAgICAgdGhpcy52YXBvclNwYXduQWNjdW0gPSAwO1xuICAgICAgICBjb25zdCBqb2ludCA9IHRoaXMubGF5b3V0LmpvaW50Q29vcmRzW3RoaXMuYWN0aXZlTGVha1BpcGVdO1xuICAgICAgICB0aGlzLnNwYXduVmFwb3JQdWZmKGpvaW50LngsIGpvaW50LnkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcE5ldXRyb25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpbmRvd1JlY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHJvZFhzID0gWzAuMjYsIDAuNSwgMC43NF07XG4gICAgY29uc3Qgcm9kSGFsZlcgPSAwLjA1NTtcbiAgICBjb25zdCByb2RCb3R0b21Ob3JtID0gMC4wOCArIHRoaXMucm9kRGVwdGggKiAwLjg2O1xuICAgIGNvbnN0IHNwZWVkU2NhbGUgPSAwLjc1ICsgdGhpcy5rRmFjdG9yICogMC40NTtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLm5ldXRyb25zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBuID0gdGhpcy5uZXV0cm9uc1tpXTtcbiAgICAgIG4uYWdlICs9IGR0O1xuICAgICAgbi5ueCArPSBuLnZ4ICogc3BlZWRTY2FsZSAqIGR0O1xuICAgICAgbi5ueSArPSBuLnZ5ICogc3BlZWRTY2FsZSAqIGR0O1xuXG4gICAgICBpZiAobi5ueCA8IDAuMDUpIHtcbiAgICAgICAgbi5ueCA9IDAuMDU7XG4gICAgICAgIG4udnggPSBNYXRoLmFicyhuLnZ4KTtcbiAgICAgIH0gZWxzZSBpZiAobi5ueCA+IDAuOTUpIHtcbiAgICAgICAgbi5ueCA9IDAuOTU7XG4gICAgICAgIG4udnggPSAtTWF0aC5hYnMobi52eCk7XG4gICAgICB9XG4gICAgICBpZiAobi5ueSA8IDAuMDUpIHtcbiAgICAgICAgbi5ueSA9IDAuMDU7XG4gICAgICAgIG4udnkgPSBNYXRoLmFicyhuLnZ5KTtcbiAgICAgIH0gZWxzZSBpZiAobi5ueSA+IDAuOTUpIHtcbiAgICAgICAgbi5ueSA9IDAuOTU7XG4gICAgICAgIG4udnkgPSAtTWF0aC5hYnMobi52eSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGJvcm9uIHJvZCBpbnRlcmNlcHRpb25cbiAgICAgIGxldCBhYnNvcmJlZCA9IGZhbHNlO1xuICAgICAgaWYgKG4ubnkgPCByb2RCb3R0b21Ob3JtKSB7XG4gICAgICAgIGZvciAoY29uc3Qgcnggb2Ygcm9kWHMpIHtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMobi5ueCAtIHJ4KSA8IHJvZEhhbGZXKSB7XG4gICAgICAgICAgICBhYnNvcmJlZCA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3Qgd3ggPSB3aW5kb3dSZWN0LnggKyBuLm54ICogd2luZG93UmVjdC53O1xuICAgICAgY29uc3Qgd3kgPSB3aW5kb3dSZWN0LnkgKyBuLm55ICogd2luZG93UmVjdC5oO1xuXG4gICAgICBpZiAoYWJzb3JiZWQgJiYgdGhpcy5uZXV0cm9ucy5sZW5ndGggPiA2KSB7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3Mod3gsIHd5LCAzLCAweDNlZjJmZik7XG4gICAgICAgIC8vIFJlc3Bhd24gYXQgYm90dG9tIGZ1ZWwgem9uZSBzbyBzdHJlYW0gc3RheXMgYWN0aXZlXG4gICAgICAgIG4ubnggPSAwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNztcbiAgICAgICAgbi5ueSA9IDAuODggKyBNYXRoLnJhbmRvbSgpICogMC4wNjtcbiAgICAgICAgY29uc3QgYW5nbGUgPSAtTWF0aC5QSSAqICgwLjIgKyBNYXRoLnJhbmRvbSgpICogMC42KTtcbiAgICAgICAgY29uc3Qgc3BkID0gMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjMyO1xuICAgICAgICBuLnZ4ID0gTWF0aC5jb3MoYW5nbGUpICogc3BkO1xuICAgICAgICBuLnZ5ID0gTWF0aC5zaW4oYW5nbGUpICogc3BkO1xuICAgICAgfVxuXG4gICAgICBuLnNwcml0ZS5zZXRQb3NpdGlvbih3eCwgd3kpO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjg1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVG90YWwgKiA5ICsgaSkgKiAwLjI7XG4gICAgICBuLnNwcml0ZS5zZXRTY2FsZSgodGhpcy5sYXlvdXQuY29tcGFjdCA/IDAuNDIgOiAwLjU2KSAqIHB1bHNlKTtcbiAgICAgIGlmICh0aGlzLnRlbXBlcmF0dXJlID4gNzIpIHtcbiAgICAgICAgbi5zcHJpdGUuc2V0VGludCgweGZmYWE2Nik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnZhcG9ycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdiA9IHRoaXMudmFwb3JzW2ldO1xuICAgICAgdi5saWZlICs9IGR0O1xuICAgICAgaWYgKHYubGlmZSA+PSB2Lm1heExpZmUpIHtcbiAgICAgICAgdi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnZhcG9ycy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcCA9IHYubGlmZSAvIHYubWF4TGlmZTtcbiAgICAgIHYueCArPSB2LnZ4ICogZHQ7XG4gICAgICB2LnkgKz0gdi52eSAqIGR0O1xuICAgICAgdi5zcHJpdGUuc2V0UG9zaXRpb24odi54LCB2LnkpO1xuICAgICAgdi5zcHJpdGUuc2V0U2NhbGUodi5zY2FsZSAqICgxICsgcCAqIDEuOSkpO1xuICAgICAgdi5zcHJpdGUuc2V0QWxwaGEoKDEgLSBwKSAqIDAuNjIpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlICs9IGR0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcCA9IHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy5zcHJpdGUuc2V0UG9zaXRpb24ocy54LCBzLnkpO1xuICAgICAgcy5zcHJpdGUuc2V0QWxwaGEoMSAtIHApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlciBmaXRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoTC53IC8gMjA0OCwgTC5oIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKEwudyAqIDAuNSwgTC5oICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIHNjaGVtYXRpYyBzY3JpbSBmb3IgY3Jpc3AgZm9yZWdyb3VuZCBsZWdpYmlsaXR5XG4gICAgdGhpcy5iZ1NjcmltLmNsZWFyKCk7XG4gICAgdGhpcy5iZ1NjcmltLmZpbGxTdHlsZSgweDA0MGIxNiwgMC41OCk7XG4gICAgdGhpcy5iZ1NjcmltLmZpbGxSZWN0KDAsIDAsIEwudywgTC5oKTtcblxuICAgIC8vIFN1YnRsZSBnbG93aW5nIGdsYXNzIGRlc2sgcmltIGF0IGJvdHRvbVxuICAgIHRoaXMuZGVza0dsYXNzT3ZlcmxheS5jbGVhcigpO1xuICAgIHRoaXMuZGVza0dsYXNzT3ZlcmxheS5saW5lU3R5bGUoMiwgMHgyMmM4ZmYsIDAuMjgpO1xuICAgIHRoaXMuZGVza0dsYXNzT3ZlcmxheS5saW5lQmV0d2VlbigwLCBMLnRvcEJhckgsIEwudywgTC50b3BCYXJIKTtcblxuICAgIC8vIFRvcCBIVUQgbGF5b3V0XG4gICAgdGhpcy5odWRTaGlmdFRleHQuc2V0UG9zaXRpb24oMTYsIEwudG9wQmFySCAqIDAuNSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTQgOiAxOCk7XG4gICAgdGhpcy5odWRUaW1lclRleHQuc2V0UG9zaXRpb24oTC5jb21wYWN0ID8gOTIgOiAxMTIsIEwudG9wQmFySCAqIDAuNSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTQgOiAxOCk7XG5cbiAgICBjb25zdCBiYXJNaWQxID0gTC53ICogMC4zMztcbiAgICBjb25zdCBiYXJNaWQyID0gTC53ICogMC41NztcbiAgICB0aGlzLmh1ZFBvd2VyTGFiZWwuc2V0UG9zaXRpb24oYmFyTWlkMSAtIChMLmNvbXBhY3QgPyA1OCA6IDgwKSwgTC50b3BCYXJIICogMC4zNCkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTEgOiAxMyk7XG4gICAgdGhpcy5odWRUZW1wTGFiZWwuc2V0UG9zaXRpb24oYmFyTWlkMiAtIChMLmNvbXBhY3QgPyA1OCA6IDgwKSwgTC50b3BCYXJIICogMC4zNCkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTEgOiAxMyk7XG5cbiAgICB0aGlzLmh1ZE11dGVCdG4uc2V0UG9zaXRpb24oTC53IC0gMzQsIEwudG9wQmFySCAqIDAuNSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0UG9zaXRpb24oTC53IC0gNjgsIEwudG9wQmFySCAqIDAuNSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTMgOiAxNik7XG5cbiAgICAvLyBQaXBlIHBhbmVsICYgc3ByaXRlc1xuICAgIGNvbnN0IHBpcGVDb2xMZWZ0ID0gTC5jb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCBwaXBlQ29sVyA9IChMLnBpcGVYIC0gcGlwZUNvbExlZnQpICogMjtcbiAgICB0aGlzLnBpcGVQYW5lbEdmeC5jbGVhcigpO1xuICAgIHRoaXMucGlwZVBhbmVsR2Z4LmZpbGxTdHlsZSgweDA2MTMyMiwgMC43OCk7XG4gICAgdGhpcy5waXBlUGFuZWxHZngubGluZVN0eWxlKDEuNSwgMHgyNWI4ZjAsIDAuNDIpO1xuICAgIHRoaXMucGlwZVBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdChwaXBlQ29sTGVmdCwgTC5lcVksIHBpcGVDb2xXLCBMLmVxSCwgMTIpO1xuICAgIHRoaXMucGlwZVBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHBpcGVDb2xMZWZ0LCBMLmVxWSwgcGlwZUNvbFcsIEwuZXFILCAxMik7XG5cbiAgICB0aGlzLnBpcGVTcHJpdGVzWzBdLnNldFBvc2l0aW9uKEwucGlwZVgsIEwucGlwZVRvcFkpLnNldFNjYWxlKEwucGlwZVNjYWxlKTtcbiAgICB0aGlzLnBpcGVTcHJpdGVzWzFdLnNldFBvc2l0aW9uKEwucGlwZVgsIEwucGlwZUJvdFkpLnNldFNjYWxlKEwucGlwZVNjYWxlKTtcblxuICAgIHRoaXMubGVha0Jhbm5lclRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihMLnBpcGVYLCBMLmVxWSArIChMLmNvbXBhY3QgPyAxNCA6IDE4KSlcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAxMSA6IDEyKTtcblxuICAgIC8vIENsYW1wIGRvY2tcbiAgICB0aGlzLmNsYW1wSG9tZVBvcyA9IHsgeDogTC5jbGFtcERvY2tYLCB5OiBMLmNsYW1wRG9ja1kgfTtcbiAgICBjb25zdCBkb2NrVyA9IHBpcGVDb2xXIC0gMTY7XG4gICAgY29uc3QgZG9ja0ggPSBMLmNvbXBhY3QgPyA3MiA6IDk0O1xuICAgIHRoaXMuY2xhbXBEb2NrR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jbGFtcERvY2tHZnguZmlsbFN0eWxlKDB4MGIxYzJlLCAwLjkyKTtcbiAgICB0aGlzLmNsYW1wRG9ja0dmeC5saW5lU3R5bGUoMS41LCAweGZmYWEzMywgMC42NSk7XG4gICAgdGhpcy5jbGFtcERvY2tHZnguZmlsbFJvdW5kZWRSZWN0KEwuY2xhbXBEb2NrWCAtIGRvY2tXICogMC41LCBMLmNsYW1wRG9ja1kgLSBkb2NrSCAqIDAuNSwgZG9ja1csIGRvY2tILCAxMCk7XG4gICAgdGhpcy5jbGFtcERvY2tHZnguc3Ryb2tlUm91bmRlZFJlY3QoTC5jbGFtcERvY2tYIC0gZG9ja1cgKiAwLjUsIEwuY2xhbXBEb2NrWSAtIGRvY2tIICogMC41LCBkb2NrVywgZG9ja0gsIDEwKTtcblxuICAgIHRoaXMuY2xhbXBEb2NrTGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbihMLmNsYW1wRG9ja1gsIEwuY2xhbXBEb2NrWSArIGRvY2tIICogMC41IC0gMTEpXG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTAgOiAxMSk7XG5cbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ0NsYW1wKSB7XG4gICAgICB0aGlzLnBpcGVDbGFtcC5zZXRQb3NpdGlvbihMLmNsYW1wRG9ja1gsIEwuY2xhbXBEb2NrWSAtIDYpLnNldFNjYWxlKEwuY2xhbXBTY2FsZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGlwZUNsYW1wLnNldFNjYWxlKEwuY2xhbXBTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gUmVhY3RvciB2ZXNzZWwgJiBtYXNrXG4gICAgdGhpcy5yZWFjdG9yVmVzc2VsLnNldFBvc2l0aW9uKEwucmVhY3RvclgsIEwucmVhY3RvclkpLnNldFNjYWxlKEwucmVhY3RvclNjYWxlKTtcbiAgICB0aGlzLmNvcmVNYXNrR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jb3JlTWFza0dmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgIHRoaXMuY29yZU1hc2tHZnguZmlsbFJvdW5kZWRSZWN0KEwud2luZG93UmVjdC54LCBMLndpbmRvd1JlY3QueSwgTC53aW5kb3dSZWN0LncsIEwud2luZG93UmVjdC5oLCA4KTtcblxuICAgIC8vIEJvcm9uIHJvZHMgc2NhbGVcbiAgICBjb25zdCByb2RUYXJnZXRXID0gTC53aW5kb3dSZWN0LncgKiAwLjE3O1xuICAgIGNvbnN0IHJvZFNjYWxlID0gTWF0aC5taW4ocm9kVGFyZ2V0VyAvIDgyLCAoTC53aW5kb3dSZWN0LmggKiAwLjk4KSAvIDUwNCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMuYm9yb25Sb2RzW2ldLnNldFNjYWxlKHJvZFNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBSb2Qgc2xpZGVyIGhpdCB6b25lICYgYnV0dG9uc1xuICAgIGNvbnN0IHNsaWRlckggPSBMLnJvZFNsaWRlckJvdCAtIEwucm9kU2xpZGVyVG9wO1xuICAgIHRoaXMucm9kSGFuZGxlWm9uZS5zZXRQb3NpdGlvbihMLnJvZFNsaWRlclgsIChMLnJvZFNsaWRlclRvcCArIEwucm9kU2xpZGVyQm90KSAqIDAuNSkuc2V0U2l6ZSg1Miwgc2xpZGVySCArIDIwKTtcbiAgICB0aGlzLnJhaXNlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKEwucm9kU2xpZGVyWCwgTC5yb2RTbGlkZXJUb3AgLSAoTC5jb21wYWN0ID8gMjIgOiAyNikpO1xuICAgIHRoaXMubG93ZXJCdG5Db250YWluZXIuc2V0UG9zaXRpb24oTC5yb2RTbGlkZXJYLCBMLnJvZFNsaWRlckJvdCArIChMLmNvbXBhY3QgPyAyMiA6IDI2KSk7XG5cbiAgICAvLyBrLUZhY3RvciBtZXRlciBiZWxvdyB2ZXNzZWxcbiAgICBjb25zdCB2ZXNzZWxCb3R0b20gPSBMLnJlYWN0b3JZICsgMjU2ICogTC5yZWFjdG9yU2NhbGU7XG4gICAgY29uc3Qga0NlbnRlclkgPSB2ZXNzZWxCb3R0b20gKyAoTC5jb21wYWN0ID8gMTggOiAyNik7XG4gICAgdGhpcy5rVmFsdWVUZXh0LnNldFBvc2l0aW9uKEwucmVhY3RvclgsIGtDZW50ZXJZIC0gOCkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTUgOiAxOCk7XG4gICAgdGhpcy5rU3RhdHVzVGV4dC5zZXRQb3NpdGlvbihMLnJlYWN0b3JYLCBrQ2VudGVyWSArIDExKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAxMCA6IDEyKTtcblxuICAgIC8vIENvb2xhbnQgZmx1c2ggYnV0dG9uXG4gICAgdGhpcy5jb29sYW50QnRuTGFiZWwuc2V0UG9zaXRpb24oTC5jb29sYW50QnRuWCwgTC5jb29sYW50QnRuWSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTIgOiAxNCk7XG4gICAgdGhpcy5jb29sYW50QnRuWm9uZS5zZXRQb3NpdGlvbihMLmNvb2xhbnRCdG5YLCBMLmNvb2xhbnRCdG5ZKS5zZXRTaXplKEwuY29vbGFudEJ0blcsIEwuY29vbGFudEJ0bkgpO1xuXG4gICAgLy8gQXV0by1iYWxhbmNlciB1bml0XG4gICAgdGhpcy5hdXRvU3ByaXRlLnNldFBvc2l0aW9uKEwuYXV0b1ggLSAoTC5jb21wYWN0ID8gMjggOiAzNiksIEwuYXV0b1kpLnNldFNjYWxlKEwuYXV0b1NjYWxlKTtcbiAgICB0aGlzLmF1dG9UaXRsZVRleHQuc2V0UG9zaXRpb24oTC5hdXRvWCArIChMLmNvbXBhY3QgPyAyMCA6IDI4KSwgTC5hdXRvWSAtIDkpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/IDkgOiAxMSk7XG4gICAgdGhpcy5hdXRvU3RhdHVzVGV4dC5zZXRQb3NpdGlvbihMLmF1dG9YICsgKEwuY29tcGFjdCA/IDIwIDogMjgpLCBMLmF1dG9ZICsgOSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTAgOiAxMSk7XG4gICAgdGhpcy5hdXRvWm9uZS5zZXRQb3NpdGlvbihMLmF1dG9YLCBMLmF1dG9ZKS5zZXRTaXplKEwuY29tcGFjdCA/IDExNiA6IDE0NiwgTC5jb21wYWN0ID8gNDQgOiA1Mik7XG5cbiAgICAvLyBFcXVhdGlvbiBwYW5lbFxuICAgIHRoaXMuZXFQYW5lbEdmeC5jbGVhcigpO1xuICAgIHRoaXMuZXFQYW5lbEdmeC5maWxsU3R5bGUoMHgwNjE0MjUsIDAuODYpO1xuICAgIHRoaXMuZXFQYW5lbEdmeC5saW5lU3R5bGUoMS44LCAweDJlYzhmZiwgMC41NSk7XG4gICAgdGhpcy5lcVBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdChMLmVxWCwgTC5lcVksIEwuZXFXLCBMLmVxSCwgMTIpO1xuICAgIHRoaXMuZXFQYW5lbEdmeC5zdHJva2VSb3VuZGVkUmVjdChMLmVxWCwgTC5lcVksIEwuZXFXLCBMLmVxSCwgMTIpO1xuXG4gICAgY29uc3QgcGFkID0gTC5jb21wYWN0ID8gMTIgOiAxODtcbiAgICB0aGlzLmVxQ2F0ZWdvcnlUZXh0LnNldFBvc2l0aW9uKEwuZXFYICsgcGFkLCBMLmVxWSArIChMLmNvbXBhY3QgPyAxOCA6IDI0KSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTIgOiAxNCk7XG4gICAgdGhpcy5lcVN0cmVha1RleHQuc2V0UG9zaXRpb24oTC5lcVggKyBMLmVxVyAtIHBhZCwgTC5lcVkgKyAoTC5jb21wYWN0ID8gMTggOiAyNCkpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/IDExIDogMTMpO1xuXG4gICAgY29uc3QgZm9ybXVsYVkgPSBMLmVxWSArIEwuZXFIICogKEwuY29tcGFjdCA/IDAuMjUgOiAwLjI0KTtcbiAgICB0aGlzLmVxRm9ybXVsYUNvbnRhaW5lci5zZXRQb3NpdGlvbihMLmVxWCArIEwuZXFXICogMC41LCBmb3JtdWxhWSk7XG4gICAgdGhpcy5lcUhpbnRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oTC5lcVggKyBMLmVxVyAqIDAuNSwgZm9ybXVsYVkgKyAoTC5jb21wYWN0ID8gMjggOiAzOCkpXG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMTEgOiAxMyk7XG4gICAgdGhpcy5lcUZlZWRiYWNrTGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbihMLmVxWCArIEwuZXFXICogMC41LCBMLmVxWSArIEwuZXFIIC0gKEwuY29tcGFjdCA/IDE0IDogMTgpKVxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/IDExIDogMTIpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChMLmVxVyAtIDI0KTtcblxuICAgIHRoaXMucmVuZGVyRXF1YXRpb25Gb3JtdWxhKCk7XG4gICAgdGhpcy5yZW5kZXJDaG9pY2VUaWxlcygpO1xuICAgIHRoaXMucmVkcmF3QXV0b0JhbGFuY2VyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0F1dG9CYWxhbmNlcigpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgYm94VyA9IEwuY29tcGFjdCA/IDEzNiA6IDE3MjtcbiAgICBjb25zdCBib3hIID0gTC5jb21wYWN0ID8gNDIgOiA0ODtcbiAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuYXV0b0JhbGFuY2VyTGV2ZWwgPiAwO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHVubG9ja2VkICYmIHRoaXMuYXV0b0JhbGFuY2VyRW5hYmxlZDtcblxuICAgIHRoaXMuYXV0b1BhbmVsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5hdXRvUGFuZWxHZnguZmlsbFN0eWxlKGFjdGl2ZSA/IDB4MGEyOTNmIDogMHgwOTE2MjQsIDAuOSk7XG4gICAgdGhpcy5hdXRvUGFuZWxHZngubGluZVN0eWxlKDEuNSwgYWN0aXZlID8gMHg0ZWY2ZmYgOiAweDNiNTM2OSwgYWN0aXZlID8gMC44NSA6IDAuNTUpO1xuICAgIHRoaXMuYXV0b1BhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdChMLmF1dG9YIC0gYm94VyAqIDAuNSwgTC5hdXRvWSAtIGJveEggKiAwLjUsIGJveFcsIGJveEgsIDgpO1xuICAgIHRoaXMuYXV0b1BhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KEwuYXV0b1ggLSBib3hXICogMC41LCBMLmF1dG9ZIC0gYm94SCAqIDAuNSwgYm94VywgYm94SCwgOCk7XG5cbiAgICB0aGlzLmF1dG9TcHJpdGUuc2V0QWxwaGEodW5sb2NrZWQgPyAxIDogMC40KTtcbiAgICBpZiAoIXVubG9ja2VkKSB7XG4gICAgICB0aGlzLmF1dG9TdGF0dXNUZXh0LnNldFRleHQoJ1NISUZUIDIrJykuc2V0Q29sb3IoJyM3YzkzYTgnKTtcbiAgICB9IGVsc2UgaWYgKGFjdGl2ZSkge1xuICAgICAgdGhpcy5hdXRvU3RhdHVzVGV4dC5zZXRUZXh0KGBMVi4ke3RoaXMuYXV0b0JhbGFuY2VyTGV2ZWx9IE9OYCkuc2V0Q29sb3IoJyM2ZWZmZDgnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdXRvU3RhdHVzVGV4dC5zZXRUZXh0KGBMVi4ke3RoaXMuYXV0b0JhbGFuY2VyTGV2ZWx9IE9GRmApLnNldENvbG9yKCcjZmZiZTU1Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdEeW5hbWljRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gMS4gVG9wIEhVRCBiYXIgJiBwcm9ncmVzcyBtZXRlcnNcbiAgICB0aGlzLnRvcEh1ZEdmeC5jbGVhcigpO1xuICAgIHRoaXMudG9wSHVkR2Z4LmZpbGxTdHlsZSgweDA1MGUxYywgMC45Mik7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFJlY3QoMCwgMCwgTC53LCBMLnRvcEJhckgpO1xuXG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IodGhpcy5zaGlmdFRpbWVMZWZ0IC8gNjApO1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLmZsb29yKHRoaXMuc2hpZnRUaW1lTGVmdCAlIDYwKTtcbiAgICB0aGlzLmh1ZFNoaWZ0VGV4dC5zZXRUZXh0KGBTSElGVCAke3RoaXMuc2hpZnR9YCk7XG4gICAgdGhpcy5odWRUaW1lclRleHQuc2V0VGV4dChgJHtTdHJpbmcobWlucykucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcoc2VjcykucGFkU3RhcnQoMiwgJzAnKX1gKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke01hdGgucm91bmQodGhpcy5zY29yZSl9YCk7XG5cbiAgICAvLyBDaXR5IHBvd2VyIGJhclxuICAgIGNvbnN0IGJhclcgPSBMLmNvbXBhY3QgPyAxMTYgOiAxNjA7XG4gICAgY29uc3QgYmFySCA9IEwuY29tcGFjdCA/IDggOiAxMDtcbiAgICBjb25zdCBwQmFyWCA9IEwudyAqIDAuMzMgLSBiYXJXICogMC41O1xuICAgIGNvbnN0IHBCYXJZID0gTC50b3BCYXJIICogMC42NjtcbiAgICBjb25zdCBwb3dlckNvbG9yID0gdGhpcy5jaXR5UG93ZXIgPCAzMCA/IDB4ZmY1YTVhIDogdGhpcy5jaXR5UG93ZXIgPiA2NSA/IDB4NGVmNmM4IDogMHgzOGQ0ZmY7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFN0eWxlKDB4MTAyNTNhLCAxKTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5maWxsUm91bmRlZFJlY3QocEJhclgsIHBCYXJZLCBiYXJXLCBiYXJILCA0KTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5maWxsU3R5bGUocG93ZXJDb2xvciwgMSk7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFJvdW5kZWRSZWN0KHBCYXJYLCBwQmFyWSwgYmFyVyAqICh0aGlzLmNpdHlQb3dlciAvIDEwMCksIGJhckgsIDQpO1xuICAgIHRoaXMuaHVkUG93ZXJMYWJlbC5zZXRUZXh0KGBDSVRZIFBPV0VSICR7TWF0aC5yb3VuZCh0aGlzLmNpdHlQb3dlcil9JWApO1xuICAgIHRoaXMuaHVkUG93ZXJMYWJlbC5zZXRDb2xvcih0aGlzLmNpdHlQb3dlciA8IDMwID8gJyNmZjdkN2QnIDogJyM4Y2Y2ZmYnKTtcblxuICAgIC8vIENvcmUgdGVtcCBiYXJcbiAgICBjb25zdCB0QmFyWCA9IEwudyAqIDAuNTcgLSBiYXJXICogMC41O1xuICAgIGNvbnN0IHRlbXBDb2xvciA9IHRoaXMudGVtcGVyYXR1cmUgPj0gNzggPyAweGZmNDQ0NCA6IHRoaXMudGVtcGVyYXR1cmUgPj0gNTggPyAweGZmYWEzMyA6IDB4MzhkNGZmO1xuICAgIHRoaXMudG9wSHVkR2Z4LmZpbGxTdHlsZSgweDEwMjUzYSwgMSk7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFJvdW5kZWRSZWN0KHRCYXJYLCBwQmFyWSwgYmFyVywgYmFySCwgNCk7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFN0eWxlKHRlbXBDb2xvciwgMSk7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFJvdW5kZWRSZWN0KHRCYXJYLCBwQmFyWSwgYmFyVyAqICh0aGlzLnRlbXBlcmF0dXJlIC8gMTAwKSwgYmFySCwgNCk7XG4gICAgdGhpcy5odWRUZW1wTGFiZWwuc2V0VGV4dChgQ09SRSBURU1QICR7TWF0aC5yb3VuZCh0aGlzLnRlbXBlcmF0dXJlKX1cdTAwQjBgKTtcbiAgICB0aGlzLmh1ZFRlbXBMYWJlbC5zZXRDb2xvcih0aGlzLnRlbXBlcmF0dXJlID49IDc4ID8gJyNmZjZiNmInIDogJyNmZmQwODAnKTtcblxuICAgIC8vIDIuIENvcmUgQ2hlcmVua292IGdsb3cgJiBjb29sYW50IGZsdXNoIG92ZXJsYXlcbiAgICBjb25zdCB3ciA9IEwud2luZG93UmVjdDtcbiAgICB0aGlzLmNvcmVHbG93R2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgZ2xvd0FscGhhID0gMC4xNCArIE1hdGgubWluKDAuMzIsICh0aGlzLmtGYWN0b3IgLSAwLjQpICogMC4yNSk7XG4gICAgY29uc3QgZ2xvd0NvbG9yID0gdGhpcy50ZW1wZXJhdHVyZSA+PSA3OCA/IDB4ZmY1NTIyIDogMHgwMGQ4ZmY7XG4gICAgdGhpcy5jb3JlR2xvd0dmeC5maWxsU3R5bGUoZ2xvd0NvbG9yLCBnbG93QWxwaGEpO1xuICAgIHRoaXMuY29yZUdsb3dHZnguZmlsbFJvdW5kZWRSZWN0KHdyLngsIHdyLnksIHdyLncsIHdyLmgsIDgpO1xuICAgIGlmICh0aGlzLmNvb2xhbnRGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jb3JlR2xvd0dmeC5maWxsU3R5bGUoMHg5MGZmZmYsIHRoaXMuY29vbGFudEZsYXNoVGltZXIgKiAwLjU1KTtcbiAgICAgIHRoaXMuY29yZUdsb3dHZnguZmlsbFJvdW5kZWRSZWN0KHdyLngsIHdyLnksIHdyLncsIHdyLmgsIDgpO1xuICAgIH1cblxuICAgIC8vIDMuIEJvcm9uIENvbnRyb2wgUm9kcyBwb3NpdGlvbiAmIGNsZWFuIHdpbmRvdy10b3AgY3JvcFxuICAgIGNvbnN0IHJvZFhzID0gW3dyLnggKyB3ci53ICogMC4yNiwgd3IueCArIHdyLncgKiAwLjUsIHdyLnggKyB3ci53ICogMC43NF07XG4gICAgY29uc3Qgcm9kQm90dG9tWSA9IHdyLnkgKyB3ci5oICogKDAuMDggKyB0aGlzLnJvZERlcHRoICogMC44Nik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHJvZCA9IHRoaXMuYm9yb25Sb2RzW2ldO1xuICAgICAgcm9kLnNldFBvc2l0aW9uKHJvZFhzW2ldLCByb2RCb3R0b21ZKTtcbiAgICAgIGNvbnN0IHZpc2libGVXb3JsZEggPSBNYXRoLm1heCg0LCByb2RCb3R0b21ZIC0gd3IueSk7XG4gICAgICBjb25zdCB2aXNpYmxlU3JjSCA9IE1hdGgubWluKDUxMiwgdmlzaWJsZVdvcmxkSCAvIE1hdGgubWF4KDAuMDEsIHJvZC5zY2FsZVkpKTtcbiAgICAgIGNvbnN0IGNyb3BUb3AgPSBNYXRoLm1heCgwLCA1MTIgLSB2aXNpYmxlU3JjSCk7XG4gICAgICByb2Quc2V0Q3JvcCgwLCBjcm9wVG9wLCAxMjgsIHZpc2libGVTcmNIKTtcbiAgICB9XG5cbiAgICAvLyA0LiBSb2Qgc2xpZGVyIHRyYWNrICYgZ2xvd2luZyB0aHVtYlxuICAgIHRoaXMucm9kU2xpZGVyR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5yb2RTbGlkZXJHZnguZmlsbFN0eWxlKDB4MDkxYzJmLCAwLjkyKTtcbiAgICB0aGlzLnJvZFNsaWRlckdmeC5saW5lU3R5bGUoMS41LCAweDJlYzhmZiwgMC42KTtcbiAgICB0aGlzLnJvZFNsaWRlckdmeC5maWxsUm91bmRlZFJlY3QoTC5yb2RTbGlkZXJYIC0gNywgTC5yb2RTbGlkZXJUb3AsIDE0LCBMLnJvZFNsaWRlckJvdCAtIEwucm9kU2xpZGVyVG9wLCA3KTtcbiAgICB0aGlzLnJvZFNsaWRlckdmeC5zdHJva2VSb3VuZGVkUmVjdChMLnJvZFNsaWRlclggLSA3LCBMLnJvZFNsaWRlclRvcCwgMTQsIEwucm9kU2xpZGVyQm90IC0gTC5yb2RTbGlkZXJUb3AsIDcpO1xuXG4gICAgLy8gRmlsbCBmcm9tIHRvcCB0byByb2REZXB0aFxuICAgIGNvbnN0IHRodW1iWSA9IFBoYXNlci5NYXRoLkxpbmVhcihMLnJvZFNsaWRlclRvcCwgTC5yb2RTbGlkZXJCb3QsIHRoaXMucm9kRGVwdGgpO1xuICAgIHRoaXMucm9kU2xpZGVyR2Z4LmZpbGxTdHlsZSgweDI4ZDZmZiwgMC44NSk7XG4gICAgdGhpcy5yb2RTbGlkZXJHZnguZmlsbFJvdW5kZWRSZWN0KEwucm9kU2xpZGVyWCAtIDUsIEwucm9kU2xpZGVyVG9wICsgMiwgMTAsIE1hdGgubWF4KDQsIHRodW1iWSAtIEwucm9kU2xpZGVyVG9wKSwgNSk7XG5cbiAgICAvLyBBY3R1YXRvciB0aHVtYiBrbm9iXG4gICAgdGhpcy5yb2RTbGlkZXJHZnguZmlsbFN0eWxlKDB4ZmZiZTQ0LCAxKTtcbiAgICB0aGlzLnJvZFNsaWRlckdmeC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuOSk7XG4gICAgdGhpcy5yb2RTbGlkZXJHZnguZmlsbFJvdW5kZWRSZWN0KEwucm9kU2xpZGVyWCAtIDE1LCB0aHVtYlkgLSA5LCAzMCwgMTgsIDYpO1xuICAgIHRoaXMucm9kU2xpZGVyR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KEwucm9kU2xpZGVyWCAtIDE1LCB0aHVtYlkgLSA5LCAzMCwgMTgsIDYpO1xuXG4gICAgLy8gNS4gTXVsdGlwbGljYXRpb24gRmFjdG9yIChrKSBiYXJcbiAgICB0aGlzLmtNZXRlckdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHZlc3NlbEJvdHRvbSA9IEwucmVhY3RvclkgKyAyNTYgKiBMLnJlYWN0b3JTY2FsZTtcbiAgICBjb25zdCBrQmFyVyA9IE1hdGgubWluKDIwMCwgTC53aW5kb3dSZWN0LncgKiAxLjQ1KTtcbiAgICBjb25zdCBrQmFySCA9IDc7XG4gICAgY29uc3Qga0JhclggPSBMLnJlYWN0b3JYIC0ga0JhclcgKiAwLjU7XG4gICAgY29uc3Qga0JhclkgPSB2ZXNzZWxCb3R0b20gKyAoTC5jb21wYWN0ID8gMiA6IDYpO1xuXG4gICAgdGhpcy5rTWV0ZXJHZnguZmlsbFN0eWxlKDB4MGIxZjMzLCAwLjk1KTtcbiAgICB0aGlzLmtNZXRlckdmeC5maWxsUm91bmRlZFJlY3Qoa0JhclgsIGtCYXJZLCBrQmFyVywga0JhckgsIDQpO1xuICAgIC8vIE9wdGltYWwgZ3JlZW4vY3lhbiBiYW5kIFswLjg4IC4uIDEuMTJdIGluc2lkZSBbMC40IC4uIDEuNl1cbiAgICBjb25zdCBvcHRTdGFydCA9ICgoMC44OCAtIDAuNCkgLyAxLjIpICoga0Jhclc7XG4gICAgY29uc3Qgb3B0VyA9ICgoMS4xMiAtIDAuODgpIC8gMS4yKSAqIGtCYXJXO1xuICAgIHRoaXMua01ldGVyR2Z4LmZpbGxTdHlsZSgweDM2ZjJiNCwgMC40NSk7XG4gICAgdGhpcy5rTWV0ZXJHZnguZmlsbFJlY3Qoa0JhclggKyBvcHRTdGFydCwga0JhclksIG9wdFcsIGtCYXJIKTtcblxuICAgIGNvbnN0IGtOb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoKHRoaXMua0ZhY3RvciAtIDAuNCkgLyAxLjIsIDAsIDEpO1xuICAgIGNvbnN0IGtOZWVkbGVYID0ga0JhclggKyBrTm9ybSAqIGtCYXJXO1xuICAgIGNvbnN0IGtPcHRpbWFsID0gdGhpcy5rRmFjdG9yID49IDAuODggJiYgdGhpcy5rRmFjdG9yIDw9IDEuMTI7XG4gICAgY29uc3Qga0NvbG9ySGV4ID0gdGhpcy5rRmFjdG9yID4gMS4xNiA/ICcjZmY2NDY0JyA6IHRoaXMua0ZhY3RvciA8IDAuODUgPyAnI2ZmYmU1NScgOiAnIzZlZmZkOCc7XG4gICAgY29uc3Qga0NvbG9yTnVtID0gdGhpcy5rRmFjdG9yID4gMS4xNiA/IDB4ZmY1NTU1IDogdGhpcy5rRmFjdG9yIDwgMC44NSA/IDB4ZmZiZTU1IDogMHg2ZWZmZDg7XG5cbiAgICB0aGlzLmtNZXRlckdmeC5maWxsU3R5bGUoa0NvbG9yTnVtLCAxKTtcbiAgICB0aGlzLmtNZXRlckdmeC5maWxsQ2lyY2xlKGtOZWVkbGVYLCBrQmFyWSArIGtCYXJIICogMC41LCA1KTtcbiAgICB0aGlzLmtWYWx1ZVRleHQuc2V0VGV4dChgayA9ICR7dGhpcy5rRmFjdG9yLnRvRml4ZWQoMil9YCkuc2V0Q29sb3Ioa0NvbG9ySGV4KTtcbiAgICB0aGlzLmtTdGF0dXNUZXh0XG4gICAgICAuc2V0VGV4dChrT3B0aW1hbCA/ICdDUklUSUNBTCBPUFRJTUFMJyA6IHRoaXMua0ZhY3RvciA+IDEuMTIgPyAnT1ZFUkhFQVRJTkcgXHUyMDE0IExPV0VSIFJPRFMnIDogJ1NUQUxMSU5HIFx1MjAxNCBSQUlTRSBST0RTJylcbiAgICAgIC5zZXRDb2xvcihrQ29sb3JIZXgpO1xuXG4gICAgLy8gNi4gQ29vbGFudCBGbHVzaCBidXR0b24gc3RhdGVcbiAgICB0aGlzLmNvb2xhbnRCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IHJlYWR5ID0gdGhpcy5jb29sYW50Q29vbGRvd24gPD0gMDtcbiAgICBjb25zdCB1cmdlbnQgPSByZWFkeSAmJiB0aGlzLnRlbXBlcmF0dXJlID49IDY2O1xuICAgIGNvbnN0IHB1bHNlID0gdXJnZW50ID8gMC43NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRvdGFsICogMTApICogMC4yNSA6IDE7XG4gICAgdGhpcy5jb29sYW50QnRuQmcuZmlsbFN0eWxlKHJlYWR5ID8gKHVyZ2VudCA/IDB4MGU1ZTc4IDogMHgwYjM4NTIpIDogMHgwYjFjMmMsIDAuOTQpO1xuICAgIHRoaXMuY29vbGFudEJ0bkJnLmxpbmVTdHlsZSgyLCByZWFkeSA/ICh1cmdlbnQgPyAweDdhZmZmZiA6IDB4MmVjOGZmKSA6IDB4M2E1NTZhLCBwdWxzZSk7XG4gICAgdGhpcy5jb29sYW50QnRuQmcuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgTC5jb29sYW50QnRuWCAtIEwuY29vbGFudEJ0blcgKiAwLjUsXG4gICAgICBMLmNvb2xhbnRCdG5ZIC0gTC5jb29sYW50QnRuSCAqIDAuNSxcbiAgICAgIEwuY29vbGFudEJ0blcsXG4gICAgICBMLmNvb2xhbnRCdG5ILFxuICAgICAgOSxcbiAgICApO1xuICAgIHRoaXMuY29vbGFudEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgTC5jb29sYW50QnRuWCAtIEwuY29vbGFudEJ0blcgKiAwLjUsXG4gICAgICBMLmNvb2xhbnRCdG5ZIC0gTC5jb29sYW50QnRuSCAqIDAuNSxcbiAgICAgIEwuY29vbGFudEJ0blcsXG4gICAgICBMLmNvb2xhbnRCdG5ILFxuICAgICAgOSxcbiAgICApO1xuICAgIHRoaXMuY29vbGFudEJ0bkxhYmVsLnNldFRleHQocmVhZHkgPyAnQ09PTEFOVCBGTFVTSCcgOiBgUkVDSEFSR0UgJHtNYXRoLmNlaWwodGhpcy5jb29sYW50Q29vbGRvd24pfXNgKTtcbiAgICB0aGlzLmNvb2xhbnRCdG5MYWJlbC5zZXRDb2xvcihyZWFkeSA/ICcjZTZmZmZmJyA6ICcjN2I5OGFkJyk7XG5cbiAgICAvLyA3LiBBdXRvLWJhbGFuY2VyIHN1YnRsZSBsaXZlIG1vdGlvbiB3aGVuIGFjdGl2ZVxuICAgIGlmICh0aGlzLmF1dG9CYWxhbmNlckxldmVsID4gMCAmJiB0aGlzLmF1dG9CYWxhbmNlckVuYWJsZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hdXRvU3ByaXRlLnNldEFuZ2xlKE1hdGguc2luKHRoaXMuZWxhcHNlZFRvdGFsICogNC4yKSAqIDQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1dG9TcHJpdGUuc2V0QW5nbGUoMCk7XG4gICAgfVxuXG4gICAgLy8gOC4gTGVhayBhbGVydCB2aXN1YWwgJiBjbGFtcCBwdWxzaW5nIGN1ZVxuICAgIHRoaXMubGVha0FsZXJ0R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlTGVha1BpcGUgPj0gMCkge1xuICAgICAgY29uc3Qgam9pbnQgPSBMLmpvaW50Q29vcmRzW3RoaXMuYWN0aXZlTGVha1BpcGVdO1xuICAgICAgY29uc3QgclB1bHNlID0gMjIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUb3RhbCAqIDEyKSAqIDg7XG4gICAgICB0aGlzLmxlYWtBbGVydEdmeC5saW5lU3R5bGUoMywgMHhmZjVhMzYsIDAuOSk7XG4gICAgICB0aGlzLmxlYWtBbGVydEdmeC5zdHJva2VDaXJjbGUoam9pbnQueCwgam9pbnQueSwgclB1bHNlKTtcbiAgICAgIHRoaXMubGVha0FsZXJ0R2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmZjYzQ0LCAwLjcpO1xuICAgICAgdGhpcy5sZWFrQWxlcnRHZnguc3Ryb2tlQ2lyY2xlKGpvaW50LngsIGpvaW50LnksIHJQdWxzZSArIDkpO1xuXG4gICAgICB0aGlzLmxlYWtCYW5uZXJUZXh0LnNldFRleHQoJ0xFQUshIERSQUcgQ0xBTVAnKS5zZXRDb2xvcignI2ZmN2I1NCcpO1xuXG4gICAgICAvLyBIaWdobGlnaHQgY2xhbXAgZG9jayB3aGVuIG5vdCBkcmFnZ2luZ1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdDbGFtcCkge1xuICAgICAgICBjb25zdCBkb2NrUHVsc2UgPSAwLjUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUb3RhbCAqIDEwKSAqIDAuNTtcbiAgICAgICAgdGhpcy5sZWFrQWxlcnRHZngubGluZVN0eWxlKDIuNSwgMHhmZmJlNDQsIGRvY2tQdWxzZSk7XG4gICAgICAgIHRoaXMubGVha0FsZXJ0R2Z4LnN0cm9rZUNpcmNsZShMLmNsYW1wRG9ja1gsIEwuY2xhbXBEb2NrWSAtIDYsIDM2KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sZWFrQmFubmVyVGV4dC5zZXRUZXh0KCdDT09MQU5UIExPT1AgT0snKS5zZXRDb2xvcignIzZkZjNmZicpO1xuICAgIH1cblxuICAgIC8vIDkuIEVxdWF0aW9uIGZlZWRiYWNrIGxhYmVsXG4gICAgaWYgKHRoaXMuZXFGZWVkYmFja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5lcUZlZWRiYWNrTGFiZWwuc2V0VGV4dCh0aGlzLmVxRmVlZGJhY2tUZXh0KS5zZXRDb2xvcih0aGlzLmVxRmVlZGJhY2tDb2xvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXFGZWVkYmFja0xhYmVsLnNldFRleHQoJ0JhbGFuY2UgQSAmIFogdG8gc3RhYmlsaXplIHJlYWN0b3InKS5zZXRDb2xvcignIzhjYjdjYycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaE92ZXJsYXlJZlZpc2libGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVuZGVyT3ZlcmxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgY29uc3QgeyB3LCBoLCBjb21wYWN0IH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIERpbSBiYWNrZHJvcCBzbyB0aGUgbGl2ZSBnbG93aW5nIGNvcmUgc3RpbGwgc2hpbmVzIHRocm91Z2hcbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRpbS5maWxsU3R5bGUoMHgwMzBhMTUsIDAuNzQpO1xuICAgIGRpbS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKGRpbSk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKGNvbXBhY3QgPyA1NjAgOiA2NjAsIHcgLSAzNik7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihjb21wYWN0ID8gMzEwIDogNDEwLCBoIC0gMzIpO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDA3MTgyYiwgMC45NSk7XG4gICAgY2FyZC5saW5lU3R5bGUoMi41LCAweDMyZDZmZiwgMC44OCk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAqIDAuNSwgY3kgLSBjYXJkSCAqIDAuNSwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXICogMC41LCBjeSAtIGNhcmRIICogMC41LCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICAvLyBJbm5lciB0b3AgY3lhbiBhY2NlbnQgYmFyXG4gICAgY2FyZC5maWxsU3R5bGUoMHgyMmQ0ZmYsIDAuMik7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAqIDAuNSArIDgsIGN5IC0gY2FyZEggKiAwLjUgKyA4LCBjYXJkVyAtIDE2LCBjb21wYWN0ID8gMzggOiA0OCwgMTApO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoY2FyZCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGtUYWcgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAqIDAuNSArIChjb21wYWN0ID8gMjYgOiAzMiksICdDTEVBTi1FTkVSR1kgRklTU0lPTiBDT05UUk9MIFRFUk1JTkFMJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM3ZWY0ZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjUgKyAoY29tcGFjdCA/IDc0IDogOTYpLCAnQ09SRSBCQUxBTkNFIFBST1RPQ09MJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfVUksXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzBweCcgOiAnNDJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRTaGFkb3coMCwgMywgJyMwMGFhZmYnLCAxMCwgZmFsc2UsIHRydWUpO1xuXG4gICAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICBjeCxcbiAgICAgICAgICBjeSAtIGNhcmRIICogMC41ICsgKGNvbXBhY3QgPyAxMTIgOiAxNDQpLFxuICAgICAgICAgICdLZWVwIG11bHRpcGxpY2F0aW9uIGZhY3RvciBrIG5lYXIgMS4wIHRvIHBvd2VyIHRoZSBjaXR5IHdpdGhvdXQgb3ZlcmhlYXRpbmcuJyxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNiOGU4ZjgnLFxuICAgICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgICAgICB9LFxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgLy8gMyBjcmlzcCBvbmJvYXJkaW5nIGN1ZXNcbiAgICAgIGNvbnN0IGN1ZXMgPSBbXG4gICAgICAgICcxLiBST0RTIChEcmFnIC8gVy1TKTogSW50ZXJjZXB0IG5ldXRyb25zIHRvIGhvbGQgayBcdTIyNDggMS4wJyxcbiAgICAgICAgJzIuIEVRVUFUSU9OUyAoVGFwIC8gMS0zKTogQmFsYW5jZSBBICYgWiB0byBzdGFiaWxpemUgY29yZScsXG4gICAgICAgICczLiBQSVBFIExFQUtTOiBEcmFnIHRoZSBhbWJlciBDbGFtcCBvbnRvIGhpc3Npbmcgam9pbnRzJyxcbiAgICAgIF07XG4gICAgICBjb25zdCBjdWVTdGFydFkgPSBjeSArIChjb21wYWN0ID8gMiA6IDE0KTtcbiAgICAgIGNvbnN0IGN1ZUdhcCA9IGNvbXBhY3QgPyAyNCA6IDMwO1xuICAgICAgY3Vlcy5mb3JFYWNoKChsaW5lLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoY3gsIGN1ZVN0YXJ0WSArIGlkeCAqIGN1ZUdhcCwgbGluZSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiBpZHggPT09IDIgPyAnI2ZmY2I3NycgOiAnIzhiZjJmZicsXG4gICAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQodCk7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgYmVzdFR4dCA9XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID4gMFxuICAgICAgICAgID8gdGhpcy5hZGRcbiAgICAgICAgICAgICAgLnRleHQoY3gsIGN5ICsgY2FyZEggKiAwLjUgLSAoY29tcGFjdCA/IDc2IDogOTIpLCBgQkVTVCBTQ09SRTogJHt0aGlzLnNhdmVEYXRhLmJlc3RTY29yZX1gLCB7XG4gICAgICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgICAgIGNvbG9yOiAnIzdlZjRmZicsXG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIDogbnVsbDtcblxuICAgICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLm1ha2VPdmVybGF5Q3RhKGN4LCBjeSArIGNhcmRIICogMC41IC0gKGNvbXBhY3QgPyAzOCA6IDQ4KSwgJ1NUQVJUIFNISUZUIDEnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCgxLCB0cnVlKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFtrVGFnLCB0aXRsZSwgc3ViLCBzdGFydEJ0bl0pO1xuICAgICAgaWYgKGJlc3RUeHQpIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoYmVzdFR4dCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3NoaWZ0X2NvbXBsZXRlJykge1xuICAgICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjUgKyAoY29tcGFjdCA/IDI2IDogMzIpLCBgU0hJRlQgJHt0aGlzLnNoaWZ0fSBDT01QTEVURSBcdTIwMTQgQ0lUWSBQT1dFUiBTRUNVUkVEYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM2ZWZmYzgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHNjb3JlVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgY3gsXG4gICAgICAgICAgY3kgLSBjYXJkSCAqIDAuNSArIChjb21wYWN0ID8gNzQgOiA5MiksXG4gICAgICAgICAgYFNDT1JFICR7TWF0aC5yb3VuZCh0aGlzLnNjb3JlKX0gICBcdTIwMjIgICBFUVVBVElPTlMgJHt0aGlzLmVxdWF0aW9uc1NvbHZlZH0gICBcdTIwMjIgICBMRUFLUyBTRUFMRUQgJHt0aGlzLmxlYWtzU2VhbGVkfWAsXG4gICAgICAgICAge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICAgICAgfSxcbiAgICAgICAgKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIC8vIEF1dG8tQmFsYW5jZXIgdW5sb2NrIHNob3djYXNlXG4gICAgICBjb25zdCBhYlNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjeCAtIChjb21wYWN0ID8gMTEwIDogMTQwKSwgY3kgKyA2LCAnYXV0b19iYWxhbmNlcicpXG4gICAgICAgIC5zZXRTY2FsZShjb21wYWN0ID8gMC4zNCA6IDAuNDQpO1xuXG4gICAgICBjb25zdCBhYlRpdGxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgY3ggLSAoY29tcGFjdCA/IDQ1IDogNjApLFxuICAgICAgICAgIGN5IC0gMTgsXG4gICAgICAgICAgdGhpcy5hdXRvQmFsYW5jZXJMZXZlbCA9PT0gMVxuICAgICAgICAgICAgPyAnVU5MT0NLRUQ6IE1FQ0hBTklDQUwgQVVUTy1CQUxBTkNFUidcbiAgICAgICAgICAgIDogYFVQR1JBREVEOiBBVVRPLUJBTEFOQ0VSIExWLiR7dGhpcy5hdXRvQmFsYW5jZXJMZXZlbH1gLFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfVUksXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjN2VmNGZmJyxcbiAgICAgICAgICB9LFxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgYWJEZXNjID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgY3ggLSAoY29tcGFjdCA/IDQ1IDogNjApLFxuICAgICAgICAgIGN5ICsgMTQsXG4gICAgICAgICAgJ0F1dG9tYXRpY2FsbHkgb2Zmc2V0cyBtaW5vciBuZXV0cm9uIGRyaWZ0c1xcbnRvIGtlZXAgayBuZWFyIDEuMCBkdXJpbmcgaGVhdnkgc2hpZnRzLicsXG4gICAgICAgICAge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9VSSxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjYjhlNGY1JyxcbiAgICAgICAgICB9LFxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgbmV4dEJ0biA9IHRoaXMubWFrZU92ZXJsYXlDdGEoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSArIGNhcmRIICogMC41IC0gKGNvbXBhY3QgPyAzOCA6IDQ4KSxcbiAgICAgICAgYFNUQVJUIFNISUZUICR7dGhpcy5zaGlmdCArIDF9YCxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0ICsgMSwgZmFsc2UpO1xuICAgICAgICB9LFxuICAgICAgKTtcblxuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbaGVhZGVyLCBzY29yZVR4dCwgYWJTcHJpdGUsIGFiVGl0bGUsIGFiRGVzYywgbmV4dEJ0bl0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGNvbnN0IGlzTWVsdGRvd24gPSB0aGlzLmxvc3NSZWFzb24gPT09ICdtZWx0ZG93bic7XG4gICAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAqIDAuNSArIChjb21wYWN0ID8gMjYgOiAzMiksIGlzTWVsdGRvd24gPyAnRU1FUkdFTkNZIFNDUkFNIFRSSUdHRVJFRCcgOiAnQ0lUWSBHUklEIE9GRkxJTkUnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmN2Q2YicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAqIDAuNSArIChjb21wYWN0ID8gNzQgOiA5NiksIGlzTWVsdGRvd24gPyAnQ09SRSBNRUxURE9XTicgOiAnQ0lUWSBCTEFDS09VVCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzMwcHgnIDogJzQwcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmNmI1NycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdGlwID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgY3gsXG4gICAgICAgICAgY3kgLSAxMCxcbiAgICAgICAgICBpc01lbHRkb3duXG4gICAgICAgICAgICA/ICdDb3JlIHRlbXBlcmF0dXJlIHJlYWNoZWQgMTAwXHUwMEIwLiBMb3dlciBib3JvbiByb2RzLCBjbGFtcCBwaXBlIGxlYWtzLCBhbmQgdXNlIENvb2xhbnQgRmx1c2ghJ1xuICAgICAgICAgICAgOiAnQ2l0eSBwb3dlciBzdGFsbGVkIHRvbyBsb25nLiBSYWlzZSBib3JvbiByb2RzIHdoZW4gayBkcm9wcyBiZWxvdyAwLjg4IHRvIGtlZXAgZmlzc2lvbiBhY3RpdmUhJyxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiBGT05UX1VJLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNjZGVhZjUnLFxuICAgICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNTYgfSxcbiAgICAgICAgICB9LFxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICBjeCxcbiAgICAgICAgICBjeSArIChjb21wYWN0ID8gMzQgOiA0NiksXG4gICAgICAgICAgYFNISUZUICR7dGhpcy5zaGlmdH0gICBcdTIwMjIgICBTQ09SRSAke01hdGgucm91bmQodGhpcy5zY29yZSl9ICAgXHUyMDIyICAgQkVTVCAke3RoaXMuc2F2ZURhdGEuYmVzdFNjb3JlfVxcbkVRVUFUSU9OUyBCQUxBTkNFRDogJHt0aGlzLmVxdWF0aW9uc1NvbHZlZH0gICBcdTIwMjIgICBMRUFLUyBTRUFMRUQ6ICR7dGhpcy5sZWFrc1NlYWxlZH1gLFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzE0cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyM4Y2Y2ZmYnLFxuICAgICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIH0sXG4gICAgICAgIClcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMubWFrZU92ZXJsYXlDdGEoY3gsIGN5ICsgY2FyZEggKiAwLjUgLSAoY29tcGFjdCA/IDM4IDogNDgpLCAnTkVXIFNISUZUJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoMSwgdHJ1ZSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbaGVhZGVyLCB0aXRsZSwgdGlwLCBzdGF0cywgcmV0cnlCdG5dKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1ha2VPdmVybGF5Q3RhKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBvbkNsaWNrOiAoKSA9PiB2b2lkKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMubGF5b3V0LmNvbXBhY3Q7XG4gICAgY29uc3QgYncgPSBjb21wYWN0ID8gMjIwIDogMjYwO1xuICAgIGNvbnN0IGJoID0gY29tcGFjdCA/IDQ0IDogNTI7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcblxuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGcuZmlsbFN0eWxlKGhvdmVyID8gMHgxYWUyZmYgOiAweDBmYmRlMCwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGM4ZmZmZiwgMC45NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYncgKiAwLjUsIC1iaCAqIDAuNSwgYncsIGJoLCAxMCk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAqIDAuNSwgLWJoICogMC41LCBidywgYmgsIDEwKTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UpO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfVUksXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE3cHgnIDogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDMxMzIyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIGJ3ICsgMTIsIGJoICsgMTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhdyh0cnVlKSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhdyhmYWxzZSkpO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICBjLmFkZChbZywgdHh0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxufVxuIiwgImV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NoaW1lX2JhbGFuY2UnXG4gIHwgJ2Vycm9yX2J1enonXG4gIHwgJ3BuZXVtYXRpY19oaXNzJ1xuICB8ICdsZWFrX3N0ZWFtJ1xuICB8ICdjb29sYW50X2ZsdXNoJ1xuICB8ICdyb2RfbW92ZSdcbiAgfCAnd2FybmluZ19iZWVwJ1xuICB8ICdzaGlmdF9jb21wbGV0ZSdcbiAgfCAndWlfY2xpY2snO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIGNoaW1lX2JhbGFuY2U6ICdhc3NldHMvYXVkaW8vY2hpbWVfYmFsYW5jZS53YXYnLFxuICBlcnJvcl9idXp6OiAnYXNzZXRzL2F1ZGlvL2Vycm9yX2J1enoud2F2JyxcbiAgcG5ldW1hdGljX2hpc3M6ICdhc3NldHMvYXVkaW8vcG5ldW1hdGljX2hpc3Mud2F2JyxcbiAgbGVha19zdGVhbTogJ2Fzc2V0cy9hdWRpby9sZWFrX3N0ZWFtLndhdicsXG4gIGNvb2xhbnRfZmx1c2g6ICdhc3NldHMvYXVkaW8vY29vbGFudF9mbHVzaC53YXYnLFxuICByb2RfbW92ZTogJ2Fzc2V0cy9hdWRpby9yb2RfbW92ZS53YXYnLFxuICB3YXJuaW5nX2JlZXA6ICdhc3NldHMvYXVkaW8vd2FybmluZ19iZWVwLndhdicsXG4gIHNoaWZ0X2NvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NoaWZ0X2NvbXBsZXRlLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1Pc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG4gIHB1YmxpYyBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQbGF5ZWQgPSBuZXcgTWFwPFNmeEtleSwgbnVtYmVyPigpO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtRWwgJiYgdGhpcy5iZ21FbC5wYXVzZWQgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zdGFydFJlYWN0b3JIdW0oKTtcbiAgICAgICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5wcmVsb2FkQWxsU2Z4KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZSBpbiByZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBiZ20gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9yZWFjdG9yX2JnbS5tcDMnKTtcbiAgICAgIGJnbS5sb29wID0gdHJ1ZTtcbiAgICAgIGJnbS52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjQ7XG4gICAgICB0aGlzLmJnbUVsID0gYmdtO1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIGJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSFRNTEF1ZGlvRWxlbWVudCB1bmF2YWlsYWJsZVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRSZWFjdG9ySHVtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZmlsdGVyID0gdGhpcy5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDU4O1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMTQwO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGhpcy5tdXRlZCA/IDAgOiAwLjAyNTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQoKTtcbiAgICAgIHRoaXMuaHVtT3NjID0gb3NjO1xuICAgICAgdGhpcy5odW1HYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyBub2RlIGNyZWF0aW9uIGZhaWx1cmVcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRBbGxTZngoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIChPYmplY3Qua2V5cyhTRlhfRklMRVMpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGZldGNoKFNGWF9GSUxFU1trZXldKVxuICAgICAgICAudGhlbigocmVzKSA9PiAocmVzLm9rID8gcmVzLmFycmF5QnVmZmVyKCkgOiBQcm9taXNlLnJlamVjdCgpKSlcbiAgICAgICAgLnRoZW4oKGFycikgPT4gY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpKVxuICAgICAgICAudGhlbigoYnVmKSA9PiB7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChrZXksIGJ1Zik7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgLy8gTm9uLWZhdGFsIGlmIGluZGl2aWR1YWwgU0ZYIGZhaWxzIHRvIGRlY29kZVxuICAgICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVSZWFjdG9ySHVtKGtGYWN0b3I6IG51bWJlciwgdGVtcE5vcm06IG51bWJlciwgYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5odW1Pc2MgfHwgIXRoaXMuaHVtR2FpbikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHRhcmdldEZyZXEgPSA1MiArIE1hdGgubWF4KDAsIE1hdGgubWluKDEuNiwga0ZhY3RvcikpICogMjggKyB0ZW1wTm9ybSAqIDI2O1xuICAgIGNvbnN0IHRhcmdldEdhaW4gPSB0aGlzLm11dGVkIHx8ICFhY3RpdmUgPyAwLjAgOiAwLjAyMiArIHRlbXBOb3JtICogMC4wMzI7XG4gICAgdGhpcy5odW1Pc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGcmVxLCBub3csIDAuMTIpO1xuICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMTIpO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNywgbWluSW50ZXJ2YWxNcyA9IDUwKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5sYXN0UGxheWVkLmdldChrZXkpID8/IDA7XG4gICAgaWYgKG5vd01zIC0gcHJldiA8IG1pbkludGVydmFsTXMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWQuc2V0KGtleSwgbm93TXMpO1xuXG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IG11dGVkID8gMCA6IDAuMjQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ21FbC5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5odW1HYWluICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLmh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUobXV0ZWQgPyAwIDogMC4wMjIsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjA4KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBOdWNsZWFyRXF1YXRpb24sIE51Y2xpZGVUZXJtIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFUVVBVElPTl9CQU5LOiBOdWNsZWFyRXF1YXRpb25bXSA9IFtcbiAgLy8gLS0tIEFMUEhBIERFQ0FZIC0tLVxuICB7XG4gICAgaWQ6ICdhbHBoYV91MjM4JyxcbiAgICBjYXRlZ29yeTogJ0FMUEhBIERFQ0FZJyxcbiAgICByZWFjdGFudHM6IFt7IG1hc3M6IDIzOCwgYXRvbWljOiA5Miwgc3ltYm9sOiAnVScgfV0sXG4gICAgcHJvZHVjdHM6IFtcbiAgICAgIHsgbWFzczogMjM0LCBhdG9taWM6IDkwLCBzeW1ib2w6ICdUaCcgfSxcbiAgICAgIHsgbWFzczogNCwgYXRvbWljOiAyLCBzeW1ib2w6ICdIZScsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDQsIGF0b21pYzogMiwgc3ltYm9sOiAnSGUnIH0sXG4gICAgZGlzdHJhY3RvcnM6IFtcbiAgICAgIHsgbWFzczogMCwgYXRvbWljOiAtMSwgc3ltYm9sOiAnZScgfSxcbiAgICAgIHsgbWFzczogMSwgYXRvbWljOiAwLCBzeW1ib2w6ICduJyB9LFxuICAgIF0sXG4gICAgaGludDogJ01hc3MgZHJvcHMgYnkgNCwgYXRvbWljIG51bWJlciBkcm9wcyBieSAyIChcdTAzQjEgcGFydGljbGUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FscGhhX3JhMjI2JyxcbiAgICBjYXRlZ29yeTogJ0FMUEhBIERFQ0FZJyxcbiAgICByZWFjdGFudHM6IFt7IG1hc3M6IDIyNiwgYXRvbWljOiA4OCwgc3ltYm9sOiAnUmEnIH1dLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDIyMiwgYXRvbWljOiA4Niwgc3ltYm9sOiAnUm4nLCBpc01pc3Npbmc6IHRydWUgfSxcbiAgICAgIHsgbWFzczogNCwgYXRvbWljOiAyLCBzeW1ib2w6ICdIZScgfSxcbiAgICBdLFxuICAgIGFuc3dlcjogeyBtYXNzOiAyMjIsIGF0b21pYzogODYsIHN5bWJvbDogJ1JuJyB9LFxuICAgIGRpc3RyYWN0b3JzOiBbXG4gICAgICB7IG1hc3M6IDIyMiwgYXRvbWljOiA4Nywgc3ltYm9sOiAnRnInIH0sXG4gICAgICB7IG1hc3M6IDIyNCwgYXRvbWljOiA4Niwgc3ltYm9sOiAnUm4nIH0sXG4gICAgXSxcbiAgICBoaW50OiAnMjI2IFx1MjIxMiA0ID0gMjIyIG1hc3M7IDg4IFx1MjIxMiAyID0gODYgKFJhZG9uKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbHBoYV9wbzIxMCcsXG4gICAgY2F0ZWdvcnk6ICdBTFBIQSBERUNBWScsXG4gICAgcmVhY3RhbnRzOiBbeyBtYXNzOiAyMTAsIGF0b21pYzogODQsIHN5bWJvbDogJ1BvJyB9XSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgeyBtYXNzOiAyMDYsIGF0b21pYzogODIsIHN5bWJvbDogJ1BiJywgaXNNaXNzaW5nOiB0cnVlIH0sXG4gICAgICB7IG1hc3M6IDQsIGF0b21pYzogMiwgc3ltYm9sOiAnSGUnIH0sXG4gICAgXSxcbiAgICBhbnN3ZXI6IHsgbWFzczogMjA2LCBhdG9taWM6IDgyLCBzeW1ib2w6ICdQYicgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiAyMDYsIGF0b21pYzogODMsIHN5bWJvbDogJ0JpJyB9LFxuICAgICAgeyBtYXNzOiAyMDgsIGF0b21pYzogODIsIHN5bWJvbDogJ1BiJyB9LFxuICAgIF0sXG4gICAgaGludDogJzIxMCBcdTIyMTIgNCA9IDIwNiBtYXNzOyA4NCBcdTIyMTIgMiA9IDgyIChMZWFkKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbHBoYV9wdTIzOScsXG4gICAgY2F0ZWdvcnk6ICdBTFBIQSBERUNBWScsXG4gICAgcmVhY3RhbnRzOiBbeyBtYXNzOiAyMzksIGF0b21pYzogOTQsIHN5bWJvbDogJ1B1JyB9XSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgeyBtYXNzOiAyMzUsIGF0b21pYzogOTIsIHN5bWJvbDogJ1UnLCBpc01pc3Npbmc6IHRydWUgfSxcbiAgICAgIHsgbWFzczogNCwgYXRvbWljOiAyLCBzeW1ib2w6ICdIZScgfSxcbiAgICBdLFxuICAgIGFuc3dlcjogeyBtYXNzOiAyMzUsIGF0b21pYzogOTIsIHN5bWJvbDogJ1UnIH0sXG4gICAgZGlzdHJhY3RvcnM6IFtcbiAgICAgIHsgbWFzczogMjM1LCBhdG9taWM6IDkzLCBzeW1ib2w6ICdOcCcgfSxcbiAgICAgIHsgbWFzczogMjM3LCBhdG9taWM6IDkyLCBzeW1ib2w6ICdVJyB9LFxuICAgIF0sXG4gICAgaGludDogJzIzOSBcdTIyMTIgNCA9IDIzNSBtYXNzOyA5NCBcdTIyMTIgMiA9IDkyIChVcmFuaXVtKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbHBoYV9ybjIyMicsXG4gICAgY2F0ZWdvcnk6ICdBTFBIQSBERUNBWScsXG4gICAgcmVhY3RhbnRzOiBbeyBtYXNzOiAyMjIsIGF0b21pYzogODYsIHN5bWJvbDogJ1JuJyB9XSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgeyBtYXNzOiAyMTgsIGF0b21pYzogODQsIHN5bWJvbDogJ1BvJyB9LFxuICAgICAgeyBtYXNzOiA0LCBhdG9taWM6IDIsIHN5bWJvbDogJ0hlJywgaXNNaXNzaW5nOiB0cnVlIH0sXG4gICAgXSxcbiAgICBhbnN3ZXI6IHsgbWFzczogNCwgYXRvbWljOiAyLCBzeW1ib2w6ICdIZScgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiA0LCBhdG9taWM6IDEsIHN5bWJvbDogJ0gnIH0sXG4gICAgICB7IG1hc3M6IDIsIGF0b21pYzogMiwgc3ltYm9sOiAnSGUnIH0sXG4gICAgXSxcbiAgICBoaW50OiAnTWlzc2luZyBcdTAzOTRBID0gNCBhbmQgXHUwMzk0WiA9IDI6IGFuIGFscGhhIG51Y2xldXMuJyxcbiAgfSxcblxuICAvLyAtLS0gQkVUQSBERUNBWSAtLS1cbiAge1xuICAgIGlkOiAnYmV0YV9jMTQnLFxuICAgIGNhdGVnb3J5OiAnQkVUQSBERUNBWScsXG4gICAgcmVhY3RhbnRzOiBbeyBtYXNzOiAxNCwgYXRvbWljOiA2LCBzeW1ib2w6ICdDJyB9XSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgeyBtYXNzOiAxNCwgYXRvbWljOiA3LCBzeW1ib2w6ICdOJyB9LFxuICAgICAgeyBtYXNzOiAwLCBhdG9taWM6IC0xLCBzeW1ib2w6ICdlJywgaXNNaXNzaW5nOiB0cnVlIH0sXG4gICAgXSxcbiAgICBhbnN3ZXI6IHsgbWFzczogMCwgYXRvbWljOiAtMSwgc3ltYm9sOiAnZScgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiAwLCBhdG9taWM6IDEsIHN5bWJvbDogJ2UnIH0sXG4gICAgICB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdNYXNzIHN0YXlzIDE0OyBaIGdvZXMgNiBcdTIxOTIgNywgc28gZW1pdCBhIFx1MDNCMlx1MjA3QiBlbGVjdHJvbiAoWiA9IFx1MjIxMjEpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JldGFfaTEzMScsXG4gICAgY2F0ZWdvcnk6ICdCRVRBIERFQ0FZJyxcbiAgICByZWFjdGFudHM6IFt7IG1hc3M6IDEzMSwgYXRvbWljOiA1Mywgc3ltYm9sOiAnSScgfV0sXG4gICAgcHJvZHVjdHM6IFtcbiAgICAgIHsgbWFzczogMTMxLCBhdG9taWM6IDU0LCBzeW1ib2w6ICdYZScsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgICAgeyBtYXNzOiAwLCBhdG9taWM6IC0xLCBzeW1ib2w6ICdlJyB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDEzMSwgYXRvbWljOiA1NCwgc3ltYm9sOiAnWGUnIH0sXG4gICAgZGlzdHJhY3RvcnM6IFtcbiAgICAgIHsgbWFzczogMTMxLCBhdG9taWM6IDUyLCBzeW1ib2w6ICdUZScgfSxcbiAgICAgIHsgbWFzczogMTMwLCBhdG9taWM6IDU0LCBzeW1ib2w6ICdYZScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICc1MyA9IFogKyAoXHUyMjEyMSkgXHUyMTkyIFogPSA1NCAoWGVub24pLCBtYXNzIHN0YXlzIDEzMS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiZXRhX3NyOTAnLFxuICAgIGNhdGVnb3J5OiAnQkVUQSBERUNBWScsXG4gICAgcmVhY3RhbnRzOiBbeyBtYXNzOiA5MCwgYXRvbWljOiAzOCwgc3ltYm9sOiAnU3InIH1dLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDkwLCBhdG9taWM6IDM5LCBzeW1ib2w6ICdZJywgaXNNaXNzaW5nOiB0cnVlIH0sXG4gICAgICB7IG1hc3M6IDAsIGF0b21pYzogLTEsIHN5bWJvbDogJ2UnIH0sXG4gICAgXSxcbiAgICBhbnN3ZXI6IHsgbWFzczogOTAsIGF0b21pYzogMzksIHN5bWJvbDogJ1knIH0sXG4gICAgZGlzdHJhY3RvcnM6IFtcbiAgICAgIHsgbWFzczogOTAsIGF0b21pYzogMzcsIHN5bWJvbDogJ1JiJyB9LFxuICAgICAgeyBtYXNzOiA4OSwgYXRvbWljOiAzOSwgc3ltYm9sOiAnWScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICczOCA9IFogXHUyMjEyIDEgXHUyMTkyIFogPSAzOSAoWXR0cml1bSksIG1hc3MgdW5jaGFuZ2VkIGF0IDkwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JldGFfdGgyMzQnLFxuICAgIGNhdGVnb3J5OiAnQkVUQSBERUNBWScsXG4gICAgcmVhY3RhbnRzOiBbeyBtYXNzOiAyMzQsIGF0b21pYzogOTAsIHN5bWJvbDogJ1RoJyB9XSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgeyBtYXNzOiAyMzQsIGF0b21pYzogOTEsIHN5bWJvbDogJ1BhJyB9LFxuICAgICAgeyBtYXNzOiAwLCBhdG9taWM6IC0xLCBzeW1ib2w6ICdlJywgaXNNaXNzaW5nOiB0cnVlIH0sXG4gICAgXSxcbiAgICBhbnN3ZXI6IHsgbWFzczogMCwgYXRvbWljOiAtMSwgc3ltYm9sOiAnZScgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiA0LCBhdG9taWM6IDIsIHN5bWJvbDogJ0hlJyB9LFxuICAgICAgeyBtYXNzOiAwLCBhdG9taWM6IDEsIHN5bWJvbDogJ2UnIH0sXG4gICAgXSxcbiAgICBoaW50OiAnOTAgPSA5MSArIChcdTIyMTIxKTsgYmV0YS1taW51cyBkZWNheSBlbWl0cyBcdTIwNzBcdTIwOEJcdTIwODFlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JldGFfY282MCcsXG4gICAgY2F0ZWdvcnk6ICdCRVRBIERFQ0FZJyxcbiAgICByZWFjdGFudHM6IFt7IG1hc3M6IDYwLCBhdG9taWM6IDI3LCBzeW1ib2w6ICdDbycgfV0sXG4gICAgcHJvZHVjdHM6IFtcbiAgICAgIHsgbWFzczogNjAsIGF0b21pYzogMjgsIHN5bWJvbDogJ05pJywgaXNNaXNzaW5nOiB0cnVlIH0sXG4gICAgICB7IG1hc3M6IDAsIGF0b21pYzogLTEsIHN5bWJvbDogJ2UnIH0sXG4gICAgXSxcbiAgICBhbnN3ZXI6IHsgbWFzczogNjAsIGF0b21pYzogMjgsIHN5bWJvbDogJ05pJyB9LFxuICAgIGRpc3RyYWN0b3JzOiBbXG4gICAgICB7IG1hc3M6IDYwLCBhdG9taWM6IDI2LCBzeW1ib2w6ICdGZScgfSxcbiAgICAgIHsgbWFzczogNTksIGF0b21pYzogMjgsIHN5bWJvbDogJ05pJyB9LFxuICAgIF0sXG4gICAgaGludDogJzI3IFx1MjIxMiAoXHUyMjEyMSkgPSAyOCAoTmlja2VsKSwgbWFzcyBzdGF5cyA2MC4nLFxuICB9LFxuXG4gIC8vIC0tLSBORVVUUk9OIEZJU1NJT04gLS0tXG4gIHtcbiAgICBpZDogJ2Zpc3Npb25fdTIzNV9iYV9rcicsXG4gICAgY2F0ZWdvcnk6ICdORVVUUk9OIEZJU1NJT04nLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgeyBtYXNzOiAyMzUsIGF0b21pYzogOTIsIHN5bWJvbDogJ1UnIH0sXG4gICAgICB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicgfSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDE0MSwgYXRvbWljOiA1Niwgc3ltYm9sOiAnQmEnIH0sXG4gICAgICB7IG1hc3M6IDkyLCBhdG9taWM6IDM2LCBzeW1ib2w6ICdLcicgfSxcbiAgICAgIHsgbWFzczogMSwgYXRvbWljOiAwLCBzeW1ib2w6ICduJywgY29lZmY6IDMsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicsIGNvZWZmOiAzIH0sXG4gICAgZGlzdHJhY3RvcnM6IFtcbiAgICAgIHsgbWFzczogMSwgYXRvbWljOiAwLCBzeW1ib2w6ICduJywgY29lZmY6IDIgfSxcbiAgICAgIHsgbWFzczogNCwgYXRvbWljOiAyLCBzeW1ib2w6ICdIZScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdUb3RhbCBBID0gMjM2OyAxNDEgKyA5MiA9IDIzMyBcdTIxOTIgMyBuZXV0cm9ucyBsZWZ0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Zpc3Npb25fdTIzNV94ZV9zcicsXG4gICAgY2F0ZWdvcnk6ICdORVVUUk9OIEZJU1NJT04nLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgeyBtYXNzOiAyMzUsIGF0b21pYzogOTIsIHN5bWJvbDogJ1UnIH0sXG4gICAgICB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicgfSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDE0MCwgYXRvbWljOiA1NCwgc3ltYm9sOiAnWGUnIH0sXG4gICAgICB7IG1hc3M6IDk0LCBhdG9taWM6IDM4LCBzeW1ib2w6ICdTcicgfSxcbiAgICAgIHsgbWFzczogMSwgYXRvbWljOiAwLCBzeW1ib2w6ICduJywgY29lZmY6IDIsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicsIGNvZWZmOiAyIH0sXG4gICAgZGlzdHJhY3RvcnM6IFtcbiAgICAgIHsgbWFzczogMSwgYXRvbWljOiAwLCBzeW1ib2w6ICduJywgY29lZmY6IDMgfSxcbiAgICAgIHsgbWFzczogMSwgYXRvbWljOiAxLCBzeW1ib2w6ICdIJywgY29lZmY6IDIgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdUb3RhbCBBID0gMjM2OyAxNDAgKyA5NCA9IDIzNCBcdTIxOTIgMiBuZXV0cm9ucyByZWxlYXNlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmaXNzaW9uX3UyMzVfbWlzc2luZ19rcicsXG4gICAgY2F0ZWdvcnk6ICdORVVUUk9OIEZJU1NJT04nLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgeyBtYXNzOiAyMzUsIGF0b21pYzogOTIsIHN5bWJvbDogJ1UnIH0sXG4gICAgICB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicgfSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDE0NCwgYXRvbWljOiA1Niwgc3ltYm9sOiAnQmEnIH0sXG4gICAgICB7IG1hc3M6IDg5LCBhdG9taWM6IDM2LCBzeW1ib2w6ICdLcicsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgICAgeyBtYXNzOiAxLCBhdG9taWM6IDAsIHN5bWJvbDogJ24nLCBjb2VmZjogMyB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDg5LCBhdG9taWM6IDM2LCBzeW1ib2w6ICdLcicgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiA5MiwgYXRvbWljOiAzNiwgc3ltYm9sOiAnS3InIH0sXG4gICAgICB7IG1hc3M6IDg5LCBhdG9taWM6IDM4LCBzeW1ib2w6ICdTcicgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdBOiAyMzYgXHUyMjEyIDE0NCBcdTIyMTIgMyA9IDg5OyBaOiA5MiBcdTIyMTIgNTYgPSAzNiAoS3J5cHRvbikuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmlzc2lvbl9wdTIzOV94ZV96cicsXG4gICAgY2F0ZWdvcnk6ICdORVVUUk9OIEZJU1NJT04nLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgeyBtYXNzOiAyMzksIGF0b21pYzogOTQsIHN5bWJvbDogJ1B1JyB9LFxuICAgICAgeyBtYXNzOiAxLCBhdG9taWM6IDAsIHN5bWJvbDogJ24nIH0sXG4gICAgXSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgeyBtYXNzOiAxMzcsIGF0b21pYzogNTQsIHN5bWJvbDogJ1hlJyB9LFxuICAgICAgeyBtYXNzOiAxMDAsIGF0b21pYzogNDAsIHN5bWJvbDogJ1pyJyB9LFxuICAgICAgeyBtYXNzOiAxLCBhdG9taWM6IDAsIHN5bWJvbDogJ24nLCBjb2VmZjogMywgaXNNaXNzaW5nOiB0cnVlIH0sXG4gICAgXSxcbiAgICBhbnN3ZXI6IHsgbWFzczogMSwgYXRvbWljOiAwLCBzeW1ib2w6ICduJywgY29lZmY6IDMgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiAxLCBhdG9taWM6IDAsIHN5bWJvbDogJ24nLCBjb2VmZjogMSB9LFxuICAgICAgeyBtYXNzOiAwLCBhdG9taWM6IC0xLCBzeW1ib2w6ICdlJywgY29lZmY6IDMgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdUb3RhbCBBID0gMjQwOyAxMzcgKyAxMDAgPSAyMzcgXHUyMTkyIDMgbmV1dHJvbnMgcmVsZWFzZWQuJyxcbiAgfSxcblxuICAvLyAtLS0gRlVTSU9OICYgQ0FQVFVSRSAtLS1cbiAge1xuICAgIGlkOiAnZnVzaW9uX2R0JyxcbiAgICBjYXRlZ29yeTogJ0ZVU0lPTiAmIENBUFRVUkUnLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgeyBtYXNzOiAyLCBhdG9taWM6IDEsIHN5bWJvbDogJ0gnIH0sXG4gICAgICB7IG1hc3M6IDMsIGF0b21pYzogMSwgc3ltYm9sOiAnSCcgfSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDQsIGF0b21pYzogMiwgc3ltYm9sOiAnSGUnIH0sXG4gICAgICB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiAxLCBhdG9taWM6IDEsIHN5bWJvbDogJ0gnIH0sXG4gICAgICB7IG1hc3M6IDAsIGF0b21pYzogLTEsIHN5bWJvbDogJ2UnIH0sXG4gICAgXSxcbiAgICBoaW50OiAnQTogMiArIDMgXHUyMjEyIDQgPSAxOyBaOiAxICsgMSBcdTIyMTIgMiA9IDAgKDEgbmV1dHJvbikuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnVzaW9uX2RkJyxcbiAgICBjYXRlZ29yeTogJ0ZVU0lPTiAmIENBUFRVUkUnLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgeyBtYXNzOiAyLCBhdG9taWM6IDEsIHN5bWJvbDogJ0gnIH0sXG4gICAgICB7IG1hc3M6IDIsIGF0b21pYzogMSwgc3ltYm9sOiAnSCcgfSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDMsIGF0b21pYzogMiwgc3ltYm9sOiAnSGUnLCBpc01pc3Npbmc6IHRydWUgfSxcbiAgICAgIHsgbWFzczogMSwgYXRvbWljOiAwLCBzeW1ib2w6ICduJyB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDMsIGF0b21pYzogMiwgc3ltYm9sOiAnSGUnIH0sXG4gICAgZGlzdHJhY3RvcnM6IFtcbiAgICAgIHsgbWFzczogNCwgYXRvbWljOiAyLCBzeW1ib2w6ICdIZScgfSxcbiAgICAgIHsgbWFzczogMywgYXRvbWljOiAxLCBzeW1ib2w6ICdIJyB9LFxuICAgIF0sXG4gICAgaGludDogJ0E6IDQgXHUyMjEyIDEgPSAzOyBaOiAxICsgMSA9IDIgKEhlbGl1bS0zKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXB0dXJlX24xNCcsXG4gICAgY2F0ZWdvcnk6ICdGVVNJT04gJiBDQVBUVVJFJyxcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIHsgbWFzczogMTQsIGF0b21pYzogNywgc3ltYm9sOiAnTicgfSxcbiAgICAgIHsgbWFzczogNCwgYXRvbWljOiAyLCBzeW1ib2w6ICdIZScgfSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDE3LCBhdG9taWM6IDgsIHN5bWJvbDogJ08nIH0sXG4gICAgICB7IG1hc3M6IDEsIGF0b21pYzogMSwgc3ltYm9sOiAnSCcsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDEsIGF0b21pYzogMSwgc3ltYm9sOiAnSCcgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiAxLCBhdG9taWM6IDAsIHN5bWJvbDogJ24nIH0sXG4gICAgICB7IG1hc3M6IDAsIGF0b21pYzogMSwgc3ltYm9sOiAnZScgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdBOiAxOCBcdTIyMTIgMTcgPSAxOyBaOiA5IFx1MjIxMiA4ID0gMSAocHJvdG9uIC8gXHUwMEI5XHUyMDgxSCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FwdHVyZV91MjM4JyxcbiAgICBjYXRlZ29yeTogJ0ZVU0lPTiAmIENBUFRVUkUnLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgeyBtYXNzOiAyMzgsIGF0b21pYzogOTIsIHN5bWJvbDogJ1UnIH0sXG4gICAgICB7IG1hc3M6IDEsIGF0b21pYzogMCwgc3ltYm9sOiAnbicgfSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICB7IG1hc3M6IDIzOSwgYXRvbWljOiA5Miwgc3ltYm9sOiAnVScsIGlzTWlzc2luZzogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5zd2VyOiB7IG1hc3M6IDIzOSwgYXRvbWljOiA5Miwgc3ltYm9sOiAnVScgfSxcbiAgICBkaXN0cmFjdG9yczogW1xuICAgICAgeyBtYXNzOiAyMzksIGF0b21pYzogOTMsIHN5bWJvbDogJ05wJyB9LFxuICAgICAgeyBtYXNzOiAyMzcsIGF0b21pYzogOTIsIHN5bWJvbDogJ1UnIH0sXG4gICAgXSxcbiAgICBoaW50OiAnTmV1dHJvbiBjYXB0dXJlIGFkZHMgKzEgdG8gbWFzcyBBLCArMCB0byBjaGFyZ2UgWi4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBTaHVmZmxlZENob2ljZSB7XG4gIHRlcm06IE51Y2xpZGVUZXJtO1xuICBpc0NvcnJlY3Q6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZENob2ljZXMoZXE6IE51Y2xlYXJFcXVhdGlvbiwgcm5nOiAoKSA9PiBudW1iZXIgPSBNYXRoLnJhbmRvbSk6IFNodWZmbGVkQ2hvaWNlW10ge1xuICBjb25zdCBjaG9pY2VzOiBTaHVmZmxlZENob2ljZVtdID0gW1xuICAgIHsgdGVybTogZXEuYW5zd2VyLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICB7IHRlcm06IGVxLmRpc3RyYWN0b3JzWzBdLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgeyB0ZXJtOiBlcS5kaXN0cmFjdG9yc1sxXSwgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICBdO1xuICBmb3IgKGxldCBpID0gY2hvaWNlcy5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3Iocm5nKCkgKiAoaSArIDEpKTtcbiAgICBbY2hvaWNlc1tpXSwgY2hvaWNlc1tqXV0gPSBbY2hvaWNlc1tqXSwgY2hvaWNlc1tpXV07XG4gIH1cbiAgcmV0dXJuIGNob2ljZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwaWNrTmV4dEVxdWF0aW9uKHNoaWZ0OiBudW1iZXIsIGxhc3RJZDogc3RyaW5nIHwgbnVsbCk6IE51Y2xlYXJFcXVhdGlvbiB7XG4gIC8vIFNoaWZ0IDEgZmF2b3JzIGFscGhhL2JldGEgKyBpbnRybyBmaXNzaW9uOyBTaGlmdCAyKyB1bmxvY2tzIGZ1bGwgcG9vbFxuICBjb25zdCBwb29sID1cbiAgICBzaGlmdCA9PT0gMVxuICAgICAgPyBFUVVBVElPTl9CQU5LLmZpbHRlcihcbiAgICAgICAgICAoZSkgPT5cbiAgICAgICAgICAgIGUuY2F0ZWdvcnkgPT09ICdBTFBIQSBERUNBWScgfHxcbiAgICAgICAgICAgIGUuY2F0ZWdvcnkgPT09ICdCRVRBIERFQ0FZJyB8fFxuICAgICAgICAgICAgZS5pZCA9PT0gJ2Zpc3Npb25fdTIzNV9iYV9rcicgfHxcbiAgICAgICAgICAgIGUuaWQgPT09ICdmdXNpb25fZHQnLFxuICAgICAgICApXG4gICAgICA6IEVRVUFUSU9OX0JBTks7XG4gIGNvbnN0IGZpbHRlcmVkID0gcG9vbC5maWx0ZXIoKGUpID0+IGUuaWQgIT09IGxhc3RJZCk7XG4gIGNvbnN0IHNyYyA9IGZpbHRlcmVkLmxlbmd0aCA+IDAgPyBmaWx0ZXJlZCA6IHBvb2w7XG4gIHJldHVybiBzcmNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogc3JjLmxlbmd0aCldO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q29uc2VydmF0aW9uU3VtbWFyeShlcTogTnVjbGVhckVxdWF0aW9uKTogc3RyaW5nIHtcbiAgY29uc3QgdG90YWxBID0gZXEucmVhY3RhbnRzLnJlZHVjZSgoYWNjLCByKSA9PiBhY2MgKyByLm1hc3MgKiAoci5jb2VmZiA/PyAxKSwgMCk7XG4gIGNvbnN0IHRvdGFsWiA9IGVxLnJlYWN0YW50cy5yZWR1Y2UoKGFjYywgcikgPT4gYWNjICsgci5hdG9taWMgKiAoci5jb2VmZiA/PyAxKSwgMCk7XG4gIHJldHVybiBgXHUwM0EzQSA9ICR7dG90YWxBfSAgIFx1MDNBM1ogPSAke3RvdGFsWn1gO1xufVxuIiwgImltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnY29yZV9iYWxhbmNlX3Byb3RvY29sX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBoaWdoZXN0U2hpZnQ6IDEsXG4gIHRvdGFsRXF1YXRpb25zOiAwLFxuICB0b3RhbExlYWtzU2VhbGVkOiAwLFxufTtcblxuZnVuY3Rpb24gd2l0aFRpbWVvdXQ8VD4ocHJvbWlzZTogUHJvbWlzZTxUPiwgbXM6IG51bWJlciwgZmFsbGJhY2s6IFQpOiBQcm9taXNlPFQ+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICByZXNvbHZlKGZhbGxiYWNrKTtcbiAgICAgIH1cbiAgICB9LCBtcyk7XG4gICAgcHJvbWlzZVxuICAgICAgLnRoZW4oKHZhbCkgPT4ge1xuICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIHJlc29sdmUodmFsKTtcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgcmVzb2x2ZShmYWxsYmFjayk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICB9KTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgbGV0IHJhdzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXQpIHtcbiAgICAgIHJhdyA9IGF3YWl0IHdpdGhUaW1lb3V0KHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZKSwgNjAwLCBudWxsKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXcgPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpID8/IG51bGw7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghcmF3KSByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gICAgcmV0dXJuIHtcbiAgICAgIGJlc3RTY29yZTogdHlwZW9mIHBhcnNlZC5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RTY29yZSA6IDAsXG4gICAgICBoaWdoZXN0U2hpZnQ6IHR5cGVvZiBwYXJzZWQuaGlnaGVzdFNoaWZ0ID09PSAnbnVtYmVyJyA/IHBhcnNlZC5oaWdoZXN0U2hpZnQgOiAxLFxuICAgICAgdG90YWxFcXVhdGlvbnM6IHR5cGVvZiBwYXJzZWQudG90YWxFcXVhdGlvbnMgPT09ICdudW1iZXInID8gcGFyc2VkLnRvdGFsRXF1YXRpb25zIDogMCxcbiAgICAgIHRvdGFsTGVha3NTZWFsZWQ6IHR5cGVvZiBwYXJzZWQudG90YWxMZWFrc1NlYWxlZCA9PT0gJ251bWJlcicgPyBwYXJzZWQudG90YWxMZWFrc1NlYWxlZCA6IDAsXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoZGF0YSk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IHdpdGhUaW1lb3V0KHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKSwgNjAwLCB1bmRlZmluZWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0cnkge1xuICAgICAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2UgYWNjZXNzOyBtZW1vcnlGYWxsYmFjayBhbHJlYWR5IHVwZGF0ZWQuXG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWwgcGVyc2lzdGVuY2UgZXJyb3IuXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyaWdnZXJIYXB0aWMobXMgPSAxNSk6IHZvaWQge1xuICB0cnkge1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgb24gdW5zdXBwb3J0ZWQgYnJvd3NlcnMuXG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjtBQUVaLE1BQU0sWUFBTixjQUF3QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUMxQyxjQUFjO0FBQ1osWUFBTSxXQUFXO0FBQUEsSUFDbkI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLFdBQVcsd0NBQXdDO0FBQ25FLFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sYUFBYSw4QkFBOEI7QUFDM0QsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUNqRSxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBQUEsSUFDckU7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyx1QkFBdUI7QUFDNUIsV0FBSyxNQUFNLE1BQU0sY0FBYztBQUFBLElBQ2pDO0FBQUEsSUFFUSx5QkFBK0I7QUFFckMsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLFlBQVksR0FBRztBQUN2QyxjQUFNLE1BQU0sS0FBSyxTQUFTLGFBQWEsY0FBYyxJQUFJLEVBQUU7QUFDM0QsWUFBSSxLQUFLO0FBQ1AsZ0JBQU0sTUFBTSxJQUFJLFdBQVc7QUFDM0IsZ0JBQU0sT0FBTyxJQUFJLHFCQUFxQixJQUFJLElBQUksR0FBRyxJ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LEdBQUcsUUFBUSxJQUFJO0FBQUEsUUFDbEMsRUFBRSxNQUFNLEdBQUcsUUFBUSxHQUFHLFFBQVEsSUFBSTtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUixFQUFFLE1BQU0sR0FBRyxRQUFRLEdBQUcsUUFBUSxLQUFLO0FBQUEsUUFDbkMsRUFBRSxNQUFNLEdBQUcsUUFBUSxHQUFHLFFBQVEsS0FBSyxXQUFXLEtBQUs7QUFBQSxNQUNyRDtBQUFBLE1BQ0EsUUFBUSxFQUFFLE1BQU0sR0FBRyxRQUFRLEdBQUcsUUFBUSxJQUFJO0FBQUEsTUFDMUMsYUFBYTtBQUFBLFFBQ1gsRUFBRSxNQUFNLEdBQUcsUUFBUSxHQUFHLFFBQVEsSUFBSTtBQUFBLFFBQ2xDLEVBQUUsTUFBTSxHQUFHLFFBQVEsSUFBSSxRQUFRLElBQUk7QUFBQSxNQUNyQztBQUFBLE1BQ0EsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsUUFDVCxFQUFFLE1BQU0sR0FBRyxRQUFRLEdBQUcsUUFBUSxJQUFJO0FBQUEsUUFDbEMsRUFBRSxNQUFNLEdBQUcsUUFBUSxHQUFHLFFBQVEsSUFBSTtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUixFQUFFLE1BQU0sR0FBRyxRQUFRLEdBQUcsUUFBUSxNQUFNLFdBQVcsS0FBSztBQUFBLFFBQ3BELEVBQUUsTUFBTSxHQUFHLFFBQVEsR0FBRyxRQUFRLElBQUk7QUFBQSxNQUNwQztBQUFBLE1BQ0EsUUFBUSxFQUFFLE1BQU0sR0FBRyxRQUFRLEdBQUcsUUFBUSxLQUFLO0FBQUEsTUFDM0MsYUFBYTtBQUFBLFFBQ1gsRUFBRSxNQUFNLEdBQUcsUUFBUSxHQUFHLFFBQVEsS0FBSztBQUFBLFFBQ25DLEVBQUUsTUFBTSxHQUFHLFFBQVEsR0FBRyxRQUFRLElBQUk7QUFBQSxNQUNwQztBQUFBLE1BQ0EsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEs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LE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1I7QUFBQSxNQUNBO0FBQUEsTUFDQSxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWTtBQUFBLElBQ2pDO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsYUFBRyxlQUFlO0FBQUEsUUFDcEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
