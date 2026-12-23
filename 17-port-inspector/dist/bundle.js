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

  // ../tmp/pf-build-phaser-shim-sxEzL4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-sxEzL4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var PortAudio = class {
    scene;
    bgm = null;
    muted = false;
    startedBgm = false;
    constructor(scene) {
      this.scene = scene;
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm() {
      const soundMgr = this.scene.sound;
      if (!soundMgr) return;
      if ("context" in soundMgr && soundMgr.context && soundMgr.context.state === "suspended") {
        soundMgr.context.resume().catch(() => {
        });
      }
      if (this.startedBgm) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      if (!this.scene.cache.audio.exists("bgm_port")) return;
      this.startedBgm = true;
      this.bgm = soundMgr.add("bgm_port", {
        loop: true,
        volume: this.muted ? 0 : 0.28
      });
      if (!this.muted) {
        this.bgm.play();
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (this.bgm) {
        if (this.muted) {
          this.bgm.pause();
        } else if (this.bgm.isPaused) {
          this.bgm.resume();
        } else if (!this.bgm.isPlaying) {
          this.bgm.play();
        }
      }
      return this.muted;
    }
    play(key, volume = 0.65) {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
      this.startedBgm = false;
    }
  };

  // src/data/compounds.ts
  var UPGRADE_CATALOG = [
    {
      key: "tabTransition",
      name: "Transition Metal Tab",
      cost: 120,
      description: "Auto-pins Roman numeral charge-balancing hints on transition metal crates."
    },
    {
      key: "tabPolyatomic",
      name: "Anion Ending Tab",
      cost: 120,
      description: "Auto-pins -ide / -ate / -ite ion hints on polyatomic & simple ionic crates."
    },
    {
      key: "tabCovalent",
      name: "Greek Prefix Tab",
      cost: 120,
      description: "Auto-pins mono- through hexa- prefix reminders on molecular crates."
    },
    {
      key: "conveyorBrakes",
      name: "Brass Belt Brakes",
      cost: 160,
      description: "Reduces conveyor belt speed by 20% for calmer crate inspection."
    },
    {
      key: "gullWhistle",
      name: "Harbor Gull Whistle",
      cost: 150,
      description: "Keeps sooty gulls away twice as long between visits."
    }
  ];
  var COMPOUND_BANK = [
    // =========================================================================
    // 1. TRANSITION METAL IONIC COMPOUNDS (Roman Numerals) — 16 compounds
    // =========================================================================
    {
      id: "fe2o3",
      formula: "Fe\u2082O\u2083",
      correctName: "Iron(III) oxide",
      category: "transition",
      wrongNames: ["Iron(II) oxide", "Diiron trioxide", "Iron oxide"],
      ruleHint: "3 O\xB2\u207B = -6 total, so 2 Fe must each be +3 \u2192 Iron(III) oxide."
    },
    {
      id: "feo",
      formula: "FeO",
      correctName: "Iron(II) oxide",
      category: "transition",
      wrongNames: ["Iron(III) oxide", "Iron(I) oxide", "Iron monoxide"],
      ruleHint: "O is 2\u207B, so 1 Fe balances at +2 \u2192 Iron(II) oxide."
    },
    {
      id: "fecl3",
      formula: "FeCl\u2083",
      correctName: "Iron(III) chloride",
      category: "transition",
      wrongNames: ["Iron(II) chloride", "Iron trichloride", "Iron(III) chlorate"],
      ruleHint: "3 Cl\u207B = -3 total, so Fe is +3 \u2192 Iron(III) chloride."
    },
    {
      id: "feso4",
      formula: "FeSO\u2084",
      correctName: "Iron(II) sulfate",
      category: "transition",
      wrongNames: ["Iron(III) sulfate", "Iron(II) sulfite", "Iron(IV) sulfate"],
      ruleHint: "SO\u2084\xB2\u207B has a -2 charge, so Fe is +2 \u2192 Iron(II) sulfate."
    },
    {
      id: "cuso4",
      formula: "CuSO\u2084",
      correctName: "Copper(II) sulfate",
      category: "transition",
      wrongNames: ["Copper(I) sulfate", "Copper(II) sulfite", "Copper(IV) sulfate"],
      ruleHint: "Sulfate (SO\u2084\xB2\u207B) is -2, so Cu is +2 \u2192 Copper(II) sulfate."
    },
    {
      id: "cu2o",
      formula: "Cu\u2082O",
      correctName: "Copper(I) oxide",
      category: "transition",
      wrongNames: ["Copper(II) oxide", "Dicopper monoxide", "Copper oxide"],
      ruleHint: "O\xB2\u207B is -2, split across 2 Cu atoms gives +1 each \u2192 Copper(I) oxide."
    },
    {
      id: "cuno3_2",
      formula: "Cu(NO\u2083)\u2082",
      correctName: "Copper(II) nitrate",
      category: "transition",
      wrongNames: ["Copper(I) nitrate", "Copper(II) nitrite", "Copper dinitrate"],
      ruleHint: "Two NO\u2083\u207B ions total -2, so Cu is +2 \u2192 Copper(II) nitrate."
    },
    {
      id: "pbcl2",
      formula: "PbCl\u2082",
      correctName: "Lead(II) chloride",
      category: "transition",
      wrongNames: ["Lead(IV) chloride", "Lead dichloride", "Lead(I) chloride"],
      ruleHint: "2 Cl\u207B = -2, so Pb is +2 \u2192 Lead(II) chloride."
    },
    {
      id: "pbo2",
      formula: "PbO\u2082",
      correctName: "Lead(IV) oxide",
      category: "transition",
      wrongNames: ["Lead(II) oxide", "Lead dioxide", "Lead(III) oxide"],
      ruleHint: "2 O\xB2\u207B = -4, so Pb must be +4 \u2192 Lead(IV) oxide."
    },
    {
      id: "snf2",
      formula: "SnF\u2082",
      correctName: "Tin(II) fluoride",
      category: "transition",
      wrongNames: ["Tin(IV) fluoride", "Tin difluoride", "Tin(I) fluoride"],
      ruleHint: "2 F\u207B = -2, so Sn is +2 \u2192 Tin(II) fluoride."
    },
    {
      id: "sncl4",
      formula: "SnCl\u2084",
      correctName: "Tin(IV) chloride",
      category: "transition",
      wrongNames: ["Tin(II) chloride", "Tin tetrachloride", "Tin(IV) chlorate"],
      ruleHint: "4 Cl\u207B = -4, so Sn is +4 \u2192 Tin(IV) chloride."
    },
    {
      id: "cono3_2",
      formula: "Co(NO\u2083)\u2082",
      correctName: "Cobalt(II) nitrate",
      category: "transition",
      wrongNames: ["Cobalt(III) nitrate", "Cobalt(II) nitrite", "Cobalt dinitrate"],
      ruleHint: "Two NO\u2083\u207B = -2, so Co is +2 \u2192 Cobalt(II) nitrate."
    },
    {
      id: "cr2o3",
      formula: "Cr\u2082O\u2083",
      correctName: "Chromium(III) oxide",
      category: "transition",
      wrongNames: ["Chromium(II) oxide", "Dichromium trioxide", "Chromium(VI) oxide"],
      ruleHint: "3 O\xB2\u207B = -6 across 2 Cr \u2192 +3 each \u2192 Chromium(III) oxide."
    },
    {
      id: "mno2",
      formula: "MnO\u2082",
      correctName: "Manganese(IV) oxide",
      category: "transition",
      wrongNames: ["Manganese(II) oxide", "Manganese dioxide", "Magnesium(IV) oxide"],
      ruleHint: "2 O\xB2\u207B = -4, so Mn is +4 \u2192 Manganese(IV) oxide."
    },
    {
      id: "niso3",
      formula: "NiSO\u2083",
      correctName: "Nickel(II) sulfite",
      category: "transition",
      wrongNames: ["Nickel(II) sulfate", "Nickel(III) sulfite", "Nickel(II) sulfide"],
      ruleHint: "SO\u2083\xB2\u207B is sulfite (-2), balancing Ni at +2 \u2192 Nickel(II) sulfite."
    },
    {
      id: "aucl3",
      formula: "AuCl\u2083",
      correctName: "Gold(III) chloride",
      category: "transition",
      wrongNames: ["Gold(I) chloride", "Gold trichloride", "Silver(III) chloride"],
      ruleHint: "3 Cl\u207B = -3, so Au is +3 \u2192 Gold(III) chloride."
    },
    // =========================================================================
    // 2. POLYATOMIC & SIMPLE IONIC (-ide, -ate, -ite) — 16 compounds
    // =========================================================================
    {
      id: "nano3",
      formula: "NaNO\u2083",
      correctName: "Sodium nitrate",
      category: "polyatomic",
      wrongNames: ["Sodium nitrite", "Sodium nitride", "Sodium(I) nitrate"],
      ruleHint: "NO\u2083\u207B is nitrate (-ate has more oxygen than NO\u2082\u207B nitrite)."
    },
    {
      id: "nano2",
      formula: "NaNO\u2082",
      correctName: "Sodium nitrite",
      category: "polyatomic",
      wrongNames: ["Sodium nitrate", "Sodium nitride", "Sodium dinitride"],
      ruleHint: "NO\u2082\u207B is nitrite (-ite has one fewer oxygen than NO\u2083\u207B nitrate)."
    },
    {
      id: "na3n",
      formula: "Na\u2083N",
      correctName: "Sodium nitride",
      category: "polyatomic",
      wrongNames: ["Sodium nitrate", "Sodium nitrite", "Trisodium nitride"],
      ruleHint: "Monatomic N\xB3\u207B ends in -ide; ionic names omit Greek prefixes."
    },
    {
      id: "caco3",
      formula: "CaCO\u2083",
      correctName: "Calcium carbonate",
      category: "polyatomic",
      wrongNames: ["Calcium carbide", "Calcium carbonite", "Calcium(II) carbonate"],
      ruleHint: "CO\u2083\xB2\u207B is carbonate; Group 2 Ca needs no Roman numeral."
    },
    {
      id: "k2so4",
      formula: "K\u2082SO\u2084",
      correctName: "Potassium sulfate",
      category: "polyatomic",
      wrongNames: ["Potassium sulfite", "Potassium sulfide", "Dipotassium sulfate"],
      ruleHint: "SO\u2084\xB2\u207B is sulfate (-ate); ionic compounds do not use di-."
    },
    {
      id: "k2so3",
      formula: "K\u2082SO\u2083",
      correctName: "Potassium sulfite",
      category: "polyatomic",
      wrongNames: ["Potassium sulfate", "Potassium sulfide", "Dipotassium sulfite"],
      ruleHint: "SO\u2083\xB2\u207B is sulfite (one fewer oxygen than SO\u2084\xB2\u207B sulfate)."
    },
    {
      id: "k2s",
      formula: "K\u2082S",
      correctName: "Potassium sulfide",
      category: "polyatomic",
      wrongNames: ["Potassium sulfate", "Potassium sulfite", "Dipotassium sulfide"],
      ruleHint: "Single-element anion S\xB2\u207B ends in -ide \u2192 Potassium sulfide."
    },
    {
      id: "mgoh2",
      formula: "Mg(OH)\u2082",
      correctName: "Magnesium hydroxide",
      category: "polyatomic",
      wrongNames: ["Magnesium oxide", "Magnesium dihydroxide", "Manganese hydroxide"],
      ruleHint: "OH\u207B is hydroxide; no Greek prefix on ionic compounds."
    },
    {
      id: "al2s3",
      formula: "Al\u2082S\u2083",
      correctName: "Aluminum sulfide",
      category: "polyatomic",
      wrongNames: ["Dialuminum trisulfide", "Aluminum sulfate", "Aluminum(III) sulfide"],
      ruleHint: "Al\xB3\u207A has a fixed charge and S\xB2\u207B ends in -ide \u2192 Aluminum sulfide."
    },
    {
      id: "alpo4",
      formula: "AlPO\u2084",
      correctName: "Aluminum phosphate",
      category: "polyatomic",
      wrongNames: ["Aluminum phosphite", "Aluminum phosphide", "Aluminum(III) phosphate"],
      ruleHint: "PO\u2084\xB3\u207B is phosphate; Al\xB3\u207A is fixed-charge (no Roman numeral)."
    },
    {
      id: "nh4cl",
      formula: "NH\u2084Cl",
      correctName: "Ammonium chloride",
      category: "polyatomic",
      wrongNames: ["Ammonium chlorate", "Ammonia chloride", "Nitrogen chloride"],
      ruleHint: "NH\u2084\u207A is the ammonium cation; Cl\u207B is chloride."
    },
    {
      id: "naclo3",
      formula: "NaClO\u2083",
      correctName: "Sodium chlorate",
      category: "polyatomic",
      wrongNames: ["Sodium chlorite", "Sodium chloride", "Sodium perchlorate"],
      ruleHint: "ClO\u2083\u207B is chlorate (3 oxygens); ClO\u2082\u207B is chlorite."
    },
    {
      id: "naclo2",
      formula: "NaClO\u2082",
      correctName: "Sodium chlorite",
      category: "polyatomic",
      wrongNames: ["Sodium chlorate", "Sodium chloride", "Sodium hypochlorite"],
      ruleHint: "ClO\u2082\u207B is chlorite (one fewer oxygen than ClO\u2083\u207B chlorate)."
    },
    {
      id: "bano3_2",
      formula: "Ba(NO\u2083)\u2082",
      correctName: "Barium nitrate",
      category: "polyatomic",
      wrongNames: ["Barium nitrite", "Barium dinitrate", "Barium(II) nitrate"],
      ruleHint: "NO\u2083\u207B is nitrate; Group 2 Ba uses no Roman numeral or prefix."
    },
    {
      id: "li3po4",
      formula: "Li\u2083PO\u2084",
      correctName: "Lithium phosphate",
      category: "polyatomic",
      wrongNames: ["Lithium phosphide", "Trilithium phosphate", "Lithium phosphite"],
      ruleHint: "PO\u2084\xB3\u207B is phosphate; ionic compounds omit Greek prefixes."
    },
    {
      id: "caso4",
      formula: "CaSO\u2084",
      correctName: "Calcium sulfate",
      category: "polyatomic",
      wrongNames: ["Calcium sulfite", "Calcium sulfide", "Calcium(II) sulfate"],
      ruleHint: "SO\u2084\xB2\u207B is sulfate; Group 2 Ca has a fixed +2 charge."
    },
    // =========================================================================
    // 3. MOLECULAR / COVALENT COMPOUNDS (Greek Prefixes) — 16 compounds
    // =========================================================================
    {
      id: "co2",
      formula: "CO\u2082",
      correctName: "Carbon dioxide",
      category: "covalent",
      wrongNames: ["Monocarbon dioxide", "Carbon oxide", "Carbon(IV) oxide"],
      ruleHint: "Omit mono- on the first element; 2 O \u2192 dioxide."
    },
    {
      id: "co",
      formula: "CO",
      correctName: "Carbon monoxide",
      category: "covalent",
      wrongNames: ["Carbon oxide", "Monocarbon monoxide", "Carbon dioxide"],
      ruleHint: "Use mono- on the second element (monoxide), not the first."
    },
    {
      id: "n2o4",
      formula: "N\u2082O\u2084",
      correctName: "Dinitrogen tetroxide",
      category: "covalent",
      wrongNames: ["Nitrogen tetroxide", "Dinitrogen oxide", "Nitrogen(IV) oxide"],
      ruleHint: "2 N = dinitrogen, 4 O = tetroxide (drop a before oxide)."
    },
    {
      id: "sf6",
      formula: "SF\u2086",
      correctName: "Sulfur hexafluoride",
      category: "covalent",
      wrongNames: ["Sulfur pentafluoride", "Monosulfur hexafluoride", "Sulfur(VI) fluoride"],
      ruleHint: "6 F = hexafluoride; omit mono- on the first element."
    },
    {
      id: "pcl5",
      formula: "PCl\u2085",
      correctName: "Phosphorus pentachloride",
      category: "covalent",
      wrongNames: ["Phosphorus tetrachloride", "Phosphorus(V) chloride", "Phosphorus chloride"],
      ruleHint: "Nonmetal + nonmetal uses Greek prefixes: 5 Cl = pentachloride."
    },
    {
      id: "so3",
      formula: "SO\u2083",
      correctName: "Sulfur trioxide",
      category: "covalent",
      wrongNames: ["Sulfite", "Sulfur(VI) oxide", "Monosulfur trioxide"],
      ruleHint: "Neutral covalent SO\u2083 is Sulfur trioxide (not the SO\u2083\xB2\u207B ion)."
    },
    {
      id: "so2",
      formula: "SO\u2082",
      correctName: "Sulfur dioxide",
      category: "covalent",
      wrongNames: ["Sulfur oxide", "Sulfur(IV) oxide", "Disulfur oxide"],
      ruleHint: "1 S (no mono-) + 2 O (dioxide) \u2192 Sulfur dioxide."
    },
    {
      id: "n2o",
      formula: "N\u2082O",
      correctName: "Dinitrogen monoxide",
      category: "covalent",
      wrongNames: ["Nitrogen monoxide", "Dinitrogen oxide", "Nitrogen dioxide"],
      ruleHint: "2 N = dinitrogen, 1 O = monoxide \u2192 Dinitrogen monoxide."
    },
    {
      id: "no2",
      formula: "NO\u2082",
      correctName: "Nitrogen dioxide",
      category: "covalent",
      wrongNames: ["Nitrite", "Mononitrogen dioxide", "Dinitrogen oxide"],
      ruleHint: "Neutral covalent NO\u2082 is Nitrogen dioxide (not NO\u2082\u207B nitrite)."
    },
    {
      id: "ccl4",
      formula: "CCl\u2084",
      correctName: "Carbon tetrachloride",
      category: "covalent",
      wrongNames: ["Carbon chloride", "Carbon trichloride", "Carbon(IV) chloride"],
      ruleHint: "4 Cl = tetrachloride; covalent compounds never use Roman numerals."
    },
    {
      id: "bf3",
      formula: "BF\u2083",
      correctName: "Boron trifluoride",
      category: "covalent",
      wrongNames: ["Boron fluoride", "Monoboron trifluoride", "Boron(III) fluoride"],
      ruleHint: "3 F = trifluoride; omit mono- on the first element."
    },
    {
      id: "sio2",
      formula: "SiO\u2082",
      correctName: "Silicon dioxide",
      category: "covalent",
      wrongNames: ["Silicon oxide", "Silicon(IV) oxide", "Disilicon oxide"],
      ruleHint: "1 Si + 2 O \u2192 Silicon dioxide."
    },
    {
      id: "cs2",
      formula: "CS\u2082",
      correctName: "Carbon disulfide",
      category: "covalent",
      wrongNames: ["Carbon sulfide", "Carbon(IV) sulfide", "Monocarbon disulfide"],
      ruleHint: "2 S = disulfide \u2192 Carbon disulfide."
    },
    {
      id: "pcl3",
      formula: "PCl\u2083",
      correctName: "Phosphorus trichloride",
      category: "covalent",
      wrongNames: ["Phosphorus chloride", "Phosphorus(III) chloride", "Phosphorus tetrachloride"],
      ruleHint: "3 Cl = trichloride \u2192 Phosphorus trichloride."
    },
    {
      id: "n2o5",
      formula: "N\u2082O\u2085",
      correctName: "Dinitrogen pentoxide",
      category: "covalent",
      wrongNames: ["Nitrogen pentoxide", "Dinitrogen tetroxide", "Nitrogen(V) oxide"],
      ruleHint: "2 N = dinitrogen, 5 O = pentoxide \u2192 Dinitrogen pentoxide."
    },
    {
      id: "sf4",
      formula: "SF\u2084",
      correctName: "Sulfur tetrafluoride",
      category: "covalent",
      wrongNames: ["Sulfur hexafluoride", "Sulfur(IV) fluoride", "Sulfur trifluoride"],
      ruleHint: "4 F = tetrafluoride \u2192 Sulfur tetrafluoride."
    }
  ];
  function getShiftConfig(shift) {
    const s = Math.max(1, shift);
    return {
      shift: s,
      cratesTarget: Math.min(12, 5 + s),
      beltSpeedPxPerSec: Math.min(82, 42 + (s - 1) * 7),
      spawnIntervalSec: Math.max(3.6, 5.8 - (s - 1) * 0.38),
      crateStabilitySec: Math.max(13, 21 - (s - 1) * 1.1),
      mislabelChance: Math.min(0.68, 0.52 + (s - 1) * 0.04),
      vipChance: s === 1 ? 0.18 : Math.min(0.32, 0.22 + (s - 1) * 0.03),
      gullIntervalSec: Math.max(9, 17 - (s - 1) * 1.6)
    };
  }

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memoryStore.set(key, value);
    }
  }
  async function loadBestScore() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const val = await Promise.race([
          storage.get("port_inspector_best_score", 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
      } catch {
        return 0;
      }
    }
    const raw = safeLocalGet("port_inspector_best_score");
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  }
  async function saveBestScore(score) {
    const clean = Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set("port_inspector_best_score", clean);
        return;
      } catch {
      }
    }
    safeLocalSet("port_inspector_best_score", String(clean));
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      try {
        return storage.onAutoSave(getSnapshot, { intervalMs: 12e3 });
      } catch {
        return () => {
        };
      }
    }
    return () => {
    };
  }
  function vibrateLight(ms = 14) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }

  // src/ui/overlays.ts
  var HANDBOOK_HTML = {
    transition: `
    <h3>Transition Metal Ionic Compounds (Roman Numerals)</h3>
    <p>Transition metals (and tin/lead) can form more than one positive ion. Use a <strong>Roman numeral in parentheses</strong> to show the metal's exact charge\u2014never use Greek prefixes.</p>
    <table class="handbook-table">
      <thead><tr><th>Formula</th><th>Charge Balance</th><th>Systematic Name</th></tr></thead>
      <tbody>
        <tr><td class="mono">FeO</td><td>O is 2&minus;, so Fe is 2+</td><td>Iron(II) oxide</td></tr>
        <tr><td class="mono">Fe\u2082O\u2083</td><td>3 O\xB2&minus; = &minus;6 &rarr; 2 Fe\xB3+</td><td>Iron(III) oxide</td></tr>
        <tr><td class="mono">CuSO\u2084</td><td>SO\u2084\xB2&minus; is 2&minus;, so Cu is 2+</td><td>Copper(II) sulfate</td></tr>
        <tr><td class="mono">PbO\u2082</td><td>2 O\xB2&minus; = &minus;4, so Pb is 4+</td><td>Lead(IV) oxide</td></tr>
      </tbody>
    </table>
  `,
    polyatomic: `
    <h3>Anion Endings: -ide, -ate, and -ite</h3>
    <p>Single-element nonmetal anions end in <strong>-ide</strong>. Polyatomic oxyanions end in <strong>-ate</strong> (more oxygen) or <strong>-ite</strong> (one fewer oxygen). Group 1, Group 2, and Al\xB3+ never use Roman numerals or Greek prefixes.</p>
    <table class="handbook-table">
      <thead><tr><th>Anion</th><th>Name</th><th>Example</th></tr></thead>
      <tbody>
        <tr><td class="mono">N\xB3&minus; / S\xB2&minus; / Cl&minus;</td><td>nitride / sulfide / chloride</td><td>Na\u2083N &rarr; Sodium nitride</td></tr>
        <tr><td class="mono">NO\u2083&minus; / NO\u2082&minus;</td><td>nitrate / nitrite</td><td>NaNO\u2083 &rarr; Sodium nitrate</td></tr>
        <tr><td class="mono">SO\u2084\xB2&minus; / SO\u2083\xB2&minus;</td><td>sulfate / sulfite</td><td>K\u2082SO\u2083 &rarr; Potassium sulfite</td></tr>
        <tr><td class="mono">ClO\u2083&minus; / ClO\u2082&minus;</td><td>chlorate / chlorite</td><td>NaClO\u2083 &rarr; Sodium chlorate</td></tr>
        <tr><td class="mono">CO\u2083\xB2&minus; / PO\u2084\xB3&minus; / OH&minus;</td><td>carbonate / phosphate / hydroxide</td><td>CaCO\u2083 &rarr; Calcium carbonate</td></tr>
      </tbody>
    </table>
  `,
    covalent: `
    <h3>Molecular / Covalent Compounds (Greek Prefixes)</h3>
    <p>When <strong>two nonmetals</strong> bond, use Greek prefixes for atom counts and end the second element in <strong>-ide</strong>. Omit <em>mono-</em> on the first element, and drop trailing <em>a/o</em> before <em>oxide</em> (e.g., <em>monoxide</em>, <em>tetroxide</em>).</p>
    <table class="handbook-table">
      <thead><tr><th>Count</th><th>Prefix</th><th>Example</th></tr></thead>
      <tbody>
        <tr><td class="mono">1 / 2</td><td>mono- / di-</td><td>CO &rarr; Carbon monoxide &bull; CO\u2082 &rarr; Carbon dioxide</td></tr>
        <tr><td class="mono">3 / 4</td><td>tri- / tetra-</td><td>SO\u2083 &rarr; Sulfur trioxide &bull; N\u2082O\u2084 &rarr; Dinitrogen tetroxide</td></tr>
        <tr><td class="mono">5 / 6</td><td>penta- / hexa-</td><td>PCl\u2085 &rarr; Phosphorus pentachloride &bull; SF\u2086 &rarr; Sulfur hexafluoride</td></tr>
      </tbody>
    </table>
  `
  };
  var PortOverlays = class {
    cb;
    titleEl;
    titleBestEl;
    relabelEl;
    relabelFormulaEl;
    relabelHintEl;
    relabelChoicesEl;
    handbookEl;
    handbookContentEl;
    handbookTabs;
    shiftEl;
    shiftKickerEl;
    shiftScoreEl;
    shiftAccEl;
    shiftClearedEl;
    shiftCreditsEl;
    upgradeListEl;
    gameOverEl;
    goReasonEl;
    goScoreEl;
    goBestEl;
    goShiftsEl;
    goAccEl;
    currentChoices = [];
    activeHandbookTab = "transition";
    constructor(callbacks) {
      this.cb = callbacks;
      this.titleEl = document.getElementById("title-overlay");
      this.titleBestEl = document.getElementById("title-best-score");
      this.relabelEl = document.getElementById("relabel-overlay");
      this.relabelFormulaEl = document.getElementById("relabel-formula");
      this.relabelHintEl = document.getElementById("relabel-hint");
      this.relabelChoicesEl = document.getElementById("relabel-choices");
      this.handbookEl = document.getElementById("handbook-overlay");
      this.handbookContentEl = document.getElementById("handbook-content");
      this.handbookTabs = Array.from(document.querySelectorAll(".handbook-tab"));
      this.shiftEl = document.getElementById("shift-overlay");
      this.shiftKickerEl = document.getElementById("shift-kicker");
      this.shiftScoreEl = document.getElementById("shift-score");
      this.shiftAccEl = document.getElementById("shift-accuracy");
      this.shiftClearedEl = document.getElementById("shift-cleared");
      this.shiftCreditsEl = document.getElementById("shift-credits");
      this.upgradeListEl = document.getElementById("upgrade-list");
      this.gameOverEl = document.getElementById("gameover-overlay");
      this.goReasonEl = document.getElementById("gameover-reason");
      this.goScoreEl = document.getElementById("go-score");
      this.goBestEl = document.getElementById("go-best");
      this.goShiftsEl = document.getElementById("go-shifts");
      this.goAccEl = document.getElementById("go-accuracy");
      this.bindEvents();
      this.renderHandbookTab("transition");
    }
    bindEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.cb.onStartGame();
      });
      document.getElementById("btn-title-handbook")?.addEventListener("click", () => {
        this.cb.onOpenHandbook();
      });
      document.getElementById("btn-relabel-close")?.addEventListener("click", () => {
        this.cb.onCloseRelabel();
      });
      document.getElementById("btn-handbook-close")?.addEventListener("click", () => {
        this.cb.onCloseHandbook();
      });
      document.getElementById("btn-next-shift")?.addEventListener("click", () => {
        this.cb.onNextShift();
      });
      document.getElementById("btn-restart-game")?.addEventListener("click", () => {
        this.cb.onRestartGame();
      });
      document.getElementById("btn-go-handbook")?.addEventListener("click", () => {
        this.cb.onOpenHandbook();
      });
      for (const tabBtn of this.handbookTabs) {
        tabBtn.addEventListener("click", () => {
          const tab = tabBtn.dataset.tab || "transition";
          this.renderHandbookTab(tab);
          this.cb.onTabFlip();
        });
      }
    }
    setBestScore(best) {
      this.titleBestEl.textContent = `Best Record: ${best.toLocaleString()} pts`;
    }
    showTitle(best) {
      this.setBestScore(best);
      this.titleEl.classList.remove("hidden");
      this.relabelEl.classList.add("hidden");
      this.shiftEl.classList.add("hidden");
      this.gameOverEl.classList.add("hidden");
    }
    hideAllModals() {
      this.titleEl.classList.add("hidden");
      this.relabelEl.classList.add("hidden");
      this.handbookEl.classList.add("hidden");
      this.shiftEl.classList.add("hidden");
      this.gameOverEl.classList.add("hidden");
    }
    showRelabel(formula, choices, ruleHint) {
      this.currentChoices = [...choices];
      this.relabelFormulaEl.textContent = formula;
      if (ruleHint) {
        this.relabelHintEl.textContent = `Quick-Ref Tab: ${ruleHint}`;
        this.relabelHintEl.classList.remove("hidden");
      } else {
        this.relabelHintEl.classList.add("hidden");
      }
      this.relabelChoicesEl.innerHTML = "";
      choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "relabel-choice";
        btn.innerHTML = `<span class="choice-key">${idx + 1}</span><span>${choice}</span>`;
        btn.addEventListener("click", () => {
          const ok = this.cb.onSelectRelabel(choice);
          if (!ok) {
            btn.classList.add("wrong-shake");
            setTimeout(() => btn.classList.remove("wrong-shake"), 380);
          }
        });
        this.relabelChoicesEl.appendChild(btn);
      });
      this.relabelEl.classList.remove("hidden");
    }
    triggerRelabelChoiceByIndex(index) {
      if (this.relabelEl.classList.contains("hidden")) return;
      if (index < 0 || index >= this.currentChoices.length) return;
      const buttons = this.relabelChoicesEl.querySelectorAll(".relabel-choice");
      buttons[index]?.click();
    }
    hideRelabel() {
      this.relabelEl.classList.add("hidden");
      this.currentChoices = [];
    }
    isRelabelOpen() {
      return !this.relabelEl.classList.contains("hidden");
    }
    showHandbook(tab) {
      if (tab) {
        this.renderHandbookTab(tab);
      }
      this.handbookEl.classList.remove("hidden");
    }
    hideHandbook() {
      this.handbookEl.classList.add("hidden");
    }
    isHandbookOpen() {
      return !this.handbookEl.classList.contains("hidden");
    }
    renderHandbookTab(tab) {
      this.activeHandbookTab = tab;
      for (const btn of this.handbookTabs) {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      }
      this.handbookContentEl.innerHTML = HANDBOOK_HTML[this.activeHandbookTab];
    }
    showShiftSummary(data) {
      this.relabelEl.classList.add("hidden");
      this.handbookEl.classList.add("hidden");
      this.shiftKickerEl.textContent = `Shift ${data.shift} Cleared`;
      this.shiftScoreEl.textContent = String(data.score);
      this.shiftAccEl.textContent = `${data.accuracy}%`;
      this.shiftClearedEl.textContent = String(data.cleared);
      this.shiftCreditsEl.textContent = `${data.credits} cr`;
      this.upgradeListEl.innerHTML = "";
      for (const upg of UPGRADE_CATALOG) {
        const owned = data.upgrades[upg.key];
        const canAfford = data.credits >= upg.cost;
        const card = document.createElement("div");
        card.className = `upgrade-card${owned ? " owned" : ""}`;
        card.innerHTML = `
        <div>
          <div class="upgrade-name">${upg.name}</div>
          <div class="upgrade-desc">${upg.description}</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `upgrade-btn${owned ? " owned-btn" : ""}`;
        if (owned) {
          btn.textContent = "UNLOCKED";
          btn.disabled = true;
        } else {
          btn.textContent = `UNLOCK (${upg.cost} cr)`;
          btn.disabled = !canAfford;
          btn.addEventListener("click", () => this.cb.onBuyUpgrade(upg.key));
        }
        card.appendChild(btn);
        this.upgradeListEl.appendChild(card);
      }
      this.shiftEl.classList.remove("hidden");
    }
    hideShiftSummary() {
      this.shiftEl.classList.add("hidden");
    }
    showGameOver(data) {
      this.relabelEl.classList.add("hidden");
      this.handbookEl.classList.add("hidden");
      this.shiftEl.classList.add("hidden");
      this.goReasonEl.textContent = data.reason;
      this.goScoreEl.textContent = String(data.score);
      this.goBestEl.textContent = String(data.bestScore);
      this.goShiftsEl.textContent = String(data.shift);
      this.goAccEl.textContent = `${data.accuracy}%`;
      this.gameOverEl.classList.remove("hidden");
    }
  };

  // src/scenes/DeskScene.ts
  var VAPOR_COLORS = {
    transition: 14253366,
    polyatomic: 6993260,
    covalent: 6793161
  };
  var DeskScene = class extends import_phaser.default.Scene {
    audio;
    overlays;
    deskBg;
    conveyorBelt;
    inspectionZoneGfx;
    hudBarGfx;
    hudShiftText;
    hudProgressText;
    hudScoreText;
    hudStreakText;
    hudLivesText;
    muteBtn;
    muteBtnText;
    handbookProp;
    handbookBadge;
    stampProp;
    stampHomeX = 0;
    stampHomeY = 0;
    btnStamp;
    btnRelabel;
    btnReroute;
    toastContainer;
    toastBg;
    toastText;
    toastTimer = 0;
    vipBanner;
    vipBannerText;
    // Game state
    screenMode = "title";
    paused = false;
    score = 0;
    bestScore = 0;
    credits = 0;
    lives = 3;
    maxLives = 3;
    shift = 1;
    streak = 0;
    cratesClearedInShift = 0;
    cratesTargetInShift = 6;
    totalInspected = 0;
    totalCorrect = 0;
    totalMistakes = 0;
    shiftCleared = 0;
    shiftMistakes = 0;
    upgrades = {
      tabTransition: false,
      tabPolyatomic: false,
      tabCovalent: false,
      conveyorBrakes: false,
      gullWhistle: false
    };
    crates = [];
    nextCrateId = 1;
    selectedCrateId = null;
    spawnTimer = 0;
    gullTimer = 10;
    recentCompoundIds = [];
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    beltY = 360;
    beltHeight = 200;
    crateDisplaySize = 196;
    unsubscribeAutoSave = null;
    onResizeBound;
    constructor() {
      super({ key: "DeskScene" });
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("conveyor_belt", "assets/backgrounds/conveyor_belt.png");
      this.load.image("crate_standard", "assets/sprites/crate_standard.png");
      this.load.image("crate_vip", "assets/sprites/crate_vip.png");
      this.load.image("rubber_stamp", "assets/sprites/rubber_stamp.png");
      this.load.image("sooty_gull", "assets/sprites/sooty_gull.png");
      this.load.image("handbook", "assets/sprites/handbook.png");
      this.load.audio("bgm_port", "assets/audio/port_theme.mp3");
      this.load.audio("sfx_stamp", "assets/audio/stamp.wav");
      this.load.audio("sfx_correct", "assets/audio/correct.wav");
      this.load.audio("sfx_wrong", "assets/audio/wrong.wav");
      this.load.audio("sfx_hiss", "assets/audio/hiss.wav");
      this.load.audio("sfx_gull", "assets/audio/gull.wav");
      this.load.audio("sfx_vip_horn", "assets/audio/vip_horn.wav");
      this.load.audio("sfx_page_flip", "assets/audio/page_flip.wav");
      this.load.audio("sfx_click", "assets/audio/click.wav");
      this.load.audio("sfx_shift_complete", "assets/audio/shift_complete.wav");
    }
    create() {
      this.resetRunState();
      this.audio = new PortAudio(this);
      this.createParticleTexture();
      this.deskBg = this.add.image(0, 0, "desk_bg").setOrigin(0.5).setDepth(0);
      this.conveyorBelt = this.add.tileSprite(0, 0, 1280, 220, "conveyor_belt").setOrigin(0.5).setDepth(2);
      this.inspectionZoneGfx = this.add.graphics().setDepth(3);
      this.handbookProp = this.add.image(0, 0, "handbook").setDepth(18).setInteractive({ useHandCursor: true });
      this.handbookProp.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode !== "playing") return;
        this.openHandbook();
      });
      this.handbookBadge = this.add.text(0, 0, "HANDBOOK [H]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f4ead2",
        backgroundColor: "#3b2216",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5).setDepth(19);
      this.stampProp = this.add.image(0, 0, "rubber_stamp").setDepth(45).setInteractive({ useHandCursor: true });
      this.stampProp.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode !== "playing" || this.paused) return;
        this.handleStampAction();
      });
      this.btnStamp = this.createDeskButton("STAMP CLEARED", "[SPACE]", 2059067, 1328421, () => {
        this.audio.unlockAndStartBgm();
        this.handleStampAction();
      });
      this.btnRelabel = this.createDeskButton("FIX LABEL", "[F]", 13212484, 6045714, () => {
        this.audio.unlockAndStartBgm();
        this.openRelabelForSelected();
      }, "#24130b", "#4d3110");
      this.btnReroute = this.createDeskButton("REROUTE", "[R]", 10370594, 5511948, () => {
        this.audio.unlockAndStartBgm();
        this.handleRerouteAction();
      });
      this.createTopHud();
      this.toastContainer = this.add.container(0, 0).setDepth(55).setVisible(false);
      this.toastBg = this.add.graphics();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f4ead2",
        align: "center",
        wordWrap: { width: 520 }
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastBg, this.toastText]);
      this.vipBanner = this.add.container(0, 0).setDepth(56).setVisible(false);
      const vipBg = this.add.graphics();
      vipBg.fillStyle(2823947, 0.94);
      vipBg.lineStyle(3, 15253094, 1);
      vipBg.fillRoundedRect(-220, -24, 440, 48, 6);
      vipBg.strokeRoundedRect(-220, -24, 440, 48, 6);
      this.vipBannerText = this.add.text(0, 0, "VIP FREIGHTER RUSH  \u2022  2X BONUS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f6d27a"
      }).setOrigin(0.5);
      this.vipBanner.add([vipBg, this.vipBannerText]);
      this.overlays = new PortOverlays({
        onStartGame: () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("sfx_click", 0.6);
          this.startNewRun();
        },
        onRestartGame: () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("sfx_click", 0.6);
          this.startNewRun();
        },
        onNextShift: () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("sfx_click", 0.6);
          this.beginShift(this.shift + 1);
        },
        onBuyUpgrade: (key) => {
          this.purchaseUpgrade(key);
        },
        onSelectRelabel: (chosenName) => this.handleRelabelSelection(chosenName),
        onCloseRelabel: () => {
          this.audio.play("sfx_click", 0.45);
          this.overlays.hideRelabel();
        },
        onOpenHandbook: () => {
          this.audio.unlockAndStartBgm();
          this.openHandbook();
        },
        onCloseHandbook: () => {
          this.closeHandbook();
        },
        onTabFlip: () => {
          this.audio.play("sfx_page_flip", 0.55);
        }
      });
      this.bindKeyboard();
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.unsubscribeAutoSave?.();
        this.unsubscribeAutoSave = null;
        this.audio.destroy();
      });
      loadBestScore().then((best) => {
        this.bestScore = Math.max(this.bestScore, best);
        this.overlays.setBestScore(this.bestScore);
      });
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        port_inspector_best_score: Math.max(this.bestScore, this.score)
      }));
      this.overlays.showTitle(this.bestScore);
      this.registerWindowHandle();
      this.refreshHud();
    }
    createParticleTexture() {
      if (!this.textures.exists("vapor_puff")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 14);
        g.generateTexture("vapor_puff", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("feather_puff")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16117728, 1);
        g.fillEllipse(14, 8, 22, 9);
        g.generateTexture("feather_puff", 28, 16);
        g.destroy();
      }
    }
    createDeskButton(title, shortcut, baseColor, borderColor, onClick, labelColor = "#fdf6e3", subColor = "#f0ddb2") {
      const container = this.add.container(0, 0).setDepth(30);
      const bg = this.add.graphics();
      const label = this.add.text(0, -6, title, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: labelColor
      }).setOrigin(0.5);
      const subLabel = this.add.text(0, 12, shortcut, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: subColor
      }).setOrigin(0.5);
      container.add([bg, label, subLabel]);
      const btn = {
        container,
        bg,
        label,
        subLabel,
        width: 170,
        height: 52,
        baseColor,
        borderColor
      };
      const hitArea = new import_phaser.default.Geom.Rectangle(-85, -26, 170, 52);
      container.setInteractive(hitArea, import_phaser.default.Geom.Rectangle.Contains);
      if (container.input) {
        container.input.cursor = "pointer";
      }
      container.on("pointerdown", () => {
        if (this.screenMode !== "playing" || this.paused) return;
        this.tweens.add({
          targets: container,
          scaleX: 0.95,
          scaleY: 0.95,
          duration: 60,
          yoyo: true
        });
        onClick();
      });
      this.redrawDeskButton(btn);
      return btn;
    }
    redrawDeskButton(btn) {
      btn.bg.clear();
      const hw = btn.width / 2;
      const hh = btn.height / 2;
      btn.bg.fillStyle(1444613, 0.6);
      btn.bg.fillRoundedRect(-hw, -hh + 4, btn.width, btn.height, 6);
      btn.bg.fillStyle(btn.baseColor, 1);
      btn.bg.lineStyle(2.5, btn.borderColor, 1);
      btn.bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 6);
      btn.bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 6);
      btn.bg.lineStyle(1, 15914127, 0.45);
      btn.bg.strokeRoundedRect(-hw + 3, -hh + 3, btn.width - 6, btn.height - 6, 4);
      if (btn.container.input?.hitArea instanceof import_phaser.default.Geom.Rectangle) {
        btn.container.input.hitArea.setTo(-hw, -hh, btn.width, btn.height);
      }
    }
    createTopHud() {
      this.hudBarGfx = this.add.graphics().setDepth(40);
      const style = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f4ead2"
      };
      this.hudShiftText = this.add.text(0, 0, "SHIFT 1", style).setOrigin(0, 0.5).setDepth(41);
      this.hudProgressText = this.add.text(0, 0, "CRATES 0/6", style).setOrigin(0, 0.5).setDepth(41);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", { ...style, color: "#f5d27a" }).setOrigin(0.5, 0.5).setDepth(41);
      this.hudStreakText = this.add.text(0, 0, "", { ...style, fontSize: "13px", color: "#8be09b" }).setOrigin(0.5, 0.5).setDepth(41);
      this.hudLivesText = this.add.text(0, 0, "\u2665 \u2665 \u2665", { ...style, fontSize: "19px", color: "#e35d52" }).setOrigin(1, 0.5).setDepth(41);
      this.muteBtn = this.add.container(0, 0).setDepth(42);
      const mBg = this.add.graphics();
      mBg.fillStyle(3875350, 0.95);
      mBg.lineStyle(2, 13212484, 1);
      mBg.fillRoundedRect(-36, -18, 72, 36, 5);
      mBg.strokeRoundedRect(-36, -18, 72, 36, 5);
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f4ead2"
      }).setOrigin(0.5);
      this.muteBtn.add([mBg, this.muteBtnText]);
      this.muteBtn.setInteractive(new import_phaser.default.Geom.Rectangle(-36, -18, 72, 36), import_phaser.default.Geom.Rectangle.Contains);
      if (this.muteBtn.input) this.muteBtn.input.cursor = "pointer";
      this.muteBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SFX ON");
      });
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-SPACE", () => {
        if (this.screenMode !== "playing" || this.paused) return;
        if (this.overlays.isRelabelOpen()) return;
        this.audio.unlockAndStartBgm();
        this.handleStampAction();
      });
      kb.on("keydown-F", () => {
        if (this.screenMode !== "playing" || this.paused) return;
        this.audio.unlockAndStartBgm();
        if (this.overlays.isRelabelOpen()) {
          this.overlays.hideRelabel();
        } else {
          this.openRelabelForSelected();
        }
      });
      kb.on("keydown-R", () => {
        if (this.screenMode !== "playing" || this.paused) return;
        if (this.overlays.isRelabelOpen()) return;
        this.audio.unlockAndStartBgm();
        this.handleRerouteAction();
      });
      kb.on("keydown-H", () => {
        if (this.screenMode === "playing") {
          this.audio.unlockAndStartBgm();
          if (this.overlays.isHandbookOpen()) {
            this.closeHandbook();
          } else {
            this.openHandbook();
          }
        }
      });
      kb.on("keydown-ESC", () => {
        if (this.overlays.isHandbookOpen()) {
          this.closeHandbook();
        } else if (this.overlays.isRelabelOpen()) {
          this.overlays.hideRelabel();
        }
      });
      kb.on("keydown-ONE", () => this.overlays.triggerRelabelChoiceByIndex(0));
      kb.on("keydown-TWO", () => this.overlays.triggerRelabelChoiceByIndex(1));
      kb.on("keydown-THREE", () => this.overlays.triggerRelabelChoiceByIndex(2));
      kb.on("keydown-FOUR", () => this.overlays.triggerRelabelChoiceByIndex(3));
    }
    layoutScene(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(300, height);
      const compact = this.viewH < 460 || this.viewW < 760;
      const bgTex = this.textures.get("desk_bg").getSourceImage();
      const bgScale = Math.max(this.viewW / bgTex.width, this.viewH / bgTex.height);
      this.deskBg.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
      this.beltY = Math.round(this.viewH * (compact ? 0.47 : 0.48));
      this.beltHeight = Math.round(import_phaser.default.Math.Clamp(this.viewH * (compact ? 0.42 : 0.34), 145, 255));
      this.crateDisplaySize = Math.round(this.beltHeight * 0.94);
      const beltTexH = this.textures.get("conveyor_belt").getSourceImage().height || 1024;
      const tileScaleY = this.beltHeight / beltTexH;
      this.conveyorBelt.setPosition(this.viewW / 2, this.beltY).setSize(this.viewW, this.beltHeight).setTileScale(tileScaleY, tileScaleY);
      this.inspectionZoneGfx.clear();
      const zoneW = Math.min(this.viewW * 0.44, this.crateDisplaySize * 2.1);
      const zoneH = this.beltHeight + 12;
      this.inspectionZoneGfx.lineStyle(2, 15253094, 0.35);
      this.inspectionZoneGfx.strokeRoundedRect(
        this.viewW / 2 - zoneW / 2,
        this.beltY - zoneH / 2,
        zoneW,
        zoneH,
        8
      );
      const hudH = compact ? 44 : 52;
      const hudY = compact ? 28 : 34;
      const hudPadX = compact ? 16 : 24;
      const barW = this.viewW - hudPadX * 2;
      this.hudBarGfx.clear();
      this.hudBarGfx.fillStyle(2495499, 0.9);
      this.hudBarGfx.lineStyle(2, 13212484, 0.95);
      this.hudBarGfx.fillRoundedRect(hudPadX, hudY - hudH / 2, barW, hudH, 6);
      this.hudBarGfx.strokeRoundedRect(hudPadX, hudY - hudH / 2, barW, hudH, 6);
      const hudFontSize = compact ? "13px" : "15px";
      this.hudShiftText.setFontSize(hudFontSize).setPosition(hudPadX + 14, hudY);
      this.hudProgressText.setFontSize(hudFontSize).setPosition(hudPadX + (compact ? 94 : 118), hudY);
      this.hudScoreText.setFontSize(compact ? "14px" : "17px").setPosition(this.viewW / 2, hudY - (compact ? 0 : 4));
      this.hudStreakText.setPosition(this.viewW / 2, hudY + 13).setVisible(!compact && this.streak >= 2);
      this.muteBtn.setPosition(this.viewW - hudPadX - 46, hudY);
      this.hudLivesText.setFontSize(compact ? "16px" : "20px").setPosition(this.viewW - hudPadX - 94, hudY);
      const bottomY = this.viewH - (compact ? 36 : 54);
      const btnGap = compact ? 10 : 18;
      const btnW = compact ? Math.min(138, (this.viewW - 180) / 3) : 176;
      const btnH = compact ? 46 : 54;
      const buttons = [this.btnStamp, this.btnRelabel, this.btnReroute];
      buttons.forEach((b, idx) => {
        b.width = Math.max(106, btnW);
        b.height = btnH;
        b.label.setFontSize(compact ? "12px" : "14px");
        b.subLabel.setVisible(!compact);
        b.label.setY(compact ? 0 : -7);
        this.redrawDeskButton(b);
        const offsetX = (idx - 1) * (b.width + btnGap);
        b.container.setPosition(this.viewW / 2 + offsetX, bottomY);
      });
      const propScale = compact ? 0.24 : 0.36;
      const leftPropX = Math.max(54, hudPadX + (compact ? 38 : 66));
      this.handbookProp.setPosition(leftPropX, bottomY - (compact ? 4 : 8)).setScale(propScale);
      this.handbookBadge.setPosition(leftPropX, bottomY + (compact ? 22 : 34)).setFontSize(compact ? "10px" : "12px");
      this.stampHomeX = this.viewW - Math.max(54, hudPadX + (compact ? 38 : 68));
      this.stampHomeY = bottomY - (compact ? 4 : 10);
      this.stampProp.setPosition(this.stampHomeX, this.stampHomeY).setScale(compact ? 0.3 : 0.44);
      this.toastContainer.setPosition(this.viewW / 2, hudY + hudH / 2 + 26);
      this.vipBanner.setPosition(this.viewW / 2, this.beltY - this.beltHeight / 2 - 30);
      for (const crate of this.crates) {
        crate.container.y = this.beltY;
        this.scaleCrateVisuals(crate);
      }
    }
    resetRunState() {
      this.screenMode = "title";
      this.paused = false;
      this.score = 0;
      this.credits = 0;
      this.lives = this.maxLives;
      this.shift = 1;
      this.streak = 0;
      this.cratesClearedInShift = 0;
      this.cratesTargetInShift = getShiftConfig(1).cratesTarget;
      this.totalInspected = 0;
      this.totalCorrect = 0;
      this.totalMistakes = 0;
      this.shiftCleared = 0;
      this.shiftMistakes = 0;
      this.upgrades = {
        tabTransition: false,
        tabPolyatomic: false,
        tabCovalent: false,
        conveyorBrakes: false,
        gullWhistle: false
      };
      this.recentCompoundIds = [];
      this.clearAllCrates();
    }
    startNewRun() {
      this.resetRunState();
      this.overlays.hideAllModals();
      this.beginShift(1);
    }
    beginShift(shiftNum) {
      this.clearAllCrates();
      this.overlays.hideAllModals();
      this.screenMode = "playing";
      this.paused = false;
      this.shift = shiftNum;
      const cfg = getShiftConfig(shiftNum);
      this.cratesClearedInShift = 0;
      this.cratesTargetInShift = cfg.cratesTarget;
      this.shiftCleared = 0;
      this.shiftMistakes = 0;
      this.spawnTimer = cfg.spawnIntervalSec * 0.72;
      this.gullTimer = this.upgrades.gullWhistle ? cfg.gullIntervalSec * 1.9 : cfg.gullIntervalSec * 0.85;
      const firstCrate = this.spawnCrate(false);
      firstCrate.container.x = Math.max(130, this.crateDisplaySize * 0.75);
      this.refreshHud();
      this.showToast(`Shift ${shiftNum} started \u2014 inspect ${cfg.cratesTarget} crates!`, 3875350, 2.2);
    }
    clearAllCrates() {
      for (const c of this.crates) {
        c.container.destroy();
      }
      this.crates = [];
      this.selectedCrateId = null;
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.1);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      const cfg = getShiftConfig(this.shift);
      const brakeFactor = this.upgrades.conveyorBrakes ? 0.8 : 1;
      const beltSpeed = cfg.beltSpeedPxPerSec * brakeFactor;
      if (this.screenMode === "title") {
        this.conveyorBelt.tilePositionX -= 28 * dt;
        return;
      }
      if (this.screenMode !== "playing" || this.paused) {
        return;
      }
      const beltTexH = this.textures.get("conveyor_belt").getSourceImage().height || 1024;
      const tileScaleY = this.beltHeight / beltTexH;
      this.conveyorBelt.tilePositionX -= beltSpeed / Math.max(0.05, tileScaleY) * dt;
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastContainer.setVisible(false);
        }
      }
      this.spawnTimer -= dt;
      const unresolvedCount = this.crates.filter((c) => !c.resolved).length;
      const needMore = this.cratesClearedInShift + unresolvedCount < this.cratesTargetInShift;
      const hasLeftRoom = this.crates.every((c) => c.container.x > this.crateDisplaySize * 1.25);
      if (this.spawnTimer <= 0 && needMore && unresolvedCount < 3 && hasLeftRoom) {
        const isVip = Math.random() < cfg.vipChance && this.cratesClearedInShift > 0;
        this.spawnCrate(isVip);
        this.spawnTimer = cfg.spawnIntervalSec;
      }
      this.gullTimer -= dt;
      if (this.gullTimer <= 0) {
        this.trySpawnGull();
        this.gullTimer = this.upgrades.gullWhistle ? cfg.gullIntervalSec * 1.9 : cfg.gullIntervalSec;
      }
      for (let i = this.crates.length - 1; i >= 0; i--) {
        const crate = this.crates[i];
        if (crate.resolved) {
          crate.container.x += beltSpeed * 3.8 * dt;
          if (crate.container.x > this.viewW + this.crateDisplaySize) {
            crate.container.destroy();
            this.crates.splice(i, 1);
          }
          continue;
        }
        const speedMult = crate.isVip ? 1.18 : 1;
        crate.container.x += beltSpeed * speedMult * dt;
        crate.stability -= dt;
        const ratio = import_phaser.default.Math.Clamp(crate.stability / crate.maxStability, 0, 1);
        crate.stabilityFill.setScale(ratio, 1);
        if (ratio < 0.35) {
          crate.stabilityFill.setFillStyle(13186600);
          crate.hissCooldown -= dt;
          if (crate.hissCooldown <= 0) {
            crate.hissCooldown = 0.7;
            this.emitVaporHiss(crate);
          }
          crate.crateSprite.x = Math.sin(this.time.now * 0.045) * 2.2;
        } else if (ratio < 0.65) {
          crate.stabilityFill.setFillStyle(14258726);
          crate.crateSprite.x = 0;
        } else {
          crate.stabilityFill.setFillStyle(3114315);
          crate.crateSprite.x = 0;
        }
        const passedRight = crate.container.x > this.viewW + this.crateDisplaySize * 0.45;
        if (crate.stability <= 0 || passedRight) {
          this.handleCrateFailed(
            crate,
            crate.stability <= 0 ? `${crate.entry.formula} destabilized on the belt!` : `${crate.entry.formula} slipped past the desk!`
          );
          crate.container.destroy();
          this.crates.splice(i, 1);
        }
      }
      if (this.selectedCrateId === null || !this.getSelectedCrate()) {
        const first = this.crates.find((c) => !c.resolved);
        this.selectCrate(first ? first.id : null);
      }
      this.checkShiftComplete();
    }
    pickCompound() {
      const pool = COMPOUND_BANK.filter((c) => !this.recentCompoundIds.includes(c.id));
      const source = pool.length > 0 ? pool : COMPOUND_BANK;
      const entry = source[Math.floor(Math.random() * source.length)];
      this.recentCompoundIds.push(entry.id);
      if (this.recentCompoundIds.length > 14) {
        this.recentCompoundIds.shift();
      }
      return entry;
    }
    spawnCrate(isVip) {
      const cfg = getShiftConfig(this.shift);
      const entry = this.pickCompound();
      const isMislabeled = Math.random() < cfg.mislabelChance;
      const claimedName = isMislabeled ? entry.wrongNames[Math.floor(Math.random() * entry.wrongNames.length)] : entry.correctName;
      const maxStability = isVip ? cfg.crateStabilitySec * 0.78 : cfg.crateStabilitySec;
      const startX = -this.crateDisplaySize * 0.55;
      const container = this.add.container(startX, this.beltY).setDepth(12);
      const crateSprite = this.add.image(0, 0, isVip ? "crate_vip" : "crate_standard").setOrigin(0.5);
      const selectRing = this.add.graphics();
      const tagBg = this.add.graphics();
      const badgeText = this.add.text(0, -52, isVip ? "\u2605 VIP PRIORITY \u2605" : "MANIFEST TAG", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: isVip ? "#8a1c14" : "#73583c"
      }).setOrigin(0.5);
      const formulaText = this.add.text(0, -24, entry.formula, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#20130a"
      }).setOrigin(0.5);
      const nameText = this.add.text(0, 14, claimedName, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#2d1c11",
        align: "center",
        wordWrap: { width: 132 }
      }).setOrigin(0.5);
      const hintStrip = this.add.text(0, 44, this.getQuickRefBadge(entry.category), {
        fontFamily: "SpaceMono, monospace",
        fontSize: "9px",
        fontStyle: "bold",
        color: "#1d5e34"
      }).setOrigin(0.5);
      const stabilityBg = this.add.rectangle(0, 56, 118, 7, 3876892).setOrigin(0.5);
      const stabilityFill = this.add.rectangle(-59, 56, 118, 7, 3114315).setOrigin(0, 0.5);
      container.add([
        selectRing,
        crateSprite,
        tagBg,
        badgeText,
        formulaText,
        nameText,
        hintStrip,
        stabilityBg,
        stabilityFill
      ]);
      const crate = {
        id: this.nextCrateId++,
        entry,
        claimedName,
        isMislabeled,
        isRelabeled: false,
        isVip,
        resolved: false,
        resolvedAction: null,
        stability: maxStability,
        maxStability,
        hasGull: false,
        hissCooldown: 0.2,
        vaporColor: VAPOR_COLORS[entry.category],
        container,
        crateSprite,
        selectRing,
        tagBg,
        formulaText,
        nameText,
        badgeText,
        hintStrip,
        stabilityBg,
        stabilityFill,
        stampMark: null,
        gullSprite: null
      };
      this.scaleCrateVisuals(crate);
      const hitSize = this.crateDisplaySize * 0.92;
      container.setInteractive(
        new import_phaser.default.Geom.Rectangle(-hitSize / 2, -hitSize / 2, hitSize, hitSize),
        import_phaser.default.Geom.Rectangle.Contains
      );
      if (container.input) container.input.cursor = "pointer";
      container.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode !== "playing" || this.paused || crate.resolved) return;
        if (crate.hasGull) {
          this.shooGull(crate);
          return;
        }
        if (this.selectedCrateId === crate.id) {
          this.openRelabelForSelected();
        } else {
          this.audio.play("sfx_click", 0.4);
          this.selectCrate(crate.id);
        }
      });
      this.crates.push(crate);
      if (this.selectedCrateId === null) {
        this.selectCrate(crate.id);
      }
      if (isVip) {
        this.announceVipRush();
      }
      return crate;
    }
    getQuickRefBadge(category) {
      if (category === "transition" && this.upgrades.tabTransition) return "TAB: ROMAN NUMERAL";
      if (category === "polyatomic" && this.upgrades.tabPolyatomic) return "TAB: -IDE / -ATE / -ITE";
      if (category === "covalent" && this.upgrades.tabCovalent) return "TAB: GREEK PREFIX";
      return "";
    }
    scaleCrateVisuals(crate) {
      const spriteScale = this.crateDisplaySize / 320;
      crate.crateSprite.setScale(spriteScale);
      const tagW = Math.round(this.crateDisplaySize * 0.72);
      const tagH = Math.round(this.crateDisplaySize * 0.68);
      crate.tagBg.clear();
      crate.tagBg.fillStyle(crate.isRelabeled ? 16512740 : 16050898, 0.98);
      crate.tagBg.lineStyle(2, crate.isRelabeled ? 2059067 : 6045992, 1);
      crate.tagBg.fillRoundedRect(-tagW / 2, -tagH / 2, tagW, tagH, 4);
      crate.tagBg.strokeRoundedRect(-tagW / 2, -tagH / 2, tagW, tagH, 4);
      const compact = this.crateDisplaySize < 165;
      crate.badgeText.setY(-tagH * 0.38).setFontSize(compact ? "9px" : "10px");
      crate.formulaText.setY(-tagH * 0.16).setFontSize(compact ? "19px" : "24px");
      crate.nameText.setY(tagH * 0.12).setFontSize(compact ? "12px" : "15px").setWordWrapWidth(tagW - 14);
      crate.hintStrip.setY(tagH * 0.34).setFontSize(compact ? "8px" : "9px");
      const isSelected = crate.id === this.selectedCrateId && !crate.resolved;
      crate.selectRing.clear();
      if (isSelected) {
        const r = this.crateDisplaySize * 0.54;
        crate.selectRing.lineStyle(4, 16109419, 0.95);
        crate.selectRing.strokeRoundedRect(-r, -r, r * 2, r * 2, 10);
      }
      if (crate.container.input?.hitArea instanceof import_phaser.default.Geom.Rectangle) {
        const hitSize = this.crateDisplaySize * 0.94;
        crate.container.input.hitArea.setTo(-hitSize / 2, -hitSize / 2, hitSize, hitSize);
      }
    }
    selectCrate(id) {
      this.selectedCrateId = id;
      for (const c of this.crates) {
        this.scaleCrateVisuals(c);
      }
      if (this.overlays.isRelabelOpen()) {
        this.overlays.hideRelabel();
      }
    }
    getSelectedCrate() {
      if (this.selectedCrateId === null) return null;
      return this.crates.find((c) => c.id === this.selectedCrateId && !c.resolved) ?? null;
    }
    handleStampAction() {
      const crate = this.getSelectedCrate();
      if (!crate) return;
      if (crate.hasGull) {
        this.shooGull(crate);
        return;
      }
      this.totalInspected++;
      this.animateStampSlam(crate.container.x, crate.container.y);
      this.audio.play("sfx_stamp", 0.7);
      vibrateLight(16);
      if (!crate.isMislabeled) {
        crate.resolved = true;
        crate.resolvedAction = "cleared";
        this.addStampMark(crate, "CLEARED", 2059067);
        this.streak++;
        this.totalCorrect++;
        this.cratesClearedInShift++;
        this.shiftCleared++;
        const basePts = crate.isRelabeled ? 130 : 100;
        const vipMult = crate.isVip ? 2 : 1;
        const streakBonus = Math.min(80, (this.streak - 1) * 15);
        const earned = (basePts + streakBonus) * vipMult;
        this.score += earned;
        this.credits += Math.round(earned * 0.45);
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          saveBestScore(this.bestScore);
        }
        this.audio.play("sfx_correct", 0.55);
        this.showToast(
          `${crate.entry.formula} \u2014 ${crate.entry.correctName} cleared! +${earned}`,
          2059067,
          2
        );
        this.selectNextUnresolvedCrate();
        this.refreshHud();
        this.checkShiftComplete();
      } else {
        this.applyDockPenalty(
          `Mislabeled! ${crate.entry.formula} is ${crate.entry.correctName}. (${crate.entry.ruleHint})`
        );
        crate.resolved = true;
        crate.resolvedAction = "rerouted";
        this.addStampMark(crate, "PENALTY", 10365474);
        this.selectNextUnresolvedCrate();
      }
    }
    handleRerouteAction() {
      const crate = this.getSelectedCrate();
      if (!crate) return;
      if (crate.hasGull) {
        this.shooGull(crate);
        return;
      }
      this.totalInspected++;
      this.animateStampSlam(crate.container.x, crate.container.y);
      this.audio.play("sfx_stamp", 0.65);
      vibrateLight(12);
      if (crate.isMislabeled) {
        crate.resolved = true;
        crate.resolvedAction = "rerouted";
        this.addStampMark(crate, "REROUTED", 11758359);
        this.streak++;
        this.totalCorrect++;
        this.cratesClearedInShift++;
        this.shiftCleared++;
        const earned = crate.isVip ? 110 : 60;
        this.score += earned;
        this.credits += Math.round(earned * 0.4);
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          saveBestScore(this.bestScore);
        }
        this.audio.play("sfx_correct", 0.45);
        this.showToast(
          `Rerouted mislabeled ${crate.entry.formula} (+${earned}). Tip: Fix Label for 2\xD7 pts!`,
          9064976,
          2.4
        );
        this.selectNextUnresolvedCrate();
        this.refreshHud();
        this.checkShiftComplete();
      } else {
        this.applyDockPenalty(
          `${crate.entry.formula} WAS valid (${crate.entry.correctName})! Should have stamped CLEARED.`
        );
        crate.resolved = true;
        crate.resolvedAction = "rerouted";
        this.addStampMark(crate, "ERROR", 10365474);
        this.selectNextUnresolvedCrate();
      }
    }
    openRelabelForSelected() {
      const crate = this.getSelectedCrate();
      if (!crate) return;
      if (crate.hasGull) {
        this.shooGull(crate);
        return;
      }
      this.audio.play("sfx_page_flip", 0.5);
      const choices = import_phaser.default.Utils.Array.Shuffle([
        crate.entry.correctName,
        ...crate.entry.wrongNames
      ]);
      const showHint = crate.entry.category === "transition" && this.upgrades.tabTransition || crate.entry.category === "polyatomic" && this.upgrades.tabPolyatomic || crate.entry.category === "covalent" && this.upgrades.tabCovalent;
      this.overlays.showRelabel(
        crate.entry.formula,
        choices,
        showHint ? crate.entry.ruleHint : null
      );
    }
    handleRelabelSelection(chosenName) {
      const crate = this.getSelectedCrate();
      if (!crate) {
        this.overlays.hideRelabel();
        return false;
      }
      if (chosenName === crate.entry.correctName) {
        crate.claimedName = chosenName;
        crate.isMislabeled = false;
        crate.isRelabeled = true;
        crate.nameText.setText(chosenName).setColor("#18542d");
        crate.stability = Math.min(crate.maxStability, crate.stability + 3.5);
        this.scaleCrateVisuals(crate);
        this.overlays.hideRelabel();
        this.audio.play("sfx_page_flip", 0.6);
        this.showToast(`Tag corrected to ${chosenName} \u2014 now STAMP CLEARED!`, 2059067, 1.8);
        return true;
      } else {
        this.audio.play("sfx_wrong", 0.55);
        crate.stability = Math.max(1.5, crate.stability - 2.5);
        this.streak = 0;
        this.totalMistakes++;
        this.shiftMistakes++;
        this.showToast(`Not quite! Check ${crate.entry.formula} in your Handbook.`, 10365474, 1.8);
        this.refreshHud();
        return false;
      }
    }
    handleCrateFailed(crate, reason) {
      this.totalInspected++;
      if (crate.id === this.selectedCrateId) {
        this.overlays.hideRelabel();
        this.selectedCrateId = null;
      }
      this.applyDockPenalty(reason);
    }
    applyDockPenalty(message) {
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.totalMistakes++;
      this.shiftMistakes++;
      this.audio.play("sfx_wrong", 0.7);
      vibrateLight(35);
      this.cameras.main.shake(180, 6e-3);
      this.showToast(message, 10365474, 2.8);
      this.refreshHud();
      if (this.lives <= 0) {
        this.triggerGameOver("Dock integrity reached zero after repeated nomenclature errors.");
      }
    }
    selectNextUnresolvedCrate() {
      const next = this.crates.find((c) => !c.resolved);
      this.selectCrate(next ? next.id : null);
    }
    addStampMark(crate, label, color) {
      if (crate.stampMark) crate.stampMark.destroy();
      const mark = this.add.container(0, 2);
      const gfx = this.add.graphics();
      gfx.lineStyle(3, color, 0.9);
      gfx.strokeRoundedRect(-54, -18, 108, 36, 4);
      gfx.fillStyle(color, 0.14);
      gfx.fillRoundedRect(-54, -18, 108, 36, 4);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: `#${color.toString(16).padStart(6, "0")}`
      }).setOrigin(0.5);
      mark.add([gfx, txt]);
      mark.setRotation(import_phaser.default.Math.FloatBetween(-0.22, 0.22));
      mark.setScale(1.35);
      this.tweens.add({
        targets: mark,
        scaleX: 1,
        scaleY: 1,
        duration: 120,
        ease: "Back.easeOut"
      });
      crate.container.add(mark);
      crate.stampMark = mark;
    }
    animateStampSlam(targetX, targetY) {
      this.tweens.killTweensOf(this.stampProp);
      this.tweens.add({
        targets: this.stampProp,
        x: targetX,
        y: targetY - 12,
        scaleX: this.stampProp.scaleX * 0.9,
        scaleY: this.stampProp.scaleY * 0.9,
        duration: 90,
        ease: "Quad.easeIn",
        onComplete: () => {
          this.tweens.add({
            targets: this.stampProp,
            x: this.stampHomeX,
            y: this.stampHomeY,
            scaleX: this.viewH < 460 || this.viewW < 760 ? 0.3 : 0.44,
            scaleY: this.viewH < 460 || this.viewW < 760 ? 0.3 : 0.44,
            duration: 190,
            ease: "Quad.easeOut"
          });
        }
      });
    }
    emitVaporHiss(crate) {
      this.audio.play("sfx_hiss", 0.26);
      const half = this.crateDisplaySize * 0.36;
      for (let i = 0; i < 4; i++) {
        const px = crate.container.x + import_phaser.default.Math.Between(-half, half);
        const py = crate.container.y + import_phaser.default.Math.Between(-half, half);
        const puff = this.add.image(px, py, "vapor_puff").setDepth(24).setTint(crate.vaporColor).setAlpha(0.65).setScale(0.35);
        this.tweens.add({
          targets: puff,
          y: py - import_phaser.default.Math.Between(28, 52),
          x: px + import_phaser.default.Math.Between(-16, 16),
          scaleX: 1.15,
          scaleY: 1.15,
          alpha: 0,
          duration: 620,
          ease: "Quad.easeOut",
          onComplete: () => puff.destroy()
        });
      }
    }
    trySpawnGull() {
      const candidates = this.crates.filter(
        (c) => !c.resolved && !c.hasGull && c.container.x > 100 && c.container.x < this.viewW - 140
      );
      if (candidates.length === 0) return;
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      this.attachGullToCrate(target);
    }
    attachGullToCrate(crate) {
      if (crate.hasGull) return;
      crate.hasGull = true;
      const gullScale = this.crateDisplaySize * 0.72 / 215;
      const gull = this.add.image(0, -140, "sooty_gull").setOrigin(0.5).setScale(gullScale).setInteractive({ useHandCursor: true });
      gull.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.shooGull(crate);
      });
      crate.container.add(gull);
      crate.gullSprite = gull;
      this.audio.play("sfx_gull", 0.45);
      this.showToast("Sooty gull blocking the tag! Tap the gull to shoo it away.", 5916214, 2);
      this.tweens.add({
        targets: gull,
        y: -4,
        duration: 260,
        ease: "Bounce.easeOut"
      });
    }
    shooGull(crate) {
      if (!crate.hasGull || !crate.gullSprite) return;
      crate.hasGull = false;
      const gull = crate.gullSprite;
      crate.gullSprite = null;
      gull.disableInteractive();
      this.audio.play("sfx_gull", 0.65);
      vibrateLight(10);
      const wx = crate.container.x;
      const wy = crate.container.y;
      for (let i = 0; i < 6; i++) {
        const f = this.add.image(wx, wy, "feather_puff").setDepth(35).setScale(0.75).setRotation(import_phaser.default.Math.FloatBetween(0, Math.PI * 2));
        this.tweens.add({
          targets: f,
          x: wx + import_phaser.default.Math.Between(-65, 65),
          y: wy + import_phaser.default.Math.Between(-65, 45),
          rotation: f.rotation + import_phaser.default.Math.FloatBetween(-2, 2),
          alpha: 0,
          duration: 520,
          ease: "Quad.easeOut",
          onComplete: () => f.destroy()
        });
      }
      this.tweens.add({
        targets: gull,
        x: 180,
        y: -220,
        angle: -25,
        alpha: 0,
        duration: 380,
        ease: "Quad.easeIn",
        onComplete: () => gull.destroy()
      });
    }
    announceVipRush() {
      this.audio.play("sfx_vip_horn", 0.55);
      this.vipBanner.setVisible(true).setAlpha(0);
      this.tweens.killTweensOf(this.vipBanner);
      this.tweens.add({
        targets: this.vipBanner,
        alpha: 1,
        duration: 180,
        hold: 1700,
        yoyo: true,
        onComplete: () => this.vipBanner.setVisible(false)
      });
    }
    checkShiftComplete() {
      if (this.screenMode !== "playing") return;
      if (this.cratesClearedInShift < this.cratesTargetInShift) return;
      const anyUnresolved = this.crates.some((c) => !c.resolved);
      if (anyUnresolved) return;
      this.screenMode = "shift_summary";
      this.overlays.hideRelabel();
      this.audio.play("sfx_shift_complete", 0.65);
      const totalShiftAttempts = Math.max(1, this.shiftCleared + this.shiftMistakes);
      const accuracy = Math.round(this.shiftCleared / totalShiftAttempts * 100);
      if (this.lives < this.maxLives) {
        this.lives++;
      }
      this.refreshHud();
      this.overlays.showShiftSummary({
        shift: this.shift,
        score: this.score,
        credits: this.credits,
        cleared: this.shiftCleared,
        mistakes: this.shiftMistakes,
        accuracy,
        upgrades: { ...this.upgrades }
      });
    }
    purchaseUpgrade(key) {
      const def = UPGRADE_CATALOG.find((u) => u.key === key);
      if (!def || this.upgrades[key] || this.credits < def.cost) return;
      this.credits -= def.cost;
      this.upgrades[key] = true;
      this.audio.play("sfx_correct", 0.55);
      const totalShiftAttempts = Math.max(1, this.shiftCleared + this.shiftMistakes);
      const accuracy = Math.round(this.shiftCleared / totalShiftAttempts * 100);
      this.overlays.showShiftSummary({
        shift: this.shift,
        score: this.score,
        credits: this.credits,
        cleared: this.shiftCleared,
        mistakes: this.shiftMistakes,
        accuracy,
        upgrades: { ...this.upgrades }
      });
    }
    triggerGameOver(reason) {
      this.screenMode = "gameover";
      this.overlays.hideRelabel();
      this.overlays.hideHandbook();
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      const accuracy = this.totalInspected > 0 ? Math.round(this.totalCorrect / this.totalInspected * 100) : 0;
      this.overlays.showGameOver({
        score: this.score,
        bestScore: this.bestScore,
        shift: this.shift,
        accuracy,
        reason
      });
    }
    openHandbook() {
      this.audio.play("sfx_page_flip", 0.6);
      this.overlays.hideRelabel();
      if (this.screenMode === "playing") {
        this.paused = true;
      }
      const sel = this.getSelectedCrate();
      this.overlays.showHandbook(sel ? sel.entry.category : void 0);
    }
    closeHandbook() {
      this.audio.play("sfx_page_flip", 0.45);
      this.overlays.hideHandbook();
      if (this.screenMode === "playing") {
        this.paused = false;
      }
    }
    showToast(message, bgColor, durationSec) {
      this.toastText.setText(message);
      const padX = 16;
      const padY = 8;
      const w = Math.min(this.viewW - 40, this.toastText.width + padX * 2);
      const h = this.toastText.height + padY * 2;
      this.toastBg.clear();
      this.toastBg.fillStyle(bgColor, 0.94);
      this.toastBg.lineStyle(2, 15253094, 0.9);
      this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 5);
      this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 5);
      this.toastContainer.setVisible(true);
      this.toastTimer = durationSec;
    }
    refreshHud() {
      this.hudShiftText.setText(`SHIFT ${this.shift}`);
      this.hudProgressText.setText(`CRATES ${this.cratesClearedInShift}/${this.cratesTargetInShift}`);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      if (this.streak >= 2) {
        this.hudStreakText.setText(`STREAK \xD7${this.streak}`).setVisible(this.viewH >= 460);
      } else {
        this.hudStreakText.setVisible(false);
      }
      const hearts = "\u2665 ".repeat(this.lives).trim() + (this.lives < this.maxLives ? " " + "\u2661 ".repeat(this.maxLives - this.lives).trim() : "");
      this.hudLivesText.setText(hearts.trim());
    }
    getStateSnapshot() {
      return {
        screen: this.screenMode,
        score: this.score,
        bestScore: this.bestScore,
        credits: this.credits,
        lives: this.lives,
        maxLives: this.maxLives,
        shift: this.shift,
        streak: this.streak,
        cratesClearedInShift: this.cratesClearedInShift,
        cratesTargetInShift: this.cratesTargetInShift,
        activeCrates: this.crates.filter((c) => !c.resolved).length,
        selectedCrateId: this.selectedCrateId,
        gullActive: this.crates.some((c) => c.hasGull),
        handbookOpen: this.overlays.isHandbookOpen(),
        relabelOpen: this.overlays.isRelabelOpen(),
        player: {
          inspected: this.totalInspected,
          correct: this.totalCorrect,
          mistakes: this.totalMistakes
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        startShift() {
          scene.startNewRun();
        },
        openHandbook() {
          scene.openHandbook();
        },
        closeHandbook() {
          scene.closeHandbook();
        },
        triggerVip() {
          if (scene.screenMode === "playing") {
            scene.spawnCrate(true);
          }
        },
        spawnGull() {
          if (scene.screenMode === "playing") {
            scene.trySpawnGull();
          }
        }
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const renderer = game.renderer;
    const submitter = renderer?.renderNodes?.getNode?.("SubmitterTileSprite");
    const texturer = renderer?.renderNodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b110b",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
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
            canvas.addEventListener("webglcontextlost", (ev) => {
              ev.preventDefault();
            });
          }
        }
      },
      scene: [DeskScene]
    };
    new import_phaser2.default.Game(config);
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXN4RXpMNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGVza1NjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9jb21wb3VuZHMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy91aS9vdmVybGF5cy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBEZXNrU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9EZXNrU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3QgcmVuZGVyZXIgPSBnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gUmVjb3JkPHN0cmluZywgYW55PiB8IHVuZGVmaW5lZCB9O1xuICB9O1xuICBjb25zdCBzdWJtaXR0ZXIgPSByZW5kZXJlcj8ucmVuZGVyTm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IHJlbmRlcmVyPy5yZW5kZXJOb2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBjdHg6IHVua25vd24sIGdvOiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gY29udGludWUgd2l0aCBmYWxsYmFjayBmb250c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxYjExMGInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtEZXNrU2NlbmVdLFxuICB9O1xuXG4gIG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgUG9ydEF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQ09NUE9VTkRfQkFOSywgZ2V0U2hpZnRDb25maWcsIFVQR1JBREVfQ0FUQUxPRyB9IGZyb20gJy4uL2RhdGEvY29tcG91bmRzJztcbmltcG9ydCB7IGxvYWRCZXN0U2NvcmUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVCZXN0U2NvcmUsIHZpYnJhdGVMaWdodCB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHtcbiAgQ29tcG91bmRDYXRlZ29yeSxcbiAgQ29tcG91bmRFbnRyeSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNjcmVlbk1vZGUsXG4gIFVwZ3JhZGVTdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgUG9ydE92ZXJsYXlzIH0gZnJvbSAnLi4vdWkvb3ZlcmxheXMnO1xuXG5pbnRlcmZhY2UgQ3JhdGVFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBlbnRyeTogQ29tcG91bmRFbnRyeTtcbiAgY2xhaW1lZE5hbWU6IHN0cmluZztcbiAgaXNNaXNsYWJlbGVkOiBib29sZWFuO1xuICBpc1JlbGFiZWxlZDogYm9vbGVhbjtcbiAgaXNWaXA6IGJvb2xlYW47XG4gIHJlc29sdmVkOiBib29sZWFuO1xuICByZXNvbHZlZEFjdGlvbjogJ2NsZWFyZWQnIHwgJ3Jlcm91dGVkJyB8IG51bGw7XG4gIHN0YWJpbGl0eTogbnVtYmVyO1xuICBtYXhTdGFiaWxpdHk6IG51bWJlcjtcbiAgaGFzR3VsbDogYm9vbGVhbjtcbiAgaGlzc0Nvb2xkb3duOiBudW1iZXI7XG4gIHZhcG9yQ29sb3I6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBjcmF0ZVNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzZWxlY3RSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRhZ0JnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGZvcm11bGFUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbmFtZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaW50U3RyaXA6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdGFiaWxpdHlCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgc3RhYmlsaXR5RmlsbDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgc3RhbXBNYXJrOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbDtcbiAgZ3VsbFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbDtcbn1cblxuaW50ZXJmYWNlIERlc2tCdXR0b24ge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViTGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgYmFzZUNvbG9yOiBudW1iZXI7XG4gIGJvcmRlckNvbG9yOiBudW1iZXI7XG59XG5cbmNvbnN0IFZBUE9SX0NPTE9SUzogUmVjb3JkPENvbXBvdW5kQ2F0ZWdvcnksIG51bWJlcj4gPSB7XG4gIHRyYW5zaXRpb246IDB4ZDk3ZDM2LFxuICBwb2x5YXRvbWljOiAweDZhYjU2YyxcbiAgY292YWxlbnQ6IDB4NjdhN2M5LFxufTtcblxuZXhwb3J0IGNsYXNzIERlc2tTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBQb3J0QXVkaW87XG4gIHByaXZhdGUgb3ZlcmxheXMhOiBQb3J0T3ZlcmxheXM7XG5cbiAgcHJpdmF0ZSBkZXNrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29udmV5b3JCZWx0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgaW5zcGVjdGlvblpvbmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFNoaWZ0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFByb2dyZXNzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRMaXZlc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgaGFuZGJvb2tQcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGhhbmRib29rQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFtcFByb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhbXBIb21lWCA9IDA7XG4gIHByaXZhdGUgc3RhbXBIb21lWSA9IDA7XG5cbiAgcHJpdmF0ZSBidG5TdGFtcCE6IERlc2tCdXR0b247XG4gIHByaXZhdGUgYnRuUmVsYWJlbCE6IERlc2tCdXR0b247XG4gIHByaXZhdGUgYnRuUmVyb3V0ZSE6IERlc2tCdXR0b247XG5cbiAgcHJpdmF0ZSB0b2FzdENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdG9hc3RCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b2FzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICBwcml2YXRlIHZpcEJhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdmlwQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjcmVkaXRzID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4TGl2ZXMgPSAzO1xuICBwcml2YXRlIHNoaWZ0ID0gMTtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGNyYXRlc0NsZWFyZWRJblNoaWZ0ID0gMDtcbiAgcHJpdmF0ZSBjcmF0ZXNUYXJnZXRJblNoaWZ0ID0gNjtcbiAgcHJpdmF0ZSB0b3RhbEluc3BlY3RlZCA9IDA7XG4gIHByaXZhdGUgdG90YWxDb3JyZWN0ID0gMDtcbiAgcHJpdmF0ZSB0b3RhbE1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBzaGlmdENsZWFyZWQgPSAwO1xuICBwcml2YXRlIHNoaWZ0TWlzdGFrZXMgPSAwO1xuXG4gIHByaXZhdGUgdXBncmFkZXM6IFVwZ3JhZGVTdGF0ZSA9IHtcbiAgICB0YWJUcmFuc2l0aW9uOiBmYWxzZSxcbiAgICB0YWJQb2x5YXRvbWljOiBmYWxzZSxcbiAgICB0YWJDb3ZhbGVudDogZmFsc2UsXG4gICAgY29udmV5b3JCcmFrZXM6IGZhbHNlLFxuICAgIGd1bGxXaGlzdGxlOiBmYWxzZSxcbiAgfTtcblxuICBwcml2YXRlIGNyYXRlczogQ3JhdGVFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIG5leHRDcmF0ZUlkID0gMTtcbiAgcHJpdmF0ZSBzZWxlY3RlZENyYXRlSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIGd1bGxUaW1lciA9IDEwO1xuICBwcml2YXRlIHJlY2VudENvbXBvdW5kSWRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGJlbHRZID0gMzYwO1xuICBwcml2YXRlIGJlbHRIZWlnaHQgPSAyMDA7XG4gIHByaXZhdGUgY3JhdGVEaXNwbGF5U2l6ZSA9IDE5NjtcblxuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEZXNrU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNrX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29udmV5b3JfYmVsdCcsICdhc3NldHMvYmFja2dyb3VuZHMvY29udmV5b3JfYmVsdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYXRlX3N0YW5kYXJkJywgJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX3N0YW5kYXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3JhdGVfdmlwJywgJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX3ZpcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3J1YmJlcl9zdGFtcCcsICdhc3NldHMvc3ByaXRlcy9ydWJiZXJfc3RhbXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzb290eV9ndWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3Nvb3R5X2d1bGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYW5kYm9vaycsICdhc3NldHMvc3ByaXRlcy9oYW5kYm9vay5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX3BvcnQnLCAnYXNzZXRzL2F1ZGlvL3BvcnRfdGhlbWUubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc3RhbXAnLCAnYXNzZXRzL2F1ZGlvL3N0YW1wLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NvcnJlY3QnLCAnYXNzZXRzL2F1ZGlvL2NvcnJlY3Qud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd3JvbmcnLCAnYXNzZXRzL2F1ZGlvL3dyb25nLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2hpc3MnLCAnYXNzZXRzL2F1ZGlvL2hpc3Mud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZ3VsbCcsICdhc3NldHMvYXVkaW8vZ3VsbC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF92aXBfaG9ybicsICdhc3NldHMvYXVkaW8vdmlwX2hvcm4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcGFnZV9mbGlwJywgJ2Fzc2V0cy9hdWRpby9wYWdlX2ZsaXAud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NoaWZ0X2NvbXBsZXRlJywgJ2Fzc2V0cy9hdWRpby9zaGlmdF9jb21wbGV0ZS53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFJ1blN0YXRlKCk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBQb3J0QXVkaW8odGhpcyk7XG4gICAgdGhpcy5jcmVhdGVQYXJ0aWNsZVRleHR1cmUoKTtcblxuICAgIC8vIEJhY2tncm91bmQgRGVza1xuICAgIHRoaXMuZGVza0JnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Rlc2tfYmcnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIENvbnZleW9yIEJlbHQgVGlsZVNwcml0ZVxuICAgIHRoaXMuY29udmV5b3JCZWx0ID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIDEyODAsIDIyMCwgJ2NvbnZleW9yX2JlbHQnKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBTdWJ0bGUgYnJhc3MgaW5zcGVjdGlvbiB6b25lIGhpZ2hsaWdodCBpbiBjZW50ZXIgb2YgYmVsdFxuICAgIHRoaXMuaW5zcGVjdGlvblpvbmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgRGVzayBQcm9wcyAoSGFuZGJvb2sgb24gbGVmdCwgUnViYmVyIFN0YW1wIG9uIHJpZ2h0KVxuICAgIHRoaXMuaGFuZGJvb2tQcm9wID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnaGFuZGJvb2snKVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmhhbmRib29rUHJvcC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMub3BlbkhhbmRib29rKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmhhbmRib29rQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hBTkRCT09LIFtIXScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y0ZWFkMicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMzYjIyMTYnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxOSk7XG5cbiAgICB0aGlzLnN0YW1wUHJvcCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3J1YmJlcl9zdGFtcCcpXG4gICAgICAuc2V0RGVwdGgoNDUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuc3RhbXBQcm9wLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5oYW5kbGVTdGFtcEFjdGlvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIFRhY3RpbGUgQWN0aW9uIEJ1dHRvbnNcbiAgICB0aGlzLmJ0blN0YW1wID0gdGhpcy5jcmVhdGVEZXNrQnV0dG9uKCdTVEFNUCBDTEVBUkVEJywgJ1tTUEFDRV0nLCAweDFmNmIzYiwgMHgxNDQ1MjUsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuaGFuZGxlU3RhbXBBY3Rpb24oKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blJlbGFiZWwgPSB0aGlzLmNyZWF0ZURlc2tCdXR0b24oJ0ZJWCBMQUJFTCcsICdbRl0nLCAweGM5OWI0NCwgMHg1YzQwMTIsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMub3BlblJlbGFiZWxGb3JTZWxlY3RlZCgpO1xuICAgIH0sICcjMjQxMzBiJywgJyM0ZDMxMTAnKTtcbiAgICB0aGlzLmJ0blJlcm91dGUgPSB0aGlzLmNyZWF0ZURlc2tCdXR0b24oJ1JFUk9VVEUnLCAnW1JdJywgMHg5ZTNlMjIsIDB4NTQxYjBjLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmhhbmRsZVJlcm91dGVBY3Rpb24oKTtcbiAgICB9KTtcblxuICAgIC8vIFRvcCBIVUQgTGVkZ2VyIEJhclxuICAgIHRoaXMuY3JlYXRlVG9wSHVkKCk7XG5cbiAgICAvLyBGZWVkYmFjayBUb2FzdFxuICAgIHRoaXMudG9hc3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudG9hc3RCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50b2FzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNGVhZDInLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA1MjAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5hZGQoW3RoaXMudG9hc3RCZywgdGhpcy50b2FzdFRleHRdKTtcblxuICAgIC8vIFZJUCBGcmVpZ2h0ZXIgUnVzaCBCYW5uZXJcbiAgICB0aGlzLnZpcEJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1Nikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgdmlwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHZpcEJnLmZpbGxTdHlsZSgweDJiMTcwYiwgMC45NCk7XG4gICAgdmlwQmcubGluZVN0eWxlKDMsIDB4ZThiZTY2LCAxKTtcbiAgICB2aXBCZy5maWxsUm91bmRlZFJlY3QoLTIyMCwgLTI0LCA0NDAsIDQ4LCA2KTtcbiAgICB2aXBCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjIwLCAtMjQsIDQ0MCwgNDgsIDYpO1xuICAgIHRoaXMudmlwQmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVklQIEZSRUlHSFRFUiBSVVNIICBcdTIwMjIgIDJYIEJPTlVTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZkMjdhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy52aXBCYW5uZXIuYWRkKFt2aXBCZywgdGhpcy52aXBCYW5uZXJUZXh0XSk7XG5cbiAgICAvLyBEaWVnZXRpYyBIVE1MIE92ZXJsYXlzXG4gICAgdGhpcy5vdmVybGF5cyA9IG5ldyBQb3J0T3ZlcmxheXMoe1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9jbGljaycsIDAuNik7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIH0sXG4gICAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjYpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9LFxuICAgICAgb25OZXh0U2hpZnQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9jbGljaycsIDAuNik7XG4gICAgICAgIHRoaXMuYmVnaW5TaGlmdCh0aGlzLnNoaWZ0ICsgMSk7XG4gICAgICB9LFxuICAgICAgb25CdXlVcGdyYWRlOiAoa2V5KSA9PiB7XG4gICAgICAgIHRoaXMucHVyY2hhc2VVcGdyYWRlKGtleSk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RSZWxhYmVsOiAoY2hvc2VuTmFtZSkgPT4gdGhpcy5oYW5kbGVSZWxhYmVsU2VsZWN0aW9uKGNob3Nlbk5hbWUpLFxuICAgICAgb25DbG9zZVJlbGFiZWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjQ1KTtcbiAgICAgICAgdGhpcy5vdmVybGF5cy5oaWRlUmVsYWJlbCgpO1xuICAgICAgfSxcbiAgICAgIG9uT3BlbkhhbmRib29rOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5vcGVuSGFuZGJvb2soKTtcbiAgICAgIH0sXG4gICAgICBvbkNsb3NlSGFuZGJvb2s6ICgpID0+IHtcbiAgICAgICAgdGhpcy5jbG9zZUhhbmRib29rKCk7XG4gICAgICB9LFxuICAgICAgb25UYWJGbGlwOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3BhZ2VfZmxpcCcsIDAuNTUpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIENvbnRyb2xzXG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgTGF5b3V0XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgICAgdGhpcy5hdWRpby5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBIeWRyYXRlIGJlc3Qgc2NvcmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZEJlc3RTY29yZSgpLnRoZW4oKGJlc3QpID0+IHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIGJlc3QpO1xuICAgICAgdGhpcy5vdmVybGF5cy5zZXRCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgcG9ydF9pbnNwZWN0b3JfYmVzdF9zY29yZTogTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgIH0pKTtcblxuICAgIC8vIFNob3cgVGl0bGUgRG9zc2llciBvdmVyIGxpdmUgYW5pbWF0ZWQgZGVza1xuICAgIHRoaXMub3ZlcmxheXMuc2hvd1RpdGxlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhcnRpY2xlVGV4dHVyZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd2YXBvcl9wdWZmJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTQpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3ZhcG9yX3B1ZmYnLCAzMiwgMzIpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2ZlYXRoZXJfcHVmZicpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjVlZmUwLCAxKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoMTQsIDgsIDIyLCA5KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdmZWF0aGVyX3B1ZmYnLCAyOCwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEZXNrQnV0dG9uKFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgc2hvcnRjdXQ6IHN0cmluZyxcbiAgICBiYXNlQ29sb3I6IG51bWJlcixcbiAgICBib3JkZXJDb2xvcjogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWQsXG4gICAgbGFiZWxDb2xvciA9ICcjZmRmNmUzJyxcbiAgICBzdWJDb2xvciA9ICcjZjBkZGIyJ1xuICApOiBEZXNrQnV0dG9uIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNiwgdGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBsYWJlbENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBzdWJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMiwgc2hvcnRjdXQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IHN1YkNvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbCwgc3ViTGFiZWxdKTtcblxuICAgIGNvbnN0IGJ0bjogRGVza0J1dHRvbiA9IHtcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGJnLFxuICAgICAgbGFiZWwsXG4gICAgICBzdWJMYWJlbCxcbiAgICAgIHdpZHRoOiAxNzAsXG4gICAgICBoZWlnaHQ6IDUyLFxuICAgICAgYmFzZUNvbG9yLFxuICAgICAgYm9yZGVyQ29sb3IsXG4gICAgfTtcblxuICAgIGNvbnN0IGhpdEFyZWEgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC04NSwgLTI2LCAxNzAsIDUyKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoaGl0QXJlYSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBpZiAoY29udGFpbmVyLmlucHV0KSB7XG4gICAgICBjb250YWluZXIuaW5wdXQuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIH1cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMC45NSxcbiAgICAgICAgc2NhbGVZOiAwLjk1LFxuICAgICAgICBkdXJhdGlvbjogNjAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICB9KTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVkcmF3RGVza0J1dHRvbihidG4pO1xuICAgIHJldHVybiBidG47XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0Rlc2tCdXR0b24oYnRuOiBEZXNrQnV0dG9uKTogdm9pZCB7XG4gICAgYnRuLmJnLmNsZWFyKCk7XG4gICAgY29uc3QgaHcgPSBidG4ud2lkdGggLyAyO1xuICAgIGNvbnN0IGhoID0gYnRuLmhlaWdodCAvIDI7XG4gICAgLy8gRHJvcCBzaGFkb3dcbiAgICBidG4uYmcuZmlsbFN0eWxlKDB4MTYwYjA1LCAwLjYpO1xuICAgIGJ0bi5iZy5maWxsUm91bmRlZFJlY3QoLWh3LCAtaGggKyA0LCBidG4ud2lkdGgsIGJ0bi5oZWlnaHQsIDYpO1xuICAgIC8vIE1haW4gcGxhdGVcbiAgICBidG4uYmcuZmlsbFN0eWxlKGJ0bi5iYXNlQ29sb3IsIDEpO1xuICAgIGJ0bi5iZy5saW5lU3R5bGUoMi41LCBidG4uYm9yZGVyQ29sb3IsIDEpO1xuICAgIGJ0bi5iZy5maWxsUm91bmRlZFJlY3QoLWh3LCAtaGgsIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgNik7XG4gICAgYnRuLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC1odywgLWhoLCBidG4ud2lkdGgsIGJ0bi5oZWlnaHQsIDYpO1xuICAgIC8vIEJyYXNzIGlubmVyIGhpZ2hsaWdodFxuICAgIGJ0bi5iZy5saW5lU3R5bGUoMSwgMHhmMmQ0OGYsIDAuNDUpO1xuICAgIGJ0bi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcgKyAzLCAtaGggKyAzLCBidG4ud2lkdGggLSA2LCBidG4uaGVpZ2h0IC0gNiwgNCk7XG5cbiAgICBpZiAoYnRuLmNvbnRhaW5lci5pbnB1dD8uaGl0QXJlYSBpbnN0YW5jZW9mIFBoYXNlci5HZW9tLlJlY3RhbmdsZSkge1xuICAgICAgYnRuLmNvbnRhaW5lci5pbnB1dC5oaXRBcmVhLnNldFRvKC1odywgLWhoLCBidG4ud2lkdGgsIGJ0bi5oZWlnaHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVG9wSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0MCk7XG4gICAgY29uc3Qgc3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmNGVhZDInLFxuICAgIH07XG4gICAgdGhpcy5odWRTaGlmdFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTSElGVCAxJywgc3R5bGUpLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDQxKTtcbiAgICB0aGlzLmh1ZFByb2dyZXNzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0NSQVRFUyAwLzYnLCBzdHlsZSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoNDEpO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRSAwJywgeyAuLi5zdHlsZSwgY29sb3I6ICcjZjVkMjdhJyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg0MSk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7IC4uLnN0eWxlLCBmb250U2l6ZTogJzEzcHgnLCBjb2xvcjogJyM4YmUwOWInIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQxKTtcbiAgICB0aGlzLmh1ZExpdmVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyNjY1IFx1MjY2NSBcdTI2NjUnLCB7IC4uLnN0eWxlLCBmb250U2l6ZTogJzE5cHgnLCBjb2xvcjogJyNlMzVkNTInIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg0MSk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDIpO1xuICAgIGNvbnN0IG1CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbUJnLmZpbGxTdHlsZSgweDNiMjIxNiwgMC45NSk7XG4gICAgbUJnLmxpbmVTdHlsZSgyLCAweGM5OWI0NCwgMSk7XG4gICAgbUJnLmZpbGxSb3VuZGVkUmVjdCgtMzYsIC0xOCwgNzIsIDM2LCA1KTtcbiAgICBtQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTM2LCAtMTgsIDcyLCAzNiwgNSk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYIE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjRlYWQyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbbUJnLCB0aGlzLm11dGVCdG5UZXh0XSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTM2LCAtMTgsIDcyLCAzNiksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgaWYgKHRoaXMubXV0ZUJ0bi5pbnB1dCkgdGhpcy5tdXRlQnRuLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICB0aGlzLm11dGVCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKCFrYikgcmV0dXJuO1xuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5vdmVybGF5cy5pc1JlbGFiZWxPcGVuKCkpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuaGFuZGxlU3RhbXBBY3Rpb24oKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1GJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5vdmVybGF5cy5pc1JlbGFiZWxPcGVuKCkpIHtcbiAgICAgICAgdGhpcy5vdmVybGF5cy5oaWRlUmVsYWJlbCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vcGVuUmVsYWJlbEZvclNlbGVjdGVkKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMub3ZlcmxheXMuaXNSZWxhYmVsT3BlbigpKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmhhbmRsZVJlcm91dGVBY3Rpb24oKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1IJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMub3ZlcmxheXMuaXNIYW5kYm9va09wZW4oKSkge1xuICAgICAgICAgIHRoaXMuY2xvc2VIYW5kYm9vaygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMub3BlbkhhbmRib29rKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1FU0MnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vdmVybGF5cy5pc0hhbmRib29rT3BlbigpKSB7XG4gICAgICAgIHRoaXMuY2xvc2VIYW5kYm9vaygpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm92ZXJsYXlzLmlzUmVsYWJlbE9wZW4oKSkge1xuICAgICAgICB0aGlzLm92ZXJsYXlzLmhpZGVSZWxhYmVsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tT05FJywgKCkgPT4gdGhpcy5vdmVybGF5cy50cmlnZ2VyUmVsYWJlbENob2ljZUJ5SW5kZXgoMCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMub3ZlcmxheXMudHJpZ2dlclJlbGFiZWxDaG9pY2VCeUluZGV4KDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1USFJFRScsICgpID0+IHRoaXMub3ZlcmxheXMudHJpZ2dlclJlbGFiZWxDaG9pY2VCeUluZGV4KDIpKTtcbiAgICBrYi5vbigna2V5ZG93bi1GT1VSJywgKCkgPT4gdGhpcy5vdmVybGF5cy50cmlnZ2VyUmVsYWJlbENob2ljZUJ5SW5kZXgoMykpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMzAwLCBoZWlnaHQpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDYwIHx8IHRoaXMudmlld1cgPCA3NjA7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHByb3BvcnRpb25hbGx5XG4gICAgY29uc3QgYmdUZXggPSB0aGlzLnRleHR1cmVzLmdldCgnZGVza19iZycpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld1cgLyBiZ1RleC53aWR0aCwgdGhpcy52aWV3SCAvIGJnVGV4LmhlaWdodCk7XG4gICAgdGhpcy5kZXNrQmcuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIENvbnZleW9yIGJlbHQgcG9zaXRpb25lZCBhY3Jvc3MgY2VudGVyIGRlc2sgdHJhY2tcbiAgICB0aGlzLmJlbHRZID0gTWF0aC5yb3VuZCh0aGlzLnZpZXdIICogKGNvbXBhY3QgPyAwLjQ3IDogMC40OCkpO1xuICAgIHRoaXMuYmVsdEhlaWdodCA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3SCAqIChjb21wYWN0ID8gMC40MiA6IDAuMzQpLCAxNDUsIDI1NSkpO1xuICAgIHRoaXMuY3JhdGVEaXNwbGF5U2l6ZSA9IE1hdGgucm91bmQodGhpcy5iZWx0SGVpZ2h0ICogMC45NCk7XG5cbiAgICBjb25zdCBiZWx0VGV4SCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdjb252ZXlvcl9iZWx0JykuZ2V0U291cmNlSW1hZ2UoKS5oZWlnaHQgfHwgMTAyNDtcbiAgICBjb25zdCB0aWxlU2NhbGVZID0gdGhpcy5iZWx0SGVpZ2h0IC8gYmVsdFRleEg7XG4gICAgdGhpcy5jb252ZXlvckJlbHRcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy5iZWx0WSlcbiAgICAgIC5zZXRTaXplKHRoaXMudmlld1csIHRoaXMuYmVsdEhlaWdodClcbiAgICAgIC5zZXRUaWxlU2NhbGUodGlsZVNjYWxlWSwgdGlsZVNjYWxlWSk7XG5cbiAgICAvLyBJbnNwZWN0aW9uIHpvbmUgYnJhc3MgYnJhY2tldCBpbiBjZW50ZXIgb2YgYmVsdFxuICAgIHRoaXMuaW5zcGVjdGlvblpvbmVHZnguY2xlYXIoKTtcbiAgICBjb25zdCB6b25lVyA9IE1hdGgubWluKHRoaXMudmlld1cgKiAwLjQ0LCB0aGlzLmNyYXRlRGlzcGxheVNpemUgKiAyLjEpO1xuICAgIGNvbnN0IHpvbmVIID0gdGhpcy5iZWx0SGVpZ2h0ICsgMTI7XG4gICAgdGhpcy5pbnNwZWN0aW9uWm9uZUdmeC5saW5lU3R5bGUoMiwgMHhlOGJlNjYsIDAuMzUpO1xuICAgIHRoaXMuaW5zcGVjdGlvblpvbmVHZnguc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLnZpZXdXIC8gMiAtIHpvbmVXIC8gMixcbiAgICAgIHRoaXMuYmVsdFkgLSB6b25lSCAvIDIsXG4gICAgICB6b25lVyxcbiAgICAgIHpvbmVILFxuICAgICAgOFxuICAgICk7XG5cbiAgICAvLyBUb3AgSFVEIGJhciAoc2FmZSB0b3AtbGVmdCBjbGVhcmFuY2Ugb24gcGhvbmVzKVxuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDQgOiA1MjtcbiAgICBjb25zdCBodWRZID0gY29tcGFjdCA/IDI4IDogMzQ7XG4gICAgY29uc3QgaHVkUGFkWCA9IGNvbXBhY3QgPyAxNiA6IDI0O1xuICAgIGNvbnN0IGJhclcgPSB0aGlzLnZpZXdXIC0gaHVkUGFkWCAqIDI7XG4gICAgdGhpcy5odWRCYXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEJhckdmeC5maWxsU3R5bGUoMHgyNjE0MGIsIDAuOSk7XG4gICAgdGhpcy5odWRCYXJHZngubGluZVN0eWxlKDIsIDB4Yzk5YjQ0LCAwLjk1KTtcbiAgICB0aGlzLmh1ZEJhckdmeC5maWxsUm91bmRlZFJlY3QoaHVkUGFkWCwgaHVkWSAtIGh1ZEggLyAyLCBiYXJXLCBodWRILCA2KTtcbiAgICB0aGlzLmh1ZEJhckdmeC5zdHJva2VSb3VuZGVkUmVjdChodWRQYWRYLCBodWRZIC0gaHVkSCAvIDIsIGJhclcsIGh1ZEgsIDYpO1xuXG4gICAgY29uc3QgaHVkRm9udFNpemUgPSBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnO1xuICAgIHRoaXMuaHVkU2hpZnRUZXh0LnNldEZvbnRTaXplKGh1ZEZvbnRTaXplKS5zZXRQb3NpdGlvbihodWRQYWRYICsgMTQsIGh1ZFkpO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaHVkRm9udFNpemUpXG4gICAgICAuc2V0UG9zaXRpb24oaHVkUGFkWCArIChjb21wYWN0ID8gOTQgOiAxMTgpLCBodWRZKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgaHVkWSAtIChjb21wYWN0ID8gMCA6IDQpKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIsIGh1ZFkgKyAxMykuc2V0VmlzaWJsZSghY29tcGFjdCAmJiB0aGlzLnN0cmVhayA+PSAyKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24odGhpcy52aWV3VyAtIGh1ZFBhZFggLSA0NiwgaHVkWSk7XG4gICAgdGhpcy5odWRMaXZlc1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE2cHgnIDogJzIwcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLSBodWRQYWRYIC0gOTQsIGh1ZFkpO1xuXG4gICAgLy8gQm90dG9tIGRlc2sgY29udHJvbHMgJiBwcm9wc1xuICAgIGNvbnN0IGJvdHRvbVkgPSB0aGlzLnZpZXdIIC0gKGNvbXBhY3QgPyAzNiA6IDU0KTtcbiAgICBjb25zdCBidG5HYXAgPSBjb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IE1hdGgubWluKDEzOCwgKHRoaXMudmlld1cgLSAxODApIC8gMykgOiAxNzY7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NiA6IDU0O1xuXG4gICAgY29uc3QgYnV0dG9ucyA9IFt0aGlzLmJ0blN0YW1wLCB0aGlzLmJ0blJlbGFiZWwsIHRoaXMuYnRuUmVyb3V0ZV07XG4gICAgYnV0dG9ucy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgIGIud2lkdGggPSBNYXRoLm1heCgxMDYsIGJ0blcpO1xuICAgICAgYi5oZWlnaHQgPSBidG5IO1xuICAgICAgYi5sYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcbiAgICAgIGIuc3ViTGFiZWwuc2V0VmlzaWJsZSghY29tcGFjdCk7XG4gICAgICBiLmxhYmVsLnNldFkoY29tcGFjdCA/IDAgOiAtNyk7XG4gICAgICB0aGlzLnJlZHJhd0Rlc2tCdXR0b24oYik7XG4gICAgICBjb25zdCBvZmZzZXRYID0gKGlkeCAtIDEpICogKGIud2lkdGggKyBidG5HYXApO1xuICAgICAgYi5jb250YWluZXIuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIgKyBvZmZzZXRYLCBib3R0b21ZKTtcbiAgICB9KTtcblxuICAgIC8vIEhhbmRib29rIHByb3Agb24gbG93ZXItbGVmdCBkZXNrXG4gICAgY29uc3QgcHJvcFNjYWxlID0gY29tcGFjdCA/IDAuMjQgOiAwLjM2O1xuICAgIGNvbnN0IGxlZnRQcm9wWCA9IE1hdGgubWF4KDU0LCBodWRQYWRYICsgKGNvbXBhY3QgPyAzOCA6IDY2KSk7XG4gICAgdGhpcy5oYW5kYm9va1Byb3Auc2V0UG9zaXRpb24obGVmdFByb3BYLCBib3R0b21ZIC0gKGNvbXBhY3QgPyA0IDogOCkpLnNldFNjYWxlKHByb3BTY2FsZSk7XG4gICAgdGhpcy5oYW5kYm9va0JhZGdlXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFByb3BYLCBib3R0b21ZICsgKGNvbXBhY3QgPyAyMiA6IDM0KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcblxuICAgIC8vIFJ1YmJlciBzdGFtcCBwcm9wIG9uIGxvd2VyLXJpZ2h0IGRlc2tcbiAgICB0aGlzLnN0YW1wSG9tZVggPSB0aGlzLnZpZXdXIC0gTWF0aC5tYXgoNTQsIGh1ZFBhZFggKyAoY29tcGFjdCA/IDM4IDogNjgpKTtcbiAgICB0aGlzLnN0YW1wSG9tZVkgPSBib3R0b21ZIC0gKGNvbXBhY3QgPyA0IDogMTApO1xuICAgIHRoaXMuc3RhbXBQcm9wLnNldFBvc2l0aW9uKHRoaXMuc3RhbXBIb21lWCwgdGhpcy5zdGFtcEhvbWVZKS5zZXRTY2FsZShjb21wYWN0ID8gMC4zIDogMC40NCk7XG5cbiAgICAvLyBUb2FzdCAmIFZJUCBiYW5uZXIgcG9zaXRpb25zXG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgaHVkWSArIGh1ZEggLyAyICsgMjYpO1xuICAgIHRoaXMudmlwQmFubmVyLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLyAyLCB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SGVpZ2h0IC8gMiAtIDMwKTtcblxuICAgIC8vIFJlcG9zaXRpb24gZXhpc3RpbmcgY3JhdGVzIG9udG8gYmVsdCBZIGFuZCBzY2FsZVxuICAgIGZvciAoY29uc3QgY3JhdGUgb2YgdGhpcy5jcmF0ZXMpIHtcbiAgICAgIGNyYXRlLmNvbnRhaW5lci55ID0gdGhpcy5iZWx0WTtcbiAgICAgIHRoaXMuc2NhbGVDcmF0ZVZpc3VhbHMoY3JhdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRSdW5TdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5jcmVkaXRzID0gMDtcbiAgICB0aGlzLmxpdmVzID0gdGhpcy5tYXhMaXZlcztcbiAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5jcmF0ZXNDbGVhcmVkSW5TaGlmdCA9IDA7XG4gICAgdGhpcy5jcmF0ZXNUYXJnZXRJblNoaWZ0ID0gZ2V0U2hpZnRDb25maWcoMSkuY3JhdGVzVGFyZ2V0O1xuICAgIHRoaXMudG90YWxJbnNwZWN0ZWQgPSAwO1xuICAgIHRoaXMudG90YWxDb3JyZWN0ID0gMDtcbiAgICB0aGlzLnRvdGFsTWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuc2hpZnRDbGVhcmVkID0gMDtcbiAgICB0aGlzLnNoaWZ0TWlzdGFrZXMgPSAwO1xuICAgIHRoaXMudXBncmFkZXMgPSB7XG4gICAgICB0YWJUcmFuc2l0aW9uOiBmYWxzZSxcbiAgICAgIHRhYlBvbHlhdG9taWM6IGZhbHNlLFxuICAgICAgdGFiQ292YWxlbnQ6IGZhbHNlLFxuICAgICAgY29udmV5b3JCcmFrZXM6IGZhbHNlLFxuICAgICAgZ3VsbFdoaXN0bGU6IGZhbHNlLFxuICAgIH07XG4gICAgdGhpcy5yZWNlbnRDb21wb3VuZElkcyA9IFtdO1xuICAgIHRoaXMuY2xlYXJBbGxDcmF0ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFJ1blN0YXRlKCk7XG4gICAgdGhpcy5vdmVybGF5cy5oaWRlQWxsTW9kYWxzKCk7XG4gICAgdGhpcy5iZWdpblNoaWZ0KDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpblNoaWZ0KHNoaWZ0TnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQWxsQ3JhdGVzKCk7XG4gICAgdGhpcy5vdmVybGF5cy5oaWRlQWxsTW9kYWxzKCk7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaGlmdCA9IHNoaWZ0TnVtO1xuICAgIGNvbnN0IGNmZyA9IGdldFNoaWZ0Q29uZmlnKHNoaWZ0TnVtKTtcbiAgICB0aGlzLmNyYXRlc0NsZWFyZWRJblNoaWZ0ID0gMDtcbiAgICB0aGlzLmNyYXRlc1RhcmdldEluU2hpZnQgPSBjZmcuY3JhdGVzVGFyZ2V0O1xuICAgIHRoaXMuc2hpZnRDbGVhcmVkID0gMDtcbiAgICB0aGlzLnNoaWZ0TWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IGNmZy5zcGF3bkludGVydmFsU2VjICogMC43MjtcbiAgICB0aGlzLmd1bGxUaW1lciA9IHRoaXMudXBncmFkZXMuZ3VsbFdoaXN0bGUgPyBjZmcuZ3VsbEludGVydmFsU2VjICogMS45IDogY2ZnLmd1bGxJbnRlcnZhbFNlYyAqIDAuODU7XG4gICAgY29uc3QgZmlyc3RDcmF0ZSA9IHRoaXMuc3Bhd25DcmF0ZShmYWxzZSk7XG4gICAgZmlyc3RDcmF0ZS5jb250YWluZXIueCA9IE1hdGgubWF4KDEzMCwgdGhpcy5jcmF0ZURpc3BsYXlTaXplICogMC43NSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5zaG93VG9hc3QoYFNoaWZ0ICR7c2hpZnROdW19IHN0YXJ0ZWQgXHUyMDE0IGluc3BlY3QgJHtjZmcuY3JhdGVzVGFyZ2V0fSBjcmF0ZXMhYCwgMHgzYjIyMTYsIDIuMik7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsQ3JhdGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyYXRlcykge1xuICAgICAgYy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNyYXRlcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRDcmF0ZUlkID0gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gZ2V0U2hpZnRDb25maWcodGhpcy5zaGlmdCk7XG4gICAgY29uc3QgYnJha2VGYWN0b3IgPSB0aGlzLnVwZ3JhZGVzLmNvbnZleW9yQnJha2VzID8gMC44IDogMS4wO1xuICAgIGNvbnN0IGJlbHRTcGVlZCA9IGNmZy5iZWx0U3BlZWRQeFBlclNlYyAqIGJyYWtlRmFjdG9yO1xuXG4gICAgLy8gQWx3YXlzIHNjcm9sbCBjb252ZXlvciBnZW50bHkgb24gdGl0bGUgc2NyZWVuIGZvciBsaXZpbmcgd29ybGRcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmNvbnZleW9yQmVsdC50aWxlUG9zaXRpb25YIC09IDI4ICogZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU2Nyb2xsIGNvbnZleW9yIGJlbHRcbiAgICBjb25zdCBiZWx0VGV4SCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdjb252ZXlvcl9iZWx0JykuZ2V0U291cmNlSW1hZ2UoKS5oZWlnaHQgfHwgMTAyNDtcbiAgICBjb25zdCB0aWxlU2NhbGVZID0gdGhpcy5iZWx0SGVpZ2h0IC8gYmVsdFRleEg7XG4gICAgdGhpcy5jb252ZXlvckJlbHQudGlsZVBvc2l0aW9uWCAtPSAoYmVsdFNwZWVkIC8gTWF0aC5tYXgoMC4wNSwgdGlsZVNjYWxlWSkpICogZHQ7XG5cbiAgICAvLyBUb2FzdCBkZWNheVxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBjcmF0ZXNcbiAgICB0aGlzLnNwYXduVGltZXIgLT0gZHQ7XG4gICAgY29uc3QgdW5yZXNvbHZlZENvdW50ID0gdGhpcy5jcmF0ZXMuZmlsdGVyKChjKSA9PiAhYy5yZXNvbHZlZCkubGVuZ3RoO1xuICAgIGNvbnN0IG5lZWRNb3JlID0gdGhpcy5jcmF0ZXNDbGVhcmVkSW5TaGlmdCArIHVucmVzb2x2ZWRDb3VudCA8IHRoaXMuY3JhdGVzVGFyZ2V0SW5TaGlmdDtcbiAgICBjb25zdCBoYXNMZWZ0Um9vbSA9IHRoaXMuY3JhdGVzLmV2ZXJ5KChjKSA9PiBjLmNvbnRhaW5lci54ID4gdGhpcy5jcmF0ZURpc3BsYXlTaXplICogMS4yNSk7XG5cbiAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDAgJiYgbmVlZE1vcmUgJiYgdW5yZXNvbHZlZENvdW50IDwgMyAmJiBoYXNMZWZ0Um9vbSkge1xuICAgICAgY29uc3QgaXNWaXAgPSBNYXRoLnJhbmRvbSgpIDwgY2ZnLnZpcENoYW5jZSAmJiB0aGlzLmNyYXRlc0NsZWFyZWRJblNoaWZ0ID4gMDtcbiAgICAgIHRoaXMuc3Bhd25DcmF0ZShpc1ZpcCk7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSBjZmcuc3Bhd25JbnRlcnZhbFNlYztcbiAgICB9XG5cbiAgICAvLyBTb290eSBndWxsIHZpc2l0c1xuICAgIHRoaXMuZ3VsbFRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmd1bGxUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnRyeVNwYXduR3VsbCgpO1xuICAgICAgdGhpcy5ndWxsVGltZXIgPSB0aGlzLnVwZ3JhZGVzLmd1bGxXaGlzdGxlID8gY2ZnLmd1bGxJbnRlcnZhbFNlYyAqIDEuOSA6IGNmZy5ndWxsSW50ZXJ2YWxTZWM7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNyYXRlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNyYXRlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgY3JhdGUgPSB0aGlzLmNyYXRlc1tpXTtcbiAgICAgIGlmIChjcmF0ZS5yZXNvbHZlZCkge1xuICAgICAgICBjcmF0ZS5jb250YWluZXIueCArPSBiZWx0U3BlZWQgKiAzLjggKiBkdDtcbiAgICAgICAgaWYgKGNyYXRlLmNvbnRhaW5lci54ID4gdGhpcy52aWV3VyArIHRoaXMuY3JhdGVEaXNwbGF5U2l6ZSkge1xuICAgICAgICAgIGNyYXRlLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5jcmF0ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzcGVlZE11bHQgPSBjcmF0ZS5pc1ZpcCA/IDEuMTggOiAxLjA7XG4gICAgICBjcmF0ZS5jb250YWluZXIueCArPSBiZWx0U3BlZWQgKiBzcGVlZE11bHQgKiBkdDtcbiAgICAgIGNyYXRlLnN0YWJpbGl0eSAtPSBkdDtcblxuICAgICAgLy8gVXBkYXRlIHN0YWJpbGl0eSBiYXJcbiAgICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoY3JhdGUuc3RhYmlsaXR5IC8gY3JhdGUubWF4U3RhYmlsaXR5LCAwLCAxKTtcbiAgICAgIGNyYXRlLnN0YWJpbGl0eUZpbGwuc2V0U2NhbGUocmF0aW8sIDEpO1xuICAgICAgaWYgKHJhdGlvIDwgMC4zNSkge1xuICAgICAgICBjcmF0ZS5zdGFiaWxpdHlGaWxsLnNldEZpbGxTdHlsZSgweGM5MzYyOCk7XG4gICAgICAgIGNyYXRlLmhpc3NDb29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKGNyYXRlLmhpc3NDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgY3JhdGUuaGlzc0Nvb2xkb3duID0gMC43O1xuICAgICAgICAgIHRoaXMuZW1pdFZhcG9ySGlzcyhjcmF0ZSk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU3VidGxlIHJhdHRsZSB3aGVuIGRlc3RhYmlsaXppbmdcbiAgICAgICAgY3JhdGUuY3JhdGVTcHJpdGUueCA9IE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjA0NSkgKiAyLjI7XG4gICAgICB9IGVsc2UgaWYgKHJhdGlvIDwgMC42NSkge1xuICAgICAgICBjcmF0ZS5zdGFiaWxpdHlGaWxsLnNldEZpbGxTdHlsZSgweGQ5OTIyNik7XG4gICAgICAgIGNyYXRlLmNyYXRlU3ByaXRlLnggPSAwO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3JhdGUuc3RhYmlsaXR5RmlsbC5zZXRGaWxsU3R5bGUoMHgyZjg1NGIpO1xuICAgICAgICBjcmF0ZS5jcmF0ZVNwcml0ZS54ID0gMDtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgZGVzdGFiaWxpemF0aW9uIG9yIGZhbGxpbmcgb2ZmIHJpZ2h0IGVuZCBvZiBiZWx0XG4gICAgICBjb25zdCBwYXNzZWRSaWdodCA9IGNyYXRlLmNvbnRhaW5lci54ID4gdGhpcy52aWV3VyArIHRoaXMuY3JhdGVEaXNwbGF5U2l6ZSAqIDAuNDU7XG4gICAgICBpZiAoY3JhdGUuc3RhYmlsaXR5IDw9IDAgfHwgcGFzc2VkUmlnaHQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDcmF0ZUZhaWxlZChcbiAgICAgICAgICBjcmF0ZSxcbiAgICAgICAgICBjcmF0ZS5zdGFiaWxpdHkgPD0gMFxuICAgICAgICAgICAgPyBgJHtjcmF0ZS5lbnRyeS5mb3JtdWxhfSBkZXN0YWJpbGl6ZWQgb24gdGhlIGJlbHQhYFxuICAgICAgICAgICAgOiBgJHtjcmF0ZS5lbnRyeS5mb3JtdWxhfSBzbGlwcGVkIHBhc3QgdGhlIGRlc2shYFxuICAgICAgICApO1xuICAgICAgICBjcmF0ZS5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNyYXRlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQXV0by1zZWxlY3QgZmlyc3QgdW5yZXNvbHZlZCBjcmF0ZSBpZiBub25lIHNlbGVjdGVkXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDcmF0ZUlkID09PSBudWxsIHx8ICF0aGlzLmdldFNlbGVjdGVkQ3JhdGUoKSkge1xuICAgICAgY29uc3QgZmlyc3QgPSB0aGlzLmNyYXRlcy5maW5kKChjKSA9PiAhYy5yZXNvbHZlZCk7XG4gICAgICB0aGlzLnNlbGVjdENyYXRlKGZpcnN0ID8gZmlyc3QuaWQgOiBudWxsKTtcbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrU2hpZnRDb21wbGV0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwaWNrQ29tcG91bmQoKTogQ29tcG91bmRFbnRyeSB7XG4gICAgY29uc3QgcG9vbCA9IENPTVBPVU5EX0JBTksuZmlsdGVyKChjKSA9PiAhdGhpcy5yZWNlbnRDb21wb3VuZElkcy5pbmNsdWRlcyhjLmlkKSk7XG4gICAgY29uc3Qgc291cmNlID0gcG9vbC5sZW5ndGggPiAwID8gcG9vbCA6IENPTVBPVU5EX0JBTks7XG4gICAgY29uc3QgZW50cnkgPSBzb3VyY2VbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogc291cmNlLmxlbmd0aCldO1xuICAgIHRoaXMucmVjZW50Q29tcG91bmRJZHMucHVzaChlbnRyeS5pZCk7XG4gICAgaWYgKHRoaXMucmVjZW50Q29tcG91bmRJZHMubGVuZ3RoID4gMTQpIHtcbiAgICAgIHRoaXMucmVjZW50Q29tcG91bmRJZHMuc2hpZnQoKTtcbiAgICB9XG4gICAgcmV0dXJuIGVudHJ5O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNyYXRlKGlzVmlwOiBib29sZWFuKTogQ3JhdGVFbnRpdHkge1xuICAgIGNvbnN0IGNmZyA9IGdldFNoaWZ0Q29uZmlnKHRoaXMuc2hpZnQpO1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5waWNrQ29tcG91bmQoKTtcbiAgICBjb25zdCBpc01pc2xhYmVsZWQgPSBNYXRoLnJhbmRvbSgpIDwgY2ZnLm1pc2xhYmVsQ2hhbmNlO1xuICAgIGNvbnN0IGNsYWltZWROYW1lID0gaXNNaXNsYWJlbGVkXG4gICAgICA/IGVudHJ5Lndyb25nTmFtZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogZW50cnkud3JvbmdOYW1lcy5sZW5ndGgpXVxuICAgICAgOiBlbnRyeS5jb3JyZWN0TmFtZTtcblxuICAgIGNvbnN0IG1heFN0YWJpbGl0eSA9IGlzVmlwID8gY2ZnLmNyYXRlU3RhYmlsaXR5U2VjICogMC43OCA6IGNmZy5jcmF0ZVN0YWJpbGl0eVNlYztcbiAgICBjb25zdCBzdGFydFggPSAtdGhpcy5jcmF0ZURpc3BsYXlTaXplICogMC41NTtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoc3RhcnRYLCB0aGlzLmJlbHRZKS5zZXREZXB0aCgxMik7XG5cbiAgICBjb25zdCBjcmF0ZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgaXNWaXAgPyAnY3JhdGVfdmlwJyA6ICdjcmF0ZV9zdGFuZGFyZCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzZWxlY3RSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCB0YWdCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTUyLCBpc1ZpcCA/ICdcdTI2MDUgVklQIFBSSU9SSVRZIFx1MjYwNScgOiAnTUFOSUZFU1QgVEFHJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGlzVmlwID8gJyM4YTFjMTQnIDogJyM3MzU4M2MnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGZvcm11bGFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0yNCwgZW50cnkuZm9ybXVsYSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMjAxMzBhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBuYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxNCwgY2xhaW1lZE5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyZDFjMTEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAxMzIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoaW50U3RyaXAgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNDQsIHRoaXMuZ2V0UXVpY2tSZWZCYWRnZShlbnRyeS5jYXRlZ29yeSksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICc5cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWQ1ZTM0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFiaWxpdHlCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCA1NiwgMTE4LCA3LCAweDNiMjgxYykuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3Qgc3RhYmlsaXR5RmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgtNTksIDU2LCAxMTgsIDcsIDB4MmY4NTRiKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgc2VsZWN0UmluZyxcbiAgICAgIGNyYXRlU3ByaXRlLFxuICAgICAgdGFnQmcsXG4gICAgICBiYWRnZVRleHQsXG4gICAgICBmb3JtdWxhVGV4dCxcbiAgICAgIG5hbWVUZXh0LFxuICAgICAgaGludFN0cmlwLFxuICAgICAgc3RhYmlsaXR5QmcsXG4gICAgICBzdGFiaWxpdHlGaWxsLFxuICAgIF0pO1xuXG4gICAgY29uc3QgY3JhdGU6IENyYXRlRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dENyYXRlSWQrKyxcbiAgICAgIGVudHJ5LFxuICAgICAgY2xhaW1lZE5hbWUsXG4gICAgICBpc01pc2xhYmVsZWQsXG4gICAgICBpc1JlbGFiZWxlZDogZmFsc2UsXG4gICAgICBpc1ZpcCxcbiAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICAgIHJlc29sdmVkQWN0aW9uOiBudWxsLFxuICAgICAgc3RhYmlsaXR5OiBtYXhTdGFiaWxpdHksXG4gICAgICBtYXhTdGFiaWxpdHksXG4gICAgICBoYXNHdWxsOiBmYWxzZSxcbiAgICAgIGhpc3NDb29sZG93bjogMC4yLFxuICAgICAgdmFwb3JDb2xvcjogVkFQT1JfQ09MT1JTW2VudHJ5LmNhdGVnb3J5XSxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGNyYXRlU3ByaXRlLFxuICAgICAgc2VsZWN0UmluZyxcbiAgICAgIHRhZ0JnLFxuICAgICAgZm9ybXVsYVRleHQsXG4gICAgICBuYW1lVGV4dCxcbiAgICAgIGJhZGdlVGV4dCxcbiAgICAgIGhpbnRTdHJpcCxcbiAgICAgIHN0YWJpbGl0eUJnLFxuICAgICAgc3RhYmlsaXR5RmlsbCxcbiAgICAgIHN0YW1wTWFyazogbnVsbCxcbiAgICAgIGd1bGxTcHJpdGU6IG51bGwsXG4gICAgfTtcblxuICAgIHRoaXMuc2NhbGVDcmF0ZVZpc3VhbHMoY3JhdGUpO1xuXG4gICAgLy8gTWFrZSBjcmF0ZSBjbGlja2FibGUvdGFwcGFibGVcbiAgICBjb25zdCBoaXRTaXplID0gdGhpcy5jcmF0ZURpc3BsYXlTaXplICogMC45MjtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1oaXRTaXplIC8gMiwgLWhpdFNpemUgLyAyLCBoaXRTaXplLCBoaXRTaXplKSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgaWYgKGNvbnRhaW5lci5pbnB1dCkgY29udGFpbmVyLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IGNyYXRlLnJlc29sdmVkKSByZXR1cm47XG4gICAgICBpZiAoY3JhdGUuaGFzR3VsbCkge1xuICAgICAgICB0aGlzLnNob29HdWxsKGNyYXRlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDcmF0ZUlkID09PSBjcmF0ZS5pZCkge1xuICAgICAgICB0aGlzLm9wZW5SZWxhYmVsRm9yU2VsZWN0ZWQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NsaWNrJywgMC40KTtcbiAgICAgICAgdGhpcy5zZWxlY3RDcmF0ZShjcmF0ZS5pZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNyYXRlcy5wdXNoKGNyYXRlKTtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkQ3JhdGVJZCA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5zZWxlY3RDcmF0ZShjcmF0ZS5pZCk7XG4gICAgfVxuXG4gICAgaWYgKGlzVmlwKSB7XG4gICAgICB0aGlzLmFubm91bmNlVmlwUnVzaCgpO1xuICAgIH1cblxuICAgIHJldHVybiBjcmF0ZTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UXVpY2tSZWZCYWRnZShjYXRlZ29yeTogQ29tcG91bmRDYXRlZ29yeSk6IHN0cmluZyB7XG4gICAgaWYgKGNhdGVnb3J5ID09PSAndHJhbnNpdGlvbicgJiYgdGhpcy51cGdyYWRlcy50YWJUcmFuc2l0aW9uKSByZXR1cm4gJ1RBQjogUk9NQU4gTlVNRVJBTCc7XG4gICAgaWYgKGNhdGVnb3J5ID09PSAncG9seWF0b21pYycgJiYgdGhpcy51cGdyYWRlcy50YWJQb2x5YXRvbWljKSByZXR1cm4gJ1RBQjogLUlERSAvIC1BVEUgLyAtSVRFJztcbiAgICBpZiAoY2F0ZWdvcnkgPT09ICdjb3ZhbGVudCcgJiYgdGhpcy51cGdyYWRlcy50YWJDb3ZhbGVudCkgcmV0dXJuICdUQUI6IEdSRUVLIFBSRUZJWCc7XG4gICAgcmV0dXJuICcnO1xuICB9XG5cbiAgcHJpdmF0ZSBzY2FsZUNyYXRlVmlzdWFscyhjcmF0ZTogQ3JhdGVFbnRpdHkpOiB2b2lkIHtcbiAgICAvLyBjcmF0ZV9zdGFuZGFyZCBhbmQgY3JhdGVfdmlwIGhhdmUgMzIwcHggb3BhcXVlIGJvZHkgaW5zaWRlIDUxMnB4IHBhZGRlZCBjYW52YXNcbiAgICBjb25zdCBzcHJpdGVTY2FsZSA9IHRoaXMuY3JhdGVEaXNwbGF5U2l6ZSAvIDMyMDtcbiAgICBjcmF0ZS5jcmF0ZVNwcml0ZS5zZXRTY2FsZShzcHJpdGVTY2FsZSk7XG5cbiAgICBjb25zdCB0YWdXID0gTWF0aC5yb3VuZCh0aGlzLmNyYXRlRGlzcGxheVNpemUgKiAwLjcyKTtcbiAgICBjb25zdCB0YWdIID0gTWF0aC5yb3VuZCh0aGlzLmNyYXRlRGlzcGxheVNpemUgKiAwLjY4KTtcblxuICAgIGNyYXRlLnRhZ0JnLmNsZWFyKCk7XG4gICAgY3JhdGUudGFnQmcuZmlsbFN0eWxlKGNyYXRlLmlzUmVsYWJlbGVkID8gMHhmYmY2ZTQgOiAweGY0ZWFkMiwgMC45OCk7XG4gICAgY3JhdGUudGFnQmcubGluZVN0eWxlKDIsIGNyYXRlLmlzUmVsYWJlbGVkID8gMHgxZjZiM2IgOiAweDVjNDEyOCwgMSk7XG4gICAgY3JhdGUudGFnQmcuZmlsbFJvdW5kZWRSZWN0KC10YWdXIC8gMiwgLXRhZ0ggLyAyLCB0YWdXLCB0YWdILCA0KTtcbiAgICBjcmF0ZS50YWdCZy5zdHJva2VSb3VuZGVkUmVjdCgtdGFnVyAvIDIsIC10YWdIIC8gMiwgdGFnVywgdGFnSCwgNCk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5jcmF0ZURpc3BsYXlTaXplIDwgMTY1O1xuICAgIGNyYXRlLmJhZGdlVGV4dC5zZXRZKC10YWdIICogMC4zOCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnKTtcbiAgICBjcmF0ZS5mb3JtdWxhVGV4dC5zZXRZKC10YWdIICogMC4xNikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOXB4JyA6ICcyNHB4Jyk7XG4gICAgY3JhdGUubmFtZVRleHRcbiAgICAgIC5zZXRZKHRhZ0ggKiAwLjEyKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aCh0YWdXIC0gMTQpO1xuICAgIGNyYXRlLmhpbnRTdHJpcC5zZXRZKHRhZ0ggKiAwLjM0KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzhweCcgOiAnOXB4Jyk7XG5cbiAgICBjb25zdCBpc1NlbGVjdGVkID0gY3JhdGUuaWQgPT09IHRoaXMuc2VsZWN0ZWRDcmF0ZUlkICYmICFjcmF0ZS5yZXNvbHZlZDtcbiAgICBjcmF0ZS5zZWxlY3RSaW5nLmNsZWFyKCk7XG4gICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmNyYXRlRGlzcGxheVNpemUgKiAwLjU0O1xuICAgICAgY3JhdGUuc2VsZWN0UmluZy5saW5lU3R5bGUoNCwgMHhmNWNmNmIsIDAuOTUpO1xuICAgICAgY3JhdGUuc2VsZWN0UmluZy5zdHJva2VSb3VuZGVkUmVjdCgtciwgLXIsIHIgKiAyLCByICogMiwgMTApO1xuICAgIH1cblxuICAgIGlmIChjcmF0ZS5jb250YWluZXIuaW5wdXQ/LmhpdEFyZWEgaW5zdGFuY2VvZiBQaGFzZXIuR2VvbS5SZWN0YW5nbGUpIHtcbiAgICAgIGNvbnN0IGhpdFNpemUgPSB0aGlzLmNyYXRlRGlzcGxheVNpemUgKiAwLjk0O1xuICAgICAgY3JhdGUuY29udGFpbmVyLmlucHV0LmhpdEFyZWEuc2V0VG8oLWhpdFNpemUgLyAyLCAtaGl0U2l6ZSAvIDIsIGhpdFNpemUsIGhpdFNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0Q3JhdGUoaWQ6IG51bWJlciB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQ3JhdGVJZCA9IGlkO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyYXRlcykge1xuICAgICAgdGhpcy5zY2FsZUNyYXRlVmlzdWFscyhjKTtcbiAgICB9XG4gICAgaWYgKHRoaXMub3ZlcmxheXMuaXNSZWxhYmVsT3BlbigpKSB7XG4gICAgICB0aGlzLm92ZXJsYXlzLmhpZGVSZWxhYmVsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZWxlY3RlZENyYXRlKCk6IENyYXRlRW50aXR5IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDcmF0ZUlkID09PSBudWxsKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5jcmF0ZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5zZWxlY3RlZENyYXRlSWQgJiYgIWMucmVzb2x2ZWQpID8/IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN0YW1wQWN0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGNyYXRlID0gdGhpcy5nZXRTZWxlY3RlZENyYXRlKCk7XG4gICAgaWYgKCFjcmF0ZSkgcmV0dXJuO1xuICAgIGlmIChjcmF0ZS5oYXNHdWxsKSB7XG4gICAgICB0aGlzLnNob29HdWxsKGNyYXRlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnRvdGFsSW5zcGVjdGVkKys7XG4gICAgdGhpcy5hbmltYXRlU3RhbXBTbGFtKGNyYXRlLmNvbnRhaW5lci54LCBjcmF0ZS5jb250YWluZXIueSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfc3RhbXAnLCAwLjcpO1xuICAgIHZpYnJhdGVMaWdodCgxNik7XG5cbiAgICBpZiAoIWNyYXRlLmlzTWlzbGFiZWxlZCkge1xuICAgICAgLy8gQ29ycmVjdGx5IHN0YW1wZWQgdmFsaWQgKG9yIGZyZXNobHkgcmVsYWJlbGVkKSBjcmF0ZSFcbiAgICAgIGNyYXRlLnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIGNyYXRlLnJlc29sdmVkQWN0aW9uID0gJ2NsZWFyZWQnO1xuICAgICAgdGhpcy5hZGRTdGFtcE1hcmsoY3JhdGUsICdDTEVBUkVEJywgMHgxZjZiM2IpO1xuXG4gICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgdGhpcy50b3RhbENvcnJlY3QrKztcbiAgICAgIHRoaXMuY3JhdGVzQ2xlYXJlZEluU2hpZnQrKztcbiAgICAgIHRoaXMuc2hpZnRDbGVhcmVkKys7XG5cbiAgICAgIGNvbnN0IGJhc2VQdHMgPSBjcmF0ZS5pc1JlbGFiZWxlZCA/IDEzMCA6IDEwMDtcbiAgICAgIGNvbnN0IHZpcE11bHQgPSBjcmF0ZS5pc1ZpcCA/IDIgOiAxO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbig4MCwgKHRoaXMuc3RyZWFrIC0gMSkgKiAxNSk7XG4gICAgICBjb25zdCBlYXJuZWQgPSAoYmFzZVB0cyArIHN0cmVha0JvbnVzKSAqIHZpcE11bHQ7XG5cbiAgICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgICAgdGhpcy5jcmVkaXRzICs9IE1hdGgucm91bmQoZWFybmVkICogMC40NSk7XG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgICAgc2F2ZUJlc3RTY29yZSh0aGlzLmJlc3RTY29yZSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NvcnJlY3QnLCAwLjU1KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgJHtjcmF0ZS5lbnRyeS5mb3JtdWxhfSBcdTIwMTQgJHtjcmF0ZS5lbnRyeS5jb3JyZWN0TmFtZX0gY2xlYXJlZCEgKyR7ZWFybmVkfWAsXG4gICAgICAgIDB4MWY2YjNiLFxuICAgICAgICAyLjBcbiAgICAgICk7XG4gICAgICB0aGlzLnNlbGVjdE5leHRVbnJlc29sdmVkQ3JhdGUoKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgdGhpcy5jaGVja1NoaWZ0Q29tcGxldGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3RhbXBlZCBhIG1pc2xhYmVsZWQgY3JhdGUgYXMgY2xlYXJlZCAtPiBEb2NrIFBlbmFsdHkhXG4gICAgICB0aGlzLmFwcGx5RG9ja1BlbmFsdHkoXG4gICAgICAgIGBNaXNsYWJlbGVkISAke2NyYXRlLmVudHJ5LmZvcm11bGF9IGlzICR7Y3JhdGUuZW50cnkuY29ycmVjdE5hbWV9LiAoJHtjcmF0ZS5lbnRyeS5ydWxlSGludH0pYFxuICAgICAgKTtcbiAgICAgIGNyYXRlLnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIGNyYXRlLnJlc29sdmVkQWN0aW9uID0gJ3Jlcm91dGVkJztcbiAgICAgIHRoaXMuYWRkU3RhbXBNYXJrKGNyYXRlLCAnUEVOQUxUWScsIDB4OWUyYTIyKTtcbiAgICAgIHRoaXMuc2VsZWN0TmV4dFVucmVzb2x2ZWRDcmF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVyb3V0ZUFjdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBjcmF0ZSA9IHRoaXMuZ2V0U2VsZWN0ZWRDcmF0ZSgpO1xuICAgIGlmICghY3JhdGUpIHJldHVybjtcbiAgICBpZiAoY3JhdGUuaGFzR3VsbCkge1xuICAgICAgdGhpcy5zaG9vR3VsbChjcmF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50b3RhbEluc3BlY3RlZCsrO1xuICAgIHRoaXMuYW5pbWF0ZVN0YW1wU2xhbShjcmF0ZS5jb250YWluZXIueCwgY3JhdGUuY29udGFpbmVyLnkpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3N0YW1wJywgMC42NSk7XG4gICAgdmlicmF0ZUxpZ2h0KDEyKTtcblxuICAgIGlmIChjcmF0ZS5pc01pc2xhYmVsZWQpIHtcbiAgICAgIC8vIFJlcm91dGVkIGEgbWlzbGFiZWxlZCBjcmF0ZSBzYWZlbHkgKHNtYWxsZXIgcmV3YXJkIHRoYW4gcmVsYWJlbGluZyArIHN0YW1waW5nKVxuICAgICAgY3JhdGUucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgY3JhdGUucmVzb2x2ZWRBY3Rpb24gPSAncmVyb3V0ZWQnO1xuICAgICAgdGhpcy5hZGRTdGFtcE1hcmsoY3JhdGUsICdSRVJPVVRFRCcsIDB4YjM2YjE3KTtcblxuICAgICAgdGhpcy5zdHJlYWsrKztcbiAgICAgIHRoaXMudG90YWxDb3JyZWN0Kys7XG4gICAgICB0aGlzLmNyYXRlc0NsZWFyZWRJblNoaWZ0Kys7XG4gICAgICB0aGlzLnNoaWZ0Q2xlYXJlZCsrO1xuXG4gICAgICBjb25zdCBlYXJuZWQgPSBjcmF0ZS5pc1ZpcCA/IDExMCA6IDYwO1xuICAgICAgdGhpcy5zY29yZSArPSBlYXJuZWQ7XG4gICAgICB0aGlzLmNyZWRpdHMgKz0gTWF0aC5yb3VuZChlYXJuZWQgKiAwLjQpO1xuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICAgIHNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9jb3JyZWN0JywgMC40NSk7XG4gICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgYFJlcm91dGVkIG1pc2xhYmVsZWQgJHtjcmF0ZS5lbnRyeS5mb3JtdWxhfSAoKyR7ZWFybmVkfSkuIFRpcDogRml4IExhYmVsIGZvciAyXHUwMEQ3IHB0cyFgLFxuICAgICAgICAweDhhNTIxMCxcbiAgICAgICAgMi40XG4gICAgICApO1xuICAgICAgdGhpcy5zZWxlY3ROZXh0VW5yZXNvbHZlZENyYXRlKCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIHRoaXMuY2hlY2tTaGlmdENvbXBsZXRlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFJlcm91dGVkIGEgdmFsaWQgY3JhdGUgYnkgbWlzdGFrZSFcbiAgICAgIHRoaXMuYXBwbHlEb2NrUGVuYWx0eShcbiAgICAgICAgYCR7Y3JhdGUuZW50cnkuZm9ybXVsYX0gV0FTIHZhbGlkICgke2NyYXRlLmVudHJ5LmNvcnJlY3ROYW1lfSkhIFNob3VsZCBoYXZlIHN0YW1wZWQgQ0xFQVJFRC5gXG4gICAgICApO1xuICAgICAgY3JhdGUucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgY3JhdGUucmVzb2x2ZWRBY3Rpb24gPSAncmVyb3V0ZWQnO1xuICAgICAgdGhpcy5hZGRTdGFtcE1hcmsoY3JhdGUsICdFUlJPUicsIDB4OWUyYTIyKTtcbiAgICAgIHRoaXMuc2VsZWN0TmV4dFVucmVzb2x2ZWRDcmF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3BlblJlbGFiZWxGb3JTZWxlY3RlZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjcmF0ZSA9IHRoaXMuZ2V0U2VsZWN0ZWRDcmF0ZSgpO1xuICAgIGlmICghY3JhdGUpIHJldHVybjtcbiAgICBpZiAoY3JhdGUuaGFzR3VsbCkge1xuICAgICAgdGhpcy5zaG9vR3VsbChjcmF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcGFnZV9mbGlwJywgMC41KTtcbiAgICBjb25zdCBjaG9pY2VzID0gUGhhc2VyLlV0aWxzLkFycmF5LlNodWZmbGUoW1xuICAgICAgY3JhdGUuZW50cnkuY29ycmVjdE5hbWUsXG4gICAgICAuLi5jcmF0ZS5lbnRyeS53cm9uZ05hbWVzLFxuICAgIF0pO1xuXG4gICAgY29uc3Qgc2hvd0hpbnQgPVxuICAgICAgKGNyYXRlLmVudHJ5LmNhdGVnb3J5ID09PSAndHJhbnNpdGlvbicgJiYgdGhpcy51cGdyYWRlcy50YWJUcmFuc2l0aW9uKSB8fFxuICAgICAgKGNyYXRlLmVudHJ5LmNhdGVnb3J5ID09PSAncG9seWF0b21pYycgJiYgdGhpcy51cGdyYWRlcy50YWJQb2x5YXRvbWljKSB8fFxuICAgICAgKGNyYXRlLmVudHJ5LmNhdGVnb3J5ID09PSAnY292YWxlbnQnICYmIHRoaXMudXBncmFkZXMudGFiQ292YWxlbnQpO1xuXG4gICAgdGhpcy5vdmVybGF5cy5zaG93UmVsYWJlbChcbiAgICAgIGNyYXRlLmVudHJ5LmZvcm11bGEsXG4gICAgICBjaG9pY2VzLFxuICAgICAgc2hvd0hpbnQgPyBjcmF0ZS5lbnRyeS5ydWxlSGludCA6IG51bGxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZWxhYmVsU2VsZWN0aW9uKGNob3Nlbk5hbWU6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNyYXRlID0gdGhpcy5nZXRTZWxlY3RlZENyYXRlKCk7XG4gICAgaWYgKCFjcmF0ZSkge1xuICAgICAgdGhpcy5vdmVybGF5cy5oaWRlUmVsYWJlbCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGlmIChjaG9zZW5OYW1lID09PSBjcmF0ZS5lbnRyeS5jb3JyZWN0TmFtZSkge1xuICAgICAgY3JhdGUuY2xhaW1lZE5hbWUgPSBjaG9zZW5OYW1lO1xuICAgICAgY3JhdGUuaXNNaXNsYWJlbGVkID0gZmFsc2U7XG4gICAgICBjcmF0ZS5pc1JlbGFiZWxlZCA9IHRydWU7XG4gICAgICBjcmF0ZS5uYW1lVGV4dC5zZXRUZXh0KGNob3Nlbk5hbWUpLnNldENvbG9yKCcjMTg1NDJkJyk7XG4gICAgICBjcmF0ZS5zdGFiaWxpdHkgPSBNYXRoLm1pbihjcmF0ZS5tYXhTdGFiaWxpdHksIGNyYXRlLnN0YWJpbGl0eSArIDMuNSk7XG4gICAgICB0aGlzLnNjYWxlQ3JhdGVWaXN1YWxzKGNyYXRlKTtcbiAgICAgIHRoaXMub3ZlcmxheXMuaGlkZVJlbGFiZWwoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3BhZ2VfZmxpcCcsIDAuNik7XG4gICAgICB0aGlzLnNob3dUb2FzdChgVGFnIGNvcnJlY3RlZCB0byAke2Nob3Nlbk5hbWV9IFx1MjAxNCBub3cgU1RBTVAgQ0xFQVJFRCFgLCAweDFmNmIzYiwgMS44KTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF93cm9uZycsIDAuNTUpO1xuICAgICAgY3JhdGUuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMS41LCBjcmF0ZS5zdGFiaWxpdHkgLSAyLjUpO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy50b3RhbE1pc3Rha2VzKys7XG4gICAgICB0aGlzLnNoaWZ0TWlzdGFrZXMrKztcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBOb3QgcXVpdGUhIENoZWNrICR7Y3JhdGUuZW50cnkuZm9ybXVsYX0gaW4geW91ciBIYW5kYm9vay5gLCAweDllMmEyMiwgMS44KTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ3JhdGVGYWlsZWQoY3JhdGU6IENyYXRlRW50aXR5LCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG90YWxJbnNwZWN0ZWQrKztcbiAgICBpZiAoY3JhdGUuaWQgPT09IHRoaXMuc2VsZWN0ZWRDcmF0ZUlkKSB7XG4gICAgICB0aGlzLm92ZXJsYXlzLmhpZGVSZWxhYmVsKCk7XG4gICAgICB0aGlzLnNlbGVjdGVkQ3JhdGVJZCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuYXBwbHlEb2NrUGVuYWx0eShyZWFzb24pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseURvY2tQZW5hbHR5KG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudG90YWxNaXN0YWtlcysrO1xuICAgIHRoaXMuc2hpZnRNaXN0YWtlcysrO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3dyb25nJywgMC43KTtcbiAgICB2aWJyYXRlTGlnaHQoMzUpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDYpO1xuICAgIHRoaXMuc2hvd1RvYXN0KG1lc3NhZ2UsIDB4OWUyYTIyLCAyLjgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ0RvY2sgaW50ZWdyaXR5IHJlYWNoZWQgemVybyBhZnRlciByZXBlYXRlZCBub21lbmNsYXR1cmUgZXJyb3JzLicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0TmV4dFVucmVzb2x2ZWRDcmF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5jcmF0ZXMuZmluZCgoYykgPT4gIWMucmVzb2x2ZWQpO1xuICAgIHRoaXMuc2VsZWN0Q3JhdGUobmV4dCA/IG5leHQuaWQgOiBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU3RhbXBNYXJrKGNyYXRlOiBDcmF0ZUVudGl0eSwgbGFiZWw6IHN0cmluZywgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChjcmF0ZS5zdGFtcE1hcmspIGNyYXRlLnN0YW1wTWFyay5kZXN0cm95KCk7XG4gICAgY29uc3QgbWFyayA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAyKTtcbiAgICBjb25zdCBnZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGdmeC5saW5lU3R5bGUoMywgY29sb3IsIDAuOSk7XG4gICAgZ2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC01NCwgLTE4LCAxMDgsIDM2LCA0KTtcbiAgICBnZnguZmlsbFN0eWxlKGNvbG9yLCAwLjE0KTtcbiAgICBnZnguZmlsbFJvdW5kZWRSZWN0KC01NCwgLTE4LCAxMDgsIDM2LCA0KTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBgIyR7Y29sb3IudG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDYsICcwJyl9YCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgbWFyay5hZGQoW2dmeCwgdHh0XSk7XG4gICAgbWFyay5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTAuMjIsIDAuMjIpKTtcbiAgICBtYXJrLnNldFNjYWxlKDEuMzUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBtYXJrLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgZHVyYXRpb246IDEyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICAgIGNyYXRlLmNvbnRhaW5lci5hZGQobWFyayk7XG4gICAgY3JhdGUuc3RhbXBNYXJrID0gbWFyaztcbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZVN0YW1wU2xhbSh0YXJnZXRYOiBudW1iZXIsIHRhcmdldFk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnN0YW1wUHJvcCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBQcm9wLFxuICAgICAgeDogdGFyZ2V0WCxcbiAgICAgIHk6IHRhcmdldFkgLSAxMixcbiAgICAgIHNjYWxlWDogdGhpcy5zdGFtcFByb3Auc2NhbGVYICogMC45LFxuICAgICAgc2NhbGVZOiB0aGlzLnN0YW1wUHJvcC5zY2FsZVkgKiAwLjksXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBQcm9wLFxuICAgICAgICAgIHg6IHRoaXMuc3RhbXBIb21lWCxcbiAgICAgICAgICB5OiB0aGlzLnN0YW1wSG9tZVksXG4gICAgICAgICAgc2NhbGVYOiB0aGlzLnZpZXdIIDwgNDYwIHx8IHRoaXMudmlld1cgPCA3NjAgPyAwLjMgOiAwLjQ0LFxuICAgICAgICAgIHNjYWxlWTogdGhpcy52aWV3SCA8IDQ2MCB8fCB0aGlzLnZpZXdXIDwgNzYwID8gMC4zIDogMC40NCxcbiAgICAgICAgICBkdXJhdGlvbjogMTkwLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRWYXBvckhpc3MoY3JhdGU6IENyYXRlRW50aXR5KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfaGlzcycsIDAuMjYpO1xuICAgIGNvbnN0IGhhbGYgPSB0aGlzLmNyYXRlRGlzcGxheVNpemUgKiAwLjM2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBweCA9IGNyYXRlLmNvbnRhaW5lci54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtaGFsZiwgaGFsZik7XG4gICAgICBjb25zdCBweSA9IGNyYXRlLmNvbnRhaW5lci55ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtaGFsZiwgaGFsZik7XG4gICAgICBjb25zdCBwdWZmID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHB4LCBweSwgJ3ZhcG9yX3B1ZmYnKVxuICAgICAgICAuc2V0RGVwdGgoMjQpXG4gICAgICAgIC5zZXRUaW50KGNyYXRlLnZhcG9yQ29sb3IpXG4gICAgICAgIC5zZXRBbHBoYSgwLjY1KVxuICAgICAgICAuc2V0U2NhbGUoMC4zNSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwdWZmLFxuICAgICAgICB5OiBweSAtIFBoYXNlci5NYXRoLkJldHdlZW4oMjgsIDUyKSxcbiAgICAgICAgeDogcHggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNiwgMTYpLFxuICAgICAgICBzY2FsZVg6IDEuMTUsXG4gICAgICAgIHNjYWxlWTogMS4xNSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwdWZmLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJ5U3Bhd25HdWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLmNyYXRlcy5maWx0ZXIoXG4gICAgICAoYykgPT4gIWMucmVzb2x2ZWQgJiYgIWMuaGFzR3VsbCAmJiBjLmNvbnRhaW5lci54ID4gMTAwICYmIGMuY29udGFpbmVyLnggPCB0aGlzLnZpZXdXIC0gMTQwXG4gICAgKTtcbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCB0YXJnZXQgPSBjYW5kaWRhdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNhbmRpZGF0ZXMubGVuZ3RoKV07XG4gICAgdGhpcy5hdHRhY2hHdWxsVG9DcmF0ZSh0YXJnZXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRhY2hHdWxsVG9DcmF0ZShjcmF0ZTogQ3JhdGVFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAoY3JhdGUuaGFzR3VsbCkgcmV0dXJuO1xuICAgIGNyYXRlLmhhc0d1bGwgPSB0cnVlO1xuICAgIGNvbnN0IGd1bGxTY2FsZSA9ICh0aGlzLmNyYXRlRGlzcGxheVNpemUgKiAwLjcyKSAvIDIxNTtcbiAgICBjb25zdCBndWxsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAtMTQwLCAnc29vdHlfZ3VsbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTY2FsZShndWxsU2NhbGUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgZ3VsbC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICB0aGlzLnNob29HdWxsKGNyYXRlKTtcbiAgICB9KTtcblxuICAgIGNyYXRlLmNvbnRhaW5lci5hZGQoZ3VsbCk7XG4gICAgY3JhdGUuZ3VsbFNwcml0ZSA9IGd1bGw7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfZ3VsbCcsIDAuNDUpO1xuICAgIHRoaXMuc2hvd1RvYXN0KCdTb290eSBndWxsIGJsb2NraW5nIHRoZSB0YWchIFRhcCB0aGUgZ3VsbCB0byBzaG9vIGl0IGF3YXkuJywgMHg1YTQ2MzYsIDIuMCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZ3VsbCxcbiAgICAgIHk6IC00LFxuICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgIGVhc2U6ICdCb3VuY2UuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob29HdWxsKGNyYXRlOiBDcmF0ZUVudGl0eSk6IHZvaWQge1xuICAgIGlmICghY3JhdGUuaGFzR3VsbCB8fCAhY3JhdGUuZ3VsbFNwcml0ZSkgcmV0dXJuO1xuICAgIGNyYXRlLmhhc0d1bGwgPSBmYWxzZTtcbiAgICBjb25zdCBndWxsID0gY3JhdGUuZ3VsbFNwcml0ZTtcbiAgICBjcmF0ZS5ndWxsU3ByaXRlID0gbnVsbDtcbiAgICBndWxsLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2d1bGwnLCAwLjY1KTtcbiAgICB2aWJyYXRlTGlnaHQoMTApO1xuXG4gICAgLy8gRmVhdGhlciBwdWZmIGJ1cnN0XG4gICAgY29uc3Qgd3ggPSBjcmF0ZS5jb250YWluZXIueDtcbiAgICBjb25zdCB3eSA9IGNyYXRlLmNvbnRhaW5lci55O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHd4LCB3eSwgJ2ZlYXRoZXJfcHVmZicpXG4gICAgICAgIC5zZXREZXB0aCgzNSlcbiAgICAgICAgLnNldFNjYWxlKDAuNzUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGYsXG4gICAgICAgIHg6IHd4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNjUsIDY1KSxcbiAgICAgICAgeTogd3kgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC02NSwgNDUpLFxuICAgICAgICByb3RhdGlvbjogZi5yb3RhdGlvbiArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMiwgMiksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZi5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZ3VsbCxcbiAgICAgIHg6IDE4MCxcbiAgICAgIHk6IC0yMjAsXG4gICAgICBhbmdsZTogLTI1LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZUluJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGd1bGwuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhbm5vdW5jZVZpcFJ1c2goKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfdmlwX2hvcm4nLCAwLjU1KTtcbiAgICB0aGlzLnZpcEJhbm5lci5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDApO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnZpcEJhbm5lcik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMudmlwQmFubmVyLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgaG9sZDogMTcwMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLnZpcEJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tTaGlmdENvbXBsZXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmNyYXRlc0NsZWFyZWRJblNoaWZ0IDwgdGhpcy5jcmF0ZXNUYXJnZXRJblNoaWZ0KSByZXR1cm47XG4gICAgY29uc3QgYW55VW5yZXNvbHZlZCA9IHRoaXMuY3JhdGVzLnNvbWUoKGMpID0+ICFjLnJlc29sdmVkKTtcbiAgICBpZiAoYW55VW5yZXNvbHZlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3NoaWZ0X3N1bW1hcnknO1xuICAgIHRoaXMub3ZlcmxheXMuaGlkZVJlbGFiZWwoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9zaGlmdF9jb21wbGV0ZScsIDAuNjUpO1xuICAgIGNvbnN0IHRvdGFsU2hpZnRBdHRlbXB0cyA9IE1hdGgubWF4KDEsIHRoaXMuc2hpZnRDbGVhcmVkICsgdGhpcy5zaGlmdE1pc3Rha2VzKTtcbiAgICBjb25zdCBhY2N1cmFjeSA9IE1hdGgucm91bmQoKHRoaXMuc2hpZnRDbGVhcmVkIC8gdG90YWxTaGlmdEF0dGVtcHRzKSAqIDEwMCk7XG4gICAgLy8gUmVzdG9yZSAxIGxpZmUgYmV0d2VlbiBzaGlmdHMgaWYgZGFtYWdlZFxuICAgIGlmICh0aGlzLmxpdmVzIDwgdGhpcy5tYXhMaXZlcykge1xuICAgICAgdGhpcy5saXZlcysrO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIHRoaXMub3ZlcmxheXMuc2hvd1NoaWZ0U3VtbWFyeSh7XG4gICAgICBzaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgY3JlZGl0czogdGhpcy5jcmVkaXRzLFxuICAgICAgY2xlYXJlZDogdGhpcy5zaGlmdENsZWFyZWQsXG4gICAgICBtaXN0YWtlczogdGhpcy5zaGlmdE1pc3Rha2VzLFxuICAgICAgYWNjdXJhY3ksXG4gICAgICB1cGdyYWRlczogeyAuLi50aGlzLnVwZ3JhZGVzIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHB1cmNoYXNlVXBncmFkZShrZXk6IGtleW9mIFVwZ3JhZGVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVfQ0FUQUxPRy5maW5kKCh1KSA9PiB1LmtleSA9PT0ga2V5KTtcbiAgICBpZiAoIWRlZiB8fCB0aGlzLnVwZ3JhZGVzW2tleV0gfHwgdGhpcy5jcmVkaXRzIDwgZGVmLmNvc3QpIHJldHVybjtcbiAgICB0aGlzLmNyZWRpdHMgLT0gZGVmLmNvc3Q7XG4gICAgdGhpcy51cGdyYWRlc1trZXldID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9jb3JyZWN0JywgMC41NSk7XG5cbiAgICBjb25zdCB0b3RhbFNoaWZ0QXR0ZW1wdHMgPSBNYXRoLm1heCgxLCB0aGlzLnNoaWZ0Q2xlYXJlZCArIHRoaXMuc2hpZnRNaXN0YWtlcyk7XG4gICAgY29uc3QgYWNjdXJhY3kgPSBNYXRoLnJvdW5kKCh0aGlzLnNoaWZ0Q2xlYXJlZCAvIHRvdGFsU2hpZnRBdHRlbXB0cykgKiAxMDApO1xuICAgIHRoaXMub3ZlcmxheXMuc2hvd1NoaWZ0U3VtbWFyeSh7XG4gICAgICBzaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgY3JlZGl0czogdGhpcy5jcmVkaXRzLFxuICAgICAgY2xlYXJlZDogdGhpcy5zaGlmdENsZWFyZWQsXG4gICAgICBtaXN0YWtlczogdGhpcy5zaGlmdE1pc3Rha2VzLFxuICAgICAgYWNjdXJhY3ksXG4gICAgICB1cGdyYWRlczogeyAuLi50aGlzLnVwZ3JhZGVzIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5vdmVybGF5cy5oaWRlUmVsYWJlbCgpO1xuICAgIHRoaXMub3ZlcmxheXMuaGlkZUhhbmRib29rKCk7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgc2F2ZUJlc3RTY29yZSh0aGlzLmJlc3RTY29yZSk7XG4gICAgfVxuICAgIGNvbnN0IGFjY3VyYWN5ID1cbiAgICAgIHRoaXMudG90YWxJbnNwZWN0ZWQgPiAwXG4gICAgICAgID8gTWF0aC5yb3VuZCgodGhpcy50b3RhbENvcnJlY3QgLyB0aGlzLnRvdGFsSW5zcGVjdGVkKSAqIDEwMClcbiAgICAgICAgOiAwO1xuICAgIHRoaXMub3ZlcmxheXMuc2hvd0dhbWVPdmVyKHtcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgYWNjdXJhY3ksXG4gICAgICByZWFzb24sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5IYW5kYm9vaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9wYWdlX2ZsaXAnLCAwLjYpO1xuICAgIHRoaXMub3ZlcmxheXMuaGlkZVJlbGFiZWwoKTtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgY29uc3Qgc2VsID0gdGhpcy5nZXRTZWxlY3RlZENyYXRlKCk7XG4gICAgdGhpcy5vdmVybGF5cy5zaG93SGFuZGJvb2soc2VsID8gc2VsLmVudHJ5LmNhdGVnb3J5IDogdW5kZWZpbmVkKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VIYW5kYm9vaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9wYWdlX2ZsaXAnLCAwLjQ1KTtcbiAgICB0aGlzLm92ZXJsYXlzLmhpZGVIYW5kYm9vaygpO1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGJnQ29sb3I6IG51bWJlciwgZHVyYXRpb25TZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudG9hc3RUZXh0LnNldFRleHQobWVzc2FnZSk7XG4gICAgY29uc3QgcGFkWCA9IDE2O1xuICAgIGNvbnN0IHBhZFkgPSA4O1xuICAgIGNvbnN0IHcgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gNDAsIHRoaXMudG9hc3RUZXh0LndpZHRoICsgcGFkWCAqIDIpO1xuICAgIGNvbnN0IGggPSB0aGlzLnRvYXN0VGV4dC5oZWlnaHQgKyBwYWRZICogMjtcbiAgICB0aGlzLnRvYXN0QmcuY2xlYXIoKTtcbiAgICB0aGlzLnRvYXN0QmcuZmlsbFN0eWxlKGJnQ29sb3IsIDAuOTQpO1xuICAgIHRoaXMudG9hc3RCZy5saW5lU3R5bGUoMiwgMHhlOGJlNjYsIDAuOSk7XG4gICAgdGhpcy50b2FzdEJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgNSk7XG4gICAgdGhpcy50b2FzdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA1KTtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gZHVyYXRpb25TZWM7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRTaGlmdFRleHQuc2V0VGV4dChgU0hJRlQgJHt0aGlzLnNoaWZ0fWApO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NUZXh0LnNldFRleHQoYENSQVRFUyAke3RoaXMuY3JhdGVzQ2xlYXJlZEluU2hpZnR9LyR7dGhpcy5jcmF0ZXNUYXJnZXRJblNoaWZ0fWApO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICBpZiAodGhpcy5zdHJlYWsgPj0gMikge1xuICAgICAgdGhpcy5odWRTdHJlYWtUZXh0LnNldFRleHQoYFNUUkVBSyBcdTAwRDcke3RoaXMuc3RyZWFrfWApLnNldFZpc2libGUodGhpcy52aWV3SCA+PSA0NjApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIGNvbnN0IGhlYXJ0cyA9ICdcdTI2NjUgJy5yZXBlYXQodGhpcy5saXZlcykudHJpbSgpICsgKHRoaXMubGl2ZXMgPCB0aGlzLm1heExpdmVzID8gJyAnICsgJ1x1MjY2MSAnLnJlcGVhdCh0aGlzLm1heExpdmVzIC0gdGhpcy5saXZlcykudHJpbSgpIDogJycpO1xuICAgIHRoaXMuaHVkTGl2ZXNUZXh0LnNldFRleHQoaGVhcnRzLnRyaW0oKSk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuTW9kZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIGNyZWRpdHM6IHRoaXMuY3JlZGl0cyxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IHRoaXMubWF4TGl2ZXMsXG4gICAgICBzaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBjcmF0ZXNDbGVhcmVkSW5TaGlmdDogdGhpcy5jcmF0ZXNDbGVhcmVkSW5TaGlmdCxcbiAgICAgIGNyYXRlc1RhcmdldEluU2hpZnQ6IHRoaXMuY3JhdGVzVGFyZ2V0SW5TaGlmdCxcbiAgICAgIGFjdGl2ZUNyYXRlczogdGhpcy5jcmF0ZXMuZmlsdGVyKChjKSA9PiAhYy5yZXNvbHZlZCkubGVuZ3RoLFxuICAgICAgc2VsZWN0ZWRDcmF0ZUlkOiB0aGlzLnNlbGVjdGVkQ3JhdGVJZCxcbiAgICAgIGd1bGxBY3RpdmU6IHRoaXMuY3JhdGVzLnNvbWUoKGMpID0+IGMuaGFzR3VsbCksXG4gICAgICBoYW5kYm9va09wZW46IHRoaXMub3ZlcmxheXMuaXNIYW5kYm9va09wZW4oKSxcbiAgICAgIHJlbGFiZWxPcGVuOiB0aGlzLm92ZXJsYXlzLmlzUmVsYWJlbE9wZW4oKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBpbnNwZWN0ZWQ6IHRoaXMudG90YWxJbnNwZWN0ZWQsXG4gICAgICAgIGNvcnJlY3Q6IHRoaXMudG90YWxDb3JyZWN0LFxuICAgICAgICBtaXN0YWtlczogdGhpcy50b3RhbE1pc3Rha2VzLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuZSA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydFNoaWZ0KCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zdGFydE5ld1J1bigpO1xuICAgICAgfSxcbiAgICAgIG9wZW5IYW5kYm9vaygpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUub3BlbkhhbmRib29rKCk7XG4gICAgICB9LFxuICAgICAgY2xvc2VIYW5kYm9vaygpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUuY2xvc2VIYW5kYm9vaygpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJWaXAoKTogdm9pZCB7XG4gICAgICAgIGlmIChzY2VuZS5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBzY2VuZS5zcGF3bkNyYXRlKHRydWUpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgc3Bhd25HdWxsKCk6IHZvaWQge1xuICAgICAgICBpZiAoc2NlbmUuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgc2NlbmUudHJ5U3Bhd25HdWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2Z4X3N0YW1wJ1xuICB8ICdzZnhfY29ycmVjdCdcbiAgfCAnc2Z4X3dyb25nJ1xuICB8ICdzZnhfaGlzcydcbiAgfCAnc2Z4X2d1bGwnXG4gIHwgJ3NmeF92aXBfaG9ybidcbiAgfCAnc2Z4X3BhZ2VfZmxpcCdcbiAgfCAnc2Z4X2NsaWNrJ1xuICB8ICdzZnhfc2hpZnRfY29tcGxldGUnO1xuXG5leHBvcnQgY2xhc3MgUG9ydEF1ZGlvIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhcnRlZEJnbSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBjb25zdCBzb3VuZE1nciA9IHRoaXMuc2NlbmUuc291bmQ7XG4gICAgaWYgKCFzb3VuZE1ncikgcmV0dXJuO1xuICAgIGlmICgnY29udGV4dCcgaW4gc291bmRNZ3IgJiYgc291bmRNZ3IuY29udGV4dCAmJiBzb3VuZE1nci5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgc291bmRNZ3IuY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXJ0ZWRCZ20pIHtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnYmdtX3BvcnQnKSkgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRlZEJnbSA9IHRydWU7XG4gICAgdGhpcy5iZ20gPSBzb3VuZE1nci5hZGQoJ2JnbV9wb3J0Jywge1xuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogdGhpcy5tdXRlZCA/IDAgOiAwLjI4LFxuICAgIH0pO1xuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgaWYgKHRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5iZ20uaXNQYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgYXV0b3BsYXkgYmxvY2sgYmVmb3JlIGdlc3R1cmVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5zdGFydGVkQmdtID0gZmFsc2U7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbXBvdW5kRW50cnksIFVwZ3JhZGVEZWZpbml0aW9uIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERV9DQVRBTE9HOiBVcGdyYWRlRGVmaW5pdGlvbltdID0gW1xuICB7XG4gICAga2V5OiAndGFiVHJhbnNpdGlvbicsXG4gICAgbmFtZTogJ1RyYW5zaXRpb24gTWV0YWwgVGFiJyxcbiAgICBjb3N0OiAxMjAsXG4gICAgZGVzY3JpcHRpb246ICdBdXRvLXBpbnMgUm9tYW4gbnVtZXJhbCBjaGFyZ2UtYmFsYW5jaW5nIGhpbnRzIG9uIHRyYW5zaXRpb24gbWV0YWwgY3JhdGVzLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICd0YWJQb2x5YXRvbWljJyxcbiAgICBuYW1lOiAnQW5pb24gRW5kaW5nIFRhYicsXG4gICAgY29zdDogMTIwLFxuICAgIGRlc2NyaXB0aW9uOiAnQXV0by1waW5zIC1pZGUgLyAtYXRlIC8gLWl0ZSBpb24gaGludHMgb24gcG9seWF0b21pYyAmIHNpbXBsZSBpb25pYyBjcmF0ZXMuJyxcbiAgfSxcbiAge1xuICAgIGtleTogJ3RhYkNvdmFsZW50JyxcbiAgICBuYW1lOiAnR3JlZWsgUHJlZml4IFRhYicsXG4gICAgY29zdDogMTIwLFxuICAgIGRlc2NyaXB0aW9uOiAnQXV0by1waW5zIG1vbm8tIHRocm91Z2ggaGV4YS0gcHJlZml4IHJlbWluZGVycyBvbiBtb2xlY3VsYXIgY3JhdGVzLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdjb252ZXlvckJyYWtlcycsXG4gICAgbmFtZTogJ0JyYXNzIEJlbHQgQnJha2VzJyxcbiAgICBjb3N0OiAxNjAsXG4gICAgZGVzY3JpcHRpb246ICdSZWR1Y2VzIGNvbnZleW9yIGJlbHQgc3BlZWQgYnkgMjAlIGZvciBjYWxtZXIgY3JhdGUgaW5zcGVjdGlvbi4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnZ3VsbFdoaXN0bGUnLFxuICAgIG5hbWU6ICdIYXJib3IgR3VsbCBXaGlzdGxlJyxcbiAgICBjb3N0OiAxNTAsXG4gICAgZGVzY3JpcHRpb246ICdLZWVwcyBzb290eSBndWxscyBhd2F5IHR3aWNlIGFzIGxvbmcgYmV0d2VlbiB2aXNpdHMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT01QT1VORF9CQU5LOiBDb21wb3VuZEVudHJ5W10gPSBbXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gMS4gVFJBTlNJVElPTiBNRVRBTCBJT05JQyBDT01QT1VORFMgKFJvbWFuIE51bWVyYWxzKSBcdTIwMTQgMTYgY29tcG91bmRzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnZmUybzMnLFxuICAgIGZvcm11bGE6ICdGZVx1MjA4Mk9cdTIwODMnLFxuICAgIGNvcnJlY3ROYW1lOiAnSXJvbihJSUkpIG94aWRlJyxcbiAgICBjYXRlZ29yeTogJ3RyYW5zaXRpb24nLFxuICAgIHdyb25nTmFtZXM6IFsnSXJvbihJSSkgb3hpZGUnLCAnRGlpcm9uIHRyaW94aWRlJywgJ0lyb24gb3hpZGUnXSxcbiAgICBydWxlSGludDogJzMgT1x1MDBCMlx1MjA3QiA9IC02IHRvdGFsLCBzbyAyIEZlIG11c3QgZWFjaCBiZSArMyBcdTIxOTIgSXJvbihJSUkpIG94aWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZlbycsXG4gICAgZm9ybXVsYTogJ0ZlTycsXG4gICAgY29ycmVjdE5hbWU6ICdJcm9uKElJKSBveGlkZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0lyb24oSUlJKSBveGlkZScsICdJcm9uKEkpIG94aWRlJywgJ0lyb24gbW9ub3hpZGUnXSxcbiAgICBydWxlSGludDogJ08gaXMgMlx1MjA3Qiwgc28gMSBGZSBiYWxhbmNlcyBhdCArMiBcdTIxOTIgSXJvbihJSSkgb3hpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmVjbDMnLFxuICAgIGZvcm11bGE6ICdGZUNsXHUyMDgzJyxcbiAgICBjb3JyZWN0TmFtZTogJ0lyb24oSUlJKSBjaGxvcmlkZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0lyb24oSUkpIGNobG9yaWRlJywgJ0lyb24gdHJpY2hsb3JpZGUnLCAnSXJvbihJSUkpIGNobG9yYXRlJ10sXG4gICAgcnVsZUhpbnQ6ICczIENsXHUyMDdCID0gLTMgdG90YWwsIHNvIEZlIGlzICszIFx1MjE5MiBJcm9uKElJSSkgY2hsb3JpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmVzbzQnLFxuICAgIGZvcm11bGE6ICdGZVNPXHUyMDg0JyxcbiAgICBjb3JyZWN0TmFtZTogJ0lyb24oSUkpIHN1bGZhdGUnLFxuICAgIGNhdGVnb3J5OiAndHJhbnNpdGlvbicsXG4gICAgd3JvbmdOYW1lczogWydJcm9uKElJSSkgc3VsZmF0ZScsICdJcm9uKElJKSBzdWxmaXRlJywgJ0lyb24oSVYpIHN1bGZhdGUnXSxcbiAgICBydWxlSGludDogJ1NPXHUyMDg0XHUwMEIyXHUyMDdCIGhhcyBhIC0yIGNoYXJnZSwgc28gRmUgaXMgKzIgXHUyMTkyIElyb24oSUkpIHN1bGZhdGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3VzbzQnLFxuICAgIGZvcm11bGE6ICdDdVNPXHUyMDg0JyxcbiAgICBjb3JyZWN0TmFtZTogJ0NvcHBlcihJSSkgc3VsZmF0ZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0NvcHBlcihJKSBzdWxmYXRlJywgJ0NvcHBlcihJSSkgc3VsZml0ZScsICdDb3BwZXIoSVYpIHN1bGZhdGUnXSxcbiAgICBydWxlSGludDogJ1N1bGZhdGUgKFNPXHUyMDg0XHUwMEIyXHUyMDdCKSBpcyAtMiwgc28gQ3UgaXMgKzIgXHUyMTkyIENvcHBlcihJSSkgc3VsZmF0ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjdTJvJyxcbiAgICBmb3JtdWxhOiAnQ3VcdTIwODJPJyxcbiAgICBjb3JyZWN0TmFtZTogJ0NvcHBlcihJKSBveGlkZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0NvcHBlcihJSSkgb3hpZGUnLCAnRGljb3BwZXIgbW9ub3hpZGUnLCAnQ29wcGVyIG94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICdPXHUwMEIyXHUyMDdCIGlzIC0yLCBzcGxpdCBhY3Jvc3MgMiBDdSBhdG9tcyBnaXZlcyArMSBlYWNoIFx1MjE5MiBDb3BwZXIoSSkgb3hpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3VubzNfMicsXG4gICAgZm9ybXVsYTogJ0N1KE5PXHUyMDgzKVx1MjA4MicsXG4gICAgY29ycmVjdE5hbWU6ICdDb3BwZXIoSUkpIG5pdHJhdGUnLFxuICAgIGNhdGVnb3J5OiAndHJhbnNpdGlvbicsXG4gICAgd3JvbmdOYW1lczogWydDb3BwZXIoSSkgbml0cmF0ZScsICdDb3BwZXIoSUkpIG5pdHJpdGUnLCAnQ29wcGVyIGRpbml0cmF0ZSddLFxuICAgIHJ1bGVIaW50OiAnVHdvIE5PXHUyMDgzXHUyMDdCIGlvbnMgdG90YWwgLTIsIHNvIEN1IGlzICsyIFx1MjE5MiBDb3BwZXIoSUkpIG5pdHJhdGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGJjbDInLFxuICAgIGZvcm11bGE6ICdQYkNsXHUyMDgyJyxcbiAgICBjb3JyZWN0TmFtZTogJ0xlYWQoSUkpIGNobG9yaWRlJyxcbiAgICBjYXRlZ29yeTogJ3RyYW5zaXRpb24nLFxuICAgIHdyb25nTmFtZXM6IFsnTGVhZChJVikgY2hsb3JpZGUnLCAnTGVhZCBkaWNobG9yaWRlJywgJ0xlYWQoSSkgY2hsb3JpZGUnXSxcbiAgICBydWxlSGludDogJzIgQ2xcdTIwN0IgPSAtMiwgc28gUGIgaXMgKzIgXHUyMTkyIExlYWQoSUkpIGNobG9yaWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BibzInLFxuICAgIGZvcm11bGE6ICdQYk9cdTIwODInLFxuICAgIGNvcnJlY3ROYW1lOiAnTGVhZChJVikgb3hpZGUnLFxuICAgIGNhdGVnb3J5OiAndHJhbnNpdGlvbicsXG4gICAgd3JvbmdOYW1lczogWydMZWFkKElJKSBveGlkZScsICdMZWFkIGRpb3hpZGUnLCAnTGVhZChJSUkpIG94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICcyIE9cdTAwQjJcdTIwN0IgPSAtNCwgc28gUGIgbXVzdCBiZSArNCBcdTIxOTIgTGVhZChJVikgb3hpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc25mMicsXG4gICAgZm9ybXVsYTogJ1NuRlx1MjA4MicsXG4gICAgY29ycmVjdE5hbWU6ICdUaW4oSUkpIGZsdW9yaWRlJyxcbiAgICBjYXRlZ29yeTogJ3RyYW5zaXRpb24nLFxuICAgIHdyb25nTmFtZXM6IFsnVGluKElWKSBmbHVvcmlkZScsICdUaW4gZGlmbHVvcmlkZScsICdUaW4oSSkgZmx1b3JpZGUnXSxcbiAgICBydWxlSGludDogJzIgRlx1MjA3QiA9IC0yLCBzbyBTbiBpcyArMiBcdTIxOTIgVGluKElJKSBmbHVvcmlkZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbmNsNCcsXG4gICAgZm9ybXVsYTogJ1NuQ2xcdTIwODQnLFxuICAgIGNvcnJlY3ROYW1lOiAnVGluKElWKSBjaGxvcmlkZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ1RpbihJSSkgY2hsb3JpZGUnLCAnVGluIHRldHJhY2hsb3JpZGUnLCAnVGluKElWKSBjaGxvcmF0ZSddLFxuICAgIHJ1bGVIaW50OiAnNCBDbFx1MjA3QiA9IC00LCBzbyBTbiBpcyArNCBcdTIxOTIgVGluKElWKSBjaGxvcmlkZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb25vM18yJyxcbiAgICBmb3JtdWxhOiAnQ28oTk9cdTIwODMpXHUyMDgyJyxcbiAgICBjb3JyZWN0TmFtZTogJ0NvYmFsdChJSSkgbml0cmF0ZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0NvYmFsdChJSUkpIG5pdHJhdGUnLCAnQ29iYWx0KElJKSBuaXRyaXRlJywgJ0NvYmFsdCBkaW5pdHJhdGUnXSxcbiAgICBydWxlSGludDogJ1R3byBOT1x1MjA4M1x1MjA3QiA9IC0yLCBzbyBDbyBpcyArMiBcdTIxOTIgQ29iYWx0KElJKSBuaXRyYXRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyMm8zJyxcbiAgICBmb3JtdWxhOiAnQ3JcdTIwODJPXHUyMDgzJyxcbiAgICBjb3JyZWN0TmFtZTogJ0Nocm9taXVtKElJSSkgb3hpZGUnLFxuICAgIGNhdGVnb3J5OiAndHJhbnNpdGlvbicsXG4gICAgd3JvbmdOYW1lczogWydDaHJvbWl1bShJSSkgb3hpZGUnLCAnRGljaHJvbWl1bSB0cmlveGlkZScsICdDaHJvbWl1bShWSSkgb3hpZGUnXSxcbiAgICBydWxlSGludDogJzMgT1x1MDBCMlx1MjA3QiA9IC02IGFjcm9zcyAyIENyIFx1MjE5MiArMyBlYWNoIFx1MjE5MiBDaHJvbWl1bShJSUkpIG94aWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21ubzInLFxuICAgIGZvcm11bGE6ICdNbk9cdTIwODInLFxuICAgIGNvcnJlY3ROYW1lOiAnTWFuZ2FuZXNlKElWKSBveGlkZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ01hbmdhbmVzZShJSSkgb3hpZGUnLCAnTWFuZ2FuZXNlIGRpb3hpZGUnLCAnTWFnbmVzaXVtKElWKSBveGlkZSddLFxuICAgIHJ1bGVIaW50OiAnMiBPXHUwMEIyXHUyMDdCID0gLTQsIHNvIE1uIGlzICs0IFx1MjE5MiBNYW5nYW5lc2UoSVYpIG94aWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25pc28zJyxcbiAgICBmb3JtdWxhOiAnTmlTT1x1MjA4MycsXG4gICAgY29ycmVjdE5hbWU6ICdOaWNrZWwoSUkpIHN1bGZpdGUnLFxuICAgIGNhdGVnb3J5OiAndHJhbnNpdGlvbicsXG4gICAgd3JvbmdOYW1lczogWydOaWNrZWwoSUkpIHN1bGZhdGUnLCAnTmlja2VsKElJSSkgc3VsZml0ZScsICdOaWNrZWwoSUkpIHN1bGZpZGUnXSxcbiAgICBydWxlSGludDogJ1NPXHUyMDgzXHUwMEIyXHUyMDdCIGlzIHN1bGZpdGUgKC0yKSwgYmFsYW5jaW5nIE5pIGF0ICsyIFx1MjE5MiBOaWNrZWwoSUkpIHN1bGZpdGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXVjbDMnLFxuICAgIGZvcm11bGE6ICdBdUNsXHUyMDgzJyxcbiAgICBjb3JyZWN0TmFtZTogJ0dvbGQoSUlJKSBjaGxvcmlkZScsXG4gICAgY2F0ZWdvcnk6ICd0cmFuc2l0aW9uJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0dvbGQoSSkgY2hsb3JpZGUnLCAnR29sZCB0cmljaGxvcmlkZScsICdTaWx2ZXIoSUlJKSBjaGxvcmlkZSddLFxuICAgIHJ1bGVIaW50OiAnMyBDbFx1MjA3QiA9IC0zLCBzbyBBdSBpcyArMyBcdTIxOTIgR29sZChJSUkpIGNobG9yaWRlLicsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyAyLiBQT0xZQVRPTUlDICYgU0lNUExFIElPTklDICgtaWRlLCAtYXRlLCAtaXRlKSBcdTIwMTQgMTYgY29tcG91bmRzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnbmFubzMnLFxuICAgIGZvcm11bGE6ICdOYU5PXHUyMDgzJyxcbiAgICBjb3JyZWN0TmFtZTogJ1NvZGl1bSBuaXRyYXRlJyxcbiAgICBjYXRlZ29yeTogJ3BvbHlhdG9taWMnLFxuICAgIHdyb25nTmFtZXM6IFsnU29kaXVtIG5pdHJpdGUnLCAnU29kaXVtIG5pdHJpZGUnLCAnU29kaXVtKEkpIG5pdHJhdGUnXSxcbiAgICBydWxlSGludDogJ05PXHUyMDgzXHUyMDdCIGlzIG5pdHJhdGUgKC1hdGUgaGFzIG1vcmUgb3h5Z2VuIHRoYW4gTk9cdTIwODJcdTIwN0Igbml0cml0ZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmFubzInLFxuICAgIGZvcm11bGE6ICdOYU5PXHUyMDgyJyxcbiAgICBjb3JyZWN0TmFtZTogJ1NvZGl1bSBuaXRyaXRlJyxcbiAgICBjYXRlZ29yeTogJ3BvbHlhdG9taWMnLFxuICAgIHdyb25nTmFtZXM6IFsnU29kaXVtIG5pdHJhdGUnLCAnU29kaXVtIG5pdHJpZGUnLCAnU29kaXVtIGRpbml0cmlkZSddLFxuICAgIHJ1bGVIaW50OiAnTk9cdTIwODJcdTIwN0IgaXMgbml0cml0ZSAoLWl0ZSBoYXMgb25lIGZld2VyIG94eWdlbiB0aGFuIE5PXHUyMDgzXHUyMDdCIG5pdHJhdGUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25hM24nLFxuICAgIGZvcm11bGE6ICdOYVx1MjA4M04nLFxuICAgIGNvcnJlY3ROYW1lOiAnU29kaXVtIG5pdHJpZGUnLFxuICAgIGNhdGVnb3J5OiAncG9seWF0b21pYycsXG4gICAgd3JvbmdOYW1lczogWydTb2RpdW0gbml0cmF0ZScsICdTb2RpdW0gbml0cml0ZScsICdUcmlzb2RpdW0gbml0cmlkZSddLFxuICAgIHJ1bGVIaW50OiAnTW9uYXRvbWljIE5cdTAwQjNcdTIwN0IgZW5kcyBpbiAtaWRlOyBpb25pYyBuYW1lcyBvbWl0IEdyZWVrIHByZWZpeGVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhY28zJyxcbiAgICBmb3JtdWxhOiAnQ2FDT1x1MjA4MycsXG4gICAgY29ycmVjdE5hbWU6ICdDYWxjaXVtIGNhcmJvbmF0ZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0NhbGNpdW0gY2FyYmlkZScsICdDYWxjaXVtIGNhcmJvbml0ZScsICdDYWxjaXVtKElJKSBjYXJib25hdGUnXSxcbiAgICBydWxlSGludDogJ0NPXHUyMDgzXHUwMEIyXHUyMDdCIGlzIGNhcmJvbmF0ZTsgR3JvdXAgMiBDYSBuZWVkcyBubyBSb21hbiBudW1lcmFsLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2syc280JyxcbiAgICBmb3JtdWxhOiAnS1x1MjA4MlNPXHUyMDg0JyxcbiAgICBjb3JyZWN0TmFtZTogJ1BvdGFzc2l1bSBzdWxmYXRlJyxcbiAgICBjYXRlZ29yeTogJ3BvbHlhdG9taWMnLFxuICAgIHdyb25nTmFtZXM6IFsnUG90YXNzaXVtIHN1bGZpdGUnLCAnUG90YXNzaXVtIHN1bGZpZGUnLCAnRGlwb3Rhc3NpdW0gc3VsZmF0ZSddLFxuICAgIHJ1bGVIaW50OiAnU09cdTIwODRcdTAwQjJcdTIwN0IgaXMgc3VsZmF0ZSAoLWF0ZSk7IGlvbmljIGNvbXBvdW5kcyBkbyBub3QgdXNlIGRpLS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrMnNvMycsXG4gICAgZm9ybXVsYTogJ0tcdTIwODJTT1x1MjA4MycsXG4gICAgY29ycmVjdE5hbWU6ICdQb3Rhc3NpdW0gc3VsZml0ZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ1BvdGFzc2l1bSBzdWxmYXRlJywgJ1BvdGFzc2l1bSBzdWxmaWRlJywgJ0RpcG90YXNzaXVtIHN1bGZpdGUnXSxcbiAgICBydWxlSGludDogJ1NPXHUyMDgzXHUwMEIyXHUyMDdCIGlzIHN1bGZpdGUgKG9uZSBmZXdlciBveHlnZW4gdGhhbiBTT1x1MjA4NFx1MDBCMlx1MjA3QiBzdWxmYXRlKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrMnMnLFxuICAgIGZvcm11bGE6ICdLXHUyMDgyUycsXG4gICAgY29ycmVjdE5hbWU6ICdQb3Rhc3NpdW0gc3VsZmlkZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ1BvdGFzc2l1bSBzdWxmYXRlJywgJ1BvdGFzc2l1bSBzdWxmaXRlJywgJ0RpcG90YXNzaXVtIHN1bGZpZGUnXSxcbiAgICBydWxlSGludDogJ1NpbmdsZS1lbGVtZW50IGFuaW9uIFNcdTAwQjJcdTIwN0IgZW5kcyBpbiAtaWRlIFx1MjE5MiBQb3Rhc3NpdW0gc3VsZmlkZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZ29oMicsXG4gICAgZm9ybXVsYTogJ01nKE9IKVx1MjA4MicsXG4gICAgY29ycmVjdE5hbWU6ICdNYWduZXNpdW0gaHlkcm94aWRlJyxcbiAgICBjYXRlZ29yeTogJ3BvbHlhdG9taWMnLFxuICAgIHdyb25nTmFtZXM6IFsnTWFnbmVzaXVtIG94aWRlJywgJ01hZ25lc2l1bSBkaWh5ZHJveGlkZScsICdNYW5nYW5lc2UgaHlkcm94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICdPSFx1MjA3QiBpcyBoeWRyb3hpZGU7IG5vIEdyZWVrIHByZWZpeCBvbiBpb25pYyBjb21wb3VuZHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWwyczMnLFxuICAgIGZvcm11bGE6ICdBbFx1MjA4MlNcdTIwODMnLFxuICAgIGNvcnJlY3ROYW1lOiAnQWx1bWludW0gc3VsZmlkZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0RpYWx1bWludW0gdHJpc3VsZmlkZScsICdBbHVtaW51bSBzdWxmYXRlJywgJ0FsdW1pbnVtKElJSSkgc3VsZmlkZSddLFxuICAgIHJ1bGVIaW50OiAnQWxcdTAwQjNcdTIwN0EgaGFzIGEgZml4ZWQgY2hhcmdlIGFuZCBTXHUwMEIyXHUyMDdCIGVuZHMgaW4gLWlkZSBcdTIxOTIgQWx1bWludW0gc3VsZmlkZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbHBvNCcsXG4gICAgZm9ybXVsYTogJ0FsUE9cdTIwODQnLFxuICAgIGNvcnJlY3ROYW1lOiAnQWx1bWludW0gcGhvc3BoYXRlJyxcbiAgICBjYXRlZ29yeTogJ3BvbHlhdG9taWMnLFxuICAgIHdyb25nTmFtZXM6IFsnQWx1bWludW0gcGhvc3BoaXRlJywgJ0FsdW1pbnVtIHBob3NwaGlkZScsICdBbHVtaW51bShJSUkpIHBob3NwaGF0ZSddLFxuICAgIHJ1bGVIaW50OiAnUE9cdTIwODRcdTAwQjNcdTIwN0IgaXMgcGhvc3BoYXRlOyBBbFx1MDBCM1x1MjA3QSBpcyBmaXhlZC1jaGFyZ2UgKG5vIFJvbWFuIG51bWVyYWwpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25oNGNsJyxcbiAgICBmb3JtdWxhOiAnTkhcdTIwODRDbCcsXG4gICAgY29ycmVjdE5hbWU6ICdBbW1vbml1bSBjaGxvcmlkZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0FtbW9uaXVtIGNobG9yYXRlJywgJ0FtbW9uaWEgY2hsb3JpZGUnLCAnTml0cm9nZW4gY2hsb3JpZGUnXSxcbiAgICBydWxlSGludDogJ05IXHUyMDg0XHUyMDdBIGlzIHRoZSBhbW1vbml1bSBjYXRpb247IENsXHUyMDdCIGlzIGNobG9yaWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25hY2xvMycsXG4gICAgZm9ybXVsYTogJ05hQ2xPXHUyMDgzJyxcbiAgICBjb3JyZWN0TmFtZTogJ1NvZGl1bSBjaGxvcmF0ZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ1NvZGl1bSBjaGxvcml0ZScsICdTb2RpdW0gY2hsb3JpZGUnLCAnU29kaXVtIHBlcmNobG9yYXRlJ10sXG4gICAgcnVsZUhpbnQ6ICdDbE9cdTIwODNcdTIwN0IgaXMgY2hsb3JhdGUgKDMgb3h5Z2Vucyk7IENsT1x1MjA4Mlx1MjA3QiBpcyBjaGxvcml0ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICduYWNsbzInLFxuICAgIGZvcm11bGE6ICdOYUNsT1x1MjA4MicsXG4gICAgY29ycmVjdE5hbWU6ICdTb2RpdW0gY2hsb3JpdGUnLFxuICAgIGNhdGVnb3J5OiAncG9seWF0b21pYycsXG4gICAgd3JvbmdOYW1lczogWydTb2RpdW0gY2hsb3JhdGUnLCAnU29kaXVtIGNobG9yaWRlJywgJ1NvZGl1bSBoeXBvY2hsb3JpdGUnXSxcbiAgICBydWxlSGludDogJ0NsT1x1MjA4Mlx1MjA3QiBpcyBjaGxvcml0ZSAob25lIGZld2VyIG94eWdlbiB0aGFuIENsT1x1MjA4M1x1MjA3QiBjaGxvcmF0ZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmFubzNfMicsXG4gICAgZm9ybXVsYTogJ0JhKE5PXHUyMDgzKVx1MjA4MicsXG4gICAgY29ycmVjdE5hbWU6ICdCYXJpdW0gbml0cmF0ZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0Jhcml1bSBuaXRyaXRlJywgJ0Jhcml1bSBkaW5pdHJhdGUnLCAnQmFyaXVtKElJKSBuaXRyYXRlJ10sXG4gICAgcnVsZUhpbnQ6ICdOT1x1MjA4M1x1MjA3QiBpcyBuaXRyYXRlOyBHcm91cCAyIEJhIHVzZXMgbm8gUm9tYW4gbnVtZXJhbCBvciBwcmVmaXguJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGkzcG80JyxcbiAgICBmb3JtdWxhOiAnTGlcdTIwODNQT1x1MjA4NCcsXG4gICAgY29ycmVjdE5hbWU6ICdMaXRoaXVtIHBob3NwaGF0ZScsXG4gICAgY2F0ZWdvcnk6ICdwb2x5YXRvbWljJyxcbiAgICB3cm9uZ05hbWVzOiBbJ0xpdGhpdW0gcGhvc3BoaWRlJywgJ1RyaWxpdGhpdW0gcGhvc3BoYXRlJywgJ0xpdGhpdW0gcGhvc3BoaXRlJ10sXG4gICAgcnVsZUhpbnQ6ICdQT1x1MjA4NFx1MDBCM1x1MjA3QiBpcyBwaG9zcGhhdGU7IGlvbmljIGNvbXBvdW5kcyBvbWl0IEdyZWVrIHByZWZpeGVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc280JyxcbiAgICBmb3JtdWxhOiAnQ2FTT1x1MjA4NCcsXG4gICAgY29ycmVjdE5hbWU6ICdDYWxjaXVtIHN1bGZhdGUnLFxuICAgIGNhdGVnb3J5OiAncG9seWF0b21pYycsXG4gICAgd3JvbmdOYW1lczogWydDYWxjaXVtIHN1bGZpdGUnLCAnQ2FsY2l1bSBzdWxmaWRlJywgJ0NhbGNpdW0oSUkpIHN1bGZhdGUnXSxcbiAgICBydWxlSGludDogJ1NPXHUyMDg0XHUwMEIyXHUyMDdCIGlzIHN1bGZhdGU7IEdyb3VwIDIgQ2EgaGFzIGEgZml4ZWQgKzIgY2hhcmdlLicsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyAzLiBNT0xFQ1VMQVIgLyBDT1ZBTEVOVCBDT01QT1VORFMgKEdyZWVrIFByZWZpeGVzKSBcdTIwMTQgMTYgY29tcG91bmRzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnY28yJyxcbiAgICBmb3JtdWxhOiAnQ09cdTIwODInLFxuICAgIGNvcnJlY3ROYW1lOiAnQ2FyYm9uIGRpb3hpZGUnLFxuICAgIGNhdGVnb3J5OiAnY292YWxlbnQnLFxuICAgIHdyb25nTmFtZXM6IFsnTW9ub2NhcmJvbiBkaW94aWRlJywgJ0NhcmJvbiBveGlkZScsICdDYXJib24oSVYpIG94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICdPbWl0IG1vbm8tIG9uIHRoZSBmaXJzdCBlbGVtZW50OyAyIE8gXHUyMTkyIGRpb3hpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY28nLFxuICAgIGZvcm11bGE6ICdDTycsXG4gICAgY29ycmVjdE5hbWU6ICdDYXJib24gbW9ub3hpZGUnLFxuICAgIGNhdGVnb3J5OiAnY292YWxlbnQnLFxuICAgIHdyb25nTmFtZXM6IFsnQ2FyYm9uIG94aWRlJywgJ01vbm9jYXJib24gbW9ub3hpZGUnLCAnQ2FyYm9uIGRpb3hpZGUnXSxcbiAgICBydWxlSGludDogJ1VzZSBtb25vLSBvbiB0aGUgc2Vjb25kIGVsZW1lbnQgKG1vbm94aWRlKSwgbm90IHRoZSBmaXJzdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICduMm80JyxcbiAgICBmb3JtdWxhOiAnTlx1MjA4Mk9cdTIwODQnLFxuICAgIGNvcnJlY3ROYW1lOiAnRGluaXRyb2dlbiB0ZXRyb3hpZGUnLFxuICAgIGNhdGVnb3J5OiAnY292YWxlbnQnLFxuICAgIHdyb25nTmFtZXM6IFsnTml0cm9nZW4gdGV0cm94aWRlJywgJ0Rpbml0cm9nZW4gb3hpZGUnLCAnTml0cm9nZW4oSVYpIG94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICcyIE4gPSBkaW5pdHJvZ2VuLCA0IE8gPSB0ZXRyb3hpZGUgKGRyb3AgYSBiZWZvcmUgb3hpZGUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NmNicsXG4gICAgZm9ybXVsYTogJ1NGXHUyMDg2JyxcbiAgICBjb3JyZWN0TmFtZTogJ1N1bGZ1ciBoZXhhZmx1b3JpZGUnLFxuICAgIGNhdGVnb3J5OiAnY292YWxlbnQnLFxuICAgIHdyb25nTmFtZXM6IFsnU3VsZnVyIHBlbnRhZmx1b3JpZGUnLCAnTW9ub3N1bGZ1ciBoZXhhZmx1b3JpZGUnLCAnU3VsZnVyKFZJKSBmbHVvcmlkZSddLFxuICAgIHJ1bGVIaW50OiAnNiBGID0gaGV4YWZsdW9yaWRlOyBvbWl0IG1vbm8tIG9uIHRoZSBmaXJzdCBlbGVtZW50LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BjbDUnLFxuICAgIGZvcm11bGE6ICdQQ2xcdTIwODUnLFxuICAgIGNvcnJlY3ROYW1lOiAnUGhvc3Bob3J1cyBwZW50YWNobG9yaWRlJyxcbiAgICBjYXRlZ29yeTogJ2NvdmFsZW50JyxcbiAgICB3cm9uZ05hbWVzOiBbJ1Bob3NwaG9ydXMgdGV0cmFjaGxvcmlkZScsICdQaG9zcGhvcnVzKFYpIGNobG9yaWRlJywgJ1Bob3NwaG9ydXMgY2hsb3JpZGUnXSxcbiAgICBydWxlSGludDogJ05vbm1ldGFsICsgbm9ubWV0YWwgdXNlcyBHcmVlayBwcmVmaXhlczogNSBDbCA9IHBlbnRhY2hsb3JpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc28zJyxcbiAgICBmb3JtdWxhOiAnU09cdTIwODMnLFxuICAgIGNvcnJlY3ROYW1lOiAnU3VsZnVyIHRyaW94aWRlJyxcbiAgICBjYXRlZ29yeTogJ2NvdmFsZW50JyxcbiAgICB3cm9uZ05hbWVzOiBbJ1N1bGZpdGUnLCAnU3VsZnVyKFZJKSBveGlkZScsICdNb25vc3VsZnVyIHRyaW94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICdOZXV0cmFsIGNvdmFsZW50IFNPXHUyMDgzIGlzIFN1bGZ1ciB0cmlveGlkZSAobm90IHRoZSBTT1x1MjA4M1x1MDBCMlx1MjA3QiBpb24pLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvMicsXG4gICAgZm9ybXVsYTogJ1NPXHUyMDgyJyxcbiAgICBjb3JyZWN0TmFtZTogJ1N1bGZ1ciBkaW94aWRlJyxcbiAgICBjYXRlZ29yeTogJ2NvdmFsZW50JyxcbiAgICB3cm9uZ05hbWVzOiBbJ1N1bGZ1ciBveGlkZScsICdTdWxmdXIoSVYpIG94aWRlJywgJ0Rpc3VsZnVyIG94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICcxIFMgKG5vIG1vbm8tKSArIDIgTyAoZGlveGlkZSkgXHUyMTkyIFN1bGZ1ciBkaW94aWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ24ybycsXG4gICAgZm9ybXVsYTogJ05cdTIwODJPJyxcbiAgICBjb3JyZWN0TmFtZTogJ0Rpbml0cm9nZW4gbW9ub3hpZGUnLFxuICAgIGNhdGVnb3J5OiAnY292YWxlbnQnLFxuICAgIHdyb25nTmFtZXM6IFsnTml0cm9nZW4gbW9ub3hpZGUnLCAnRGluaXRyb2dlbiBveGlkZScsICdOaXRyb2dlbiBkaW94aWRlJ10sXG4gICAgcnVsZUhpbnQ6ICcyIE4gPSBkaW5pdHJvZ2VuLCAxIE8gPSBtb25veGlkZSBcdTIxOTIgRGluaXRyb2dlbiBtb25veGlkZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdubzInLFxuICAgIGZvcm11bGE6ICdOT1x1MjA4MicsXG4gICAgY29ycmVjdE5hbWU6ICdOaXRyb2dlbiBkaW94aWRlJyxcbiAgICBjYXRlZ29yeTogJ2NvdmFsZW50JyxcbiAgICB3cm9uZ05hbWVzOiBbJ05pdHJpdGUnLCAnTW9ub25pdHJvZ2VuIGRpb3hpZGUnLCAnRGluaXRyb2dlbiBveGlkZSddLFxuICAgIHJ1bGVIaW50OiAnTmV1dHJhbCBjb3ZhbGVudCBOT1x1MjA4MiBpcyBOaXRyb2dlbiBkaW94aWRlIChub3QgTk9cdTIwODJcdTIwN0Igbml0cml0ZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2NsNCcsXG4gICAgZm9ybXVsYTogJ0NDbFx1MjA4NCcsXG4gICAgY29ycmVjdE5hbWU6ICdDYXJib24gdGV0cmFjaGxvcmlkZScsXG4gICAgY2F0ZWdvcnk6ICdjb3ZhbGVudCcsXG4gICAgd3JvbmdOYW1lczogWydDYXJib24gY2hsb3JpZGUnLCAnQ2FyYm9uIHRyaWNobG9yaWRlJywgJ0NhcmJvbihJVikgY2hsb3JpZGUnXSxcbiAgICBydWxlSGludDogJzQgQ2wgPSB0ZXRyYWNobG9yaWRlOyBjb3ZhbGVudCBjb21wb3VuZHMgbmV2ZXIgdXNlIFJvbWFuIG51bWVyYWxzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JmMycsXG4gICAgZm9ybXVsYTogJ0JGXHUyMDgzJyxcbiAgICBjb3JyZWN0TmFtZTogJ0Jvcm9uIHRyaWZsdW9yaWRlJyxcbiAgICBjYXRlZ29yeTogJ2NvdmFsZW50JyxcbiAgICB3cm9uZ05hbWVzOiBbJ0Jvcm9uIGZsdW9yaWRlJywgJ01vbm9ib3JvbiB0cmlmbHVvcmlkZScsICdCb3JvbihJSUkpIGZsdW9yaWRlJ10sXG4gICAgcnVsZUhpbnQ6ICczIEYgPSB0cmlmbHVvcmlkZTsgb21pdCBtb25vLSBvbiB0aGUgZmlyc3QgZWxlbWVudC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaW8yJyxcbiAgICBmb3JtdWxhOiAnU2lPXHUyMDgyJyxcbiAgICBjb3JyZWN0TmFtZTogJ1NpbGljb24gZGlveGlkZScsXG4gICAgY2F0ZWdvcnk6ICdjb3ZhbGVudCcsXG4gICAgd3JvbmdOYW1lczogWydTaWxpY29uIG94aWRlJywgJ1NpbGljb24oSVYpIG94aWRlJywgJ0Rpc2lsaWNvbiBveGlkZSddLFxuICAgIHJ1bGVIaW50OiAnMSBTaSArIDIgTyBcdTIxOTIgU2lsaWNvbiBkaW94aWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NzMicsXG4gICAgZm9ybXVsYTogJ0NTXHUyMDgyJyxcbiAgICBjb3JyZWN0TmFtZTogJ0NhcmJvbiBkaXN1bGZpZGUnLFxuICAgIGNhdGVnb3J5OiAnY292YWxlbnQnLFxuICAgIHdyb25nTmFtZXM6IFsnQ2FyYm9uIHN1bGZpZGUnLCAnQ2FyYm9uKElWKSBzdWxmaWRlJywgJ01vbm9jYXJib24gZGlzdWxmaWRlJ10sXG4gICAgcnVsZUhpbnQ6ICcyIFMgPSBkaXN1bGZpZGUgXHUyMTkyIENhcmJvbiBkaXN1bGZpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGNsMycsXG4gICAgZm9ybXVsYTogJ1BDbFx1MjA4MycsXG4gICAgY29ycmVjdE5hbWU6ICdQaG9zcGhvcnVzIHRyaWNobG9yaWRlJyxcbiAgICBjYXRlZ29yeTogJ2NvdmFsZW50JyxcbiAgICB3cm9uZ05hbWVzOiBbJ1Bob3NwaG9ydXMgY2hsb3JpZGUnLCAnUGhvc3Bob3J1cyhJSUkpIGNobG9yaWRlJywgJ1Bob3NwaG9ydXMgdGV0cmFjaGxvcmlkZSddLFxuICAgIHJ1bGVIaW50OiAnMyBDbCA9IHRyaWNobG9yaWRlIFx1MjE5MiBQaG9zcGhvcnVzIHRyaWNobG9yaWRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ24ybzUnLFxuICAgIGZvcm11bGE6ICdOXHUyMDgyT1x1MjA4NScsXG4gICAgY29ycmVjdE5hbWU6ICdEaW5pdHJvZ2VuIHBlbnRveGlkZScsXG4gICAgY2F0ZWdvcnk6ICdjb3ZhbGVudCcsXG4gICAgd3JvbmdOYW1lczogWydOaXRyb2dlbiBwZW50b3hpZGUnLCAnRGluaXRyb2dlbiB0ZXRyb3hpZGUnLCAnTml0cm9nZW4oVikgb3hpZGUnXSxcbiAgICBydWxlSGludDogJzIgTiA9IGRpbml0cm9nZW4sIDUgTyA9IHBlbnRveGlkZSBcdTIxOTIgRGluaXRyb2dlbiBwZW50b3hpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Y0JyxcbiAgICBmb3JtdWxhOiAnU0ZcdTIwODQnLFxuICAgIGNvcnJlY3ROYW1lOiAnU3VsZnVyIHRldHJhZmx1b3JpZGUnLFxuICAgIGNhdGVnb3J5OiAnY292YWxlbnQnLFxuICAgIHdyb25nTmFtZXM6IFsnU3VsZnVyIGhleGFmbHVvcmlkZScsICdTdWxmdXIoSVYpIGZsdW9yaWRlJywgJ1N1bGZ1ciB0cmlmbHVvcmlkZSddLFxuICAgIHJ1bGVIaW50OiAnNCBGID0gdGV0cmFmbHVvcmlkZSBcdTIxOTIgU3VsZnVyIHRldHJhZmx1b3JpZGUuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2hpZnRDb25maWcge1xuICBzaGlmdDogbnVtYmVyO1xuICBjcmF0ZXNUYXJnZXQ6IG51bWJlcjtcbiAgYmVsdFNwZWVkUHhQZXJTZWM6IG51bWJlcjtcbiAgc3Bhd25JbnRlcnZhbFNlYzogbnVtYmVyO1xuICBjcmF0ZVN0YWJpbGl0eVNlYzogbnVtYmVyO1xuICBtaXNsYWJlbENoYW5jZTogbnVtYmVyO1xuICB2aXBDaGFuY2U6IG51bWJlcjtcbiAgZ3VsbEludGVydmFsU2VjOiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdENvbmZpZyhzaGlmdDogbnVtYmVyKTogU2hpZnRDb25maWcge1xuICBjb25zdCBzID0gTWF0aC5tYXgoMSwgc2hpZnQpO1xuICByZXR1cm4ge1xuICAgIHNoaWZ0OiBzLFxuICAgIGNyYXRlc1RhcmdldDogTWF0aC5taW4oMTIsIDUgKyBzKSxcbiAgICBiZWx0U3BlZWRQeFBlclNlYzogTWF0aC5taW4oODIsIDQyICsgKHMgLSAxKSAqIDcpLFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IE1hdGgubWF4KDMuNiwgNS44IC0gKHMgLSAxKSAqIDAuMzgpLFxuICAgIGNyYXRlU3RhYmlsaXR5U2VjOiBNYXRoLm1heCgxMywgMjEgLSAocyAtIDEpICogMS4xKSxcbiAgICBtaXNsYWJlbENoYW5jZTogTWF0aC5taW4oMC42OCwgMC41MiArIChzIC0gMSkgKiAwLjA0KSxcbiAgICB2aXBDaGFuY2U6IHMgPT09IDEgPyAwLjE4IDogTWF0aC5taW4oMC4zMiwgMC4yMiArIChzIC0gMSkgKiAwLjAzKSxcbiAgICBndWxsSW50ZXJ2YWxTZWM6IE1hdGgubWF4KDksIDE3IC0gKHMgLSAxKSAqIDEuNiksXG4gIH07XG59XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiBzYWZlTG9jYWxHZXQoa2V5OiBzdHJpbmcpOiBzdHJpbmcgfCBudWxsIHtcbiAgdHJ5IHtcbiAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1vcnlTdG9yZS5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbFNldChrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IHZvaWQge1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkQmVzdFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDxudW1iZXI+KCdwb3J0X2luc3BlY3Rvcl9iZXN0X3Njb3JlJywgMCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bWJlcj4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZSgwKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodmFsKSAmJiB2YWwgPiAwID8gTWF0aC5mbG9vcih2YWwpIDogMDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiAwO1xuICAgIH1cbiAgfVxuICBjb25zdCByYXcgPSBzYWZlTG9jYWxHZXQoJ3BvcnRfaW5zcGVjdG9yX2Jlc3Rfc2NvcmUnKTtcbiAgY29uc3QgcGFyc2VkID0gcmF3ID8gTnVtYmVyKHJhdykgOiAwO1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgJiYgcGFyc2VkID4gMCA/IE1hdGguZmxvb3IocGFyc2VkKSA6IDA7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlQmVzdFNjb3JlKHNjb3JlOiBudW1iZXIpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW4gPSBOdW1iZXIuaXNGaW5pdGUoc2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihzY29yZSkpIDogMDtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KCdwb3J0X2luc3BlY3Rvcl9iZXN0X3Njb3JlJywgY2xlYW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gZmFsbCB0aHJvdWdoXG4gICAgfVxuICB9XG4gIHNhZmVMb2NhbFNldCgncG9ydF9pbnNwZWN0b3JfYmVzdF9zY29yZScsIFN0cmluZyhjbGVhbikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gUmVjb3JkPHN0cmluZywgdW5rbm93bj4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGdldFNuYXBzaG90LCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuICgpID0+IHt9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2aWJyYXRlTGlnaHQobXMgPSAxNCk6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiB0eXBlb2YgbmF2aWdhdG9yLnZpYnJhdGUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKG1zKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSB1bnN1cHBvcnRlZCBlbnZpcm9ubWVudHNcbiAgfVxufVxuIiwgImltcG9ydCB7IFVQR1JBREVfQ0FUQUxPRyB9IGZyb20gJy4uL2RhdGEvY29tcG91bmRzJztcbmltcG9ydCB0eXBlIHtcbiAgQ29tcG91bmRDYXRlZ29yeSxcbiAgR2FtZU92ZXJEYXRhLFxuICBTaGlmdFN1bW1hcnlEYXRhLFxuICBVcGdyYWRlU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBPdmVybGF5Q2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dFNoaWZ0OiAoKSA9PiB2b2lkO1xuICBvbkJ1eVVwZ3JhZGU6IChrZXk6IGtleW9mIFVwZ3JhZGVTdGF0ZSkgPT4gdm9pZDtcbiAgb25TZWxlY3RSZWxhYmVsOiAoY2hvc2VuTmFtZTogc3RyaW5nKSA9PiBib29sZWFuO1xuICBvbkNsb3NlUmVsYWJlbDogKCkgPT4gdm9pZDtcbiAgb25PcGVuSGFuZGJvb2s6ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VIYW5kYm9vazogKCkgPT4gdm9pZDtcbiAgb25UYWJGbGlwOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBIQU5EQk9PS19IVE1MOiBSZWNvcmQ8Q29tcG91bmRDYXRlZ29yeSwgc3RyaW5nPiA9IHtcbiAgdHJhbnNpdGlvbjogYFxuICAgIDxoMz5UcmFuc2l0aW9uIE1ldGFsIElvbmljIENvbXBvdW5kcyAoUm9tYW4gTnVtZXJhbHMpPC9oMz5cbiAgICA8cD5UcmFuc2l0aW9uIG1ldGFscyAoYW5kIHRpbi9sZWFkKSBjYW4gZm9ybSBtb3JlIHRoYW4gb25lIHBvc2l0aXZlIGlvbi4gVXNlIGEgPHN0cm9uZz5Sb21hbiBudW1lcmFsIGluIHBhcmVudGhlc2VzPC9zdHJvbmc+IHRvIHNob3cgdGhlIG1ldGFsJ3MgZXhhY3QgY2hhcmdlXHUyMDE0bmV2ZXIgdXNlIEdyZWVrIHByZWZpeGVzLjwvcD5cbiAgICA8dGFibGUgY2xhc3M9XCJoYW5kYm9vay10YWJsZVwiPlxuICAgICAgPHRoZWFkPjx0cj48dGg+Rm9ybXVsYTwvdGg+PHRoPkNoYXJnZSBCYWxhbmNlPC90aD48dGg+U3lzdGVtYXRpYyBOYW1lPC90aD48L3RyPjwvdGhlYWQ+XG4gICAgICA8dGJvZHk+XG4gICAgICAgIDx0cj48dGQgY2xhc3M9XCJtb25vXCI+RmVPPC90ZD48dGQ+TyBpcyAyJm1pbnVzOywgc28gRmUgaXMgMis8L3RkPjx0ZD5Jcm9uKElJKSBveGlkZTwvdGQ+PC90cj5cbiAgICAgICAgPHRyPjx0ZCBjbGFzcz1cIm1vbm9cIj5GZVx1MjA4Mk9cdTIwODM8L3RkPjx0ZD4zIE9cdTAwQjImbWludXM7ID0gJm1pbnVzOzYgJnJhcnI7IDIgRmVcdTAwQjMrPC90ZD48dGQ+SXJvbihJSUkpIG94aWRlPC90ZD48L3RyPlxuICAgICAgICA8dHI+PHRkIGNsYXNzPVwibW9ub1wiPkN1U09cdTIwODQ8L3RkPjx0ZD5TT1x1MjA4NFx1MDBCMiZtaW51czsgaXMgMiZtaW51czssIHNvIEN1IGlzIDIrPC90ZD48dGQ+Q29wcGVyKElJKSBzdWxmYXRlPC90ZD48L3RyPlxuICAgICAgICA8dHI+PHRkIGNsYXNzPVwibW9ub1wiPlBiT1x1MjA4MjwvdGQ+PHRkPjIgT1x1MDBCMiZtaW51czsgPSAmbWludXM7NCwgc28gUGIgaXMgNCs8L3RkPjx0ZD5MZWFkKElWKSBveGlkZTwvdGQ+PC90cj5cbiAgICAgIDwvdGJvZHk+XG4gICAgPC90YWJsZT5cbiAgYCxcbiAgcG9seWF0b21pYzogYFxuICAgIDxoMz5BbmlvbiBFbmRpbmdzOiAtaWRlLCAtYXRlLCBhbmQgLWl0ZTwvaDM+XG4gICAgPHA+U2luZ2xlLWVsZW1lbnQgbm9ubWV0YWwgYW5pb25zIGVuZCBpbiA8c3Ryb25nPi1pZGU8L3N0cm9uZz4uIFBvbHlhdG9taWMgb3h5YW5pb25zIGVuZCBpbiA8c3Ryb25nPi1hdGU8L3N0cm9uZz4gKG1vcmUgb3h5Z2VuKSBvciA8c3Ryb25nPi1pdGU8L3N0cm9uZz4gKG9uZSBmZXdlciBveHlnZW4pLiBHcm91cCAxLCBHcm91cCAyLCBhbmQgQWxcdTAwQjMrIG5ldmVyIHVzZSBSb21hbiBudW1lcmFscyBvciBHcmVlayBwcmVmaXhlcy48L3A+XG4gICAgPHRhYmxlIGNsYXNzPVwiaGFuZGJvb2stdGFibGVcIj5cbiAgICAgIDx0aGVhZD48dHI+PHRoPkFuaW9uPC90aD48dGg+TmFtZTwvdGg+PHRoPkV4YW1wbGU8L3RoPjwvdHI+PC90aGVhZD5cbiAgICAgIDx0Ym9keT5cbiAgICAgICAgPHRyPjx0ZCBjbGFzcz1cIm1vbm9cIj5OXHUwMEIzJm1pbnVzOyAvIFNcdTAwQjImbWludXM7IC8gQ2wmbWludXM7PC90ZD48dGQ+bml0cmlkZSAvIHN1bGZpZGUgLyBjaGxvcmlkZTwvdGQ+PHRkPk5hXHUyMDgzTiAmcmFycjsgU29kaXVtIG5pdHJpZGU8L3RkPjwvdHI+XG4gICAgICAgIDx0cj48dGQgY2xhc3M9XCJtb25vXCI+Tk9cdTIwODMmbWludXM7IC8gTk9cdTIwODImbWludXM7PC90ZD48dGQ+bml0cmF0ZSAvIG5pdHJpdGU8L3RkPjx0ZD5OYU5PXHUyMDgzICZyYXJyOyBTb2RpdW0gbml0cmF0ZTwvdGQ+PC90cj5cbiAgICAgICAgPHRyPjx0ZCBjbGFzcz1cIm1vbm9cIj5TT1x1MjA4NFx1MDBCMiZtaW51czsgLyBTT1x1MjA4M1x1MDBCMiZtaW51czs8L3RkPjx0ZD5zdWxmYXRlIC8gc3VsZml0ZTwvdGQ+PHRkPktcdTIwODJTT1x1MjA4MyAmcmFycjsgUG90YXNzaXVtIHN1bGZpdGU8L3RkPjwvdHI+XG4gICAgICAgIDx0cj48dGQgY2xhc3M9XCJtb25vXCI+Q2xPXHUyMDgzJm1pbnVzOyAvIENsT1x1MjA4MiZtaW51czs8L3RkPjx0ZD5jaGxvcmF0ZSAvIGNobG9yaXRlPC90ZD48dGQ+TmFDbE9cdTIwODMgJnJhcnI7IFNvZGl1bSBjaGxvcmF0ZTwvdGQ+PC90cj5cbiAgICAgICAgPHRyPjx0ZCBjbGFzcz1cIm1vbm9cIj5DT1x1MjA4M1x1MDBCMiZtaW51czsgLyBQT1x1MjA4NFx1MDBCMyZtaW51czsgLyBPSCZtaW51czs8L3RkPjx0ZD5jYXJib25hdGUgLyBwaG9zcGhhdGUgLyBoeWRyb3hpZGU8L3RkPjx0ZD5DYUNPXHUyMDgzICZyYXJyOyBDYWxjaXVtIGNhcmJvbmF0ZTwvdGQ+PC90cj5cbiAgICAgIDwvdGJvZHk+XG4gICAgPC90YWJsZT5cbiAgYCxcbiAgY292YWxlbnQ6IGBcbiAgICA8aDM+TW9sZWN1bGFyIC8gQ292YWxlbnQgQ29tcG91bmRzIChHcmVlayBQcmVmaXhlcyk8L2gzPlxuICAgIDxwPldoZW4gPHN0cm9uZz50d28gbm9ubWV0YWxzPC9zdHJvbmc+IGJvbmQsIHVzZSBHcmVlayBwcmVmaXhlcyBmb3IgYXRvbSBjb3VudHMgYW5kIGVuZCB0aGUgc2Vjb25kIGVsZW1lbnQgaW4gPHN0cm9uZz4taWRlPC9zdHJvbmc+LiBPbWl0IDxlbT5tb25vLTwvZW0+IG9uIHRoZSBmaXJzdCBlbGVtZW50LCBhbmQgZHJvcCB0cmFpbGluZyA8ZW0+YS9vPC9lbT4gYmVmb3JlIDxlbT5veGlkZTwvZW0+IChlLmcuLCA8ZW0+bW9ub3hpZGU8L2VtPiwgPGVtPnRldHJveGlkZTwvZW0+KS48L3A+XG4gICAgPHRhYmxlIGNsYXNzPVwiaGFuZGJvb2stdGFibGVcIj5cbiAgICAgIDx0aGVhZD48dHI+PHRoPkNvdW50PC90aD48dGg+UHJlZml4PC90aD48dGg+RXhhbXBsZTwvdGg+PC90cj48L3RoZWFkPlxuICAgICAgPHRib2R5PlxuICAgICAgICA8dHI+PHRkIGNsYXNzPVwibW9ub1wiPjEgLyAyPC90ZD48dGQ+bW9uby0gLyBkaS08L3RkPjx0ZD5DTyAmcmFycjsgQ2FyYm9uIG1vbm94aWRlICZidWxsOyBDT1x1MjA4MiAmcmFycjsgQ2FyYm9uIGRpb3hpZGU8L3RkPjwvdHI+XG4gICAgICAgIDx0cj48dGQgY2xhc3M9XCJtb25vXCI+MyAvIDQ8L3RkPjx0ZD50cmktIC8gdGV0cmEtPC90ZD48dGQ+U09cdTIwODMgJnJhcnI7IFN1bGZ1ciB0cmlveGlkZSAmYnVsbDsgTlx1MjA4Mk9cdTIwODQgJnJhcnI7IERpbml0cm9nZW4gdGV0cm94aWRlPC90ZD48L3RyPlxuICAgICAgICA8dHI+PHRkIGNsYXNzPVwibW9ub1wiPjUgLyA2PC90ZD48dGQ+cGVudGEtIC8gaGV4YS08L3RkPjx0ZD5QQ2xcdTIwODUgJnJhcnI7IFBob3NwaG9ydXMgcGVudGFjaGxvcmlkZSAmYnVsbDsgU0ZcdTIwODYgJnJhcnI7IFN1bGZ1ciBoZXhhZmx1b3JpZGU8L3RkPjwvdHI+XG4gICAgICA8L3Rib2R5PlxuICAgIDwvdGFibGU+XG4gIGAsXG59O1xuXG5leHBvcnQgY2xhc3MgUG9ydE92ZXJsYXlzIHtcbiAgcHJpdmF0ZSBjYjogT3ZlcmxheUNhbGxiYWNrcztcbiAgcHJpdmF0ZSB0aXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVsYWJlbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWxhYmVsRm9ybXVsYUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWxhYmVsSGludEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWxhYmVsQ2hvaWNlc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoYW5kYm9va0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoYW5kYm9va0NvbnRlbnRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGFuZGJvb2tUYWJzOiBIVE1MQnV0dG9uRWxlbWVudFtdO1xuICBwcml2YXRlIHNoaWZ0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoaWZ0S2lja2VyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoaWZ0U2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hpZnRBY2NFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hpZnRDbGVhcmVkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoaWZ0Q3JlZGl0c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdyYWRlTGlzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lT3ZlckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb1JlYXNvbkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb1Njb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdvQmVzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb1NoaWZ0c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0FjY0VsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGN1cnJlbnRDaG9pY2VzOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUhhbmRib29rVGFiOiBDb21wb3VuZENhdGVnb3J5ID0gJ3RyYW5zaXRpb24nO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy50aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy50aXRsZUJlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykhO1xuICAgIHRoaXMucmVsYWJlbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlbGFiZWwtb3ZlcmxheScpITtcbiAgICB0aGlzLnJlbGFiZWxGb3JtdWxhRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVsYWJlbC1mb3JtdWxhJykhO1xuICAgIHRoaXMucmVsYWJlbEhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWxhYmVsLWhpbnQnKSE7XG4gICAgdGhpcy5yZWxhYmVsQ2hvaWNlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlbGFiZWwtY2hvaWNlcycpITtcbiAgICB0aGlzLmhhbmRib29rRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFuZGJvb2stb3ZlcmxheScpITtcbiAgICB0aGlzLmhhbmRib29rQ29udGVudEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hhbmRib29rLWNvbnRlbnQnKSE7XG4gICAgdGhpcy5oYW5kYm9va1RhYnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuaGFuZGJvb2stdGFiJykpO1xuICAgIHRoaXMuc2hpZnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGlmdC1vdmVybGF5JykhO1xuICAgIHRoaXMuc2hpZnRLaWNrZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGlmdC1raWNrZXInKSE7XG4gICAgdGhpcy5zaGlmdFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQtc2NvcmUnKSE7XG4gICAgdGhpcy5zaGlmdEFjY0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWZ0LWFjY3VyYWN5JykhO1xuICAgIHRoaXMuc2hpZnRDbGVhcmVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQtY2xlYXJlZCcpITtcbiAgICB0aGlzLnNoaWZ0Q3JlZGl0c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWZ0LWNyZWRpdHMnKSE7XG4gICAgdGhpcy51cGdyYWRlTGlzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtbGlzdCcpITtcbiAgICB0aGlzLmdhbWVPdmVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcbiAgICB0aGlzLmdvUmVhc29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItcmVhc29uJykhO1xuICAgIHRoaXMuZ29TY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICAgIHRoaXMuZ29CZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYmVzdCcpITtcbiAgICB0aGlzLmdvU2hpZnRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2hpZnRzJykhO1xuICAgIHRoaXMuZ29BY2NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1hY2N1cmFjeScpITtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVySGFuZGJvb2tUYWIoJ3RyYW5zaXRpb24nKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1oYW5kYm9vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25PcGVuSGFuZGJvb2soKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlbGFiZWwtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xvc2VSZWxhYmVsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oYW5kYm9vay1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbG9zZUhhbmRib29rKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXNoaWZ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbk5leHRTaGlmdCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC1nYW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nby1oYW5kYm9vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25PcGVuSGFuZGJvb2soKTtcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgdGFiQnRuIG9mIHRoaXMuaGFuZGJvb2tUYWJzKSB7XG4gICAgICB0YWJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRhYiA9ICh0YWJCdG4uZGF0YXNldC50YWIgYXMgQ29tcG91bmRDYXRlZ29yeSkgfHwgJ3RyYW5zaXRpb24nO1xuICAgICAgICB0aGlzLnJlbmRlckhhbmRib29rVGFiKHRhYik7XG4gICAgICAgIHRoaXMuY2Iub25UYWJGbGlwKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0QmVzdFNjb3JlKGJlc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVCZXN0RWwudGV4dENvbnRlbnQgPSBgQmVzdCBSZWNvcmQ6ICR7YmVzdC50b0xvY2FsZVN0cmluZygpfSBwdHNgO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZShiZXN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNldEJlc3RTY29yZShiZXN0KTtcbiAgICB0aGlzLnRpdGxlRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZWxhYmVsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaGlmdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZU92ZXJFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlQWxsTW9kYWxzKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbGFiZWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhhbmRib29rRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaGlmdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZU92ZXJFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVsYWJlbChmb3JtdWxhOiBzdHJpbmcsIGNob2ljZXM6IHN0cmluZ1tdLCBydWxlSGludDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudENob2ljZXMgPSBbLi4uY2hvaWNlc107XG4gICAgdGhpcy5yZWxhYmVsRm9ybXVsYUVsLnRleHRDb250ZW50ID0gZm9ybXVsYTtcbiAgICBpZiAocnVsZUhpbnQpIHtcbiAgICAgIHRoaXMucmVsYWJlbEhpbnRFbC50ZXh0Q29udGVudCA9IGBRdWljay1SZWYgVGFiOiAke3J1bGVIaW50fWA7XG4gICAgICB0aGlzLnJlbGFiZWxIaW50RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVsYWJlbEhpbnRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbGFiZWxDaG9pY2VzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgY2hvaWNlcy5mb3JFYWNoKChjaG9pY2UsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdyZWxhYmVsLWNob2ljZSc7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiY2hvaWNlLWtleVwiPiR7aWR4ICsgMX08L3NwYW4+PHNwYW4+JHtjaG9pY2V9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG9rID0gdGhpcy5jYi5vblNlbGVjdFJlbGFiZWwoY2hvaWNlKTtcbiAgICAgICAgaWYgKCFvaykge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZy1zaGFrZScpO1xuICAgICAgICAgIHNldFRpbWVvdXQoKCkgPT4gYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nLXNoYWtlJyksIDM4MCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5yZWxhYmVsQ2hvaWNlc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlbGFiZWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUmVsYWJlbENob2ljZUJ5SW5kZXgoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlbGFiZWxFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSB0aGlzLmN1cnJlbnRDaG9pY2VzLmxlbmd0aCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1dHRvbnMgPSB0aGlzLnJlbGFiZWxDaG9pY2VzRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5yZWxhYmVsLWNob2ljZScpO1xuICAgIGJ1dHRvbnNbaW5kZXhdPy5jbGljaygpO1xuICB9XG5cbiAgcHVibGljIGhpZGVSZWxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMucmVsYWJlbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY3VycmVudENob2ljZXMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBpc1JlbGFiZWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5yZWxhYmVsRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93SGFuZGJvb2sodGFiPzogQ29tcG91bmRDYXRlZ29yeSk6IHZvaWQge1xuICAgIGlmICh0YWIpIHtcbiAgICAgIHRoaXMucmVuZGVySGFuZGJvb2tUYWIodGFiKTtcbiAgICB9XG4gICAgdGhpcy5oYW5kYm9va0VsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVIYW5kYm9vaygpOiB2b2lkIHtcbiAgICB0aGlzLmhhbmRib29rRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaXNIYW5kYm9va09wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuICF0aGlzLmhhbmRib29rRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGFuZGJvb2tUYWIodGFiOiBDb21wb3VuZENhdGVnb3J5KTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVIYW5kYm9va1RhYiA9IHRhYjtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmhhbmRib29rVGFicykge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LnRhYiA9PT0gdGFiKTtcbiAgICB9XG4gICAgdGhpcy5oYW5kYm9va0NvbnRlbnRFbC5pbm5lckhUTUwgPSBIQU5EQk9PS19IVE1MW3RoaXMuYWN0aXZlSGFuZGJvb2tUYWJdO1xuICB9XG5cbiAgcHVibGljIHNob3dTaGlmdFN1bW1hcnkoZGF0YTogU2hpZnRTdW1tYXJ5RGF0YSk6IHZvaWQge1xuICAgIHRoaXMucmVsYWJlbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGJvb2tFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNoaWZ0S2lja2VyRWwudGV4dENvbnRlbnQgPSBgU2hpZnQgJHtkYXRhLnNoaWZ0fSBDbGVhcmVkYDtcbiAgICB0aGlzLnNoaWZ0U2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyhkYXRhLnNjb3JlKTtcbiAgICB0aGlzLnNoaWZ0QWNjRWwudGV4dENvbnRlbnQgPSBgJHtkYXRhLmFjY3VyYWN5fSVgO1xuICAgIHRoaXMuc2hpZnRDbGVhcmVkRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoZGF0YS5jbGVhcmVkKTtcbiAgICB0aGlzLnNoaWZ0Q3JlZGl0c0VsLnRleHRDb250ZW50ID0gYCR7ZGF0YS5jcmVkaXRzfSBjcmA7XG5cbiAgICB0aGlzLnVwZ3JhZGVMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB1cGcgb2YgVVBHUkFERV9DQVRBTE9HKSB7XG4gICAgICBjb25zdCBvd25lZCA9IGRhdGEudXBncmFkZXNbdXBnLmtleV07XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBkYXRhLmNyZWRpdHMgPj0gdXBnLmNvc3Q7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGB1cGdyYWRlLWNhcmQke293bmVkID8gJyBvd25lZCcgOiAnJ31gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtbmFtZVwiPiR7dXBnLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtZGVzY1wiPiR7dXBnLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHVwZ3JhZGUtYnRuJHtvd25lZCA/ICcgb3duZWQtYnRuJyA6ICcnfWA7XG4gICAgICBpZiAob3duZWQpIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ1VOTE9DS0VEJztcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBVTkxPQ0sgKCR7dXBnLmNvc3R9IGNyKWA7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9ICFjYW5BZmZvcmQ7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25CdXlVcGdyYWRlKHVwZy5rZXkpKTtcbiAgICAgIH1cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudXBncmFkZUxpc3RFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLnNoaWZ0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZVNoaWZ0U3VtbWFyeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNoaWZ0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVPdmVyKGRhdGE6IEdhbWVPdmVyRGF0YSk6IHZvaWQge1xuICAgIHRoaXMucmVsYWJlbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGJvb2tFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNoaWZ0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nb1JlYXNvbkVsLnRleHRDb250ZW50ID0gZGF0YS5yZWFzb247XG4gICAgdGhpcy5nb1Njb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoZGF0YS5zY29yZSk7XG4gICAgdGhpcy5nb0Jlc3RFbC50ZXh0Q29udGVudCA9IFN0cmluZyhkYXRhLmJlc3RTY29yZSk7XG4gICAgdGhpcy5nb1NoaWZ0c0VsLnRleHRDb250ZW50ID0gU3RyaW5nKGRhdGEuc2hpZnQpO1xuICAgIHRoaXMuZ29BY2NFbC50ZXh0Q29udGVudCA9IGAke2RhdGEuYWNjdXJhY3l9JWA7XG4gICAgdGhpcy5nYW1lT3ZlckVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ2FaLE1BQU0sWUFBTixNQUFnQjtBQUFBLElBQ2I7QUFBQSxJQUNBLE1BQXFDO0FBQUEsSUFDckMsUUFBUTtBQUFBLElBQ1IsYUFBYTtBQUFBLElBRXJCLFlBQVksT0FBcUI7QUFDL0IsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFlBQU0sV0FBVyxLQUFLLE1BQU07QUFDNUIsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLGFBQWEsWUFBWSxTQUFTLFdBQVcsU0FBUyxRQUFRLFVBQVUsYUFBYTtBQUN2RixpQkFBUyxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUMxQztBQUNBLFVBQUksS0FBSyxZQUFZO0FBQ25CLFlBQUksS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLGFBQWEsQ0FBQyxLQUFLLE9BQU87QUFDbEQsZUFBSyxJQUFJLEtBQUs7QUFBQSxRQUNoQjtBQUNBO0FBQUEsTUFDRjtBQUNBLFVBQUksQ0FBQyxLQUFLLE1BQU0sTUFBTSxNQUFNLE9BQU8sVUFBVSxFQUFHO0FBQ2hELFdBQUssYUFBYTtBQUNsQixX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QUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sUUFBUSxHQUFHLFFBQVE7QUFDekIsWUFBTSxXQUNKLENBQUMsR0FBRyxhQUNKLE9BQU8sVUFBVSxlQUFBQyxRQUFPLFNBQVMsU0FBUyxVQUMxQyxPQUFPLFVBQVUsZUFBQUEsUUFBTyxTQUFTLFNBQVMsVUFDMUMsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPO0FBQ1gsZ0JBQVUsZUFBZSxZQUFZLENBQUM7QUFDdEMsVUFBSSxVQUFVO0FBQ1osY0FBTSxJQUFJLEtBQUssU0FBUztBQUN4QixVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJLFNBQVMsT0FBTyxPQUFPO0FBQ3pCLFVBQUk7QUFDRixjQUFNLFFBQVEsS0FBSztBQUFBLFVBQ2pCLFNBQVMsTUFBTTtBQUFBLFVBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsSUFBSSxDQUFDO0FBQUEsUUFDcEQsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVLENBQUMsU0FBUztBQUNsQix5Q0FBK0IsSUFBSTtBQUNuQyxnQkFBTSxTQUFTLEtBQUs7QUFDcEIsY0FBSSxRQUFRO0FBQ1YsbUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsaUJBQUcsZUFBZTtBQUFBLFlBQ3BCLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxTQUFTO0FBQUEsSUFDbkI7QUFFQSxRQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBQUEsRUFDeEI7QUFFQSxPQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
