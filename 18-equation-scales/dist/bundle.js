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

  // ../tmp/pf-build-phaser-shim-GVrvjt/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-GVrvjt/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/chemistry.ts
  var ELEMENTS = {
    H: {
      symbol: "H",
      name: "Hydrogen",
      atomicMass: 1.008,
      color: 15857145,
      hex: "#f1f5f9",
      highlight: 16777215,
      textColor: "#1e293b",
      radius: 11
    },
    C: {
      symbol: "C",
      name: "Carbon",
      atomicMass: 12.011,
      color: 3883602,
      hex: "#3b4252",
      highlight: 7041664,
      textColor: "#f8fafc",
      radius: 15
    },
    N: {
      symbol: "N",
      name: "Nitrogen",
      atomicMass: 14.007,
      color: 3900150,
      hex: "#3b82f6",
      highlight: 9684477,
      textColor: "#ffffff",
      radius: 14
    },
    O: {
      symbol: "O",
      name: "Oxygen",
      atomicMass: 15.999,
      color: 15087942,
      hex: "#e63946",
      highlight: 16748451,
      textColor: "#ffffff",
      radius: 14
    },
    Na: {
      symbol: "Na",
      name: "Sodium",
      atomicMass: 22.99,
      color: 9133302,
      hex: "#8b5cf6",
      highlight: 12891645,
      textColor: "#ffffff",
      radius: 16
    },
    Mg: {
      symbol: "Mg",
      name: "Magnesium",
      atomicMass: 24.305,
      color: 10980346,
      hex: "#a78bfa",
      highlight: 14538494,
      textColor: "#1e1b4b",
      radius: 16
    },
    Al: {
      symbol: "Al",
      name: "Aluminum",
      atomicMass: 26.982,
      color: 9741240,
      hex: "#94a3b8",
      highlight: 14870768,
      textColor: "#0f172a",
      radius: 16
    },
    Cl: {
      symbol: "Cl",
      name: "Chlorine",
      atomicMass: 35.45,
      color: 2278750,
      hex: "#22c55e",
      highlight: 8843180,
      textColor: "#052e16",
      radius: 16
    },
    Ca: {
      symbol: "Ca",
      name: "Calcium",
      atomicMass: 40.078,
      color: 3003583,
      hex: "#2dd4bf",
      highlight: 10090212,
      textColor: "#042f2e",
      radius: 17
    },
    Fe: {
      symbol: "Fe",
      name: "Iron",
      atomicMass: 55.845,
      color: 14251782,
      hex: "#d97706",
      highlight: 16569165,
      textColor: "#fffbeb",
      radius: 17
    },
    Zn: {
      symbol: "Zn",
      name: "Zinc",
      atomicMass: 65.38,
      color: 959977,
      hex: "#0ea5e9",
      highlight: 8246268,
      textColor: "#ffffff",
      radius: 17
    }
  };
  var BRASS_PINS = [
    { id: "spark", name: "Spark Pin", streakRequired: 3, tint: 16766336 },
    { id: "scale", name: "Equilibrium Pin", streakRequired: 5, tint: 16103746 },
    { id: "catalyst", name: "Catalyst Pin", streakRequired: 8, tint: 7268279 },
    { id: "master", name: "Master Chemist Pin", streakRequired: 12, tint: 16707722 }
  ];
  var SUBSCRIPT_MAP = {
    "0": "\u2080",
    "1": "\u2081",
    "2": "\u2082",
    "3": "\u2083",
    "4": "\u2084",
    "5": "\u2085",
    "6": "\u2086",
    "7": "\u2087",
    "8": "\u2088",
    "9": "\u2089"
  };
  function toSubscript(n) {
    if (n <= 1) return "";
    return String(n).split("").map((ch) => SUBSCRIPT_MAP[ch] ?? ch).join("");
  }
  function formatFormula(mol2) {
    return mol2.segments.map((s) => `${s.symbol}${toSubscript(s.count)}`).join("");
  }
  function mol(id, name, segments, solution, startCoeff = 1) {
    const atoms = {};
    for (const [sym, cnt] of segments) {
      atoms[sym] = (atoms[sym] ?? 0) + cnt;
    }
    return {
      id,
      name,
      segments: segments.map(([symbol, count]) => ({ symbol, count })),
      atoms,
      solution,
      startCoeff
    };
  }
  var REACTIONS = [
    // TIER 1 — Fundamentals
    {
      id: "water_synthesis",
      name: "Water Synthesis",
      category: "SYNTHESIS",
      tier: 1,
      reactants: [
        mol("H2", "Hydrogen", [["H", 2]], 2),
        mol("O2", "Oxygen", [["O", 2]], 1)
      ],
      products: [mol("H2O", "Water", [["H", 2], ["O", 1]], 2)],
      flavor: "Clean hydrogen combustion produces pure water vapor!"
    },
    {
      id: "magnesium_oxide",
      name: "Magnesium Flash",
      category: "SYNTHESIS",
      tier: 1,
      reactants: [
        mol("Mg", "Magnesium", [["Mg", 1]], 2),
        mol("O2", "Oxygen", [["O", 2]], 1)
      ],
      products: [mol("MgO", "Magnesium Oxide", [["Mg", 1], ["O", 1]], 2)],
      flavor: "Magnesium burns with a brilliant white glow to form MgO."
    },
    {
      id: "ammonia_haber",
      name: "Ammonia Synthesis",
      category: "SYNTHESIS",
      tier: 1,
      reactants: [
        mol("N2", "Nitrogen", [["N", 2]], 1),
        mol("H2", "Hydrogen", [["H", 2]], 3)
      ],
      products: [mol("NH3", "Ammonia", [["N", 1], ["H", 3]], 2)],
      flavor: "The Haber process turns air and hydrogen into vital fertilizer."
    },
    {
      id: "peroxide_decomp",
      name: "Peroxide Breakdown",
      category: "DECOMPOSITION",
      tier: 1,
      reactants: [mol("H2O2", "Hydrogen Peroxide", [["H", 2], ["O", 2]], 2)],
      products: [
        mol("H2O", "Water", [["H", 2], ["O", 1]], 2),
        mol("O2", "Oxygen", [["O", 2]], 1)
      ],
      flavor: "Catalysts rapidly split hydrogen peroxide into water and oxygen!"
    },
    // TIER 2 — Carbon & Combustion
    {
      id: "co_oxidation",
      name: "Carbon Monoxide Burn",
      category: "COMBUSTION",
      tier: 2,
      reactants: [
        mol("CO", "Carbon Monoxide", [["C", 1], ["O", 1]], 2),
        mol("O2", "Oxygen", [["O", 2]], 1)
      ],
      products: [mol("CO2", "Carbon Dioxide", [["C", 1], ["O", 2]], 2)],
      flavor: "Catalytic converters oxidize CO cleanly into CO\u2082."
    },
    {
      id: "methane_combustion",
      name: "Methane Combustion",
      category: "COMBUSTION",
      tier: 2,
      reactants: [
        mol("CH4", "Methane", [["C", 1], ["H", 4]], 1),
        mol("O2", "Oxygen", [["O", 2]], 2)
      ],
      products: [
        mol("CO2", "Carbon Dioxide", [["C", 1], ["O", 2]], 1),
        mol("H2O", "Water", [["H", 2], ["O", 1]], 2)
      ],
      flavor: "Natural gas powers lab Bunsen burners with a crisp blue flame."
    },
    {
      id: "sodium_chloride",
      name: "Salt Crystallization",
      category: "SYNTHESIS",
      tier: 2,
      reactants: [
        mol("Na", "Sodium", [["Na", 1]], 2),
        mol("Cl2", "Chlorine", [["Cl", 2]], 1)
      ],
      products: [mol("NaCl", "Sodium Chloride", [["Na", 1], ["Cl", 1]], 2)],
      flavor: "Two reactive elements combine into everyday table salt!"
    },
    {
      id: "zinc_acid",
      name: "Zinc & Acid Release",
      category: "REPLACEMENT",
      tier: 2,
      reactants: [
        mol("Zn", "Zinc", [["Zn", 1]], 1),
        mol("HCl", "Hydrochloric Acid", [["H", 1], ["Cl", 1]], 2)
      ],
      products: [
        mol("ZnCl2", "Zinc Chloride", [["Zn", 1], ["Cl", 2]], 1),
        mol("H2", "Hydrogen", [["H", 2]], 1)
      ],
      flavor: "Zinc displaces hydrogen, bubbling crisp H\u2082 gas into the dome."
    },
    // TIER 3 — Metals & Multi-Atom Compounds
    {
      id: "iron_rust",
      name: "Iron Oxide Forge",
      category: "SYNTHESIS",
      tier: 3,
      reactants: [
        mol("Fe", "Iron", [["Fe", 1]], 4),
        mol("O2", "Oxygen", [["O", 2]], 3)
      ],
      products: [mol("Fe2O3", "Iron(III) Oxide", [["Fe", 2], ["O", 3]], 2)],
      flavor: "Four iron atoms pair with three O\u2082 molecules to form rust."
    },
    {
      id: "aluminum_oxide",
      name: "Alumina Shield",
      category: "SYNTHESIS",
      tier: 3,
      reactants: [
        mol("Al", "Aluminum", [["Al", 1]], 4),
        mol("O2", "Oxygen", [["O", 2]], 3)
      ],
      products: [mol("Al2O3", "Aluminum Oxide", [["Al", 2], ["O", 3]], 2)],
      flavor: "A microscopic Al\u2082O\u2083 layer protects aluminum from corrosion."
    },
    {
      id: "sodium_water",
      name: "Alkali Splash",
      category: "REPLACEMENT",
      tier: 3,
      reactants: [
        mol("Na", "Sodium", [["Na", 1]], 2),
        mol("H2O", "Water", [["H", 2], ["O", 1]], 2)
      ],
      products: [
        mol("NaOH", "Sodium Hydroxide", [["Na", 1], ["O", 1], ["H", 1]], 2),
        mol("H2", "Hydrogen", [["H", 2]], 1)
      ],
      flavor: "Sodium skims across water, releasing hydrogen gas and lye."
    },
    {
      id: "propane_burn",
      name: "Propane Torch",
      category: "COMBUSTION",
      tier: 3,
      reactants: [
        mol("C3H8", "Propane", [["C", 3], ["H", 8]], 1),
        mol("O2", "Oxygen", [["O", 2]], 5)
      ],
      products: [
        mol("CO2", "Carbon Dioxide", [["C", 1], ["O", 2]], 3),
        mol("H2O", "Water", [["H", 2], ["O", 1]], 4)
      ],
      flavor: "Every carbon becomes CO\u2082 and every pair of hydrogens forms H\u2082O."
    },
    // TIER 4 — Master Reactor
    {
      id: "iron_smelting",
      name: "Blast Furnace Smelt",
      category: "REDOX",
      tier: 4,
      reactants: [
        mol("Fe2O3", "Iron(III) Oxide", [["Fe", 2], ["O", 3]], 1),
        mol("CO", "Carbon Monoxide", [["C", 1], ["O", 1]], 3)
      ],
      products: [
        mol("Fe", "Iron", [["Fe", 1]], 2),
        mol("CO2", "Carbon Dioxide", [["C", 1], ["O", 2]], 3)
      ],
      flavor: "Carbon monoxide strips oxygen from ore to yield pure iron!"
    },
    {
      id: "ethanol_combustion",
      name: "Bio-Ethanol Burn",
      category: "COMBUSTION",
      tier: 4,
      reactants: [
        mol("C2H6O", "Ethanol", [["C", 2], ["H", 6], ["O", 1]], 1),
        mol("O2", "Oxygen", [["O", 2]], 3)
      ],
      products: [
        mol("CO2", "Carbon Dioxide", [["C", 1], ["O", 2]], 2),
        mol("H2O", "Water", [["H", 2], ["O", 1]], 3)
      ],
      flavor: "Don\u2019t forget the single oxygen atom already inside ethanol!"
    },
    {
      id: "ammonia_oxidation",
      name: "Ostwald Reactor",
      category: "REDOX",
      tier: 4,
      reactants: [
        mol("NH3", "Ammonia", [["N", 1], ["H", 3]], 4),
        mol("O2", "Oxygen", [["O", 2]], 5)
      ],
      products: [
        mol("NO", "Nitric Oxide", [["N", 1], ["O", 1]], 4),
        mol("H2O", "Water", [["H", 2], ["O", 1]], 6)
      ],
      flavor: "A classic multi-step stoichiometry challenge \u2014 masterfully done!"
    },
    {
      id: "photosynthesis",
      name: "Solar Photosynthesis",
      category: "SYNTHESIS",
      tier: 4,
      reactants: [
        mol("CO2", "Carbon Dioxide", [["C", 1], ["O", 2]], 6),
        mol("H2O", "Water", [["H", 2], ["O", 1]], 6)
      ],
      products: [
        mol("C6H12O6", "Glucose", [["C", 6], ["H", 12], ["O", 6]], 1),
        mol("O2", "Oxygen", [["O", 2]], 6)
      ],
      flavor: "Nature\u2019s ultimate balance: sunlight turns CO\u2082 and water into sugar!"
    }
  ];
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function evaluateEquation(reaction, reactantCoeffs, productCoeffs) {
    const leftCounts = {};
    const rightCounts = {};
    const symbolOrder = [];
    const registerSymbol = (sym) => {
      if (!symbolOrder.includes(sym)) symbolOrder.push(sym);
    };
    let leftMass = 0;
    let leftAtoms = 0;
    reaction.reactants.forEach((m, idx) => {
      const c = reactantCoeffs[idx] ?? 1;
      for (const [symKey, count] of Object.entries(m.atoms)) {
        registerSymbol(symKey);
        const total = count * c;
        leftCounts[symKey] = (leftCounts[symKey] ?? 0) + total;
        leftAtoms += total;
        leftMass += total * ELEMENTS[symKey].atomicMass;
      }
    });
    let rightMass = 0;
    let rightAtoms = 0;
    reaction.products.forEach((m, idx) => {
      const c = productCoeffs[idx] ?? 1;
      for (const [symKey, count] of Object.entries(m.atoms)) {
        registerSymbol(symKey);
        const total = count * c;
        rightCounts[symKey] = (rightCounts[symKey] ?? 0) + total;
        rightAtoms += total;
        rightMass += total * ELEMENTS[symKey].atomicMass;
      }
    });
    const elements = symbolOrder.map((symbol) => {
      const left = leftCounts[symbol] ?? 0;
      const right = rightCounts[symbol] ?? 0;
      return {
        symbol,
        left,
        right,
        balanced: left === right && left > 0
      };
    });
    const isBalanced = elements.length > 0 && elements.every((e) => e.balanced);
    const allCoeffs = [...reactantCoeffs, ...productCoeffs];
    const overallGcd = allCoeffs.reduce((acc, v) => gcd(acc, v), allCoeffs[0] ?? 1);
    const isReduced = overallGcd === 1;
    let tiltTarget = 0;
    if (!isBalanced) {
      const totalMass = Math.max(1, leftMass + rightMass);
      const massRatio = (rightMass - leftMass) / totalMass;
      const atomRatio = (rightAtoms - leftAtoms) / Math.max(1, leftAtoms + rightAtoms);
      const raw = massRatio * 0.7 + atomRatio * 0.3;
      tiltTarget = Math.max(-1, Math.min(1, raw * 2.4));
      if (Math.abs(tiltTarget) < 0.08) {
        const firstMismatch = elements.find((e) => !e.balanced);
        tiltTarget = firstMismatch && firstMismatch.left > firstMismatch.right ? -0.1 : 0.1;
      }
    }
    let hint = "All elements conserved \u2014 ready to ignite!";
    if (!isBalanced) {
      const off = elements.find((e) => !e.balanced);
      if (off) {
        const info = ELEMENTS[off.symbol];
        if (off.left < off.right) {
          hint = `${info.name} (${off.symbol}): ${off.left} on left vs ${off.right} on right \u2014 increase a reactant dial.`;
        } else {
          hint = `${info.name} (${off.symbol}): ${off.left} on left vs ${off.right} on right \u2014 increase a product dial.`;
        }
      }
    }
    return {
      elements,
      leftMass,
      rightMass,
      leftAtoms,
      rightAtoms,
      isBalanced,
      isReduced,
      tiltTarget,
      hint
    };
  }

  // src/platform.ts
  var SAVE_KEY = "equation_scales_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    reactionsCompleted: 0,
    unlockedPins: [],
    muted: false
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function cloneDefault() {
    return {
      ...DEFAULT_SAVE,
      unlockedPins: [...DEFAULT_SAVE.unlockedPins]
    };
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return cloneDefault();
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
      bestStreak: typeof obj.bestStreak === "number" && Number.isFinite(obj.bestStreak) ? Math.max(0, Math.floor(obj.bestStreak)) : 0,
      reactionsCompleted: typeof obj.reactionsCompleted === "number" && Number.isFinite(obj.reactionsCompleted) ? Math.max(0, Math.floor(obj.reactionsCompleted)) : 0,
      unlockedPins: Array.isArray(obj.unlockedPins) ? obj.unlockedPins.filter((p) => typeof p === "string") : [],
      muted: typeof obj.muted === "boolean" ? obj.muted : false
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return hydrateSave(result);
      } catch {
        return cloneDefault();
      }
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) {
        return hydrateSave(JSON.parse(raw));
      }
    } catch {
      const mem = memoryStore.get(SAVE_KEY);
      if (mem) return hydrateSave(mem);
    }
    return cloneDefault();
  }
  async function saveGameData(data) {
    const sanitized = hydrateSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, sanitized);
        return;
      } catch {
      }
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(sanitized));
    } catch {
      memoryStore.set(SAVE_KEY, sanitized);
    }
  }
  function registerAutoSave(provider) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: hydrateSave(provider())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }

  // src/audio.ts
  var AudioController = class {
    bgm = null;
    muted = false;
    unlocked = false;
    setMuted(muted, scene) {
      this.muted = muted;
      if (scene?.sound) {
        scene.sound.mute = muted;
      }
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      if (!scene?.sound) return;
      scene.sound.mute = this.muted;
      const webAudio = scene.sound;
      if (webAudio.context && webAudio.context.state === "suspended") {
        webAudio.context.resume().catch(() => {
        });
      }
      this.unlocked = true;
      if (this.bgm && this.bgm.isPlaying) return;
      if (!scene.cache.audio.exists("lab_bgm")) return;
      try {
        if (this.bgm) {
          this.bgm.destroy();
        }
        this.bgm = scene.sound.add("lab_bgm", {
          loop: true,
          volume: 0.28
        });
        this.bgm.play();
      } catch {
      }
    }
    play(scene, key, volume = 0.65, detune = 0) {
      if (this.muted || !scene?.sound) return;
      if (!scene.cache.audio.exists(key)) return;
      if (!this.unlocked) {
        this.unlockAndStartBgm(scene);
      }
      try {
        scene.sound.play(key, { volume, detune });
      } catch {
      }
    }
  };
  var audio = new AudioController();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const bg = this.add.rectangle(cx, cy, width, height, 1446415);
      bg.setOrigin(0.5);
      const barW = Math.min(340, width * 0.6);
      const barBg = this.add.rectangle(cx, cy + 20, barW, 14, 2760987).setStrokeStyle(2, 13212235);
      const barFill = this.add.rectangle(cx - barW * 0.5 + 2, cy + 20, 4, 10, 16103746).setOrigin(0, 0.5);
      const titleText = this.add.text(cx, cy - 16, "CALIBRATING REACTOR...", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color: "#f5d799"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, (barW - 4) * val);
      });
      this.load.on("complete", () => {
        barBg.destroy();
        barFill.destroy();
        titleText.destroy();
        bg.destroy();
      });
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("operator", "assets/sprites/operator.png");
      this.load.image("scale_pedestal", "assets/sprites/scale_pedestal.png");
      this.load.image("scale_pan_back", "assets/sprites/scale_pan_back.png");
      this.load.image("scale_dome_front", "assets/sprites/scale_dome_front.png");
      this.load.image("brass_dial", "assets/sprites/brass_dial.png");
      this.load.image("catalyst_vial", "assets/sprites/catalyst_vial.png");
      this.load.image("generator", "assets/sprites/generator.png");
      this.load.image("brass_pin", "assets/sprites/brass_pin.png");
      this.load.audio("lab_bgm", "assets/audio/lab_bgm.mp3");
      this.load.audio("dial_click", "assets/audio/dial_click.wav");
      this.load.audio("scale_settle", "assets/audio/scale_settle.wav");
      this.load.audio("steam_hiss", "assets/audio/steam_hiss.wav");
      this.load.audio("ignite_chime", "assets/audio/ignite_chime.wav");
      this.load.audio("catalyst_pickup", "assets/audio/catalyst_pickup.wav");
      this.load.audio("pin_unlock", "assets/audio/pin_unlock.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      this.createProceduralEffectTextures();
      const fontsReady = typeof document !== "undefined" && document.fonts?.ready ? document.fonts.ready.catch(() => {
      }) : Promise.resolve();
      Promise.all([fontsReady, loadSaveData()]).then(([, save]) => {
        this.registry.set("saveData", save);
        audio.setMuted(save.muted, this);
        this.scene.start("TitleScene");
      });
    }
    createProceduralEffectTextures() {
      if (!this.textures.exists("fx_glow")) {
        const ct = this.textures.createCanvas("fx_glow", 128, 128);
        if (ct) {
          const ctx = ct.getContext();
          const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
          grad.addColorStop(0, "rgba(255, 244, 196, 1.0)");
          grad.addColorStop(0.35, "rgba(255, 198, 72, 0.72)");
          grad.addColorStop(0.7, "rgba(245, 158, 11, 0.25)");
          grad.addColorStop(1, "rgba(245, 158, 11, 0.0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          ct.refresh();
        }
      }
      if (!this.textures.exists("fx_steam")) {
        const ct = this.textures.createCanvas("fx_steam", 64, 64);
        if (ct) {
          const ctx = ct.getContext();
          const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
          grad.addColorStop(0, "rgba(248, 250, 252, 0.85)");
          grad.addColorStop(0.55, "rgba(226, 232, 240, 0.45)");
          grad.addColorStop(1, "rgba(226, 232, 240, 0.0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          ct.refresh();
        }
      }
      for (const sym of Object.keys(ELEMENTS)) {
        const key = `atom_${sym}`;
        if (this.textures.exists(key)) continue;
        const info = ELEMENTS[sym];
        const ct = this.textures.createCanvas(key, 64, 64);
        if (!ct) continue;
        const ctx = ct.getContext();
        const cx = 32;
        const cy = 32;
        const r = 26;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy + 2, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(15, 10, 8, 0.35)";
        ctx.fill();
        ctx.restore();
        const baseColor = import_phaser.default.Display.Color.IntegerToColor(info.color);
        const hiColor = import_phaser.default.Display.Color.IntegerToColor(info.highlight);
        const darkR = Math.max(0, Math.floor(baseColor.red * 0.45));
        const darkG = Math.max(0, Math.floor(baseColor.green * 0.45));
        const darkB = Math.max(0, Math.floor(baseColor.blue * 0.45));
        const grad = ctx.createRadialGradient(cx - 8, cy - 9, 3, cx, cy, r);
        grad.addColorStop(0, `rgb(${hiColor.red}, ${hiColor.green}, ${hiColor.blue})`);
        grad.addColorStop(0.45, `rgb(${baseColor.red}, ${baseColor.green}, ${baseColor.blue})`);
        grad.addColorStop(1, `rgb(${darkR}, ${darkG}, ${darkB})`);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#1b1613";
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx - 8, cy - 10, 6.5, 4, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.fill();
        ctx.font = "700 20px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = info.textColor;
        ctx.fillText(info.symbol, cx, cy + 2);
        ct.refresh();
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser2.default.Scene {
    rootGroup = [];
    bgImage;
    pedestal;
    leftPan;
    rightPan;
    beamGfx;
    operator;
    generator;
    genGlow;
    titleContainer;
    startBtn;
    swayTime = 0;
    starting = false;
    // Cached layout anchors for live sway
    fulcrumX = 640;
    fulcrumY = 390;
    armHalfLen = 180;
    panScale = 0.65;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.swayTime = 0;
    }
    create() {
      this.starting = false;
      this.rootGroup = [];
      const save = this.registry.get("saveData") ?? DEFAULT_SAVE;
      updateWindowGameState({
        screen: "title",
        score: 0,
        streak: 0,
        bestStreak: save.bestStreak,
        unlockedPins: [...save.unlockedPins]
      });
      this.bgImage = this.add.image(0, 0, "lab_bg").setOrigin(0.5);
      const dim = this.add.rectangle(0, 0, 2e3, 1200, 1182986, 0.34).setOrigin(0.5);
      this.rootGroup.push(dim);
      this.operator = this.add.image(0, 0, "operator").setOrigin(0.5, 1);
      this.genGlow = this.add.image(0, 0, "fx_glow").setOrigin(0.5).setBlendMode(import_phaser2.default.BlendModes.ADD).setAlpha(0.55);
      this.generator = this.add.image(0, 0, "generator").setOrigin(0.5, 1);
      this.beamGfx = this.add.graphics();
      this.pedestal = this.add.image(0, 0, "scale_pedestal").setOrigin(0.5, 1);
      this.leftPan = this.createPreviewPan(["H", "H", "O", "O"]);
      this.rightPan = this.createPreviewPan(["H", "O", "H"]);
      this.titleContainer = this.add.container(0, 0);
      const plaqueBg = this.add.graphics();
      plaqueBg.fillStyle(1774865, 0.92);
      plaqueBg.fillRoundedRect(-290, -86, 580, 168, 16);
      plaqueBg.lineStyle(4, 13935180, 1);
      plaqueBg.strokeRoundedRect(-290, -86, 580, 168, 16);
      plaqueBg.lineStyle(1.5, 7031838, 0.9);
      plaqueBg.strokeRoundedRect(-281, -77, 562, 150, 11);
      const rivets = [
        [-272, -68],
        [272, -68],
        [-272, 64],
        [272, 64]
      ];
      for (const [rx, ry] of rivets) {
        plaqueBg.fillStyle(15055202, 1);
        plaqueBg.fillCircle(rx, ry, 5);
        plaqueBg.lineStyle(1.5, 3023125, 1);
        plaqueBg.strokeCircle(rx, ry, 5);
      }
      const mainTitle = this.add.text(0, -42, "EQUATION SCALES", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "46px",
        color: "#fce29f",
        stroke: "#26180d",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subTitle = this.add.text(0, 6, "NOT ONE ATOM LOST", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "20px",
        color: "#f5b942",
        letterSpacing: 3
      }).setOrigin(0.5);
      const tagline = this.add.text(0, 46, "Dial integer coefficients \u2014 never subscripts \u2014 until every atom balances", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#e5d5bc"
      }).setOrigin(0.5);
      this.titleContainer.add([plaqueBg, mainTitle, subTitle, tagline]);
      this.startBtn = this.add.container(0, 0);
      const btnW = 280;
      const btnH = 62;
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 16172115 : 14261038, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
        btnBg.lineStyle(3.5, hover ? 16774084 : 4533264, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
        btnBg.fillStyle(16777215, hover ? 0.22 : 0.12);
        btnBg.fillRoundedRect(-btnW / 2 + 6, -btnH / 2 + 5, btnW - 12, btnH * 0.4, 8);
      };
      drawBtn(false);
      const btnLabel = this.add.text(0, 0, "START REACTOR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "25px",
        color: "#1f1308"
      }).setOrigin(0.5);
      const hintText = this.add.text(
        0,
        52,
        isCoarsePointer() ? "Tap brass dials to balance \u2022 Tap catalyst vials for 2\xD7 boost" : "Click or scroll brass dials \u2022 Click catalyst vials for 2\xD7 boost",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          color: "#e7d8c1",
          backgroundColor: "rgba(22, 16, 12, 0.72)",
          padding: { x: 12, y: 5 }
        }
      ).setOrigin(0.5);
      this.startBtn.add([btnBg, btnLabel, hintText]);
      const hitZone = this.add.zone(0, 0, btnW + 20, btnH + 16).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.startBtn.add(hitZone);
      hitZone.on("pointerover", () => {
        drawBtn(true);
        this.tweens.add({ targets: this.startBtn, scaleX: 1.04, scaleY: 1.04, duration: 100 });
      });
      hitZone.on("pointerout", () => {
        drawBtn(false);
        this.tweens.add({ targets: this.startBtn, scaleX: 1, scaleY: 1, duration: 100 });
      });
      hitZone.on("pointerdown", () => this.launchGame());
      if (save.highScore > 0 || save.unlockedPins.length > 0) {
        const statsText = this.add.text(
          0,
          92,
          `BEST SCORE: ${save.highScore}   \u2022   BEST STREAK: ${save.bestStreak}   \u2022   PINS: ${save.unlockedPins.length}/4`,
          {
            fontFamily: "SpaceMono, monospace",
            fontSize: "13px",
            color: "#f5d799",
            backgroundColor: "rgba(26, 19, 14, 0.82)",
            padding: { x: 12, y: 5 }
          }
        ).setOrigin(0.5);
        this.startBtn.add(statsText);
      }
      this.input.keyboard?.on("keydown-ENTER", () => this.launchGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.launchGame());
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
    }
    createPreviewPan(atoms) {
      const c = this.add.container(0, 0);
      const back = this.add.image(0, 0, "scale_pan_back").setOrigin(0.5, 0.56);
      c.add(back);
      const offsets = [
        [-42, -32],
        [0, -54],
        [40, -30],
        [-6, -16]
      ];
      atoms.forEach((sym, i) => {
        const [ox, oy] = offsets[i % offsets.length];
        const sp = this.add.image(ox, oy, `atom_${sym}`).setScale(0.68);
        c.add(sp);
      });
      const front = this.add.image(0, 0, "scale_dome_front").setOrigin(0.5, 0.56);
      c.add(front);
      return c;
    }
    layoutScene(width, height) {
      const cx = width * 0.5;
      const cy = height * 0.5;
      if (this.bgImage) {
        const scaleX = width / this.bgImage.width;
        const scaleY = height / this.bgImage.height;
        const s = Math.max(scaleX, scaleY);
        this.bgImage.setPosition(cx, cy).setScale(s);
      }
      for (const obj of this.rootGroup) {
        if (obj instanceof import_phaser2.default.GameObjects.Rectangle) {
          obj.setPosition(cx, cy).setSize(width, height);
        }
      }
      const benchY = height * 0.88;
      const uiScale = Math.min(width / 1280, height / 720, 1.12);
      const compact = height < 460;
      if (this.operator) {
        this.operator.setPosition(width * 0.13, benchY).setScale(Math.max(0.45, uiScale * 0.85));
      }
      if (this.generator && this.genGlow) {
        const gx = width * 0.87;
        const gs = Math.max(0.45, uiScale * 0.78);
        this.generator.setPosition(gx, benchY).setScale(gs);
        this.genGlow.setPosition(gx, benchY - 295 * gs).setScale(gs * 1.45);
      }
      const pedScale = Math.max(0.42, uiScale * 0.74);
      if (this.pedestal) {
        this.pedestal.setPosition(cx, benchY).setScale(pedScale);
      }
      this.fulcrumX = cx;
      this.fulcrumY = benchY - 260 * pedScale;
      this.armHalfLen = Math.min(width * 0.2, 220 * uiScale);
      this.panScale = Math.max(0.36, uiScale * 0.68);
      if (this.leftPan) this.leftPan.setScale(this.panScale);
      if (this.rightPan) this.rightPan.setScale(this.panScale);
      if (this.titleContainer) {
        const tScale = Math.min(1, (width - 40) / 620, compact ? 0.64 : height / 680);
        this.titleContainer.setPosition(cx, compact ? height * 0.24 : height * 0.23).setScale(tScale);
      }
      if (this.startBtn) {
        const bScale = Math.min(1, (width - 40) / 360, compact ? 0.76 : 1);
        this.startBtn.setPosition(cx, compact ? height * 0.76 : height * 0.77).setScale(bScale);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.swayTime += dt;
      const angle = Math.sin(this.swayTime * 1.25) * 0.085;
      const dx = Math.cos(angle) * this.armHalfLen;
      const dy = Math.sin(angle) * this.armHalfLen;
      if (this.beamGfx) {
        this.beamGfx.clear();
        this.beamGfx.lineStyle(12, 3876370, 1);
        this.beamGfx.lineBetween(
          this.fulcrumX - dx,
          this.fulcrumY - dy,
          this.fulcrumX + dx,
          this.fulcrumY + dy
        );
        this.beamGfx.lineStyle(7, 14197320, 1);
        this.beamGfx.lineBetween(
          this.fulcrumX - dx,
          this.fulcrumY - dy,
          this.fulcrumX + dx,
          this.fulcrumY + dy
        );
      }
      if (this.leftPan) {
        this.leftPan.setPosition(this.fulcrumX - dx, this.fulcrumY - dy - 26 * this.panScale);
      }
      if (this.rightPan) {
        this.rightPan.setPosition(this.fulcrumX + dx, this.fulcrumY + dy - 26 * this.panScale);
      }
      if (this.genGlow) {
        this.genGlow.setAlpha(0.45 + 0.15 * Math.sin(this.swayTime * 2.6));
      }
    }
    launchGame() {
      if (this.starting) return;
      this.starting = true;
      audio.unlockAndStartBgm(this);
      audio.play(this, "ui_click", 0.7);
      this.scene.start("GameScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser3.default.Scene {
    // Persistent & run state
    saveData = { ...DEFAULT_SAVE, unlockedPins: [] };
    unsubscribeAutoSave = null;
    reactionIndex = 0;
    cycleCount = 0;
    score = 0;
    streak = 0;
    reactantCoeffs = [];
    productCoeffs = [];
    selectedDialIdx = 0;
    evalResult = null;
    // Phase flags
    isIgniting = false;
    isCompleteModalOpen = false;
    balancedHoldTimer = 0;
    hadSettledSound = false;
    elapsedTime = 0;
    // Catalyst boost
    catalystTimer = 0;
    catalystSpawnCooldown = 10;
    activeCatalyst = null;
    // Scale physics
    beamAngle = 0;
    beamAngVel = 0;
    glowIntensity = 0;
    genCharge = 0;
    // Layout anchors (recomputed in layoutScene)
    viewW = 1280;
    viewH = 720;
    fulcrumX = 640;
    fulcrumY = 340;
    armHalfLen = 200;
    panScale = 0.68;
    uiScale = 1;
    compactMode = false;
    // Visual layers
    bgImage;
    operator;
    apronPinsContainer;
    generator;
    genGlow;
    genArcGfx;
    beamGfx;
    pedestal;
    needleGfx;
    leftPanContainer;
    leftAtomsContainer;
    leftGlow;
    leftTagText;
    leftAtoms = [];
    rightPanContainer;
    rightAtomsContainer;
    rightGlow;
    rightTagText;
    rightAtoms = [];
    fxLayer;
    // HUD & Console
    topHudContainer;
    reactionBadgeText;
    scoreText;
    streakText;
    muteBtnText;
    hudPinTrayBg;
    hudPinIcons = [];
    ledgerContainer;
    catalystBanner;
    catalystBarFill;
    catalystLabel;
    statusBannerBg;
    statusBannerText;
    consoleContainer;
    consoleBg;
    dialWidgets = [];
    consoleStaticItems = [];
    igniteBtn;
    igniteBg;
    igniteLabel;
    modalContainer;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.reactionIndex = 0;
      this.cycleCount = 0;
      this.score = 0;
      this.streak = 0;
      this.isIgniting = false;
      this.isCompleteModalOpen = false;
      this.balancedHoldTimer = 0;
      this.hadSettledSound = false;
      this.elapsedTime = 0;
      this.catalystTimer = 0;
      this.catalystSpawnCooldown = 9.5;
      this.activeCatalyst = null;
      this.beamAngle = 0;
      this.beamAngVel = 0;
      this.glowIntensity = 0;
      this.genCharge = 0;
      this.selectedDialIdx = 0;
      this.dialWidgets = [];
      this.consoleStaticItems = [];
      this.leftAtoms = [];
      this.rightAtoms = [];
      this.hudPinIcons = [];
    }
    create() {
      const saved = this.registry.get("saveData");
      this.saveData = saved ? { ...DEFAULT_SAVE, ...saved, unlockedPins: [...saved.unlockedPins] } : { ...DEFAULT_SAVE, unlockedPins: [] };
      audio.setMuted(this.saveData.muted, this);
      this.bgImage = this.add.image(0, 0, "lab_bg").setOrigin(0.5);
      const backdropTint = this.add.rectangle(0, 0, 2e3, 1400, 985864, 0.22).setOrigin(0.5).setName("backdropTint");
      this.operator = this.add.image(0, 0, "operator").setOrigin(0.5, 1);
      this.apronPinsContainer = this.add.container(0, 0);
      this.genGlow = this.add.image(0, 0, "fx_glow").setOrigin(0.5).setBlendMode(import_phaser3.default.BlendModes.ADD).setAlpha(0.25);
      this.generator = this.add.image(0, 0, "generator").setOrigin(0.5, 1);
      this.genArcGfx = this.add.graphics();
      this.beamGfx = this.add.graphics();
      this.pedestal = this.add.image(0, 0, "scale_pedestal").setOrigin(0.5, 1);
      this.needleGfx = this.add.graphics();
      this.leftPanContainer = this.createChamberPan("REACTANTS", "left");
      this.rightPanContainer = this.createChamberPan("PRODUCTS", "right");
      this.fxLayer = this.add.container(0, 0);
      this.createTopHud();
      this.ledgerContainer = this.add.container(0, 0);
      this.createCatalystBanner();
      this.statusBannerBg = this.add.graphics();
      this.statusBannerText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#f5e6c8",
        align: "center"
      }).setOrigin(0.5);
      this.consoleContainer = this.add.container(0, 0);
      this.consoleBg = this.add.graphics();
      this.consoleContainer.add(this.consoleBg);
      this.bindKeyboard();
      this.input.once("pointerdown", () => {
        audio.unlockAndStartBgm(this);
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.buildSaveSnapshot());
      this.loadReaction(0);
      this.refreshApronPins();
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        backdropTint.setPosition(gameSize.width * 0.5, gameSize.height * 0.5);
        backdropTint.setSize(gameSize.width, gameSize.height);
        this.layoutScene(gameSize.width, gameSize.height);
      };
      backdropTint.setPosition(this.scale.width * 0.5, this.scale.height * 0.5);
      backdropTint.setSize(this.scale.width, this.scale.height);
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
    }
    createChamberPan(label, side) {
      const c = this.add.container(0, 0);
      const panBack = this.add.image(0, 0, "scale_pan_back").setOrigin(0.5, 0.56);
      const glow = this.add.image(0, -34, "fx_glow").setOrigin(0.5).setScale(2.05, 1.55).setBlendMode(import_phaser3.default.BlendModes.ADD).setAlpha(0);
      const atomsCont = this.add.container(0, -28);
      const domeFront = this.add.image(0, 0, "scale_dome_front").setOrigin(0.5, 0.56);
      const tagText = this.add.text(0, 62, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: "#fce29f",
        stroke: "#1c120a",
        strokeThickness: 4
      }).setOrigin(0.5);
      c.add([panBack, glow, atomsCont, domeFront, tagText]);
      if (side === "left") {
        this.leftGlow = glow;
        this.leftAtomsContainer = atomsCont;
        this.leftTagText = tagText;
      } else {
        this.rightGlow = glow;
        this.rightAtomsContainer = atomsCont;
        this.rightTagText = tagText;
      }
      return c;
    }
    createTopHud() {
      this.topHudContainer = this.add.container(0, 0);
      this.reactionBadgeText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        color: "#fce8be",
        backgroundColor: "rgba(24, 17, 13, 0.86)",
        padding: { x: 14, y: 7 }
      }).setOrigin(0, 0.5);
      this.scoreText = this.add.text(0, 0, "SCORE: 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#f5d799",
        backgroundColor: "rgba(24, 17, 13, 0.86)",
        padding: { x: 12, y: 7 }
      }).setOrigin(1, 0.5);
      this.streakText = this.add.text(0, 0, "STREAK: 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#fbbf24",
        backgroundColor: "rgba(24, 17, 13, 0.86)",
        padding: { x: 12, y: 7 }
      }).setOrigin(1, 0.5);
      this.hudPinTrayBg = this.add.graphics();
      this.hudPinIcons = [];
      for (let i = 0; i < BRASS_PINS.length; i++) {
        const pinImg = this.add.image(0, 0, "brass_pin").setOrigin(0.5).setScale(0.14);
        this.hudPinIcons.push(pinImg);
      }
      this.muteBtnText = this.add.text(0, 0, this.saveData.muted ? "MUTED" : "SFX ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#fce8be",
        backgroundColor: "rgba(42, 30, 20, 0.92)",
        padding: { x: 11, y: 7 }
      }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
      this.muteBtnText.on("pointerdown", () => {
        const next = !audio.isMuted();
        audio.setMuted(next, this);
        this.saveData.muted = next;
        if (!next) {
          audio.unlockAndStartBgm(this);
          audio.play(this, "ui_click", 0.5);
        }
        this.muteBtnText?.setText(next ? "MUTED" : "SFX ON");
        saveGameData(this.buildSaveSnapshot());
      });
      this.topHudContainer.add([
        this.reactionBadgeText,
        this.scoreText,
        this.streakText,
        this.hudPinTrayBg,
        ...this.hudPinIcons,
        this.muteBtnText
      ]);
    }
    createCatalystBanner() {
      this.catalystBanner = this.add.container(0, 0).setVisible(false);
      const bg = this.add.graphics();
      bg.fillStyle(732710, 0.92);
      bg.fillRoundedRect(-130, -16, 260, 32, 10);
      bg.lineStyle(2, 3462041, 1);
      bg.strokeRoundedRect(-130, -16, 260, 32, 10);
      const barBg = this.add.rectangle(0, 10, 232, 5, 413243).setOrigin(0.5);
      this.catalystBarFill = this.add.rectangle(-116, 10, 232, 5, 3462041).setOrigin(0, 0.5);
      this.catalystLabel = this.add.text(0, -3, "CATALYST BOOST 2\xD7  12.0s", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#a7f3d0"
      }).setOrigin(0.5);
      this.catalystBanner.add([bg, barBg, this.catalystBarFill, this.catalystLabel]);
    }
    bindKeyboard() {
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.isCompleteModalOpen || this.isIgniting) return;
        audio.unlockAndStartBgm(this);
        const totalDials = this.dialWidgets.length;
        if (totalDials === 0) return;
        if (ev.key >= "1" && ev.key <= "6") {
          const idx = parseInt(ev.key, 10) - 1;
          if (idx < totalDials) {
            this.selectedDialIdx = idx;
            this.refreshDialHighlights();
          }
        } else if (ev.key === "ArrowLeft") {
          this.selectedDialIdx = (this.selectedDialIdx - 1 + totalDials) % totalDials;
          this.refreshDialHighlights();
        } else if (ev.key === "ArrowRight") {
          this.selectedDialIdx = (this.selectedDialIdx + 1) % totalDials;
          this.refreshDialHighlights();
        } else if (ev.key === "ArrowUp" || ev.key === "+" || ev.key === "=") {
          const w = this.dialWidgets[this.selectedDialIdx];
          if (w) this.adjustCoeff(w.side, w.index, 1);
        } else if (ev.key === "ArrowDown" || ev.key === "-" || ev.key === "_") {
          const w = this.dialWidgets[this.selectedDialIdx];
          if (w) this.adjustCoeff(w.side, w.index, -1);
        } else if (ev.key === " " || ev.key === "Enter") {
          this.handleIgnitePressed();
        }
      });
    }
    getCurrentReaction() {
      return REACTIONS[this.reactionIndex % REACTIONS.length];
    }
    loadReaction(index) {
      this.reactionIndex = index % REACTIONS.length;
      const rxn = this.getCurrentReaction();
      this.reactantCoeffs = rxn.reactants.map((m) => m.startCoeff ?? 1);
      this.productCoeffs = rxn.products.map((m) => m.startCoeff ?? 1);
      this.selectedDialIdx = 0;
      this.isIgniting = false;
      this.balancedHoldTimer = 0;
      this.hadSettledSound = false;
      this.genCharge = 0;
      const numDisplay = this.reactionIndex + 1 + this.cycleCount * REACTIONS.length;
      const totalLabel = this.cycleCount > 0 ? `MASTER #${numDisplay}` : `${this.reactionIndex + 1}/${REACTIONS.length}`;
      this.reactionBadgeText?.setText(`${totalLabel}  \u2022  ${rxn.name.toUpperCase()}  (${rxn.category})`);
      this.rebuildEquationConsole();
      this.recomputeBalance(false);
      this.setStatusMessage("Adjust the brass coefficients (never subscripts!) until both chambers balance.", "#f0dec0");
      this.layoutConsole();
    }
    applyCoefficientsExternal(reactants, products) {
      const rxn = this.getCurrentReaction();
      this.reactantCoeffs = rxn.reactants.map(
        (_, i) => import_phaser3.default.Math.Clamp(Math.round(reactants[i] ?? 1), 1, 9)
      );
      this.productCoeffs = rxn.products.map(
        (_, i) => import_phaser3.default.Math.Clamp(Math.round(products[i] ?? 1), 1, 9)
      );
      this.syncDialTexts();
      this.recomputeBalance(true);
    }
    adjustCoeff(side, idx, delta) {
      if (this.isIgniting || this.isCompleteModalOpen) return;
      audio.unlockAndStartBgm(this);
      const arr = side === "reactant" ? this.reactantCoeffs : this.productCoeffs;
      const prev = arr[idx] ?? 1;
      const next = import_phaser3.default.Math.Clamp(prev + delta, 1, 9);
      if (next === prev) return;
      arr[idx] = next;
      const widget = this.dialWidgets.find((w) => w.side === side && w.index === idx);
      if (widget) {
        this.selectedDialIdx = this.dialWidgets.indexOf(widget);
        this.refreshDialHighlights();
        const targetAngle = widget.wheel.angle + delta * 36;
        const spinDur = this.catalystTimer > 0 ? 75 : 130;
        this.tweens.add({
          targets: widget.wheel,
          angle: targetAngle,
          duration: spinDur,
          ease: "Back.easeOut"
        });
        this.tweens.add({
          targets: widget.coeffText,
          scaleX: 1.25,
          scaleY: 1.25,
          duration: 70,
          yoyo: true
        });
      }
      audio.play(this, "dial_click", 0.65, delta > 0 ? 110 : -110);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch {
        }
      }
      this.syncDialTexts();
      this.recomputeBalance(true);
    }
    syncDialTexts() {
      for (const w of this.dialWidgets) {
        const val = w.side === "reactant" ? this.reactantCoeffs[w.index] ?? 1 : this.productCoeffs[w.index] ?? 1;
        w.coeffText.setText(String(val));
      }
    }
    refreshDialHighlights() {
      this.dialWidgets.forEach((w, idx) => {
        w.highlightRing.clear();
        if (idx === this.selectedDialIdx) {
          w.highlightRing.lineStyle(2.5, 16498468, 0.9);
          w.highlightRing.strokeCircle(0, 14, 34);
        }
      });
    }
    recomputeBalance(animatePop) {
      const rxn = this.getCurrentReaction();
      const res = evaluateEquation(rxn, this.reactantCoeffs, this.productCoeffs);
      this.evalResult = res;
      this.rebuildChamberAtoms("left", rxn.reactants, this.reactantCoeffs, animatePop);
      this.rebuildChamberAtoms("right", rxn.products, this.productCoeffs, animatePop);
      this.rebuildAtomLedger(res);
      this.drawIgniteButton(res.isBalanced);
      if (res.isBalanced) {
        if (!this.hadSettledSound) {
          this.hadSettledSound = true;
          audio.play(this, "scale_settle", 0.72);
        }
        this.setStatusMessage(
          res.isReduced ? "EQUILIBRIUM REACHED! Igniting reactor..." : "BALANCED! (Tip: lowest ratio gives a Pure Ratio Bonus!)",
          "#fde047"
        );
      } else {
        this.hadSettledSound = false;
        this.balancedHoldTimer = 0;
      }
      this.syncWindowState();
    }
    rebuildChamberAtoms(side, molecules, coeffs, animatePop) {
      const container = side === "left" ? this.leftAtomsContainer : this.rightAtomsContainer;
      if (!container) return;
      container.removeAll(true);
      const list = [];
      const instances = [];
      molecules.forEach((m, idx) => {
        const count = coeffs[idx] ?? 1;
        for (let k = 0; k < count; k++) {
          instances.push(m);
        }
      });
      const totalMols = instances.length;
      const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(totalMols * 1.4))));
      const rows = Math.ceil(totalMols / cols);
      const clusterScale = totalMols <= 3 ? 0.62 : totalMols <= 6 ? 0.5 : totalMols <= 10 ? 0.41 : 0.34;
      const usableW = 200;
      const usableH = 88;
      instances.forEach((mol2, mIdx) => {
        const row = Math.floor(mIdx / cols);
        const col = mIdx % cols;
        const itemsInRow = row === rows - 1 ? totalMols - row * cols : cols;
        const rowNorm = rows > 1 ? row / (rows - 1) : 0.6;
        const rowWidthFactor = 0.68 + 0.32 * rowNorm;
        const spacingX = itemsInRow > 1 ? usableW * rowWidthFactor / (itemsInRow - 1) : 0;
        const cx = itemsInRow > 1 ? -0.5 * usableW * rowWidthFactor + col * spacingX : 0;
        const cy = rows > 1 ? -54 + rowNorm * usableH : -14;
        const atomList = [];
        for (const seg of mol2.segments) {
          const visualCount = seg.count > 6 ? 6 : seg.count;
          for (let a = 0; a < visualCount; a++) {
            atomList.push(seg.symbol);
          }
        }
        atomList.sort((a, b) => ELEMENTS[b].atomicMass - ELEMENTS[a].atomicMass);
        const bondRadius = (atomList.length <= 2 ? 14 : atomList.length <= 4 ? 19 : 22) * clusterScale * 1.45;
        atomList.forEach((sym, aIdx) => {
          let ax = cx;
          let ay = cy;
          if (atomList.length === 2) {
            ax = cx + (aIdx === 0 ? -bondRadius * 0.72 : bondRadius * 0.72);
          } else if (atomList.length === 3) {
            if (aIdx === 0) {
              ax = cx;
              ay = cy + 3 * clusterScale;
            } else {
              const ang = aIdx === 1 ? -Math.PI * 0.78 : -Math.PI * 0.22;
              ax = cx + Math.cos(ang) * bondRadius;
              ay = cy + Math.sin(ang) * bondRadius;
            }
          } else if (atomList.length > 3) {
            if (aIdx === 0 && atomList.length <= 5) {
              ax = cx;
              ay = cy;
            } else {
              const ringCount = atomList.length <= 5 ? atomList.length - 1 : atomList.length;
              const ringIdx = atomList.length <= 5 ? aIdx - 1 : aIdx;
              const theta = ringIdx / ringCount * Math.PI * 2 - Math.PI / 2;
              ax = cx + Math.cos(theta) * bondRadius;
              ay = cy + Math.sin(theta) * bondRadius;
            }
          }
          const sp = this.add.image(ax, ay, `atom_${sym}`);
          const atomInfo = ELEMENTS[sym];
          const sizeFactor = atomInfo.radius / 15 * clusterScale;
          sp.setScale(animatePop ? sizeFactor * 0.35 : sizeFactor);
          if (animatePop) {
            this.tweens.add({
              targets: sp,
              scaleX: sizeFactor,
              scaleY: sizeFactor,
              duration: 180,
              ease: "Back.easeOut"
            });
          }
          container.add(sp);
          list.push({
            sprite: sp,
            baseX: ax,
            baseY: ay,
            phase: mIdx * 1.1 + aIdx * 0.65,
            amp: 2.2 + aIdx % 3 * 0.6
          });
        });
      });
      if (side === "left") {
        this.leftAtoms = list;
      } else {
        this.rightAtoms = list;
      }
    }
    rebuildAtomLedger(res) {
      if (!this.ledgerContainer) return;
      this.ledgerContainer.removeAll(true);
      const pillW = this.compactMode ? 128 : 154;
      const pillH = this.compactMode ? 32 : 38;
      const gap = this.compactMode ? 8 : 12;
      const totalW = res.elements.length * pillW + Math.max(0, res.elements.length - 1) * gap;
      const startX = -totalW * 0.5 + pillW * 0.5;
      res.elements.forEach((el, idx) => {
        const px = startX + idx * (pillW + gap);
        const pill = this.add.container(px, 0);
        const bg = this.add.graphics();
        bg.fillStyle(el.balanced ? 1454626 : 2497557, 0.94);
        bg.fillRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 10);
        bg.lineStyle(2.2, el.balanced ? 4906624 : 14261038, 1);
        bg.strokeRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 10);
        const dot = this.add.image(-pillW * 0.5 + 19, 0, `atom_${el.symbol}`).setScale(this.compactMode ? 0.36 : 0.42);
        const cmpSymbol = el.balanced ? "=" : "\u2260";
        const statusMark = el.balanced ? " \u2713" : "";
        const countText = this.add.text(12, 0, `${el.symbol}: ${el.left} ${cmpSymbol} ${el.right}${statusMark}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: this.compactMode ? "13px" : "15px",
          color: el.balanced ? "#86efac" : "#fde68a"
        }).setOrigin(0.5);
        pill.add([bg, dot, countText]);
        this.ledgerContainer.add(pill);
      });
    }
    rebuildEquationConsole() {
      if (!this.consoleContainer) return;
      for (const w of this.dialWidgets) {
        w.container.destroy();
      }
      this.dialWidgets = [];
      for (const item of this.consoleStaticItems) {
        item.destroy();
      }
      this.consoleStaticItems = [];
      if (this.igniteBtn) {
        this.igniteBtn.destroy();
        this.igniteBtn = void 0;
      }
      const rxn = this.getCurrentReaction();
      rxn.reactants.forEach((mol2, idx) => {
        const w = this.createDialWidget("reactant", idx, mol2);
        this.dialWidgets.push(w);
        this.consoleContainer.add(w.container);
        if (idx < rxn.reactants.length - 1) {
          const plus = this.add.text(0, 0, "+", {
            fontFamily: "ChakraPetch, sans-serif",
            fontSize: "28px",
            color: "#d9a441"
          }).setOrigin(0.5);
          this.consoleStaticItems.push(plus);
          this.consoleContainer.add(plus);
        }
      });
      const arrow = this.add.text(0, 0, "\u2192", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "36px",
        color: "#fce29f"
      }).setOrigin(0.5);
      this.consoleStaticItems.push(arrow);
      this.consoleContainer.add(arrow);
      rxn.products.forEach((mol2, idx) => {
        const w = this.createDialWidget("product", idx, mol2);
        this.dialWidgets.push(w);
        this.consoleContainer.add(w.container);
        if (idx < rxn.products.length - 1) {
          const plus = this.add.text(0, 0, "+", {
            fontFamily: "ChakraPetch, sans-serif",
            fontSize: "28px",
            color: "#d9a441"
          }).setOrigin(0.5);
          this.consoleStaticItems.push(plus);
          this.consoleContainer.add(plus);
        }
      });
      this.igniteBtn = this.add.container(0, 0);
      this.igniteBg = this.add.graphics();
      this.igniteLabel = this.add.text(0, 0, "IGNITE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color: "#1f1308"
      }).setOrigin(0.5);
      const igniteHit = this.add.zone(0, 0, 134, 62).setOrigin(0.5).setInteractive({ useHandCursor: true });
      igniteHit.on("pointerdown", () => this.handleIgnitePressed());
      this.igniteBtn.add([this.igniteBg, this.igniteLabel, igniteHit]);
      this.consoleContainer.add(this.igniteBtn);
      this.drawIgniteButton(false);
      this.refreshDialHighlights();
    }
    createDialWidget(side, index, mol2) {
      const c = this.add.container(0, 0);
      const formulaText = this.add.text(0, -34, formatFormula(mol2), {
        fontFamily: "SpaceMono, monospace",
        fontSize: "22px",
        color: "#f8ebd2",
        stroke: "#1c120a",
        strokeThickness: 3
      }).setOrigin(0.5);
      const wheel = this.add.image(0, 14, "brass_dial").setOrigin(0.5).setScale(0.245);
      const highlightRing = this.add.graphics();
      const centerDisc = this.add.circle(0, 14, 19, 1839884, 0.94).setStrokeStyle(2, 15055202);
      const coeff = side === "reactant" ? this.reactantCoeffs[index] ?? 1 : this.productCoeffs[index] ?? 1;
      const coeffText = this.add.text(0, 14, String(coeff), {
        fontFamily: "SpaceMono, monospace",
        fontSize: "24px",
        color: "#fde047"
      }).setOrigin(0.5);
      const wheelZone = this.add.zone(0, 14, 58, 58).setOrigin(0.5).setInteractive({ useHandCursor: true });
      const widget = {
        side,
        index,
        container: c,
        wheel,
        coeffText,
        formulaText,
        minusBtn: this.createStepButton(-50, 14, "\u2212", () => this.adjustCoeff(side, index, -1)),
        plusBtn: this.createStepButton(50, 14, "+", () => this.adjustCoeff(side, index, 1)),
        highlightRing,
        dragStartY: null,
        dragAccum: 0
      };
      wheelZone.on("pointerdown", (pointer) => {
        widget.dragStartY = pointer.y;
        widget.dragAccum = 0;
        this.selectedDialIdx = this.dialWidgets.indexOf(widget);
        this.refreshDialHighlights();
      });
      wheelZone.on("pointermove", (pointer) => {
        if (!pointer.isDown || widget.dragStartY === null) return;
        const dy = widget.dragStartY - pointer.y;
        const stepPx = 22;
        if (Math.abs(dy) >= stepPx) {
          const steps = Math.trunc(dy / stepPx);
          widget.dragStartY -= steps * stepPx;
          widget.dragAccum += Math.abs(steps);
          this.adjustCoeff(side, index, steps > 0 ? 1 : -1);
        }
      });
      wheelZone.on("pointerup", () => {
        if (widget.dragStartY !== null && widget.dragAccum === 0) {
          const arr = side === "reactant" ? this.reactantCoeffs : this.productCoeffs;
          const cur = arr[index] ?? 1;
          this.adjustCoeff(side, index, cur >= 9 ? -8 : 1);
        }
        widget.dragStartY = null;
        widget.dragAccum = 0;
      });
      wheelZone.on(
        "wheel",
        (_pointer, _dx, deltaY) => {
          if (deltaY < 0) this.adjustCoeff(side, index, 1);
          else if (deltaY > 0) this.adjustCoeff(side, index, -1);
        }
      );
      c.add([
        formulaText,
        wheel,
        highlightRing,
        centerDisc,
        coeffText,
        wheelZone,
        widget.minusBtn,
        widget.plusBtn
      ]);
      return widget;
    }
    createStepButton(x, y, symbol, onClick) {
      const btn = this.add.container(x, y);
      const bg = this.add.graphics();
      const draw = (pressed) => {
        bg.clear();
        bg.fillStyle(pressed ? 16103746 : 3877403, 1);
        bg.fillRoundedRect(-20, -22, 40, 44, 10);
        bg.lineStyle(2, 13935180, 1);
        bg.strokeRoundedRect(-20, -22, 40, 44, 10);
      };
      draw(false);
      const lbl = this.add.text(0, -1, symbol, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "24px",
        color: "#fce8be"
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, 44, 48).setOrigin(0.5).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        draw(true);
        onClick();
      });
      hit.on("pointerup", () => draw(false));
      hit.on("pointerout", () => draw(false));
      btn.add([bg, lbl, hit]);
      return btn;
    }
    drawIgniteButton(ready) {
      if (!this.igniteBg || !this.igniteLabel) return;
      this.igniteBg.clear();
      const w = 128;
      const h = 58;
      this.igniteBg.fillStyle(ready ? 16103746 : 4930348, 1);
      this.igniteBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      this.igniteBg.lineStyle(3, ready ? 16774084 : 10910780, 1);
      this.igniteBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      if (ready) {
        this.igniteBg.fillStyle(16777215, 0.22);
        this.igniteBg.fillRoundedRect(-w / 2 + 5, -h / 2 + 4, w - 10, h * 0.38, 7);
      }
      this.igniteLabel.setColor(ready ? "#1f1308" : "#e5d5bc");
      this.igniteLabel.setText(ready ? "IGNITE!" : "TEST");
    }
    handleIgnitePressed() {
      if (this.isIgniting || this.isCompleteModalOpen || !this.evalResult) return;
      audio.unlockAndStartBgm(this);
      if (this.evalResult.isBalanced) {
        this.triggerIgnition();
      } else {
        audio.play(this, "steam_hiss", 0.6);
        this.spawnSteamPuff(this.evalResult.tiltTarget <= 0 ? "left" : "right");
        this.setStatusMessage(this.evalResult.hint, "#fde68a");
        this.beamAngVel += (this.evalResult.tiltTarget <= 0 ? -1 : 1) * 0.55;
      }
    }
    triggerIgnition() {
      if (this.isIgniting || !this.evalResult) return;
      this.isIgniting = true;
      const rxn = this.getCurrentReaction();
      audio.play(this, "ignite_chime", 0.78);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        try {
          navigator.vibrate([20, 40, 30]);
        } catch {
        }
      }
      this.streak += 1;
      const basePoints = 100 * rxn.tier;
      const reducedBonus = this.evalResult.isReduced ? 50 : 0;
      const streakBonus = Math.min(200, (this.streak - 1) * 25);
      const mult = this.catalystTimer > 0 ? 2 : 1;
      const earned = (basePoints + reducedBonus + streakBonus) * mult;
      this.score += earned;
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);
      this.saveData.reactionsCompleted += 1;
      let newlyUnlockedPin = null;
      for (const pin of BRASS_PINS) {
        if (this.streak >= pin.streakRequired && !this.saveData.unlockedPins.includes(pin.id)) {
          this.saveData.unlockedPins.push(pin.id);
          newlyUnlockedPin = pin.name;
        }
      }
      saveGameData(this.buildSaveSnapshot());
      this.updateTopHudValues();
      this.refreshApronPins();
      const bonusNote = newlyUnlockedPin ? `\u2605 UNLOCKED ${newlyUnlockedPin.toUpperCase()}!  +${earned} pts` : `+${earned} pts${mult > 1 ? " (2\xD7 CATALYST!)" : ""}  \u2014  ${rxn.flavor}`;
      this.setStatusMessage(bonusNote, "#fef08a");
      if (newlyUnlockedPin) {
        this.time.delayedCall(350, () => audio.play(this, "pin_unlock", 0.8));
      }
      this.spawnIgnitionGoldenSurge();
      if (this.operator) {
        const origY = this.operator.y;
        this.tweens.add({
          targets: this.operator,
          y: origY - 14,
          duration: 180,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      }
      this.genCharge = 1;
      this.syncWindowState();
      const advanceDelay = this.catalystTimer > 0 ? 1250 : 1650;
      this.time.delayedCall(advanceDelay, () => {
        if (!this.scene.isActive()) return;
        if (this.reactionIndex + 1 >= REACTIONS.length && this.cycleCount === 0) {
          this.showShiftCompleteModal();
        } else {
          if (this.reactionIndex + 1 >= REACTIONS.length) {
            this.cycleCount += 1;
          }
          this.loadReaction((this.reactionIndex + 1) % REACTIONS.length);
        }
      });
    }
    spawnSteamPuff(side) {
      if (!this.fxLayer) return;
      const pan = side === "left" ? this.leftPanContainer : this.rightPanContainer;
      if (!pan) return;
      const valveOffsets = [-155 * this.panScale, 155 * this.panScale];
      for (const vx of valveOffsets) {
        for (let i = 0; i < 6; i++) {
          const puff = this.add.image(pan.x + vx, pan.y + 8 * this.panScale, "fx_steam").setScale(0.28 + Math.random() * 0.22).setAlpha(0.75);
          this.fxLayer.add(puff);
          const dir = vx < 0 ? -1 : 1;
          this.tweens.add({
            targets: puff,
            x: puff.x + dir * (28 + Math.random() * 44),
            y: puff.y - (26 + Math.random() * 42),
            scaleX: 1.15,
            scaleY: 1.15,
            alpha: 0,
            duration: 550 + Math.random() * 250,
            ease: "Cubic.easeOut",
            onComplete: () => puff.destroy()
          });
        }
      }
    }
    spawnIgnitionGoldenSurge() {
      if (!this.fxLayer || !this.leftPanContainer || !this.rightPanContainer) return;
      const genX = this.generator ? this.generator.x : this.viewW * 0.88;
      const genY = this.generator ? this.generator.y - 220 * this.generator.scaleY : this.viewH * 0.5;
      const origins = [
        { x: this.leftPanContainer.x, y: this.leftPanContainer.y - 24 },
        { x: this.rightPanContainer.x, y: this.rightPanContainer.y - 24 }
      ];
      for (const orig of origins) {
        for (let i = 0; i < 12; i++) {
          const spark = this.add.image(
            orig.x + import_phaser3.default.Math.Between(-50, 50),
            orig.y + import_phaser3.default.Math.Between(-40, 20),
            "fx_glow"
          ).setScale(0.18 + Math.random() * 0.22).setBlendMode(import_phaser3.default.BlendModes.ADD).setAlpha(0.95);
          this.fxLayer.add(spark);
          this.tweens.add({
            targets: spark,
            x: genX + import_phaser3.default.Math.Between(-22, 22),
            y: genY + import_phaser3.default.Math.Between(-24, 24),
            scaleX: 0.08,
            scaleY: 0.08,
            alpha: 0,
            duration: 620 + Math.random() * 380,
            delay: i * 35,
            ease: "Cubic.easeInOut",
            onComplete: () => spark.destroy()
          });
        }
      }
    }
    spawnCatalystDrop() {
      if (this.activeCatalyst || !this.fxLayer || this.isCompleteModalOpen) return;
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? this.viewW * 0.2 : this.viewW * 0.8;
      const endX = fromLeft ? this.viewW * 0.78 : this.viewW * 0.22;
      const baseY = Math.max(122, this.viewH * 0.22);
      const cont = this.add.container(startX, baseY);
      const aura = this.add.image(0, 0, "fx_glow").setTint(3462041).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.75).setAlpha(0.65);
      const vial = this.add.image(0, 0, "catalyst_vial").setScale(this.compactMode ? 0.28 : 0.34);
      const ringGfx = this.add.graphics();
      const label = this.add.text(0, this.compactMode ? 38 : 46, "CATALYST 2\xD7", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#a7f3d0",
        backgroundColor: "rgba(6, 46, 36, 0.85)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, 74, 86).setOrigin(0.5).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => this.collectCatalyst());
      cont.add([aura, ringGfx, vial, label, hit]);
      this.fxLayer.add(cont);
      this.activeCatalyst = {
        container: cont,
        ringGfx,
        life: 0,
        maxLife: 8,
        startX,
        endX,
        baseY,
        bobPhase: Math.random() * Math.PI * 2
      };
    }
    collectCatalyst() {
      if (!this.activeCatalyst) return;
      audio.unlockAndStartBgm(this);
      audio.play(this, "catalyst_pickup", 0.75);
      const cx = this.activeCatalyst.container.x;
      const cy = this.activeCatalyst.container.y;
      if (this.fxLayer) {
        for (let i = 0; i < 10; i++) {
          const sp = this.add.image(cx, cy, "fx_glow").setTint(3462041).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.28);
          this.fxLayer.add(sp);
          const ang = i / 10 * Math.PI * 2;
          this.tweens.add({
            targets: sp,
            x: cx + Math.cos(ang) * 65,
            y: cy + Math.sin(ang) * 65,
            alpha: 0,
            scaleX: 0.05,
            scaleY: 0.05,
            duration: 420,
            ease: "Quad.easeOut",
            onComplete: () => sp.destroy()
          });
        }
      }
      this.activeCatalyst.container.destroy();
      this.activeCatalyst = null;
      this.catalystTimer = 12;
      this.catalystSpawnCooldown = 16;
      this.setStatusMessage("CATALYST ACTIVATED! 2\xD7 Score & Turbo Scale Response!", "#6ee7b7");
      this.syncWindowState();
    }
    showShiftCompleteModal() {
      this.isCompleteModalOpen = true;
      this.syncWindowState();
      const cx = this.viewW * 0.5;
      const cy = this.viewH * 0.5;
      this.modalContainer = this.add.container(cx, cy).setDepth(50);
      const scrim = this.add.rectangle(0, 0, this.viewW * 2, this.viewH * 2, 920071, 0.72).setInteractive();
      const cardW = Math.min(540, this.viewW - 40);
      const cardH = Math.min(340, this.viewH - 40);
      const card = this.add.graphics();
      card.fillStyle(2037522, 0.98);
      card.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
      card.lineStyle(4, 15055202, 1);
      card.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
      const heading = this.add.text(0, -cardH * 0.34, "REACTOR SHIFT COMPLETE!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: this.compactMode ? "24px" : "32px",
        color: "#fde047"
      }).setOrigin(0.5);
      const sub = this.add.text(
        0,
        -cardH * 0.14,
        "Not one atom was lost across all 16 chemical reactions!",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: this.compactMode ? "14px" : "17px",
          color: "#e5d5bc"
        }
      ).setOrigin(0.5);
      const stats = this.add.text(
        0,
        cardH * 0.04,
        `FINAL SCORE: ${this.score}
BEST STREAK: ${this.saveData.bestStreak}   \u2022   BRASS PINS: ${this.saveData.unlockedPins.length}/${BRASS_PINS.length}`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: this.compactMode ? "14px" : "16px",
          color: "#f5d799",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const masterBtn = this.createModalButton(-115, cardH * 0.3, "MASTER LOOP", 14261038, () => {
        audio.play(this, "ui_click", 0.7);
        this.modalContainer?.destroy();
        this.modalContainer = void 0;
        this.isCompleteModalOpen = false;
        this.cycleCount += 1;
        this.loadReaction(0);
      });
      const replayBtn = this.createModalButton(115, cardH * 0.3, "NEW SHIFT", 3877403, () => {
        audio.play(this, "ui_click", 0.7);
        this.modalContainer?.destroy();
        this.modalContainer = void 0;
        this.isCompleteModalOpen = false;
        this.score = 0;
        this.streak = 0;
        this.cycleCount = 0;
        this.updateTopHudValues();
        this.loadReaction(0);
      });
      this.modalContainer.add([scrim, card, heading, sub, stats, masterBtn, replayBtn]);
    }
    createModalButton(x, y, label, fillColor, onClick) {
      const c = this.add.container(x, y);
      const w = 190;
      const h = 50;
      const bg = this.add.graphics();
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      bg.lineStyle(2.5, 16111513, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: fillColor === 14261038 ? "#1f1308" : "#fce8be"
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, w, h).setOrigin(0.5).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", onClick);
      c.add([bg, txt, hit]);
      return c;
    }
    refreshApronPins() {
      BRASS_PINS.forEach((pin, idx) => {
        const icon = this.hudPinIcons[idx];
        if (!icon) return;
        const unlocked = this.saveData.unlockedPins.includes(pin.id);
        icon.setAlpha(unlocked ? 1 : 0.42);
        if (unlocked) icon.setTint(pin.tint);
        else icon.setTint(8153685);
      });
      if (!this.apronPinsContainer) return;
      this.apronPinsContainer.removeAll(true);
      const unlockedIds = this.saveData.unlockedPins;
      const pinPositions = [
        [-14, -12],
        [14, -12],
        [-14, 14],
        [14, 14]
      ];
      BRASS_PINS.forEach((pin, idx) => {
        if (!unlockedIds.includes(pin.id)) return;
        const [px, py] = pinPositions[idx % pinPositions.length];
        const badge = this.add.image(px, py, "brass_pin").setScale(0.085).setTint(pin.tint);
        this.apronPinsContainer.add(badge);
      });
    }
    updateTopHudValues() {
      this.scoreText?.setText(`SCORE: ${this.score}`);
      this.streakText?.setText(`STREAK: ${this.streak}`);
    }
    setStatusMessage(msg, color = "#f0dec0") {
      if (!this.statusBannerText || !this.statusBannerBg) return;
      this.statusBannerText.setText(msg).setColor(color);
      this.redrawStatusBannerBg();
    }
    redrawStatusBannerBg() {
      if (!this.statusBannerBg || !this.statusBannerText) return;
      const b = this.statusBannerText.getBounds();
      const padX = 16;
      const padY = 6;
      const w = Math.min(this.viewW - 32, Math.max(240, b.width + padX * 2));
      const h = Math.max(28, b.height + padY * 2);
      this.statusBannerBg.clear();
      this.statusBannerBg.fillStyle(1577228, 0.86);
      this.statusBannerBg.fillRoundedRect(
        this.statusBannerText.x - w / 2,
        this.statusBannerText.y - h / 2,
        w,
        h,
        9
      );
      this.statusBannerBg.lineStyle(1.5, 12093756, 0.85);
      this.statusBannerBg.strokeRoundedRect(
        this.statusBannerText.x - w / 2,
        this.statusBannerText.y - h / 2,
        w,
        h,
        9
      );
    }
    layoutScene(width, height) {
      this.viewW = width;
      this.viewH = height;
      this.compactMode = height < 460 || width < 860;
      this.uiScale = Math.min(width / 1280, height / 720, 1.15);
      const cx = width * 0.5;
      const cy = height * 0.5;
      if (this.bgImage) {
        const s = Math.max(width / this.bgImage.width, height / this.bgImage.height);
        this.bgImage.setPosition(cx, cy).setScale(s);
      }
      const hudY = this.compactMode ? 22 : 28;
      const leftSafe = this.compactMode ? 64 : 24;
      const rightSafe = width - 18;
      this.reactionBadgeText?.setPosition(leftSafe, hudY).setFontSize(this.compactMode ? "13px" : "16px");
      this.muteBtnText?.setPosition(rightSafe, hudY).setFontSize(this.compactMode ? "12px" : "14px");
      const muteLeft = rightSafe - (this.muteBtnText ? this.muteBtnText.width : 64) - 10;
      const pinStep = this.compactMode ? 24 : 30;
      const pinScale = this.compactMode ? 0.1 : 0.13;
      const trayRight = muteLeft - 2;
      const trayW = BRASS_PINS.length * pinStep + 14;
      const trayH = this.compactMode ? 28 : 34;
      const trayLeft = trayRight - trayW;
      if (this.hudPinTrayBg) {
        this.hudPinTrayBg.clear();
        this.hudPinTrayBg.fillStyle(1577229, 0.88);
        this.hudPinTrayBg.fillRoundedRect(trayLeft, hudY - trayH / 2, trayW, trayH, 8);
        this.hudPinTrayBg.lineStyle(1.5, 12093756, 0.85);
        this.hudPinTrayBg.strokeRoundedRect(trayLeft, hudY - trayH / 2, trayW, trayH, 8);
      }
      let cursorX = trayRight - 7 - pinStep * 0.5;
      for (let i = this.hudPinIcons.length - 1; i >= 0; i--) {
        this.hudPinIcons[i].setPosition(cursorX, hudY).setScale(pinScale);
        cursorX -= pinStep;
      }
      this.streakText?.setPosition(trayLeft - 8, hudY).setFontSize(this.compactMode ? "13px" : "15px");
      const streakW = this.streakText ? this.streakText.width : 95;
      this.scoreText?.setPosition(trayLeft - 16 - streakW, hudY).setFontSize(this.compactMode ? "13px" : "15px");
      const ledgerY = this.compactMode ? 58 : 76;
      this.ledgerContainer?.setPosition(cx, ledgerY);
      this.catalystBanner?.setPosition(cx, ledgerY + (this.compactMode ? 32 : 40));
      const consoleH = this.compactMode ? 96 : 124;
      const consoleY = height - consoleH * 0.5 - (this.compactMode ? 6 : 12);
      const benchTopY = consoleY - consoleH * 0.5 - (this.compactMode ? 24 : 32);
      if (this.statusBannerText) {
        this.statusBannerText.setPosition(cx, benchTopY + (this.compactMode ? 4 : 6)).setFontSize(this.compactMode ? "12px" : "15px");
        this.redrawStatusBannerBg();
      }
      const stageBottomY = benchTopY - (this.compactMode ? 8 : 14);
      const pedScale = Math.max(0.32, Math.min(0.72, (stageBottomY - ledgerY) / 480));
      if (this.pedestal) {
        this.pedestal.setPosition(cx, stageBottomY).setScale(pedScale);
      }
      const showSideProps = width >= 660;
      if (this.operator && this.apronPinsContainer) {
        this.operator.setVisible(showSideProps);
        this.apronPinsContainer.setVisible(showSideProps);
        const opScale = Math.max(0.34, pedScale * 0.96);
        const opX = Math.max(66, width * 0.1);
        this.operator.setPosition(opX, stageBottomY).setScale(opScale);
        this.apronPinsContainer.setPosition(opX, stageBottomY - 220 * opScale).setScale(opScale * 1.15);
      }
      if (this.generator && this.genGlow) {
        this.generator.setVisible(showSideProps);
        this.genGlow.setVisible(showSideProps);
        const genScale = Math.max(0.34, pedScale * 0.88);
        const genX = Math.min(width - 66, width * 0.9);
        this.generator.setPosition(genX, stageBottomY).setScale(genScale);
        this.genGlow.setPosition(genX, stageBottomY - 300 * genScale).setScale(genScale * 1.6);
      }
      this.fulcrumX = cx;
      this.fulcrumY = stageBottomY - 255 * pedScale;
      this.armHalfLen = Math.min(width * 0.21, 235 * Math.max(0.65, this.uiScale));
      this.panScale = Math.max(0.34, Math.min(0.72, pedScale * 0.98));
      this.leftPanContainer?.setScale(this.panScale);
      this.rightPanContainer?.setScale(this.panScale);
      this.consoleContainer?.setPosition(cx, consoleY);
      this.layoutConsole();
      this.modalContainer?.setPosition(cx, cy);
      if (this.evalResult) {
        this.rebuildAtomLedger(this.evalResult);
      }
      this.syncWindowState();
    }
    layoutConsole() {
      if (!this.consoleBg || !this.consoleContainer) return;
      const consoleW = Math.min(this.viewW - 24, 1140);
      const consoleH = this.compactMode ? 94 : 120;
      this.consoleBg.clear();
      this.consoleBg.fillStyle(1774607, 0.94);
      this.consoleBg.fillRoundedRect(-consoleW / 2, -consoleH / 2, consoleW, consoleH, 14);
      this.consoleBg.lineStyle(3, 13145410, 1);
      this.consoleBg.strokeRoundedRect(-consoleW / 2, -consoleH / 2, consoleW, consoleH, 14);
      this.consoleBg.lineStyle(1, 6045466, 0.8);
      this.consoleBg.strokeRoundedRect(
        -consoleW / 2 + 6,
        -consoleH / 2 + 6,
        consoleW - 12,
        consoleH - 12,
        10
      );
      const rxn = this.getCurrentReaction();
      const slots = [];
      let staticIdx = 0;
      const dialW = 148;
      const opW = 30;
      const arrowW = 46;
      const igniteW = 136;
      rxn.reactants.forEach((_, idx) => {
        const w = this.dialWidgets.find((d) => d.side === "reactant" && d.index === idx);
        if (w) slots.push({ obj: w.container, w: dialW });
        if (idx < rxn.reactants.length - 1 && this.consoleStaticItems[staticIdx]) {
          slots.push({ obj: this.consoleStaticItems[staticIdx++], w: opW });
        }
      });
      if (this.consoleStaticItems[staticIdx]) {
        slots.push({ obj: this.consoleStaticItems[staticIdx++], w: arrowW });
      }
      rxn.products.forEach((_, idx) => {
        const w = this.dialWidgets.find((d) => d.side === "product" && d.index === idx);
        if (w) slots.push({ obj: w.container, w: dialW });
        if (idx < rxn.products.length - 1 && this.consoleStaticItems[staticIdx]) {
          slots.push({ obj: this.consoleStaticItems[staticIdx++], w: opW });
        }
      });
      if (this.igniteBtn) {
        slots.push({ obj: this.igniteBtn, w: igniteW });
      }
      const totalNaturalW = slots.reduce((sum, s) => sum + s.w, 0) + (slots.length - 1) * 10;
      const maxInnerW = consoleW - 28;
      const rowScale = Math.min(1, maxInnerW / totalNaturalW, this.compactMode ? 0.78 : 1);
      let cursorX = -(totalNaturalW * rowScale) * 0.5;
      for (const s of slots) {
        const itemCenter = cursorX + s.w * rowScale * 0.5;
        const go = s.obj;
        go.setPosition(itemCenter, 0);
        go.setScale(rowScale);
        cursorX += (s.w + 10) * rowScale;
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsedTime += dt;
      const targetAngle = (this.evalResult?.tiltTarget ?? 0) * 0.22;
      const turbo = this.catalystTimer > 0 ? 1.85 : 1;
      const stiffness = 24 * turbo;
      const damping = 5.4 * Math.sqrt(turbo);
      const acc = (targetAngle - this.beamAngle) * stiffness - this.beamAngVel * damping;
      this.beamAngVel += acc * dt;
      this.beamAngle += this.beamAngVel * dt;
      const dx = Math.cos(this.beamAngle) * this.armHalfLen;
      const dy = Math.sin(this.beamAngle) * this.armHalfLen;
      if (this.beamGfx) {
        this.beamGfx.clear();
        this.beamGfx.lineStyle(14, 2824974, 1);
        this.beamGfx.lineBetween(
          this.fulcrumX - dx,
          this.fulcrumY - dy,
          this.fulcrumX + dx,
          this.fulcrumY + dy
        );
        this.beamGfx.lineStyle(8, 14459972, 1);
        this.beamGfx.lineBetween(
          this.fulcrumX - dx,
          this.fulcrumY - dy,
          this.fulcrumX + dx,
          this.fulcrumY + dy
        );
        this.beamGfx.fillStyle(16111513, 1);
        this.beamGfx.fillCircle(this.fulcrumX, this.fulcrumY, 9);
        this.beamGfx.lineStyle(2.5, 2824974, 1);
        this.beamGfx.strokeCircle(this.fulcrumX, this.fulcrumY, 9);
      }
      if (this.needleGfx && this.pedestal) {
        this.needleGfx.clear();
        const gaugeX = this.pedestal.x;
        const gaugeY = this.pedestal.y - 367 * this.pedestal.scaleY;
        const needleLen = 30 * this.pedestal.scaleY;
        const needleAngle = -Math.PI / 2 + this.beamAngle * 2.2;
        const nx = gaugeX + Math.cos(needleAngle) * needleLen;
        const ny = gaugeY + Math.sin(needleAngle) * needleLen;
        const balanced = Boolean(this.evalResult?.isBalanced);
        this.needleGfx.lineStyle(3, balanced ? 4906624 : 15087942, 1);
        this.needleGfx.lineBetween(gaugeX, gaugeY, nx, ny);
        this.needleGfx.fillStyle(16111513, 1);
        this.needleGfx.fillCircle(gaugeX, gaugeY, 4 * this.pedestal.scaleY);
      }
      const panOffsetY = -26 * this.panScale;
      this.leftPanContainer?.setPosition(this.fulcrumX - dx, this.fulcrumY - dy + panOffsetY);
      this.rightPanContainer?.setPosition(this.fulcrumX + dx, this.fulcrumY + dy + panOffsetY);
      for (const a of this.leftAtoms) {
        a.sprite.y = a.baseY + Math.sin(this.elapsedTime * 2.4 + a.phase) * a.amp;
      }
      for (const a of this.rightAtoms) {
        a.sprite.y = a.baseY + Math.sin(this.elapsedTime * 2.4 + a.phase) * a.amp;
      }
      const isBalanced = Boolean(this.evalResult?.isBalanced);
      const targetGlow = this.isIgniting ? 0.95 : isBalanced ? 0.58 : 0;
      this.glowIntensity = import_phaser3.default.Math.Linear(this.glowIntensity, targetGlow, Math.min(1, dt * 5));
      const pulse = 0.06 * Math.sin(this.elapsedTime * 6);
      const finalGlow = Math.max(0, this.glowIntensity + (this.glowIntensity > 0.05 ? pulse : 0));
      this.leftGlow?.setAlpha(finalGlow);
      this.rightGlow?.setAlpha(finalGlow);
      if (isBalanced && !this.isIgniting && !this.isCompleteModalOpen) {
        const holdTarget = this.catalystTimer > 0 ? 0.55 : 0.95;
        this.balancedHoldTimer += dt;
        if (this.balancedHoldTimer >= holdTarget) {
          this.triggerIgnition();
        }
      }
      this.genCharge = Math.max(0, this.genCharge - dt * 0.55);
      if (this.genGlow) {
        const baseGenAlpha = isBalanced ? 0.55 : 0.22;
        this.genGlow.setAlpha(
          Math.min(1, baseGenAlpha + this.genCharge * 0.78 + 0.08 * Math.sin(this.elapsedTime * 4))
        );
      }
      if (this.genArcGfx && this.generator) {
        this.genArcGfx.clear();
        if (this.genCharge > 0.08 && this.generator.visible) {
          const bx = this.generator.x;
          const by = this.generator.y - 300 * this.generator.scaleY;
          this.genArcGfx.lineStyle(2.5, 16707722, this.genCharge);
          for (let a = 0; a < 3; a++) {
            const ang = this.elapsedTime * 7 + a * 2.1;
            const r = 28 * this.generator.scaleY;
            this.genArcGfx.lineBetween(
              bx,
              by,
              bx + Math.cos(ang) * r,
              by + Math.sin(ang) * r
            );
          }
        }
      }
      if (this.catalystTimer > 0) {
        this.catalystTimer = Math.max(0, this.catalystTimer - dt);
        if (this.catalystBanner) {
          this.catalystBanner.setVisible(this.catalystTimer > 0);
          if (this.catalystBarFill) {
            this.catalystBarFill.width = 232 * (this.catalystTimer / 12);
          }
          this.catalystLabel?.setText(`CATALYST BOOST 2\xD7  ${this.catalystTimer.toFixed(1)}s`);
        }
        if (this.catalystTimer === 0) {
          this.syncWindowState();
        }
      }
      if (!this.activeCatalyst && !this.isCompleteModalOpen && this.catalystTimer <= 0) {
        this.catalystSpawnCooldown -= dt;
        if (this.catalystSpawnCooldown <= 0) {
          this.spawnCatalystDrop();
          this.catalystSpawnCooldown = 14 + Math.random() * 5;
        }
      }
      if (this.activeCatalyst) {
        const cat = this.activeCatalyst;
        cat.life += dt;
        const t = cat.life / cat.maxLife;
        if (t >= 1) {
          cat.container.destroy();
          this.activeCatalyst = null;
        } else {
          cat.container.x = import_phaser3.default.Math.Linear(cat.startX, cat.endX, t);
          cat.container.y = cat.baseY + Math.sin(this.elapsedTime * 3.2 + cat.bobPhase) * 14;
          cat.ringGfx.clear();
          cat.ringGfx.lineStyle(3, 3462041, 0.9);
          cat.ringGfx.beginPath();
          cat.ringGfx.arc(
            0,
            0,
            32,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * (1 - t),
            false
          );
          cat.ringGfx.strokePath();
        }
      }
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.saveData.highScore, this.score),
        bestStreak: Math.max(this.saveData.bestStreak, this.streak),
        reactionsCompleted: this.saveData.reactionsCompleted,
        unlockedPins: [...this.saveData.unlockedPins],
        muted: audio.isMuted()
      };
    }
    syncWindowState() {
      const rxn = this.getCurrentReaction();
      updateWindowGameState({
        screen: this.isCompleteModalOpen ? "gameover" : "playing",
        score: this.score,
        lives: 3,
        streak: this.streak,
        bestStreak: Math.max(this.saveData.bestStreak, this.streak),
        reactionIndex: this.reactionIndex,
        reactionName: rxn.name,
        isBalanced: Boolean(this.evalResult?.isBalanced),
        catalystActive: this.catalystTimer > 0,
        catalystRemaining: Number(this.catalystTimer.toFixed(2)),
        unlockedPins: [...this.saveData.unlockedPins],
        reactantCoeffs: [...this.reactantCoeffs],
        productCoeffs: [...this.productCoeffs],
        player: {
          x: Math.round(this.operator?.x ?? 0),
          y: Math.round(this.operator?.y ?? 0),
          pins: this.saveData.unlockedPins.length
        }
      });
    }
  };

  // src/main.ts
  var sharedState = {
    screen: "title",
    score: 0,
    lives: 3,
    streak: 0,
    bestStreak: 0,
    reactionIndex: 0,
    reactionName: "",
    isBalanced: false,
    catalystActive: false,
    catalystRemaining: 0,
    unlockedPins: [],
    reactantCoeffs: [],
    productCoeffs: [],
    player: { x: 0, y: 0, pins: 0 }
  };
  var phaserGame = null;
  function updateWindowGameState(partial) {
    Object.assign(sharedState, partial);
  }
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#16120f",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, TitleScene, GameScene]
  };
  phaserGame = new import_phaser4.default.Game(config);
  phaserGame.events.once("ready", () => {
    const canvas = phaserGame?.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: sharedState,
    sim(seconds) {
      if (!phaserGame) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dtMs = seconds * 1e3 / steps;
      const activeScenes = phaserGame.scene.getScenes(true);
      for (let i = 0; i < steps; i++) {
        for (const sc of activeScenes) {
          if (typeof sc.update === "function") {
            sc.update(phaserGame.getTime() + i * dtMs, dtMs);
          }
        }
      }
    },
    pause() {
      if (!phaserGame) return;
      for (const sc of phaserGame.scene.getScenes(true)) {
        sc.scene.pause();
      }
    },
    resume() {
      if (!phaserGame) return;
      for (const sc of phaserGame.scene.getScenes(false)) {
        if (sc.scene.isPaused()) {
          sc.scene.resume();
        }
      }
    },
    setCoefficients(reactants, products) {
      const gs = phaserGame?.scene.getScene("GameScene");
      if (gs && gs.scene.isActive()) {
        gs.applyCoefficientsExternal(reactants, products);
      }
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUdWcnZqdC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3Qgc2hhcmVkU3RhdGU6IEdhbWVIYW5kbGVTdGF0ZSA9IHtcbiAgc2NyZWVuOiAndGl0bGUnLFxuICBzY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIHN0cmVhazogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgcmVhY3Rpb25JbmRleDogMCxcbiAgcmVhY3Rpb25OYW1lOiAnJyxcbiAgaXNCYWxhbmNlZDogZmFsc2UsXG4gIGNhdGFseXN0QWN0aXZlOiBmYWxzZSxcbiAgY2F0YWx5c3RSZW1haW5pbmc6IDAsXG4gIHVubG9ja2VkUGluczogW10sXG4gIHJlYWN0YW50Q29lZmZzOiBbXSxcbiAgcHJvZHVjdENvZWZmczogW10sXG4gIHBsYXllcjogeyB4OiAwLCB5OiAwLCBwaW5zOiAwIH0sXG59O1xuXG5sZXQgcGhhc2VyR2FtZTogUGhhc2VyLkdhbWUgfCBudWxsID0gbnVsbDtcblxuZXhwb3J0IGZ1bmN0aW9uIHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZShwYXJ0aWFsOiBQYXJ0aWFsPEdhbWVIYW5kbGVTdGF0ZT4pOiB2b2lkIHtcbiAgT2JqZWN0LmFzc2lnbihzaGFyZWRTdGF0ZSwgcGFydGlhbCk7XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzE2MTIwZicsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIEdhbWVTY2VuZV0sXG59O1xuXG5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxucGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWU/LmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG5cbi8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiBzaGFyZWRTdGF0ZSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghcGhhc2VyR2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICBjb25zdCBkdE1zID0gKHNlY29uZHMgKiAxMDAwKSAvIHN0ZXBzO1xuICAgIGNvbnN0IGFjdGl2ZVNjZW5lcyA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmVzKHRydWUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgZm9yIChjb25zdCBzYyBvZiBhY3RpdmVTY2VuZXMpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzYy51cGRhdGUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzYy51cGRhdGUocGhhc2VyR2FtZS5nZXRUaW1lKCkgKyBpICogZHRNcywgZHRNcyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH0sXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIGlmICghcGhhc2VyR2FtZSkgcmV0dXJuO1xuICAgIGZvciAoY29uc3Qgc2Mgb2YgcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZXModHJ1ZSkpIHtcbiAgICAgIHNjLnNjZW5lLnBhdXNlKCk7XG4gICAgfVxuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgaWYgKCFwaGFzZXJHYW1lKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBzYyBvZiBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lcyhmYWxzZSkpIHtcbiAgICAgIGlmIChzYy5zY2VuZS5pc1BhdXNlZCgpKSB7XG4gICAgICAgIHNjLnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfSxcbiAgc2V0Q29lZmZpY2llbnRzKHJlYWN0YW50czogbnVtYmVyW10sIHByb2R1Y3RzOiBudW1iZXJbXSk6IHZvaWQge1xuICAgIGNvbnN0IGdzID0gcGhhc2VyR2FtZT8uc2NlbmUuZ2V0U2NlbmUoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAoZ3MgJiYgZ3Muc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgZ3MuYXBwbHlDb2VmZmljaWVudHNFeHRlcm5hbChyZWFjdGFudHMsIHByb2R1Y3RzKTtcbiAgICB9XG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEVMRU1FTlRTIH0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IEVsZW1lbnRTeW1ib2wgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0ICogMC41O1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5LCB3aWR0aCwgaGVpZ2h0LCAweDE2MTIwZik7XG4gICAgYmcuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzQwLCB3aWR0aCAqIDAuNik7XG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5ICsgMjAsIGJhclcsIDE0LCAweDJhMjExYikuc2V0U3Ryb2tlU3R5bGUoMiwgMHhjOTlhNGIpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3ggLSBiYXJXICogMC41ICsgMiwgY3kgKyAyMCwgNCwgMTAsIDB4ZjViOTQyKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSAxNiwgJ0NBTElCUkFUSU5HIFJFQUNUT1IuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1ZDc5OScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIChiYXJXIC0gNCkgKiB2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgICAgdGl0bGVUZXh0LmRlc3Ryb3koKTtcbiAgICAgIGJnLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmQgJiBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29wZXJhdG9yJywgJ2Fzc2V0cy9zcHJpdGVzL29wZXJhdG9yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2NhbGVfcGVkZXN0YWwnLCAnYXNzZXRzL3Nwcml0ZXMvc2NhbGVfcGVkZXN0YWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY2FsZV9wYW5fYmFjaycsICdhc3NldHMvc3ByaXRlcy9zY2FsZV9wYW5fYmFjay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NjYWxlX2RvbWVfZnJvbnQnLCAnYXNzZXRzL3Nwcml0ZXMvc2NhbGVfZG9tZV9mcm9udC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyYXNzX2RpYWwnLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfZGlhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhdGFseXN0X3ZpYWwnLCAnYXNzZXRzL3Nwcml0ZXMvY2F0YWx5c3RfdmlhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dlbmVyYXRvcicsICdhc3NldHMvc3ByaXRlcy9nZW5lcmF0b3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdicmFzc19waW4nLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfcGluLnBuZycpO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2xhYl9iZ20nLCAnYXNzZXRzL2F1ZGlvL2xhYl9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdkaWFsX2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9kaWFsX2NsaWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2NhbGVfc2V0dGxlJywgJ2Fzc2V0cy9hdWRpby9zY2FsZV9zZXR0bGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzdGVhbV9oaXNzJywgJ2Fzc2V0cy9hdWRpby9zdGVhbV9oaXNzLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnaWduaXRlX2NoaW1lJywgJ2Fzc2V0cy9hdWRpby9pZ25pdGVfY2hpbWUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdjYXRhbHlzdF9waWNrdXAnLCAnYXNzZXRzL2F1ZGlvL2NhdGFseXN0X3BpY2t1cC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3Bpbl91bmxvY2snLCAnYXNzZXRzL2F1ZGlvL3Bpbl91bmxvY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd1aV9jbGljaycsICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlUHJvY2VkdXJhbEVmZmVjdFRleHR1cmVzKCk7XG5cbiAgICBjb25zdCBmb250c1JlYWR5ID1cbiAgICAgIHR5cGVvZiBkb2N1bWVudCAhPT0gJ3VuZGVmaW5lZCcgJiYgZG9jdW1lbnQuZm9udHM/LnJlYWR5XG4gICAgICAgID8gZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4ge30pXG4gICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICBQcm9taXNlLmFsbChbZm9udHNSZWFkeSwgbG9hZFNhdmVEYXRhKCldKS50aGVuKChbLCBzYXZlXSkgPT4ge1xuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgc2F2ZSk7XG4gICAgICBhdWRpby5zZXRNdXRlZChzYXZlLm11dGVkLCB0aGlzKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJvY2VkdXJhbEVmZmVjdFRleHR1cmVzKCk6IHZvaWQge1xuICAgIC8vIDEuIFNvZnQgcmFkaWFsIGdvbGRlbiBnbG93IHRleHR1cmUgKDEyOHgxMjggUE9UKVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X2dsb3cnKSkge1xuICAgICAgY29uc3QgY3QgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZnhfZ2xvdycsIDEyOCwgMTI4KTtcbiAgICAgIGlmIChjdCkge1xuICAgICAgICBjb25zdCBjdHggPSBjdC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoNjQsIDY0LCA0LCA2NCwgNjQsIDYyKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNDQsIDE5NiwgMS4wKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM1LCAncmdiYSgyNTUsIDE5OCwgNzIsIDAuNzIpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNywgJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjI1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAxMjgsIDEyOCk7XG4gICAgICAgIGN0LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBTb2Z0IHN0ZWFtIHB1ZmYgdGV4dHVyZSAoNjR4NjQgUE9UKVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X3N0ZWFtJykpIHtcbiAgICAgIGNvbnN0IGN0ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2Z4X3N0ZWFtJywgNjQsIDY0KTtcbiAgICAgIGlmIChjdCkge1xuICAgICAgICBjb25zdCBjdHggPSBjdC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMzIsIDMyLCA0LCAzMiwgMzIsIDMwKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ4LCAyNTAsIDI1MiwgMC44NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjI2LCAyMzIsIDI0MCwgMC40NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjI2LCAyMzIsIDI0MCwgMC4wKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDY0LCA2NCk7XG4gICAgICAgIGN0LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBDcmlzcCAzRC1zaGFkZWQgQ1BLIGF0b20gc3BoZXJlIHRleHR1cmVzICg2NHg2NCBQT1QgZWFjaClcbiAgICBmb3IgKGNvbnN0IHN5bSBvZiBPYmplY3Qua2V5cyhFTEVNRU5UUykgYXMgRWxlbWVudFN5bWJvbFtdKSB7XG4gICAgICBjb25zdCBrZXkgPSBgYXRvbV8ke3N5bX1gO1xuICAgICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKGtleSkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaW5mbyA9IEVMRU1FTlRTW3N5bV07XG4gICAgICBjb25zdCBjdCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgNjQsIDY0KTtcbiAgICAgIGlmICghY3QpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY3R4ID0gY3QuZ2V0Q29udGV4dCgpO1xuICAgICAgY29uc3QgY3ggPSAzMjtcbiAgICAgIGNvbnN0IGN5ID0gMzI7XG4gICAgICBjb25zdCByID0gMjY7XG5cbiAgICAgIC8vIERyb3Agc2hhZG93XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3kgKyAyLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDEwLCA4LCAwLjM1KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gTWFpbiAzRCBzcGhlcmUgcmFkaWFsIGdyYWRpZW50XG4gICAgICBjb25zdCBiYXNlQ29sb3IgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlZ2VyVG9Db2xvcihpbmZvLmNvbG9yKTtcbiAgICAgIGNvbnN0IGhpQ29sb3IgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlZ2VyVG9Db2xvcihpbmZvLmhpZ2hsaWdodCk7XG4gICAgICBjb25zdCBkYXJrUiA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoYmFzZUNvbG9yLnJlZCAqIDAuNDUpKTtcbiAgICAgIGNvbnN0IGRhcmtHID0gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihiYXNlQ29sb3IuZ3JlZW4gKiAwLjQ1KSk7XG4gICAgICBjb25zdCBkYXJrQiA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoYmFzZUNvbG9yLmJsdWUgKiAwLjQ1KSk7XG5cbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3ggLSA4LCBjeSAtIDksIDMsIGN4LCBjeSwgcik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiKCR7aGlDb2xvci5yZWR9LCAke2hpQ29sb3IuZ3JlZW59LCAke2hpQ29sb3IuYmx1ZX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQ1LCBgcmdiKCR7YmFzZUNvbG9yLnJlZH0sICR7YmFzZUNvbG9yLmdyZWVufSwgJHtiYXNlQ29sb3IuYmx1ZX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiKCR7ZGFya1J9LCAke2RhcmtHfSwgJHtkYXJrQn0pYCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIENyaXNwIGRhcmsgaW5rIG91dGxpbmUgbWF0Y2hpbmcgaWxsdXN0cmF0aW9uIHN0eWxlXG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMWIxNjEzJztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gR2xvc3N5IHNwZWN1bGFyIGRvdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoY3ggLSA4LCBjeSAtIDEwLCA2LjUsIDQsIC0wLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjU1KSc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBFbGVtZW50IHN5bWJvbCBjZW50ZXJlZFxuICAgICAgY3R4LmZvbnQgPSAnNzAwIDIwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGluZm8udGV4dENvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGluZm8uc3ltYm9sLCBjeCwgY3kgKyAyKTtcblxuICAgICAgY3QucmVmcmVzaCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEJhbGFuY2VFdmFsdWF0aW9uLFxuICBCcmFzc1BpbkRlZixcbiAgRWxlbWVudENvdW50U3VtbWFyeSxcbiAgRWxlbWVudEluZm8sXG4gIEVsZW1lbnRTeW1ib2wsXG4gIE1vbGVjdWxlRGVmLFxuICBSZWFjdGlvbkRlZixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFTEVNRU5UUzogUmVjb3JkPEVsZW1lbnRTeW1ib2wsIEVsZW1lbnRJbmZvPiA9IHtcbiAgSDoge1xuICAgIHN5bWJvbDogJ0gnLFxuICAgIG5hbWU6ICdIeWRyb2dlbicsXG4gICAgYXRvbWljTWFzczogMS4wMDgsXG4gICAgY29sb3I6IDB4ZjFmNWY5LFxuICAgIGhleDogJyNmMWY1ZjknLFxuICAgIGhpZ2hsaWdodDogMHhmZmZmZmYsXG4gICAgdGV4dENvbG9yOiAnIzFlMjkzYicsXG4gICAgcmFkaXVzOiAxMSxcbiAgfSxcbiAgQzoge1xuICAgIHN5bWJvbDogJ0MnLFxuICAgIG5hbWU6ICdDYXJib24nLFxuICAgIGF0b21pY01hc3M6IDEyLjAxMSxcbiAgICBjb2xvcjogMHgzYjQyNTIsXG4gICAgaGV4OiAnIzNiNDI1MicsXG4gICAgaGlnaGxpZ2h0OiAweDZiNzI4MCxcbiAgICB0ZXh0Q29sb3I6ICcjZjhmYWZjJyxcbiAgICByYWRpdXM6IDE1LFxuICB9LFxuICBOOiB7XG4gICAgc3ltYm9sOiAnTicsXG4gICAgbmFtZTogJ05pdHJvZ2VuJyxcbiAgICBhdG9taWNNYXNzOiAxNC4wMDcsXG4gICAgY29sb3I6IDB4M2I4MmY2LFxuICAgIGhleDogJyMzYjgyZjYnLFxuICAgIGhpZ2hsaWdodDogMHg5M2M1ZmQsXG4gICAgdGV4dENvbG9yOiAnI2ZmZmZmZicsXG4gICAgcmFkaXVzOiAxNCxcbiAgfSxcbiAgTzoge1xuICAgIHN5bWJvbDogJ08nLFxuICAgIG5hbWU6ICdPeHlnZW4nLFxuICAgIGF0b21pY01hc3M6IDE1Ljk5OSxcbiAgICBjb2xvcjogMHhlNjM5NDYsXG4gICAgaGV4OiAnI2U2Mzk0NicsXG4gICAgaGlnaGxpZ2h0OiAweGZmOGZhMyxcbiAgICB0ZXh0Q29sb3I6ICcjZmZmZmZmJyxcbiAgICByYWRpdXM6IDE0LFxuICB9LFxuICBOYToge1xuICAgIHN5bWJvbDogJ05hJyxcbiAgICBuYW1lOiAnU29kaXVtJyxcbiAgICBhdG9taWNNYXNzOiAyMi45OSxcbiAgICBjb2xvcjogMHg4YjVjZjYsXG4gICAgaGV4OiAnIzhiNWNmNicsXG4gICAgaGlnaGxpZ2h0OiAweGM0YjVmZCxcbiAgICB0ZXh0Q29sb3I6ICcjZmZmZmZmJyxcbiAgICByYWRpdXM6IDE2LFxuICB9LFxuICBNZzoge1xuICAgIHN5bWJvbDogJ01nJyxcbiAgICBuYW1lOiAnTWFnbmVzaXVtJyxcbiAgICBhdG9taWNNYXNzOiAyNC4zMDUsXG4gICAgY29sb3I6IDB4YTc4YmZhLFxuICAgIGhleDogJyNhNzhiZmEnLFxuICAgIGhpZ2hsaWdodDogMHhkZGQ2ZmUsXG4gICAgdGV4dENvbG9yOiAnIzFlMWI0YicsXG4gICAgcmFkaXVzOiAxNixcbiAgfSxcbiAgQWw6IHtcbiAgICBzeW1ib2w6ICdBbCcsXG4gICAgbmFtZTogJ0FsdW1pbnVtJyxcbiAgICBhdG9taWNNYXNzOiAyNi45ODIsXG4gICAgY29sb3I6IDB4OTRhM2I4LFxuICAgIGhleDogJyM5NGEzYjgnLFxuICAgIGhpZ2hsaWdodDogMHhlMmU4ZjAsXG4gICAgdGV4dENvbG9yOiAnIzBmMTcyYScsXG4gICAgcmFkaXVzOiAxNixcbiAgfSxcbiAgQ2w6IHtcbiAgICBzeW1ib2w6ICdDbCcsXG4gICAgbmFtZTogJ0NobG9yaW5lJyxcbiAgICBhdG9taWNNYXNzOiAzNS40NSxcbiAgICBjb2xvcjogMHgyMmM1NWUsXG4gICAgaGV4OiAnIzIyYzU1ZScsXG4gICAgaGlnaGxpZ2h0OiAweDg2ZWZhYyxcbiAgICB0ZXh0Q29sb3I6ICcjMDUyZTE2JyxcbiAgICByYWRpdXM6IDE2LFxuICB9LFxuICBDYToge1xuICAgIHN5bWJvbDogJ0NhJyxcbiAgICBuYW1lOiAnQ2FsY2l1bScsXG4gICAgYXRvbWljTWFzczogNDAuMDc4LFxuICAgIGNvbG9yOiAweDJkZDRiZixcbiAgICBoZXg6ICcjMmRkNGJmJyxcbiAgICBoaWdobGlnaHQ6IDB4OTlmNmU0LFxuICAgIHRleHRDb2xvcjogJyMwNDJmMmUnLFxuICAgIHJhZGl1czogMTcsXG4gIH0sXG4gIEZlOiB7XG4gICAgc3ltYm9sOiAnRmUnLFxuICAgIG5hbWU6ICdJcm9uJyxcbiAgICBhdG9taWNNYXNzOiA1NS44NDUsXG4gICAgY29sb3I6IDB4ZDk3NzA2LFxuICAgIGhleDogJyNkOTc3MDYnLFxuICAgIGhpZ2hsaWdodDogMHhmY2QzNGQsXG4gICAgdGV4dENvbG9yOiAnI2ZmZmJlYicsXG4gICAgcmFkaXVzOiAxNyxcbiAgfSxcbiAgWm46IHtcbiAgICBzeW1ib2w6ICdabicsXG4gICAgbmFtZTogJ1ppbmMnLFxuICAgIGF0b21pY01hc3M6IDY1LjM4LFxuICAgIGNvbG9yOiAweDBlYTVlOSxcbiAgICBoZXg6ICcjMGVhNWU5JyxcbiAgICBoaWdobGlnaHQ6IDB4N2RkM2ZjLFxuICAgIHRleHRDb2xvcjogJyNmZmZmZmYnLFxuICAgIHJhZGl1czogMTcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQlJBU1NfUElOUzogQnJhc3NQaW5EZWZbXSA9IFtcbiAgeyBpZDogJ3NwYXJrJywgbmFtZTogJ1NwYXJrIFBpbicsIHN0cmVha1JlcXVpcmVkOiAzLCB0aW50OiAweGZmZDU4MCB9LFxuICB7IGlkOiAnc2NhbGUnLCBuYW1lOiAnRXF1aWxpYnJpdW0gUGluJywgc3RyZWFrUmVxdWlyZWQ6IDUsIHRpbnQ6IDB4ZjViOTQyIH0sXG4gIHsgaWQ6ICdjYXRhbHlzdCcsIG5hbWU6ICdDYXRhbHlzdCBQaW4nLCBzdHJlYWtSZXF1aXJlZDogOCwgdGludDogMHg2ZWU3YjcgfSxcbiAgeyBpZDogJ21hc3RlcicsIG5hbWU6ICdNYXN0ZXIgQ2hlbWlzdCBQaW4nLCBzdHJlYWtSZXF1aXJlZDogMTIsIHRpbnQ6IDB4ZmVmMDhhIH0sXG5dO1xuXG5jb25zdCBTVUJTQ1JJUFRfTUFQOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICAnMCc6ICdcdTIwODAnLFxuICAnMSc6ICdcdTIwODEnLFxuICAnMic6ICdcdTIwODInLFxuICAnMyc6ICdcdTIwODMnLFxuICAnNCc6ICdcdTIwODQnLFxuICAnNSc6ICdcdTIwODUnLFxuICAnNic6ICdcdTIwODYnLFxuICAnNyc6ICdcdTIwODcnLFxuICAnOCc6ICdcdTIwODgnLFxuICAnOSc6ICdcdTIwODknLFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIHRvU3Vic2NyaXB0KG46IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChuIDw9IDEpIHJldHVybiAnJztcbiAgcmV0dXJuIFN0cmluZyhuKVxuICAgIC5zcGxpdCgnJylcbiAgICAubWFwKChjaCkgPT4gU1VCU0NSSVBUX01BUFtjaF0gPz8gY2gpXG4gICAgLmpvaW4oJycpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0Rm9ybXVsYShtb2w6IE1vbGVjdWxlRGVmKTogc3RyaW5nIHtcbiAgcmV0dXJuIG1vbC5zZWdtZW50cy5tYXAoKHMpID0+IGAke3Muc3ltYm9sfSR7dG9TdWJzY3JpcHQocy5jb3VudCl9YCkuam9pbignJyk7XG59XG5cbmZ1bmN0aW9uIG1vbChcbiAgaWQ6IHN0cmluZyxcbiAgbmFtZTogc3RyaW5nLFxuICBzZWdtZW50czogQXJyYXk8W0VsZW1lbnRTeW1ib2wsIG51bWJlcl0+LFxuICBzb2x1dGlvbjogbnVtYmVyLFxuICBzdGFydENvZWZmID0gMVxuKTogTW9sZWN1bGVEZWYge1xuICBjb25zdCBhdG9tczogUGFydGlhbDxSZWNvcmQ8RWxlbWVudFN5bWJvbCwgbnVtYmVyPj4gPSB7fTtcbiAgZm9yIChjb25zdCBbc3ltLCBjbnRdIG9mIHNlZ21lbnRzKSB7XG4gICAgYXRvbXNbc3ltXSA9IChhdG9tc1tzeW1dID8/IDApICsgY250O1xuICB9XG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgbmFtZSxcbiAgICBzZWdtZW50czogc2VnbWVudHMubWFwKChbc3ltYm9sLCBjb3VudF0pID0+ICh7IHN5bWJvbCwgY291bnQgfSkpLFxuICAgIGF0b21zLFxuICAgIHNvbHV0aW9uLFxuICAgIHN0YXJ0Q29lZmYsXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBSRUFDVElPTlM6IFJlYWN0aW9uRGVmW10gPSBbXG4gIC8vIFRJRVIgMSBcdTIwMTQgRnVuZGFtZW50YWxzXG4gIHtcbiAgICBpZDogJ3dhdGVyX3N5bnRoZXNpcycsXG4gICAgbmFtZTogJ1dhdGVyIFN5bnRoZXNpcycsXG4gICAgY2F0ZWdvcnk6ICdTWU5USEVTSVMnLFxuICAgIHRpZXI6IDEsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICBtb2woJ0gyJywgJ0h5ZHJvZ2VuJywgW1snSCcsIDJdXSwgMiksXG4gICAgICBtb2woJ08yJywgJ094eWdlbicsIFtbJ08nLCAyXV0sIDEpLFxuICAgIF0sXG4gICAgcHJvZHVjdHM6IFttb2woJ0gyTycsICdXYXRlcicsIFtbJ0gnLCAyXSwgWydPJywgMV1dLCAyKV0sXG4gICAgZmxhdm9yOiAnQ2xlYW4gaHlkcm9nZW4gY29tYnVzdGlvbiBwcm9kdWNlcyBwdXJlIHdhdGVyIHZhcG9yIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hZ25lc2l1bV9veGlkZScsXG4gICAgbmFtZTogJ01hZ25lc2l1bSBGbGFzaCcsXG4gICAgY2F0ZWdvcnk6ICdTWU5USEVTSVMnLFxuICAgIHRpZXI6IDEsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICBtb2woJ01nJywgJ01hZ25lc2l1bScsIFtbJ01nJywgMV1dLCAyKSxcbiAgICAgIG1vbCgnTzInLCAnT3h5Z2VuJywgW1snTycsIDJdXSwgMSksXG4gICAgXSxcbiAgICBwcm9kdWN0czogW21vbCgnTWdPJywgJ01hZ25lc2l1bSBPeGlkZScsIFtbJ01nJywgMV0sIFsnTycsIDFdXSwgMildLFxuICAgIGZsYXZvcjogJ01hZ25lc2l1bSBidXJucyB3aXRoIGEgYnJpbGxpYW50IHdoaXRlIGdsb3cgdG8gZm9ybSBNZ08uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYW1tb25pYV9oYWJlcicsXG4gICAgbmFtZTogJ0FtbW9uaWEgU3ludGhlc2lzJyxcbiAgICBjYXRlZ29yeTogJ1NZTlRIRVNJUycsXG4gICAgdGllcjogMSxcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIG1vbCgnTjInLCAnTml0cm9nZW4nLCBbWydOJywgMl1dLCAxKSxcbiAgICAgIG1vbCgnSDInLCAnSHlkcm9nZW4nLCBbWydIJywgMl1dLCAzKSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbbW9sKCdOSDMnLCAnQW1tb25pYScsIFtbJ04nLCAxXSwgWydIJywgM11dLCAyKV0sXG4gICAgZmxhdm9yOiAnVGhlIEhhYmVyIHByb2Nlc3MgdHVybnMgYWlyIGFuZCBoeWRyb2dlbiBpbnRvIHZpdGFsIGZlcnRpbGl6ZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGVyb3hpZGVfZGVjb21wJyxcbiAgICBuYW1lOiAnUGVyb3hpZGUgQnJlYWtkb3duJyxcbiAgICBjYXRlZ29yeTogJ0RFQ09NUE9TSVRJT04nLFxuICAgIHRpZXI6IDEsXG4gICAgcmVhY3RhbnRzOiBbbW9sKCdIMk8yJywgJ0h5ZHJvZ2VuIFBlcm94aWRlJywgW1snSCcsIDJdLCBbJ08nLCAyXV0sIDIpXSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgbW9sKCdIMk8nLCAnV2F0ZXInLCBbWydIJywgMl0sIFsnTycsIDFdXSwgMiksXG4gICAgICBtb2woJ08yJywgJ094eWdlbicsIFtbJ08nLCAyXV0sIDEpLFxuICAgIF0sXG4gICAgZmxhdm9yOiAnQ2F0YWx5c3RzIHJhcGlkbHkgc3BsaXQgaHlkcm9nZW4gcGVyb3hpZGUgaW50byB3YXRlciBhbmQgb3h5Z2VuIScsXG4gIH0sXG5cbiAgLy8gVElFUiAyIFx1MjAxNCBDYXJib24gJiBDb21idXN0aW9uXG4gIHtcbiAgICBpZDogJ2NvX294aWRhdGlvbicsXG4gICAgbmFtZTogJ0NhcmJvbiBNb25veGlkZSBCdXJuJyxcbiAgICBjYXRlZ29yeTogJ0NPTUJVU1RJT04nLFxuICAgIHRpZXI6IDIsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICBtb2woJ0NPJywgJ0NhcmJvbiBNb25veGlkZScsIFtbJ0MnLCAxXSwgWydPJywgMV1dLCAyKSxcbiAgICAgIG1vbCgnTzInLCAnT3h5Z2VuJywgW1snTycsIDJdXSwgMSksXG4gICAgXSxcbiAgICBwcm9kdWN0czogW21vbCgnQ08yJywgJ0NhcmJvbiBEaW94aWRlJywgW1snQycsIDFdLCBbJ08nLCAyXV0sIDIpXSxcbiAgICBmbGF2b3I6ICdDYXRhbHl0aWMgY29udmVydGVycyBveGlkaXplIENPIGNsZWFubHkgaW50byBDT1x1MjA4Mi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZXRoYW5lX2NvbWJ1c3Rpb24nLFxuICAgIG5hbWU6ICdNZXRoYW5lIENvbWJ1c3Rpb24nLFxuICAgIGNhdGVnb3J5OiAnQ09NQlVTVElPTicsXG4gICAgdGllcjogMixcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIG1vbCgnQ0g0JywgJ01ldGhhbmUnLCBbWydDJywgMV0sIFsnSCcsIDRdXSwgMSksXG4gICAgICBtb2woJ08yJywgJ094eWdlbicsIFtbJ08nLCAyXV0sIDIpLFxuICAgIF0sXG4gICAgcHJvZHVjdHM6IFtcbiAgICAgIG1vbCgnQ08yJywgJ0NhcmJvbiBEaW94aWRlJywgW1snQycsIDFdLCBbJ08nLCAyXV0sIDEpLFxuICAgICAgbW9sKCdIMk8nLCAnV2F0ZXInLCBbWydIJywgMl0sIFsnTycsIDFdXSwgMiksXG4gICAgXSxcbiAgICBmbGF2b3I6ICdOYXR1cmFsIGdhcyBwb3dlcnMgbGFiIEJ1bnNlbiBidXJuZXJzIHdpdGggYSBjcmlzcCBibHVlIGZsYW1lLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvZGl1bV9jaGxvcmlkZScsXG4gICAgbmFtZTogJ1NhbHQgQ3J5c3RhbGxpemF0aW9uJyxcbiAgICBjYXRlZ29yeTogJ1NZTlRIRVNJUycsXG4gICAgdGllcjogMixcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIG1vbCgnTmEnLCAnU29kaXVtJywgW1snTmEnLCAxXV0sIDIpLFxuICAgICAgbW9sKCdDbDInLCAnQ2hsb3JpbmUnLCBbWydDbCcsIDJdXSwgMSksXG4gICAgXSxcbiAgICBwcm9kdWN0czogW21vbCgnTmFDbCcsICdTb2RpdW0gQ2hsb3JpZGUnLCBbWydOYScsIDFdLCBbJ0NsJywgMV1dLCAyKV0sXG4gICAgZmxhdm9yOiAnVHdvIHJlYWN0aXZlIGVsZW1lbnRzIGNvbWJpbmUgaW50byBldmVyeWRheSB0YWJsZSBzYWx0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ppbmNfYWNpZCcsXG4gICAgbmFtZTogJ1ppbmMgJiBBY2lkIFJlbGVhc2UnLFxuICAgIGNhdGVnb3J5OiAnUkVQTEFDRU1FTlQnLFxuICAgIHRpZXI6IDIsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICBtb2woJ1puJywgJ1ppbmMnLCBbWydabicsIDFdXSwgMSksXG4gICAgICBtb2woJ0hDbCcsICdIeWRyb2NobG9yaWMgQWNpZCcsIFtbJ0gnLCAxXSwgWydDbCcsIDFdXSwgMiksXG4gICAgXSxcbiAgICBwcm9kdWN0czogW1xuICAgICAgbW9sKCdabkNsMicsICdaaW5jIENobG9yaWRlJywgW1snWm4nLCAxXSwgWydDbCcsIDJdXSwgMSksXG4gICAgICBtb2woJ0gyJywgJ0h5ZHJvZ2VuJywgW1snSCcsIDJdXSwgMSksXG4gICAgXSxcbiAgICBmbGF2b3I6ICdaaW5jIGRpc3BsYWNlcyBoeWRyb2dlbiwgYnViYmxpbmcgY3Jpc3AgSFx1MjA4MiBnYXMgaW50byB0aGUgZG9tZS4nLFxuICB9LFxuXG4gIC8vIFRJRVIgMyBcdTIwMTQgTWV0YWxzICYgTXVsdGktQXRvbSBDb21wb3VuZHNcbiAge1xuICAgIGlkOiAnaXJvbl9ydXN0JyxcbiAgICBuYW1lOiAnSXJvbiBPeGlkZSBGb3JnZScsXG4gICAgY2F0ZWdvcnk6ICdTWU5USEVTSVMnLFxuICAgIHRpZXI6IDMsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICBtb2woJ0ZlJywgJ0lyb24nLCBbWydGZScsIDFdXSwgNCksXG4gICAgICBtb2woJ08yJywgJ094eWdlbicsIFtbJ08nLCAyXV0sIDMpLFxuICAgIF0sXG4gICAgcHJvZHVjdHM6IFttb2woJ0ZlMk8zJywgJ0lyb24oSUlJKSBPeGlkZScsIFtbJ0ZlJywgMl0sIFsnTycsIDNdXSwgMildLFxuICAgIGZsYXZvcjogJ0ZvdXIgaXJvbiBhdG9tcyBwYWlyIHdpdGggdGhyZWUgT1x1MjA4MiBtb2xlY3VsZXMgdG8gZm9ybSBydXN0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FsdW1pbnVtX294aWRlJyxcbiAgICBuYW1lOiAnQWx1bWluYSBTaGllbGQnLFxuICAgIGNhdGVnb3J5OiAnU1lOVEhFU0lTJyxcbiAgICB0aWVyOiAzLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgbW9sKCdBbCcsICdBbHVtaW51bScsIFtbJ0FsJywgMV1dLCA0KSxcbiAgICAgIG1vbCgnTzInLCAnT3h5Z2VuJywgW1snTycsIDJdXSwgMyksXG4gICAgXSxcbiAgICBwcm9kdWN0czogW21vbCgnQWwyTzMnLCAnQWx1bWludW0gT3hpZGUnLCBbWydBbCcsIDJdLCBbJ08nLCAzXV0sIDIpXSxcbiAgICBmbGF2b3I6ICdBIG1pY3Jvc2NvcGljIEFsXHUyMDgyT1x1MjA4MyBsYXllciBwcm90ZWN0cyBhbHVtaW51bSBmcm9tIGNvcnJvc2lvbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2RpdW1fd2F0ZXInLFxuICAgIG5hbWU6ICdBbGthbGkgU3BsYXNoJyxcbiAgICBjYXRlZ29yeTogJ1JFUExBQ0VNRU5UJyxcbiAgICB0aWVyOiAzLFxuICAgIHJlYWN0YW50czogW1xuICAgICAgbW9sKCdOYScsICdTb2RpdW0nLCBbWydOYScsIDFdXSwgMiksXG4gICAgICBtb2woJ0gyTycsICdXYXRlcicsIFtbJ0gnLCAyXSwgWydPJywgMV1dLCAyKSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICBtb2woJ05hT0gnLCAnU29kaXVtIEh5ZHJveGlkZScsIFtbJ05hJywgMV0sIFsnTycsIDFdLCBbJ0gnLCAxXV0sIDIpLFxuICAgICAgbW9sKCdIMicsICdIeWRyb2dlbicsIFtbJ0gnLCAyXV0sIDEpLFxuICAgIF0sXG4gICAgZmxhdm9yOiAnU29kaXVtIHNraW1zIGFjcm9zcyB3YXRlciwgcmVsZWFzaW5nIGh5ZHJvZ2VuIGdhcyBhbmQgbHllLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Byb3BhbmVfYnVybicsXG4gICAgbmFtZTogJ1Byb3BhbmUgVG9yY2gnLFxuICAgIGNhdGVnb3J5OiAnQ09NQlVTVElPTicsXG4gICAgdGllcjogMyxcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIG1vbCgnQzNIOCcsICdQcm9wYW5lJywgW1snQycsIDNdLCBbJ0gnLCA4XV0sIDEpLFxuICAgICAgbW9sKCdPMicsICdPeHlnZW4nLCBbWydPJywgMl1dLCA1KSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICBtb2woJ0NPMicsICdDYXJib24gRGlveGlkZScsIFtbJ0MnLCAxXSwgWydPJywgMl1dLCAzKSxcbiAgICAgIG1vbCgnSDJPJywgJ1dhdGVyJywgW1snSCcsIDJdLCBbJ08nLCAxXV0sIDQpLFxuICAgIF0sXG4gICAgZmxhdm9yOiAnRXZlcnkgY2FyYm9uIGJlY29tZXMgQ09cdTIwODIgYW5kIGV2ZXJ5IHBhaXIgb2YgaHlkcm9nZW5zIGZvcm1zIEhcdTIwODJPLicsXG4gIH0sXG5cbiAgLy8gVElFUiA0IFx1MjAxNCBNYXN0ZXIgUmVhY3RvclxuICB7XG4gICAgaWQ6ICdpcm9uX3NtZWx0aW5nJyxcbiAgICBuYW1lOiAnQmxhc3QgRnVybmFjZSBTbWVsdCcsXG4gICAgY2F0ZWdvcnk6ICdSRURPWCcsXG4gICAgdGllcjogNCxcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIG1vbCgnRmUyTzMnLCAnSXJvbihJSUkpIE94aWRlJywgW1snRmUnLCAyXSwgWydPJywgM11dLCAxKSxcbiAgICAgIG1vbCgnQ08nLCAnQ2FyYm9uIE1vbm94aWRlJywgW1snQycsIDFdLCBbJ08nLCAxXV0sIDMpLFxuICAgIF0sXG4gICAgcHJvZHVjdHM6IFtcbiAgICAgIG1vbCgnRmUnLCAnSXJvbicsIFtbJ0ZlJywgMV1dLCAyKSxcbiAgICAgIG1vbCgnQ08yJywgJ0NhcmJvbiBEaW94aWRlJywgW1snQycsIDFdLCBbJ08nLCAyXV0sIDMpLFxuICAgIF0sXG4gICAgZmxhdm9yOiAnQ2FyYm9uIG1vbm94aWRlIHN0cmlwcyBveHlnZW4gZnJvbSBvcmUgdG8geWllbGQgcHVyZSBpcm9uIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V0aGFub2xfY29tYnVzdGlvbicsXG4gICAgbmFtZTogJ0Jpby1FdGhhbm9sIEJ1cm4nLFxuICAgIGNhdGVnb3J5OiAnQ09NQlVTVElPTicsXG4gICAgdGllcjogNCxcbiAgICByZWFjdGFudHM6IFtcbiAgICAgIG1vbCgnQzJINk8nLCAnRXRoYW5vbCcsIFtbJ0MnLCAyXSwgWydIJywgNl0sIFsnTycsIDFdXSwgMSksXG4gICAgICBtb2woJ08yJywgJ094eWdlbicsIFtbJ08nLCAyXV0sIDMpLFxuICAgIF0sXG4gICAgcHJvZHVjdHM6IFtcbiAgICAgIG1vbCgnQ08yJywgJ0NhcmJvbiBEaW94aWRlJywgW1snQycsIDFdLCBbJ08nLCAyXV0sIDIpLFxuICAgICAgbW9sKCdIMk8nLCAnV2F0ZXInLCBbWydIJywgMl0sIFsnTycsIDFdXSwgMyksXG4gICAgXSxcbiAgICBmbGF2b3I6ICdEb25cdTIwMTl0IGZvcmdldCB0aGUgc2luZ2xlIG94eWdlbiBhdG9tIGFscmVhZHkgaW5zaWRlIGV0aGFub2whJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYW1tb25pYV9veGlkYXRpb24nLFxuICAgIG5hbWU6ICdPc3R3YWxkIFJlYWN0b3InLFxuICAgIGNhdGVnb3J5OiAnUkVET1gnLFxuICAgIHRpZXI6IDQsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICBtb2woJ05IMycsICdBbW1vbmlhJywgW1snTicsIDFdLCBbJ0gnLCAzXV0sIDQpLFxuICAgICAgbW9sKCdPMicsICdPeHlnZW4nLCBbWydPJywgMl1dLCA1KSxcbiAgICBdLFxuICAgIHByb2R1Y3RzOiBbXG4gICAgICBtb2woJ05PJywgJ05pdHJpYyBPeGlkZScsIFtbJ04nLCAxXSwgWydPJywgMV1dLCA0KSxcbiAgICAgIG1vbCgnSDJPJywgJ1dhdGVyJywgW1snSCcsIDJdLCBbJ08nLCAxXV0sIDYpLFxuICAgIF0sXG4gICAgZmxhdm9yOiAnQSBjbGFzc2ljIG11bHRpLXN0ZXAgc3RvaWNoaW9tZXRyeSBjaGFsbGVuZ2UgXHUyMDE0IG1hc3RlcmZ1bGx5IGRvbmUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGhvdG9zeW50aGVzaXMnLFxuICAgIG5hbWU6ICdTb2xhciBQaG90b3N5bnRoZXNpcycsXG4gICAgY2F0ZWdvcnk6ICdTWU5USEVTSVMnLFxuICAgIHRpZXI6IDQsXG4gICAgcmVhY3RhbnRzOiBbXG4gICAgICBtb2woJ0NPMicsICdDYXJib24gRGlveGlkZScsIFtbJ0MnLCAxXSwgWydPJywgMl1dLCA2KSxcbiAgICAgIG1vbCgnSDJPJywgJ1dhdGVyJywgW1snSCcsIDJdLCBbJ08nLCAxXV0sIDYpLFxuICAgIF0sXG4gICAgcHJvZHVjdHM6IFtcbiAgICAgIG1vbCgnQzZIMTJPNicsICdHbHVjb3NlJywgW1snQycsIDZdLCBbJ0gnLCAxMl0sIFsnTycsIDZdXSwgMSksXG4gICAgICBtb2woJ08yJywgJ094eWdlbicsIFtbJ08nLCAyXV0sIDYpLFxuICAgIF0sXG4gICAgZmxhdm9yOiAnTmF0dXJlXHUyMDE5cyB1bHRpbWF0ZSBiYWxhbmNlOiBzdW5saWdodCB0dXJucyBDT1x1MjA4MiBhbmQgd2F0ZXIgaW50byBzdWdhciEnLFxuICB9LFxuXTtcblxuZnVuY3Rpb24gZ2NkKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHggPSBNYXRoLmFicyhhKTtcbiAgbGV0IHkgPSBNYXRoLmFicyhiKTtcbiAgd2hpbGUgKHkgIT09IDApIHtcbiAgICBjb25zdCB0ID0geTtcbiAgICB5ID0geCAlIHk7XG4gICAgeCA9IHQ7XG4gIH1cbiAgcmV0dXJuIHggfHwgMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlRXF1YXRpb24oXG4gIHJlYWN0aW9uOiBSZWFjdGlvbkRlZixcbiAgcmVhY3RhbnRDb2VmZnM6IG51bWJlcltdLFxuICBwcm9kdWN0Q29lZmZzOiBudW1iZXJbXVxuKTogQmFsYW5jZUV2YWx1YXRpb24ge1xuICBjb25zdCBsZWZ0Q291bnRzOiBQYXJ0aWFsPFJlY29yZDxFbGVtZW50U3ltYm9sLCBudW1iZXI+PiA9IHt9O1xuICBjb25zdCByaWdodENvdW50czogUGFydGlhbDxSZWNvcmQ8RWxlbWVudFN5bWJvbCwgbnVtYmVyPj4gPSB7fTtcbiAgY29uc3Qgc3ltYm9sT3JkZXI6IEVsZW1lbnRTeW1ib2xbXSA9IFtdO1xuXG4gIGNvbnN0IHJlZ2lzdGVyU3ltYm9sID0gKHN5bTogRWxlbWVudFN5bWJvbCkgPT4ge1xuICAgIGlmICghc3ltYm9sT3JkZXIuaW5jbHVkZXMoc3ltKSkgc3ltYm9sT3JkZXIucHVzaChzeW0pO1xuICB9O1xuXG4gIGxldCBsZWZ0TWFzcyA9IDA7XG4gIGxldCBsZWZ0QXRvbXMgPSAwO1xuICByZWFjdGlvbi5yZWFjdGFudHMuZm9yRWFjaCgobSwgaWR4KSA9PiB7XG4gICAgY29uc3QgYyA9IHJlYWN0YW50Q29lZmZzW2lkeF0gPz8gMTtcbiAgICBmb3IgKGNvbnN0IFtzeW1LZXksIGNvdW50XSBvZiBPYmplY3QuZW50cmllcyhtLmF0b21zKSBhcyBBcnJheTxbRWxlbWVudFN5bWJvbCwgbnVtYmVyXT4pIHtcbiAgICAgIHJlZ2lzdGVyU3ltYm9sKHN5bUtleSk7XG4gICAgICBjb25zdCB0b3RhbCA9IGNvdW50ICogYztcbiAgICAgIGxlZnRDb3VudHNbc3ltS2V5XSA9IChsZWZ0Q291bnRzW3N5bUtleV0gPz8gMCkgKyB0b3RhbDtcbiAgICAgIGxlZnRBdG9tcyArPSB0b3RhbDtcbiAgICAgIGxlZnRNYXNzICs9IHRvdGFsICogRUxFTUVOVFNbc3ltS2V5XS5hdG9taWNNYXNzO1xuICAgIH1cbiAgfSk7XG5cbiAgbGV0IHJpZ2h0TWFzcyA9IDA7XG4gIGxldCByaWdodEF0b21zID0gMDtcbiAgcmVhY3Rpb24ucHJvZHVjdHMuZm9yRWFjaCgobSwgaWR4KSA9PiB7XG4gICAgY29uc3QgYyA9IHByb2R1Y3RDb2VmZnNbaWR4XSA/PyAxO1xuICAgIGZvciAoY29uc3QgW3N5bUtleSwgY291bnRdIG9mIE9iamVjdC5lbnRyaWVzKG0uYXRvbXMpIGFzIEFycmF5PFtFbGVtZW50U3ltYm9sLCBudW1iZXJdPikge1xuICAgICAgcmVnaXN0ZXJTeW1ib2woc3ltS2V5KTtcbiAgICAgIGNvbnN0IHRvdGFsID0gY291bnQgKiBjO1xuICAgICAgcmlnaHRDb3VudHNbc3ltS2V5XSA9IChyaWdodENvdW50c1tzeW1LZXldID8/IDApICsgdG90YWw7XG4gICAgICByaWdodEF0b21zICs9IHRvdGFsO1xuICAgICAgcmlnaHRNYXNzICs9IHRvdGFsICogRUxFTUVOVFNbc3ltS2V5XS5hdG9taWNNYXNzO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgZWxlbWVudHM6IEVsZW1lbnRDb3VudFN1bW1hcnlbXSA9IHN5bWJvbE9yZGVyLm1hcCgoc3ltYm9sKSA9PiB7XG4gICAgY29uc3QgbGVmdCA9IGxlZnRDb3VudHNbc3ltYm9sXSA/PyAwO1xuICAgIGNvbnN0IHJpZ2h0ID0gcmlnaHRDb3VudHNbc3ltYm9sXSA/PyAwO1xuICAgIHJldHVybiB7XG4gICAgICBzeW1ib2wsXG4gICAgICBsZWZ0LFxuICAgICAgcmlnaHQsXG4gICAgICBiYWxhbmNlZDogbGVmdCA9PT0gcmlnaHQgJiYgbGVmdCA+IDAsXG4gICAgfTtcbiAgfSk7XG5cbiAgY29uc3QgaXNCYWxhbmNlZCA9IGVsZW1lbnRzLmxlbmd0aCA+IDAgJiYgZWxlbWVudHMuZXZlcnkoKGUpID0+IGUuYmFsYW5jZWQpO1xuXG4gIGNvbnN0IGFsbENvZWZmcyA9IFsuLi5yZWFjdGFudENvZWZmcywgLi4ucHJvZHVjdENvZWZmc107XG4gIGNvbnN0IG92ZXJhbGxHY2QgPSBhbGxDb2VmZnMucmVkdWNlKChhY2MsIHYpID0+IGdjZChhY2MsIHYpLCBhbGxDb2VmZnNbMF0gPz8gMSk7XG4gIGNvbnN0IGlzUmVkdWNlZCA9IG92ZXJhbGxHY2QgPT09IDE7XG5cbiAgLy8gQ29tcHV0ZSBwaHlzaWNhbCB0aWx0IGluIFstMSwgMV1cbiAgLy8gTmVnYXRpdmUgPSBsZWZ0IHBhbiBoZWF2aWVyICh0aWx0cyBkb3duIG9uIGxlZnQpOyBQb3NpdGl2ZSA9IHJpZ2h0IHBhbiBoZWF2aWVyXG4gIGxldCB0aWx0VGFyZ2V0ID0gMDtcbiAgaWYgKCFpc0JhbGFuY2VkKSB7XG4gICAgY29uc3QgdG90YWxNYXNzID0gTWF0aC5tYXgoMSwgbGVmdE1hc3MgKyByaWdodE1hc3MpO1xuICAgIGNvbnN0IG1hc3NSYXRpbyA9IChyaWdodE1hc3MgLSBsZWZ0TWFzcykgLyB0b3RhbE1hc3M7XG4gICAgY29uc3QgYXRvbVJhdGlvID0gKHJpZ2h0QXRvbXMgLSBsZWZ0QXRvbXMpIC8gTWF0aC5tYXgoMSwgbGVmdEF0b21zICsgcmlnaHRBdG9tcyk7XG4gICAgY29uc3QgcmF3ID0gbWFzc1JhdGlvICogMC43ICsgYXRvbVJhdGlvICogMC4zO1xuICAgIC8vIENsYW1wIHNtb290aGx5IGFuZCBndWFyYW50ZWUgYSBzbGlnaHQgdmlzaWJsZSBsZWFuIGlmIG1hc3NlcyBhY2NpZGVudGFsbHkgdGllIHdoaWxlIGVsZW1lbnRzIG1pc21hdGNoXG4gICAgdGlsdFRhcmdldCA9IE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCByYXcgKiAyLjQpKTtcbiAgICBpZiAoTWF0aC5hYnModGlsdFRhcmdldCkgPCAwLjA4KSB7XG4gICAgICBjb25zdCBmaXJzdE1pc21hdGNoID0gZWxlbWVudHMuZmluZCgoZSkgPT4gIWUuYmFsYW5jZWQpO1xuICAgICAgdGlsdFRhcmdldCA9IGZpcnN0TWlzbWF0Y2ggJiYgZmlyc3RNaXNtYXRjaC5sZWZ0ID4gZmlyc3RNaXNtYXRjaC5yaWdodCA/IC0wLjEgOiAwLjE7XG4gICAgfVxuICB9XG5cbiAgbGV0IGhpbnQgPSAnQWxsIGVsZW1lbnRzIGNvbnNlcnZlZCBcdTIwMTQgcmVhZHkgdG8gaWduaXRlISc7XG4gIGlmICghaXNCYWxhbmNlZCkge1xuICAgIGNvbnN0IG9mZiA9IGVsZW1lbnRzLmZpbmQoKGUpID0+ICFlLmJhbGFuY2VkKTtcbiAgICBpZiAob2ZmKSB7XG4gICAgICBjb25zdCBpbmZvID0gRUxFTUVOVFNbb2ZmLnN5bWJvbF07XG4gICAgICBpZiAob2ZmLmxlZnQgPCBvZmYucmlnaHQpIHtcbiAgICAgICAgaGludCA9IGAke2luZm8ubmFtZX0gKCR7b2ZmLnN5bWJvbH0pOiAke29mZi5sZWZ0fSBvbiBsZWZ0IHZzICR7b2ZmLnJpZ2h0fSBvbiByaWdodCBcdTIwMTQgaW5jcmVhc2UgYSByZWFjdGFudCBkaWFsLmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBoaW50ID0gYCR7aW5mby5uYW1lfSAoJHtvZmYuc3ltYm9sfSk6ICR7b2ZmLmxlZnR9IG9uIGxlZnQgdnMgJHtvZmYucmlnaHR9IG9uIHJpZ2h0IFx1MjAxNCBpbmNyZWFzZSBhIHByb2R1Y3QgZGlhbC5gO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZWxlbWVudHMsXG4gICAgbGVmdE1hc3MsXG4gICAgcmlnaHRNYXNzLFxuICAgIGxlZnRBdG9tcyxcbiAgICByaWdodEF0b21zLFxuICAgIGlzQmFsYW5jZWQsXG4gICAgaXNSZWR1Y2VkLFxuICAgIHRpbHRUYXJnZXQsXG4gICAgaGludCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdlcXVhdGlvbl9zY2FsZXNfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIHJlYWN0aW9uc0NvbXBsZXRlZDogMCxcbiAgdW5sb2NrZWRQaW5zOiBbXSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZnVuY3Rpb24gY2xvbmVEZWZhdWx0KCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIHtcbiAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgdW5sb2NrZWRQaW5zOiBbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkUGluc10sXG4gIH07XG59XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gY2xvbmVEZWZhdWx0KCk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOlxuICAgICAgdHlwZW9mIG9iai5oaWdoU2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLmhpZ2hTY29yZSkpXG4gICAgICAgIDogMCxcbiAgICBiZXN0U3RyZWFrOlxuICAgICAgdHlwZW9mIG9iai5iZXN0U3RyZWFrID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTdHJlYWspXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouYmVzdFN0cmVhaykpXG4gICAgICAgIDogMCxcbiAgICByZWFjdGlvbnNDb21wbGV0ZWQ6XG4gICAgICB0eXBlb2Ygb2JqLnJlYWN0aW9uc0NvbXBsZXRlZCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5yZWFjdGlvbnNDb21wbGV0ZWQpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmoucmVhY3Rpb25zQ29tcGxldGVkKSlcbiAgICAgICAgOiAwLFxuICAgIHVubG9ja2VkUGluczogQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWRQaW5zKVxuICAgICAgPyBvYmoudW5sb2NrZWRQaW5zLmZpbHRlcigocCk6IHAgaXMgc3RyaW5nID0+IHR5cGVvZiBwID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgbXV0ZWQ6IHR5cGVvZiBvYmoubXV0ZWQgPT09ICdib29sZWFuJyA/IG9iai5tdXRlZCA6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDx1bmtub3duPihTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gaHlkcmF0ZVNhdmUocmVzdWx0KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBjbG9uZURlZmF1bHQoKTtcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHJhdykge1xuICAgICAgcmV0dXJuIGh5ZHJhdGVTYXZlKEpTT04ucGFyc2UocmF3KSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlTdG9yZS5nZXQoU0FWRV9LRVkpO1xuICAgIGlmIChtZW0pIHJldHVybiBoeWRyYXRlU2F2ZShtZW0pO1xuICB9XG4gIHJldHVybiBjbG9uZURlZmF1bHQoKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVHYW1lRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzYW5pdGl6ZWQgPSBoeWRyYXRlU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTQVZFX0tFWSwgc2FuaXRpemVkKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGZhbGwgdGhyb3VnaCB0byBtZW1vcnlcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KHNhbml0aXplZCkpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlTdG9yZS5zZXQoU0FWRV9LRVksIHNhbml0aXplZCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUocHJvdmlkZXI6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NBVkVfS0VZXTogaHlkcmF0ZVNhdmUocHJvdmlkZXIoKSksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2RpYWxfY2xpY2snXG4gIHwgJ3NjYWxlX3NldHRsZSdcbiAgfCAnc3RlYW1faGlzcydcbiAgfCAnaWduaXRlX2NoaW1lJ1xuICB8ICdjYXRhbHlzdF9waWNrdXAnXG4gIHwgJ3Bpbl91bmxvY2snXG4gIHwgJ3VpX2NsaWNrJztcblxuY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuLCBzY2VuZT86IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAoc2NlbmU/LnNvdW5kKSB7XG4gICAgICBzY2VuZS5zb3VuZC5tdXRlID0gbXV0ZWQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIGlmICghc2NlbmU/LnNvdW5kKSByZXR1cm47XG4gICAgc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG5cbiAgICBjb25zdCB3ZWJBdWRpbyA9IHNjZW5lLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcjtcbiAgICBpZiAod2ViQXVkaW8uY29udGV4dCAmJiB3ZWJBdWRpby5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgd2ViQXVkaW8uY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICBpZiAodGhpcy5iZ20gJiYgdGhpcy5iZ20uaXNQbGF5aW5nKSByZXR1cm47XG4gICAgaWYgKCFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2xhYl9iZ20nKSkgcmV0dXJuO1xuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmJnbSA9IHNjZW5lLnNvdW5kLmFkZCgnbGFiX2JnbScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjI4LFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgZXJyb3JzIHByaW9yIHRvIGdlc3R1cmVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSwgZGV0dW5lID0gMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICFzY2VuZT8uc291bmQpIHJldHVybjtcbiAgICBpZiAoIXNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lKTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgZGV0dW5lIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBuby1vcCBpbiBoZWFkbGVzcy9yZXN0cmljdGVkIGNvbnRleHRzXG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgaXNDb2Fyc2VQb2ludGVyIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyB1cGRhdGVXaW5kb3dHYW1lU3RhdGUgfSBmcm9tICcuLi9tYWluJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHJvb3RHcm91cDogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIGJnSW1hZ2U/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGVkZXN0YWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVmdFBhbj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmlnaHRQYW4/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJlYW1HZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3BlcmF0b3I/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VuZXJhdG9yPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdlbkdsb3c/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGl0bGVDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0YXJ0QnRuPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzd2F5VGltZSA9IDA7XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcblxuICAvLyBDYWNoZWQgbGF5b3V0IGFuY2hvcnMgZm9yIGxpdmUgc3dheVxuICBwcml2YXRlIGZ1bGNydW1YID0gNjQwO1xuICBwcml2YXRlIGZ1bGNydW1ZID0gMzkwO1xuICBwcml2YXRlIGFybUhhbGZMZW4gPSAxODA7XG4gIHByaXZhdGUgcGFuU2NhbGUgPSAwLjY1O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zd2F5VGltZSA9IDA7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnJvb3RHcm91cCA9IFtdO1xuXG4gICAgY29uc3Qgc2F2ZSA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZCkgPz8gREVGQVVMVF9TQVZFO1xuXG4gICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgYmVzdFN0cmVhazogc2F2ZS5iZXN0U3RyZWFrLFxuICAgICAgdW5sb2NrZWRQaW5zOiBbLi4uc2F2ZS51bmxvY2tlZFBpbnNdLFxuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmcnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHZpZ25ldHRlIGZvciB0aXRsZSBjb250cmFzdFxuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyMDAwLCAxMjAwLCAweDEyMGQwYSwgMC4zNCkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yb290R3JvdXAucHVzaChkaW0pO1xuXG4gICAgLy8gTGl2ZSBhbmltYXRlZCBsYWJvcmF0b3J5IHByb3BzIGJlaGluZCB0aXRsZVxuICAgIHRoaXMub3BlcmF0b3IgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnb3BlcmF0b3InKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICB0aGlzLmdlbkdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdmeF9nbG93JylcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0QWxwaGEoMC41NSk7XG4gICAgdGhpcy5nZW5lcmF0b3IgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2VuZXJhdG9yJykuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICB0aGlzLmJlYW1HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGVkZXN0YWwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2NhbGVfcGVkZXN0YWwnKS5zZXRPcmlnaW4oMC41LCAxKTtcblxuICAgIHRoaXMubGVmdFBhbiA9IHRoaXMuY3JlYXRlUHJldmlld1BhbihbJ0gnLCAnSCcsICdPJywgJ08nXSk7XG4gICAgdGhpcy5yaWdodFBhbiA9IHRoaXMuY3JlYXRlUHJldmlld1BhbihbJ0gnLCAnTycsICdIJ10pO1xuXG4gICAgLy8gVGl0bGUgUGxhcXVlICYgU3RhcnQgQ1RBXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIGNvbnN0IHBsYXF1ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGFxdWVCZy5maWxsU3R5bGUoMHgxYjE1MTEsIDAuOTIpO1xuICAgIHBsYXF1ZUJnLmZpbGxSb3VuZGVkUmVjdCgtMjkwLCAtODYsIDU4MCwgMTY4LCAxNik7XG4gICAgcGxhcXVlQmcubGluZVN0eWxlKDQsIDB4ZDRhMjRjLCAxKTtcbiAgICBwbGFxdWVCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjkwLCAtODYsIDU4MCwgMTY4LCAxNik7XG4gICAgcGxhcXVlQmcubGluZVN0eWxlKDEuNSwgMHg2YjRjMWUsIDAuOSk7XG4gICAgcGxhcXVlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTI4MSwgLTc3LCA1NjIsIDE1MCwgMTEpO1xuXG4gICAgLy8gQ29ybmVyIHJpdmV0c1xuICAgIGNvbnN0IHJpdmV0cyA9IFtcbiAgICAgIFstMjcyLCAtNjhdLFxuICAgICAgWzI3MiwgLTY4XSxcbiAgICAgIFstMjcyLCA2NF0sXG4gICAgICBbMjcyLCA2NF0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnldIG9mIHJpdmV0cykge1xuICAgICAgcGxhcXVlQmcuZmlsbFN0eWxlKDB4ZTViOTYyLCAxKTtcbiAgICAgIHBsYXF1ZUJnLmZpbGxDaXJjbGUocngsIHJ5LCA1KTtcbiAgICAgIHBsYXF1ZUJnLmxpbmVTdHlsZSgxLjUsIDB4MmUyMTE1LCAxKTtcbiAgICAgIHBsYXF1ZUJnLnN0cm9rZUNpcmNsZShyeCwgcnksIDUpO1xuICAgIH1cblxuICAgIGNvbnN0IG1haW5UaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDIsICdFUVVBVElPTiBTQ0FMRVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZTI5ZicsXG4gICAgICAgIHN0cm9rZTogJyMyNjE4MGQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNiwgJ05PVCBPTkUgQVRPTSBMT1NUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWI5NDInLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRhZ2xpbmUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNDYsICdEaWFsIGludGVnZXIgY29lZmZpY2llbnRzIFx1MjAxNCBuZXZlciBzdWJzY3JpcHRzIFx1MjAxNCB1bnRpbCBldmVyeSBhdG9tIGJhbGFuY2VzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNlNWQ1YmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtwbGFxdWVCZywgbWFpblRpdGxlLCBzdWJUaXRsZSwgdGFnbGluZV0pO1xuXG4gICAgLy8gVGFjdGlsZSBCcmFzcyBTdGFydCBCdXR0b25cbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGJ0blcgPSAyODA7XG4gICAgY29uc3QgYnRuSCA9IDYyO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKGhvdmVyID8gMHhmNmM0NTMgOiAweGQ5OWIyZSwgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE0KTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSgzLjUsIGhvdmVyID8gMHhmZmYzYzQgOiAweDQ1MmMxMCwgMSk7XG4gICAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTQpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCBob3ZlciA/IDAuMjIgOiAwLjEyKTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIgKyA2LCAtYnRuSCAvIDIgKyA1LCBidG5XIC0gMTIsIGJ0bkggKiAwLjQsIDgpO1xuICAgIH07XG4gICAgZHJhd0J0bihmYWxzZSk7XG5cbiAgICBjb25zdCBidG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBUlQgUkVBQ1RPUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNXB4JyxcbiAgICAgICAgY29sb3I6ICcjMWYxMzA4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgNTIsXG4gICAgICAgIGlzQ29hcnNlUG9pbnRlcigpXG4gICAgICAgICAgPyAnVGFwIGJyYXNzIGRpYWxzIHRvIGJhbGFuY2UgXHUyMDIyIFRhcCBjYXRhbHlzdCB2aWFscyBmb3IgMlx1MDBENyBib29zdCdcbiAgICAgICAgICA6ICdDbGljayBvciBzY3JvbGwgYnJhc3MgZGlhbHMgXHUyMDIyIENsaWNrIGNhdGFseXN0IHZpYWxzIGZvciAyXHUwMEQ3IGJvb3N0JyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlN2Q4YzEnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjIsIDE2LCAxMiwgMC43MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDUgfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGQoW2J0bkJnLCBidG5MYWJlbCwgaGludFRleHRdKTtcblxuICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgYnRuVyArIDIwLCBidG5IICsgMTYpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGQoaGl0Wm9uZSk7XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGRyYXdCdG4odHJ1ZSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiB0aGlzLnN0YXJ0QnRuLCBzY2FsZVg6IDEuMDQsIHNjYWxlWTogMS4wNCwgZHVyYXRpb246IDEwMCB9KTtcbiAgICB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgZHJhd0J0bihmYWxzZSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiB0aGlzLnN0YXJ0QnRuLCBzY2FsZVg6IDEsIHNjYWxlWTogMSwgZHVyYXRpb246IDEwMCB9KTtcbiAgICB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMubGF1bmNoR2FtZSgpKTtcblxuICAgIC8vIEJlc3QgcmVjb3JkIGJhZGdlIGlmIHJldHVybmluZyBwbGF5ZXJcbiAgICBpZiAoc2F2ZS5oaWdoU2NvcmUgPiAwIHx8IHNhdmUudW5sb2NrZWRQaW5zLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KFxuICAgICAgICAgIDAsXG4gICAgICAgICAgOTIsXG4gICAgICAgICAgYEJFU1QgU0NPUkU6ICR7c2F2ZS5oaWdoU2NvcmV9ICAgXHUyMDIyICAgQkVTVCBTVFJFQUs6ICR7c2F2ZS5iZXN0U3RyZWFrfSAgIFx1MjAyMiAgIFBJTlM6ICR7c2F2ZS51bmxvY2tlZFBpbnMubGVuZ3RofS80YCxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2Y1ZDc5OScsXG4gICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI2LCAxOSwgMTQsIDAuODIpJyxcbiAgICAgICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDUgfSxcbiAgICAgICAgICB9XG4gICAgICAgIClcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5zdGFydEJ0bi5hZGQoc3RhdHNUZXh0KTtcbiAgICB9XG5cbiAgICAvLyBLZXlib2FyZCBzdGFydFxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5sYXVuY2hHYW1lKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5sYXVuY2hHYW1lKCkpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVByZXZpZXdQYW4oYXRvbXM6IHN0cmluZ1tdKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBiYWNrID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NjYWxlX3Bhbl9iYWNrJykuc2V0T3JpZ2luKDAuNSwgMC41Nik7XG4gICAgYy5hZGQoYmFjayk7XG5cbiAgICBjb25zdCBvZmZzZXRzID0gW1xuICAgICAgWy00MiwgLTMyXSxcbiAgICAgIFswLCAtNTRdLFxuICAgICAgWzQwLCAtMzBdLFxuICAgICAgWy02LCAtMTZdLFxuICAgIF07XG4gICAgYXRvbXMuZm9yRWFjaCgoc3ltLCBpKSA9PiB7XG4gICAgICBjb25zdCBbb3gsIG95XSA9IG9mZnNldHNbaSAlIG9mZnNldHMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2Uob3gsIG95LCBgYXRvbV8ke3N5bX1gKS5zZXRTY2FsZSgwLjY4KTtcbiAgICAgIGMuYWRkKHNwKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGZyb250ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NjYWxlX2RvbWVfZnJvbnQnKS5zZXRPcmlnaW4oMC41LCAwLjU2KTtcbiAgICBjLmFkZChmcm9udCk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB3aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGhlaWdodCAqIDAuNTtcblxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHdpZHRoIC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIGNvbnN0IHMgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShzKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG9iaiBvZiB0aGlzLnJvb3RHcm91cCkge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUpIHtcbiAgICAgICAgb2JqLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBiZW5jaFkgPSBoZWlnaHQgKiAwLjg4O1xuICAgIGNvbnN0IHVpU2NhbGUgPSBNYXRoLm1pbih3aWR0aCAvIDEyODAsIGhlaWdodCAvIDcyMCwgMS4xMik7XG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDQ2MDtcblxuICAgIGlmICh0aGlzLm9wZXJhdG9yKSB7XG4gICAgICB0aGlzLm9wZXJhdG9yLnNldFBvc2l0aW9uKHdpZHRoICogMC4xMywgYmVuY2hZKS5zZXRTY2FsZShNYXRoLm1heCgwLjQ1LCB1aVNjYWxlICogMC44NSkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5nZW5lcmF0b3IgJiYgdGhpcy5nZW5HbG93KSB7XG4gICAgICBjb25zdCBneCA9IHdpZHRoICogMC44NztcbiAgICAgIGNvbnN0IGdzID0gTWF0aC5tYXgoMC40NSwgdWlTY2FsZSAqIDAuNzgpO1xuICAgICAgdGhpcy5nZW5lcmF0b3Iuc2V0UG9zaXRpb24oZ3gsIGJlbmNoWSkuc2V0U2NhbGUoZ3MpO1xuICAgICAgdGhpcy5nZW5HbG93LnNldFBvc2l0aW9uKGd4LCBiZW5jaFkgLSAyOTUgKiBncykuc2V0U2NhbGUoZ3MgKiAxLjQ1KTtcbiAgICB9XG5cbiAgICBjb25zdCBwZWRTY2FsZSA9IE1hdGgubWF4KDAuNDIsIHVpU2NhbGUgKiAwLjc0KTtcbiAgICBpZiAodGhpcy5wZWRlc3RhbCkge1xuICAgICAgdGhpcy5wZWRlc3RhbC5zZXRQb3NpdGlvbihjeCwgYmVuY2hZKS5zZXRTY2FsZShwZWRTY2FsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5mdWxjcnVtWCA9IGN4O1xuICAgIHRoaXMuZnVsY3J1bVkgPSBiZW5jaFkgLSAyNjAgKiBwZWRTY2FsZTtcbiAgICB0aGlzLmFybUhhbGZMZW4gPSBNYXRoLm1pbih3aWR0aCAqIDAuMiwgMjIwICogdWlTY2FsZSk7XG4gICAgdGhpcy5wYW5TY2FsZSA9IE1hdGgubWF4KDAuMzYsIHVpU2NhbGUgKiAwLjY4KTtcblxuICAgIGlmICh0aGlzLmxlZnRQYW4pIHRoaXMubGVmdFBhbi5zZXRTY2FsZSh0aGlzLnBhblNjYWxlKTtcbiAgICBpZiAodGhpcy5yaWdodFBhbikgdGhpcy5yaWdodFBhbi5zZXRTY2FsZSh0aGlzLnBhblNjYWxlKTtcblxuICAgIGlmICh0aGlzLnRpdGxlQ29udGFpbmVyKSB7XG4gICAgICBjb25zdCB0U2NhbGUgPSBNYXRoLm1pbigxLCAod2lkdGggLSA0MCkgLyA2MjAsIGNvbXBhY3QgPyAwLjY0IDogaGVpZ2h0IC8gNjgwKTtcbiAgICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0UG9zaXRpb24oY3gsIGNvbXBhY3QgPyBoZWlnaHQgKiAwLjI0IDogaGVpZ2h0ICogMC4yMykuc2V0U2NhbGUodFNjYWxlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGFydEJ0bikge1xuICAgICAgY29uc3QgYlNjYWxlID0gTWF0aC5taW4oMSwgKHdpZHRoIC0gNDApIC8gMzYwLCBjb21wYWN0ID8gMC43NiA6IDEpO1xuICAgICAgdGhpcy5zdGFydEJ0bi5zZXRQb3NpdGlvbihjeCwgY29tcGFjdCA/IGhlaWdodCAqIDAuNzYgOiBoZWlnaHQgKiAwLjc3KS5zZXRTY2FsZShiU2NhbGUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5zd2F5VGltZSArPSBkdDtcblxuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5zaW4odGhpcy5zd2F5VGltZSAqIDEuMjUpICogMC4wODU7XG4gICAgY29uc3QgZHggPSBNYXRoLmNvcyhhbmdsZSkgKiB0aGlzLmFybUhhbGZMZW47XG4gICAgY29uc3QgZHkgPSBNYXRoLnNpbihhbmdsZSkgKiB0aGlzLmFybUhhbGZMZW47XG5cbiAgICBpZiAodGhpcy5iZWFtR2Z4KSB7XG4gICAgICB0aGlzLmJlYW1HZnguY2xlYXIoKTtcbiAgICAgIHRoaXMuYmVhbUdmeC5saW5lU3R5bGUoMTIsIDB4M2IyNjEyLCAxKTtcbiAgICAgIHRoaXMuYmVhbUdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgdGhpcy5mdWxjcnVtWCAtIGR4LFxuICAgICAgICB0aGlzLmZ1bGNydW1ZIC0gZHksXG4gICAgICAgIHRoaXMuZnVsY3J1bVggKyBkeCxcbiAgICAgICAgdGhpcy5mdWxjcnVtWSArIGR5XG4gICAgICApO1xuICAgICAgdGhpcy5iZWFtR2Z4LmxpbmVTdHlsZSg3LCAweGQ4YTI0OCwgMSk7XG4gICAgICB0aGlzLmJlYW1HZngubGluZUJldHdlZW4oXG4gICAgICAgIHRoaXMuZnVsY3J1bVggLSBkeCxcbiAgICAgICAgdGhpcy5mdWxjcnVtWSAtIGR5LFxuICAgICAgICB0aGlzLmZ1bGNydW1YICsgZHgsXG4gICAgICAgIHRoaXMuZnVsY3J1bVkgKyBkeVxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5sZWZ0UGFuKSB7XG4gICAgICB0aGlzLmxlZnRQYW4uc2V0UG9zaXRpb24odGhpcy5mdWxjcnVtWCAtIGR4LCB0aGlzLmZ1bGNydW1ZIC0gZHkgLSAyNiAqIHRoaXMucGFuU2NhbGUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yaWdodFBhbikge1xuICAgICAgdGhpcy5yaWdodFBhbi5zZXRQb3NpdGlvbih0aGlzLmZ1bGNydW1YICsgZHgsIHRoaXMuZnVsY3J1bVkgKyBkeSAtIDI2ICogdGhpcy5wYW5TY2FsZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmdlbkdsb3cpIHtcbiAgICAgIHRoaXMuZ2VuR2xvdy5zZXRBbHBoYSgwLjQ1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMuc3dheVRpbWUgKiAyLjYpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxhdW5jaEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBhdWRpby5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBCUkFTU19QSU5TLFxuICBFTEVNRU5UUyxcbiAgUkVBQ1RJT05TLFxuICBldmFsdWF0ZUVxdWF0aW9uLFxuICBmb3JtYXRGb3JtdWxhLFxufSBmcm9tICcuLi9jaGVtaXN0cnknO1xuaW1wb3J0IHtcbiAgQmFsYW5jZUV2YWx1YXRpb24sXG4gIEVsZW1lbnRTeW1ib2wsXG4gIE1vbGVjdWxlRGVmLFxuICBSZWFjdGlvbkRlZixcbiAgU2F2ZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZUdhbWVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyB1cGRhdGVXaW5kb3dHYW1lU3RhdGUgfSBmcm9tICcuLi9tYWluJztcblxuaW50ZXJmYWNlIERpYWxXaWRnZXQge1xuICBzaWRlOiAncmVhY3RhbnQnIHwgJ3Byb2R1Y3QnO1xuICBpbmRleDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHdoZWVsOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGNvZWZmVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGZvcm11bGFUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbWludXNCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHBsdXNCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhpZ2hsaWdodFJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgZHJhZ1N0YXJ0WTogbnVtYmVyIHwgbnVsbDtcbiAgZHJhZ0FjY3VtOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0F0b20ge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgYW1wOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDYXRhbHlzdEVudGl0eSB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcmluZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIGVuZFg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIFBlcnNpc3RlbnQgJiBydW4gc3RhdGVcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgdW5sb2NrZWRQaW5zOiBbXSB9O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlYWN0aW9uSW5kZXggPSAwO1xuICBwcml2YXRlIGN5Y2xlQ291bnQgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHJlYWN0YW50Q29lZmZzOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIHByb2R1Y3RDb2VmZnM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWREaWFsSWR4ID0gMDtcbiAgcHJpdmF0ZSBldmFsUmVzdWx0OiBCYWxhbmNlRXZhbHVhdGlvbiB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFBoYXNlIGZsYWdzXG4gIHByaXZhdGUgaXNJZ25pdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGlzQ29tcGxldGVNb2RhbE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBiYWxhbmNlZEhvbGRUaW1lciA9IDA7XG4gIHByaXZhdGUgaGFkU2V0dGxlZFNvdW5kID0gZmFsc2U7XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuXG4gIC8vIENhdGFseXN0IGJvb3N0XG4gIHByaXZhdGUgY2F0YWx5c3RUaW1lciA9IDA7XG4gIHByaXZhdGUgY2F0YWx5c3RTcGF3bkNvb2xkb3duID0gMTA7XG4gIHByaXZhdGUgYWN0aXZlQ2F0YWx5c3Q6IENhdGFseXN0RW50aXR5IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gU2NhbGUgcGh5c2ljc1xuICBwcml2YXRlIGJlYW1BbmdsZSA9IDA7XG4gIHByaXZhdGUgYmVhbUFuZ1ZlbCA9IDA7XG4gIHByaXZhdGUgZ2xvd0ludGVuc2l0eSA9IDA7XG4gIHByaXZhdGUgZ2VuQ2hhcmdlID0gMDtcblxuICAvLyBMYXlvdXQgYW5jaG9ycyAocmVjb21wdXRlZCBpbiBsYXlvdXRTY2VuZSlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgZnVsY3J1bVggPSA2NDA7XG4gIHByaXZhdGUgZnVsY3J1bVkgPSAzNDA7XG4gIHByaXZhdGUgYXJtSGFsZkxlbiA9IDIwMDtcbiAgcHJpdmF0ZSBwYW5TY2FsZSA9IDAuNjg7XG4gIHByaXZhdGUgdWlTY2FsZSA9IDE7XG4gIHByaXZhdGUgY29tcGFjdE1vZGUgPSBmYWxzZTtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvcGVyYXRvcj86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhcHJvblBpbnNDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdlbmVyYXRvcj86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZW5HbG93PzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdlbkFyY0dmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGJlYW1HZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGVkZXN0YWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbmVlZGxlR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgbGVmdFBhbkNvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVmdEF0b21zQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsZWZ0R2xvdz86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZWZ0VGFnVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlZnRBdG9tczogRmxvYXRpbmdBdG9tW10gPSBbXTtcblxuICBwcml2YXRlIHJpZ2h0UGFuQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByaWdodEF0b21zQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByaWdodEdsb3c/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmlnaHRUYWdUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmlnaHRBdG9tczogRmxvYXRpbmdBdG9tW10gPSBbXTtcblxuICBwcml2YXRlIGZ4TGF5ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEhVRCAmIENvbnNvbGVcbiAgcHJpdmF0ZSB0b3BIdWRDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlYWN0aW9uQmFkZ2VUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyZWFrVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5UZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkUGluVHJheUJnPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFBpbkljb25zOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuXG4gIHByaXZhdGUgbGVkZ2VyQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjYXRhbHlzdEJhbm5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2F0YWx5c3RCYXJGaWxsPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBjYXRhbHlzdExhYmVsPzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXJCZz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXJUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBjb25zb2xlQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjb25zb2xlQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGlhbFdpZGdldHM6IERpYWxXaWRnZXRbXSA9IFtdO1xuICBwcml2YXRlIGNvbnNvbGVTdGF0aWNJdGVtczogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIGlnbml0ZUJ0bj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaWduaXRlQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaWduaXRlTGFiZWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dhbWVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWN0aW9uSW5kZXggPSAwO1xuICAgIHRoaXMuY3ljbGVDb3VudCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuaXNJZ25pdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuaXNDb21wbGV0ZU1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuYmFsYW5jZWRIb2xkVGltZXIgPSAwO1xuICAgIHRoaXMuaGFkU2V0dGxlZFNvdW5kID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5jYXRhbHlzdFRpbWVyID0gMDtcbiAgICB0aGlzLmNhdGFseXN0U3Bhd25Db29sZG93biA9IDkuNTtcbiAgICB0aGlzLmFjdGl2ZUNhdGFseXN0ID0gbnVsbDtcbiAgICB0aGlzLmJlYW1BbmdsZSA9IDA7XG4gICAgdGhpcy5iZWFtQW5nVmVsID0gMDtcbiAgICB0aGlzLmdsb3dJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuZ2VuQ2hhcmdlID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkRGlhbElkeCA9IDA7XG4gICAgdGhpcy5kaWFsV2lkZ2V0cyA9IFtdO1xuICAgIHRoaXMuY29uc29sZVN0YXRpY0l0ZW1zID0gW107XG4gICAgdGhpcy5sZWZ0QXRvbXMgPSBbXTtcbiAgICB0aGlzLnJpZ2h0QXRvbXMgPSBbXTtcbiAgICB0aGlzLmh1ZFBpbkljb25zID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmVkID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGEgfCB1bmRlZmluZWQ7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHNhdmVkXG4gICAgICA/IHsgLi4uREVGQVVMVF9TQVZFLCAuLi5zYXZlZCwgdW5sb2NrZWRQaW5zOiBbLi4uc2F2ZWQudW5sb2NrZWRQaW5zXSB9XG4gICAgICA6IHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZFBpbnM6IFtdIH07XG5cbiAgICBhdWRpby5zZXRNdXRlZCh0aGlzLnNhdmVEYXRhLm11dGVkLCB0aGlzKTtcblxuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2JnJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBTdWJ0bGUgZGFyayBncmFkaWVudCBiYWNrZHJvcCB0aW50IGZvciByZWFkYWJpbGl0eVxuICAgIGNvbnN0IGJhY2tkcm9wVGludCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDIwMDAsIDE0MDAsIDB4MGYwYjA4LCAwLjIyKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnYmFja2Ryb3BUaW50Jyk7XG5cbiAgICAvLyBPcGVyYXRvciAobGVmdCkgKyBhcHJvbiBwaW4gY29udGFpbmVyXG4gICAgdGhpcy5vcGVyYXRvciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdvcGVyYXRvcicpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIHRoaXMuYXByb25QaW5zQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gR2VuZXJhdG9yIChyaWdodCkgKyBnbG93ICsgZWxlY3RyaWMgYXJjc1xuICAgIHRoaXMuZ2VuR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2Z4X2dsb3cnKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRBbHBoYSgwLjI1KTtcbiAgICB0aGlzLmdlbmVyYXRvciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZW5lcmF0b3InKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICB0aGlzLmdlbkFyY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBTY2FsZSBhc3NlbWJseVxuICAgIHRoaXMuYmVhbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wZWRlc3RhbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzY2FsZV9wZWRlc3RhbCcpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIHRoaXMubmVlZGxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMubGVmdFBhbkNvbnRhaW5lciA9IHRoaXMuY3JlYXRlQ2hhbWJlclBhbignUkVBQ1RBTlRTJywgJ2xlZnQnKTtcbiAgICB0aGlzLnJpZ2h0UGFuQ29udGFpbmVyID0gdGhpcy5jcmVhdGVDaGFtYmVyUGFuKCdQUk9EVUNUUycsICdyaWdodCcpO1xuXG4gICAgLy8gVkZYIGxheWVyIChzdGVhbSBwdWZmcywgZ29sZGVuIHNwYXJrcywgZmxvYXRpbmcgY2F0YWx5c3QpXG4gICAgdGhpcy5meExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gSFVEIGxheWVyc1xuICAgIHRoaXMuY3JlYXRlVG9wSHVkKCk7XG4gICAgdGhpcy5sZWRnZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5jcmVhdGVDYXRhbHlzdEJhbm5lcigpO1xuXG4gICAgdGhpcy5zdGF0dXNCYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1ZTZjOCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBCb3R0b20gRXF1YXRpb24gQ29uc29sZVxuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmNvbnNvbGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLmFkZCh0aGlzLmNvbnNvbGVCZyk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgLy8gRmlyc3QtZ2VzdHVyZSBhdWRpbyB1bmxvY2sgc2FmZXR5XG4gICAgdGhpcy5pbnB1dC5vbmNlKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gQXV0by1zYXZlIGxpZmVjeWNsZVxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpKTtcblxuICAgIC8vIExvYWQgZmlyc3QgcmVhY3Rpb24gJiBsYXlvdXRcbiAgICB0aGlzLmxvYWRSZWFjdGlvbigwKTtcbiAgICB0aGlzLnJlZnJlc2hBcHJvblBpbnMoKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFuIHRlYXJkb3duXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGJhY2tkcm9wVGludC5zZXRQb3NpdGlvbihnYW1lU2l6ZS53aWR0aCAqIDAuNSwgZ2FtZVNpemUuaGVpZ2h0ICogMC41KTtcbiAgICAgIGJhY2tkcm9wVGludC5zZXRTaXplKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIGJhY2tkcm9wVGludC5zZXRQb3NpdGlvbih0aGlzLnNjYWxlLndpZHRoICogMC41LCB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNSk7XG4gICAgYmFja2Ryb3BUaW50LnNldFNpemUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNoYW1iZXJQYW4oXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBzaWRlOiAnbGVmdCcgfCAncmlnaHQnXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgcGFuQmFjayA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzY2FsZV9wYW5fYmFjaycpLnNldE9yaWdpbigwLjUsIDAuNTYpO1xuICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIC0zNCwgJ2Z4X2dsb3cnKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0U2NhbGUoMi4wNSwgMS41NSlcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgY29uc3QgYXRvbXNDb250ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIC0yOCk7XG4gICAgY29uc3QgZG9tZUZyb250ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NjYWxlX2RvbWVfZnJvbnQnKS5zZXRPcmlnaW4oMC41LCAwLjU2KTtcblxuICAgIGNvbnN0IHRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNjIsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZTI5ZicsXG4gICAgICAgIHN0cm9rZTogJyMxYzEyMGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW3BhbkJhY2ssIGdsb3csIGF0b21zQ29udCwgZG9tZUZyb250LCB0YWdUZXh0XSk7XG5cbiAgICBpZiAoc2lkZSA9PT0gJ2xlZnQnKSB7XG4gICAgICB0aGlzLmxlZnRHbG93ID0gZ2xvdztcbiAgICAgIHRoaXMubGVmdEF0b21zQ29udGFpbmVyID0gYXRvbXNDb250O1xuICAgICAgdGhpcy5sZWZ0VGFnVGV4dCA9IHRhZ1RleHQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmlnaHRHbG93ID0gZ2xvdztcbiAgICAgIHRoaXMucmlnaHRBdG9tc0NvbnRhaW5lciA9IGF0b21zQ29udDtcbiAgICAgIHRoaXMucmlnaHRUYWdUZXh0ID0gdGFnVGV4dDtcbiAgICB9XG5cbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVG9wSHVkKCk6IHZvaWQge1xuICAgIHRoaXMudG9wSHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gTGVmdCByZWFjdGlvbiBwbGFxdWVcbiAgICB0aGlzLnJlYWN0aW9uQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZThiZScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjQsIDE3LCAxMywgMC44NiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDE0LCB5OiA3IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgLy8gUmlnaHQgc3RhdHMgJiBwaW5zXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmNWQ3OTknLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI0LCAxNywgMTMsIDAuODYpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMiwgeTogNyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMuc3RyZWFrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RSRUFLOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI0LCAxNywgMTMsIDAuODYpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMiwgeTogNyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMuaHVkUGluVHJheUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZFBpbkljb25zID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBCUkFTU19QSU5TLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwaW5JbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJhc3NfcGluJykuc2V0T3JpZ2luKDAuNSkuc2V0U2NhbGUoMC4xNCk7XG4gICAgICB0aGlzLmh1ZFBpbkljb25zLnB1c2gocGluSW1nKTtcbiAgICB9XG5cbiAgICAvLyBNdXRlIHRvZ2dsZSBidXR0b25cbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRoaXMuc2F2ZURhdGEubXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlOGJlJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg0MiwgMzAsIDIwLCAwLjkyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTEsIHk6IDcgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLm11dGVCdG5UZXh0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSAhYXVkaW8uaXNNdXRlZCgpO1xuICAgICAgYXVkaW8uc2V0TXV0ZWQobmV4dCwgdGhpcyk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbmV4dDtcbiAgICAgIGlmICghbmV4dCkge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgICAgYXVkaW8ucGxheSh0aGlzLCAndWlfY2xpY2snLCAwLjUpO1xuICAgICAgfVxuICAgICAgdGhpcy5tdXRlQnRuVGV4dD8uc2V0VGV4dChuZXh0ID8gJ01VVEVEJyA6ICdTRlggT04nKTtcbiAgICAgIHNhdmVHYW1lRGF0YSh0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50b3BIdWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMucmVhY3Rpb25CYWRnZVRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuc3RyZWFrVGV4dCxcbiAgICAgIHRoaXMuaHVkUGluVHJheUJnLFxuICAgICAgLi4udGhpcy5odWRQaW5JY29ucyxcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNhdGFseXN0QmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuY2F0YWx5c3RCYW5uZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDBiMmUyNiwgMC45Mik7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0xMzAsIC0xNiwgMjYwLCAzMiwgMTApO1xuICAgIGJnLmxpbmVTdHlsZSgyLCAweDM0ZDM5OSwgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLTEzMCwgLTE2LCAyNjAsIDMyLCAxMCk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAxMCwgMjMyLCA1LCAweDA2NGUzYikuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jYXRhbHlzdEJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoLTExNiwgMTAsIDIzMiwgNSwgMHgzNGQzOTkpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuY2F0YWx5c3RMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMywgJ0NBVEFMWVNUIEJPT1NUIDJcdTAwRDcgIDEyLjBzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNhN2YzZDAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuY2F0YWx5c3RCYW5uZXIuYWRkKFtiZywgYmFyQmcsIHRoaXMuY2F0YWx5c3RCYXJGaWxsLCB0aGlzLmNhdGFseXN0TGFiZWxdKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuIHx8IHRoaXMuaXNJZ25pdGluZykgcmV0dXJuO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG5cbiAgICAgIGNvbnN0IHRvdGFsRGlhbHMgPSB0aGlzLmRpYWxXaWRnZXRzLmxlbmd0aDtcbiAgICAgIGlmICh0b3RhbERpYWxzID09PSAwKSByZXR1cm47XG5cbiAgICAgIGlmIChldi5rZXkgPj0gJzEnICYmIGV2LmtleSA8PSAnNicpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gcGFyc2VJbnQoZXYua2V5LCAxMCkgLSAxO1xuICAgICAgICBpZiAoaWR4IDwgdG90YWxEaWFscykge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWREaWFsSWR4ID0gaWR4O1xuICAgICAgICAgIHRoaXMucmVmcmVzaERpYWxIaWdobGlnaHRzKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgICB0aGlzLnNlbGVjdGVkRGlhbElkeCA9ICh0aGlzLnNlbGVjdGVkRGlhbElkeCAtIDEgKyB0b3RhbERpYWxzKSAlIHRvdGFsRGlhbHM7XG4gICAgICAgIHRoaXMucmVmcmVzaERpYWxIaWdobGlnaHRzKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWREaWFsSWR4ID0gKHRoaXMuc2VsZWN0ZWREaWFsSWR4ICsgMSkgJSB0b3RhbERpYWxzO1xuICAgICAgICB0aGlzLnJlZnJlc2hEaWFsSGlnaGxpZ2h0cygpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd1VwJyB8fCBldi5rZXkgPT09ICcrJyB8fCBldi5rZXkgPT09ICc9Jykge1xuICAgICAgICBjb25zdCB3ID0gdGhpcy5kaWFsV2lkZ2V0c1t0aGlzLnNlbGVjdGVkRGlhbElkeF07XG4gICAgICAgIGlmICh3KSB0aGlzLmFkanVzdENvZWZmKHcuc2lkZSwgdy5pbmRleCwgMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93RG93bicgfHwgZXYua2V5ID09PSAnLScgfHwgZXYua2V5ID09PSAnXycpIHtcbiAgICAgICAgY29uc3QgdyA9IHRoaXMuZGlhbFdpZGdldHNbdGhpcy5zZWxlY3RlZERpYWxJZHhdO1xuICAgICAgICBpZiAodykgdGhpcy5hZGp1c3RDb2VmZih3LnNpZGUsIHcuaW5kZXgsIC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnICcgfHwgZXYua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlSWduaXRlUHJlc3NlZCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50UmVhY3Rpb24oKTogUmVhY3Rpb25EZWYge1xuICAgIHJldHVybiBSRUFDVElPTlNbdGhpcy5yZWFjdGlvbkluZGV4ICUgUkVBQ1RJT05TLmxlbmd0aF07XG4gIH1cblxuICBwcml2YXRlIGxvYWRSZWFjdGlvbihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yZWFjdGlvbkluZGV4ID0gaW5kZXggJSBSRUFDVElPTlMubGVuZ3RoO1xuICAgIGNvbnN0IHJ4biA9IHRoaXMuZ2V0Q3VycmVudFJlYWN0aW9uKCk7XG5cbiAgICB0aGlzLnJlYWN0YW50Q29lZmZzID0gcnhuLnJlYWN0YW50cy5tYXAoKG0pID0+IG0uc3RhcnRDb2VmZiA/PyAxKTtcbiAgICB0aGlzLnByb2R1Y3RDb2VmZnMgPSByeG4ucHJvZHVjdHMubWFwKChtKSA9PiBtLnN0YXJ0Q29lZmYgPz8gMSk7XG4gICAgdGhpcy5zZWxlY3RlZERpYWxJZHggPSAwO1xuICAgIHRoaXMuaXNJZ25pdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuYmFsYW5jZWRIb2xkVGltZXIgPSAwO1xuICAgIHRoaXMuaGFkU2V0dGxlZFNvdW5kID0gZmFsc2U7XG4gICAgdGhpcy5nZW5DaGFyZ2UgPSAwO1xuXG4gICAgLy8gVXBkYXRlIHRvcCByZWFjdGlvbiBiYWRnZVxuICAgIGNvbnN0IG51bURpc3BsYXkgPSB0aGlzLnJlYWN0aW9uSW5kZXggKyAxICsgdGhpcy5jeWNsZUNvdW50ICogUkVBQ1RJT05TLmxlbmd0aDtcbiAgICBjb25zdCB0b3RhbExhYmVsID0gdGhpcy5jeWNsZUNvdW50ID4gMCA/IGBNQVNURVIgIyR7bnVtRGlzcGxheX1gIDogYCR7dGhpcy5yZWFjdGlvbkluZGV4ICsgMX0vJHtSRUFDVElPTlMubGVuZ3RofWA7XG4gICAgdGhpcy5yZWFjdGlvbkJhZGdlVGV4dD8uc2V0VGV4dChgJHt0b3RhbExhYmVsfSAgXHUyMDIyICAke3J4bi5uYW1lLnRvVXBwZXJDYXNlKCl9ICAoJHtyeG4uY2F0ZWdvcnl9KWApO1xuXG4gICAgdGhpcy5yZWJ1aWxkRXF1YXRpb25Db25zb2xlKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVCYWxhbmNlKGZhbHNlKTtcbiAgICB0aGlzLnNldFN0YXR1c01lc3NhZ2UoJ0FkanVzdCB0aGUgYnJhc3MgY29lZmZpY2llbnRzIChuZXZlciBzdWJzY3JpcHRzISkgdW50aWwgYm90aCBjaGFtYmVycyBiYWxhbmNlLicsICcjZjBkZWMwJyk7XG4gICAgdGhpcy5sYXlvdXRDb25zb2xlKCk7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlDb2VmZmljaWVudHNFeHRlcm5hbChyZWFjdGFudHM6IG51bWJlcltdLCBwcm9kdWN0czogbnVtYmVyW10pOiB2b2lkIHtcbiAgICBjb25zdCByeG4gPSB0aGlzLmdldEN1cnJlbnRSZWFjdGlvbigpO1xuICAgIHRoaXMucmVhY3RhbnRDb2VmZnMgPSByeG4ucmVhY3RhbnRzLm1hcCgoXywgaSkgPT5cbiAgICAgIFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQocmVhY3RhbnRzW2ldID8/IDEpLCAxLCA5KVxuICAgICk7XG4gICAgdGhpcy5wcm9kdWN0Q29lZmZzID0gcnhuLnByb2R1Y3RzLm1hcCgoXywgaSkgPT5cbiAgICAgIFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQocHJvZHVjdHNbaV0gPz8gMSksIDEsIDkpXG4gICAgKTtcbiAgICB0aGlzLnN5bmNEaWFsVGV4dHMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZUJhbGFuY2UodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGFkanVzdENvZWZmKHNpZGU6ICdyZWFjdGFudCcgfCAncHJvZHVjdCcsIGlkeDogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNJZ25pdGluZyB8fCB0aGlzLmlzQ29tcGxldGVNb2RhbE9wZW4pIHJldHVybjtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcblxuICAgIGNvbnN0IGFyciA9IHNpZGUgPT09ICdyZWFjdGFudCcgPyB0aGlzLnJlYWN0YW50Q29lZmZzIDogdGhpcy5wcm9kdWN0Q29lZmZzO1xuICAgIGNvbnN0IHByZXYgPSBhcnJbaWR4XSA/PyAxO1xuICAgIGNvbnN0IG5leHQgPSBQaGFzZXIuTWF0aC5DbGFtcChwcmV2ICsgZGVsdGEsIDEsIDkpO1xuICAgIGlmIChuZXh0ID09PSBwcmV2KSByZXR1cm47XG5cbiAgICBhcnJbaWR4XSA9IG5leHQ7XG5cbiAgICAvLyBTcGluIHRoZSBwaHlzaWNhbCBicmFzcyBkaWFsIHdoZWVsIVxuICAgIGNvbnN0IHdpZGdldCA9IHRoaXMuZGlhbFdpZGdldHMuZmluZCgodykgPT4gdy5zaWRlID09PSBzaWRlICYmIHcuaW5kZXggPT09IGlkeCk7XG4gICAgaWYgKHdpZGdldCkge1xuICAgICAgdGhpcy5zZWxlY3RlZERpYWxJZHggPSB0aGlzLmRpYWxXaWRnZXRzLmluZGV4T2Yod2lkZ2V0KTtcbiAgICAgIHRoaXMucmVmcmVzaERpYWxIaWdobGlnaHRzKCk7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IHdpZGdldC53aGVlbC5hbmdsZSArIGRlbHRhICogMzY7XG4gICAgICBjb25zdCBzcGluRHVyID0gdGhpcy5jYXRhbHlzdFRpbWVyID4gMCA/IDc1IDogMTMwO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogd2lkZ2V0LndoZWVsLFxuICAgICAgICBhbmdsZTogdGFyZ2V0QW5nbGUsXG4gICAgICAgIGR1cmF0aW9uOiBzcGluRHVyLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogd2lkZ2V0LmNvZWZmVGV4dCxcbiAgICAgICAgc2NhbGVYOiAxLjI1LFxuICAgICAgICBzY2FsZVk6IDEuMjUsXG4gICAgICAgIGR1cmF0aW9uOiA3MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGF1ZGlvLnBsYXkodGhpcywgJ2RpYWxfY2xpY2snLCAwLjY1LCBkZWx0YSA+IDAgPyAxMTAgOiAtMTEwKTtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDEwKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNEaWFsVGV4dHMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZUJhbGFuY2UodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNEaWFsVGV4dHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMuZGlhbFdpZGdldHMpIHtcbiAgICAgIGNvbnN0IHZhbCA9XG4gICAgICAgIHcuc2lkZSA9PT0gJ3JlYWN0YW50J1xuICAgICAgICAgID8gKHRoaXMucmVhY3RhbnRDb2VmZnNbdy5pbmRleF0gPz8gMSlcbiAgICAgICAgICA6ICh0aGlzLnByb2R1Y3RDb2VmZnNbdy5pbmRleF0gPz8gMSk7XG4gICAgICB3LmNvZWZmVGV4dC5zZXRUZXh0KFN0cmluZyh2YWwpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hEaWFsSGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICB0aGlzLmRpYWxXaWRnZXRzLmZvckVhY2goKHcsIGlkeCkgPT4ge1xuICAgICAgdy5oaWdobGlnaHRSaW5nLmNsZWFyKCk7XG4gICAgICBpZiAoaWR4ID09PSB0aGlzLnNlbGVjdGVkRGlhbElkeCkge1xuICAgICAgICB3LmhpZ2hsaWdodFJpbmcubGluZVN0eWxlKDIuNSwgMHhmYmJmMjQsIDAuOSk7XG4gICAgICAgIHcuaGlnaGxpZ2h0UmluZy5zdHJva2VDaXJjbGUoMCwgMTQsIDM0KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQmFsYW5jZShhbmltYXRlUG9wOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcnhuID0gdGhpcy5nZXRDdXJyZW50UmVhY3Rpb24oKTtcbiAgICBjb25zdCByZXMgPSBldmFsdWF0ZUVxdWF0aW9uKHJ4biwgdGhpcy5yZWFjdGFudENvZWZmcywgdGhpcy5wcm9kdWN0Q29lZmZzKTtcbiAgICB0aGlzLmV2YWxSZXN1bHQgPSByZXM7XG5cbiAgICAvLyBSZWJ1aWxkIGF0b20gY2x1c3RlcnMgaW5zaWRlIGJvdGggZG9tZXNcbiAgICB0aGlzLnJlYnVpbGRDaGFtYmVyQXRvbXMoJ2xlZnQnLCByeG4ucmVhY3RhbnRzLCB0aGlzLnJlYWN0YW50Q29lZmZzLCBhbmltYXRlUG9wKTtcbiAgICB0aGlzLnJlYnVpbGRDaGFtYmVyQXRvbXMoJ3JpZ2h0JywgcnhuLnByb2R1Y3RzLCB0aGlzLnByb2R1Y3RDb2VmZnMsIGFuaW1hdGVQb3ApO1xuXG4gICAgLy8gUmVidWlsZCBwZXItZWxlbWVudCBBdG9tIExlZGdlciBwaWxsc1xuICAgIHRoaXMucmVidWlsZEF0b21MZWRnZXIocmVzKTtcblxuICAgIC8vIFVwZGF0ZSBJZ25pdGUgYnV0dG9uIHZpc3VhbHNcbiAgICB0aGlzLmRyYXdJZ25pdGVCdXR0b24ocmVzLmlzQmFsYW5jZWQpO1xuXG4gICAgaWYgKHJlcy5pc0JhbGFuY2VkKSB7XG4gICAgICBpZiAoIXRoaXMuaGFkU2V0dGxlZFNvdW5kKSB7XG4gICAgICAgIHRoaXMuaGFkU2V0dGxlZFNvdW5kID0gdHJ1ZTtcbiAgICAgICAgYXVkaW8ucGxheSh0aGlzLCAnc2NhbGVfc2V0dGxlJywgMC43Mik7XG4gICAgICB9XG4gICAgICB0aGlzLnNldFN0YXR1c01lc3NhZ2UoXG4gICAgICAgIHJlcy5pc1JlZHVjZWRcbiAgICAgICAgICA/ICdFUVVJTElCUklVTSBSRUFDSEVEISBJZ25pdGluZyByZWFjdG9yLi4uJ1xuICAgICAgICAgIDogJ0JBTEFOQ0VEISAoVGlwOiBsb3dlc3QgcmF0aW8gZ2l2ZXMgYSBQdXJlIFJhdGlvIEJvbnVzISknLFxuICAgICAgICAnI2ZkZTA0NydcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFkU2V0dGxlZFNvdW5kID0gZmFsc2U7XG4gICAgICB0aGlzLmJhbGFuY2VkSG9sZFRpbWVyID0gMDtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQ2hhbWJlckF0b21zKFxuICAgIHNpZGU6ICdsZWZ0JyB8ICdyaWdodCcsXG4gICAgbW9sZWN1bGVzOiBNb2xlY3VsZURlZltdLFxuICAgIGNvZWZmczogbnVtYmVyW10sXG4gICAgYW5pbWF0ZVBvcDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSBzaWRlID09PSAnbGVmdCcgPyB0aGlzLmxlZnRBdG9tc0NvbnRhaW5lciA6IHRoaXMucmlnaHRBdG9tc0NvbnRhaW5lcjtcbiAgICBpZiAoIWNvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgY29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBsaXN0OiBGbG9hdGluZ0F0b21bXSA9IFtdO1xuXG4gICAgLy8gRXhwYW5kIGFsbCBtb2xlY3VsZSBpbnN0YW5jZXMgdG8gcGxhY2UgY2xlYW5seSBpbnNpZGUgdGhlIGRvbWUgaW50ZXJpb3JcbiAgICBjb25zdCBpbnN0YW5jZXM6IE1vbGVjdWxlRGVmW10gPSBbXTtcbiAgICBtb2xlY3VsZXMuZm9yRWFjaCgobSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjb3VudCA9IGNvZWZmc1tpZHhdID8/IDE7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IGNvdW50OyBrKyspIHtcbiAgICAgICAgaW5zdGFuY2VzLnB1c2gobSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCB0b3RhbE1vbHMgPSBpbnN0YW5jZXMubGVuZ3RoO1xuICAgIC8vIEFycmFuZ2UgY2x1c3RlcnMgaW4gYSBuZWF0IGRvbWUtc2hhcGVkIGdyaWQgaW5zaWRlIFstMTEwLi4xMTAsIC03Mi4uMjJdXG4gICAgY29uc3QgY29scyA9IE1hdGgubWluKDQsIE1hdGgubWF4KDEsIE1hdGguY2VpbChNYXRoLnNxcnQodG90YWxNb2xzICogMS40KSkpKTtcbiAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKHRvdGFsTW9scyAvIGNvbHMpO1xuICAgIGNvbnN0IGNsdXN0ZXJTY2FsZSA9XG4gICAgICB0b3RhbE1vbHMgPD0gMyA/IDAuNjIgOiB0b3RhbE1vbHMgPD0gNiA/IDAuNSA6IHRvdGFsTW9scyA8PSAxMCA/IDAuNDEgOiAwLjM0O1xuXG4gICAgY29uc3QgdXNhYmxlVyA9IDIwMDtcbiAgICBjb25zdCB1c2FibGVIID0gODg7XG5cbiAgICBpbnN0YW5jZXMuZm9yRWFjaCgobW9sLCBtSWR4KSA9PiB7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKG1JZHggLyBjb2xzKTtcbiAgICAgIGNvbnN0IGNvbCA9IG1JZHggJSBjb2xzO1xuICAgICAgY29uc3QgaXRlbXNJblJvdyA9IHJvdyA9PT0gcm93cyAtIDEgPyB0b3RhbE1vbHMgLSByb3cgKiBjb2xzIDogY29scztcblxuICAgICAgLy8gTmFycm93ZXIgd2lkdGggbmVhciB0aGUgY3VydmVkIHRvcCBvZiB0aGUgZG9tZVxuICAgICAgY29uc3Qgcm93Tm9ybSA9IHJvd3MgPiAxID8gcm93IC8gKHJvd3MgLSAxKSA6IDAuNjtcbiAgICAgIGNvbnN0IHJvd1dpZHRoRmFjdG9yID0gMC42OCArIDAuMzIgKiByb3dOb3JtO1xuICAgICAgY29uc3Qgc3BhY2luZ1ggPSBpdGVtc0luUm93ID4gMSA/ICh1c2FibGVXICogcm93V2lkdGhGYWN0b3IpIC8gKGl0ZW1zSW5Sb3cgLSAxKSA6IDA7XG4gICAgICBjb25zdCBjeCA9IGl0ZW1zSW5Sb3cgPiAxID8gLTAuNSAqIHVzYWJsZVcgKiByb3dXaWR0aEZhY3RvciArIGNvbCAqIHNwYWNpbmdYIDogMDtcbiAgICAgIGNvbnN0IGN5ID0gcm93cyA+IDEgPyAtNTQgKyByb3dOb3JtICogdXNhYmxlSCA6IC0xNDtcblxuICAgICAgLy8gQ29sbGVjdCBpbmRpdmlkdWFsIGF0b21zIG9mIHRoaXMgbW9sZWN1bGUgKGNhcCB2aXN1YWwgYXRvbXMgcGVyIGdpYW50IGdsdWNvc2UgbW9sZWN1bGUgY2xlYW5seSlcbiAgICAgIGNvbnN0IGF0b21MaXN0OiBFbGVtZW50U3ltYm9sW10gPSBbXTtcbiAgICAgIGZvciAoY29uc3Qgc2VnIG9mIG1vbC5zZWdtZW50cykge1xuICAgICAgICBjb25zdCB2aXN1YWxDb3VudCA9IHNlZy5jb3VudCA+IDYgPyA2IDogc2VnLmNvdW50O1xuICAgICAgICBmb3IgKGxldCBhID0gMDsgYSA8IHZpc3VhbENvdW50OyBhKyspIHtcbiAgICAgICAgICBhdG9tTGlzdC5wdXNoKHNlZy5zeW1ib2wpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBQdXQgdGhlIGhlYXZpZXN0L2NlbnRyYWwgYXRvbSBmaXJzdCBzbyBlLmcuIE8gc2l0cyBhdCBjZW50ZXIgb2YgSDJPIGFuZCBDIGF0IGNlbnRlciBvZiBDSDRcbiAgICAgIGF0b21MaXN0LnNvcnQoKGEsIGIpID0+IEVMRU1FTlRTW2JdLmF0b21pY01hc3MgLSBFTEVNRU5UU1thXS5hdG9taWNNYXNzKTtcblxuICAgICAgLy8gQXJyYW5nZSBhdG9tcyBpbiBhIHRpZ2h0IGJvbmRlZCBjbHVzdGVyIGFyb3VuZCAoY3gsIGN5KVxuICAgICAgY29uc3QgYm9uZFJhZGl1cyA9IChhdG9tTGlzdC5sZW5ndGggPD0gMiA/IDE0IDogYXRvbUxpc3QubGVuZ3RoIDw9IDQgPyAxOSA6IDIyKSAqIGNsdXN0ZXJTY2FsZSAqIDEuNDU7XG4gICAgICBhdG9tTGlzdC5mb3JFYWNoKChzeW0sIGFJZHgpID0+IHtcbiAgICAgICAgbGV0IGF4ID0gY3g7XG4gICAgICAgIGxldCBheSA9IGN5O1xuICAgICAgICBpZiAoYXRvbUxpc3QubGVuZ3RoID09PSAyKSB7XG4gICAgICAgICAgYXggPSBjeCArIChhSWR4ID09PSAwID8gLWJvbmRSYWRpdXMgKiAwLjcyIDogYm9uZFJhZGl1cyAqIDAuNzIpO1xuICAgICAgICB9IGVsc2UgaWYgKGF0b21MaXN0Lmxlbmd0aCA9PT0gMykge1xuICAgICAgICAgIGlmIChhSWR4ID09PSAwKSB7XG4gICAgICAgICAgICBheCA9IGN4O1xuICAgICAgICAgICAgYXkgPSBjeSArIDMgKiBjbHVzdGVyU2NhbGU7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IGFuZyA9IGFJZHggPT09IDEgPyAtTWF0aC5QSSAqIDAuNzggOiAtTWF0aC5QSSAqIDAuMjI7XG4gICAgICAgICAgICBheCA9IGN4ICsgTWF0aC5jb3MoYW5nKSAqIGJvbmRSYWRpdXM7XG4gICAgICAgICAgICBheSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIGJvbmRSYWRpdXM7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGF0b21MaXN0Lmxlbmd0aCA+IDMpIHtcbiAgICAgICAgICBpZiAoYUlkeCA9PT0gMCAmJiBhdG9tTGlzdC5sZW5ndGggPD0gNSkge1xuICAgICAgICAgICAgYXggPSBjeDtcbiAgICAgICAgICAgIGF5ID0gY3k7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IHJpbmdDb3VudCA9IGF0b21MaXN0Lmxlbmd0aCA8PSA1ID8gYXRvbUxpc3QubGVuZ3RoIC0gMSA6IGF0b21MaXN0Lmxlbmd0aDtcbiAgICAgICAgICAgIGNvbnN0IHJpbmdJZHggPSBhdG9tTGlzdC5sZW5ndGggPD0gNSA/IGFJZHggLSAxIDogYUlkeDtcbiAgICAgICAgICAgIGNvbnN0IHRoZXRhID0gKHJpbmdJZHggLyByaW5nQ291bnQpICogTWF0aC5QSSAqIDIgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgICAgIGF4ID0gY3ggKyBNYXRoLmNvcyh0aGV0YSkgKiBib25kUmFkaXVzO1xuICAgICAgICAgICAgYXkgPSBjeSArIE1hdGguc2luKHRoZXRhKSAqIGJvbmRSYWRpdXM7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShheCwgYXksIGBhdG9tXyR7c3ltfWApO1xuICAgICAgICBjb25zdCBhdG9tSW5mbyA9IEVMRU1FTlRTW3N5bV07XG4gICAgICAgIGNvbnN0IHNpemVGYWN0b3IgPSAoYXRvbUluZm8ucmFkaXVzIC8gMTUpICogY2x1c3RlclNjYWxlO1xuICAgICAgICBzcC5zZXRTY2FsZShhbmltYXRlUG9wID8gc2l6ZUZhY3RvciAqIDAuMzUgOiBzaXplRmFjdG9yKTtcblxuICAgICAgICBpZiAoYW5pbWF0ZVBvcCkge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgICAgIHNjYWxlWDogc2l6ZUZhY3RvcixcbiAgICAgICAgICAgIHNjYWxlWTogc2l6ZUZhY3RvcixcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnRhaW5lci5hZGQoc3ApO1xuICAgICAgICBsaXN0LnB1c2goe1xuICAgICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgICAgYmFzZVg6IGF4LFxuICAgICAgICAgIGJhc2VZOiBheSxcbiAgICAgICAgICBwaGFzZTogbUlkeCAqIDEuMSArIGFJZHggKiAwLjY1LFxuICAgICAgICAgIGFtcDogMi4yICsgKGFJZHggJSAzKSAqIDAuNixcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGlmIChzaWRlID09PSAnbGVmdCcpIHtcbiAgICAgIHRoaXMubGVmdEF0b21zID0gbGlzdDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yaWdodEF0b21zID0gbGlzdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRBdG9tTGVkZ2VyKHJlczogQmFsYW5jZUV2YWx1YXRpb24pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGVkZ2VyQ29udGFpbmVyKSByZXR1cm47XG4gICAgdGhpcy5sZWRnZXJDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgcGlsbFcgPSB0aGlzLmNvbXBhY3RNb2RlID8gMTI4IDogMTU0O1xuICAgIGNvbnN0IHBpbGxIID0gdGhpcy5jb21wYWN0TW9kZSA/IDMyIDogMzg7XG4gICAgY29uc3QgZ2FwID0gdGhpcy5jb21wYWN0TW9kZSA/IDggOiAxMjtcbiAgICBjb25zdCB0b3RhbFcgPSByZXMuZWxlbWVudHMubGVuZ3RoICogcGlsbFcgKyBNYXRoLm1heCgwLCByZXMuZWxlbWVudHMubGVuZ3RoIC0gMSkgKiBnYXA7XG4gICAgY29uc3Qgc3RhcnRYID0gLXRvdGFsVyAqIDAuNSArIHBpbGxXICogMC41O1xuXG4gICAgcmVzLmVsZW1lbnRzLmZvckVhY2goKGVsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHB4ID0gc3RhcnRYICsgaWR4ICogKHBpbGxXICsgZ2FwKTtcbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLmFkZC5jb250YWluZXIocHgsIDApO1xuXG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiZy5maWxsU3R5bGUoZWwuYmFsYW5jZWQgPyAweDE2MzIyMiA6IDB4MjYxYzE1LCAwLjk0KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgKiAwLjUsIC1waWxsSCAqIDAuNSwgcGlsbFcsIHBpbGxILCAxMCk7XG4gICAgICBiZy5saW5lU3R5bGUoMi4yLCBlbC5iYWxhbmNlZCA/IDB4NGFkZTgwIDogMHhkOTliMmUsIDEpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBpbGxXICogMC41LCAtcGlsbEggKiAwLjUsIHBpbGxXLCBwaWxsSCwgMTApO1xuXG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5pbWFnZSgtcGlsbFcgKiAwLjUgKyAxOSwgMCwgYGF0b21fJHtlbC5zeW1ib2x9YCkuc2V0U2NhbGUodGhpcy5jb21wYWN0TW9kZSA/IDAuMzYgOiAwLjQyKTtcblxuICAgICAgY29uc3QgY21wU3ltYm9sID0gZWwuYmFsYW5jZWQgPyAnPScgOiAnXHUyMjYwJztcbiAgICAgIGNvbnN0IHN0YXR1c01hcmsgPSBlbC5iYWxhbmNlZCA/ICcgXHUyNzEzJyA6ICcnO1xuICAgICAgY29uc3QgY291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMTIsIDAsIGAke2VsLnN5bWJvbH06ICR7ZWwubGVmdH0gJHtjbXBTeW1ib2x9ICR7ZWwucmlnaHR9JHtzdGF0dXNNYXJrfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiB0aGlzLmNvbXBhY3RNb2RlID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiBlbC5iYWxhbmNlZCA/ICcjODZlZmFjJyA6ICcjZmRlNjhhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBwaWxsLmFkZChbYmcsIGRvdCwgY291bnRUZXh0XSk7XG4gICAgICB0aGlzLmxlZGdlckNvbnRhaW5lciEuYWRkKHBpbGwpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkRXF1YXRpb25Db25zb2xlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jb25zb2xlQ29udGFpbmVyKSByZXR1cm47XG5cbiAgICAvLyBEZXN0cm95IHByZXZpb3VzIGR5bmFtaWMgaXRlbXNcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5kaWFsV2lkZ2V0cykge1xuICAgICAgdy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmRpYWxXaWRnZXRzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5jb25zb2xlU3RhdGljSXRlbXMpIHtcbiAgICAgIGl0ZW0uZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNvbnNvbGVTdGF0aWNJdGVtcyA9IFtdO1xuXG4gICAgaWYgKHRoaXMuaWduaXRlQnRuKSB7XG4gICAgICB0aGlzLmlnbml0ZUJ0bi5kZXN0cm95KCk7XG4gICAgICB0aGlzLmlnbml0ZUJ0biA9IHVuZGVmaW5lZDtcbiAgICB9XG5cbiAgICBjb25zdCByeG4gPSB0aGlzLmdldEN1cnJlbnRSZWFjdGlvbigpO1xuXG4gICAgLy8gQ3JlYXRlIGRpYWwgd2lkZ2V0cyBmb3IgcmVhY3RhbnRzXG4gICAgcnhuLnJlYWN0YW50cy5mb3JFYWNoKChtb2wsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdyA9IHRoaXMuY3JlYXRlRGlhbFdpZGdldCgncmVhY3RhbnQnLCBpZHgsIG1vbCk7XG4gICAgICB0aGlzLmRpYWxXaWRnZXRzLnB1c2godyk7XG4gICAgICB0aGlzLmNvbnNvbGVDb250YWluZXIhLmFkZCh3LmNvbnRhaW5lcik7XG5cbiAgICAgIGlmIChpZHggPCByeG4ucmVhY3RhbnRzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgY29uc3QgcGx1cyA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwgJysnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2Q5YTQ0MScsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHRoaXMuY29uc29sZVN0YXRpY0l0ZW1zLnB1c2gocGx1cyk7XG4gICAgICAgIHRoaXMuY29uc29sZUNvbnRhaW5lciEuYWRkKHBsdXMpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVhY3Rpb24gYXJyb3cgXHUyMTkyXG4gICAgY29uc3QgYXJyb3cgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjE5MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlMjlmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jb25zb2xlU3RhdGljSXRlbXMucHVzaChhcnJvdyk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyIS5hZGQoYXJyb3cpO1xuXG4gICAgLy8gQ3JlYXRlIGRpYWwgd2lkZ2V0cyBmb3IgcHJvZHVjdHNcbiAgICByeG4ucHJvZHVjdHMuZm9yRWFjaCgobW9sLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLmNyZWF0ZURpYWxXaWRnZXQoJ3Byb2R1Y3QnLCBpZHgsIG1vbCk7XG4gICAgICB0aGlzLmRpYWxXaWRnZXRzLnB1c2godyk7XG4gICAgICB0aGlzLmNvbnNvbGVDb250YWluZXIhLmFkZCh3LmNvbnRhaW5lcik7XG5cbiAgICAgIGlmIChpZHggPCByeG4ucHJvZHVjdHMubGVuZ3RoIC0gMSkge1xuICAgICAgICBjb25zdCBwbHVzID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCAnKycsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZDlhNDQxJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgdGhpcy5jb25zb2xlU3RhdGljSXRlbXMucHVzaChwbHVzKTtcbiAgICAgICAgdGhpcy5jb25zb2xlQ29udGFpbmVyIS5hZGQocGx1cyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBUYWN0aWxlIEJyYXNzIElHTklURSBidXR0b25cbiAgICB0aGlzLmlnbml0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmlnbml0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmlnbml0ZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdJR05JVEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnIzFmMTMwOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaWduaXRlSGl0ID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDEzNCwgNjIpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBpZ25pdGVIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5oYW5kbGVJZ25pdGVQcmVzc2VkKCkpO1xuICAgIHRoaXMuaWduaXRlQnRuLmFkZChbdGhpcy5pZ25pdGVCZywgdGhpcy5pZ25pdGVMYWJlbCwgaWduaXRlSGl0XSk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLmFkZCh0aGlzLmlnbml0ZUJ0bik7XG5cbiAgICB0aGlzLmRyYXdJZ25pdGVCdXR0b24oZmFsc2UpO1xuICAgIHRoaXMucmVmcmVzaERpYWxIaWdobGlnaHRzKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZURpYWxXaWRnZXQoXG4gICAgc2lkZTogJ3JlYWN0YW50JyB8ICdwcm9kdWN0JyxcbiAgICBpbmRleDogbnVtYmVyLFxuICAgIG1vbDogTW9sZWN1bGVEZWZcbiAgKTogRGlhbFdpZGdldCB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIEZvcm11bGEgbGFiZWwgYWJvdmUgZGlhbCAoc3Vic2NyaXB0cyBjbGVhcmx5IGxvY2tlZCEpXG4gICAgY29uc3QgZm9ybXVsYVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTM0LCBmb3JtYXRGb3JtdWxhKG1vbCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhlYmQyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFjMTIwYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBCcmFzcyBkaWFsIHdoZWVsXG4gICAgY29uc3Qgd2hlZWwgPSB0aGlzLmFkZC5pbWFnZSgwLCAxNCwgJ2JyYXNzX2RpYWwnKS5zZXRPcmlnaW4oMC41KS5zZXRTY2FsZSgwLjI0NSk7XG4gICAgY29uc3QgaGlnaGxpZ2h0UmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBEYXJrIGNlbnRlciBiYWNraW5nIGZvciBjcmlzcCBjb2VmZmljaWVudCBjb250cmFzdFxuICAgIGNvbnN0IGNlbnRlckRpc2MgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMTQsIDE5LCAweDFjMTMwYywgMC45NCkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhlNWI5NjIpO1xuXG4gICAgY29uc3QgY29lZmYgPVxuICAgICAgc2lkZSA9PT0gJ3JlYWN0YW50J1xuICAgICAgICA/ICh0aGlzLnJlYWN0YW50Q29lZmZzW2luZGV4XSA/PyAxKVxuICAgICAgICA6ICh0aGlzLnByb2R1Y3RDb2VmZnNbaW5kZXhdID8/IDEpO1xuICAgIGNvbnN0IGNvZWZmVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxNCwgU3RyaW5nKGNvZWZmKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEludGVyYWN0aXZlIHdoZWVsIHpvbmUgKHRhcCB0byArMSwgdmVydGljYWwgZHJhZywgbW91c2Ugd2hlZWwpXG4gICAgY29uc3Qgd2hlZWxab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDE0LCA1OCwgNTgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCB3aWRnZXQ6IERpYWxXaWRnZXQgPSB7XG4gICAgICBzaWRlLFxuICAgICAgaW5kZXgsXG4gICAgICBjb250YWluZXI6IGMsXG4gICAgICB3aGVlbCxcbiAgICAgIGNvZWZmVGV4dCxcbiAgICAgIGZvcm11bGFUZXh0LFxuICAgICAgbWludXNCdG46IHRoaXMuY3JlYXRlU3RlcEJ1dHRvbigtNTAsIDE0LCAnXHUyMjEyJywgKCkgPT4gdGhpcy5hZGp1c3RDb2VmZihzaWRlLCBpbmRleCwgLTEpKSxcbiAgICAgIHBsdXNCdG46IHRoaXMuY3JlYXRlU3RlcEJ1dHRvbig1MCwgMTQsICcrJywgKCkgPT4gdGhpcy5hZGp1c3RDb2VmZihzaWRlLCBpbmRleCwgMSkpLFxuICAgICAgaGlnaGxpZ2h0UmluZyxcbiAgICAgIGRyYWdTdGFydFk6IG51bGwsXG4gICAgICBkcmFnQWNjdW06IDAsXG4gICAgfTtcblxuICAgIHdoZWVsWm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHdpZGdldC5kcmFnU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgd2lkZ2V0LmRyYWdBY2N1bSA9IDA7XG4gICAgICB0aGlzLnNlbGVjdGVkRGlhbElkeCA9IHRoaXMuZGlhbFdpZGdldHMuaW5kZXhPZih3aWRnZXQpO1xuICAgICAgdGhpcy5yZWZyZXNoRGlhbEhpZ2hsaWdodHMoKTtcbiAgICB9KTtcblxuICAgIHdoZWVsWm9uZS5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghcG9pbnRlci5pc0Rvd24gfHwgd2lkZ2V0LmRyYWdTdGFydFkgPT09IG51bGwpIHJldHVybjtcbiAgICAgIGNvbnN0IGR5ID0gd2lkZ2V0LmRyYWdTdGFydFkgLSBwb2ludGVyLnk7XG4gICAgICBjb25zdCBzdGVwUHggPSAyMjtcbiAgICAgIGlmIChNYXRoLmFicyhkeSkgPj0gc3RlcFB4KSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC50cnVuYyhkeSAvIHN0ZXBQeCk7XG4gICAgICAgIHdpZGdldC5kcmFnU3RhcnRZIC09IHN0ZXBzICogc3RlcFB4O1xuICAgICAgICB3aWRnZXQuZHJhZ0FjY3VtICs9IE1hdGguYWJzKHN0ZXBzKTtcbiAgICAgICAgdGhpcy5hZGp1c3RDb2VmZihzaWRlLCBpbmRleCwgc3RlcHMgPiAwID8gMSA6IC0xKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdoZWVsWm9uZS5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKHdpZGdldC5kcmFnU3RhcnRZICE9PSBudWxsICYmIHdpZGdldC5kcmFnQWNjdW0gPT09IDApIHtcbiAgICAgICAgLy8gU2ltcGxlIHRhcCBvbiBkaWFsIGluY3JlbWVudHMgKHdyYXBwaW5nIDkgLT4gMSBmb3IgcXVpY2sgY3ljbGluZylcbiAgICAgICAgY29uc3QgYXJyID0gc2lkZSA9PT0gJ3JlYWN0YW50JyA/IHRoaXMucmVhY3RhbnRDb2VmZnMgOiB0aGlzLnByb2R1Y3RDb2VmZnM7XG4gICAgICAgIGNvbnN0IGN1ciA9IGFycltpbmRleF0gPz8gMTtcbiAgICAgICAgdGhpcy5hZGp1c3RDb2VmZihzaWRlLCBpbmRleCwgY3VyID49IDkgPyAtOCA6IDEpO1xuICAgICAgfVxuICAgICAgd2lkZ2V0LmRyYWdTdGFydFkgPSBudWxsO1xuICAgICAgd2lkZ2V0LmRyYWdBY2N1bSA9IDA7XG4gICAgfSk7XG5cbiAgICB3aGVlbFpvbmUub24oXG4gICAgICAnd2hlZWwnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2R4OiBudW1iZXIsIGRlbHRhWTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmIChkZWx0YVkgPCAwKSB0aGlzLmFkanVzdENvZWZmKHNpZGUsIGluZGV4LCAxKTtcbiAgICAgICAgZWxzZSBpZiAoZGVsdGFZID4gMCkgdGhpcy5hZGp1c3RDb2VmZihzaWRlLCBpbmRleCwgLTEpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICBjLmFkZChbXG4gICAgICBmb3JtdWxhVGV4dCxcbiAgICAgIHdoZWVsLFxuICAgICAgaGlnaGxpZ2h0UmluZyxcbiAgICAgIGNlbnRlckRpc2MsXG4gICAgICBjb2VmZlRleHQsXG4gICAgICB3aGVlbFpvbmUsXG4gICAgICB3aWRnZXQubWludXNCdG4sXG4gICAgICB3aWRnZXQucGx1c0J0bixcbiAgICBdKTtcblxuICAgIHJldHVybiB3aWRnZXQ7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVN0ZXBCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBzeW1ib2w6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChwcmVzc2VkOiBib29sZWFuKSA9PiB7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgYmcuZmlsbFN0eWxlKHByZXNzZWQgPyAweGY1Yjk0MiA6IDB4M2IyYTFiLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMjAsIC0yMiwgNDAsIDQ0LCAxMCk7XG4gICAgICBiZy5saW5lU3R5bGUoMiwgMHhkNGEyNGMsIDEpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLTIwLCAtMjIsIDQwLCA0NCwgMTApO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEsIHN5bWJvbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmY2U4YmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIDQ0eDQ0IGNvbWZvcnRhYmxlIHRvdWNoIHRhcmdldFxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCA0NCwgNDgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgZHJhdyh0cnVlKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IGRyYXcoZmFsc2UpKTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG5cbiAgICBidG4uYWRkKFtiZywgbGJsLCBoaXRdKTtcbiAgICByZXR1cm4gYnRuO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SWduaXRlQnV0dG9uKHJlYWR5OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlnbml0ZUJnIHx8ICF0aGlzLmlnbml0ZUxhYmVsKSByZXR1cm47XG4gICAgdGhpcy5pZ25pdGVCZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSAxMjg7XG4gICAgY29uc3QgaCA9IDU4O1xuICAgIHRoaXMuaWduaXRlQmcuZmlsbFN0eWxlKHJlYWR5ID8gMHhmNWI5NDIgOiAweDRiM2IyYywgMSk7XG4gICAgdGhpcy5pZ25pdGVCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICB0aGlzLmlnbml0ZUJnLmxpbmVTdHlsZSgzLCByZWFkeSA/IDB4ZmZmM2M0IDogMHhhNjdjM2MsIDEpO1xuICAgIHRoaXMuaWduaXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICBpZiAocmVhZHkpIHtcbiAgICAgIHRoaXMuaWduaXRlQmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjIyKTtcbiAgICAgIHRoaXMuaWduaXRlQmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDUsIC1oIC8gMiArIDQsIHcgLSAxMCwgaCAqIDAuMzgsIDcpO1xuICAgIH1cbiAgICB0aGlzLmlnbml0ZUxhYmVsLnNldENvbG9yKHJlYWR5ID8gJyMxZjEzMDgnIDogJyNlNWQ1YmMnKTtcbiAgICB0aGlzLmlnbml0ZUxhYmVsLnNldFRleHQocmVhZHkgPyAnSUdOSVRFIScgOiAnVEVTVCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVJZ25pdGVQcmVzc2VkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzSWduaXRpbmcgfHwgdGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuIHx8ICF0aGlzLmV2YWxSZXN1bHQpIHJldHVybjtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcblxuICAgIGlmICh0aGlzLmV2YWxSZXN1bHQuaXNCYWxhbmNlZCkge1xuICAgICAgdGhpcy50cmlnZ2VySWduaXRpb24oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVsYXhpbmcsIGhhcm1sZXNzIHN0ZWFtIGhpc3Mgd2l0aCB6ZXJvIHBlbmFsdHkgKyBmcmllbmRseSBoaW50IVxuICAgICAgYXVkaW8ucGxheSh0aGlzLCAnc3RlYW1faGlzcycsIDAuNik7XG4gICAgICB0aGlzLnNwYXduU3RlYW1QdWZmKHRoaXMuZXZhbFJlc3VsdC50aWx0VGFyZ2V0IDw9IDAgPyAnbGVmdCcgOiAncmlnaHQnKTtcbiAgICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZSh0aGlzLmV2YWxSZXN1bHQuaGludCwgJyNmZGU2OGEnKTtcblxuICAgICAgLy8gR2VudGxlIHdvYmJsZSBvbiBzY2FsZSBiZWFtXG4gICAgICB0aGlzLmJlYW1BbmdWZWwgKz0gKHRoaXMuZXZhbFJlc3VsdC50aWx0VGFyZ2V0IDw9IDAgPyAtMSA6IDEpICogMC41NTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJJZ25pdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0lnbml0aW5nIHx8ICF0aGlzLmV2YWxSZXN1bHQpIHJldHVybjtcbiAgICB0aGlzLmlzSWduaXRpbmcgPSB0cnVlO1xuICAgIGNvbnN0IHJ4biA9IHRoaXMuZ2V0Q3VycmVudFJlYWN0aW9uKCk7XG5cbiAgICBhdWRpby5wbGF5KHRoaXMsICdpZ25pdGVfY2hpbWUnLCAwLjc4KTtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKFsyMCwgNDAsIDMwXSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2NvcmUgJiBTdHJlYWsgY2FsY3VsYXRpb25cbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGNvbnN0IGJhc2VQb2ludHMgPSAxMDAgKiByeG4udGllcjtcbiAgICBjb25zdCByZWR1Y2VkQm9udXMgPSB0aGlzLmV2YWxSZXN1bHQuaXNSZWR1Y2VkID8gNTAgOiAwO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4oMjAwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDI1KTtcbiAgICBjb25zdCBtdWx0ID0gdGhpcy5jYXRhbHlzdFRpbWVyID4gMCA/IDIgOiAxO1xuICAgIGNvbnN0IGVhcm5lZCA9IChiYXNlUG9pbnRzICsgcmVkdWNlZEJvbnVzICsgc3RyZWFrQm9udXMpICogbXVsdDtcbiAgICB0aGlzLnNjb3JlICs9IGVhcm5lZDtcblxuICAgIC8vIFVwZGF0ZSBwZXJzaXN0ZW50IHJlY29yZHNcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICB0aGlzLnNhdmVEYXRhLnJlYWN0aW9uc0NvbXBsZXRlZCArPSAxO1xuXG4gICAgLy8gQ2hlY2sgbmV3bHkgdW5sb2NrZWQgYnJhc3MgY2hlbWlzdCBwaW5zXG4gICAgbGV0IG5ld2x5VW5sb2NrZWRQaW46IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGZvciAoY29uc3QgcGluIG9mIEJSQVNTX1BJTlMpIHtcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+PSBwaW4uc3RyZWFrUmVxdWlyZWQgJiYgIXRoaXMuc2F2ZURhdGEudW5sb2NrZWRQaW5zLmluY2x1ZGVzKHBpbi5pZCkpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpbnMucHVzaChwaW4uaWQpO1xuICAgICAgICBuZXdseVVubG9ja2VkUGluID0gcGluLm5hbWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgc2F2ZUdhbWVEYXRhKHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSk7XG4gICAgdGhpcy51cGRhdGVUb3BIdWRWYWx1ZXMoKTtcbiAgICB0aGlzLnJlZnJlc2hBcHJvblBpbnMoKTtcblxuICAgIC8vIENlbGVicmF0b3J5IG1lc3NhZ2VcbiAgICBjb25zdCBib251c05vdGUgPSBuZXdseVVubG9ja2VkUGluXG4gICAgICA/IGBcdTI2MDUgVU5MT0NLRUQgJHtuZXdseVVubG9ja2VkUGluLnRvVXBwZXJDYXNlKCl9ISAgKyR7ZWFybmVkfSBwdHNgXG4gICAgICA6IGArJHtlYXJuZWR9IHB0cyR7bXVsdCA+IDEgPyAnICgyXHUwMEQ3IENBVEFMWVNUISknIDogJyd9ICBcdTIwMTQgICR7cnhuLmZsYXZvcn1gO1xuICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZShib251c05vdGUsICcjZmVmMDhhJyk7XG5cbiAgICBpZiAobmV3bHlVbmxvY2tlZFBpbikge1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDM1MCwgKCkgPT4gYXVkaW8ucGxheSh0aGlzLCAncGluX3VubG9jaycsIDAuOCkpO1xuICAgIH1cblxuICAgIC8vIEdvbGRlbiBlbmVyZ3kgc3VyZ2UgcGFydGljbGVzIGZyb20gYm90aCBkb21lcyB0byB0aGUgbGFiIGdlbmVyYXRvclxuICAgIHRoaXMuc3Bhd25JZ25pdGlvbkdvbGRlblN1cmdlKCk7XG5cbiAgICAvLyBIYXBweSBvcGVyYXRvciBob3BcbiAgICBpZiAodGhpcy5vcGVyYXRvcikge1xuICAgICAgY29uc3Qgb3JpZ1kgPSB0aGlzLm9wZXJhdG9yLnk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLm9wZXJhdG9yLFxuICAgICAgICB5OiBvcmlnWSAtIDE0LFxuICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFN1cmdlIGdlbmVyYXRvciBnbG93XG4gICAgdGhpcy5nZW5DaGFyZ2UgPSAxLjA7XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuXG4gICAgLy8gQWR2YW5jZSBhZnRlciB3YXJtIGdvbGRlbiBiZWF0XG4gICAgY29uc3QgYWR2YW5jZURlbGF5ID0gdGhpcy5jYXRhbHlzdFRpbWVyID4gMCA/IDEyNTAgOiAxNjUwO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChhZHZhbmNlRGVsYXksICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5yZWFjdGlvbkluZGV4ICsgMSA+PSBSRUFDVElPTlMubGVuZ3RoICYmIHRoaXMuY3ljbGVDb3VudCA9PT0gMCkge1xuICAgICAgICB0aGlzLnNob3dTaGlmdENvbXBsZXRlTW9kYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmICh0aGlzLnJlYWN0aW9uSW5kZXggKyAxID49IFJFQUNUSU9OUy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLmN5Y2xlQ291bnQgKz0gMTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmxvYWRSZWFjdGlvbigodGhpcy5yZWFjdGlvbkluZGV4ICsgMSkgJSBSRUFDVElPTlMubGVuZ3RoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdGVhbVB1ZmYoc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0Jyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5meExheWVyKSByZXR1cm47XG4gICAgY29uc3QgcGFuID0gc2lkZSA9PT0gJ2xlZnQnID8gdGhpcy5sZWZ0UGFuQ29udGFpbmVyIDogdGhpcy5yaWdodFBhbkNvbnRhaW5lcjtcbiAgICBpZiAoIXBhbikgcmV0dXJuO1xuXG4gICAgY29uc3QgdmFsdmVPZmZzZXRzID0gWy0xNTUgKiB0aGlzLnBhblNjYWxlLCAxNTUgKiB0aGlzLnBhblNjYWxlXTtcbiAgICBmb3IgKGNvbnN0IHZ4IG9mIHZhbHZlT2Zmc2V0cykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgcHVmZiA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKHBhbi54ICsgdngsIHBhbi55ICsgOCAqIHRoaXMucGFuU2NhbGUsICdmeF9zdGVhbScpXG4gICAgICAgICAgLnNldFNjYWxlKDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4yMilcbiAgICAgICAgICAuc2V0QWxwaGEoMC43NSk7XG4gICAgICAgIHRoaXMuZnhMYXllci5hZGQocHVmZik7XG5cbiAgICAgICAgY29uc3QgZGlyID0gdnggPCAwID8gLTEgOiAxO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHB1ZmYsXG4gICAgICAgICAgeDogcHVmZi54ICsgZGlyICogKDI4ICsgTWF0aC5yYW5kb20oKSAqIDQ0KSxcbiAgICAgICAgICB5OiBwdWZmLnkgLSAoMjYgKyBNYXRoLnJhbmRvbSgpICogNDIpLFxuICAgICAgICAgIHNjYWxlWDogMS4xNSxcbiAgICAgICAgICBzY2FsZVk6IDEuMTUsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDU1MCArIE1hdGgucmFuZG9tKCkgKiAyNTAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHB1ZmYuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduSWduaXRpb25Hb2xkZW5TdXJnZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZnhMYXllciB8fCAhdGhpcy5sZWZ0UGFuQ29udGFpbmVyIHx8ICF0aGlzLnJpZ2h0UGFuQ29udGFpbmVyKSByZXR1cm47XG4gICAgY29uc3QgZ2VuWCA9IHRoaXMuZ2VuZXJhdG9yID8gdGhpcy5nZW5lcmF0b3IueCA6IHRoaXMudmlld1cgKiAwLjg4O1xuICAgIGNvbnN0IGdlblkgPSB0aGlzLmdlbmVyYXRvciA/IHRoaXMuZ2VuZXJhdG9yLnkgLSAyMjAgKiB0aGlzLmdlbmVyYXRvci5zY2FsZVkgOiB0aGlzLnZpZXdIICogMC41O1xuXG4gICAgY29uc3Qgb3JpZ2lucyA9IFtcbiAgICAgIHsgeDogdGhpcy5sZWZ0UGFuQ29udGFpbmVyLngsIHk6IHRoaXMubGVmdFBhbkNvbnRhaW5lci55IC0gMjQgfSxcbiAgICAgIHsgeDogdGhpcy5yaWdodFBhbkNvbnRhaW5lci54LCB5OiB0aGlzLnJpZ2h0UGFuQ29udGFpbmVyLnkgLSAyNCB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IG9yaWcgb2Ygb3JpZ2lucykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHNwYXJrID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UoXG4gICAgICAgICAgICBvcmlnLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01MCwgNTApLFxuICAgICAgICAgICAgb3JpZy55ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNDAsIDIwKSxcbiAgICAgICAgICAgICdmeF9nbG93J1xuICAgICAgICAgIClcbiAgICAgICAgICAuc2V0U2NhbGUoMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjIyKVxuICAgICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAgIC5zZXRBbHBoYSgwLjk1KTtcbiAgICAgICAgdGhpcy5meExheWVyLmFkZChzcGFyayk7XG5cbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzcGFyayxcbiAgICAgICAgICB4OiBnZW5YICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjIsIDIyKSxcbiAgICAgICAgICB5OiBnZW5ZICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjQsIDI0KSxcbiAgICAgICAgICBzY2FsZVg6IDAuMDgsXG4gICAgICAgICAgc2NhbGVZOiAwLjA4LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiA2MjAgKyBNYXRoLnJhbmRvbSgpICogMzgwLFxuICAgICAgICAgIGRlbGF5OiBpICogMzUsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3BhcmsuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2F0YWx5c3REcm9wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNhdGFseXN0IHx8ICF0aGlzLmZ4TGF5ZXIgfHwgdGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuKSByZXR1cm47XG5cbiAgICBjb25zdCBmcm9tTGVmdCA9IE1hdGgucmFuZG9tKCkgPCAwLjU7XG4gICAgY29uc3Qgc3RhcnRYID0gZnJvbUxlZnQgPyB0aGlzLnZpZXdXICogMC4yIDogdGhpcy52aWV3VyAqIDAuODtcbiAgICBjb25zdCBlbmRYID0gZnJvbUxlZnQgPyB0aGlzLnZpZXdXICogMC43OCA6IHRoaXMudmlld1cgKiAwLjIyO1xuICAgIGNvbnN0IGJhc2VZID0gTWF0aC5tYXgoMTIyLCB0aGlzLnZpZXdIICogMC4yMik7XG5cbiAgICBjb25zdCBjb250ID0gdGhpcy5hZGQuY29udGFpbmVyKHN0YXJ0WCwgYmFzZVkpO1xuICAgIGNvbnN0IGF1cmEgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdmeF9nbG93JylcbiAgICAgIC5zZXRUaW50KDB4MzRkMzk5KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0U2NhbGUoMC43NSlcbiAgICAgIC5zZXRBbHBoYSgwLjY1KTtcblxuICAgIGNvbnN0IHZpYWwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2F0YWx5c3RfdmlhbCcpLnNldFNjYWxlKHRoaXMuY29tcGFjdE1vZGUgPyAwLjI4IDogMC4zNCk7XG4gICAgY29uc3QgcmluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgdGhpcy5jb21wYWN0TW9kZSA/IDM4IDogNDYsICdDQVRBTFlTVCAyXHUwMEQ3Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNhN2YzZDAnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDYsIDQ2LCAzNiwgMC44NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgNzQsIDg2KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuY29sbGVjdENhdGFseXN0KCkpO1xuXG4gICAgY29udC5hZGQoW2F1cmEsIHJpbmdHZngsIHZpYWwsIGxhYmVsLCBoaXRdKTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKGNvbnQpO1xuXG4gICAgdGhpcy5hY3RpdmVDYXRhbHlzdCA9IHtcbiAgICAgIGNvbnRhaW5lcjogY29udCxcbiAgICAgIHJpbmdHZngsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogOC4wLFxuICAgICAgc3RhcnRYLFxuICAgICAgZW5kWCxcbiAgICAgIGJhc2VZLFxuICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjb2xsZWN0Q2F0YWx5c3QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNhdGFseXN0KSByZXR1cm47XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgYXVkaW8ucGxheSh0aGlzLCAnY2F0YWx5c3RfcGlja3VwJywgMC43NSk7XG5cbiAgICBjb25zdCBjeCA9IHRoaXMuYWN0aXZlQ2F0YWx5c3QuY29udGFpbmVyLng7XG4gICAgY29uc3QgY3kgPSB0aGlzLmFjdGl2ZUNhdGFseXN0LmNvbnRhaW5lci55O1xuXG4gICAgLy8gRW1lcmFsZCBidXJzdFxuICAgIGlmICh0aGlzLmZ4TGF5ZXIpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKGN4LCBjeSwgJ2Z4X2dsb3cnKVxuICAgICAgICAgIC5zZXRUaW50KDB4MzRkMzk5KVxuICAgICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjI4KTtcbiAgICAgICAgdGhpcy5meExheWVyLmFkZChzcCk7XG4gICAgICAgIGNvbnN0IGFuZyA9IChpIC8gMTApICogTWF0aC5QSSAqIDI7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogc3AsXG4gICAgICAgICAgeDogY3ggKyBNYXRoLmNvcyhhbmcpICogNjUsXG4gICAgICAgICAgeTogY3kgKyBNYXRoLnNpbihhbmcpICogNjUsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgc2NhbGVYOiAwLjA1LFxuICAgICAgICAgIHNjYWxlWTogMC4wNSxcbiAgICAgICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNwLmRlc3Ryb3koKSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVDYXRhbHlzdC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIHRoaXMuYWN0aXZlQ2F0YWx5c3QgPSBudWxsO1xuXG4gICAgdGhpcy5jYXRhbHlzdFRpbWVyID0gMTIuMDtcbiAgICB0aGlzLmNhdGFseXN0U3Bhd25Db29sZG93biA9IDE2LjA7XG4gICAgdGhpcy5zZXRTdGF0dXNNZXNzYWdlKCdDQVRBTFlTVCBBQ1RJVkFURUQhIDJcdTAwRDcgU2NvcmUgJiBUdXJibyBTY2FsZSBSZXNwb25zZSEnLCAnIzZlZTdiNycpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTaGlmdENvbXBsZXRlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy52aWV3SCAqIDAuNTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGN5KS5zZXREZXB0aCg1MCk7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMudmlld1cgKiAyLCB0aGlzLnZpZXdIICogMiwgMHgwZTBhMDcsIDAuNzIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oNTQwLCB0aGlzLnZpZXdXIC0gNDApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oMzQwLCB0aGlzLnZpZXdIIC0gNDApO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MWYxNzEyLCAwLjk4KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBjYXJkLmxpbmVTdHlsZSg0LCAweGU1Yjk2MiwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcblxuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWNhcmRIICogMC4zNCwgJ1JFQUNUT1IgU0hJRlQgQ09NUExFVEUhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdGhpcy5jb21wYWN0TW9kZSA/ICcyNHB4JyA6ICczMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlMDQ3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC1jYXJkSCAqIDAuMTQsXG4gICAgICAgICdOb3Qgb25lIGF0b20gd2FzIGxvc3QgYWNyb3NzIGFsbCAxNiBjaGVtaWNhbCByZWFjdGlvbnMhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IHRoaXMuY29tcGFjdE1vZGUgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTVkNWJjJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIGNhcmRIICogMC4wNCxcbiAgICAgICAgYEZJTkFMIFNDT1JFOiAke3RoaXMuc2NvcmV9XFxuQkVTVCBTVFJFQUs6ICR7dGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrfSAgIFx1MjAyMiAgIEJSQVNTIFBJTlM6ICR7dGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpbnMubGVuZ3RofS8ke0JSQVNTX1BJTlMubGVuZ3RofWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiB0aGlzLmNvbXBhY3RNb2RlID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y1ZDc5OScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBDb250aW51ZSBFbmRsZXNzIE1hc3RlciBNb2RlIGJ1dHRvblxuICAgIGNvbnN0IG1hc3RlckJ0biA9IHRoaXMuY3JlYXRlTW9kYWxCdXR0b24oLTExNSwgY2FyZEggKiAwLjMsICdNQVNURVIgTE9PUCcsIDB4ZDk5YjJlLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNyk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyPy5kZXN0cm95KCk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLmN5Y2xlQ291bnQgKz0gMTtcbiAgICAgIHRoaXMubG9hZFJlYWN0aW9uKDApO1xuICAgIH0pO1xuXG4gICAgLy8gUmVwbGF5IFNoaWZ0IGJ1dHRvblxuICAgIGNvbnN0IHJlcGxheUJ0biA9IHRoaXMuY3JlYXRlTW9kYWxCdXR0b24oMTE1LCBjYXJkSCAqIDAuMywgJ05FVyBTSElGVCcsIDB4M2IyYTFiLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNyk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyPy5kZXN0cm95KCk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuY3ljbGVDb3VudCA9IDA7XG4gICAgICB0aGlzLnVwZGF0ZVRvcEh1ZFZhbHVlcygpO1xuICAgICAgdGhpcy5sb2FkUmVhY3Rpb24oMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbc2NyaW0sIGNhcmQsIGhlYWRpbmcsIHN1Yiwgc3RhdHMsIG1hc3RlckJ0biwgcmVwbGF5QnRuXSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU1vZGFsQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgdyA9IDE5MDtcbiAgICBjb25zdCBoID0gNTA7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuICAgIGJnLmxpbmVTdHlsZSgyLjUsIDB4ZjVkNzk5LCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiBmaWxsQ29sb3IgPT09IDB4ZDk5YjJlID8gJyMxZjEzMDgnIDogJyNmY2U4YmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCB3LCBoKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcblxuICAgIGMuYWRkKFtiZywgdHh0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEFwcm9uUGlucygpOiB2b2lkIHtcbiAgICAvLyBVcGRhdGUgdG9wLXJpZ2h0IEhVRCBwaW4gdHJheVxuICAgIEJSQVNTX1BJTlMuZm9yRWFjaCgocGluLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmh1ZFBpbkljb25zW2lkeF07XG4gICAgICBpZiAoIWljb24pIHJldHVybjtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpbnMuaW5jbHVkZXMocGluLmlkKTtcbiAgICAgIGljb24uc2V0QWxwaGEodW5sb2NrZWQgPyAxIDogMC40Mik7XG4gICAgICBpZiAodW5sb2NrZWQpIGljb24uc2V0VGludChwaW4udGludCk7XG4gICAgICBlbHNlIGljb24uc2V0VGludCgweDdjNmE1NSk7XG4gICAgfSk7XG5cbiAgICAvLyBQaW4gdW5sb2NrZWQgYnJhc3MgbWVkYWxsaW9ucyBkaXJlY3RseSBvbnRvIHRoZSBvcGVyYXRvcidzIGFwcm9uIVxuICAgIGlmICghdGhpcy5hcHJvblBpbnNDb250YWluZXIpIHJldHVybjtcbiAgICB0aGlzLmFwcm9uUGluc0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdW5sb2NrZWRJZHMgPSB0aGlzLnNhdmVEYXRhLnVubG9ja2VkUGlucztcbiAgICBjb25zdCBwaW5Qb3NpdGlvbnMgPSBbXG4gICAgICBbLTE0LCAtMTJdLFxuICAgICAgWzE0LCAtMTJdLFxuICAgICAgWy0xNCwgMTRdLFxuICAgICAgWzE0LCAxNF0sXG4gICAgXTtcbiAgICBCUkFTU19QSU5TLmZvckVhY2goKHBpbiwgaWR4KSA9PiB7XG4gICAgICBpZiAoIXVubG9ja2VkSWRzLmluY2x1ZGVzKHBpbi5pZCkpIHJldHVybjtcbiAgICAgIGNvbnN0IFtweCwgcHldID0gcGluUG9zaXRpb25zW2lkeCAlIHBpblBvc2l0aW9ucy5sZW5ndGhdO1xuICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocHgsIHB5LCAnYnJhc3NfcGluJylcbiAgICAgICAgLnNldFNjYWxlKDAuMDg1KVxuICAgICAgICAuc2V0VGludChwaW4udGludCk7XG4gICAgICB0aGlzLmFwcm9uUGluc0NvbnRhaW5lciEuYWRkKGJhZGdlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVG9wSHVkVmFsdWVzKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVUZXh0Py5zZXRUZXh0KGBTQ09SRTogJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuc3RyZWFrVGV4dD8uc2V0VGV4dChgU1RSRUFLOiAke3RoaXMuc3RyZWFrfWApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTdGF0dXNNZXNzYWdlKG1zZzogc3RyaW5nLCBjb2xvciA9ICcjZjBkZWMwJyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGF0dXNCYW5uZXJUZXh0IHx8ICF0aGlzLnN0YXR1c0Jhbm5lckJnKSByZXR1cm47XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJUZXh0LnNldFRleHQobXNnKS5zZXRDb2xvcihjb2xvcik7XG4gICAgdGhpcy5yZWRyYXdTdGF0dXNCYW5uZXJCZygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdTdGF0dXNCYW5uZXJCZygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdHVzQmFubmVyQmcgfHwgIXRoaXMuc3RhdHVzQmFubmVyVGV4dCkgcmV0dXJuO1xuICAgIGNvbnN0IGIgPSB0aGlzLnN0YXR1c0Jhbm5lclRleHQuZ2V0Qm91bmRzKCk7XG4gICAgY29uc3QgcGFkWCA9IDE2O1xuICAgIGNvbnN0IHBhZFkgPSA2O1xuICAgIGNvbnN0IHcgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gMzIsIE1hdGgubWF4KDI0MCwgYi53aWR0aCArIHBhZFggKiAyKSk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI4LCBiLmhlaWdodCArIHBhZFkgKiAyKTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJCZy5maWxsU3R5bGUoMHgxODExMGMsIDAuODYpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5zdGF0dXNCYW5uZXJUZXh0LnggLSB3IC8gMixcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dC55IC0gaCAvIDIsXG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIDlcbiAgICApO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyQmcubGluZVN0eWxlKDEuNSwgMHhiODg5M2MsIDAuODUpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lclRleHQueCAtIHcgLyAyLFxuICAgICAgdGhpcy5zdGF0dXNCYW5uZXJUZXh0LnkgLSBoIC8gMixcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgOVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHdpZHRoO1xuICAgIHRoaXMudmlld0ggPSBoZWlnaHQ7XG4gICAgdGhpcy5jb21wYWN0TW9kZSA9IGhlaWdodCA8IDQ2MCB8fCB3aWR0aCA8IDg2MDtcbiAgICB0aGlzLnVpU2NhbGUgPSBNYXRoLm1pbih3aWR0aCAvIDEyODAsIGhlaWdodCAvIDcyMCwgMS4xNSk7XG5cbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0ICogMC41O1xuXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgY29uc3QgcyA9IE1hdGgubWF4KHdpZHRoIC8gdGhpcy5iZ0ltYWdlLndpZHRoLCBoZWlnaHQgLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKHMpO1xuICAgIH1cblxuICAgIC8vIFRvcCBIVUQgYmFyIChzYWZlIHRvcC1sZWZ0IG1hcmdpbiBmb3IgaG9zdCBQbGF5IGJ1dHRvbiBvbiBtb2JpbGUvZGVza3RvcClcbiAgICBjb25zdCBodWRZID0gdGhpcy5jb21wYWN0TW9kZSA/IDIyIDogMjg7XG4gICAgY29uc3QgbGVmdFNhZmUgPSB0aGlzLmNvbXBhY3RNb2RlID8gNjQgOiAyNDtcbiAgICBjb25zdCByaWdodFNhZmUgPSB3aWR0aCAtIDE4O1xuXG4gICAgdGhpcy5yZWFjdGlvbkJhZGdlVGV4dFxuICAgICAgPy5zZXRQb3NpdGlvbihsZWZ0U2FmZSwgaHVkWSlcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3RNb2RlID8gJzEzcHgnIDogJzE2cHgnKTtcblxuICAgIHRoaXMubXV0ZUJ0blRleHQ/LnNldFBvc2l0aW9uKHJpZ2h0U2FmZSwgaHVkWSkuc2V0Rm9udFNpemUodGhpcy5jb21wYWN0TW9kZSA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgY29uc3QgbXV0ZUxlZnQgPSByaWdodFNhZmUgLSAodGhpcy5tdXRlQnRuVGV4dCA/IHRoaXMubXV0ZUJ0blRleHQud2lkdGggOiA2NCkgLSAxMDtcblxuICAgIC8vIFBpbiB0cmF5IGxlZnQgb2YgbXV0ZSBidXR0b24gd2l0aCBjcmlzcCBkYXJrIGJyYXNzLWZyYW1lZCBiYWNraW5nXG4gICAgY29uc3QgcGluU3RlcCA9IHRoaXMuY29tcGFjdE1vZGUgPyAyNCA6IDMwO1xuICAgIGNvbnN0IHBpblNjYWxlID0gdGhpcy5jb21wYWN0TW9kZSA/IDAuMSA6IDAuMTM7XG4gICAgY29uc3QgdHJheVJpZ2h0ID0gbXV0ZUxlZnQgLSAyO1xuICAgIGNvbnN0IHRyYXlXID0gQlJBU1NfUElOUy5sZW5ndGggKiBwaW5TdGVwICsgMTQ7XG4gICAgY29uc3QgdHJheUggPSB0aGlzLmNvbXBhY3RNb2RlID8gMjggOiAzNDtcbiAgICBjb25zdCB0cmF5TGVmdCA9IHRyYXlSaWdodCAtIHRyYXlXO1xuXG4gICAgaWYgKHRoaXMuaHVkUGluVHJheUJnKSB7XG4gICAgICB0aGlzLmh1ZFBpblRyYXlCZy5jbGVhcigpO1xuICAgICAgdGhpcy5odWRQaW5UcmF5QmcuZmlsbFN0eWxlKDB4MTgxMTBkLCAwLjg4KTtcbiAgICAgIHRoaXMuaHVkUGluVHJheUJnLmZpbGxSb3VuZGVkUmVjdCh0cmF5TGVmdCwgaHVkWSAtIHRyYXlIIC8gMiwgdHJheVcsIHRyYXlILCA4KTtcbiAgICAgIHRoaXMuaHVkUGluVHJheUJnLmxpbmVTdHlsZSgxLjUsIDB4Yjg4OTNjLCAwLjg1KTtcbiAgICAgIHRoaXMuaHVkUGluVHJheUJnLnN0cm9rZVJvdW5kZWRSZWN0KHRyYXlMZWZ0LCBodWRZIC0gdHJheUggLyAyLCB0cmF5VywgdHJheUgsIDgpO1xuICAgIH1cblxuICAgIGxldCBjdXJzb3JYID0gdHJheVJpZ2h0IC0gNyAtIHBpblN0ZXAgKiAwLjU7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaHVkUGluSWNvbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuaHVkUGluSWNvbnNbaV0uc2V0UG9zaXRpb24oY3Vyc29yWCwgaHVkWSkuc2V0U2NhbGUocGluU2NhbGUpO1xuICAgICAgY3Vyc29yWCAtPSBwaW5TdGVwO1xuICAgIH1cblxuICAgIHRoaXMuc3RyZWFrVGV4dFxuICAgICAgPy5zZXRQb3NpdGlvbih0cmF5TGVmdCAtIDgsIGh1ZFkpXG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5jb21wYWN0TW9kZSA/ICcxM3B4JyA6ICcxNXB4Jyk7XG4gICAgY29uc3Qgc3RyZWFrVyA9IHRoaXMuc3RyZWFrVGV4dCA/IHRoaXMuc3RyZWFrVGV4dC53aWR0aCA6IDk1O1xuICAgIHRoaXMuc2NvcmVUZXh0XG4gICAgICA/LnNldFBvc2l0aW9uKHRyYXlMZWZ0IC0gMTYgLSBzdHJlYWtXLCBodWRZKVxuICAgICAgLnNldEZvbnRTaXplKHRoaXMuY29tcGFjdE1vZGUgPyAnMTNweCcgOiAnMTVweCcpO1xuXG4gICAgLy8gQXRvbSBMZWRnZXIgZGlyZWN0bHkgYmVsb3cgdG9wIEhVRFxuICAgIGNvbnN0IGxlZGdlclkgPSB0aGlzLmNvbXBhY3RNb2RlID8gNTggOiA3NjtcbiAgICB0aGlzLmxlZGdlckNvbnRhaW5lcj8uc2V0UG9zaXRpb24oY3gsIGxlZGdlclkpO1xuXG4gICAgLy8gQ2F0YWx5c3QgYWN0aXZlIGJhciByaWdodCBiZWxvdyBsZWRnZXJcbiAgICB0aGlzLmNhdGFseXN0QmFubmVyPy5zZXRQb3NpdGlvbihjeCwgbGVkZ2VyWSArICh0aGlzLmNvbXBhY3RNb2RlID8gMzIgOiA0MCkpO1xuXG4gICAgLy8gQ29uc29sZSBkZWNrIGhlaWdodCAmIHdvcmtiZW5jaCBZXG4gICAgY29uc3QgY29uc29sZUggPSB0aGlzLmNvbXBhY3RNb2RlID8gOTYgOiAxMjQ7XG4gICAgY29uc3QgY29uc29sZVkgPSBoZWlnaHQgLSBjb25zb2xlSCAqIDAuNSAtICh0aGlzLmNvbXBhY3RNb2RlID8gNiA6IDEyKTtcbiAgICBjb25zdCBiZW5jaFRvcFkgPSBjb25zb2xlWSAtIGNvbnNvbGVIICogMC41IC0gKHRoaXMuY29tcGFjdE1vZGUgPyAyNCA6IDMyKTtcblxuICAgIC8vIFN0YXR1cyBiYW5uZXIgcmlnaHQgYWJvdmUgY29uc29sZVxuICAgIGlmICh0aGlzLnN0YXR1c0Jhbm5lclRleHQpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24oY3gsIGJlbmNoVG9wWSArICh0aGlzLmNvbXBhY3RNb2RlID8gNCA6IDYpKVxuICAgICAgICAuc2V0Rm9udFNpemUodGhpcy5jb21wYWN0TW9kZSA/ICcxMnB4JyA6ICcxNXB4Jyk7XG4gICAgICB0aGlzLnJlZHJhd1N0YXR1c0Jhbm5lckJnKCk7XG4gICAgfVxuXG4gICAgLy8gUmVhY3RvciBzdGFnZSB2ZXJ0aWNhbCB6b25lXG4gICAgY29uc3Qgc3RhZ2VCb3R0b21ZID0gYmVuY2hUb3BZIC0gKHRoaXMuY29tcGFjdE1vZGUgPyA4IDogMTQpO1xuICAgIGNvbnN0IHBlZFNjYWxlID0gTWF0aC5tYXgoMC4zMiwgTWF0aC5taW4oMC43MiwgKHN0YWdlQm90dG9tWSAtIGxlZGdlclkpIC8gNDgwKSk7XG5cbiAgICBpZiAodGhpcy5wZWRlc3RhbCkge1xuICAgICAgdGhpcy5wZWRlc3RhbC5zZXRQb3NpdGlvbihjeCwgc3RhZ2VCb3R0b21ZKS5zZXRTY2FsZShwZWRTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gT3BlcmF0b3IgKGxlZnQpICYgR2VuZXJhdG9yIChyaWdodClcbiAgICBjb25zdCBzaG93U2lkZVByb3BzID0gd2lkdGggPj0gNjYwO1xuICAgIGlmICh0aGlzLm9wZXJhdG9yICYmIHRoaXMuYXByb25QaW5zQ29udGFpbmVyKSB7XG4gICAgICB0aGlzLm9wZXJhdG9yLnNldFZpc2libGUoc2hvd1NpZGVQcm9wcyk7XG4gICAgICB0aGlzLmFwcm9uUGluc0NvbnRhaW5lci5zZXRWaXNpYmxlKHNob3dTaWRlUHJvcHMpO1xuICAgICAgY29uc3Qgb3BTY2FsZSA9IE1hdGgubWF4KDAuMzQsIHBlZFNjYWxlICogMC45Nik7XG4gICAgICBjb25zdCBvcFggPSBNYXRoLm1heCg2Niwgd2lkdGggKiAwLjEpO1xuICAgICAgdGhpcy5vcGVyYXRvci5zZXRQb3NpdGlvbihvcFgsIHN0YWdlQm90dG9tWSkuc2V0U2NhbGUob3BTY2FsZSk7XG4gICAgICAvLyBBcHJvbiBjaGVzdCBhcmVhIHJlbGF0aXZlIHRvIG9wZXJhdG9yIGJvdHRvbS1jZW50ZXIgb3JpZ2luXG4gICAgICB0aGlzLmFwcm9uUGluc0NvbnRhaW5lclxuICAgICAgICAuc2V0UG9zaXRpb24ob3BYLCBzdGFnZUJvdHRvbVkgLSAyMjAgKiBvcFNjYWxlKVxuICAgICAgICAuc2V0U2NhbGUob3BTY2FsZSAqIDEuMTUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmdlbmVyYXRvciAmJiB0aGlzLmdlbkdsb3cpIHtcbiAgICAgIHRoaXMuZ2VuZXJhdG9yLnNldFZpc2libGUoc2hvd1NpZGVQcm9wcyk7XG4gICAgICB0aGlzLmdlbkdsb3cuc2V0VmlzaWJsZShzaG93U2lkZVByb3BzKTtcbiAgICAgIGNvbnN0IGdlblNjYWxlID0gTWF0aC5tYXgoMC4zNCwgcGVkU2NhbGUgKiAwLjg4KTtcbiAgICAgIGNvbnN0IGdlblggPSBNYXRoLm1pbih3aWR0aCAtIDY2LCB3aWR0aCAqIDAuOSk7XG4gICAgICB0aGlzLmdlbmVyYXRvci5zZXRQb3NpdGlvbihnZW5YLCBzdGFnZUJvdHRvbVkpLnNldFNjYWxlKGdlblNjYWxlKTtcbiAgICAgIHRoaXMuZ2VuR2xvdy5zZXRQb3NpdGlvbihnZW5YLCBzdGFnZUJvdHRvbVkgLSAzMDAgKiBnZW5TY2FsZSkuc2V0U2NhbGUoZ2VuU2NhbGUgKiAxLjYpO1xuICAgIH1cblxuICAgIHRoaXMuZnVsY3J1bVggPSBjeDtcbiAgICB0aGlzLmZ1bGNydW1ZID0gc3RhZ2VCb3R0b21ZIC0gMjU1ICogcGVkU2NhbGU7XG4gICAgdGhpcy5hcm1IYWxmTGVuID0gTWF0aC5taW4od2lkdGggKiAwLjIxLCAyMzUgKiBNYXRoLm1heCgwLjY1LCB0aGlzLnVpU2NhbGUpKTtcbiAgICB0aGlzLnBhblNjYWxlID0gTWF0aC5tYXgoMC4zNCwgTWF0aC5taW4oMC43MiwgcGVkU2NhbGUgKiAwLjk4KSk7XG5cbiAgICB0aGlzLmxlZnRQYW5Db250YWluZXI/LnNldFNjYWxlKHRoaXMucGFuU2NhbGUpO1xuICAgIHRoaXMucmlnaHRQYW5Db250YWluZXI/LnNldFNjYWxlKHRoaXMucGFuU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gY29uc29sZSBjb250YWluZXIgJiBsYXlvdXQgaXRzIGRpYWxzXG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyPy5zZXRQb3NpdGlvbihjeCwgY29uc29sZVkpO1xuICAgIHRoaXMubGF5b3V0Q29uc29sZSgpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBtb2RhbCBpZiBvcGVuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lcj8uc2V0UG9zaXRpb24oY3gsIGN5KTtcblxuICAgIC8vIFJlYnVpbGQgbGVkZ2VyIHNpemluZyBvbiBicmVha3BvaW50IHN3aXRjaFxuICAgIGlmICh0aGlzLmV2YWxSZXN1bHQpIHtcbiAgICAgIHRoaXMucmVidWlsZEF0b21MZWRnZXIodGhpcy5ldmFsUmVzdWx0KTtcbiAgICB9XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q29uc29sZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY29uc29sZUJnIHx8ICF0aGlzLmNvbnNvbGVDb250YWluZXIpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnNvbGVXID0gTWF0aC5taW4odGhpcy52aWV3VyAtIDI0LCAxMTQwKTtcbiAgICBjb25zdCBjb25zb2xlSCA9IHRoaXMuY29tcGFjdE1vZGUgPyA5NCA6IDEyMDtcblxuICAgIHRoaXMuY29uc29sZUJnLmNsZWFyKCk7XG4gICAgdGhpcy5jb25zb2xlQmcuZmlsbFN0eWxlKDB4MWIxNDBmLCAwLjk0KTtcbiAgICB0aGlzLmNvbnNvbGVCZy5maWxsUm91bmRlZFJlY3QoLWNvbnNvbGVXIC8gMiwgLWNvbnNvbGVIIC8gMiwgY29uc29sZVcsIGNvbnNvbGVILCAxNCk7XG4gICAgdGhpcy5jb25zb2xlQmcubGluZVN0eWxlKDMsIDB4Yzg5NTQyLCAxKTtcbiAgICB0aGlzLmNvbnNvbGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtY29uc29sZVcgLyAyLCAtY29uc29sZUggLyAyLCBjb25zb2xlVywgY29uc29sZUgsIDE0KTtcbiAgICB0aGlzLmNvbnNvbGVCZy5saW5lU3R5bGUoMSwgMHg1YzNmMWEsIDAuOCk7XG4gICAgdGhpcy5jb25zb2xlQmcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAtY29uc29sZVcgLyAyICsgNixcbiAgICAgIC1jb25zb2xlSCAvIDIgKyA2LFxuICAgICAgY29uc29sZVcgLSAxMixcbiAgICAgIGNvbnNvbGVIIC0gMTIsXG4gICAgICAxMFxuICAgICk7XG5cbiAgICBjb25zdCByeG4gPSB0aGlzLmdldEN1cnJlbnRSZWFjdGlvbigpO1xuICAgIC8vIEJ1aWxkIG9yZGVyZWQgdmlzdWFsIHNsb3RzOiByZWFjdGFudCBkaWFscyArICcrJyArICdcdTIxOTInICsgcHJvZHVjdCBkaWFscyArICcrJyArIElnbml0ZSBidG5cbiAgICBjb25zdCBzbG90czogQXJyYXk8eyBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdDsgdzogbnVtYmVyIH0+ID0gW107XG4gICAgbGV0IHN0YXRpY0lkeCA9IDA7XG5cbiAgICBjb25zdCBkaWFsVyA9IDE0ODtcbiAgICBjb25zdCBvcFcgPSAzMDtcbiAgICBjb25zdCBhcnJvd1cgPSA0NjtcbiAgICBjb25zdCBpZ25pdGVXID0gMTM2O1xuXG4gICAgcnhuLnJlYWN0YW50cy5mb3JFYWNoKChfLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLmRpYWxXaWRnZXRzLmZpbmQoKGQpID0+IGQuc2lkZSA9PT0gJ3JlYWN0YW50JyAmJiBkLmluZGV4ID09PSBpZHgpO1xuICAgICAgaWYgKHcpIHNsb3RzLnB1c2goeyBvYmo6IHcuY29udGFpbmVyLCB3OiBkaWFsVyB9KTtcbiAgICAgIGlmIChpZHggPCByeG4ucmVhY3RhbnRzLmxlbmd0aCAtIDEgJiYgdGhpcy5jb25zb2xlU3RhdGljSXRlbXNbc3RhdGljSWR4XSkge1xuICAgICAgICBzbG90cy5wdXNoKHsgb2JqOiB0aGlzLmNvbnNvbGVTdGF0aWNJdGVtc1tzdGF0aWNJZHgrK10sIHc6IG9wVyB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmNvbnNvbGVTdGF0aWNJdGVtc1tzdGF0aWNJZHhdKSB7XG4gICAgICBzbG90cy5wdXNoKHsgb2JqOiB0aGlzLmNvbnNvbGVTdGF0aWNJdGVtc1tzdGF0aWNJZHgrK10sIHc6IGFycm93VyB9KTtcbiAgICB9XG5cbiAgICByeG4ucHJvZHVjdHMuZm9yRWFjaCgoXywgaWR4KSA9PiB7XG4gICAgICBjb25zdCB3ID0gdGhpcy5kaWFsV2lkZ2V0cy5maW5kKChkKSA9PiBkLnNpZGUgPT09ICdwcm9kdWN0JyAmJiBkLmluZGV4ID09PSBpZHgpO1xuICAgICAgaWYgKHcpIHNsb3RzLnB1c2goeyBvYmo6IHcuY29udGFpbmVyLCB3OiBkaWFsVyB9KTtcbiAgICAgIGlmIChpZHggPCByeG4ucHJvZHVjdHMubGVuZ3RoIC0gMSAmJiB0aGlzLmNvbnNvbGVTdGF0aWNJdGVtc1tzdGF0aWNJZHhdKSB7XG4gICAgICAgIHNsb3RzLnB1c2goeyBvYmo6IHRoaXMuY29uc29sZVN0YXRpY0l0ZW1zW3N0YXRpY0lkeCsrXSwgdzogb3BXIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuaWduaXRlQnRuKSB7XG4gICAgICBzbG90cy5wdXNoKHsgb2JqOiB0aGlzLmlnbml0ZUJ0biwgdzogaWduaXRlVyB9KTtcbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbE5hdHVyYWxXID0gc2xvdHMucmVkdWNlKChzdW0sIHMpID0+IHN1bSArIHMudywgMCkgKyAoc2xvdHMubGVuZ3RoIC0gMSkgKiAxMDtcbiAgICBjb25zdCBtYXhJbm5lclcgPSBjb25zb2xlVyAtIDI4O1xuICAgIGNvbnN0IHJvd1NjYWxlID0gTWF0aC5taW4oMSwgbWF4SW5uZXJXIC8gdG90YWxOYXR1cmFsVywgdGhpcy5jb21wYWN0TW9kZSA/IDAuNzggOiAxKTtcblxuICAgIGxldCBjdXJzb3JYID0gLSh0b3RhbE5hdHVyYWxXICogcm93U2NhbGUpICogMC41O1xuICAgIGZvciAoY29uc3QgcyBvZiBzbG90cykge1xuICAgICAgY29uc3QgaXRlbUNlbnRlciA9IGN1cnNvclggKyAocy53ICogcm93U2NhbGUpICogMC41O1xuICAgICAgY29uc3QgZ28gPSBzLm9iaiBhcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICAgICAgZ28uc2V0UG9zaXRpb24oaXRlbUNlbnRlciwgMCk7XG4gICAgICBnby5zZXRTY2FsZShyb3dTY2FsZSk7XG4gICAgICBjdXJzb3JYICs9IChzLncgKyAxMCkgKiByb3dTY2FsZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG5cbiAgICAvLyAxLiBQaHlzaWNhbCBzcHJpbmctZGFtcGVyIGJlYW0gc2NhbGUgc2ltdWxhdGlvblxuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gKHRoaXMuZXZhbFJlc3VsdD8udGlsdFRhcmdldCA/PyAwKSAqIDAuMjI7IC8vIHVwIHRvIH4xMi42IGRlZ1xuICAgIGNvbnN0IHR1cmJvID0gdGhpcy5jYXRhbHlzdFRpbWVyID4gMCA/IDEuODUgOiAxLjA7XG4gICAgY29uc3Qgc3RpZmZuZXNzID0gMjQgKiB0dXJibztcbiAgICBjb25zdCBkYW1waW5nID0gNS40ICogTWF0aC5zcXJ0KHR1cmJvKTtcblxuICAgIGNvbnN0IGFjYyA9ICh0YXJnZXRBbmdsZSAtIHRoaXMuYmVhbUFuZ2xlKSAqIHN0aWZmbmVzcyAtIHRoaXMuYmVhbUFuZ1ZlbCAqIGRhbXBpbmc7XG4gICAgdGhpcy5iZWFtQW5nVmVsICs9IGFjYyAqIGR0O1xuICAgIHRoaXMuYmVhbUFuZ2xlICs9IHRoaXMuYmVhbUFuZ1ZlbCAqIGR0O1xuXG4gICAgLy8gUmVuZGVyIHJpdmV0ZWQgYnJhc3MgYmVhbSAmIGNlbnRyYWwgemVyby1nYXVnZSBuZWVkbGVcbiAgICBjb25zdCBkeCA9IE1hdGguY29zKHRoaXMuYmVhbUFuZ2xlKSAqIHRoaXMuYXJtSGFsZkxlbjtcbiAgICBjb25zdCBkeSA9IE1hdGguc2luKHRoaXMuYmVhbUFuZ2xlKSAqIHRoaXMuYXJtSGFsZkxlbjtcblxuICAgIGlmICh0aGlzLmJlYW1HZngpIHtcbiAgICAgIHRoaXMuYmVhbUdmeC5jbGVhcigpO1xuICAgICAgLy8gRHJvcCBzaGFkb3cgLyBkYXJrIGlyb24gZnJhbWVcbiAgICAgIHRoaXMuYmVhbUdmeC5saW5lU3R5bGUoMTQsIDB4MmIxYjBlLCAxKTtcbiAgICAgIHRoaXMuYmVhbUdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgdGhpcy5mdWxjcnVtWCAtIGR4LFxuICAgICAgICB0aGlzLmZ1bGNydW1ZIC0gZHksXG4gICAgICAgIHRoaXMuZnVsY3J1bVggKyBkeCxcbiAgICAgICAgdGhpcy5mdWxjcnVtWSArIGR5XG4gICAgICApO1xuICAgICAgLy8gQnJ1c2hlZCBicmFzcyBiYXJcbiAgICAgIHRoaXMuYmVhbUdmeC5saW5lU3R5bGUoOCwgMHhkY2E0NDQsIDEpO1xuICAgICAgdGhpcy5iZWFtR2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICB0aGlzLmZ1bGNydW1YIC0gZHgsXG4gICAgICAgIHRoaXMuZnVsY3J1bVkgLSBkeSxcbiAgICAgICAgdGhpcy5mdWxjcnVtWCArIGR4LFxuICAgICAgICB0aGlzLmZ1bGNydW1ZICsgZHlcbiAgICAgICk7XG4gICAgICAvLyBDZW50ZXIgcGl2b3QgcGluXG4gICAgICB0aGlzLmJlYW1HZnguZmlsbFN0eWxlKDB4ZjVkNzk5LCAxKTtcbiAgICAgIHRoaXMuYmVhbUdmeC5maWxsQ2lyY2xlKHRoaXMuZnVsY3J1bVgsIHRoaXMuZnVsY3J1bVksIDkpO1xuICAgICAgdGhpcy5iZWFtR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MmIxYjBlLCAxKTtcbiAgICAgIHRoaXMuYmVhbUdmeC5zdHJva2VDaXJjbGUodGhpcy5mdWxjcnVtWCwgdGhpcy5mdWxjcnVtWSwgOSk7XG4gICAgfVxuXG4gICAgLy8gWmVyby1hbGlnbm1lbnQgZ2F1Z2UgbmVlZGxlIG9uIHRvcCBvZiBwZWRlc3RhbFxuICAgIGlmICh0aGlzLm5lZWRsZUdmeCAmJiB0aGlzLnBlZGVzdGFsKSB7XG4gICAgICB0aGlzLm5lZWRsZUdmeC5jbGVhcigpO1xuICAgICAgY29uc3QgZ2F1Z2VYID0gdGhpcy5wZWRlc3RhbC54O1xuICAgICAgY29uc3QgZ2F1Z2VZID0gdGhpcy5wZWRlc3RhbC55IC0gMzY3ICogdGhpcy5wZWRlc3RhbC5zY2FsZVk7XG4gICAgICBjb25zdCBuZWVkbGVMZW4gPSAzMCAqIHRoaXMucGVkZXN0YWwuc2NhbGVZO1xuICAgICAgY29uc3QgbmVlZGxlQW5nbGUgPSAtTWF0aC5QSSAvIDIgKyB0aGlzLmJlYW1BbmdsZSAqIDIuMjtcbiAgICAgIGNvbnN0IG54ID0gZ2F1Z2VYICsgTWF0aC5jb3MobmVlZGxlQW5nbGUpICogbmVlZGxlTGVuO1xuICAgICAgY29uc3QgbnkgPSBnYXVnZVkgKyBNYXRoLnNpbihuZWVkbGVBbmdsZSkgKiBuZWVkbGVMZW47XG5cbiAgICAgIGNvbnN0IGJhbGFuY2VkID0gQm9vbGVhbih0aGlzLmV2YWxSZXN1bHQ/LmlzQmFsYW5jZWQpO1xuICAgICAgdGhpcy5uZWVkbGVHZngubGluZVN0eWxlKDMsIGJhbGFuY2VkID8gMHg0YWRlODAgOiAweGU2Mzk0NiwgMSk7XG4gICAgICB0aGlzLm5lZWRsZUdmeC5saW5lQmV0d2VlbihnYXVnZVgsIGdhdWdlWSwgbngsIG55KTtcbiAgICAgIHRoaXMubmVlZGxlR2Z4LmZpbGxTdHlsZSgweGY1ZDc5OSwgMSk7XG4gICAgICB0aGlzLm5lZWRsZUdmeC5maWxsQ2lyY2xlKGdhdWdlWCwgZ2F1Z2VZLCA0ICogdGhpcy5wZWRlc3RhbC5zY2FsZVkpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIHN1c3BlbmRlZCBjaGFtYmVyIHBhbnMgdXByaWdodCBhdCBiZWFtIGVuZHNcbiAgICBjb25zdCBwYW5PZmZzZXRZID0gLTI2ICogdGhpcy5wYW5TY2FsZTtcbiAgICB0aGlzLmxlZnRQYW5Db250YWluZXI/LnNldFBvc2l0aW9uKHRoaXMuZnVsY3J1bVggLSBkeCwgdGhpcy5mdWxjcnVtWSAtIGR5ICsgcGFuT2Zmc2V0WSk7XG4gICAgdGhpcy5yaWdodFBhbkNvbnRhaW5lcj8uc2V0UG9zaXRpb24odGhpcy5mdWxjcnVtWCArIGR4LCB0aGlzLmZ1bGNydW1ZICsgZHkgKyBwYW5PZmZzZXRZKTtcblxuICAgIC8vIDIuIEdlbnRsZSBmbG9hdGluZyBtb3Rpb24gb2YgYXRvbSBzcGhlcmVzIGluc2lkZSB0cmFuc3BhcmVudCBnbGFzcyBkb21lc1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmxlZnRBdG9tcykge1xuICAgICAgYS5zcHJpdGUueSA9IGEuYmFzZVkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi40ICsgYS5waGFzZSkgKiBhLmFtcDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMucmlnaHRBdG9tcykge1xuICAgICAgYS5zcHJpdGUueSA9IGEuYmFzZVkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi40ICsgYS5waGFzZSkgKiBhLmFtcDtcbiAgICB9XG5cbiAgICAvLyAzLiBXYXJtIGdvbGRlbiBjaGFtYmVyIGdsb3cgJiBhdXRvLWlnbml0aW9uIHNldHRsZVxuICAgIGNvbnN0IGlzQmFsYW5jZWQgPSBCb29sZWFuKHRoaXMuZXZhbFJlc3VsdD8uaXNCYWxhbmNlZCk7XG4gICAgY29uc3QgdGFyZ2V0R2xvdyA9IHRoaXMuaXNJZ25pdGluZyA/IDAuOTUgOiBpc0JhbGFuY2VkID8gMC41OCA6IDAuMDtcbiAgICB0aGlzLmdsb3dJbnRlbnNpdHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5nbG93SW50ZW5zaXR5LCB0YXJnZXRHbG93LCBNYXRoLm1pbigxLCBkdCAqIDUpKTtcblxuICAgIGNvbnN0IHB1bHNlID0gMC4wNiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA2KTtcbiAgICBjb25zdCBmaW5hbEdsb3cgPSBNYXRoLm1heCgwLCB0aGlzLmdsb3dJbnRlbnNpdHkgKyAodGhpcy5nbG93SW50ZW5zaXR5ID4gMC4wNSA/IHB1bHNlIDogMCkpO1xuICAgIHRoaXMubGVmdEdsb3c/LnNldEFscGhhKGZpbmFsR2xvdyk7XG4gICAgdGhpcy5yaWdodEdsb3c/LnNldEFscGhhKGZpbmFsR2xvdyk7XG5cbiAgICAvLyBBdXRvLWlnbml0ZSBvbmNlIGJhbGFuY2VkIGFuZCBzY2FsZSBzZXR0bGVzIHNtb290aGx5XG4gICAgaWYgKGlzQmFsYW5jZWQgJiYgIXRoaXMuaXNJZ25pdGluZyAmJiAhdGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuKSB7XG4gICAgICBjb25zdCBob2xkVGFyZ2V0ID0gdGhpcy5jYXRhbHlzdFRpbWVyID4gMCA/IDAuNTUgOiAwLjk1O1xuICAgICAgdGhpcy5iYWxhbmNlZEhvbGRUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmJhbGFuY2VkSG9sZFRpbWVyID49IGhvbGRUYXJnZXQpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VySWduaXRpb24oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBMYWIgZ2VuZXJhdG9yIGdsb3cgJiBnb2xkZW4gcGxhc21hIGFyY3NcbiAgICB0aGlzLmdlbkNoYXJnZSA9IE1hdGgubWF4KDAsIHRoaXMuZ2VuQ2hhcmdlIC0gZHQgKiAwLjU1KTtcbiAgICBpZiAodGhpcy5nZW5HbG93KSB7XG4gICAgICBjb25zdCBiYXNlR2VuQWxwaGEgPSBpc0JhbGFuY2VkID8gMC41NSA6IDAuMjI7XG4gICAgICB0aGlzLmdlbkdsb3cuc2V0QWxwaGEoXG4gICAgICAgIE1hdGgubWluKDEsIGJhc2VHZW5BbHBoYSArIHRoaXMuZ2VuQ2hhcmdlICogMC43OCArIDAuMDggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNCkpXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAodGhpcy5nZW5BcmNHZnggJiYgdGhpcy5nZW5lcmF0b3IpIHtcbiAgICAgIHRoaXMuZ2VuQXJjR2Z4LmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5nZW5DaGFyZ2UgPiAwLjA4ICYmIHRoaXMuZ2VuZXJhdG9yLnZpc2libGUpIHtcbiAgICAgICAgY29uc3QgYnggPSB0aGlzLmdlbmVyYXRvci54O1xuICAgICAgICBjb25zdCBieSA9IHRoaXMuZ2VuZXJhdG9yLnkgLSAzMDAgKiB0aGlzLmdlbmVyYXRvci5zY2FsZVk7XG4gICAgICAgIHRoaXMuZ2VuQXJjR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmVmMDhhLCB0aGlzLmdlbkNoYXJnZSk7XG4gICAgICAgIGZvciAobGV0IGEgPSAwOyBhIDwgMzsgYSsrKSB7XG4gICAgICAgICAgY29uc3QgYW5nID0gdGhpcy5lbGFwc2VkVGltZSAqIDcgKyBhICogMi4xO1xuICAgICAgICAgIGNvbnN0IHIgPSAyOCAqIHRoaXMuZ2VuZXJhdG9yLnNjYWxlWTtcbiAgICAgICAgICB0aGlzLmdlbkFyY0dmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICAgIGJ4LFxuICAgICAgICAgICAgYnksXG4gICAgICAgICAgICBieCArIE1hdGguY29zKGFuZykgKiByLFxuICAgICAgICAgICAgYnkgKyBNYXRoLnNpbihhbmcpICogclxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBDYXRhbHlzdCBib29zdCB0aW1lciAmIHBlcmlvZGljIGNhdGFseXN0IGRyb3BzXG4gICAgaWYgKHRoaXMuY2F0YWx5c3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuY2F0YWx5c3RUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2F0YWx5c3RUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLmNhdGFseXN0QmFubmVyKSB7XG4gICAgICAgIHRoaXMuY2F0YWx5c3RCYW5uZXIuc2V0VmlzaWJsZSh0aGlzLmNhdGFseXN0VGltZXIgPiAwKTtcbiAgICAgICAgaWYgKHRoaXMuY2F0YWx5c3RCYXJGaWxsKSB7XG4gICAgICAgICAgdGhpcy5jYXRhbHlzdEJhckZpbGwud2lkdGggPSAyMzIgKiAodGhpcy5jYXRhbHlzdFRpbWVyIC8gMTIuMCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYXRhbHlzdExhYmVsPy5zZXRUZXh0KGBDQVRBTFlTVCBCT09TVCAyXHUwMEQ3ICAke3RoaXMuY2F0YWx5c3RUaW1lci50b0ZpeGVkKDEpfXNgKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNhdGFseXN0VGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYWN0aXZlQ2F0YWx5c3QgJiYgIXRoaXMuaXNDb21wbGV0ZU1vZGFsT3BlbiAmJiB0aGlzLmNhdGFseXN0VGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5jYXRhbHlzdFNwYXduQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5jYXRhbHlzdFNwYXduQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduQ2F0YWx5c3REcm9wKCk7XG4gICAgICAgIHRoaXMuY2F0YWx5c3RTcGF3bkNvb2xkb3duID0gMTQgKyBNYXRoLnJhbmRvbSgpICogNTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVDYXRhbHlzdCkge1xuICAgICAgY29uc3QgY2F0ID0gdGhpcy5hY3RpdmVDYXRhbHlzdDtcbiAgICAgIGNhdC5saWZlICs9IGR0O1xuICAgICAgY29uc3QgdCA9IGNhdC5saWZlIC8gY2F0Lm1heExpZmU7XG4gICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgIGNhdC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmFjdGl2ZUNhdGFseXN0ID0gbnVsbDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNhdC5jb250YWluZXIueCA9IFBoYXNlci5NYXRoLkxpbmVhcihjYXQuc3RhcnRYLCBjYXQuZW5kWCwgdCk7XG4gICAgICAgIGNhdC5jb250YWluZXIueSA9IGNhdC5iYXNlWSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAzLjIgKyBjYXQuYm9iUGhhc2UpICogMTQ7XG4gICAgICAgIGNhdC5yaW5nR2Z4LmNsZWFyKCk7XG4gICAgICAgIGNhdC5yaW5nR2Z4LmxpbmVTdHlsZSgzLCAweDM0ZDM5OSwgMC45KTtcbiAgICAgICAgY2F0LnJpbmdHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGNhdC5yaW5nR2Z4LmFyYyhcbiAgICAgICAgICAwLFxuICAgICAgICAgIDAsXG4gICAgICAgICAgMzIsXG4gICAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAgIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogKDEgLSB0KSxcbiAgICAgICAgICBmYWxzZVxuICAgICAgICApO1xuICAgICAgICBjYXQucmluZ0dmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNhdmVTbmFwc2hvdCgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTdHJlYWs6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspLFxuICAgICAgcmVhY3Rpb25zQ29tcGxldGVkOiB0aGlzLnNhdmVEYXRhLnJlYWN0aW9uc0NvbXBsZXRlZCxcbiAgICAgIHVubG9ja2VkUGluczogWy4uLnRoaXMuc2F2ZURhdGEudW5sb2NrZWRQaW5zXSxcbiAgICAgIG11dGVkOiBhdWRpby5pc011dGVkKCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHJ4biA9IHRoaXMuZ2V0Q3VycmVudFJlYWN0aW9uKCk7XG4gICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKHtcbiAgICAgIHNjcmVlbjogdGhpcy5pc0NvbXBsZXRlTW9kYWxPcGVuID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayksXG4gICAgICByZWFjdGlvbkluZGV4OiB0aGlzLnJlYWN0aW9uSW5kZXgsXG4gICAgICByZWFjdGlvbk5hbWU6IHJ4bi5uYW1lLFxuICAgICAgaXNCYWxhbmNlZDogQm9vbGVhbih0aGlzLmV2YWxSZXN1bHQ/LmlzQmFsYW5jZWQpLFxuICAgICAgY2F0YWx5c3RBY3RpdmU6IHRoaXMuY2F0YWx5c3RUaW1lciA+IDAsXG4gICAgICBjYXRhbHlzdFJlbWFpbmluZzogTnVtYmVyKHRoaXMuY2F0YWx5c3RUaW1lci50b0ZpeGVkKDIpKSxcbiAgICAgIHVubG9ja2VkUGluczogWy4uLnRoaXMuc2F2ZURhdGEudW5sb2NrZWRQaW5zXSxcbiAgICAgIHJlYWN0YW50Q29lZmZzOiBbLi4udGhpcy5yZWFjdGFudENvZWZmc10sXG4gICAgICBwcm9kdWN0Q29lZmZzOiBbLi4udGhpcy5wcm9kdWN0Q29lZmZzXSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMub3BlcmF0b3I/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5vcGVyYXRvcj8ueSA/PyAwKSxcbiAgICAgICAgcGluczogdGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpbnMubGVuZ3RoLFxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNVWixNQUFNLFdBQStDO0FBQUEsSUFDMUQsR0FBRztBQUFBLE1BQ0QsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsS0FBSztBQUFBLE1BQ0wsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBLEdBQUc7QUFBQSxNQUNELFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLEtBQUs7QUFBQSxNQUNMLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQSxHQUFHO0FBQUEsTUFDRCxRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxLQUFLO0FBQUEsTUFDTCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxRQUFRO0FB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
