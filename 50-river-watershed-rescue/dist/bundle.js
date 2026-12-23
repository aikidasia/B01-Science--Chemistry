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

  // ../tmp/pf-build-phaser-shim-6CJCff/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6CJCff/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/RiverScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_FILES = {
    click: "assets/audio/sfx_click.wav",
    deploy: "assets/audio/sfx_deploy.wav",
    dose: "assets/audio/sfx_dose.wav",
    overdose: "assets/audio/sfx_overdose.wav",
    heli: "assets/audio/sfx_heli.wav",
    winch: "assets/audio/sfx_winch.wav",
    crate: "assets/audio/sfx_crate.wav",
    stabilized: "assets/audio/sfx_stabilized.wav",
    alert: "assets/audio/sfx_alert.wav"
  };
  var AudioController = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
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
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
          this.preloadSfx();
        }
      } catch {
      }
      if (!this.bgm) {
        const audio = new Audio("assets/audio/watershed_theme.mp3");
        audio.loop = true;
        audio.volume = this.muted ? 0 : 0.28;
        this.bgm = audio;
        if (!this.muted) {
          audio.play().catch(() => {
          });
        }
      } else if (!this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx || this.loadingPromise) return;
      const ctx = this.ctx;
      this.loadingPromise = Promise.all(
        Object.keys(SFX_FILES).map(async (key) => {
          try {
            const resp = await fetch(SFX_FILES[key]);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            const buf = await ctx.decodeAudioData(arr);
            this.buffers.set(key, buf);
          } catch {
          }
        })
      ).then(() => {
      });
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgm) {
        this.bgm.volume = mute ? 0 : 0.28;
        if (mute) {
          this.bgm.pause();
        } else if (this.unlocked) {
          this.bgm.play().catch(() => {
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
        this.ctx.resume().catch(() => {
        });
      }
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };

  // src/chemistry.ts
  var TARGET_PH_MIN = 6.8;
  var TARGET_PH_MAX = 7.4;
  var TARGET_PH_IDEAL = 7.1;
  var TARGET_DO_MIN = 7;
  var TARGET_METALS_MAX = 0.5;
  var TARGET_TEMP_MAX = 22;
  var STATION_CONFIGS = [
    // === VALLEY PHASE (5 STATIONS) ===
    {
      id: "headwaters",
      name: "Headwaters Spill",
      region: "valley",
      x: 260,
      y: 230,
      flowRate: 10,
      downstreamIds: ["gorge"],
      initial: { ph: 2.9, doLevel: 4.8, metals: 7.2, temp: 27.5 },
      spillSource: { phBias: -0.055, metalsRate: 0.08, tempRate: 0.06, doDrain: 0.04 }
    },
    {
      id: "gorge",
      name: "Upper Gorge",
      region: "valley",
      x: 540,
      y: 355,
      flowRate: 12,
      downstreamIds: ["town"],
      initial: { ph: 4.4, doLevel: 5.8, metals: 4.6, temp: 25 },
      spillSource: { phBias: -0.02, metalsRate: 0.03, tempRate: 0.03, doDrain: 0.02 }
    },
    {
      id: "town",
      name: "Town Intake",
      region: "valley",
      x: 840,
      y: 445,
      flowRate: 15,
      downstreamIds: ["marsh"],
      initial: { ph: 5.5, doLevel: 6.1, metals: 2.9, temp: 23.8 }
    },
    {
      id: "marsh",
      name: "Marshlands",
      region: "valley",
      x: 1120,
      y: 590,
      flowRate: 18,
      downstreamIds: ["mouth"],
      initial: { ph: 9.2, doLevel: 4.6, metals: 2.4, temp: 24.5 },
      spillSource: { phBias: 0.045, metalsRate: 0.025, tempRate: 0.03, doDrain: 0.045 }
    },
    {
      id: "mouth",
      name: "River Mouth",
      region: "valley",
      x: 1410,
      y: 710,
      flowRate: 20,
      downstreamIds: ["estuary_n", "smelter_canal"],
      initial: { ph: 6.1, doLevel: 5.2, metals: 3.1, temp: 25.5 }
    },
    // === UNLOCKABLE DELTA REGION (3 ESTUARY STATIONS) ===
    {
      id: "estuary_n",
      name: "North Estuary Outfall",
      region: "delta",
      x: 1790,
      y: 520,
      flowRate: 22,
      downstreamIds: ["delta_reef"],
      initial: { ph: 10.6, doLevel: 3.9, metals: 7.5, temp: 30 },
      spillSource: { phBias: 0.065, metalsRate: 0.085, tempRate: 0.08, doDrain: 0.05 }
    },
    {
      id: "smelter_canal",
      name: "Smelter Canal",
      region: "delta",
      x: 1810,
      y: 860,
      flowRate: 20,
      downstreamIds: ["delta_reef"],
      initial: { ph: 2.5, doLevel: 3.6, metals: 9.2, temp: 32.5 },
      spillSource: { phBias: -0.07, metalsRate: 0.095, tempRate: 0.095, doDrain: 0.055 }
    },
    {
      id: "delta_reef",
      name: "Delta Reef Sanctuary",
      region: "delta",
      x: 2190,
      y: 690,
      flowRate: 26,
      downstreamIds: [],
      initial: { ph: 5.8, doLevel: 4.9, metals: 4.2, temp: 26.8 }
    }
  ];
  function createInitialStations() {
    return STATION_CONFIGS.map((cfg) => {
      const st = {
        ...cfg,
        params: { ...cfg.initial },
        health: 50,
        stabilized: false,
        stabilizeTimer: 0,
        turbines: 0,
        hasDam: false,
        settledSludge: 0,
        sourceActive: cfg.spillSource ? 1 : 0,
        alertCooldown: 0
      };
      st.health = computeStationHealth(st);
      return st;
    });
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function computeStationHealth(st) {
    const { ph, doLevel, metals, temp } = st.params;
    let phDev = 0;
    if (ph < TARGET_PH_MIN) phDev = TARGET_PH_MIN - ph;
    else if (ph > TARGET_PH_MAX) phDev = ph - TARGET_PH_MAX;
    const phScore = clamp(100 - phDev * 24, 0, 100);
    const doDeficit = Math.max(0, TARGET_DO_MIN - doLevel);
    const doScore = clamp(100 - doDeficit * 22, 0, 100);
    const metalExcess = Math.max(0, metals - TARGET_METALS_MAX);
    const metalScore = clamp(100 - metalExcess * 15, 0, 100);
    const tempExcess = Math.max(0, temp - TARGET_TEMP_MAX);
    const tempScore = clamp(100 - tempExcess * 9.5, 0, 100);
    return Math.round(phScore * 0.34 + doScore * 0.22 + metalScore * 0.26 + tempScore * 0.18);
  }
  function isStationInHealthyTargets(st) {
    const { ph, doLevel, metals, temp } = st.params;
    return ph >= TARGET_PH_MIN - 0.15 && ph <= TARGET_PH_MAX + 0.15 && doLevel >= TARGET_DO_MIN - 0.2 && metals <= TARGET_METALS_MAX + 0.25 && temp <= TARGET_TEMP_MAX + 0.6;
  }
  function getRequiredNeutralizeDose(st, reagent) {
    const diff = reagent === "base" ? Math.max(0, TARGET_PH_IDEAL - st.params.ph) : Math.max(0, st.params.ph - TARGET_PH_IDEAL);
    const ratio = reagent === "base" ? 1 : 0.5;
    return Math.round(st.flowRate * diff * ratio);
  }
  function getRequiredPrecipDose(st) {
    return Math.round(st.flowRate * Math.max(0, st.params.metals - 0.2) * 0.8);
  }
  function applyStoichiometricDose(st, reagent, doseMol) {
    if (reagent === "base" || reagent === "acid") {
      const needsBase = st.params.ph < TARGET_PH_MIN;
      const needsAcid = st.params.ph > TARGET_PH_MAX;
      if (reagent === "base" && needsAcid || reagent === "acid" && needsBase) {
        const ratio2 = reagent === "base" ? 1 : 0.5;
        const pHShift = doseMol / (st.flowRate * ratio2) * (reagent === "base" ? 1 : -1);
        st.params.ph = clamp(st.params.ph + pHShift, 1.2, 13);
        st.health = computeStationHealth(st);
        return {
          quality: "wrong_reagent",
          requiredDose: 0,
          appliedDose: doseMol,
          message: reagent === "base" ? `WRONG REAGENT! Adding NaOH to alkaline water spiked pH to ${st.params.ph.toFixed(1)}!` : `WRONG REAGENT! Adding H\u2082SO\u2084 to acidic water dropped pH to ${st.params.ph.toFixed(1)}!`,
          scoreDelta: -40
        };
      }
      const req = Math.max(1, getRequiredNeutralizeDose(st, reagent));
      const ratio = reagent === "base" ? 1 : 0.5;
      const deltaPh = doseMol / (st.flowRate * ratio);
      const direction = reagent === "base" ? 1 : -1;
      st.params.ph = clamp(st.params.ph + direction * deltaPh, 1.4, 12.8);
      const accuracyRatio = doseMol / req;
      if (accuracyRatio >= 0.75 && accuracyRatio <= 1.25) {
        st.sourceActive = Math.max(0.06, st.sourceActive * 0.42);
      }
      st.health = computeStationHealth(st);
      if (accuracyRatio >= 0.82 && accuracyRatio <= 1.18) {
        return {
          quality: "optimal",
          requiredDose: req,
          appliedDose: doseMol,
          message: `OPTIMAL STOICHIOMETRY! ${st.name} pH stabilized at ${st.params.ph.toFixed(1)} (+150)`,
          scoreDelta: 150
        };
      } else if (accuracyRatio < 0.82) {
        return {
          quality: "underdose",
          requiredDose: req,
          appliedDose: doseMol,
          message: `UNDER-DOSED (${doseMol}/${req} mol). Residual toxins still flowing downstream!`,
          scoreDelta: 35
        };
      } else {
        const swungTo = reagent === "base" ? "ALKALINE" : "ACIDIC";
        return {
          quality: "overdose",
          requiredDose: req,
          appliedDose: doseMol,
          message: `OVER-DOSED (${doseMol}/${req} mol)! River pH swung ${swungTo} to ${st.params.ph.toFixed(1)}!`,
          scoreDelta: -30
        };
      }
    } else {
      const req = Math.max(1, getRequiredPrecipDose(st));
      const removedPpm = Math.min(st.params.metals, doseMol / (st.flowRate * 0.8));
      st.params.metals = clamp(st.params.metals - removedPpm, 0, 15);
      st.settledSludge += removedPpm * 0.6;
      const accuracyRatio = doseMol / req;
      if (accuracyRatio >= 0.75) {
        st.sourceActive = Math.max(0.06, st.sourceActive * 0.55);
      }
      if (accuracyRatio > 1.3) {
        const excess = (accuracyRatio - 1.3) * 1.4;
        st.params.doLevel = clamp(st.params.doLevel - excess, 1, 11);
        st.health = computeStationHealth(st);
        return {
          quality: "overdose",
          requiredDose: req,
          appliedDose: doseMol,
          message: `OVER-DOSED Na\u2082S! Metals precipitated, but excess sulfide lowered O\u2082!`,
          scoreDelta: -15
        };
      }
      st.health = computeStationHealth(st);
      if (accuracyRatio >= 0.8 && accuracyRatio <= 1.3) {
        return {
          quality: "optimal",
          requiredDose: req,
          appliedDose: doseMol,
          message: `PRECIPITATION COMPLETE! Heavy metals bound at ${st.name} (+130)`,
          scoreDelta: 130
        };
      }
      return {
        quality: "underdose",
        requiredDose: req,
        appliedDose: doseMol,
        message: `PARTIAL PRECIPITATION (${doseMol}/${req} mol). Heavy metals remain at ${st.params.metals.toFixed(1)} ppm.`,
        scoreDelta: 30
      };
    }
  }
  function stepWatershedSimulation(stations, dt, deltaUnlocked) {
    const byId = /* @__PURE__ */ new Map();
    for (const s of stations) byId.set(s.id, s);
    const newlyStabilized = [];
    const dangerAlerts = [];
    for (const st of stations) {
      if (st.region === "delta" && !deltaUnlocked) continue;
      if (st.spillSource && st.sourceActive > 0.01) {
        const k = st.sourceActive * dt;
        st.params.ph = clamp(st.params.ph + st.spillSource.phBias * k, 1.5, 12.6);
        st.params.metals = clamp(st.params.metals + st.spillSource.metalsRate * k, 0, 14);
        st.params.temp = clamp(st.params.temp + st.spillSource.tempRate * k, 16, 39);
        st.params.doLevel = clamp(st.params.doLevel - st.spillSource.doDrain * k, 1.2, 11);
      }
      if (st.turbines > 0) {
        st.params.doLevel = clamp(st.params.doLevel + st.turbines * 0.55 * dt, 0, 10.2);
        if (st.params.temp > 19) {
          st.params.temp = Math.max(19, st.params.temp - st.turbines * 0.45 * dt);
        }
        st.sourceActive = Math.max(0.03, st.sourceActive - 0.015 * st.turbines * dt);
      }
      if (st.hasDam) {
        st.settledSludge = Math.max(0, st.settledSludge - 0.6 * dt);
        if (st.params.metals > 0.15) {
          st.params.metals = Math.max(0.15, st.params.metals - 0.24 * dt);
        }
        if (st.params.temp > 18.8) {
          st.params.temp = Math.max(18.8, st.params.temp - 0.58 * dt);
        }
        st.sourceActive = Math.max(0.02, st.sourceActive - 0.02 * dt);
      }
      st.params.temp += (19.5 - st.params.temp) * 8e-3 * dt;
      if (st.params.temp > 25) {
        st.params.doLevel = clamp(st.params.doLevel - (st.params.temp - 25) * 0.012 * dt, 1.2, 10.5);
      } else if (st.params.doLevel < 7.8) {
        st.params.doLevel = clamp(st.params.doLevel + 0.028 * dt, 1.2, 10.5);
      }
      const blockFactor = st.hasDam ? 0.28 : 1;
      for (const nextId of st.downstreamIds) {
        const next = byId.get(nextId);
        if (!next) continue;
        if (next.region === "delta" && !deltaUnlocked) continue;
        const flowMix = 0.032 * blockFactor * dt;
        if (st.params.ph < TARGET_PH_MIN || st.params.ph > TARGET_PH_MAX) {
          next.params.ph = clamp(next.params.ph + (st.params.ph - next.params.ph) * flowMix * 0.85, 1.5, 12.6);
        }
        if (st.params.metals > TARGET_METALS_MAX) {
          next.params.metals = clamp(
            next.params.metals + Math.max(0, st.params.metals - next.params.metals) * flowMix * 0.9,
            0,
            14
          );
        }
        if (st.params.temp > TARGET_TEMP_MAX) {
          next.params.temp = clamp(
            next.params.temp + Math.max(0, st.params.temp - next.params.temp) * flowMix * 0.8,
            16,
            38
          );
        }
        if (st.params.doLevel < 5.2) {
          next.params.doLevel = clamp(next.params.doLevel - 0.03 * blockFactor * dt, 1.2, 10.5);
        }
      }
      st.health = computeStationHealth(st);
      const healthyNow = isStationInHealthyTargets(st) && st.health >= 82;
      if (healthyNow) {
        st.stabilizeTimer += dt;
        if (!st.stabilized && st.stabilizeTimer >= 2) {
          st.stabilized = true;
          st.sourceActive = 0;
          newlyStabilized.push(st);
        }
      } else {
        st.stabilizeTimer = Math.max(0, st.stabilizeTimer - dt * 0.6);
        if (st.stabilized && st.health < 55) {
          st.stabilized = false;
        }
      }
      if (st.alertCooldown > 0) st.alertCooldown -= dt;
      if (st.health < 38 && st.alertCooldown <= 0) {
        st.alertCooldown = 14;
        dangerAlerts.push(st);
      }
    }
    return { newlyStabilized, dangerAlerts };
  }
  function getWaterColorHex(health) {
    const h = clamp(health, 0, 100);
    let r;
    let g;
    let b;
    if (h >= 55) {
      const t = (h - 55) / 45;
      r = Math.round(136 + (22 - 136) * t);
      g = Math.round(168 + (196 - 168) * t);
      b = Math.round(52 + (208 - 52) * t);
    } else {
      const t = h / 55;
      r = Math.round(92 + (136 - 92) * t);
      g = Math.round(67 + (168 - 67) * t);
      b = Math.round(40 + (52 - 40) * t);
    }
    return r << 16 | g << 8 | b;
  }
  function getHealthBadgeColor(health) {
    if (health >= 78) return "#34d399";
    if (health >= 45) return "#fbbf24";
    return "#f87171";
  }

  // src/platform.ts
  var STORAGE_KEY = "river_watershed_rescue_v1";
  var memStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    bestScore: 0,
    deltaUnlockedEver: false,
    muted: false
  };
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memStore.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadSaveRecord() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 300))
        ]);
        if (raw && typeof raw === "object") {
          return {
            bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
            deltaUnlockedEver: Boolean(raw.deltaUnlockedEver),
            muted: Boolean(raw.muted)
          };
        }
        return { ...DEFAULT_SAVE };
      }
      const localRaw = safeLocalGet(STORAGE_KEY);
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        return {
          bestScore: Number.isFinite(parsed.bestScore) ? Number(parsed.bestScore) : 0,
          deltaUnlockedEver: Boolean(parsed.deltaUnlockedEver),
          muted: Boolean(parsed.muted)
        };
      }
    } catch {
    }
    return { ...DEFAULT_SAVE };
  }
  function persistSaveRecord(record) {
    const clean = {
      bestScore: Math.max(0, Math.round(record.bestScore || 0)),
      deltaUnlockedEver: Boolean(record.deltaUnlockedEver),
      muted: Boolean(record.muted)
    };
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, clean).catch(() => {
      });
    } else {
      safeLocalSet(STORAGE_KEY, JSON.stringify(clean));
    }
  }

  // src/ui.ts
  var GameUI = class {
    actions;
    selectedStationId = null;
    activeTab = "neutralize";
    selectedReagent = "base";
    neutDose = 40;
    precipDose = 35;
    // Cached DOM references
    hudLayer = document.getElementById("hud-layer");
    overlayTitle = document.getElementById("overlay-title");
    overlayEnd = document.getElementById("overlay-end");
    stationDrawer = document.getElementById("station-drawer");
    toastContainer = document.getElementById("toast-container");
    quickNav = document.getElementById("station-quick-nav");
    healthVal = document.getElementById("hud-health-val");
    healthFill = document.getElementById("hud-health-fill");
    stationsVal = document.getElementById("hud-stations-val");
    scoreVal = document.getElementById("hud-score-val");
    invBase = document.getElementById("inv-base");
    invAcid = document.getElementById("inv-acid");
    invPrecip = document.getElementById("inv-precip");
    invKits = document.getElementById("inv-kits");
    heliTimer = document.getElementById("hud-heli-timer");
    btnMute = document.getElementById("btn-mute");
    btnRegion = document.getElementById("btn-region-toggle");
    btnWinch = document.getElementById("btn-winch-haul");
    drName = document.getElementById("dr-name");
    drMeta = document.getElementById("dr-meta");
    valPh = document.getElementById("val-ph");
    valDo = document.getElementById("val-do");
    valMetals = document.getElementById("val-metals");
    valTemp = document.getElementById("val-temp");
    barPh = document.getElementById("bar-ph");
    barDo = document.getElementById("bar-do");
    barMetals = document.getElementById("bar-metals");
    barTemp = document.getElementById("bar-temp");
    cardPh = document.getElementById("card-ph");
    cardDo = document.getElementById("card-do");
    cardMetals = document.getElementById("card-metals");
    cardTemp = document.getElementById("card-temp");
    btnReagentBase = document.getElementById("btn-reagent-base");
    btnReagentAcid = document.getElementById("btn-reagent-acid");
    eqNeutralize = document.getElementById("eq-neutralize");
    guideNeutralize = document.getElementById("guide-neutralize");
    guidePrecip = document.getElementById("guide-precip");
    sliderNeut = document.getElementById("slider-neut");
    sliderPrecip = document.getElementById("slider-precip");
    doseNeutVal = document.getElementById("dose-neut-val");
    dosePrecipVal = document.getElementById("dose-precip-val");
    btnDeployNeut = document.getElementById("btn-deploy-neut");
    btnDeployPrecip = document.getElementById("btn-deploy-precip");
    btnDeployTurbine = document.getElementById("btn-deploy-turbine");
    btnDeployDam = document.getElementById("btn-deploy-dam");
    unitAerStatus = document.getElementById("unit-aer-status");
    unitDamStatus = document.getElementById("unit-dam-status");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endDesc = document.getElementById("end-desc");
    endScore = document.getElementById("end-score");
    endAccuracy = document.getElementById("end-accuracy");
    endBest = document.getElementById("end-best");
    lastQuickNavSignature = "";
    constructor(actions) {
      this.actions = actions;
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.actions.onStartGame();
      });
      document.getElementById("btn-restart-game")?.addEventListener("click", () => {
        this.actions.onRestartGame();
      });
      this.btnMute.addEventListener("click", () => this.actions.onToggleMute());
      this.btnRegion.addEventListener("click", () => this.actions.onToggleRegion());
      this.btnWinch.addEventListener("click", () => this.actions.onHaulCrate());
      document.getElementById("dr-close")?.addEventListener("click", () => {
        this.actions.onSelectStation(null);
      });
      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tab;
          this.setActiveTab(tab);
        });
      });
      this.btnReagentBase.addEventListener("click", () => {
        this.selectedReagent = "base";
        this.syncReagentButtons();
      });
      this.btnReagentAcid.addEventListener("click", () => {
        this.selectedReagent = "acid";
        this.syncReagentButtons();
      });
      this.sliderNeut.addEventListener("input", () => {
        this.neutDose = Number(this.sliderNeut.value);
        this.doseNeutVal.textContent = `${this.neutDose} mol`;
      });
      this.sliderPrecip.addEventListener("input", () => {
        this.precipDose = Number(this.sliderPrecip.value);
        this.dosePrecipVal.textContent = `${this.precipDose} mol`;
      });
      document.querySelectorAll("[data-neut-delta]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const delta = Number(btn.dataset.neutDelta || 0);
          this.neutDose = Math.max(5, Math.min(140, this.neutDose + delta));
          this.sliderNeut.value = String(this.neutDose);
          this.doseNeutVal.textContent = `${this.neutDose} mol`;
        });
      });
      document.querySelectorAll("[data-precip-delta]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const delta = Number(btn.dataset.precipDelta || 0);
          this.precipDose = Math.max(5, Math.min(140, this.precipDose + delta));
          this.sliderPrecip.value = String(this.precipDose);
          this.dosePrecipVal.textContent = `${this.precipDose} mol`;
        });
      });
      this.btnDeployNeut.addEventListener("click", () => {
        if (this.selectedStationId) {
          this.actions.onDeployDose(this.selectedStationId, this.selectedReagent, this.neutDose);
        }
      });
      this.btnDeployPrecip.addEventListener("click", () => {
        if (this.selectedStationId) {
          this.actions.onDeployDose(this.selectedStationId, "precip", this.precipDose);
        }
      });
      this.btnDeployTurbine.addEventListener("click", () => {
        if (this.selectedStationId) {
          this.actions.onDeployTurbine(this.selectedStationId);
        }
      });
      this.btnDeployDam.addEventListener("click", () => {
        if (this.selectedStationId) {
          this.actions.onDeployDam(this.selectedStationId);
        }
      });
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Audio: OFF" : "Audio: ON";
    }
    setActiveTab(tab) {
      this.activeTab = tab;
      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      });
      document.getElementById("panel-neutralize")?.classList.toggle("hidden", tab !== "neutralize");
      document.getElementById("panel-precipitate")?.classList.toggle("hidden", tab !== "precipitate");
      document.getElementById("panel-units")?.classList.toggle("hidden", tab !== "units");
    }
    syncReagentButtons() {
      this.btnReagentBase.classList.toggle("selected", this.selectedReagent === "base");
      this.btnReagentAcid.classList.toggle("selected", this.selectedReagent === "acid");
      this.eqNeutralize.textContent = this.selectedReagent === "base" ? "H\u207A(aq) + NaOH(aq) \u2192 H\u2082O(l) + Na\u207A(aq) [Ratio 1.0]" : "2OH\u207B(aq) + H\u2082SO\u2084(aq) \u2192 2H\u2082O(l) + SO\u2084\xB2\u207B [Ratio 0.5]";
    }
    setScreen(screen) {
      this.overlayTitle.classList.toggle("hidden", screen !== "title");
      this.overlayEnd.classList.toggle("hidden", screen !== "victory" && screen !== "gameover");
      this.hudLayer.classList.toggle("hidden", screen !== "playing");
      if (screen !== "playing") {
        this.stationDrawer.classList.add("hidden");
      }
    }
    showEndSummary(victory, score, accuracyPct, bestScore) {
      this.endKicker.textContent = victory ? "Watershed Restored" : "Ecological Emergency";
      this.endTitle.textContent = victory ? "WATERSHED & DELTA SAVED!" : "WATERSHED COLLAPSED";
      this.endDesc.textContent = victory ? "Outstanding chemistry command! Every valley station and industrial delta estuary has returned to thriving ecological health." : "Critical contamination overwhelmed the river watershed. Recalibrate your stoichiometric doses and deploy Filtration Dams early to stop downstream spread.";
      this.endScore.textContent = String(Math.round(score));
      this.endAccuracy.textContent = `${Math.round(accuracyPct)}%`;
      this.endBest.textContent = String(Math.round(bestScore));
    }
    selectStation(station) {
      this.selectedStationId = station ? station.id : null;
      this.stationDrawer.classList.toggle("hidden", !station);
      if (!station) return;
      if (station.params.ph > TARGET_PH_MAX) {
        this.selectedReagent = "acid";
      } else {
        this.selectedReagent = "base";
      }
      this.syncReagentButtons();
      const reqN = getRequiredNeutralizeDose(station, this.selectedReagent);
      this.neutDose = Math.max(10, Math.min(130, Math.round(reqN > 5 ? reqN * 0.85 : 20)));
      this.sliderNeut.value = String(this.neutDose);
      this.doseNeutVal.textContent = `${this.neutDose} mol`;
      const reqP = getRequiredPrecipDose(station);
      this.precipDose = Math.max(10, Math.min(130, Math.round(reqP > 5 ? reqP * 0.85 : 20)));
      this.sliderPrecip.value = String(this.precipDose);
      this.dosePrecipVal.textContent = `${this.precipDose} mol`;
    }
    showToast(message, tone = "info") {
      const el = document.createElement("div");
      el.className = `toast-msg ${tone === "info" ? "" : tone}`;
      el.textContent = message;
      this.toastContainer.appendChild(el);
      while (this.toastContainer.children.length > 2) {
        this.toastContainer.firstElementChild?.remove();
      }
      setTimeout(() => {
        el.remove();
      }, 3600);
    }
    sync(stations, inventory, watershedHealth, score, heliCountdown, misplacedCount, deltaUnlocked, activeRegion) {
      this.healthVal.textContent = `${Math.round(watershedHealth)}%`;
      this.healthFill.style.width = `${Math.max(0, Math.min(100, watershedHealth))}%`;
      const visibleStations = stations.filter((s) => deltaUnlocked || s.region === "valley");
      const stabilizedCount = visibleStations.filter((s) => s.stabilized).length;
      this.stationsVal.textContent = `${stabilizedCount} / ${visibleStations.length}`;
      this.scoreVal.textContent = String(Math.round(score));
      this.invBase.textContent = String(Math.floor(inventory.base));
      this.invAcid.textContent = String(Math.floor(inventory.acid));
      this.invPrecip.textContent = String(Math.floor(inventory.precip));
      this.invKits.textContent = String(inventory.kits);
      this.heliTimer.textContent = `${Math.max(0, Math.ceil(heliCountdown))}s`;
      this.btnRegion.classList.toggle("hidden", !deltaUnlocked);
      if (deltaUnlocked) {
        this.btnRegion.textContent = activeRegion === "valley" ? "Go to Delta \u2192" : "\u2190 Valley Map";
      }
      this.btnWinch.classList.toggle("hidden", misplacedCount <= 0);
      if (misplacedCount > 0) {
        this.btnWinch.textContent = `Winch Haul (${misplacedCount})`;
      }
      const navSig = visibleStations.map((s) => `${s.id}:${s.stabilized ? 1 : 0}:${Math.round(s.health / 10)}:${s.id === this.selectedStationId ? 1 : 0}`).join("|");
      if (navSig !== this.lastQuickNavSignature) {
        this.lastQuickNavSignature = navSig;
        this.quickNav.innerHTML = "";
        for (const st of visibleStations) {
          const chip = document.createElement("button");
          chip.className = `st-chip${st.id === this.selectedStationId ? " selected" : ""}`;
          const dotColor = st.stabilized ? "#34d399" : getHealthBadgeColor(st.health);
          chip.innerHTML = `<span class="dot" style="background:${dotColor}"></span><span>${st.name.split(" ")[0]}</span>`;
          chip.addEventListener("click", () => this.actions.onSelectStation(st.id));
          this.quickNav.appendChild(chip);
        }
      }
      if (this.selectedStationId) {
        const st = stations.find((s) => s.id === this.selectedStationId);
        if (st) {
          this.updateDrawer(st, stations, inventory);
        }
      }
    }
    updateDrawer(st, all, inv) {
      this.drName.textContent = st.stabilized ? `${st.name} \u2713` : st.name;
      const downstreamNames = st.downstreamIds.map((id) => all.find((s) => s.id === id)?.name.split(" ")[0]).filter(Boolean).join(", ");
      this.drMeta.textContent = `Flow: ${st.flowRate} m\xB3/s \u2022 Health: ${st.health}%${downstreamNames ? ` \u2022 \u2192 ${downstreamNames}` : " \u2022 Coastal Outlet"}`;
      const { ph, doLevel, metals, temp } = st.params;
      this.valPh.textContent = ph.toFixed(1);
      const phOk = ph >= TARGET_PH_MIN && ph <= TARGET_PH_MAX;
      const phDanger = ph < 4.8 || ph > 9.4;
      this.cardPh.className = `param-card ${phOk ? "ok" : phDanger ? "danger" : "warn"}`;
      this.barPh.style.width = `${Math.min(100, ph / 14 * 100)}%`;
      this.barPh.style.background = phOk ? "#34d399" : phDanger ? "#f87171" : "#fbbf24";
      this.valDo.textContent = `${doLevel.toFixed(1)} mg/L`;
      const doOk = doLevel >= TARGET_DO_MIN;
      const doDanger = doLevel < 4.5;
      this.cardDo.className = `param-card ${doOk ? "ok" : doDanger ? "danger" : "warn"}`;
      this.barDo.style.width = `${Math.min(100, doLevel / 10 * 100)}%`;
      this.barDo.style.background = doOk ? "#34d399" : doDanger ? "#f87171" : "#fbbf24";
      this.valMetals.textContent = `${metals.toFixed(1)} ppm`;
      const metOk = metals <= TARGET_METALS_MAX;
      const metDanger = metals > 4.5;
      this.cardMetals.className = `param-card ${metOk ? "ok" : metDanger ? "danger" : "warn"}`;
      this.barMetals.style.width = `${Math.min(100, metals / 12 * 100)}%`;
      this.barMetals.style.background = metOk ? "#34d399" : metDanger ? "#f87171" : "#fbbf24";
      this.valTemp.textContent = `${temp.toFixed(1)}\xB0C`;
      const tempOk = temp <= TARGET_TEMP_MAX;
      const tempDanger = temp > 27.5;
      this.cardTemp.className = `param-card ${tempOk ? "ok" : tempDanger ? "danger" : "warn"}`;
      this.barTemp.style.width = `${Math.min(100, (temp - 14) / 24 * 100)}%`;
      this.barTemp.style.background = tempOk ? "#34d399" : tempDanger ? "#f87171" : "#fbbf24";
      const ratio = this.selectedReagent === "base" ? 1 : 0.5;
      const diff = this.selectedReagent === "base" ? Math.max(0, 7.1 - ph) : Math.max(0, ph - 7.1);
      const reqNeut = getRequiredNeutralizeDose(st, this.selectedReagent);
      this.guideNeutralize.innerHTML = `<strong>Stoich Guide:</strong> Flow (${st.flowRate}) \xD7 \u0394pH (${diff.toFixed(1)}) \xD7 ${ratio} = <strong>${reqNeut} mol</strong>` + (ph >= TARGET_PH_MIN && ph <= TARGET_PH_MAX ? " (pH is in target range!)" : "");
      const reqPrecip = getRequiredPrecipDose(st);
      this.guidePrecip.innerHTML = `<strong>Stoich Guide:</strong> Flow (${st.flowRate}) \xD7 Metals (${metals.toFixed(1)}) \xD7 0.8 = <strong>${reqPrecip} mol Na\u2082S</strong>`;
      const availNeut = this.selectedReagent === "base" ? inv.base : inv.acid;
      this.btnDeployNeut.disabled = availNeut < this.neutDose;
      this.btnDeployNeut.textContent = availNeut < this.neutDose ? `NEED ${this.neutDose} MOL (${Math.floor(availNeut)} AVAIL)` : `DEPLOY ${this.selectedReagent === "base" ? "NaOH" : "H\u2082SO\u2084"} BARGE (${this.neutDose} MOL)`;
      this.btnDeployPrecip.disabled = inv.precip < this.precipDose;
      this.btnDeployPrecip.textContent = inv.precip < this.precipDose ? `NEED ${this.precipDose} MOL Na\u2082S (${Math.floor(inv.precip)} AVAIL)` : `DEPLOY PRECIPITANT BOAT (${this.precipDose} MOL)`;
      this.unitAerStatus.textContent = `${st.turbines} / 2`;
      this.btnDeployTurbine.disabled = st.turbines >= 2 || inv.kits < 1;
      this.btnDeployTurbine.textContent = st.turbines >= 2 ? "MAX TURBINES ACTIVE" : "DEPLOY AERATION TURBINE (1 KIT)";
      this.unitDamStatus.textContent = st.hasDam ? "INSTALLED" : "0 / 1";
      this.btnDeployDam.disabled = st.hasDam || inv.kits < 1;
      this.btnDeployDam.textContent = st.hasDam ? "FILTRATION DAM ACTIVE" : "INSTALL FILTRATION DAM (1 KIT)";
    }
  };

  // src/scenes/RiverScene.ts
  var WORLD_WIDTH = 2500;
  var WORLD_HEIGHT = 1180;
  var HELIPAD_POS = { x: 760, y: 245 };
  var CRANE_POS = { x: 1010, y: 310 };
  var BOAT_DOCK_POS = { x: 740, y: 405 };
  var RiverScene = class extends import_phaser.default.Scene {
    screen = "title";
    stations = [];
    inventory = { base: 240, acid: 180, precip: 180, kits: 4 };
    score = 0;
    watershedHealth = 55;
    deltaUnlocked = false;
    activeRegion = "valley";
    selectedStationId = null;
    audio;
    ui;
    saveRecord = { bestScore: 0, deltaUnlockedEver: false, muted: false };
    totalDoses = 0;
    optimalDoses = 0;
    collapseTimer = 0;
    heliTimer = 14;
    nextCrateId = 1;
    // Visual layers
    groundTile;
    riverGfx;
    fxGfx;
    cableGfx;
    riverSegments = [];
    flowStreaks = [];
    foamBubbles = [];
    // Station display objects
    stationBadges = /* @__PURE__ */ new Map();
    activeBoats = [];
    crates = [];
    // Supply Helicopter
    heliSprite;
    heliActive = false;
    heliProgress = 0;
    heliDropped = false;
    // Winch Crane
    craneSprite;
    activeHaulCrate = null;
    // Camera drag / pan
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    keys;
    simTime = 0;
    uiSyncAccum = 0;
    resizeHandler;
    constructor() {
      super({ key: "RiverScene" });
    }
    preload() {
      this.load.image("ground_tile", "assets/backgrounds/valley_ground_tile.png");
      this.load.image("barge_neutralizer", "assets/sprites/barge_neutralizer.png");
      this.load.image("barge_precipitant", "assets/sprites/barge_precipitant.png");
      this.load.image("aeration_turbine", "assets/sprites/aeration_turbine.png");
      this.load.image("filtration_dam", "assets/sprites/filtration_dam.png");
      this.load.image("supply_heli", "assets/sprites/supply_heli.png");
      this.load.image("winch_crane", "assets/sprites/winch_crane.png");
      this.load.image("supply_crate", "assets/sprites/supply_crate.png");
      this.load.image("station_hub", "assets/sprites/station_hub.png");
      this.load.image("factory_spill", "assets/sprites/factory_spill.png");
      this.load.image("town_intake", "assets/sprites/town_intake.png");
      this.load.image("trees_cluster", "assets/sprites/trees_cluster.png");
      this.load.image("helipad_dock", "assets/sprites/helipad_dock.png");
    }
    create() {
      this.stations = createInitialStations();
      this.inventory = { base: 240, acid: 180, precip: 180, kits: 4 };
      this.score = 0;
      this.totalDoses = 0;
      this.optimalDoses = 0;
      this.collapseTimer = 0;
      this.deltaUnlocked = false;
      this.activeRegion = "valley";
      this.selectedStationId = null;
      this.heliTimer = 14;
      this.heliActive = false;
      this.activeBoats = [];
      this.crates = [];
      this.activeHaulCrate = null;
      this.foamBubbles = [];
      this.stationBadges.clear();
      this.isDragging = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.audio = new AudioController(false);
      this.ui = new GameUI({
        onStartGame: () => this.startGame(),
        onRestartGame: () => this.restartRun(),
        onToggleMute: () => {
          this.audio.unlock();
          const muted = this.audio.toggleMute();
          this.ui.setMutedLabel(muted);
          this.saveRecord.muted = muted;
          persistSaveRecord(this.saveRecord);
        },
        onSelectStation: (id) => this.selectStation(id),
        onDeployDose: (stId, reagent, dose) => this.dispatchChemicalBoat(stId, reagent, dose),
        onDeployTurbine: (stId) => this.installTurbine(stId),
        onDeployDam: (stId) => this.installDam(stId),
        onHaulCrate: () => this.haulNextMisplacedCrate(),
        onToggleRegion: () => this.toggleRegionView()
      });
      loadSaveRecord().then((rec) => {
        this.saveRecord = rec;
        this.audio.setMuted(rec.muted);
        this.ui.setMutedLabel(rec.muted);
      });
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.setBackgroundColor("#2b5c34");
      this.groundTile = this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, "ground_tile");
      this.groundTile.setOrigin(0, 0).setDepth(0);
      this.riverGfx = this.add.graphics().setDepth(10);
      this.fxGfx = this.add.graphics().setDepth(35);
      this.cableGfx = this.add.graphics().setDepth(95);
      this.buildRiverTopology();
      this.placeSceneryAndLandmarks();
      this.buildStationVisuals();
      this.createSupplyHelicopter();
      this.setupInput();
      this.applyResponsiveCamera();
      this.resizeHandler = () => this.applyResponsiveCamera();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.focusCameraOn(840, 445, true);
      this.ui.setScreen(this.screen);
      this.syncHUD();
    }
    buildRiverTopology() {
      const byId = new Map(this.stations.map((s) => [s.id, s]));
      this.riverSegments = [];
      const head = byId.get("headwaters");
      this.riverSegments.push({
        fromId: "headwaters",
        toId: "headwaters",
        x1: 60,
        y1: 120,
        x2: head.x,
        y2: head.y,
        width: 68,
        region: "valley"
      });
      for (const st of this.stations) {
        for (const nextId of st.downstreamIds) {
          const next = byId.get(nextId);
          if (!next) continue;
          this.riverSegments.push({
            fromId: st.id,
            toId: next.id,
            x1: st.x,
            y1: st.y,
            x2: next.x,
            y2: next.y,
            width: next.region === "delta" ? 88 : 74 + Math.min(22, st.flowRate),
            region: next.region
          });
        }
      }
      const reef = byId.get("delta_reef");
      this.riverSegments.push({
        fromId: "delta_reef",
        toId: "delta_reef",
        x1: reef.x,
        y1: reef.y,
        x2: WORLD_WIDTH + 60,
        y2: reef.y + 70,
        width: 140,
        region: "delta"
      });
      this.flowStreaks = [];
      for (let i = 0; i < this.riverSegments.length; i++) {
        for (let k = 0; k < 6; k++) {
          this.flowStreaks.push({
            segIdx: i,
            t: k / 6 + Math.random() * 0.1,
            offset: (Math.random() - 0.5) * 0.56,
            speed: 0.16 + Math.random() * 0.08,
            length: 0.06 + Math.random() * 0.04
          });
        }
      }
    }
    placeSceneryAndLandmarks() {
      this.add.image(210, 145, "factory_spill").setScale(0.46).setOrigin(0.5, 0.72).setDepth(42);
      this.add.image(1730, 945, "factory_spill").setScale(0.42).setOrigin(0.5, 0.72).setDepth(42);
      this.add.image(885, 345, "town_intake").setScale(0.46).setOrigin(0.5, 0.72).setDepth(40);
      this.add.image(HELIPAD_POS.x, HELIPAD_POS.y, "helipad_dock").setScale(0.48).setOrigin(0.5, 0.6).setDepth(38);
      this.craneSprite = this.add.image(CRANE_POS.x, CRANE_POS.y, "winch_crane").setScale(0.54).setOrigin(0.5, 0.78).setDepth(55).setInteractive({ useHandCursor: true });
      this.craneSprite.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.haulNextMisplacedCrate();
        }
      });
      const treeSpots = [
        [110, 340, 0.48],
        [390, 175, 0.44],
        [440, 495, 0.5],
        [620, 210, 0.42],
        [675, 575, 0.48],
        [1015, 195, 0.46],
        [990, 675, 0.52],
        [1265, 420, 0.46],
        [1250, 770, 0.48],
        [1520, 450, 0.45],
        [1560, 880, 0.5],
        [1960, 380, 0.46],
        [2040, 960, 0.48],
        [2260, 480, 0.44]
      ];
      for (const [tx, ty, sc] of treeSpots) {
        this.add.image(tx, ty, "trees_cluster").setScale(sc).setOrigin(0.5, 0.75).setDepth(Math.round(ty * 0.05) + 20);
      }
    }
    buildStationVisuals() {
      for (const st of this.stations) {
        const hub = this.add.image(st.x + 48, st.y - 44, "station_hub").setScale(0.36).setOrigin(0.5, 0.7).setDepth(45).setInteractive({ useHandCursor: true });
        const ring = this.add.circle(st.x, st.y, 44, 3003583, 0.14).setStrokeStyle(3, 3003583, 0.9).setDepth(36).setInteractive({ useHandCursor: true });
        const container = this.add.container(st.x, st.y + 52).setDepth(75);
        const badgeBg = this.add.rectangle(0, 0, 148, 38, 728872, 0.9).setStrokeStyle(2, 3003583, 0.85).setInteractive({ useHandCursor: true });
        const nameTxt = this.add.text(0, -8, st.name, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffffff"
        }).setOrigin(0.5);
        const statTxt = this.add.text(0, 8, `pH ${st.params.ph.toFixed(1)} | ${st.health}%`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#99f6e4"
        }).setOrigin(0.5);
        container.add([badgeBg, nameTxt, statTxt]);
        const onSelect = () => {
          if (this.screen !== "playing") return;
          if (st.region === "delta" && !this.deltaUnlocked) {
            this.ui.showToast("Stabilize all 5 Valley stations to unlock the Delta Region!", "warn");
            return;
          }
          this.audio.unlock();
          this.audio.play("click", 0.45);
          this.selectStation(st.id);
        };
        ring.on("pointerdown", onSelect);
        hub.on("pointerdown", onSelect);
        badgeBg.on("pointerdown", onSelect);
        this.stationBadges.set(st.id, {
          container,
          ring,
          badgeBg,
          nameTxt,
          statTxt,
          hub,
          turbineSprites: []
        });
      }
    }
    createSupplyHelicopter() {
      this.heliSprite = this.add.image(-160, 120, "supply_heli").setScale(0.46).setDepth(110).setVisible(false);
    }
    setupInput() {
      if (this.input.keyboard) {
        this.keys = {
          W: this.input.keyboard.addKey("W"),
          A: this.input.keyboard.addKey("A"),
          S: this.input.keyboard.addKey("S"),
          D: this.input.keyboard.addKey("D"),
          UP: this.input.keyboard.addKey("UP"),
          DOWN: this.input.keyboard.addKey("DOWN"),
          LEFT: this.input.keyboard.addKey("LEFT"),
          RIGHT: this.input.keyboard.addKey("RIGHT")
        };
      }
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        this.audio.unlock();
        if (currentlyOver.length === 0) {
          this.isDragging = true;
          this.dragStartX = pointer.x;
          this.dragStartY = pointer.y;
          this.camStartX = this.cameras.main.scrollX;
          this.camStartY = this.cameras.main.scrollY;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || !pointer.isDown) return;
        const zoom = this.cameras.main.zoom || 1;
        const dx = (this.dragStartX - pointer.x) / zoom;
        const dy = (this.dragStartY - pointer.y) / zoom;
        this.cameras.main.scrollX = this.camStartX + dx;
        this.cameras.main.scrollY = this.camStartY + dy;
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
    }
    applyResponsiveCamera() {
      const w = this.scale.width;
      const h = this.scale.height;
      const zoom = Math.max(0.62, Math.min(1.05, Math.min(w / 1450, h / 780)));
      this.cameras.main.setZoom(zoom);
    }
    focusCameraOn(worldX, worldY, instant = false) {
      const cam = this.cameras.main;
      if (instant) {
        cam.centerOn(worldX, worldY);
      } else {
        cam.pan(worldX, worldY, 450, "Sine.easeInOut", true);
      }
    }
    startGame() {
      this.audio.unlock();
      this.audio.play("click", 0.6);
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.selectStation("headwaters");
      this.ui.showToast("SPILL ALERT! Diagnose Headwaters Spill and neutralize the acid plume.", "warn");
      this.syncHUD();
    }
    restartRun() {
      this.audio.unlock();
      this.audio.play("click", 0.6);
      this.screen = "playing";
      this.scene.restart();
    }
    selectStation(id) {
      this.selectedStationId = id;
      if (!id) {
        this.ui.selectStation(null);
        return;
      }
      const st = this.stations.find((s) => s.id === id);
      if (!st) return;
      this.activeRegion = st.region;
      this.ui.selectStation(st);
      this.focusCameraOn(st.x + 120, st.y);
      this.syncHUD();
    }
    toggleRegionView() {
      if (!this.deltaUnlocked) return;
      this.audio.play("click", 0.5);
      if (this.activeRegion === "valley") {
        this.activeRegion = "delta";
        this.focusCameraOn(1920, 690);
        this.selectStation("estuary_n");
      } else {
        this.activeRegion = "valley";
        this.focusCameraOn(840, 445);
        this.selectStation("town");
      }
    }
    unlockDeltaRegion() {
      if (this.deltaUnlocked) return;
      this.deltaUnlocked = true;
      this.score += 500;
      this.inventory.base += 140;
      this.inventory.acid += 140;
      this.inventory.precip += 140;
      this.inventory.kits += 3;
      this.saveRecord.deltaUnlockedEver = true;
      persistSaveRecord(this.saveRecord);
      this.audio.play("stabilized", 0.85);
      this.ui.showToast("DELTA REGION UNLOCKED! Estuary industrial runoffs detected (+500 & Bonus Supplies)", "good");
      this.activeRegion = "delta";
      this.focusCameraOn(1920, 690);
      this.syncHUD();
    }
    dispatchChemicalBoat(stationId, reagent, doseMol) {
      const st = this.stations.find((s) => s.id === stationId);
      if (!st) return;
      if (reagent === "base") {
        if (this.inventory.base < doseMol) return;
        this.inventory.base -= doseMol;
      } else if (reagent === "acid") {
        if (this.inventory.acid < doseMol) return;
        this.inventory.acid -= doseMol;
      } else {
        if (this.inventory.precip < doseMol) return;
        this.inventory.precip -= doseMol;
      }
      this.audio.play("deploy", 0.65);
      const texture = reagent === "precip" ? "barge_precipitant" : "barge_neutralizer";
      const startX = st.region === "delta" ? 1480 : BOAT_DOCK_POS.x;
      const startY = st.region === "delta" ? 700 : BOAT_DOCK_POS.y;
      const sprite = this.add.image(startX, startY, texture).setScale(0.32).setDepth(65);
      sprite.setFlipX(st.x < startX);
      this.activeBoats.push({
        sprite,
        targetStationId: stationId,
        reagent,
        doseMol,
        startX,
        startY,
        targetX: st.x - 12,
        targetY: st.y + 4,
        progress: 0,
        duration: 1.35,
        delivered: false,
        leaving: false
      });
      this.syncHUD();
    }
    installTurbine(stationId) {
      const st = this.stations.find((s) => s.id === stationId);
      if (!st || st.turbines >= 2 || this.inventory.kits < 1) return;
      this.inventory.kits -= 1;
      st.turbines += 1;
      this.score += 60;
      this.audio.play("deploy", 0.65);
      const badge = this.stationBadges.get(st.id);
      if (badge) {
        const offsetX = st.turbines === 1 ? -34 : 32;
        const offsetY = st.turbines === 1 ? -14 : 16;
        const sp = this.add.image(st.x + offsetX, st.y + offsetY, "aeration_turbine").setScale(0.24).setDepth(52);
        badge.turbineSprites.push(sp);
      }
      this.ui.showToast(`Aeration Turbine deployed at ${st.name}! O\u2082 rising & cooling active.`, "good");
      this.syncHUD();
    }
    installDam(stationId) {
      const st = this.stations.find((s) => s.id === stationId);
      if (!st || st.hasDam || this.inventory.kits < 1) return;
      this.inventory.kits -= 1;
      st.hasDam = true;
      this.score += 80;
      this.audio.play("deploy", 0.7);
      const badge = this.stationBadges.get(st.id);
      if (badge) {
        badge.damSprite = this.add.image(st.x + 28, st.y + 18, "filtration_dam").setScale(0.28).setDepth(50);
      }
      this.ui.showToast(`Filtration Dam installed at ${st.name}! Downstream runoff cut by 70%.`, "good");
      this.syncHUD();
    }
    triggerHelicopterDrop() {
      if (this.heliActive) return;
      this.heliActive = true;
      this.heliProgress = 0;
      this.heliDropped = false;
      this.heliSprite.setVisible(true);
      this.heliSprite.setPosition(HELIPAD_POS.x - 520, HELIPAD_POS.y - 260);
      this.audio.play("heli", 0.5);
      this.ui.showToast("Supply Helicopter inbound with chemical & equipment batch!", "info");
    }
    dropSupplyBatch() {
      this.inventory.base += 55;
      this.inventory.acid += 45;
      this.inventory.precip += 45;
      this.inventory.kits += 1;
      this.audio.play("crate", 0.6);
      this.spawnFloatingText(HELIPAD_POS.x, HELIPAD_POS.y - 30, "+55 NaOH / +45 H\u2082SO\u2084 / +1 Kit", "#5eead4");
      const existingDrifted = this.crates.filter((c) => c.data.drifted).length;
      if (existingDrifted < 3) {
        const driftSpots = [
          { x: 930, y: 410 },
          { x: 1085, y: 470 },
          { x: 860, y: 505 },
          { x: 1185, y: 525 }
        ];
        const spot = driftSpots[Math.floor(Math.random() * driftSpots.length)];
        const jitterX = (Math.random() - 0.5) * 40;
        const jitterY = (Math.random() - 0.5) * 30;
        this.spawnDriftedCrate(spot.x + jitterX, spot.y + jitterY);
      }
    }
    spawnDriftedCrate(x, y) {
      const id = this.nextCrateId++;
      const bonusKit = Math.random() < 0.45 ? 1 : 0;
      const data = {
        id,
        x,
        y,
        drifted: true,
        hauling: false,
        haulProgress: 0,
        contents: { base: 40, acid: 35, precip: 35, kits: bonusKit },
        label: bonusKit ? "+Chem & Kit" : "+110 mol Chem"
      };
      const ring = this.add.circle(x, y, 26, 16498468, 0.2).setStrokeStyle(2.5, 16498468, 0.95).setDepth(58);
      const sprite = this.add.image(x, y, "supply_crate").setScale(0.22).setDepth(60).setInteractive({ useHandCursor: true });
      const label = this.add.text(x, y + 24, "HAUL CRATE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#fef3c7",
        backgroundColor: "#78350f",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(62);
      const visual = { data, sprite, ring, label };
      sprite.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.startHaulCrate(visual);
        }
      });
      this.crates.push(visual);
      this.ui.showToast("Misplaced crate drifted into the river! Click it or use the Winch Crane.", "warn");
    }
    haulNextMisplacedCrate() {
      if (this.activeHaulCrate) return;
      const next = this.crates.find((c) => c.data.drifted && !c.data.hauling);
      if (next) {
        this.startHaulCrate(next);
      }
    }
    startHaulCrate(crate) {
      if (this.activeHaulCrate || crate.data.hauling) return;
      crate.data.hauling = true;
      crate.data.haulProgress = 0;
      this.activeHaulCrate = crate;
      this.audio.play("winch", 0.65);
    }
    spawnFloatingText(x, y, text, color) {
      const txt = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#071a21",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(120);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 1500,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    stepSimulation(dt) {
      this.simTime += dt;
      for (const f of this.flowStreaks) {
        f.t += f.speed * dt;
        if (f.t > 1) f.t -= 1;
      }
      for (const st of this.stations) {
        if (st.region === "delta" && !this.deltaUnlocked) continue;
        if (st.health < 45 && Math.random() < dt * (st.health < 30 ? 7.5 : 3.2)) {
          this.foamBubbles.push({
            x: st.x + (Math.random() - 0.5) * 76,
            y: st.y + (Math.random() - 0.5) * 44,
            r: 3 + Math.random() * 6,
            life: 0,
            maxLife: 1.2 + Math.random() * 0.9,
            stationId: st.id
          });
        }
        if (st.turbines > 0 && Math.random() < dt * 4 * st.turbines) {
          this.foamBubbles.push({
            x: st.x + (Math.random() - 0.5) * 64,
            y: st.y + (Math.random() - 0.5) * 34,
            r: 2.5 + Math.random() * 3.5,
            life: 0,
            maxLife: 0.85,
            stationId: "aeration"
          });
        }
      }
      for (let i = this.foamBubbles.length - 1; i >= 0; i--) {
        const b = this.foamBubbles[i];
        b.life += dt;
        b.y -= dt * 10;
        if (b.life >= b.maxLife) {
          this.foamBubbles.splice(i, 1);
        }
      }
      if (this.screen !== "playing") {
        this.renderDynamicRiver();
        this.renderStationIndicators();
        return;
      }
      const panSpeed = 480 * dt;
      if (this.keys) {
        if (this.keys.A.isDown || this.keys.LEFT.isDown) this.cameras.main.scrollX -= panSpeed;
        if (this.keys.D.isDown || this.keys.RIGHT.isDown) this.cameras.main.scrollX += panSpeed;
        if (this.keys.W.isDown || this.keys.UP.isDown) this.cameras.main.scrollY -= panSpeed;
        if (this.keys.S.isDown || this.keys.DOWN.isDown) this.cameras.main.scrollY += panSpeed;
      }
      const { newlyStabilized, dangerAlerts } = stepWatershedSimulation(
        this.stations,
        dt,
        this.deltaUnlocked
      );
      for (const st of newlyStabilized) {
        this.score += 250;
        this.audio.play("stabilized", 0.75);
        this.spawnFloatingText(st.x, st.y - 38, `${st.name} STABILIZED! +250`, "#34d399");
        this.ui.showToast(`${st.name} stabilized in healthy water targets!`, "good");
      }
      for (const st of dangerAlerts) {
        this.audio.play("alert", 0.45);
        this.ui.showToast(`DANGER: ${st.name} water quality critical \u2014 foam building!`, "danger");
      }
      const valleyStations = this.stations.filter((s) => s.region === "valley");
      const deltaStations = this.stations.filter((s) => s.region === "delta");
      if (!this.deltaUnlocked && valleyStations.every((s) => s.stabilized)) {
        this.unlockDeltaRegion();
      } else if (this.deltaUnlocked && valleyStations.every((s) => s.stabilized) && deltaStations.every((s) => s.stabilized)) {
        this.finishGame(true);
        return;
      }
      const activeStations = this.deltaUnlocked ? this.stations : valleyStations;
      const avgHealth = activeStations.reduce((acc, s) => acc + s.health, 0) / activeStations.length;
      this.watershedHealth = Math.round(avgHealth);
      if (this.watershedHealth <= 14) {
        this.collapseTimer += dt;
        if (this.collapseTimer >= 8) {
          this.finishGame(false);
          return;
        }
      } else {
        this.collapseTimer = Math.max(0, this.collapseTimer - dt);
      }
      this.updateBoats(dt);
      this.heliTimer -= dt;
      if (this.heliTimer <= 0) {
        this.heliTimer = 18;
        this.triggerHelicopterDrop();
      }
      this.updateHelicopter(dt);
      this.updateWinchCrane(dt);
      this.renderDynamicRiver();
      this.renderStationIndicators();
      this.uiSyncAccum += dt;
      if (this.uiSyncAccum >= 0.14) {
        this.uiSyncAccum = 0;
        this.syncHUD();
      }
    }
    updateBoats(dt) {
      for (let i = this.activeBoats.length - 1; i >= 0; i--) {
        const b = this.activeBoats[i];
        b.progress += dt / b.duration;
        if (!b.delivered) {
          const t = Math.min(1, b.progress);
          const ease = t * (2 - t);
          const bob = Math.sin(this.simTime * 8 + i) * 3;
          b.sprite.setPosition(
            import_phaser.default.Math.Linear(b.startX, b.targetX, ease),
            import_phaser.default.Math.Linear(b.startY, b.targetY, ease) + bob
          );
          if (t >= 1) {
            b.delivered = true;
            b.progress = 0;
            const st = this.stations.find((s) => s.id === b.targetStationId);
            if (st) {
              const outcome = applyStoichiometricDose(st, b.reagent, b.doseMol);
              this.totalDoses += 1;
              if (outcome.quality === "optimal") this.optimalDoses += 1;
              this.score = Math.max(0, this.score + outcome.scoreDelta);
              const tone = outcome.quality === "optimal" ? "good" : outcome.quality === "underdose" ? "warn" : "danger";
              this.audio.play(tone === "danger" ? "overdose" : "dose", 0.72);
              this.ui.showToast(outcome.message, tone);
              this.spawnFloatingText(
                st.x,
                st.y - 26,
                outcome.quality === "optimal" ? "OPTIMAL DOSE!" : outcome.quality === "underdose" ? "UNDER-DOSED" : "OVER-DOSED!",
                tone === "good" ? "#34d399" : tone === "warn" ? "#fbbf24" : "#f87171"
              );
              this.syncHUD();
            }
          }
        } else {
          b.sprite.setAlpha(Math.max(0, 1 - b.progress * 1.4));
          if (b.progress >= 0.75) {
            b.sprite.destroy();
            this.activeBoats.splice(i, 1);
          }
        }
      }
    }
    updateHelicopter(dt) {
      if (!this.heliActive) return;
      this.heliProgress += dt * 0.24;
      const t = this.heliProgress;
      const x = import_phaser.default.Math.Linear(HELIPAD_POS.x - 560, HELIPAD_POS.x + 680, t);
      const y = HELIPAD_POS.y - 160 + Math.sin(t * Math.PI) * 110;
      this.heliSprite.setPosition(x, y);
      if (!this.heliDropped && t >= 0.46) {
        this.heliDropped = true;
        this.dropSupplyBatch();
      }
      if (t >= 1) {
        this.heliActive = false;
        this.heliSprite.setVisible(false);
      }
    }
    updateWinchCrane(dt) {
      this.cableGfx.clear();
      for (const c of this.crates) {
        if (!c.data.hauling) {
          c.sprite.y = c.data.y + Math.sin(this.simTime * 3.5 + c.data.id) * 3;
          c.ring.setScale(1 + Math.sin(this.simTime * 4.5) * 0.08);
        }
      }
      if (!this.activeHaulCrate) return;
      const crate = this.activeHaulCrate;
      crate.data.haulProgress += dt * 0.85;
      const p = crate.data.haulProgress;
      const tipX = CRANE_POS.x + 36;
      const tipY = CRANE_POS.y - 78;
      let hookX = crate.data.x;
      let hookY = crate.data.y;
      if (p < 0.35) {
        const t = p / 0.35;
        hookX = import_phaser.default.Math.Linear(tipX, crate.data.x, t);
        hookY = import_phaser.default.Math.Linear(tipY, crate.data.y, t);
      } else if (p < 1) {
        const t = (p - 0.35) / 0.65;
        hookX = import_phaser.default.Math.Linear(crate.data.x, CRANE_POS.x + 12, t);
        hookY = import_phaser.default.Math.Linear(crate.data.y, CRANE_POS.y + 8, t);
        crate.sprite.setPosition(hookX, hookY);
        crate.ring.setPosition(hookX, hookY);
        crate.label.setPosition(hookX, hookY + 24);
      } else {
        const c = crate.data.contents;
        this.inventory.base += c.base ?? 0;
        this.inventory.acid += c.acid ?? 0;
        this.inventory.precip += c.precip ?? 0;
        this.inventory.kits += c.kits ?? 0;
        this.score += 75;
        this.audio.play("crate", 0.72);
        this.spawnFloatingText(CRANE_POS.x, CRANE_POS.y - 36, `RECOVERED ${crate.data.label}! +75`, "#fde68a");
        this.ui.showToast(`Winch Crane recovered drifted crate (${crate.data.label})!`, "good");
        crate.sprite.destroy();
        crate.ring.destroy();
        crate.label.destroy();
        const idx = this.crates.indexOf(crate);
        if (idx >= 0) this.crates.splice(idx, 1);
        this.activeHaulCrate = null;
        this.syncHUD();
        return;
      }
      this.cableGfx.lineStyle(3, 1976635, 0.95);
      this.cableGfx.beginPath();
      this.cableGfx.moveTo(tipX, tipY);
      this.cableGfx.lineTo(hookX, hookY);
      this.cableGfx.strokePath();
      this.cableGfx.lineStyle(1.5, 16498468, 0.95);
      this.cableGfx.strokeCircle(hookX, hookY, 7);
      this.cableGfx.fillStyle(16096779, 1);
      this.cableGfx.fillCircle(hookX, hookY, 4);
    }
    renderDynamicRiver() {
      this.riverGfx.clear();
      this.fxGfx.clear();
      const byId = new Map(this.stations.map((s) => [s.id, s]));
      for (const seg of this.riverSegments) {
        if (seg.region === "delta" && !this.deltaUnlocked) continue;
        this.riverGfx.lineStyle(seg.width + 24, 7035971, 0.9);
        this.riverGfx.beginPath();
        this.riverGfx.moveTo(seg.x1, seg.y1);
        this.riverGfx.lineTo(seg.x2, seg.y2);
        this.riverGfx.strokePath();
        this.riverGfx.fillStyle(7035971, 0.9);
        this.riverGfx.fillCircle(seg.x1, seg.y1, (seg.width + 24) * 0.5);
        this.riverGfx.fillCircle(seg.x2, seg.y2, (seg.width + 24) * 0.5);
      }
      for (const seg of this.riverSegments) {
        if (seg.region === "delta" && !this.deltaUnlocked) continue;
        const fromSt = byId.get(seg.fromId);
        const toSt = byId.get(seg.toId);
        const avgH = fromSt && toSt ? (fromSt.health + toSt.health) * 0.5 : 50;
        const waterColor = getWaterColorHex(avgH);
        this.riverGfx.lineStyle(seg.width, waterColor, 0.97);
        this.riverGfx.beginPath();
        this.riverGfx.moveTo(seg.x1, seg.y1);
        this.riverGfx.lineTo(seg.x2, seg.y2);
        this.riverGfx.strokePath();
        this.riverGfx.fillStyle(waterColor, 0.97);
        this.riverGfx.fillCircle(seg.x1, seg.y1, seg.width * 0.5);
        this.riverGfx.fillCircle(seg.x2, seg.y2, seg.width * 0.5);
      }
      for (const f of this.flowStreaks) {
        const seg = this.riverSegments[f.segIdx];
        if (!seg || seg.region === "delta" && !this.deltaUnlocked) continue;
        const dx = seg.x2 - seg.x1;
        const dy = seg.y2 - seg.y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const t1 = f.t;
        const t2 = Math.min(1, f.t + f.length);
        const off = f.offset * seg.width * 0.6;
        const sx1 = seg.x1 + dx * t1 + nx * off;
        const sy1 = seg.y1 + dy * t1 + ny * off;
        const sx2 = seg.x1 + dx * t2 + nx * off;
        const sy2 = seg.y1 + dy * t2 + ny * off;
        this.fxGfx.lineStyle(2.5, 16777215, 0.34);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(sx1, sy1);
        this.fxGfx.lineTo(sx2, sy2);
        this.fxGfx.strokePath();
      }
      for (const b of this.foamBubbles) {
        const alpha = Math.sin(b.life / b.maxLife * Math.PI) * 0.85;
        if (b.stationId === "aeration") {
          this.fxGfx.fillStyle(14742270, alpha);
          this.fxGfx.fillCircle(b.x, b.y, b.r);
        } else {
          this.fxGfx.fillStyle(14077097, alpha);
          this.fxGfx.fillCircle(b.x, b.y, b.r);
          this.fxGfx.lineStyle(1.2, 8154962, alpha);
          this.fxGfx.strokeCircle(b.x, b.y, b.r);
        }
      }
    }
    renderStationIndicators() {
      const pulse = 1 + Math.sin(this.simTime * 5.2) * 0.08;
      for (const st of this.stations) {
        const vis = this.stationBadges.get(st.id);
        if (!vis) continue;
        const visible = st.region === "valley" || this.deltaUnlocked;
        vis.container.setVisible(visible);
        vis.ring.setVisible(visible);
        vis.hub.setVisible(visible);
        if (!visible) continue;
        const selected = st.id === this.selectedStationId;
        const badgeColorHex = import_phaser.default.Display.Color.HexStringToColor(
          st.stabilized ? "#34d399" : getHealthBadgeColor(st.health)
        ).color;
        vis.ring.setStrokeStyle(selected ? 4.5 : 2.8, selected ? 16777215 : badgeColorHex, 0.95);
        vis.ring.setFillStyle(badgeColorHex, st.health < 40 ? 0.25 : 0.12);
        vis.ring.setScale(st.health < 40 || selected ? pulse : 1);
        vis.badgeBg.setStrokeStyle(selected ? 2.8 : 1.8, badgeColorHex, 0.95);
        vis.nameTxt.setText(st.stabilized ? `${st.name} \u2713` : st.name);
        vis.statTxt.setText(`pH ${st.params.ph.toFixed(1)} | ${st.health}%`);
        vis.statTxt.setColor(st.stabilized ? "#6ee7b7" : st.health < 40 ? "#fca5a5" : "#99f6e4");
      }
    }
    finishGame(victory) {
      this.screen = victory ? "victory" : "gameover";
      if (this.score > this.saveRecord.bestScore) {
        this.saveRecord.bestScore = Math.round(this.score);
        persistSaveRecord(this.saveRecord);
      }
      const accuracy = this.totalDoses > 0 ? this.optimalDoses / this.totalDoses * 100 : 100;
      this.ui.showEndSummary(victory, this.score, accuracy, this.saveRecord.bestScore);
      this.ui.setScreen(this.screen);
      if (victory) {
        this.audio.play("stabilized", 0.9);
      } else {
        this.audio.play("overdose", 0.8);
      }
    }
    getMisplacedCrateCount() {
      return this.crates.filter((c) => c.data.drifted).length;
    }
    syncHUD() {
      const misplaced = this.getMisplacedCrateCount();
      this.ui.sync(
        this.stations,
        this.inventory,
        this.watershedHealth,
        this.score,
        this.heliTimer,
        misplaced,
        this.deltaUnlocked,
        this.activeRegion
      );
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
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
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    }
    const riverScene = new RiverScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a3b2e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [riverScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        const valleySt = riverScene.stations.filter((s) => s.region === "valley");
        const deltaSt = riverScene.stations.filter((s) => s.region === "delta");
        return {
          screen: riverScene.screen,
          score: riverScene.score,
          lives: Math.max(0, Math.round(riverScene.watershedHealth / 20)),
          watershedHealth: riverScene.watershedHealth,
          stabilizedValley: valleySt.filter((s) => s.stabilized).length,
          stabilizedDelta: deltaSt.filter((s) => s.stabilized).length,
          deltaUnlocked: riverScene.deltaUnlocked,
          activeRegion: riverScene.activeRegion,
          selectedStationId: riverScene.selectedStationId,
          misplacedCrates: riverScene.getMisplacedCrateCount(),
          inventory: { ...riverScene.inventory },
          player: {
            x: Math.round(riverScene.cameras?.main?.scrollX ?? 0),
            y: Math.round(riverScene.cameras?.main?.scrollY ?? 0)
          }
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          riverScene.stepSimulation(step);
        }
      },
      pause() {
        game.scene.pause("RiverScene");
      },
      resume() {
        game.scene.resume("RiverScene");
      },
      startGame() {
        riverScene.startGame();
      },
      selectStation(id) {
        riverScene.selectStation(id);
      },
      unlockDeltaDebug() {
        riverScene.unlockDeltaRegion();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZDSkNmZi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUml2ZXJTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NoZW1pc3RyeS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJpdmVyU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9SaXZlclNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA4MDApKV0pO1xuICB9XG5cbiAgY29uc3Qgcml2ZXJTY2VuZSA9IG5ldyBSaXZlclNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWEzYjJlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbcml2ZXJTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHZhbGxleVN0ID0gcml2ZXJTY2VuZS5zdGF0aW9ucy5maWx0ZXIoKHMpID0+IHMucmVnaW9uID09PSAndmFsbGV5Jyk7XG4gICAgICBjb25zdCBkZWx0YVN0ID0gcml2ZXJTY2VuZS5zdGF0aW9ucy5maWx0ZXIoKHMpID0+IHMucmVnaW9uID09PSAnZGVsdGEnKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogcml2ZXJTY2VuZS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiByaXZlclNjZW5lLnNjb3JlLFxuICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChyaXZlclNjZW5lLndhdGVyc2hlZEhlYWx0aCAvIDIwKSksXG4gICAgICAgIHdhdGVyc2hlZEhlYWx0aDogcml2ZXJTY2VuZS53YXRlcnNoZWRIZWFsdGgsXG4gICAgICAgIHN0YWJpbGl6ZWRWYWxsZXk6IHZhbGxleVN0LmZpbHRlcigocykgPT4gcy5zdGFiaWxpemVkKS5sZW5ndGgsXG4gICAgICAgIHN0YWJpbGl6ZWREZWx0YTogZGVsdGFTdC5maWx0ZXIoKHMpID0+IHMuc3RhYmlsaXplZCkubGVuZ3RoLFxuICAgICAgICBkZWx0YVVubG9ja2VkOiByaXZlclNjZW5lLmRlbHRhVW5sb2NrZWQsXG4gICAgICAgIGFjdGl2ZVJlZ2lvbjogcml2ZXJTY2VuZS5hY3RpdmVSZWdpb24sXG4gICAgICAgIHNlbGVjdGVkU3RhdGlvbklkOiByaXZlclNjZW5lLnNlbGVjdGVkU3RhdGlvbklkLFxuICAgICAgICBtaXNwbGFjZWRDcmF0ZXM6IHJpdmVyU2NlbmUuZ2V0TWlzcGxhY2VkQ3JhdGVDb3VudCgpLFxuICAgICAgICBpbnZlbnRvcnk6IHsgLi4ucml2ZXJTY2VuZS5pbnZlbnRvcnkgfSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZChyaXZlclNjZW5lLmNhbWVyYXM/Lm1haW4/LnNjcm9sbFggPz8gMCksXG4gICAgICAgICAgeTogTWF0aC5yb3VuZChyaXZlclNjZW5lLmNhbWVyYXM/Lm1haW4/LnNjcm9sbFkgPz8gMCksXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHJpdmVyU2NlbmUuc3RlcFNpbXVsYXRpb24oc3RlcCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1JpdmVyU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdSaXZlclNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICByaXZlclNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgc2VsZWN0U3RhdGlvbihpZDogc3RyaW5nIHwgbnVsbCkge1xuICAgICAgcml2ZXJTY2VuZS5zZWxlY3RTdGF0aW9uKGlkKTtcbiAgICB9LFxuICAgIHVubG9ja0RlbHRhRGVidWcoKSB7XG4gICAgICByaXZlclNjZW5lLnVubG9ja0RlbHRhUmVnaW9uKCk7XG4gICAgfSxcbiAgfTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGFwcGx5U3RvaWNoaW9tZXRyaWNEb3NlLFxuICBjcmVhdGVJbml0aWFsU3RhdGlvbnMsXG4gIGdldEhlYWx0aEJhZGdlQ29sb3IsXG4gIGdldFdhdGVyQ29sb3JIZXgsXG4gIHN0ZXBXYXRlcnNoZWRTaW11bGF0aW9uLFxufSBmcm9tICcuLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgbG9hZFNhdmVSZWNvcmQsIHBlcnNpc3RTYXZlUmVjb3JkIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQ3JhdGVEYXRhLFxuICBHYW1lU2NyZWVuLFxuICBSZWFnZW50VHlwZSxcbiAgUmVnaW9uSWQsXG4gIFNhdmVSZWNvcmQsXG4gIFN0YXRpb25TdGF0ZSxcbiAgU3VwcGx5SW52ZW50b3J5LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuLi91aSc7XG5cbmludGVyZmFjZSBSaXZlclNlZ21lbnQge1xuICBmcm9tSWQ6IHN0cmluZztcbiAgdG9JZDogc3RyaW5nO1xuICB4MTogbnVtYmVyO1xuICB5MTogbnVtYmVyO1xuICB4MjogbnVtYmVyO1xuICB5MjogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICByZWdpb246IFJlZ2lvbklkO1xufVxuXG5pbnRlcmZhY2UgQWN0aXZlQm9hdCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB0YXJnZXRTdGF0aW9uSWQ6IHN0cmluZztcbiAgcmVhZ2VudDogUmVhZ2VudFR5cGU7XG4gIGRvc2VNb2w6IG51bWJlcjtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgZGVsaXZlcmVkOiBib29sZWFuO1xuICBsZWF2aW5nOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRm9hbUJ1YmJsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzdGF0aW9uSWQ6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIEZsb3dTdHJlYWsge1xuICBzZWdJZHg6IG51bWJlcjtcbiAgdDogbnVtYmVyO1xuICBvZmZzZXQ6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgbGVuZ3RoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDcmF0ZVZpc3VhbCB7XG4gIGRhdGE6IENyYXRlRGF0YTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuY29uc3QgV09STERfV0lEVEggPSAyNTAwO1xuY29uc3QgV09STERfSEVJR0hUID0gMTE4MDtcbmNvbnN0IEhFTElQQURfUE9TID0geyB4OiA3NjAsIHk6IDI0NSB9O1xuY29uc3QgQ1JBTkVfUE9TID0geyB4OiAxMDEwLCB5OiAzMTAgfTtcbmNvbnN0IEJPQVRfRE9DS19QT1MgPSB7IHg6IDc0MCwgeTogNDA1IH07XG5cbmV4cG9ydCBjbGFzcyBSaXZlclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzdGF0aW9uczogU3RhdGlvblN0YXRlW10gPSBbXTtcbiAgcHVibGljIGludmVudG9yeTogU3VwcGx5SW52ZW50b3J5ID0geyBiYXNlOiAyNDAsIGFjaWQ6IDE4MCwgcHJlY2lwOiAxODAsIGtpdHM6IDQgfTtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHdhdGVyc2hlZEhlYWx0aCA9IDU1O1xuICBwdWJsaWMgZGVsdGFVbmxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgYWN0aXZlUmVnaW9uOiBSZWdpb25JZCA9ICd2YWxsZXknO1xuICBwdWJsaWMgc2VsZWN0ZWRTdGF0aW9uSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgdWkhOiBHYW1lVUk7XG4gIHByaXZhdGUgc2F2ZVJlY29yZDogU2F2ZVJlY29yZCA9IHsgYmVzdFNjb3JlOiAwLCBkZWx0YVVubG9ja2VkRXZlcjogZmFsc2UsIG11dGVkOiBmYWxzZSB9O1xuXG4gIHByaXZhdGUgdG90YWxEb3NlcyA9IDA7XG4gIHByaXZhdGUgb3B0aW1hbERvc2VzID0gMDtcbiAgcHJpdmF0ZSBjb2xsYXBzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBoZWxpVGltZXIgPSAxNDtcbiAgcHJpdmF0ZSBuZXh0Q3JhdGVJZCA9IDE7XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGdyb3VuZFRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSByaXZlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYWJsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHJpdmVyU2VnbWVudHM6IFJpdmVyU2VnbWVudFtdID0gW107XG4gIHByaXZhdGUgZmxvd1N0cmVha3M6IEZsb3dTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIGZvYW1CdWJibGVzOiBGb2FtQnViYmxlW10gPSBbXTtcblxuICAvLyBTdGF0aW9uIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIHN0YXRpb25CYWRnZXMgPSBuZXcgTWFwPFxuICAgIHN0cmluZyxcbiAgICB7XG4gICAgICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICAgICAgYmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICAgIG5hbWVUeHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgICAgc3RhdFR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgICBodWI6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICAgIHR1cmJpbmVTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXTtcbiAgICAgIGRhbVNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICB9XG4gID4oKTtcblxuICBwcml2YXRlIGFjdGl2ZUJvYXRzOiBBY3RpdmVCb2F0W10gPSBbXTtcbiAgcHJpdmF0ZSBjcmF0ZXM6IENyYXRlVmlzdWFsW10gPSBbXTtcblxuICAvLyBTdXBwbHkgSGVsaWNvcHRlclxuICBwcml2YXRlIGhlbGlTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGVsaUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGhlbGlQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgaGVsaURyb3BwZWQgPSBmYWxzZTtcblxuICAvLyBXaW5jaCBDcmFuZVxuICBwcml2YXRlIGNyYW5lU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFjdGl2ZUhhdWxDcmF0ZTogQ3JhdGVWaXN1YWwgfCBudWxsID0gbnVsbDtcblxuICAvLyBDYW1lcmEgZHJhZyAvIHBhblxuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFggPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0WSA9IDA7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFVQOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIERPV046IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgTEVGVDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBSSUdIVDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcblxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHVpU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1JpdmVyU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdncm91bmRfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvdmFsbGV5X2dyb3VuZF90aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFyZ2VfbmV1dHJhbGl6ZXInLCAnYXNzZXRzL3Nwcml0ZXMvYmFyZ2VfbmV1dHJhbGl6ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYXJnZV9wcmVjaXBpdGFudCcsICdhc3NldHMvc3ByaXRlcy9iYXJnZV9wcmVjaXBpdGFudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FlcmF0aW9uX3R1cmJpbmUnLCAnYXNzZXRzL3Nwcml0ZXMvYWVyYXRpb25fdHVyYmluZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZpbHRyYXRpb25fZGFtJywgJ2Fzc2V0cy9zcHJpdGVzL2ZpbHRyYXRpb25fZGFtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VwcGx5X2hlbGknLCAnYXNzZXRzL3Nwcml0ZXMvc3VwcGx5X2hlbGkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3aW5jaF9jcmFuZScsICdhc3NldHMvc3ByaXRlcy93aW5jaF9jcmFuZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1cHBseV9jcmF0ZScsICdhc3NldHMvc3ByaXRlcy9zdXBwbHlfY3JhdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGF0aW9uX2h1YicsICdhc3NldHMvc3ByaXRlcy9zdGF0aW9uX2h1Yi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZhY3Rvcnlfc3BpbGwnLCAnYXNzZXRzL3Nwcml0ZXMvZmFjdG9yeV9zcGlsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rvd25faW50YWtlJywgJ2Fzc2V0cy9zcHJpdGVzL3Rvd25faW50YWtlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJlZXNfY2x1c3RlcicsICdhc3NldHMvc3ByaXRlcy90cmVlc19jbHVzdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGVsaXBhZF9kb2NrJywgJ2Fzc2V0cy9zcHJpdGVzL2hlbGlwYWRfZG9jay5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5zdGF0aW9ucyA9IGNyZWF0ZUluaXRpYWxTdGF0aW9ucygpO1xuICAgIHRoaXMuaW52ZW50b3J5ID0geyBiYXNlOiAyNDAsIGFjaWQ6IDE4MCwgcHJlY2lwOiAxODAsIGtpdHM6IDQgfTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnRvdGFsRG9zZXMgPSAwO1xuICAgIHRoaXMub3B0aW1hbERvc2VzID0gMDtcbiAgICB0aGlzLmNvbGxhcHNlVGltZXIgPSAwO1xuICAgIHRoaXMuZGVsdGFVbmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlUmVnaW9uID0gJ3ZhbGxleSc7XG4gICAgdGhpcy5zZWxlY3RlZFN0YXRpb25JZCA9IG51bGw7XG4gICAgdGhpcy5oZWxpVGltZXIgPSAxNDtcbiAgICB0aGlzLmhlbGlBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZUJvYXRzID0gW107XG4gICAgdGhpcy5jcmF0ZXMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUhhdWxDcmF0ZSA9IG51bGw7XG4gICAgdGhpcy5mb2FtQnViYmxlcyA9IFtdO1xuICAgIHRoaXMuc3RhdGlvbkJhZGdlcy5jbGVhcigpO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IDA7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0WCA9IDA7XG4gICAgdGhpcy5jYW1TdGFydFkgPSAwO1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoZmFsc2UpO1xuICAgIHRoaXMudWkgPSBuZXcgR2FtZVVJKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25SZXN0YXJ0R2FtZTogKCkgPT4gdGhpcy5yZXN0YXJ0UnVuKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51aS5zZXRNdXRlZExhYmVsKG11dGVkKTtcbiAgICAgICAgdGhpcy5zYXZlUmVjb3JkLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgIHBlcnNpc3RTYXZlUmVjb3JkKHRoaXMuc2F2ZVJlY29yZCk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RTdGF0aW9uOiAoaWQpID0+IHRoaXMuc2VsZWN0U3RhdGlvbihpZCksXG4gICAgICBvbkRlcGxveURvc2U6IChzdElkLCByZWFnZW50LCBkb3NlKSA9PiB0aGlzLmRpc3BhdGNoQ2hlbWljYWxCb2F0KHN0SWQsIHJlYWdlbnQsIGRvc2UpLFxuICAgICAgb25EZXBsb3lUdXJiaW5lOiAoc3RJZCkgPT4gdGhpcy5pbnN0YWxsVHVyYmluZShzdElkKSxcbiAgICAgIG9uRGVwbG95RGFtOiAoc3RJZCkgPT4gdGhpcy5pbnN0YWxsRGFtKHN0SWQpLFxuICAgICAgb25IYXVsQ3JhdGU6ICgpID0+IHRoaXMuaGF1bE5leHRNaXNwbGFjZWRDcmF0ZSgpLFxuICAgICAgb25Ub2dnbGVSZWdpb246ICgpID0+IHRoaXMudG9nZ2xlUmVnaW9uVmlldygpLFxuICAgIH0pO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCByZWNvcmQgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZFNhdmVSZWNvcmQoKS50aGVuKChyZWMpID0+IHtcbiAgICAgIHRoaXMuc2F2ZVJlY29yZCA9IHJlYztcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQocmVjLm11dGVkKTtcbiAgICAgIHRoaXMudWkuc2V0TXV0ZWRMYWJlbChyZWMubXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2FtZXJhICYgd29ybGQgYm91bmRzXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzJiNWMzNCcpO1xuXG4gICAgLy8gU2VhbWxlc3MgdGlsZWQgdmFsbGV5IGdyb3VuZFxuICAgIHRoaXMuZ3JvdW5kVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCwgJ2dyb3VuZF90aWxlJyk7XG4gICAgdGhpcy5ncm91bmRUaWxlLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFJpdmVyICYgZHluYW1pYyBlZmZlY3RzIGdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMucml2ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzNSk7XG4gICAgdGhpcy5jYWJsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOTUpO1xuXG4gICAgdGhpcy5idWlsZFJpdmVyVG9wb2xvZ3koKTtcbiAgICB0aGlzLnBsYWNlU2NlbmVyeUFuZExhbmRtYXJrcygpO1xuICAgIHRoaXMuYnVpbGRTdGF0aW9uVmlzdWFscygpO1xuICAgIHRoaXMuY3JlYXRlU3VwcGx5SGVsaWNvcHRlcigpO1xuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMuYXBwbHlSZXNwb25zaXZlQ2FtZXJhKCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5hcHBseVJlc3BvbnNpdmVDYW1lcmEoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEZvY3VzIGNhbWVyYSBuaWNlbHkgb24gdGhlIHZhbGxleSBmb3IgdGhlIGxpdmUgYW5pbWF0ZWQgdGl0bGUgYmFja2Ryb3BcbiAgICB0aGlzLmZvY3VzQ2FtZXJhT24oODQwLCA0NDUsIHRydWUpO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKHRoaXMuc2NyZWVuKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSaXZlclRvcG9sb2d5KCk6IHZvaWQge1xuICAgIGNvbnN0IGJ5SWQgPSBuZXcgTWFwKHRoaXMuc3RhdGlvbnMubWFwKChzKSA9PiBbcy5pZCwgc10pKTtcbiAgICB0aGlzLnJpdmVyU2VnbWVudHMgPSBbXTtcblxuICAgIC8vIFVwc3RyZWFtIHNvdXJjZSBlbnRyeSBpbnRvIEhlYWR3YXRlcnNcbiAgICBjb25zdCBoZWFkID0gYnlJZC5nZXQoJ2hlYWR3YXRlcnMnKSE7XG4gICAgdGhpcy5yaXZlclNlZ21lbnRzLnB1c2goe1xuICAgICAgZnJvbUlkOiAnaGVhZHdhdGVycycsXG4gICAgICB0b0lkOiAnaGVhZHdhdGVycycsXG4gICAgICB4MTogNjAsXG4gICAgICB5MTogMTIwLFxuICAgICAgeDI6IGhlYWQueCxcbiAgICAgIHkyOiBoZWFkLnksXG4gICAgICB3aWR0aDogNjgsXG4gICAgICByZWdpb246ICd2YWxsZXknLFxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnN0YXRpb25zKSB7XG4gICAgICBmb3IgKGNvbnN0IG5leHRJZCBvZiBzdC5kb3duc3RyZWFtSWRzKSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSBieUlkLmdldChuZXh0SWQpO1xuICAgICAgICBpZiAoIW5leHQpIGNvbnRpbnVlO1xuICAgICAgICB0aGlzLnJpdmVyU2VnbWVudHMucHVzaCh7XG4gICAgICAgICAgZnJvbUlkOiBzdC5pZCxcbiAgICAgICAgICB0b0lkOiBuZXh0LmlkLFxuICAgICAgICAgIHgxOiBzdC54LFxuICAgICAgICAgIHkxOiBzdC55LFxuICAgICAgICAgIHgyOiBuZXh0LngsXG4gICAgICAgICAgeTI6IG5leHQueSxcbiAgICAgICAgICB3aWR0aDogbmV4dC5yZWdpb24gPT09ICdkZWx0YScgPyA4OCA6IDc0ICsgTWF0aC5taW4oMjIsIHN0LmZsb3dSYXRlKSxcbiAgICAgICAgICByZWdpb246IG5leHQucmVnaW9uLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb2FzdGFsIG9jZWFuIG91dGxldCBwYXN0IERlbHRhIFJlZWZcbiAgICBjb25zdCByZWVmID0gYnlJZC5nZXQoJ2RlbHRhX3JlZWYnKSE7XG4gICAgdGhpcy5yaXZlclNlZ21lbnRzLnB1c2goe1xuICAgICAgZnJvbUlkOiAnZGVsdGFfcmVlZicsXG4gICAgICB0b0lkOiAnZGVsdGFfcmVlZicsXG4gICAgICB4MTogcmVlZi54LFxuICAgICAgeTE6IHJlZWYueSxcbiAgICAgIHgyOiBXT1JMRF9XSURUSCArIDYwLFxuICAgICAgeTI6IHJlZWYueSArIDcwLFxuICAgICAgd2lkdGg6IDE0MCxcbiAgICAgIHJlZ2lvbjogJ2RlbHRhJyxcbiAgICB9KTtcblxuICAgIC8vIEluaXRpYWxpemUgYW5pbWF0ZWQgZmxvdyBzdHJlYWtzXG4gICAgdGhpcy5mbG93U3RyZWFrcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5yaXZlclNlZ21lbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDY7IGsrKykge1xuICAgICAgICB0aGlzLmZsb3dTdHJlYWtzLnB1c2goe1xuICAgICAgICAgIHNlZ0lkeDogaSxcbiAgICAgICAgICB0OiAoayAvIDYpICsgTWF0aC5yYW5kb20oKSAqIDAuMSxcbiAgICAgICAgICBvZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNTYsXG4gICAgICAgICAgc3BlZWQ6IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC4wOCxcbiAgICAgICAgICBsZW5ndGg6IDAuMDYgKyBNYXRoLnJhbmRvbSgpICogMC4wNCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVNjZW5lcnlBbmRMYW5kbWFya3MoKTogdm9pZCB7XG4gICAgLy8gSW5kdXN0cmlhbCBDaGVtaWNhbCBQbGFudCBuZWFyIEhlYWR3YXRlcnMgU3BpbGxcbiAgICB0aGlzLmFkZFxuICAgICAgLmltYWdlKDIxMCwgMTQ1LCAnZmFjdG9yeV9zcGlsbCcpXG4gICAgICAuc2V0U2NhbGUoMC40NilcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjcyKVxuICAgICAgLnNldERlcHRoKDQyKTtcblxuICAgIC8vIFNlY29uZCBpbmR1c3RyaWFsIHNtZWx0ZXIgaW4gdGhlIERlbHRhIFJlZ2lvblxuICAgIHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMTczMCwgOTQ1LCAnZmFjdG9yeV9zcGlsbCcpXG4gICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjcyKVxuICAgICAgLnNldERlcHRoKDQyKTtcblxuICAgIC8vIFRvd24gV2F0ZXJ3b3JrcyBhdCBUb3duIEludGFrZVxuICAgIHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoODg1LCAzNDUsICd0b3duX2ludGFrZScpXG4gICAgICAuc2V0U2NhbGUoMC40NilcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjcyKVxuICAgICAgLnNldERlcHRoKDQwKTtcblxuICAgIC8vIFN1cHBseSBIZWxpcGFkIERvY2tcbiAgICB0aGlzLmFkZFxuICAgICAgLmltYWdlKEhFTElQQURfUE9TLngsIEhFTElQQURfUE9TLnksICdoZWxpcGFkX2RvY2snKVxuICAgICAgLnNldFNjYWxlKDAuNDgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC42KVxuICAgICAgLnNldERlcHRoKDM4KTtcblxuICAgIC8vIE92ZXJoZWFkIFdpbmNoIENyYW5lIFRvd2VyXG4gICAgdGhpcy5jcmFuZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoQ1JBTkVfUE9TLngsIENSQU5FX1BPUy55LCAnd2luY2hfY3JhbmUnKVxuICAgICAgLnNldFNjYWxlKDAuNTQpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC43OClcbiAgICAgIC5zZXREZXB0aCg1NSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmNyYW5lU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGF1bE5leHRNaXNwbGFjZWRDcmF0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2NlbmljIHRyZWUgY2x1c3RlcnMgYWNyb3NzIHRoZSByaXZlciB2YWxsZXkgYW5kIGRlbHRhIGJhbmtzXG4gICAgY29uc3QgdHJlZVNwb3RzID0gW1xuICAgICAgWzExMCwgMzQwLCAwLjQ4XSxcbiAgICAgIFszOTAsIDE3NSwgMC40NF0sXG4gICAgICBbNDQwLCA0OTUsIDAuNV0sXG4gICAgICBbNjIwLCAyMTAsIDAuNDJdLFxuICAgICAgWzY3NSwgNTc1LCAwLjQ4XSxcbiAgICAgIFsxMDE1LCAxOTUsIDAuNDZdLFxuICAgICAgWzk5MCwgNjc1LCAwLjUyXSxcbiAgICAgIFsxMjY1LCA0MjAsIDAuNDZdLFxuICAgICAgWzEyNTAsIDc3MCwgMC40OF0sXG4gICAgICBbMTUyMCwgNDUwLCAwLjQ1XSxcbiAgICAgIFsxNTYwLCA4ODAsIDAuNV0sXG4gICAgICBbMTk2MCwgMzgwLCAwLjQ2XSxcbiAgICAgIFsyMDQwLCA5NjAsIDAuNDhdLFxuICAgICAgWzIyNjAsIDQ4MCwgMC40NF0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFt0eCwgdHksIHNjXSBvZiB0cmVlU3BvdHMpIHtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh0eCwgdHksICd0cmVlc19jbHVzdGVyJylcbiAgICAgICAgLnNldFNjYWxlKHNjKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC43NSlcbiAgICAgICAgLnNldERlcHRoKE1hdGgucm91bmQodHkgKiAwLjA1KSArIDIwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGlvblZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnN0YXRpb25zKSB7XG4gICAgICAvLyBNb25pdG9yaW5nIGRvY2sgc3ByaXRlXG4gICAgICBjb25zdCBodWIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3QueCArIDQ4LCBzdC55IC0gNDQsICdzdGF0aW9uX2h1YicpXG4gICAgICAgIC5zZXRTY2FsZSgwLjM2KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC43KVxuICAgICAgICAuc2V0RGVwdGgoNDUpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIC8vIENsaWNrYWJsZSB3YXRlciB0YXJnZXQgcmluZ1xuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoc3QueCwgc3QueSwgNDQsIDB4MmRkNGJmLCAwLjE0KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHgyZGQ0YmYsIDAuOSlcbiAgICAgICAgLnNldERlcHRoKDM2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICAvLyBJbi13b3JsZCBmbG9hdGluZyBzdGF0dXMgYmFkZ2VcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzdC54LCBzdC55ICsgNTIpLnNldERlcHRoKDc1KTtcbiAgICAgIGNvbnN0IGJhZGdlQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDE0OCwgMzgsIDB4MGIxZjI4LCAwLjkpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDJkZDRiZiwgMC44NSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IG5hbWVUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtOCwgc3QubmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBzdGF0VHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgOCwgYHBIICR7c3QucGFyYW1zLnBoLnRvRml4ZWQoMSl9IHwgJHtzdC5oZWFsdGh9JWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjOTlmNmU0JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29udGFpbmVyLmFkZChbYmFkZ2VCZywgbmFtZVR4dCwgc3RhdFR4dF0pO1xuXG4gICAgICBjb25zdCBvblNlbGVjdCA9ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgaWYgKHN0LnJlZ2lvbiA9PT0gJ2RlbHRhJyAmJiAhdGhpcy5kZWx0YVVubG9ja2VkKSB7XG4gICAgICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ1N0YWJpbGl6ZSBhbGwgNSBWYWxsZXkgc3RhdGlvbnMgdG8gdW5sb2NrIHRoZSBEZWx0YSBSZWdpb24hJywgJ3dhcm4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNDUpO1xuICAgICAgICB0aGlzLnNlbGVjdFN0YXRpb24oc3QuaWQpO1xuICAgICAgfTtcblxuICAgICAgcmluZy5vbigncG9pbnRlcmRvd24nLCBvblNlbGVjdCk7XG4gICAgICBodWIub24oJ3BvaW50ZXJkb3duJywgb25TZWxlY3QpO1xuICAgICAgYmFkZ2VCZy5vbigncG9pbnRlcmRvd24nLCBvblNlbGVjdCk7XG5cbiAgICAgIHRoaXMuc3RhdGlvbkJhZGdlcy5zZXQoc3QuaWQsIHtcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICByaW5nLFxuICAgICAgICBiYWRnZUJnLFxuICAgICAgICBuYW1lVHh0LFxuICAgICAgICBzdGF0VHh0LFxuICAgICAgICBodWIsXG4gICAgICAgIHR1cmJpbmVTcHJpdGVzOiBbXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU3VwcGx5SGVsaWNvcHRlcigpOiB2b2lkIHtcbiAgICB0aGlzLmhlbGlTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKC0xNjAsIDEyMCwgJ3N1cHBseV9oZWxpJylcbiAgICAgIC5zZXRTY2FsZSgwLjQ2KVxuICAgICAgLnNldERlcHRoKDExMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleSgnVycpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleSgnQScpLFxuICAgICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleSgnUycpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleSgnRCcpLFxuICAgICAgICBVUDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoJ1VQJyksXG4gICAgICAgIERPV046IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KCdET1dOJyksXG4gICAgICAgIExFRlQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KCdMRUZUJyksXG4gICAgICAgIFJJR0hUOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleSgnUklHSFQnKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gRHJhZyBjYW1lcmEgcGFubmluZyBvbiBlbXB0eSBjYW52YXNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgY3VycmVudGx5T3ZlcjogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmIChjdXJyZW50bHlPdmVyLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgICAgdGhpcy5jYW1TdGFydFggPSB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYO1xuICAgICAgICB0aGlzLmNhbVN0YXJ0WSA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBjb25zdCB6b29tID0gdGhpcy5jYW1lcmFzLm1haW4uem9vbSB8fCAxO1xuICAgICAgY29uc3QgZHggPSAodGhpcy5kcmFnU3RhcnRYIC0gcG9pbnRlci54KSAvIHpvb207XG4gICAgICBjb25zdCBkeSA9ICh0aGlzLmRyYWdTdGFydFkgLSBwb2ludGVyLnkpIC8gem9vbTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggPSB0aGlzLmNhbVN0YXJ0WCArIGR4O1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWSA9IHRoaXMuY2FtU3RhcnRZICsgZHk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlSZXNwb25zaXZlQ2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICAvLyBDaG9vc2UgY29tZm9ydGFibGUgem9vbSBzbyA1IHZhbGxleSBzdGF0aW9ucyBmcmFtZSBjbGVhbmx5IG9uIGRlc2t0b3AgYW5kIG1vYmlsZSBsYW5kc2NhcGVcbiAgICBjb25zdCB6b29tID0gTWF0aC5tYXgoMC42MiwgTWF0aC5taW4oMS4wNSwgTWF0aC5taW4odyAvIDE0NTAsIGggLyA3ODApKSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Wm9vbSh6b29tKTtcbiAgfVxuXG4gIHB1YmxpYyBmb2N1c0NhbWVyYU9uKHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlciwgaW5zdGFudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKGluc3RhbnQpIHtcbiAgICAgIGNhbS5jZW50ZXJPbih3b3JsZFgsIHdvcmxkWSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNhbS5wYW4od29ybGRYLCB3b3JsZFksIDQ1MCwgJ1NpbmUuZWFzZUluT3V0JywgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjYpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5zZWxlY3RTdGF0aW9uKCdoZWFkd2F0ZXJzJyk7XG4gICAgdGhpcy51aS5zaG93VG9hc3QoJ1NQSUxMIEFMRVJUISBEaWFnbm9zZSBIZWFkd2F0ZXJzIFNwaWxsIGFuZCBuZXV0cmFsaXplIHRoZSBhY2lkIHBsdW1lLicsICd3YXJuJyk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjYpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NlbmUucmVzdGFydCgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFN0YXRpb24oaWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkU3RhdGlvbklkID0gaWQ7XG4gICAgaWYgKCFpZCkge1xuICAgICAgdGhpcy51aS5zZWxlY3RTdGF0aW9uKG51bGwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdCA9IHRoaXMuc3RhdGlvbnMuZmluZCgocykgPT4gcy5pZCA9PT0gaWQpO1xuICAgIGlmICghc3QpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZVJlZ2lvbiA9IHN0LnJlZ2lvbjtcbiAgICB0aGlzLnVpLnNlbGVjdFN0YXRpb24oc3QpO1xuICAgIC8vIE9mZnNldCBzbGlnaHRseSBsZWZ0IG9mIGNlbnRlciBzbyB0aGUgcmlnaHQtc2lkZSBkcmF3ZXIgZG9lc24ndCBjb3ZlciB0aGUgc3RhdGlvblxuICAgIHRoaXMuZm9jdXNDYW1lcmFPbihzdC54ICsgMTIwLCBzdC55KTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVSZWdpb25WaWV3KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kZWx0YVVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNSk7XG4gICAgaWYgKHRoaXMuYWN0aXZlUmVnaW9uID09PSAndmFsbGV5Jykge1xuICAgICAgdGhpcy5hY3RpdmVSZWdpb24gPSAnZGVsdGEnO1xuICAgICAgdGhpcy5mb2N1c0NhbWVyYU9uKDE5MjAsIDY5MCk7XG4gICAgICB0aGlzLnNlbGVjdFN0YXRpb24oJ2VzdHVhcnlfbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZVJlZ2lvbiA9ICd2YWxsZXknO1xuICAgICAgdGhpcy5mb2N1c0NhbWVyYU9uKDg0MCwgNDQ1KTtcbiAgICAgIHRoaXMuc2VsZWN0U3RhdGlvbigndG93bicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tEZWx0YVJlZ2lvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kZWx0YVVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5kZWx0YVVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3JlICs9IDUwMDtcbiAgICB0aGlzLmludmVudG9yeS5iYXNlICs9IDE0MDtcbiAgICB0aGlzLmludmVudG9yeS5hY2lkICs9IDE0MDtcbiAgICB0aGlzLmludmVudG9yeS5wcmVjaXAgKz0gMTQwO1xuICAgIHRoaXMuaW52ZW50b3J5LmtpdHMgKz0gMztcbiAgICB0aGlzLnNhdmVSZWNvcmQuZGVsdGFVbmxvY2tlZEV2ZXIgPSB0cnVlO1xuICAgIHBlcnNpc3RTYXZlUmVjb3JkKHRoaXMuc2F2ZVJlY29yZCk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N0YWJpbGl6ZWQnLCAwLjg1KTtcbiAgICB0aGlzLnVpLnNob3dUb2FzdCgnREVMVEEgUkVHSU9OIFVOTE9DS0VEISBFc3R1YXJ5IGluZHVzdHJpYWwgcnVub2ZmcyBkZXRlY3RlZCAoKzUwMCAmIEJvbnVzIFN1cHBsaWVzKScsICdnb29kJyk7XG4gICAgdGhpcy5hY3RpdmVSZWdpb24gPSAnZGVsdGEnO1xuICAgIHRoaXMuZm9jdXNDYW1lcmFPbigxOTIwLCA2OTApO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkaXNwYXRjaENoZW1pY2FsQm9hdChzdGF0aW9uSWQ6IHN0cmluZywgcmVhZ2VudDogUmVhZ2VudFR5cGUsIGRvc2VNb2w6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0aW9ucy5maW5kKChzKSA9PiBzLmlkID09PSBzdGF0aW9uSWQpO1xuICAgIGlmICghc3QpIHJldHVybjtcblxuICAgIC8vIERlZHVjdCBjaGVtaWNhbCBpbnZlbnRvcnlcbiAgICBpZiAocmVhZ2VudCA9PT0gJ2Jhc2UnKSB7XG4gICAgICBpZiAodGhpcy5pbnZlbnRvcnkuYmFzZSA8IGRvc2VNb2wpIHJldHVybjtcbiAgICAgIHRoaXMuaW52ZW50b3J5LmJhc2UgLT0gZG9zZU1vbDtcbiAgICB9IGVsc2UgaWYgKHJlYWdlbnQgPT09ICdhY2lkJykge1xuICAgICAgaWYgKHRoaXMuaW52ZW50b3J5LmFjaWQgPCBkb3NlTW9sKSByZXR1cm47XG4gICAgICB0aGlzLmludmVudG9yeS5hY2lkIC09IGRvc2VNb2w7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmludmVudG9yeS5wcmVjaXAgPCBkb3NlTW9sKSByZXR1cm47XG4gICAgICB0aGlzLmludmVudG9yeS5wcmVjaXAgLT0gZG9zZU1vbDtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2RlcGxveScsIDAuNjUpO1xuXG4gICAgY29uc3QgdGV4dHVyZSA9IHJlYWdlbnQgPT09ICdwcmVjaXAnID8gJ2JhcmdlX3ByZWNpcGl0YW50JyA6ICdiYXJnZV9uZXV0cmFsaXplcic7XG4gICAgY29uc3Qgc3RhcnRYID0gc3QucmVnaW9uID09PSAnZGVsdGEnID8gMTQ4MCA6IEJPQVRfRE9DS19QT1MueDtcbiAgICBjb25zdCBzdGFydFkgPSBzdC5yZWdpb24gPT09ICdkZWx0YScgPyA3MDAgOiBCT0FUX0RPQ0tfUE9TLnk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzdGFydFgsIHN0YXJ0WSwgdGV4dHVyZSlcbiAgICAgIC5zZXRTY2FsZSgwLjMyKVxuICAgICAgLnNldERlcHRoKDY1KTtcbiAgICBzcHJpdGUuc2V0RmxpcFgoc3QueCA8IHN0YXJ0WCk7XG5cbiAgICB0aGlzLmFjdGl2ZUJvYXRzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgdGFyZ2V0U3RhdGlvbklkOiBzdGF0aW9uSWQsXG4gICAgICByZWFnZW50LFxuICAgICAgZG9zZU1vbCxcbiAgICAgIHN0YXJ0WCxcbiAgICAgIHN0YXJ0WSxcbiAgICAgIHRhcmdldFg6IHN0LnggLSAxMixcbiAgICAgIHRhcmdldFk6IHN0LnkgKyA0LFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBkdXJhdGlvbjogMS4zNSxcbiAgICAgIGRlbGl2ZXJlZDogZmFsc2UsXG4gICAgICBsZWF2aW5nOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnN0YWxsVHVyYmluZShzdGF0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0aW9ucy5maW5kKChzKSA9PiBzLmlkID09PSBzdGF0aW9uSWQpO1xuICAgIGlmICghc3QgfHwgc3QudHVyYmluZXMgPj0gMiB8fCB0aGlzLmludmVudG9yeS5raXRzIDwgMSkgcmV0dXJuO1xuXG4gICAgdGhpcy5pbnZlbnRvcnkua2l0cyAtPSAxO1xuICAgIHN0LnR1cmJpbmVzICs9IDE7XG4gICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2RlcGxveScsIDAuNjUpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLnN0YXRpb25CYWRnZXMuZ2V0KHN0LmlkKTtcbiAgICBpZiAoYmFkZ2UpIHtcbiAgICAgIGNvbnN0IG9mZnNldFggPSBzdC50dXJiaW5lcyA9PT0gMSA/IC0zNCA6IDMyO1xuICAgICAgY29uc3Qgb2Zmc2V0WSA9IHN0LnR1cmJpbmVzID09PSAxID8gLTE0IDogMTY7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzdC54ICsgb2Zmc2V0WCwgc3QueSArIG9mZnNldFksICdhZXJhdGlvbl90dXJiaW5lJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXREZXB0aCg1Mik7XG4gICAgICBiYWRnZS50dXJiaW5lU3ByaXRlcy5wdXNoKHNwKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnNob3dUb2FzdChgQWVyYXRpb24gVHVyYmluZSBkZXBsb3llZCBhdCAke3N0Lm5hbWV9ISBPXHUyMDgyIHJpc2luZyAmIGNvb2xpbmcgYWN0aXZlLmAsICdnb29kJyk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIGluc3RhbGxEYW0oc3RhdGlvbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzdCA9IHRoaXMuc3RhdGlvbnMuZmluZCgocykgPT4gcy5pZCA9PT0gc3RhdGlvbklkKTtcbiAgICBpZiAoIXN0IHx8IHN0Lmhhc0RhbSB8fCB0aGlzLmludmVudG9yeS5raXRzIDwgMSkgcmV0dXJuO1xuXG4gICAgdGhpcy5pbnZlbnRvcnkua2l0cyAtPSAxO1xuICAgIHN0Lmhhc0RhbSA9IHRydWU7XG4gICAgdGhpcy5zY29yZSArPSA4MDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2RlcGxveScsIDAuNyk7XG5cbiAgICBjb25zdCBiYWRnZSA9IHRoaXMuc3RhdGlvbkJhZGdlcy5nZXQoc3QuaWQpO1xuICAgIGlmIChiYWRnZSkge1xuICAgICAgYmFkZ2UuZGFtU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHN0LnggKyAyOCwgc3QueSArIDE4LCAnZmlsdHJhdGlvbl9kYW0nKVxuICAgICAgICAuc2V0U2NhbGUoMC4yOClcbiAgICAgICAgLnNldERlcHRoKDUwKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnNob3dUb2FzdChgRmlsdHJhdGlvbiBEYW0gaW5zdGFsbGVkIGF0ICR7c3QubmFtZX0hIERvd25zdHJlYW0gcnVub2ZmIGN1dCBieSA3MCUuYCwgJ2dvb2QnKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckhlbGljb3B0ZXJEcm9wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmhlbGlBY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLmhlbGlBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuaGVsaVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmhlbGlEcm9wcGVkID0gZmFsc2U7XG4gICAgdGhpcy5oZWxpU3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5oZWxpU3ByaXRlLnNldFBvc2l0aW9uKEhFTElQQURfUE9TLnggLSA1MjAsIEhFTElQQURfUE9TLnkgLSAyNjApO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnaGVsaScsIDAuNSk7XG4gICAgdGhpcy51aS5zaG93VG9hc3QoJ1N1cHBseSBIZWxpY29wdGVyIGluYm91bmQgd2l0aCBjaGVtaWNhbCAmIGVxdWlwbWVudCBiYXRjaCEnLCAnaW5mbycpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcm9wU3VwcGx5QmF0Y2goKTogdm9pZCB7XG4gICAgLy8gQXV0by1jb2xsZWN0ZWQgcGFkIHNoaXBtZW50XG4gICAgdGhpcy5pbnZlbnRvcnkuYmFzZSArPSA1NTtcbiAgICB0aGlzLmludmVudG9yeS5hY2lkICs9IDQ1O1xuICAgIHRoaXMuaW52ZW50b3J5LnByZWNpcCArPSA0NTtcbiAgICB0aGlzLmludmVudG9yeS5raXRzICs9IDE7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjcmF0ZScsIDAuNik7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChIRUxJUEFEX1BPUy54LCBIRUxJUEFEX1BPUy55IC0gMzAsICcrNTUgTmFPSCAvICs0NSBIXHUyMDgyU09cdTIwODQgLyArMSBLaXQnLCAnIzVlZWFkNCcpO1xuXG4gICAgLy8gU3Bhd24gMS0yIGRyaWZ0ZWQgLyBtaXNwbGFjZWQgY3JhdGVzIG9uIHRoZSByaXZlcmJhbmsvZWRkeSBmb3IgdGhlIE92ZXJoZWFkIFdpbmNoIENyYW5lIVxuICAgIGNvbnN0IGV4aXN0aW5nRHJpZnRlZCA9IHRoaXMuY3JhdGVzLmZpbHRlcigoYykgPT4gYy5kYXRhLmRyaWZ0ZWQpLmxlbmd0aDtcbiAgICBpZiAoZXhpc3RpbmdEcmlmdGVkIDwgMykge1xuICAgICAgY29uc3QgZHJpZnRTcG90cyA9IFtcbiAgICAgICAgeyB4OiA5MzAsIHk6IDQxMCB9LFxuICAgICAgICB7IHg6IDEwODUsIHk6IDQ3MCB9LFxuICAgICAgICB7IHg6IDg2MCwgeTogNTA1IH0sXG4gICAgICAgIHsgeDogMTE4NSwgeTogNTI1IH0sXG4gICAgICBdO1xuICAgICAgY29uc3Qgc3BvdCA9IGRyaWZ0U3BvdHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogZHJpZnRTcG90cy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IGppdHRlclggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MDtcbiAgICAgIGNvbnN0IGppdHRlclkgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMDtcbiAgICAgIHRoaXMuc3Bhd25EcmlmdGVkQ3JhdGUoc3BvdC54ICsgaml0dGVyWCwgc3BvdC55ICsgaml0dGVyWSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRyaWZ0ZWRDcmF0ZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlkID0gdGhpcy5uZXh0Q3JhdGVJZCsrO1xuICAgIGNvbnN0IGJvbnVzS2l0ID0gTWF0aC5yYW5kb20oKSA8IDAuNDUgPyAxIDogMDtcbiAgICBjb25zdCBkYXRhOiBDcmF0ZURhdGEgPSB7XG4gICAgICBpZCxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgZHJpZnRlZDogdHJ1ZSxcbiAgICAgIGhhdWxpbmc6IGZhbHNlLFxuICAgICAgaGF1bFByb2dyZXNzOiAwLFxuICAgICAgY29udGVudHM6IHsgYmFzZTogNDAsIGFjaWQ6IDM1LCBwcmVjaXA6IDM1LCBraXRzOiBib251c0tpdCB9LFxuICAgICAgbGFiZWw6IGJvbnVzS2l0ID8gJytDaGVtICYgS2l0JyA6ICcrMTEwIG1vbCBDaGVtJyxcbiAgICB9O1xuXG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHgsIHksIDI2LCAweGZiYmYyNCwgMC4yKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhmYmJmMjQsIDAuOTUpXG4gICAgICAuc2V0RGVwdGgoNTgpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwgJ3N1cHBseV9jcmF0ZScpXG4gICAgICAuc2V0U2NhbGUoMC4yMilcbiAgICAgIC5zZXREZXB0aCg2MClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSArIDI0LCAnSEFVTCBDUkFURScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjNjNycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyM3ODM1MGYnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg2Mik7XG5cbiAgICBjb25zdCB2aXN1YWw6IENyYXRlVmlzdWFsID0geyBkYXRhLCBzcHJpdGUsIHJpbmcsIGxhYmVsIH07XG4gICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRIYXVsQ3JhdGUodmlzdWFsKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY3JhdGVzLnB1c2godmlzdWFsKTtcbiAgICB0aGlzLnVpLnNob3dUb2FzdCgnTWlzcGxhY2VkIGNyYXRlIGRyaWZ0ZWQgaW50byB0aGUgcml2ZXIhIENsaWNrIGl0IG9yIHVzZSB0aGUgV2luY2ggQ3JhbmUuJywgJ3dhcm4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoYXVsTmV4dE1pc3BsYWNlZENyYXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUhhdWxDcmF0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmNyYXRlcy5maW5kKChjKSA9PiBjLmRhdGEuZHJpZnRlZCAmJiAhYy5kYXRhLmhhdWxpbmcpO1xuICAgIGlmIChuZXh0KSB7XG4gICAgICB0aGlzLnN0YXJ0SGF1bENyYXRlKG5leHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRIYXVsQ3JhdGUoY3JhdGU6IENyYXRlVmlzdWFsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlSGF1bENyYXRlIHx8IGNyYXRlLmRhdGEuaGF1bGluZykgcmV0dXJuO1xuICAgIGNyYXRlLmRhdGEuaGF1bGluZyA9IHRydWU7XG4gICAgY3JhdGUuZGF0YS5oYXVsUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuYWN0aXZlSGF1bENyYXRlID0gY3JhdGU7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd3aW5jaCcsIDAuNjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDcxYTIxJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyMCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTUwMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIFVwZGF0ZSBhbmltYXRlZCByaXZlciBmbG93IHN0cmVha3MgYWx3YXlzIChrZWVwcyB0aXRsZSBzY3JlZW4gYWxpdmUhKVxuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dTdHJlYWtzKSB7XG4gICAgICBmLnQgKz0gZi5zcGVlZCAqIGR0O1xuICAgICAgaWYgKGYudCA+IDEpIGYudCAtPSAxO1xuICAgIH1cblxuICAgIC8vIFNwYXduIHN0YWduYW50IGRhbmdlciBmb2FtIGJ1YmJsZXMgb24gc3RyZXNzZWQvZGFuZ2VyIHN0YXRpb25zXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnN0YXRpb25zKSB7XG4gICAgICBpZiAoc3QucmVnaW9uID09PSAnZGVsdGEnICYmICF0aGlzLmRlbHRhVW5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHN0LmhlYWx0aCA8IDQ1ICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIChzdC5oZWFsdGggPCAzMCA/IDcuNSA6IDMuMikpIHtcbiAgICAgICAgdGhpcy5mb2FtQnViYmxlcy5wdXNoKHtcbiAgICAgICAgICB4OiBzdC54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzYsXG4gICAgICAgICAgeTogc3QueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ0LFxuICAgICAgICAgIHI6IDMgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAwLjksXG4gICAgICAgICAgc3RhdGlvbklkOiBzdC5pZCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICAvLyBBbHNvIHNwYXduIGNyaXNwIHdoaXRlIG94eWdlbiBidWJibGVzIGFyb3VuZCBhZXJhdGlvbiB0dXJiaW5lc1xuICAgICAgaWYgKHN0LnR1cmJpbmVzID4gMCAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiA0ICogc3QudHVyYmluZXMpIHtcbiAgICAgICAgdGhpcy5mb2FtQnViYmxlcy5wdXNoKHtcbiAgICAgICAgICB4OiBzdC54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjQsXG4gICAgICAgICAgeTogc3QueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM0LFxuICAgICAgICAgIHI6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjg1LFxuICAgICAgICAgIHN0YXRpb25JZDogJ2FlcmF0aW9uJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZm9hbUJ1YmJsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmZvYW1CdWJibGVzW2ldO1xuICAgICAgYi5saWZlICs9IGR0O1xuICAgICAgYi55IC09IGR0ICogMTA7XG4gICAgICBpZiAoYi5saWZlID49IGIubWF4TGlmZSkge1xuICAgICAgICB0aGlzLmZvYW1CdWJibGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZW5kZXJEeW5hbWljUml2ZXIoKTtcbiAgICAgIHRoaXMucmVuZGVyU3RhdGlvbkluZGljYXRvcnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBLZXlib2FyZCBjYW1lcmEgcGFubmluZ1xuICAgIGNvbnN0IHBhblNwZWVkID0gNDgwICogZHQ7XG4gICAgaWYgKHRoaXMua2V5cykge1xuICAgICAgaWYgKHRoaXMua2V5cy5BLmlzRG93biB8fCB0aGlzLmtleXMuTEVGVC5pc0Rvd24pIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggLT0gcGFuU3BlZWQ7XG4gICAgICBpZiAodGhpcy5rZXlzLkQuaXNEb3duIHx8IHRoaXMua2V5cy5SSUdIVC5pc0Rvd24pIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggKz0gcGFuU3BlZWQ7XG4gICAgICBpZiAodGhpcy5rZXlzLlcuaXNEb3duIHx8IHRoaXMua2V5cy5VUC5pc0Rvd24pIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFkgLT0gcGFuU3BlZWQ7XG4gICAgICBpZiAodGhpcy5rZXlzLlMuaXNEb3duIHx8IHRoaXMua2V5cy5ET1dOLmlzRG93bikgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWSArPSBwYW5TcGVlZDtcbiAgICB9XG5cbiAgICAvLyAxLiBTdGVwIGVudmlyb25tZW50YWwgY2hlbWlzdHJ5ICYgZG93bnN0cmVhbSBmbG93XG4gICAgY29uc3QgeyBuZXdseVN0YWJpbGl6ZWQsIGRhbmdlckFsZXJ0cyB9ID0gc3RlcFdhdGVyc2hlZFNpbXVsYXRpb24oXG4gICAgICB0aGlzLnN0YXRpb25zLFxuICAgICAgZHQsXG4gICAgICB0aGlzLmRlbHRhVW5sb2NrZWRcbiAgICApO1xuXG4gICAgZm9yIChjb25zdCBzdCBvZiBuZXdseVN0YWJpbGl6ZWQpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdGFiaWxpemVkJywgMC43NSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN0LngsIHN0LnkgLSAzOCwgYCR7c3QubmFtZX0gU1RBQklMSVpFRCEgKzI1MGAsICcjMzRkMzk5Jyk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgJHtzdC5uYW1lfSBzdGFiaWxpemVkIGluIGhlYWx0aHkgd2F0ZXIgdGFyZ2V0cyFgLCAnZ29vZCcpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3Qgc3Qgb2YgZGFuZ2VyQWxlcnRzKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsZXJ0JywgMC40NSk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgREFOR0VSOiAke3N0Lm5hbWV9IHdhdGVyIHF1YWxpdHkgY3JpdGljYWwgXHUyMDE0IGZvYW0gYnVpbGRpbmchYCwgJ2RhbmdlcicpO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIFZhbGxleSAtPiBEZWx0YSBSZWdpb24gdW5sb2NrICYgVmljdG9yeSAvIENvbGxhcHNlXG4gICAgY29uc3QgdmFsbGV5U3RhdGlvbnMgPSB0aGlzLnN0YXRpb25zLmZpbHRlcigocykgPT4gcy5yZWdpb24gPT09ICd2YWxsZXknKTtcbiAgICBjb25zdCBkZWx0YVN0YXRpb25zID0gdGhpcy5zdGF0aW9ucy5maWx0ZXIoKHMpID0+IHMucmVnaW9uID09PSAnZGVsdGEnKTtcblxuICAgIGlmICghdGhpcy5kZWx0YVVubG9ja2VkICYmIHZhbGxleVN0YXRpb25zLmV2ZXJ5KChzKSA9PiBzLnN0YWJpbGl6ZWQpKSB7XG4gICAgICB0aGlzLnVubG9ja0RlbHRhUmVnaW9uKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmRlbHRhVW5sb2NrZWQgJiYgdmFsbGV5U3RhdGlvbnMuZXZlcnkoKHMpID0+IHMuc3RhYmlsaXplZCkgJiYgZGVsdGFTdGF0aW9ucy5ldmVyeSgocykgPT4gcy5zdGFiaWxpemVkKSkge1xuICAgICAgdGhpcy5maW5pc2hHYW1lKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGFjdGl2ZVN0YXRpb25zID0gdGhpcy5kZWx0YVVubG9ja2VkID8gdGhpcy5zdGF0aW9ucyA6IHZhbGxleVN0YXRpb25zO1xuICAgIGNvbnN0IGF2Z0hlYWx0aCA9IGFjdGl2ZVN0YXRpb25zLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyBzLmhlYWx0aCwgMCkgLyBhY3RpdmVTdGF0aW9ucy5sZW5ndGg7XG4gICAgdGhpcy53YXRlcnNoZWRIZWFsdGggPSBNYXRoLnJvdW5kKGF2Z0hlYWx0aCk7XG5cbiAgICBpZiAodGhpcy53YXRlcnNoZWRIZWFsdGggPD0gMTQpIHtcbiAgICAgIHRoaXMuY29sbGFwc2VUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmNvbGxhcHNlVGltZXIgPj0gOCkge1xuICAgICAgICB0aGlzLmZpbmlzaEdhbWUoZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29sbGFwc2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY29sbGFwc2VUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyAzLiBVcGRhdGUgYWN0aXZlIGNoZW1pY2FsIHJlc3BvbnNlIGJvYXRzXG4gICAgdGhpcy51cGRhdGVCb2F0cyhkdCk7XG5cbiAgICAvLyA0LiBUaW1lZCBTdXBwbHkgSGVsaWNvcHRlciBkZWxpdmVyeVxuICAgIHRoaXMuaGVsaVRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmhlbGlUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmhlbGlUaW1lciA9IDE4O1xuICAgICAgdGhpcy50cmlnZ2VySGVsaWNvcHRlckRyb3AoKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVIZWxpY29wdGVyKGR0KTtcblxuICAgIC8vIDUuIFVwZGF0ZSBPdmVyaGVhZCBXaW5jaCBDcmFuZSBncmFwcGxpbmcgY2FibGUgJiBjcmF0ZSBoYXVsaW5nXG4gICAgdGhpcy51cGRhdGVXaW5jaENyYW5lKGR0KTtcblxuICAgIC8vIDYuIFJlbmRlciByaXZlciB3YXRlci1jb2xvciBoZWFsdGggZ3JhZGllbnRzLCBmb2FtLCBhbmQgYmFkZ2VzXG4gICAgdGhpcy5yZW5kZXJEeW5hbWljUml2ZXIoKTtcbiAgICB0aGlzLnJlbmRlclN0YXRpb25JbmRpY2F0b3JzKCk7XG5cbiAgICB0aGlzLnVpU3luY0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLnVpU3luY0FjY3VtID49IDAuMTQpIHtcbiAgICAgIHRoaXMudWlTeW5jQWNjdW0gPSAwO1xuICAgICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCb2F0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlQm9hdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmFjdGl2ZUJvYXRzW2ldO1xuICAgICAgYi5wcm9ncmVzcyArPSBkdCAvIGIuZHVyYXRpb247XG5cbiAgICAgIGlmICghYi5kZWxpdmVyZWQpIHtcbiAgICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIGIucHJvZ3Jlc3MpO1xuICAgICAgICBjb25zdCBlYXNlID0gdCAqICgyIC0gdCk7XG4gICAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDggKyBpKSAqIDM7XG4gICAgICAgIGIuc3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihiLnN0YXJ0WCwgYi50YXJnZXRYLCBlYXNlKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIoYi5zdGFydFksIGIudGFyZ2V0WSwgZWFzZSkgKyBib2JcbiAgICAgICAgKTtcblxuICAgICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgICAgYi5kZWxpdmVyZWQgPSB0cnVlO1xuICAgICAgICAgIGIucHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0aW9ucy5maW5kKChzKSA9PiBzLmlkID09PSBiLnRhcmdldFN0YXRpb25JZCk7XG4gICAgICAgICAgaWYgKHN0KSB7XG4gICAgICAgICAgICBjb25zdCBvdXRjb21lID0gYXBwbHlTdG9pY2hpb21ldHJpY0Rvc2Uoc3QsIGIucmVhZ2VudCwgYi5kb3NlTW9sKTtcbiAgICAgICAgICAgIHRoaXMudG90YWxEb3NlcyArPSAxO1xuICAgICAgICAgICAgaWYgKG91dGNvbWUucXVhbGl0eSA9PT0gJ29wdGltYWwnKSB0aGlzLm9wdGltYWxEb3NlcyArPSAxO1xuICAgICAgICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgKyBvdXRjb21lLnNjb3JlRGVsdGEpO1xuXG4gICAgICAgICAgICBjb25zdCB0b25lID1cbiAgICAgICAgICAgICAgb3V0Y29tZS5xdWFsaXR5ID09PSAnb3B0aW1hbCdcbiAgICAgICAgICAgICAgICA/ICdnb29kJ1xuICAgICAgICAgICAgICAgIDogb3V0Y29tZS5xdWFsaXR5ID09PSAndW5kZXJkb3NlJ1xuICAgICAgICAgICAgICAgID8gJ3dhcm4nXG4gICAgICAgICAgICAgICAgOiAnZGFuZ2VyJztcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSh0b25lID09PSAnZGFuZ2VyJyA/ICdvdmVyZG9zZScgOiAnZG9zZScsIDAuNzIpO1xuICAgICAgICAgICAgdGhpcy51aS5zaG93VG9hc3Qob3V0Y29tZS5tZXNzYWdlLCB0b25lKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgICAgIHN0LngsXG4gICAgICAgICAgICAgIHN0LnkgLSAyNixcbiAgICAgICAgICAgICAgb3V0Y29tZS5xdWFsaXR5ID09PSAnb3B0aW1hbCdcbiAgICAgICAgICAgICAgICA/ICdPUFRJTUFMIERPU0UhJ1xuICAgICAgICAgICAgICAgIDogb3V0Y29tZS5xdWFsaXR5ID09PSAndW5kZXJkb3NlJ1xuICAgICAgICAgICAgICAgID8gJ1VOREVSLURPU0VEJ1xuICAgICAgICAgICAgICAgIDogJ09WRVItRE9TRUQhJyxcbiAgICAgICAgICAgICAgdG9uZSA9PT0gJ2dvb2QnID8gJyMzNGQzOTknIDogdG9uZSA9PT0gJ3dhcm4nID8gJyNmYmJmMjQnIDogJyNmODcxNzEnXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGYWRlIG91dCBhZnRlciBkb3Npbmcgc3ByYXkgY29tcGxldGVzXG4gICAgICAgIGIuc3ByaXRlLnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSBiLnByb2dyZXNzICogMS40KSk7XG4gICAgICAgIGlmIChiLnByb2dyZXNzID49IDAuNzUpIHtcbiAgICAgICAgICBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5hY3RpdmVCb2F0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhlbGljb3B0ZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5oZWxpQWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5oZWxpUHJvZ3Jlc3MgKz0gZHQgKiAwLjI0O1xuICAgIGNvbnN0IHQgPSB0aGlzLmhlbGlQcm9ncmVzcztcblxuICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoSEVMSVBBRF9QT1MueCAtIDU2MCwgSEVMSVBBRF9QT1MueCArIDY4MCwgdCk7XG4gICAgY29uc3QgeSA9IEhFTElQQURfUE9TLnkgLSAxNjAgKyBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAxMTA7XG4gICAgdGhpcy5oZWxpU3ByaXRlLnNldFBvc2l0aW9uKHgsIHkpO1xuXG4gICAgaWYgKCF0aGlzLmhlbGlEcm9wcGVkICYmIHQgPj0gMC40Nikge1xuICAgICAgdGhpcy5oZWxpRHJvcHBlZCA9IHRydWU7XG4gICAgICB0aGlzLmRyb3BTdXBwbHlCYXRjaCgpO1xuICAgIH1cblxuICAgIGlmICh0ID49IDEpIHtcbiAgICAgIHRoaXMuaGVsaUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5oZWxpU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2luY2hDcmFuZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jYWJsZUdmeC5jbGVhcigpO1xuXG4gICAgLy8gR2VudGxlIGJvYmJpbmcgb24gZHJpZnRlZCBjcmF0ZXNcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcmF0ZXMpIHtcbiAgICAgIGlmICghYy5kYXRhLmhhdWxpbmcpIHtcbiAgICAgICAgYy5zcHJpdGUueSA9IGMuZGF0YS55ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy41ICsgYy5kYXRhLmlkKSAqIDM7XG4gICAgICAgIGMucmluZy5zZXRTY2FsZSgxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNC41KSAqIDAuMDgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5hY3RpdmVIYXVsQ3JhdGUpIHJldHVybjtcblxuICAgIGNvbnN0IGNyYXRlID0gdGhpcy5hY3RpdmVIYXVsQ3JhdGU7XG4gICAgY3JhdGUuZGF0YS5oYXVsUHJvZ3Jlc3MgKz0gZHQgKiAwLjg1O1xuICAgIGNvbnN0IHAgPSBjcmF0ZS5kYXRhLmhhdWxQcm9ncmVzcztcblxuICAgIGNvbnN0IHRpcFggPSBDUkFORV9QT1MueCArIDM2O1xuICAgIGNvbnN0IHRpcFkgPSBDUkFORV9QT1MueSAtIDc4O1xuXG4gICAgbGV0IGhvb2tYID0gY3JhdGUuZGF0YS54O1xuICAgIGxldCBob29rWSA9IGNyYXRlLmRhdGEueTtcblxuICAgIGlmIChwIDwgMC4zNSkge1xuICAgICAgLy8gUGhhc2UgMTogR3JhcHBsaW5nIGNhYmxlIGV4dGVuZHMgZnJvbSBjcmFuZSBib29tIHRpcCB0byBjcmF0ZVxuICAgICAgY29uc3QgdCA9IHAgLyAwLjM1O1xuICAgICAgaG9va1ggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGlwWCwgY3JhdGUuZGF0YS54LCB0KTtcbiAgICAgIGhvb2tZID0gUGhhc2VyLk1hdGguTGluZWFyKHRpcFksIGNyYXRlLmRhdGEueSwgdCk7XG4gICAgfSBlbHNlIGlmIChwIDwgMS4wKSB7XG4gICAgICAvLyBQaGFzZSAyOiBSZWVsIGNyYXRlIGJhY2sgdG8gY3JhbmUgZG9ja1xuICAgICAgY29uc3QgdCA9IChwIC0gMC4zNSkgLyAwLjY1O1xuICAgICAgaG9va1ggPSBQaGFzZXIuTWF0aC5MaW5lYXIoY3JhdGUuZGF0YS54LCBDUkFORV9QT1MueCArIDEyLCB0KTtcbiAgICAgIGhvb2tZID0gUGhhc2VyLk1hdGguTGluZWFyKGNyYXRlLmRhdGEueSwgQ1JBTkVfUE9TLnkgKyA4LCB0KTtcbiAgICAgIGNyYXRlLnNwcml0ZS5zZXRQb3NpdGlvbihob29rWCwgaG9va1kpO1xuICAgICAgY3JhdGUucmluZy5zZXRQb3NpdGlvbihob29rWCwgaG9va1kpO1xuICAgICAgY3JhdGUubGFiZWwuc2V0UG9zaXRpb24oaG9va1gsIGhvb2tZICsgMjQpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDcmF0ZSByZWNvdmVyZWQhXG4gICAgICBjb25zdCBjID0gY3JhdGUuZGF0YS5jb250ZW50cztcbiAgICAgIHRoaXMuaW52ZW50b3J5LmJhc2UgKz0gYy5iYXNlID8/IDA7XG4gICAgICB0aGlzLmludmVudG9yeS5hY2lkICs9IGMuYWNpZCA/PyAwO1xuICAgICAgdGhpcy5pbnZlbnRvcnkucHJlY2lwICs9IGMucHJlY2lwID8/IDA7XG4gICAgICB0aGlzLmludmVudG9yeS5raXRzICs9IGMua2l0cyA/PyAwO1xuICAgICAgdGhpcy5zY29yZSArPSA3NTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY3JhdGUnLCAwLjcyKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoQ1JBTkVfUE9TLngsIENSQU5FX1BPUy55IC0gMzYsIGBSRUNPVkVSRUQgJHtjcmF0ZS5kYXRhLmxhYmVsfSEgKzc1YCwgJyNmZGU2OGEnKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBXaW5jaCBDcmFuZSByZWNvdmVyZWQgZHJpZnRlZCBjcmF0ZSAoJHtjcmF0ZS5kYXRhLmxhYmVsfSkhYCwgJ2dvb2QnKTtcblxuICAgICAgY3JhdGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGNyYXRlLnJpbmcuZGVzdHJveSgpO1xuICAgICAgY3JhdGUubGFiZWwuZGVzdHJveSgpO1xuICAgICAgY29uc3QgaWR4ID0gdGhpcy5jcmF0ZXMuaW5kZXhPZihjcmF0ZSk7XG4gICAgICBpZiAoaWR4ID49IDApIHRoaXMuY3JhdGVzLnNwbGljZShpZHgsIDEpO1xuICAgICAgdGhpcy5hY3RpdmVIYXVsQ3JhdGUgPSBudWxsO1xuICAgICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRHJhdyB0YXV0IHN0ZWVsIGdyYXBwbGluZyBjYWJsZSArIGdyYXBwbGUgY2xhd1xuICAgIHRoaXMuY2FibGVHZngubGluZVN0eWxlKDMsIDB4MWUyOTNiLCAwLjk1KTtcbiAgICB0aGlzLmNhYmxlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuY2FibGVHZngubW92ZVRvKHRpcFgsIHRpcFkpO1xuICAgIHRoaXMuY2FibGVHZngubGluZVRvKGhvb2tYLCBob29rWSk7XG4gICAgdGhpcy5jYWJsZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICB0aGlzLmNhYmxlR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmJiZjI0LCAwLjk1KTtcbiAgICB0aGlzLmNhYmxlR2Z4LnN0cm9rZUNpcmNsZShob29rWCwgaG9va1ksIDcpO1xuICAgIHRoaXMuY2FibGVHZnguZmlsbFN0eWxlKDB4ZjU5ZTBiLCAxKTtcbiAgICB0aGlzLmNhYmxlR2Z4LmZpbGxDaXJjbGUoaG9va1gsIGhvb2tZLCA0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY1JpdmVyKCk6IHZvaWQge1xuICAgIHRoaXMucml2ZXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBieUlkID0gbmV3IE1hcCh0aGlzLnN0YXRpb25zLm1hcCgocykgPT4gW3MuaWQsIHNdKSk7XG5cbiAgICAvLyAxLiBFYXJ0aGVuIGJhbmtzIHVuZGVybmVhdGggcml2ZXIgY2hhbm5lbFxuICAgIGZvciAoY29uc3Qgc2VnIG9mIHRoaXMucml2ZXJTZWdtZW50cykge1xuICAgICAgaWYgKHNlZy5yZWdpb24gPT09ICdkZWx0YScgJiYgIXRoaXMuZGVsdGFVbmxvY2tlZCkgY29udGludWU7XG4gICAgICB0aGlzLnJpdmVyR2Z4LmxpbmVTdHlsZShzZWcud2lkdGggKyAyNCwgMHg2YjVjNDMsIDAuOSk7XG4gICAgICB0aGlzLnJpdmVyR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5yaXZlckdmeC5tb3ZlVG8oc2VnLngxLCBzZWcueTEpO1xuICAgICAgdGhpcy5yaXZlckdmeC5saW5lVG8oc2VnLngyLCBzZWcueTIpO1xuICAgICAgdGhpcy5yaXZlckdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB0aGlzLnJpdmVyR2Z4LmZpbGxTdHlsZSgweDZiNWM0MywgMC45KTtcbiAgICAgIHRoaXMucml2ZXJHZnguZmlsbENpcmNsZShzZWcueDEsIHNlZy55MSwgKHNlZy53aWR0aCArIDI0KSAqIDAuNSk7XG4gICAgICB0aGlzLnJpdmVyR2Z4LmZpbGxDaXJjbGUoc2VnLngyLCBzZWcueTIsIChzZWcud2lkdGggKyAyNCkgKiAwLjUpO1xuICAgIH1cblxuICAgIC8vIDIuIER5bmFtaWMgaGVhbHRoLWNvbG9yZWQgcml2ZXIgd2F0ZXIgc2VnbWVudHNcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiB0aGlzLnJpdmVyU2VnbWVudHMpIHtcbiAgICAgIGlmIChzZWcucmVnaW9uID09PSAnZGVsdGEnICYmICF0aGlzLmRlbHRhVW5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZnJvbVN0ID0gYnlJZC5nZXQoc2VnLmZyb21JZCk7XG4gICAgICBjb25zdCB0b1N0ID0gYnlJZC5nZXQoc2VnLnRvSWQpO1xuICAgICAgY29uc3QgYXZnSCA9IGZyb21TdCAmJiB0b1N0ID8gKGZyb21TdC5oZWFsdGggKyB0b1N0LmhlYWx0aCkgKiAwLjUgOiA1MDtcbiAgICAgIGNvbnN0IHdhdGVyQ29sb3IgPSBnZXRXYXRlckNvbG9ySGV4KGF2Z0gpO1xuXG4gICAgICB0aGlzLnJpdmVyR2Z4LmxpbmVTdHlsZShzZWcud2lkdGgsIHdhdGVyQ29sb3IsIDAuOTcpO1xuICAgICAgdGhpcy5yaXZlckdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMucml2ZXJHZngubW92ZVRvKHNlZy54MSwgc2VnLnkxKTtcbiAgICAgIHRoaXMucml2ZXJHZngubGluZVRvKHNlZy54Miwgc2VnLnkyKTtcbiAgICAgIHRoaXMucml2ZXJHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICB0aGlzLnJpdmVyR2Z4LmZpbGxTdHlsZSh3YXRlckNvbG9yLCAwLjk3KTtcbiAgICAgIHRoaXMucml2ZXJHZnguZmlsbENpcmNsZShzZWcueDEsIHNlZy55MSwgc2VnLndpZHRoICogMC41KTtcbiAgICAgIHRoaXMucml2ZXJHZnguZmlsbENpcmNsZShzZWcueDIsIHNlZy55Miwgc2VnLndpZHRoICogMC41KTtcbiAgICB9XG5cbiAgICAvLyAzLiBBbmltYXRlZCB3YXRlciBjdXJyZW50IHN0cmVha3NcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbG93U3RyZWFrcykge1xuICAgICAgY29uc3Qgc2VnID0gdGhpcy5yaXZlclNlZ21lbnRzW2Yuc2VnSWR4XTtcbiAgICAgIGlmICghc2VnIHx8IChzZWcucmVnaW9uID09PSAnZGVsdGEnICYmICF0aGlzLmRlbHRhVW5sb2NrZWQpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gc2VnLngyIC0gc2VnLngxO1xuICAgICAgY29uc3QgZHkgPSBzZWcueTIgLSBzZWcueTE7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIGNvbnN0IG54ID0gLWR5IC8gbGVuO1xuICAgICAgY29uc3QgbnkgPSBkeCAvIGxlbjtcblxuICAgICAgY29uc3QgdDEgPSBmLnQ7XG4gICAgICBjb25zdCB0MiA9IE1hdGgubWluKDEsIGYudCArIGYubGVuZ3RoKTtcbiAgICAgIGNvbnN0IG9mZiA9IGYub2Zmc2V0ICogc2VnLndpZHRoICogMC42O1xuICAgICAgY29uc3Qgc3gxID0gc2VnLngxICsgZHggKiB0MSArIG54ICogb2ZmO1xuICAgICAgY29uc3Qgc3kxID0gc2VnLnkxICsgZHkgKiB0MSArIG55ICogb2ZmO1xuICAgICAgY29uc3Qgc3gyID0gc2VnLngxICsgZHggKiB0MiArIG54ICogb2ZmO1xuICAgICAgY29uc3Qgc3kyID0gc2VnLnkxICsgZHkgKiB0MiArIG55ICogb2ZmO1xuXG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjM0KTtcbiAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyhzeDEsIHN5MSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhzeDIsIHN5Mik7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBTdGFnbmFudCBkYW5nZXIgZm9hbSBidWJibGVzICYgYWVyYXRpb24gb3h5Z2VuIGJ1YmJsZXNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5mb2FtQnViYmxlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbigoYi5saWZlIC8gYi5tYXhMaWZlKSAqIE1hdGguUEkpICogMC44NTtcbiAgICAgIGlmIChiLnN0YXRpb25JZCA9PT0gJ2FlcmF0aW9uJykge1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGUwZjJmZSwgYWxwaGEpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoYi54LCBiLnksIGIucik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTdGFnbmFudCBtdXJreSBmb2FtIGJ1YmJsZVxuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGQ2Y2NhOSwgYWxwaGEpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoYi54LCBiLnksIGIucik7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDEuMiwgMHg3YzZmNTIsIGFscGhhKTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoYi54LCBiLnksIGIucik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0aW9uSW5kaWNhdG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA1LjIpICogMC4wODtcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhdGlvbnMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuc3RhdGlvbkJhZGdlcy5nZXQoc3QuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB2aXNpYmxlID0gc3QucmVnaW9uID09PSAndmFsbGV5JyB8fCB0aGlzLmRlbHRhVW5sb2NrZWQ7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICB2aXMucmluZy5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgICAgdmlzLmh1Yi5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgICAgaWYgKCF2aXNpYmxlKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBzdC5pZCA9PT0gdGhpcy5zZWxlY3RlZFN0YXRpb25JZDtcbiAgICAgIGNvbnN0IGJhZGdlQ29sb3JIZXggPSBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKFxuICAgICAgICBzdC5zdGFiaWxpemVkID8gJyMzNGQzOTknIDogZ2V0SGVhbHRoQmFkZ2VDb2xvcihzdC5oZWFsdGgpXG4gICAgICApLmNvbG9yO1xuXG4gICAgICB2aXMucmluZy5zZXRTdHJva2VTdHlsZShzZWxlY3RlZCA/IDQuNSA6IDIuOCwgc2VsZWN0ZWQgPyAweGZmZmZmZiA6IGJhZGdlQ29sb3JIZXgsIDAuOTUpO1xuICAgICAgdmlzLnJpbmcuc2V0RmlsbFN0eWxlKGJhZGdlQ29sb3JIZXgsIHN0LmhlYWx0aCA8IDQwID8gMC4yNSA6IDAuMTIpO1xuICAgICAgdmlzLnJpbmcuc2V0U2NhbGUoc3QuaGVhbHRoIDwgNDAgfHwgc2VsZWN0ZWQgPyBwdWxzZSA6IDEpO1xuXG4gICAgICB2aXMuYmFkZ2VCZy5zZXRTdHJva2VTdHlsZShzZWxlY3RlZCA/IDIuOCA6IDEuOCwgYmFkZ2VDb2xvckhleCwgMC45NSk7XG4gICAgICB2aXMubmFtZVR4dC5zZXRUZXh0KHN0LnN0YWJpbGl6ZWQgPyBgJHtzdC5uYW1lfSBcdTI3MTNgIDogc3QubmFtZSk7XG4gICAgICB2aXMuc3RhdFR4dC5zZXRUZXh0KGBwSCAke3N0LnBhcmFtcy5waC50b0ZpeGVkKDEpfSB8ICR7c3QuaGVhbHRofSVgKTtcbiAgICAgIHZpcy5zdGF0VHh0LnNldENvbG9yKHN0LnN0YWJpbGl6ZWQgPyAnIzZlZTdiNycgOiBzdC5oZWFsdGggPCA0MCA/ICcjZmNhNWE1JyA6ICcjOTlmNmU0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hHYW1lKHZpY3Rvcnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHZpY3RvcnkgPyAndmljdG9yeScgOiAnZ2FtZW92ZXInO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlUmVjb3JkLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5zYXZlUmVjb3JkLmJlc3RTY29yZSA9IE1hdGgucm91bmQodGhpcy5zY29yZSk7XG4gICAgICBwZXJzaXN0U2F2ZVJlY29yZCh0aGlzLnNhdmVSZWNvcmQpO1xuICAgIH1cbiAgICBjb25zdCBhY2N1cmFjeSA9IHRoaXMudG90YWxEb3NlcyA+IDAgPyAodGhpcy5vcHRpbWFsRG9zZXMgLyB0aGlzLnRvdGFsRG9zZXMpICogMTAwIDogMTAwO1xuICAgIHRoaXMudWkuc2hvd0VuZFN1bW1hcnkodmljdG9yeSwgdGhpcy5zY29yZSwgYWNjdXJhY3ksIHRoaXMuc2F2ZVJlY29yZC5iZXN0U2NvcmUpO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKHRoaXMuc2NyZWVuKTtcbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdGFiaWxpemVkJywgMC45KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdvdmVyZG9zZScsIDAuOCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldE1pc3BsYWNlZENyYXRlQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5jcmF0ZXMuZmlsdGVyKChjKSA9PiBjLmRhdGEuZHJpZnRlZCkubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3BsYWNlZCA9IHRoaXMuZ2V0TWlzcGxhY2VkQ3JhdGVDb3VudCgpO1xuICAgIHRoaXMudWkuc3luYyhcbiAgICAgIHRoaXMuc3RhdGlvbnMsXG4gICAgICB0aGlzLmludmVudG9yeSxcbiAgICAgIHRoaXMud2F0ZXJzaGVkSGVhbHRoLFxuICAgICAgdGhpcy5zY29yZSxcbiAgICAgIHRoaXMuaGVsaVRpbWVyLFxuICAgICAgbWlzcGxhY2VkLFxuICAgICAgdGhpcy5kZWx0YVVubG9ja2VkLFxuICAgICAgdGhpcy5hY3RpdmVSZWdpb25cbiAgICApO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdkZXBsb3knXG4gIHwgJ2Rvc2UnXG4gIHwgJ292ZXJkb3NlJ1xuICB8ICdoZWxpJ1xuICB8ICd3aW5jaCdcbiAgfCAnY3JhdGUnXG4gIHwgJ3N0YWJpbGl6ZWQnXG4gIHwgJ2FsZXJ0JztcblxuY29uc3QgU0ZYX0ZJTEVTOiBSZWNvcmQ8U2Z4TmFtZSwgc3RyaW5nPiA9IHtcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIGRlcGxveTogJ2Fzc2V0cy9hdWRpby9zZnhfZGVwbG95LndhdicsXG4gIGRvc2U6ICdhc3NldHMvYXVkaW8vc2Z4X2Rvc2Uud2F2JyxcbiAgb3ZlcmRvc2U6ICdhc3NldHMvYXVkaW8vc2Z4X292ZXJkb3NlLndhdicsXG4gIGhlbGk6ICdhc3NldHMvYXVkaW8vc2Z4X2hlbGkud2F2JyxcbiAgd2luY2g6ICdhc3NldHMvYXVkaW8vc2Z4X3dpbmNoLndhdicsXG4gIGNyYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcmF0ZS53YXYnLFxuICBzdGFiaWxpemVkOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFiaWxpemVkLndhdicsXG4gIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhOYW1lLCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIFdlYkF1ZGlvIHVuYXZhaWxhYmxlXG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJnbSkge1xuICAgICAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby93YXRlcnNoZWRfdGhlbWUubXAzJyk7XG4gICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogMC4yODtcbiAgICAgIHRoaXMuYmdtID0gYXVkaW87XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTZngoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCB0aGlzLmxvYWRpbmdQcm9taXNlKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IFByb21pc2UuYWxsKFxuICAgICAgKE9iamVjdC5rZXlzKFNGWF9GSUxFUykgYXMgU2Z4TmFtZVtdKS5tYXAoYXN5bmMgKGtleSkgPT4ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHJlc3AgPSBhd2FpdCBmZXRjaChTRlhfRklMRVNba2V5XSk7XG4gICAgICAgICAgaWYgKCFyZXNwLm9rKSByZXR1cm47XG4gICAgICAgICAgY29uc3QgYXJyID0gYXdhaXQgcmVzcC5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKTtcbiAgICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gTm9uLWZhdGFsIGluIG9mZmxpbmUvaGVhZGxlc3MgY29udGV4dHNcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICApLnRoZW4oKCkgPT4ge30pO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IG11dGUgPyAwIDogMC4yODtcbiAgICAgIGlmIChtdXRlKSB7XG4gICAgICAgIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUsIHZvbHVtZSA9IDAuNjUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQobmFtZSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayByYWNlXG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgRG9zaW5nT3V0Y29tZSwgUmVhZ2VudFR5cGUsIFN0YXRpb25Db25maWcsIFN0YXRpb25TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVEFSR0VUX1BIX01JTiA9IDYuODtcbmV4cG9ydCBjb25zdCBUQVJHRVRfUEhfTUFYID0gNy40O1xuZXhwb3J0IGNvbnN0IFRBUkdFVF9QSF9JREVBTCA9IDcuMTtcbmV4cG9ydCBjb25zdCBUQVJHRVRfRE9fTUlOID0gNy4wO1xuZXhwb3J0IGNvbnN0IFRBUkdFVF9NRVRBTFNfTUFYID0gMC41O1xuZXhwb3J0IGNvbnN0IFRBUkdFVF9URU1QX01BWCA9IDIyLjA7XG5cbi8qKlxuICogV29ybGQgY29vcmRpbmF0ZSBsYXlvdXQgKGlzb21ldHJpYyByaXZlciBmbG93aW5nIE5XIC0+IFNFIHRocm91Z2ggVmFsbGV5LFxuICogdGhlbiBicmFuY2hpbmcgZWFzdC9zb3V0aGVhc3QgaW50byB0aGUgbWFzc2l2ZSB1bmxvY2thYmxlIERlbHRhIFJlZ2lvbikuXG4gKi9cbmV4cG9ydCBjb25zdCBTVEFUSU9OX0NPTkZJR1M6IFN0YXRpb25Db25maWdbXSA9IFtcbiAgLy8gPT09IFZBTExFWSBQSEFTRSAoNSBTVEFUSU9OUykgPT09XG4gIHtcbiAgICBpZDogJ2hlYWR3YXRlcnMnLFxuICAgIG5hbWU6ICdIZWFkd2F0ZXJzIFNwaWxsJyxcbiAgICByZWdpb246ICd2YWxsZXknLFxuICAgIHg6IDI2MCxcbiAgICB5OiAyMzAsXG4gICAgZmxvd1JhdGU6IDEwLFxuICAgIGRvd25zdHJlYW1JZHM6IFsnZ29yZ2UnXSxcbiAgICBpbml0aWFsOiB7IHBoOiAyLjksIGRvTGV2ZWw6IDQuOCwgbWV0YWxzOiA3LjIsIHRlbXA6IDI3LjUgfSxcbiAgICBzcGlsbFNvdXJjZTogeyBwaEJpYXM6IC0wLjA1NSwgbWV0YWxzUmF0ZTogMC4wOCwgdGVtcFJhdGU6IDAuMDYsIGRvRHJhaW46IDAuMDQgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ29yZ2UnLFxuICAgIG5hbWU6ICdVcHBlciBHb3JnZScsXG4gICAgcmVnaW9uOiAndmFsbGV5JyxcbiAgICB4OiA1NDAsXG4gICAgeTogMzU1LFxuICAgIGZsb3dSYXRlOiAxMixcbiAgICBkb3duc3RyZWFtSWRzOiBbJ3Rvd24nXSxcbiAgICBpbml0aWFsOiB7IHBoOiA0LjQsIGRvTGV2ZWw6IDUuOCwgbWV0YWxzOiA0LjYsIHRlbXA6IDI1LjAgfSxcbiAgICBzcGlsbFNvdXJjZTogeyBwaEJpYXM6IC0wLjAyLCBtZXRhbHNSYXRlOiAwLjAzLCB0ZW1wUmF0ZTogMC4wMywgZG9EcmFpbjogMC4wMiB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0b3duJyxcbiAgICBuYW1lOiAnVG93biBJbnRha2UnLFxuICAgIHJlZ2lvbjogJ3ZhbGxleScsXG4gICAgeDogODQwLFxuICAgIHk6IDQ0NSxcbiAgICBmbG93UmF0ZTogMTUsXG4gICAgZG93bnN0cmVhbUlkczogWydtYXJzaCddLFxuICAgIGluaXRpYWw6IHsgcGg6IDUuNSwgZG9MZXZlbDogNi4xLCBtZXRhbHM6IDIuOSwgdGVtcDogMjMuOCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXJzaCcsXG4gICAgbmFtZTogJ01hcnNobGFuZHMnLFxuICAgIHJlZ2lvbjogJ3ZhbGxleScsXG4gICAgeDogMTEyMCxcbiAgICB5OiA1OTAsXG4gICAgZmxvd1JhdGU6IDE4LFxuICAgIGRvd25zdHJlYW1JZHM6IFsnbW91dGgnXSxcbiAgICBpbml0aWFsOiB7IHBoOiA5LjIsIGRvTGV2ZWw6IDQuNiwgbWV0YWxzOiAyLjQsIHRlbXA6IDI0LjUgfSxcbiAgICBzcGlsbFNvdXJjZTogeyBwaEJpYXM6IDAuMDQ1LCBtZXRhbHNSYXRlOiAwLjAyNSwgdGVtcFJhdGU6IDAuMDMsIGRvRHJhaW46IDAuMDQ1IH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vdXRoJyxcbiAgICBuYW1lOiAnUml2ZXIgTW91dGgnLFxuICAgIHJlZ2lvbjogJ3ZhbGxleScsXG4gICAgeDogMTQxMCxcbiAgICB5OiA3MTAsXG4gICAgZmxvd1JhdGU6IDIwLFxuICAgIGRvd25zdHJlYW1JZHM6IFsnZXN0dWFyeV9uJywgJ3NtZWx0ZXJfY2FuYWwnXSxcbiAgICBpbml0aWFsOiB7IHBoOiA2LjEsIGRvTGV2ZWw6IDUuMiwgbWV0YWxzOiAzLjEsIHRlbXA6IDI1LjUgfSxcbiAgfSxcblxuICAvLyA9PT0gVU5MT0NLQUJMRSBERUxUQSBSRUdJT04gKDMgRVNUVUFSWSBTVEFUSU9OUykgPT09XG4gIHtcbiAgICBpZDogJ2VzdHVhcnlfbicsXG4gICAgbmFtZTogJ05vcnRoIEVzdHVhcnkgT3V0ZmFsbCcsXG4gICAgcmVnaW9uOiAnZGVsdGEnLFxuICAgIHg6IDE3OTAsXG4gICAgeTogNTIwLFxuICAgIGZsb3dSYXRlOiAyMixcbiAgICBkb3duc3RyZWFtSWRzOiBbJ2RlbHRhX3JlZWYnXSxcbiAgICBpbml0aWFsOiB7IHBoOiAxMC42LCBkb0xldmVsOiAzLjksIG1ldGFsczogNy41LCB0ZW1wOiAzMC4wIH0sXG4gICAgc3BpbGxTb3VyY2U6IHsgcGhCaWFzOiAwLjA2NSwgbWV0YWxzUmF0ZTogMC4wODUsIHRlbXBSYXRlOiAwLjA4LCBkb0RyYWluOiAwLjA1IH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NtZWx0ZXJfY2FuYWwnLFxuICAgIG5hbWU6ICdTbWVsdGVyIENhbmFsJyxcbiAgICByZWdpb246ICdkZWx0YScsXG4gICAgeDogMTgxMCxcbiAgICB5OiA4NjAsXG4gICAgZmxvd1JhdGU6IDIwLFxuICAgIGRvd25zdHJlYW1JZHM6IFsnZGVsdGFfcmVlZiddLFxuICAgIGluaXRpYWw6IHsgcGg6IDIuNSwgZG9MZXZlbDogMy42LCBtZXRhbHM6IDkuMiwgdGVtcDogMzIuNSB9LFxuICAgIHNwaWxsU291cmNlOiB7IHBoQmlhczogLTAuMDcsIG1ldGFsc1JhdGU6IDAuMDk1LCB0ZW1wUmF0ZTogMC4wOTUsIGRvRHJhaW46IDAuMDU1IH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlbHRhX3JlZWYnLFxuICAgIG5hbWU6ICdEZWx0YSBSZWVmIFNhbmN0dWFyeScsXG4gICAgcmVnaW9uOiAnZGVsdGEnLFxuICAgIHg6IDIxOTAsXG4gICAgeTogNjkwLFxuICAgIGZsb3dSYXRlOiAyNixcbiAgICBkb3duc3RyZWFtSWRzOiBbXSxcbiAgICBpbml0aWFsOiB7IHBoOiA1LjgsIGRvTGV2ZWw6IDQuOSwgbWV0YWxzOiA0LjIsIHRlbXA6IDI2LjggfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGlvbnMoKTogU3RhdGlvblN0YXRlW10ge1xuICByZXR1cm4gU1RBVElPTl9DT05GSUdTLm1hcCgoY2ZnKSA9PiB7XG4gICAgY29uc3Qgc3Q6IFN0YXRpb25TdGF0ZSA9IHtcbiAgICAgIC4uLmNmZyxcbiAgICAgIHBhcmFtczogeyAuLi5jZmcuaW5pdGlhbCB9LFxuICAgICAgaGVhbHRoOiA1MCxcbiAgICAgIHN0YWJpbGl6ZWQ6IGZhbHNlLFxuICAgICAgc3RhYmlsaXplVGltZXI6IDAsXG4gICAgICB0dXJiaW5lczogMCxcbiAgICAgIGhhc0RhbTogZmFsc2UsXG4gICAgICBzZXR0bGVkU2x1ZGdlOiAwLFxuICAgICAgc291cmNlQWN0aXZlOiBjZmcuc3BpbGxTb3VyY2UgPyAxLjAgOiAwLFxuICAgICAgYWxlcnRDb29sZG93bjogMCxcbiAgICB9O1xuICAgIHN0LmhlYWx0aCA9IGNvbXB1dGVTdGF0aW9uSGVhbHRoKHN0KTtcbiAgICByZXR1cm4gc3Q7XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVTdGF0aW9uSGVhbHRoKHN0OiBTdGF0aW9uU3RhdGUpOiBudW1iZXIge1xuICBjb25zdCB7IHBoLCBkb0xldmVsLCBtZXRhbHMsIHRlbXAgfSA9IHN0LnBhcmFtcztcblxuICAvLyBwSCBzY29yZSAoMC4uMTAwKTogaWRlYWwgNi44Li43LjRcbiAgbGV0IHBoRGV2ID0gMDtcbiAgaWYgKHBoIDwgVEFSR0VUX1BIX01JTikgcGhEZXYgPSBUQVJHRVRfUEhfTUlOIC0gcGg7XG4gIGVsc2UgaWYgKHBoID4gVEFSR0VUX1BIX01BWCkgcGhEZXYgPSBwaCAtIFRBUkdFVF9QSF9NQVg7XG4gIGNvbnN0IHBoU2NvcmUgPSBjbGFtcCgxMDAgLSBwaERldiAqIDI0LCAwLCAxMDApO1xuXG4gIC8vIERPIHNjb3JlICgwLi4xMDApOiBpZGVhbCA+PSA3LjBcbiAgY29uc3QgZG9EZWZpY2l0ID0gTWF0aC5tYXgoMCwgVEFSR0VUX0RPX01JTiAtIGRvTGV2ZWwpO1xuICBjb25zdCBkb1Njb3JlID0gY2xhbXAoMTAwIC0gZG9EZWZpY2l0ICogMjIsIDAsIDEwMCk7XG5cbiAgLy8gTWV0YWxzIHNjb3JlICgwLi4xMDApOiBpZGVhbCA8PSAwLjUgcHBtXG4gIGNvbnN0IG1ldGFsRXhjZXNzID0gTWF0aC5tYXgoMCwgbWV0YWxzIC0gVEFSR0VUX01FVEFMU19NQVgpO1xuICBjb25zdCBtZXRhbFNjb3JlID0gY2xhbXAoMTAwIC0gbWV0YWxFeGNlc3MgKiAxNSwgMCwgMTAwKTtcblxuICAvLyBUaGVybWFsIHNjb3JlICgwLi4xMDApOiBpZGVhbCA8PSAyMlx1MDBCMENcbiAgY29uc3QgdGVtcEV4Y2VzcyA9IE1hdGgubWF4KDAsIHRlbXAgLSBUQVJHRVRfVEVNUF9NQVgpO1xuICBjb25zdCB0ZW1wU2NvcmUgPSBjbGFtcCgxMDAgLSB0ZW1wRXhjZXNzICogOS41LCAwLCAxMDApO1xuXG4gIHJldHVybiBNYXRoLnJvdW5kKHBoU2NvcmUgKiAwLjM0ICsgZG9TY29yZSAqIDAuMjIgKyBtZXRhbFNjb3JlICogMC4yNiArIHRlbXBTY29yZSAqIDAuMTgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNTdGF0aW9uSW5IZWFsdGh5VGFyZ2V0cyhzdDogU3RhdGlvblN0YXRlKTogYm9vbGVhbiB7XG4gIGNvbnN0IHsgcGgsIGRvTGV2ZWwsIG1ldGFscywgdGVtcCB9ID0gc3QucGFyYW1zO1xuICByZXR1cm4gKFxuICAgIHBoID49IFRBUkdFVF9QSF9NSU4gLSAwLjE1ICYmXG4gICAgcGggPD0gVEFSR0VUX1BIX01BWCArIDAuMTUgJiZcbiAgICBkb0xldmVsID49IFRBUkdFVF9ET19NSU4gLSAwLjIgJiZcbiAgICBtZXRhbHMgPD0gVEFSR0VUX01FVEFMU19NQVggKyAwLjI1ICYmXG4gICAgdGVtcCA8PSBUQVJHRVRfVEVNUF9NQVggKyAwLjZcbiAgKTtcbn1cblxuLyoqXG4gKiBSZXF1aXJlZCBzdG9pY2hpb21ldHJpYyBkb3NlIGluIG1vbGVzIGZvciBuZXV0cmFsaXphdGlvbjpcbiAqIC0gTmFPSCAoMToxIEgrIDogT0gtKTogRmxvdyAqIHw3LjEgLSBwSHwgKiAxLjBcbiAqIC0gSDJTTzQgKGRpcHJvdGljIDIgSCsgcGVyIG1vbCk6IEZsb3cgKiB8cEggLSA3LjF8ICogMC41XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRSZXF1aXJlZE5ldXRyYWxpemVEb3NlKHN0OiBTdGF0aW9uU3RhdGUsIHJlYWdlbnQ6ICdiYXNlJyB8ICdhY2lkJyk6IG51bWJlciB7XG4gIGNvbnN0IGRpZmYgPSByZWFnZW50ID09PSAnYmFzZScgPyBNYXRoLm1heCgwLCBUQVJHRVRfUEhfSURFQUwgLSBzdC5wYXJhbXMucGgpIDogTWF0aC5tYXgoMCwgc3QucGFyYW1zLnBoIC0gVEFSR0VUX1BIX0lERUFMKTtcbiAgY29uc3QgcmF0aW8gPSByZWFnZW50ID09PSAnYmFzZScgPyAxLjAgOiAwLjU7XG4gIHJldHVybiBNYXRoLnJvdW5kKHN0LmZsb3dSYXRlICogZGlmZiAqIHJhdGlvKTtcbn1cblxuLyoqXG4gKiBSZXF1aXJlZCBzdG9pY2hpb21ldHJpYyBkb3NlIGluIG1vbGVzIGZvciBoZWF2eS1tZXRhbCBwcmVjaXBpdGF0aW9uIChOYTJTKTpcbiAqIEZsb3cgKiBNZXRhbHMocHBtKSAqIDAuOFxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmVxdWlyZWRQcmVjaXBEb3NlKHN0OiBTdGF0aW9uU3RhdGUpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZChzdC5mbG93UmF0ZSAqIE1hdGgubWF4KDAsIHN0LnBhcmFtcy5tZXRhbHMgLSAwLjIpICogMC44KTtcbn1cblxuLyoqXG4gKiBBcHBsaWVzIGEgc3RvaWNoaW9tZXRyaWMgY2hlbWljYWwgZG9zZSB0byBhIHN0YXRpb24gYW5kIHJldHVybnMgZmVlZGJhY2suXG4gKiBVbmRlci1kb3NpbmcgbGVhdmVzIHRveGluczsgb3Zlci1kb3Npbmcgc3dpbmdzIHJpdmVyIHBIIHRvIHRoZSBvcHBvc2l0ZSBleHRyZW1lIVxuICovXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlTdG9pY2hpb21ldHJpY0Rvc2UoXG4gIHN0OiBTdGF0aW9uU3RhdGUsXG4gIHJlYWdlbnQ6IFJlYWdlbnRUeXBlLFxuICBkb3NlTW9sOiBudW1iZXJcbik6IERvc2luZ091dGNvbWUge1xuICBpZiAocmVhZ2VudCA9PT0gJ2Jhc2UnIHx8IHJlYWdlbnQgPT09ICdhY2lkJykge1xuICAgIGNvbnN0IG5lZWRzQmFzZSA9IHN0LnBhcmFtcy5waCA8IFRBUkdFVF9QSF9NSU47XG4gICAgY29uc3QgbmVlZHNBY2lkID0gc3QucGFyYW1zLnBoID4gVEFSR0VUX1BIX01BWDtcblxuICAgIGlmICgocmVhZ2VudCA9PT0gJ2Jhc2UnICYmIG5lZWRzQWNpZCkgfHwgKHJlYWdlbnQgPT09ICdhY2lkJyAmJiBuZWVkc0Jhc2UpKSB7XG4gICAgICAvLyBXcm9uZyByZWFnZW50IHB1c2hlcyBwSCBldmVuIGZ1cnRoZXIgaW4gdGhlIHdyb25nIGRpcmVjdGlvbiFcbiAgICAgIGNvbnN0IHJhdGlvID0gcmVhZ2VudCA9PT0gJ2Jhc2UnID8gMS4wIDogMC41O1xuICAgICAgY29uc3QgcEhTaGlmdCA9IChkb3NlTW9sIC8gKHN0LmZsb3dSYXRlICogcmF0aW8pKSAqIChyZWFnZW50ID09PSAnYmFzZScgPyAxIDogLTEpO1xuICAgICAgc3QucGFyYW1zLnBoID0gY2xhbXAoc3QucGFyYW1zLnBoICsgcEhTaGlmdCwgMS4yLCAxMy4wKTtcbiAgICAgIHN0LmhlYWx0aCA9IGNvbXB1dGVTdGF0aW9uSGVhbHRoKHN0KTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHF1YWxpdHk6ICd3cm9uZ19yZWFnZW50JyxcbiAgICAgICAgcmVxdWlyZWREb3NlOiAwLFxuICAgICAgICBhcHBsaWVkRG9zZTogZG9zZU1vbCxcbiAgICAgICAgbWVzc2FnZTpcbiAgICAgICAgICByZWFnZW50ID09PSAnYmFzZSdcbiAgICAgICAgICAgID8gYFdST05HIFJFQUdFTlQhIEFkZGluZyBOYU9IIHRvIGFsa2FsaW5lIHdhdGVyIHNwaWtlZCBwSCB0byAke3N0LnBhcmFtcy5waC50b0ZpeGVkKDEpfSFgXG4gICAgICAgICAgICA6IGBXUk9ORyBSRUFHRU5UISBBZGRpbmcgSFx1MjA4MlNPXHUyMDg0IHRvIGFjaWRpYyB3YXRlciBkcm9wcGVkIHBIIHRvICR7c3QucGFyYW1zLnBoLnRvRml4ZWQoMSl9IWAsXG4gICAgICAgIHNjb3JlRGVsdGE6IC00MCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgcmVxID0gTWF0aC5tYXgoMSwgZ2V0UmVxdWlyZWROZXV0cmFsaXplRG9zZShzdCwgcmVhZ2VudCkpO1xuICAgIGNvbnN0IHJhdGlvID0gcmVhZ2VudCA9PT0gJ2Jhc2UnID8gMS4wIDogMC41O1xuICAgIGNvbnN0IGRlbHRhUGggPSBkb3NlTW9sIC8gKHN0LmZsb3dSYXRlICogcmF0aW8pO1xuICAgIGNvbnN0IGRpcmVjdGlvbiA9IHJlYWdlbnQgPT09ICdiYXNlJyA/IDEgOiAtMTtcblxuICAgIC8vIEFwcGx5IGV4YWN0IHN0b2ljaGlvbWV0cmljIHBIIHNoaWZ0IChvdmVyLWRvc2luZyBsaXRlcmFsbHkgb3ZlcnNob290cyBwYXN0IDcuMSEpXG4gICAgc3QucGFyYW1zLnBoID0gY2xhbXAoc3QucGFyYW1zLnBoICsgZGlyZWN0aW9uICogZGVsdGFQaCwgMS40LCAxMi44KTtcblxuICAgIGNvbnN0IGFjY3VyYWN5UmF0aW8gPSBkb3NlTW9sIC8gcmVxO1xuXG4gICAgLy8gRGFtcGVuIGFjdGl2ZSBzcGlsbCBsZWFrIHdoZW4gc3RhdGlvbiBpcyBhY3RpdmVseSBuZXV0cmFsaXplZCBuZWFyIHRhcmdldFxuICAgIGlmIChhY2N1cmFjeVJhdGlvID49IDAuNzUgJiYgYWNjdXJhY3lSYXRpbyA8PSAxLjI1KSB7XG4gICAgICBzdC5zb3VyY2VBY3RpdmUgPSBNYXRoLm1heCgwLjA2LCBzdC5zb3VyY2VBY3RpdmUgKiAwLjQyKTtcbiAgICB9XG5cbiAgICBzdC5oZWFsdGggPSBjb21wdXRlU3RhdGlvbkhlYWx0aChzdCk7XG5cbiAgICBpZiAoYWNjdXJhY3lSYXRpbyA+PSAwLjgyICYmIGFjY3VyYWN5UmF0aW8gPD0gMS4xOCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcXVhbGl0eTogJ29wdGltYWwnLFxuICAgICAgICByZXF1aXJlZERvc2U6IHJlcSxcbiAgICAgICAgYXBwbGllZERvc2U6IGRvc2VNb2wsXG4gICAgICAgIG1lc3NhZ2U6IGBPUFRJTUFMIFNUT0lDSElPTUVUUlkhICR7c3QubmFtZX0gcEggc3RhYmlsaXplZCBhdCAke3N0LnBhcmFtcy5waC50b0ZpeGVkKDEpfSAoKzE1MClgLFxuICAgICAgICBzY29yZURlbHRhOiAxNTAsXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAoYWNjdXJhY3lSYXRpbyA8IDAuODIpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHF1YWxpdHk6ICd1bmRlcmRvc2UnLFxuICAgICAgICByZXF1aXJlZERvc2U6IHJlcSxcbiAgICAgICAgYXBwbGllZERvc2U6IGRvc2VNb2wsXG4gICAgICAgIG1lc3NhZ2U6IGBVTkRFUi1ET1NFRCAoJHtkb3NlTW9sfS8ke3JlcX0gbW9sKS4gUmVzaWR1YWwgdG94aW5zIHN0aWxsIGZsb3dpbmcgZG93bnN0cmVhbSFgLFxuICAgICAgICBzY29yZURlbHRhOiAzNSxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHN3dW5nVG8gPSByZWFnZW50ID09PSAnYmFzZScgPyAnQUxLQUxJTkUnIDogJ0FDSURJQyc7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBxdWFsaXR5OiAnb3ZlcmRvc2UnLFxuICAgICAgICByZXF1aXJlZERvc2U6IHJlcSxcbiAgICAgICAgYXBwbGllZERvc2U6IGRvc2VNb2wsXG4gICAgICAgIG1lc3NhZ2U6IGBPVkVSLURPU0VEICgke2Rvc2VNb2x9LyR7cmVxfSBtb2wpISBSaXZlciBwSCBzd3VuZyAke3N3dW5nVG99IHRvICR7c3QucGFyYW1zLnBoLnRvRml4ZWQoMSl9IWAsXG4gICAgICAgIHNjb3JlRGVsdGE6IC0zMCxcbiAgICAgIH07XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIFByZWNpcGl0YW50IE5hMlNcbiAgICBjb25zdCByZXEgPSBNYXRoLm1heCgxLCBnZXRSZXF1aXJlZFByZWNpcERvc2Uoc3QpKTtcbiAgICBjb25zdCByZW1vdmVkUHBtID0gTWF0aC5taW4oc3QucGFyYW1zLm1ldGFscywgZG9zZU1vbCAvIChzdC5mbG93UmF0ZSAqIDAuOCkpO1xuICAgIHN0LnBhcmFtcy5tZXRhbHMgPSBjbGFtcChzdC5wYXJhbXMubWV0YWxzIC0gcmVtb3ZlZFBwbSwgMCwgMTUpO1xuICAgIHN0LnNldHRsZWRTbHVkZ2UgKz0gcmVtb3ZlZFBwbSAqIDAuNjtcblxuICAgIGNvbnN0IGFjY3VyYWN5UmF0aW8gPSBkb3NlTW9sIC8gcmVxO1xuICAgIGlmIChhY2N1cmFjeVJhdGlvID49IDAuNzUpIHtcbiAgICAgIHN0LnNvdXJjZUFjdGl2ZSA9IE1hdGgubWF4KDAuMDYsIHN0LnNvdXJjZUFjdGl2ZSAqIDAuNTUpO1xuICAgIH1cblxuICAgIGlmIChhY2N1cmFjeVJhdGlvID4gMS4zKSB7XG4gICAgICAvLyBFeGNlc3Mgc3VsZmlkZSBleGVydHMgY2hlbWljYWwgb3h5Z2VuIGRlbWFuZCAoc2xpZ2h0IERPIGRyb3ApXG4gICAgICBjb25zdCBleGNlc3MgPSAoYWNjdXJhY3lSYXRpbyAtIDEuMykgKiAxLjQ7XG4gICAgICBzdC5wYXJhbXMuZG9MZXZlbCA9IGNsYW1wKHN0LnBhcmFtcy5kb0xldmVsIC0gZXhjZXNzLCAxLjAsIDExLjApO1xuICAgICAgc3QuaGVhbHRoID0gY29tcHV0ZVN0YXRpb25IZWFsdGgoc3QpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcXVhbGl0eTogJ292ZXJkb3NlJyxcbiAgICAgICAgcmVxdWlyZWREb3NlOiByZXEsXG4gICAgICAgIGFwcGxpZWREb3NlOiBkb3NlTW9sLFxuICAgICAgICBtZXNzYWdlOiBgT1ZFUi1ET1NFRCBOYVx1MjA4MlMhIE1ldGFscyBwcmVjaXBpdGF0ZWQsIGJ1dCBleGNlc3Mgc3VsZmlkZSBsb3dlcmVkIE9cdTIwODIhYCxcbiAgICAgICAgc2NvcmVEZWx0YTogLTE1LFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBzdC5oZWFsdGggPSBjb21wdXRlU3RhdGlvbkhlYWx0aChzdCk7XG4gICAgaWYgKGFjY3VyYWN5UmF0aW8gPj0gMC44ICYmIGFjY3VyYWN5UmF0aW8gPD0gMS4zKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBxdWFsaXR5OiAnb3B0aW1hbCcsXG4gICAgICAgIHJlcXVpcmVkRG9zZTogcmVxLFxuICAgICAgICBhcHBsaWVkRG9zZTogZG9zZU1vbCxcbiAgICAgICAgbWVzc2FnZTogYFBSRUNJUElUQVRJT04gQ09NUExFVEUhIEhlYXZ5IG1ldGFscyBib3VuZCBhdCAke3N0Lm5hbWV9ICgrMTMwKWAsXG4gICAgICAgIHNjb3JlRGVsdGE6IDEzMCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBxdWFsaXR5OiAndW5kZXJkb3NlJyxcbiAgICAgIHJlcXVpcmVkRG9zZTogcmVxLFxuICAgICAgYXBwbGllZERvc2U6IGRvc2VNb2wsXG4gICAgICBtZXNzYWdlOiBgUEFSVElBTCBQUkVDSVBJVEFUSU9OICgke2Rvc2VNb2x9LyR7cmVxfSBtb2wpLiBIZWF2eSBtZXRhbHMgcmVtYWluIGF0ICR7c3QucGFyYW1zLm1ldGFscy50b0ZpeGVkKDEpfSBwcG0uYCxcbiAgICAgIHNjb3JlRGVsdGE6IDMwLFxuICAgIH07XG4gIH1cbn1cblxuLyoqXG4gKiBBZHZhbmNlcyByaXZlciBjaGVtaXN0cnkgJiBkb3duc3RyZWFtIGNvbnRhbWluYW50IHRyYW5zcG9ydCBieSBkdCBzZWNvbmRzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc3RlcFdhdGVyc2hlZFNpbXVsYXRpb24oXG4gIHN0YXRpb25zOiBTdGF0aW9uU3RhdGVbXSxcbiAgZHQ6IG51bWJlcixcbiAgZGVsdGFVbmxvY2tlZDogYm9vbGVhblxuKTogeyBuZXdseVN0YWJpbGl6ZWQ6IFN0YXRpb25TdGF0ZVtdOyBkYW5nZXJBbGVydHM6IFN0YXRpb25TdGF0ZVtdIH0ge1xuICBjb25zdCBieUlkID0gbmV3IE1hcDxzdHJpbmcsIFN0YXRpb25TdGF0ZT4oKTtcbiAgZm9yIChjb25zdCBzIG9mIHN0YXRpb25zKSBieUlkLnNldChzLmlkLCBzKTtcblxuICBjb25zdCBuZXdseVN0YWJpbGl6ZWQ6IFN0YXRpb25TdGF0ZVtdID0gW107XG4gIGNvbnN0IGRhbmdlckFsZXJ0czogU3RhdGlvblN0YXRlW10gPSBbXTtcblxuICBmb3IgKGNvbnN0IHN0IG9mIHN0YXRpb25zKSB7XG4gICAgaWYgKHN0LnJlZ2lvbiA9PT0gJ2RlbHRhJyAmJiAhZGVsdGFVbmxvY2tlZCkgY29udGludWU7XG5cbiAgICAvLyAxLiBBY3RpdmUgaW5kdXN0cmlhbCBzcGlsbCBzZWVwYWdlIChkZWNheXMgYXMgcGxheWVyIHRyZWF0cyAmIGRhbXMgdGhlIHN0YXRpb24pXG4gICAgaWYgKHN0LnNwaWxsU291cmNlICYmIHN0LnNvdXJjZUFjdGl2ZSA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IGsgPSBzdC5zb3VyY2VBY3RpdmUgKiBkdDtcbiAgICAgIHN0LnBhcmFtcy5waCA9IGNsYW1wKHN0LnBhcmFtcy5waCArIHN0LnNwaWxsU291cmNlLnBoQmlhcyAqIGssIDEuNSwgMTIuNik7XG4gICAgICBzdC5wYXJhbXMubWV0YWxzID0gY2xhbXAoc3QucGFyYW1zLm1ldGFscyArIHN0LnNwaWxsU291cmNlLm1ldGFsc1JhdGUgKiBrLCAwLCAxNCk7XG4gICAgICBzdC5wYXJhbXMudGVtcCA9IGNsYW1wKHN0LnBhcmFtcy50ZW1wICsgc3Quc3BpbGxTb3VyY2UudGVtcFJhdGUgKiBrLCAxNiwgMzkpO1xuICAgICAgc3QucGFyYW1zLmRvTGV2ZWwgPSBjbGFtcChzdC5wYXJhbXMuZG9MZXZlbCAtIHN0LnNwaWxsU291cmNlLmRvRHJhaW4gKiBrLCAxLjIsIDExLjApO1xuICAgIH1cblxuICAgIC8vIDIuIERlcGxveWVkIEFlcmF0aW9uIFR1cmJpbmVzIGJvb3N0IERPIGFuZCBjb29sIHRoZXJtYWwgcGx1bWVzXG4gICAgaWYgKHN0LnR1cmJpbmVzID4gMCkge1xuICAgICAgc3QucGFyYW1zLmRvTGV2ZWwgPSBjbGFtcChzdC5wYXJhbXMuZG9MZXZlbCArIHN0LnR1cmJpbmVzICogMC41NSAqIGR0LCAwLCAxMC4yKTtcbiAgICAgIGlmIChzdC5wYXJhbXMudGVtcCA+IDE5LjApIHtcbiAgICAgICAgc3QucGFyYW1zLnRlbXAgPSBNYXRoLm1heCgxOS4wLCBzdC5wYXJhbXMudGVtcCAtIHN0LnR1cmJpbmVzICogMC40NSAqIGR0KTtcbiAgICAgIH1cbiAgICAgIHN0LnNvdXJjZUFjdGl2ZSA9IE1hdGgubWF4KDAuMDMsIHN0LnNvdXJjZUFjdGl2ZSAtIDAuMDE1ICogc3QudHVyYmluZXMgKiBkdCk7XG4gICAgfVxuXG4gICAgLy8gMy4gRGVwbG95ZWQgRmlsdHJhdGlvbiBEYW0gLyBDb29saW5nIEJhZmZsZSBzZXR0bGVzIHNsdWRnZSwgc2NydWJzIG1ldGFscywgY29vbHMgd2F0ZXJcbiAgICBpZiAoc3QuaGFzRGFtKSB7XG4gICAgICBzdC5zZXR0bGVkU2x1ZGdlID0gTWF0aC5tYXgoMCwgc3Quc2V0dGxlZFNsdWRnZSAtIDAuNiAqIGR0KTtcbiAgICAgIGlmIChzdC5wYXJhbXMubWV0YWxzID4gMC4xNSkge1xuICAgICAgICBzdC5wYXJhbXMubWV0YWxzID0gTWF0aC5tYXgoMC4xNSwgc3QucGFyYW1zLm1ldGFscyAtIDAuMjQgKiBkdCk7XG4gICAgICB9XG4gICAgICBpZiAoc3QucGFyYW1zLnRlbXAgPiAxOC44KSB7XG4gICAgICAgIHN0LnBhcmFtcy50ZW1wID0gTWF0aC5tYXgoMTguOCwgc3QucGFyYW1zLnRlbXAgLSAwLjU4ICogZHQpO1xuICAgICAgfVxuICAgICAgc3Quc291cmNlQWN0aXZlID0gTWF0aC5tYXgoMC4wMiwgc3Quc291cmNlQWN0aXZlIC0gMC4wMiAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyA0LiBOYXR1cmFsIGdlbnRsZSByaXZlciByZWNvdmVyeSB0b3dhcmQgYW1iaWVudCBlcXVpbGlicml1bVxuICAgIHN0LnBhcmFtcy50ZW1wICs9ICgxOS41IC0gc3QucGFyYW1zLnRlbXApICogMC4wMDggKiBkdDtcbiAgICAvLyBUaGVybWFsIHBvbGx1dGlvbiByZWR1Y2VzIG94eWdlbiBzb2x1YmlsaXR5XG4gICAgaWYgKHN0LnBhcmFtcy50ZW1wID4gMjUuMCkge1xuICAgICAgc3QucGFyYW1zLmRvTGV2ZWwgPSBjbGFtcChzdC5wYXJhbXMuZG9MZXZlbCAtIChzdC5wYXJhbXMudGVtcCAtIDI1LjApICogMC4wMTIgKiBkdCwgMS4yLCAxMC41KTtcbiAgICB9IGVsc2UgaWYgKHN0LnBhcmFtcy5kb0xldmVsIDwgNy44KSB7XG4gICAgICBzdC5wYXJhbXMuZG9MZXZlbCA9IGNsYW1wKHN0LnBhcmFtcy5kb0xldmVsICsgMC4wMjggKiBkdCwgMS4yLCAxMC41KTtcbiAgICB9XG5cbiAgICAvLyA1LiBEb3duc3RyZWFtIHRyYW5zcG9ydCB0byBuZXh0IHN0YXRpb24ocylcbiAgICBjb25zdCBibG9ja0ZhY3RvciA9IHN0Lmhhc0RhbSA/IDAuMjggOiAxLjA7IC8vIEZpbHRyYXRpb24gZGFtIGJsb2NrcyB+NzIlIGRvd25zdHJlYW0gY29udGFtaW5hdGlvblxuICAgIGZvciAoY29uc3QgbmV4dElkIG9mIHN0LmRvd25zdHJlYW1JZHMpIHtcbiAgICAgIGNvbnN0IG5leHQgPSBieUlkLmdldChuZXh0SWQpO1xuICAgICAgaWYgKCFuZXh0KSBjb250aW51ZTtcbiAgICAgIGlmIChuZXh0LnJlZ2lvbiA9PT0gJ2RlbHRhJyAmJiAhZGVsdGFVbmxvY2tlZCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGZsb3dNaXggPSAwLjAzMiAqIGJsb2NrRmFjdG9yICogZHQ7XG5cbiAgICAgIC8vIEFjaWQvYmFzZSBwbHVtZSBwcm9wYWdhdGVzIGRvd25zdHJlYW0gaWYgdXBzdHJlYW0gaXMgb3V0IG9mIHJhbmdlXG4gICAgICBpZiAoc3QucGFyYW1zLnBoIDwgVEFSR0VUX1BIX01JTiB8fCBzdC5wYXJhbXMucGggPiBUQVJHRVRfUEhfTUFYKSB7XG4gICAgICAgIG5leHQucGFyYW1zLnBoID0gY2xhbXAobmV4dC5wYXJhbXMucGggKyAoc3QucGFyYW1zLnBoIC0gbmV4dC5wYXJhbXMucGgpICogZmxvd01peCAqIDAuODUsIDEuNSwgMTIuNik7XG4gICAgICB9XG4gICAgICBpZiAoc3QucGFyYW1zLm1ldGFscyA+IFRBUkdFVF9NRVRBTFNfTUFYKSB7XG4gICAgICAgIG5leHQucGFyYW1zLm1ldGFscyA9IGNsYW1wKFxuICAgICAgICAgIG5leHQucGFyYW1zLm1ldGFscyArIE1hdGgubWF4KDAsIHN0LnBhcmFtcy5tZXRhbHMgLSBuZXh0LnBhcmFtcy5tZXRhbHMpICogZmxvd01peCAqIDAuOSxcbiAgICAgICAgICAwLFxuICAgICAgICAgIDE0XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICBpZiAoc3QucGFyYW1zLnRlbXAgPiBUQVJHRVRfVEVNUF9NQVgpIHtcbiAgICAgICAgbmV4dC5wYXJhbXMudGVtcCA9IGNsYW1wKFxuICAgICAgICAgIG5leHQucGFyYW1zLnRlbXAgKyBNYXRoLm1heCgwLCBzdC5wYXJhbXMudGVtcCAtIG5leHQucGFyYW1zLnRlbXApICogZmxvd01peCAqIDAuOCxcbiAgICAgICAgICAxNixcbiAgICAgICAgICAzOFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgaWYgKHN0LnBhcmFtcy5kb0xldmVsIDwgNS4yKSB7XG4gICAgICAgIG5leHQucGFyYW1zLmRvTGV2ZWwgPSBjbGFtcChuZXh0LnBhcmFtcy5kb0xldmVsIC0gMC4wMyAqIGJsb2NrRmFjdG9yICogZHQsIDEuMiwgMTAuNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gSGVhbHRoICYgc3RhYmlsaXphdGlvbiB0cmFja2luZ1xuICAgIHN0LmhlYWx0aCA9IGNvbXB1dGVTdGF0aW9uSGVhbHRoKHN0KTtcbiAgICBjb25zdCBoZWFsdGh5Tm93ID0gaXNTdGF0aW9uSW5IZWFsdGh5VGFyZ2V0cyhzdCkgJiYgc3QuaGVhbHRoID49IDgyO1xuXG4gICAgaWYgKGhlYWx0aHlOb3cpIHtcbiAgICAgIHN0LnN0YWJpbGl6ZVRpbWVyICs9IGR0O1xuICAgICAgaWYgKCFzdC5zdGFiaWxpemVkICYmIHN0LnN0YWJpbGl6ZVRpbWVyID49IDIuMCkge1xuICAgICAgICBzdC5zdGFiaWxpemVkID0gdHJ1ZTtcbiAgICAgICAgc3Quc291cmNlQWN0aXZlID0gMDsgLy8gTGVhayBzZWFsZWQgb25jZSBzdGF0aW9uIHN0YWJpbGl6ZWQhXG4gICAgICAgIG5ld2x5U3RhYmlsaXplZC5wdXNoKHN0KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc3Quc3RhYmlsaXplVGltZXIgPSBNYXRoLm1heCgwLCBzdC5zdGFiaWxpemVUaW1lciAtIGR0ICogMC42KTtcbiAgICAgIC8vIElmIGEgc3RhYmlsaXplZCBzdGF0aW9uIGdldHMgc2V2ZXJlbHkgcmUtY29udGFtaW5hdGVkICg8IDU1IGhlYWx0aCksIGxvc2Ugc3RhYmlsaXplZCBiYWRnZVxuICAgICAgaWYgKHN0LnN0YWJpbGl6ZWQgJiYgc3QuaGVhbHRoIDwgNTUpIHtcbiAgICAgICAgc3Quc3RhYmlsaXplZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzdC5hbGVydENvb2xkb3duID4gMCkgc3QuYWxlcnRDb29sZG93biAtPSBkdDtcbiAgICBpZiAoc3QuaGVhbHRoIDwgMzggJiYgc3QuYWxlcnRDb29sZG93biA8PSAwKSB7XG4gICAgICBzdC5hbGVydENvb2xkb3duID0gMTQ7XG4gICAgICBkYW5nZXJBbGVydHMucHVzaChzdCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHsgbmV3bHlTdGFiaWxpemVkLCBkYW5nZXJBbGVydHMgfTtcbn1cblxuLyoqXG4gKiBEeW5hbWljIHdhdGVyLWNvbG9yIGhlYWx0aCBncmFkaWVudDpcbiAqIDc1Li4xMDAgLT4gdmlicmFudCBjbGVhciB0ZWFsL2JsdWUgKCMxNmMyY2YpXG4gKiA0MC4uNzQgIC0+IHN0cmVzc2VkIHllbGxvdy1ncmVlbiAoIzg4YTgzMilcbiAqIDAuLjM5ICAgLT4gbXVya3kgYnJvd24gKCM1ZTQ0MjkpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRXYXRlckNvbG9ySGV4KGhlYWx0aDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgaCA9IGNsYW1wKGhlYWx0aCwgMCwgMTAwKTtcbiAgbGV0IHI6IG51bWJlcjtcbiAgbGV0IGc6IG51bWJlcjtcbiAgbGV0IGI6IG51bWJlcjtcblxuICBpZiAoaCA+PSA1NSkge1xuICAgIGNvbnN0IHQgPSAoaCAtIDU1KSAvIDQ1OyAvLyAwID0geWVsbG93LWdyZWVuLCAxID0gdmlicmFudCB0ZWFsXG4gICAgciA9IE1hdGgucm91bmQoMTM2ICsgKDIyIC0gMTM2KSAqIHQpO1xuICAgIGcgPSBNYXRoLnJvdW5kKDE2OCArICgxOTYgLSAxNjgpICogdCk7XG4gICAgYiA9IE1hdGgucm91bmQoNTIgKyAoMjA4IC0gNTIpICogdCk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgdCA9IGggLyA1NTsgLy8gMCA9IG11cmt5IGJyb3duLCAxID0geWVsbG93LWdyZWVuXG4gICAgciA9IE1hdGgucm91bmQoOTIgKyAoMTM2IC0gOTIpICogdCk7XG4gICAgZyA9IE1hdGgucm91bmQoNjcgKyAoMTY4IC0gNjcpICogdCk7XG4gICAgYiA9IE1hdGgucm91bmQoNDAgKyAoNTIgLSA0MCkgKiB0KTtcbiAgfVxuICByZXR1cm4gKHIgPDwgMTYpIHwgKGcgPDwgOCkgfCBiO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0SGVhbHRoQmFkZ2VDb2xvcihoZWFsdGg6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChoZWFsdGggPj0gNzgpIHJldHVybiAnIzM0ZDM5OSc7XG4gIGlmIChoZWFsdGggPj0gNDUpIHJldHVybiAnI2ZiYmYyNCc7XG4gIHJldHVybiAnI2Y4NzE3MSc7XG59XG4iLCAiaW1wb3J0IHsgU2F2ZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdyaXZlcl93YXRlcnNoZWRfcmVzY3VlX3YxJztcbmNvbnN0IG1lbVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUmVjb3JkID0ge1xuICBiZXN0U2NvcmU6IDAsXG4gIGRlbHRhVW5sb2NrZWRFdmVyOiBmYWxzZSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FmZUxvY2FsR2V0KGtleTogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtU3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBzYWZlTG9jYWxTZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiB2b2lkIHtcbiAgbWVtU3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayB1c2VzIG1lbVN0b3JlXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlUmVjb3JkKCk6IFByb21pc2U8U2F2ZVJlY29yZD4ge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8UGFydGlhbDxTYXZlUmVjb3JkPiB8IG51bGw+KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgMzAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IE51bWJlcihyYXcuYmVzdFNjb3JlKSA6IDAsXG4gICAgICAgICAgZGVsdGFVbmxvY2tlZEV2ZXI6IEJvb2xlYW4ocmF3LmRlbHRhVW5sb2NrZWRFdmVyKSxcbiAgICAgICAgICBtdXRlZDogQm9vbGVhbihyYXcubXV0ZWQpLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgfVxuICAgIGNvbnN0IGxvY2FsUmF3ID0gc2FmZUxvY2FsR2V0KFNUT1JBR0VfS0VZKTtcbiAgICBpZiAobG9jYWxSYXcpIHtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UobG9jYWxSYXcpIGFzIFBhcnRpYWw8U2F2ZVJlY29yZD47XG4gICAgICByZXR1cm4ge1xuICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShwYXJzZWQuYmVzdFNjb3JlKSA/IE51bWJlcihwYXJzZWQuYmVzdFNjb3JlKSA6IDAsXG4gICAgICAgIGRlbHRhVW5sb2NrZWRFdmVyOiBCb29sZWFuKHBhcnNlZC5kZWx0YVVubG9ja2VkRXZlciksXG4gICAgICAgIG11dGVkOiBCb29sZWFuKHBhcnNlZC5tdXRlZCksXG4gICAgICB9O1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIG1hbGZvcm1lZCBzdG9yYWdlXG4gIH1cbiAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZVJlY29yZChyZWNvcmQ6IFNhdmVSZWNvcmQpOiB2b2lkIHtcbiAgY29uc3QgY2xlYW46IFNhdmVSZWNvcmQgPSB7XG4gICAgYmVzdFNjb3JlOiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHJlY29yZC5iZXN0U2NvcmUgfHwgMCkpLFxuICAgIGRlbHRhVW5sb2NrZWRFdmVyOiBCb29sZWFuKHJlY29yZC5kZWx0YVVubG9ja2VkRXZlciksXG4gICAgbXV0ZWQ6IEJvb2xlYW4ocmVjb3JkLm11dGVkKSxcbiAgfTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbikuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHNhZmVMb2NhbFNldChTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIGdldEhlYWx0aEJhZGdlQ29sb3IsXG4gIGdldFJlcXVpcmVkTmV1dHJhbGl6ZURvc2UsXG4gIGdldFJlcXVpcmVkUHJlY2lwRG9zZSxcbiAgVEFSR0VUX0RPX01JTixcbiAgVEFSR0VUX01FVEFMU19NQVgsXG4gIFRBUkdFVF9QSF9NQVgsXG4gIFRBUkdFVF9QSF9NSU4sXG4gIFRBUkdFVF9URU1QX01BWCxcbn0gZnJvbSAnLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgR2FtZVNjcmVlbiwgUmVhZ2VudFR5cGUsIFJlZ2lvbklkLCBTdGF0aW9uU3RhdGUsIFN1cHBseUludmVudG9yeSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQWN0aW9ucyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0U3RhdGlvbjogKGlkOiBzdHJpbmcgfCBudWxsKSA9PiB2b2lkO1xuICBvbkRlcGxveURvc2U6IChzdGF0aW9uSWQ6IHN0cmluZywgcmVhZ2VudDogUmVhZ2VudFR5cGUsIGRvc2VNb2w6IG51bWJlcikgPT4gdm9pZDtcbiAgb25EZXBsb3lUdXJiaW5lOiAoc3RhdGlvbklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uRGVwbG95RGFtOiAoc3RhdGlvbklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uSGF1bENyYXRlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVJlZ2lvbjogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgYWN0aW9uczogVUlBY3Rpb25zO1xuICBwcml2YXRlIHNlbGVjdGVkU3RhdGlvbklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVUYWI6ICduZXV0cmFsaXplJyB8ICdwcmVjaXBpdGF0ZScgfCAndW5pdHMnID0gJ25ldXRyYWxpemUnO1xuICBwcml2YXRlIHNlbGVjdGVkUmVhZ2VudDogJ2Jhc2UnIHwgJ2FjaWQnID0gJ2Jhc2UnO1xuICBwcml2YXRlIG5ldXREb3NlID0gNDA7XG4gIHByaXZhdGUgcHJlY2lwRG9zZSA9IDM1O1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZExheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sYXllcicpITtcbiAgcHJpdmF0ZSBvdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgcHJpdmF0ZSBvdmVybGF5RW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktZW5kJykhO1xuICBwcml2YXRlIHN0YXRpb25EcmF3ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdGlvbi1kcmF3ZXInKSE7XG4gIHByaXZhdGUgdG9hc3RDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtY29udGFpbmVyJykhO1xuICBwcml2YXRlIHF1aWNrTmF2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXRpb24tcXVpY2stbmF2JykhO1xuXG4gIHByaXZhdGUgaGVhbHRoVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oZWFsdGgtdmFsJykhO1xuICBwcml2YXRlIGhlYWx0aEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhlYWx0aC1maWxsJykhO1xuICBwcml2YXRlIHN0YXRpb25zVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGF0aW9ucy12YWwnKSE7XG4gIHByaXZhdGUgc2NvcmVWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlLXZhbCcpITtcbiAgcHJpdmF0ZSBpbnZCYXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ludi1iYXNlJykhO1xuICBwcml2YXRlIGludkFjaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW52LWFjaWQnKSE7XG4gIHByaXZhdGUgaW52UHJlY2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ludi1wcmVjaXAnKSE7XG4gIHByaXZhdGUgaW52S2l0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnYta2l0cycpITtcbiAgcHJpdmF0ZSBoZWxpVGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhlbGktdGltZXInKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlZ2lvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVnaW9uLXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bldpbmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aW5jaC1oYXVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkck5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHItbmFtZScpITtcbiAgcHJpdmF0ZSBkck1ldGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHItbWV0YScpITtcbiAgcHJpdmF0ZSB2YWxQaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcGgnKSE7XG4gIHByaXZhdGUgdmFsRG8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWRvJykhO1xuICBwcml2YXRlIHZhbE1ldGFscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbWV0YWxzJykhO1xuICBwcml2YXRlIHZhbFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRlbXAnKSE7XG4gIHByaXZhdGUgYmFyUGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXBoJykhO1xuICBwcml2YXRlIGJhckRvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1kbycpITtcbiAgcHJpdmF0ZSBiYXJNZXRhbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLW1ldGFscycpITtcbiAgcHJpdmF0ZSBiYXJUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci10ZW1wJykhO1xuICBwcml2YXRlIGNhcmRQaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXBoJykhO1xuICBwcml2YXRlIGNhcmREbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWRvJykhO1xuICBwcml2YXRlIGNhcmRNZXRhbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1tZXRhbHMnKSE7XG4gIHByaXZhdGUgY2FyZFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC10ZW1wJykhO1xuXG4gIHByaXZhdGUgYnRuUmVhZ2VudEJhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlYWdlbnQtYmFzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlYWdlbnRBY2lkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWFnZW50LWFjaWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlcU5ldXRyYWxpemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtbmV1dHJhbGl6ZScpITtcbiAgcHJpdmF0ZSBndWlkZU5ldXRyYWxpemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtbmV1dHJhbGl6ZScpITtcbiAgcHJpdmF0ZSBndWlkZVByZWNpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1wcmVjaXAnKSE7XG4gIHByaXZhdGUgc2xpZGVyTmV1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItbmV1dCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyUHJlY2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1wcmVjaXAnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGRvc2VOZXV0VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc2UtbmV1dC12YWwnKSE7XG4gIHByaXZhdGUgZG9zZVByZWNpcFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NlLXByZWNpcC12YWwnKSE7XG4gIHByaXZhdGUgYnRuRGVwbG95TmV1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGVwbG95LW5ldXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EZXBsb3lQcmVjaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlcGxveS1wcmVjaXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EZXBsb3lUdXJiaW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZXBsb3ktdHVyYmluZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkRlcGxveURhbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGVwbG95LWRhbScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHVuaXRBZXJTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5pdC1hZXItc3RhdHVzJykhO1xuICBwcml2YXRlIHVuaXREYW1TdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndW5pdC1kYW0tc3RhdHVzJykhO1xuXG4gIHByaXZhdGUgZW5kS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1raWNrZXInKSE7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSE7XG4gIHByaXZhdGUgZW5kU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJykhO1xuICBwcml2YXRlIGVuZEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1hY2N1cmFjeScpITtcbiAgcHJpdmF0ZSBlbmRCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iZXN0JykhO1xuXG4gIHByaXZhdGUgbGFzdFF1aWNrTmF2U2lnbmF0dXJlID0gJyc7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogVUlBY3Rpb25zKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25TdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLmJ0blJlZ2lvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblRvZ2dsZVJlZ2lvbigpKTtcbiAgICB0aGlzLmJ0bldpbmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uSGF1bENyYXRlKCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU2VsZWN0U3RhdGlvbihudWxsKTtcbiAgICB9KTtcblxuICAgIC8vIFRhYnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRhYi1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdGFiID0gYnRuLmRhdGFzZXQudGFiIGFzICduZXV0cmFsaXplJyB8ICdwcmVjaXBpdGF0ZScgfCAndW5pdHMnO1xuICAgICAgICB0aGlzLnNldEFjdGl2ZVRhYih0YWIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBSZWFnZW50IHNlbGVjdG9yXG4gICAgdGhpcy5idG5SZWFnZW50QmFzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRSZWFnZW50ID0gJ2Jhc2UnO1xuICAgICAgdGhpcy5zeW5jUmVhZ2VudEJ1dHRvbnMoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blJlYWdlbnRBY2lkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZWxlY3RlZFJlYWdlbnQgPSAnYWNpZCc7XG4gICAgICB0aGlzLnN5bmNSZWFnZW50QnV0dG9ucygpO1xuICAgIH0pO1xuXG4gICAgLy8gRG9zZSBzbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJOZXV0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5uZXV0RG9zZSA9IE51bWJlcih0aGlzLnNsaWRlck5ldXQudmFsdWUpO1xuICAgICAgdGhpcy5kb3NlTmV1dFZhbC50ZXh0Q29udGVudCA9IGAke3RoaXMubmV1dERvc2V9IG1vbGA7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJQcmVjaXAuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnByZWNpcERvc2UgPSBOdW1iZXIodGhpcy5zbGlkZXJQcmVjaXAudmFsdWUpO1xuICAgICAgdGhpcy5kb3NlUHJlY2lwVmFsLnRleHRDb250ZW50ID0gYCR7dGhpcy5wcmVjaXBEb3NlfSBtb2xgO1xuICAgIH0pO1xuXG4gICAgLy8gU3RlcCBidXR0b25zXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLW5ldXQtZGVsdGFdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gTnVtYmVyKGJ0bi5kYXRhc2V0Lm5ldXREZWx0YSB8fCAwKTtcbiAgICAgICAgdGhpcy5uZXV0RG9zZSA9IE1hdGgubWF4KDUsIE1hdGgubWluKDE0MCwgdGhpcy5uZXV0RG9zZSArIGRlbHRhKSk7XG4gICAgICAgIHRoaXMuc2xpZGVyTmV1dC52YWx1ZSA9IFN0cmluZyh0aGlzLm5ldXREb3NlKTtcbiAgICAgICAgdGhpcy5kb3NlTmV1dFZhbC50ZXh0Q29udGVudCA9IGAke3RoaXMubmV1dERvc2V9IG1vbGA7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtcHJlY2lwLWRlbHRhXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBkZWx0YSA9IE51bWJlcihidG4uZGF0YXNldC5wcmVjaXBEZWx0YSB8fCAwKTtcbiAgICAgICAgdGhpcy5wcmVjaXBEb3NlID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oMTQwLCB0aGlzLnByZWNpcERvc2UgKyBkZWx0YSkpO1xuICAgICAgICB0aGlzLnNsaWRlclByZWNpcC52YWx1ZSA9IFN0cmluZyh0aGlzLnByZWNpcERvc2UpO1xuICAgICAgICB0aGlzLmRvc2VQcmVjaXBWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnByZWNpcERvc2V9IG1vbGA7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIERlcGxveSBidXR0b25zXG4gICAgdGhpcy5idG5EZXBsb3lOZXV0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRTdGF0aW9uSWQpIHtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uRGVwbG95RG9zZSh0aGlzLnNlbGVjdGVkU3RhdGlvbklkLCB0aGlzLnNlbGVjdGVkUmVhZ2VudCwgdGhpcy5uZXV0RG9zZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5idG5EZXBsb3lQcmVjaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFN0YXRpb25JZCkge1xuICAgICAgICB0aGlzLmFjdGlvbnMub25EZXBsb3lEb3NlKHRoaXMuc2VsZWN0ZWRTdGF0aW9uSWQsICdwcmVjaXAnLCB0aGlzLnByZWNpcERvc2UpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuYnRuRGVwbG95VHVyYmluZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkU3RhdGlvbklkKSB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkRlcGxveVR1cmJpbmUodGhpcy5zZWxlY3RlZFN0YXRpb25JZCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5idG5EZXBsb3lEYW0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFN0YXRpb25JZCkge1xuICAgICAgICB0aGlzLmFjdGlvbnMub25EZXBsb3lEYW0odGhpcy5zZWxlY3RlZFN0YXRpb25JZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0F1ZGlvOiBPRkYnIDogJ0F1ZGlvOiBPTic7XG4gIH1cblxuICBwdWJsaWMgc2V0QWN0aXZlVGFiKHRhYjogJ25ldXRyYWxpemUnIHwgJ3ByZWNpcGl0YXRlJyB8ICd1bml0cycpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVRhYiA9IHRhYjtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRhYi1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC50YWIgPT09IHRhYik7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLW5ldXRyYWxpemUnKT8uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGFiICE9PSAnbmV1dHJhbGl6ZScpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1wcmVjaXBpdGF0ZScpPy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0YWIgIT09ICdwcmVjaXBpdGF0ZScpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC11bml0cycpPy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0YWIgIT09ICd1bml0cycpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUmVhZ2VudEJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5SZWFnZW50QmFzZS5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIHRoaXMuc2VsZWN0ZWRSZWFnZW50ID09PSAnYmFzZScpO1xuICAgIHRoaXMuYnRuUmVhZ2VudEFjaWQuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCB0aGlzLnNlbGVjdGVkUmVhZ2VudCA9PT0gJ2FjaWQnKTtcbiAgICB0aGlzLmVxTmV1dHJhbGl6ZS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnNlbGVjdGVkUmVhZ2VudCA9PT0gJ2Jhc2UnXG4gICAgICAgID8gJ0hcdTIwN0EoYXEpICsgTmFPSChhcSkgXHUyMTkyIEhcdTIwODJPKGwpICsgTmFcdTIwN0EoYXEpIFtSYXRpbyAxLjBdJ1xuICAgICAgICA6ICcyT0hcdTIwN0IoYXEpICsgSFx1MjA4MlNPXHUyMDg0KGFxKSBcdTIxOTIgMkhcdTIwODJPKGwpICsgU09cdTIwODRcdTAwQjJcdTIwN0IgW1JhdGlvIDAuNV0nO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMub3ZlcmxheUVuZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd2aWN0b3J5JyAmJiBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGF0aW9uRHJhd2VyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93RW5kU3VtbWFyeShcbiAgICB2aWN0b3J5OiBib29sZWFuLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgYWNjdXJhY3lQY3Q6IG51bWJlcixcbiAgICBiZXN0U2NvcmU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnV2F0ZXJzaGVkIFJlc3RvcmVkJyA6ICdFY29sb2dpY2FsIEVtZXJnZW5jeSc7XG4gICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnV0FURVJTSEVEICYgREVMVEEgU0FWRUQhJyA6ICdXQVRFUlNIRUQgQ09MTEFQU0VEJztcbiAgICB0aGlzLmVuZERlc2MudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/ICdPdXRzdGFuZGluZyBjaGVtaXN0cnkgY29tbWFuZCEgRXZlcnkgdmFsbGV5IHN0YXRpb24gYW5kIGluZHVzdHJpYWwgZGVsdGEgZXN0dWFyeSBoYXMgcmV0dXJuZWQgdG8gdGhyaXZpbmcgZWNvbG9naWNhbCBoZWFsdGguJ1xuICAgICAgOiAnQ3JpdGljYWwgY29udGFtaW5hdGlvbiBvdmVyd2hlbG1lZCB0aGUgcml2ZXIgd2F0ZXJzaGVkLiBSZWNhbGlicmF0ZSB5b3VyIHN0b2ljaGlvbWV0cmljIGRvc2VzIGFuZCBkZXBsb3kgRmlsdHJhdGlvbiBEYW1zIGVhcmx5IHRvIHN0b3AgZG93bnN0cmVhbSBzcHJlYWQuJztcbiAgICB0aGlzLmVuZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgucm91bmQoc2NvcmUpKTtcbiAgICB0aGlzLmVuZEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChhY2N1cmFjeVBjdCl9JWA7XG4gICAgdGhpcy5lbmRCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgucm91bmQoYmVzdFNjb3JlKSk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0U3RhdGlvbihzdGF0aW9uOiBTdGF0aW9uU3RhdGUgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFN0YXRpb25JZCA9IHN0YXRpb24gPyBzdGF0aW9uLmlkIDogbnVsbDtcbiAgICB0aGlzLnN0YXRpb25EcmF3ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN0YXRpb24pO1xuICAgIGlmICghc3RhdGlvbikgcmV0dXJuO1xuXG4gICAgLy8gQXV0by1zZWxlY3Qgc2Vuc2libGUgcmVhZ2VudCBiYXNlZCBvbiBzdGF0aW9uIHBIXG4gICAgaWYgKHN0YXRpb24ucGFyYW1zLnBoID4gVEFSR0VUX1BIX01BWCkge1xuICAgICAgdGhpcy5zZWxlY3RlZFJlYWdlbnQgPSAnYWNpZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRSZWFnZW50ID0gJ2Jhc2UnO1xuICAgIH1cbiAgICB0aGlzLnN5bmNSZWFnZW50QnV0dG9ucygpO1xuXG4gICAgLy8gU2V0IHNsaWRlciBjbG9zZSB0byBhIHN0YXJ0aW5nIGRlZmF1bHQgd2l0aG91dCBnaXZpbmcgYXdheSBleGFjdCBhbnN3ZXIgc2lsZW50bHlcbiAgICBjb25zdCByZXFOID0gZ2V0UmVxdWlyZWROZXV0cmFsaXplRG9zZShzdGF0aW9uLCB0aGlzLnNlbGVjdGVkUmVhZ2VudCk7XG4gICAgdGhpcy5uZXV0RG9zZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMzAsIE1hdGgucm91bmQocmVxTiA+IDUgPyByZXFOICogMC44NSA6IDIwKSkpO1xuICAgIHRoaXMuc2xpZGVyTmV1dC52YWx1ZSA9IFN0cmluZyh0aGlzLm5ldXREb3NlKTtcbiAgICB0aGlzLmRvc2VOZXV0VmFsLnRleHRDb250ZW50ID0gYCR7dGhpcy5uZXV0RG9zZX0gbW9sYDtcblxuICAgIGNvbnN0IHJlcVAgPSBnZXRSZXF1aXJlZFByZWNpcERvc2Uoc3RhdGlvbik7XG4gICAgdGhpcy5wcmVjaXBEb3NlID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDEzMCwgTWF0aC5yb3VuZChyZXFQID4gNSA/IHJlcVAgKiAwLjg1IDogMjApKSk7XG4gICAgdGhpcy5zbGlkZXJQcmVjaXAudmFsdWUgPSBTdHJpbmcodGhpcy5wcmVjaXBEb3NlKTtcbiAgICB0aGlzLmRvc2VQcmVjaXBWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnByZWNpcERvc2V9IG1vbGA7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2RhbmdlcicgPSAnaW5mbycpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9IGB0b2FzdC1tc2cgJHt0b25lID09PSAnaW5mbycgPyAnJyA6IHRvbmV9YDtcbiAgICBlbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5hcHBlbmRDaGlsZChlbCk7XG4gICAgd2hpbGUgKHRoaXMudG9hc3RDb250YWluZXIuY2hpbGRyZW4ubGVuZ3RoID4gMikge1xuICAgICAgdGhpcy50b2FzdENvbnRhaW5lci5maXJzdEVsZW1lbnRDaGlsZD8ucmVtb3ZlKCk7XG4gICAgfVxuICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgZWwucmVtb3ZlKCk7XG4gICAgfSwgMzYwMCk7XG4gIH1cblxuICBwdWJsaWMgc3luYyhcbiAgICBzdGF0aW9uczogU3RhdGlvblN0YXRlW10sXG4gICAgaW52ZW50b3J5OiBTdXBwbHlJbnZlbnRvcnksXG4gICAgd2F0ZXJzaGVkSGVhbHRoOiBudW1iZXIsXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBoZWxpQ291bnRkb3duOiBudW1iZXIsXG4gICAgbWlzcGxhY2VkQ291bnQ6IG51bWJlcixcbiAgICBkZWx0YVVubG9ja2VkOiBib29sZWFuLFxuICAgIGFjdGl2ZVJlZ2lvbjogUmVnaW9uSWRcbiAgKTogdm9pZCB7XG4gICAgLy8gVG9wIGJhciBzdGF0c1xuICAgIHRoaXMuaGVhbHRoVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh3YXRlcnNoZWRIZWFsdGgpfSVgO1xuICAgIHRoaXMuaGVhbHRoRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgd2F0ZXJzaGVkSGVhbHRoKSl9JWA7XG5cbiAgICBjb25zdCB2aXNpYmxlU3RhdGlvbnMgPSBzdGF0aW9ucy5maWx0ZXIoKHMpID0+IGRlbHRhVW5sb2NrZWQgfHwgcy5yZWdpb24gPT09ICd2YWxsZXknKTtcbiAgICBjb25zdCBzdGFiaWxpemVkQ291bnQgPSB2aXNpYmxlU3RhdGlvbnMuZmlsdGVyKChzKSA9PiBzLnN0YWJpbGl6ZWQpLmxlbmd0aDtcbiAgICB0aGlzLnN0YXRpb25zVmFsLnRleHRDb250ZW50ID0gYCR7c3RhYmlsaXplZENvdW50fSAvICR7dmlzaWJsZVN0YXRpb25zLmxlbmd0aH1gO1xuICAgIHRoaXMuc2NvcmVWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5yb3VuZChzY29yZSkpO1xuXG4gICAgdGhpcy5pbnZCYXNlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IoaW52ZW50b3J5LmJhc2UpKTtcbiAgICB0aGlzLmludkFjaWQudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihpbnZlbnRvcnkuYWNpZCkpO1xuICAgIHRoaXMuaW52UHJlY2lwLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IoaW52ZW50b3J5LnByZWNpcCkpO1xuICAgIHRoaXMuaW52S2l0cy50ZXh0Q29udGVudCA9IFN0cmluZyhpbnZlbnRvcnkua2l0cyk7XG4gICAgdGhpcy5oZWxpVGltZXIudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgwLCBNYXRoLmNlaWwoaGVsaUNvdW50ZG93bikpfXNgO1xuXG4gICAgLy8gUmVnaW9uIHN3aXRjaGVyXG4gICAgdGhpcy5idG5SZWdpb24uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWRlbHRhVW5sb2NrZWQpO1xuICAgIGlmIChkZWx0YVVubG9ja2VkKSB7XG4gICAgICB0aGlzLmJ0blJlZ2lvbi50ZXh0Q29udGVudCA9IGFjdGl2ZVJlZ2lvbiA9PT0gJ3ZhbGxleScgPyAnR28gdG8gRGVsdGEgXHUyMTkyJyA6ICdcdTIxOTAgVmFsbGV5IE1hcCc7XG4gICAgfVxuXG4gICAgLy8gV2luY2ggY3JhbmUgYnV0dG9uXG4gICAgdGhpcy5idG5XaW5jaC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBtaXNwbGFjZWRDb3VudCA8PSAwKTtcbiAgICBpZiAobWlzcGxhY2VkQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmJ0bldpbmNoLnRleHRDb250ZW50ID0gYFdpbmNoIEhhdWwgKCR7bWlzcGxhY2VkQ291bnR9KWA7XG4gICAgfVxuXG4gICAgLy8gUXVpY2stc2VsZWN0IHN0YXRpb24gY2hpcHMgYXQgYm90dG9tLWxlZnRcbiAgICBjb25zdCBuYXZTaWcgPSB2aXNpYmxlU3RhdGlvbnNcbiAgICAgIC5tYXAoKHMpID0+IGAke3MuaWR9OiR7cy5zdGFiaWxpemVkID8gMSA6IDB9OiR7TWF0aC5yb3VuZChzLmhlYWx0aCAvIDEwKX06JHtzLmlkID09PSB0aGlzLnNlbGVjdGVkU3RhdGlvbklkID8gMSA6IDB9YClcbiAgICAgIC5qb2luKCd8Jyk7XG4gICAgaWYgKG5hdlNpZyAhPT0gdGhpcy5sYXN0UXVpY2tOYXZTaWduYXR1cmUpIHtcbiAgICAgIHRoaXMubGFzdFF1aWNrTmF2U2lnbmF0dXJlID0gbmF2U2lnO1xuICAgICAgdGhpcy5xdWlja05hdi5pbm5lckhUTUwgPSAnJztcbiAgICAgIGZvciAoY29uc3Qgc3Qgb2YgdmlzaWJsZVN0YXRpb25zKSB7XG4gICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgY2hpcC5jbGFzc05hbWUgPSBgc3QtY2hpcCR7c3QuaWQgPT09IHRoaXMuc2VsZWN0ZWRTdGF0aW9uSWQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICAgIGNvbnN0IGRvdENvbG9yID0gc3Quc3RhYmlsaXplZCA/ICcjMzRkMzk5JyA6IGdldEhlYWx0aEJhZGdlQ29sb3Ioc3QuaGVhbHRoKTtcbiAgICAgICAgY2hpcC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJkb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtkb3RDb2xvcn1cIj48L3NwYW4+PHNwYW4+JHtzdC5uYW1lLnNwbGl0KCcgJylbMF19PC9zcGFuPmA7XG4gICAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25TZWxlY3RTdGF0aW9uKHN0LmlkKSk7XG4gICAgICAgIHRoaXMucXVpY2tOYXYuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0YXRpb24gZHJhd2VyIGlmIG9wZW5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFN0YXRpb25JZCkge1xuICAgICAgY29uc3Qgc3QgPSBzdGF0aW9ucy5maW5kKChzKSA9PiBzLmlkID09PSB0aGlzLnNlbGVjdGVkU3RhdGlvbklkKTtcbiAgICAgIGlmIChzdCkge1xuICAgICAgICB0aGlzLnVwZGF0ZURyYXdlcihzdCwgc3RhdGlvbnMsIGludmVudG9yeSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEcmF3ZXIoc3Q6IFN0YXRpb25TdGF0ZSwgYWxsOiBTdGF0aW9uU3RhdGVbXSwgaW52OiBTdXBwbHlJbnZlbnRvcnkpOiB2b2lkIHtcbiAgICB0aGlzLmRyTmFtZS50ZXh0Q29udGVudCA9IHN0LnN0YWJpbGl6ZWQgPyBgJHtzdC5uYW1lfSBcdTI3MTNgIDogc3QubmFtZTtcbiAgICBjb25zdCBkb3duc3RyZWFtTmFtZXMgPSBzdC5kb3duc3RyZWFtSWRzXG4gICAgICAubWFwKChpZCkgPT4gYWxsLmZpbmQoKHMpID0+IHMuaWQgPT09IGlkKT8ubmFtZS5zcGxpdCgnICcpWzBdKVxuICAgICAgLmZpbHRlcihCb29sZWFuKVxuICAgICAgLmpvaW4oJywgJyk7XG4gICAgdGhpcy5kck1ldGEudGV4dENvbnRlbnQgPSBgRmxvdzogJHtzdC5mbG93UmF0ZX0gbVx1MDBCMy9zIFx1MjAyMiBIZWFsdGg6ICR7c3QuaGVhbHRofSUke1xuICAgICAgZG93bnN0cmVhbU5hbWVzID8gYCBcdTIwMjIgXHUyMTkyICR7ZG93bnN0cmVhbU5hbWVzfWAgOiAnIFx1MjAyMiBDb2FzdGFsIE91dGxldCdcbiAgICB9YDtcblxuICAgIGNvbnN0IHsgcGgsIGRvTGV2ZWwsIG1ldGFscywgdGVtcCB9ID0gc3QucGFyYW1zO1xuXG4gICAgLy8gcEggY2FyZFxuICAgIHRoaXMudmFsUGgudGV4dENvbnRlbnQgPSBwaC50b0ZpeGVkKDEpO1xuICAgIGNvbnN0IHBoT2sgPSBwaCA+PSBUQVJHRVRfUEhfTUlOICYmIHBoIDw9IFRBUkdFVF9QSF9NQVg7XG4gICAgY29uc3QgcGhEYW5nZXIgPSBwaCA8IDQuOCB8fCBwaCA+IDkuNDtcbiAgICB0aGlzLmNhcmRQaC5jbGFzc05hbWUgPSBgcGFyYW0tY2FyZCAke3BoT2sgPyAnb2snIDogcGhEYW5nZXIgPyAnZGFuZ2VyJyA6ICd3YXJuJ31gO1xuICAgIHRoaXMuYmFyUGguc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIChwaCAvIDE0KSAqIDEwMCl9JWA7XG4gICAgdGhpcy5iYXJQaC5zdHlsZS5iYWNrZ3JvdW5kID0gcGhPayA/ICcjMzRkMzk5JyA6IHBoRGFuZ2VyID8gJyNmODcxNzEnIDogJyNmYmJmMjQnO1xuXG4gICAgLy8gRE8gY2FyZFxuICAgIHRoaXMudmFsRG8udGV4dENvbnRlbnQgPSBgJHtkb0xldmVsLnRvRml4ZWQoMSl9IG1nL0xgO1xuICAgIGNvbnN0IGRvT2sgPSBkb0xldmVsID49IFRBUkdFVF9ET19NSU47XG4gICAgY29uc3QgZG9EYW5nZXIgPSBkb0xldmVsIDwgNC41O1xuICAgIHRoaXMuY2FyZERvLmNsYXNzTmFtZSA9IGBwYXJhbS1jYXJkICR7ZG9PayA/ICdvaycgOiBkb0RhbmdlciA/ICdkYW5nZXInIDogJ3dhcm4nfWA7XG4gICAgdGhpcy5iYXJEby5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKGRvTGV2ZWwgLyAxMCkgKiAxMDApfSVgO1xuICAgIHRoaXMuYmFyRG8uc3R5bGUuYmFja2dyb3VuZCA9IGRvT2sgPyAnIzM0ZDM5OScgOiBkb0RhbmdlciA/ICcjZjg3MTcxJyA6ICcjZmJiZjI0JztcblxuICAgIC8vIE1ldGFscyBjYXJkXG4gICAgdGhpcy52YWxNZXRhbHMudGV4dENvbnRlbnQgPSBgJHttZXRhbHMudG9GaXhlZCgxKX0gcHBtYDtcbiAgICBjb25zdCBtZXRPayA9IG1ldGFscyA8PSBUQVJHRVRfTUVUQUxTX01BWDtcbiAgICBjb25zdCBtZXREYW5nZXIgPSBtZXRhbHMgPiA0LjU7XG4gICAgdGhpcy5jYXJkTWV0YWxzLmNsYXNzTmFtZSA9IGBwYXJhbS1jYXJkICR7bWV0T2sgPyAnb2snIDogbWV0RGFuZ2VyID8gJ2RhbmdlcicgOiAnd2Fybid9YDtcbiAgICB0aGlzLmJhck1ldGFscy5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKG1ldGFscyAvIDEyKSAqIDEwMCl9JWA7XG4gICAgdGhpcy5iYXJNZXRhbHMuc3R5bGUuYmFja2dyb3VuZCA9IG1ldE9rID8gJyMzNGQzOTknIDogbWV0RGFuZ2VyID8gJyNmODcxNzEnIDogJyNmYmJmMjQnO1xuXG4gICAgLy8gVGVtcCBjYXJkXG4gICAgdGhpcy52YWxUZW1wLnRleHRDb250ZW50ID0gYCR7dGVtcC50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgIGNvbnN0IHRlbXBPayA9IHRlbXAgPD0gVEFSR0VUX1RFTVBfTUFYO1xuICAgIGNvbnN0IHRlbXBEYW5nZXIgPSB0ZW1wID4gMjcuNTtcbiAgICB0aGlzLmNhcmRUZW1wLmNsYXNzTmFtZSA9IGBwYXJhbS1jYXJkICR7dGVtcE9rID8gJ29rJyA6IHRlbXBEYW5nZXIgPyAnZGFuZ2VyJyA6ICd3YXJuJ31gO1xuICAgIHRoaXMuYmFyVGVtcC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKCh0ZW1wIC0gMTQpIC8gMjQpICogMTAwKX0lYDtcbiAgICB0aGlzLmJhclRlbXAuc3R5bGUuYmFja2dyb3VuZCA9IHRlbXBPayA/ICcjMzRkMzk5JyA6IHRlbXBEYW5nZXIgPyAnI2Y4NzE3MScgOiAnI2ZiYmYyNCc7XG5cbiAgICAvLyBTdG9pY2hpb21ldHJ5IGhlbHBlciBndWlkZXMgKGNsZWFyIGVkdWNhdGlvbmFsIGNhbGN1bGF0aW9uISlcbiAgICBjb25zdCByYXRpbyA9IHRoaXMuc2VsZWN0ZWRSZWFnZW50ID09PSAnYmFzZScgPyAxLjAgOiAwLjU7XG4gICAgY29uc3QgZGlmZiA9XG4gICAgICB0aGlzLnNlbGVjdGVkUmVhZ2VudCA9PT0gJ2Jhc2UnXG4gICAgICAgID8gTWF0aC5tYXgoMCwgNy4xIC0gcGgpXG4gICAgICAgIDogTWF0aC5tYXgoMCwgcGggLSA3LjEpO1xuICAgIGNvbnN0IHJlcU5ldXQgPSBnZXRSZXF1aXJlZE5ldXRyYWxpemVEb3NlKHN0LCB0aGlzLnNlbGVjdGVkUmVhZ2VudCk7XG4gICAgdGhpcy5ndWlkZU5ldXRyYWxpemUuaW5uZXJIVE1MID1cbiAgICAgIGA8c3Ryb25nPlN0b2ljaCBHdWlkZTo8L3N0cm9uZz4gRmxvdyAoJHtzdC5mbG93UmF0ZX0pIFx1MDBENyBcdTAzOTRwSCAoJHtkaWZmLnRvRml4ZWQoMSl9KSBcdTAwRDcgJHtyYXRpb30gPSBgICtcbiAgICAgIGA8c3Ryb25nPiR7cmVxTmV1dH0gbW9sPC9zdHJvbmc+YCArXG4gICAgICAocGggPj0gVEFSR0VUX1BIX01JTiAmJiBwaCA8PSBUQVJHRVRfUEhfTUFYID8gJyAocEggaXMgaW4gdGFyZ2V0IHJhbmdlISknIDogJycpO1xuXG4gICAgY29uc3QgcmVxUHJlY2lwID0gZ2V0UmVxdWlyZWRQcmVjaXBEb3NlKHN0KTtcbiAgICB0aGlzLmd1aWRlUHJlY2lwLmlubmVySFRNTCA9XG4gICAgICBgPHN0cm9uZz5TdG9pY2ggR3VpZGU6PC9zdHJvbmc+IEZsb3cgKCR7c3QuZmxvd1JhdGV9KSBcdTAwRDcgTWV0YWxzICgke21ldGFscy50b0ZpeGVkKDEpfSkgXHUwMEQ3IDAuOCA9IGAgK1xuICAgICAgYDxzdHJvbmc+JHtyZXFQcmVjaXB9IG1vbCBOYVx1MjA4MlM8L3N0cm9uZz5gO1xuXG4gICAgLy8gRW5hYmxlL2Rpc2FibGUgZGVwbG95IGJ1dHRvbnMgYnkgaW52ZW50b3J5XG4gICAgY29uc3QgYXZhaWxOZXV0ID0gdGhpcy5zZWxlY3RlZFJlYWdlbnQgPT09ICdiYXNlJyA/IGludi5iYXNlIDogaW52LmFjaWQ7XG4gICAgdGhpcy5idG5EZXBsb3lOZXV0LmRpc2FibGVkID0gYXZhaWxOZXV0IDwgdGhpcy5uZXV0RG9zZTtcbiAgICB0aGlzLmJ0bkRlcGxveU5ldXQudGV4dENvbnRlbnQgPVxuICAgICAgYXZhaWxOZXV0IDwgdGhpcy5uZXV0RG9zZVxuICAgICAgICA/IGBORUVEICR7dGhpcy5uZXV0RG9zZX0gTU9MICgke01hdGguZmxvb3IoYXZhaWxOZXV0KX0gQVZBSUwpYFxuICAgICAgICA6IGBERVBMT1kgJHt0aGlzLnNlbGVjdGVkUmVhZ2VudCA9PT0gJ2Jhc2UnID8gJ05hT0gnIDogJ0hcdTIwODJTT1x1MjA4NCd9IEJBUkdFICgke3RoaXMubmV1dERvc2V9IE1PTClgO1xuXG4gICAgdGhpcy5idG5EZXBsb3lQcmVjaXAuZGlzYWJsZWQgPSBpbnYucHJlY2lwIDwgdGhpcy5wcmVjaXBEb3NlO1xuICAgIHRoaXMuYnRuRGVwbG95UHJlY2lwLnRleHRDb250ZW50ID1cbiAgICAgIGludi5wcmVjaXAgPCB0aGlzLnByZWNpcERvc2VcbiAgICAgICAgPyBgTkVFRCAke3RoaXMucHJlY2lwRG9zZX0gTU9MIE5hXHUyMDgyUyAoJHtNYXRoLmZsb29yKGludi5wcmVjaXApfSBBVkFJTClgXG4gICAgICAgIDogYERFUExPWSBQUkVDSVBJVEFOVCBCT0FUICgke3RoaXMucHJlY2lwRG9zZX0gTU9MKWA7XG5cbiAgICAvLyBVbml0cyB0YWJcbiAgICB0aGlzLnVuaXRBZXJTdGF0dXMudGV4dENvbnRlbnQgPSBgJHtzdC50dXJiaW5lc30gLyAyYDtcbiAgICB0aGlzLmJ0bkRlcGxveVR1cmJpbmUuZGlzYWJsZWQgPSBzdC50dXJiaW5lcyA+PSAyIHx8IGludi5raXRzIDwgMTtcbiAgICB0aGlzLmJ0bkRlcGxveVR1cmJpbmUudGV4dENvbnRlbnQgPVxuICAgICAgc3QudHVyYmluZXMgPj0gMiA/ICdNQVggVFVSQklORVMgQUNUSVZFJyA6ICdERVBMT1kgQUVSQVRJT04gVFVSQklORSAoMSBLSVQpJztcblxuICAgIHRoaXMudW5pdERhbVN0YXR1cy50ZXh0Q29udGVudCA9IHN0Lmhhc0RhbSA/ICdJTlNUQUxMRUQnIDogJzAgLyAxJztcbiAgICB0aGlzLmJ0bkRlcGxveURhbS5kaXNhYmxlZCA9IHN0Lmhhc0RhbSB8fCBpbnYua2l0cyA8IDE7XG4gICAgdGhpcy5idG5EZXBsb3lEYW0udGV4dENvbnRlbnQgPSBzdC5oYXNEYW0gPyAnRklMVFJBVElPTiBEQU0gQUNUSVZFJyA6ICdJTlNUQUxMIEZJTFRSQVRJT04gREFNICgxIEtJVCknO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1duQixNQUFNLFlBQXFDO0FBQUEsSUFDekMsT0FBTztBQUFBLElBQ1AsUUFBUTtBQUFBLElBQ1IsTUFBTTtBQUFBLElBQ04sVUFBVTtBQUFBLElBQ1YsTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLElBQ1AsT0FBTztBQUFBLElBQ1AsWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLEVBQ1Q7QUFFTyxNQUFNLGtCQUFOLE1BQXNCO0FBQUEsSUFDbkIsTUFBMkI7QUFBQSxJQUMzQixVQUFVLG9CQUFJLElBQTBCO0FBQUEsSUFDeEMsTUFBK0I7QUFBQSxJQUMvQixXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUEsSUFDUixpQkFBdUM7QUFBQSxJQUUvQyxZQUFZLGVBQWUsT0FBTztBQUNoQyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFVBQUksS0FBSyxTQUFVO0FBQ25CLFdBQUssV0FBVztBQUVoQixVQUFJO0FBQ0YsY0FBTSxXQUFXLE9BQU8sZ0JBQWlCLE9BQWtFO0FBQzNHLFlBQUksVUFBVTtBQUNaLGVBQUssTUFBTSxJQUFJLFNBQVM7QUFDeEIsY0FBSSxLQUFLLElBQUksVUFBVSxhQUFhO0FBQ2xDLGlCQUFLLElBQUksT0FBTyxFQUFFLE1BQU0sTUFBTTtBQUFBLFlBQUMsQ0FBQztBQUFBLFVBQ2xDO0FBQ0EsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBRUEsVUFBSSxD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
