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

  // ../tmp/pf-build-phaser-shim-0pPLQB/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-0pPLQB/phaser-global-shim.cjs"(exports, module) {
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
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#140c07");
      const loadingText = this.add.text(width / 2, height / 2, "Preparing Laboratory Bench...", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        color: "#f2d388"
      }).setOrigin(0.5);
      this.load.image("lab_tabletop", "assets/backgrounds/lab_tabletop.png");
      this.load.image("proctor_portrait", "assets/sprites/proctor_portrait.png");
      this.load.image("beaker_solution", "assets/sprites/beaker_solution.png");
      this.load.image("metal_strip", "assets/sprites/metal_strip.png");
      this.load.image("bunsen_burner", "assets/sprites/bunsen_burner.png");
      this.load.image("acid_spill", "assets/sprites/acid_spill.png");
      this.load.image("corrosion_guard", "assets/sprites/corrosion_guard.png");
      this.load.image("metal_ingot", "assets/sprites/metal_ingot.png");
      this.load.spritesheet("bunsen_burner_anim", "assets/sprites/bunsen_burner_anim_2x2.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("beaker_precip_anim", "assets/sprites/beaker_precip_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.on("complete", () => {
        loadingText.destroy();
      });
    }
    create() {
      if (!this.textures.exists("fx_spark")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 5);
        g.fillStyle(16777215, 0.85);
        g.fillTriangle(16, 0, 19, 13, 13, 13);
        g.fillTriangle(16, 32, 19, 19, 13, 19);
        g.fillTriangle(0, 16, 13, 13, 13, 19);
        g.fillTriangle(32, 16, 19, 13, 19, 19);
        g.generateTexture("fx_spark", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("fx_bubble")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.lineStyle(2, 16777215, 0.9);
        g.fillStyle(16777215, 0.25);
        g.fillCircle(12, 12, 9);
        g.strokeCircle(12, 12, 9);
        g.fillStyle(16777215, 0.9);
        g.fillCircle(9, 8, 2.5);
        g.generateTexture("fx_bubble", 24, 24);
        g.destroy();
      }
      if (!this.textures.exists("fx_smoke")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(10265519, 0.55);
        g.fillCircle(16, 16, 14);
        g.generateTexture("fx_smoke", 32, 32);
        g.destroy();
      }
      if (!this.anims.exists("burner_flicker")) {
        this.anims.create({
          key: "burner_flicker",
          frames: this.anims.generateFrameNumbers("bunsen_burner_anim", { start: 0, end: 3 }),
          frameRate: 8,
          repeat: -1
        });
      }
      if (!this.anims.exists("beaker_precipitate")) {
        this.anims.create({
          key: "beaker_precipitate",
          frames: this.anims.generateFrameNumbers("beaker_precip_anim", { start: 0, end: 22 }),
          frameRate: 14,
          repeat: 0
        });
      }
      const launch = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("DuelScene");
        }
      };
      if (document.fonts && document.fonts.ready) {
        void Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 450))
        ]).then(launch);
      } else {
        launch();
      }
    }
  };

  // src/scenes/DuelScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/chemistry.ts
  var ACTIVITY_SERIES = [
    { symbol: "K", name: "Potassium", rank: 13, color: "#f5d76e" },
    { symbol: "Na", name: "Sodium", rank: 12, color: "#f2ca52" },
    { symbol: "Ca", name: "Calcium", rank: 11, color: "#e6c88a" },
    { symbol: "Mg", name: "Magnesium", rank: 10, color: "#d6e4ed" },
    { symbol: "Al", name: "Aluminum", rank: 9, color: "#c4d4e0" },
    { symbol: "Zn", name: "Zinc", rank: 8, color: "#a8bfd1" },
    { symbol: "Fe", name: "Iron", rank: 7, color: "#9ea8b3" },
    { symbol: "Sn", name: "Tin", rank: 6, color: "#c4cdd4" },
    { symbol: "Pb", name: "Lead", rank: 5, color: "#8f9ba8" },
    { symbol: "H", name: "(Hydrogen)", rank: 4, isReference: true, color: "#9ce6ff" },
    { symbol: "Cu", name: "Copper", rank: 3, color: "#e08b53" },
    { symbol: "Ag", name: "Silver", rank: 2, color: "#eef4fa" },
    { symbol: "Au", name: "Gold", rank: 1, color: "#ffd95e" }
  ];
  var METAL_CATALOG = {
    K: {
      symbol: "K",
      name: "Potassium",
      rank: 13,
      charge: 1,
      tint: 16770206,
      foilColor: 16766287,
      tier: "alkali",
      hint: "Top of the series \u2014 displaces every metal"
    },
    Na: {
      symbol: "Na",
      name: "Sodium",
      rank: 12,
      charge: 1,
      tint: 16245160,
      foilColor: 16107586,
      tier: "alkali",
      hint: "Alkali metal \u2014 highly reactive"
    },
    Ca: {
      symbol: "Ca",
      name: "Calcium",
      rank: 11,
      charge: 2,
      tint: 15393484,
      foilColor: 15123315,
      tier: "alkali",
      hint: "Alkaline earth \u2014 displaces Mg and below"
    },
    Mg: {
      symbol: "Mg",
      name: "Magnesium",
      rank: 10,
      charge: 2,
      tint: 14938359,
      foilColor: 14281983,
      tier: "active",
      hint: "Bright active metal \u2014 displaces Al and below"
    },
    Al: {
      symbol: "Al",
      name: "Aluminum",
      rank: 9,
      charge: 3,
      tint: 14082795,
      foilColor: 12769515,
      tier: "active",
      hint: "Light reactive metal \u2014 displaces Zn and below"
    },
    Zn: {
      symbol: "Zn",
      name: "Zinc",
      rank: 8,
      charge: 2,
      tint: 12439774,
      foilColor: 10404057,
      tier: "transition",
      hint: "Mid-series workhorse \u2014 displaces Fe and below"
    },
    Fe: {
      symbol: "Fe",
      name: "Iron",
      rank: 7,
      charge: 2,
      tint: 11582148,
      foilColor: 10135477,
      tier: "transition",
      hint: "Displaces Sn, Pb, H, Cu, Ag, Au"
    },
    Sn: {
      symbol: "Sn",
      name: "Tin",
      rank: 6,
      charge: 2,
      tint: 13818848,
      foilColor: 12109260,
      tier: "transition",
      hint: "Displaces Pb, H, Cu, Ag, Au"
    },
    Pb: {
      symbol: "Pb",
      name: "Lead",
      rank: 5,
      charge: 2,
      tint: 10397877,
      foilColor: 8885670,
      tier: "transition",
      hint: "Just above (H) \u2014 displaces H, Cu, Ag, Au"
    },
    Cu: {
      symbol: "Cu",
      name: "Copper",
      rank: 3,
      charge: 2,
      tint: 15242596,
      foilColor: 14253384,
      tier: "noble",
      hint: "Below (H) \u2014 only displaces Ag and Au"
    },
    Ag: {
      symbol: "Ag",
      name: "Silver",
      rank: 2,
      charge: 1,
      tint: 15923196,
      foilColor: 14477040,
      tier: "noble",
      hint: "Precious metal \u2014 only displaces Au"
    }
  };
  var SOLUTION_POOL = [
    {
      formula: "CuSO\u2084",
      name: "Copper(II) Sulfate",
      targetSymbol: "Cu",
      targetName: "Copper",
      targetRank: 3,
      anionFormula: "SO\u2084",
      anionCharge: 2,
      liquidTint: 3709170,
      ingotTint: 15108174
    },
    {
      formula: "AgNO\u2083",
      name: "Silver Nitrate",
      targetSymbol: "Ag",
      targetName: "Silver",
      targetRank: 2,
      anionFormula: "NO\u2083",
      anionCharge: 1,
      liquidTint: 14477815,
      ingotTint: 15791868
    },
    {
      formula: "AuCl\u2083",
      name: "Gold(III) Chloride",
      targetSymbol: "Au",
      targetName: "Gold",
      targetRank: 1,
      anionFormula: "Cl",
      anionCharge: 1,
      liquidTint: 15778362,
      ingotTint: 16767053
    },
    {
      formula: "HCl",
      name: "Hydrochloric Acid",
      targetSymbol: "H",
      targetName: "Hydrogen",
      targetRank: 4,
      anionFormula: "Cl",
      anionCharge: 1,
      liquidTint: 14085016,
      ingotTint: 10939647,
      isAcid: true
    },
    {
      formula: "Pb(NO\u2083)\u2082",
      name: "Lead(II) Nitrate",
      targetSymbol: "Pb",
      targetName: "Lead",
      targetRank: 5,
      anionFormula: "NO\u2083",
      anionCharge: 1,
      liquidTint: 10859716,
      ingotTint: 10135992
    },
    {
      formula: "SnCl\u2082",
      name: "Tin(II) Chloride",
      targetSymbol: "Sn",
      targetName: "Tin",
      targetRank: 6,
      anionFormula: "Cl",
      anionCharge: 1,
      liquidTint: 12767705,
      ingotTint: 13490398
    },
    {
      formula: "FeCl\u2082",
      name: "Iron(II) Chloride",
      targetSymbol: "Fe",
      targetName: "Iron",
      targetRank: 7,
      anionFormula: "Cl",
      anionCharge: 1,
      liquidTint: 7328149,
      ingotTint: 11187391
    },
    {
      formula: "ZnSO\u2084",
      name: "Zinc Sulfate",
      targetSymbol: "Zn",
      targetName: "Zinc",
      targetRank: 8,
      anionFormula: "SO\u2084",
      anionCharge: 2,
      liquidTint: 11590128,
      ingotTint: 12767710
    },
    {
      formula: "AlCl\u2083",
      name: "Aluminum Chloride",
      targetSymbol: "Al",
      targetName: "Aluminum",
      targetRank: 9,
      anionFormula: "Cl",
      anionCharge: 1,
      liquidTint: 13493237,
      ingotTint: 14213867
    },
    {
      formula: "MgSO\u2084",
      name: "Magnesium Sulfate",
      targetSymbol: "Mg",
      targetName: "Magnesium",
      targetRank: 10,
      anionFormula: "SO\u2084",
      anionCharge: 2,
      liquidTint: 9363672,
      ingotTint: 14806e3
    }
  ];
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
  function createProctorDeck() {
    const easy = SOLUTION_POOL.filter((s) => s.targetRank <= 4);
    const mid = SOLUTION_POOL.filter((s) => s.targetRank >= 5 && s.targetRank <= 7);
    const hard = SOLUTION_POOL.filter((s) => s.targetRank >= 8);
    const opening = [
      ...shuffle(easy).slice(0, 2),
      ...shuffle(mid).slice(0, 2)
    ];
    const rest = shuffle([
      ...easy.filter((e) => !opening.includes(e)),
      ...mid.filter((m) => !opening.includes(m)),
      ...hard
    ]);
    return [...opening, ...rest].map((sol, idx) => ({
      ...sol,
      id: `sol_${idx}_${sol.targetSymbol}`
    }));
  }
  function createPlayerDeck() {
    const counts = [
      ["K", 2],
      ["Na", 2],
      ["Ca", 2],
      ["Mg", 2],
      ["Al", 2],
      ["Zn", 3],
      ["Fe", 3],
      ["Sn", 2],
      ["Pb", 1],
      ["Cu", 2],
      ["Ag", 1]
    ];
    const deck = [];
    let seq = 0;
    for (const [sym, count] of counts) {
      const template = METAL_CATALOG[sym];
      for (let i = 0; i < count; i++) {
        deck.push({
          ...template,
          id: `met_${seq++}_${sym}`
        });
      }
    }
    const shuffled = shuffle(deck);
    const highIdx = shuffled.findIndex((m) => m.rank >= 10);
    if (highIdx > 4) {
      [shuffled[0], shuffled[highIdx]] = [shuffled[highIdx], shuffled[0]];
    }
    const midIdx = shuffled.findIndex((m, idx) => idx > 0 && m.rank >= 7 && m.rank <= 9);
    if (midIdx > 4) {
      [shuffled[1], shuffled[midIdx]] = [shuffled[midIdx], shuffled[1]];
    }
    return shuffled;
  }
  function toSubscript(n) {
    const map = {
      "0": "\u2080",
      "1": "\u2081",
      "2": "\u2082",
      "3": "\u2083",
      "4": "\u2084"
    };
    return String(n).split("").map((ch) => map[ch] ?? ch).join("");
  }
  function formatSaltProduct(metal, anion, anionCharge) {
    const mCharge = metal.charge;
    const polyatomic = anion === "NO\u2083" || anion === "SO\u2084";
    const gcd = mCharge === anionCharge ? mCharge : 1;
    const mSub = anionCharge / gcd;
    const aSub = mCharge / gcd;
    const mPart = `${metal.symbol}${mSub > 1 ? toSubscript(mSub) : ""}`;
    const aPart = aSub > 1 ? polyatomic ? `(${anion})${toSubscript(aSub)}` : `${anion}${toSubscript(aSub)}` : anion;
    return `${mPart}${aPart}`;
  }
  function formatReactionEquation(metal, sol) {
    const productSalt = formatSaltProduct(metal, sol.anionFormula, sol.anionCharge);
    if (sol.isAcid) {
      if (metal.charge === 1) {
        return `2${metal.symbol}(s) + 2HCl(aq) \u2192 2${productSalt}(aq) + H\u2082(g)\u2191`;
      }
      if (metal.charge === 3) {
        return `2${metal.symbol}(s) + 6HCl(aq) \u2192 2${productSalt}(aq) + 3H\u2082(g)\u2191`;
      }
      return `${metal.symbol}(s) + 2HCl(aq) \u2192 ${productSalt}(aq) + H\u2082(g)\u2191`;
    }
    const targetChargeMap = {
      Ag: 1,
      Cu: 2,
      Pb: 2,
      Sn: 2,
      Fe: 2,
      Zn: 2,
      Mg: 2,
      Al: 3,
      Au: 3
    };
    const mCh = metal.charge;
    const tCh = targetChargeMap[sol.targetSymbol] ?? 2;
    const aCh = sol.anionCharge;
    const reactAnions = tCh / (tCh === aCh ? tCh : 1);
    const prodAnions = mCh / (mCh === aCh ? mCh : 1);
    const prodMetals = aCh / (mCh === aCh ? mCh : 1);
    const reactTargets = aCh / (tCh === aCh ? tCh : 1);
    const lcm = (a, b) => {
      let x = a;
      let y = b;
      while (y !== 0) {
        const t = y;
        y = x % y;
        x = t;
      }
      return a * b / x;
    };
    const totalAnions = lcm(reactAnions, prodAnions);
    const solCoeff = totalAnions / reactAnions;
    const prodCoeff = totalAnions / prodAnions;
    const metalCoeff = prodCoeff * prodMetals;
    const targetCoeff = solCoeff * reactTargets;
    const c = (n) => n > 1 ? String(n) : "";
    return `${c(metalCoeff)}${metal.symbol}(s) + ${c(solCoeff)}${sol.formula}(aq) \u2192 ${c(prodCoeff)}${productSalt}(aq) + ${c(targetCoeff)}${sol.targetSymbol}(s)\u2193`;
  }
  function evaluateDisplacement(metal, solution, streak, burnerBoosted) {
    const valid = metal.rank > solution.targetRank;
    if (!valid) {
      const relation = metal.rank === solution.targetRank ? "equals" : "is less reactive than";
      return {
        valid: false,
        metal,
        solution,
        equation: `${metal.symbol}(s) + ${solution.formula}(aq) \u2192 No Reaction`,
        scoreGained: 0,
        precisionBonus: false,
        burnerBoosted: false,
        reason: `${metal.name} (${metal.symbol}) ${relation} ${solution.targetName} (${solution.targetSymbol})!`
      };
    }
    const rankDiff = metal.rank - solution.targetRank;
    const precisionBonus = rankDiff <= 2;
    const base = 150 + (precisionBonus ? 75 : 0) + Math.min(streak, 6) * 35;
    const scoreGained = burnerBoosted ? base * 2 : base;
    const equation = formatReactionEquation(metal, solution);
    return {
      valid: true,
      metal,
      solution,
      equation,
      scoreGained,
      precisionBonus,
      burnerBoosted,
      reason: solution.isAcid ? `${metal.name} displaces H\u207A \u2014 effervescent H\u2082 gas released!` : `${metal.name} displaces ${solution.targetName} \u2014 pure ${solution.targetSymbol} ingot precipitated!`
    };
  }

  // src/audio.ts
  var SoundEngine = class {
    ctx = null;
    bgm = null;
    muted = false;
    unlocked = false;
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume().catch(() => {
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
            void this.ctx.resume().catch(() => {
            });
          }
        }
      } catch {
        this.ctx = null;
      }
      try {
        this.bgm = new Audio("assets/audio/theme.mp3");
        this.bgm.loop = true;
        this.bgm.volume = this.muted ? 0 : 0.28;
        void this.bgm.play().catch(() => {
        });
      } catch {
        this.bgm = null;
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        this.bgm.volume = this.muted ? 0 : 0.28;
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    getContext() {
      if (this.muted || !this.ctx) return null;
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {
        });
      }
      return this.ctx;
    }
    playCardSelect() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    playCardDraw() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.09);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.085);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
    }
    playPrecipitation(boosted) {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const fizzLen = Math.floor(ctx.sampleRate * 0.45);
      const buf = ctx.createBuffer(1, fizzLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < fizzLen; i++) {
        const env = Math.sin(i / fizzLen * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.6;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(2400, now);
      const fizzGain = ctx.createGain();
      fizzGain.gain.setValueAtTime(0.11, now);
      fizzGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.45);
      src.connect(hp).connect(fizzGain).connect(ctx.destination);
      src.start(now);
      const notes = boosted ? [587.33, 739.99, 880, 1174.66, 1479.98] : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = now + 0.05 + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.36);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    playInvalidFizzle() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.28);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.3);
      osc.connect(lp).connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    }
    playAcidSizzle() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.35);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(3200, now);
      bp.frequency.exponentialRampToValueAtTime(900, now + 0.32);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.34);
      src.connect(bp).connect(gain).connect(ctx.destination);
      src.start(now);
    }
    playBurnerIgnite() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin(i / len * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(750, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      src.connect(lp).connect(gain).connect(ctx.destination);
      src.start(now);
    }
    playGuardShield() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [440, 659.25, 880].forEach((freq, i) => {
        const t = now + i * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    playFanfare(victory) {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = victory ? [523.25, 659.25, 783.99, 1046.5, 1318.51] : [392, 349.23, 311.13, 261.63];
      notes.forEach((freq, i) => {
        const t = now + i * (victory ? 0.1 : 0.16);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = victory ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
  };
  var soundEngine = new SoundEngine();

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var STORAGE_KEY_BEST = "reactivity_showdown_best_v1";
  async function loadBestScore() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.getItem) {
        const raw = await Promise.race([
          Promise.resolve(pfStorage.getItem(STORAGE_KEY_BEST)),
          new Promise((resolve) => setTimeout(() => resolve(null), 400))
        ]);
        const parsed = raw ? parseInt(raw, 10) : 0;
        return Number.isFinite(parsed) ? parsed : 0;
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_BEST);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      const raw = memoryFallback.get(STORAGE_KEY_BEST);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    }
  }
  function saveBestScore(score) {
    const val = String(Math.max(0, Math.floor(score)));
    memoryFallback.set(STORAGE_KEY_BEST, val);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.setItem) {
        void Promise.resolve(pfStorage.setItem(STORAGE_KEY_BEST, val)).catch(() => {
        });
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_BEST, val);
    } catch {
    }
  }

  // src/scenes/DuelScene.ts
  var MAX_TURNS = 16;
  var BOARD_SLOT_COUNT = 4;
  var HAND_LIMIT = 5;
  var TOTAL_SOLUTIONS = 10;
  var DuelScene = class extends import_phaser2.default.Scene {
    // Game state
    screen = "title";
    score = 0;
    bestScore = 0;
    turnsLeft = MAX_TURNS;
    turnNumber = 1;
    ingotsClaimed = 0;
    streak = 0;
    validPlays = 0;
    invalidPlays = 0;
    victory = false;
    proctorDeck = [];
    playerDeck = [];
    playerHand = [];
    boardSlots = [];
    selectedHandIndex = -1;
    burnerTargetingMode = false;
    acidGuardActive = false;
    guardCharges = 3;
    burnerCharges = 3;
    busy = false;
    scrollVisible = false;
    proctorTurnCounter = 0;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    uiScale = 1;
    // Scene display layers
    bgImage;
    ambientDust;
    hudContainer;
    boardContainer;
    handContainer;
    fxContainer;
    scrollContainer;
    titleContainer;
    gameOverContainer;
    // HUD references
    proctorPortrait;
    proctorSpeechText;
    equationBannerBg;
    equationBannerText;
    solutionsText;
    turnsText;
    scoreText;
    ingotsText;
    deckCountText;
    muteBtnText;
    guardCountText;
    guardStatusText;
    burnerCountText;
    burnerBtnBg;
    guardBtnBg;
    handPromptText;
    // Dynamic visual pools
    slotVisuals = [];
    handVisuals = [];
    resizeHandler;
    keyHandler;
    shimmerTime = 0;
    constructor() {
      super("DuelScene");
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.turnsLeft = MAX_TURNS;
      this.turnNumber = 1;
      this.ingotsClaimed = 0;
      this.streak = 0;
      this.validPlays = 0;
      this.invalidPlays = 0;
      this.victory = false;
      this.selectedHandIndex = -1;
      this.burnerTargetingMode = false;
      this.acidGuardActive = false;
      this.guardCharges = 3;
      this.burnerCharges = 3;
      this.busy = false;
      this.scrollVisible = false;
      this.proctorTurnCounter = 0;
      this.slotVisuals = [];
      this.handVisuals = [];
      this.shimmerTime = 0;
    }
    create() {
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.cameras.main.setBackgroundColor("#140c07");
      void loadBestScore().then((best) => {
        this.bestScore = Math.max(this.bestScore, best);
      });
      this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, "lab_tabletop").setOrigin(0.5);
      this.ambientDust = this.add.particles(0, 0, "fx_spark", {
        x: { min: 40, max: Math.max(80, this.viewW - 40) },
        y: { min: 40, max: Math.max(80, this.viewH - 40) },
        lifespan: 4500,
        speedY: { min: -12, max: -4 },
        speedX: { min: -6, max: 6 },
        scale: { start: 0.14, end: 0.02 },
        alpha: { start: 0.25, end: 0 },
        tint: [16767083, 16114344, 14281983],
        frequency: 260,
        quantity: 1
      });
      this.ambientDust.setDepth(1);
      this.boardContainer = this.add.container(0, 0).setDepth(10);
      this.handContainer = this.add.container(0, 0).setDepth(20);
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.fxContainer = this.add.container(0, 0).setDepth(40);
      this.scrollContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.titleContainer = this.add.container(0, 0).setDepth(60);
      this.gameOverContainer = this.add.container(0, 0).setDepth(70).setVisible(false);
      this.setupNewDuelState();
      this.buildHUD();
      this.buildBoardSlots();
      this.buildScrollOverlay();
      this.buildTitleOverlay();
      this.buildGameOverOverlay();
      this.rebuildHandVisuals();
      this.layoutAll();
      this.refreshUI();
      this.input.on("pointerdown", () => {
        soundEngine.unlock();
      });
      this.resizeHandler = (gameSize) => {
        this.viewW = gameSize.width;
        this.viewH = gameSize.height;
        this.layoutAll();
      };
      this.scale.on("resize", this.resizeHandler);
      this.keyHandler = (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Enter" || ev.code === "Space") {
            ev.preventDefault();
            this.startDuel();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (ev.code === "Enter" || ev.code === "Space") {
            ev.preventDefault();
            this.restartDuel();
          }
          return;
        }
        if (ev.code === "Tab") {
          ev.preventDefault();
          this.toggleScroll();
          return;
        }
        if (ev.code === "Escape") {
          if (this.scrollVisible) {
            this.toggleScroll();
          } else {
            this.selectedHandIndex = -1;
            this.burnerTargetingMode = false;
            this.refreshUI();
          }
          return;
        }
        if (this.busy || this.scrollVisible) return;
        if (ev.key >= "1" && ev.key <= "5") {
          const idx = parseInt(ev.key, 10) - 1;
          if (idx < this.playerHand.length) {
            this.selectHandCard(idx);
          }
        } else if (ev.key.toLowerCase() === "g") {
          this.activateCorrosionGuard();
        } else if (ev.key.toLowerCase() === "b") {
          this.toggleBurnerMode();
        } else if (ev.key.toLowerCase() === "q") {
          this.handleSlotClick(0);
        } else if (ev.key.toLowerCase() === "w") {
          this.handleSlotClick(1);
        } else if (ev.key.toLowerCase() === "e") {
          this.handleSlotClick(2);
        } else if (ev.key.toLowerCase() === "r") {
          this.handleSlotClick(3);
        }
      };
      window.addEventListener("keydown", this.keyHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.keyHandler) {
          window.removeEventListener("keydown", this.keyHandler);
        }
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.shimmerTime += dt;
      for (const card of this.handVisuals) {
        const isSelected = card.cardIndex === this.selectedHandIndex;
        const speed = isSelected ? 2.4 : 0.9;
        const cycle = (this.shimmerTime * speed + card.shimmerPhase) % 3.2;
        card.foilSweep.clear();
        if (cycle < 1.15) {
          const t = cycle / 1.15;
          const w = card.cardWidth;
          const h = card.cardHeight;
          const sweepX = -w * 0.8 + t * (w * 1.9);
          const alpha = Math.sin(t * Math.PI) * (isSelected ? 0.55 : 0.28);
          card.foilSweep.fillStyle(isSelected ? 16774064 : 16777215, alpha);
          card.foilSweep.beginPath();
          card.foilSweep.moveTo(Math.max(-w / 2 + 4, sweepX - 18), -h / 2 + 4);
          card.foilSweep.lineTo(Math.min(w / 2 - 4, sweepX + 10), -h / 2 + 4);
          card.foilSweep.lineTo(Math.min(w / 2 - 4, sweepX - 18), h / 2 - 4);
          card.foilSweep.lineTo(Math.max(-w / 2 + 4, sweepX - 46), h / 2 - 4);
          card.foilSweep.closePath();
          card.foilSweep.fillPath();
        }
      }
    }
    // ---------- Public API for window.game ----------
    getStateSnapshot() {
      const activeBoardSolutions = this.boardSlots.filter((s) => s.solution !== null).length;
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: this.turnsLeft,
        maxTurns: MAX_TURNS,
        turnNumber: this.turnNumber,
        solutionsRemaining: this.proctorDeck.length + activeBoardSolutions,
        totalSolutions: TOTAL_SOLUTIONS,
        ingotsClaimed: this.ingotsClaimed,
        streak: this.streak,
        validPlays: this.validPlays,
        invalidPlays: this.invalidPlays,
        acidGuardActive: this.acidGuardActive,
        guardCharges: this.guardCharges,
        burnerCharges: this.burnerCharges,
        victory: this.victory,
        player: {
          handSize: this.playerHand.length,
          deckRemaining: this.playerDeck.length,
          selectedHandIndex: this.selectedHandIndex
        }
      };
    }
    startDuel() {
      if (this.screen === "playing") return;
      soundEngine.unlock();
      soundEngine.playCardDraw();
      this.screen = "playing";
      this.titleContainer.setVisible(false);
      this.gameOverContainer.setVisible(false);
      this.scrollVisible = false;
      this.scrollContainer.setVisible(false);
      this.setProctorSpeech("Show me your mastery of the Activity Series. Displace all 10 solutions!");
      this.refreshUI();
    }
    restartDuel() {
      soundEngine.unlock();
      soundEngine.playCardDraw();
      this.setupNewDuelState();
      this.screen = "playing";
      this.titleContainer.setVisible(false);
      this.gameOverContainer.setVisible(false);
      this.scrollVisible = false;
      this.scrollContainer.setVisible(false);
      this.rebuildHandVisuals();
      this.layoutAll();
      this.setProctorSpeech("A fresh bench of salt solutions! Choose your metal strips wisely.");
      this.refreshUI();
    }
    playMetalOnSlot(handIndex, slotIndex) {
      if (this.screen !== "playing" || this.busy) return false;
      if (handIndex < 0 || handIndex >= this.playerHand.length) return false;
      if (slotIndex < 0 || slotIndex >= this.boardSlots.length) return false;
      const slot = this.boardSlots[slotIndex];
      if (!slot.solution || slot.acidTurns > 0) return false;
      this.selectedHandIndex = handIndex;
      this.executeReaction(handIndex, slotIndex);
      return true;
    }
    toggleScroll() {
      soundEngine.unlock();
      soundEngine.playCardSelect();
      this.scrollVisible = !this.scrollVisible;
      this.scrollContainer.setVisible(this.scrollVisible);
    }
    activateCorrosionGuard() {
      if (this.screen !== "playing" || this.busy) return false;
      if (this.guardCharges <= 0) {
        this.setProctorSpeech("Your Corrosion Guard charges are depleted.");
        return false;
      }
      soundEngine.unlock();
      const corrodedSlots = this.boardSlots.filter((s) => s.acidTurns > 0);
      if (corrodedSlots.length > 0) {
        this.guardCharges--;
        soundEngine.playGuardShield();
        for (const s of corrodedSlots) {
          s.acidTurns = 0;
          const vis = this.slotVisuals[s.index];
          this.spawnBurst(vis.container.x, vis.container.y, 5424383, 18);
        }
        this.setProctorSpeech("Corrosion Guard neutralized the Acid Spill! The slot is open.");
        this.showEquationBanner("Acid Spill Neutralized \u2014 Ceramic Guard Restored Slot!", "#7ee8fa");
        this.refreshUI();
        return true;
      }
      if (this.acidGuardActive) {
        this.setProctorSpeech("Your Corrosion Guard ward is already armed.");
        return false;
      }
      this.guardCharges--;
      this.acidGuardActive = true;
      soundEngine.playGuardShield();
      this.setProctorSpeech("Corrosion Guard armed! The next Acid Spill will be deflected.");
      this.showEquationBanner("Corrosion Guard Armed \u2014 Next Acid Spill Blocked!", "#7ee8fa");
      this.refreshUI();
      return true;
    }
    placeBurnerOnSlot(slotIndex) {
      if (this.screen !== "playing" || this.busy) return false;
      if (this.burnerCharges <= 0) return false;
      const slot = this.boardSlots[slotIndex];
      if (!slot || !slot.solution) return false;
      soundEngine.unlock();
      soundEngine.playBurnerIgnite();
      this.burnerCharges--;
      slot.burnerTurns = 3;
      this.burnerTargetingMode = false;
      const vis = this.slotVisuals[slotIndex];
      this.spawnBurst(vis.container.x, vis.container.y + 18, 16755251, 14);
      this.setProctorSpeech("Bunsen Burner ignited! Thermal energy doubles crystal score on & beside it.");
      this.showEquationBanner(`Bunsen Burner Lit on ${slot.solution.formula} \u2014 \xD72 Reaction Score!`, "#ffcc66");
      this.refreshUI();
      return true;
    }
    // ---------- Core Duel Setup ----------
    setupNewDuelState() {
      this.score = 0;
      this.turnsLeft = MAX_TURNS;
      this.turnNumber = 1;
      this.ingotsClaimed = 0;
      this.streak = 0;
      this.validPlays = 0;
      this.invalidPlays = 0;
      this.victory = false;
      this.selectedHandIndex = -1;
      this.burnerTargetingMode = false;
      this.acidGuardActive = false;
      this.guardCharges = 3;
      this.burnerCharges = 3;
      this.busy = false;
      this.proctorTurnCounter = 0;
      this.proctorDeck = createProctorDeck();
      this.playerDeck = createPlayerDeck();
      this.playerHand = [];
      this.boardSlots = [];
      for (let i = 0; i < BOARD_SLOT_COUNT; i++) {
        const nextSol = this.proctorDeck.shift() ?? null;
        this.boardSlots.push({
          index: i,
          solution: nextSol,
          acidTurns: 0,
          burnerTurns: 0
        });
      }
      this.drawUpToHandLimit();
    }
    drawUpToHandLimit() {
      while (this.playerHand.length < HAND_LIMIT && this.playerDeck.length > 0) {
        const card = this.playerDeck.shift();
        if (card) this.playerHand.push(card);
      }
    }
    isSlotBurnerBoosted(slotIndex) {
      for (let i = 0; i < this.boardSlots.length; i++) {
        if (this.boardSlots[i].burnerTurns > 0 && Math.abs(i - slotIndex) <= 1) {
          return true;
        }
      }
      return false;
    }
    // ---------- UI Construction ----------
    buildHUD() {
      this.hudContainer.removeAll(true);
      const topBarBg = this.add.graphics().setName("topBarBg");
      this.hudContainer.add(topBarBg);
      const proctorFrame = this.add.graphics().setName("proctorFrame");
      this.proctorPortrait = this.add.image(0, 0, "proctor_portrait").setOrigin(0.5, 0.56).setName("proctorPortrait");
      this.tweens.add({
        targets: this.proctorPortrait,
        y: "+=2",
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      this.proctorSpeechText = this.add.text(0, 0, "Select a Metal Strip and drop it into a Salt Solution.", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#f5e8cc",
        wordWrap: { width: 340 }
      });
      this.solutionsText = this.add.text(0, 0, "Solutions: 10/10", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#9ce6ff"
      });
      this.turnsText = this.add.text(0, 0, "Turns: 16", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffd97d"
      });
      this.ingotsText = this.add.text(0, 0, "Ingots: 0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffe8a3"
      });
      this.scoreText = this.add.text(0, 0, "Score: 0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff"
      });
      const scrollBtnBg = this.add.graphics().setName("scrollBtnBg");
      const scrollBtnText = this.add.text(0, 0, "Reactivity Scroll", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#291808"
      }).setOrigin(0.5).setName("scrollBtnText");
      const scrollBtnHit = this.add.rectangle(0, 0, 152, 36, 0, 0).setInteractive({ useHandCursor: true }).setName("scrollBtnHit");
      scrollBtnHit.on("pointerdown", () => this.toggleScroll());
      const muteBtnBg = this.add.graphics().setName("muteBtnBg");
      this.muteBtnText = this.add.text(0, 0, "Sound: ON", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f2d388"
      }).setOrigin(0.5);
      const muteBtnHit = this.add.rectangle(0, 0, 92, 36, 0, 0).setInteractive({ useHandCursor: true }).setName("muteBtnHit");
      muteBtnHit.on("pointerdown", () => {
        soundEngine.unlock();
        const muted = soundEngine.toggleMute();
        this.muteBtnText.setText(muted ? "Sound: OFF" : "Sound: ON");
      });
      this.equationBannerBg = this.add.graphics();
      this.equationBannerText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffe599",
        align: "center"
      }).setOrigin(0.5);
      this.guardBtnBg = this.add.graphics();
      const guardIcon = this.add.image(0, 0, "corrosion_guard").setOrigin(0.5).setName("guardIcon");
      const guardLabel = this.add.text(0, 0, "Corrosion\nGuard", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#d9f1ff",
        align: "center"
      }).setOrigin(0.5).setName("guardLabel");
      this.guardCountText = this.add.text(0, 0, "\xD73", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd97d"
      }).setOrigin(0.5);
      this.guardStatusText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#7ee8fa"
      }).setOrigin(0.5);
      const guardHit = this.add.rectangle(0, 0, 96, 92, 0, 0).setInteractive({ useHandCursor: true }).setName("guardHit");
      guardHit.on("pointerdown", () => this.activateCorrosionGuard());
      this.burnerBtnBg = this.add.graphics();
      const burnerIcon = this.add.image(0, 0, "bunsen_burner").setOrigin(0.5, 0.68).setName("burnerIcon");
      const burnerLabel = this.add.text(0, 0, "Bunsen\nBurner \xD72", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe2a8",
        align: "center"
      }).setOrigin(0.5).setName("burnerLabel");
      this.burnerCountText = this.add.text(0, 0, "\xD73", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd97d"
      }).setOrigin(0.5);
      const burnerHit = this.add.rectangle(0, 0, 96, 92, 0, 0).setInteractive({ useHandCursor: true }).setName("burnerHit");
      burnerHit.on("pointerdown", () => this.toggleBurnerMode());
      const redrawBtnBg = this.add.graphics().setName("redrawBtnBg");
      const redrawLabel = this.add.text(0, 0, "Cycle Hand\n(-1 Turn)", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e8d5b7",
        align: "center"
      }).setOrigin(0.5).setName("redrawLabel");
      const redrawHit = this.add.rectangle(0, 0, 96, 48, 0, 0).setInteractive({ useHandCursor: true }).setName("redrawHit");
      redrawHit.on("pointerdown", () => this.cycleHand());
      this.deckCountText = this.add.text(0, 0, "Metal Deck: 17", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e6c993"
      }).setOrigin(0, 0.5);
      this.handPromptText = this.add.text(0, 0, "Tap or drag a Metal Strip onto a Solution Beaker", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        color: "#f0dec0"
      }).setOrigin(0.5, 0.5);
      this.hudContainer.add([
        proctorFrame,
        this.proctorPortrait,
        this.proctorSpeechText,
        this.solutionsText,
        this.turnsText,
        this.ingotsText,
        this.scoreText,
        scrollBtnBg,
        scrollBtnText,
        scrollBtnHit,
        muteBtnBg,
        this.muteBtnText,
        muteBtnHit,
        this.equationBannerBg,
        this.equationBannerText,
        this.guardBtnBg,
        guardIcon,
        guardLabel,
        this.guardCountText,
        this.guardStatusText,
        guardHit,
        this.burnerBtnBg,
        burnerIcon,
        burnerLabel,
        this.burnerCountText,
        burnerHit,
        redrawBtnBg,
        redrawLabel,
        redrawHit,
        this.deckCountText,
        this.handPromptText
      ]);
    }
    buildBoardSlots() {
      this.boardContainer.removeAll(true);
      this.slotVisuals = [];
      for (let i = 0; i < BOARD_SLOT_COUNT; i++) {
        const container = this.add.container(0, 0);
        const basePlate = this.add.graphics();
        const targetGlow = this.add.graphics();
        const liquidGlow = this.add.graphics();
        const beaker = this.add.sprite(0, 0, "beaker_solution").setOrigin(0.5, 0.65);
        const burnerSprite = this.add.sprite(0, 0, "bunsen_burner_anim", 0).setOrigin(0.5, 0.68).setVisible(false);
        burnerSprite.play("burner_flicker");
        const acidSprite = this.add.image(0, 0, "acid_spill").setOrigin(0.5, 0.5).setVisible(false);
        const formulaText = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "24px",
          fontStyle: "bold",
          color: "#fff6de",
          stroke: "#1f1208",
          strokeThickness: 4
        }).setOrigin(0.5);
        const nameText = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          color: "#e5d4b3",
          align: "center"
        }).setOrigin(0.5);
        const targetBadge = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffe599",
          backgroundColor: "#2a1b0e",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5);
        const statusBadge = this.add.text(0, 0, "CORRODED (1T)", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#d9ff8f",
          backgroundColor: "#1a3812",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5).setVisible(false);
        const burnerBadge = this.add.text(0, 0, "\xD72 HEAT", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fff0c2",
          backgroundColor: "#9c420c",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setVisible(false);
        const hitZone = this.add.rectangle(0, 0, 170, 220, 0, 0).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => this.handleSlotClick(i));
        hitZone.on("pointerover", () => {
          if (this.screen === "playing" && !this.busy && (this.selectedHandIndex >= 0 || this.burnerTargetingMode)) {
            this.tweens.add({
              targets: container,
              scale: 1.04,
              duration: 110,
              ease: "Quad.easeOut"
            });
          }
        });
        hitZone.on("pointerout", () => {
          this.tweens.add({
            targets: container,
            scale: 1,
            duration: 110,
            ease: "Quad.easeOut"
          });
        });
        container.add([
          basePlate,
          targetGlow,
          liquidGlow,
          beaker,
          burnerSprite,
          acidSprite,
          formulaText,
          nameText,
          targetBadge,
          statusBadge,
          burnerBadge,
          hitZone
        ]);
        this.boardContainer.add(container);
        this.slotVisuals.push({
          container,
          hitZone,
          basePlate,
          targetGlow,
          liquidGlow,
          beaker,
          acidSprite,
          burnerSprite,
          formulaText,
          nameText,
          targetBadge,
          statusBadge,
          burnerBadge
        });
      }
    }
    rebuildHandVisuals() {
      this.handContainer.removeAll(true);
      this.handVisuals = [];
      this.playerHand.forEach((metal, idx) => {
        const container = this.add.container(0, 0);
        const bg = this.add.graphics();
        const strip = this.add.image(0, 0, "metal_strip").setOrigin(0.5, 0.68).setTint(metal.tint);
        const foilSweep = this.add.graphics();
        const symbolText = this.add.text(0, 0, metal.symbol, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "28px",
          fontStyle: "bold",
          color: "#fff8e7",
          stroke: "#1d1208",
          strokeThickness: 4
        }).setOrigin(0.5);
        const nameText = this.add.text(0, 0, metal.name, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#f2dec0"
        }).setOrigin(0.5);
        const tierLabel = metal.tier === "alkali" ? "ALKALI" : metal.tier === "active" ? "ACTIVE" : metal.tier === "transition" ? "METAL" : "NOBLE";
        const tierText = this.add.text(0, 0, tierLabel, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#d4b47c"
        }).setOrigin(0.5);
        const hitZone = this.add.rectangle(0, 0, 128, 176, 0, 0).setInteractive({ useHandCursor: true, draggable: true });
        const vis = {
          container,
          bg,
          foilSweep,
          strip,
          symbolText,
          nameText,
          tierText,
          hitZone,
          baseX: 0,
          baseY: 0,
          cardWidth: 128,
          cardHeight: 176,
          cardIndex: idx,
          shimmerPhase: idx * 0.62
        };
        let dragMoved = false;
        hitZone.on("pointerdown", () => {
          dragMoved = false;
          soundEngine.unlock();
        });
        hitZone.on("dragstart", () => {
          if (this.screen !== "playing" || this.busy || this.scrollVisible) return;
          this.burnerTargetingMode = false;
          this.selectedHandIndex = idx;
          container.setDepth(100);
          soundEngine.playCardSelect();
          this.refreshSlotHighlights();
        });
        hitZone.on("drag", (_pointer, dragX, dragY) => {
          if (this.screen !== "playing" || this.busy || this.scrollVisible) return;
          if (Math.abs(dragX) > 8 || Math.abs(dragY) > 8) {
            dragMoved = true;
          }
          container.x = vis.baseX + dragX;
          container.y = vis.baseY + dragY;
        });
        hitZone.on("dragend", (pointer) => {
          container.setDepth(0);
          if (this.screen !== "playing" || this.busy || this.scrollVisible) {
            this.snapCardBack(vis);
            return;
          }
          if (dragMoved) {
            const targetSlot = this.findSlotAtPoint(pointer.x, pointer.y);
            if (targetSlot >= 0) {
              this.handleSlotClick(targetSlot);
              return;
            }
            this.snapCardBack(vis);
          } else {
            this.selectHandCard(idx);
          }
        });
        container.add([bg, strip, foilSweep, symbolText, nameText, tierText, hitZone]);
        this.handContainer.add(container);
        this.handVisuals.push(vis);
      });
    }
    snapCardBack(vis) {
      const lifted = vis.cardIndex === this.selectedHandIndex ? -16 : 0;
      this.tweens.add({
        targets: vis.container,
        x: vis.baseX,
        y: vis.baseY + lifted,
        duration: 160,
        ease: "Back.easeOut"
      });
    }
    findSlotAtPoint(px, py) {
      for (let i = 0; i < this.slotVisuals.length; i++) {
        const sv = this.slotVisuals[i];
        const hw = sv.hitZone.width * 0.56;
        const hh = sv.hitZone.height * 0.56;
        if (px >= sv.container.x - hw && px <= sv.container.x + hw && py >= sv.container.y - hh && py <= sv.container.y + hh) {
          return i;
        }
      }
      return -1;
    }
    buildScrollOverlay() {
      this.scrollContainer.removeAll(true);
      const dimmer = this.add.rectangle(0, 0, 1280, 720, 656899, 0.72).setOrigin(0).setInteractive().setName("scrollDimmer");
      dimmer.on("pointerdown", () => this.toggleScroll());
      const panel = this.add.graphics().setName("scrollPanel");
      const title = this.add.text(0, 0, "THE METAL ACTIVITY SERIES", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#2c1808"
      }).setOrigin(0.5).setName("scrollTitle");
      const subtitle = this.add.text(0, 0, "A solid metal displaces any metal (or H\u207A) ranked BELOW it in aqueous solution.", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#4f3116",
        align: "center"
      }).setOrigin(0.5).setName("scrollSubtitle");
      const closeBtnBg = this.add.graphics().setName("scrollCloseBg");
      const closeText = this.add.text(0, 0, "Close Scroll", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff4d6"
      }).setOrigin(0.5).setName("scrollCloseText");
      const closeHit = this.add.rectangle(0, 0, 130, 38, 0, 0).setInteractive({ useHandCursor: true }).setName("scrollCloseHit");
      closeHit.on("pointerdown", () => this.toggleScroll());
      this.scrollContainer.add([dimmer, panel, title, subtitle, closeBtnBg, closeText, closeHit]);
      ACTIVITY_SERIES.forEach((entry, idx) => {
        const chipBg = this.add.graphics().setName(`seriesChipBg_${idx}`);
        const chipText = this.add.text(0, 0, `${entry.symbol}
${entry.name}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: entry.isReference ? "#0d3b54" : "#261407",
          align: "center"
        }).setOrigin(0.5).setName(`seriesChipText_${idx}`);
        this.scrollContainer.add([chipBg, chipText]);
      });
      const arrowLabel = this.add.text(0, 0, "MOST REACTIVE  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u25BA  LEAST REACTIVE", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#7a3e0a"
      }).setOrigin(0.5).setName("scrollArrowLabel");
      this.scrollContainer.add(arrowLabel);
    }
    buildTitleOverlay() {
      this.titleContainer.removeAll(true);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 919299, 0.56).setOrigin(0).setInteractive().setName("titleBackdrop");
      const plaque = this.add.graphics().setName("titlePlaque");
      const proctorBadge = this.add.image(0, 0, "proctor_portrait").setOrigin(0.5, 0.55).setName("titleProctor");
      const heading = this.add.text(0, 0, "REACTIVITY SHOWDOWN", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "46px",
        fontStyle: "bold",
        color: "#ffdf85",
        stroke: "#241206",
        strokeThickness: 6
      }).setOrigin(0.5).setName("titleHeading");
      const tagline = this.add.text(0, 0, "Guild Chemistry Card Duel  \u2022  Single Replacement & Metal Activity Series", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        color: "#f2dec0",
        align: "center"
      }).setOrigin(0.5).setName("titleTagline");
      const rules = this.add.text(
        0,
        0,
        "Drop higher-reactivity Metal Strips into the Proctor\u2019s Salt Solutions\nto precipitate gleaming Metallic Ingots and clear all 10 Solutions!",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          color: "#e5d0ad",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5).setName("titleRules");
      const startBtnBg = this.add.graphics().setName("startBtnBg");
      const startBtnText = this.add.text(0, 0, "START DUEL", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#241205"
      }).setOrigin(0.5).setName("startBtnText");
      const startBtnHit = this.add.rectangle(0, 0, 240, 56, 0, 0).setInteractive({ useHandCursor: true }).setName("startBtnHit");
      startBtnHit.on("pointerdown", () => this.startDuel());
      backdrop.on("pointerdown", () => this.startDuel());
      this.titleContainer.add([
        backdrop,
        plaque,
        proctorBadge,
        heading,
        tagline,
        rules,
        startBtnBg,
        startBtnText,
        startBtnHit
      ]);
    }
    buildGameOverOverlay() {
      this.gameOverContainer.removeAll(true);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 722178, 0.76).setOrigin(0).setInteractive().setName("goBackdrop");
      const plaque = this.add.graphics().setName("goPlaque");
      const ingotIcon = this.add.image(0, 0, "metal_ingot").setOrigin(0.5).setName("goIngot");
      const heading = this.add.text(0, 0, "GUILD VICTORY!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#ffe07d",
        stroke: "#241205",
        strokeThickness: 6
      }).setOrigin(0.5).setName("goHeading");
      const stats = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        color: "#f4e3c1",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5).setName("goStats");
      const replayBtnBg = this.add.graphics().setName("goReplayBg");
      const replayBtnText = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#241205"
      }).setOrigin(0.5).setName("goReplayText");
      const replayBtnHit = this.add.rectangle(0, 0, 220, 52, 0, 0).setInteractive({ useHandCursor: true }).setName("goReplayHit");
      replayBtnHit.on("pointerdown", () => this.restartDuel());
      this.gameOverContainer.add([
        backdrop,
        plaque,
        ingotIcon,
        heading,
        stats,
        replayBtnBg,
        replayBtnText,
        replayBtnHit
      ]);
    }
    // ---------- Responsive Layout ----------
    layoutAll() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 880;
      this.uiScale = import_phaser2.default.Math.Clamp(Math.min(w / 1280, h / 720), 0.58, 1.15);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const topH = compact ? 54 : 68;
      const topBarBg = this.hudContainer.getByName("topBarBg");
      topBarBg.clear();
      topBarBg.fillStyle(1576455, 0.88);
      topBarBg.fillRect(0, 0, w, topH);
      topBarBg.lineStyle(2, 13081163, 0.85);
      topBarBg.lineBetween(0, topH, w, topH);
      const leftSafe = compact ? 56 : 22;
      const pRadius = compact ? 22 : 28;
      const px = leftSafe + pRadius;
      const py = topH / 2 + 2;
      const proctorFrame = this.hudContainer.getByName("proctorFrame");
      proctorFrame.clear();
      proctorFrame.fillStyle(2955789, 1);
      proctorFrame.fillCircle(px, py, pRadius);
      proctorFrame.lineStyle(2.5, 14265431, 1);
      proctorFrame.strokeCircle(px, py, pRadius);
      this.proctorPortrait.setPosition(px, py).setScale(pRadius * 2.15 / 512);
      const speechX = px + pRadius + 12;
      const rightClusterW = compact ? 420 : 590;
      const speechMaxW = Math.max(150, w - speechX - rightClusterW);
      this.proctorSpeechText.setPosition(speechX, compact ? 10 : 14).setFontSize(compact ? 12 : 15).setWordWrapWidth(speechMaxW);
      const muteW = compact ? 74 : 92;
      const scrollW = compact ? 118 : 148;
      const btnH = compact ? 32 : 36;
      const muteX = w - 14 - muteW / 2;
      const scrollX = muteX - muteW / 2 - 10 - scrollW / 2;
      const muteBtnBg = this.hudContainer.getByName("muteBtnBg");
      muteBtnBg.clear();
      muteBtnBg.fillStyle(3021839, 1);
      muteBtnBg.fillRoundedRect(muteX - muteW / 2, topH / 2 - btnH / 2, muteW, btnH, 6);
      muteBtnBg.lineStyle(1.5, 13081163, 0.9);
      muteBtnBg.strokeRoundedRect(muteX - muteW / 2, topH / 2 - btnH / 2, muteW, btnH, 6);
      this.muteBtnText.setPosition(muteX, topH / 2).setFontSize(compact ? 12 : 14);
      this.hudContainer.getByName("muteBtnHit").setPosition(muteX, topH / 2).setSize(muteW, Math.max(btnH, 44));
      const scrollBtnBg = this.hudContainer.getByName("scrollBtnBg");
      scrollBtnBg.clear();
      scrollBtnBg.fillStyle(15254644, 1);
      scrollBtnBg.fillRoundedRect(scrollX - scrollW / 2, topH / 2 - btnH / 2, scrollW, btnH, 6);
      scrollBtnBg.lineStyle(2, 16773314, 0.9);
      scrollBtnBg.strokeRoundedRect(scrollX - scrollW / 2, topH / 2 - btnH / 2, scrollW, btnH, 6);
      this.hudContainer.getByName("scrollBtnText").setPosition(scrollX, topH / 2).setFontSize(compact ? 12 : 15);
      this.hudContainer.getByName("scrollBtnHit").setPosition(scrollX, topH / 2).setSize(scrollW, Math.max(btnH, 44));
      const statsRight = scrollX - scrollW / 2 - 14;
      const statFont = compact ? 12 : 15;
      this.scoreText.setFontSize(statFont).setOrigin(1, 0.5).setPosition(statsRight, topH * 0.31);
      this.ingotsText.setFontSize(statFont).setOrigin(1, 0.5).setPosition(statsRight, topH * 0.71);
      this.solutionsText.setFontSize(statFont).setOrigin(1, 0.5).setPosition(statsRight - (compact ? 94 : 122), topH * 0.31);
      this.turnsText.setFontSize(statFont).setOrigin(1, 0.5).setPosition(statsRight - (compact ? 94 : 122), topH * 0.71);
      const eqY = topH + (compact ? 16 : 24);
      this.equationBannerText.setPosition(w / 2, eqY).setFontSize(compact ? 13 : 17);
      this.redrawEquationBanner();
      const gearX = compact ? 52 : 76;
      const boardCenterY = topH + (h - topH) * (compact ? 0.36 : 0.38);
      const gearW = compact ? 82 : 104;
      const gearH = compact ? 74 : 96;
      const guardY = boardCenterY - gearH * 0.62;
      const burnerY = boardCenterY + gearH * 0.56;
      const redrawY = burnerY + gearH * 0.5 + (compact ? 26 : 34);
      this.layoutGearButton(
        this.guardBtnBg,
        "guardIcon",
        "guardLabel",
        this.guardCountText,
        this.guardStatusText,
        "guardHit",
        gearX,
        guardY,
        gearW,
        gearH,
        this.acidGuardActive ? 1722726 : 2364940,
        this.acidGuardActive ? 7136767 : 13081163,
        compact
      );
      this.layoutGearButton(
        this.burnerBtnBg,
        "burnerIcon",
        "burnerLabel",
        this.burnerCountText,
        null,
        "burnerHit",
        gearX,
        burnerY,
        gearW,
        gearH,
        this.burnerTargetingMode ? 6039820 : 2364940,
        this.burnerTargetingMode ? 16758861 : 13081163,
        compact
      );
      const redrawBtnBg = this.hudContainer.getByName("redrawBtnBg");
      const redrawH = compact ? 38 : 46;
      redrawBtnBg.clear();
      redrawBtnBg.fillStyle(2824461, 0.94);
      redrawBtnBg.fillRoundedRect(gearX - gearW / 2, redrawY - redrawH / 2, gearW, redrawH, 8);
      redrawBtnBg.lineStyle(1.5, 10385987, 0.9);
      redrawBtnBg.strokeRoundedRect(gearX - gearW / 2, redrawY - redrawH / 2, gearW, redrawH, 8);
      this.hudContainer.getByName("redrawLabel").setPosition(gearX, redrawY).setFontSize(compact ? 11 : 12);
      this.hudContainer.getByName("redrawHit").setPosition(gearX, redrawY).setSize(gearW, Math.max(redrawH, 44));
      const boardLeft = gearX + gearW / 2 + (compact ? 18 : 34);
      const boardRight = w - (compact ? 18 : 42);
      const availBoardW = Math.max(360, boardRight - boardLeft);
      const slotGap = compact ? 12 : 24;
      const slotW = Math.min(compact ? 148 : 206, (availBoardW - slotGap * (BOARD_SLOT_COUNT - 1)) / BOARD_SLOT_COUNT);
      const slotH = compact ? Math.min(148, h * 0.36) : Math.min(238, h * 0.34);
      const totalSlotsW = slotW * BOARD_SLOT_COUNT + slotGap * (BOARD_SLOT_COUNT - 1);
      const startSlotX = boardLeft + (availBoardW - totalSlotsW) / 2 + slotW / 2;
      this.slotVisuals.forEach((sv, idx) => {
        const sx = startSlotX + idx * (slotW + slotGap);
        const sy = boardCenterY + (compact ? 6 : 12);
        sv.container.setPosition(sx, sy);
        sv.hitZone.setSize(slotW, slotH);
        sv.basePlate.clear();
        sv.basePlate.fillStyle(2167562, 0.86);
        sv.basePlate.fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 12);
        sv.basePlate.lineStyle(2, 12094276, 0.85);
        sv.basePlate.strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 12);
        const beakerScale = slotH * 0.62 / 318;
        sv.beaker.setPosition(0, -slotH * 0.02).setScale(beakerScale);
        sv.acidSprite.setPosition(0, 0).setScale(slotW * 0.88 / 285);
        sv.burnerSprite.setPosition(slotW * 0.3, slotH * 0.1).setScale(slotH * 0.56 / 340);
        sv.formulaText.setPosition(0, slotH * 0.27).setFontSize(compact ? 17 : 23);
        sv.nameText.setPosition(0, slotH * 0.41).setFontSize(compact ? 10 : 12);
        sv.targetBadge.setOrigin(0, 0.5).setPosition(-slotW * 0.45, -slotH * 0.41).setFontSize(compact ? 10 : 12);
        sv.statusBadge.setPosition(0, 0).setFontSize(compact ? 10 : 12);
        sv.burnerBadge.setOrigin(1, 0.5).setPosition(slotW * 0.45, -slotH * 0.41).setFontSize(compact ? 10 : 11);
      });
      const handAreaY = h - (compact ? 64 : 104);
      const cardW = compact ? Math.min(106, (w - 110) / 5.4) : Math.min(138, (w - 180) / 5.6);
      const cardH = compact ? Math.min(104, h * 0.27) : Math.min(176, h * 0.25);
      const cardGap = compact ? 10 : 18;
      const count = this.handVisuals.length;
      const totalHandW = count * cardW + Math.max(0, count - 1) * cardGap;
      const handStartX = w / 2 - totalHandW / 2 + cardW / 2;
      if (compact) {
        this.deckCountText.setOrigin(1, 0.5).setPosition(w - 16, handAreaY - cardH / 2 - 12).setFontSize(12);
      } else {
        this.deckCountText.setOrigin(0, 0.5).setPosition(28, handAreaY - cardH / 2 - 16).setFontSize(14);
      }
      this.handPromptText.setPosition(w / 2, handAreaY - cardH / 2 - (compact ? 12 : 16)).setFontSize(compact ? 12 : 14);
      this.handVisuals.forEach((vis, i) => {
        const cx = handStartX + i * (cardW + cardGap);
        const cy = handAreaY;
        vis.baseX = cx;
        vis.baseY = cy;
        vis.cardWidth = cardW;
        vis.cardHeight = cardH;
        const lifted = i === this.selectedHandIndex ? -16 : 0;
        vis.container.setPosition(cx, cy + lifted);
        vis.hitZone.setSize(cardW, cardH);
        const metal = this.playerHand[i];
        if (metal) {
          this.drawHandCardFrame(vis, metal, i === this.selectedHandIndex);
        }
        const stripScale = cardH * 0.56 / 320;
        vis.strip.setPosition(0, -cardH * 0.04).setScale(stripScale);
        vis.symbolText.setPosition(0, -cardH * 0.06).setFontSize(compact ? 22 : 30);
        vis.nameText.setPosition(0, cardH * 0.29).setFontSize(compact ? 11 : 14);
        vis.tierText.setPosition(0, -cardH * 0.39).setFontSize(compact ? 9 : 11);
      });
      this.layoutScrollOverlay();
      this.layoutTitleOverlay();
      this.layoutGameOverOverlay();
      this.refreshSlotHighlights();
    }
    layoutGearButton(bg, iconName, labelName, countText, statusText, hitName, x, y, w, h, fillColor, strokeColor, compact) {
      bg.clear();
      bg.fillStyle(fillColor, 0.94);
      bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
      bg.lineStyle(2, strokeColor, 0.95);
      bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
      const icon = this.hudContainer.getByName(iconName);
      const iconSize = compact ? 32 : 44;
      icon.setPosition(x, y - h * 0.16).setScale(iconSize / 256);
      const label = this.hudContainer.getByName(labelName);
      label.setPosition(x, y + h * 0.24).setFontSize(compact ? 10 : 12);
      countText.setPosition(x + w * 0.33, y - h * 0.34).setFontSize(compact ? 11 : 13);
      if (statusText) {
        statusText.setPosition(x, y - h * 0.38).setFontSize(compact ? 9 : 10);
      }
      this.hudContainer.getByName(hitName).setPosition(x, y).setSize(Math.max(w, 44), Math.max(h, 44));
    }
    drawHandCardFrame(vis, metal, selected) {
      const w = vis.cardWidth;
      const h = vis.cardHeight;
      vis.bg.clear();
      vis.bg.fillStyle(591106, 0.55);
      vis.bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 10);
      vis.bg.fillStyle(selected ? 3876370 : 2496268, 0.96);
      vis.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      vis.bg.lineStyle(selected ? 3.5 : 2, selected ? 16770168 : metal.foilColor, 1);
      vis.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      vis.bg.lineStyle(1, 16773836, selected ? 0.55 : 0.22);
      vis.bg.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 7);
    }
    layoutScrollOverlay() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 880;
      const dimmer = this.scrollContainer.getByName("scrollDimmer");
      dimmer.setSize(w, h);
      const pw = Math.min(w - 36, 900);
      const ph = Math.min(h - 36, compact ? 320 : 410);
      const px = w / 2 - pw / 2;
      const py = h / 2 - ph / 2;
      const panel = this.scrollContainer.getByName("scrollPanel");
      panel.clear();
      panel.fillStyle(15917758, 0.98);
      panel.fillRoundedRect(px, py, pw, ph, 14);
      panel.lineStyle(4, 10251564, 1);
      panel.strokeRoundedRect(px, py, pw, ph, 14);
      panel.lineStyle(1.5, 13081163, 0.8);
      panel.strokeRoundedRect(px + 8, py + 8, pw - 16, ph - 16, 10);
      this.scrollContainer.getByName("scrollTitle").setPosition(w / 2, py + (compact ? 28 : 40)).setFontSize(compact ? 20 : 26);
      this.scrollContainer.getByName("scrollSubtitle").setPosition(w / 2, py + (compact ? 54 : 74)).setFontSize(compact ? 12 : 15).setWordWrapWidth(pw - 44);
      const colsTop = 7;
      const chipGap = compact ? 6 : 10;
      const chipW = (pw - 48 - chipGap * (colsTop - 1)) / colsTop;
      const chipH = compact ? 48 : 66;
      const row1Y = py + (compact ? 102 : 142);
      const row2Y = row1Y + chipH + (compact ? 12 : 18);
      ACTIVITY_SERIES.forEach((entry, idx) => {
        const isRow1 = idx < colsTop;
        const col = isRow1 ? idx : idx - colsTop;
        const rowCols = isRow1 ? colsTop : ACTIVITY_SERIES.length - colsTop;
        const rowW = rowCols * chipW + (rowCols - 1) * chipGap;
        const cx = w / 2 - rowW / 2 + col * (chipW + chipGap) + chipW / 2;
        const cy = isRow1 ? row1Y : row2Y;
        const chipBg = this.scrollContainer.getByName(`seriesChipBg_${idx}`);
        chipBg.clear();
        chipBg.fillStyle(entry.isReference ? 13430783 : 16774880, 1);
        chipBg.fillRoundedRect(cx - chipW / 2, cy - chipH / 2, chipW, chipH, 8);
        chipBg.lineStyle(2, entry.isReference ? 3049131 : 11567158, 1);
        chipBg.strokeRoundedRect(cx - chipW / 2, cy - chipH / 2, chipW, chipH, 8);
        const chipText = this.scrollContainer.getByName(`seriesChipText_${idx}`);
        chipText.setPosition(cx, cy).setFontSize(compact ? 11 : 14);
      });
      this.scrollContainer.getByName("scrollArrowLabel").setPosition(w / 2, row2Y + chipH / 2 + (compact ? 22 : 30)).setFontSize(compact ? 11 : 13);
      const closeY = py + ph - (compact ? 28 : 38);
      const closeBg = this.scrollContainer.getByName("scrollCloseBg");
      closeBg.clear();
      closeBg.fillStyle(5385746, 1);
      closeBg.fillRoundedRect(w / 2 - 68, closeY - 18, 136, 36, 8);
      closeBg.lineStyle(1.5, 15254644, 1);
      closeBg.strokeRoundedRect(w / 2 - 68, closeY - 18, 136, 36, 8);
      this.scrollContainer.getByName("scrollCloseText").setPosition(w / 2, closeY);
      this.scrollContainer.getByName("scrollCloseHit").setPosition(w / 2, closeY).setSize(144, 44);
    }
    layoutTitleOverlay() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 880;
      this.titleContainer.getByName("titleBackdrop").setSize(w, h);
      const pw = Math.min(w - 36, 680);
      const ph = Math.min(h - 32, compact ? 320 : 410);
      const px = w / 2 - pw / 2;
      const py = h / 2 - ph / 2;
      const plaque = this.titleContainer.getByName("titlePlaque");
      plaque.clear();
      plaque.fillStyle(2036233, 0.94);
      plaque.fillRoundedRect(px, py, pw, ph, 16);
      plaque.lineStyle(3, 14265431, 1);
      plaque.strokeRoundedRect(px, py, pw, ph, 16);
      plaque.lineStyle(1, 16773314, 0.45);
      plaque.strokeRoundedRect(px + 8, py + 8, pw - 16, ph - 16, 12);
      const proctor = this.titleContainer.getByName("titleProctor");
      proctor.setPosition(w / 2, py + (compact ? 54 : 74)).setScale(compact ? 0.17 : 0.24);
      this.titleContainer.getByName("titleHeading").setPosition(w / 2, py + (compact ? 116 : 156)).setFontSize(compact ? 30 : 44);
      this.titleContainer.getByName("titleTagline").setPosition(w / 2, py + (compact ? 150 : 202)).setFontSize(compact ? 13 : 16).setWordWrapWidth(pw - 40);
      this.titleContainer.getByName("titleRules").setPosition(w / 2, py + (compact ? 198 : 262)).setFontSize(compact ? 12 : 16).setWordWrapWidth(pw - 48);
      const btnY = py + ph - (compact ? 44 : 56);
      const btnW = compact ? 190 : 230;
      const btnH = compact ? 44 : 54;
      const btnBg = this.titleContainer.getByName("startBtnBg");
      btnBg.clear();
      btnBg.fillStyle(15778388, 1);
      btnBg.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      btnBg.lineStyle(2.5, 16774348, 1);
      btnBg.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      this.titleContainer.getByName("startBtnText").setPosition(w / 2, btnY).setFontSize(compact ? 19 : 23);
      this.titleContainer.getByName("startBtnHit").setPosition(w / 2, btnY).setSize(btnW, Math.max(btnH, 48));
    }
    layoutGameOverOverlay() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 880;
      this.gameOverContainer.getByName("goBackdrop").setSize(w, h);
      const pw = Math.min(w - 36, 560);
      const ph = Math.min(h - 32, compact ? 300 : 380);
      const px = w / 2 - pw / 2;
      const py = h / 2 - ph / 2;
      const plaque = this.gameOverContainer.getByName("goPlaque");
      plaque.clear();
      plaque.fillStyle(2036233, 0.96);
      plaque.fillRoundedRect(px, py, pw, ph, 16);
      plaque.lineStyle(3, 14923865, 1);
      plaque.strokeRoundedRect(px, py, pw, ph, 16);
      this.gameOverContainer.getByName("goIngot").setPosition(w / 2, py + (compact ? 48 : 66)).setScale(compact ? 0.25 : 0.34);
      this.gameOverContainer.getByName("goHeading").setPosition(w / 2, py + (compact ? 98 : 132)).setFontSize(compact ? 28 : 40);
      this.gameOverContainer.getByName("goStats").setPosition(w / 2, py + (compact ? 172 : 226)).setFontSize(compact ? 14 : 18);
      const btnY = py + ph - (compact ? 42 : 54);
      const btnW = compact ? 180 : 216;
      const btnH = compact ? 44 : 50;
      const btnBg = this.gameOverContainer.getByName("goReplayBg");
      btnBg.clear();
      btnBg.fillStyle(15778388, 1);
      btnBg.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      btnBg.lineStyle(2, 16774348, 1);
      btnBg.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      this.gameOverContainer.getByName("goReplayText").setPosition(w / 2, btnY).setFontSize(compact ? 18 : 22);
      this.gameOverContainer.getByName("goReplayHit").setPosition(w / 2, btnY).setSize(btnW, Math.max(btnH, 48));
    }
    // ---------- Interactive Gameplay Actions ----------
    selectHandCard(index) {
      if (this.screen !== "playing" || this.busy || this.scrollVisible) return;
      soundEngine.unlock();
      soundEngine.playCardSelect();
      this.burnerTargetingMode = false;
      this.selectedHandIndex = this.selectedHandIndex === index ? -1 : index;
      this.refreshUI();
    }
    toggleBurnerMode() {
      if (this.screen !== "playing" || this.busy || this.scrollVisible) return;
      soundEngine.unlock();
      if (this.burnerCharges <= 0) {
        this.setProctorSpeech("No Bunsen Burner fuel left for this duel.");
        return;
      }
      soundEngine.playCardSelect();
      this.burnerTargetingMode = !this.burnerTargetingMode;
      if (this.burnerTargetingMode) {
        this.selectedHandIndex = -1;
        this.setProctorSpeech("Select any active Solution Beaker to ignite a \xD72 Bunsen Burner!");
      }
      this.refreshUI();
    }
    cycleHand() {
      if (this.screen !== "playing" || this.busy || this.scrollVisible) return;
      if (this.playerDeck.length === 0) {
        this.setProctorSpeech("Your reactivity deck has no fresh strips to cycle!");
        return;
      }
      soundEngine.unlock();
      soundEngine.playCardDraw();
      this.playerDeck.push(...this.playerHand);
      this.playerHand = [];
      this.selectedHandIndex = -1;
      this.burnerTargetingMode = false;
      this.drawUpToHandLimit();
      this.turnsLeft = Math.max(0, this.turnsLeft - 1);
      this.turnNumber++;
      this.rebuildHandVisuals();
      this.layoutAll();
      this.setProctorSpeech("Hand cycled for fresh metal strips (-1 Turn).");
      this.refreshUI();
      this.checkEndConditions();
    }
    handleSlotClick(slotIndex) {
      if (this.screen !== "playing" || this.busy || this.scrollVisible) return;
      const slot = this.boardSlots[slotIndex];
      if (!slot || !slot.solution) return;
      if (this.burnerTargetingMode) {
        this.placeBurnerOnSlot(slotIndex);
        return;
      }
      if (slot.acidTurns > 0) {
        soundEngine.playAcidSizzle();
        this.setProctorSpeech("That slot is locked by an Acid Spill! Use Corrosion Guard or wait 1 turn.");
        this.cameras.main.shake(90, 25e-4);
        return;
      }
      if (this.selectedHandIndex < 0 || this.selectedHandIndex >= this.playerHand.length) {
        this.setProctorSpeech("Select a Metal Strip from your hand first, then click a Solution Beaker.");
        return;
      }
      this.executeReaction(this.selectedHandIndex, slotIndex);
    }
    executeReaction(handIndex, slotIndex) {
      const metal = this.playerHand[handIndex];
      const slot = this.boardSlots[slotIndex];
      if (!metal || !slot || !slot.solution) return;
      this.busy = true;
      const solution = slot.solution;
      const boosted = this.isSlotBurnerBoosted(slotIndex);
      const result = evaluateDisplacement(metal, solution, this.streak, boosted);
      const cardVis = this.handVisuals[handIndex];
      const slotVis = this.slotVisuals[slotIndex];
      const flyingStrip = this.add.image(cardVis.container.x, cardVis.container.y, "metal_strip").setScale(cardVis.strip.scaleX).setTint(metal.tint);
      this.fxContainer.add(flyingStrip);
      cardVis.container.setVisible(false);
      this.tweens.add({
        targets: flyingStrip,
        x: slotVis.container.x,
        y: slotVis.container.y - 16,
        angle: 18,
        scale: cardVis.strip.scaleX * 0.82,
        duration: 240,
        ease: "Cubic.easeIn",
        onComplete: () => {
          flyingStrip.destroy();
          if (result.valid) {
            this.handleValidReaction(handIndex, slotIndex, result);
          } else {
            this.handleInvalidReaction(handIndex, slotIndex, result);
          }
        }
      });
    }
    handleValidReaction(handIndex, slotIndex, result) {
      const slot = this.boardSlots[slotIndex];
      const sv = this.slotVisuals[slotIndex];
      this.validPlays++;
      this.streak++;
      this.score += result.scoreGained;
      this.ingotsClaimed++;
      this.turnsLeft = Math.max(0, this.turnsLeft - 1);
      this.turnNumber++;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      soundEngine.playPrecipitation(result.burnerBoosted);
      const precipScale = sv.hitZone.height * 0.62 / 318;
      sv.beaker.setTexture("beaker_precip_anim", 0).setScale(precipScale * 0.84);
      sv.beaker.play("beaker_precipitate");
      this.scoreText.setText(`Score: ${this.score}`);
      this.ingotsText.setText(`Ingots: ${this.ingotsClaimed}`);
      this.turnsText.setText(`Turns: ${this.turnsLeft}`);
      this.turnsText.setColor(this.turnsLeft <= 4 ? "#ff8470" : "#ffd97d");
      this.spawnCrystalLightBurst(sv.container.x, sv.container.y, result.solution.ingotTint, result.burnerBoosted);
      const ingot = this.add.image(sv.container.x, sv.container.y - 12, "metal_ingot").setScale(0.1).setTint(result.solution.ingotTint);
      this.fxContainer.add(ingot);
      this.tweens.add({
        targets: ingot,
        scale: 0.34,
        y: sv.container.y - 68,
        duration: 280,
        ease: "Back.easeOut",
        onComplete: () => {
          this.tweens.add({
            targets: ingot,
            x: this.ingotsText.x - 40,
            y: this.ingotsText.y,
            scale: 0.14,
            alpha: 0.2,
            duration: 420,
            ease: "Cubic.easeIn",
            onComplete: () => ingot.destroy()
          });
        }
      });
      const bonusTags = [];
      if (result.precisionBonus) bonusTags.push("PRECISION +75");
      if (result.burnerBoosted) bonusTags.push("\xD72 BURNER");
      const popLabel = `+${result.scoreGained}${bonusTags.length ? `
${bonusTags.join(" \u2022 ")}` : ""}`;
      this.spawnFloatingText(sv.container.x, sv.container.y - 44, popLabel, "#ffe57f");
      this.showEquationBanner(result.equation, "#ffe599");
      this.setProctorSpeech(result.reason);
      this.playerHand.splice(handIndex, 1);
      this.selectedHandIndex = -1;
      slot.solution = null;
      this.time.delayedCall(780, () => {
        sv.beaker.stop();
        sv.beaker.setTexture("beaker_solution");
        this.finishPlayerTurn();
      });
    }
    handleInvalidReaction(handIndex, slotIndex, result) {
      const sv = this.slotVisuals[slotIndex];
      this.invalidPlays++;
      this.streak = 0;
      this.turnsLeft = Math.max(0, this.turnsLeft - 2);
      this.turnNumber++;
      soundEngine.playInvalidFizzle();
      this.cameras.main.shake(140, 45e-4);
      const puff = this.add.particles(sv.container.x, sv.container.y - 10, "fx_smoke", {
        speed: { min: 25, max: 80 },
        angle: { min: 210, max: 330 },
        scale: { start: 0.5, end: 1.4 },
        alpha: { start: 0.7, end: 0 },
        lifespan: 650,
        quantity: 12,
        emitting: false
      });
      this.fxContainer.add(puff);
      puff.explode(12);
      this.time.delayedCall(700, () => puff.destroy());
      this.spawnFloatingText(sv.container.x, sv.container.y - 36, "NO REACTION!\n-1 Penalty Turn", "#ff8c7a");
      this.showEquationBanner(result.equation, "#ff9482");
      this.setProctorSpeech(`Penalty! ${result.reason}`);
      this.playerHand.splice(handIndex, 1);
      this.selectedHandIndex = -1;
      this.time.delayedCall(620, () => {
        this.finishPlayerTurn();
      });
    }
    finishPlayerTurn() {
      this.drawUpToHandLimit();
      this.rebuildHandVisuals();
      if (this.checkEndConditions()) {
        this.busy = false;
        this.layoutAll();
        this.refreshUI();
        return;
      }
      this.proctorTurnCounter++;
      for (const s of this.boardSlots) {
        if (s.acidTurns > 0) s.acidTurns--;
        if (s.burnerTurns > 0) s.burnerTurns--;
        if (!s.solution && this.proctorDeck.length > 0) {
          s.solution = this.proctorDeck.shift() ?? null;
        }
      }
      if (this.proctorTurnCounter % 3 === 0) {
        const candidates = this.boardSlots.filter((s) => s.solution !== null && s.acidTurns === 0);
        if (candidates.length > 0) {
          if (this.acidGuardActive) {
            this.acidGuardActive = false;
            soundEngine.playGuardShield();
            this.setProctorSpeech("Your Corrosion Guard deflected my Acid Spill!");
            this.showEquationBanner("Corrosion Guard Blocked Incoming Acid Spill!", "#7ee8fa");
          } else {
            const victim = candidates[Math.floor(Math.random() * candidates.length)];
            victim.acidTurns = 1;
            soundEngine.playAcidSizzle();
            const sv = this.slotVisuals[victim.index];
            this.spawnBurst(sv.container.x, sv.container.y, 8578613, 16);
            this.setProctorSpeech(`Acid Spill! ${victim.solution?.formula} is corroded and locked for 1 turn.`);
          }
        }
      }
      this.busy = false;
      this.layoutAll();
      this.refreshUI();
      this.checkEndConditions();
    }
    checkEndConditions() {
      const activeCount = this.boardSlots.filter((s) => s.solution !== null).length;
      const totalRemaining = this.proctorDeck.length + activeCount;
      if (totalRemaining === 0) {
        this.endDuel(true);
        return true;
      }
      if (this.turnsLeft <= 0 || this.playerHand.length === 0 && this.playerDeck.length === 0) {
        this.endDuel(false);
        return true;
      }
      return false;
    }
    endDuel(didWin) {
      this.screen = "gameover";
      this.victory = didWin;
      this.busy = false;
      this.selectedHandIndex = -1;
      this.burnerTargetingMode = false;
      if (didWin) {
        const turnBonus = this.turnsLeft * 50;
        this.score += turnBonus;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          saveBestScore(this.bestScore);
        }
        this.spawnCrystalLightBurst(this.viewW * 0.35, this.viewH * 0.42, 16767326, true);
        this.spawnCrystalLightBurst(this.viewW * 0.65, this.viewH * 0.42, 15267071, true);
      }
      soundEngine.playFanfare(didWin);
      const totalAttempts = Math.max(1, this.validPlays + this.invalidPlays);
      const accuracy = Math.round(this.validPlays / totalAttempts * 100);
      const grade = !didWin ? "C" : accuracy >= 90 && this.turnsLeft >= 4 ? "S" : accuracy >= 75 ? "A" : "B";
      const heading = this.gameOverContainer.getByName("goHeading");
      heading.setText(didWin ? "GUILD VICTORY!" : "DUEL EXPIRED");
      heading.setColor(didWin ? "#ffe07d" : "#ff9982");
      const stats = this.gameOverContainer.getByName("goStats");
      stats.setText(
        [
          `Final Score: ${this.score}   \u2022   Best: ${this.bestScore}`,
          `Ingots Claimed: ${this.ingotsClaimed} / ${TOTAL_SOLUTIONS}   \u2022   Guild Rank: ${grade}`,
          `Reaction Accuracy: ${accuracy}% (${this.validPlays} Valid / ${this.invalidPlays} Fizzled)`,
          didWin ? "All rival salt solutions displaced! The Guild honors your mastery." : "The Proctor\u2019s hourglass ran dry. Review the Reactivity Scroll and try again!"
        ].join("\n")
      );
      this.gameOverContainer.setVisible(true);
      this.layoutGameOverOverlay();
    }
    // ---------- Visual Feedback & Refresh ----------
    refreshUI() {
      const activeCount = this.boardSlots.filter((s) => s.solution !== null).length;
      const remaining = this.proctorDeck.length + activeCount;
      this.solutionsText.setText(`Solutions: ${remaining}/${TOTAL_SOLUTIONS}`);
      this.turnsText.setText(`Turns: ${this.turnsLeft}`);
      this.turnsText.setColor(this.turnsLeft <= 4 ? "#ff8470" : "#ffd97d");
      this.ingotsText.setText(`Ingots: ${this.ingotsClaimed}`);
      this.scoreText.setText(`Score: ${this.score}`);
      this.deckCountText.setText(`Metal Deck: ${this.playerDeck.length}`);
      this.guardCountText.setText(`\xD7${this.guardCharges}`);
      this.guardStatusText.setText(this.acidGuardActive ? "ARMED" : "");
      this.burnerCountText.setText(`\xD7${this.burnerCharges}`);
      if (this.burnerTargetingMode) {
        this.handPromptText.setText("Click any active Solution Beaker to ignite a \xD72 Bunsen Burner");
      } else if (this.selectedHandIndex >= 0 && this.playerHand[this.selectedHandIndex]) {
        const m = this.playerHand[this.selectedHandIndex];
        this.handPromptText.setText(`Selected ${m.name} (${m.symbol}) \u2014 Click a Solution Beaker to react!`);
      } else {
        const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
        this.handPromptText.setText(
          isTouch ? "Tap or drag a Metal Strip onto a Solution Beaker" : "Click or drag a Metal Strip onto a Solution Beaker (Tab: Reactivity Scroll)"
        );
      }
      this.boardSlots.forEach((slot, idx) => {
        const sv = this.slotVisuals[idx];
        if (!sv) return;
        const hasSol = slot.solution !== null;
        sv.beaker.setVisible(hasSol);
        sv.formulaText.setVisible(hasSol);
        sv.nameText.setVisible(hasSol);
        sv.targetBadge.setVisible(hasSol);
        sv.acidSprite.setVisible(hasSol && slot.acidTurns > 0);
        sv.statusBadge.setVisible(hasSol && slot.acidTurns > 0);
        sv.burnerSprite.setVisible(hasSol && slot.burnerTurns > 0);
        sv.burnerBadge.setVisible(hasSol && this.isSlotBurnerBoosted(idx));
        sv.liquidGlow.clear();
        if (hasSol && slot.solution) {
          sv.formulaText.setText(slot.solution.formula);
          sv.nameText.setText(slot.solution.name);
          sv.targetBadge.setText(
            slot.solution.isAcid ? `Displace: H\u207A` : `Displace: ${slot.solution.targetSymbol}`
          );
          sv.beaker.setTint(import_phaser2.default.Display.Color.Interpolate.ColorWithColor(
            import_phaser2.default.Display.Color.ValueToColor(16777215),
            import_phaser2.default.Display.Color.ValueToColor(slot.solution.liquidTint),
            100,
            48
          ).color);
          const glowR = sv.hitZone.width * 0.34;
          sv.liquidGlow.fillStyle(slot.solution.liquidTint, 0.24);
          sv.liquidGlow.fillCircle(0, 6, glowR);
        }
      });
      this.handVisuals.forEach((vis, i) => {
        const metal = this.playerHand[i];
        if (!metal) return;
        const selected = i === this.selectedHandIndex;
        this.drawHandCardFrame(vis, metal, selected);
        this.tweens.add({
          targets: vis.container,
          y: vis.baseY + (selected ? -16 : 0),
          duration: 130,
          ease: "Quad.easeOut"
        });
      });
      this.refreshSlotHighlights();
    }
    refreshSlotHighlights() {
      const showTarget = this.screen === "playing" && !this.busy && (this.selectedHandIndex >= 0 || this.burnerTargetingMode);
      this.boardSlots.forEach((slot, idx) => {
        const sv = this.slotVisuals[idx];
        if (!sv) return;
        sv.targetGlow.clear();
        if (!slot.solution) return;
        const w = sv.hitZone.width;
        const h = sv.hitZone.height;
        if (slot.acidTurns > 0) {
          sv.targetGlow.lineStyle(3, 8118328, 0.9);
          sv.targetGlow.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 13);
        } else if (showTarget) {
          const col = this.burnerTargetingMode ? 16755251 : 16770168;
          sv.targetGlow.lineStyle(3, col, 0.9);
          sv.targetGlow.strokeRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 14);
        }
      });
    }
    setProctorSpeech(msg) {
      this.proctorSpeechText.setText(`Proctor: "${msg}"`);
    }
    showEquationBanner(text, color) {
      this.equationBannerText.setText(text).setColor(color).setAlpha(1);
      this.redrawEquationBanner();
    }
    redrawEquationBanner() {
      this.equationBannerBg.clear();
      const txt = this.equationBannerText.text;
      if (!txt) return;
      const padX = 18;
      const padY = 6;
      const bw = Math.min(this.viewW - 40, this.equationBannerText.width + padX * 2);
      const bh = this.equationBannerText.height + padY * 2;
      this.equationBannerBg.fillStyle(1707526, 0.88);
      this.equationBannerBg.fillRoundedRect(
        this.equationBannerText.x - bw / 2,
        this.equationBannerText.y - bh / 2,
        bw,
        bh,
        8
      );
      this.equationBannerBg.lineStyle(1.5, 14265431, 0.8);
      this.equationBannerBg.strokeRoundedRect(
        this.equationBannerText.x - bw / 2,
        this.equationBannerText.y - bh / 2,
        bw,
        bh,
        8
      );
    }
    spawnCrystalLightBurst(x, y, ingotTint, boosted) {
      const ring1 = this.add.circle(x, y, 14, 16774064, 0.55).setStrokeStyle(3, 16767053, 1);
      const ring2 = this.add.circle(x, y, 10, 16777215, 0.35).setStrokeStyle(2, 15267071, 0.95);
      this.fxContainer.add([ring1, ring2]);
      this.tweens.add({
        targets: ring1,
        radius: boosted ? 115 : 88,
        alpha: 0,
        duration: 520,
        ease: "Cubic.easeOut",
        onComplete: () => ring1.destroy()
      });
      this.tweens.add({
        targets: ring2,
        radius: boosted ? 90 : 66,
        alpha: 0,
        duration: 420,
        delay: 70,
        ease: "Cubic.easeOut",
        onComplete: () => ring2.destroy()
      });
      const sparks = this.add.particles(x, y, "fx_spark", {
        speed: { min: 70, max: boosted ? 240 : 180 },
        angle: { min: 0, max: 360 },
        scale: { start: boosted ? 0.95 : 0.72, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 450, max: 820 },
        tint: [16769126, 16777215, 14938879, ingotTint],
        blendMode: "ADD",
        emitting: false
      });
      this.fxContainer.add(sparks);
      sparks.explode(boosted ? 36 : 24);
      const bubbles = this.add.particles(x, y + 10, "fx_bubble", {
        x: { min: -28, max: 28 },
        speedY: { min: -130, max: -55 },
        speedX: { min: -18, max: 18 },
        scale: { start: 0.45, end: 0.85 },
        alpha: { start: 0.9, end: 0 },
        lifespan: 720,
        tint: [16777215, 13103359, 16771491],
        emitting: false
      });
      this.fxContainer.add(bubbles);
      bubbles.explode(16);
      this.time.delayedCall(900, () => {
        sparks.destroy();
        bubbles.destroy();
      });
    }
    spawnBurst(x, y, color, count) {
      const p = this.add.particles(x, y, "fx_spark", {
        speed: { min: 55, max: 150 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.65, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 520,
        tint: [color, 16777215],
        blendMode: "ADD",
        emitting: false
      });
      this.fxContainer.add(p);
      p.explode(count);
      this.time.delayedCall(600, () => p.destroy());
    }
    spawnFloatingText(x, y, message, color) {
      const t = this.add.text(x, y, message, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color,
        stroke: "#1c0f06",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5);
      this.fxContainer.add(t);
      this.tweens.add({
        targets: t,
        y: y - 54,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-root",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#140c07",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, DuelScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    }
  });
  function getDuelScene() {
    try {
      const s = game.scene.getScene("DuelScene");
      return s && s.scene.isActive() ? s : null;
    } catch {
      return null;
    }
  }
  var handle = {
    get state() {
      const duel = getDuelScene();
      if (duel) {
        return duel.getStateSnapshot();
      }
      return {
        screen: "title",
        score: 0,
        bestScore: 0,
        lives: 16,
        maxTurns: 16,
        turnNumber: 1,
        solutionsRemaining: 10,
        totalSolutions: 10,
        ingotsClaimed: 0,
        streak: 0,
        validPlays: 0,
        invalidPlays: 0,
        acidGuardActive: false,
        guardCharges: 3,
        burnerCharges: 3,
        victory: false,
        player: {
          handSize: 0,
          deckRemaining: 0,
          selectedHandIndex: -1
        }
      };
    },
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds * 1e3 / steps;
      for (let i = 0; i < steps; i++) {
        game.step(performance.now() + i * dt, dt);
      }
    },
    pause() {
      const duel = getDuelScene();
      duel?.scene.pause();
    },
    resume() {
      const duel = getDuelScene();
      duel?.scene.resume();
    },
    startDuel() {
      getDuelScene()?.startDuel();
    },
    playMetalOnSlot(handIndex, slotIndex) {
      return getDuelScene()?.playMetalOnSlot(handIndex, slotIndex) ?? false;
    },
    toggleScroll() {
      getDuelScene()?.toggleScroll();
    },
    activateGuard() {
      return getDuelScene()?.activateCorrosionGuard() ?? false;
    },
    placeBurner(slotIndex) {
      return getDuelScene()?.placeBurnerOnSlot(slotIndex) ?? false;
    }
  };
  window.game = handle;
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTBwUExRQi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvRHVlbFNjZW5lLnRzIiwgIi4uL3NyYy9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgRHVlbFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRHVlbFNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzE0MGMwNycsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIER1ZWxTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuXG5mdW5jdGlvbiBnZXREdWVsU2NlbmUoKTogRHVlbFNjZW5lIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcyA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0R1ZWxTY2VuZScpO1xuICAgIHJldHVybiBzICYmIHMuc2NlbmUuaXNBY3RpdmUoKSA/IChzIGFzIER1ZWxTY2VuZSkgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuXG5jb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gIGdldCBzdGF0ZSgpIHtcbiAgICBjb25zdCBkdWVsID0gZ2V0RHVlbFNjZW5lKCk7XG4gICAgaWYgKGR1ZWwpIHtcbiAgICAgIHJldHVybiBkdWVsLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyBhcyBjb25zdCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDE2LFxuICAgICAgbWF4VHVybnM6IDE2LFxuICAgICAgdHVybk51bWJlcjogMSxcbiAgICAgIHNvbHV0aW9uc1JlbWFpbmluZzogMTAsXG4gICAgICB0b3RhbFNvbHV0aW9uczogMTAsXG4gICAgICBpbmdvdHNDbGFpbWVkOiAwLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgdmFsaWRQbGF5czogMCxcbiAgICAgIGludmFsaWRQbGF5czogMCxcbiAgICAgIGFjaWRHdWFyZEFjdGl2ZTogZmFsc2UsXG4gICAgICBndWFyZENoYXJnZXM6IDMsXG4gICAgICBidXJuZXJDaGFyZ2VzOiAzLFxuICAgICAgdmljdG9yeTogZmFsc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgaGFuZFNpemU6IDAsXG4gICAgICAgIGRlY2tSZW1haW5pbmc6IDAsXG4gICAgICAgIHNlbGVjdGVkSGFuZEluZGV4OiAtMSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICBjb25zdCBkdCA9IChzZWNvbmRzICogMTAwMCkgLyBzdGVwcztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGdhbWUuc3RlcChwZXJmb3JtYW5jZS5ub3coKSArIGkgKiBkdCwgZHQpO1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgY29uc3QgZHVlbCA9IGdldER1ZWxTY2VuZSgpO1xuICAgIGR1ZWw/LnNjZW5lLnBhdXNlKCk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkdWVsID0gZ2V0RHVlbFNjZW5lKCk7XG4gICAgZHVlbD8uc2NlbmUucmVzdW1lKCk7XG4gIH0sXG4gIHN0YXJ0RHVlbCgpOiB2b2lkIHtcbiAgICBnZXREdWVsU2NlbmUoKT8uc3RhcnREdWVsKCk7XG4gIH0sXG4gIHBsYXlNZXRhbE9uU2xvdChoYW5kSW5kZXg6IG51bWJlciwgc2xvdEluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4gZ2V0RHVlbFNjZW5lKCk/LnBsYXlNZXRhbE9uU2xvdChoYW5kSW5kZXgsIHNsb3RJbmRleCkgPz8gZmFsc2U7XG4gIH0sXG4gIHRvZ2dsZVNjcm9sbCgpOiB2b2lkIHtcbiAgICBnZXREdWVsU2NlbmUoKT8udG9nZ2xlU2Nyb2xsKCk7XG4gIH0sXG4gIGFjdGl2YXRlR3VhcmQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIGdldER1ZWxTY2VuZSgpPy5hY3RpdmF0ZUNvcnJvc2lvbkd1YXJkKCkgPz8gZmFsc2U7XG4gIH0sXG4gIHBsYWNlQnVybmVyKHNsb3RJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIGdldER1ZWxTY2VuZSgpPy5wbGFjZUJ1cm5lck9uU2xvdChzbG90SW5kZXgpID8/IGZhbHNlO1xuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBoYW5kbGU7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzE0MGMwNycpO1xuXG4gICAgY29uc3QgbG9hZGluZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAnUHJlcGFyaW5nIExhYm9yYXRvcnkgQmVuY2guLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmMmQzODgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX3RhYmxldG9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfdGFibGV0b3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9jdG9yX3BvcnRyYWl0JywgJ2Fzc2V0cy9zcHJpdGVzL3Byb2N0b3JfcG9ydHJhaXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZWFrZXJfc29sdXRpb24nLCAnYXNzZXRzL3Nwcml0ZXMvYmVha2VyX3NvbHV0aW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWV0YWxfc3RyaXAnLCAnYXNzZXRzL3Nwcml0ZXMvbWV0YWxfc3RyaXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidW5zZW5fYnVybmVyJywgJ2Fzc2V0cy9zcHJpdGVzL2J1bnNlbl9idXJuZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhY2lkX3NwaWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2FjaWRfc3BpbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3Jyb3Npb25fZ3VhcmQnLCAnYXNzZXRzL3Nwcml0ZXMvY29ycm9zaW9uX2d1YXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWV0YWxfaW5nb3QnLCAnYXNzZXRzL3Nwcml0ZXMvbWV0YWxfaW5nb3QucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2J1bnNlbl9idXJuZXJfYW5pbScsICdhc3NldHMvc3ByaXRlcy9idW5zZW5fYnVybmVyX2FuaW1fMngyLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdiZWFrZXJfcHJlY2lwX2FuaW0nLCAnYXNzZXRzL3Nwcml0ZXMvYmVha2VyX3ByZWNpcF9hbmltXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxvYWRpbmdUZXh0LmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gR2VuZXJhdGUgY3Jpc3AgcmV1c2FibGUgcGFydGljbGUgdGV4dHVyZXMgb25jZVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X3NwYXJrJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgNSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC44NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgxNiwgMCwgMTksIDEzLCAxMywgMTMpO1xuICAgICAgZy5maWxsVHJpYW5nbGUoMTYsIDMyLCAxOSwgMTksIDEzLCAxOSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgwLCAxNiwgMTMsIDEzLCAxMywgMTkpO1xuICAgICAgZy5maWxsVHJpYW5nbGUoMzIsIDE2LCAxOSwgMTMsIDE5LCAxOSk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnZnhfc3BhcmsnLCAzMiwgMzIpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZnhfYnViYmxlJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuOSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4yNSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTIsIDEyLCA5KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKDEyLCAxMiwgOSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZSg5LCA4LCAyLjUpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ2Z4X2J1YmJsZScsIDI0LCAyNCk7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdmeF9zbW9rZScpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4OWNhM2FmLCAwLjU1KTtcbiAgICAgIGcuZmlsbENpcmNsZSgxNiwgMTYsIDE0KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdmeF9zbW9rZScsIDMyLCAzMik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICAvLyBSZWdpc3RlciBzcHJpdGVzaGVldCBhbmltYXRpb25zIHNhZmVseSAocGVyc2lzdCBhY3Jvc3MgcmVzdGFydHMpXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYnVybmVyX2ZsaWNrZXInKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdidXJuZXJfZmxpY2tlcicsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnYnVuc2VuX2J1cm5lcl9hbmltJywgeyBzdGFydDogMCwgZW5kOiAzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDgsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdiZWFrZXJfcHJlY2lwaXRhdGUnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdiZWFrZXJfcHJlY2lwaXRhdGUnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2JlYWtlcl9wcmVjaXBfYW5pbScsIHsgc3RhcnQ6IDAsIGVuZDogMjIgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTQsXG4gICAgICAgIHJlcGVhdDogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGxhdW5jaCA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmlzQWN0aXZlKCdCb290U2NlbmUnKSkge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdEdWVsU2NlbmUnKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICB2b2lkIFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA0NTApKSxcbiAgICAgIF0pLnRoZW4obGF1bmNoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgbGF1bmNoKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQUNUSVZJVFlfU0VSSUVTLFxuICBjcmVhdGVQbGF5ZXJEZWNrLFxuICBjcmVhdGVQcm9jdG9yRGVjayxcbiAgZXZhbHVhdGVEaXNwbGFjZW1lbnQsXG59IGZyb20gJy4uL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBzb3VuZEVuZ2luZSB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRCZXN0U2NvcmUsIHNhdmVCZXN0U2NvcmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBCb2FyZFNsb3RTdGF0ZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1ldGFsQ2FyZERlZixcbiAgU29sdXRpb25DYXJkRGVmLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IE1BWF9UVVJOUyA9IDE2O1xuY29uc3QgQk9BUkRfU0xPVF9DT1VOVCA9IDQ7XG5jb25zdCBIQU5EX0xJTUlUID0gNTtcbmNvbnN0IFRPVEFMX1NPTFVUSU9OUyA9IDEwO1xuXG5pbnRlcmZhY2UgU2xvdFZpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgYmFzZVBsYXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRhcmdldEdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGlxdWlkR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiZWFrZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGFjaWRTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYnVybmVyU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBmb3JtdWxhVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdGFyZ2V0QmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdGF0dXNCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJ1cm5lckJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIEhhbmRDYXJkVmlzdWFsIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBmb2lsU3dlZXA6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3RyaXA6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc3ltYm9sVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdGllclRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBiYXNlWDogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xuICBjYXJkV2lkdGg6IG51bWJlcjtcbiAgY2FyZEhlaWdodDogbnVtYmVyO1xuICBjYXJkSW5kZXg6IG51bWJlcjtcbiAgc2hpbW1lclBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBEdWVsU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0dXJuc0xlZnQgPSBNQVhfVFVSTlM7XG4gIHByaXZhdGUgdHVybk51bWJlciA9IDE7XG4gIHByaXZhdGUgaW5nb3RzQ2xhaW1lZCA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB2YWxpZFBsYXlzID0gMDtcbiAgcHJpdmF0ZSBpbnZhbGlkUGxheXMgPSAwO1xuICBwcml2YXRlIHZpY3RvcnkgPSBmYWxzZTtcblxuICBwcml2YXRlIHByb2N0b3JEZWNrOiBTb2x1dGlvbkNhcmREZWZbXSA9IFtdO1xuICBwcml2YXRlIHBsYXllckRlY2s6IE1ldGFsQ2FyZERlZltdID0gW107XG4gIHByaXZhdGUgcGxheWVySGFuZDogTWV0YWxDYXJkRGVmW10gPSBbXTtcbiAgcHJpdmF0ZSBib2FyZFNsb3RzOiBCb2FyZFNsb3RTdGF0ZVtdID0gW107XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZEhhbmRJbmRleCA9IC0xO1xuICBwcml2YXRlIGJ1cm5lclRhcmdldGluZ01vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY2lkR3VhcmRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBndWFyZENoYXJnZXMgPSAzO1xuICBwcml2YXRlIGJ1cm5lckNoYXJnZXMgPSAzO1xuICBwcml2YXRlIGJ1c3kgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY3JvbGxWaXNpYmxlID0gZmFsc2U7XG4gIHByaXZhdGUgcHJvY3RvclR1cm5Db3VudGVyID0gMDtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSB1aVNjYWxlID0gMTtcblxuICAvLyBTY2VuZSBkaXNwbGF5IGxheWVyc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYW1iaWVudER1c3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJvYXJkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoYW5kQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmeENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2Nyb2xsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2FtZU92ZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEhVRCByZWZlcmVuY2VzXG4gIHByaXZhdGUgcHJvY3RvclBvcnRyYWl0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByb2N0b3JTcGVlY2hUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXF1YXRpb25CYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlcXVhdGlvbkJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzb2x1dGlvbnNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHVybnNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaW5nb3RzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRlY2tDb3VudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGd1YXJkQ291bnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ3VhcmRTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnVybmVyQ291bnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnVybmVyQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ3VhcmRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoYW5kUHJvbXB0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIER5bmFtaWMgdmlzdWFsIHBvb2xzXG4gIHByaXZhdGUgc2xvdFZpc3VhbHM6IFNsb3RWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGhhbmRWaXN1YWxzOiBIYW5kQ2FyZFZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBrZXlIYW5kbGVyPzogKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIHNoaW1tZXJUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignRHVlbFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50dXJuc0xlZnQgPSBNQVhfVFVSTlM7XG4gICAgdGhpcy50dXJuTnVtYmVyID0gMTtcbiAgICB0aGlzLmluZ290c0NsYWltZWQgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnZhbGlkUGxheXMgPSAwO1xuICAgIHRoaXMuaW52YWxpZFBsYXlzID0gMDtcbiAgICB0aGlzLnZpY3RvcnkgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkSGFuZEluZGV4ID0gLTE7XG4gICAgdGhpcy5idXJuZXJUYXJnZXRpbmdNb2RlID0gZmFsc2U7XG4gICAgdGhpcy5hY2lkR3VhcmRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmd1YXJkQ2hhcmdlcyA9IDM7XG4gICAgdGhpcy5idXJuZXJDaGFyZ2VzID0gMztcbiAgICB0aGlzLmJ1c3kgPSBmYWxzZTtcbiAgICB0aGlzLnNjcm9sbFZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnByb2N0b3JUdXJuQ291bnRlciA9IDA7XG4gICAgdGhpcy5zbG90VmlzdWFscyA9IFtdO1xuICAgIHRoaXMuaGFuZFZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnNoaW1tZXJUaW1lID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgdGhpcy52aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzE0MGMwNycpO1xuXG4gICAgLy8gSHlkcmF0ZSBiZXN0IHNjb3JlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIHZvaWQgbG9hZEJlc3RTY29yZSgpLnRoZW4oKGJlc3QpID0+IHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIGJlc3QpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCB0YWJsZXRvcFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMiwgJ2xhYl90YWJsZXRvcCcpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gU3VidGxlIGZsb2F0aW5nIHdhcm0gYWxjaGVtaWNhbCBkdXN0IG1vdGVzXG4gICAgdGhpcy5hbWJpZW50RHVzdCA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAnZnhfc3BhcmsnLCB7XG4gICAgICB4OiB7IG1pbjogNDAsIG1heDogTWF0aC5tYXgoODAsIHRoaXMudmlld1cgLSA0MCkgfSxcbiAgICAgIHk6IHsgbWluOiA0MCwgbWF4OiBNYXRoLm1heCg4MCwgdGhpcy52aWV3SCAtIDQwKSB9LFxuICAgICAgbGlmZXNwYW46IDQ1MDAsXG4gICAgICBzcGVlZFk6IHsgbWluOiAtMTIsIG1heDogLTQgfSxcbiAgICAgIHNwZWVkWDogeyBtaW46IC02LCBtYXg6IDYgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjE0LCBlbmQ6IDAuMDIgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjI1LCBlbmQ6IDAgfSxcbiAgICAgIHRpbnQ6IFsweGZmZDg2YiwgMHhmNWUyYTgsIDB4ZDllY2ZmXSxcbiAgICAgIGZyZXF1ZW5jeTogMjYwLFxuICAgICAgcXVhbnRpdHk6IDEsXG4gICAgfSk7XG4gICAgdGhpcy5hbWJpZW50RHVzdC5zZXREZXB0aCgxKTtcblxuICAgIC8vIE9yZGVyZWQgbGF5ZXJzXG4gICAgdGhpcy5ib2FyZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5oYW5kQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5meENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5zY3JvbGxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNzApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU2V0dXAgaW5pdGlhbCBwcmV2aWV3IGR1ZWwgc3RhdGUgc28gbGl2ZSB0YWJsZXRvcCBsb29rcyByaWNoIGJlaGluZCBUaXRsZSBTY3JlZW5cbiAgICB0aGlzLnNldHVwTmV3RHVlbFN0YXRlKCk7XG4gICAgdGhpcy5idWlsZEhVRCgpO1xuICAgIHRoaXMuYnVpbGRCb2FyZFNsb3RzKCk7XG4gICAgdGhpcy5idWlsZFNjcm9sbE92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gICAgdGhpcy5idWlsZEdhbWVPdmVyT3ZlcmxheSgpO1xuICAgIHRoaXMucmVidWlsZEhhbmRWaXN1YWxzKCk7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuXG4gICAgLy8gVW5sb2NrIGF1ZGlvIG9uIGZpcnN0IHBvaW50ZXIgaW50ZXJhY3Rpb25cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemUgaGFuZGxlciAoY2xlYW5lZCB1cCBvbiBzaHV0ZG93bilcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudmlld1cgPSBnYW1lU2l6ZS53aWR0aDtcbiAgICAgIHRoaXMudmlld0ggPSBnYW1lU2l6ZS5oZWlnaHQ7XG4gICAgICB0aGlzLmxheW91dEFsbCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzIGZvciBhY2Nlc3NpYmlsaXR5ICYgc3BlZWRcbiAgICB0aGlzLmtleUhhbmRsZXIgPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0RHVlbCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnJlc3RhcnREdWVsKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdUYWInKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudG9nZ2xlU2Nyb2xsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAodGhpcy5zY3JvbGxWaXNpYmxlKSB7XG4gICAgICAgICAgdGhpcy50b2dnbGVTY3JvbGwoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkSGFuZEluZGV4ID0gLTE7XG4gICAgICAgICAgdGhpcy5idXJuZXJUYXJnZXRpbmdNb2RlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5idXN5IHx8IHRoaXMuc2Nyb2xsVmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgICBpZiAoZXYua2V5ID49ICcxJyAmJiBldi5rZXkgPD0gJzUnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHBhcnNlSW50KGV2LmtleSwgMTApIC0gMTtcbiAgICAgICAgaWYgKGlkeCA8IHRoaXMucGxheWVySGFuZC5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdEhhbmRDYXJkKGlkeCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdnJykge1xuICAgICAgICB0aGlzLmFjdGl2YXRlQ29ycm9zaW9uR3VhcmQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdiJykge1xuICAgICAgICB0aGlzLnRvZ2dsZUJ1cm5lck1vZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdxJykge1xuICAgICAgICB0aGlzLmhhbmRsZVNsb3RDbGljaygwKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICd3Jykge1xuICAgICAgICB0aGlzLmhhbmRsZVNsb3RDbGljaygxKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdlJykge1xuICAgICAgICB0aGlzLmhhbmRsZVNsb3RDbGljaygyKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdyJykge1xuICAgICAgICB0aGlzLmhhbmRsZVNsb3RDbGljaygzKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtleUhhbmRsZXIpIHtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLnNoaW1tZXJUaW1lICs9IGR0O1xuXG4gICAgLy8gQW5pbWF0ZSBtZXRhbGxpYyBmb2lsIGRpYWdvbmFsIHNoaW1tZXIgYWNyb3NzIGhhbmQgY2FyZHNcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5oYW5kVmlzdWFscykge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGNhcmQuY2FyZEluZGV4ID09PSB0aGlzLnNlbGVjdGVkSGFuZEluZGV4O1xuICAgICAgY29uc3Qgc3BlZWQgPSBpc1NlbGVjdGVkID8gMi40IDogMC45O1xuICAgICAgY29uc3QgY3ljbGUgPSAoKHRoaXMuc2hpbW1lclRpbWUgKiBzcGVlZCArIGNhcmQuc2hpbW1lclBoYXNlKSAlIDMuMik7XG4gICAgICBjYXJkLmZvaWxTd2VlcC5jbGVhcigpO1xuICAgICAgaWYgKGN5Y2xlIDwgMS4xNSkge1xuICAgICAgICBjb25zdCB0ID0gY3ljbGUgLyAxLjE1O1xuICAgICAgICBjb25zdCB3ID0gY2FyZC5jYXJkV2lkdGg7XG4gICAgICAgIGNvbnN0IGggPSBjYXJkLmNhcmRIZWlnaHQ7XG4gICAgICAgIGNvbnN0IHN3ZWVwWCA9IC13ICogMC44ICsgdCAqICh3ICogMS45KTtcbiAgICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAoaXNTZWxlY3RlZCA/IDAuNTUgOiAwLjI4KTtcbiAgICAgICAgY2FyZC5mb2lsU3dlZXAuZmlsbFN0eWxlKGlzU2VsZWN0ZWQgPyAweGZmZjNiMCA6IDB4ZmZmZmZmLCBhbHBoYSk7XG4gICAgICAgIGNhcmQuZm9pbFN3ZWVwLmJlZ2luUGF0aCgpO1xuICAgICAgICBjYXJkLmZvaWxTd2VlcC5tb3ZlVG8oTWF0aC5tYXgoLXcgLyAyICsgNCwgc3dlZXBYIC0gMTgpLCAtaCAvIDIgKyA0KTtcbiAgICAgICAgY2FyZC5mb2lsU3dlZXAubGluZVRvKE1hdGgubWluKHcgLyAyIC0gNCwgc3dlZXBYICsgMTApLCAtaCAvIDIgKyA0KTtcbiAgICAgICAgY2FyZC5mb2lsU3dlZXAubGluZVRvKE1hdGgubWluKHcgLyAyIC0gNCwgc3dlZXBYIC0gMTgpLCBoIC8gMiAtIDQpO1xuICAgICAgICBjYXJkLmZvaWxTd2VlcC5saW5lVG8oTWF0aC5tYXgoLXcgLyAyICsgNCwgc3dlZXBYIC0gNDYpLCBoIC8gMiAtIDQpO1xuICAgICAgICBjYXJkLmZvaWxTd2VlcC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY2FyZC5mb2lsU3dlZXAuZmlsbFBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFB1YmxpYyBBUEkgZm9yIHdpbmRvdy5nYW1lIC0tLS0tLS0tLS1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWN0aXZlQm9hcmRTb2x1dGlvbnMgPSB0aGlzLmJvYXJkU2xvdHMuZmlsdGVyKChzKSA9PiBzLnNvbHV0aW9uICE9PSBudWxsKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBsaXZlczogdGhpcy50dXJuc0xlZnQsXG4gICAgICBtYXhUdXJuczogTUFYX1RVUk5TLFxuICAgICAgdHVybk51bWJlcjogdGhpcy50dXJuTnVtYmVyLFxuICAgICAgc29sdXRpb25zUmVtYWluaW5nOiB0aGlzLnByb2N0b3JEZWNrLmxlbmd0aCArIGFjdGl2ZUJvYXJkU29sdXRpb25zLFxuICAgICAgdG90YWxTb2x1dGlvbnM6IFRPVEFMX1NPTFVUSU9OUyxcbiAgICAgIGluZ290c0NsYWltZWQ6IHRoaXMuaW5nb3RzQ2xhaW1lZCxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICB2YWxpZFBsYXlzOiB0aGlzLnZhbGlkUGxheXMsXG4gICAgICBpbnZhbGlkUGxheXM6IHRoaXMuaW52YWxpZFBsYXlzLFxuICAgICAgYWNpZEd1YXJkQWN0aXZlOiB0aGlzLmFjaWRHdWFyZEFjdGl2ZSxcbiAgICAgIGd1YXJkQ2hhcmdlczogdGhpcy5ndWFyZENoYXJnZXMsXG4gICAgICBidXJuZXJDaGFyZ2VzOiB0aGlzLmJ1cm5lckNoYXJnZXMsXG4gICAgICB2aWN0b3J5OiB0aGlzLnZpY3RvcnksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgaGFuZFNpemU6IHRoaXMucGxheWVySGFuZC5sZW5ndGgsXG4gICAgICAgIGRlY2tSZW1haW5pbmc6IHRoaXMucGxheWVyRGVjay5sZW5ndGgsXG4gICAgICAgIHNlbGVjdGVkSGFuZEluZGV4OiB0aGlzLnNlbGVjdGVkSGFuZEluZGV4LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RHVlbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgIHNvdW5kRW5naW5lLnBsYXlDYXJkRHJhdygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNjcm9sbFZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnNjcm9sbENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNldFByb2N0b3JTcGVlY2goJ1Nob3cgbWUgeW91ciBtYXN0ZXJ5IG9mIHRoZSBBY3Rpdml0eSBTZXJpZXMuIERpc3BsYWNlIGFsbCAxMCBzb2x1dGlvbnMhJyk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0RHVlbCgpOiB2b2lkIHtcbiAgICBzb3VuZEVuZ2luZS51bmxvY2soKTtcbiAgICBzb3VuZEVuZ2luZS5wbGF5Q2FyZERyYXcoKTtcbiAgICB0aGlzLnNldHVwTmV3RHVlbFN0YXRlKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2Nyb2xsVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2Nyb2xsQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucmVidWlsZEhhbmRWaXN1YWxzKCk7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcbiAgICB0aGlzLnNldFByb2N0b3JTcGVlY2goJ0EgZnJlc2ggYmVuY2ggb2Ygc2FsdCBzb2x1dGlvbnMhIENob29zZSB5b3VyIG1ldGFsIHN0cmlwcyB3aXNlbHkuJyk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWV0YWxPblNsb3QoaGFuZEluZGV4OiBudW1iZXIsIHNsb3RJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGhhbmRJbmRleCA8IDAgfHwgaGFuZEluZGV4ID49IHRoaXMucGxheWVySGFuZC5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoc2xvdEluZGV4IDwgMCB8fCBzbG90SW5kZXggPj0gdGhpcy5ib2FyZFNsb3RzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmJvYXJkU2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoIXNsb3Quc29sdXRpb24gfHwgc2xvdC5hY2lkVHVybnMgPiAwKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA9IGhhbmRJbmRleDtcbiAgICB0aGlzLmV4ZWN1dGVSZWFjdGlvbihoYW5kSW5kZXgsIHNsb3RJbmRleCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU2Nyb2xsKCk6IHZvaWQge1xuICAgIHNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgIHNvdW5kRW5naW5lLnBsYXlDYXJkU2VsZWN0KCk7XG4gICAgdGhpcy5zY3JvbGxWaXNpYmxlID0gIXRoaXMuc2Nyb2xsVmlzaWJsZTtcbiAgICB0aGlzLnNjcm9sbENvbnRhaW5lci5zZXRWaXNpYmxlKHRoaXMuc2Nyb2xsVmlzaWJsZSk7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVDb3Jyb3Npb25HdWFyZCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3kpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5ndWFyZENoYXJnZXMgPD0gMCkge1xuICAgICAgdGhpcy5zZXRQcm9jdG9yU3BlZWNoKCdZb3VyIENvcnJvc2lvbiBHdWFyZCBjaGFyZ2VzIGFyZSBkZXBsZXRlZC4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBzb3VuZEVuZ2luZS51bmxvY2soKTtcbiAgICBjb25zdCBjb3Jyb2RlZFNsb3RzID0gdGhpcy5ib2FyZFNsb3RzLmZpbHRlcigocykgPT4gcy5hY2lkVHVybnMgPiAwKTtcbiAgICBpZiAoY29ycm9kZWRTbG90cy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmd1YXJkQ2hhcmdlcy0tO1xuICAgICAgc291bmRFbmdpbmUucGxheUd1YXJkU2hpZWxkKCk7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgY29ycm9kZWRTbG90cykge1xuICAgICAgICBzLmFjaWRUdXJucyA9IDA7XG4gICAgICAgIGNvbnN0IHZpcyA9IHRoaXMuc2xvdFZpc3VhbHNbcy5pbmRleF07XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh2aXMuY29udGFpbmVyLngsIHZpcy5jb250YWluZXIueSwgMHg1MmM0ZmYsIDE4KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2V0UHJvY3RvclNwZWVjaCgnQ29ycm9zaW9uIEd1YXJkIG5ldXRyYWxpemVkIHRoZSBBY2lkIFNwaWxsISBUaGUgc2xvdCBpcyBvcGVuLicpO1xuICAgICAgdGhpcy5zaG93RXF1YXRpb25CYW5uZXIoJ0FjaWQgU3BpbGwgTmV1dHJhbGl6ZWQgXHUyMDE0IENlcmFtaWMgR3VhcmQgUmVzdG9yZWQgU2xvdCEnLCAnIzdlZThmYScpO1xuICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjaWRHdWFyZEFjdGl2ZSkge1xuICAgICAgdGhpcy5zZXRQcm9jdG9yU3BlZWNoKCdZb3VyIENvcnJvc2lvbiBHdWFyZCB3YXJkIGlzIGFscmVhZHkgYXJtZWQuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5ndWFyZENoYXJnZXMtLTtcbiAgICB0aGlzLmFjaWRHdWFyZEFjdGl2ZSA9IHRydWU7XG4gICAgc291bmRFbmdpbmUucGxheUd1YXJkU2hpZWxkKCk7XG4gICAgdGhpcy5zZXRQcm9jdG9yU3BlZWNoKCdDb3Jyb3Npb24gR3VhcmQgYXJtZWQhIFRoZSBuZXh0IEFjaWQgU3BpbGwgd2lsbCBiZSBkZWZsZWN0ZWQuJyk7XG4gICAgdGhpcy5zaG93RXF1YXRpb25CYW5uZXIoJ0NvcnJvc2lvbiBHdWFyZCBBcm1lZCBcdTIwMTQgTmV4dCBBY2lkIFNwaWxsIEJsb2NrZWQhJywgJyM3ZWU4ZmEnKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHBsYWNlQnVybmVyT25TbG90KHNsb3RJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuYnVybmVyQ2hhcmdlcyA8PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuYm9hcmRTbG90c1tzbG90SW5kZXhdO1xuICAgIGlmICghc2xvdCB8fCAhc2xvdC5zb2x1dGlvbikgcmV0dXJuIGZhbHNlO1xuXG4gICAgc291bmRFbmdpbmUudW5sb2NrKCk7XG4gICAgc291bmRFbmdpbmUucGxheUJ1cm5lcklnbml0ZSgpO1xuICAgIHRoaXMuYnVybmVyQ2hhcmdlcy0tO1xuICAgIHNsb3QuYnVybmVyVHVybnMgPSAzO1xuICAgIHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSA9IGZhbHNlO1xuXG4gICAgY29uc3QgdmlzID0gdGhpcy5zbG90VmlzdWFsc1tzbG90SW5kZXhdO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh2aXMuY29udGFpbmVyLngsIHZpcy5jb250YWluZXIueSArIDE4LCAweGZmYWEzMywgMTQpO1xuICAgIHRoaXMuc2V0UHJvY3RvclNwZWVjaCgnQnVuc2VuIEJ1cm5lciBpZ25pdGVkISBUaGVybWFsIGVuZXJneSBkb3VibGVzIGNyeXN0YWwgc2NvcmUgb24gJiBiZXNpZGUgaXQuJyk7XG4gICAgdGhpcy5zaG93RXF1YXRpb25CYW5uZXIoYEJ1bnNlbiBCdXJuZXIgTGl0IG9uICR7c2xvdC5zb2x1dGlvbi5mb3JtdWxhfSBcdTIwMTQgXHUwMEQ3MiBSZWFjdGlvbiBTY29yZSFgLCAnI2ZmY2M2NicpO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIENvcmUgRHVlbCBTZXR1cCAtLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzZXR1cE5ld0R1ZWxTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnR1cm5zTGVmdCA9IE1BWF9UVVJOUztcbiAgICB0aGlzLnR1cm5OdW1iZXIgPSAxO1xuICAgIHRoaXMuaW5nb3RzQ2xhaW1lZCA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudmFsaWRQbGF5cyA9IDA7XG4gICAgdGhpcy5pbnZhbGlkUGxheXMgPSAwO1xuICAgIHRoaXMudmljdG9yeSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRIYW5kSW5kZXggPSAtMTtcbiAgICB0aGlzLmJ1cm5lclRhcmdldGluZ01vZGUgPSBmYWxzZTtcbiAgICB0aGlzLmFjaWRHdWFyZEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZ3VhcmRDaGFyZ2VzID0gMztcbiAgICB0aGlzLmJ1cm5lckNoYXJnZXMgPSAzO1xuICAgIHRoaXMuYnVzeSA9IGZhbHNlO1xuICAgIHRoaXMucHJvY3RvclR1cm5Db3VudGVyID0gMDtcblxuICAgIHRoaXMucHJvY3RvckRlY2sgPSBjcmVhdGVQcm9jdG9yRGVjaygpO1xuICAgIHRoaXMucGxheWVyRGVjayA9IGNyZWF0ZVBsYXllckRlY2soKTtcbiAgICB0aGlzLnBsYXllckhhbmQgPSBbXTtcbiAgICB0aGlzLmJvYXJkU2xvdHMgPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQk9BUkRfU0xPVF9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCBuZXh0U29sID0gdGhpcy5wcm9jdG9yRGVjay5zaGlmdCgpID8/IG51bGw7XG4gICAgICB0aGlzLmJvYXJkU2xvdHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBzb2x1dGlvbjogbmV4dFNvbCxcbiAgICAgICAgYWNpZFR1cm5zOiAwLFxuICAgICAgICBidXJuZXJUdXJuczogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1VwVG9IYW5kTGltaXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1VwVG9IYW5kTGltaXQoKTogdm9pZCB7XG4gICAgd2hpbGUgKHRoaXMucGxheWVySGFuZC5sZW5ndGggPCBIQU5EX0xJTUlUICYmIHRoaXMucGxheWVyRGVjay5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjYXJkID0gdGhpcy5wbGF5ZXJEZWNrLnNoaWZ0KCk7XG4gICAgICBpZiAoY2FyZCkgdGhpcy5wbGF5ZXJIYW5kLnB1c2goY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc1Nsb3RCdXJuZXJCb29zdGVkKHNsb3RJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJvYXJkU2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLmJvYXJkU2xvdHNbaV0uYnVybmVyVHVybnMgPiAwICYmIE1hdGguYWJzKGkgLSBzbG90SW5kZXgpIDw9IDEpIHtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gVUkgQ29uc3RydWN0aW9uIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIGJ1aWxkSFVEKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIC8vIFRvcCBiYXIgYmFja2luZyBwbGF0ZVxuICAgIGNvbnN0IHRvcEJhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXROYW1lKCd0b3BCYXJCZycpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0b3BCYXJCZyk7XG5cbiAgICAvLyBQcm9jdG9yIHBvcnRyYWl0IGZyYW1lICsgcG9ydHJhaXRcbiAgICBjb25zdCBwcm9jdG9yRnJhbWUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ3Byb2N0b3JGcmFtZScpO1xuICAgIHRoaXMucHJvY3RvclBvcnRyYWl0ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncHJvY3Rvcl9wb3J0cmFpdCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41NilcbiAgICAgIC5zZXROYW1lKCdwcm9jdG9yUG9ydHJhaXQnKTtcblxuICAgIC8vIFN1YnRsZSBpZGxlIGJyZWF0aGluZyB0d2VlbiBvbiBQcm9jdG9yXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucHJvY3RvclBvcnRyYWl0LFxuICAgICAgeTogJys9MicsXG4gICAgICBkdXJhdGlvbjogMTgwMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IC0xLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMucHJvY3RvclNwZWVjaFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTZWxlY3QgYSBNZXRhbCBTdHJpcCBhbmQgZHJvcCBpdCBpbnRvIGEgU2FsdCBTb2x1dGlvbi4nLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNmNWU4Y2MnLFxuICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDM0MCB9LFxuICAgIH0pO1xuXG4gICAgLy8gU3RhdCBwaWxsc1xuICAgIHRoaXMuc29sdXRpb25zVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NvbHV0aW9uczogMTAvMTAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzljZTZmZicsXG4gICAgfSk7XG5cbiAgICB0aGlzLnR1cm5zVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1R1cm5zOiAxNicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZkOTdkJyxcbiAgICB9KTtcblxuICAgIHRoaXMuaW5nb3RzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0luZ290czogMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZlOGEzJyxcbiAgICB9KTtcblxuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU2NvcmU6IDAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgfSk7XG5cbiAgICAvLyBSZWFjdGl2aXR5IFNjcm9sbCB0b2dnbGUgYnV0dG9uXG4gICAgY29uc3Qgc2Nyb2xsQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ3Njcm9sbEJ0bkJnJyk7XG4gICAgY29uc3Qgc2Nyb2xsQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUmVhY3Rpdml0eSBTY3JvbGwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMjkxODA4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCdzY3JvbGxCdG5UZXh0Jyk7XG4gICAgY29uc3Qgc2Nyb2xsQnRuSGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTUyLCAzNiwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0TmFtZSgnc2Nyb2xsQnRuSGl0Jyk7XG4gICAgc2Nyb2xsQnRuSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMudG9nZ2xlU2Nyb2xsKCkpO1xuXG4gICAgLy8gTXV0ZSBidXR0b25cbiAgICBjb25zdCBtdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ211dGVCdG5CZycpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NvdW5kOiBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmMmQzODgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBtdXRlQnRuSGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgOTIsIDM2LCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXROYW1lKCdtdXRlQnRuSGl0Jyk7XG4gICAgbXV0ZUJ0bkhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZEVuZ2luZS51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmRFbmdpbmUudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ1NvdW5kOiBPRkYnIDogJ1NvdW5kOiBPTicpO1xuICAgIH0pO1xuXG4gICAgLy8gRXF1YXRpb24gLyBSZWFjdGlvbiBGZWVkYmFjayBCYW5uZXIgKGp1c3QgYmVsb3cgdG9wIGJhcilcbiAgICB0aGlzLmVxdWF0aW9uQmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZXF1YXRpb25CYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlNTk5JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIExlZnQgQmVuY2ggR2VhciBCdXR0b25zOiBDb3Jyb3Npb24gR3VhcmQsIEJ1bnNlbiBCdXJuZXIsIFJlZHJhdyBIYW5kXG4gICAgdGhpcy5ndWFyZEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBndWFyZEljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY29ycm9zaW9uX2d1YXJkJykuc2V0T3JpZ2luKDAuNSkuc2V0TmFtZSgnZ3VhcmRJY29uJyk7XG4gICAgY29uc3QgZ3VhcmRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ29ycm9zaW9uXFxuR3VhcmQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZDlmMWZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ2d1YXJkTGFiZWwnKTtcbiAgICB0aGlzLmd1YXJkQ291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTAwRDczJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk3ZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ3VhcmRTdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjN2VlOGZhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgZ3VhcmRIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA5NiwgOTIsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldE5hbWUoJ2d1YXJkSGl0Jyk7XG4gICAgZ3VhcmRIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5hY3RpdmF0ZUNvcnJvc2lvbkd1YXJkKCkpO1xuXG4gICAgdGhpcy5idXJuZXJCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYnVybmVySWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdidW5zZW5fYnVybmVyJykuc2V0T3JpZ2luKDAuNSwgMC42OCkuc2V0TmFtZSgnYnVybmVySWNvbicpO1xuICAgIGNvbnN0IGJ1cm5lckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCdW5zZW5cXG5CdXJuZXIgXHUwMEQ3MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmUyYTgnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnYnVybmVyTGFiZWwnKTtcbiAgICB0aGlzLmJ1cm5lckNvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUwMEQ3MycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmQ5N2QnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBidXJuZXJIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA5NiwgOTIsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldE5hbWUoJ2J1cm5lckhpdCcpO1xuICAgIGJ1cm5lckhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZUJ1cm5lck1vZGUoKSk7XG5cbiAgICAvLyBSZWRyYXcgSGFuZCBidXR0b25cbiAgICBjb25zdCByZWRyYXdCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgncmVkcmF3QnRuQmcnKTtcbiAgICBjb25zdCByZWRyYXdMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ3ljbGUgSGFuZFxcbigtMSBUdXJuKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGQ1YjcnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgncmVkcmF3TGFiZWwnKTtcbiAgICBjb25zdCByZWRyYXdIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA5NiwgNDgsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldE5hbWUoJ3JlZHJhd0hpdCcpO1xuICAgIHJlZHJhd0hpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmN5Y2xlSGFuZCgpKTtcblxuICAgIC8vIERlY2sgY291bnRlciAmIHByb21wdCBhYm92ZSBoYW5kXG4gICAgdGhpcy5kZWNrQ291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNZXRhbCBEZWNrOiAxNycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlNmM5OTMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuaGFuZFByb21wdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RhcCBvciBkcmFnIGEgTWV0YWwgU3RyaXAgb250byBhIFNvbHV0aW9uIEJlYWtlcicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2YwZGVjMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgcHJvY3RvckZyYW1lLFxuICAgICAgdGhpcy5wcm9jdG9yUG9ydHJhaXQsXG4gICAgICB0aGlzLnByb2N0b3JTcGVlY2hUZXh0LFxuICAgICAgdGhpcy5zb2x1dGlvbnNUZXh0LFxuICAgICAgdGhpcy50dXJuc1RleHQsXG4gICAgICB0aGlzLmluZ290c1RleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHNjcm9sbEJ0bkJnLFxuICAgICAgc2Nyb2xsQnRuVGV4dCxcbiAgICAgIHNjcm9sbEJ0bkhpdCxcbiAgICAgIG11dGVCdG5CZyxcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQsXG4gICAgICBtdXRlQnRuSGl0LFxuICAgICAgdGhpcy5lcXVhdGlvbkJhbm5lckJnLFxuICAgICAgdGhpcy5lcXVhdGlvbkJhbm5lclRleHQsXG4gICAgICB0aGlzLmd1YXJkQnRuQmcsXG4gICAgICBndWFyZEljb24sXG4gICAgICBndWFyZExhYmVsLFxuICAgICAgdGhpcy5ndWFyZENvdW50VGV4dCxcbiAgICAgIHRoaXMuZ3VhcmRTdGF0dXNUZXh0LFxuICAgICAgZ3VhcmRIaXQsXG4gICAgICB0aGlzLmJ1cm5lckJ0bkJnLFxuICAgICAgYnVybmVySWNvbixcbiAgICAgIGJ1cm5lckxhYmVsLFxuICAgICAgdGhpcy5idXJuZXJDb3VudFRleHQsXG4gICAgICBidXJuZXJIaXQsXG4gICAgICByZWRyYXdCdG5CZyxcbiAgICAgIHJlZHJhd0xhYmVsLFxuICAgICAgcmVkcmF3SGl0LFxuICAgICAgdGhpcy5kZWNrQ291bnRUZXh0LFxuICAgICAgdGhpcy5oYW5kUHJvbXB0VGV4dCxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCb2FyZFNsb3RzKCk6IHZvaWQge1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuc2xvdFZpc3VhbHMgPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQk9BUkRfU0xPVF9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBiYXNlUGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgdGFyZ2V0R2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBsaXF1aWRHbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgICAgY29uc3QgYmVha2VyID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdiZWFrZXJfc29sdXRpb24nKS5zZXRPcmlnaW4oMC41LCAwLjY1KTtcbiAgICAgIGNvbnN0IGJ1cm5lclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoMCwgMCwgJ2J1bnNlbl9idXJuZXJfYW5pbScsIDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjY4KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBidXJuZXJTcHJpdGUucGxheSgnYnVybmVyX2ZsaWNrZXInKTtcblxuICAgICAgY29uc3QgYWNpZFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhY2lkX3NwaWxsJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3QgZm9ybXVsYVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNmRlJyxcbiAgICAgICAgICBzdHJva2U6ICcjMWYxMjA4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgbmFtZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTVkNGIzJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdGFyZ2V0QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlNTk5JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmExYjBlJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdGF0dXNCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICdDT1JST0RFRCAoMVQpJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZDlmZjhmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWEzODEyJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3QgYnVybmVyQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnXHUwMEQ3MiBIRUFUJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmMGMyJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjOWM0MjBjJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTcwLCAyMjAsIDB4MDAwMDAwLCAwKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGFuZGxlU2xvdENsaWNrKGkpKTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5idXN5ICYmICh0aGlzLnNlbGVjdGVkSGFuZEluZGV4ID49IDAgfHwgdGhpcy5idXJuZXJUYXJnZXRpbmdNb2RlKSkge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgICAgICBzY2FsZTogMS4wNCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxMTAsXG4gICAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZTogMSxcbiAgICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtcbiAgICAgICAgYmFzZVBsYXRlLFxuICAgICAgICB0YXJnZXRHbG93LFxuICAgICAgICBsaXF1aWRHbG93LFxuICAgICAgICBiZWFrZXIsXG4gICAgICAgIGJ1cm5lclNwcml0ZSxcbiAgICAgICAgYWNpZFNwcml0ZSxcbiAgICAgICAgZm9ybXVsYVRleHQsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICB0YXJnZXRCYWRnZSxcbiAgICAgICAgc3RhdHVzQmFkZ2UsXG4gICAgICAgIGJ1cm5lckJhZGdlLFxuICAgICAgICBoaXRab25lLFxuICAgICAgXSk7XG4gICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZChjb250YWluZXIpO1xuXG4gICAgICB0aGlzLnNsb3RWaXN1YWxzLnB1c2goe1xuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIGJhc2VQbGF0ZSxcbiAgICAgICAgdGFyZ2V0R2xvdyxcbiAgICAgICAgbGlxdWlkR2xvdyxcbiAgICAgICAgYmVha2VyLFxuICAgICAgICBhY2lkU3ByaXRlLFxuICAgICAgICBidXJuZXJTcHJpdGUsXG4gICAgICAgIGZvcm11bGFUZXh0LFxuICAgICAgICBuYW1lVGV4dCxcbiAgICAgICAgdGFyZ2V0QmFkZ2UsXG4gICAgICAgIHN0YXR1c0JhZGdlLFxuICAgICAgICBidXJuZXJCYWRnZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEhhbmRWaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuaGFuZENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5oYW5kVmlzdWFscyA9IFtdO1xuXG4gICAgdGhpcy5wbGF5ZXJIYW5kLmZvckVhY2goKG1ldGFsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHN0cmlwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21ldGFsX3N0cmlwJykuc2V0T3JpZ2luKDAuNSwgMC42OCkuc2V0VGludChtZXRhbC50aW50KTtcbiAgICAgIGNvbnN0IGZvaWxTd2VlcCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgIGNvbnN0IHN5bWJvbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBtZXRhbC5zeW1ib2wsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjhlNycsXG4gICAgICAgICAgc3Ryb2tlOiAnIzFkMTIwOCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgbWV0YWwubmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjJkZWMwJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCB0aWVyTGFiZWwgPVxuICAgICAgICBtZXRhbC50aWVyID09PSAnYWxrYWxpJ1xuICAgICAgICAgID8gJ0FMS0FMSSdcbiAgICAgICAgICA6IG1ldGFsLnRpZXIgPT09ICdhY3RpdmUnXG4gICAgICAgICAgICA/ICdBQ1RJVkUnXG4gICAgICAgICAgICA6IG1ldGFsLnRpZXIgPT09ICd0cmFuc2l0aW9uJ1xuICAgICAgICAgICAgICA/ICdNRVRBTCdcbiAgICAgICAgICAgICAgOiAnTk9CTEUnO1xuXG4gICAgICBjb25zdCB0aWVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHRpZXJMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZDRiNDdjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgsIDE3NiwgMHgwMDAwMDAsIDApXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcblxuICAgICAgY29uc3QgdmlzOiBIYW5kQ2FyZFZpc3VhbCA9IHtcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBiZyxcbiAgICAgICAgZm9pbFN3ZWVwLFxuICAgICAgICBzdHJpcCxcbiAgICAgICAgc3ltYm9sVGV4dCxcbiAgICAgICAgbmFtZVRleHQsXG4gICAgICAgIHRpZXJUZXh0LFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBiYXNlWDogMCxcbiAgICAgICAgYmFzZVk6IDAsXG4gICAgICAgIGNhcmRXaWR0aDogMTI4LFxuICAgICAgICBjYXJkSGVpZ2h0OiAxNzYsXG4gICAgICAgIGNhcmRJbmRleDogaWR4LFxuICAgICAgICBzaGltbWVyUGhhc2U6IGlkeCAqIDAuNjIsXG4gICAgICB9O1xuXG4gICAgICBsZXQgZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgICAgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5IHx8IHRoaXMuc2Nyb2xsVmlzaWJsZSkgcmV0dXJuO1xuICAgICAgICB0aGlzLmJ1cm5lclRhcmdldGluZ01vZGUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA9IGlkeDtcbiAgICAgICAgY29udGFpbmVyLnNldERlcHRoKDEwMCk7XG4gICAgICAgIHNvdW5kRW5naW5lLnBsYXlDYXJkU2VsZWN0KCk7XG4gICAgICAgIHRoaXMucmVmcmVzaFNsb3RIaWdobGlnaHRzKCk7XG4gICAgICB9KTtcblxuICAgICAgaGl0Wm9uZS5vbignZHJhZycsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5IHx8IHRoaXMuc2Nyb2xsVmlzaWJsZSkgcmV0dXJuO1xuICAgICAgICBpZiAoTWF0aC5hYnMoZHJhZ1gpID4gOCB8fCBNYXRoLmFicyhkcmFnWSkgPiA4KSB7XG4gICAgICAgICAgZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBjb250YWluZXIueCA9IHZpcy5iYXNlWCArIGRyYWdYO1xuICAgICAgICBjb250YWluZXIueSA9IHZpcy5iYXNlWSArIGRyYWdZO1xuICAgICAgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ2RyYWdlbmQnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgY29udGFpbmVyLnNldERlcHRoKDApO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3kgfHwgdGhpcy5zY3JvbGxWaXNpYmxlKSB7XG4gICAgICAgICAgdGhpcy5zbmFwQ2FyZEJhY2sodmlzKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGRyYWdNb3ZlZCkge1xuICAgICAgICAgIGNvbnN0IHRhcmdldFNsb3QgPSB0aGlzLmZpbmRTbG90QXRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgICAgaWYgKHRhcmdldFNsb3QgPj0gMCkge1xuICAgICAgICAgICAgdGhpcy5oYW5kbGVTbG90Q2xpY2sodGFyZ2V0U2xvdCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuc25hcENhcmRCYWNrKHZpcyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RIYW5kQ2FyZChpZHgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbYmcsIHN0cmlwLCBmb2lsU3dlZXAsIHN5bWJvbFRleHQsIG5hbWVUZXh0LCB0aWVyVGV4dCwgaGl0Wm9uZV0pO1xuICAgICAgdGhpcy5oYW5kQ29udGFpbmVyLmFkZChjb250YWluZXIpO1xuICAgICAgdGhpcy5oYW5kVmlzdWFscy5wdXNoKHZpcyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNuYXBDYXJkQmFjayh2aXM6IEhhbmRDYXJkVmlzdWFsKTogdm9pZCB7XG4gICAgY29uc3QgbGlmdGVkID0gdmlzLmNhcmRJbmRleCA9PT0gdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA/IC0xNiA6IDA7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHZpcy5jb250YWluZXIsXG4gICAgICB4OiB2aXMuYmFzZVgsXG4gICAgICB5OiB2aXMuYmFzZVkgKyBsaWZ0ZWQsXG4gICAgICBkdXJhdGlvbjogMTYwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRTbG90QXRQb2ludChweDogbnVtYmVyLCBweTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xvdFZpc3VhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHN2ID0gdGhpcy5zbG90VmlzdWFsc1tpXTtcbiAgICAgIGNvbnN0IGh3ID0gc3YuaGl0Wm9uZS53aWR0aCAqIDAuNTY7XG4gICAgICBjb25zdCBoaCA9IHN2LmhpdFpvbmUuaGVpZ2h0ICogMC41NjtcbiAgICAgIGlmIChcbiAgICAgICAgcHggPj0gc3YuY29udGFpbmVyLnggLSBodyAmJlxuICAgICAgICBweCA8PSBzdi5jb250YWluZXIueCArIGh3ICYmXG4gICAgICAgIHB5ID49IHN2LmNvbnRhaW5lci55IC0gaGggJiZcbiAgICAgICAgcHkgPD0gc3YuY29udGFpbmVyLnkgKyBoaFxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiBpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gLTE7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2Nyb2xsT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcm9sbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MGEwNjAzLCAwLjcyKVxuICAgICAgLnNldE9yaWdpbigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKClcbiAgICAgIC5zZXROYW1lKCdzY3JvbGxEaW1tZXInKTtcbiAgICBkaW1tZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50b2dnbGVTY3JvbGwoKSk7XG5cbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgnc2Nyb2xsUGFuZWwnKTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVEhFIE1FVEFMIEFDVElWSVRZIFNFUklFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyYzE4MDgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ3Njcm9sbFRpdGxlJyk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQSBzb2xpZCBtZXRhbCBkaXNwbGFjZXMgYW55IG1ldGFsIChvciBIXHUyMDdBKSByYW5rZWQgQkVMT1cgaXQgaW4gYXF1ZW91cyBzb2x1dGlvbi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyM0ZjMxMTYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnc2Nyb2xsU3VidGl0bGUnKTtcblxuICAgIGNvbnN0IGNsb3NlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ3Njcm9sbENsb3NlQmcnKTtcbiAgICBjb25zdCBjbG9zZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0Nsb3NlIFNjcm9sbCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ3Njcm9sbENsb3NlVGV4dCcpO1xuICAgIGNvbnN0IGNsb3NlSGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTMwLCAzOCwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0TmFtZSgnc2Nyb2xsQ2xvc2VIaXQnKTtcbiAgICBjbG9zZUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZVNjcm9sbCgpKTtcblxuICAgIHRoaXMuc2Nyb2xsQ29udGFpbmVyLmFkZChbZGltbWVyLCBwYW5lbCwgdGl0bGUsIHN1YnRpdGxlLCBjbG9zZUJ0bkJnLCBjbG9zZVRleHQsIGNsb3NlSGl0XSk7XG5cbiAgICAvLyBTZXJpZXMgZW50cmllc1xuICAgIEFDVElWSVRZX1NFUklFUy5mb3JFYWNoKChlbnRyeSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjaGlwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoYHNlcmllc0NoaXBCZ18ke2lkeH1gKTtcbiAgICAgIGNvbnN0IGNoaXBUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7ZW50cnkuc3ltYm9sfVxcbiR7ZW50cnkubmFtZX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogZW50cnkuaXNSZWZlcmVuY2UgPyAnIzBkM2I1NCcgOiAnIzI2MTQwNycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldE5hbWUoYHNlcmllc0NoaXBUZXh0XyR7aWR4fWApO1xuICAgICAgdGhpcy5zY3JvbGxDb250YWluZXIuYWRkKFtjaGlwQmcsIGNoaXBUZXh0XSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBhcnJvd0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNT1NUIFJFQUNUSVZFICBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1QkEgIExFQVNUIFJFQUNUSVZFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdhM2UwYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnc2Nyb2xsQXJyb3dMYWJlbCcpO1xuICAgIHRoaXMuc2Nyb2xsQ29udGFpbmVyLmFkZChhcnJvd0xhYmVsKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwZTA3MDMsIDAuNTYpXG4gICAgICAuc2V0T3JpZ2luKDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKVxuICAgICAgLnNldE5hbWUoJ3RpdGxlQmFja2Ryb3AnKTtcblxuICAgIGNvbnN0IHBsYXF1ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgndGl0bGVQbGFxdWUnKTtcbiAgICBjb25zdCBwcm9jdG9yQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwcm9jdG9yX3BvcnRyYWl0JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjU1KVxuICAgICAgLnNldE5hbWUoJ3RpdGxlUHJvY3RvcicpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVBQ1RJVklUWSBTSE9XRE9XTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmRmODUnLFxuICAgICAgICBzdHJva2U6ICcjMjQxMjA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ3RpdGxlSGVhZGluZycpO1xuXG4gICAgY29uc3QgdGFnbGluZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnR3VpbGQgQ2hlbWlzdHJ5IENhcmQgRHVlbCAgXHUyMDIyICBTaW5nbGUgUmVwbGFjZW1lbnQgJiBNZXRhbCBBY3Rpdml0eSBTZXJpZXMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyNmMmRlYzAnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgndGl0bGVUYWdsaW5lJyk7XG5cbiAgICBjb25zdCBydWxlcyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgJ0Ryb3AgaGlnaGVyLXJlYWN0aXZpdHkgTWV0YWwgU3RyaXBzIGludG8gdGhlIFByb2N0b3JcdTIwMTlzIFNhbHQgU29sdXRpb25zXFxudG8gcHJlY2lwaXRhdGUgZ2xlYW1pbmcgTWV0YWxsaWMgSW5nb3RzIGFuZCBjbGVhciBhbGwgMTAgU29sdXRpb25zIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2U1ZDBhZCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCd0aXRsZVJ1bGVzJyk7XG5cbiAgICBjb25zdCBzdGFydEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXROYW1lKCdzdGFydEJ0bkJnJyk7XG4gICAgY29uc3Qgc3RhcnRCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEFSVCBEVUVMJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzI0MTIwNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnc3RhcnRCdG5UZXh0Jyk7XG5cbiAgICBjb25zdCBzdGFydEJ0bkhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDI0MCwgNTYsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldE5hbWUoJ3N0YXJ0QnRuSGl0Jyk7XG5cbiAgICBzdGFydEJ0bkhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0RHVlbCgpKTtcbiAgICBiYWNrZHJvcC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0RHVlbCgpKTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtcbiAgICAgIGJhY2tkcm9wLFxuICAgICAgcGxhcXVlLFxuICAgICAgcHJvY3RvckJhZGdlLFxuICAgICAgaGVhZGluZyxcbiAgICAgIHRhZ2xpbmUsXG4gICAgICBydWxlcyxcbiAgICAgIHN0YXJ0QnRuQmcsXG4gICAgICBzdGFydEJ0blRleHQsXG4gICAgICBzdGFydEJ0bkhpdCxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwYjA1MDIsIDAuNzYpXG4gICAgICAuc2V0T3JpZ2luKDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKVxuICAgICAgLnNldE5hbWUoJ2dvQmFja2Ryb3AnKTtcbiAgICBjb25zdCBwbGFxdWUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ2dvUGxhcXVlJyk7XG4gICAgY29uc3QgaW5nb3RJY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21ldGFsX2luZ290Jykuc2V0T3JpZ2luKDAuNSkuc2V0TmFtZSgnZ29JbmdvdCcpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnR1VJTEQgVklDVE9SWSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDdkJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0MTIwNScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCdnb0hlYWRpbmcnKTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmNGUzYzEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ2dvU3RhdHMnKTtcblxuICAgIGNvbnN0IHJlcGxheUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXROYW1lKCdnb1JlcGxheUJnJyk7XG4gICAgY29uc3QgcmVwbGF5QnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUExBWSBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyNDEyMDUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ2dvUmVwbGF5VGV4dCcpO1xuICAgIGNvbnN0IHJlcGxheUJ0bkhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDIyMCwgNTIsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldE5hbWUoJ2dvUmVwbGF5SGl0Jyk7XG4gICAgcmVwbGF5QnRuSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMucmVzdGFydER1ZWwoKSk7XG5cbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLmFkZChbXG4gICAgICBiYWNrZHJvcCxcbiAgICAgIHBsYXF1ZSxcbiAgICAgIGluZ290SWNvbixcbiAgICAgIGhlYWRpbmcsXG4gICAgICBzdGF0cyxcbiAgICAgIHJlcGxheUJ0bkJnLFxuICAgICAgcmVwbGF5QnRuVGV4dCxcbiAgICAgIHJlcGxheUJ0bkhpdCxcbiAgICBdKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gUmVzcG9uc2l2ZSBMYXlvdXQgLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgbGF5b3V0QWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA4ODA7XG4gICAgdGhpcy51aVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odyAvIDEyODAsIGggLyA3MjApLCAwLjU4LCAxLjE1KTtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXJcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFRvcCBIVUQgQmFyXG4gICAgY29uc3QgdG9wSCA9IGNvbXBhY3QgPyA1NCA6IDY4O1xuICAgIGNvbnN0IHRvcEJhckJnID0gdGhpcy5odWRDb250YWluZXIuZ2V0QnlOYW1lKCd0b3BCYXJCZycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgICB0b3BCYXJCZy5jbGVhcigpO1xuICAgIHRvcEJhckJnLmZpbGxTdHlsZSgweDE4MGUwNywgMC44OCk7XG4gICAgdG9wQmFyQmcuZmlsbFJlY3QoMCwgMCwgdywgdG9wSCk7XG4gICAgdG9wQmFyQmcubGluZVN0eWxlKDIsIDB4Yzc5YTRiLCAwLjg1KTtcbiAgICB0b3BCYXJCZy5saW5lQmV0d2VlbigwLCB0b3BILCB3LCB0b3BIKTtcblxuICAgIC8vIFByb2N0b3IgcG9ydHJhaXQgKGNsZWFyIG9mIHRvcC1sZWZ0IGhvc3QgbWVudSBtYXJnaW4gb24gcGhvbmVzKVxuICAgIGNvbnN0IGxlZnRTYWZlID0gY29tcGFjdCA/IDU2IDogMjI7XG4gICAgY29uc3QgcFJhZGl1cyA9IGNvbXBhY3QgPyAyMiA6IDI4O1xuICAgIGNvbnN0IHB4ID0gbGVmdFNhZmUgKyBwUmFkaXVzO1xuICAgIGNvbnN0IHB5ID0gdG9wSCAvIDIgKyAyO1xuICAgIGNvbnN0IHByb2N0b3JGcmFtZSA9IHRoaXMuaHVkQ29udGFpbmVyLmdldEJ5TmFtZSgncHJvY3RvckZyYW1lJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIHByb2N0b3JGcmFtZS5jbGVhcigpO1xuICAgIHByb2N0b3JGcmFtZS5maWxsU3R5bGUoMHgyZDFhMGQsIDEpO1xuICAgIHByb2N0b3JGcmFtZS5maWxsQ2lyY2xlKHB4LCBweSwgcFJhZGl1cyk7XG4gICAgcHJvY3RvckZyYW1lLmxpbmVTdHlsZSgyLjUsIDB4ZDlhYzU3LCAxKTtcbiAgICBwcm9jdG9yRnJhbWUuc3Ryb2tlQ2lyY2xlKHB4LCBweSwgcFJhZGl1cyk7XG4gICAgdGhpcy5wcm9jdG9yUG9ydHJhaXQuc2V0UG9zaXRpb24ocHgsIHB5KS5zZXRTY2FsZSgocFJhZGl1cyAqIDIuMTUpIC8gNTEyKTtcblxuICAgIC8vIFByb2N0b3Igc3BlZWNoIHRleHRcbiAgICBjb25zdCBzcGVlY2hYID0gcHggKyBwUmFkaXVzICsgMTI7XG4gICAgY29uc3QgcmlnaHRDbHVzdGVyVyA9IGNvbXBhY3QgPyA0MjAgOiA1OTA7XG4gICAgY29uc3Qgc3BlZWNoTWF4VyA9IE1hdGgubWF4KDE1MCwgdyAtIHNwZWVjaFggLSByaWdodENsdXN0ZXJXKTtcbiAgICB0aGlzLnByb2N0b3JTcGVlY2hUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc3BlZWNoWCwgY29tcGFjdCA/IDEwIDogMTQpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTUpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChzcGVlY2hNYXhXKTtcblxuICAgIC8vIFJpZ2h0IEhVRCBjbHVzdGVyOiBCdXR0b25zICsgU3RhdHNcbiAgICBjb25zdCBtdXRlVyA9IGNvbXBhY3QgPyA3NCA6IDkyO1xuICAgIGNvbnN0IHNjcm9sbFcgPSBjb21wYWN0ID8gMTE4IDogMTQ4O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gMzIgOiAzNjtcbiAgICBjb25zdCBtdXRlWCA9IHcgLSAxNCAtIG11dGVXIC8gMjtcbiAgICBjb25zdCBzY3JvbGxYID0gbXV0ZVggLSBtdXRlVyAvIDIgLSAxMCAtIHNjcm9sbFcgLyAyO1xuXG4gICAgY29uc3QgbXV0ZUJ0bkJnID0gdGhpcy5odWRDb250YWluZXIuZ2V0QnlOYW1lKCdtdXRlQnRuQmcnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgbXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgbXV0ZUJ0bkJnLmZpbGxTdHlsZSgweDJlMWMwZiwgMSk7XG4gICAgbXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdChtdXRlWCAtIG11dGVXIC8gMiwgdG9wSCAvIDIgLSBidG5IIC8gMiwgbXV0ZVcsIGJ0bkgsIDYpO1xuICAgIG11dGVCdG5CZy5saW5lU3R5bGUoMS41LCAweGM3OWE0YiwgMC45KTtcbiAgICBtdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QobXV0ZVggLSBtdXRlVyAvIDIsIHRvcEggLyAyIC0gYnRuSCAvIDIsIG11dGVXLCBidG5ILCA2KTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFBvc2l0aW9uKG11dGVYLCB0b3BIIC8gMikuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTQpO1xuICAgICh0aGlzLmh1ZENvbnRhaW5lci5nZXRCeU5hbWUoJ211dGVCdG5IaXQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlKVxuICAgICAgLnNldFBvc2l0aW9uKG11dGVYLCB0b3BIIC8gMilcbiAgICAgIC5zZXRTaXplKG11dGVXLCBNYXRoLm1heChidG5ILCA0NCkpO1xuXG4gICAgY29uc3Qgc2Nyb2xsQnRuQmcgPSB0aGlzLmh1ZENvbnRhaW5lci5nZXRCeU5hbWUoJ3Njcm9sbEJ0bkJnJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIHNjcm9sbEJ0bkJnLmNsZWFyKCk7XG4gICAgc2Nyb2xsQnRuQmcuZmlsbFN0eWxlKDB4ZThjNDc0LCAxKTtcbiAgICBzY3JvbGxCdG5CZy5maWxsUm91bmRlZFJlY3Qoc2Nyb2xsWCAtIHNjcm9sbFcgLyAyLCB0b3BIIC8gMiAtIGJ0bkggLyAyLCBzY3JvbGxXLCBidG5ILCA2KTtcbiAgICBzY3JvbGxCdG5CZy5saW5lU3R5bGUoMiwgMHhmZmYwYzIsIDAuOSk7XG4gICAgc2Nyb2xsQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3Qoc2Nyb2xsWCAtIHNjcm9sbFcgLyAyLCB0b3BIIC8gMiAtIGJ0bkggLyAyLCBzY3JvbGxXLCBidG5ILCA2KTtcbiAgICAodGhpcy5odWRDb250YWluZXIuZ2V0QnlOYW1lKCdzY3JvbGxCdG5UZXh0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQpXG4gICAgICAuc2V0UG9zaXRpb24oc2Nyb2xsWCwgdG9wSCAvIDIpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTUpO1xuICAgICh0aGlzLmh1ZENvbnRhaW5lci5nZXRCeU5hbWUoJ3Njcm9sbEJ0bkhpdCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUpXG4gICAgICAuc2V0UG9zaXRpb24oc2Nyb2xsWCwgdG9wSCAvIDIpXG4gICAgICAuc2V0U2l6ZShzY3JvbGxXLCBNYXRoLm1heChidG5ILCA0NCkpO1xuXG4gICAgLy8gU3RhdCByZWFkb3V0cyBqdXN0IGxlZnQgb2YgU2Nyb2xsIGJ1dHRvblxuICAgIGNvbnN0IHN0YXRzUmlnaHQgPSBzY3JvbGxYIC0gc2Nyb2xsVyAvIDIgLSAxNDtcbiAgICBjb25zdCBzdGF0Rm9udCA9IGNvbXBhY3QgPyAxMiA6IDE1O1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldEZvbnRTaXplKHN0YXRGb250KS5zZXRPcmlnaW4oMSwgMC41KS5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0LCB0b3BIICogMC4zMSk7XG4gICAgdGhpcy5pbmdvdHNUZXh0LnNldEZvbnRTaXplKHN0YXRGb250KS5zZXRPcmlnaW4oMSwgMC41KS5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0LCB0b3BIICogMC43MSk7XG4gICAgdGhpcy5zb2x1dGlvbnNUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoc3RhdEZvbnQpXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0IC0gKGNvbXBhY3QgPyA5NCA6IDEyMiksIHRvcEggKiAwLjMxKTtcbiAgICB0aGlzLnR1cm5zVGV4dFxuICAgICAgLnNldEZvbnRTaXplKHN0YXRGb250KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0UG9zaXRpb24oc3RhdHNSaWdodCAtIChjb21wYWN0ID8gOTQgOiAxMjIpLCB0b3BIICogMC43MSk7XG5cbiAgICAvLyBFcXVhdGlvbiBiYW5uZXIgcG9zaXRpb25cbiAgICBjb25zdCBlcVkgPSB0b3BIICsgKGNvbXBhY3QgPyAxNiA6IDI0KTtcbiAgICB0aGlzLmVxdWF0aW9uQmFubmVyVGV4dC5zZXRQb3NpdGlvbih3IC8gMiwgZXFZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTMgOiAxNyk7XG4gICAgdGhpcy5yZWRyYXdFcXVhdGlvbkJhbm5lcigpO1xuXG4gICAgLy8gTGVmdCBCZW5jaCBHZWFyIENvbHVtblxuICAgIGNvbnN0IGdlYXJYID0gY29tcGFjdCA/IDUyIDogNzY7XG4gICAgY29uc3QgYm9hcmRDZW50ZXJZID0gdG9wSCArIChoIC0gdG9wSCkgKiAoY29tcGFjdCA/IDAuMzYgOiAwLjM4KTtcbiAgICBjb25zdCBnZWFyVyA9IGNvbXBhY3QgPyA4MiA6IDEwNDtcbiAgICBjb25zdCBnZWFySCA9IGNvbXBhY3QgPyA3NCA6IDk2O1xuICAgIGNvbnN0IGd1YXJkWSA9IGJvYXJkQ2VudGVyWSAtIGdlYXJIICogMC42MjtcbiAgICBjb25zdCBidXJuZXJZID0gYm9hcmRDZW50ZXJZICsgZ2VhckggKiAwLjU2O1xuICAgIGNvbnN0IHJlZHJhd1kgPSBidXJuZXJZICsgZ2VhckggKiAwLjUgKyAoY29tcGFjdCA/IDI2IDogMzQpO1xuXG4gICAgdGhpcy5sYXlvdXRHZWFyQnV0dG9uKFxuICAgICAgdGhpcy5ndWFyZEJ0bkJnLFxuICAgICAgJ2d1YXJkSWNvbicsXG4gICAgICAnZ3VhcmRMYWJlbCcsXG4gICAgICB0aGlzLmd1YXJkQ291bnRUZXh0LFxuICAgICAgdGhpcy5ndWFyZFN0YXR1c1RleHQsXG4gICAgICAnZ3VhcmRIaXQnLFxuICAgICAgZ2VhclgsXG4gICAgICBndWFyZFksXG4gICAgICBnZWFyVyxcbiAgICAgIGdlYXJILFxuICAgICAgdGhpcy5hY2lkR3VhcmRBY3RpdmUgPyAweDFhNDk2NiA6IDB4MjQxNjBjLFxuICAgICAgdGhpcy5hY2lkR3VhcmRBY3RpdmUgPyAweDZjZTVmZiA6IDB4Yzc5YTRiLFxuICAgICAgY29tcGFjdFxuICAgICk7XG4gICAgdGhpcy5sYXlvdXRHZWFyQnV0dG9uKFxuICAgICAgdGhpcy5idXJuZXJCdG5CZyxcbiAgICAgICdidXJuZXJJY29uJyxcbiAgICAgICdidXJuZXJMYWJlbCcsXG4gICAgICB0aGlzLmJ1cm5lckNvdW50VGV4dCxcbiAgICAgIG51bGwsXG4gICAgICAnYnVybmVySGl0JyxcbiAgICAgIGdlYXJYLFxuICAgICAgYnVybmVyWSxcbiAgICAgIGdlYXJXLFxuICAgICAgZ2VhckgsXG4gICAgICB0aGlzLmJ1cm5lclRhcmdldGluZ01vZGUgPyAweDVjMjkwYyA6IDB4MjQxNjBjLFxuICAgICAgdGhpcy5idXJuZXJUYXJnZXRpbmdNb2RlID8gMHhmZmI4NGQgOiAweGM3OWE0YixcbiAgICAgIGNvbXBhY3RcbiAgICApO1xuXG4gICAgY29uc3QgcmVkcmF3QnRuQmcgPSB0aGlzLmh1ZENvbnRhaW5lci5nZXRCeU5hbWUoJ3JlZHJhd0J0bkJnJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGNvbnN0IHJlZHJhd0ggPSBjb21wYWN0ID8gMzggOiA0NjtcbiAgICByZWRyYXdCdG5CZy5jbGVhcigpO1xuICAgIHJlZHJhd0J0bkJnLmZpbGxTdHlsZSgweDJiMTkwZCwgMC45NCk7XG4gICAgcmVkcmF3QnRuQmcuZmlsbFJvdW5kZWRSZWN0KGdlYXJYIC0gZ2VhclcgLyAyLCByZWRyYXdZIC0gcmVkcmF3SCAvIDIsIGdlYXJXLCByZWRyYXdILCA4KTtcbiAgICByZWRyYXdCdG5CZy5saW5lU3R5bGUoMS41LCAweDllN2E0MywgMC45KTtcbiAgICByZWRyYXdCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChnZWFyWCAtIGdlYXJXIC8gMiwgcmVkcmF3WSAtIHJlZHJhd0ggLyAyLCBnZWFyVywgcmVkcmF3SCwgOCk7XG4gICAgKHRoaXMuaHVkQ29udGFpbmVyLmdldEJ5TmFtZSgncmVkcmF3TGFiZWwnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dClcbiAgICAgIC5zZXRQb3NpdGlvbihnZWFyWCwgcmVkcmF3WSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTEgOiAxMik7XG4gICAgKHRoaXMuaHVkQ29udGFpbmVyLmdldEJ5TmFtZSgncmVkcmF3SGl0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZSlcbiAgICAgIC5zZXRQb3NpdGlvbihnZWFyWCwgcmVkcmF3WSlcbiAgICAgIC5zZXRTaXplKGdlYXJXLCBNYXRoLm1heChyZWRyYXdILCA0NCkpO1xuXG4gICAgLy8gNCBCb2FyZCBTb2x1dGlvbiBTbG90c1xuICAgIGNvbnN0IGJvYXJkTGVmdCA9IGdlYXJYICsgZ2VhclcgLyAyICsgKGNvbXBhY3QgPyAxOCA6IDM0KTtcbiAgICBjb25zdCBib2FyZFJpZ2h0ID0gdyAtIChjb21wYWN0ID8gMTggOiA0Mik7XG4gICAgY29uc3QgYXZhaWxCb2FyZFcgPSBNYXRoLm1heCgzNjAsIGJvYXJkUmlnaHQgLSBib2FyZExlZnQpO1xuICAgIGNvbnN0IHNsb3RHYXAgPSBjb21wYWN0ID8gMTIgOiAyNDtcbiAgICBjb25zdCBzbG90VyA9IE1hdGgubWluKGNvbXBhY3QgPyAxNDggOiAyMDYsIChhdmFpbEJvYXJkVyAtIHNsb3RHYXAgKiAoQk9BUkRfU0xPVF9DT1VOVCAtIDEpKSAvIEJPQVJEX1NMT1RfQ09VTlQpO1xuICAgIGNvbnN0IHNsb3RIID0gY29tcGFjdCA/IE1hdGgubWluKDE0OCwgaCAqIDAuMzYpIDogTWF0aC5taW4oMjM4LCBoICogMC4zNCk7XG4gICAgY29uc3QgdG90YWxTbG90c1cgPSBzbG90VyAqIEJPQVJEX1NMT1RfQ09VTlQgKyBzbG90R2FwICogKEJPQVJEX1NMT1RfQ09VTlQgLSAxKTtcbiAgICBjb25zdCBzdGFydFNsb3RYID0gYm9hcmRMZWZ0ICsgKGF2YWlsQm9hcmRXIC0gdG90YWxTbG90c1cpIC8gMiArIHNsb3RXIC8gMjtcblxuICAgIHRoaXMuc2xvdFZpc3VhbHMuZm9yRWFjaCgoc3YsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3ggPSBzdGFydFNsb3RYICsgaWR4ICogKHNsb3RXICsgc2xvdEdhcCk7XG4gICAgICBjb25zdCBzeSA9IGJvYXJkQ2VudGVyWSArIChjb21wYWN0ID8gNiA6IDEyKTtcbiAgICAgIHN2LmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeCwgc3kpO1xuICAgICAgc3YuaGl0Wm9uZS5zZXRTaXplKHNsb3RXLCBzbG90SCk7XG5cbiAgICAgIHN2LmJhc2VQbGF0ZS5jbGVhcigpO1xuICAgICAgc3YuYmFzZVBsYXRlLmZpbGxTdHlsZSgweDIxMTMwYSwgMC44Nik7XG4gICAgICBzdi5iYXNlUGxhdGUuZmlsbFJvdW5kZWRSZWN0KC1zbG90VyAvIDIsIC1zbG90SCAvIDIsIHNsb3RXLCBzbG90SCwgMTIpO1xuICAgICAgc3YuYmFzZVBsYXRlLmxpbmVTdHlsZSgyLCAweGI4OGI0NCwgMC44NSk7XG4gICAgICBzdi5iYXNlUGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXNsb3RXIC8gMiwgLXNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMik7XG5cbiAgICAgIGNvbnN0IGJlYWtlclNjYWxlID0gKHNsb3RIICogMC42MikgLyAzMTg7XG4gICAgICBzdi5iZWFrZXIuc2V0UG9zaXRpb24oMCwgLXNsb3RIICogMC4wMikuc2V0U2NhbGUoYmVha2VyU2NhbGUpO1xuICAgICAgc3YuYWNpZFNwcml0ZS5zZXRQb3NpdGlvbigwLCAwKS5zZXRTY2FsZSgoc2xvdFcgKiAwLjg4KSAvIDI4NSk7XG4gICAgICBzdi5idXJuZXJTcHJpdGUuc2V0UG9zaXRpb24oc2xvdFcgKiAwLjMsIHNsb3RIICogMC4xKS5zZXRTY2FsZSgoc2xvdEggKiAwLjU2KSAvIDM0MCk7XG5cbiAgICAgIHN2LmZvcm11bGFUZXh0LnNldFBvc2l0aW9uKDAsIHNsb3RIICogMC4yNykuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE3IDogMjMpO1xuICAgICAgc3YubmFtZVRleHQuc2V0UG9zaXRpb24oMCwgc2xvdEggKiAwLjQxKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG4gICAgICBzdi50YXJnZXRCYWRnZS5zZXRPcmlnaW4oMCwgMC41KS5zZXRQb3NpdGlvbigtc2xvdFcgKiAwLjQ1LCAtc2xvdEggKiAwLjQxKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG4gICAgICBzdi5zdGF0dXNCYWRnZS5zZXRQb3NpdGlvbigwLCAwKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG4gICAgICBzdi5idXJuZXJCYWRnZS5zZXRPcmlnaW4oMSwgMC41KS5zZXRQb3NpdGlvbihzbG90VyAqIDAuNDUsIC1zbG90SCAqIDAuNDEpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMCA6IDExKTtcbiAgICB9KTtcblxuICAgIC8vIFBsYXllciBIYW5kIENhcmRzIGF0IGJvdHRvbVxuICAgIGNvbnN0IGhhbmRBcmVhWSA9IGggLSAoY29tcGFjdCA/IDY0IDogMTA0KTtcbiAgICBjb25zdCBjYXJkVyA9IGNvbXBhY3QgPyBNYXRoLm1pbigxMDYsICh3IC0gMTEwKSAvIDUuNCkgOiBNYXRoLm1pbigxMzgsICh3IC0gMTgwKSAvIDUuNik7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gTWF0aC5taW4oMTA0LCBoICogMC4yNykgOiBNYXRoLm1pbigxNzYsIGggKiAwLjI1KTtcbiAgICBjb25zdCBjYXJkR2FwID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLmhhbmRWaXN1YWxzLmxlbmd0aDtcbiAgICBjb25zdCB0b3RhbEhhbmRXID0gY291bnQgKiBjYXJkVyArIE1hdGgubWF4KDAsIGNvdW50IC0gMSkgKiBjYXJkR2FwO1xuICAgIGNvbnN0IGhhbmRTdGFydFggPSB3IC8gMiAtIHRvdGFsSGFuZFcgLyAyICsgY2FyZFcgLyAyO1xuXG4gICAgaWYgKGNvbXBhY3QpIHtcbiAgICAgIHRoaXMuZGVja0NvdW50VGV4dFxuICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHcgLSAxNiwgaGFuZEFyZWFZIC0gY2FyZEggLyAyIC0gMTIpXG4gICAgICAgIC5zZXRGb250U2l6ZSgxMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGVja0NvdW50VGV4dFxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFBvc2l0aW9uKDI4LCBoYW5kQXJlYVkgLSBjYXJkSCAvIDIgLSAxNilcbiAgICAgICAgLnNldEZvbnRTaXplKDE0KTtcbiAgICB9XG4gICAgdGhpcy5oYW5kUHJvbXB0VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBoYW5kQXJlYVkgLSBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDEyIDogMTYpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE0KTtcblxuICAgIHRoaXMuaGFuZFZpc3VhbHMuZm9yRWFjaCgodmlzLCBpKSA9PiB7XG4gICAgICBjb25zdCBjeCA9IGhhbmRTdGFydFggKyBpICogKGNhcmRXICsgY2FyZEdhcCk7XG4gICAgICBjb25zdCBjeSA9IGhhbmRBcmVhWTtcbiAgICAgIHZpcy5iYXNlWCA9IGN4O1xuICAgICAgdmlzLmJhc2VZID0gY3k7XG4gICAgICB2aXMuY2FyZFdpZHRoID0gY2FyZFc7XG4gICAgICB2aXMuY2FyZEhlaWdodCA9IGNhcmRIO1xuICAgICAgY29uc3QgbGlmdGVkID0gaSA9PT0gdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA/IC0xNiA6IDA7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKGN4LCBjeSArIGxpZnRlZCk7XG4gICAgICB2aXMuaGl0Wm9uZS5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG5cbiAgICAgIGNvbnN0IG1ldGFsID0gdGhpcy5wbGF5ZXJIYW5kW2ldO1xuICAgICAgaWYgKG1ldGFsKSB7XG4gICAgICAgIHRoaXMuZHJhd0hhbmRDYXJkRnJhbWUodmlzLCBtZXRhbCwgaSA9PT0gdGhpcy5zZWxlY3RlZEhhbmRJbmRleCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHN0cmlwU2NhbGUgPSAoY2FyZEggKiAwLjU2KSAvIDMyMDtcbiAgICAgIHZpcy5zdHJpcC5zZXRQb3NpdGlvbigwLCAtY2FyZEggKiAwLjA0KS5zZXRTY2FsZShzdHJpcFNjYWxlKTtcbiAgICAgIHZpcy5zeW1ib2xUZXh0LnNldFBvc2l0aW9uKDAsIC1jYXJkSCAqIDAuMDYpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAyMiA6IDMwKTtcbiAgICAgIHZpcy5uYW1lVGV4dC5zZXRQb3NpdGlvbigwLCBjYXJkSCAqIDAuMjkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMSA6IDE0KTtcbiAgICAgIHZpcy50aWVyVGV4dC5zZXRQb3NpdGlvbigwLCAtY2FyZEggKiAwLjM5KS5zZXRGb250U2l6ZShjb21wYWN0ID8gOSA6IDExKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0U2Nyb2xsT3ZlcmxheSgpO1xuICAgIHRoaXMubGF5b3V0VGl0bGVPdmVybGF5KCk7XG4gICAgdGhpcy5sYXlvdXRHYW1lT3Zlck92ZXJsYXkoKTtcbiAgICB0aGlzLnJlZnJlc2hTbG90SGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRHZWFyQnV0dG9uKFxuICAgIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgaWNvbk5hbWU6IHN0cmluZyxcbiAgICBsYWJlbE5hbWU6IHN0cmluZyxcbiAgICBjb3VudFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0LFxuICAgIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbCxcbiAgICBoaXROYW1lOiBzdHJpbmcsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIHN0cm9rZUNvbG9yOiBudW1iZXIsXG4gICAgY29tcGFjdDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBiZy5jbGVhcigpO1xuICAgIGJnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDAuOTQpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgMTApO1xuICAgIGJnLmxpbmVTdHlsZSgyLCBzdHJva2VDb2xvciwgMC45NSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcblxuICAgIGNvbnN0IGljb24gPSB0aGlzLmh1ZENvbnRhaW5lci5nZXRCeU5hbWUoaWNvbk5hbWUpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICBjb25zdCBpY29uU2l6ZSA9IGNvbXBhY3QgPyAzMiA6IDQ0O1xuICAgIGljb24uc2V0UG9zaXRpb24oeCwgeSAtIGggKiAwLjE2KS5zZXRTY2FsZShpY29uU2l6ZSAvIDI1Nik7XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuaHVkQ29udGFpbmVyLmdldEJ5TmFtZShsYWJlbE5hbWUpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGxhYmVsLnNldFBvc2l0aW9uKHgsIHkgKyBoICogMC4yNCkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEwIDogMTIpO1xuXG4gICAgY291bnRUZXh0LnNldFBvc2l0aW9uKHggKyB3ICogMC4zMywgeSAtIGggKiAwLjM0KS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTEgOiAxMyk7XG4gICAgaWYgKHN0YXR1c1RleHQpIHtcbiAgICAgIHN0YXR1c1RleHQuc2V0UG9zaXRpb24oeCwgeSAtIGggKiAwLjM4KS5zZXRGb250U2l6ZShjb21wYWN0ID8gOSA6IDEwKTtcbiAgICB9XG5cbiAgICAodGhpcy5odWRDb250YWluZXIuZ2V0QnlOYW1lKGhpdE5hbWUpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUpXG4gICAgICAuc2V0UG9zaXRpb24oeCwgeSlcbiAgICAgIC5zZXRTaXplKE1hdGgubWF4KHcsIDQ0KSwgTWF0aC5tYXgoaCwgNDQpKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hhbmRDYXJkRnJhbWUodmlzOiBIYW5kQ2FyZFZpc3VhbCwgbWV0YWw6IE1ldGFsQ2FyZERlZiwgc2VsZWN0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdmlzLmNhcmRXaWR0aDtcbiAgICBjb25zdCBoID0gdmlzLmNhcmRIZWlnaHQ7XG4gICAgdmlzLmJnLmNsZWFyKCk7XG4gICAgLy8gT3V0ZXIgc2hhZG93XG4gICAgdmlzLmJnLmZpbGxTdHlsZSgweDA5MDUwMiwgMC41NSk7XG4gICAgdmlzLmJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAzLCAtaCAvIDIgKyA1LCB3LCBoLCAxMCk7XG4gICAgLy8gTGVhdGhlci1ib3VuZCBtZXRhbGxpYyBjYXJkIGJvZHlcbiAgICB2aXMuYmcuZmlsbFN0eWxlKHNlbGVjdGVkID8gMHgzYjI2MTIgOiAweDI2MTcwYywgMC45Nik7XG4gICAgdmlzLmJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIC8vIE1ldGFsbGljIGZvaWwgYm9yZGVyXG4gICAgdmlzLmJnLmxpbmVTdHlsZShzZWxlY3RlZCA/IDMuNSA6IDIsIHNlbGVjdGVkID8gMHhmZmU0NzggOiBtZXRhbC5mb2lsQ29sb3IsIDEpO1xuICAgIHZpcy5iZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIC8vIElubmVyIGJyYXNzIGhhaXJsaW5lXG4gICAgdmlzLmJnLmxpbmVTdHlsZSgxLCAweGZmZjJjYywgc2VsZWN0ZWQgPyAwLjU1IDogMC4yMik7XG4gICAgdmlzLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDQsIC1oIC8gMiArIDQsIHcgLSA4LCBoIC0gOCwgNyk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjcm9sbE92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg4MDtcbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLnNjcm9sbENvbnRhaW5lci5nZXRCeU5hbWUoJ3Njcm9sbERpbW1lcicpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gICAgZGltbWVyLnNldFNpemUodywgaCk7XG5cbiAgICBjb25zdCBwdyA9IE1hdGgubWluKHcgLSAzNiwgOTAwKTtcbiAgICBjb25zdCBwaCA9IE1hdGgubWluKGggLSAzNiwgY29tcGFjdCA/IDMyMCA6IDQxMCk7XG4gICAgY29uc3QgcHggPSB3IC8gMiAtIHB3IC8gMjtcbiAgICBjb25zdCBweSA9IGggLyAyIC0gcGggLyAyO1xuXG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLnNjcm9sbENvbnRhaW5lci5nZXRCeU5hbWUoJ3Njcm9sbFBhbmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIHBhbmVsLmNsZWFyKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4ZjJlMmJlLCAwLjk4KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QocHgsIHB5LCBwdywgcGgsIDE0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoNCwgMHg5YzZkMmMsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KHB4LCBweSwgcHcsIHBoLCAxNCk7XG4gICAgcGFuZWwubGluZVN0eWxlKDEuNSwgMHhjNzlhNGIsIDAuOCk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QocHggKyA4LCBweSArIDgsIHB3IC0gMTYsIHBoIC0gMTYsIDEwKTtcblxuICAgICh0aGlzLnNjcm9sbENvbnRhaW5lci5nZXRCeU5hbWUoJ3Njcm9sbFRpdGxlJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQpXG4gICAgICAuc2V0UG9zaXRpb24odyAvIDIsIHB5ICsgKGNvbXBhY3QgPyAyOCA6IDQwKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMjAgOiAyNik7XG5cbiAgICAodGhpcy5zY3JvbGxDb250YWluZXIuZ2V0QnlOYW1lKCdzY3JvbGxTdWJ0aXRsZScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBweSArIChjb21wYWN0ID8gNTQgOiA3NCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTUpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChwdyAtIDQ0KTtcblxuICAgIC8vIDIgcm93cyBvZiBjaGlwcyAoNyBvbiB0b3AsIDYgb24gYm90dG9tKSBmb3IgdWx0cmEtY2xlYW4gbGVnaWJpbGl0eVxuICAgIGNvbnN0IGNvbHNUb3AgPSA3O1xuICAgIGNvbnN0IGNoaXBHYXAgPSBjb21wYWN0ID8gNiA6IDEwO1xuICAgIGNvbnN0IGNoaXBXID0gKHB3IC0gNDggLSBjaGlwR2FwICogKGNvbHNUb3AgLSAxKSkgLyBjb2xzVG9wO1xuICAgIGNvbnN0IGNoaXBIID0gY29tcGFjdCA/IDQ4IDogNjY7XG4gICAgY29uc3Qgcm93MVkgPSBweSArIChjb21wYWN0ID8gMTAyIDogMTQyKTtcbiAgICBjb25zdCByb3cyWSA9IHJvdzFZICsgY2hpcEggKyAoY29tcGFjdCA/IDEyIDogMTgpO1xuXG4gICAgQUNUSVZJVFlfU0VSSUVTLmZvckVhY2goKGVudHJ5LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGlzUm93MSA9IGlkeCA8IGNvbHNUb3A7XG4gICAgICBjb25zdCBjb2wgPSBpc1JvdzEgPyBpZHggOiBpZHggLSBjb2xzVG9wO1xuICAgICAgY29uc3Qgcm93Q29scyA9IGlzUm93MSA/IGNvbHNUb3AgOiBBQ1RJVklUWV9TRVJJRVMubGVuZ3RoIC0gY29sc1RvcDtcbiAgICAgIGNvbnN0IHJvd1cgPSByb3dDb2xzICogY2hpcFcgKyAocm93Q29scyAtIDEpICogY2hpcEdhcDtcbiAgICAgIGNvbnN0IGN4ID0gdyAvIDIgLSByb3dXIC8gMiArIGNvbCAqIChjaGlwVyArIGNoaXBHYXApICsgY2hpcFcgLyAyO1xuICAgICAgY29uc3QgY3kgPSBpc1JvdzEgPyByb3cxWSA6IHJvdzJZO1xuXG4gICAgICBjb25zdCBjaGlwQmcgPSB0aGlzLnNjcm9sbENvbnRhaW5lci5nZXRCeU5hbWUoYHNlcmllc0NoaXBCZ18ke2lkeH1gKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgICBjaGlwQmcuY2xlYXIoKTtcbiAgICAgIGNoaXBCZy5maWxsU3R5bGUoZW50cnkuaXNSZWZlcmVuY2UgPyAweGNjZWZmZiA6IDB4ZmZmNmUwLCAxKTtcbiAgICAgIGNoaXBCZy5maWxsUm91bmRlZFJlY3QoY3ggLSBjaGlwVyAvIDIsIGN5IC0gY2hpcEggLyAyLCBjaGlwVywgY2hpcEgsIDgpO1xuICAgICAgY2hpcEJnLmxpbmVTdHlsZSgyLCBlbnRyeS5pc1JlZmVyZW5jZSA/IDB4MmU4NmFiIDogMHhiMDgwMzYsIDEpO1xuICAgICAgY2hpcEJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2hpcFcgLyAyLCBjeSAtIGNoaXBIIC8gMiwgY2hpcFcsIGNoaXBILCA4KTtcblxuICAgICAgY29uc3QgY2hpcFRleHQgPSB0aGlzLnNjcm9sbENvbnRhaW5lci5nZXRCeU5hbWUoYHNlcmllc0NoaXBUZXh0XyR7aWR4fWApIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgICAgY2hpcFRleHQuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTEgOiAxNCk7XG4gICAgfSk7XG5cbiAgICAodGhpcy5zY3JvbGxDb250YWluZXIuZ2V0QnlOYW1lKCdzY3JvbGxBcnJvd0xhYmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQpXG4gICAgICAuc2V0UG9zaXRpb24odyAvIDIsIHJvdzJZICsgY2hpcEggLyAyICsgKGNvbXBhY3QgPyAyMiA6IDMwKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTEgOiAxMyk7XG5cbiAgICBjb25zdCBjbG9zZVkgPSBweSArIHBoIC0gKGNvbXBhY3QgPyAyOCA6IDM4KTtcbiAgICBjb25zdCBjbG9zZUJnID0gdGhpcy5zY3JvbGxDb250YWluZXIuZ2V0QnlOYW1lKCdzY3JvbGxDbG9zZUJnJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGNsb3NlQmcuY2xlYXIoKTtcbiAgICBjbG9zZUJnLmZpbGxTdHlsZSgweDUyMmUxMiwgMSk7XG4gICAgY2xvc2VCZy5maWxsUm91bmRlZFJlY3QodyAvIDIgLSA2OCwgY2xvc2VZIC0gMTgsIDEzNiwgMzYsIDgpO1xuICAgIGNsb3NlQmcubGluZVN0eWxlKDEuNSwgMHhlOGM0NzQsIDEpO1xuICAgIGNsb3NlQmcuc3Ryb2tlUm91bmRlZFJlY3QodyAvIDIgLSA2OCwgY2xvc2VZIC0gMTgsIDEzNiwgMzYsIDgpO1xuICAgICh0aGlzLnNjcm9sbENvbnRhaW5lci5nZXRCeU5hbWUoJ3Njcm9sbENsb3NlVGV4dCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KS5zZXRQb3NpdGlvbih3IC8gMiwgY2xvc2VZKTtcbiAgICAodGhpcy5zY3JvbGxDb250YWluZXIuZ2V0QnlOYW1lKCdzY3JvbGxDbG9zZUhpdCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUpXG4gICAgICAuc2V0UG9zaXRpb24odyAvIDIsIGNsb3NlWSlcbiAgICAgIC5zZXRTaXplKDE0NCwgNDQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg4MDtcbiAgICAodGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3RpdGxlQmFja2Ryb3AnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlKS5zZXRTaXplKHcsIGgpO1xuXG4gICAgY29uc3QgcHcgPSBNYXRoLm1pbih3IC0gMzYsIDY4MCk7XG4gICAgY29uc3QgcGggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAzMjAgOiA0MTApO1xuICAgIGNvbnN0IHB4ID0gdyAvIDIgLSBwdyAvIDI7XG4gICAgY29uc3QgcHkgPSBoIC8gMiAtIHBoIC8gMjtcblxuICAgIGNvbnN0IHBsYXF1ZSA9IHRoaXMudGl0bGVDb250YWluZXIuZ2V0QnlOYW1lKCd0aXRsZVBsYXF1ZScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgICBwbGFxdWUuY2xlYXIoKTtcbiAgICBwbGFxdWUuZmlsbFN0eWxlKDB4MWYxMjA5LCAwLjk0KTtcbiAgICBwbGFxdWUuZmlsbFJvdW5kZWRSZWN0KHB4LCBweSwgcHcsIHBoLCAxNik7XG4gICAgcGxhcXVlLmxpbmVTdHlsZSgzLCAweGQ5YWM1NywgMSk7XG4gICAgcGxhcXVlLnN0cm9rZVJvdW5kZWRSZWN0KHB4LCBweSwgcHcsIHBoLCAxNik7XG4gICAgcGxhcXVlLmxpbmVTdHlsZSgxLCAweGZmZjBjMiwgMC40NSk7XG4gICAgcGxhcXVlLnN0cm9rZVJvdW5kZWRSZWN0KHB4ICsgOCwgcHkgKyA4LCBwdyAtIDE2LCBwaCAtIDE2LCAxMik7XG5cbiAgICBjb25zdCBwcm9jdG9yID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3RpdGxlUHJvY3RvcicpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICBwcm9jdG9yLnNldFBvc2l0aW9uKHcgLyAyLCBweSArIChjb21wYWN0ID8gNTQgOiA3NCkpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjE3IDogMC4yNCk7XG5cbiAgICAodGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3RpdGxlSGVhZGluZycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBweSArIChjb21wYWN0ID8gMTE2IDogMTU2KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMzAgOiA0NCk7XG5cbiAgICAodGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3RpdGxlVGFnbGluZScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBweSArIChjb21wYWN0ID8gMTUwIDogMjAyKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTMgOiAxNilcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHB3IC0gNDApO1xuXG4gICAgKHRoaXMudGl0bGVDb250YWluZXIuZ2V0QnlOYW1lKCd0aXRsZVJ1bGVzJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQpXG4gICAgICAuc2V0UG9zaXRpb24odyAvIDIsIHB5ICsgKGNvbXBhY3QgPyAxOTggOiAyNjIpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE2KVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgocHcgLSA0OCk7XG5cbiAgICBjb25zdCBidG5ZID0gcHkgKyBwaCAtIChjb21wYWN0ID8gNDQgOiA1Nik7XG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAxOTAgOiAyMzA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NCA6IDU0O1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3N0YXJ0QnRuQmcnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgYnRuQmcuY2xlYXIoKTtcbiAgICBidG5CZy5maWxsU3R5bGUoMHhmMGMyNTQsIDEpO1xuICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCh3IC8gMiAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEwKTtcbiAgICBidG5CZy5saW5lU3R5bGUoMi41LCAweGZmZjRjYywgMSk7XG4gICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QodyAvIDIgLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG5cbiAgICAodGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3N0YXJ0QnRuVGV4dCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBidG5ZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxOSA6IDIzKTtcbiAgICAodGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3N0YXJ0QnRuSGl0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZSlcbiAgICAgIC5zZXRQb3NpdGlvbih3IC8gMiwgYnRuWSlcbiAgICAgIC5zZXRTaXplKGJ0blcsIE1hdGgubWF4KGJ0bkgsIDQ4KSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEdhbWVPdmVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgODgwO1xuICAgICh0aGlzLmdhbWVPdmVyQ29udGFpbmVyLmdldEJ5TmFtZSgnZ29CYWNrZHJvcCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUpLnNldFNpemUodywgaCk7XG5cbiAgICBjb25zdCBwdyA9IE1hdGgubWluKHcgLSAzNiwgNTYwKTtcbiAgICBjb25zdCBwaCA9IE1hdGgubWluKGggLSAzMiwgY29tcGFjdCA/IDMwMCA6IDM4MCk7XG4gICAgY29uc3QgcHggPSB3IC8gMiAtIHB3IC8gMjtcbiAgICBjb25zdCBweSA9IGggLyAyIC0gcGggLyAyO1xuXG4gICAgY29uc3QgcGxhcXVlID0gdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5nZXRCeU5hbWUoJ2dvUGxhcXVlJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIHBsYXF1ZS5jbGVhcigpO1xuICAgIHBsYXF1ZS5maWxsU3R5bGUoMHgxZjEyMDksIDAuOTYpO1xuICAgIHBsYXF1ZS5maWxsUm91bmRlZFJlY3QocHgsIHB5LCBwdywgcGgsIDE2KTtcbiAgICBwbGFxdWUubGluZVN0eWxlKDMsIDB4ZTNiODU5LCAxKTtcbiAgICBwbGFxdWUuc3Ryb2tlUm91bmRlZFJlY3QocHgsIHB5LCBwdywgcGgsIDE2KTtcblxuICAgICh0aGlzLmdhbWVPdmVyQ29udGFpbmVyLmdldEJ5TmFtZSgnZ29JbmdvdCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSlcbiAgICAgIC5zZXRQb3NpdGlvbih3IC8gMiwgcHkgKyAoY29tcGFjdCA/IDQ4IDogNjYpKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjI1IDogMC4zNCk7XG5cbiAgICAodGhpcy5nYW1lT3ZlckNvbnRhaW5lci5nZXRCeU5hbWUoJ2dvSGVhZGluZycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBweSArIChjb21wYWN0ID8gOTggOiAxMzIpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAyOCA6IDQwKTtcblxuICAgICh0aGlzLmdhbWVPdmVyQ29udGFpbmVyLmdldEJ5TmFtZSgnZ29TdGF0cycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBweSArIChjb21wYWN0ID8gMTcyIDogMjI2KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTQgOiAxOCk7XG5cbiAgICBjb25zdCBidG5ZID0gcHkgKyBwaCAtIChjb21wYWN0ID8gNDIgOiA1NCk7XG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAxODAgOiAyMTY7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NCA6IDUwO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5nZXRCeU5hbWUoJ2dvUmVwbGF5QmcnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgYnRuQmcuY2xlYXIoKTtcbiAgICBidG5CZy5maWxsU3R5bGUoMHhmMGMyNTQsIDEpO1xuICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCh3IC8gMiAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEwKTtcbiAgICBidG5CZy5saW5lU3R5bGUoMiwgMHhmZmY0Y2MsIDEpO1xuICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KHcgLyAyIC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuXG4gICAgKHRoaXMuZ2FtZU92ZXJDb250YWluZXIuZ2V0QnlOYW1lKCdnb1JlcGxheVRleHQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dClcbiAgICAgIC5zZXRQb3NpdGlvbih3IC8gMiwgYnRuWSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTggOiAyMik7XG4gICAgKHRoaXMuZ2FtZU92ZXJDb250YWluZXIuZ2V0QnlOYW1lKCdnb1JlcGxheUhpdCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUpXG4gICAgICAuc2V0UG9zaXRpb24odyAvIDIsIGJ0blkpXG4gICAgICAuc2V0U2l6ZShidG5XLCBNYXRoLm1heChidG5ILCA0OCkpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBJbnRlcmFjdGl2ZSBHYW1lcGxheSBBY3Rpb25zIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHNlbGVjdEhhbmRDYXJkKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3kgfHwgdGhpcy5zY3JvbGxWaXNpYmxlKSByZXR1cm47XG4gICAgc291bmRFbmdpbmUudW5sb2NrKCk7XG4gICAgc291bmRFbmdpbmUucGxheUNhcmRTZWxlY3QoKTtcbiAgICB0aGlzLmJ1cm5lclRhcmdldGluZ01vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkSGFuZEluZGV4ID0gdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA9PT0gaW5kZXggPyAtMSA6IGluZGV4O1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUJ1cm5lck1vZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5IHx8IHRoaXMuc2Nyb2xsVmlzaWJsZSkgcmV0dXJuO1xuICAgIHNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJ1cm5lckNoYXJnZXMgPD0gMCkge1xuICAgICAgdGhpcy5zZXRQcm9jdG9yU3BlZWNoKCdObyBCdW5zZW4gQnVybmVyIGZ1ZWwgbGVmdCBmb3IgdGhpcyBkdWVsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzb3VuZEVuZ2luZS5wbGF5Q2FyZFNlbGVjdCgpO1xuICAgIHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSA9ICF0aGlzLmJ1cm5lclRhcmdldGluZ01vZGU7XG4gICAgaWYgKHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSkge1xuICAgICAgdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA9IC0xO1xuICAgICAgdGhpcy5zZXRQcm9jdG9yU3BlZWNoKCdTZWxlY3QgYW55IGFjdGl2ZSBTb2x1dGlvbiBCZWFrZXIgdG8gaWduaXRlIGEgXHUwMEQ3MiBCdW5zZW4gQnVybmVyIScpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZUhhbmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5IHx8IHRoaXMuc2Nyb2xsVmlzaWJsZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBsYXllckRlY2subGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNldFByb2N0b3JTcGVlY2goJ1lvdXIgcmVhY3Rpdml0eSBkZWNrIGhhcyBubyBmcmVzaCBzdHJpcHMgdG8gY3ljbGUhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgIHNvdW5kRW5naW5lLnBsYXlDYXJkRHJhdygpO1xuICAgIC8vIFB1dCBjdXJyZW50IGhhbmQgYmFjayBhdCBib3R0b20gb2YgZGVjayBhbmQgZHJhdyBmcmVzaCBjYXJkc1xuICAgIHRoaXMucGxheWVyRGVjay5wdXNoKC4uLnRoaXMucGxheWVySGFuZCk7XG4gICAgdGhpcy5wbGF5ZXJIYW5kID0gW107XG4gICAgdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA9IC0xO1xuICAgIHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhd1VwVG9IYW5kTGltaXQoKTtcbiAgICB0aGlzLnR1cm5zTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMudHVybnNMZWZ0IC0gMSk7XG4gICAgdGhpcy50dXJuTnVtYmVyKys7XG4gICAgdGhpcy5yZWJ1aWxkSGFuZFZpc3VhbHMoKTtcbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICAgIHRoaXMuc2V0UHJvY3RvclNwZWVjaCgnSGFuZCBjeWNsZWQgZm9yIGZyZXNoIG1ldGFsIHN0cmlwcyAoLTEgVHVybikuJyk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTbG90Q2xpY2soc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3kgfHwgdGhpcy5zY3JvbGxWaXNpYmxlKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuYm9hcmRTbG90c1tzbG90SW5kZXhdO1xuICAgIGlmICghc2xvdCB8fCAhc2xvdC5zb2x1dGlvbikgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSkge1xuICAgICAgdGhpcy5wbGFjZUJ1cm5lck9uU2xvdChzbG90SW5kZXgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbG90LmFjaWRUdXJucyA+IDApIHtcbiAgICAgIHNvdW5kRW5naW5lLnBsYXlBY2lkU2l6emxlKCk7XG4gICAgICB0aGlzLnNldFByb2N0b3JTcGVlY2goJ1RoYXQgc2xvdCBpcyBsb2NrZWQgYnkgYW4gQWNpZCBTcGlsbCEgVXNlIENvcnJvc2lvbiBHdWFyZCBvciB3YWl0IDEgdHVybi4nKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDkwLCAwLjAwMjUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkSGFuZEluZGV4IDwgMCB8fCB0aGlzLnNlbGVjdGVkSGFuZEluZGV4ID49IHRoaXMucGxheWVySGFuZC5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2V0UHJvY3RvclNwZWVjaCgnU2VsZWN0IGEgTWV0YWwgU3RyaXAgZnJvbSB5b3VyIGhhbmQgZmlyc3QsIHRoZW4gY2xpY2sgYSBTb2x1dGlvbiBCZWFrZXIuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5leGVjdXRlUmVhY3Rpb24odGhpcy5zZWxlY3RlZEhhbmRJbmRleCwgc2xvdEluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgZXhlY3V0ZVJlYWN0aW9uKGhhbmRJbmRleDogbnVtYmVyLCBzbG90SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1ldGFsID0gdGhpcy5wbGF5ZXJIYW5kW2hhbmRJbmRleF07XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuYm9hcmRTbG90c1tzbG90SW5kZXhdO1xuICAgIGlmICghbWV0YWwgfHwgIXNsb3QgfHwgIXNsb3Quc29sdXRpb24pIHJldHVybjtcblxuICAgIHRoaXMuYnVzeSA9IHRydWU7XG4gICAgY29uc3Qgc29sdXRpb24gPSBzbG90LnNvbHV0aW9uO1xuICAgIGNvbnN0IGJvb3N0ZWQgPSB0aGlzLmlzU2xvdEJ1cm5lckJvb3N0ZWQoc2xvdEluZGV4KTtcbiAgICBjb25zdCByZXN1bHQgPSBldmFsdWF0ZURpc3BsYWNlbWVudChtZXRhbCwgc29sdXRpb24sIHRoaXMuc3RyZWFrLCBib29zdGVkKTtcblxuICAgIGNvbnN0IGNhcmRWaXMgPSB0aGlzLmhhbmRWaXN1YWxzW2hhbmRJbmRleF07XG4gICAgY29uc3Qgc2xvdFZpcyA9IHRoaXMuc2xvdFZpc3VhbHNbc2xvdEluZGV4XTtcblxuICAgIC8vIEFuaW1hdGUgbWV0YWwgc3RyaXAgcGx1bmdpbmcgaW50byBiZWFrZXJcbiAgICBjb25zdCBmbHlpbmdTdHJpcCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoY2FyZFZpcy5jb250YWluZXIueCwgY2FyZFZpcy5jb250YWluZXIueSwgJ21ldGFsX3N0cmlwJylcbiAgICAgIC5zZXRTY2FsZShjYXJkVmlzLnN0cmlwLnNjYWxlWClcbiAgICAgIC5zZXRUaW50KG1ldGFsLnRpbnQpO1xuICAgIHRoaXMuZnhDb250YWluZXIuYWRkKGZseWluZ1N0cmlwKTtcbiAgICBjYXJkVmlzLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmbHlpbmdTdHJpcCxcbiAgICAgIHg6IHNsb3RWaXMuY29udGFpbmVyLngsXG4gICAgICB5OiBzbG90VmlzLmNvbnRhaW5lci55IC0gMTYsXG4gICAgICBhbmdsZTogMTgsXG4gICAgICBzY2FsZTogY2FyZFZpcy5zdHJpcC5zY2FsZVggKiAwLjgyLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBmbHlpbmdTdHJpcC5kZXN0cm95KCk7XG4gICAgICAgIGlmIChyZXN1bHQudmFsaWQpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVZhbGlkUmVhY3Rpb24oaGFuZEluZGV4LCBzbG90SW5kZXgsIHJlc3VsdCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVJbnZhbGlkUmVhY3Rpb24oaGFuZEluZGV4LCBzbG90SW5kZXgsIHJlc3VsdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVZhbGlkUmVhY3Rpb24oXG4gICAgaGFuZEluZGV4OiBudW1iZXIsXG4gICAgc2xvdEluZGV4OiBudW1iZXIsXG4gICAgcmVzdWx0OiBSZXR1cm5UeXBlPHR5cGVvZiBldmFsdWF0ZURpc3BsYWNlbWVudD5cbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuYm9hcmRTbG90c1tzbG90SW5kZXhdO1xuICAgIGNvbnN0IHN2ID0gdGhpcy5zbG90VmlzdWFsc1tzbG90SW5kZXhdO1xuXG4gICAgdGhpcy52YWxpZFBsYXlzKys7XG4gICAgdGhpcy5zdHJlYWsrKztcbiAgICB0aGlzLnNjb3JlICs9IHJlc3VsdC5zY29yZUdhaW5lZDtcbiAgICB0aGlzLmluZ290c0NsYWltZWQrKztcbiAgICB0aGlzLnR1cm5zTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMudHVybnNMZWZ0IC0gMSk7XG4gICAgdGhpcy50dXJuTnVtYmVyKys7XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBzYXZlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG5cbiAgICBzb3VuZEVuZ2luZS5wbGF5UHJlY2lwaXRhdGlvbihyZXN1bHQuYnVybmVyQm9vc3RlZCk7XG5cbiAgICAvLyBQbGF5IGFuaW1hdGVkIGJlYWtlciBwcmVjaXBpdGF0aW9uIHNwcml0ZXNoZWV0IVxuICAgIGNvbnN0IHByZWNpcFNjYWxlID0gKHN2LmhpdFpvbmUuaGVpZ2h0ICogMC42MikgLyAzMTg7XG4gICAgc3YuYmVha2VyLnNldFRleHR1cmUoJ2JlYWtlcl9wcmVjaXBfYW5pbScsIDApLnNldFNjYWxlKHByZWNpcFNjYWxlICogMC44NCk7XG4gICAgc3YuYmVha2VyLnBsYXkoJ2JlYWtlcl9wcmVjaXBpdGF0ZScpO1xuXG4gICAgLy8gSW1tZWRpYXRlbHkgcmVmbGVjdCB1cGRhdGVkIHN0YXRzIGluIEhVRFxuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNjb3JlOiAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5pbmdvdHNUZXh0LnNldFRleHQoYEluZ290czogJHt0aGlzLmluZ290c0NsYWltZWR9YCk7XG4gICAgdGhpcy50dXJuc1RleHQuc2V0VGV4dChgVHVybnM6ICR7dGhpcy50dXJuc0xlZnR9YCk7XG4gICAgdGhpcy50dXJuc1RleHQuc2V0Q29sb3IodGhpcy50dXJuc0xlZnQgPD0gNCA/ICcjZmY4NDcwJyA6ICcjZmZkOTdkJyk7XG5cbiAgICAvLyBCcmlsbGlhbnQgZ29sZCAmIHNpbHZlciBjcnlzdGFsIGxpZ2h0IGJ1cnN0cyArIHJpc2luZyBidWJibGVzXG4gICAgdGhpcy5zcGF3bkNyeXN0YWxMaWdodEJ1cnN0KHN2LmNvbnRhaW5lci54LCBzdi5jb250YWluZXIueSwgcmVzdWx0LnNvbHV0aW9uLmluZ290VGludCwgcmVzdWx0LmJ1cm5lckJvb3N0ZWQpO1xuXG4gICAgLy8gQ2xhaW0gZ2xlYW1pbmcgcHVyZSBtZXRhbGxpYyBpbmdvdCBmbHlpbmcgdXAgdG8gSW5nb3RzIGNvdW50ZXJcbiAgICBjb25zdCBpbmdvdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3YuY29udGFpbmVyLngsIHN2LmNvbnRhaW5lci55IC0gMTIsICdtZXRhbF9pbmdvdCcpXG4gICAgICAuc2V0U2NhbGUoMC4xKVxuICAgICAgLnNldFRpbnQocmVzdWx0LnNvbHV0aW9uLmluZ290VGludCk7XG4gICAgdGhpcy5meENvbnRhaW5lci5hZGQoaW5nb3QpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGluZ290LFxuICAgICAgc2NhbGU6IDAuMzQsXG4gICAgICB5OiBzdi5jb250YWluZXIueSAtIDY4LFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGluZ290LFxuICAgICAgICAgIHg6IHRoaXMuaW5nb3RzVGV4dC54IC0gNDAsXG4gICAgICAgICAgeTogdGhpcy5pbmdvdHNUZXh0LnksXG4gICAgICAgICAgc2NhbGU6IDAuMTQsXG4gICAgICAgICAgYWxwaGE6IDAuMixcbiAgICAgICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGluZ290LmRlc3Ryb3koKSxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gRmxvYXRpbmcgc2NvcmUgcG9wdXBcbiAgICBjb25zdCBib251c1RhZ3M6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKHJlc3VsdC5wcmVjaXNpb25Cb251cykgYm9udXNUYWdzLnB1c2goJ1BSRUNJU0lPTiArNzUnKTtcbiAgICBpZiAocmVzdWx0LmJ1cm5lckJvb3N0ZWQpIGJvbnVzVGFncy5wdXNoKCdcdTAwRDcyIEJVUk5FUicpO1xuICAgIGNvbnN0IHBvcExhYmVsID0gYCske3Jlc3VsdC5zY29yZUdhaW5lZH0ke2JvbnVzVGFncy5sZW5ndGggPyBgXFxuJHtib251c1RhZ3Muam9pbignIFx1MjAyMiAnKX1gIDogJyd9YDtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN2LmNvbnRhaW5lci54LCBzdi5jb250YWluZXIueSAtIDQ0LCBwb3BMYWJlbCwgJyNmZmU1N2YnKTtcblxuICAgIHRoaXMuc2hvd0VxdWF0aW9uQmFubmVyKHJlc3VsdC5lcXVhdGlvbiwgJyNmZmU1OTknKTtcbiAgICB0aGlzLnNldFByb2N0b3JTcGVlY2gocmVzdWx0LnJlYXNvbik7XG5cbiAgICAvLyBSZW1vdmUgcGxheWVkIG1ldGFsIGNhcmQgYW5kIGNsZWFyIHNvbHV0aW9uIHNsb3RcbiAgICB0aGlzLnBsYXllckhhbmQuc3BsaWNlKGhhbmRJbmRleCwgMSk7XG4gICAgdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA9IC0xO1xuICAgIHNsb3Quc29sdXRpb24gPSBudWxsO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDc4MCwgKCkgPT4ge1xuICAgICAgc3YuYmVha2VyLnN0b3AoKTtcbiAgICAgIHN2LmJlYWtlci5zZXRUZXh0dXJlKCdiZWFrZXJfc29sdXRpb24nKTtcbiAgICAgIHRoaXMuZmluaXNoUGxheWVyVHVybigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVJbnZhbGlkUmVhY3Rpb24oXG4gICAgaGFuZEluZGV4OiBudW1iZXIsXG4gICAgc2xvdEluZGV4OiBudW1iZXIsXG4gICAgcmVzdWx0OiBSZXR1cm5UeXBlPHR5cGVvZiBldmFsdWF0ZURpc3BsYWNlbWVudD5cbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3YgPSB0aGlzLnNsb3RWaXN1YWxzW3Nsb3RJbmRleF07XG5cbiAgICB0aGlzLmludmFsaWRQbGF5cysrO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAvLyBQcm9jdG9yIHBlbmFsdHk6IGxvc2VzIHRoZSB0dXJuICsgMSBwZW5hbHR5IHR1cm4hXG4gICAgdGhpcy50dXJuc0xlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnR1cm5zTGVmdCAtIDIpO1xuICAgIHRoaXMudHVybk51bWJlcisrO1xuXG4gICAgc291bmRFbmdpbmUucGxheUludmFsaWRGaXp6bGUoKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNDAsIDAuMDA0NSk7XG5cbiAgICAvLyBHcmF5IHNtb2tlIGZpenpsZSBwYXJ0aWNsZXNcbiAgICBjb25zdCBwdWZmID0gdGhpcy5hZGQucGFydGljbGVzKHN2LmNvbnRhaW5lci54LCBzdi5jb250YWluZXIueSAtIDEwLCAnZnhfc21va2UnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDI1LCBtYXg6IDgwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IDIxMCwgbWF4OiAzMzAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjUsIGVuZDogMS40IH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC43LCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiA2NTAsXG4gICAgICBxdWFudGl0eTogMTIsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5meENvbnRhaW5lci5hZGQocHVmZik7XG4gICAgcHVmZi5leHBsb2RlKDEyKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNzAwLCAoKSA9PiBwdWZmLmRlc3Ryb3koKSk7XG5cbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN2LmNvbnRhaW5lci54LCBzdi5jb250YWluZXIueSAtIDM2LCAnTk8gUkVBQ1RJT04hXFxuLTEgUGVuYWx0eSBUdXJuJywgJyNmZjhjN2EnKTtcbiAgICB0aGlzLnNob3dFcXVhdGlvbkJhbm5lcihyZXN1bHQuZXF1YXRpb24sICcjZmY5NDgyJyk7XG4gICAgdGhpcy5zZXRQcm9jdG9yU3BlZWNoKGBQZW5hbHR5ISAke3Jlc3VsdC5yZWFzb259YCk7XG5cbiAgICAvLyBXYXN0ZWQgbWV0YWwgY2FyZCBpcyBkaXNjYXJkZWRcbiAgICB0aGlzLnBsYXllckhhbmQuc3BsaWNlKGhhbmRJbmRleCwgMSk7XG4gICAgdGhpcy5zZWxlY3RlZEhhbmRJbmRleCA9IC0xO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDYyMCwgKCkgPT4ge1xuICAgICAgdGhpcy5maW5pc2hQbGF5ZXJUdXJuKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFBsYXllclR1cm4oKTogdm9pZCB7XG4gICAgLy8gRHJhdyByZXBsYWNlbWVudCBtZXRhbCBjYXJkKHMpXG4gICAgdGhpcy5kcmF3VXBUb0hhbmRMaW1pdCgpO1xuICAgIHRoaXMucmVidWlsZEhhbmRWaXN1YWxzKCk7XG5cbiAgICAvLyBDaGVjayBpbW1lZGlhdGUgVmljdG9yeSBiZWZvcmUgUHJvY3RvciByZWZpbGxzXG4gICAgaWYgKHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCkpIHtcbiAgICAgIHRoaXMuYnVzeSA9IGZhbHNlO1xuICAgICAgdGhpcy5sYXlvdXRBbGwoKTtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUHJvY3RvcidzIFR1cm46IHRpY2sgaGF6YXJkcy9idXJuZXJzLCByZWZpbGwgZW1wdHkgc2xvdHMsIG9jY2FzaW9uYWwgQWNpZCBTcGlsbFxuICAgIHRoaXMucHJvY3RvclR1cm5Db3VudGVyKys7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuYm9hcmRTbG90cykge1xuICAgICAgaWYgKHMuYWNpZFR1cm5zID4gMCkgcy5hY2lkVHVybnMtLTtcbiAgICAgIGlmIChzLmJ1cm5lclR1cm5zID4gMCkgcy5idXJuZXJUdXJucy0tO1xuICAgICAgaWYgKCFzLnNvbHV0aW9uICYmIHRoaXMucHJvY3RvckRlY2subGVuZ3RoID4gMCkge1xuICAgICAgICBzLnNvbHV0aW9uID0gdGhpcy5wcm9jdG9yRGVjay5zaGlmdCgpID8/IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRXZlcnkgMyB0dXJucywgR3VpbGQgUHJvY3RvciBzcGxhc2hlcyBhbiBBY2lkIFNwaWxsIG9uIGEgcmFuZG9tIGFjdGl2ZSBzbG90XG4gICAgaWYgKHRoaXMucHJvY3RvclR1cm5Db3VudGVyICUgMyA9PT0gMCkge1xuICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMuYm9hcmRTbG90cy5maWx0ZXIoKHMpID0+IHMuc29sdXRpb24gIT09IG51bGwgJiYgcy5hY2lkVHVybnMgPT09IDApO1xuICAgICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID4gMCkge1xuICAgICAgICBpZiAodGhpcy5hY2lkR3VhcmRBY3RpdmUpIHtcbiAgICAgICAgICB0aGlzLmFjaWRHdWFyZEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHNvdW5kRW5naW5lLnBsYXlHdWFyZFNoaWVsZCgpO1xuICAgICAgICAgIHRoaXMuc2V0UHJvY3RvclNwZWVjaCgnWW91ciBDb3Jyb3Npb24gR3VhcmQgZGVmbGVjdGVkIG15IEFjaWQgU3BpbGwhJyk7XG4gICAgICAgICAgdGhpcy5zaG93RXF1YXRpb25CYW5uZXIoJ0NvcnJvc2lvbiBHdWFyZCBCbG9ja2VkIEluY29taW5nIEFjaWQgU3BpbGwhJywgJyM3ZWU4ZmEnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCB2aWN0aW0gPSBjYW5kaWRhdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNhbmRpZGF0ZXMubGVuZ3RoKV07XG4gICAgICAgICAgdmljdGltLmFjaWRUdXJucyA9IDE7XG4gICAgICAgICAgc291bmRFbmdpbmUucGxheUFjaWRTaXp6bGUoKTtcbiAgICAgICAgICBjb25zdCBzdiA9IHRoaXMuc2xvdFZpc3VhbHNbdmljdGltLmluZGV4XTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3Qoc3YuY29udGFpbmVyLngsIHN2LmNvbnRhaW5lci55LCAweDgyZTYzNSwgMTYpO1xuICAgICAgICAgIHRoaXMuc2V0UHJvY3RvclNwZWVjaChgQWNpZCBTcGlsbCEgJHt2aWN0aW0uc29sdXRpb24/LmZvcm11bGF9IGlzIGNvcnJvZGVkIGFuZCBsb2NrZWQgZm9yIDEgdHVybi5gKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYnVzeSA9IGZhbHNlO1xuICAgIHRoaXMubGF5b3V0QWxsKCk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0VuZENvbmRpdGlvbnMoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgYWN0aXZlQ291bnQgPSB0aGlzLmJvYXJkU2xvdHMuZmlsdGVyKChzKSA9PiBzLnNvbHV0aW9uICE9PSBudWxsKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWxSZW1haW5pbmcgPSB0aGlzLnByb2N0b3JEZWNrLmxlbmd0aCArIGFjdGl2ZUNvdW50O1xuXG4gICAgaWYgKHRvdGFsUmVtYWluaW5nID09PSAwKSB7XG4gICAgICB0aGlzLmVuZER1ZWwodHJ1ZSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXJuc0xlZnQgPD0gMCB8fCAodGhpcy5wbGF5ZXJIYW5kLmxlbmd0aCA9PT0gMCAmJiB0aGlzLnBsYXllckRlY2subGVuZ3RoID09PSAwKSkge1xuICAgICAgdGhpcy5lbmREdWVsKGZhbHNlKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgZW5kRHVlbChkaWRXaW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy52aWN0b3J5ID0gZGlkV2luO1xuICAgIHRoaXMuYnVzeSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRIYW5kSW5kZXggPSAtMTtcbiAgICB0aGlzLmJ1cm5lclRhcmdldGluZ01vZGUgPSBmYWxzZTtcblxuICAgIGlmIChkaWRXaW4pIHtcbiAgICAgIC8vIEJvbnVzIGZvciB1bnVzZWQgdHVybnNcbiAgICAgIGNvbnN0IHR1cm5Cb251cyA9IHRoaXMudHVybnNMZWZ0ICogNTA7XG4gICAgICB0aGlzLnNjb3JlICs9IHR1cm5Cb251cztcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICBzYXZlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICAgIH1cbiAgICAgIC8vIENlbGVicmF0b3J5IGdvbGQgY3J5c3RhbCBzaG93ZXJcbiAgICAgIHRoaXMuc3Bhd25DcnlzdGFsTGlnaHRCdXJzdCh0aGlzLnZpZXdXICogMC4zNSwgdGhpcy52aWV3SCAqIDAuNDIsIDB4ZmZkOTVlLCB0cnVlKTtcbiAgICAgIHRoaXMuc3Bhd25DcnlzdGFsTGlnaHRCdXJzdCh0aGlzLnZpZXdXICogMC42NSwgdGhpcy52aWV3SCAqIDAuNDIsIDB4ZThmNGZmLCB0cnVlKTtcbiAgICB9XG5cbiAgICBzb3VuZEVuZ2luZS5wbGF5RmFuZmFyZShkaWRXaW4pO1xuXG4gICAgY29uc3QgdG90YWxBdHRlbXB0cyA9IE1hdGgubWF4KDEsIHRoaXMudmFsaWRQbGF5cyArIHRoaXMuaW52YWxpZFBsYXlzKTtcbiAgICBjb25zdCBhY2N1cmFjeSA9IE1hdGgucm91bmQoKHRoaXMudmFsaWRQbGF5cyAvIHRvdGFsQXR0ZW1wdHMpICogMTAwKTtcbiAgICBjb25zdCBncmFkZSA9ICFkaWRXaW5cbiAgICAgID8gJ0MnXG4gICAgICA6IGFjY3VyYWN5ID49IDkwICYmIHRoaXMudHVybnNMZWZ0ID49IDRcbiAgICAgICAgPyAnUydcbiAgICAgICAgOiBhY2N1cmFjeSA+PSA3NVxuICAgICAgICAgID8gJ0EnXG4gICAgICAgICAgOiAnQic7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5nZXRCeU5hbWUoJ2dvSGVhZGluZycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGhlYWRpbmcuc2V0VGV4dChkaWRXaW4gPyAnR1VJTEQgVklDVE9SWSEnIDogJ0RVRUwgRVhQSVJFRCcpO1xuICAgIGhlYWRpbmcuc2V0Q29sb3IoZGlkV2luID8gJyNmZmUwN2QnIDogJyNmZjk5ODInKTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5nZXRCeU5hbWUoJ2dvU3RhdHMnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBzdGF0cy5zZXRUZXh0KFxuICAgICAgW1xuICAgICAgICBgRmluYWwgU2NvcmU6ICR7dGhpcy5zY29yZX0gICBcdTIwMjIgICBCZXN0OiAke3RoaXMuYmVzdFNjb3JlfWAsXG4gICAgICAgIGBJbmdvdHMgQ2xhaW1lZDogJHt0aGlzLmluZ290c0NsYWltZWR9IC8gJHtUT1RBTF9TT0xVVElPTlN9ICAgXHUyMDIyICAgR3VpbGQgUmFuazogJHtncmFkZX1gLFxuICAgICAgICBgUmVhY3Rpb24gQWNjdXJhY3k6ICR7YWNjdXJhY3l9JSAoJHt0aGlzLnZhbGlkUGxheXN9IFZhbGlkIC8gJHt0aGlzLmludmFsaWRQbGF5c30gRml6emxlZClgLFxuICAgICAgICBkaWRXaW5cbiAgICAgICAgICA/ICdBbGwgcml2YWwgc2FsdCBzb2x1dGlvbnMgZGlzcGxhY2VkISBUaGUgR3VpbGQgaG9ub3JzIHlvdXIgbWFzdGVyeS4nXG4gICAgICAgICAgOiAnVGhlIFByb2N0b3JcdTIwMTlzIGhvdXJnbGFzcyByYW4gZHJ5LiBSZXZpZXcgdGhlIFJlYWN0aXZpdHkgU2Nyb2xsIGFuZCB0cnkgYWdhaW4hJyxcbiAgICAgIF0uam9pbignXFxuJylcbiAgICApO1xuXG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMubGF5b3V0R2FtZU92ZXJPdmVybGF5KCk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFZpc3VhbCBGZWVkYmFjayAmIFJlZnJlc2ggLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgcmVmcmVzaFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gdGhpcy5ib2FyZFNsb3RzLmZpbHRlcigocykgPT4gcy5zb2x1dGlvbiAhPT0gbnVsbCkubGVuZ3RoO1xuICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMucHJvY3RvckRlY2subGVuZ3RoICsgYWN0aXZlQ291bnQ7XG5cbiAgICB0aGlzLnNvbHV0aW9uc1RleHQuc2V0VGV4dChgU29sdXRpb25zOiAke3JlbWFpbmluZ30vJHtUT1RBTF9TT0xVVElPTlN9YCk7XG4gICAgdGhpcy50dXJuc1RleHQuc2V0VGV4dChgVHVybnM6ICR7dGhpcy50dXJuc0xlZnR9YCk7XG4gICAgdGhpcy50dXJuc1RleHQuc2V0Q29sb3IodGhpcy50dXJuc0xlZnQgPD0gNCA/ICcjZmY4NDcwJyA6ICcjZmZkOTdkJyk7XG4gICAgdGhpcy5pbmdvdHNUZXh0LnNldFRleHQoYEluZ290czogJHt0aGlzLmluZ290c0NsYWltZWR9YCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU2NvcmU6ICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmRlY2tDb3VudFRleHQuc2V0VGV4dChgTWV0YWwgRGVjazogJHt0aGlzLnBsYXllckRlY2subGVuZ3RofWApO1xuXG4gICAgdGhpcy5ndWFyZENvdW50VGV4dC5zZXRUZXh0KGBcdTAwRDcke3RoaXMuZ3VhcmRDaGFyZ2VzfWApO1xuICAgIHRoaXMuZ3VhcmRTdGF0dXNUZXh0LnNldFRleHQodGhpcy5hY2lkR3VhcmRBY3RpdmUgPyAnQVJNRUQnIDogJycpO1xuICAgIHRoaXMuYnVybmVyQ291bnRUZXh0LnNldFRleHQoYFx1MDBENyR7dGhpcy5idXJuZXJDaGFyZ2VzfWApO1xuXG4gICAgaWYgKHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSkge1xuICAgICAgdGhpcy5oYW5kUHJvbXB0VGV4dC5zZXRUZXh0KCdDbGljayBhbnkgYWN0aXZlIFNvbHV0aW9uIEJlYWtlciB0byBpZ25pdGUgYSBcdTAwRDcyIEJ1bnNlbiBCdXJuZXInKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRIYW5kSW5kZXggPj0gMCAmJiB0aGlzLnBsYXllckhhbmRbdGhpcy5zZWxlY3RlZEhhbmRJbmRleF0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLnBsYXllckhhbmRbdGhpcy5zZWxlY3RlZEhhbmRJbmRleF07XG4gICAgICB0aGlzLmhhbmRQcm9tcHRUZXh0LnNldFRleHQoYFNlbGVjdGVkICR7bS5uYW1lfSAoJHttLnN5bWJvbH0pIFx1MjAxNCBDbGljayBhIFNvbHV0aW9uIEJlYWtlciB0byByZWFjdCFgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICAgIHRoaXMuaGFuZFByb21wdFRleHQuc2V0VGV4dChcbiAgICAgICAgaXNUb3VjaFxuICAgICAgICAgID8gJ1RhcCBvciBkcmFnIGEgTWV0YWwgU3RyaXAgb250byBhIFNvbHV0aW9uIEJlYWtlcidcbiAgICAgICAgICA6ICdDbGljayBvciBkcmFnIGEgTWV0YWwgU3RyaXAgb250byBhIFNvbHV0aW9uIEJlYWtlciAoVGFiOiBSZWFjdGl2aXR5IFNjcm9sbCknXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBib2FyZCBzbG90c1xuICAgIHRoaXMuYm9hcmRTbG90cy5mb3JFYWNoKChzbG90LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN2ID0gdGhpcy5zbG90VmlzdWFsc1tpZHhdO1xuICAgICAgaWYgKCFzdikgcmV0dXJuO1xuICAgICAgY29uc3QgaGFzU29sID0gc2xvdC5zb2x1dGlvbiAhPT0gbnVsbDtcbiAgICAgIHN2LmJlYWtlci5zZXRWaXNpYmxlKGhhc1NvbCk7XG4gICAgICBzdi5mb3JtdWxhVGV4dC5zZXRWaXNpYmxlKGhhc1NvbCk7XG4gICAgICBzdi5uYW1lVGV4dC5zZXRWaXNpYmxlKGhhc1NvbCk7XG4gICAgICBzdi50YXJnZXRCYWRnZS5zZXRWaXNpYmxlKGhhc1NvbCk7XG4gICAgICBzdi5hY2lkU3ByaXRlLnNldFZpc2libGUoaGFzU29sICYmIHNsb3QuYWNpZFR1cm5zID4gMCk7XG4gICAgICBzdi5zdGF0dXNCYWRnZS5zZXRWaXNpYmxlKGhhc1NvbCAmJiBzbG90LmFjaWRUdXJucyA+IDApO1xuICAgICAgc3YuYnVybmVyU3ByaXRlLnNldFZpc2libGUoaGFzU29sICYmIHNsb3QuYnVybmVyVHVybnMgPiAwKTtcbiAgICAgIHN2LmJ1cm5lckJhZGdlLnNldFZpc2libGUoaGFzU29sICYmIHRoaXMuaXNTbG90QnVybmVyQm9vc3RlZChpZHgpKTtcblxuICAgICAgc3YubGlxdWlkR2xvdy5jbGVhcigpO1xuICAgICAgaWYgKGhhc1NvbCAmJiBzbG90LnNvbHV0aW9uKSB7XG4gICAgICAgIHN2LmZvcm11bGFUZXh0LnNldFRleHQoc2xvdC5zb2x1dGlvbi5mb3JtdWxhKTtcbiAgICAgICAgc3YubmFtZVRleHQuc2V0VGV4dChzbG90LnNvbHV0aW9uLm5hbWUpO1xuICAgICAgICBzdi50YXJnZXRCYWRnZS5zZXRUZXh0KFxuICAgICAgICAgIHNsb3Quc29sdXRpb24uaXNBY2lkXG4gICAgICAgICAgICA/IGBEaXNwbGFjZTogSFx1MjA3QWBcbiAgICAgICAgICAgIDogYERpc3BsYWNlOiAke3Nsb3Quc29sdXRpb24udGFyZ2V0U3ltYm9sfWBcbiAgICAgICAgKTtcbiAgICAgICAgc3YuYmVha2VyLnNldFRpbnQoUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZXJwb2xhdGUuQ29sb3JXaXRoQ29sb3IoXG4gICAgICAgICAgUGhhc2VyLkRpc3BsYXkuQ29sb3IuVmFsdWVUb0NvbG9yKDB4ZmZmZmZmKSxcbiAgICAgICAgICBQaGFzZXIuRGlzcGxheS5Db2xvci5WYWx1ZVRvQ29sb3Ioc2xvdC5zb2x1dGlvbi5saXF1aWRUaW50KSxcbiAgICAgICAgICAxMDAsXG4gICAgICAgICAgNDhcbiAgICAgICAgKS5jb2xvcik7XG5cbiAgICAgICAgLy8gTHVtaW5vdXMgY29sb3JlZCBzb2x1dGlvbiBnbG93IGJlaGluZCBnbGFzcyBiZWFrZXJcbiAgICAgICAgY29uc3QgZ2xvd1IgPSBzdi5oaXRab25lLndpZHRoICogMC4zNDtcbiAgICAgICAgc3YubGlxdWlkR2xvdy5maWxsU3R5bGUoc2xvdC5zb2x1dGlvbi5saXF1aWRUaW50LCAwLjI0KTtcbiAgICAgICAgc3YubGlxdWlkR2xvdy5maWxsQ2lyY2xlKDAsIDYsIGdsb3dSKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBoYW5kIGNhcmQgZnJhbWVzICYgbGlmdFxuICAgIHRoaXMuaGFuZFZpc3VhbHMuZm9yRWFjaCgodmlzLCBpKSA9PiB7XG4gICAgICBjb25zdCBtZXRhbCA9IHRoaXMucGxheWVySGFuZFtpXTtcbiAgICAgIGlmICghbWV0YWwpIHJldHVybjtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gaSA9PT0gdGhpcy5zZWxlY3RlZEhhbmRJbmRleDtcbiAgICAgIHRoaXMuZHJhd0hhbmRDYXJkRnJhbWUodmlzLCBtZXRhbCwgc2VsZWN0ZWQpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgeTogdmlzLmJhc2VZICsgKHNlbGVjdGVkID8gLTE2IDogMCksXG4gICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hTbG90SGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoU2xvdEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hvd1RhcmdldCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYnVzeSAmJiAodGhpcy5zZWxlY3RlZEhhbmRJbmRleCA+PSAwIHx8IHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSk7XG4gICAgdGhpcy5ib2FyZFNsb3RzLmZvckVhY2goKHNsb3QsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3YgPSB0aGlzLnNsb3RWaXN1YWxzW2lkeF07XG4gICAgICBpZiAoIXN2KSByZXR1cm47XG4gICAgICBzdi50YXJnZXRHbG93LmNsZWFyKCk7XG4gICAgICBpZiAoIXNsb3Quc29sdXRpb24pIHJldHVybjtcblxuICAgICAgY29uc3QgdyA9IHN2LmhpdFpvbmUud2lkdGg7XG4gICAgICBjb25zdCBoID0gc3YuaGl0Wm9uZS5oZWlnaHQ7XG4gICAgICBpZiAoc2xvdC5hY2lkVHVybnMgPiAwKSB7XG4gICAgICAgIHN2LnRhcmdldEdsb3cubGluZVN0eWxlKDMsIDB4N2JlMDM4LCAwLjkpO1xuICAgICAgICBzdi50YXJnZXRHbG93LnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiAtIDIsIC1oIC8gMiAtIDIsIHcgKyA0LCBoICsgNCwgMTMpO1xuICAgICAgfSBlbHNlIGlmIChzaG93VGFyZ2V0KSB7XG4gICAgICAgIGNvbnN0IGNvbCA9IHRoaXMuYnVybmVyVGFyZ2V0aW5nTW9kZSA/IDB4ZmZhYTMzIDogMHhmZmU0Nzg7XG4gICAgICAgIHN2LnRhcmdldEdsb3cubGluZVN0eWxlKDMsIGNvbCwgMC45KTtcbiAgICAgICAgc3YudGFyZ2V0R2xvdy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgLSAzLCAtaCAvIDIgLSAzLCB3ICsgNiwgaCArIDYsIDE0KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0UHJvY3RvclNwZWVjaChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucHJvY3RvclNwZWVjaFRleHQuc2V0VGV4dChgUHJvY3RvcjogXCIke21zZ31cImApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RXF1YXRpb25CYW5uZXIodGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5lcXVhdGlvbkJhbm5lclRleHQuc2V0VGV4dCh0ZXh0KS5zZXRDb2xvcihjb2xvcikuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy5yZWRyYXdFcXVhdGlvbkJhbm5lcigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdFcXVhdGlvbkJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmVxdWF0aW9uQmFubmVyQmcuY2xlYXIoKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmVxdWF0aW9uQmFubmVyVGV4dC50ZXh0O1xuICAgIGlmICghdHh0KSByZXR1cm47XG4gICAgY29uc3QgcGFkWCA9IDE4O1xuICAgIGNvbnN0IHBhZFkgPSA2O1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4odGhpcy52aWV3VyAtIDQwLCB0aGlzLmVxdWF0aW9uQmFubmVyVGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCBiaCA9IHRoaXMuZXF1YXRpb25CYW5uZXJUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuICAgIHRoaXMuZXF1YXRpb25CYW5uZXJCZy5maWxsU3R5bGUoMHgxYTBlMDYsIDAuODgpO1xuICAgIHRoaXMuZXF1YXRpb25CYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmVxdWF0aW9uQmFubmVyVGV4dC54IC0gYncgLyAyLFxuICAgICAgdGhpcy5lcXVhdGlvbkJhbm5lclRleHQueSAtIGJoIC8gMixcbiAgICAgIGJ3LFxuICAgICAgYmgsXG4gICAgICA4XG4gICAgKTtcbiAgICB0aGlzLmVxdWF0aW9uQmFubmVyQmcubGluZVN0eWxlKDEuNSwgMHhkOWFjNTcsIDAuOCk7XG4gICAgdGhpcy5lcXVhdGlvbkJhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5lcXVhdGlvbkJhbm5lclRleHQueCAtIGJ3IC8gMixcbiAgICAgIHRoaXMuZXF1YXRpb25CYW5uZXJUZXh0LnkgLSBiaCAvIDIsXG4gICAgICBidyxcbiAgICAgIGJoLFxuICAgICAgOFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3J5c3RhbExpZ2h0QnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGluZ290VGludDogbnVtYmVyLCBib29zdGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgLy8gRXhwYW5kaW5nIGdvbGRlbiAmIHNpbHZlciBmb2lsIGxpZ2h0IHJpbmdzXG4gICAgY29uc3QgcmluZzEgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMTQsIDB4ZmZmM2IwLCAwLjU1KS5zZXRTdHJva2VTdHlsZSgzLCAweGZmZDg0ZCwgMSk7XG4gICAgY29uc3QgcmluZzIgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMTAsIDB4ZmZmZmZmLCAwLjM1KS5zZXRTdHJva2VTdHlsZSgyLCAweGU4ZjRmZiwgMC45NSk7XG4gICAgdGhpcy5meENvbnRhaW5lci5hZGQoW3JpbmcxLCByaW5nMl0pO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcxLFxuICAgICAgcmFkaXVzOiBib29zdGVkID8gMTE1IDogODgsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nMS5kZXN0cm95KCksXG4gICAgfSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcyLFxuICAgICAgcmFkaXVzOiBib29zdGVkID8gOTAgOiA2NixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgIGRlbGF5OiA3MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcyLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIEdvbGQgJiBzaWx2ZXIgY3J5c3RhbCBzcGFya2xlIGJ1cnN0XG4gICAgY29uc3Qgc3BhcmtzID0gdGhpcy5hZGQucGFydGljbGVzKHgsIHksICdmeF9zcGFyaycsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNzAsIG1heDogYm9vc3RlZCA/IDI0MCA6IDE4MCB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IGJvb3N0ZWQgPyAwLjk1IDogMC43MiwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDQ1MCwgbWF4OiA4MjAgfSxcbiAgICAgIHRpbnQ6IFsweGZmZTA2NiwgMHhmZmZmZmYsIDB4ZTNmMmZmLCBpbmdvdFRpbnRdLFxuICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmZ4Q29udGFpbmVyLmFkZChzcGFya3MpO1xuICAgIHNwYXJrcy5leHBsb2RlKGJvb3N0ZWQgPyAzNiA6IDI0KTtcblxuICAgIC8vIFJpc2luZyBlZmZlcnZlc2NlbnQgYmVha2VyIGJ1YmJsZXNcbiAgICBjb25zdCBidWJibGVzID0gdGhpcy5hZGQucGFydGljbGVzKHgsIHkgKyAxMCwgJ2Z4X2J1YmJsZScsIHtcbiAgICAgIHg6IHsgbWluOiAtMjgsIG1heDogMjggfSxcbiAgICAgIHNwZWVkWTogeyBtaW46IC0xMzAsIG1heDogLTU1IH0sXG4gICAgICBzcGVlZFg6IHsgbWluOiAtMTgsIG1heDogMTggfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjQ1LCBlbmQ6IDAuODUgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjksIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDcyMCxcbiAgICAgIHRpbnQ6IFsweGZmZmZmZiwgMHhjN2YwZmYsIDB4ZmZlOWEzXSxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmZ4Q29udGFpbmVyLmFkZChidWJibGVzKTtcbiAgICBidWJibGVzLmV4cGxvZGUoMTYpO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwMCwgKCkgPT4ge1xuICAgICAgc3BhcmtzLmRlc3Ryb3koKTtcbiAgICAgIGJ1YmJsZXMuZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuYWRkLnBhcnRpY2xlcyh4LCB5LCAnZnhfc3BhcmsnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDU1LCBtYXg6IDE1MCB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNjUsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDUyMCxcbiAgICAgIHRpbnQ6IFtjb2xvciwgMHhmZmZmZmZdLFxuICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmZ4Q29udGFpbmVyLmFkZChwKTtcbiAgICBwLmV4cGxvZGUoY291bnQpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2MDAsICgpID0+IHAuZGVzdHJveSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMWMwZjA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZnhDb250YWluZXIuYWRkKHQpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gNTQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNZXRhbENhcmREZWYsIE1ldGFsU3ltYm9sLCBSZWFjdGlvblJlc3VsdCwgU29sdXRpb25DYXJkRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQWN0aXZpdHlTZXJpZXNFbnRyeSB7XG4gIHN5bWJvbDogTWV0YWxTeW1ib2w7XG4gIG5hbWU6IHN0cmluZztcbiAgcmFuazogbnVtYmVyO1xuICBpc1JlZmVyZW5jZT86IGJvb2xlYW47XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbi8qKiBSZWFsIEhTIENoZW1pc3RyeSBNZXRhbCBBY3Rpdml0eSBTZXJpZXMgKG1vc3QgcmVhY3RpdmUgLT4gbGVhc3QgcmVhY3RpdmUpLiAqL1xuZXhwb3J0IGNvbnN0IEFDVElWSVRZX1NFUklFUzogQWN0aXZpdHlTZXJpZXNFbnRyeVtdID0gW1xuICB7IHN5bWJvbDogJ0snLCBuYW1lOiAnUG90YXNzaXVtJywgcmFuazogMTMsIGNvbG9yOiAnI2Y1ZDc2ZScgfSxcbiAgeyBzeW1ib2w6ICdOYScsIG5hbWU6ICdTb2RpdW0nLCByYW5rOiAxMiwgY29sb3I6ICcjZjJjYTUyJyB9LFxuICB7IHN5bWJvbDogJ0NhJywgbmFtZTogJ0NhbGNpdW0nLCByYW5rOiAxMSwgY29sb3I6ICcjZTZjODhhJyB9LFxuICB7IHN5bWJvbDogJ01nJywgbmFtZTogJ01hZ25lc2l1bScsIHJhbms6IDEwLCBjb2xvcjogJyNkNmU0ZWQnIH0sXG4gIHsgc3ltYm9sOiAnQWwnLCBuYW1lOiAnQWx1bWludW0nLCByYW5rOiA5LCBjb2xvcjogJyNjNGQ0ZTAnIH0sXG4gIHsgc3ltYm9sOiAnWm4nLCBuYW1lOiAnWmluYycsIHJhbms6IDgsIGNvbG9yOiAnI2E4YmZkMScgfSxcbiAgeyBzeW1ib2w6ICdGZScsIG5hbWU6ICdJcm9uJywgcmFuazogNywgY29sb3I6ICcjOWVhOGIzJyB9LFxuICB7IHN5bWJvbDogJ1NuJywgbmFtZTogJ1RpbicsIHJhbms6IDYsIGNvbG9yOiAnI2M0Y2RkNCcgfSxcbiAgeyBzeW1ib2w6ICdQYicsIG5hbWU6ICdMZWFkJywgcmFuazogNSwgY29sb3I6ICcjOGY5YmE4JyB9LFxuICB7IHN5bWJvbDogJ0gnLCBuYW1lOiAnKEh5ZHJvZ2VuKScsIHJhbms6IDQsIGlzUmVmZXJlbmNlOiB0cnVlLCBjb2xvcjogJyM5Y2U2ZmYnIH0sXG4gIHsgc3ltYm9sOiAnQ3UnLCBuYW1lOiAnQ29wcGVyJywgcmFuazogMywgY29sb3I6ICcjZTA4YjUzJyB9LFxuICB7IHN5bWJvbDogJ0FnJywgbmFtZTogJ1NpbHZlcicsIHJhbms6IDIsIGNvbG9yOiAnI2VlZjRmYScgfSxcbiAgeyBzeW1ib2w6ICdBdScsIG5hbWU6ICdHb2xkJywgcmFuazogMSwgY29sb3I6ICcjZmZkOTVlJyB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE1FVEFMX0NBVEFMT0c6IFJlY29yZDxFeGNsdWRlPE1ldGFsU3ltYm9sLCAnSCcgfCAnQXUnPiwgT21pdDxNZXRhbENhcmREZWYsICdpZCc+PiA9IHtcbiAgSzoge1xuICAgIHN5bWJvbDogJ0snLFxuICAgIG5hbWU6ICdQb3Rhc3NpdW0nLFxuICAgIHJhbms6IDEzLFxuICAgIGNoYXJnZTogMSxcbiAgICB0aW50OiAweGZmZTQ5ZSxcbiAgICBmb2lsQ29sb3I6IDB4ZmZkNTRmLFxuICAgIHRpZXI6ICdhbGthbGknLFxuICAgIGhpbnQ6ICdUb3Agb2YgdGhlIHNlcmllcyBcdTIwMTQgZGlzcGxhY2VzIGV2ZXJ5IG1ldGFsJyxcbiAgfSxcbiAgTmE6IHtcbiAgICBzeW1ib2w6ICdOYScsXG4gICAgbmFtZTogJ1NvZGl1bScsXG4gICAgcmFuazogMTIsXG4gICAgY2hhcmdlOiAxLFxuICAgIHRpbnQ6IDB4ZjdlMWE4LFxuICAgIGZvaWxDb2xvcjogMHhmNWM4NDIsXG4gICAgdGllcjogJ2Fsa2FsaScsXG4gICAgaGludDogJ0Fsa2FsaSBtZXRhbCBcdTIwMTQgaGlnaGx5IHJlYWN0aXZlJyxcbiAgfSxcbiAgQ2E6IHtcbiAgICBzeW1ib2w6ICdDYScsXG4gICAgbmFtZTogJ0NhbGNpdW0nLFxuICAgIHJhbms6IDExLFxuICAgIGNoYXJnZTogMixcbiAgICB0aW50OiAweGVhZTJjYyxcbiAgICBmb2lsQ29sb3I6IDB4ZTZjMzczLFxuICAgIHRpZXI6ICdhbGthbGknLFxuICAgIGhpbnQ6ICdBbGthbGluZSBlYXJ0aCBcdTIwMTQgZGlzcGxhY2VzIE1nIGFuZCBiZWxvdycsXG4gIH0sXG4gIE1nOiB7XG4gICAgc3ltYm9sOiAnTWcnLFxuICAgIG5hbWU6ICdNYWduZXNpdW0nLFxuICAgIHJhbms6IDEwLFxuICAgIGNoYXJnZTogMixcbiAgICB0aW50OiAweGUzZjBmNyxcbiAgICBmb2lsQ29sb3I6IDB4ZDllY2ZmLFxuICAgIHRpZXI6ICdhY3RpdmUnLFxuICAgIGhpbnQ6ICdCcmlnaHQgYWN0aXZlIG1ldGFsIFx1MjAxNCBkaXNwbGFjZXMgQWwgYW5kIGJlbG93JyxcbiAgfSxcbiAgQWw6IHtcbiAgICBzeW1ib2w6ICdBbCcsXG4gICAgbmFtZTogJ0FsdW1pbnVtJyxcbiAgICByYW5rOiA5LFxuICAgIGNoYXJnZTogMyxcbiAgICB0aW50OiAweGQ2ZTJlYixcbiAgICBmb2lsQ29sb3I6IDB4YzJkOGViLFxuICAgIHRpZXI6ICdhY3RpdmUnLFxuICAgIGhpbnQ6ICdMaWdodCByZWFjdGl2ZSBtZXRhbCBcdTIwMTQgZGlzcGxhY2VzIFpuIGFuZCBiZWxvdycsXG4gIH0sXG4gIFpuOiB7XG4gICAgc3ltYm9sOiAnWm4nLFxuICAgIG5hbWU6ICdaaW5jJyxcbiAgICByYW5rOiA4LFxuICAgIGNoYXJnZTogMixcbiAgICB0aW50OiAweGJkZDBkZSxcbiAgICBmb2lsQ29sb3I6IDB4OWVjMGQ5LFxuICAgIHRpZXI6ICd0cmFuc2l0aW9uJyxcbiAgICBoaW50OiAnTWlkLXNlcmllcyB3b3JraG9yc2UgXHUyMDE0IGRpc3BsYWNlcyBGZSBhbmQgYmVsb3cnLFxuICB9LFxuICBGZToge1xuICAgIHN5bWJvbDogJ0ZlJyxcbiAgICBuYW1lOiAnSXJvbicsXG4gICAgcmFuazogNyxcbiAgICBjaGFyZ2U6IDIsXG4gICAgdGludDogMHhiMGJhYzQsXG4gICAgZm9pbENvbG9yOiAweDlhYTdiNSxcbiAgICB0aWVyOiAndHJhbnNpdGlvbicsXG4gICAgaGludDogJ0Rpc3BsYWNlcyBTbiwgUGIsIEgsIEN1LCBBZywgQXUnLFxuICB9LFxuICBTbjoge1xuICAgIHN5bWJvbDogJ1NuJyxcbiAgICBuYW1lOiAnVGluJyxcbiAgICByYW5rOiA2LFxuICAgIGNoYXJnZTogMixcbiAgICB0aW50OiAweGQyZGJlMCxcbiAgICBmb2lsQ29sb3I6IDB4YjhjNWNjLFxuICAgIHRpZXI6ICd0cmFuc2l0aW9uJyxcbiAgICBoaW50OiAnRGlzcGxhY2VzIFBiLCBILCBDdSwgQWcsIEF1JyxcbiAgfSxcbiAgUGI6IHtcbiAgICBzeW1ib2w6ICdQYicsXG4gICAgbmFtZTogJ0xlYWQnLFxuICAgIHJhbms6IDUsXG4gICAgY2hhcmdlOiAyLFxuICAgIHRpbnQ6IDB4OWVhOGI1LFxuICAgIGZvaWxDb2xvcjogMHg4Nzk1YTYsXG4gICAgdGllcjogJ3RyYW5zaXRpb24nLFxuICAgIGhpbnQ6ICdKdXN0IGFib3ZlIChIKSBcdTIwMTQgZGlzcGxhY2VzIEgsIEN1LCBBZywgQXUnLFxuICB9LFxuICBDdToge1xuICAgIHN5bWJvbDogJ0N1JyxcbiAgICBuYW1lOiAnQ29wcGVyJyxcbiAgICByYW5rOiAzLFxuICAgIGNoYXJnZTogMixcbiAgICB0aW50OiAweGU4OTU2NCxcbiAgICBmb2lsQ29sb3I6IDB4ZDk3ZDQ4LFxuICAgIHRpZXI6ICdub2JsZScsXG4gICAgaGludDogJ0JlbG93IChIKSBcdTIwMTQgb25seSBkaXNwbGFjZXMgQWcgYW5kIEF1JyxcbiAgfSxcbiAgQWc6IHtcbiAgICBzeW1ib2w6ICdBZycsXG4gICAgbmFtZTogJ1NpbHZlcicsXG4gICAgcmFuazogMixcbiAgICBjaGFyZ2U6IDEsXG4gICAgdGludDogMHhmMmY3ZmMsXG4gICAgZm9pbENvbG9yOiAweGRjZTZmMCxcbiAgICB0aWVyOiAnbm9ibGUnLFxuICAgIGhpbnQ6ICdQcmVjaW91cyBtZXRhbCBcdTIwMTQgb25seSBkaXNwbGFjZXMgQXUnLFxuICB9LFxufTtcblxuY29uc3QgU09MVVRJT05fUE9PTDogT21pdDxTb2x1dGlvbkNhcmREZWYsICdpZCc+W10gPSBbXG4gIHtcbiAgICBmb3JtdWxhOiAnQ3VTT1x1MjA4NCcsXG4gICAgbmFtZTogJ0NvcHBlcihJSSkgU3VsZmF0ZScsXG4gICAgdGFyZ2V0U3ltYm9sOiAnQ3UnLFxuICAgIHRhcmdldE5hbWU6ICdDb3BwZXInLFxuICAgIHRhcmdldFJhbms6IDMsXG4gICAgYW5pb25Gb3JtdWxhOiAnU09cdTIwODQnLFxuICAgIGFuaW9uQ2hhcmdlOiAyLFxuICAgIGxpcXVpZFRpbnQ6IDB4Mzg5OGYyLFxuICAgIGluZ290VGludDogMHhlNjg4NGUsXG4gIH0sXG4gIHtcbiAgICBmb3JtdWxhOiAnQWdOT1x1MjA4MycsXG4gICAgbmFtZTogJ1NpbHZlciBOaXRyYXRlJyxcbiAgICB0YXJnZXRTeW1ib2w6ICdBZycsXG4gICAgdGFyZ2V0TmFtZTogJ1NpbHZlcicsXG4gICAgdGFyZ2V0UmFuazogMixcbiAgICBhbmlvbkZvcm11bGE6ICdOT1x1MjA4MycsXG4gICAgYW5pb25DaGFyZ2U6IDEsXG4gICAgbGlxdWlkVGludDogMHhkY2U5ZjcsXG4gICAgaW5nb3RUaW50OiAweGYwZjZmYyxcbiAgfSxcbiAge1xuICAgIGZvcm11bGE6ICdBdUNsXHUyMDgzJyxcbiAgICBuYW1lOiAnR29sZChJSUkpIENobG9yaWRlJyxcbiAgICB0YXJnZXRTeW1ib2w6ICdBdScsXG4gICAgdGFyZ2V0TmFtZTogJ0dvbGQnLFxuICAgIHRhcmdldFJhbms6IDEsXG4gICAgYW5pb25Gb3JtdWxhOiAnQ2wnLFxuICAgIGFuaW9uQ2hhcmdlOiAxLFxuICAgIGxpcXVpZFRpbnQ6IDB4ZjBjMjNhLFxuICAgIGluZ290VGludDogMHhmZmQ4NGQsXG4gIH0sXG4gIHtcbiAgICBmb3JtdWxhOiAnSENsJyxcbiAgICBuYW1lOiAnSHlkcm9jaGxvcmljIEFjaWQnLFxuICAgIHRhcmdldFN5bWJvbDogJ0gnLFxuICAgIHRhcmdldE5hbWU6ICdIeWRyb2dlbicsXG4gICAgdGFyZ2V0UmFuazogNCxcbiAgICBhbmlvbkZvcm11bGE6ICdDbCcsXG4gICAgYW5pb25DaGFyZ2U6IDEsXG4gICAgbGlxdWlkVGludDogMHhkNmViOTgsXG4gICAgaW5nb3RUaW50OiAweGE2ZWNmZixcbiAgICBpc0FjaWQ6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBmb3JtdWxhOiAnUGIoTk9cdTIwODMpXHUyMDgyJyxcbiAgICBuYW1lOiAnTGVhZChJSSkgTml0cmF0ZScsXG4gICAgdGFyZ2V0U3ltYm9sOiAnUGInLFxuICAgIHRhcmdldE5hbWU6ICdMZWFkJyxcbiAgICB0YXJnZXRSYW5rOiA1LFxuICAgIGFuaW9uRm9ybXVsYTogJ05PXHUyMDgzJyxcbiAgICBhbmlvbkNoYXJnZTogMSxcbiAgICBsaXF1aWRUaW50OiAweGE1YjRjNCxcbiAgICBpbmdvdFRpbnQ6IDB4OWFhOWI4LFxuICB9LFxuICB7XG4gICAgZm9ybXVsYTogJ1NuQ2xcdTIwODInLFxuICAgIG5hbWU6ICdUaW4oSUkpIENobG9yaWRlJyxcbiAgICB0YXJnZXRTeW1ib2w6ICdTbicsXG4gICAgdGFyZ2V0TmFtZTogJ1RpbicsXG4gICAgdGFyZ2V0UmFuazogNixcbiAgICBhbmlvbkZvcm11bGE6ICdDbCcsXG4gICAgYW5pb25DaGFyZ2U6IDEsXG4gICAgbGlxdWlkVGludDogMHhjMmQxZDksXG4gICAgaW5nb3RUaW50OiAweGNkZDhkZSxcbiAgfSxcbiAge1xuICAgIGZvcm11bGE6ICdGZUNsXHUyMDgyJyxcbiAgICBuYW1lOiAnSXJvbihJSSkgQ2hsb3JpZGUnLFxuICAgIHRhcmdldFN5bWJvbDogJ0ZlJyxcbiAgICB0YXJnZXROYW1lOiAnSXJvbicsXG4gICAgdGFyZ2V0UmFuazogNyxcbiAgICBhbmlvbkZvcm11bGE6ICdDbCcsXG4gICAgYW5pb25DaGFyZ2U6IDEsXG4gICAgbGlxdWlkVGludDogMHg2ZmQxOTUsXG4gICAgaW5nb3RUaW50OiAweGFhYjRiZixcbiAgfSxcbiAge1xuICAgIGZvcm11bGE6ICdablNPXHUyMDg0JyxcbiAgICBuYW1lOiAnWmluYyBTdWxmYXRlJyxcbiAgICB0YXJnZXRTeW1ib2w6ICdabicsXG4gICAgdGFyZ2V0TmFtZTogJ1ppbmMnLFxuICAgIHRhcmdldFJhbms6IDgsXG4gICAgYW5pb25Gb3JtdWxhOiAnU09cdTIwODQnLFxuICAgIGFuaW9uQ2hhcmdlOiAyLFxuICAgIGxpcXVpZFRpbnQ6IDB4YjBkOWYwLFxuICAgIGluZ290VGludDogMHhjMmQxZGUsXG4gIH0sXG4gIHtcbiAgICBmb3JtdWxhOiAnQWxDbFx1MjA4MycsXG4gICAgbmFtZTogJ0FsdW1pbnVtIENobG9yaWRlJyxcbiAgICB0YXJnZXRTeW1ib2w6ICdBbCcsXG4gICAgdGFyZ2V0TmFtZTogJ0FsdW1pbnVtJyxcbiAgICB0YXJnZXRSYW5rOiA5LFxuICAgIGFuaW9uRm9ybXVsYTogJ0NsJyxcbiAgICBhbmlvbkNoYXJnZTogMSxcbiAgICBsaXF1aWRUaW50OiAweGNkZTNmNSxcbiAgICBpbmdvdFRpbnQ6IDB4ZDhlMmViLFxuICB9LFxuICB7XG4gICAgZm9ybXVsYTogJ01nU09cdTIwODQnLFxuICAgIG5hbWU6ICdNYWduZXNpdW0gU3VsZmF0ZScsXG4gICAgdGFyZ2V0U3ltYm9sOiAnTWcnLFxuICAgIHRhcmdldE5hbWU6ICdNYWduZXNpdW0nLFxuICAgIHRhcmdldFJhbms6IDEwLFxuICAgIGFuaW9uRm9ybXVsYTogJ1NPXHUyMDg0JyxcbiAgICBhbmlvbkNoYXJnZTogMixcbiAgICBsaXF1aWRUaW50OiAweDhlZTBkOCxcbiAgICBpbmdvdFRpbnQ6IDB4ZTFlYmYwLFxuICB9LFxuXTtcblxuZnVuY3Rpb24gc2h1ZmZsZTxUPihhcnI6IFRbXSk6IFRbXSB7XG4gIGNvbnN0IG91dCA9IGFyci5zbGljZSgpO1xuICBmb3IgKGxldCBpID0gb3V0Lmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgY29uc3QgdG1wID0gb3V0W2ldO1xuICAgIG91dFtpXSA9IG91dFtqXTtcbiAgICBvdXRbal0gPSB0bXA7XG4gIH1cbiAgcmV0dXJuIG91dDtcbn1cblxuLyoqIEJ1aWxkIHRoZSBHdWlsZCBQcm9jdG9yJ3MgMTAtY2FyZCBzb2x1dGlvbiBkZWNrIHdpdGggYSBmcmllbmRseSBvcGVuaW5nIHNwcmVhZC4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVQcm9jdG9yRGVjaygpOiBTb2x1dGlvbkNhcmREZWZbXSB7XG4gIGNvbnN0IGVhc3kgPSBTT0xVVElPTl9QT09MLmZpbHRlcigocykgPT4gcy50YXJnZXRSYW5rIDw9IDQpO1xuICBjb25zdCBtaWQgPSBTT0xVVElPTl9QT09MLmZpbHRlcigocykgPT4gcy50YXJnZXRSYW5rID49IDUgJiYgcy50YXJnZXRSYW5rIDw9IDcpO1xuICBjb25zdCBoYXJkID0gU09MVVRJT05fUE9PTC5maWx0ZXIoKHMpID0+IHMudGFyZ2V0UmFuayA+PSA4KTtcblxuICBjb25zdCBvcGVuaW5nID0gW1xuICAgIC4uLnNodWZmbGUoZWFzeSkuc2xpY2UoMCwgMiksXG4gICAgLi4uc2h1ZmZsZShtaWQpLnNsaWNlKDAsIDIpLFxuICBdO1xuICBjb25zdCByZXN0ID0gc2h1ZmZsZShbXG4gICAgLi4uZWFzeS5maWx0ZXIoKGUpID0+ICFvcGVuaW5nLmluY2x1ZGVzKGUpKSxcbiAgICAuLi5taWQuZmlsdGVyKChtKSA9PiAhb3BlbmluZy5pbmNsdWRlcyhtKSksXG4gICAgLi4uaGFyZCxcbiAgXSk7XG5cbiAgcmV0dXJuIFsuLi5vcGVuaW5nLCAuLi5yZXN0XS5tYXAoKHNvbCwgaWR4KSA9PiAoe1xuICAgIC4uLnNvbCxcbiAgICBpZDogYHNvbF8ke2lkeH1fJHtzb2wudGFyZ2V0U3ltYm9sfWAsXG4gIH0pKTtcbn1cblxuLyoqIEJ1aWxkIHRoZSBQbGF5ZXIncyAyMi1jYXJkIExlYXRoZXItQm91bmQgUmVhY3Rpdml0eSBEZWNrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVBsYXllckRlY2soKTogTWV0YWxDYXJkRGVmW10ge1xuICBjb25zdCBjb3VudHM6IEFycmF5PFtFeGNsdWRlPE1ldGFsU3ltYm9sLCAnSCcgfCAnQXUnPiwgbnVtYmVyXT4gPSBbXG4gICAgWydLJywgMl0sXG4gICAgWydOYScsIDJdLFxuICAgIFsnQ2EnLCAyXSxcbiAgICBbJ01nJywgMl0sXG4gICAgWydBbCcsIDJdLFxuICAgIFsnWm4nLCAzXSxcbiAgICBbJ0ZlJywgM10sXG4gICAgWydTbicsIDJdLFxuICAgIFsnUGInLCAxXSxcbiAgICBbJ0N1JywgMl0sXG4gICAgWydBZycsIDFdLFxuICBdO1xuICBjb25zdCBkZWNrOiBNZXRhbENhcmREZWZbXSA9IFtdO1xuICBsZXQgc2VxID0gMDtcbiAgZm9yIChjb25zdCBbc3ltLCBjb3VudF0gb2YgY291bnRzKSB7XG4gICAgY29uc3QgdGVtcGxhdGUgPSBNRVRBTF9DQVRBTE9HW3N5bV07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBkZWNrLnB1c2goe1xuICAgICAgICAuLi50ZW1wbGF0ZSxcbiAgICAgICAgaWQ6IGBtZXRfJHtzZXErK31fJHtzeW19YCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICAvLyBFbnN1cmUgdGhlIG9wZW5pbmcgNSBjYXJkcyBhbHdheXMgaW5jbHVkZSBhIG1peCBvZiByZWFjdGl2aXR5IHRpZXJzXG4gIGNvbnN0IHNodWZmbGVkID0gc2h1ZmZsZShkZWNrKTtcbiAgY29uc3QgaGlnaElkeCA9IHNodWZmbGVkLmZpbmRJbmRleCgobSkgPT4gbS5yYW5rID49IDEwKTtcbiAgaWYgKGhpZ2hJZHggPiA0KSB7XG4gICAgW3NodWZmbGVkWzBdLCBzaHVmZmxlZFtoaWdoSWR4XV0gPSBbc2h1ZmZsZWRbaGlnaElkeF0sIHNodWZmbGVkWzBdXTtcbiAgfVxuICBjb25zdCBtaWRJZHggPSBzaHVmZmxlZC5maW5kSW5kZXgoKG0sIGlkeCkgPT4gaWR4ID4gMCAmJiBtLnJhbmsgPj0gNyAmJiBtLnJhbmsgPD0gOSk7XG4gIGlmIChtaWRJZHggPiA0KSB7XG4gICAgW3NodWZmbGVkWzFdLCBzaHVmZmxlZFttaWRJZHhdXSA9IFtzaHVmZmxlZFttaWRJZHhdLCBzaHVmZmxlZFsxXV07XG4gIH1cbiAgcmV0dXJuIHNodWZmbGVkO1xufVxuXG5mdW5jdGlvbiB0b1N1YnNjcmlwdChuOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBtYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICAgJzAnOiAnXHUyMDgwJyxcbiAgICAnMSc6ICdcdTIwODEnLFxuICAgICcyJzogJ1x1MjA4MicsXG4gICAgJzMnOiAnXHUyMDgzJyxcbiAgICAnNCc6ICdcdTIwODQnLFxuICB9O1xuICByZXR1cm4gU3RyaW5nKG4pXG4gICAgLnNwbGl0KCcnKVxuICAgIC5tYXAoKGNoKSA9PiBtYXBbY2hdID8/IGNoKVxuICAgIC5qb2luKCcnKTtcbn1cblxuZnVuY3Rpb24gZm9ybWF0U2FsdFByb2R1Y3QobWV0YWw6IE1ldGFsQ2FyZERlZiwgYW5pb246IHN0cmluZywgYW5pb25DaGFyZ2U6IDEgfCAyKTogc3RyaW5nIHtcbiAgY29uc3QgbUNoYXJnZSA9IG1ldGFsLmNoYXJnZTtcbiAgY29uc3QgcG9seWF0b21pYyA9IGFuaW9uID09PSAnTk9cdTIwODMnIHx8IGFuaW9uID09PSAnU09cdTIwODQnO1xuICBjb25zdCBnY2QgPSBtQ2hhcmdlID09PSBhbmlvbkNoYXJnZSA/IG1DaGFyZ2UgOiAxO1xuICBjb25zdCBtU3ViID0gYW5pb25DaGFyZ2UgLyBnY2Q7XG4gIGNvbnN0IGFTdWIgPSBtQ2hhcmdlIC8gZ2NkO1xuICBjb25zdCBtUGFydCA9IGAke21ldGFsLnN5bWJvbH0ke21TdWIgPiAxID8gdG9TdWJzY3JpcHQobVN1YikgOiAnJ31gO1xuICBjb25zdCBhUGFydCA9XG4gICAgYVN1YiA+IDFcbiAgICAgID8gcG9seWF0b21pY1xuICAgICAgICA/IGAoJHthbmlvbn0pJHt0b1N1YnNjcmlwdChhU3ViKX1gXG4gICAgICAgIDogYCR7YW5pb259JHt0b1N1YnNjcmlwdChhU3ViKX1gXG4gICAgICA6IGFuaW9uO1xuICByZXR1cm4gYCR7bVBhcnR9JHthUGFydH1gO1xufVxuXG4vKiogR2VuZXJhdGUgYSBzdG9pY2hpb21ldHJpY2FsbHkgYmFsYW5jZWQgc2luZ2xlLXJlcGxhY2VtZW50IGVxdWF0aW9uIHN0cmluZy4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRSZWFjdGlvbkVxdWF0aW9uKG1ldGFsOiBNZXRhbENhcmREZWYsIHNvbDogU29sdXRpb25DYXJkRGVmKTogc3RyaW5nIHtcbiAgY29uc3QgcHJvZHVjdFNhbHQgPSBmb3JtYXRTYWx0UHJvZHVjdChtZXRhbCwgc29sLmFuaW9uRm9ybXVsYSwgc29sLmFuaW9uQ2hhcmdlKTtcbiAgaWYgKHNvbC5pc0FjaWQpIHtcbiAgICBpZiAobWV0YWwuY2hhcmdlID09PSAxKSB7XG4gICAgICByZXR1cm4gYDIke21ldGFsLnN5bWJvbH0ocykgKyAySENsKGFxKSBcdTIxOTIgMiR7cHJvZHVjdFNhbHR9KGFxKSArIEhcdTIwODIoZylcdTIxOTFgO1xuICAgIH1cbiAgICBpZiAobWV0YWwuY2hhcmdlID09PSAzKSB7XG4gICAgICByZXR1cm4gYDIke21ldGFsLnN5bWJvbH0ocykgKyA2SENsKGFxKSBcdTIxOTIgMiR7cHJvZHVjdFNhbHR9KGFxKSArIDNIXHUyMDgyKGcpXHUyMTkxYDtcbiAgICB9XG4gICAgcmV0dXJuIGAke21ldGFsLnN5bWJvbH0ocykgKyAySENsKGFxKSBcdTIxOTIgJHtwcm9kdWN0U2FsdH0oYXEpICsgSFx1MjA4MihnKVx1MjE5MWA7XG4gIH1cblxuICAvLyBUYXJnZXQgY2F0aW9uIGNoYXJnZSBpbiBlYWNoIGFxdWVvdXMgc2FsdFxuICBjb25zdCB0YXJnZXRDaGFyZ2VNYXA6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7XG4gICAgQWc6IDEsXG4gICAgQ3U6IDIsXG4gICAgUGI6IDIsXG4gICAgU246IDIsXG4gICAgRmU6IDIsXG4gICAgWm46IDIsXG4gICAgTWc6IDIsXG4gICAgQWw6IDMsXG4gICAgQXU6IDMsXG4gIH07XG4gIGNvbnN0IG1DaCA9IG1ldGFsLmNoYXJnZTtcbiAgY29uc3QgdENoID0gdGFyZ2V0Q2hhcmdlTWFwW3NvbC50YXJnZXRTeW1ib2xdID8/IDI7XG4gIGNvbnN0IGFDaCA9IHNvbC5hbmlvbkNoYXJnZTtcblxuICAvLyBBbmlvbiBjb3VudCBpbiByZWFjdGFudCBzYWx0ICYgcHJvZHVjdCBzYWx0XG4gIGNvbnN0IHJlYWN0QW5pb25zID0gdENoIC8gKHRDaCA9PT0gYUNoID8gdENoIDogMSk7XG4gIGNvbnN0IHByb2RBbmlvbnMgPSBtQ2ggLyAobUNoID09PSBhQ2ggPyBtQ2ggOiAxKTtcbiAgY29uc3QgcHJvZE1ldGFscyA9IGFDaCAvIChtQ2ggPT09IGFDaCA/IG1DaCA6IDEpO1xuICBjb25zdCByZWFjdFRhcmdldHMgPSBhQ2ggLyAodENoID09PSBhQ2ggPyB0Q2ggOiAxKTtcblxuICBjb25zdCBsY20gPSAoYTogbnVtYmVyLCBiOiBudW1iZXIpID0+IHtcbiAgICBsZXQgeCA9IGE7XG4gICAgbGV0IHkgPSBiO1xuICAgIHdoaWxlICh5ICE9PSAwKSB7XG4gICAgICBjb25zdCB0ID0geTtcbiAgICAgIHkgPSB4ICUgeTtcbiAgICAgIHggPSB0O1xuICAgIH1cbiAgICByZXR1cm4gKGEgKiBiKSAvIHg7XG4gIH07XG5cbiAgY29uc3QgdG90YWxBbmlvbnMgPSBsY20ocmVhY3RBbmlvbnMsIHByb2RBbmlvbnMpO1xuICBjb25zdCBzb2xDb2VmZiA9IHRvdGFsQW5pb25zIC8gcmVhY3RBbmlvbnM7XG4gIGNvbnN0IHByb2RDb2VmZiA9IHRvdGFsQW5pb25zIC8gcHJvZEFuaW9ucztcbiAgY29uc3QgbWV0YWxDb2VmZiA9IHByb2RDb2VmZiAqIHByb2RNZXRhbHM7XG4gIGNvbnN0IHRhcmdldENvZWZmID0gc29sQ29lZmYgKiByZWFjdFRhcmdldHM7XG5cbiAgY29uc3QgYyA9IChuOiBudW1iZXIpID0+IChuID4gMSA/IFN0cmluZyhuKSA6ICcnKTtcbiAgcmV0dXJuIGAke2MobWV0YWxDb2VmZil9JHttZXRhbC5zeW1ib2x9KHMpICsgJHtjKHNvbENvZWZmKX0ke3NvbC5mb3JtdWxhfShhcSkgXHUyMTkyICR7Yyhwcm9kQ29lZmYpfSR7cHJvZHVjdFNhbHR9KGFxKSArICR7Yyh0YXJnZXRDb2VmZil9JHtzb2wudGFyZ2V0U3ltYm9sfShzKVx1MjE5M2A7XG59XG5cbi8qKiBFdmFsdWF0ZSBhIHNpbmdsZS1yZXBsYWNlbWVudCBwbGF5IHVzaW5nIHRoZSByZWFsIE1ldGFsIEFjdGl2aXR5IFNlcmllcy4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZURpc3BsYWNlbWVudChcbiAgbWV0YWw6IE1ldGFsQ2FyZERlZixcbiAgc29sdXRpb246IFNvbHV0aW9uQ2FyZERlZixcbiAgc3RyZWFrOiBudW1iZXIsXG4gIGJ1cm5lckJvb3N0ZWQ6IGJvb2xlYW5cbik6IFJlYWN0aW9uUmVzdWx0IHtcbiAgY29uc3QgdmFsaWQgPSBtZXRhbC5yYW5rID4gc29sdXRpb24udGFyZ2V0UmFuaztcbiAgaWYgKCF2YWxpZCkge1xuICAgIGNvbnN0IHJlbGF0aW9uID0gbWV0YWwucmFuayA9PT0gc29sdXRpb24udGFyZ2V0UmFuayA/ICdlcXVhbHMnIDogJ2lzIGxlc3MgcmVhY3RpdmUgdGhhbic7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIG1ldGFsLFxuICAgICAgc29sdXRpb24sXG4gICAgICBlcXVhdGlvbjogYCR7bWV0YWwuc3ltYm9sfShzKSArICR7c29sdXRpb24uZm9ybXVsYX0oYXEpIFx1MjE5MiBObyBSZWFjdGlvbmAsXG4gICAgICBzY29yZUdhaW5lZDogMCxcbiAgICAgIHByZWNpc2lvbkJvbnVzOiBmYWxzZSxcbiAgICAgIGJ1cm5lckJvb3N0ZWQ6IGZhbHNlLFxuICAgICAgcmVhc29uOiBgJHttZXRhbC5uYW1lfSAoJHttZXRhbC5zeW1ib2x9KSAke3JlbGF0aW9ufSAke3NvbHV0aW9uLnRhcmdldE5hbWV9ICgke3NvbHV0aW9uLnRhcmdldFN5bWJvbH0pIWAsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IHJhbmtEaWZmID0gbWV0YWwucmFuayAtIHNvbHV0aW9uLnRhcmdldFJhbms7XG4gIGNvbnN0IHByZWNpc2lvbkJvbnVzID0gcmFua0RpZmYgPD0gMjtcbiAgY29uc3QgYmFzZSA9IDE1MCArIChwcmVjaXNpb25Cb251cyA/IDc1IDogMCkgKyBNYXRoLm1pbihzdHJlYWssIDYpICogMzU7XG4gIGNvbnN0IHNjb3JlR2FpbmVkID0gYnVybmVyQm9vc3RlZCA/IGJhc2UgKiAyIDogYmFzZTtcbiAgY29uc3QgZXF1YXRpb24gPSBmb3JtYXRSZWFjdGlvbkVxdWF0aW9uKG1ldGFsLCBzb2x1dGlvbik7XG5cbiAgcmV0dXJuIHtcbiAgICB2YWxpZDogdHJ1ZSxcbiAgICBtZXRhbCxcbiAgICBzb2x1dGlvbixcbiAgICBlcXVhdGlvbixcbiAgICBzY29yZUdhaW5lZCxcbiAgICBwcmVjaXNpb25Cb251cyxcbiAgICBidXJuZXJCb29zdGVkLFxuICAgIHJlYXNvbjogc29sdXRpb24uaXNBY2lkXG4gICAgICA/IGAke21ldGFsLm5hbWV9IGRpc3BsYWNlcyBIXHUyMDdBIFx1MjAxNCBlZmZlcnZlc2NlbnQgSFx1MjA4MiBnYXMgcmVsZWFzZWQhYFxuICAgICAgOiBgJHttZXRhbC5uYW1lfSBkaXNwbGFjZXMgJHtzb2x1dGlvbi50YXJnZXROYW1lfSBcdTIwMTQgcHVyZSAke3NvbHV0aW9uLnRhcmdldFN5bWJvbH0gaW5nb3QgcHJlY2lwaXRhdGVkIWAsXG4gIH07XG59XG4iLCAiZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbTogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ20gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby90aGVtZS5tcDMnKTtcbiAgICAgIHRoaXMuYmdtLmxvb3AgPSB0cnVlO1xuICAgICAgdGhpcy5iZ20udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgdm9pZCB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogMC4yODtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybiBudWxsO1xuICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5jdHg7XG4gIH1cblxuICBwdWJsaWMgcGxheUNhcmRTZWxlY3QoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5nZXRDb250ZXh0KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc4MCwgbm93ICsgMC4wNik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjAxKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNhcmREcmF3KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4wOSk7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gYnVmZmVyU2l6ZSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTYwMCwgbm93KTtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuMjtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wODUpO1xuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGdhaW4pLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuICB9XG5cbiAgcHVibGljIHBsYXlQcmVjaXBpdGF0aW9uKGJvb3N0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmdldENvbnRleHQoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIDEuIEVmZmVydmVzY2VudCBmaXp6IGJ1cnN0XG4gICAgY29uc3QgZml6ekxlbiA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjQ1KTtcbiAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGZpenpMZW4sIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZml6ekxlbjsgaSsrKSB7XG4gICAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoaSAvIGZpenpMZW4pICogTWF0aC5QSSk7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBlbnYgKiAwLjY7XG4gICAgfVxuICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgIGNvbnN0IGhwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGhwLnR5cGUgPSAnaGlnaHBhc3MnO1xuICAgIGhwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAwLCBub3cpO1xuICAgIGNvbnN0IGZpenpHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBmaXp6R2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIG5vdyk7XG4gICAgZml6ekdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQ1KTtcbiAgICBzcmMuY29ubmVjdChocCkuY29ubmVjdChmaXp6R2FpbikuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIHNyYy5zdGFydChub3cpO1xuXG4gICAgLy8gMi4gQnViYmxpbmcgY3J5c3RhbCBjaGltZSBhcnBlZ2dpbyAoZ29sZC9zaWx2ZXIgc2hpbW1lcilcbiAgICBjb25zdCBub3RlcyA9IGJvb3N0ZWQgPyBbNTg3LjMzLCA3MzkuOTksIDg4MCwgMTE3NC42NiwgMTQ3OS45OF0gOiBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjA1ICsgaWR4ICogMC4wNjU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTMsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzYpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlJbnZhbGlkRml6emxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkyLCBub3cgKyAwLjI4KTtcbiAgICBjb25zdCBscCA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBscC50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGxwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMyk7XG4gICAgb3NjLmNvbm5lY3QobHApLmNvbm5lY3QoZ2FpbikuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlBY2lkU2l6emxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGxlbiA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjM1KTtcbiAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGxlbiwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZW47IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gbGVuKTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgY29uc3QgYnAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgYnAudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgYnAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMyMDAsIG5vdyk7XG4gICAgYnAuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTAwLCBub3cgKyAwLjMyKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zNCk7XG4gICAgc3JjLmNvbm5lY3QoYnApLmNvbm5lY3QoZ2FpbikuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIHNyYy5zdGFydChub3cpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCdXJuZXJJZ25pdGUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5nZXRDb250ZXh0KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgbGVuID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMjUpO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLnNpbigoaSAvIGxlbikgKiBNYXRoLlBJKTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgY29uc3QgbHAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgbHAudHlwZSA9ICdsb3dwYXNzJztcbiAgICBscC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzUwLCBub3cpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI0KTtcbiAgICBzcmMuY29ubmVjdChscCkuY29ubmVjdChnYWluKS5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUd1YXJkU2hpZWxkKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFs0NDAsIDY1OS4yNSwgODgwXS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCB0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGYW5mYXJlKHZpY3Rvcnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmdldENvbnRleHQoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IHZpY3RvcnlcbiAgICAgID8gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNSwgMTMxOC41MV1cbiAgICAgIDogWzM5Mi4wLCAzNDkuMjMsIDMxMS4xMywgMjYxLjYzXTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqICh2aWN0b3J5ID8gMC4xIDogMC4xNik7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IHZpY3RvcnkgPyAndHJpYW5nbGUnIDogJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTIsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC41NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41OCk7XG4gICAgfSk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kRW5naW5lID0gbmV3IFNvdW5kRW5naW5lKCk7XG4iLCAiY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuY29uc3QgU1RPUkFHRV9LRVlfQkVTVCA9ICdyZWFjdGl2aXR5X3Nob3dkb3duX2Jlc3RfdjEnO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEJlc3RTY29yZSgpOiBQcm9taXNlPG51bWJlcj4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/LmdldEl0ZW0pIHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIFByb21pc2UucmVzb2x2ZShwZlN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWV9CRVNUKSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDQwMCkpLFxuICAgICAgXSk7XG4gICAgICBjb25zdCBwYXJzZWQgPSByYXcgPyBwYXJzZUludChyYXcsIDEwKSA6IDA7XG4gICAgICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgPyBwYXJzZWQgOiAwO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsL21lbW9yeSBmYWxsYmFja1xuICB9XG5cbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVlfQkVTVCk7XG4gICAgY29uc3QgcGFyc2VkID0gcmF3ID8gcGFyc2VJbnQocmF3LCAxMCkgOiAwO1xuICAgIHJldHVybiBOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSA/IHBhcnNlZCA6IDA7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IHJhdyA9IG1lbW9yeUZhbGxiYWNrLmdldChTVE9SQUdFX0tFWV9CRVNUKTtcbiAgICBjb25zdCBwYXJzZWQgPSByYXcgPyBwYXJzZUludChyYXcsIDEwKSA6IDA7XG4gICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShwYXJzZWQpID8gcGFyc2VkIDogMDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZUJlc3RTY29yZShzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IHZhbCA9IFN0cmluZyhNYXRoLm1heCgwLCBNYXRoLmZsb29yKHNjb3JlKSkpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVlfQkVTVCwgdmFsKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICB2b2lkIFByb21pc2UucmVzb2x2ZShwZlN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWV9CRVNULCB2YWwpKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsIHRocm91Z2hcbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWV9CRVNULCB2YWwpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCBtZW1vcnlGYWxsYmFjayBhbHJlYWR5IHVwZGF0ZWRcbiAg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QU07QUFBQSxJQUNSO0FBQUEsSUFDQSxJQUFJO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsSUFBSTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLElBQUk7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxJQUFJO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsSUFBSTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLElBQUk7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxJQUFJO0FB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QUEsSUFDcEI7QUFBQSxJQUNBLFNBQWU7QUFDYixZQUFNLE9BQU8sYUFBYTtBQUMxQixZQUFNLE1BQU0sT0FBTztBQUFBLElBQ3JCO0FBQUEsSUFDQSxZQUFrQjtBQUNoQixtQkFBYSxHQUFHLFVBQVU7QUFBQSxJQUM1QjtBQUFBLElBQ0EsZ0JBQWdCLFdBQW1CLFdBQTRCO0FBQzdELGFBQU8sYUFBYSxHQUFHLGdCQUFnQixXQUFXLFNBQVMsS0FBSztBQUFBLElBQ2xFO0FBQUEsSUFDQSxlQUFxQjtBQUNuQixtQkFBYSxHQUFHLGFBQWE7QUFBQSxJQUMvQjtBQUFBLElBQ0EsZ0JBQXlCO0FBQ3ZCLGFBQU8sYUFBYSxHQUFHLHVCQUF1QixLQUFLO0FBQUEsSUFDckQ7QUFBQSxJQUNBLFlBQVksV0FBNEI7QUFDdEMsYUFBTyxhQUFhLEdBQUcsa0JBQWtCLFNBQVMsS0FBSztBQUFBLElBQ3pEO0FBQUEsRUFDRjtBQUVBLFNBQU8sT0FBTzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
