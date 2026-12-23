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

  // ../tmp/pf-build-phaser-shim-Hor81c/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Hor81c/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_FILES = {
    clink: "assets/audio/clink.wav",
    attach: "assets/audio/attach.wav",
    ester_shimmer: "assets/audio/ester_shimmer.wav",
    bell_chime: "assets/audio/bell_chime.wav",
    fizz_cloud: "assets/audio/fizz_cloud.wav",
    stir_swirl: "assets/audio/stir_swirl.wav",
    upgrade: "assets/audio/upgrade.wav",
    fair_horn: "assets/audio/fair_horn.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    loadingPromise = null;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume().catch(() => {
          });
        }
        if (!this.muted && this.bgmEl && this.bgmEl.paused) {
          void this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            void this.ctx.resume().catch(() => {
            });
          }
          this.loadingPromise = this.preloadAll();
        } catch {
          this.ctx = null;
        }
      }
      try {
        this.bgmEl = new Audio("assets/audio/greenhouse_bgm.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = this.muted ? 0 : 0.28;
        if (!this.muted) {
          void this.bgmEl.play().catch(() => {
          });
        }
      } catch {
        this.bgmEl = null;
      }
    }
    async preloadAll() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_FILES);
      await Promise.all(
        entries.map(async ([name, url]) => {
          try {
            const resp = await fetch(url);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(name, decoded);
          } catch {
          }
        })
      );
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.volume = muted ? 0 : 0.28;
        if (muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          void this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(name, volume = 0.65) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {
        });
      }
      const buf = this.buffers.get(name);
      if (!buf) {
        if (this.loadingPromise) return;
        return;
      }
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "aroma_alchemist_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    coins: 30,
    reputation: 0,
    ordersCompleted: 0,
    upgrades: {
      beakerCount: 1,
      stirrerLevel: 0,
      infuserLevel: 0
    },
    muted: false
  };
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  function safeLocalSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      memoryFallback.set(key, val);
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const upg = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : DEFAULT_SAVE.upgrades;
    return {
      schemaVersion: 1,
      coins: Number.isFinite(obj.coins) ? Math.max(0, Math.floor(obj.coins)) : DEFAULT_SAVE.coins,
      reputation: Number.isFinite(obj.reputation) ? Math.max(0, Math.floor(obj.reputation)) : DEFAULT_SAVE.reputation,
      ordersCompleted: Number.isFinite(obj.ordersCompleted) ? Math.max(0, Math.floor(obj.ordersCompleted)) : DEFAULT_SAVE.ordersCompleted,
      upgrades: {
        beakerCount: Number.isFinite(upg.beakerCount) ? Math.min(3, Math.max(1, Math.floor(upg.beakerCount))) : 1,
        stirrerLevel: Number.isFinite(upg.stirrerLevel) ? Math.min(2, Math.max(0, Math.floor(upg.stirrerLevel))) : 0,
        infuserLevel: Number.isFinite(upg.infuserLevel) ? Math.min(2, Math.max(0, Math.floor(upg.infuserLevel))) : 0
      },
      muted: typeof obj.muted === "boolean" ? obj.muted : false
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const race = Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 900))
        ]);
        const raw = await race;
        return sanitizeSave(raw);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    const str = safeLocalGet(STORAGE_KEY);
    if (!str) return structuredClone(DEFAULT_SAVE);
    try {
      return sanitizeSave(JSON.parse(str));
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(STORAGE_KEY, data).catch(() => {
      });
      return;
    }
    safeLocalSet(STORAGE_KEY, JSON.stringify(data));
  }
  function registerAutoSave(provider) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [STORAGE_KEY]: provider() }), { intervalMs: 12e3 });
    }
    return () => {
    };
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/chemistry.ts
  var FUNCTIONAL_GROUPS = {
    OH: {
      id: "OH",
      formula: "-OH",
      name: "Alcohol (Hydroxyl)",
      shortName: "Alcohol",
      spriteKey: "vial_oh",
      colorHex: 7259112,
      cssColor: "#4fa8d1",
      polarityDelta: 34,
      aromaNote: "Fresh & Botanical",
      solubilityNote: "H-bonding, water-soluble"
    },
    COOH: {
      id: "COOH",
      formula: "-COOH",
      name: "Carboxylic Acid",
      shortName: "Acid",
      spriteKey: "vial_cooh",
      colorHex: 15237978,
      cssColor: "#d96b43",
      polarityDelta: 46,
      aromaNote: "Sharp & Tangy",
      solubilityNote: "Strong H-bonding, highly water-soluble"
    },
    COO: {
      id: "COO",
      formula: "-COO-",
      name: "Ester",
      shortName: "Ester",
      spriteKey: "vial_coo",
      colorHex: 15909449,
      cssColor: "#d49a1e",
      polarityDelta: 22,
      aromaNote: "Sweet & Fruity",
      solubilityNote: "Moderate polarity, oil-soluble"
    },
    CHO: {
      id: "CHO",
      formula: "-CHO",
      name: "Aldehyde",
      shortName: "Aldehyde",
      spriteKey: "vial_cho",
      colorHex: 15906189,
      cssColor: "#c97e4f",
      polarityDelta: 26,
      aromaNote: "Warm & Spiced",
      solubilityNote: "Polar carbonyl, partly soluble"
    },
    NH2: {
      id: "NH2",
      formula: "-NH2",
      name: "Amine",
      shortName: "Amine",
      spriteKey: "vial_nh2",
      colorHex: 12161768,
      cssColor: "#8d62c4",
      polarityDelta: 30,
      aromaNote: "Lush Floral",
      solubilityNote: "Basic H-bonding, water-soluble"
    }
  };
  var GROUP_ORDER = ["OH", "COOH", "COO", "CHO", "NH2"];
  var SKELETONS = {
    isoamyl: {
      id: "isoamyl",
      name: "Isoamyl Chain",
      shortLabel: "Isoamyl",
      formula: "C5H11-",
      basePolarity: 12,
      nodes: [
        { x: -0.58, y: -0.22 },
        { x: -0.34, y: 0.08 },
        { x: -0.52, y: 0.36 },
        { x: -0.04, y: -0.06 },
        { x: 0.22, y: 0.14 }
      ],
      bonds: [
        { from: 0, to: 1 },
        { from: 2, to: 1 },
        { from: 1, to: 3 },
        { from: 3, to: 4 }
      ],
      sites: [
        { x: 0.46, y: -0.34, label: "Site A" },
        { x: 0.46, y: 0.34, label: "Site B" }
      ]
    },
    salicyl: {
      id: "salicyl",
      name: "Salicyl Ring",
      shortLabel: "Salicyl",
      formula: "C6H4-",
      basePolarity: 18,
      nodes: [
        { x: -0.34, y: -0.22 },
        { x: -0.08, y: -0.36 },
        { x: 0.18, y: -0.2 },
        { x: 0.18, y: 0.14 },
        { x: -0.08, y: 0.3 },
        { x: -0.34, y: 0.14 }
      ],
      bonds: [
        { from: 0, to: 1, double: true },
        { from: 1, to: 2 },
        { from: 2, to: 3, double: true },
        { from: 3, to: 4 },
        { from: 4, to: 5, double: true },
        { from: 5, to: 0 }
      ],
      sites: [
        { x: 0.46, y: -0.34, label: "Ortho 1" },
        { x: 0.46, y: 0.34, label: "Ortho 2" }
      ]
    },
    vanillyl: {
      id: "vanillyl",
      name: "Vanillyl Ring",
      shortLabel: "Vanillyl",
      formula: "C7H7O-",
      basePolarity: 24,
      nodes: [
        { x: -0.34, y: -0.2 },
        { x: -0.08, y: -0.34 },
        { x: 0.18, y: -0.18 },
        { x: 0.18, y: 0.14 },
        { x: -0.08, y: 0.3 },
        { x: -0.34, y: 0.14 },
        { x: -0.56, y: 0.28, label: "OCH3" }
      ],
      bonds: [
        { from: 0, to: 1, double: true },
        { from: 1, to: 2 },
        { from: 2, to: 3, double: true },
        { from: 3, to: 4 },
        { from: 4, to: 5, double: true },
        { from: 5, to: 0 },
        { from: 5, to: 6 }
      ],
      sites: [
        { x: 0.46, y: -0.34, label: "Para" },
        { x: 0.46, y: 0.34, label: "Meta" }
      ]
    },
    cinnamyl: {
      id: "cinnamyl",
      name: "Cinnamyl Chain",
      shortLabel: "Cinnamyl",
      formula: "C6H5-C2H2-",
      basePolarity: 16,
      nodes: [
        { x: -0.58, y: -0.14 },
        { x: -0.4, y: -0.28 },
        { x: -0.2, y: -0.14 },
        { x: -0.2, y: 0.12 },
        { x: -0.4, y: 0.26 },
        { x: -0.58, y: 0.12 },
        { x: 0.04, y: -0.04 },
        { x: 0.24, y: 0.14 }
      ],
      bonds: [
        { from: 0, to: 1, double: true },
        { from: 1, to: 2 },
        { from: 2, to: 3, double: true },
        { from: 3, to: 4 },
        { from: 4, to: 5, double: true },
        { from: 5, to: 0 },
        { from: 2, to: 6 },
        { from: 6, to: 7, double: true }
      ],
      sites: [
        { x: 0.46, y: -0.34, label: "End C" },
        { x: 0.46, y: 0.34, label: "Allylic" }
      ]
    },
    octyl: {
      id: "octyl",
      name: "Octyl Citrus",
      shortLabel: "Octyl",
      formula: "C8H17-",
      basePolarity: 10,
      nodes: [
        { x: -0.62, y: 0.14 },
        { x: -0.44, y: -0.12 },
        { x: -0.26, y: 0.14 },
        { x: -0.08, y: -0.12 },
        { x: 0.1, y: 0.14 },
        { x: 0.26, y: -0.08 }
      ],
      bonds: [
        { from: 0, to: 1 },
        { from: 1, to: 2 },
        { from: 2, to: 3 },
        { from: 3, to: 4 },
        { from: 4, to: 5 }
      ],
      sites: [
        { x: 0.46, y: -0.34, label: "C1" },
        { x: 0.46, y: 0.34, label: "C2" }
      ]
    }
  };
  var SKELETON_ORDER = ["isoamyl", "salicyl", "vanillyl", "cinnamyl", "octyl"];
  var RECIPES = [
    {
      id: "banana_isoamyl",
      scentName: "Ripe Banana",
      chemicalName: "Isoamyl Acetate",
      skeletonId: "isoamyl",
      directGroups: ["COO"],
      esterificationPath: true,
      hint: "Isoamyl + Ester (-COO-), or Esterify -OH + -COOH!",
      aromaProfile: "Sweet Tropical Banana",
      polarityLabel: "Moderate",
      solubilityLabel: "Oil-Soluble",
      liquidColor: 16243823,
      ribbonColors: [16441978, 16234871, 14217372],
      rewardCoins: 35,
      rewardRep: 12
    },
    {
      id: "wintergreen_salicyl",
      scentName: "Wintergreen Mint",
      chemicalName: "Methyl Salicylate",
      skeletonId: "salicyl",
      directGroups: ["OH", "COO"],
      esterificationPath: true,
      hint: "Salicyl + -OH & -COO-, or Esterify -OH + -COOH!",
      aromaProfile: "Cool Crisp Wintergreen",
      polarityLabel: "Moderate-High",
      solubilityLabel: "Partly Soluble",
      liquidColor: 8377528,
      ribbonColors: [9365192, 12120292, 10213106],
      rewardCoins: 42,
      rewardRep: 15
    },
    {
      id: "vanilla_vanillin",
      scentName: "Golden Vanilla",
      chemicalName: "Vanillin",
      skeletonId: "vanillyl",
      directGroups: ["OH", "CHO"],
      hint: "Vanillyl Ring + Alcohol (-OH) + Aldehyde (-CHO)",
      aromaProfile: "Creamy Sweet Vanilla Bean",
      polarityLabel: "High",
      solubilityLabel: "Partly Water-Soluble",
      liquidColor: 16111271,
      ribbonColors: [16244146, 15906971, 16772809],
      rewardCoins: 40,
      rewardRep: 15
    },
    {
      id: "cinnamon_spice",
      scentName: "Autumn Cinnamon",
      chemicalName: "Cinnamaldehyde",
      skeletonId: "cinnamyl",
      directGroups: ["CHO"],
      hint: "Cinnamyl Chain + Aldehyde (-CHO)",
      aromaProfile: "Warm Harvest Cinnamon Spice",
      polarityLabel: "Moderate",
      solubilityLabel: "Oil-Soluble",
      liquidColor: 14255703,
      ribbonColors: [15243624, 16041082, 14248786],
      rewardCoins: 38,
      rewardRep: 14,
      isAutumnSpecial: true
    },
    {
      id: "orange_octyl",
      scentName: "Sunlit Orange",
      chemicalName: "Octyl Acetate",
      skeletonId: "octyl",
      directGroups: ["COO"],
      esterificationPath: true,
      hint: "Octyl + Ester (-COO-), or Esterify -OH + -COOH!",
      aromaProfile: "Zesty Sweet Mandarin",
      polarityLabel: "Low-Moderate",
      solubilityLabel: "Oil-Soluble",
      liquidColor: 16098907,
      ribbonColors: [16233066, 16441484, 15895659],
      rewardCoins: 36,
      rewardRep: 13,
      isAutumnSpecial: true
    },
    {
      id: "jasmine_floral",
      scentName: "Night Jasmine",
      chemicalName: "Methyl Anthranilate",
      skeletonId: "salicyl",
      directGroups: ["NH2", "COO"],
      hint: "Salicyl Ring + Amine (-NH2) + Ester (-COO-)",
      aromaProfile: "Lush Blooming Jasmine",
      polarityLabel: "High",
      solubilityLabel: "Partly Water-Soluble",
      liquidColor: 13214699,
      ribbonColors: [14005234, 15906516, 12113143],
      rewardCoins: 48,
      rewardRep: 18
    },
    {
      id: "spiced_clove",
      scentName: "Harvest Clove",
      chemicalName: "Vanillyl Acetate",
      skeletonId: "vanillyl",
      directGroups: ["COO"],
      esterificationPath: true,
      hint: "Vanillyl + Ester (-COO-), or Esterify -OH + -COOH!",
      aromaProfile: "Rich Spiced Autumn Clove",
      polarityLabel: "Moderate",
      solubilityLabel: "Oil-Soluble",
      liquidColor: 13204323,
      ribbonColors: [14257266, 15909500, 12097236],
      rewardCoins: 45,
      rewardRep: 16,
      isAutumnSpecial: true
    },
    {
      id: "rose_cinnamyl",
      scentName: "Greenhouse Rose",
      chemicalName: "Cinnamyl Alcohol",
      skeletonId: "cinnamyl",
      directGroups: ["OH"],
      hint: "Cinnamyl Chain + Alcohol (-OH)",
      aromaProfile: "Dewy Hyacinth & Rose",
      polarityLabel: "Moderate-High",
      solubilityLabel: "Partly Water-Soluble",
      liquidColor: 15441588,
      ribbonColors: [16101572, 16241348, 14217416],
      rewardCoins: 32,
      rewardRep: 11
    }
  ];
  var CUSTOMER_NAMES = [
    "Flora the Florist",
    "Baker Bram",
    "Tea Master Lin",
    "Countess Mallow",
    "Botanist Theo",
    "Apothecary Wren",
    "Orchardist Mae",
    "Candle Maker Ivo"
  ];
  function getRecipeById(id) {
    return RECIPES.find((r) => r.id === id);
  }
  function checkUnstableCombo(skeletonId, groups) {
    if (groups.length < 2) return null;
    const sorted = [...groups].sort().join("+");
    if (groups[0] === groups[1]) {
      return `Poof! Too much ${FUNCTIONAL_GROUPS[groups[0]].formula} \u2014 fizzy overflow!`;
    }
    if (sorted === "COOH+NH2") {
      return "Poof! Acid + Amine salt froth \u2014 beaker rinsed!";
    }
    if (sorted === "CHO+NH2") {
      return "Poof! Aldehyde + Amine cloud \u2014 beaker rinsed!";
    }
    if (sorted === "CHO+COOH") {
      return "Poof! Acidic aldehyde fizz \u2014 beaker rinsed!";
    }
    if (sorted === "COO+COOH") {
      return "Poof! Excess acid hydrolyzed the ester \u2014 rinsed!";
    }
    if (sorted === "NH2+OH" && skeletonId !== "salicyl") {
      return "Poof! Unstable floral emulsion \u2014 beaker rinsed!";
    }
    return null;
  }
  function groupsMatch(present, required) {
    if (present.length !== required.length) return false;
    const a = [...present].sort();
    const b = [...required].sort();
    return a.every((v, i) => v === b[i]);
  }
  function evaluateBeaker(beaker) {
    const skel = SKELETONS[beaker.skeletonId];
    const present = beaker.attachedGroups.filter((g) => g !== null);
    const hasOH = present.includes("OH");
    const hasCOOH = present.includes("COOH");
    beaker.canEsterify = hasOH && hasCOOH && !beaker.esterified;
    let polarity = skel.basePolarity;
    for (const g of present) {
      polarity += FUNCTIONAL_GROUPS[g].polarityDelta;
    }
    if (beaker.esterified) {
      polarity = Math.min(72, Math.max(32, skel.basePolarity + 24));
    }
    polarity = Math.min(100, Math.max(5, polarity));
    beaker.polarityValue = polarity;
    if (polarity < 30) {
      beaker.polarityLabel = `Low (${polarity}%)`;
      beaker.solubilityLabel = "Oil-Soluble";
    } else if (polarity < 58) {
      beaker.polarityLabel = `Moderate (${polarity}%)`;
      beaker.solubilityLabel = "Partly Soluble";
    } else if (polarity < 80) {
      beaker.polarityLabel = `High (${polarity}%)`;
      beaker.solubilityLabel = "Water-Soluble";
    } else {
      beaker.polarityLabel = `Very High (${polarity}%)`;
      beaker.solubilityLabel = "Highly Water-Soluble";
    }
    let matched = null;
    for (const recipe of RECIPES) {
      if (recipe.skeletonId !== beaker.skeletonId) continue;
      if (beaker.esterified && recipe.esterificationPath) {
        matched = recipe;
        break;
      }
      if (groupsMatch(present, recipe.directGroups)) {
        matched = recipe;
        break;
      }
    }
    if (matched) {
      beaker.matchedRecipeId = matched.id;
      beaker.aromaLabel = `${matched.scentName} (${matched.chemicalName})`;
      beaker.liquidColor = matched.liquidColor;
      beaker.statusHint = beaker.esterBonus ? "Esterified perfection! Serve this scent for a bonus!" : "Signature scent ready! Bottle & Serve to a matching order.";
      return;
    }
    beaker.matchedRecipeId = null;
    if (beaker.canEsterify) {
      beaker.aromaLabel = "Alcohol + Acid Blend";
      beaker.liquidColor = 16041082;
      beaker.statusHint = 'Ready for Esterification! Tap "Catalyze Ester!" or press E.';
      return;
    }
    if (present.length === 0) {
      beaker.aromaLabel = `Neutral ${skel.shortLabel}`;
      beaker.liquidColor = 14413544;
      beaker.statusHint = "Drag or tap a reagent vial onto a glowing bond site.";
    } else if (present.length === 1) {
      const g = FUNCTIONAL_GROUPS[present[0]];
      beaker.aromaLabel = `${skel.shortLabel} ${g.shortName}`;
      beaker.liquidColor = g.colorHex;
      beaker.statusHint = present[0] === "OH" ? "Add -COOH to catalyze an Ester, or pair another group!" : present[0] === "COOH" ? "Add -OH to catalyze a fruity Ester reaction!" : "Add a second functional group or switch skeletons.";
    } else {
      const g0 = FUNCTIONAL_GROUPS[present[0]];
      beaker.aromaLabel = `${g0.shortName} Blend`;
      beaker.liquidColor = g0.colorHex;
      beaker.statusHint = "Unusual blend \u2014 adjust groups or rinse the beaker.";
    }
  }
  function createInitialBeaker(id, unlocked) {
    const beaker = {
      id,
      unlocked,
      skeletonId: id === 0 ? "isoamyl" : id === 1 ? "salicyl" : "vanillyl",
      attachedGroups: [null, null],
      esterified: false,
      esterBonus: false,
      stability: 100,
      separating: false,
      fizzing: false,
      fizzTimer: 0,
      matchedRecipeId: null,
      aromaLabel: "Neutral Isoamyl",
      polarityValue: 12,
      polarityLabel: "Low (12%)",
      solubilityLabel: "Oil-Soluble",
      liquidColor: 14413544,
      statusHint: "Drag or tap a reagent vial onto a glowing bond site.",
      canEsterify: false
    };
    evaluateBeaker(beaker);
    return beaker;
  }

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    screen = "title";
    coins = DEFAULT_SAVE.coins;
    reputation = DEFAULT_SAVE.reputation;
    ordersCompleted = DEFAULT_SAVE.ordersCompleted;
    upgrades = structuredClone(DEFAULT_SAVE.upgrades);
    beakers = [];
    orders = [];
    activeBeakerId = 0;
    selectedGroupId = null;
    fairActive = false;
    fairTimeRemaining = 0;
    fairCooldown = 28;
    audio;
    hudCallbacks = null;
    unsubAutoSave = null;
    orderSeq = 1;
    simPaused = false;
    elapsedTime = 0;
    ambientRibbonTimer = 0;
    separationCheckTimer = 6;
    // Visuals
    bgImage;
    herbLeft;
    herbRight;
    shelfGfx;
    ribbonGfx;
    fizzGfx;
    draftGfx;
    beakerVisuals = [];
    vialVisuals = [];
    stirrerContainer;
    stirrerSprite;
    stirrerRing;
    stirrerLabel;
    stirrerHomeX = 0;
    stirrerHomeY = 0;
    stirrerAnimTimer = 0;
    stirrerTargetBeakerId = 0;
    dragGhost = null;
    ribbons = [];
    bubbles = [];
    draftStreaks = [];
    floatingNotes = [];
    resizeHandler;
    constructor() {
      super("LabScene");
    }
    bindExternal(audio, callbacks) {
      this.audio = audio;
      this.hudCallbacks = callbacks;
    }
    applySaveData(save) {
      this.coins = save.coins;
      this.reputation = save.reputation;
      this.ordersCompleted = save.ordersCompleted;
      this.upgrades = structuredClone(save.upgrades);
      for (let i = 0; i < this.beakers.length; i++) {
        this.beakers[i].unlocked = i < this.upgrades.beakerCount;
      }
      this.layoutAll();
      this.hudCallbacks?.onStateChanged();
    }
    getSaveSnapshot() {
      return {
        schemaVersion: 1,
        coins: this.coins,
        reputation: this.reputation,
        ordersCompleted: this.ordersCompleted,
        upgrades: structuredClone(this.upgrades),
        muted: this.audio ? this.audio.isMuted() : false
      };
    }
    preload() {
      this.load.image("workbench_bg", "assets/backgrounds/workbench_bg.png");
      this.load.image("beaker_glass", "assets/sprites/beaker_glass.png");
      this.load.image("vial_oh", "assets/sprites/vial_oh.png");
      this.load.image("vial_cooh", "assets/sprites/vial_cooh.png");
      this.load.image("vial_coo", "assets/sprites/vial_coo.png");
      this.load.image("vial_cho", "assets/sprites/vial_cho.png");
      this.load.image("vial_nh2", "assets/sprites/vial_nh2.png");
      this.load.image("stirrer_rod", "assets/sprites/stirrer_rod.png");
      this.load.image("potted_herbs", "assets/sprites/potted_herbs.png");
      this.load.image("perfume_bottle", "assets/sprites/perfume_bottle.png");
    }
    create() {
      this.elapsedTime = 0;
      this.simPaused = false;
      this.ribbons = [];
      this.bubbles = [];
      this.draftStreaks = [];
      this.floatingNotes = [];
      this.beakerVisuals = [];
      this.vialVisuals = [];
      this.selectedGroupId = null;
      this.stirrerAnimTimer = 0;
      this.beakers = [
        createInitialBeaker(0, true),
        createInitialBeaker(1, this.upgrades.beakerCount >= 2),
        createInitialBeaker(2, this.upgrades.beakerCount >= 3)
      ];
      this.activeBeakerId = 0;
      this.orders = [];
      this.spawnOrder(false, "banana_isoamyl");
      this.spawnOrder(false, "wintergreen_salicyl");
      this.spawnOrder(false, "vanilla_vanillin");
      this.bgImage = this.add.image(0, 0, "workbench_bg").setOrigin(0.5).setDepth(0);
      this.herbLeft = this.add.image(0, 0, "potted_herbs").setOrigin(0.5).setDepth(2).setAlpha(0.95);
      this.herbRight = this.add.image(0, 0, "potted_herbs").setOrigin(0.5).setDepth(2).setAlpha(0.95);
      this.shelfGfx = this.add.graphics().setDepth(4);
      this.draftGfx = this.add.graphics().setDepth(6);
      for (let i = 0; i < 14; i++) {
        this.draftStreaks.push({
          x: Math.random() * 1400,
          y: 90 + Math.random() * 480,
          len: 70 + Math.random() * 110,
          speed: 130 + Math.random() * 140,
          alpha: 0.14 + Math.random() * 0.22
        });
      }
      for (let i = 0; i < 3; i++) {
        this.beakerVisuals.push(this.createBeakerVisual(i));
      }
      for (const gid of GROUP_ORDER) {
        this.vialVisuals.push(this.createVialVisual(gid));
      }
      this.createStirrerVisual();
      this.ribbonGfx = this.add.graphics().setDepth(22);
      this.fizzGfx = this.add.graphics().setDepth(24);
      for (let i = 0; i < 5; i++) {
        this.spawnScentRibbon(
          260 + i * 180,
          240 + i % 2 * 110,
          [16244146, 12120292, 14005234, 16101572, 16441978][i % 5],
          false
        );
      }
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "playing") {
          this.stirActiveBeaker();
        }
      });
      this.input.keyboard?.on("keydown-E", () => {
        if (this.screen === "playing") {
          this.catalyzeEster(this.activeBeakerId);
        }
      });
      this.input.keyboard?.on("keydown-ONE", () => this.selectBeaker(0));
      this.input.keyboard?.on("keydown-TWO", () => this.selectBeaker(1));
      this.input.keyboard?.on("keydown-THREE", () => this.selectBeaker(2));
      this.layoutAll();
      this.resizeHandler = () => this.layoutAll();
      this.scale.on("resize", this.resizeHandler);
      this.unsubAutoSave = registerAutoSave(() => this.getSaveSnapshot());
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
      });
      this.hudCallbacks?.onStateChanged();
    }
    createBeakerVisual(id) {
      const container = this.add.container(0, 0).setDepth(10);
      const haloGfx = this.add.graphics();
      const liquidGfx = this.add.graphics();
      const glassSprite = this.add.image(0, 0, "beaker_glass").setOrigin(0.5);
      const molGfx = this.add.graphics();
      const nameLabel = this.add.text(0, -118, `Beaker #${id + 1}`, {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: "15px",
        color: "#fff8ea",
        stroke: "#3a2510",
        strokeThickness: 4
      }).setOrigin(0.5);
      const actionBtnBg = this.add.graphics();
      const actionBtnText = this.add.text(0, 120, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#2b1905"
      }).setOrigin(0.5);
      const actionBtnZone = this.add.zone(0, 120, 150, 34).setInteractive({ useHandCursor: true });
      const siteZones = [];
      const siteLabels = [];
      const siteBadges = [];
      for (let s = 0; s < 2; s++) {
        const z = this.add.zone(0, 0, 56, 56).setInteractive({ useHandCursor: true });
        z.on("pointerdown", () => {
          this.audio?.unlock();
          if (this.screen !== "playing") return;
          this.selectBeaker(id);
          if (this.selectedGroupId) {
            this.attachGroup(id, s, this.selectedGroupId);
          } else if (this.beakers[id].attachedGroups[s]) {
            this.beakers[id].attachedGroups[s] = null;
            this.beakers[id].esterified = false;
            this.beakers[id].esterBonus = false;
            evaluateBeaker(this.beakers[id]);
            this.audio?.play("clink", 0.45);
            this.hudCallbacks?.onStateChanged();
          } else {
            this.hudCallbacks?.onToast("Drag a reagent vial here, or tap a vial below first!");
          }
        });
        const lbl = this.add.text(0, 0, "", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "10px",
          color: "#5a4634"
        }).setOrigin(0.5);
        const badge = this.add.text(0, 0, "+", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "13px",
          color: "#2c2117",
          fontStyle: "bold"
        }).setOrigin(0.5);
        siteZones.push(z);
        siteLabels.push(lbl);
        siteBadges.push(badge);
      }
      glassSprite.setInteractive({ useHandCursor: true });
      glassSprite.on("pointerdown", () => {
        this.audio?.unlock();
        if (this.screen !== "playing") return;
        this.selectBeaker(id);
      });
      const bv = {
        id,
        container,
        haloGfx,
        liquidGfx,
        glassSprite,
        molGfx,
        siteZones,
        siteLabels,
        siteBadges,
        nameLabel,
        actionBtnBg,
        actionBtnText,
        actionBtnZone,
        actionMode: "none",
        worldX: 0,
        worldY: 0,
        radius: 90
      };
      actionBtnZone.on("pointerdown", () => {
        this.audio?.unlock();
        if (this.screen !== "playing") return;
        this.selectBeaker(id);
        if (bv.actionMode === "esterify") {
          this.catalyzeEster(id);
        } else if (bv.actionMode === "serve") {
          this.serveBeaker(id);
        } else if (bv.actionMode === "stir") {
          this.stirBeaker(id);
        }
      });
      container.add([
        haloGfx,
        liquidGfx,
        glassSprite,
        molGfx,
        ...siteZones,
        ...siteLabels,
        ...siteBadges,
        nameLabel,
        actionBtnBg,
        actionBtnText,
        actionBtnZone
      ]);
      return bv;
    }
    createVialVisual(groupId) {
      const def = FUNCTIONAL_GROUPS[groupId];
      const container = this.add.container(0, 0).setDepth(16);
      const ringGfx = this.add.graphics();
      const sprite = this.add.image(0, -10, def.spriteKey).setOrigin(0.5);
      const formulaText = this.add.text(0, 29, def.formula, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#2c2117",
        backgroundColor: "rgba(253,247,234,0.92)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      const nameText = this.add.text(0, 47, def.shortName, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "11px",
        color: "#fff7e6",
        stroke: "#3a2510",
        strokeThickness: 3
      }).setOrigin(0.5);
      container.add([ringGfx, sprite, formulaText, nameText]);
      const hitZone = this.add.zone(0, 4, 78, 96).setInteractive({ useHandCursor: true, draggable: true });
      container.add(hitZone);
      const vv = {
        groupId,
        container,
        ringGfx,
        sprite,
        formulaText,
        nameText,
        homeX: 0,
        homeY: 0,
        dragging: false
      };
      hitZone.on("pointerdown", () => {
        this.audio?.unlock();
        if (this.screen !== "playing") return;
        this.audio?.play("clink", 0.4);
        this.selectedGroupId = this.selectedGroupId === groupId ? null : groupId;
        this.hudCallbacks?.onStateChanged();
      });
      hitZone.on("dragstart", (pointer) => {
        if (this.screen !== "playing") return;
        vv.dragging = true;
        this.selectedGroupId = groupId;
        if (this.dragGhost) {
          this.dragGhost.destroy();
        }
        this.dragGhost = this.add.image(pointer.x, pointer.y, def.spriteKey).setScale(0.32).setAngle(-14).setDepth(30).setAlpha(0.92);
      });
      hitZone.on("drag", (pointer) => {
        if (!vv.dragging || !this.dragGhost) return;
        this.dragGhost.setPosition(pointer.x, pointer.y);
      });
      hitZone.on("dragend", (pointer) => {
        vv.dragging = false;
        if (this.dragGhost) {
          this.dragGhost.destroy();
          this.dragGhost = null;
        }
        if (this.screen !== "playing") return;
        this.tryDropVialAt(pointer.x, pointer.y, groupId);
      });
      return vv;
    }
    createStirrerVisual() {
      this.stirrerContainer = this.add.container(0, 0).setDepth(18);
      this.stirrerRing = this.add.graphics();
      this.stirrerSprite = this.add.image(0, -8, "stirrer_rod").setOrigin(0.5);
      this.stirrerLabel = this.add.text(0, 36, "Stirrer", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "12px",
        color: "#fff7e6",
        stroke: "#3a2510",
        strokeThickness: 3
      }).setOrigin(0.5);
      const zone = this.add.zone(0, 0, 82, 92).setInteractive({ useHandCursor: true });
      zone.on("pointerdown", () => {
        this.audio?.unlock();
        if (this.screen !== "playing") return;
        this.stirActiveBeaker();
      });
      this.stirrerContainer.add([this.stirrerRing, this.stirrerSprite, this.stirrerLabel, zone]);
    }
    tryDropVialAt(x, y, groupId) {
      let bestBeaker = -1;
      let bestSite = -1;
      let bestDist = 145;
      for (const bv of this.beakerVisuals) {
        const beaker = this.beakers[bv.id];
        if (!beaker.unlocked) continue;
        const skel = SKELETONS[beaker.skeletonId];
        for (let s = 0; s < skel.sites.length; s++) {
          const sx = bv.worldX + skel.sites[s].x * bv.radius * 0.72;
          const sy = bv.worldY + skel.sites[s].y * bv.radius * 0.72;
          const d = import_phaser.default.Math.Distance.Between(x, y, sx, sy);
          if (d < bestDist) {
            bestDist = d;
            bestBeaker = bv.id;
            bestSite = s;
          }
        }
        const centerDist = import_phaser.default.Math.Distance.Between(x, y, bv.worldX, bv.worldY);
        if (bestBeaker === -1 && centerDist < bv.radius * 1.1) {
          bestBeaker = bv.id;
          bestSite = beaker.attachedGroups[0] === null ? 0 : beaker.attachedGroups[1] === null ? 1 : 0;
        }
      }
      if (bestBeaker !== -1 && bestSite !== -1) {
        this.selectBeaker(bestBeaker);
        this.attachGroup(bestBeaker, bestSite, groupId);
      }
    }
    layoutAll() {
      if (!this.scale || !this.bgImage || !this.shelfGfx) return;
      const w = this.scale.width || window.innerWidth;
      const h = this.scale.height || window.innerHeight;
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const isCompact = w < 960 || h < 500;
      const herbScale = isCompact ? 0.28 : 0.42;
      this.herbLeft?.setPosition(isCompact ? 34 : 58, h - (isCompact ? 42 : 66)).setScale(herbScale);
      this.herbRight?.setPosition(w - (isCompact ? 34 : 58), h - (isCompact ? 42 : 66)).setScale(herbScale);
      const leftMargin = w < 960 ? 210 : 272;
      const rightMargin = w < 960 ? 210 : 268;
      const centerLeft = Math.min(leftMargin, w * 0.25);
      const centerRight = Math.max(w - rightMargin, w * 0.75);
      const centerW = Math.max(240, centerRight - centerLeft);
      const centerX = centerLeft + centerW / 2;
      const topSafe = h < 460 ? 54 : 80;
      const shelfHeight = h < 460 ? 86 : 116;
      const shelfY = h - shelfHeight / 2 - 8;
      const workCenterY = topSafe + (h - topSafe - shelfHeight) * 0.48;
      const unlockedCount = Math.max(1, Math.min(3, this.upgrades.beakerCount));
      const maxRadiusByH = (h - topSafe - shelfHeight) * 0.34;
      const maxRadiusByW = centerW / (unlockedCount * 2.38);
      const beakerRadius = import_phaser.default.Math.Clamp(Math.min(maxRadiusByH, maxRadiusByW), 56, 118);
      const spacing = unlockedCount === 1 ? 0 : Math.min(beakerRadius * 2.38, centerW / unlockedCount);
      const startX = centerX - (unlockedCount - 1) * spacing / 2;
      for (let i = 0; i < this.beakerVisuals.length; i++) {
        const bv = this.beakerVisuals[i];
        const unlocked = i < unlockedCount;
        this.beakers[i].unlocked = unlocked;
        bv.container.setVisible(unlocked);
        if (!unlocked) continue;
        bv.worldX = startX + i * spacing;
        bv.worldY = workCenterY;
        bv.radius = beakerRadius;
        bv.container.setPosition(bv.worldX, bv.worldY);
        const glassScale = beakerRadius * 2.45 / 512;
        bv.glassSprite.setScale(glassScale);
        bv.nameLabel.setPosition(0, -beakerRadius - 18);
        bv.actionBtnText.setPosition(0, beakerRadius + 24);
        bv.actionBtnZone.setPosition(0, beakerRadius + 24);
      }
      const itemCount = this.vialVisuals.length + 1;
      const shelfW = Math.min(w - (isCompact ? 100 : 180), isCompact ? 520 : 650);
      const shelfLeft = w / 2 - shelfW / 2;
      this.shelfGfx.clear();
      this.shelfGfx.fillStyle(4928028, 0.72);
      this.shelfGfx.fillRoundedRect(shelfLeft - 14, shelfY - (isCompact ? 38 : 48), shelfW + 28, isCompact ? 80 : 102, 20);
      this.shelfGfx.lineStyle(2, 13146695, 0.9);
      this.shelfGfx.strokeRoundedRect(shelfLeft - 14, shelfY - (isCompact ? 38 : 48), shelfW + 28, isCompact ? 80 : 102, 20);
      const stepX = shelfW / itemCount;
      const vialScale = isCompact ? 0.21 : 0.28;
      for (let i = 0; i < this.vialVisuals.length; i++) {
        const vv = this.vialVisuals[i];
        const x = shelfLeft + stepX * (i + 0.5);
        const y = shelfY;
        vv.homeX = x;
        vv.homeY = y;
        vv.container.setPosition(x, y);
        vv.sprite.setScale(vialScale);
        vv.formulaText.setPosition(0, isCompact ? 20 : 28).setFontSize(isCompact ? "11px" : "13px");
        vv.nameText.setPosition(0, isCompact ? 34 : 44).setFontSize(isCompact ? "10px" : "11px");
      }
      this.stirrerHomeX = shelfLeft + stepX * (itemCount - 0.5);
      this.stirrerHomeY = shelfY;
      if (this.stirrerAnimTimer <= 0) {
        this.stirrerContainer.setPosition(this.stirrerHomeX, this.stirrerHomeY);
      }
      this.stirrerSprite.setScale(isCompact ? 0.22 : 0.29);
      this.stirrerLabel.setPosition(0, isCompact ? 30 : 40).setFontSize(isCompact ? "10px" : "12px");
    }
    startGame() {
      this.audio?.unlock();
      this.screen = "playing";
      this.audio?.play("bell_chime", 0.45);
      this.hudCallbacks?.onStateChanged();
    }
    selectBeaker(id) {
      if (id < 0 || id >= this.beakers.length || !this.beakers[id].unlocked) return;
      this.activeBeakerId = id;
      this.hudCallbacks?.onStateChanged();
    }
    setBeakerSkeleton(beakerId, skeletonId) {
      const beaker = this.beakers[beakerId];
      if (!beaker || !beaker.unlocked) return;
      beaker.skeletonId = skeletonId;
      beaker.attachedGroups = [null, null];
      beaker.esterified = false;
      beaker.esterBonus = false;
      beaker.stability = 100;
      beaker.separating = false;
      evaluateBeaker(beaker);
      this.audio?.play("clink", 0.5);
      this.hudCallbacks?.onStateChanged();
    }
    clearBeaker(beakerId) {
      const beaker = this.beakers[beakerId];
      if (!beaker || !beaker.unlocked) return;
      beaker.attachedGroups = [null, null];
      beaker.esterified = false;
      beaker.esterBonus = false;
      beaker.stability = 100;
      beaker.separating = false;
      evaluateBeaker(beaker);
      this.audio?.play("clink", 0.45);
      this.hudCallbacks?.onStateChanged();
    }
    attachGroup(beakerId, siteIndex, groupId) {
      const beaker = this.beakers[beakerId];
      if (!beaker || !beaker.unlocked || siteIndex < 0 || siteIndex > 1) return;
      beaker.attachedGroups[siteIndex] = groupId;
      beaker.esterified = false;
      beaker.esterBonus = false;
      beaker.stability = Math.max(beaker.stability, 82);
      beaker.separating = false;
      const present = beaker.attachedGroups.filter((g) => g !== null);
      const unstableReason = checkUnstableCombo(beaker.skeletonId, present);
      if (unstableReason) {
        this.triggerFizzCloud(beakerId, unstableReason);
        return;
      }
      evaluateBeaker(beaker);
      this.audio?.play("attach", 0.65);
      const bv = this.beakerVisuals[beakerId];
      if (bv) {
        const col = FUNCTIONAL_GROUPS[groupId].colorHex;
        for (let i = 0; i < 6; i++) {
          this.spawnBubble(bv.worldX, bv.worldY, col);
        }
        if (beaker.matchedRecipeId) {
          const rec = getRecipeById(beaker.matchedRecipeId);
          if (rec) {
            this.spawnScentBurst(bv.worldX, bv.worldY, rec.ribbonColors, 3);
            this.spawnFloatingNote(bv.worldX, bv.worldY - bv.radius * 0.7, `${rec.scentName}!`, "#2c5a37");
          }
        }
      }
      this.hudCallbacks?.onStateChanged();
    }
    catalyzeEster(beakerId) {
      const beaker = this.beakers[beakerId];
      if (!beaker || !beaker.unlocked || !beaker.canEsterify) return false;
      beaker.esterified = true;
      beaker.esterBonus = true;
      beaker.attachedGroups = beaker.skeletonId === "salicyl" ? ["OH", "COO"] : ["COO", null];
      beaker.stability = 100;
      beaker.separating = false;
      evaluateBeaker(beaker);
      this.audio?.play("ester_shimmer", 0.75);
      const bv = this.beakerVisuals[beakerId];
      const rec = beaker.matchedRecipeId ? getRecipeById(beaker.matchedRecipeId) : null;
      if (bv) {
        const colors = rec ? rec.ribbonColors : [16441978, 16234871, 12120292];
        this.spawnScentBurst(bv.worldX, bv.worldY, colors, 7);
        this.spawnFloatingNote(
          bv.worldX,
          bv.worldY - bv.radius * 0.85,
          rec ? `Esterified: ${rec.scentName}!` : "Esterification!",
          "#8a5308"
        );
      }
      this.hudCallbacks?.onToast(
        rec ? `Esterification complete! ${rec.scentName} (${rec.chemicalName}) fills the studio with pastel scent ribbons!` : "Esterification complete! Sweet ester aroma fills the greenhouse!"
      );
      this.hudCallbacks?.onStateChanged();
      return true;
    }
    stirActiveBeaker() {
      const urgent = this.beakers.find((b) => b.unlocked && b.separating);
      this.stirBeaker(urgent ? urgent.id : this.activeBeakerId);
    }
    stirBeaker(beakerId) {
      const beaker = this.beakers[beakerId];
      if (!beaker || !beaker.unlocked) return;
      const wasSeparating = beaker.separating;
      const boost = 45 + this.upgrades.stirrerLevel * 20;
      beaker.stability = Math.min(100, beaker.stability + boost);
      if (beaker.stability >= 70) {
        beaker.separating = false;
      }
      this.stirrerTargetBeakerId = beakerId;
      this.stirrerAnimTimer = 0.55 - this.upgrades.stirrerLevel * 0.1;
      this.audio?.play("stir_swirl", 0.65);
      const bv = this.beakerVisuals[beakerId];
      if (bv) {
        for (let i = 0; i < 8; i++) {
          this.spawnBubble(bv.worldX, bv.worldY, 16773304);
        }
        if (wasSeparating) {
          this.spawnFloatingNote(bv.worldX, bv.worldY - bv.radius * 0.75, "Rescued!", "#2f7a44");
        }
      }
      this.hudCallbacks?.onStateChanged();
    }
    triggerFizzCloud(beakerId, reason) {
      const beaker = this.beakers[beakerId];
      if (!beaker) return;
      beaker.attachedGroups = [null, null];
      beaker.esterified = false;
      beaker.esterBonus = false;
      beaker.stability = 100;
      beaker.separating = false;
      beaker.fizzing = true;
      beaker.fizzTimer = 0.9;
      evaluateBeaker(beaker);
      this.audio?.play("fizz_cloud", 0.7);
      const bv = this.beakerVisuals[beakerId];
      if (bv) {
        const fizzColors = [16242923, 13954812, 16774084, 14218716];
        for (let i = 0; i < 22; i++) {
          this.spawnBubble(
            bv.worldX + import_phaser.default.Math.Between(-36, 36),
            bv.worldY + import_phaser.default.Math.Between(-24, 24),
            fizzColors[i % fizzColors.length],
            true
          );
        }
        this.spawnFloatingNote(bv.worldX, bv.worldY - bv.radius * 0.7, "FIZZ! Poof!", "#b84b68");
      }
      this.hudCallbacks?.onToast(reason);
      this.hudCallbacks?.onStateChanged();
    }
    findMatchingOrderForBeaker(beakerId) {
      const beaker = this.beakers[beakerId];
      if (!beaker || !beaker.matchedRecipeId) return void 0;
      return this.orders.find((o) => o.recipeId === beaker.matchedRecipeId);
    }
    serveBeaker(beakerId) {
      const order = this.findMatchingOrderForBeaker(beakerId);
      if (!order) return false;
      return this.serveOrder(order.uid, beakerId);
    }
    serveOrder(orderUid, preferredBeakerId) {
      let targetOrder;
      let targetBeaker;
      if (orderUid) {
        targetOrder = this.orders.find((o) => o.uid === orderUid);
        if (!targetOrder) return false;
        if (preferredBeakerId !== void 0 && this.beakers[preferredBeakerId]?.unlocked && this.beakers[preferredBeakerId]?.matchedRecipeId === targetOrder.recipeId) {
          targetBeaker = this.beakers[preferredBeakerId];
        } else {
          targetBeaker = this.beakers.find(
            (b) => b.unlocked && b.matchedRecipeId === targetOrder.recipeId
          );
        }
      } else {
        for (const ord of this.orders) {
          const b = this.beakers.find((bk) => bk.unlocked && bk.matchedRecipeId === ord.recipeId);
          if (b) {
            targetOrder = ord;
            targetBeaker = b;
            break;
          }
        }
      }
      if (!targetOrder || !targetBeaker) return false;
      const recipe = getRecipeById(targetOrder.recipeId);
      if (!recipe) return false;
      const infuserMult = 1 + this.upgrades.infuserLevel * 0.25;
      const esterBonusCoins = targetBeaker.esterBonus ? 12 : 0;
      const earnedCoins = Math.round((recipe.rewardCoins + targetOrder.bonusCoins + esterBonusCoins) * infuserMult);
      const earnedRep = recipe.rewardRep + (targetOrder.isRushOrder ? 8 : 0);
      this.coins += earnedCoins;
      this.reputation += earnedRep;
      this.ordersCompleted += 1;
      this.audio?.play("bell_chime", 0.78);
      const bv = this.beakerVisuals[targetBeaker.id];
      if (bv) {
        this.spawnScentBurst(bv.worldX, bv.worldY, recipe.ribbonColors, 8);
        this.spawnFloatingNote(
          bv.worldX,
          bv.worldY - bv.radius * 0.9,
          `+${earnedCoins} Coins!`,
          "#9c6508"
        );
        const flacon = this.add.image(bv.worldX, bv.worldY, "perfume_bottle").setScale(0.18).setDepth(28);
        this.tweens.add({
          targets: flacon,
          y: bv.worldY - 95,
          scale: 0.34,
          alpha: 0,
          duration: 900,
          ease: "Cubic.easeOut",
          onComplete: () => flacon.destroy()
        });
      }
      targetBeaker.attachedGroups = [null, null];
      targetBeaker.esterified = false;
      targetBeaker.esterBonus = false;
      targetBeaker.stability = 100;
      targetBeaker.separating = false;
      evaluateBeaker(targetBeaker);
      this.orders = this.orders.filter((o) => o.uid !== targetOrder.uid);
      this.spawnOrder(this.fairActive);
      if (!this.fairActive && this.ordersCompleted > 0 && this.ordersCompleted % 4 === 0) {
        this.triggerAutumnFair();
      }
      persistSaveData(this.getSaveSnapshot());
      this.hudCallbacks?.onToast(
        `Delivered ${recipe.scentName} to ${targetOrder.customerName}! (+${earnedCoins} coins)`
      );
      this.hudCallbacks?.onStateChanged();
      return true;
    }
    triggerAutumnFair() {
      if (this.fairActive) return;
      this.fairActive = true;
      this.fairTimeRemaining = 48;
      this.audio?.play("fair_horn", 0.7);
      if (this.orders.length < 4) {
        this.spawnOrder(true);
      } else {
        const target = this.orders[this.orders.length - 1];
        target.isRushOrder = true;
        target.maxTime = 42;
        target.timeRemaining = 42;
        target.bonusCoins = 24;
      }
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      this.spawnScentBurst(w * 0.25, h * 0.42, [15243624, 16041082, 14248786, 16101572], 6);
      this.hudCallbacks?.onToast(
        "Autumn Harvest Fair has begun! Rush orders pay bonus coins while warm breezes carry aromas across the lab!"
      );
      this.hudCallbacks?.onStateChanged();
    }
    buyUpgrade(key) {
      if (key === "beaker") {
        if (this.upgrades.beakerCount >= 3) return false;
        const cost = this.upgrades.beakerCount === 1 ? 60 : 140;
        if (this.coins < cost) return false;
        this.coins -= cost;
        this.upgrades.beakerCount += 1;
        this.beakers[this.upgrades.beakerCount - 1].unlocked = true;
        this.layoutAll();
        this.audio?.play("upgrade", 0.75);
        this.hudCallbacks?.onToast(`Unlocked Beaker #${this.upgrades.beakerCount}! Brew multiple scents at once!`);
      } else if (key === "stirrer") {
        if (this.upgrades.stirrerLevel >= 2) return false;
        const cost = this.upgrades.stirrerLevel === 0 ? 50 : 110;
        if (this.coins < cost) return false;
        this.coins -= cost;
        this.upgrades.stirrerLevel += 1;
        this.audio?.play("upgrade", 0.75);
        this.hudCallbacks?.onToast(`Brass Stirrer upgraded to Tier ${this.upgrades.stirrerLevel + 1}!`);
      } else if (key === "infuser") {
        if (this.upgrades.infuserLevel >= 2) return false;
        const cost = this.upgrades.infuserLevel === 0 ? 75 : 150;
        if (this.coins < cost) return false;
        this.coins -= cost;
        this.upgrades.infuserLevel += 1;
        this.audio?.play("upgrade", 0.75);
        this.hudCallbacks?.onToast(`Aromatic Infuser Tier ${this.upgrades.infuserLevel + 1}! Higher payouts & calmer brews!`);
      }
      persistSaveData(this.getSaveSnapshot());
      this.hudCallbacks?.onStateChanged();
      return true;
    }
    spawnOrder(isRush, forcedRecipeId) {
      const activeIds = new Set(this.orders.map((o) => o.recipeId));
      let pool = RECIPES.filter((r) => !activeIds.has(r.id));
      if (isRush) {
        const autumnPool = pool.filter((r) => r.isAutumnSpecial || r.esterificationPath);
        if (autumnPool.length > 0) pool = autumnPool;
      }
      if (pool.length === 0) pool = RECIPES;
      const chosen = forcedRecipeId ? getRecipeById(forcedRecipeId) ?? pool[0] : pool[Math.floor(Math.random() * pool.length)];
      const customer = CUSTOMER_NAMES[(this.orderSeq + Math.floor(Math.random() * 3)) % CUSTOMER_NAMES.length];
      this.orders.push({
        uid: `ord_${this.orderSeq++}`,
        recipeId: chosen.id,
        customerName: customer,
        isRushOrder: isRush,
        maxTime: isRush ? 44 : 0,
        timeRemaining: isRush ? 44 : 0,
        bonusCoins: isRush ? 22 : 0
      });
    }
    spawnScentRibbon(x, y, color, fast = true) {
      this.ribbons.push({
        x,
        y,
        vx: fast ? import_phaser.default.Math.FloatBetween(26, 68) : import_phaser.default.Math.FloatBetween(14, 30),
        vy: fast ? import_phaser.default.Math.FloatBetween(-28, -8) : import_phaser.default.Math.FloatBetween(-10, 6),
        phase: Math.random() * Math.PI * 2,
        freq: import_phaser.default.Math.FloatBetween(0.03, 0.055),
        amp: import_phaser.default.Math.FloatBetween(12, 26),
        length: import_phaser.default.Math.FloatBetween(85, 165),
        color,
        alpha: 0.78,
        life: 0,
        maxLife: fast ? import_phaser.default.Math.FloatBetween(3.2, 5) : import_phaser.default.Math.FloatBetween(5.5, 8),
        width: import_phaser.default.Math.FloatBetween(5, 10)
      });
    }
    spawnScentBurst(x, y, colors, count) {
      for (let i = 0; i < count; i++) {
        this.spawnScentRibbon(
          x + import_phaser.default.Math.Between(-28, 28),
          y + import_phaser.default.Math.Between(-24, 24),
          colors[i % colors.length],
          true
        );
      }
    }
    spawnBubble(x, y, color, large = false) {
      this.bubbles.push({
        x,
        y,
        vx: import_phaser.default.Math.FloatBetween(large ? -45 : -18, large ? 45 : 18),
        vy: import_phaser.default.Math.FloatBetween(large ? -95 : -42, large ? -38 : -16),
        r: large ? import_phaser.default.Math.FloatBetween(7, 16) : import_phaser.default.Math.FloatBetween(3, 7),
        color,
        alpha: 0.9,
        life: 0,
        maxLife: large ? import_phaser.default.Math.FloatBetween(0.65, 1.15) : import_phaser.default.Math.FloatBetween(0.4, 0.8)
      });
    }
    spawnFloatingNote(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: "18px",
        color,
        stroke: "#fffaf0",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(29);
      this.floatingNotes.push({ x, y, text: txt, life: 0, maxLife: 1.35 });
    }
    setPaused(paused) {
      this.simPaused = paused;
    }
    stepSimulation(dt) {
      if (this.simPaused) return;
      this.elapsedTime += dt;
      const sway = Math.sin(this.elapsedTime * 1.4) * 3.5;
      this.herbLeft?.setAngle(sway);
      this.herbRight?.setAngle(-sway * 0.9);
      this.ambientRibbonTimer -= dt;
      if (this.ambientRibbonTimer <= 0) {
        this.ambientRibbonTimer = this.fairActive ? 0.65 : 2.1;
        const w2 = this.scale.width || 1280;
        const h = this.scale.height || 720;
        const palette = this.fairActive ? [15243624, 16041082, 14248786, 16111271] : [12120292, 16244146, 14005234, 16101572];
        this.spawnScentRibbon(
          this.fairActive ? w2 * 0.12 : w2 * 0.28 + Math.random() * w2 * 0.44,
          h * 0.22 + Math.random() * h * 0.4,
          palette[Math.floor(Math.random() * palette.length)],
          false
        );
      }
      if (this.screen === "playing") {
        if (this.fairActive) {
          this.fairTimeRemaining -= dt;
          if (this.fairTimeRemaining <= 0) {
            this.fairActive = false;
            this.fairTimeRemaining = 0;
            this.fairCooldown = 36;
            this.hudCallbacks?.onToast("The Autumn Harvest Fair winds settle down. Great crafting!");
            this.hudCallbacks?.onStateChanged();
          }
        } else {
          this.fairCooldown -= dt;
          if (this.fairCooldown <= 0) {
            this.triggerAutumnFair();
          }
        }
        let ordersDirty = false;
        for (let i = this.orders.length - 1; i >= 0; i--) {
          const o = this.orders[i];
          if (o.isRushOrder) {
            o.timeRemaining -= dt;
            ordersDirty = true;
            if (o.timeRemaining <= 0) {
              this.orders.splice(i, 1);
              this.spawnOrder(this.fairActive);
              this.hudCallbacks?.onToast(`${o.customerName}'s rush order drifted away \u2014 a new guest arrived!`);
            }
          }
        }
        this.separationCheckTimer -= dt;
        const sepInterval = 9.5 + this.upgrades.infuserLevel * 3.5;
        if (this.separationCheckTimer <= 0) {
          this.separationCheckTimer = this.fairActive ? sepInterval * 0.72 : sepInterval;
          const candidates = this.beakers.filter(
            (b) => b.unlocked && !b.separating && b.attachedGroups.some((g) => g !== null)
          );
          if (candidates.length > 0) {
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            pick.separating = true;
            this.hudCallbacks?.onToast(
              `Beaker #${pick.id + 1} is separating! Stir it (Space) before it fizzes out!`
            );
            ordersDirty = true;
          }
        }
        for (const b of this.beakers) {
          if (!b.unlocked) continue;
          if (b.fizzing) {
            b.fizzTimer -= dt;
            if (b.fizzTimer <= 0) b.fizzing = false;
          }
          if (b.separating) {
            const drainRate = Math.max(4.5, 9.5 - this.upgrades.infuserLevel * 1.8);
            b.stability = Math.max(0, b.stability - drainRate * dt);
            ordersDirty = true;
            if (b.stability <= 0) {
              this.triggerFizzCloud(
                b.id,
                `Beaker #${b.id + 1} separated and fizzed over! Use the Stirrer next time.`
              );
            }
          }
        }
        if (ordersDirty && Math.floor(this.elapsedTime * 4) !== Math.floor((this.elapsedTime - dt) * 4)) {
          this.hudCallbacks?.onStateChanged();
        }
      }
      if (this.stirrerAnimTimer > 0) {
        this.stirrerAnimTimer -= dt;
        const bv = this.beakerVisuals[this.stirrerTargetBeakerId];
        if (bv && this.stirrerAnimTimer > 0) {
          const angle = this.elapsedTime * 16;
          this.stirrerContainer.setPosition(
            bv.worldX + Math.cos(angle) * 26,
            bv.worldY + Math.sin(angle) * 20 - 12
          );
          this.stirrerSprite.setAngle(Math.sin(angle) * 18);
          this.stirrerLabel.setVisible(false);
        } else {
          this.stirrerContainer.setPosition(this.stirrerHomeX, this.stirrerHomeY);
          this.stirrerSprite.setAngle(0);
          this.stirrerLabel.setVisible(true);
        }
      }
      const windBoost = this.fairActive ? 115 : 0;
      for (let i = this.ribbons.length - 1; i >= 0; i--) {
        const r = this.ribbons[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          this.ribbons.splice(i, 1);
          continue;
        }
        r.x += (r.vx + windBoost) * dt;
        r.y += r.vy * dt + Math.sin(this.elapsedTime * 2.5 + r.phase) * 12 * dt;
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          this.bubbles.splice(i, 1);
          continue;
        }
        b.x += (b.vx + (this.fairActive ? 28 : 0)) * dt;
        b.y += b.vy * dt;
      }
      const w = this.scale.width || 1280;
      for (const d of this.draftStreaks) {
        d.x += (this.fairActive ? d.speed * 2.1 : d.speed * 0.35) * dt;
        if (d.x - d.len > w + 40) {
          d.x = -d.len;
          d.y = 80 + Math.random() * Math.max(200, (this.scale.height || 720) - 220);
        }
      }
      for (let i = this.floatingNotes.length - 1; i >= 0; i--) {
        const n = this.floatingNotes[i];
        n.life += dt;
        if (n.life >= n.maxLife) {
          n.text.destroy();
          this.floatingNotes.splice(i, 1);
          continue;
        }
        n.text.y -= 28 * dt;
        n.text.setAlpha(1 - n.life / n.maxLife);
      }
      this.renderDynamicVisuals();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    renderDynamicVisuals() {
      this.draftGfx.clear();
      if (this.fairActive) {
        for (const d of this.draftStreaks) {
          this.draftGfx.lineStyle(2.5, 16770216, d.alpha * 1.4);
          this.draftGfx.beginPath();
          this.draftGfx.moveTo(d.x, d.y);
          this.draftGfx.lineTo(d.x + d.len, d.y - 14);
          this.draftGfx.strokePath();
        }
      }
      for (const bv of this.beakerVisuals) {
        const b = this.beakers[bv.id];
        if (!b.unlocked) continue;
        const r = bv.radius;
        const isSelected = bv.id === this.activeBeakerId;
        const matchingOrder = this.findMatchingOrderForBeaker(bv.id);
        bv.haloGfx.clear();
        if (matchingOrder) {
          const pulse = 0.45 + 0.3 * Math.sin(this.elapsedTime * 5);
          bv.haloGfx.lineStyle(6, 16108380, pulse);
          bv.haloGfx.strokeCircle(0, 0, r + 10);
        } else if (isSelected) {
          bv.haloGfx.lineStyle(3.5, 15913337, 0.85);
          bv.haloGfx.strokeCircle(0, 0, r + 8);
        }
        if (b.separating) {
          const warnPulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * 11);
          bv.haloGfx.lineStyle(6, 15232812, warnPulse);
          const startAng = -Math.PI / 2;
          const endAng = startAng + Math.PI * 2 * b.stability / 100;
          bv.haloGfx.beginPath();
          bv.haloGfx.arc(0, 0, r + 13, startAng, endAng, false);
          bv.haloGfx.strokePath();
        }
        bv.liquidGfx.clear();
        bv.liquidGfx.fillStyle(b.liquidColor, b.attachedGroups.some((g) => g !== null) ? 0.62 : 0.32);
        bv.liquidGfx.fillCircle(0, 0, r * 0.78);
        const swirlAngle = this.elapsedTime * (b.separating ? 3.5 : 1.2) + bv.id;
        bv.liquidGfx.lineStyle(2.5, 16777215, 0.32);
        bv.liquidGfx.beginPath();
        bv.liquidGfx.arc(0, 0, r * 0.58, swirlAngle, swirlAngle + 1.4, false);
        bv.liquidGfx.strokePath();
        const skel = SKELETONS[b.skeletonId];
        const molScale = r * 0.72;
        bv.molGfx.clear();
        for (const bond of skel.bonds) {
          const n1 = skel.nodes[bond.from];
          const n2 = skel.nodes[bond.to];
          const x1 = n1.x * molScale;
          const y1 = n1.y * molScale;
          const x2 = n2.x * molScale;
          const y2 = n2.y * molScale;
          bv.molGfx.lineStyle(3, 3877401, 0.9);
          bv.molGfx.beginPath();
          bv.molGfx.moveTo(x1, y1);
          bv.molGfx.lineTo(x2, y2);
          bv.molGfx.strokePath();
          if (bond.double) {
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len * 4.5;
            const ny = dx / len * 4.5;
            bv.molGfx.lineStyle(1.8, 8017448, 0.85);
            bv.molGfx.beginPath();
            bv.molGfx.moveTo(x1 + nx, y1 + ny);
            bv.molGfx.lineTo(x2 + nx, y2 + ny);
            bv.molGfx.strokePath();
          }
        }
        for (const node of skel.nodes) {
          const nx = node.x * molScale;
          const ny = node.y * molScale;
          bv.molGfx.fillStyle(4928800, 0.92);
          bv.molGfx.fillCircle(nx, ny, 3.8);
        }
        const anchorNode = skel.nodes[Math.min(skel.nodes.length - 1, 2)];
        for (let s = 0; s < skel.sites.length; s++) {
          const site = skel.sites[s];
          const sx = site.x * molScale;
          const sy = site.y * molScale;
          const attached = b.attachedGroups[s];
          bv.molGfx.lineStyle(2.2, attached ? 3877401 : 10056762, attached ? 0.9 : 0.65);
          bv.molGfx.beginPath();
          bv.molGfx.moveTo(anchorNode.x * molScale, anchorNode.y * molScale);
          bv.molGfx.lineTo(sx, sy);
          bv.molGfx.strokePath();
          const sockR = Math.max(17, r * 0.22);
          if (attached) {
            const gDef = FUNCTIONAL_GROUPS[attached];
            bv.molGfx.fillStyle(gDef.colorHex, 0.95);
            bv.molGfx.fillCircle(sx, sy, sockR);
            bv.molGfx.lineStyle(2.5, 16775402, 0.95);
            bv.molGfx.strokeCircle(sx, sy, sockR);
            bv.siteBadges[s].setText(gDef.formula).setColor("#23160a").setFontSize(r < 72 ? "10px" : "12px");
          } else {
            const pulse = this.selectedGroupId ? 0.55 + 0.45 * Math.sin(this.elapsedTime * 6) : 0.7;
            bv.molGfx.fillStyle(16775402, 0.85);
            bv.molGfx.fillCircle(sx, sy, sockR);
            bv.molGfx.lineStyle(2.2, this.selectedGroupId ? 14261038 : 10253882, pulse);
            bv.molGfx.strokeCircle(sx, sy, sockR);
            bv.siteBadges[s].setText("+").setColor("#7d5921").setFontSize("16px");
          }
          bv.siteZones[s].setPosition(sx, sy);
          bv.siteBadges[s].setPosition(sx, sy);
          const labelOffsetY = s === 0 ? -(sockR + 9) : sockR + 9;
          bv.siteLabels[s].setPosition(sx, sy + labelOffsetY).setText(site.label).setVisible(!attached);
        }
        bv.actionBtnBg.clear();
        if (b.separating) {
          bv.actionMode = "stir";
          bv.actionBtnBg.fillStyle(15900491, 0.96);
          bv.actionBtnBg.fillRoundedRect(-74, r + 8, 148, 30, 14);
          bv.actionBtnBg.lineStyle(2, 9059594, 1);
          bv.actionBtnBg.strokeRoundedRect(-74, r + 8, 148, 30, 14);
          bv.actionBtnText.setText("Separating! Stir!").setColor("#2b1102").setVisible(true);
        } else if (b.canEsterify) {
          bv.actionMode = "esterify";
          bv.actionBtnBg.fillStyle(16109419, 0.98);
          bv.actionBtnBg.fillRoundedRect(-78, r + 8, 156, 30, 14);
          bv.actionBtnBg.lineStyle(2, 8213780, 1);
          bv.actionBtnBg.strokeRoundedRect(-78, r + 8, 156, 30, 14);
          bv.actionBtnText.setText("Catalyze Ester! (E)").setColor("#2b1905").setVisible(true);
        } else if (matchingOrder) {
          bv.actionMode = "serve";
          bv.actionBtnBg.fillStyle(4949849, 0.98);
          bv.actionBtnBg.fillRoundedRect(-76, r + 8, 152, 30, 14);
          bv.actionBtnBg.lineStyle(2, 15913337, 1);
          bv.actionBtnBg.strokeRoundedRect(-76, r + 8, 152, 30, 14);
          bv.actionBtnText.setText("Bottle & Serve!").setColor("#fffaf0").setVisible(true);
        } else {
          bv.actionMode = "none";
          bv.actionBtnText.setVisible(false);
        }
      }
      for (const vv of this.vialVisuals) {
        vv.ringGfx.clear();
        if (this.selectedGroupId === vv.groupId) {
          vv.ringGfx.fillStyle(16110714, 0.35);
          vv.ringGfx.fillCircle(0, -6, 34);
          vv.ringGfx.lineStyle(2.5, 16771235, 0.95);
          vv.ringGfx.strokeCircle(0, -6, 34);
        }
      }
      this.stirrerRing.clear();
      const anySeparating = this.beakers.some((b) => b.unlocked && b.separating);
      if (anySeparating) {
        const p = 0.5 + 0.5 * Math.sin(this.elapsedTime * 10);
        this.stirrerRing.fillStyle(15900491, 0.38 * p);
        this.stirrerRing.fillCircle(0, -6, 36);
        this.stirrerRing.lineStyle(3, 16765565, p);
        this.stirrerRing.strokeCircle(0, -6, 36);
      }
      this.ribbonGfx.clear();
      for (const r of this.ribbons) {
        const t = r.life / r.maxLife;
        const fade = t < 0.15 ? t / 0.15 : t > 0.72 ? (1 - t) / 0.28 : 1;
        const alpha = r.alpha * Math.max(0, fade);
        this.ribbonGfx.lineStyle(r.width * 2.1, r.color, alpha * 0.24);
        this.drawRibbonPath(r);
        this.ribbonGfx.lineStyle(r.width, r.color, alpha * 0.78);
        this.drawRibbonPath(r);
      }
      this.fizzGfx.clear();
      for (const b of this.bubbles) {
        const alpha = b.alpha * (1 - b.life / b.maxLife);
        this.fizzGfx.fillStyle(b.color, alpha);
        this.fizzGfx.fillCircle(b.x, b.y, b.r);
        this.fizzGfx.lineStyle(1.5, 16777215, alpha * 0.8);
        this.fizzGfx.strokeCircle(b.x, b.y, b.r);
      }
    }
    drawRibbonPath(r) {
      const segs = 12;
      this.ribbonGfx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const px = r.x - f * r.length;
        const py = r.y + Math.sin(r.phase + f * 6.2 + this.elapsedTime * 3.2) * r.amp * (0.4 + 0.6 * f);
        if (i === 0) {
          this.ribbonGfx.moveTo(px, py);
        } else {
          this.ribbonGfx.lineTo(px, py);
        }
      }
      this.ribbonGfx.strokePath();
    }
    getPublicState() {
      const activeBv = this.beakerVisuals[this.activeBeakerId];
      return {
        screen: this.screen,
        score: this.coins + this.reputation * 5,
        coins: this.coins,
        reputation: this.reputation,
        ordersCompleted: this.ordersCompleted,
        lives: 3,
        activeBeakerId: this.activeBeakerId,
        fairActive: this.fairActive,
        fairTimeRemaining: Math.ceil(this.fairTimeRemaining),
        beakerCount: this.upgrades.beakerCount,
        orderCount: this.orders.length,
        player: {
          x: Math.round(activeBv?.worldX ?? 640),
          y: Math.round(activeBv?.worldY ?? 360)
        }
      };
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    toastTimeout = null;
    elCoins;
    elRep;
    elCrafted;
    elFairBtn;
    elFairLabel;
    elUpgradeDot;
    elOrdersList;
    elOrdersStatus;
    elBeakerLabel;
    elStability;
    elSkeletonPicker;
    elPropAroma;
    elPropPolarity;
    elPropPolarityBar;
    elPropSolubility;
    elPropHint;
    elToast;
    elTitleOverlay;
    elStartBtn;
    elUpgradesModal;
    elUpgradeList;
    elGuideModal;
    elMuteBtn;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.cacheDom();
      this.bindEvents();
    }
    cacheDom() {
      this.elCoins = document.getElementById("hud-coins");
      this.elRep = document.getElementById("hud-rep");
      this.elCrafted = document.getElementById("hud-crafted");
      this.elFairBtn = document.getElementById("btn-fair");
      this.elFairLabel = document.getElementById("fair-label");
      this.elUpgradeDot = document.getElementById("upgrade-dot");
      this.elOrdersList = document.getElementById("orders-list");
      this.elOrdersStatus = document.getElementById("orders-status");
      this.elBeakerLabel = document.getElementById("inspector-beaker-label");
      this.elStability = document.getElementById("inspector-stability");
      this.elSkeletonPicker = document.getElementById("skeleton-picker");
      this.elPropAroma = document.getElementById("prop-aroma");
      this.elPropPolarity = document.getElementById("prop-polarity");
      this.elPropPolarityBar = document.getElementById("prop-polarity-bar");
      this.elPropSolubility = document.getElementById("prop-solubility");
      this.elPropHint = document.getElementById("prop-hint");
      this.elToast = document.getElementById("toast-banner");
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elStartBtn = document.getElementById("start-btn");
      this.elUpgradesModal = document.getElementById("upgrades-modal");
      this.elUpgradeList = document.getElementById("upgrade-list");
      this.elGuideModal = document.getElementById("guide-modal");
      this.elMuteBtn = document.getElementById("btn-mute");
    }
    bindEvents() {
      const startAction = () => {
        this.audio.unlock();
        this.elTitleOverlay.classList.add("hidden");
        this.scene.startGame();
        this.render();
      };
      this.elStartBtn.addEventListener("click", startAction);
      this.elTitleOverlay.addEventListener("click", (e) => {
        if (e.target === this.elTitleOverlay) startAction();
      });
      document.getElementById("btn-clear-beaker")?.addEventListener("click", () => {
        this.audio.unlock();
        this.scene.clearBeaker(this.scene.activeBeakerId);
      });
      document.getElementById("btn-stir-beaker")?.addEventListener("click", () => {
        this.audio.unlock();
        this.scene.stirActiveBeaker();
      });
      this.elFairBtn.addEventListener("click", () => {
        this.audio.unlock();
        if (this.scene.screen !== "playing") return;
        if (!this.scene.fairActive) {
          this.scene.triggerAutumnFair();
        } else {
          this.showToast(`Autumn Harvest Fair active \u2014 ${Math.ceil(this.scene.fairTimeRemaining)}s left!`);
        }
      });
      document.getElementById("btn-upgrades")?.addEventListener("click", () => {
        this.audio.unlock();
        this.renderUpgradesModal();
        this.elUpgradesModal.classList.add("open");
      });
      document.getElementById("close-upgrades")?.addEventListener("click", () => {
        this.elUpgradesModal.classList.remove("open");
      });
      this.elUpgradesModal.addEventListener("click", (e) => {
        if (e.target === this.elUpgradesModal) this.elUpgradesModal.classList.remove("open");
      });
      document.getElementById("btn-guide")?.addEventListener("click", () => {
        this.audio.unlock();
        this.elGuideModal.classList.add("open");
      });
      document.getElementById("close-guide")?.addEventListener("click", () => {
        this.elGuideModal.classList.remove("open");
      });
      this.elGuideModal.addEventListener("click", (e) => {
        if (e.target === this.elGuideModal) this.elGuideModal.classList.remove("open");
      });
      this.elMuteBtn.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.elMuteBtn.textContent = muted ? "Muted" : "Sound On";
        persistSaveData(this.scene.getSaveSnapshot());
      });
      window.addEventListener("keydown", (e) => {
        if (this.scene.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startAction();
        } else if (e.key === "Escape") {
          this.elUpgradesModal.classList.remove("open");
          this.elGuideModal.classList.remove("open");
        }
      });
      this.elSkeletonPicker.innerHTML = "";
      for (const skId of SKELETON_ORDER) {
        const sk = SKELETONS[skId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "skel-btn";
        btn.dataset.skeleton = skId;
        btn.textContent = sk.shortLabel;
        btn.title = `${sk.name} (${sk.formula})`;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          if (this.scene.screen !== "playing") return;
          this.scene.setBeakerSkeleton(this.scene.activeBeakerId, skId);
        });
        this.elSkeletonPicker.appendChild(btn);
      }
    }
    showToast(message) {
      this.elToast.textContent = message;
      this.elToast.classList.add("visible");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.elToast.classList.remove("visible");
      }, 3400);
    }
    render() {
      if (this.scene.screen === "playing") {
        this.elTitleOverlay.classList.add("hidden");
      }
      this.elCoins.textContent = String(this.scene.coins);
      this.elRep.textContent = String(this.scene.reputation);
      this.elCrafted.textContent = String(this.scene.ordersCompleted);
      this.elMuteBtn.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
      if (this.scene.fairActive) {
        this.elFairBtn.classList.add("active");
        this.elFairLabel.textContent = `Harvest Fair ${Math.ceil(this.scene.fairTimeRemaining)}s`;
      } else {
        this.elFairBtn.classList.remove("active");
        this.elFairLabel.textContent = "Start Autumn Fair";
      }
      const canBuyBeaker = this.scene.upgrades.beakerCount === 1 && this.scene.coins >= 60 || this.scene.upgrades.beakerCount === 2 && this.scene.coins >= 140;
      const canBuyStirrer = this.scene.upgrades.stirrerLevel === 0 && this.scene.coins >= 50 || this.scene.upgrades.stirrerLevel === 1 && this.scene.coins >= 110;
      const canBuyInfuser = this.scene.upgrades.infuserLevel === 0 && this.scene.coins >= 75 || this.scene.upgrades.infuserLevel === 1 && this.scene.coins >= 150;
      this.elUpgradeDot.classList.toggle("visible", canBuyBeaker || canBuyStirrer || canBuyInfuser);
      this.elOrdersStatus.textContent = this.scene.fairActive ? "Rush Active!" : `${this.scene.orders.length} Open`;
      this.elOrdersList.innerHTML = "";
      for (const order of this.scene.orders) {
        const rec = getRecipeById(order.recipeId);
        if (!rec) continue;
        const matchingBeaker = this.scene.beakers.find(
          (b) => b.unlocked && b.matchedRecipeId === order.recipeId
        );
        const card = document.createElement("div");
        card.className = `order-card${order.isRushOrder ? " rush" : ""}${matchingBeaker ? " ready" : ""}`;
        const totalReward = Math.round(
          (rec.rewardCoins + order.bonusCoins) * (1 + this.scene.upgrades.infuserLevel * 0.25)
        );
        let html = `
        <div class="order-top">
          <div class="order-scent">${rec.scentName}</div>
          <div class="order-reward">+${totalReward}c</div>
        </div>
        <div class="order-chem">${rec.chemicalName} \xB7 ${order.customerName}</div>
        <div class="order-hint">${rec.hint}</div>
      `;
        if (order.isRushOrder && order.maxTime > 0) {
          const pct = Math.max(0, Math.min(100, order.timeRemaining / order.maxTime * 100));
          html += `
          <div class="order-timer-track">
            <div class="order-timer-fill" style="width:${pct.toFixed(1)}%"></div>
          </div>
        `;
        }
        if (matchingBeaker) {
          html += `<div class="order-serve-tag">Tap to Serve (Beaker #${matchingBeaker.id + 1})</div>`;
        }
        card.innerHTML = html;
        if (matchingBeaker) {
          card.addEventListener("click", () => {
            this.audio.unlock();
            this.scene.serveOrder(order.uid, matchingBeaker.id);
          });
        }
        this.elOrdersList.appendChild(card);
      }
      const active = this.scene.beakers[this.scene.activeBeakerId];
      if (active) {
        this.elBeakerLabel.textContent = `Beaker #${active.id + 1}`;
        if (active.separating) {
          this.elStability.textContent = `Separating ${Math.round(active.stability)}%`;
          this.elStability.style.color = "#c94c26";
        } else {
          this.elStability.textContent = "Stable";
          this.elStability.style.color = "#3f6b4b";
        }
        const skBtns = this.elSkeletonPicker.querySelectorAll(".skel-btn");
        skBtns.forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.skeleton === active.skeletonId);
        });
        this.elPropAroma.textContent = active.aromaLabel;
        this.elPropPolarity.textContent = active.polarityLabel;
        this.elPropPolarityBar.style.width = `${active.polarityValue}%`;
        this.elPropSolubility.textContent = active.solubilityLabel;
        this.elPropHint.textContent = active.statusHint;
      }
      if (this.elUpgradesModal.classList.contains("open")) {
        this.renderUpgradesModal();
      }
    }
    renderUpgradesModal() {
      const u = this.scene.upgrades;
      const beakerCost = u.beakerCount === 1 ? 60 : u.beakerCount === 2 ? 140 : null;
      const stirrerCost = u.stirrerLevel === 0 ? 50 : u.stirrerLevel === 1 ? 110 : null;
      const infuserCost = u.infuserLevel === 0 ? 75 : u.infuserLevel === 1 ? 150 : null;
      const rows = [
        {
          key: "beaker",
          title: u.beakerCount < 3 ? `Extra Borosilicate Beaker #${u.beakerCount + 1}` : "All 3 Beakers Unlocked",
          desc: "Brew multiple organic scents simultaneously on your workbench.",
          cost: beakerCost,
          levelText: `${u.beakerCount} / 3`
        },
        {
          key: "stirrer",
          title: "Turbo Brass Stirrer",
          desc: "Restores more stability per swirl and rescues separating brews faster.",
          cost: stirrerCost,
          levelText: `Tier ${u.stirrerLevel + 1} / 3`
        },
        {
          key: "infuser",
          title: "Aromatic Infuser Bell",
          desc: "+25% coin rewards per tier and calmer, slower-separating mixtures.",
          cost: infuserCost,
          levelText: `Tier ${u.infuserLevel + 1} / 3`
        }
      ];
      this.elUpgradeList.innerHTML = "";
      for (const row of rows) {
        const div = document.createElement("div");
        div.className = "upgrade-row";
        const canAfford = row.cost !== null && this.scene.coins >= row.cost;
        div.innerHTML = `
        <div class="upgrade-info">
          <h3>${row.title} <span style="font-size:12px;color:#5a4634;">(${row.levelText})</span></h3>
          <p>${row.desc}</p>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-botanical${canAfford ? " primary" : ""}`;
        if (row.cost === null) {
          btn.textContent = "Maxed";
          btn.disabled = true;
          btn.style.opacity = "0.6";
        } else {
          btn.textContent = `${row.cost} Coins`;
          btn.disabled = !canAfford;
          if (!canAfford) btn.style.opacity = "0.6";
          btn.addEventListener("click", () => {
            this.scene.buyUpgrade(row.key);
            this.renderUpgradesModal();
          });
        }
        div.appendChild(btn);
        this.elUpgradeList.appendChild(div);
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const audio = new AudioManager(false);
    const labScene = new LabScene();
    const hud = new HudController(labScene, audio);
    labScene.bindExternal(audio, {
      onStateChanged: () => hud.render(),
      onToast: (msg) => hud.showToast(msg)
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#5c3f24",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        return labScene.getPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          labScene.stepSimulation(dt);
        }
        hud.render();
      },
      pause() {
        labScene.setPaused(true);
      },
      resume() {
        labScene.setPaused(false);
      },
      startGame() {
        labScene.startGame();
        hud.render();
      },
      attachGroup(beakerId, siteIndex, groupId) {
        labScene.attachGroup(beakerId, siteIndex, groupId);
      },
      catalyzeEster(beakerId) {
        return labScene.catalyzeEster(beakerId);
      },
      stirActiveBeaker() {
        labScene.stirActiveBeaker();
      },
      serveOrder(orderUid) {
        return labScene.serveOrder(orderUid);
      },
      triggerAutumnFair() {
        labScene.triggerAutumnFair();
      }
    };
    void loadSaveData().then((save) => {
      audio.setMuted(save.muted);
      labScene.applySaveData(save);
      hud.render();
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUhvcjgxYy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi9zcmMvY2hlbWlzdHJ5LnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBidW5kbGVkIGZvbnRzIGZpbmlzaCBsb2FkaW5nIGJlZm9yZSBQaGFzZXIgY2FudmFzIHRleHQgcmVuZGVyc1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGdyYWNlZnVsbHlcbiAgICB9XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoZmFsc2UpO1xuICBjb25zdCBsYWJTY2VuZSA9IG5ldyBMYWJTY2VuZSgpO1xuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihsYWJTY2VuZSwgYXVkaW8pO1xuXG4gIGxhYlNjZW5lLmJpbmRFeHRlcm5hbChhdWRpbywge1xuICAgIG9uU3RhdGVDaGFuZ2VkOiAoKSA9PiBodWQucmVuZGVyKCksXG4gICAgb25Ub2FzdDogKG1zZzogc3RyaW5nKSA9PiBodWQuc2hvd1RvYXN0KG1zZyksXG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyM1YzNmMjQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtsYWJTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgZGVidWdnaW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBsYWJTY2VuZS5nZXRQdWJsaWNTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgbGFiU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgICAgaHVkLnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBsYWJTY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBsYWJTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgbGFiU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICBodWQucmVuZGVyKCk7XG4gICAgfSxcbiAgICBhdHRhY2hHcm91cChiZWFrZXJJZCwgc2l0ZUluZGV4LCBncm91cElkKSB7XG4gICAgICBsYWJTY2VuZS5hdHRhY2hHcm91cChiZWFrZXJJZCwgc2l0ZUluZGV4LCBncm91cElkKTtcbiAgICB9LFxuICAgIGNhdGFseXplRXN0ZXIoYmVha2VySWQpIHtcbiAgICAgIHJldHVybiBsYWJTY2VuZS5jYXRhbHl6ZUVzdGVyKGJlYWtlcklkKTtcbiAgICB9LFxuICAgIHN0aXJBY3RpdmVCZWFrZXIoKSB7XG4gICAgICBsYWJTY2VuZS5zdGlyQWN0aXZlQmVha2VyKCk7XG4gICAgfSxcbiAgICBzZXJ2ZU9yZGVyKG9yZGVyVWlkKSB7XG4gICAgICByZXR1cm4gbGFiU2NlbmUuc2VydmVPcmRlcihvcmRlclVpZCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyQXV0dW1uRmFpcigpIHtcbiAgICAgIGxhYlNjZW5lLnRyaWdnZXJBdXR1bW5GYWlyKCk7XG4gICAgfSxcbiAgfTtcblxuICAvLyBIeWRyYXRlIHNhdmVkIHN0YXRlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgaW5pdGlhbCBib290XG4gIHZvaWQgbG9hZFNhdmVEYXRhKCkudGhlbigoc2F2ZSkgPT4ge1xuICAgIGF1ZGlvLnNldE11dGVkKHNhdmUubXV0ZWQpO1xuICAgIGxhYlNjZW5lLmFwcGx5U2F2ZURhdGEoc2F2ZSk7XG4gICAgaHVkLnJlbmRlcigpO1xuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsaW5rJ1xuICB8ICdhdHRhY2gnXG4gIHwgJ2VzdGVyX3NoaW1tZXInXG4gIHwgJ2JlbGxfY2hpbWUnXG4gIHwgJ2ZpenpfY2xvdWQnXG4gIHwgJ3N0aXJfc3dpcmwnXG4gIHwgJ3VwZ3JhZGUnXG4gIHwgJ2ZhaXJfaG9ybic7XG5cbmNvbnN0IFNGWF9GSUxFUzogUmVjb3JkPFNmeE5hbWUsIHN0cmluZz4gPSB7XG4gIGNsaW5rOiAnYXNzZXRzL2F1ZGlvL2NsaW5rLndhdicsXG4gIGF0dGFjaDogJ2Fzc2V0cy9hdWRpby9hdHRhY2gud2F2JyxcbiAgZXN0ZXJfc2hpbW1lcjogJ2Fzc2V0cy9hdWRpby9lc3Rlcl9zaGltbWVyLndhdicsXG4gIGJlbGxfY2hpbWU6ICdhc3NldHMvYXVkaW8vYmVsbF9jaGltZS53YXYnLFxuICBmaXp6X2Nsb3VkOiAnYXNzZXRzL2F1ZGlvL2ZpenpfY2xvdWQud2F2JyxcbiAgc3Rpcl9zd2lybDogJ2Fzc2V0cy9hdWRpby9zdGlyX3N3aXJsLndhdicsXG4gIHVwZ3JhZGU6ICdhc3NldHMvYXVkaW8vdXBncmFkZS53YXYnLFxuICBmYWlyX2hvcm46ICdhc3NldHMvYXVkaW8vZmFpcl9ob3JuLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeE5hbWUsIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwgJiYgdGhpcy5iZ21FbC5wYXVzZWQpIHtcbiAgICAgICAgdm9pZCB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMucHJlbG9hZEFsbCgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ21FbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2dyZWVuaG91c2VfYmdtLm1wMycpO1xuICAgICAgdGhpcy5iZ21FbC5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtRWwudm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21FbCA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwcmVsb2FkQWxsKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX0ZJTEVTKSBhcyBbU2Z4TmFtZSwgc3RyaW5nXVtdO1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgZW50cmllcy5tYXAoYXN5bmMgKFtuYW1lLCB1cmxdKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzcCA9IGF3YWl0IGZldGNoKHVybCk7XG4gICAgICAgICAgaWYgKCFyZXNwLm9rKSByZXR1cm47XG4gICAgICAgICAgY29uc3QgYXJyID0gYXdhaXQgcmVzcC5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChuYW1lLCBkZWNvZGVkKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIGluZGl2aWR1YWwgZGVjb2RlIGZhaWx1cmUgZ3JhY2VmdWxseVxuICAgICAgICB9XG4gICAgICB9KVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwudm9sdW1lID0gbXV0ZWQgPyAwIDogMC4yODtcbiAgICAgIGlmIChtdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdm9pZCB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQobmFtZSk7XG4gICAgaWYgKCFidWYpIHtcbiAgICAgIC8vIEZhbGxiYWNrIHNvZnQgY2hpbWUgaWYgYnVmZmVyIGlzIHN0aWxsIGRlY29kaW5nXG4gICAgICBpZiAodGhpcy5sb2FkaW5nUHJvbWlzZSkgcmV0dXJuO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgbm8tb3BcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdhcm9tYV9hbGNoZW1pc3Rfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb2luczogMzAsXG4gIHJlcHV0YXRpb246IDAsXG4gIG9yZGVyc0NvbXBsZXRlZDogMCxcbiAgdXBncmFkZXM6IHtcbiAgICBiZWFrZXJDb3VudDogMSxcbiAgICBzdGlycmVyTGV2ZWw6IDAsXG4gICAgaW5mdXNlckxldmVsOiAwLFxuICB9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYWZlTG9jYWxHZXQoa2V5OiBzdHJpbmcpOiBzdHJpbmcgfCBudWxsIHtcbiAgdHJ5IHtcbiAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbFNldChrZXk6IHN0cmluZywgdmFsOiBzdHJpbmcpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWwpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCB2YWwpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIGNvbnN0IHVwZyA9IChvYmoudXBncmFkZXMgJiYgdHlwZW9mIG9iai51cGdyYWRlcyA9PT0gJ29iamVjdCcpID8gb2JqLnVwZ3JhZGVzIDogREVGQVVMVF9TQVZFLnVwZ3JhZGVzO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29pbnM6IE51bWJlci5pc0Zpbml0ZShvYmouY29pbnMpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouY29pbnMhKSkgOiBERUZBVUxUX1NBVkUuY29pbnMsXG4gICAgcmVwdXRhdGlvbjogTnVtYmVyLmlzRmluaXRlKG9iai5yZXB1dGF0aW9uKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLnJlcHV0YXRpb24hKSkgOiBERUZBVUxUX1NBVkUucmVwdXRhdGlvbixcbiAgICBvcmRlcnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShvYmoub3JkZXJzQ29tcGxldGVkKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLm9yZGVyc0NvbXBsZXRlZCEpKSA6IERFRkFVTFRfU0FWRS5vcmRlcnNDb21wbGV0ZWQsXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIGJlYWtlckNvdW50OiBOdW1iZXIuaXNGaW5pdGUodXBnLmJlYWtlckNvdW50KSA/IE1hdGgubWluKDMsIE1hdGgubWF4KDEsIE1hdGguZmxvb3IodXBnLmJlYWtlckNvdW50ISkpKSA6IDEsXG4gICAgICBzdGlycmVyTGV2ZWw6IE51bWJlci5pc0Zpbml0ZSh1cGcuc3RpcnJlckxldmVsKSA/IE1hdGgubWluKDIsIE1hdGgubWF4KDAsIE1hdGguZmxvb3IodXBnLnN0aXJyZXJMZXZlbCEpKSkgOiAwLFxuICAgICAgaW5mdXNlckxldmVsOiBOdW1iZXIuaXNGaW5pdGUodXBnLmluZnVzZXJMZXZlbCkgPyBNYXRoLm1pbigyLCBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHVwZy5pbmZ1c2VyTGV2ZWwhKSkpIDogMCxcbiAgICB9LFxuICAgIG11dGVkOiB0eXBlb2Ygb2JqLm11dGVkID09PSAnYm9vbGVhbicgPyBvYmoubXV0ZWQgOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmFjZSA9IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PHVua25vd24+KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgOTAwKSksXG4gICAgICBdKTtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IHJhY2U7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG4gIGNvbnN0IHN0ciA9IHNhZmVMb2NhbEdldChTVE9SQUdFX0tFWSk7XG4gIGlmICghc3RyKSByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHN0cikpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdm9pZCBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHJldHVybjtcbiAgfVxuICBzYWZlTG9jYWxTZXQoU1RPUkFHRV9LRVksIEpTT04uc3RyaW5naWZ5KGRhdGEpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUocHJvdmlkZXI6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKCgpID0+ICh7IFtTVE9SQUdFX0tFWV06IHByb3ZpZGVyKCkgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIENVU1RPTUVSX05BTUVTLFxuICBGVU5DVElPTkFMX0dST1VQUyxcbiAgR1JPVVBfT1JERVIsXG4gIFJFQ0lQRVMsXG4gIFNLRUxFVE9OUyxcbiAgY2hlY2tVbnN0YWJsZUNvbWJvLFxuICBjcmVhdGVJbml0aWFsQmVha2VyLFxuICBldmFsdWF0ZUJlYWtlcixcbiAgZ2V0UmVjaXBlQnlJZCxcbn0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQmVha2VyU3RhdGUsXG4gIEZ1bmN0aW9uYWxHcm91cElkLFxuICBHYW1lUHVibGljU3RhdGUsXG4gIE9yZGVyQ2FyZCxcbiAgU2F2ZURhdGEsXG4gIFNrZWxldG9uSWQsXG4gIFVwZ3JhZGVTdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU2NlbnRSaWJib24ge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgZnJlcTogbnVtYmVyO1xuICBhbXA6IG51bWJlcjtcbiAgbGVuZ3RoOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRml6ekJ1YmJsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHJhZnRTdHJlYWsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGVuOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ05vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQmVha2VyVmlzdWFsIHtcbiAgaWQ6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBoYWxvR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxpcXVpZEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBnbGFzc1Nwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBtb2xHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc2l0ZVpvbmVzOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZVtdO1xuICBzaXRlTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdO1xuICBzaXRlQmFkZ2VzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdO1xuICBuYW1lTGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBhY3Rpb25CdG5CZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBhY3Rpb25CdG5UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYWN0aW9uQnRuWm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGFjdGlvbk1vZGU6ICdub25lJyB8ICdlc3RlcmlmeScgfCAnc2VydmUnIHwgJ3N0aXInO1xuICB3b3JsZFg6IG51bWJlcjtcbiAgd29ybGRZOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVmlhbFZpc3VhbCB7XG4gIGdyb3VwSWQ6IEZ1bmN0aW9uYWxHcm91cElkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHJpbmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGZvcm11bGFUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbmFtZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMYWJIdWRDYWxsYmFja3Mge1xuICBvblN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgb25Ub2FzdDogKG1lc3NhZ2U6IHN0cmluZykgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwdWJsaWMgY29pbnMgPSBERUZBVUxUX1NBVkUuY29pbnM7XG4gIHB1YmxpYyByZXB1dGF0aW9uID0gREVGQVVMVF9TQVZFLnJlcHV0YXRpb247XG4gIHB1YmxpYyBvcmRlcnNDb21wbGV0ZWQgPSBERUZBVUxUX1NBVkUub3JkZXJzQ29tcGxldGVkO1xuICBwdWJsaWMgdXBncmFkZXM6IFVwZ3JhZGVTdGF0ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUudXBncmFkZXMpO1xuICBwdWJsaWMgYmVha2VyczogQmVha2VyU3RhdGVbXSA9IFtdO1xuICBwdWJsaWMgb3JkZXJzOiBPcmRlckNhcmRbXSA9IFtdO1xuICBwdWJsaWMgYWN0aXZlQmVha2VySWQgPSAwO1xuICBwdWJsaWMgc2VsZWN0ZWRHcm91cElkOiBGdW5jdGlvbmFsR3JvdXBJZCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgZmFpckFjdGl2ZSA9IGZhbHNlO1xuICBwdWJsaWMgZmFpclRpbWVSZW1haW5pbmcgPSAwO1xuICBwdWJsaWMgZmFpckNvb2xkb3duID0gMjg7XG5cbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBodWRDYWxsYmFja3M6IExhYkh1ZENhbGxiYWNrcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG9yZGVyU2VxID0gMTtcbiAgcHJpdmF0ZSBzaW1QYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgYW1iaWVudFJpYmJvblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzZXBhcmF0aW9uQ2hlY2tUaW1lciA9IDY7XG5cbiAgLy8gVmlzdWFsc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGVyYkxlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGVyYlJpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNoZWxmR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpYmJvbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmaXp6R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyYWZ0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJlYWtlclZpc3VhbHM6IEJlYWtlclZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgdmlhbFZpc3VhbHM6IFZpYWxWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHN0aXJyZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0aXJyZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RpcnJlclJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RpcnJlckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RpcnJlckhvbWVYID0gMDtcbiAgcHJpdmF0ZSBzdGlycmVySG9tZVkgPSAwO1xuICBwcml2YXRlIHN0aXJyZXJBbmltVGltZXIgPSAwO1xuICBwcml2YXRlIHN0aXJyZXJUYXJnZXRCZWFrZXJJZCA9IDA7XG4gIHByaXZhdGUgZHJhZ0dob3N0OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHJpYmJvbnM6IFNjZW50UmliYm9uW10gPSBbXTtcbiAgcHJpdmF0ZSBidWJibGVzOiBGaXp6QnViYmxlW10gPSBbXTtcbiAgcHJpdmF0ZSBkcmFmdFN0cmVha3M6IERyYWZ0U3RyZWFrW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ05vdGVzOiBGbG9hdGluZ05vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignTGFiU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kRXh0ZXJuYWwoYXVkaW86IEF1ZGlvTWFuYWdlciwgY2FsbGJhY2tzOiBMYWJIdWRDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5odWRDYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlTYXZlRGF0YShzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuY29pbnMgPSBzYXZlLmNvaW5zO1xuICAgIHRoaXMucmVwdXRhdGlvbiA9IHNhdmUucmVwdXRhdGlvbjtcbiAgICB0aGlzLm9yZGVyc0NvbXBsZXRlZCA9IHNhdmUub3JkZXJzQ29tcGxldGVkO1xuICAgIHRoaXMudXBncmFkZXMgPSBzdHJ1Y3R1cmVkQ2xvbmUoc2F2ZS51cGdyYWRlcyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJlYWtlcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuYmVha2Vyc1tpXS51bmxvY2tlZCA9IGkgPCB0aGlzLnVwZ3JhZGVzLmJlYWtlckNvdW50O1xuICAgIH1cbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIGdldFNhdmVTbmFwc2hvdCgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBjb2luczogdGhpcy5jb2lucyxcbiAgICAgIHJlcHV0YXRpb246IHRoaXMucmVwdXRhdGlvbixcbiAgICAgIG9yZGVyc0NvbXBsZXRlZDogdGhpcy5vcmRlcnNDb21wbGV0ZWQsXG4gICAgICB1cGdyYWRlczogc3RydWN0dXJlZENsb25lKHRoaXMudXBncmFkZXMpLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8gPyB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dvcmtiZW5jaF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvd29ya2JlbmNoX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVha2VyX2dsYXNzJywgJ2Fzc2V0cy9zcHJpdGVzL2JlYWtlcl9nbGFzcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpYWxfb2gnLCAnYXNzZXRzL3Nwcml0ZXMvdmlhbF9vaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpYWxfY29vaCcsICdhc3NldHMvc3ByaXRlcy92aWFsX2Nvb2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2aWFsX2NvbycsICdhc3NldHMvc3ByaXRlcy92aWFsX2Nvby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpYWxfY2hvJywgJ2Fzc2V0cy9zcHJpdGVzL3ZpYWxfY2hvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlhbF9uaDInLCAnYXNzZXRzL3Nwcml0ZXMvdmlhbF9uaDIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGlycmVyX3JvZCcsICdhc3NldHMvc3ByaXRlcy9zdGlycmVyX3JvZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvdHRlZF9oZXJicycsICdhc3NldHMvc3ByaXRlcy9wb3R0ZWRfaGVyYnMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwZXJmdW1lX2JvdHRsZScsICdhc3NldHMvc3ByaXRlcy9wZXJmdW1lX2JvdHRsZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5zaW1QYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJpYmJvbnMgPSBbXTtcbiAgICB0aGlzLmJ1YmJsZXMgPSBbXTtcbiAgICB0aGlzLmRyYWZ0U3RyZWFrcyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdOb3RlcyA9IFtdO1xuICAgIHRoaXMuYmVha2VyVmlzdWFscyA9IFtdO1xuICAgIHRoaXMudmlhbFZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkR3JvdXBJZCA9IG51bGw7XG4gICAgdGhpcy5zdGlycmVyQW5pbVRpbWVyID0gMDtcblxuICAgIC8vIEluaXRpYWxpemUgMyBiZWFrZXJzICh1bmxvY2sgYmFzZWQgb24gdXBncmFkZXMpXG4gICAgdGhpcy5iZWFrZXJzID0gW1xuICAgICAgY3JlYXRlSW5pdGlhbEJlYWtlcigwLCB0cnVlKSxcbiAgICAgIGNyZWF0ZUluaXRpYWxCZWFrZXIoMSwgdGhpcy51cGdyYWRlcy5iZWFrZXJDb3VudCA+PSAyKSxcbiAgICAgIGNyZWF0ZUluaXRpYWxCZWFrZXIoMiwgdGhpcy51cGdyYWRlcy5iZWFrZXJDb3VudCA+PSAzKSxcbiAgICBdO1xuICAgIHRoaXMuYWN0aXZlQmVha2VySWQgPSAwO1xuXG4gICAgLy8gSW5pdGlhbCBvcmRlcnNcbiAgICB0aGlzLm9yZGVycyA9IFtdO1xuICAgIHRoaXMuc3Bhd25PcmRlcihmYWxzZSwgJ2JhbmFuYV9pc29hbXlsJyk7XG4gICAgdGhpcy5zcGF3bk9yZGVyKGZhbHNlLCAnd2ludGVyZ3JlZW5fc2FsaWN5bCcpO1xuICAgIHRoaXMuc3Bhd25PcmRlcihmYWxzZSwgJ3ZhbmlsbGFfdmFuaWxsaW4nKTtcblxuICAgIC8vIEJhY2tncm91bmQgd29ya2JlbmNoXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmtiZW5jaF9iZycpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBjb3JuZXIgcG90dGVkIGhlcmJzXG4gICAgdGhpcy5oZXJiTGVmdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwb3R0ZWRfaGVyYnMnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyKS5zZXRBbHBoYSgwLjk1KTtcbiAgICB0aGlzLmhlcmJSaWdodCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwb3R0ZWRfaGVyYnMnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyKS5zZXRBbHBoYSgwLjk1KTtcblxuICAgIC8vIFNoZWxmIGJhY2tkcm9wIGdyYXBoaWNzXG4gICAgdGhpcy5zaGVsZkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBEcmFmdCBjdXJyZW50cyBncmFwaGljcyAoYmVoaW5kIHJpYmJvbnMpXG4gICAgdGhpcy5kcmFmdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICB0aGlzLmRyYWZ0U3RyZWFrcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIDE0MDAsXG4gICAgICAgIHk6IDkwICsgTWF0aC5yYW5kb20oKSAqIDQ4MCxcbiAgICAgICAgbGVuOiA3MCArIE1hdGgucmFuZG9tKCkgKiAxMTAsXG4gICAgICAgIHNwZWVkOiAxMzAgKyBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIDMgQmVha2VyIHZpc3VhbCBhc3NlbWJsaWVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMuYmVha2VyVmlzdWFscy5wdXNoKHRoaXMuY3JlYXRlQmVha2VyVmlzdWFsKGkpKTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgNSBSZWFnZW50IFZpYWxzICsgQnJhc3MgU3RpcnJlciBvbiBib3R0b20gc2hlbGZcbiAgICBmb3IgKGNvbnN0IGdpZCBvZiBHUk9VUF9PUkRFUikge1xuICAgICAgdGhpcy52aWFsVmlzdWFscy5wdXNoKHRoaXMuY3JlYXRlVmlhbFZpc3VhbChnaWQpKTtcbiAgICB9XG4gICAgdGhpcy5jcmVhdGVTdGlycmVyVmlzdWFsKCk7XG5cbiAgICAvLyBSaWJib24gJiBGaXp6IHBhcnRpY2xlIG92ZXJsYXlzIChhYm92ZSBiZWFrZXJzIHNvIHNjZW50IHRyYWlscyBmbG9hdCBhY3Jvc3Mgc2hvcCEpXG4gICAgdGhpcy5yaWJib25HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLmZpenpHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI0KTtcblxuICAgIC8vIFNlZWQgZ2VudGxlIHBhc3RlbCBhbWJpZW50IHJpYmJvbnMgZm9yIGxpdmUgYW5pbWF0ZWQgdGl0bGUgYmFja2Ryb3BcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blNjZW50UmliYm9uKFxuICAgICAgICAyNjAgKyBpICogMTgwLFxuICAgICAgICAyNDAgKyAoaSAlIDIpICogMTEwLFxuICAgICAgICBbMHhmN2RkYjIsIDB4YjhmMGU0LCAweGQ1YjNmMiwgMHhmNWIwYzQsIDB4ZmFlMjdhXVtpICUgNV0sXG4gICAgICAgIGZhbHNlXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zdGlyQWN0aXZlQmVha2VyKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuY2F0YWx5emVFc3Rlcih0aGlzLmFjdGl2ZUJlYWtlcklkKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB0aGlzLnNlbGVjdEJlYWtlcigwKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVFdPJywgKCkgPT4gdGhpcy5zZWxlY3RCZWFrZXIoMSkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gdGhpcy5zZWxlY3RCZWFrZXIoMikpO1xuXG4gICAgLy8gTGF5b3V0ICYgcmVzaXplIGJpbmRpbmdcbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0QWxsKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIFJlZ2lzdGVyIGF1dG8tc2F2ZVxuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5nZXRTYXZlU25hcHNob3QoKSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YkF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJlYWtlclZpc3VhbChpZDogbnVtYmVyKTogQmVha2VyVmlzdWFsIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIGNvbnN0IGhhbG9HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxpcXVpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZ2xhc3NTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmVha2VyX2dsYXNzJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgbW9sR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IG5hbWVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTE4LCBgQmVha2VyICMke2lkICsgMX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwZWN0cmFsXCIsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOGVhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzNhMjUxMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBhY3Rpb25CdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYWN0aW9uQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMjAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjMmIxOTA1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgYWN0aW9uQnRuWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAxMjAsIDE1MCwgMzQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3Qgc2l0ZVpvbmVzOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZVtdID0gW107XG4gICAgY29uc3Qgc2l0ZUxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICAgIGNvbnN0IHNpdGVCYWRnZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgMjsgcysrKSB7XG4gICAgICBjb25zdCB6ID0gdGhpcy5hZGQuem9uZSgwLCAwLCA1NiwgNTYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHoub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgdGhpcy5zZWxlY3RCZWFrZXIoaWQpO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZEdyb3VwSWQpIHtcbiAgICAgICAgICB0aGlzLmF0dGFjaEdyb3VwKGlkLCBzLCB0aGlzLnNlbGVjdGVkR3JvdXBJZCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5iZWFrZXJzW2lkXS5hdHRhY2hlZEdyb3Vwc1tzXSkge1xuICAgICAgICAgIC8vIENsaWNraW5nIGFuIGF0dGFjaGVkIHNpdGUgd2l0aCBubyB2aWFsIHNlbGVjdGVkIGRldGFjaGVzIGl0XG4gICAgICAgICAgdGhpcy5iZWFrZXJzW2lkXS5hdHRhY2hlZEdyb3Vwc1tzXSA9IG51bGw7XG4gICAgICAgICAgdGhpcy5iZWFrZXJzW2lkXS5lc3RlcmlmaWVkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5iZWFrZXJzW2lkXS5lc3RlckJvbnVzID0gZmFsc2U7XG4gICAgICAgICAgZXZhbHVhdGVCZWFrZXIodGhpcy5iZWFrZXJzW2lkXSk7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY2xpbmsnLCAwLjQ1KTtcbiAgICAgICAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25Ub2FzdCgnRHJhZyBhIHJlYWdlbnQgdmlhbCBoZXJlLCBvciB0YXAgYSB2aWFsIGJlbG93IGZpcnN0IScpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM1YTQ2MzQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJysnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjMmMyMTE3JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBzaXRlWm9uZXMucHVzaCh6KTtcbiAgICAgIHNpdGVMYWJlbHMucHVzaChsYmwpO1xuICAgICAgc2l0ZUJhZGdlcy5wdXNoKGJhZGdlKTtcbiAgICB9XG5cbiAgICAvLyBTZWxlY3RpbmcgYmVha2VyIGJ5IHRhcHBpbmcgZ2xhc3MgYm9keVxuICAgIGdsYXNzU3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBnbGFzc1Nwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnNlbGVjdEJlYWtlcihpZCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBidjogQmVha2VyVmlzdWFsID0ge1xuICAgICAgaWQsXG4gICAgICBjb250YWluZXIsXG4gICAgICBoYWxvR2Z4LFxuICAgICAgbGlxdWlkR2Z4LFxuICAgICAgZ2xhc3NTcHJpdGUsXG4gICAgICBtb2xHZngsXG4gICAgICBzaXRlWm9uZXMsXG4gICAgICBzaXRlTGFiZWxzLFxuICAgICAgc2l0ZUJhZGdlcyxcbiAgICAgIG5hbWVMYWJlbCxcbiAgICAgIGFjdGlvbkJ0bkJnLFxuICAgICAgYWN0aW9uQnRuVGV4dCxcbiAgICAgIGFjdGlvbkJ0blpvbmUsXG4gICAgICBhY3Rpb25Nb2RlOiAnbm9uZScsXG4gICAgICB3b3JsZFg6IDAsXG4gICAgICB3b3JsZFk6IDAsXG4gICAgICByYWRpdXM6IDkwLFxuICAgIH07XG5cbiAgICBhY3Rpb25CdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuc2VsZWN0QmVha2VyKGlkKTtcbiAgICAgIGlmIChidi5hY3Rpb25Nb2RlID09PSAnZXN0ZXJpZnknKSB7XG4gICAgICAgIHRoaXMuY2F0YWx5emVFc3RlcihpZCk7XG4gICAgICB9IGVsc2UgaWYgKGJ2LmFjdGlvbk1vZGUgPT09ICdzZXJ2ZScpIHtcbiAgICAgICAgdGhpcy5zZXJ2ZUJlYWtlcihpZCk7XG4gICAgICB9IGVsc2UgaWYgKGJ2LmFjdGlvbk1vZGUgPT09ICdzdGlyJykge1xuICAgICAgICB0aGlzLnN0aXJCZWFrZXIoaWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbXG4gICAgICBoYWxvR2Z4LFxuICAgICAgbGlxdWlkR2Z4LFxuICAgICAgZ2xhc3NTcHJpdGUsXG4gICAgICBtb2xHZngsXG4gICAgICAuLi5zaXRlWm9uZXMsXG4gICAgICAuLi5zaXRlTGFiZWxzLFxuICAgICAgLi4uc2l0ZUJhZGdlcyxcbiAgICAgIG5hbWVMYWJlbCxcbiAgICAgIGFjdGlvbkJ0bkJnLFxuICAgICAgYWN0aW9uQnRuVGV4dCxcbiAgICAgIGFjdGlvbkJ0blpvbmUsXG4gICAgXSk7XG5cbiAgICByZXR1cm4gYnY7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVZpYWxWaXN1YWwoZ3JvdXBJZDogRnVuY3Rpb25hbEdyb3VwSWQpOiBWaWFsVmlzdWFsIHtcbiAgICBjb25zdCBkZWYgPSBGVU5DVElPTkFMX0dST1VQU1tncm91cElkXTtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTYpO1xuICAgIGNvbnN0IHJpbmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC0xMCwgZGVmLnNwcml0ZUtleSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgZm9ybXVsYVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjksIGRlZi5mb3JtdWxhLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMmMyMTE3JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNTMsMjQ3LDIzNCwwLjkyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBuYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA0NywgZGVmLnNob3J0TmFtZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjdlNicsXG4gICAgICAgIHN0cm9rZTogJyMzYTI1MTAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbcmluZ0dmeCwgc3ByaXRlLCBmb3JtdWxhVGV4dCwgbmFtZVRleHRdKTtcblxuICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDQsIDc4LCA5Nikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG4gICAgY29udGFpbmVyLmFkZChoaXRab25lKTtcblxuICAgIGNvbnN0IHZ2OiBWaWFsVmlzdWFsID0ge1xuICAgICAgZ3JvdXBJZCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHJpbmdHZngsXG4gICAgICBzcHJpdGUsXG4gICAgICBmb3JtdWxhVGV4dCxcbiAgICAgIG5hbWVUZXh0LFxuICAgICAgaG9tZVg6IDAsXG4gICAgICBob21lWTogMCxcbiAgICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGluaycsIDAuNCk7XG4gICAgICB0aGlzLnNlbGVjdGVkR3JvdXBJZCA9IHRoaXMuc2VsZWN0ZWRHcm91cElkID09PSBncm91cElkID8gbnVsbCA6IGdyb3VwSWQ7XG4gICAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgICB9KTtcblxuICAgIGhpdFpvbmUub24oJ2RyYWdzdGFydCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHZ2LmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRHcm91cElkID0gZ3JvdXBJZDtcbiAgICAgIGlmICh0aGlzLmRyYWdHaG9zdCkge1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdHaG9zdCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwb2ludGVyLngsIHBvaW50ZXIueSwgZGVmLnNwcml0ZUtleSlcbiAgICAgICAgLnNldFNjYWxlKDAuMzIpXG4gICAgICAgIC5zZXRBbmdsZSgtMTQpXG4gICAgICAgIC5zZXREZXB0aCgzMClcbiAgICAgICAgLnNldEFscGhhKDAuOTIpO1xuICAgIH0pO1xuXG4gICAgaGl0Wm9uZS5vbignZHJhZycsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF2di5kcmFnZ2luZyB8fCAhdGhpcy5kcmFnR2hvc3QpIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIGhpdFpvbmUub24oJ2RyYWdlbmQnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHZ2LmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5kcmFnR2hvc3QpIHtcbiAgICAgICAgdGhpcy5kcmFnR2hvc3QuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmRyYWdHaG9zdCA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy50cnlEcm9wVmlhbEF0KHBvaW50ZXIueCwgcG9pbnRlci55LCBncm91cElkKTtcbiAgICB9KTtcblxuICAgIHJldHVybiB2djtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU3RpcnJlclZpc3VhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0aXJyZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuc3RpcnJlclJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3RpcnJlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC04LCAnc3RpcnJlcl9yb2QnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0aXJyZXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAzNiwgJ1N0aXJyZXInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmN2U2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzNhMjUxMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA4MiwgOTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuc3RpckFjdGl2ZUJlYWtlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdGlycmVyQ29udGFpbmVyLmFkZChbdGhpcy5zdGlycmVyUmluZywgdGhpcy5zdGlycmVyU3ByaXRlLCB0aGlzLnN0aXJyZXJMYWJlbCwgem9uZV0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlEcm9wVmlhbEF0KHg6IG51bWJlciwgeTogbnVtYmVyLCBncm91cElkOiBGdW5jdGlvbmFsR3JvdXBJZCk6IHZvaWQge1xuICAgIGxldCBiZXN0QmVha2VyID0gLTE7XG4gICAgbGV0IGJlc3RTaXRlID0gLTE7XG4gICAgbGV0IGJlc3REaXN0ID0gMTQ1O1xuXG4gICAgZm9yIChjb25zdCBidiBvZiB0aGlzLmJlYWtlclZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IGJlYWtlciA9IHRoaXMuYmVha2Vyc1tidi5pZF07XG4gICAgICBpZiAoIWJlYWtlci51bmxvY2tlZCkgY29udGludWU7XG4gICAgICBjb25zdCBza2VsID0gU0tFTEVUT05TW2JlYWtlci5za2VsZXRvbklkXTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc2tlbC5zaXRlcy5sZW5ndGg7IHMrKykge1xuICAgICAgICBjb25zdCBzeCA9IGJ2LndvcmxkWCArIHNrZWwuc2l0ZXNbc10ueCAqIGJ2LnJhZGl1cyAqIDAuNzI7XG4gICAgICAgIGNvbnN0IHN5ID0gYnYud29ybGRZICsgc2tlbC5zaXRlc1tzXS55ICogYnYucmFkaXVzICogMC43MjtcbiAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgc3gsIHN5KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0QmVha2VyID0gYnYuaWQ7XG4gICAgICAgICAgYmVzdFNpdGUgPSBzO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBBbHNvIGFsbG93IGRyb3BwaW5nIGFueXdoZXJlIGluc2lkZSB0aGUgYmVha2VyIHRvIGF1dG8tZmlsbCBmaXJzdCBlbXB0eSBzbG90XG4gICAgICBjb25zdCBjZW50ZXJEaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCBidi53b3JsZFgsIGJ2LndvcmxkWSk7XG4gICAgICBpZiAoYmVzdEJlYWtlciA9PT0gLTEgJiYgY2VudGVyRGlzdCA8IGJ2LnJhZGl1cyAqIDEuMSkge1xuICAgICAgICBiZXN0QmVha2VyID0gYnYuaWQ7XG4gICAgICAgIGJlc3RTaXRlID0gYmVha2VyLmF0dGFjaGVkR3JvdXBzWzBdID09PSBudWxsID8gMCA6IGJlYWtlci5hdHRhY2hlZEdyb3Vwc1sxXSA9PT0gbnVsbCA/IDEgOiAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChiZXN0QmVha2VyICE9PSAtMSAmJiBiZXN0U2l0ZSAhPT0gLTEpIHtcbiAgICAgIHRoaXMuc2VsZWN0QmVha2VyKGJlc3RCZWFrZXIpO1xuICAgICAgdGhpcy5hdHRhY2hHcm91cChiZXN0QmVha2VyLCBiZXN0U2l0ZSwgZ3JvdXBJZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dEFsbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NhbGUgfHwgIXRoaXMuYmdJbWFnZSB8fCAhdGhpcy5zaGVsZkdmeCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQ7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIDIwNDg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIDEwMjQ7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA5NjAgfHwgaCA8IDUwMDtcbiAgICBjb25zdCBoZXJiU2NhbGUgPSBpc0NvbXBhY3QgPyAwLjI4IDogMC40MjtcbiAgICB0aGlzLmhlcmJMZWZ0Py5zZXRQb3NpdGlvbihpc0NvbXBhY3QgPyAzNCA6IDU4LCBoIC0gKGlzQ29tcGFjdCA/IDQyIDogNjYpKS5zZXRTY2FsZShoZXJiU2NhbGUpO1xuICAgIHRoaXMuaGVyYlJpZ2h0Py5zZXRQb3NpdGlvbih3IC0gKGlzQ29tcGFjdCA/IDM0IDogNTgpLCBoIC0gKGlzQ29tcGFjdCA/IDQyIDogNjYpKS5zZXRTY2FsZShoZXJiU2NhbGUpO1xuXG4gICAgLy8gU2FmZSBjZW50cmFsIHdvcmtzcGFjZSBiZXR3ZWVuIGxlZnQgb3JkZXJzIHJhaWwgYW5kIHJpZ2h0IGluc3BlY3RvciByYWlsXG4gICAgY29uc3QgbGVmdE1hcmdpbiA9IHcgPCA5NjAgPyAyMTAgOiAyNzI7XG4gICAgY29uc3QgcmlnaHRNYXJnaW4gPSB3IDwgOTYwID8gMjEwIDogMjY4O1xuICAgIGNvbnN0IGNlbnRlckxlZnQgPSBNYXRoLm1pbihsZWZ0TWFyZ2luLCB3ICogMC4yNSk7XG4gICAgY29uc3QgY2VudGVyUmlnaHQgPSBNYXRoLm1heCh3IC0gcmlnaHRNYXJnaW4sIHcgKiAwLjc1KTtcbiAgICBjb25zdCBjZW50ZXJXID0gTWF0aC5tYXgoMjQwLCBjZW50ZXJSaWdodCAtIGNlbnRlckxlZnQpO1xuICAgIGNvbnN0IGNlbnRlclggPSBjZW50ZXJMZWZ0ICsgY2VudGVyVyAvIDI7XG5cbiAgICBjb25zdCB0b3BTYWZlID0gaCA8IDQ2MCA/IDU0IDogODA7XG4gICAgY29uc3Qgc2hlbGZIZWlnaHQgPSBoIDwgNDYwID8gODYgOiAxMTY7XG4gICAgY29uc3Qgc2hlbGZZID0gaCAtIHNoZWxmSGVpZ2h0IC8gMiAtIDg7XG4gICAgY29uc3Qgd29ya0NlbnRlclkgPSB0b3BTYWZlICsgKGggLSB0b3BTYWZlIC0gc2hlbGZIZWlnaHQpICogMC40ODtcblxuICAgIC8vIFVubG9ja2VkIGJlYWtlcnMgbGF5b3V0XG4gICAgY29uc3QgdW5sb2NrZWRDb3VudCA9IE1hdGgubWF4KDEsIE1hdGgubWluKDMsIHRoaXMudXBncmFkZXMuYmVha2VyQ291bnQpKTtcbiAgICBjb25zdCBtYXhSYWRpdXNCeUggPSAoaCAtIHRvcFNhZmUgLSBzaGVsZkhlaWdodCkgKiAwLjM0O1xuICAgIGNvbnN0IG1heFJhZGl1c0J5VyA9IGNlbnRlclcgLyAodW5sb2NrZWRDb3VudCAqIDIuMzgpO1xuICAgIGNvbnN0IGJlYWtlclJhZGl1cyA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKG1heFJhZGl1c0J5SCwgbWF4UmFkaXVzQnlXKSwgNTYsIDExOCk7XG5cbiAgICBjb25zdCBzcGFjaW5nID0gdW5sb2NrZWRDb3VudCA9PT0gMSA/IDAgOiBNYXRoLm1pbihiZWFrZXJSYWRpdXMgKiAyLjM4LCBjZW50ZXJXIC8gdW5sb2NrZWRDb3VudCk7XG4gICAgY29uc3Qgc3RhcnRYID0gY2VudGVyWCAtICgodW5sb2NrZWRDb3VudCAtIDEpICogc3BhY2luZykgLyAyO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJlYWtlclZpc3VhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iZWFrZXJWaXN1YWxzW2ldO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBpIDwgdW5sb2NrZWRDb3VudDtcbiAgICAgIHRoaXMuYmVha2Vyc1tpXS51bmxvY2tlZCA9IHVubG9ja2VkO1xuICAgICAgYnYuY29udGFpbmVyLnNldFZpc2libGUodW5sb2NrZWQpO1xuICAgICAgaWYgKCF1bmxvY2tlZCkgY29udGludWU7XG5cbiAgICAgIGJ2LndvcmxkWCA9IHN0YXJ0WCArIGkgKiBzcGFjaW5nO1xuICAgICAgYnYud29ybGRZID0gd29ya0NlbnRlclk7XG4gICAgICBidi5yYWRpdXMgPSBiZWFrZXJSYWRpdXM7XG4gICAgICBidi5jb250YWluZXIuc2V0UG9zaXRpb24oYnYud29ybGRYLCBidi53b3JsZFkpO1xuXG4gICAgICAvLyBiZWFrZXJfZ2xhc3MucG5nIGlzIDUxMng1MTIgd2l0aCBpbm5lciBib2R5IDMxOHB4ICh+MC42MiBvZiB3aWR0aClcbiAgICAgIGNvbnN0IGdsYXNzU2NhbGUgPSAoYmVha2VyUmFkaXVzICogMi40NSkgLyA1MTI7XG4gICAgICBidi5nbGFzc1Nwcml0ZS5zZXRTY2FsZShnbGFzc1NjYWxlKTtcbiAgICAgIGJ2Lm5hbWVMYWJlbC5zZXRQb3NpdGlvbigwLCAtYmVha2VyUmFkaXVzIC0gMTgpO1xuXG4gICAgICBidi5hY3Rpb25CdG5UZXh0LnNldFBvc2l0aW9uKDAsIGJlYWtlclJhZGl1cyArIDI0KTtcbiAgICAgIGJ2LmFjdGlvbkJ0blpvbmUuc2V0UG9zaXRpb24oMCwgYmVha2VyUmFkaXVzICsgMjQpO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbSByZWFnZW50IHNoZWxmICg1IHZpYWxzICsgMSBzdGlycmVyID0gNiBpdGVtcylcbiAgICBjb25zdCBpdGVtQ291bnQgPSB0aGlzLnZpYWxWaXN1YWxzLmxlbmd0aCArIDE7XG4gICAgY29uc3Qgc2hlbGZXID0gTWF0aC5taW4odyAtIChpc0NvbXBhY3QgPyAxMDAgOiAxODApLCBpc0NvbXBhY3QgPyA1MjAgOiA2NTApO1xuICAgIGNvbnN0IHNoZWxmTGVmdCA9IHcgLyAyIC0gc2hlbGZXIC8gMjtcblxuICAgIHRoaXMuc2hlbGZHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNoZWxmR2Z4LmZpbGxTdHlsZSgweDRiMzIxYywgMC43Mik7XG4gICAgdGhpcy5zaGVsZkdmeC5maWxsUm91bmRlZFJlY3Qoc2hlbGZMZWZ0IC0gMTQsIHNoZWxmWSAtIChpc0NvbXBhY3QgPyAzOCA6IDQ4KSwgc2hlbGZXICsgMjgsIGlzQ29tcGFjdCA/IDgwIDogMTAyLCAyMCk7XG4gICAgdGhpcy5zaGVsZkdmeC5saW5lU3R5bGUoMiwgMHhjODlhNDcsIDAuOSk7XG4gICAgdGhpcy5zaGVsZkdmeC5zdHJva2VSb3VuZGVkUmVjdChzaGVsZkxlZnQgLSAxNCwgc2hlbGZZIC0gKGlzQ29tcGFjdCA/IDM4IDogNDgpLCBzaGVsZlcgKyAyOCwgaXNDb21wYWN0ID8gODAgOiAxMDIsIDIwKTtcblxuICAgIGNvbnN0IHN0ZXBYID0gc2hlbGZXIC8gaXRlbUNvdW50O1xuICAgIGNvbnN0IHZpYWxTY2FsZSA9IGlzQ29tcGFjdCA/IDAuMjEgOiAwLjI4O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnZpYWxWaXN1YWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB2diA9IHRoaXMudmlhbFZpc3VhbHNbaV07XG4gICAgICBjb25zdCB4ID0gc2hlbGZMZWZ0ICsgc3RlcFggKiAoaSArIDAuNSk7XG4gICAgICBjb25zdCB5ID0gc2hlbGZZO1xuICAgICAgdnYuaG9tZVggPSB4O1xuICAgICAgdnYuaG9tZVkgPSB5O1xuICAgICAgdnYuY29udGFpbmVyLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgICAgdnYuc3ByaXRlLnNldFNjYWxlKHZpYWxTY2FsZSk7XG4gICAgICB2di5mb3JtdWxhVGV4dC5zZXRQb3NpdGlvbigwLCBpc0NvbXBhY3QgPyAyMCA6IDI4KS5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgICAgdnYubmFtZVRleHQuc2V0UG9zaXRpb24oMCwgaXNDb21wYWN0ID8gMzQgOiA0NCkuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0aXJyZXJIb21lWCA9IHNoZWxmTGVmdCArIHN0ZXBYICogKGl0ZW1Db3VudCAtIDAuNSk7XG4gICAgdGhpcy5zdGlycmVySG9tZVkgPSBzaGVsZlk7XG4gICAgaWYgKHRoaXMuc3RpcnJlckFuaW1UaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnN0aXJyZXJDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5zdGlycmVySG9tZVgsIHRoaXMuc3RpcnJlckhvbWVZKTtcbiAgICB9XG4gICAgdGhpcy5zdGlycmVyU3ByaXRlLnNldFNjYWxlKGlzQ29tcGFjdCA/IDAuMjIgOiAwLjI5KTtcbiAgICB0aGlzLnN0aXJyZXJMYWJlbC5zZXRQb3NpdGlvbigwLCBpc0NvbXBhY3QgPyAzMCA6IDQwKS5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdiZWxsX2NoaW1lJywgMC40NSk7XG4gICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0QmVha2VyKGlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoaWQgPCAwIHx8IGlkID49IHRoaXMuYmVha2Vycy5sZW5ndGggfHwgIXRoaXMuYmVha2Vyc1tpZF0udW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZUJlYWtlcklkID0gaWQ7XG4gICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0QmVha2VyU2tlbGV0b24oYmVha2VySWQ6IG51bWJlciwgc2tlbGV0b25JZDogU2tlbGV0b25JZCk6IHZvaWQge1xuICAgIGNvbnN0IGJlYWtlciA9IHRoaXMuYmVha2Vyc1tiZWFrZXJJZF07XG4gICAgaWYgKCFiZWFrZXIgfHwgIWJlYWtlci51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGJlYWtlci5za2VsZXRvbklkID0gc2tlbGV0b25JZDtcbiAgICBiZWFrZXIuYXR0YWNoZWRHcm91cHMgPSBbbnVsbCwgbnVsbF07XG4gICAgYmVha2VyLmVzdGVyaWZpZWQgPSBmYWxzZTtcbiAgICBiZWFrZXIuZXN0ZXJCb251cyA9IGZhbHNlO1xuICAgIGJlYWtlci5zdGFiaWxpdHkgPSAxMDA7XG4gICAgYmVha2VyLnNlcGFyYXRpbmcgPSBmYWxzZTtcbiAgICBldmFsdWF0ZUJlYWtlcihiZWFrZXIpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaW5rJywgMC41KTtcbiAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckJlYWtlcihiZWFrZXJJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmVha2VyID0gdGhpcy5iZWFrZXJzW2JlYWtlcklkXTtcbiAgICBpZiAoIWJlYWtlciB8fCAhYmVha2VyLnVubG9ja2VkKSByZXR1cm47XG4gICAgYmVha2VyLmF0dGFjaGVkR3JvdXBzID0gW251bGwsIG51bGxdO1xuICAgIGJlYWtlci5lc3RlcmlmaWVkID0gZmFsc2U7XG4gICAgYmVha2VyLmVzdGVyQm9udXMgPSBmYWxzZTtcbiAgICBiZWFrZXIuc3RhYmlsaXR5ID0gMTAwO1xuICAgIGJlYWtlci5zZXBhcmF0aW5nID0gZmFsc2U7XG4gICAgZXZhbHVhdGVCZWFrZXIoYmVha2VyKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGluaycsIDAuNDUpO1xuICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIGF0dGFjaEdyb3VwKGJlYWtlcklkOiBudW1iZXIsIHNpdGVJbmRleDogbnVtYmVyLCBncm91cElkOiBGdW5jdGlvbmFsR3JvdXBJZCk6IHZvaWQge1xuICAgIGNvbnN0IGJlYWtlciA9IHRoaXMuYmVha2Vyc1tiZWFrZXJJZF07XG4gICAgaWYgKCFiZWFrZXIgfHwgIWJlYWtlci51bmxvY2tlZCB8fCBzaXRlSW5kZXggPCAwIHx8IHNpdGVJbmRleCA+IDEpIHJldHVybjtcblxuICAgIGJlYWtlci5hdHRhY2hlZEdyb3Vwc1tzaXRlSW5kZXhdID0gZ3JvdXBJZDtcbiAgICBiZWFrZXIuZXN0ZXJpZmllZCA9IGZhbHNlO1xuICAgIGJlYWtlci5lc3RlckJvbnVzID0gZmFsc2U7XG4gICAgYmVha2VyLnN0YWJpbGl0eSA9IE1hdGgubWF4KGJlYWtlci5zdGFiaWxpdHksIDgyKTtcbiAgICBiZWFrZXIuc2VwYXJhdGluZyA9IGZhbHNlO1xuXG4gICAgY29uc3QgcHJlc2VudCA9IGJlYWtlci5hdHRhY2hlZEdyb3Vwcy5maWx0ZXIoKGcpOiBnIGlzIEZ1bmN0aW9uYWxHcm91cElkID0+IGcgIT09IG51bGwpO1xuICAgIGNvbnN0IHVuc3RhYmxlUmVhc29uID0gY2hlY2tVbnN0YWJsZUNvbWJvKGJlYWtlci5za2VsZXRvbklkLCBwcmVzZW50KTtcblxuICAgIGlmICh1bnN0YWJsZVJlYXNvbikge1xuICAgICAgdGhpcy50cmlnZ2VyRml6ekNsb3VkKGJlYWtlcklkLCB1bnN0YWJsZVJlYXNvbik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgZXZhbHVhdGVCZWFrZXIoYmVha2VyKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdhdHRhY2gnLCAwLjY1KTtcblxuICAgIGNvbnN0IGJ2ID0gdGhpcy5iZWFrZXJWaXN1YWxzW2JlYWtlcklkXTtcbiAgICBpZiAoYnYpIHtcbiAgICAgIGNvbnN0IGNvbCA9IEZVTkNUSU9OQUxfR1JPVVBTW2dyb3VwSWRdLmNvbG9ySGV4O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgdGhpcy5zcGF3bkJ1YmJsZShidi53b3JsZFgsIGJ2LndvcmxkWSwgY29sKTtcbiAgICAgIH1cbiAgICAgIGlmIChiZWFrZXIubWF0Y2hlZFJlY2lwZUlkKSB7XG4gICAgICAgIGNvbnN0IHJlYyA9IGdldFJlY2lwZUJ5SWQoYmVha2VyLm1hdGNoZWRSZWNpcGVJZCk7XG4gICAgICAgIGlmIChyZWMpIHtcbiAgICAgICAgICB0aGlzLnNwYXduU2NlbnRCdXJzdChidi53b3JsZFgsIGJ2LndvcmxkWSwgcmVjLnJpYmJvbkNvbG9ycywgMyk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTm90ZShidi53b3JsZFgsIGJ2LndvcmxkWSAtIGJ2LnJhZGl1cyAqIDAuNywgYCR7cmVjLnNjZW50TmFtZX0hYCwgJyMyYzVhMzcnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIGNhdGFseXplRXN0ZXIoYmVha2VySWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGJlYWtlciA9IHRoaXMuYmVha2Vyc1tiZWFrZXJJZF07XG4gICAgaWYgKCFiZWFrZXIgfHwgIWJlYWtlci51bmxvY2tlZCB8fCAhYmVha2VyLmNhbkVzdGVyaWZ5KSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBUcmFuc2Zvcm0gLU9IICsgLUNPT0ggaW50byBFc3RlcmlmaWNhdGlvbiFcbiAgICBiZWFrZXIuZXN0ZXJpZmllZCA9IHRydWU7XG4gICAgYmVha2VyLmVzdGVyQm9udXMgPSB0cnVlO1xuICAgIGJlYWtlci5hdHRhY2hlZEdyb3VwcyA9IGJlYWtlci5za2VsZXRvbklkID09PSAnc2FsaWN5bCcgPyBbJ09IJywgJ0NPTyddIDogWydDT08nLCBudWxsXTtcbiAgICBiZWFrZXIuc3RhYmlsaXR5ID0gMTAwO1xuICAgIGJlYWtlci5zZXBhcmF0aW5nID0gZmFsc2U7XG4gICAgZXZhbHVhdGVCZWFrZXIoYmVha2VyKTtcblxuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2VzdGVyX3NoaW1tZXInLCAwLjc1KTtcbiAgICBjb25zdCBidiA9IHRoaXMuYmVha2VyVmlzdWFsc1tiZWFrZXJJZF07XG4gICAgY29uc3QgcmVjID0gYmVha2VyLm1hdGNoZWRSZWNpcGVJZCA/IGdldFJlY2lwZUJ5SWQoYmVha2VyLm1hdGNoZWRSZWNpcGVJZCkgOiBudWxsO1xuICAgIGlmIChidikge1xuICAgICAgY29uc3QgY29sb3JzID0gcmVjID8gcmVjLnJpYmJvbkNvbG9ycyA6IFsweGZhZTI3YSwgMHhmN2I5NzcsIDB4YjhmMGU0XTtcbiAgICAgIHRoaXMuc3Bhd25TY2VudEJ1cnN0KGJ2LndvcmxkWCwgYnYud29ybGRZLCBjb2xvcnMsIDcpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTm90ZShcbiAgICAgICAgYnYud29ybGRYLFxuICAgICAgICBidi53b3JsZFkgLSBidi5yYWRpdXMgKiAwLjg1LFxuICAgICAgICByZWMgPyBgRXN0ZXJpZmllZDogJHtyZWMuc2NlbnROYW1lfSFgIDogJ0VzdGVyaWZpY2F0aW9uIScsXG4gICAgICAgICcjOGE1MzA4J1xuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25Ub2FzdChcbiAgICAgIHJlY1xuICAgICAgICA/IGBFc3RlcmlmaWNhdGlvbiBjb21wbGV0ZSEgJHtyZWMuc2NlbnROYW1lfSAoJHtyZWMuY2hlbWljYWxOYW1lfSkgZmlsbHMgdGhlIHN0dWRpbyB3aXRoIHBhc3RlbCBzY2VudCByaWJib25zIWBcbiAgICAgICAgOiAnRXN0ZXJpZmljYXRpb24gY29tcGxldGUhIFN3ZWV0IGVzdGVyIGFyb21hIGZpbGxzIHRoZSBncmVlbmhvdXNlISdcbiAgICApO1xuICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN0aXJBY3RpdmVCZWFrZXIoKTogdm9pZCB7XG4gICAgLy8gUHJpb3JpdGl6ZSBhbnkgYmVha2VyIGN1cnJlbnRseSBzZXBhcmF0aW5nLCBvdGhlcndpc2Ugc3RpciB0aGUgYWN0aXZlIGJlYWtlclxuICAgIGNvbnN0IHVyZ2VudCA9IHRoaXMuYmVha2Vycy5maW5kKChiKSA9PiBiLnVubG9ja2VkICYmIGIuc2VwYXJhdGluZyk7XG4gICAgdGhpcy5zdGlyQmVha2VyKHVyZ2VudCA/IHVyZ2VudC5pZCA6IHRoaXMuYWN0aXZlQmVha2VySWQpO1xuICB9XG5cbiAgcHVibGljIHN0aXJCZWFrZXIoYmVha2VySWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJlYWtlciA9IHRoaXMuYmVha2Vyc1tiZWFrZXJJZF07XG4gICAgaWYgKCFiZWFrZXIgfHwgIWJlYWtlci51bmxvY2tlZCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgd2FzU2VwYXJhdGluZyA9IGJlYWtlci5zZXBhcmF0aW5nO1xuICAgIGNvbnN0IGJvb3N0ID0gNDUgKyB0aGlzLnVwZ3JhZGVzLnN0aXJyZXJMZXZlbCAqIDIwO1xuICAgIGJlYWtlci5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIGJlYWtlci5zdGFiaWxpdHkgKyBib29zdCk7XG4gICAgaWYgKGJlYWtlci5zdGFiaWxpdHkgPj0gNzApIHtcbiAgICAgIGJlYWtlci5zZXBhcmF0aW5nID0gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5zdGlycmVyVGFyZ2V0QmVha2VySWQgPSBiZWFrZXJJZDtcbiAgICB0aGlzLnN0aXJyZXJBbmltVGltZXIgPSAwLjU1IC0gdGhpcy51cGdyYWRlcy5zdGlycmVyTGV2ZWwgKiAwLjE7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnc3Rpcl9zd2lybCcsIDAuNjUpO1xuXG4gICAgY29uc3QgYnYgPSB0aGlzLmJlYWtlclZpc3VhbHNbYmVha2VySWRdO1xuICAgIGlmIChidikge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgdGhpcy5zcGF3bkJ1YmJsZShidi53b3JsZFgsIGJ2LndvcmxkWSwgMHhmZmYwYjgpO1xuICAgICAgfVxuICAgICAgaWYgKHdhc1NlcGFyYXRpbmcpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTm90ZShidi53b3JsZFgsIGJ2LndvcmxkWSAtIGJ2LnJhZGl1cyAqIDAuNzUsICdSZXNjdWVkIScsICcjMmY3YTQ0Jyk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJGaXp6Q2xvdWQoYmVha2VySWQ6IG51bWJlciwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBiZWFrZXIgPSB0aGlzLmJlYWtlcnNbYmVha2VySWRdO1xuICAgIGlmICghYmVha2VyKSByZXR1cm47XG4gICAgYmVha2VyLmF0dGFjaGVkR3JvdXBzID0gW251bGwsIG51bGxdO1xuICAgIGJlYWtlci5lc3RlcmlmaWVkID0gZmFsc2U7XG4gICAgYmVha2VyLmVzdGVyQm9udXMgPSBmYWxzZTtcbiAgICBiZWFrZXIuc3RhYmlsaXR5ID0gMTAwO1xuICAgIGJlYWtlci5zZXBhcmF0aW5nID0gZmFsc2U7XG4gICAgYmVha2VyLmZpenppbmcgPSB0cnVlO1xuICAgIGJlYWtlci5maXp6VGltZXIgPSAwLjk7XG4gICAgZXZhbHVhdGVCZWFrZXIoYmVha2VyKTtcblxuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2ZpenpfY2xvdWQnLCAwLjcpO1xuICAgIGNvbnN0IGJ2ID0gdGhpcy5iZWFrZXJWaXN1YWxzW2JlYWtlcklkXTtcbiAgICBpZiAoYnYpIHtcbiAgICAgIGNvbnN0IGZpenpDb2xvcnMgPSBbMHhmN2Q4ZWIsIDB4ZDRlZWZjLCAweGZmZjNjNCwgMHhkOGY1ZGNdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMjsgaSsrKSB7XG4gICAgICAgIHRoaXMuc3Bhd25CdWJibGUoXG4gICAgICAgICAgYnYud29ybGRYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMzYsIDM2KSxcbiAgICAgICAgICBidi53b3JsZFkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yNCwgMjQpLFxuICAgICAgICAgIGZpenpDb2xvcnNbaSAlIGZpenpDb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgICB0cnVlXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdOb3RlKGJ2LndvcmxkWCwgYnYud29ybGRZIC0gYnYucmFkaXVzICogMC43LCAnRklaWiEgUG9vZiEnLCAnI2I4NGI2OCcpO1xuICAgIH1cbiAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25Ub2FzdChyZWFzb24pO1xuICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIGZpbmRNYXRjaGluZ09yZGVyRm9yQmVha2VyKGJlYWtlcklkOiBudW1iZXIpOiBPcmRlckNhcmQgfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IGJlYWtlciA9IHRoaXMuYmVha2Vyc1tiZWFrZXJJZF07XG4gICAgaWYgKCFiZWFrZXIgfHwgIWJlYWtlci5tYXRjaGVkUmVjaXBlSWQpIHJldHVybiB1bmRlZmluZWQ7XG4gICAgcmV0dXJuIHRoaXMub3JkZXJzLmZpbmQoKG8pID0+IG8ucmVjaXBlSWQgPT09IGJlYWtlci5tYXRjaGVkUmVjaXBlSWQpO1xuICB9XG5cbiAgcHVibGljIHNlcnZlQmVha2VyKGJlYWtlcklkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZmluZE1hdGNoaW5nT3JkZXJGb3JCZWFrZXIoYmVha2VySWQpO1xuICAgIGlmICghb3JkZXIpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGhpcy5zZXJ2ZU9yZGVyKG9yZGVyLnVpZCwgYmVha2VySWQpO1xuICB9XG5cbiAgcHVibGljIHNlcnZlT3JkZXIob3JkZXJVaWQ/OiBzdHJpbmcsIHByZWZlcnJlZEJlYWtlcklkPzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgbGV0IHRhcmdldE9yZGVyOiBPcmRlckNhcmQgfCB1bmRlZmluZWQ7XG4gICAgbGV0IHRhcmdldEJlYWtlcjogQmVha2VyU3RhdGUgfCB1bmRlZmluZWQ7XG5cbiAgICBpZiAob3JkZXJVaWQpIHtcbiAgICAgIHRhcmdldE9yZGVyID0gdGhpcy5vcmRlcnMuZmluZCgobykgPT4gby51aWQgPT09IG9yZGVyVWlkKTtcbiAgICAgIGlmICghdGFyZ2V0T3JkZXIpIHJldHVybiBmYWxzZTtcbiAgICAgIGlmIChcbiAgICAgICAgcHJlZmVycmVkQmVha2VySWQgIT09IHVuZGVmaW5lZCAmJlxuICAgICAgICB0aGlzLmJlYWtlcnNbcHJlZmVycmVkQmVha2VySWRdPy51bmxvY2tlZCAmJlxuICAgICAgICB0aGlzLmJlYWtlcnNbcHJlZmVycmVkQmVha2VySWRdPy5tYXRjaGVkUmVjaXBlSWQgPT09IHRhcmdldE9yZGVyLnJlY2lwZUlkXG4gICAgICApIHtcbiAgICAgICAgdGFyZ2V0QmVha2VyID0gdGhpcy5iZWFrZXJzW3ByZWZlcnJlZEJlYWtlcklkXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhcmdldEJlYWtlciA9IHRoaXMuYmVha2Vycy5maW5kKFxuICAgICAgICAgIChiKSA9PiBiLnVubG9ja2VkICYmIGIubWF0Y2hlZFJlY2lwZUlkID09PSB0YXJnZXRPcmRlciEucmVjaXBlSWRcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChjb25zdCBvcmQgb2YgdGhpcy5vcmRlcnMpIHtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuYmVha2Vycy5maW5kKChiaykgPT4gYmsudW5sb2NrZWQgJiYgYmsubWF0Y2hlZFJlY2lwZUlkID09PSBvcmQucmVjaXBlSWQpO1xuICAgICAgICBpZiAoYikge1xuICAgICAgICAgIHRhcmdldE9yZGVyID0gb3JkO1xuICAgICAgICAgIHRhcmdldEJlYWtlciA9IGI7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRhcmdldE9yZGVyIHx8ICF0YXJnZXRCZWFrZXIpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHJlY2lwZSA9IGdldFJlY2lwZUJ5SWQodGFyZ2V0T3JkZXIucmVjaXBlSWQpO1xuICAgIGlmICghcmVjaXBlKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBpbmZ1c2VyTXVsdCA9IDEgKyB0aGlzLnVwZ3JhZGVzLmluZnVzZXJMZXZlbCAqIDAuMjU7XG4gICAgY29uc3QgZXN0ZXJCb251c0NvaW5zID0gdGFyZ2V0QmVha2VyLmVzdGVyQm9udXMgPyAxMiA6IDA7XG4gICAgY29uc3QgZWFybmVkQ29pbnMgPSBNYXRoLnJvdW5kKChyZWNpcGUucmV3YXJkQ29pbnMgKyB0YXJnZXRPcmRlci5ib251c0NvaW5zICsgZXN0ZXJCb251c0NvaW5zKSAqIGluZnVzZXJNdWx0KTtcbiAgICBjb25zdCBlYXJuZWRSZXAgPSByZWNpcGUucmV3YXJkUmVwICsgKHRhcmdldE9yZGVyLmlzUnVzaE9yZGVyID8gOCA6IDApO1xuXG4gICAgdGhpcy5jb2lucyArPSBlYXJuZWRDb2lucztcbiAgICB0aGlzLnJlcHV0YXRpb24gKz0gZWFybmVkUmVwO1xuICAgIHRoaXMub3JkZXJzQ29tcGxldGVkICs9IDE7XG5cbiAgICAvLyBDZWxlYnJhdGlvbiBWRlggKyBHb2xkZW4gZ2xvdyArIEJlbGwgY2hpbWUhXG4gICAgdGhpcy5hdWRpbz8ucGxheSgnYmVsbF9jaGltZScsIDAuNzgpO1xuICAgIGNvbnN0IGJ2ID0gdGhpcy5iZWFrZXJWaXN1YWxzW3RhcmdldEJlYWtlci5pZF07XG4gICAgaWYgKGJ2KSB7XG4gICAgICB0aGlzLnNwYXduU2NlbnRCdXJzdChidi53b3JsZFgsIGJ2LndvcmxkWSwgcmVjaXBlLnJpYmJvbkNvbG9ycywgOCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdOb3RlKFxuICAgICAgICBidi53b3JsZFgsXG4gICAgICAgIGJ2LndvcmxkWSAtIGJ2LnJhZGl1cyAqIDAuOSxcbiAgICAgICAgYCske2Vhcm5lZENvaW5zfSBDb2lucyFgLFxuICAgICAgICAnIzljNjUwOCdcbiAgICAgICk7XG4gICAgICAvLyBBbmltYXRlIG9ybmF0ZSBwZXJmdW1lIGZsYWNvbiByaXNpbmcgb3V0IG9mIHRoZSBiZWFrZXJcbiAgICAgIGNvbnN0IGZsYWNvbiA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShidi53b3JsZFgsIGJ2LndvcmxkWSwgJ3BlcmZ1bWVfYm90dGxlJylcbiAgICAgICAgLnNldFNjYWxlKDAuMTgpXG4gICAgICAgIC5zZXREZXB0aCgyOCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBmbGFjb24sXG4gICAgICAgIHk6IGJ2LndvcmxkWSAtIDk1LFxuICAgICAgICBzY2FsZTogMC4zNCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA5MDAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZmxhY29uLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFJlc2V0IGJlYWtlciBjbGVhbmx5IGZvciBuZXh0IGNyYWZ0XG4gICAgdGFyZ2V0QmVha2VyLmF0dGFjaGVkR3JvdXBzID0gW251bGwsIG51bGxdO1xuICAgIHRhcmdldEJlYWtlci5lc3RlcmlmaWVkID0gZmFsc2U7XG4gICAgdGFyZ2V0QmVha2VyLmVzdGVyQm9udXMgPSBmYWxzZTtcbiAgICB0YXJnZXRCZWFrZXIuc3RhYmlsaXR5ID0gMTAwO1xuICAgIHRhcmdldEJlYWtlci5zZXBhcmF0aW5nID0gZmFsc2U7XG4gICAgZXZhbHVhdGVCZWFrZXIodGFyZ2V0QmVha2VyKTtcblxuICAgIC8vIFJlbW92ZSBmdWxmaWxsZWQgb3JkZXIgYW5kIHJlcGxhY2VcbiAgICB0aGlzLm9yZGVycyA9IHRoaXMub3JkZXJzLmZpbHRlcigobykgPT4gby51aWQgIT09IHRhcmdldE9yZGVyIS51aWQpO1xuICAgIHRoaXMuc3Bhd25PcmRlcih0aGlzLmZhaXJBY3RpdmUpO1xuXG4gICAgLy8gRXZlcnkgNCBjb21wbGV0ZWQgb3JkZXJzIGF1dG9tYXRpY2FsbHkgaW52aXRlIGFuIEF1dHVtbiBIYXJ2ZXN0IEZhaXIhXG4gICAgaWYgKCF0aGlzLmZhaXJBY3RpdmUgJiYgdGhpcy5vcmRlcnNDb21wbGV0ZWQgPiAwICYmIHRoaXMub3JkZXJzQ29tcGxldGVkICUgNCA9PT0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyQXV0dW1uRmFpcigpO1xuICAgIH1cblxuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLmdldFNhdmVTbmFwc2hvdCgpKTtcbiAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25Ub2FzdChcbiAgICAgIGBEZWxpdmVyZWQgJHtyZWNpcGUuc2NlbnROYW1lfSB0byAke3RhcmdldE9yZGVyLmN1c3RvbWVyTmFtZX0hICgrJHtlYXJuZWRDb2luc30gY29pbnMpYFxuICAgICk7XG4gICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckF1dHVtbkZhaXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmFpckFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuZmFpckFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5mYWlyVGltZVJlbWFpbmluZyA9IDQ4O1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2ZhaXJfaG9ybicsIDAuNyk7XG5cbiAgICAvLyBBZGQgYSB0aW1lZCBydXNoIG9yZGVyIGlmIGZld2VyIHRoYW4gNCBvcmRlcnNcbiAgICBpZiAodGhpcy5vcmRlcnMubGVuZ3RoIDwgNCkge1xuICAgICAgdGhpcy5zcGF3bk9yZGVyKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBVcGdyYWRlIGFuIGV4aXN0aW5nIG9yZGVyIHRvIGEgcnVzaCBvcmRlclxuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5vcmRlcnNbdGhpcy5vcmRlcnMubGVuZ3RoIC0gMV07XG4gICAgICB0YXJnZXQuaXNSdXNoT3JkZXIgPSB0cnVlO1xuICAgICAgdGFyZ2V0Lm1heFRpbWUgPSA0MjtcbiAgICAgIHRhcmdldC50aW1lUmVtYWluaW5nID0gNDI7XG4gICAgICB0YXJnZXQuYm9udXNDb2lucyA9IDI0O1xuICAgIH1cblxuICAgIC8vIEJ1cnN0IG9mIGF1dHVtbiBzY2VudCByaWJib25zIGNhcnJpZWQgYnkgdGhlIGZhaXIgZHJhZnQhXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwO1xuICAgIHRoaXMuc3Bhd25TY2VudEJ1cnN0KHcgKiAwLjI1LCBoICogMC40MiwgWzB4ZTg5OTY4LCAweGY0YzQ3YSwgMHhkOTZiNTIsIDB4ZjViMGM0XSwgNik7XG5cbiAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25Ub2FzdChcbiAgICAgICdBdXR1bW4gSGFydmVzdCBGYWlyIGhhcyBiZWd1biEgUnVzaCBvcmRlcnMgcGF5IGJvbnVzIGNvaW5zIHdoaWxlIHdhcm0gYnJlZXplcyBjYXJyeSBhcm9tYXMgYWNyb3NzIHRoZSBsYWIhJ1xuICAgICk7XG4gICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwdWJsaWMgYnV5VXBncmFkZShrZXk6ICdiZWFrZXInIHwgJ3N0aXJyZXInIHwgJ2luZnVzZXInKTogYm9vbGVhbiB7XG4gICAgaWYgKGtleSA9PT0gJ2JlYWtlcicpIHtcbiAgICAgIGlmICh0aGlzLnVwZ3JhZGVzLmJlYWtlckNvdW50ID49IDMpIHJldHVybiBmYWxzZTtcbiAgICAgIGNvbnN0IGNvc3QgPSB0aGlzLnVwZ3JhZGVzLmJlYWtlckNvdW50ID09PSAxID8gNjAgOiAxNDA7XG4gICAgICBpZiAodGhpcy5jb2lucyA8IGNvc3QpIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuY29pbnMgLT0gY29zdDtcbiAgICAgIHRoaXMudXBncmFkZXMuYmVha2VyQ291bnQgKz0gMTtcbiAgICAgIHRoaXMuYmVha2Vyc1t0aGlzLnVwZ3JhZGVzLmJlYWtlckNvdW50IC0gMV0udW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5sYXlvdXRBbGwoKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VwZ3JhZGUnLCAwLjc1KTtcbiAgICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblRvYXN0KGBVbmxvY2tlZCBCZWFrZXIgIyR7dGhpcy51cGdyYWRlcy5iZWFrZXJDb3VudH0hIEJyZXcgbXVsdGlwbGUgc2NlbnRzIGF0IG9uY2UhYCk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdzdGlycmVyJykge1xuICAgICAgaWYgKHRoaXMudXBncmFkZXMuc3RpcnJlckxldmVsID49IDIpIHJldHVybiBmYWxzZTtcbiAgICAgIGNvbnN0IGNvc3QgPSB0aGlzLnVwZ3JhZGVzLnN0aXJyZXJMZXZlbCA9PT0gMCA/IDUwIDogMTEwO1xuICAgICAgaWYgKHRoaXMuY29pbnMgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLmNvaW5zIC09IGNvc3Q7XG4gICAgICB0aGlzLnVwZ3JhZGVzLnN0aXJyZXJMZXZlbCArPSAxO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgndXBncmFkZScsIDAuNzUpO1xuICAgICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uVG9hc3QoYEJyYXNzIFN0aXJyZXIgdXBncmFkZWQgdG8gVGllciAke3RoaXMudXBncmFkZXMuc3RpcnJlckxldmVsICsgMX0hYCk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdpbmZ1c2VyJykge1xuICAgICAgaWYgKHRoaXMudXBncmFkZXMuaW5mdXNlckxldmVsID49IDIpIHJldHVybiBmYWxzZTtcbiAgICAgIGNvbnN0IGNvc3QgPSB0aGlzLnVwZ3JhZGVzLmluZnVzZXJMZXZlbCA9PT0gMCA/IDc1IDogMTUwO1xuICAgICAgaWYgKHRoaXMuY29pbnMgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLmNvaW5zIC09IGNvc3Q7XG4gICAgICB0aGlzLnVwZ3JhZGVzLmluZnVzZXJMZXZlbCArPSAxO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgndXBncmFkZScsIDAuNzUpO1xuICAgICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uVG9hc3QoYEFyb21hdGljIEluZnVzZXIgVGllciAke3RoaXMudXBncmFkZXMuaW5mdXNlckxldmVsICsgMX0hIEhpZ2hlciBwYXlvdXRzICYgY2FsbWVyIGJyZXdzIWApO1xuICAgIH1cblxuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLmdldFNhdmVTbmFwc2hvdCgpKTtcbiAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25PcmRlcihpc1J1c2g6IGJvb2xlYW4sIGZvcmNlZFJlY2lwZUlkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldCh0aGlzLm9yZGVycy5tYXAoKG8pID0+IG8ucmVjaXBlSWQpKTtcbiAgICBsZXQgcG9vbCA9IFJFQ0lQRVMuZmlsdGVyKChyKSA9PiAhYWN0aXZlSWRzLmhhcyhyLmlkKSk7XG4gICAgaWYgKGlzUnVzaCkge1xuICAgICAgY29uc3QgYXV0dW1uUG9vbCA9IHBvb2wuZmlsdGVyKChyKSA9PiByLmlzQXV0dW1uU3BlY2lhbCB8fCByLmVzdGVyaWZpY2F0aW9uUGF0aCk7XG4gICAgICBpZiAoYXV0dW1uUG9vbC5sZW5ndGggPiAwKSBwb29sID0gYXV0dW1uUG9vbDtcbiAgICB9XG4gICAgaWYgKHBvb2wubGVuZ3RoID09PSAwKSBwb29sID0gUkVDSVBFUztcblxuICAgIGNvbnN0IGNob3NlbiA9IGZvcmNlZFJlY2lwZUlkXG4gICAgICA/IGdldFJlY2lwZUJ5SWQoZm9yY2VkUmVjaXBlSWQpID8/IHBvb2xbMF1cbiAgICAgIDogcG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCldO1xuXG4gICAgY29uc3QgY3VzdG9tZXIgPSBDVVNUT01FUl9OQU1FU1sodGhpcy5vcmRlclNlcSArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDMpKSAlIENVU1RPTUVSX05BTUVTLmxlbmd0aF07XG4gICAgdGhpcy5vcmRlcnMucHVzaCh7XG4gICAgICB1aWQ6IGBvcmRfJHt0aGlzLm9yZGVyU2VxKyt9YCxcbiAgICAgIHJlY2lwZUlkOiBjaG9zZW4uaWQsXG4gICAgICBjdXN0b21lck5hbWU6IGN1c3RvbWVyLFxuICAgICAgaXNSdXNoT3JkZXI6IGlzUnVzaCxcbiAgICAgIG1heFRpbWU6IGlzUnVzaCA/IDQ0IDogMCxcbiAgICAgIHRpbWVSZW1haW5pbmc6IGlzUnVzaCA/IDQ0IDogMCxcbiAgICAgIGJvbnVzQ29pbnM6IGlzUnVzaCA/IDIyIDogMCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TY2VudFJpYmJvbih4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgZmFzdCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnJpYmJvbnMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiBmYXN0ID8gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDI2LCA2OCkgOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMTQsIDMwKSxcbiAgICAgIHZ5OiBmYXN0ID8gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yOCwgLTgpIDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMCwgNiksXG4gICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgZnJlcTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMDMsIDAuMDU1KSxcbiAgICAgIGFtcDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEyLCAyNiksXG4gICAgICBsZW5ndGg6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig4NSwgMTY1KSxcbiAgICAgIGNvbG9yLFxuICAgICAgYWxwaGE6IDAuNzgsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogZmFzdCA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLjIsIDUuMCkgOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNS41LCA4LjApLFxuICAgICAgd2lkdGg6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig1LCAxMCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU2NlbnRCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3JzOiBudW1iZXJbXSwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blNjZW50UmliYm9uKFxuICAgICAgICB4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjgsIDI4KSxcbiAgICAgICAgeSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTI0LCAyNCksXG4gICAgICAgIGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIHRydWVcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1YmJsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgbGFyZ2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYnViYmxlcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbihsYXJnZSA/IC00NSA6IC0xOCwgbGFyZ2UgPyA0NSA6IDE4KSxcbiAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4obGFyZ2UgPyAtOTUgOiAtNDIsIGxhcmdlID8gLTM4IDogLTE2KSxcbiAgICAgIHI6IGxhcmdlID8gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDcsIDE2KSA6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA3KSxcbiAgICAgIGNvbG9yLFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiBsYXJnZSA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjY1LCAxLjE1KSA6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjQsIDAuOCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdOb3RlKHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZmFmMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyOSk7XG4gICAgdGhpcy5mbG9hdGluZ05vdGVzLnB1c2goeyB4LCB5LCB0ZXh0OiB0eHQsIGxpZmU6IDAsIG1heExpZmU6IDEuMzUgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2ltUGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW1QYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIGhlcmIgc3dheVxuICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMS40KSAqIDMuNTtcbiAgICB0aGlzLmhlcmJMZWZ0Py5zZXRBbmdsZShzd2F5KTtcbiAgICB0aGlzLmhlcmJSaWdodD8uc2V0QW5nbGUoLXN3YXkgKiAwLjkpO1xuXG4gICAgLy8gQW1iaWVudCBwYXN0ZWwgc2NlbnQgd2lzcHNcbiAgICB0aGlzLmFtYmllbnRSaWJib25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5hbWJpZW50UmliYm9uVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5hbWJpZW50UmliYm9uVGltZXIgPSB0aGlzLmZhaXJBY3RpdmUgPyAwLjY1IDogMi4xO1xuICAgICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjA7XG4gICAgICBjb25zdCBwYWxldHRlID0gdGhpcy5mYWlyQWN0aXZlXG4gICAgICAgID8gWzB4ZTg5OTY4LCAweGY0YzQ3YSwgMHhkOTZiNTIsIDB4ZjVkNmE3XVxuICAgICAgICA6IFsweGI4ZjBlNCwgMHhmN2RkYjIsIDB4ZDViM2YyLCAweGY1YjBjNF07XG4gICAgICB0aGlzLnNwYXduU2NlbnRSaWJib24oXG4gICAgICAgIHRoaXMuZmFpckFjdGl2ZSA/IHcgKiAwLjEyIDogdyAqIDAuMjggKyBNYXRoLnJhbmRvbSgpICogdyAqIDAuNDQsXG4gICAgICAgIGggKiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIGggKiAwLjQsXG4gICAgICAgIHBhbGV0dGVbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcGFsZXR0ZS5sZW5ndGgpXSxcbiAgICAgICAgZmFsc2VcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gR2FtZXBsYXkgdGltZXJzIG9ubHkgYWR2YW5jZSB3aGlsZSBwbGF5aW5nXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIC8vIEF1dHVtbiBIYXJ2ZXN0IEZhaXIgdGltZXJcbiAgICAgIGlmICh0aGlzLmZhaXJBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5mYWlyVGltZVJlbWFpbmluZyAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuZmFpclRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZmFpckFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZmFpclRpbWVSZW1haW5pbmcgPSAwO1xuICAgICAgICAgIHRoaXMuZmFpckNvb2xkb3duID0gMzY7XG4gICAgICAgICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uVG9hc3QoJ1RoZSBBdXR1bW4gSGFydmVzdCBGYWlyIHdpbmRzIHNldHRsZSBkb3duLiBHcmVhdCBjcmFmdGluZyEnKTtcbiAgICAgICAgICB0aGlzLmh1ZENhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5mYWlyQ29vbGRvd24gLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmZhaXJDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQXV0dW1uRmFpcigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJ1c2ggb3JkZXIgY291bnRkb3duc1xuICAgICAgbGV0IG9yZGVyc0RpcnR5ID0gZmFsc2U7XG4gICAgICBmb3IgKGxldCBpID0gdGhpcy5vcmRlcnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgbyA9IHRoaXMub3JkZXJzW2ldO1xuICAgICAgICBpZiAoby5pc1J1c2hPcmRlcikge1xuICAgICAgICAgIG8udGltZVJlbWFpbmluZyAtPSBkdDtcbiAgICAgICAgICBvcmRlcnNEaXJ0eSA9IHRydWU7XG4gICAgICAgICAgaWYgKG8udGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLm9yZGVycy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduT3JkZXIodGhpcy5mYWlyQWN0aXZlKTtcbiAgICAgICAgICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblRvYXN0KGAke28uY3VzdG9tZXJOYW1lfSdzIHJ1c2ggb3JkZXIgZHJpZnRlZCBhd2F5IFx1MjAxNCBhIG5ldyBndWVzdCBhcnJpdmVkIWApO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDb21wb3VuZCBzZXBhcmF0aW9uIG1lY2hhbmljIChyZXNjdWVkIGJ5IEVtZXJnZW5jeSBTdGlycmVyISlcbiAgICAgIHRoaXMuc2VwYXJhdGlvbkNoZWNrVGltZXIgLT0gZHQ7XG4gICAgICBjb25zdCBzZXBJbnRlcnZhbCA9IDkuNSArIHRoaXMudXBncmFkZXMuaW5mdXNlckxldmVsICogMy41O1xuICAgICAgaWYgKHRoaXMuc2VwYXJhdGlvbkNoZWNrVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnNlcGFyYXRpb25DaGVja1RpbWVyID0gdGhpcy5mYWlyQWN0aXZlID8gc2VwSW50ZXJ2YWwgKiAwLjcyIDogc2VwSW50ZXJ2YWw7XG4gICAgICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLmJlYWtlcnMuZmlsdGVyKFxuICAgICAgICAgIChiKSA9PlxuICAgICAgICAgICAgYi51bmxvY2tlZCAmJlxuICAgICAgICAgICAgIWIuc2VwYXJhdGluZyAmJlxuICAgICAgICAgICAgYi5hdHRhY2hlZEdyb3Vwcy5zb21lKChnKSA9PiBnICE9PSBudWxsKVxuICAgICAgICApO1xuICAgICAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgcGljayA9IGNhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2FuZGlkYXRlcy5sZW5ndGgpXTtcbiAgICAgICAgICBwaWNrLnNlcGFyYXRpbmcgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuaHVkQ2FsbGJhY2tzPy5vblRvYXN0KFxuICAgICAgICAgICAgYEJlYWtlciAjJHtwaWNrLmlkICsgMX0gaXMgc2VwYXJhdGluZyEgU3RpciBpdCAoU3BhY2UpIGJlZm9yZSBpdCBmaXp6ZXMgb3V0IWBcbiAgICAgICAgICApO1xuICAgICAgICAgIG9yZGVyc0RpcnR5ID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iZWFrZXJzKSB7XG4gICAgICAgIGlmICghYi51bmxvY2tlZCkgY29udGludWU7XG4gICAgICAgIGlmIChiLmZpenppbmcpIHtcbiAgICAgICAgICBiLmZpenpUaW1lciAtPSBkdDtcbiAgICAgICAgICBpZiAoYi5maXp6VGltZXIgPD0gMCkgYi5maXp6aW5nID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGIuc2VwYXJhdGluZykge1xuICAgICAgICAgIGNvbnN0IGRyYWluUmF0ZSA9IE1hdGgubWF4KDQuNSwgOS41IC0gdGhpcy51cGdyYWRlcy5pbmZ1c2VyTGV2ZWwgKiAxLjgpO1xuICAgICAgICAgIGIuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgYi5zdGFiaWxpdHkgLSBkcmFpblJhdGUgKiBkdCk7XG4gICAgICAgICAgb3JkZXJzRGlydHkgPSB0cnVlO1xuICAgICAgICAgIGlmIChiLnN0YWJpbGl0eSA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJGaXp6Q2xvdWQoXG4gICAgICAgICAgICAgIGIuaWQsXG4gICAgICAgICAgICAgIGBCZWFrZXIgIyR7Yi5pZCArIDF9IHNlcGFyYXRlZCBhbmQgZml6emVkIG92ZXIhIFVzZSB0aGUgU3RpcnJlciBuZXh0IHRpbWUuYFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKG9yZGVyc0RpcnR5ICYmIE1hdGguZmxvb3IodGhpcy5lbGFwc2VkVGltZSAqIDQpICE9PSBNYXRoLmZsb29yKCh0aGlzLmVsYXBzZWRUaW1lIC0gZHQpICogNCkpIHtcbiAgICAgICAgdGhpcy5odWRDYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RpcnJlciBzd2lybCBhbmltYXRpb25cbiAgICBpZiAodGhpcy5zdGlycmVyQW5pbVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdGlycmVyQW5pbVRpbWVyIC09IGR0O1xuICAgICAgY29uc3QgYnYgPSB0aGlzLmJlYWtlclZpc3VhbHNbdGhpcy5zdGlycmVyVGFyZ2V0QmVha2VySWRdO1xuICAgICAgaWYgKGJ2ICYmIHRoaXMuc3RpcnJlckFuaW1UaW1lciA+IDApIHtcbiAgICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLmVsYXBzZWRUaW1lICogMTY7XG4gICAgICAgIHRoaXMuc3RpcnJlckNvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgICAgICBidi53b3JsZFggKyBNYXRoLmNvcyhhbmdsZSkgKiAyNixcbiAgICAgICAgICBidi53b3JsZFkgKyBNYXRoLnNpbihhbmdsZSkgKiAyMCAtIDEyXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuc3RpcnJlclNwcml0ZS5zZXRBbmdsZShNYXRoLnNpbihhbmdsZSkgKiAxOCk7XG4gICAgICAgIHRoaXMuc3RpcnJlckxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGlycmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuc3RpcnJlckhvbWVYLCB0aGlzLnN0aXJyZXJIb21lWSk7XG4gICAgICAgIHRoaXMuc3RpcnJlclNwcml0ZS5zZXRBbmdsZSgwKTtcbiAgICAgICAgdGhpcy5zdGlycmVyTGFiZWwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcmliYm9ucyAod2l0aCBBdXR1bW4gSGFydmVzdCBGYWlyIGRyYWZ0IHdpbmQhKVxuICAgIGNvbnN0IHdpbmRCb29zdCA9IHRoaXMuZmFpckFjdGl2ZSA/IDExNSA6IDA7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmliYm9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmliYm9uc1tpXTtcbiAgICAgIHIubGlmZSArPSBkdDtcbiAgICAgIGlmIChyLmxpZmUgPj0gci5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucmliYm9ucy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgci54ICs9IChyLnZ4ICsgd2luZEJvb3N0KSAqIGR0O1xuICAgICAgci55ICs9IHIudnkgKiBkdCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAyLjUgKyByLnBoYXNlKSAqIDEyICogZHQ7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJ1YmJsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5idWJibGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5idWJibGVzW2ldO1xuICAgICAgYi5saWZlICs9IGR0O1xuICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5idWJibGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBiLnggKz0gKGIudnggKyAodGhpcy5mYWlyQWN0aXZlID8gMjggOiAwKSkgKiBkdDtcbiAgICAgIGIueSArPSBiLnZ5ICogZHQ7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGRyYWZ0IHN0cmVha3NcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aCB8fCAxMjgwO1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyYWZ0U3RyZWFrcykge1xuICAgICAgZC54ICs9ICh0aGlzLmZhaXJBY3RpdmUgPyBkLnNwZWVkICogMi4xIDogZC5zcGVlZCAqIDAuMzUpICogZHQ7XG4gICAgICBpZiAoZC54IC0gZC5sZW4gPiB3ICsgNDApIHtcbiAgICAgICAgZC54ID0gLWQubGVuO1xuICAgICAgICBkLnkgPSA4MCArIE1hdGgucmFuZG9tKCkgKiBNYXRoLm1heCgyMDAsICh0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjApIC0gMjIwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgbm90ZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ05vdGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBuID0gdGhpcy5mbG9hdGluZ05vdGVzW2ldO1xuICAgICAgbi5saWZlICs9IGR0O1xuICAgICAgaWYgKG4ubGlmZSA+PSBuLm1heExpZmUpIHtcbiAgICAgICAgbi50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ05vdGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBuLnRleHQueSAtPSAyOCAqIGR0O1xuICAgICAgbi50ZXh0LnNldEFscGhhKDEgLSBuLmxpZmUgLyBuLm1heExpZmUpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyRHluYW1pY1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgLy8gMS4gRHJhZnQgY3VycmVudHMgZHVyaW5nIEF1dHVtbiBIYXJ2ZXN0IEZhaXJcbiAgICB0aGlzLmRyYWZ0R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuZmFpckFjdGl2ZSkge1xuICAgICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHJhZnRTdHJlYWtzKSB7XG4gICAgICAgIHRoaXMuZHJhZnRHZngubGluZVN0eWxlKDIuNSwgMHhmZmU0YTgsIGQuYWxwaGEgKiAxLjQpO1xuICAgICAgICB0aGlzLmRyYWZ0R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmRyYWZ0R2Z4Lm1vdmVUbyhkLngsIGQueSk7XG4gICAgICAgIHRoaXMuZHJhZnRHZngubGluZVRvKGQueCArIGQubGVuLCBkLnkgLSAxNCk7XG4gICAgICAgIHRoaXMuZHJhZnRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIEJlYWtlcnMgKGxpcXVpZCwgaGFsbywgc2tlbGV0YWwgY2hlbWlzdHJ5IGRpYWdyYW0sIGF0dGFjaG1lbnQgc29ja2V0cywgY29udGV4dHVhbCBhY3Rpb24gYnV0dG9uKVxuICAgIGZvciAoY29uc3QgYnYgb2YgdGhpcy5iZWFrZXJWaXN1YWxzKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5iZWFrZXJzW2J2LmlkXTtcbiAgICAgIGlmICghYi51bmxvY2tlZCkgY29udGludWU7XG4gICAgICBjb25zdCByID0gYnYucmFkaXVzO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGJ2LmlkID09PSB0aGlzLmFjdGl2ZUJlYWtlcklkO1xuICAgICAgY29uc3QgbWF0Y2hpbmdPcmRlciA9IHRoaXMuZmluZE1hdGNoaW5nT3JkZXJGb3JCZWFrZXIoYnYuaWQpO1xuXG4gICAgICAvLyBIYWxvICYgc3RhYmlsaXR5IGFyY1xuICAgICAgYnYuaGFsb0dmeC5jbGVhcigpO1xuICAgICAgaWYgKG1hdGNoaW5nT3JkZXIpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjQ1ICsgMC4zICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDUpO1xuICAgICAgICBidi5oYWxvR2Z4LmxpbmVTdHlsZSg2LCAweGY1Y2I1YywgcHVsc2UpO1xuICAgICAgICBidi5oYWxvR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCByICsgMTApO1xuICAgICAgfSBlbHNlIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGJ2LmhhbG9HZngubGluZVN0eWxlKDMuNSwgMHhmMmQxNzksIDAuODUpO1xuICAgICAgICBidi5oYWxvR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCByICsgOCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChiLnNlcGFyYXRpbmcpIHtcbiAgICAgICAgY29uc3Qgd2FyblB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMTEpO1xuICAgICAgICBidi5oYWxvR2Z4LmxpbmVTdHlsZSg2LCAweGU4NmYyYywgd2FyblB1bHNlKTtcbiAgICAgICAgY29uc3Qgc3RhcnRBbmcgPSAtTWF0aC5QSSAvIDI7XG4gICAgICAgIGNvbnN0IGVuZEFuZyA9IHN0YXJ0QW5nICsgKE1hdGguUEkgKiAyICogYi5zdGFiaWxpdHkpIC8gMTAwO1xuICAgICAgICBidi5oYWxvR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICBidi5oYWxvR2Z4LmFyYygwLCAwLCByICsgMTMsIHN0YXJ0QW5nLCBlbmRBbmcsIGZhbHNlKTtcbiAgICAgICAgYnYuaGFsb0dmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIExpcXVpZCBpbnRlcmlvclxuICAgICAgYnYubGlxdWlkR2Z4LmNsZWFyKCk7XG4gICAgICBidi5saXF1aWRHZnguZmlsbFN0eWxlKGIubGlxdWlkQ29sb3IsIGIuYXR0YWNoZWRHcm91cHMuc29tZSgoZykgPT4gZyAhPT0gbnVsbCkgPyAwLjYyIDogMC4zMik7XG4gICAgICBidi5saXF1aWRHZnguZmlsbENpcmNsZSgwLCAwLCByICogMC43OCk7XG4gICAgICAvLyBHZW50bGUgc3dpcmxpbmcgaGlnaGxpZ2h0XG4gICAgICBjb25zdCBzd2lybEFuZ2xlID0gdGhpcy5lbGFwc2VkVGltZSAqIChiLnNlcGFyYXRpbmcgPyAzLjUgOiAxLjIpICsgYnYuaWQ7XG4gICAgICBidi5saXF1aWRHZngubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuMzIpO1xuICAgICAgYnYubGlxdWlkR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgYnYubGlxdWlkR2Z4LmFyYygwLCAwLCByICogMC41OCwgc3dpcmxBbmdsZSwgc3dpcmxBbmdsZSArIDEuNCwgZmFsc2UpO1xuICAgICAgYnYubGlxdWlkR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gT3JnYW5pYyBDYXJib24gU2tlbGV0b24gRGlhZ3JhbVxuICAgICAgY29uc3Qgc2tlbCA9IFNLRUxFVE9OU1tiLnNrZWxldG9uSWRdO1xuICAgICAgY29uc3QgbW9sU2NhbGUgPSByICogMC43MjtcbiAgICAgIGJ2Lm1vbEdmeC5jbGVhcigpO1xuXG4gICAgICAvLyBEcmF3IGJvbmRzXG4gICAgICBmb3IgKGNvbnN0IGJvbmQgb2Ygc2tlbC5ib25kcykge1xuICAgICAgICBjb25zdCBuMSA9IHNrZWwubm9kZXNbYm9uZC5mcm9tXTtcbiAgICAgICAgY29uc3QgbjIgPSBza2VsLm5vZGVzW2JvbmQudG9dO1xuICAgICAgICBjb25zdCB4MSA9IG4xLnggKiBtb2xTY2FsZTtcbiAgICAgICAgY29uc3QgeTEgPSBuMS55ICogbW9sU2NhbGU7XG4gICAgICAgIGNvbnN0IHgyID0gbjIueCAqIG1vbFNjYWxlO1xuICAgICAgICBjb25zdCB5MiA9IG4yLnkgKiBtb2xTY2FsZTtcblxuICAgICAgICBidi5tb2xHZngubGluZVN0eWxlKDMsIDB4M2IyYTE5LCAwLjkpO1xuICAgICAgICBidi5tb2xHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGJ2Lm1vbEdmeC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgICAgYnYubW9sR2Z4LmxpbmVUbyh4MiwgeTIpO1xuICAgICAgICBidi5tb2xHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIGlmIChib25kLmRvdWJsZSkge1xuICAgICAgICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICAgICAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgICAgICAgY29uc3QgbnggPSAoLWR5IC8gbGVuKSAqIDQuNTtcbiAgICAgICAgICBjb25zdCBueSA9IChkeCAvIGxlbikgKiA0LjU7XG4gICAgICAgICAgYnYubW9sR2Z4LmxpbmVTdHlsZSgxLjgsIDB4N2E1NjI4LCAwLjg1KTtcbiAgICAgICAgICBidi5tb2xHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgYnYubW9sR2Z4Lm1vdmVUbyh4MSArIG54LCB5MSArIG55KTtcbiAgICAgICAgICBidi5tb2xHZngubGluZVRvKHgyICsgbngsIHkyICsgbnkpO1xuICAgICAgICAgIGJ2Lm1vbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBjYXJib24gbm9kZXNcbiAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiBza2VsLm5vZGVzKSB7XG4gICAgICAgIGNvbnN0IG54ID0gbm9kZS54ICogbW9sU2NhbGU7XG4gICAgICAgIGNvbnN0IG55ID0gbm9kZS55ICogbW9sU2NhbGU7XG4gICAgICAgIGJ2Lm1vbEdmeC5maWxsU3R5bGUoMHg0YjM1MjAsIDAuOTIpO1xuICAgICAgICBidi5tb2xHZnguZmlsbENpcmNsZShueCwgbnksIDMuOCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgYm9uZCBjb25uZWN0b3JzICYgaW50ZXJhY3RpdmUgQXR0YWNobWVudCBTaXRlc1xuICAgICAgY29uc3QgYW5jaG9yTm9kZSA9IHNrZWwubm9kZXNbTWF0aC5taW4oc2tlbC5ub2Rlcy5sZW5ndGggLSAxLCAyKV07XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IHNrZWwuc2l0ZXMubGVuZ3RoOyBzKyspIHtcbiAgICAgICAgY29uc3Qgc2l0ZSA9IHNrZWwuc2l0ZXNbc107XG4gICAgICAgIGNvbnN0IHN4ID0gc2l0ZS54ICogbW9sU2NhbGU7XG4gICAgICAgIGNvbnN0IHN5ID0gc2l0ZS55ICogbW9sU2NhbGU7XG4gICAgICAgIGNvbnN0IGF0dGFjaGVkID0gYi5hdHRhY2hlZEdyb3Vwc1tzXTtcblxuICAgICAgICAvLyBEYXNoZWQvc29saWQgYm9uZCBjb25uZWN0b3IgZnJvbSBza2VsZXRvbiB0byBzaXRlXG4gICAgICAgIGJ2Lm1vbEdmeC5saW5lU3R5bGUoMi4yLCBhdHRhY2hlZCA/IDB4M2IyYTE5IDogMHg5OTc0M2EsIGF0dGFjaGVkID8gMC45IDogMC42NSk7XG4gICAgICAgIGJ2Lm1vbEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgYnYubW9sR2Z4Lm1vdmVUbyhhbmNob3JOb2RlLnggKiBtb2xTY2FsZSwgYW5jaG9yTm9kZS55ICogbW9sU2NhbGUpO1xuICAgICAgICBidi5tb2xHZngubGluZVRvKHN4LCBzeSk7XG4gICAgICAgIGJ2Lm1vbEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgY29uc3Qgc29ja1IgPSBNYXRoLm1heCgxNywgciAqIDAuMjIpO1xuICAgICAgICBpZiAoYXR0YWNoZWQpIHtcbiAgICAgICAgICBjb25zdCBnRGVmID0gRlVOQ1RJT05BTF9HUk9VUFNbYXR0YWNoZWRdO1xuICAgICAgICAgIGJ2Lm1vbEdmeC5maWxsU3R5bGUoZ0RlZi5jb2xvckhleCwgMC45NSk7XG4gICAgICAgICAgYnYubW9sR2Z4LmZpbGxDaXJjbGUoc3gsIHN5LCBzb2NrUik7XG4gICAgICAgICAgYnYubW9sR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmOGVhLCAwLjk1KTtcbiAgICAgICAgICBidi5tb2xHZnguc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgc29ja1IpO1xuICAgICAgICAgIGJ2LnNpdGVCYWRnZXNbc10uc2V0VGV4dChnRGVmLmZvcm11bGEpLnNldENvbG9yKCcjMjMxNjBhJykuc2V0Rm9udFNpemUociA8IDcyID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IHRoaXMuc2VsZWN0ZWRHcm91cElkID8gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNikgOiAwLjc7XG4gICAgICAgICAgYnYubW9sR2Z4LmZpbGxTdHlsZSgweGZmZjhlYSwgMC44NSk7XG4gICAgICAgICAgYnYubW9sR2Z4LmZpbGxDaXJjbGUoc3gsIHN5LCBzb2NrUik7XG4gICAgICAgICAgYnYubW9sR2Z4LmxpbmVTdHlsZSgyLjIsIHRoaXMuc2VsZWN0ZWRHcm91cElkID8gMHhkOTliMmUgOiAweDljNzYzYSwgcHVsc2UpO1xuICAgICAgICAgIGJ2Lm1vbEdmeC5zdHJva2VDaXJjbGUoc3gsIHN5LCBzb2NrUik7XG4gICAgICAgICAgYnYuc2l0ZUJhZGdlc1tzXS5zZXRUZXh0KCcrJykuc2V0Q29sb3IoJyM3ZDU5MjEnKS5zZXRGb250U2l6ZSgnMTZweCcpO1xuICAgICAgICB9XG5cbiAgICAgICAgYnYuc2l0ZVpvbmVzW3NdLnNldFBvc2l0aW9uKHN4LCBzeSk7XG4gICAgICAgIGJ2LnNpdGVCYWRnZXNbc10uc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICAgICAgY29uc3QgbGFiZWxPZmZzZXRZID0gcyA9PT0gMCA/IC0oc29ja1IgKyA5KSA6IHNvY2tSICsgOTtcbiAgICAgICAgYnYuc2l0ZUxhYmVsc1tzXVxuICAgICAgICAgIC5zZXRQb3NpdGlvbihzeCwgc3kgKyBsYWJlbE9mZnNldFkpXG4gICAgICAgICAgLnNldFRleHQoc2l0ZS5sYWJlbClcbiAgICAgICAgICAuc2V0VmlzaWJsZSghYXR0YWNoZWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb250ZXh0dWFsIEFjdGlvbiBQaWxsIHVuZGVybmVhdGggYmVha2VyXG4gICAgICBidi5hY3Rpb25CdG5CZy5jbGVhcigpO1xuICAgICAgaWYgKGIuc2VwYXJhdGluZykge1xuICAgICAgICBidi5hY3Rpb25Nb2RlID0gJ3N0aXInO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5maWxsU3R5bGUoMHhmMjlmNGIsIDAuOTYpO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5maWxsUm91bmRlZFJlY3QoLTc0LCByICsgOCwgMTQ4LCAzMCwgMTQpO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5saW5lU3R5bGUoMiwgMHg4YTNkMGEsIDEpO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtNzQsIHIgKyA4LCAxNDgsIDMwLCAxNCk7XG4gICAgICAgIGJ2LmFjdGlvbkJ0blRleHQuc2V0VGV4dCgnU2VwYXJhdGluZyEgU3RpciEnKS5zZXRDb2xvcignIzJiMTEwMicpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGIuY2FuRXN0ZXJpZnkpIHtcbiAgICAgICAgYnYuYWN0aW9uTW9kZSA9ICdlc3RlcmlmeSc7XG4gICAgICAgIGJ2LmFjdGlvbkJ0bkJnLmZpbGxTdHlsZSgweGY1Y2Y2YiwgMC45OCk7XG4gICAgICAgIGJ2LmFjdGlvbkJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtNzgsIHIgKyA4LCAxNTYsIDMwLCAxNCk7XG4gICAgICAgIGJ2LmFjdGlvbkJ0bkJnLmxpbmVTdHlsZSgyLCAweDdkNTUxNCwgMSk7XG4gICAgICAgIGJ2LmFjdGlvbkJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC03OCwgciArIDgsIDE1NiwgMzAsIDE0KTtcbiAgICAgICAgYnYuYWN0aW9uQnRuVGV4dC5zZXRUZXh0KCdDYXRhbHl6ZSBFc3RlciEgKEUpJykuc2V0Q29sb3IoJyMyYjE5MDUnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChtYXRjaGluZ09yZGVyKSB7XG4gICAgICAgIGJ2LmFjdGlvbk1vZGUgPSAnc2VydmUnO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5maWxsU3R5bGUoMHg0Yjg3NTksIDAuOTgpO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5maWxsUm91bmRlZFJlY3QoLTc2LCByICsgOCwgMTUyLCAzMCwgMTQpO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5saW5lU3R5bGUoMiwgMHhmMmQxNzksIDEpO1xuICAgICAgICBidi5hY3Rpb25CdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtNzYsIHIgKyA4LCAxNTIsIDMwLCAxNCk7XG4gICAgICAgIGJ2LmFjdGlvbkJ0blRleHQuc2V0VGV4dCgnQm90dGxlICYgU2VydmUhJykuc2V0Q29sb3IoJyNmZmZhZjAnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnYuYWN0aW9uTW9kZSA9ICdub25lJztcbiAgICAgICAgYnYuYWN0aW9uQnRuVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBSZWFnZW50IHZpYWwgc2VsZWN0aW9uIGhhbG9zXG4gICAgZm9yIChjb25zdCB2diBvZiB0aGlzLnZpYWxWaXN1YWxzKSB7XG4gICAgICB2di5yaW5nR2Z4LmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZEdyb3VwSWQgPT09IHZ2Lmdyb3VwSWQpIHtcbiAgICAgICAgdnYucmluZ0dmeC5maWxsU3R5bGUoMHhmNWQ0N2EsIDAuMzUpO1xuICAgICAgICB2di5yaW5nR2Z4LmZpbGxDaXJjbGUoMCwgLTYsIDM0KTtcbiAgICAgICAgdnYucmluZ0dmeC5saW5lU3R5bGUoMi41LCAweGZmZThhMywgMC45NSk7XG4gICAgICAgIHZ2LnJpbmdHZnguc3Ryb2tlQ2lyY2xlKDAsIC02LCAzNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gU3RpcnJlciB1cmdlbmN5IHB1bHNlXG4gICAgdGhpcy5zdGlycmVyUmluZy5jbGVhcigpO1xuICAgIGNvbnN0IGFueVNlcGFyYXRpbmcgPSB0aGlzLmJlYWtlcnMuc29tZSgoYikgPT4gYi51bmxvY2tlZCAmJiBiLnNlcGFyYXRpbmcpO1xuICAgIGlmIChhbnlTZXBhcmF0aW5nKSB7XG4gICAgICBjb25zdCBwID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDEwKTtcbiAgICAgIHRoaXMuc3RpcnJlclJpbmcuZmlsbFN0eWxlKDB4ZjI5ZjRiLCAwLjM4ICogcCk7XG4gICAgICB0aGlzLnN0aXJyZXJSaW5nLmZpbGxDaXJjbGUoMCwgLTYsIDM2KTtcbiAgICAgIHRoaXMuc3RpcnJlclJpbmcubGluZVN0eWxlKDMsIDB4ZmZkMjdkLCBwKTtcbiAgICAgIHRoaXMuc3RpcnJlclJpbmcuc3Ryb2tlQ2lyY2xlKDAsIC02LCAzNik7XG4gICAgfVxuXG4gICAgLy8gNS4gUGFzdGVsIFNjZW50IFJpYmJvbnNcbiAgICB0aGlzLnJpYmJvbkdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpYmJvbnMpIHtcbiAgICAgIGNvbnN0IHQgPSByLmxpZmUgLyByLm1heExpZmU7XG4gICAgICBjb25zdCBmYWRlID0gdCA8IDAuMTUgPyB0IC8gMC4xNSA6IHQgPiAwLjcyID8gKDEgLSB0KSAvIDAuMjggOiAxO1xuICAgICAgY29uc3QgYWxwaGEgPSByLmFscGhhICogTWF0aC5tYXgoMCwgZmFkZSk7XG5cbiAgICAgIC8vIFNvZnQgb3V0ZXIgZ2xvd1xuICAgICAgdGhpcy5yaWJib25HZngubGluZVN0eWxlKHIud2lkdGggKiAyLjEsIHIuY29sb3IsIGFscGhhICogMC4yNCk7XG4gICAgICB0aGlzLmRyYXdSaWJib25QYXRoKHIpO1xuXG4gICAgICAvLyBDcmlzcCBwYXN0ZWwgY29yZVxuICAgICAgdGhpcy5yaWJib25HZngubGluZVN0eWxlKHIud2lkdGgsIHIuY29sb3IsIGFscGhhICogMC43OCk7XG4gICAgICB0aGlzLmRyYXdSaWJib25QYXRoKHIpO1xuICAgIH1cblxuICAgIC8vIDYuIEVmZmVydmVzY2VudCBGaXp6ICYgU3BhcmtsZSBCdWJibGVzXG4gICAgdGhpcy5maXp6R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnViYmxlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBiLmFscGhhICogKDEgLSBiLmxpZmUgLyBiLm1heExpZmUpO1xuICAgICAgdGhpcy5maXp6R2Z4LmZpbGxTdHlsZShiLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmZpenpHZnguZmlsbENpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICAgIHRoaXMuZml6ekdmeC5saW5lU3R5bGUoMS41LCAweGZmZmZmZiwgYWxwaGEgKiAwLjgpO1xuICAgICAgdGhpcy5maXp6R2Z4LnN0cm9rZUNpcmNsZShiLngsIGIueSwgYi5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaWJib25QYXRoKHI6IFNjZW50UmliYm9uKTogdm9pZCB7XG4gICAgY29uc3Qgc2VncyA9IDEyO1xuICAgIHRoaXMucmliYm9uR2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ3M7IGkrKykge1xuICAgICAgY29uc3QgZiA9IGkgLyBzZWdzO1xuICAgICAgY29uc3QgcHggPSByLnggLSBmICogci5sZW5ndGg7XG4gICAgICBjb25zdCBweSA9IHIueSArIE1hdGguc2luKHIucGhhc2UgKyBmICogNi4yICsgdGhpcy5lbGFwc2VkVGltZSAqIDMuMikgKiByLmFtcCAqICgwLjQgKyAwLjYgKiBmKTtcbiAgICAgIGlmIChpID09PSAwKSB7XG4gICAgICAgIHRoaXMucmliYm9uR2Z4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yaWJib25HZngubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucmliYm9uR2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQdWJsaWNTdGF0ZSgpOiBHYW1lUHVibGljU3RhdGUge1xuICAgIGNvbnN0IGFjdGl2ZUJ2ID0gdGhpcy5iZWFrZXJWaXN1YWxzW3RoaXMuYWN0aXZlQmVha2VySWRdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuY29pbnMgKyB0aGlzLnJlcHV0YXRpb24gKiA1LFxuICAgICAgY29pbnM6IHRoaXMuY29pbnMsXG4gICAgICByZXB1dGF0aW9uOiB0aGlzLnJlcHV0YXRpb24sXG4gICAgICBvcmRlcnNDb21wbGV0ZWQ6IHRoaXMub3JkZXJzQ29tcGxldGVkLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBhY3RpdmVCZWFrZXJJZDogdGhpcy5hY3RpdmVCZWFrZXJJZCxcbiAgICAgIGZhaXJBY3RpdmU6IHRoaXMuZmFpckFjdGl2ZSxcbiAgICAgIGZhaXJUaW1lUmVtYWluaW5nOiBNYXRoLmNlaWwodGhpcy5mYWlyVGltZVJlbWFpbmluZyksXG4gICAgICBiZWFrZXJDb3VudDogdGhpcy51cGdyYWRlcy5iZWFrZXJDb3VudCxcbiAgICAgIG9yZGVyQ291bnQ6IHRoaXMub3JkZXJzLmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKGFjdGl2ZUJ2Py53b3JsZFggPz8gNjQwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZChhY3RpdmVCdj8ud29ybGRZID8/IDM2MCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBCZWFrZXJTdGF0ZSxcbiAgRnVuY3Rpb25hbEdyb3VwRGVmLFxuICBGdW5jdGlvbmFsR3JvdXBJZCxcbiAgUmVjaXBlRGVmLFxuICBTa2VsZXRvbkRlZixcbiAgU2tlbGV0b25JZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBGVU5DVElPTkFMX0dST1VQUzogUmVjb3JkPEZ1bmN0aW9uYWxHcm91cElkLCBGdW5jdGlvbmFsR3JvdXBEZWY+ID0ge1xuICBPSDoge1xuICAgIGlkOiAnT0gnLFxuICAgIGZvcm11bGE6ICctT0gnLFxuICAgIG5hbWU6ICdBbGNvaG9sIChIeWRyb3h5bCknLFxuICAgIHNob3J0TmFtZTogJ0FsY29ob2wnLFxuICAgIHNwcml0ZUtleTogJ3ZpYWxfb2gnLFxuICAgIGNvbG9ySGV4OiAweDZlYzNlOCxcbiAgICBjc3NDb2xvcjogJyM0ZmE4ZDEnLFxuICAgIHBvbGFyaXR5RGVsdGE6IDM0LFxuICAgIGFyb21hTm90ZTogJ0ZyZXNoICYgQm90YW5pY2FsJyxcbiAgICBzb2x1YmlsaXR5Tm90ZTogJ0gtYm9uZGluZywgd2F0ZXItc29sdWJsZScsXG4gIH0sXG4gIENPT0g6IHtcbiAgICBpZDogJ0NPT0gnLFxuICAgIGZvcm11bGE6ICctQ09PSCcsXG4gICAgbmFtZTogJ0NhcmJveHlsaWMgQWNpZCcsXG4gICAgc2hvcnROYW1lOiAnQWNpZCcsXG4gICAgc3ByaXRlS2V5OiAndmlhbF9jb29oJyxcbiAgICBjb2xvckhleDogMHhlODgzNWEsXG4gICAgY3NzQ29sb3I6ICcjZDk2YjQzJyxcbiAgICBwb2xhcml0eURlbHRhOiA0NixcbiAgICBhcm9tYU5vdGU6ICdTaGFycCAmIFRhbmd5JyxcbiAgICBzb2x1YmlsaXR5Tm90ZTogJ1N0cm9uZyBILWJvbmRpbmcsIGhpZ2hseSB3YXRlci1zb2x1YmxlJyxcbiAgfSxcbiAgQ09POiB7XG4gICAgaWQ6ICdDT08nLFxuICAgIGZvcm11bGE6ICctQ09PLScsXG4gICAgbmFtZTogJ0VzdGVyJyxcbiAgICBzaG9ydE5hbWU6ICdFc3RlcicsXG4gICAgc3ByaXRlS2V5OiAndmlhbF9jb28nLFxuICAgIGNvbG9ySGV4OiAweGYyYzI0OSxcbiAgICBjc3NDb2xvcjogJyNkNDlhMWUnLFxuICAgIHBvbGFyaXR5RGVsdGE6IDIyLFxuICAgIGFyb21hTm90ZTogJ1N3ZWV0ICYgRnJ1aXR5JyxcbiAgICBzb2x1YmlsaXR5Tm90ZTogJ01vZGVyYXRlIHBvbGFyaXR5LCBvaWwtc29sdWJsZScsXG4gIH0sXG4gIENITzoge1xuICAgIGlkOiAnQ0hPJyxcbiAgICBmb3JtdWxhOiAnLUNITycsXG4gICAgbmFtZTogJ0FsZGVoeWRlJyxcbiAgICBzaG9ydE5hbWU6ICdBbGRlaHlkZScsXG4gICAgc3ByaXRlS2V5OiAndmlhbF9jaG8nLFxuICAgIGNvbG9ySGV4OiAweGYyYjU4ZCxcbiAgICBjc3NDb2xvcjogJyNjOTdlNGYnLFxuICAgIHBvbGFyaXR5RGVsdGE6IDI2LFxuICAgIGFyb21hTm90ZTogJ1dhcm0gJiBTcGljZWQnLFxuICAgIHNvbHViaWxpdHlOb3RlOiAnUG9sYXIgY2FyYm9ueWwsIHBhcnRseSBzb2x1YmxlJyxcbiAgfSxcbiAgTkgyOiB7XG4gICAgaWQ6ICdOSDInLFxuICAgIGZvcm11bGE6ICctTkgyJyxcbiAgICBuYW1lOiAnQW1pbmUnLFxuICAgIHNob3J0TmFtZTogJ0FtaW5lJyxcbiAgICBzcHJpdGVLZXk6ICd2aWFsX25oMicsXG4gICAgY29sb3JIZXg6IDB4Yjk5MmU4LFxuICAgIGNzc0NvbG9yOiAnIzhkNjJjNCcsXG4gICAgcG9sYXJpdHlEZWx0YTogMzAsXG4gICAgYXJvbWFOb3RlOiAnTHVzaCBGbG9yYWwnLFxuICAgIHNvbHViaWxpdHlOb3RlOiAnQmFzaWMgSC1ib25kaW5nLCB3YXRlci1zb2x1YmxlJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHUk9VUF9PUkRFUjogRnVuY3Rpb25hbEdyb3VwSWRbXSA9IFsnT0gnLCAnQ09PSCcsICdDT08nLCAnQ0hPJywgJ05IMiddO1xuXG5leHBvcnQgY29uc3QgU0tFTEVUT05TOiBSZWNvcmQ8U2tlbGV0b25JZCwgU2tlbGV0b25EZWY+ID0ge1xuICBpc29hbXlsOiB7XG4gICAgaWQ6ICdpc29hbXlsJyxcbiAgICBuYW1lOiAnSXNvYW15bCBDaGFpbicsXG4gICAgc2hvcnRMYWJlbDogJ0lzb2FteWwnLFxuICAgIGZvcm11bGE6ICdDNUgxMS0nLFxuICAgIGJhc2VQb2xhcml0eTogMTIsXG4gICAgbm9kZXM6IFtcbiAgICAgIHsgeDogLTAuNTgsIHk6IC0wLjIyIH0sXG4gICAgICB7IHg6IC0wLjM0LCB5OiAwLjA4IH0sXG4gICAgICB7IHg6IC0wLjUyLCB5OiAwLjM2IH0sXG4gICAgICB7IHg6IC0wLjA0LCB5OiAtMC4wNiB9LFxuICAgICAgeyB4OiAwLjIyLCB5OiAwLjE0IH0sXG4gICAgXSxcbiAgICBib25kczogW1xuICAgICAgeyBmcm9tOiAwLCB0bzogMSB9LFxuICAgICAgeyBmcm9tOiAyLCB0bzogMSB9LFxuICAgICAgeyBmcm9tOiAxLCB0bzogMyB9LFxuICAgICAgeyBmcm9tOiAzLCB0bzogNCB9LFxuICAgIF0sXG4gICAgc2l0ZXM6IFtcbiAgICAgIHsgeDogMC40NiwgeTogLTAuMzQsIGxhYmVsOiAnU2l0ZSBBJyB9LFxuICAgICAgeyB4OiAwLjQ2LCB5OiAwLjM0LCBsYWJlbDogJ1NpdGUgQicgfSxcbiAgICBdLFxuICB9LFxuICBzYWxpY3lsOiB7XG4gICAgaWQ6ICdzYWxpY3lsJyxcbiAgICBuYW1lOiAnU2FsaWN5bCBSaW5nJyxcbiAgICBzaG9ydExhYmVsOiAnU2FsaWN5bCcsXG4gICAgZm9ybXVsYTogJ0M2SDQtJyxcbiAgICBiYXNlUG9sYXJpdHk6IDE4LFxuICAgIG5vZGVzOiBbXG4gICAgICB7IHg6IC0wLjM0LCB5OiAtMC4yMiB9LFxuICAgICAgeyB4OiAtMC4wOCwgeTogLTAuMzYgfSxcbiAgICAgIHsgeDogMC4xOCwgeTogLTAuMjAgfSxcbiAgICAgIHsgeDogMC4xOCwgeTogMC4xNCB9LFxuICAgICAgeyB4OiAtMC4wOCwgeTogMC4zMCB9LFxuICAgICAgeyB4OiAtMC4zNCwgeTogMC4xNCB9LFxuICAgIF0sXG4gICAgYm9uZHM6IFtcbiAgICAgIHsgZnJvbTogMCwgdG86IDEsIGRvdWJsZTogdHJ1ZSB9LFxuICAgICAgeyBmcm9tOiAxLCB0bzogMiB9LFxuICAgICAgeyBmcm9tOiAyLCB0bzogMywgZG91YmxlOiB0cnVlIH0sXG4gICAgICB7IGZyb206IDMsIHRvOiA0IH0sXG4gICAgICB7IGZyb206IDQsIHRvOiA1LCBkb3VibGU6IHRydWUgfSxcbiAgICAgIHsgZnJvbTogNSwgdG86IDAgfSxcbiAgICBdLFxuICAgIHNpdGVzOiBbXG4gICAgICB7IHg6IDAuNDYsIHk6IC0wLjM0LCBsYWJlbDogJ09ydGhvIDEnIH0sXG4gICAgICB7IHg6IDAuNDYsIHk6IDAuMzQsIGxhYmVsOiAnT3J0aG8gMicgfSxcbiAgICBdLFxuICB9LFxuICB2YW5pbGx5bDoge1xuICAgIGlkOiAndmFuaWxseWwnLFxuICAgIG5hbWU6ICdWYW5pbGx5bCBSaW5nJyxcbiAgICBzaG9ydExhYmVsOiAnVmFuaWxseWwnLFxuICAgIGZvcm11bGE6ICdDN0g3Ty0nLFxuICAgIGJhc2VQb2xhcml0eTogMjQsXG4gICAgbm9kZXM6IFtcbiAgICAgIHsgeDogLTAuMzQsIHk6IC0wLjIwIH0sXG4gICAgICB7IHg6IC0wLjA4LCB5OiAtMC4zNCB9LFxuICAgICAgeyB4OiAwLjE4LCB5OiAtMC4xOCB9LFxuICAgICAgeyB4OiAwLjE4LCB5OiAwLjE0IH0sXG4gICAgICB7IHg6IC0wLjA4LCB5OiAwLjMwIH0sXG4gICAgICB7IHg6IC0wLjM0LCB5OiAwLjE0IH0sXG4gICAgICB7IHg6IC0wLjU2LCB5OiAwLjI4LCBsYWJlbDogJ09DSDMnIH0sXG4gICAgXSxcbiAgICBib25kczogW1xuICAgICAgeyBmcm9tOiAwLCB0bzogMSwgZG91YmxlOiB0cnVlIH0sXG4gICAgICB7IGZyb206IDEsIHRvOiAyIH0sXG4gICAgICB7IGZyb206IDIsIHRvOiAzLCBkb3VibGU6IHRydWUgfSxcbiAgICAgIHsgZnJvbTogMywgdG86IDQgfSxcbiAgICAgIHsgZnJvbTogNCwgdG86IDUsIGRvdWJsZTogdHJ1ZSB9LFxuICAgICAgeyBmcm9tOiA1LCB0bzogMCB9LFxuICAgICAgeyBmcm9tOiA1LCB0bzogNiB9LFxuICAgIF0sXG4gICAgc2l0ZXM6IFtcbiAgICAgIHsgeDogMC40NiwgeTogLTAuMzQsIGxhYmVsOiAnUGFyYScgfSxcbiAgICAgIHsgeDogMC40NiwgeTogMC4zNCwgbGFiZWw6ICdNZXRhJyB9LFxuICAgIF0sXG4gIH0sXG4gIGNpbm5hbXlsOiB7XG4gICAgaWQ6ICdjaW5uYW15bCcsXG4gICAgbmFtZTogJ0Npbm5hbXlsIENoYWluJyxcbiAgICBzaG9ydExhYmVsOiAnQ2lubmFteWwnLFxuICAgIGZvcm11bGE6ICdDNkg1LUMySDItJyxcbiAgICBiYXNlUG9sYXJpdHk6IDE2LFxuICAgIG5vZGVzOiBbXG4gICAgICB7IHg6IC0wLjU4LCB5OiAtMC4xNCB9LFxuICAgICAgeyB4OiAtMC40MCwgeTogLTAuMjggfSxcbiAgICAgIHsgeDogLTAuMjAsIHk6IC0wLjE0IH0sXG4gICAgICB7IHg6IC0wLjIwLCB5OiAwLjEyIH0sXG4gICAgICB7IHg6IC0wLjQwLCB5OiAwLjI2IH0sXG4gICAgICB7IHg6IC0wLjU4LCB5OiAwLjEyIH0sXG4gICAgICB7IHg6IDAuMDQsIHk6IC0wLjA0IH0sXG4gICAgICB7IHg6IDAuMjQsIHk6IDAuMTQgfSxcbiAgICBdLFxuICAgIGJvbmRzOiBbXG4gICAgICB7IGZyb206IDAsIHRvOiAxLCBkb3VibGU6IHRydWUgfSxcbiAgICAgIHsgZnJvbTogMSwgdG86IDIgfSxcbiAgICAgIHsgZnJvbTogMiwgdG86IDMsIGRvdWJsZTogdHJ1ZSB9LFxuICAgICAgeyBmcm9tOiAzLCB0bzogNCB9LFxuICAgICAgeyBmcm9tOiA0LCB0bzogNSwgZG91YmxlOiB0cnVlIH0sXG4gICAgICB7IGZyb206IDUsIHRvOiAwIH0sXG4gICAgICB7IGZyb206IDIsIHRvOiA2IH0sXG4gICAgICB7IGZyb206IDYsIHRvOiA3LCBkb3VibGU6IHRydWUgfSxcbiAgICBdLFxuICAgIHNpdGVzOiBbXG4gICAgICB7IHg6IDAuNDYsIHk6IC0wLjM0LCBsYWJlbDogJ0VuZCBDJyB9LFxuICAgICAgeyB4OiAwLjQ2LCB5OiAwLjM0LCBsYWJlbDogJ0FsbHlsaWMnIH0sXG4gICAgXSxcbiAgfSxcbiAgb2N0eWw6IHtcbiAgICBpZDogJ29jdHlsJyxcbiAgICBuYW1lOiAnT2N0eWwgQ2l0cnVzJyxcbiAgICBzaG9ydExhYmVsOiAnT2N0eWwnLFxuICAgIGZvcm11bGE6ICdDOEgxNy0nLFxuICAgIGJhc2VQb2xhcml0eTogMTAsXG4gICAgbm9kZXM6IFtcbiAgICAgIHsgeDogLTAuNjIsIHk6IDAuMTQgfSxcbiAgICAgIHsgeDogLTAuNDQsIHk6IC0wLjEyIH0sXG4gICAgICB7IHg6IC0wLjI2LCB5OiAwLjE0IH0sXG4gICAgICB7IHg6IC0wLjA4LCB5OiAtMC4xMiB9LFxuICAgICAgeyB4OiAwLjEwLCB5OiAwLjE0IH0sXG4gICAgICB7IHg6IDAuMjYsIHk6IC0wLjA4IH0sXG4gICAgXSxcbiAgICBib25kczogW1xuICAgICAgeyBmcm9tOiAwLCB0bzogMSB9LFxuICAgICAgeyBmcm9tOiAxLCB0bzogMiB9LFxuICAgICAgeyBmcm9tOiAyLCB0bzogMyB9LFxuICAgICAgeyBmcm9tOiAzLCB0bzogNCB9LFxuICAgICAgeyBmcm9tOiA0LCB0bzogNSB9LFxuICAgIF0sXG4gICAgc2l0ZXM6IFtcbiAgICAgIHsgeDogMC40NiwgeTogLTAuMzQsIGxhYmVsOiAnQzEnIH0sXG4gICAgICB7IHg6IDAuNDYsIHk6IDAuMzQsIGxhYmVsOiAnQzInIH0sXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTS0VMRVRPTl9PUkRFUjogU2tlbGV0b25JZFtdID0gWydpc29hbXlsJywgJ3NhbGljeWwnLCAndmFuaWxseWwnLCAnY2lubmFteWwnLCAnb2N0eWwnXTtcblxuZXhwb3J0IGNvbnN0IFJFQ0lQRVM6IFJlY2lwZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdiYW5hbmFfaXNvYW15bCcsXG4gICAgc2NlbnROYW1lOiAnUmlwZSBCYW5hbmEnLFxuICAgIGNoZW1pY2FsTmFtZTogJ0lzb2FteWwgQWNldGF0ZScsXG4gICAgc2tlbGV0b25JZDogJ2lzb2FteWwnLFxuICAgIGRpcmVjdEdyb3VwczogWydDT08nXSxcbiAgICBlc3RlcmlmaWNhdGlvblBhdGg6IHRydWUsXG4gICAgaGludDogJ0lzb2FteWwgKyBFc3RlciAoLUNPTy0pLCBvciBFc3RlcmlmeSAtT0ggKyAtQ09PSCEnLFxuICAgIGFyb21hUHJvZmlsZTogJ1N3ZWV0IFRyb3BpY2FsIEJhbmFuYScsXG4gICAgcG9sYXJpdHlMYWJlbDogJ01vZGVyYXRlJyxcbiAgICBzb2x1YmlsaXR5TGFiZWw6ICdPaWwtU29sdWJsZScsXG4gICAgbGlxdWlkQ29sb3I6IDB4ZjdkYzZmLFxuICAgIHJpYmJvbkNvbG9yczogWzB4ZmFlMjdhLCAweGY3Yjk3NywgMHhkOGYwOWNdLFxuICAgIHJld2FyZENvaW5zOiAzNSxcbiAgICByZXdhcmRSZXA6IDEyLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3aW50ZXJncmVlbl9zYWxpY3lsJyxcbiAgICBzY2VudE5hbWU6ICdXaW50ZXJncmVlbiBNaW50JyxcbiAgICBjaGVtaWNhbE5hbWU6ICdNZXRoeWwgU2FsaWN5bGF0ZScsXG4gICAgc2tlbGV0b25JZDogJ3NhbGljeWwnLFxuICAgIGRpcmVjdEdyb3VwczogWydPSCcsICdDT08nXSxcbiAgICBlc3RlcmlmaWNhdGlvblBhdGg6IHRydWUsXG4gICAgaGludDogJ1NhbGljeWwgKyAtT0ggJiAtQ09PLSwgb3IgRXN0ZXJpZnkgLU9IICsgLUNPT0ghJyxcbiAgICBhcm9tYVByb2ZpbGU6ICdDb29sIENyaXNwIFdpbnRlcmdyZWVuJyxcbiAgICBwb2xhcml0eUxhYmVsOiAnTW9kZXJhdGUtSGlnaCcsXG4gICAgc29sdWJpbGl0eUxhYmVsOiAnUGFydGx5IFNvbHVibGUnLFxuICAgIGxpcXVpZENvbG9yOiAweDdmZDRiOCxcbiAgICByaWJib25Db2xvcnM6IFsweDhlZTZjOCwgMHhiOGYwZTQsIDB4OWJkNmYyXSxcbiAgICByZXdhcmRDb2luczogNDIsXG4gICAgcmV3YXJkUmVwOiAxNSxcbiAgfSxcbiAge1xuICAgIGlkOiAndmFuaWxsYV92YW5pbGxpbicsXG4gICAgc2NlbnROYW1lOiAnR29sZGVuIFZhbmlsbGEnLFxuICAgIGNoZW1pY2FsTmFtZTogJ1ZhbmlsbGluJyxcbiAgICBza2VsZXRvbklkOiAndmFuaWxseWwnLFxuICAgIGRpcmVjdEdyb3VwczogWydPSCcsICdDSE8nXSxcbiAgICBoaW50OiAnVmFuaWxseWwgUmluZyArIEFsY29ob2wgKC1PSCkgKyBBbGRlaHlkZSAoLUNITyknLFxuICAgIGFyb21hUHJvZmlsZTogJ0NyZWFteSBTd2VldCBWYW5pbGxhIEJlYW4nLFxuICAgIHBvbGFyaXR5TGFiZWw6ICdIaWdoJyxcbiAgICBzb2x1YmlsaXR5TGFiZWw6ICdQYXJ0bHkgV2F0ZXItU29sdWJsZScsXG4gICAgbGlxdWlkQ29sb3I6IDB4ZjVkNmE3LFxuICAgIHJpYmJvbkNvbG9yczogWzB4ZjdkZGIyLCAweGYyYjg5YiwgMHhmZmVlYzldLFxuICAgIHJld2FyZENvaW5zOiA0MCxcbiAgICByZXdhcmRSZXA6IDE1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaW5uYW1vbl9zcGljZScsXG4gICAgc2NlbnROYW1lOiAnQXV0dW1uIENpbm5hbW9uJyxcbiAgICBjaGVtaWNhbE5hbWU6ICdDaW5uYW1hbGRlaHlkZScsXG4gICAgc2tlbGV0b25JZDogJ2Npbm5hbXlsJyxcbiAgICBkaXJlY3RHcm91cHM6IFsnQ0hPJ10sXG4gICAgaGludDogJ0Npbm5hbXlsIENoYWluICsgQWxkZWh5ZGUgKC1DSE8pJyxcbiAgICBhcm9tYVByb2ZpbGU6ICdXYXJtIEhhcnZlc3QgQ2lubmFtb24gU3BpY2UnLFxuICAgIHBvbGFyaXR5TGFiZWw6ICdNb2RlcmF0ZScsXG4gICAgc29sdWJpbGl0eUxhYmVsOiAnT2lsLVNvbHVibGUnLFxuICAgIGxpcXVpZENvbG9yOiAweGQ5ODY1NyxcbiAgICByaWJib25Db2xvcnM6IFsweGU4OTk2OCwgMHhmNGM0N2EsIDB4ZDk2YjUyXSxcbiAgICByZXdhcmRDb2luczogMzgsXG4gICAgcmV3YXJkUmVwOiAxNCxcbiAgICBpc0F1dHVtblNwZWNpYWw6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ29yYW5nZV9vY3R5bCcsXG4gICAgc2NlbnROYW1lOiAnU3VubGl0IE9yYW5nZScsXG4gICAgY2hlbWljYWxOYW1lOiAnT2N0eWwgQWNldGF0ZScsXG4gICAgc2tlbGV0b25JZDogJ29jdHlsJyxcbiAgICBkaXJlY3RHcm91cHM6IFsnQ09PJ10sXG4gICAgZXN0ZXJpZmljYXRpb25QYXRoOiB0cnVlLFxuICAgIGhpbnQ6ICdPY3R5bCArIEVzdGVyICgtQ09PLSksIG9yIEVzdGVyaWZ5IC1PSCArIC1DT09IIScsXG4gICAgYXJvbWFQcm9maWxlOiAnWmVzdHkgU3dlZXQgTWFuZGFyaW4nLFxuICAgIHBvbGFyaXR5TGFiZWw6ICdMb3ctTW9kZXJhdGUnLFxuICAgIHNvbHViaWxpdHlMYWJlbDogJ09pbC1Tb2x1YmxlJyxcbiAgICBsaXF1aWRDb2xvcjogMHhmNWE2NWIsXG4gICAgcmliYm9uQ29sb3JzOiBbMHhmN2IyNmEsIDB4ZmFlMDhjLCAweGYyOGM2Yl0sXG4gICAgcmV3YXJkQ29pbnM6IDM2LFxuICAgIHJld2FyZFJlcDogMTMsXG4gICAgaXNBdXR1bW5TcGVjaWFsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdqYXNtaW5lX2Zsb3JhbCcsXG4gICAgc2NlbnROYW1lOiAnTmlnaHQgSmFzbWluZScsXG4gICAgY2hlbWljYWxOYW1lOiAnTWV0aHlsIEFudGhyYW5pbGF0ZScsXG4gICAgc2tlbGV0b25JZDogJ3NhbGljeWwnLFxuICAgIGRpcmVjdEdyb3VwczogWydOSDInLCAnQ09PJ10sXG4gICAgaGludDogJ1NhbGljeWwgUmluZyArIEFtaW5lICgtTkgyKSArIEVzdGVyICgtQ09PLSknLFxuICAgIGFyb21hUHJvZmlsZTogJ0x1c2ggQmxvb21pbmcgSmFzbWluZScsXG4gICAgcG9sYXJpdHlMYWJlbDogJ0hpZ2gnLFxuICAgIHNvbHViaWxpdHlMYWJlbDogJ1BhcnRseSBXYXRlci1Tb2x1YmxlJyxcbiAgICBsaXF1aWRDb2xvcjogMHhjOWEzZWIsXG4gICAgcmliYm9uQ29sb3JzOiBbMHhkNWIzZjIsIDB4ZjJiNmQ0LCAweGI4ZDRmN10sXG4gICAgcmV3YXJkQ29pbnM6IDQ4LFxuICAgIHJld2FyZFJlcDogMTgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwaWNlZF9jbG92ZScsXG4gICAgc2NlbnROYW1lOiAnSGFydmVzdCBDbG92ZScsXG4gICAgY2hlbWljYWxOYW1lOiAnVmFuaWxseWwgQWNldGF0ZScsXG4gICAgc2tlbGV0b25JZDogJ3ZhbmlsbHlsJyxcbiAgICBkaXJlY3RHcm91cHM6IFsnQ09PJ10sXG4gICAgZXN0ZXJpZmljYXRpb25QYXRoOiB0cnVlLFxuICAgIGhpbnQ6ICdWYW5pbGx5bCArIEVzdGVyICgtQ09PLSksIG9yIEVzdGVyaWZ5IC1PSCArIC1DT09IIScsXG4gICAgYXJvbWFQcm9maWxlOiAnUmljaCBTcGljZWQgQXV0dW1uIENsb3ZlJyxcbiAgICBwb2xhcml0eUxhYmVsOiAnTW9kZXJhdGUnLFxuICAgIHNvbHViaWxpdHlMYWJlbDogJ09pbC1Tb2x1YmxlJyxcbiAgICBsaXF1aWRDb2xvcjogMHhjOTdiNjMsXG4gICAgcmliYm9uQ29sb3JzOiBbMHhkOThjNzIsIDB4ZjJjMjdjLCAweGI4OTZkNF0sXG4gICAgcmV3YXJkQ29pbnM6IDQ1LFxuICAgIHJld2FyZFJlcDogMTYsXG4gICAgaXNBdXR1bW5TcGVjaWFsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyb3NlX2Npbm5hbXlsJyxcbiAgICBzY2VudE5hbWU6ICdHcmVlbmhvdXNlIFJvc2UnLFxuICAgIGNoZW1pY2FsTmFtZTogJ0Npbm5hbXlsIEFsY29ob2wnLFxuICAgIHNrZWxldG9uSWQ6ICdjaW5uYW15bCcsXG4gICAgZGlyZWN0R3JvdXBzOiBbJ09IJ10sXG4gICAgaGludDogJ0Npbm5hbXlsIENoYWluICsgQWxjb2hvbCAoLU9IKScsXG4gICAgYXJvbWFQcm9maWxlOiAnRGV3eSBIeWFjaW50aCAmIFJvc2UnLFxuICAgIHBvbGFyaXR5TGFiZWw6ICdNb2RlcmF0ZS1IaWdoJyxcbiAgICBzb2x1YmlsaXR5TGFiZWw6ICdQYXJ0bHkgV2F0ZXItU29sdWJsZScsXG4gICAgbGlxdWlkQ29sb3I6IDB4ZWI5ZWI0LFxuICAgIHJpYmJvbkNvbG9yczogWzB4ZjViMGM0LCAweGY3ZDJjNCwgMHhkOGYwYzhdLFxuICAgIHJld2FyZENvaW5zOiAzMixcbiAgICByZXdhcmRSZXA6IDExLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENVU1RPTUVSX05BTUVTID0gW1xuICAnRmxvcmEgdGhlIEZsb3Jpc3QnLFxuICAnQmFrZXIgQnJhbScsXG4gICdUZWEgTWFzdGVyIExpbicsXG4gICdDb3VudGVzcyBNYWxsb3cnLFxuICAnQm90YW5pc3QgVGhlbycsXG4gICdBcG90aGVjYXJ5IFdyZW4nLFxuICAnT3JjaGFyZGlzdCBNYWUnLFxuICAnQ2FuZGxlIE1ha2VyIEl2bycsXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmVjaXBlQnlJZChpZDogc3RyaW5nKTogUmVjaXBlRGVmIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIFJFQ0lQRVMuZmluZCgocikgPT4gci5pZCA9PT0gaWQpO1xufVxuXG4vKiogQ2hlY2tzIGlmIHR3byBhdHRhY2hlZCBncm91cHMgZm9ybSBhbiBhbXVzaW5nIHVuc3RhYmxlL2ZpenppbmcgcmVhY3Rpb24gKi9cbmV4cG9ydCBmdW5jdGlvbiBjaGVja1Vuc3RhYmxlQ29tYm8oXG4gIHNrZWxldG9uSWQ6IFNrZWxldG9uSWQsXG4gIGdyb3VwczogRnVuY3Rpb25hbEdyb3VwSWRbXVxuKTogc3RyaW5nIHwgbnVsbCB7XG4gIGlmIChncm91cHMubGVuZ3RoIDwgMikgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHNvcnRlZCA9IFsuLi5ncm91cHNdLnNvcnQoKS5qb2luKCcrJyk7XG4gIC8vIER1cGxpY2F0ZSBpZGVudGljYWwgcmVhY3RpdmUgZ3JvdXBzIGZpenohXG4gIGlmIChncm91cHNbMF0gPT09IGdyb3Vwc1sxXSkge1xuICAgIHJldHVybiBgUG9vZiEgVG9vIG11Y2ggJHtGVU5DVElPTkFMX0dST1VQU1tncm91cHNbMF1dLmZvcm11bGF9IFx1MjAxNCBmaXp6eSBvdmVyZmxvdyFgO1xuICB9XG4gIC8vIEFjaWQgKyBBbWluZSBmb3JtcyBhIGZyb3RoeSBzYWx0IGNsb3VkXG4gIGlmIChzb3J0ZWQgPT09ICdDT09IK05IMicpIHtcbiAgICByZXR1cm4gJ1Bvb2YhIEFjaWQgKyBBbWluZSBzYWx0IGZyb3RoIFx1MjAxNCBiZWFrZXIgcmluc2VkISc7XG4gIH1cbiAgLy8gQWxkZWh5ZGUgKyBBbWluZSBmb3JtcyBhbiB1bnN0YWJsZSBTY2hpZmYtYmFzZSBjbG91ZFxuICBpZiAoc29ydGVkID09PSAnQ0hPK05IMicpIHtcbiAgICByZXR1cm4gJ1Bvb2YhIEFsZGVoeWRlICsgQW1pbmUgY2xvdWQgXHUyMDE0IGJlYWtlciByaW5zZWQhJztcbiAgfVxuICAvLyBBY2lkICsgQWxkZWh5ZGUgb3hpZGl6ZXMgaW50byBhIGhhcm1sZXNzIGJ1YmJseSBwdWZmXG4gIGlmIChzb3J0ZWQgPT09ICdDSE8rQ09PSCcpIHtcbiAgICByZXR1cm4gJ1Bvb2YhIEFjaWRpYyBhbGRlaHlkZSBmaXp6IFx1MjAxNCBiZWFrZXIgcmluc2VkISc7XG4gIH1cbiAgLy8gRXN0ZXIgKyBBY2lkIG9uIG5vbi1jb21wYXRpYmxlIHNrZWxldG9uXG4gIGlmIChzb3J0ZWQgPT09ICdDT08rQ09PSCcpIHtcbiAgICByZXR1cm4gJ1Bvb2YhIEV4Y2VzcyBhY2lkIGh5ZHJvbHl6ZWQgdGhlIGVzdGVyIFx1MjAxNCByaW5zZWQhJztcbiAgfVxuICAvLyBBbWluZSArIEFsY29ob2wgb24gbm9uLWphc21pbmUgY2hhaW5zIGZpenogcGxheWZ1bGx5XG4gIGlmIChzb3J0ZWQgPT09ICdOSDIrT0gnICYmIHNrZWxldG9uSWQgIT09ICdzYWxpY3lsJykge1xuICAgIHJldHVybiAnUG9vZiEgVW5zdGFibGUgZmxvcmFsIGVtdWxzaW9uIFx1MjAxNCBiZWFrZXIgcmluc2VkISc7XG4gIH1cbiAgcmV0dXJuIG51bGw7XG59XG5cbmZ1bmN0aW9uIGdyb3Vwc01hdGNoKHByZXNlbnQ6IEZ1bmN0aW9uYWxHcm91cElkW10sIHJlcXVpcmVkOiBGdW5jdGlvbmFsR3JvdXBJZFtdKTogYm9vbGVhbiB7XG4gIGlmIChwcmVzZW50Lmxlbmd0aCAhPT0gcmVxdWlyZWQubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGEgPSBbLi4ucHJlc2VudF0uc29ydCgpO1xuICBjb25zdCBiID0gWy4uLnJlcXVpcmVkXS5zb3J0KCk7XG4gIHJldHVybiBhLmV2ZXJ5KCh2LCBpKSA9PiB2ID09PSBiW2ldKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQmVha2VyKGJlYWtlcjogQmVha2VyU3RhdGUpOiB2b2lkIHtcbiAgY29uc3Qgc2tlbCA9IFNLRUxFVE9OU1tiZWFrZXIuc2tlbGV0b25JZF07XG4gIGNvbnN0IHByZXNlbnQgPSBiZWFrZXIuYXR0YWNoZWRHcm91cHMuZmlsdGVyKChnKTogZyBpcyBGdW5jdGlvbmFsR3JvdXBJZCA9PiBnICE9PSBudWxsKTtcblxuICAvLyBDaGVjayBpZiBlc3RlcmlmaWNhdGlvbiBjYW4gYmUgdHJpZ2dlcmVkICgtT0ggKyAtQ09PSCBib3RoIGF0dGFjaGVkISlcbiAgY29uc3QgaGFzT0ggPSBwcmVzZW50LmluY2x1ZGVzKCdPSCcpO1xuICBjb25zdCBoYXNDT09IID0gcHJlc2VudC5pbmNsdWRlcygnQ09PSCcpO1xuICBiZWFrZXIuY2FuRXN0ZXJpZnkgPSBoYXNPSCAmJiBoYXNDT09IICYmICFiZWFrZXIuZXN0ZXJpZmllZDtcblxuICAvLyBQb2xhcml0eSBjYWxjdWxhdGlvblxuICBsZXQgcG9sYXJpdHkgPSBza2VsLmJhc2VQb2xhcml0eTtcbiAgZm9yIChjb25zdCBnIG9mIHByZXNlbnQpIHtcbiAgICBwb2xhcml0eSArPSBGVU5DVElPTkFMX0dST1VQU1tnXS5wb2xhcml0eURlbHRhO1xuICB9XG4gIGlmIChiZWFrZXIuZXN0ZXJpZmllZCkge1xuICAgIHBvbGFyaXR5ID0gTWF0aC5taW4oNzIsIE1hdGgubWF4KDMyLCBza2VsLmJhc2VQb2xhcml0eSArIDI0KSk7XG4gIH1cbiAgcG9sYXJpdHkgPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDUsIHBvbGFyaXR5KSk7XG4gIGJlYWtlci5wb2xhcml0eVZhbHVlID0gcG9sYXJpdHk7XG5cbiAgaWYgKHBvbGFyaXR5IDwgMzApIHtcbiAgICBiZWFrZXIucG9sYXJpdHlMYWJlbCA9IGBMb3cgKCR7cG9sYXJpdHl9JSlgO1xuICAgIGJlYWtlci5zb2x1YmlsaXR5TGFiZWwgPSAnT2lsLVNvbHVibGUnO1xuICB9IGVsc2UgaWYgKHBvbGFyaXR5IDwgNTgpIHtcbiAgICBiZWFrZXIucG9sYXJpdHlMYWJlbCA9IGBNb2RlcmF0ZSAoJHtwb2xhcml0eX0lKWA7XG4gICAgYmVha2VyLnNvbHViaWxpdHlMYWJlbCA9ICdQYXJ0bHkgU29sdWJsZSc7XG4gIH0gZWxzZSBpZiAocG9sYXJpdHkgPCA4MCkge1xuICAgIGJlYWtlci5wb2xhcml0eUxhYmVsID0gYEhpZ2ggKCR7cG9sYXJpdHl9JSlgO1xuICAgIGJlYWtlci5zb2x1YmlsaXR5TGFiZWwgPSAnV2F0ZXItU29sdWJsZSc7XG4gIH0gZWxzZSB7XG4gICAgYmVha2VyLnBvbGFyaXR5TGFiZWwgPSBgVmVyeSBIaWdoICgke3BvbGFyaXR5fSUpYDtcbiAgICBiZWFrZXIuc29sdWJpbGl0eUxhYmVsID0gJ0hpZ2hseSBXYXRlci1Tb2x1YmxlJztcbiAgfVxuXG4gIC8vIE1hdGNoIGFnYWluc3QgcmVjaXBlc1xuICBsZXQgbWF0Y2hlZDogUmVjaXBlRGVmIHwgbnVsbCA9IG51bGw7XG4gIGZvciAoY29uc3QgcmVjaXBlIG9mIFJFQ0lQRVMpIHtcbiAgICBpZiAocmVjaXBlLnNrZWxldG9uSWQgIT09IGJlYWtlci5za2VsZXRvbklkKSBjb250aW51ZTtcbiAgICBpZiAoYmVha2VyLmVzdGVyaWZpZWQgJiYgcmVjaXBlLmVzdGVyaWZpY2F0aW9uUGF0aCkge1xuICAgICAgbWF0Y2hlZCA9IHJlY2lwZTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBpZiAoZ3JvdXBzTWF0Y2gocHJlc2VudCwgcmVjaXBlLmRpcmVjdEdyb3VwcykpIHtcbiAgICAgIG1hdGNoZWQgPSByZWNpcGU7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBpZiAobWF0Y2hlZCkge1xuICAgIGJlYWtlci5tYXRjaGVkUmVjaXBlSWQgPSBtYXRjaGVkLmlkO1xuICAgIGJlYWtlci5hcm9tYUxhYmVsID0gYCR7bWF0Y2hlZC5zY2VudE5hbWV9ICgke21hdGNoZWQuY2hlbWljYWxOYW1lfSlgO1xuICAgIGJlYWtlci5saXF1aWRDb2xvciA9IG1hdGNoZWQubGlxdWlkQ29sb3I7XG4gICAgYmVha2VyLnN0YXR1c0hpbnQgPSBiZWFrZXIuZXN0ZXJCb251c1xuICAgICAgPyAnRXN0ZXJpZmllZCBwZXJmZWN0aW9uISBTZXJ2ZSB0aGlzIHNjZW50IGZvciBhIGJvbnVzISdcbiAgICAgIDogJ1NpZ25hdHVyZSBzY2VudCByZWFkeSEgQm90dGxlICYgU2VydmUgdG8gYSBtYXRjaGluZyBvcmRlci4nO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGJlYWtlci5tYXRjaGVkUmVjaXBlSWQgPSBudWxsO1xuXG4gIGlmIChiZWFrZXIuY2FuRXN0ZXJpZnkpIHtcbiAgICBiZWFrZXIuYXJvbWFMYWJlbCA9ICdBbGNvaG9sICsgQWNpZCBCbGVuZCc7XG4gICAgYmVha2VyLmxpcXVpZENvbG9yID0gMHhmNGM0N2E7XG4gICAgYmVha2VyLnN0YXR1c0hpbnQgPSAnUmVhZHkgZm9yIEVzdGVyaWZpY2F0aW9uISBUYXAgXCJDYXRhbHl6ZSBFc3RlciFcIiBvciBwcmVzcyBFLic7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHByZXNlbnQubGVuZ3RoID09PSAwKSB7XG4gICAgYmVha2VyLmFyb21hTGFiZWwgPSBgTmV1dHJhbCAke3NrZWwuc2hvcnRMYWJlbH1gO1xuICAgIGJlYWtlci5saXF1aWRDb2xvciA9IDB4ZGJlZWU4O1xuICAgIGJlYWtlci5zdGF0dXNIaW50ID0gJ0RyYWcgb3IgdGFwIGEgcmVhZ2VudCB2aWFsIG9udG8gYSBnbG93aW5nIGJvbmQgc2l0ZS4nO1xuICB9IGVsc2UgaWYgKHByZXNlbnQubGVuZ3RoID09PSAxKSB7XG4gICAgY29uc3QgZyA9IEZVTkNUSU9OQUxfR1JPVVBTW3ByZXNlbnRbMF1dO1xuICAgIGJlYWtlci5hcm9tYUxhYmVsID0gYCR7c2tlbC5zaG9ydExhYmVsfSAke2cuc2hvcnROYW1lfWA7XG4gICAgYmVha2VyLmxpcXVpZENvbG9yID0gZy5jb2xvckhleDtcbiAgICBiZWFrZXIuc3RhdHVzSGludCA9XG4gICAgICBwcmVzZW50WzBdID09PSAnT0gnXG4gICAgICAgID8gJ0FkZCAtQ09PSCB0byBjYXRhbHl6ZSBhbiBFc3Rlciwgb3IgcGFpciBhbm90aGVyIGdyb3VwISdcbiAgICAgICAgOiBwcmVzZW50WzBdID09PSAnQ09PSCdcbiAgICAgICAgICA/ICdBZGQgLU9IIHRvIGNhdGFseXplIGEgZnJ1aXR5IEVzdGVyIHJlYWN0aW9uISdcbiAgICAgICAgICA6ICdBZGQgYSBzZWNvbmQgZnVuY3Rpb25hbCBncm91cCBvciBzd2l0Y2ggc2tlbGV0b25zLic7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZzAgPSBGVU5DVElPTkFMX0dST1VQU1twcmVzZW50WzBdXTtcbiAgICBiZWFrZXIuYXJvbWFMYWJlbCA9IGAke2cwLnNob3J0TmFtZX0gQmxlbmRgO1xuICAgIGJlYWtlci5saXF1aWRDb2xvciA9IGcwLmNvbG9ySGV4O1xuICAgIGJlYWtlci5zdGF0dXNIaW50ID0gJ1VudXN1YWwgYmxlbmQgXHUyMDE0IGFkanVzdCBncm91cHMgb3Igcmluc2UgdGhlIGJlYWtlci4nO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsQmVha2VyKGlkOiBudW1iZXIsIHVubG9ja2VkOiBib29sZWFuKTogQmVha2VyU3RhdGUge1xuICBjb25zdCBiZWFrZXI6IEJlYWtlclN0YXRlID0ge1xuICAgIGlkLFxuICAgIHVubG9ja2VkLFxuICAgIHNrZWxldG9uSWQ6IGlkID09PSAwID8gJ2lzb2FteWwnIDogaWQgPT09IDEgPyAnc2FsaWN5bCcgOiAndmFuaWxseWwnLFxuICAgIGF0dGFjaGVkR3JvdXBzOiBbbnVsbCwgbnVsbF0sXG4gICAgZXN0ZXJpZmllZDogZmFsc2UsXG4gICAgZXN0ZXJCb251czogZmFsc2UsXG4gICAgc3RhYmlsaXR5OiAxMDAsXG4gICAgc2VwYXJhdGluZzogZmFsc2UsXG4gICAgZml6emluZzogZmFsc2UsXG4gICAgZml6elRpbWVyOiAwLFxuICAgIG1hdGNoZWRSZWNpcGVJZDogbnVsbCxcbiAgICBhcm9tYUxhYmVsOiAnTmV1dHJhbCBJc29hbXlsJyxcbiAgICBwb2xhcml0eVZhbHVlOiAxMixcbiAgICBwb2xhcml0eUxhYmVsOiAnTG93ICgxMiUpJyxcbiAgICBzb2x1YmlsaXR5TGFiZWw6ICdPaWwtU29sdWJsZScsXG4gICAgbGlxdWlkQ29sb3I6IDB4ZGJlZWU4LFxuICAgIHN0YXR1c0hpbnQ6ICdEcmFnIG9yIHRhcCBhIHJlYWdlbnQgdmlhbCBvbnRvIGEgZ2xvd2luZyBib25kIHNpdGUuJyxcbiAgICBjYW5Fc3RlcmlmeTogZmFsc2UsXG4gIH07XG4gIGV2YWx1YXRlQmVha2VyKGJlYWtlcik7XG4gIHJldHVybiBiZWFrZXI7XG59XG4iLCAiaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU0tFTEVUT05TLCBTS0VMRVRPTl9PUkRFUiwgZ2V0UmVjaXBlQnlJZCB9IGZyb20gJy4uL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4uL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgeyBTa2VsZXRvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IExhYlNjZW5lO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGVsQ29pbnMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ3JhZnRlZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmFpckJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsRmFpckxhYmVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxVcGdyYWRlRG90ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxPcmRlcnNMaXN0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxPcmRlcnNTdGF0dXMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJlYWtlckxhYmVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGFiaWxpdHkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNrZWxldG9uUGlja2VyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcm9wQXJvbWEhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFByb3BQb2xhcml0eSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUHJvcFBvbGFyaXR5QmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcm9wU29sdWJpbGl0eSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUHJvcEhpbnQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRvYXN0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YXJ0QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxVcGdyYWRlc01vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxVcGdyYWRlTGlzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR3VpZGVNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBMYWJTY2VuZSwgYXVkaW86IEF1ZGlvTWFuYWdlcikge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5jYWNoZURvbSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjYWNoZURvbSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsQ29pbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvaW5zJykhO1xuICAgIHRoaXMuZWxSZXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlcCcpITtcbiAgICB0aGlzLmVsQ3JhZnRlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY3JhZnRlZCcpITtcbiAgICB0aGlzLmVsRmFpckJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmFpcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxGYWlyTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFpci1sYWJlbCcpITtcbiAgICB0aGlzLmVsVXBncmFkZURvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLWRvdCcpITtcbiAgICB0aGlzLmVsT3JkZXJzTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlcnMtbGlzdCcpITtcbiAgICB0aGlzLmVsT3JkZXJzU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZGVycy1zdGF0dXMnKSE7XG4gICAgdGhpcy5lbEJlYWtlckxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1iZWFrZXItbGFiZWwnKSE7XG4gICAgdGhpcy5lbFN0YWJpbGl0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3Itc3RhYmlsaXR5JykhO1xuICAgIHRoaXMuZWxTa2VsZXRvblBpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdza2VsZXRvbi1waWNrZXInKSE7XG4gICAgdGhpcy5lbFByb3BBcm9tYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9wLWFyb21hJykhO1xuICAgIHRoaXMuZWxQcm9wUG9sYXJpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvcC1wb2xhcml0eScpITtcbiAgICB0aGlzLmVsUHJvcFBvbGFyaXR5QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3AtcG9sYXJpdHktYmFyJykhO1xuICAgIHRoaXMuZWxQcm9wU29sdWJpbGl0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9wLXNvbHViaWxpdHknKSE7XG4gICAgdGhpcy5lbFByb3BIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3AtaGludCcpITtcbiAgICB0aGlzLmVsVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmVsU3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbFVwZ3JhZGVzTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZXMtbW9kYWwnKSE7XG4gICAgdGhpcy5lbFVwZ3JhZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtbGlzdCcpITtcbiAgICB0aGlzLmVsR3VpZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1tb2RhbCcpITtcbiAgICB0aGlzLmVsTXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9O1xuXG4gICAgdGhpcy5lbFN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRBY3Rpb24pO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsVGl0bGVPdmVybGF5KSBzdGFydEFjdGlvbigpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhci1iZWFrZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zY2VuZS5jbGVhckJlYWtlcih0aGlzLnNjZW5lLmFjdGl2ZUJlYWtlcklkKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3Rpci1iZWFrZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zY2VuZS5zdGlyQWN0aXZlQmVha2VyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsRmFpckJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY2VuZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmZhaXJBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyQXV0dW1uRmFpcigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYEF1dHVtbiBIYXJ2ZXN0IEZhaXIgYWN0aXZlIFx1MjAxNCAke01hdGguY2VpbCh0aGlzLnNjZW5lLmZhaXJUaW1lUmVtYWluaW5nKX1zIGxlZnQhYCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVwZ3JhZGVzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMucmVuZGVyVXBncmFkZXNNb2RhbCgpO1xuICAgICAgdGhpcy5lbFVwZ3JhZGVzTW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbG9zZS11cGdyYWRlcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZWxVcGdyYWRlc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsVXBncmFkZXNNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZWxVcGdyYWRlc01vZGFsKSB0aGlzLmVsVXBncmFkZXNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuZWxHdWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvc2UtZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsR3VpZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5lbEd1aWRlTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsR3VpZGVNb2RhbCkgdGhpcy5lbEd1aWRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbE11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuZWxNdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJztcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNjZW5lLmdldFNhdmVTbmFwc2hvdCgpKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIEVudGVyL1NwYWNlIG9uIHRpdGxlIHNjcmVlblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzdGFydEFjdGlvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5lbFVwZ3JhZGVzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgICB0aGlzLmVsR3VpZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBCdWlsZCBjYXJib24gc2tlbGV0b24gc2VsZWN0b3IgYnV0dG9ucyBvbmNlXG4gICAgdGhpcy5lbFNrZWxldG9uUGlja2VyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc2tJZCBvZiBTS0VMRVRPTl9PUkRFUikge1xuICAgICAgY29uc3Qgc2sgPSBTS0VMRVRPTlNbc2tJZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3NrZWwtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LnNrZWxldG9uID0gc2tJZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHNrLnNob3J0TGFiZWw7XG4gICAgICBidG4udGl0bGUgPSBgJHtzay5uYW1lfSAoJHtzay5mb3JtdWxhfSlgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAodGhpcy5zY2VuZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLnNjZW5lLnNldEJlYWtlclNrZWxldG9uKHRoaXMuc2NlbmUuYWN0aXZlQmVha2VySWQsIHNrSWQgYXMgU2tlbGV0b25JZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxTa2VsZXRvblBpY2tlci5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5lbFRvYXN0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5lbFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzNDAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NlbmUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbENvaW5zLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NlbmUuY29pbnMpO1xuICAgIHRoaXMuZWxSZXAudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY2VuZS5yZXB1dGF0aW9uKTtcbiAgICB0aGlzLmVsQ3JhZnRlZC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjZW5lLm9yZGVyc0NvbXBsZXRlZCk7XG4gICAgdGhpcy5lbE11dGVCdG4udGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuXG4gICAgLy8gRmFpciBidXR0b25cbiAgICBpZiAodGhpcy5zY2VuZS5mYWlyQWN0aXZlKSB7XG4gICAgICB0aGlzLmVsRmFpckJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZWxGYWlyTGFiZWwudGV4dENvbnRlbnQgPSBgSGFydmVzdCBGYWlyICR7TWF0aC5jZWlsKHRoaXMuc2NlbmUuZmFpclRpbWVSZW1haW5pbmcpfXNgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsRmFpckJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZWxGYWlyTGFiZWwudGV4dENvbnRlbnQgPSAnU3RhcnQgQXV0dW1uIEZhaXInO1xuICAgIH1cblxuICAgIC8vIEFmZm9yZGFibGUgdXBncmFkZSBiYWRnZSBkb3RcbiAgICBjb25zdCBjYW5CdXlCZWFrZXIgPVxuICAgICAgKHRoaXMuc2NlbmUudXBncmFkZXMuYmVha2VyQ291bnQgPT09IDEgJiYgdGhpcy5zY2VuZS5jb2lucyA+PSA2MCkgfHxcbiAgICAgICh0aGlzLnNjZW5lLnVwZ3JhZGVzLmJlYWtlckNvdW50ID09PSAyICYmIHRoaXMuc2NlbmUuY29pbnMgPj0gMTQwKTtcbiAgICBjb25zdCBjYW5CdXlTdGlycmVyID1cbiAgICAgICh0aGlzLnNjZW5lLnVwZ3JhZGVzLnN0aXJyZXJMZXZlbCA9PT0gMCAmJiB0aGlzLnNjZW5lLmNvaW5zID49IDUwKSB8fFxuICAgICAgKHRoaXMuc2NlbmUudXBncmFkZXMuc3RpcnJlckxldmVsID09PSAxICYmIHRoaXMuc2NlbmUuY29pbnMgPj0gMTEwKTtcbiAgICBjb25zdCBjYW5CdXlJbmZ1c2VyID1cbiAgICAgICh0aGlzLnNjZW5lLnVwZ3JhZGVzLmluZnVzZXJMZXZlbCA9PT0gMCAmJiB0aGlzLnNjZW5lLmNvaW5zID49IDc1KSB8fFxuICAgICAgKHRoaXMuc2NlbmUudXBncmFkZXMuaW5mdXNlckxldmVsID09PSAxICYmIHRoaXMuc2NlbmUuY29pbnMgPj0gMTUwKTtcbiAgICB0aGlzLmVsVXBncmFkZURvdC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgY2FuQnV5QmVha2VyIHx8IGNhbkJ1eVN0aXJyZXIgfHwgY2FuQnV5SW5mdXNlcik7XG5cbiAgICAvLyBSZW5kZXIgT3JkZXJzIFJhaWxcbiAgICB0aGlzLmVsT3JkZXJzU3RhdHVzLnRleHRDb250ZW50ID0gdGhpcy5zY2VuZS5mYWlyQWN0aXZlID8gJ1J1c2ggQWN0aXZlIScgOiBgJHt0aGlzLnNjZW5lLm9yZGVycy5sZW5ndGh9IE9wZW5gO1xuICAgIHRoaXMuZWxPcmRlcnNMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBvcmRlciBvZiB0aGlzLnNjZW5lLm9yZGVycykge1xuICAgICAgY29uc3QgcmVjID0gZ2V0UmVjaXBlQnlJZChvcmRlci5yZWNpcGVJZCk7XG4gICAgICBpZiAoIXJlYykgY29udGludWU7XG4gICAgICBjb25zdCBtYXRjaGluZ0JlYWtlciA9IHRoaXMuc2NlbmUuYmVha2Vycy5maW5kKFxuICAgICAgICAoYikgPT4gYi51bmxvY2tlZCAmJiBiLm1hdGNoZWRSZWNpcGVJZCA9PT0gb3JkZXIucmVjaXBlSWRcbiAgICAgICk7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYG9yZGVyLWNhcmQke29yZGVyLmlzUnVzaE9yZGVyID8gJyBydXNoJyA6ICcnfSR7bWF0Y2hpbmdCZWFrZXIgPyAnIHJlYWR5JyA6ICcnfWA7XG5cbiAgICAgIGNvbnN0IHRvdGFsUmV3YXJkID0gTWF0aC5yb3VuZChcbiAgICAgICAgKHJlYy5yZXdhcmRDb2lucyArIG9yZGVyLmJvbnVzQ29pbnMpICogKDEgKyB0aGlzLnNjZW5lLnVwZ3JhZGVzLmluZnVzZXJMZXZlbCAqIDAuMjUpXG4gICAgICApO1xuXG4gICAgICBsZXQgaHRtbCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm9yZGVyLXRvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcmRlci1zY2VudFwiPiR7cmVjLnNjZW50TmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwib3JkZXItcmV3YXJkXCI+KyR7dG90YWxSZXdhcmR9YzwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm9yZGVyLWNoZW1cIj4ke3JlYy5jaGVtaWNhbE5hbWV9IFx1MDBCNyAke29yZGVyLmN1c3RvbWVyTmFtZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm9yZGVyLWhpbnRcIj4ke3JlYy5oaW50fTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgaWYgKG9yZGVyLmlzUnVzaE9yZGVyICYmIG9yZGVyLm1heFRpbWUgPiAwKSB7XG4gICAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKG9yZGVyLnRpbWVSZW1haW5pbmcgLyBvcmRlci5tYXhUaW1lKSAqIDEwMCkpO1xuICAgICAgICBodG1sICs9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwib3JkZXItdGltZXItdHJhY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcmRlci10aW1lci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3BjdC50b0ZpeGVkKDEpfSVcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cblxuICAgICAgaWYgKG1hdGNoaW5nQmVha2VyKSB7XG4gICAgICAgIGh0bWwgKz0gYDxkaXYgY2xhc3M9XCJvcmRlci1zZXJ2ZS10YWdcIj5UYXAgdG8gU2VydmUgKEJlYWtlciAjJHttYXRjaGluZ0JlYWtlci5pZCArIDF9KTwvZGl2PmA7XG4gICAgICB9XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICAgIGlmIChtYXRjaGluZ0JlYWtlcikge1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zZXJ2ZU9yZGVyKG9yZGVyLnVpZCwgbWF0Y2hpbmdCZWFrZXIuaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZWxPcmRlcnNMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBSaWdodCBJbnNwZWN0b3JcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnNjZW5lLmJlYWtlcnNbdGhpcy5zY2VuZS5hY3RpdmVCZWFrZXJJZF07XG4gICAgaWYgKGFjdGl2ZSkge1xuICAgICAgdGhpcy5lbEJlYWtlckxhYmVsLnRleHRDb250ZW50ID0gYEJlYWtlciAjJHthY3RpdmUuaWQgKyAxfWA7XG4gICAgICBpZiAoYWN0aXZlLnNlcGFyYXRpbmcpIHtcbiAgICAgICAgdGhpcy5lbFN0YWJpbGl0eS50ZXh0Q29udGVudCA9IGBTZXBhcmF0aW5nICR7TWF0aC5yb3VuZChhY3RpdmUuc3RhYmlsaXR5KX0lYDtcbiAgICAgICAgdGhpcy5lbFN0YWJpbGl0eS5zdHlsZS5jb2xvciA9ICcjYzk0YzI2JztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxTdGFiaWxpdHkudGV4dENvbnRlbnQgPSAnU3RhYmxlJztcbiAgICAgICAgdGhpcy5lbFN0YWJpbGl0eS5zdHlsZS5jb2xvciA9ICcjM2Y2YjRiJztcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2tCdG5zID0gdGhpcy5lbFNrZWxldG9uUGlja2VyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc2tlbC1idG4nKTtcbiAgICAgIHNrQnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LnNrZWxldG9uID09PSBhY3RpdmUuc2tlbGV0b25JZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5lbFByb3BBcm9tYS50ZXh0Q29udGVudCA9IGFjdGl2ZS5hcm9tYUxhYmVsO1xuICAgICAgdGhpcy5lbFByb3BQb2xhcml0eS50ZXh0Q29udGVudCA9IGFjdGl2ZS5wb2xhcml0eUxhYmVsO1xuICAgICAgdGhpcy5lbFByb3BQb2xhcml0eUJhci5zdHlsZS53aWR0aCA9IGAke2FjdGl2ZS5wb2xhcml0eVZhbHVlfSVgO1xuICAgICAgdGhpcy5lbFByb3BTb2x1YmlsaXR5LnRleHRDb250ZW50ID0gYWN0aXZlLnNvbHViaWxpdHlMYWJlbDtcbiAgICAgIHRoaXMuZWxQcm9wSGludC50ZXh0Q29udGVudCA9IGFjdGl2ZS5zdGF0dXNIaW50O1xuICAgIH1cblxuICAgIGlmICh0aGlzLmVsVXBncmFkZXNNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ29wZW4nKSkge1xuICAgICAgdGhpcy5yZW5kZXJVcGdyYWRlc01vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlc01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHUgPSB0aGlzLnNjZW5lLnVwZ3JhZGVzO1xuICAgIGNvbnN0IGJlYWtlckNvc3QgPSB1LmJlYWtlckNvdW50ID09PSAxID8gNjAgOiB1LmJlYWtlckNvdW50ID09PSAyID8gMTQwIDogbnVsbDtcbiAgICBjb25zdCBzdGlycmVyQ29zdCA9IHUuc3RpcnJlckxldmVsID09PSAwID8gNTAgOiB1LnN0aXJyZXJMZXZlbCA9PT0gMSA/IDExMCA6IG51bGw7XG4gICAgY29uc3QgaW5mdXNlckNvc3QgPSB1LmluZnVzZXJMZXZlbCA9PT0gMCA/IDc1IDogdS5pbmZ1c2VyTGV2ZWwgPT09IDEgPyAxNTAgOiBudWxsO1xuXG4gICAgY29uc3Qgcm93czoge1xuICAgICAga2V5OiAnYmVha2VyJyB8ICdzdGlycmVyJyB8ICdpbmZ1c2VyJztcbiAgICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgICBkZXNjOiBzdHJpbmc7XG4gICAgICBjb3N0OiBudW1iZXIgfCBudWxsO1xuICAgICAgbGV2ZWxUZXh0OiBzdHJpbmc7XG4gICAgfVtdID0gW1xuICAgICAge1xuICAgICAgICBrZXk6ICdiZWFrZXInLFxuICAgICAgICB0aXRsZTogdS5iZWFrZXJDb3VudCA8IDMgPyBgRXh0cmEgQm9yb3NpbGljYXRlIEJlYWtlciAjJHt1LmJlYWtlckNvdW50ICsgMX1gIDogJ0FsbCAzIEJlYWtlcnMgVW5sb2NrZWQnLFxuICAgICAgICBkZXNjOiAnQnJldyBtdWx0aXBsZSBvcmdhbmljIHNjZW50cyBzaW11bHRhbmVvdXNseSBvbiB5b3VyIHdvcmtiZW5jaC4nLFxuICAgICAgICBjb3N0OiBiZWFrZXJDb3N0LFxuICAgICAgICBsZXZlbFRleHQ6IGAke3UuYmVha2VyQ291bnR9IC8gM2AsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdzdGlycmVyJyxcbiAgICAgICAgdGl0bGU6ICdUdXJibyBCcmFzcyBTdGlycmVyJyxcbiAgICAgICAgZGVzYzogJ1Jlc3RvcmVzIG1vcmUgc3RhYmlsaXR5IHBlciBzd2lybCBhbmQgcmVzY3VlcyBzZXBhcmF0aW5nIGJyZXdzIGZhc3Rlci4nLFxuICAgICAgICBjb3N0OiBzdGlycmVyQ29zdCxcbiAgICAgICAgbGV2ZWxUZXh0OiBgVGllciAke3Uuc3RpcnJlckxldmVsICsgMX0gLyAzYCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtleTogJ2luZnVzZXInLFxuICAgICAgICB0aXRsZTogJ0Fyb21hdGljIEluZnVzZXIgQmVsbCcsXG4gICAgICAgIGRlc2M6ICcrMjUlIGNvaW4gcmV3YXJkcyBwZXIgdGllciBhbmQgY2FsbWVyLCBzbG93ZXItc2VwYXJhdGluZyBtaXh0dXJlcy4nLFxuICAgICAgICBjb3N0OiBpbmZ1c2VyQ29zdCxcbiAgICAgICAgbGV2ZWxUZXh0OiBgVGllciAke3UuaW5mdXNlckxldmVsICsgMX0gLyAzYCxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIHRoaXMuZWxVcGdyYWRlTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHJvdyBvZiByb3dzKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAndXBncmFkZS1yb3cnO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gcm93LmNvc3QgIT09IG51bGwgJiYgdGhpcy5zY2VuZS5jb2lucyA+PSByb3cuY29zdDtcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWluZm9cIj5cbiAgICAgICAgICA8aDM+JHtyb3cudGl0bGV9IDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6IzVhNDYzNDtcIj4oJHtyb3cubGV2ZWxUZXh0fSk8L3NwYW4+PC9oMz5cbiAgICAgICAgICA8cD4ke3Jvdy5kZXNjfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBidG4tYm90YW5pY2FsJHtjYW5BZmZvcmQgPyAnIHByaW1hcnknIDogJyd9YDtcbiAgICAgIGlmIChyb3cuY29zdCA9PT0gbnVsbCkge1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSAnTWF4ZWQnO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICBidG4uc3R5bGUub3BhY2l0eSA9ICcwLjYnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gYCR7cm93LmNvc3R9IENvaW5zYDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gIWNhbkFmZm9yZDtcbiAgICAgICAgaWYgKCFjYW5BZmZvcmQpIGJ0bi5zdHlsZS5vcGFjaXR5ID0gJzAuNic7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNjZW5lLmJ1eVVwZ3JhZGUocm93LmtleSk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJVcGdyYWRlc01vZGFsKCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZGl2LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLmVsVXBncmFkZUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDVW5CLE1BQU0sWUFBcUM7QUFBQSxJQUN6QyxPQUFPO0FBQUEsSUFDUCxRQUFRO0FBQUEsSUFDUixlQUFlO0FBQUEsSUFDZixZQUFZO0FBQUEsSUFDWixZQUFZO0FBQUEsSUFDWixZQUFZO0FBQUEsSUFDWixTQUFTO0FBQUEsSUFDVCxXQUFXO0FBQUEsRUFDYjtBQUVPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCLE1BQTJCO0FBQUEsSUFDM0IsVUFBVSxvQkFBSSxJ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
